#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
/**
 * Zero-dependency verifier for Agent-Ready documentation artifacts built into dist/.
 *
 * Asserts:
 *   1. All four llms*.txt files exist as regular non-empty files and include status markers.
 *   2. 100% of .md routes cited in llms.txt and zh/llms.txt exist in dist/.
 *   3. 100% of source docs/*.md pages have 1:1 clean dist/<route>.md mirrors and
 *      <link rel="alternate" type="text/markdown" href="/<route>.md"> in rendered HTML.
 *   4. Zero residual Vue/frontend tags, zero private-repo 404 URLs, zero middle dots.
 *   5. No stale hand-written docs/public/llms.txt conflicting with build generation.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE_ORIGIN = 'https://paeoniaos.com'
const MIDDLE_DOT_RE = /[\u00b7\u30fb]/
const PRIVATE_URL_RE =
  /https?:\/\/(?:www\.)?(?:github\.com|raw\.githubusercontent\.com)\/(?:PaeoniaOS|PaeoniaOS-Devices)\/(?:qualcomm-common|[A-Za-z0-9._-]+-(?:overlay|firmware|dev|private))(?![A-Za-z0-9._-])/i
const LEGACY_DOCS_URL_RE = new RegExp('paeoniaos\\.github' + '\\.io/docs(?![A-Za-z0-9_-])', 'i')
const RESIDUAL_VUE_OR_HTML_RE =
  /<(?:HomeShowcase|ArchitectureDiagram|DeviceHeader|RepoGrid|StageBadge)\b|<div\b|<\/div>|<img\b|<a\s+id=/

function stripFencedCode(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const out = []
  let inCode = false
  let fenceChar = ''
  let fenceLen = 0
  for (const line of lines) {
    const m = line.match(/^\s*(`{3,}|~{3,})(.*)$/)
    if (m) {
      const token = m[1]
      if (!inCode) {
        inCode = true
        fenceChar = token[0]
        fenceLen = token.length
        continue
      }
      if (token[0] === fenceChar && token.length >= fenceLen && m[2].trim() === '') {
        inCode = false
        continue
      }
    }
    if (!inCode) {
      out.push(line)
    }
  }
  return out.join('\n')
}

function walkFiles(dir, ext, baseDir = dir) {
  const out = []
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.vitepress' || entry.name === 'node_modules' || entry.name === 'public') {
      continue
    }
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, ext, baseDir))
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      out.push(path.relative(baseDir, full).replace(/\\/g, '/'))
    }
  }
  return out.sort()
}

function assertRegularNonEmpty(filePath, minBytes, label, failures) {
  if (!fs.existsSync(filePath)) {
    failures.push(`missing_artifact:${label}`)
    return ''
  }
  const st = fs.lstatSync(filePath)
  if (st.isSymbolicLink() || !st.isFile()) {
    failures.push(`not_regular_file:${label}`)
    return ''
  }
  if (st.size < minBytes) {
    failures.push(`artifact_too_small:${label}(${st.size}B<${minBytes}B)`)
  }
  return fs.readFileSync(filePath, 'utf8')
}

function scanCleanText(label, text, failures) {
  if (MIDDLE_DOT_RE.test(text)) {
    failures.push(`middle_dot_char:${label}`)
  }
  if (PRIVATE_URL_RE.test(text)) {
    failures.push(`private_404_url:${label}`)
  }
  if (LEGACY_DOCS_URL_RE.test(text)) {
    failures.push(`legacy_github_io_url:${label}`)
  }
  const outsideCode = stripFencedCode(text)
  const outsideInline = outsideCode.replace(/`[^`]*`/g, '')
  const m = outsideInline.match(RESIDUAL_VUE_OR_HTML_RE)
  if (m) {
    failures.push(`residual_vue_or_html_tag:${label}:${m[0]}`)
  }
}

function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url))
  const repoRoot = path.resolve(scriptDir, '..')
  const docsDir = path.join(repoRoot, 'docs')
  const outDir = path.join(docsDir, '.vitepress', 'dist')
  const failures = []

  // Guard against stale manual docs/public/llms.txt conflict
  if (fs.existsSync(path.join(docsDir, 'public', 'llms.txt'))) {
    failures.push('stale_manual_file:docs/public/llms.txt')
  }

  const llmsEn = assertRegularNonEmpty(path.join(outDir, 'llms.txt'), 500, 'dist/llms.txt', failures)
  const llmsZh = assertRegularNonEmpty(path.join(outDir, 'zh', 'llms.txt'), 500, 'dist/zh/llms.txt', failures)
  const fullEn = assertRegularNonEmpty(path.join(outDir, 'llms-full.txt'), 5000, 'dist/llms-full.txt', failures)
  const fullZh = assertRegularNonEmpty(path.join(outDir, 'zh', 'llms-full.txt'), 5000, 'dist/zh/llms-full.txt', failures)

  for (const [label, txt] of [
    ['dist/llms.txt', llmsEn],
    ['dist/zh/llms.txt', llmsZh]
  ]) {
    if (!txt) continue
    if (!txt.includes('[SCAFFOLD_ONLY]')) {
      failures.push(`missing_scaffold_marker:${label}`)
    }
    if (!txt.includes('[PLAN_ONLY]')) {
      failures.push(`missing_plan_only_marker:${label}`)
    }
  }

  for (const [label, txt] of [
    ['dist/llms.txt', llmsEn],
    ['dist/zh/llms.txt', llmsZh],
    ['dist/llms-full.txt', fullEn],
    ['dist/zh/llms-full.txt', fullZh]
  ]) {
    if (txt) scanCleanText(label, txt, failures)
  }

  // Assert 100% of .md routes cited in llms.txt and zh/llms.txt exist in dist/
  const mdLinkRe = new RegExp(`${SITE_ORIGIN.replace(/\./g, '\\.')}/([^\\s)]+\\.md)`, 'g')
  let totalCitedRoutes = 0
  for (const [label, txt] of [
    ['dist/llms.txt', llmsEn],
    ['dist/zh/llms.txt', llmsZh]
  ]) {
    if (!txt) continue
    const cited = new Set()
    let m
    while ((m = mdLinkRe.exec(txt)) !== null) {
      cited.add(m[1])
    }
    if (cited.size === 0) {
      failures.push(`no_md_routes_cited:${label}`)
    }
    totalCitedRoutes += cited.size
    for (const rel of cited) {
      const target = path.join(outDir, rel)
      if (!fs.existsSync(target) || fs.statSync(target).size === 0) {
        failures.push(`missing_cited_md_route:${label}->dist/${rel}`)
      }
    }
  }

  // Assert 1:1 clean Markdown mirrors and HTML <link rel="alternate" type="text/markdown">
  const sourcePages = walkFiles(docsDir, '.md')
  let verifiedHtmlAlternates = 0
  for (const rel of sourcePages) {
    const mdOut = path.join(outDir, rel)
    const content = assertRegularNonEmpty(mdOut, 16, `dist/${rel}`, failures)
    if (content) {
      scanCleanText(`dist/${rel}`, content, failures)
    }

    const htmlRel = rel.replace(/\.md$/, '.html')
    const htmlOut = path.join(outDir, htmlRel)
    if (fs.existsSync(htmlOut)) {
      const html = fs.readFileSync(htmlOut, 'utf8')
      const expectedHref = `/${rel}`
      const hasAlternate =
        html.includes(`type="text/markdown"`) && html.includes(`href="${expectedHref}"`)
      if (!hasAlternate) {
        failures.push(`missing_markdown_alternate_link:dist/${htmlRel}(expected ${expectedHref})`)
      } else {
        verifiedHtmlAlternates += 1
      }
    } else {
      failures.push(`missing_rendered_html:dist/${htmlRel}`)
    }
  }

  console.log(
    `llms_verify: source_pages=${sourcePages.length} cited_md_routes=${totalCitedRoutes} ` +
      `html_alternates=${verifiedHtmlAlternates} failures=${failures.length}`
  )
  if (failures.length > 0) {
    for (const item of failures.slice(0, 40)) {
      console.error(`  FAIL: ${item}`)
    }
    process.exit(1)
  }
  console.log('PAEONIA_LLMS_ARTIFACTS_VERIFY=PASS')
}

main()
