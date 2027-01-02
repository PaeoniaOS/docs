// SPDX-License-Identifier: Apache-2.0
/**
 * Shared Markdown & URL security primitives for PaeoniaOS/docs SSOT aggregation:
 *   - CommonMark-compliant inline code span scanner (backslash & equal-length backticks)
 *   - Safe HTML attribute and JS-in-double-quoted-attribute escaping
 *   - Candidate URL extraction, iterative percent-decoding, path normalization,
 *     and unified dual-org private repository URL blocking
 *   - Unsafe HTML tag, inline event handler, dangerous Vue directive, and
 *     javascript: protocol detection outside code spans
 *   - Strict HTTPS URL and least-privilege GitHub token host whitelist guards
 */

import path from 'node:path'
import { MIDDLE_DOT_RE, isForbiddenPrivateRepoSegment, validateRawBase } from './ssot_validators.mjs'

export const TRUSTED_GITHUB_API_HOSTS = new Set(['api.github.com'])
export const TRUSTED_GITHUB_RAW_HOSTS = new Set(['raw.githubusercontent.com'])

export const LEGACY_DOCS_URL_RE = new RegExp('paeoniaos\\.github' + '\\.io/docs(?![A-Za-z0-9_-])', 'i')
export const LEGACY_DOCS_ANY_RE = new RegExp('https?://(?:paeoniaos|uniohos)\\.github' + '\\.io/docs/?', 'gi')
export const HOST_USER_HOME_RE = new RegExp(
  '(?<![A-Za-z0-9_./-])/' +
    'home' +
    '/(?!runner\\b|ubuntu\\b|user\\b|debian\\b|paeonia\\b|paeoniaos\\b|uniohos\\b|builder\\b|dev\\b|yourname\\b)[a-zA-Z0-9._-]+/'
)
export const MACOS_USER_HOME_RE =
  /(?<![A-Za-z0-9_./-])\/Users\/(?!runner\b|user\b|yourname\b|currentUser\b)[a-zA-Z0-9._-]+\//
export const FORBIDDEN_CONTENT_RE = new RegExp(
  'dl\\.ever' +
    'beam\\.cn|8620' +
    '21495|付费' +
    '买包|付费' +
    '下载|付费' +
    '获取|paeonia' +
    '-store|github\\.com/PaeoniaOS/' +
    'uniodeck|/tools/' +
    'uniodeck|\\b(?:paid\\s+rom|paid\\s+download|paid\\s+firmware)\\b',
  'i'
)

const GITHUB_REPO_HOSTS = new Set([
  'github.com',
  'raw.githubusercontent.com',
  'api.github.com',
  'codeload.github.com'
])
const PRIVATE_ORGS = new Set(['paeoniaos', 'paeoniaos-devices'])
const CTRL_RE = /[\x00-\x1f\x7f]/
const CTRL_OR_WS_RE = /[\s\x00-\x1f\x7f]/
const CTRL_GLOBAL_RE = /[\x00-\x1f\x7f]/g
const LINE_BREAK_OR_TAB_RE = /[\r\n\t\u2028\u2029]+/g
const CANDIDATE_URL_RE =
  /(?:(?:https?|ssh|git):\/\/|(?<![A-Za-z0-9:/])\/\/(?=[A-Za-z0-9._-]+(?::\d+)?\/)|git@github\.com:)[^\s<>"')\]`]+/gi
const DANGEROUS_HTML_TAG_RE =
  /<\s*\/?\s*(?:script|style|iframe|object|embed|svg|form|meta|base)\b/i
const INLINE_EVENT_ATTR_RE = /\bon[a-z]+\s*=/i
const ALL_VUE_DIR_RE = /\bv-[a-z][a-z0-9-]*\b/i
const VUE_EVENT_SHORTHAND_RE = /(?:^|\s)@[a-zA-Z0-9_.\[\]-]+\s*=/
const HTML_TAG_TOKEN_RE = /<[A-Za-z][A-Za-z0-9-]*(?:\s+[^<>]*)?>/g
const VUE_TAG_BIND_SLOT_RE = /\s(?::|#)[a-zA-Z0-9_.\[\]-]+\s*=/
const DANGEROUS_PROTO_NORM_RE = /(?:javascript|vbscript):|data:text\/html/i
const GENERATED_HEADER_BIND_RE = /^  :(?:specs|links)="\[$/

function findMatchingBackticks(str, startIdx, openLen) {
  let j = startIdx
  while (j < str.length) {
    if (str[j] !== '`') {
      j += 1
      continue
    }
    let runLen = 0
    while (j + runLen < str.length && str[j + runLen] === '`') {
      runLen += 1
    }
    if (runLen === openLen) return j
    j += runLen
  }
  return -1
}

/**
 * Split text into CommonMark inline code spans and non-code plain segments.
 * Backslash escapes outside code spans prevent escaped backticks from opening a span,
 * while backslashes inside code spans remain literal per CommonMark Section 6.1.
 */
export function splitInlineCodeSpans(text) {
  const str = String(text ?? '')
  const segments = []
  let plain = ''
  let i = 0

  while (i < str.length) {
    if (str[i] === '\\' && i + 1 < str.length) {
      plain += str.slice(i, i + 2)
      i += 2
      continue
    }
    if (str[i] !== '`') {
      plain += str[i]
      i += 1
      continue
    }
    let openLen = 0
    while (i + openLen < str.length && str[i + openLen] === '`') {
      openLen += 1
    }
    const closeIdx = findMatchingBackticks(str, i + openLen, openLen)
    if (closeIdx < 0) {
      plain += str.slice(i, i + openLen)
      i += openLen
      continue
    }
    if (plain) {
      segments.push({ code: false, text: plain })
      plain = ''
    }
    segments.push({ code: true, text: str.slice(i, closeIdx + openLen) })
    i = closeIdx + openLen
  }

  if (plain) segments.push({ code: false, text: plain })
  return segments
}

export function stripInlineCodeSpans(text) {
  return splitInlineCodeSpans(text)
    .map((seg) => (seg.code ? ' ' : seg.text))
    .join('')
}

export function stripInlineCodeSpansPreserveLines(text) {
  return splitInlineCodeSpans(text)
    .map((seg) => (seg.code ? seg.text.replace(/[^\n]/g, ' ') : seg.text))
    .join('')
}

export function transformOutsideInlineCode(text, fn) {
  return splitInlineCodeSpans(text)
    .map((seg) => (seg.code ? seg.text : fn(seg.text)))
    .join('')
}

export function escapeHtmlAttr(val) {
  return String(val ?? '')
    .replace(LINE_BREAK_OR_TAB_RE, ' ')
    .replace(CTRL_GLOBAL_RE, '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\{\{/g, '&#123;&#123;')
    .replace(/\}\}/g, '&#125;&#125;')
}

export function escapeJsInDoubleQuotedAttr(val) {
  return String(val ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\u0022')
    .replace(/&/g, '\\u0026')
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/[\x00-\x1f\x7f\u2028\u2029]/g, (ch) => {
      return `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`
    })
    .replace(/\{\{/g, '\\u007b\\u007b')
    .replace(/\}\}/g, '\\u007d\\u007d')
}

function decodeValidPercentEscapes(str) {
  return str.replace(/%[0-9A-Fa-f]{2}/g, (hex) => {
    try {
      return decodeURIComponent(hex)
    } catch {
      return hex
    }
  })
}

export function safeDecodeIterative(rawStr, maxRounds = 6) {
  let cur = String(rawStr ?? '')
  for (let round = 0; round < maxRounds; round += 1) {
    let next
    try {
      next = decodeURIComponent(cur)
    } catch {
      next = decodeValidPercentEscapes(cur)
    }
    if (next === cur) break
    cur = next
  }
  return cur
}

function parseGithubHostAndPath(rawUrl) {
  const trimmed = String(rawUrl ?? '')
    .trim()
    .replace(/[,;:!?]+$/, '')
    .replace(/\.+$/, '')
  if (!trimmed) return null

  if (/^git@github\.com:/i.test(trimmed)) {
    return { host: 'github.com', rawPath: `/${trimmed.slice('git@github.com:'.length)}` }
  }

  const withScheme = trimmed.startsWith('//') ? `https:${trimmed}` : trimmed
  const m = withScheme.match(/^(?:https?|ssh|git):\/\/([^/?#]+)([^?#]*)/i)
  if (!m) return null
  const authority = m[1]
  const atIdx = authority.lastIndexOf('@')
  const hostPort = atIdx >= 0 ? authority.slice(atIdx + 1) : authority
  const hostRaw = hostPort.replace(/:\d+$/, '')
  const host = safeDecodeIterative(hostRaw).toLowerCase().replace(/\.+$/, '').replace(/^www\./, '')
  if (!GITHUB_REPO_HOSTS.has(host)) return null
  return { host, rawPath: m[2] || '/' }
}

function isForbiddenOrgRepoPair(org, repo) {
  if (!org || !repo) return false
  if (!PRIVATE_ORGS.has(org.toLowerCase())) return false
  return isForbiddenPrivateRepoSegment(repo)
}

export function isPrivateRepoUrl(rawUrl) {
  const parsed = parseGithubHostAndPath(rawUrl)
  if (!parsed) return false
  const decoded = safeDecodeIterative(parsed.rawPath)
    .replace(CTRL_GLOBAL_RE, '')
    .replace(/\\/g, '/')
  const norm = path.posix.normalize(`/${decoded}`)
  const segs = norm.split('/').filter(Boolean)

  if (parsed.host === 'api.github.com') {
    if (segs[0]?.toLowerCase() === 'repos' && segs.length >= 3 && isForbiddenOrgRepoPair(segs[1], segs[2])) {
      return true
    }
    return segs.length >= 2 && isForbiddenOrgRepoPair(segs[0], segs[1])
  }
  return segs.length >= 2 && isForbiddenOrgRepoPair(segs[0], segs[1])
}

export function findPrivateRepoUrlViolation(text) {
  const str = String(text ?? '')
  CANDIDATE_URL_RE.lastIndex = 0
  let match
  while ((match = CANDIDATE_URL_RE.exec(str)) !== null) {
    if (isPrivateRepoUrl(match[0])) return match[0]
  }
  return null
}

export function redactPrivateRepoUrls(text) {
  return String(text ?? '').replace(CANDIDATE_URL_RE, (candidate) => {
    if (!isPrivateRepoUrl(candidate)) return candidate
    return '`[private-repo]`'
  })
}

function decodeHtmlEntitiesForProto(str) {
  return String(str ?? '')
    .replace(/&#x([0-9a-fA-F]+);?/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16)
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
    })
    .replace(/&#(\d+);?/g, (_, dec) => {
      const code = Number.parseInt(dec, 10)
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
    })
    .replace(/&colon;/gi, ':')
    .replace(/&(?:tab|newline|nbsp);/gi, '')
}

function hasVueShorthandInTags(line, allowDeviceHeaderBind) {
  if (allowDeviceHeaderBind && GENERATED_HEADER_BIND_RE.test(line)) return false
  if (/^\s*[:#][a-zA-Z0-9_.\[\]-]+\s*=/.test(line)) return true
  HTML_TAG_TOKEN_RE.lastIndex = 0
  let match
  while ((match = HTML_TAG_TOKEN_RE.exec(line)) !== null) {
    if (VUE_TAG_BIND_SLOT_RE.test(match[0])) return true
  }
  return false
}

export function findUnsafeMarkupViolation(strippedLine, { allowDeviceHeaderBind = false } = {}) {
  const line = String(strippedLine ?? '')
  if (DANGEROUS_HTML_TAG_RE.test(line)) return 'forbidden_html_tag'
  if (INLINE_EVENT_ATTR_RE.test(line)) return 'forbidden_event_handler'
  if (ALL_VUE_DIR_RE.test(line) || VUE_EVENT_SHORTHAND_RE.test(line) || hasVueShorthandInTags(line, allowDeviceHeaderBind)) {
    return 'forbidden_vue_directive'
  }
  const protoNormalized = decodeHtmlEntitiesForProto(line).replace(/[\s\x00-\x1f\x7f]+/g, '')
  if (DANGEROUS_PROTO_NORM_RE.test(protoNormalized)) return 'forbidden_javascript_url'
  return null
}

export function isTrustedGithubTokenHost(baseUrl, allowedHosts) {
  if (typeof baseUrl !== 'string' || !baseUrl.trim()) return false
  if (!allowedHosts || typeof allowedHosts.has !== 'function') return false
  let parsed
  try {
    parsed = new URL(baseUrl)
  } catch {
    return false
  }
  if (parsed.protocol !== 'https:') return false
  if (parsed.username || parsed.password || parsed.port) return false
  return allowedHosts.has(parsed.hostname.toLowerCase())
}

export function validateSafeHttpsUrl(rawUrl, label) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error(`invalid_https_url:${label}`)
  }
  if (CTRL_RE.test(rawUrl) || /\s/.test(rawUrl) || MIDDLE_DOT_RE.test(rawUrl) || rawUrl.includes('\\')) {
    throw new Error(`invalid_https_url:${label}`)
  }
  let parsed
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error(`invalid_https_url:${label}`)
  }
  if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password) {
    throw new Error(`non_https_or_unsafe_url:${label}:${rawUrl}`)
  }
  if (isPrivateRepoUrl(rawUrl)) {
    throw new Error(`private_url_forbidden:${label}:${rawUrl}`)
  }
  return rawUrl
}

export function stripNestedHtmlTags(text) {
  let out = String(text ?? '')
  let prev = ''
  for (let round = 0; round < 8 && out !== prev; round += 1) {
    prev = out
    out = out.replace(
      /<\s*(script|style|iframe|object|embed|svg|form|meta|base)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
      ''
    )
    out = out.replace(/<\/?[A-Za-z][^>]*>/g, '')
  }
  return out
}

export function validateApiBase(apiBase, { allowLoopback = false } = {}) {
  try {
    return validateRawBase(apiBase)
  } catch (err) {
    if (!allowLoopback || typeof apiBase !== 'string' || CTRL_OR_WS_RE.test(apiBase) || MIDDLE_DOT_RE.test(apiBase)) {
      throw err
    }
    if (apiBase.includes('\\') || apiBase.includes('?') || apiBase.includes('#')) throw err
    let parsed
    try {
      parsed = new URL(apiBase)
    } catch {
      throw err
    }
    const host = parsed.hostname.toLowerCase()
    const rawPath = apiBase.slice(apiBase.indexOf('://') + 3)
    const slashIdx = rawPath.indexOf('/')
    const pathPart = slashIdx >= 0 ? rawPath.slice(slashIdx) : ''
    if (
      parsed.protocol !== 'https:' ||
      (host !== 'localhost' && host !== '127.0.0.1') ||
      parsed.username ||
      parsed.password ||
      parsed.search ||
      parsed.hash ||
      pathPart.split('/').includes('..')
    ) {
      throw err
    }
    return apiBase.replace(/\/+$/, '')
  }
}
