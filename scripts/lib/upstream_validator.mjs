// SPDX-License-Identifier: Apache-2.0
/**
 * Validation gates for Batch 3 multi-repo docs aggregation:
 *   - Explicit docs-sources.json schema, org/ref/repo whitelists, protected stubs,
 *     and strict EN/ZH bilingual pairing.
 *   - Pre-write Markdown audit (strict UTF-8, zero NUL, zero middle dots, zero
 *     private URLs / legacy domains / host paths / bare script-style tags,
 *     balanced code fences, and strict-p2 table parity with check_markdown_tables.py).
 */

import { normalizeRelPath } from './fs_safe.mjs'
import {
  ASCII_BLANK_LINE_RE,
  FORBIDDEN_CONTENT_RE,
  HOST_USER_HOME_RE,
  LEGACY_DOCS_URL_RE,
  MACOS_USER_HOME_RE,
  findPrivateRepoUrlViolation,
  findUnsafeMarkupInText,
  isStrictFenceClose,
  isType67HtmlBlockOpen,
  matchPersistentHtmlBlockOpen,
  parseStrictFenceOpen,
  splitInlineCodeSpans,
  validateApiBase,
  validateSafeHttpsUrl
} from './markdown_security.mjs'
import {
  MIDDLE_DOT_RE,
  decodeStrictUtf8,
  isForbiddenPrivateRepoSegment,
  validateGitRef
} from './ssot_validators.mjs'

export { validateApiBase }

export const ALLOWED_ORGS = new Set(['PaeoniaOS', 'PaeoniaOS-Devices'])
export const ALLOWED_KINDS = new Set(['upstream_markdown', 'github_releases'])
export const ALLOWED_LANGS = new Set(['en', 'zh'])

const ALLOWED_ON_UPSTREAM_ERROR = new Set(['fallback', 'strict'])
const ALLOWED_BANNER_TYPES = new Set(['note', 'tip', 'important', 'warning', 'caution'])
const HEADER_CARD_CORE_KEYS = ['model', 'codename', 'vendor', 'soc', 'form_factor', 'arch', 'stage']
const HEADER_CARD_OPTIONAL_TEXT_KEYS = ['stage_text', 'summary']
const REPO_NAME_RE = /^(?:\.github|[A-Za-z0-9][A-Za-z0-9._-]{0,99})$/
const CTRL_RE = /[\x00-\x1f\x7f]/
const TABLE_SEP_RE = /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/
const DISALLOWED_CTRL_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/

const PROTECTED_TARGET_RES = [
  /^docs\/(?:zh\/)?architecture\/.+\.md$/,
  /^docs\/(?:zh\/)?devices\/(?:index|manifest-schema)\.md$/,
  /^docs\/(?:zh\/)?community\/faq\.md$/,
  /^docs\/(?:zh\/)?guide\/porting-guide\.md$/
]

export function validateRepoIdentity(org, repo, label) {
  if (typeof org !== 'string' || !ALLOWED_ORGS.has(org)) {
    throw new Error(`disallowed_org:${label}:${String(org)}`)
  }
  if (typeof repo !== 'string' || !REPO_NAME_RE.test(repo) || repo.includes('..')) {
    throw new Error(`invalid_repo_name:${label}:${String(repo)}`)
  }
  if (isForbiddenPrivateRepoSegment(repo)) {
    throw new Error(`forbidden_private_repo:${label}:${org}/${repo}`)
  }
}

export function validateTargetPath(target, lang) {
  if (typeof target !== 'string' || target.includes('\\')) {
    throw new Error(`invalid_target_path:${String(target)}`)
  }
  const safe = normalizeRelPath(target)
  if (!safe.startsWith('docs/') || !safe.endsWith('.md')) {
    throw new Error(`target_must_be_docs_md:${safe}`)
  }
  const isZhTarget = safe.startsWith('docs/zh/')
  if (lang === 'zh' && !isZhTarget) {
    throw new Error(`zh_target_prefix_mismatch:${safe}`)
  }
  if (lang === 'en' && isZhTarget) {
    throw new Error(`en_target_prefix_mismatch:${safe}`)
  }
  if (PROTECTED_TARGET_RES.some((re) => re.test(safe))) {
    throw new Error(`protected_target_forbidden:${safe}`)
  }
  return safe
}

function validateSafeTextField(val, label) {
  if (typeof val !== 'string' || !val.trim()) {
    throw new Error(`missing_text_field:${label}`)
  }
  if (CTRL_RE.test(val) || MIDDLE_DOT_RE.test(val)) {
    throw new Error(`invalid_text_field:${label}`)
  }
}

function validateSourceFileRef(src, ext, label, defaultRef = 'main') {
  if (!src || typeof src !== 'object' || Array.isArray(src)) {
    throw new Error(`invalid_source_object:${label}`)
  }
  validateRepoIdentity(src.org, src.repo, label)
  const ref = validateGitRef(src.ref ?? defaultRef, `${label}:ref`)
  if (typeof src.path !== 'string' || src.path.includes('\\')) {
    throw new Error(`invalid_source_path:${label}:${String(src.path)}`)
  }
  const safePath = normalizeRelPath(src.path)
  if (!safePath.endsWith(ext)) {
    throw new Error(`source_ext_mismatch:${label}:${safePath}`)
  }
  return { org: src.org, repo: src.repo, ref, path: safePath }
}

function validateReleasesSource(src, label) {
  if (!src || typeof src !== 'object' || Array.isArray(src) || !Array.isArray(src.repos) || src.repos.length === 0) {
    throw new Error(`invalid_releases_repos:${label}`)
  }
  const perPage = src.per_page ?? 10
  if (!Number.isInteger(perPage) || perPage < 1 || perPage > 100) {
    throw new Error(`invalid_releases_per_page:${label}:${String(perPage)}`)
  }
  const seen = new Set()
  const repos = []
  for (const item of src.repos) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error(`invalid_releases_repo_item:${label}`)
    }
    validateRepoIdentity(item.org, item.repo, label)
    const slug = `${item.org}/${item.repo}`
    if (seen.has(slug)) {
      throw new Error(`duplicate_releases_repo:${label}:${slug}`)
    }
    seen.add(slug)
    repos.push({ org: item.org, repo: item.repo })
  }
  return { per_page: perPage, repos }
}

function validateHeaderCard(card, label) {
  if (!card || typeof card !== 'object' || Array.isArray(card)) {
    throw new Error(`invalid_header_card:${label}`)
  }
  if (card.from_device_yaml !== undefined && typeof card.from_device_yaml !== 'boolean') {
    throw new Error(`invalid_header_card_from_device_yaml:${label}`)
  }
  for (const key of HEADER_CARD_CORE_KEYS) {
    if (!card.from_device_yaml || card[key] !== undefined) {
      validateSafeTextField(card[key], `${label}:header_card.${key}`)
    }
  }
  for (const key of HEADER_CARD_OPTIONAL_TEXT_KEYS) {
    if (card[key] !== undefined) validateSafeTextField(card[key], `${label}:header_card.${key}`)
  }
  if (card.specs !== undefined) {
    if (!Array.isArray(card.specs)) throw new Error(`invalid_header_card_specs:${label}`)
    for (const spec of card.specs) {
      if (!spec || typeof spec !== 'object' || Array.isArray(spec)) {
        throw new Error(`invalid_header_card_spec:${label}`)
      }
      validateSafeTextField(spec.label, `${label}:header_card.spec.label`)
      validateSafeTextField(spec.value, `${label}:header_card.spec.value`)
    }
  }
  if (card.links !== undefined) {
    if (!Array.isArray(card.links)) throw new Error(`invalid_header_card_links:${label}`)
    for (const lnk of card.links) {
      if (!lnk || typeof lnk !== 'object' || Array.isArray(lnk)) {
        throw new Error(`invalid_header_card_link:${label}`)
      }
      validateSafeTextField(lnk.label, `${label}:header_card.link.label`)
      validateSafeHttpsUrl(lnk.href, `${label}:header_card.link.href`)
    }
  }
}

function validateManifestDefaults(defaults) {
  if (defaults === undefined) return { ref: 'main', on_upstream_error: 'fallback' }
  if (!defaults || typeof defaults !== 'object' || Array.isArray(defaults)) {
    throw new Error('docs_sources_invalid_defaults')
  }
  const ref = defaults.ref !== undefined ? validateGitRef(defaults.ref, 'defaults.ref') : 'main'
  const onErr = defaults.on_upstream_error !== undefined ? defaults.on_upstream_error : 'fallback'
  if (typeof onErr !== 'string' || !ALLOWED_ON_UPSTREAM_ERROR.has(onErr)) {
    throw new Error(`docs_sources_invalid_on_upstream_error:${String(onErr)}`)
  }
  return { ref, on_upstream_error: onErr }
}

function validateHonestyBanner(banner, label) {
  if (!banner || typeof banner !== 'object' || Array.isArray(banner)) {
    throw new Error(`invalid_honesty_banner:${label}`)
  }
  validateSafeTextField(banner.text, `${label}:honesty_banner.text`)
  if (banner.type !== undefined) {
    if (typeof banner.type !== 'string' || !ALLOWED_BANNER_TYPES.has(banner.type.trim().toLowerCase())) {
      throw new Error(`invalid_honesty_banner_type:${label}:${String(banner.type)}`)
    }
  }
  if (banner.title !== undefined) {
    validateSafeTextField(banner.title, `${label}:honesty_banner.title`)
  }
}

export function validateDocsSourcesManifest(manifest) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    throw new Error('docs_sources_not_object')
  }
  if (manifest.schema_version !== 1 || !Array.isArray(manifest.entries) || manifest.entries.length === 0) {
    throw new Error('docs_sources_bad_schema')
  }
  const defaults = validateManifestDefaults(manifest.defaults)

  const normalized = []
  const seenTargets = new Set()
  const enByRoute = new Map()
  const zhByRoute = new Map()

  for (const raw of manifest.entries) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('docs_sources_invalid_entry')
    if (!ALLOWED_LANGS.has(raw.lang)) throw new Error(`docs_sources_invalid_lang:${String(raw.lang)}`)
    if (!ALLOWED_KINDS.has(raw.kind)) throw new Error(`docs_sources_invalid_kind:${String(raw.kind)}`)
    const target = validateTargetPath(raw.target, raw.lang)
    if (seenTargets.has(target)) throw new Error(`docs_sources_duplicate_target:${target}`)
    seenTargets.add(target)

    if (!raw.frontmatter || typeof raw.frontmatter !== 'object' || Array.isArray(raw.frontmatter)) {
      throw new Error(`docs_sources_missing_frontmatter:${target}`)
    }
    validateSafeTextField(raw.frontmatter.title, `${target}:title`)
    validateSafeTextField(raw.frontmatter.description, `${target}:description`)

    const source =
      raw.kind === 'upstream_markdown'
        ? validateSourceFileRef(raw.source, '.md', target, defaults.ref)
        : validateReleasesSource(raw.source, target)
    const deviceYaml =
      raw.device_yaml !== undefined
        ? validateSourceFileRef(raw.device_yaml, '.yaml', `${target}:device_yaml`, defaults.ref)
        : null
    if (raw.header_card !== undefined) validateHeaderCard(raw.header_card, target)
    if (raw.honesty_banner !== undefined) validateHonestyBanner(raw.honesty_banner, target)

    const entry = {
      target,
      lang: raw.lang,
      kind: raw.kind,
      source,
      device_yaml: deviceYaml,
      frontmatter: {
        title: raw.frontmatter.title.trim(),
        description: raw.frontmatter.description.trim()
      },
      header_card: raw.header_card ?? null,
      honesty_banner: raw.honesty_banner ?? null,
      transforms: raw.transforms && typeof raw.transforms === 'object' ? raw.transforms : {}
    }
    normalized.push(entry)
    const route = raw.lang === 'zh' ? target.slice('docs/zh/'.length) : target.slice('docs/'.length)
    ;(raw.lang === 'zh' ? zhByRoute : enByRoute).set(route, entry)
  }

  for (const [route, enEntry] of enByRoute) {
    const zhEntry = zhByRoute.get(route)
    if (!zhEntry) throw new Error(`bilingual_pair_missing_zh:docs/${route}`)
    if (zhEntry.kind !== enEntry.kind) throw new Error(`bilingual_pair_kind_mismatch:${route}`)
  }
  for (const route of zhByRoute.keys()) {
    if (!enByRoute.has(route)) throw new Error(`bilingual_pair_missing_en:docs/zh/${route}`)
  }

  return normalized
}

function visLen(str) {
  let total = 0
  for (const ch of str) {
    total += ch.codePointAt(0) > 127 ? 2 : 1
  }
  return total
}

function splitTableCells(row) {
  let s = row.trim()
  if (s.startsWith('|')) s = s.slice(1)
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1)
  const cells = []
  let cur = ''
  for (let i = 0; i < s.length; i += 1) {
    if (s[i] === '|' && (i === 0 || s[i - 1] !== '\\')) {
      cells.push(cur)
      cur = ''
    } else {
      cur += s[i]
    }
  }
  cells.push(cur)
  return cells
}

function inspectTableCell(rawCell, metrics) {
  const cell = rawCell.trim()
  const cv = visLen(cell)
  if (cv > metrics.maxVisCell) metrics.maxVisCell = cv
  for (const seg of splitInlineCodeSpans(cell)) {
    if (!seg.code) continue
    const inner = seg.text.replace(/^`+/, '').replace(/`+$/, '')
    if (inner.length > metrics.maxInlineCode) metrics.maxInlineCode = inner.length
    if (inner.includes('|') && !inner.includes('\\|')) metrics.badPipeInCode = true
  }
  for (const m of cell.matchAll(/https?:\/\/\S+/g)) {
    if (m[0].length > metrics.maxUrlLen) metrics.maxUrlLen = m[0].length
  }
}

function inspectTableBlock(tblLines, startLine, label, strictP2) {
  const errs = []
  const colCount = splitTableCells(tblLines[0]).length
  const sepCount = splitTableCells(tblLines[1]).length
  const metrics = { maxVisRow: 0, maxVisCell: 0, maxInlineCode: 0, maxUrlLen: 0, badPipeInCode: false }
  let colMismatch = false

  for (let idx = 0; idx < tblLines.length; idx += 1) {
    const row = tblLines[idx]
    const rv = visLen(row)
    if (rv > metrics.maxVisRow) metrics.maxVisRow = rv
    if (idx === 1) continue
    const cells = splitTableCells(row)
    if (cells.length !== colCount) colMismatch = true
    for (const rawCell of cells) inspectTableCell(rawCell, metrics)
  }

  if (sepCount !== colCount || colMismatch) errs.push(`table_col_mismatch:${label}:L${startLine}`)
  if (metrics.badPipeInCode) errs.push(`table_unescaped_pipe_in_code:${label}:L${startLine}`)
  if (colCount >= 7) errs.push(`table_too_many_cols:${label}:L${startLine}:${colCount}`)
  if (metrics.maxInlineCode >= 50) errs.push(`table_long_inline_code:${label}:L${startLine}:${metrics.maxInlineCode}`)
  if (metrics.maxVisRow >= 200 || metrics.maxVisCell >= 120) {
    errs.push(`table_p1_overflow:${label}:L${startLine}:${metrics.maxVisRow}/${metrics.maxVisCell}`)
  }
  if (!strictP2) return errs
  if (colCount >= 5) errs.push(`table_p2_wide_cols:${label}:L${startLine}:${colCount}`)
  if (metrics.maxUrlLen >= 65) errs.push(`table_p2_long_url:${label}:L${startLine}:${metrics.maxUrlLen}`)
  if (metrics.maxVisRow >= 140 || metrics.maxVisCell >= 85) {
    errs.push(`table_p2_wide:${label}:L${startLine}:${metrics.maxVisRow}/${metrics.maxVisCell}`)
  }
  return errs
}

function scanParagraphMarkup(paraLines, startLine, label, errs, allowGeneratedDeviceHeader, headerState) {
  if (paraLines.length === 0) return
  const paraText = paraLines.join('\n')
  if (allowGeneratedDeviceHeader && !headerState.used && paraLines[0] === '<DeviceHeader') {
    headerState.used = true
    const headerViolation = findUnsafeMarkupInText(paraText, { allowDeviceHeaderBlock: true })
    if (headerViolation) errs.push(`${headerViolation}:${label}:L${startLine}`)
    return
  }

  // Zero-differential fail-closed invariant: outside strict fenced code blocks,
  // never trust inline backtick stripping as a security exemption.
  const paraViolation = findUnsafeMarkupInText(paraText)
  if (paraViolation) errs.push(`${paraViolation}:${label}:L${startLine}`)
}

function scanTableRowMarkup(row, lineNo, label, errs) {
  for (const cell of splitTableCells(row)) {
    const cellViolation = findUnsafeMarkupInText(cell)
    if (cellViolation) {
      errs.push(`${cellViolation}:${label}:L${lineNo}`)
      return
    }
  }
}

export function scanMarkdownStructure(text, label, { strictP2 = true, allowGeneratedDeviceHeader = false } = {}) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const errs = []
  let inCode = false
  let fenceChar = ''
  let fenceLen = 0
  let htmlBlockCloseRe = null
  let inType67Html = false
  let i = 0
  let paraStart = 1
  let paraLines = []
  const headerState = { used: false }

  const flushParagraph = () => {
    scanParagraphMarkup(paraLines, paraStart, label, errs, allowGeneratedDeviceHeader, headerState)
    paraLines = []
  }

  while (i < lines.length) {
    const line = lines[i]
    if (!inCode) {
      const open = !htmlBlockCloseRe && !inType67Html ? parseStrictFenceOpen(line) : null
      if (open) {
        flushParagraph()
        inCode = true
        fenceChar = open.char
        fenceLen = open.len
        i += 1
        continue
      }
      if (!htmlBlockCloseRe) {
        const closeRe = matchPersistentHtmlBlockOpen(line)
        if (closeRe && !closeRe.test(line)) htmlBlockCloseRe = closeRe
      } else if (htmlBlockCloseRe.test(line)) {
        htmlBlockCloseRe = null
      }
    } else {
      if (isStrictFenceClose(line, fenceChar, fenceLen)) {
        inCode = false
      }
      i += 1
      continue
    }

    if (ASCII_BLANK_LINE_RE.test(line)) {
      flushParagraph()
      inType67Html = false
      i += 1
      continue
    }

    if (isType67HtmlBlockOpen(line)) inType67Html = true

    if (!htmlBlockCloseRe && !inType67Html && i + 1 < lines.length && line.includes('|') && TABLE_SEP_RE.test(lines[i + 1])) {
      flushParagraph()
      const prev = i > 0 ? lines[i - 1].trim() : ''
      if (prev && !/^[#>\-<]/.test(prev) && !prev.includes('|')) {
        errs.push(`missing_blank_line_before_table:${label}:L${i + 1}`)
      }
      const tbl = [lines[i], lines[i + 1]]
      scanTableRowMarkup(lines[i], i + 1, label, errs)
      let j = i + 2
      while (j < lines.length && lines[j].includes('|') && !ASCII_BLANK_LINE_RE.test(lines[j]) && !parseStrictFenceOpen(lines[j])) {
        scanTableRowMarkup(lines[j], j + 1, label, errs)
        tbl.push(lines[j])
        j += 1
      }
      errs.push(...inspectTableBlock(tbl, i + 1, label, strictP2))
      i = j
      continue
    }

    if (paraLines.length === 0) paraStart = i + 1
    paraLines.push(line)
    i += 1
  }

  flushParagraph()
  if (inCode) errs.push(`unclosed_code_fence:${label}`)
  return errs
}

export function validateUpstreamMarkdown(
  contentOrBuf,
  label,
  { strictP2 = true, allowGeneratedDeviceHeader = false } = {}
) {
  const text = Buffer.isBuffer(contentOrBuf) ? decodeStrictUtf8(contentOrBuf, label) : String(contentOrBuf ?? '')
  if (text.includes('\0')) {
    throw new Error(`upstream_validation_failed:${label}:binary_nul_byte`)
  }
  if (DISALLOWED_CTRL_RE.test(text) || text.replace(/\r\n/g, '\n').includes('\r')) {
    throw new Error(`upstream_validation_failed:${label}:forbidden_control_char`)
  }
  if (!text.trim()) {
    throw new Error(`upstream_validation_failed:${label}:empty_markdown`)
  }

  const errs = []
  if (MIDDLE_DOT_RE.test(text)) errs.push(`middle_dot_char:${label}`)
  if (findPrivateRepoUrlViolation(text)) errs.push(`private_repo_url:${label}`)
  if (LEGACY_DOCS_URL_RE.test(text)) errs.push(`legacy_docs_url:${label}`)
  if (HOST_USER_HOME_RE.test(text) || MACOS_USER_HOME_RE.test(text)) errs.push(`host_user_home:${label}`)
  if (FORBIDDEN_CONTENT_RE.test(text)) errs.push(`forbidden_word_or_domain:${label}`)
  errs.push(...scanMarkdownStructure(text, label, { strictP2, allowGeneratedDeviceHeader }))

  if (errs.length > 0) {
    throw new Error(`upstream_validation_failed:${label}:${errs.slice(0, 8).join(';')}`)
  }
  return { ok: true, text }
}
