#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
/**
 * Zero-dependency verifier for Agent-Ready documentation artifacts built into dist/.
 *
 * Asserts:
 *   1. All four llms*.txt files exist as regular non-empty files with status markers.
 *   2. 100% of .md routes cited in llms.txt and zh/llms.txt exist in dist/.
 *   3. 100% of source docs/*.md pages have 1:1 clean dist/<route>.md mirrors and
 *      <link rel="alternate" type="text/markdown" href="/<route>.md"> in rendered HTML.
 *   4. Zero residual Vue/frontend tags, zero private-repo 404 URLs, zero middle dots,
 *      zero host home paths, and zero forbidden words/domains.
 *   5. No stale docs/public/llms.txt and zero deprecated legacy JSON index artifacts.
 *   6. Device catalog mirrors contain rendered Markdown tables.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { assertRegularFileSafe, normalizeRelPath } from './lib/fs_safe.mjs'
import { DEFAULT_SITE_ORIGIN, stripFencedCode } from './lib/markdown_cleaner.mjs'

const MIDDLE_DOT_RE = /[\u00b7\u30fb]/
const PRIVATE_URL_RE =
  /https?:\/\/(?:www\.)?(?:github\.com|raw\.githubusercontent\.com)\/(?:PaeoniaOS|PaeoniaOS-Devices)\/(?:(?:qualcomm-common|[A-Za-z0-9._-]+-(?:overlay|firmware|dev|private))(?:\.git)?(?![A-Za-z0-9._-])|(?:qualcomm-sm\d+|qualcomm-sdm\d+|mediatek-mt\d+|apple-a9)-[A-Za-z0-9._-]+(?:\.git)?(?![A-Za-z0-9._-]))/i
const LEGACY_DOCS_URL_RE = new RegExp('paeoniaos\\.github' + '\\.io/docs(?![A-Za-z0-9_-])', 'i')
const HOST_USER_HOME_RE = new RegExp(
  '(?<![A-Za-z0-9_./-])/' +
    'home' +
    '/(?!runner\\b|ubuntu\\b|user\\b|debian\\b|paeonia\\b|paeoniaos\\b|uniohos\\b|builder\\b|dev\\b|yourname\\b)[a-zA-Z0-9._-]+/'
)
const MACOS_USER_HOME_RE =
  /(?<![A-Za-z0-9_./-])\/Users\/(?!runner\b|user\b|yourname\b|currentUser\b)[a-zA-Z0-9._-]+\//
const FORBIDDEN_DOMAIN_OR_WORDS_RE = new RegExp(
  'dl\\.ever' +
    'beam\\.cn|8620' +
    '21495|付费' +
    '买包|付费' +
    '下载|付费' +
    '获取|paeonia' +
    '-store|\\b(?:paid\\s+rom|paid\\s+download|paid\\s+firmware)\\b',
  'i'
)
const DEAD_UNIODECK_RE = new RegExp('github\\.com/PaeoniaOS/' + 'uniodeck|/tools/' + 'uniodeck', 'i')
const RESIDUAL_VUE_OR_HTML_RE =
  /<(?:HomeShowcase|ArchitectureDiagram|DeviceHeader|DeviceCatalog|RepoGrid|StageBadge)\b|<div\b|<\/div>|<img\b|<a\s+id=/

function walkMarkdownRelPaths(dir, baseDir = dir) {
  const out = []
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.vitepress' || entry.name === 'node_modules' || entry.name === 'public') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...walkMarkdownRelPaths(full, baseDir))
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      out.push(path.relative(baseDir, full).replace(/\\/g, '/'))
    }
  }
  return out.sort()
}

function assertRegularNonEmpty(filePath, minBytes, label, failures) {
  let st
  try {
    st = fs.lstatSync(filePath)
  } catch {
    failures.push(`missing_artifact:${label}`)
    return ''
  }
  if (st.isSymbolicLink() || !st.isFile()) {
    failures.push(`not_regular_file:${label}`)
    return ''
  }
  if (st.size < minBytes) failures.push(`artifact_too_small:${label}(${st.size}B<${minBytes}B)`)
  return fs.readFileSync(filePath, 'utf8')
}

function assertAbsentPath(filePath, label, failures) {
  try {
    fs.lstatSync(filePath)
    failures.push(`unexpected_removed_artifact:${label}`)
  } catch (err) {
    if (!err || err.code !== 'ENOENT') failures.push(`unexpected_removed_artifact:${label}`)
  }
}

export function scanCleanText(label, text, failures) {
  if (MIDDLE_DOT_RE.test(text)) failures.push(`middle_dot_char:${label}`)
  if (PRIVATE_URL_RE.test(text)) failures.push(`private_404_url:${label}`)
  if (LEGACY_DOCS_URL_RE.test(text)) failures.push(`legacy_github_io_url:${label}`)
  if (HOST_USER_HOME_RE.test(text) || MACOS_USER_HOME_RE.test(text)) failures.push(`host_absolute_path:${label}`)
  if (FORBIDDEN_DOMAIN_OR_WORDS_RE.test(text) || DEAD_UNIODECK_RE.test(text)) {
    failures.push(`forbidden_word_or_domain:${label}`)
  }
  const match = stripFencedCode(text).replace(/`[^`]*`/g, '').match(RESIDUAL_VUE_OR_HTML_RE)
  if (match) failures.push(`residual_vue_or_html_tag:${label}:${match[0]}`)
}

function verifyCitedRoutes(label, txt, outDir, siteOrigin, failures) {
  if (!txt) return 0
  const escapedOrigin = siteOrigin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const mdLinkRe = new RegExp(`${escapedOrigin}/([^\\s)]+\\.md)`, 'g')
  const cited = new Set()
  let m
  while ((m = mdLinkRe.exec(txt)) !== null) cited.add(m[1])
  if (cited.size === 0) {
    failures.push(`no_md_routes_cited:${label}`)
    return 0
  }
  for (const rel of cited) {
    try {
      const safeRel = normalizeRelPath(rel)
      const target = path.join(outDir, safeRel)
      const st = assertRegularFileSafe(target, outDir)
      if (st.size === 0) {
        failures.push(`empty_cited_md_route:${label}->dist/${safeRel}`)
      }
    } catch (err) {
      failures.push(`unsafe_or_missing_cited_md_route:${label}->dist/${rel}:${err.message}`)
    }
  }
  return cited.size
}

export function verifyLlmsArtifacts({
  docsDir,
  outDir,
  siteOrigin = DEFAULT_SITE_ORIGIN,
  requireHtml = true,
  minFullBytes = 5000
} = {}) {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url))
  const repoRoot = path.resolve(scriptDir, '..')
  const resolvedDocsDir = path.resolve(docsDir || path.join(repoRoot, 'docs'))
  const resolvedOutDir = path.resolve(outDir || path.join(resolvedDocsDir, '.vitepress', 'dist'))
  const cleanOrigin = siteOrigin.replace(/\/+$/, '')
  const failures = []

  if (fs.existsSync(path.join(resolvedDocsDir, 'public', 'llms.txt'))) {
    failures.push('stale_manual_file:docs/public/llms.txt')
  }
  const removedLegacy = ['mcp' + '-docs-index.json', path.join('zh', 'mcp' + '-docs-index.json')]
  for (const rel of removedLegacy) {
    assertAbsentPath(path.join(resolvedOutDir, rel), `dist/${rel.replace(/\\/g, '/')}`, failures)
  }

  const llmsEn = assertRegularNonEmpty(path.join(resolvedOutDir, 'llms.txt'), 300, 'dist/llms.txt', failures)
  const llmsZh = assertRegularNonEmpty(path.join(resolvedOutDir, 'zh', 'llms.txt'), 300, 'dist/zh/llms.txt', failures)
  const fullEn = assertRegularNonEmpty(path.join(resolvedOutDir, 'llms-full.txt'), minFullBytes, 'dist/llms-full.txt', failures)
  const fullZh = assertRegularNonEmpty(path.join(resolvedOutDir, 'zh', 'llms-full.txt'), minFullBytes, 'dist/zh/llms-full.txt', failures)

  for (const [label, txt] of [['dist/llms.txt', llmsEn], ['dist/zh/llms.txt', llmsZh]]) {
    if (!txt) continue
    if (!txt.includes('[SCAFFOLD_ONLY]')) failures.push(`missing_scaffold_marker:${label}`)
    if (!txt.includes('[PLAN_ONLY]')) failures.push(`missing_plan_only_marker:${label}`)
  }
  for (const [label, txt] of [
    ['dist/llms.txt', llmsEn],
    ['dist/zh/llms.txt', llmsZh],
    ['dist/llms-full.txt', fullEn],
    ['dist/zh/llms-full.txt', fullZh]
  ]) {
    if (txt) scanCleanText(label, txt, failures)
  }

  const totalCitedRoutes =
    verifyCitedRoutes('dist/llms.txt', llmsEn, resolvedOutDir, cleanOrigin, failures) +
    verifyCitedRoutes('dist/zh/llms.txt', llmsZh, resolvedOutDir, cleanOrigin, failures)

  const sourcePages = walkMarkdownRelPaths(resolvedDocsDir)
  let verifiedHtmlAlternates = 0
  for (const rel of sourcePages) {
    const content = assertRegularNonEmpty(path.join(resolvedOutDir, rel), 16, `dist/${rel}`, failures)
    if (content) {
      scanCleanText(`dist/${rel}`, content, failures)
      if ((rel === 'devices/index.md' || rel === 'zh/devices/index.md') && !content.includes('| :--- |')) {
        failures.push(`missing_rendered_device_table:dist/${rel}`)
      }
    }
    if (!requireHtml) continue
    const htmlRel = rel.replace(/\.md$/, '.html')
    const htmlOut = path.join(resolvedOutDir, htmlRel)
    if (!fs.existsSync(htmlOut)) {
      failures.push(`missing_rendered_html:dist/${htmlRel}`)
      continue
    }
    const html = fs.readFileSync(htmlOut, 'utf8')
    const expectedHref = `/${rel}`
    if (!html.includes('type="text/markdown"') || !html.includes(`href="${expectedHref}"`)) {
      failures.push(`missing_markdown_alternate_link:dist/${htmlRel}(expected ${expectedHref})`)
    } else {
      verifiedHtmlAlternates += 1
    }
  }

  return { ok: failures.length === 0, sourcePages: sourcePages.length, totalCitedRoutes, verifiedHtmlAlternates, failures }
}

function main() {
  const res = verifyLlmsArtifacts()
  console.log(
    `llms_verify: source_pages=${res.sourcePages} cited_md_routes=${res.totalCitedRoutes} ` +
      `html_alternates=${res.verifiedHtmlAlternates} failures=${res.failures.length}`
  )
  if (!res.ok) {
    for (const item of res.failures.slice(0, 40)) console.error(`  FAIL: ${item}`)
    process.exit(1)
  }
  console.log('PAEONIA_LLMS_ARTIFACTS_VERIFY=PASS')
}

const isDirectCli =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (isDirectCli) main()
