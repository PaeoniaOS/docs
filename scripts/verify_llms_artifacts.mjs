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
 *   6. mcp-docs-index.json and zh/mcp-docs-index.json schema, unique IDs, SHA-256,
 *      md_url mirror existence, honesty tags, NR-01..NR-10 coverage, and hygiene.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { computeChunkSha256 } from './gen_llms_artifacts.mjs'

const SITE_ORIGIN = 'https://paeoniaos.com'
const MIDDLE_DOT_RE = /[\u00b7\u30fb]/
const SHA256_HEX_RE = /^[0-9a-f]{64}$/
const PRIVATE_URL_RE =
  /https?:\/\/(?:www\.)?(?:github\.com|raw\.githubusercontent\.com)\/(?:PaeoniaOS|PaeoniaOS-Devices)\/(?:qualcomm-common|[A-Za-z0-9._-]+-(?:overlay|firmware|dev|private))(?![A-Za-z0-9._-])/i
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
    '21495|' +
    '付费' +
    '买包|' +
    '付费' +
    '下载|' +
    '付费' +
    '获取|' +
    '\\b(?:paid\\s+rom|paid\\s+download|paid\\s+firmware)\\b',
  'i'
)
const DEAD_UNIODECK_RE = new RegExp(
  'github\\.com/PaeoniaOS/' + 'uniodeck|/tools/' + 'uniodeck',
  'i'
)
const RESIDUAL_VUE_OR_HTML_RE =
  /<(?:HomeShowcase|ArchitectureDiagram|DeviceHeader|RepoGrid|StageBadge)\b|<div\b|<\/div>|<img\b|<a\s+id=/
const REQUIRED_NR_IDS = Array.from({ length: 10 }, (_, i) => `NR-${String(i + 1).padStart(2, '0')}`)
const REQUIRED_HONESTY_TAGS = ['SCAFFOLD_ONLY', 'PLAN_ONLY']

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

function scanCleanText(label, text, failures, { checkHostPaths = false, checkForbiddenWords = false } = {}) {
  if (MIDDLE_DOT_RE.test(text)) {
    failures.push(`middle_dot_char:${label}`)
  }
  if (PRIVATE_URL_RE.test(text)) {
    failures.push(`private_404_url:${label}`)
  }
  if (LEGACY_DOCS_URL_RE.test(text)) {
    failures.push(`legacy_github_io_url:${label}`)
  }
  if (checkHostPaths && (HOST_USER_HOME_RE.test(text) || MACOS_USER_HOME_RE.test(text))) {
    failures.push(`host_absolute_path:${label}`)
  }
  if (checkForbiddenWords && (FORBIDDEN_DOMAIN_OR_WORDS_RE.test(text) || DEAD_UNIODECK_RE.test(text))) {
    failures.push(`forbidden_word_or_domain:${label}`)
  }
  const outsideCode = stripFencedCode(text)
  const outsideInline = outsideCode.replace(/`[^`]*`/g, '')
  const m = outsideInline.match(RESIDUAL_VUE_OR_HTML_RE)
  if (m) {
    failures.push(`residual_vue_or_html_tag:${label}:${m[0]}`)
  }
}

function isStringArray(val) {
  return Array.isArray(val) && val.every((item) => typeof item === 'string' && item.trim().length > 0)
}

export function verifyMcpDocsIndex({
  indexPath,
  outDir,
  expectedLang,
  siteOrigin = SITE_ORIGIN,
  globalChunkIds = new Set(),
  requireCorpusMarkers = true,
  failures = []
}) {
  const cleanOrigin = siteOrigin.replace(/\/+$/, '')
  const label = path.relative(outDir, indexPath).replace(/\\/g, '/') || path.basename(indexPath)
  const raw = assertRegularNonEmpty(indexPath, 10, `dist/${label}`, failures)
  if (!raw) return { chunkCount: 0, sourcePages: 0, honestyHits: {}, nrHits: 0, failures }

  let data
  try {
    data = JSON.parse(raw)
  } catch {
    failures.push(`invalid_json:dist/${label}`)
    return { chunkCount: 0, sourcePages: 0, honestyHits: {}, nrHits: 0, failures }
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    failures.push(`mcp_index_not_object:dist/${label}`)
    return { chunkCount: 0, sourcePages: 0, honestyHits: {}, nrHits: 0, failures }
  }

  if (data.schema_version !== 1) failures.push(`mcp_bad_schema_version:dist/${label}:${data.schema_version}`)
  if (data.lang !== expectedLang) failures.push(`mcp_bad_lang:dist/${label}:${data.lang}`)
  if (data.site_url !== cleanOrigin) failures.push(`mcp_bad_site_url:dist/${label}:${data.site_url}`)
  if (data.generated_by !== 'gen_llms_artifacts.mjs') {
    failures.push(`mcp_bad_generated_by:dist/${label}:${data.generated_by}`)
  }
  if (!Number.isInteger(data.source_pages) || data.source_pages <= 0) {
    failures.push(`mcp_bad_source_pages:dist/${label}:${data.source_pages}`)
  }
  if (!Array.isArray(data.chunks) || !Number.isInteger(data.chunk_count) || data.chunks.length !== data.chunk_count || data.chunk_count <= 0) {
    failures.push(`mcp_bad_chunk_count:dist/${label}`)
    return { chunkCount: 0, sourcePages: data.source_pages || 0, honestyHits: {}, nrHits: 0, failures }
  }

  const seenIds = new Set()
  const honestyHits = {}
  const seenNr = new Set()
  const resolvedOut = path.resolve(outDir)

  for (let i = 0; i < data.chunks.length; i += 1) {
    const ch = data.chunks[i]
    const cid = ch && typeof ch.chunk_id === 'string' && ch.chunk_id.trim() ? ch.chunk_id : `idx:${i}`
    const chLabel = `dist/${label}#${cid}`

    if (!ch || typeof ch !== 'object' || Array.isArray(ch)) {
      failures.push(`mcp_chunk_not_object:${chLabel}`)
      continue
    }

    for (const field of ['chunk_id', 'lang', 'route', 'md_url', 'section', 'heading', 'body', 'sha256']) {
      if (typeof ch[field] !== 'string' || ch[field].trim().length === 0) {
        failures.push(`mcp_missing_or_empty_${field}:${chLabel}`)
      }
    }

    if (ch.lang !== expectedLang) {
      failures.push(`mcp_chunk_lang_mismatch:${chLabel}:${ch.lang}`)
    }

    if (typeof ch.chunk_id === 'string' && ch.chunk_id.trim()) {
      if (seenIds.has(ch.chunk_id) || globalChunkIds.has(ch.chunk_id)) {
        failures.push(`mcp_duplicate_chunk_id:${chLabel}`)
      }
      seenIds.add(ch.chunk_id)
      globalChunkIds.add(ch.chunk_id)
    }

    if (typeof ch.route === 'string' && (!ch.route.startsWith('/') || !ch.route.endsWith('.md') || ch.route.includes('..'))) {
      failures.push(`mcp_bad_route:${chLabel}:${ch.route}`)
    }

    if (typeof ch.md_url === 'string') {
      const expectedUrl = `${cleanOrigin}${ch.route}`
      if (!ch.md_url.startsWith(`${cleanOrigin}/`) || !ch.md_url.endsWith('.md') || ch.md_url !== expectedUrl) {
        failures.push(`mcp_bad_md_url:${chLabel}:${ch.md_url}`)
      } else {
        const relMd = ch.md_url.slice(cleanOrigin.length + 1)
        const targetMd = path.resolve(resolvedOut, relMd)
        const insideOut = targetMd === resolvedOut || targetMd.startsWith(resolvedOut + path.sep)
        if (!insideOut || relMd.includes('..')) {
          failures.push(`mcp_md_url_escape:${chLabel}:${ch.md_url}`)
        } else if (!fs.existsSync(targetMd) || !fs.statSync(targetMd).isFile() || fs.statSync(targetMd).size === 0) {
          failures.push(`mcp_missing_md_mirror:${chLabel}->dist/${relMd}`)
        }
      }
    }

    for (const arrField of ['honesty_tags', 'contract_ids', 'nr_ids']) {
      if (!isStringArray(ch[arrField])) {
        failures.push(`mcp_bad_${arrField}:${chLabel}`)
      } else {
        const uniq = new Set(ch[arrField])
        const sorted = [...uniq].sort()
        if (uniq.size !== ch[arrField].length || sorted.some((v, idx) => v !== ch[arrField][idx])) {
          failures.push(`mcp_unsorted_or_dup_${arrField}:${chLabel}`)
        }
      }
    }

    if (Array.isArray(ch.honesty_tags)) {
      for (const tag of ch.honesty_tags) {
        honestyHits[tag] = (honestyHits[tag] || 0) + 1
      }
    }
    if (Array.isArray(ch.nr_ids)) {
      for (const nr of ch.nr_ids) {
        seenNr.add(nr)
      }
    }

    if (typeof ch.sha256 === 'string' && SHA256_HEX_RE.test(ch.sha256)) {
      const expectedSha = computeChunkSha256(ch)
      if (ch.sha256 !== expectedSha) {
        failures.push(`mcp_sha256_mismatch:${chLabel}`)
      }
    } else if (typeof ch.sha256 === 'string') {
      failures.push(`mcp_bad_sha256_format:${chLabel}`)
    }

    const hygieneText = [ch.section, ch.heading, ch.body, ch.route, ch.md_url].filter((v) => typeof v === 'string').join('\n')
    scanCleanText(chLabel, hygieneText, failures, { checkHostPaths: true, checkForbiddenWords: true })
  }

  if (requireCorpusMarkers) {
    for (const tag of REQUIRED_HONESTY_TAGS) {
      if (!honestyHits[tag]) {
        failures.push(`mcp_missing_honesty_tag:dist/${label}:${tag}`)
      }
    }
    for (const nr of REQUIRED_NR_IDS) {
      if (!seenNr.has(nr)) {
        failures.push(`mcp_missing_nr_id:dist/${label}:${nr}`)
      }
    }
  }

  return {
    chunkCount: data.chunk_count,
    sourcePages: data.source_pages,
    honestyHits,
    nrHits: seenNr.size,
    failures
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

  const globalChunkIds = new Set()
  const enMcp = verifyMcpDocsIndex({
    indexPath: path.join(outDir, 'mcp-docs-index.json'),
    outDir,
    expectedLang: 'en',
    globalChunkIds,
    failures
  })
  const zhMcp = verifyMcpDocsIndex({
    indexPath: path.join(outDir, 'zh', 'mcp-docs-index.json'),
    outDir,
    expectedLang: 'zh',
    globalChunkIds,
    failures
  })

  console.log(
    `llms_verify: source_pages=${sourcePages.length} cited_md_routes=${totalCitedRoutes} ` +
      `html_alternates=${verifiedHtmlAlternates} mcp_en_chunks=${enMcp.chunkCount} ` +
      `mcp_zh_chunks=${zhMcp.chunkCount} mcp_en_nr=${enMcp.nrHits} mcp_zh_nr=${zhMcp.nrHits} ` +
      `failures=${failures.length}`
  )
  if (failures.length > 0) {
    for (const item of failures.slice(0, 40)) {
      console.error(`  FAIL: ${item}`)
    }
    process.exit(1)
  }
  console.log('PAEONIA_LLMS_ARTIFACTS_VERIFY=PASS')
}

const isDirectCli =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (isDirectCli) {
  main()
}
