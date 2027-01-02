// SPDX-License-Identifier: Apache-2.0
/**
 * Quote-aware HTML5 tag lexer, strict CommonMark 4.5/4.6 block guard, and
 * paragraph-level markup security audit (zero inline-backtick exemption).
 *
 * Defeats CommonMark/HTML5/Vue-3 parser differentials:
 *   - Strict 0-indent top-level fenced code openers (immune to list fence inversion)
 *   - Persistent Type 1-5 HTML block close tracking + Type 6-7 block guard (prevents
 *     HTML blocks from swallowing fake fences)
 *   - HTML5 / @vue/compiler-dom tag-name charset ([^\t\r\n\f />]) with full attribute
 *     state machine covering multiline tags, '>' in quotes, zero-ws attrs, and protocols.
 */

const BLOCK_HTML_TAG_NAMES = new Set([
  'address', 'article', 'aside', 'base', 'basefont', 'blockquote', 'body', 'caption',
  'center', 'col', 'colgroup', 'dd', 'details', 'dialog', 'dir', 'div', 'dl', 'dt',
  'fieldset', 'figcaption', 'figure', 'footer', 'form', 'frame', 'frameset',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'head', 'header', 'hr', 'html', 'iframe',
  'legend', 'li', 'link', 'main', 'menu', 'menuitem', 'nav', 'noframes', 'ol',
  'optgroup', 'option', 'p', 'param', 'pre', 'script', 'search', 'section',
  'style', 'summary', 'table', 'tbody', 'td', 'textarea', 'tfoot', 'th', 'thead', 'title',
  'tr', 'track', 'ul'
])

// Strict CommonMark 0.30/0.31 Section 6.5 (Autolinks) & Section 6.6 (Raw HTML) inline atoms
// Uses ASCII control/space [\x00-\x20] per spec (matching markdown-it exactly, allowing NBSP).
const CM_OPEN_TAG_RE =
  /^<[A-Za-z][A-Za-z0-9-]*(?:[ \t\r\n]+[A-Za-z_:][A-Za-z0-9_.:-]*(?:[ \t\r\n]*=[ \t\r\n]*(?:[^"'=<>`\x00-\x20]+|'[^']*'|"[^"]*"))?)*[ \t\r\n]*\/?>/
const CM_CLOSE_TAG_RE = /^<\/[A-Za-z][A-Za-z0-9-]*[ \t\r\n]*>/
const CM_COMMENT_RE = /^<!--(?:>|->|[\s\S]*?-->)/
const CM_PI_RE = /^<\?[\s\S]*?\?>/
const CM_DECL_RE = /^<![A-Za-z]+[\s\S]*?>/
const CM_CDATA_RE = /^<!\[CDATA\[[\s\S]*?\]\]>/
const CM_URI_AUTOLINK_RE = /^<[A-Za-z][A-Za-z0-9+.-]{1,31}:[^<>\x00-\x20]*>/
const CM_EMAIL_AUTOLINK_RE =
  /^<[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*>/
const CM_SINGLE_LINE_OPEN_TAG_RE =
  /^ {0,3}<[A-Za-z][A-Za-z0-9-]*(?:[^\S\r\n]+[A-Za-z_:][A-Za-z0-9_.:-]*(?:[^\S\r\n]*=[^\S\r\n]*(?:[^"'=<>`\x00-\x20]+|'[^'\n]*'|"[^"\n]*"))?)*[^\S\r\n]*\/?>[^\S\r\n]*$/
const CM_SINGLE_LINE_CLOSE_TAG_RE = /^ {0,3}<\/[A-Za-z][A-Za-z0-9-]*[^\S\r\n]*>[^\S\r\n]*$/
const CM_HTML_BLOCK_PREFIX_RE = /^ {0,3}(?:<!--|<\?|<!\[CDATA\[|<![A-Za-z])/
export const ASCII_BLANK_LINE_RE = /^[ \t]*$/
const STRICT_FENCE_OPEN_RE = /^(`{3,}|~{3,})(.*)$/
const STRICT_FENCE_CLOSE_RE = /^ {0,3}(`{3,}|~{3,})[ \t]*$/

const HTML_BLOCK_PERSISTENT_OPENERS = [
  { open: /^ {0,3}<(?:pre|script|style|textarea)(?=[\s>]|$)/i, close: /<\/(?:pre|script|style|textarea)>/i },
  { open: /^ {0,3}<!--/, close: /-->/ },
  { open: /^ {0,3}<\?/, close: /\?>/ },
  { open: /^ {0,3}<![A-Za-z]/, close: />/ },
  { open: /^ {0,3}<!\[CDATA\[/, close: /\]\]>/ }
]

/**
 * CommonMark Section 4.6 persistent HTML block (Types 1-5) opener matcher.
 * Returns the closing RegExp (or null if line does not start a Type 1-5 block).
 */
export function matchPersistentHtmlBlockOpen(line) {
  const s = String(line ?? '')
  for (const rule of HTML_BLOCK_PERSISTENT_OPENERS) {
    if (rule.open.test(s)) return rule.close
  }
  return null
}

/**
 * CommonMark Section 4.5 strict 0-indent top-level fenced code opener.
 * Restricting to 0 leading spaces guarantees it cannot act as a list/container
 * closing fence; backtick fences forbid backticks inside the info string.
 */
export function parseStrictFenceOpen(line) {
  const m = String(line ?? '').match(STRICT_FENCE_OPEN_RE)
  if (!m) return null
  const tok = m[1]
  const info = m[2]
  if (tok[0] === '`' && info.includes('`')) return null
  return { token: tok, char: tok[0], len: tok.length, info }
}

export function isStrictFenceClose(line, fenceChar, fenceLen) {
  const m = String(line ?? '').match(STRICT_FENCE_CLOSE_RE)
  if (!m) return false
  const tok = m[1]
  return tok[0] === fenceChar && tok.length >= fenceLen
}

const DANGEROUS_HTML_TAG_RE =
  /<\s*\/?\s*(?:script|style|iframe|object|embed|svg|form|meta)\b|<\s*base(?=[\s/])(?!\s*\/?>)/i
const DANGEROUS_PROTO_NORM_RE = /(?:javascript|vbscript):|data:text\/html/i
const EVENT_ATTR_NAME_RE = /^on[a-z]+$/i
const VUE_ATTR_NAME_RE = /^(?:v-[a-z][a-z0-9-]*(?:[:.].*)?|[:@#].+)$/i
const STATIC_HEADER_ATTR_RE = /^  (?:model|codename|vendor|soc|form-factor|arch|stage|stage-text|summary)="[^"\r\n<>]*"$/
const HEADER_BIND_OPEN_RE = /^  :(?:specs|links)="\[$/
const HEADER_BIND_EMPTY_RE = /^  :(?:specs|links)="\[\]"$/
const HEADER_ARRAY_ITEM_RE =
  /^    \{ label: '(?:[^'"\\<>]|\\.)*', (?:value|href): '(?:[^'"\\<>]|\\.)*' \},?$/

function isTagNameChar(ch) {
  return !/[\t\r\n\f />]/.test(ch)
}

/**
 * Quote-aware HTML5/Vue-3 tag end scanner starting at str[startIdx] === '<'.
 * Returns index of closing '>' or -1 if not a valid tag start or unclosed.
 */
export function matchHtmlTagEnd(str, startIdx) {
  if (str[startIdx] !== '<') return -1
  let i = startIdx + 1
  if (str[i] === '/') i += 1
  if (i >= str.length || !/[A-Za-z]/.test(str[i])) return -1
  while (i < str.length && isTagNameChar(str[i])) i += 1
  if (i >= str.length) return -1
  const sep = str[i]
  if (sep !== '>' && sep !== '/' && !/\s/.test(sep)) return -1

  let quote = ''
  while (i < str.length) {
    const ch = str[i]
    if (quote) {
      if (ch === quote) quote = ''
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (ch === '>') {
      return i
    }
    i += 1
  }
  return -1
}

/**
 * Strict CommonMark 0.30 Section 6.5 / 6.6 inline atom scanner for backtick precedence.
 * Matches only valid CommonMark open/close tags, comments, PIs, declarations, CDATA, and autolinks.
 */
export function matchCommonMarkInlineAtomEnd(str, startIdx) {
  if (str[startIdx] !== '<') return -1
  const slice = str.slice(startIdx)
  const patterns = [
    CM_COMMENT_RE,
    CM_CDATA_RE,
    CM_PI_RE,
    CM_DECL_RE,
    CM_CLOSE_TAG_RE,
    CM_OPEN_TAG_RE,
    CM_URI_AUTOLINK_RE,
    CM_EMAIL_AUTOLINK_RE
  ]
  for (const rx of patterns) {
    const m = slice.match(rx)
    if (m) return startIdx + m[0].length - 1
  }
  return -1
}

export function isType67HtmlBlockOpen(line) {
  const s = String(line ?? '')
  if (CM_SINGLE_LINE_OPEN_TAG_RE.test(s) || CM_SINGLE_LINE_CLOSE_TAG_RE.test(s)) return true
  const m = s.match(/^ {0,3}<\/?([A-Za-z][A-Za-z0-9-]*)(?=[\s/>]|$)/)
  if (m && BLOCK_HTML_TAG_NAMES.has(m[1].toLowerCase())) return true
  return CM_HTML_BLOCK_PREFIX_RE.test(s)
}

export function isHtmlBlockParagraph(paraText) {
  const lines = String(paraText ?? '').replace(/\r\n?/g, '\n').split('\n')
  return lines.some((line) => isType67HtmlBlockOpen(line))
}

export function decodeHtmlEntitiesForProto(str) {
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

function hasDangerousProto(rawStr) {
  const norm = decodeHtmlEntitiesForProto(rawStr).replace(/[\s\x00-\x1f\x7f]+/g, '')
  return DANGEROUS_PROTO_NORM_RE.test(norm)
}

function readAttrValue(str, startIdx) {
  let i = startIdx
  while (i < str.length && /\s/.test(str[i])) i += 1
  if (i >= str.length) return { value: '', next: i }
  const q = str[i]
  if (q === '"' || q === "'") {
    const end = str.indexOf(q, i + 1)
    if (end < 0) return { value: str.slice(i + 1), next: str.length }
    return { value: str.slice(i + 1, end), next: end + 1 }
  }
  const begin = i
  while (i < str.length && !/[\s>]/.test(str[i])) i += 1
  return { value: str.slice(begin, i), next: i }
}

/**
 * HTML5-like attribute lexer for an opening tag body (between '<tagName' and '>').
 * Handles multiline whitespace before '=', quoted values containing '>', and
 * zero-whitespace attributes immediately following a closing quote.
 */
export function parseHtmlTagAttributes(tagText) {
  const s = String(tagText ?? '')
  const m = s.match(/^<\s*([A-Za-z][^\t\r\n\f />]*)/)
  if (!m) return []
  let i = m[0].length
  const end = s.endsWith('>') ? s.length - 1 : s.length
  const attrs = []

  while (i < end) {
    while (i < end && /[\s/]/.test(s[i])) i += 1
    if (i >= end) break
    const nameStart = i
    while (i < end && !/[\s=/>"']/.test(s[i])) i += 1
    const name = s.slice(nameStart, i)
    if (!name) {
      i += 1
      continue
    }
    while (i < end && /\s/.test(s[i])) i += 1
    let value = ''
    if (i < end && s[i] === '=') {
      const parsed = readAttrValue(s.slice(0, end), i + 1)
      value = parsed.value
      i = parsed.next
    }
    attrs.push({ name, value })
  }
  return attrs
}

export function auditHtmlOpenTag(tagText) {
  if (DANGEROUS_HTML_TAG_RE.test(tagText)) return 'forbidden_html_tag'
  for (const { name, value } of parseHtmlTagAttributes(tagText)) {
    if (EVENT_ATTR_NAME_RE.test(name)) return 'forbidden_event_handler'
    if (VUE_ATTR_NAME_RE.test(name)) return 'forbidden_vue_directive'
    if (value && hasDangerousProto(value)) return 'forbidden_javascript_url'
  }
  return null
}

function isSafeGeneratedDeviceHeader(paraText) {
  const lines = String(paraText ?? '').split('\n')
  if (lines.length < 3 || lines[0] !== '<DeviceHeader' || lines[lines.length - 1] !== '/>') return false
  let inArray = false
  for (let i = 1; i < lines.length - 1; i += 1) {
    const ln = lines[i]
    if (hasDangerousProto(ln)) return false
    if (!inArray) {
      if (STATIC_HEADER_ATTR_RE.test(ln) || HEADER_BIND_EMPTY_RE.test(ln)) continue
      if (HEADER_BIND_OPEN_RE.test(ln)) {
        inArray = true
        continue
      }
      return false
    }
    if (ln === '  ]"') {
      inArray = false
      continue
    }
    if (!HEADER_ARRAY_ITEM_RE.test(ln)) return false
  }
  return !inArray
}

function extractOpenTagSpans(text) {
  const spans = []
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] !== '<') continue
    const next = text[i + 1]
    if (!next || !/[A-Za-z]/.test(next)) continue
    const endIdx = matchHtmlTagEnd(text, i)
    if (endIdx >= 0) {
      spans.push(text.slice(i, endIdx + 1))
      continue
    }
    // Unclosed opening tag: audit remainder fail-closed, still continue scanning later '<' starts
    if (/^<[A-Za-z][^\t\r\n\f />]*(?:[\s/]|$)/.test(text.slice(i))) {
      spans.push(text.slice(i))
    }
  }
  return spans
}

export function findUnsafeMarkupInText(strippedText, { allowDeviceHeaderBlock = false } = {}) {
  const text = String(strippedText ?? '')
  if (allowDeviceHeaderBlock && isSafeGeneratedDeviceHeader(text)) return null
  if (DANGEROUS_HTML_TAG_RE.test(text)) return 'forbidden_html_tag'
  for (const tagText of extractOpenTagSpans(text)) {
    const violation = auditHtmlOpenTag(tagText)
    if (violation) return violation
  }
  if (/(?:^|[\s<"'/])on[a-z]+\s*=/i.test(text)) return 'forbidden_event_handler'
  if (/(?:^|[\s<"'/])v-[a-z][a-z0-9-]*\b/i.test(text) || /(?:^|[\s"'/])@[a-zA-Z0-9_.$[\]-]+\s*=/.test(text)) {
    return 'forbidden_vue_directive'
  }
  if (hasDangerousProto(text)) return 'forbidden_javascript_url'
  return null
}
