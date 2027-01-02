// SPDX-License-Identifier: Apache-2.0
/**
 * Upstream Markdown transformation layer for PaeoniaOS/docs Batch 3 aggregation.
 *
 * Responsibilities:
 *   - Strip GitHub README chrome (language switchers, centered icon/badge headers)
 *   - Convert GitHub <picture> diagrams into VitePress theme-aware wrappers and
 *     <details><summary> blocks into VitePress ::: details containers
 *   - Rewrite relative links, reference definitions, and relative images to
 *     GitHub absolute URLs (using reference-style links inside tables to keep
 *     table cells strictly within strict-p2 width bounds)
 *   - Escape bare Vue mustaches and placeholder angle tags outside code spans
 *   - Inject YAML frontmatter, provenance banner, optional [PLAN_ONLY] callout,
 *     and optional <DeviceHeader /> + device.yaml manifest summary
 */

import path from 'node:path'
import {
  parseSimpleDeviceYaml,
  renderDeviceHeaderTag,
  renderDeviceYamlSummary
} from './device_yaml_header.mjs'

export { parseSimpleDeviceYaml, renderDeviceHeaderTag, renderDeviceYamlSummary }

const FENCE_RE = /^\s*(`{3,}|~{3,})(.*)$/
const LANG_SWITCH_RE =
  /^\s*(?:\*\*English\*\*\s*\|\s*\[简体中文\]\([^)]+\)|\[English\]\([^)]+\)\s*\|\s*\*\*简体中文\*\*)\s*$/
const IMAGE_EXT_RE = /\.(?:svg|png|jpe?g|webp|gif|ico)$/i
const ALLOWED_HTML_TAGS = new Set([
  'a', 'abbr', 'b', 'blockquote', 'br', 'code', 'details', 'div', 'em',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'kbd', 'li', 'ol',
  'p', 'picture', 'pre', 's', 'small', 'source', 'span', 'strong', 'sub',
  'summary', 'sup', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'ul',
  'DeviceHeader', 'DeviceCatalog', 'StageBadge', 'HomeShowcase', 'RepoGrid', 'ArchitectureDiagram'
])

function yamlQuote(str) {
  const clean = String(str ?? '').replace(/\r?\n/g, ' ').trim()
  if (/[:#"'[\]{},&*?|>!%@`]|^\s|\s$/.test(clean)) {
    return JSON.stringify(clean)
  }
  return clean
}

function splitFencedSegments(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const segments = []
  let buf = []
  let inCode = false
  let fenceChar = ''
  let fenceLen = 0

  for (const line of lines) {
    const m = line.match(FENCE_RE)
    if (!m) {
      buf.push(line)
      continue
    }
    const tok = m[1]
    if (!inCode) {
      if (buf.length > 0) segments.push({ code: false, text: buf.join('\n') })
      buf = [line]
      inCode = true
      fenceChar = tok[0]
      fenceLen = tok.length
      continue
    }
    if (tok[0] === fenceChar && tok.length >= fenceLen && m[2].trim() === '') {
      buf.push(line)
      segments.push({ code: true, text: buf.join('\n') })
      buf = []
      inCode = false
      continue
    }
    buf.push(line)
  }
  if (buf.length > 0) segments.push({ code: inCode, text: buf.join('\n') })
  return segments
}

function transformOutsideInlineCode(text, fn) {
  const parts = text.split(/(`+[^`]*`+)/g)
  for (let i = 0; i < parts.length; i += 2) {
    parts[i] = fn(parts[i])
  }
  return parts.join('')
}

export function resolveRepoRelativeUrl(rawHref, source, { isImage = false } = {}) {
  const trimmed = String(rawHref ?? '').trim()
  if (!trimmed || /^(?:https?:|mailto:|tel:|data:|#|\/)/i.test(trimmed)) {
    return trimmed
  }
  const hashIdx = trimmed.indexOf('#')
  const beforeHash = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed
  const fragment = hashIdx >= 0 ? trimmed.slice(hashIdx) : ''
  const queryIdx = beforeHash.indexOf('?')
  const rawPath = queryIdx >= 0 ? beforeHash.slice(0, queryIdx) : beforeHash
  if (!rawPath) return trimmed

  const baseDir = path.posix.dirname(source.path)
  const joined = baseDir === '.' ? rawPath : path.posix.join(baseDir, rawPath)
  const norm = path.posix.normalize(joined)
  if (norm === '..' || norm.startsWith('../') || norm.startsWith('/')) {
    return trimmed
  }
  const cleanNorm = norm.replace(/\/+$/, '')
  if (isImage || IMAGE_EXT_RE.test(cleanNorm)) {
    return `https://raw.githubusercontent.com/${source.org}/${source.repo}/${source.ref}/${cleanNorm}`
  }
  const isDir = rawPath.endsWith('/') || cleanNorm === ''
  const kind = isDir ? 'tree' : 'blob'
  const suffix = cleanNorm ? `/${cleanNorm}` : ''
  return `https://github.com/${source.org}/${source.repo}/${kind}/${source.ref}${suffix}${fragment}`
}

function convertGithubPictureDiagrams(text) {
  const picRe = /<p\s+align="center">\s*<picture>([\s\S]*?)<\/picture>\s*<\/p>/gi
  return text.replace(picRe, (whole, inner) => {
    const darkMatch = inner.match(
      /prefers-color-scheme:\s*dark[^>]*srcset="https:\/\/raw\.githubusercontent\.com\/PaeoniaOS\/\.github\/main\/brand\/diagrams\/([A-Za-z0-9._-]+\.svg)"/i
    )
    const lightMatch = inner.match(
      /prefers-color-scheme:\s*light[^>]*srcset="https:\/\/raw\.githubusercontent\.com\/PaeoniaOS\/\.github\/main\/brand\/diagrams\/([A-Za-z0-9._-]+\.svg)"/i
    )
    const altMatch = inner.match(/\balt="([^"]*)"/i)
    if (!darkMatch || !lightMatch) return whole
    const alt = altMatch ? altMatch[1] : 'PaeoniaOS architecture diagram'
    return [
      '<div class="paeonia-diagram-wrap">',
      `  <img src="/diagrams/${lightMatch[1]}" alt="${alt}" class="vp-diagram-light" />`,
      `  <img src="/diagrams/${darkMatch[1]}" alt="${alt}" class="vp-diagram-dark" />`,
      '</div>'
    ].join('\n')
  })
}

function convertDetailsBlocks(text) {
  let out = text.replace(/<details>\s*<summary>([\s\S]*?)<\/summary>/gi, (_whole, rawSummary) => {
    const title = rawSummary.replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
    return `::: details ${title}\n`
  })
  out = out.replace(/<\/details>/gi, '\n:::')
  return out
}

function stripReadmeTopChrome(text, transforms) {
  let out = text
  if (transforms.strip_lang_switch !== false) {
    const lines = out.split('\n')
    let idx = 0
    while (idx < lines.length && !lines[idx].trim()) idx += 1
    if (idx < lines.length && LANG_SWITCH_RE.test(lines[idx])) {
      lines.splice(idx, 1)
      out = lines.join('\n')
    }
  }

  if (transforms.strip_centered_header !== false) {
    out = out.replace(/^\s*<div\s+align="center">[\s\S]*?<\/div>\s*/i, '')
    let progress = true
    while (progress) {
      progress = false
      const pMatch = out.match(/^\s*<p\s+align="center">([\s\S]*?)<\/p>\s*/i)
      if (pMatch && !/<picture>/i.test(pMatch[1])) {
        out = out.slice(pMatch[0].length)
        progress = true
        continue
      }
      const hMatch = out.match(/^\s*<h1\s+align="center">[\s\S]*?<\/h1>\s*/i)
      if (hMatch) {
        out = out.slice(hMatch[0].length)
        progress = true
      }
    }
  }

  out = out.replace(/^\s*#\s+[^\n]+\n+/, '')
  out = out.replace(/^\s*<h1\b[^>]*>[\s\S]*?<\/h1>\s*/i, '')
  return out
}

function escapeVueInSegment(text) {
  return transformOutsideInlineCode(text, (chunk) => {
    let res = chunk.replace(/\{\{([\s\S]*?)\}\}/g, '&#123;&#123;$1&#125;&#125;')
    res = res.replace(/<(\/?)([A-Za-z\u4e00-\u9fff][A-Za-z0-9\u4e00-\u9fff._-]*)([^>]*)>/g, (m, slash, tag, rest) => {
      if (ALLOWED_HTML_TAGS.has(tag) || /^https?:/i.test(tag + rest) || rest.includes('://')) return m
      return `&lt;${slash}${tag}${rest}&gt;`
    })
    return res
  })
}

const LINE_LINK_TOKEN_RE =
  /(`+[^`]*`+)|(<img\b[^>]*?\bsrc="[^"]+"[^>]*?>)|(!?)\[((?:`[^`]*`|[^\]])+)\]\(([^)\s]+)(\s+"[^"]*")?\)/gi

function rewriteLinkToken(isTableRow, source, refDefs, codeSpan, imgTag, bang, label, href, title = '') {
  if (codeSpan) return codeSpan
  if (imgTag) {
    return imgTag.replace(/\bsrc="([^"]+)"/i, (_im, srcUrl) => {
      return `src="${resolveRepoRelativeUrl(srcUrl, source, { isImage: true })}"`
    })
  }
  const resolved = resolveRepoRelativeUrl(href, source, { isImage: bang === '!' })
  if (isTableRow && !bang && (resolved !== href || resolved.length >= 50)) {
    const refId = `up-${refDefs.length + 1}`
    refDefs.push(`[${refId}]: ${resolved}`)
    return `[${label}][${refId}]`
  }
  return `${bang}[${label}](${resolved}${title})`
}

function rewriteLinksInSegment(text, source, refDefs) {
  return text
    .split('\n')
    .map((line) => {
      const defMatch = line.match(/^(\s*\[[^\]]+\]:\s*)(\S+)(.*)$/)
      if (defMatch) return `${defMatch[1]}${resolveRepoRelativeUrl(defMatch[2], source)}${defMatch[3]}`
      const isTableRow = line.trim().startsWith('|') && line.includes('|')
      return line.replace(LINE_LINK_TOKEN_RE, (_m, codeSpan, imgTag, bang, label, href, title) =>
        rewriteLinkToken(isTableRow, source, refDefs, codeSpan, imgTag, bang, label, href, title)
      )
    })
    .join('\n')
}

export function transformUpstreamMarkdown(rawMarkdown, entry, { deviceYamlText = null } = {}) {
  const isZh = entry.lang === 'zh'
  const transforms = entry.transforms || {}
  const source = entry.source
  const refDefs = []

  const segments = splitFencedSegments(rawMarkdown)
  let isFirstNonCode = true
  const processed = segments.map((seg) => {
    if (seg.code) return seg.text
    let text = seg.text
    if (isFirstNonCode) {
      text = stripReadmeTopChrome(text, transforms)
      isFirstNonCode = false
    }
    if (transforms.convert_github_diagrams !== false) text = convertGithubPictureDiagrams(text)
    if (transforms.convert_details !== false) text = convertDetailsBlocks(text)
    if (transforms.rewrite_relative_links !== false) text = rewriteLinksInSegment(text, source, refDefs)
    if (transforms.escape_vue_syntax !== false) text = escapeVueInSegment(text)
    return text
  })

  const yamlData = deviceYamlText ? parseSimpleDeviceYaml(deviceYamlText) : null
  const sourceUrl = `https://github.com/${source.org}/${source.repo}/blob/${source.ref}/${source.path}`
  const parts = [
    '---',
    `title: ${yamlQuote(entry.frontmatter.title)}`,
    `description: ${yamlQuote(entry.frontmatter.description)}`,
    '---',
    '',
    `# ${entry.frontmatter.title}`
  ]

  if (entry.honesty_banner && entry.honesty_banner.text) {
    const tag = String(entry.honesty_banner.type || 'note').toUpperCase()
    const titlePrefix = entry.honesty_banner.title ? `**${entry.honesty_banner.title}** ` : ''
    parts.push('', `> [!${tag}]`, `> ${titlePrefix}${entry.honesty_banner.text}`)
  }

  if (entry.header_card) {
    parts.push('', renderDeviceHeaderTag(entry.header_card, yamlData, entry.lang))
  }

  parts.push(
    '',
    isZh
      ? `*本页在构建期自动同步自唯一权威源 [\`${source.org}/${source.repo}/${source.path}\`](${sourceUrl})。*`
      : `*Auto-synced at build time from single source of truth [\`${source.org}/${source.repo}/${source.path}\`](${sourceUrl}).*`
  )

  const body = processed.join('\n').replace(/\n{3,}/g, '\n\n').trim()
  if (body) parts.push('', body)

  const yamlSummary = renderDeviceYamlSummary(yamlData, isZh)
  if (yamlSummary) parts.push('', yamlSummary)

  if (refDefs.length > 0) parts.push('', refDefs.join('\n'))

  return `${parts.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`
}
