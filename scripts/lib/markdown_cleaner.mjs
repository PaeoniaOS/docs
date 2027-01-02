// SPDX-License-Identifier: Apache-2.0
/**
 * Markdown cleaner and Vue component expander for PaeoniaOS Agent-Ready mirrors.
 *
 * Strips VitePress frontmatter and UI chrome while preserving fenced code blocks
 * verbatim and expanding <DeviceHeader /> and <DeviceCatalog /> into pure Markdown.
 */

import fs from 'node:fs'
import { renderDeviceCatalogMarkdown } from './device_catalog_md.mjs'

export const DEFAULT_SITE_ORIGIN = 'https://paeoniaos.com'
export { renderDeviceCatalogMarkdown }

function unquoteYaml(raw) {
  const s = raw.trim()
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1)
  }
  return s
}

/**
 * Lightweight YAML frontmatter parser tailored to VitePress doc pages and layout: home.
 */
export function parseFrontmatter(rawText) {
  const norm = rawText.replace(/\r\n/g, '\n')
  if (!norm.startsWith('---\n')) {
    return { frontmatter: {}, body: norm }
  }
  const endIdx = norm.indexOf('\n---\n', 4)
  if (endIdx < 0) {
    return { frontmatter: {}, body: norm }
  }
  const fmBlock = norm.slice(4, endIdx)
  const body = norm.slice(endIdx + 5)
  const fm = {}
  const state = { inHero: false, inActions: false, currentAction: null }

  for (const line of fmBlock.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const indent = line.length - line.trimStart().length
    applyFrontmatterLine(fm, state, indent, trimmed)
  }
  return { frontmatter: fm, body }
}

function applyFrontmatterLine(fm, state, indent, trimmed) {
  if (indent === 0) {
    state.inHero = false
    state.inActions = false
    state.currentAction = null
    const colon = trimmed.indexOf(':')
    if (colon <= 0) return
    const key = trimmed.slice(0, colon).trim()
    const val = trimmed.slice(colon + 1).trim()
    if (key === 'hero') {
      fm.hero = { actions: [] }
      state.inHero = true
    } else if (val === 'true' || val === 'false') {
      fm[key] = val === 'true'
    } else if (val) {
      fm[key] = unquoteYaml(val)
    }
    return
  }

  if (state.inHero && indent === 2) {
    state.inActions = false
    state.currentAction = null
    const colon = trimmed.indexOf(':')
    if (colon <= 0) return
    const key = trimmed.slice(0, colon).trim()
    const val = trimmed.slice(colon + 1).trim()
    if (key === 'actions') {
      state.inActions = true
    } else if (val) {
      fm.hero[key] = unquoteYaml(val)
    }
    return
  }

  if (!state.inHero || !state.inActions || indent < 4) return
  if (trimmed.startsWith('- ')) {
    state.currentAction = {}
    fm.hero.actions.push(state.currentAction)
    const rest = trimmed.slice(2).trim()
    const colon = rest.indexOf(':')
    if (colon > 0) {
      state.currentAction[rest.slice(0, colon).trim()] = unquoteYaml(rest.slice(colon + 1))
    }
  } else if (state.currentAction) {
    const colon = trimmed.indexOf(':')
    if (colon > 0) {
      state.currentAction[trimmed.slice(0, colon).trim()] = unquoteYaml(trimmed.slice(colon + 1))
    }
  }
}

export function stripFencedCode(text) {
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
    if (!inCode) out.push(line)
  }
  return out.join('\n')
}

export function extractH1(markdown) {
  const m = markdown.match(/^#\s+(.+)$/m)
  return m ? m[1].replace(/`/g, '').trim() : ''
}

export function renderDeviceHeader(tagText, isZh) {
  const getAttr = (name) => {
    const m = tagText.match(new RegExp(`\\b${name}="([^"]*)"`))
    return m ? m[1].trim() : ''
  }
  const lines = []
  const model = getAttr('model')
  const codename = getAttr('codename')
  const soc = getAttr('soc')
  const stage = getAttr('stage')
  const arch = getAttr('arch')

  if (model) {
    const suffix = codename ? ` (\`${codename}\`)` : ''
    lines.push(isZh ? `- **机型**：${model}${suffix}` : `- **Model**: ${model}${suffix}`)
  }
  if (soc) {
    lines.push(isZh ? `- **芯片平台**：${soc}` : `- **SoC**: ${soc}`)
  }
  if (stage || arch) {
    const meta = [stage && `\`${stage}\``, arch && `\`${arch}\``].filter(Boolean).join(', ')
    lines.push(isZh ? `- **阶段与架构**：${meta}` : `- **Stage & Arch**: ${meta}`)
  }

  const specsMatch = tagText.match(/:specs="\[([\s\S]*?)\]"/)
  if (specsMatch) {
    const pairRe = /\{\s*label:\s*'([^']*)'\s*,\s*value:\s*'([^']*)'\s*\}/g
    let m
    while ((m = pairRe.exec(specsMatch[1])) !== null) {
      lines.push(isZh ? `- **${m[1]}**：${m[2]}` : `- **${m[1]}**: ${m[2]}`)
    }
  }

  const linksMatch = tagText.match(/:links="\[([\s\S]*?)\]"/)
  if (linksMatch) {
    const linkRe = /\{\s*label:\s*'([^']*)'\s*,\s*href:\s*'([^']*)'\s*\}/g
    const linkItems = []
    let m
    while ((m = linkRe.exec(linksMatch[1])) !== null) {
      linkItems.push(`[${m[1]}](${m[2]})`)
    }
    if (linkItems.length > 0) {
      lines.push(
        isZh
          ? `- **源码与清单**：${linkItems.join(' | ')}`
          : `- **Sources & Manifests**: ${linkItems.join(' | ')}`
      )
    }
  }
  return lines.length > 0 ? `\n${lines.join('\n')}\n` : ''
}

function cleanNonCodeSegment(seg, isZh, catalog) {
  let out = seg
  out = out.replace(/<DeviceHeader\b[\s\S]*?\/>/g, (match) => renderDeviceHeader(match, isZh))
  out = out.replace(/<DeviceCatalog\b[\s\S]*?(?:\/>|><\/DeviceCatalog>)/g, () =>
    renderDeviceCatalogMarkdown(catalog, isZh)
  )
  out = out.replace(/<[A-Z][A-Za-z0-9]*\b[\s\S]*?\/>/g, '')
  out = out.replace(/<[A-Z][A-Za-z0-9]*\b[^>]*>[\s\S]*?<\/[A-Z][A-Za-z0-9]*>/g, '')
  out = out.replace(/<div\b[^>]*>\s*/g, '')
  out = out.replace(/<\/div>/g, '')
  out = out.replace(/<img\b[^>]*\/?>/g, '')
  out = out.replace(/<a\s+id="[^"]*">\s*<\/a>/g, '')
  out = out.replace(/^(#{1,6}\s+.+?)\s+\{#[A-Za-z0-9_-]+\}[ \t]*$/gm, '$1')

  const cleanedLines = []
  for (const line of out.split('\n')) {
    const trimmed = line.trim()
    if (/^:::\s*code-group\s*$/.test(trimmed) || trimmed === ':::') continue
    const detailsMatch = trimmed.match(/^:::\s*details\s+(.+)$/)
    if (detailsMatch) {
      cleanedLines.push(`### ${detailsMatch[1].trim()}`, '')
      continue
    }
    const calloutMatch = trimmed.match(/^:::\s*(info|tip|warning|danger)(?:\s+(.*))?$/)
    if (calloutMatch) {
      const heading = calloutMatch[2] ? ` ${calloutMatch[2].trim()}` : ''
      cleanedLines.push(`> **${calloutMatch[1].toUpperCase()}**${heading}`)
      continue
    }
    cleanedLines.push(line)
  }
  return cleanedLines.join('\n')
}

function splitCodeSegments(body) {
  const segments = []
  let buf = []
  let inCode = false
  let fenceChar = ''
  let fenceLen = 0

  for (const line of body.split('\n')) {
    const m = line.match(/^\s*(`{3,}|~{3,})(.*)$/)
    if (!m) {
      buf.push(line)
      continue
    }
    const token = m[1]
    if (!inCode) {
      if (buf.length > 0) segments.push({ code: false, text: buf.join('\n') })
      buf = [`${token}${m[2].replace(/\s+\[[^\]]+\]\s*$/, '')}`]
      inCode = true
      fenceChar = token[0]
      fenceLen = token.length
      continue
    }
    if (token[0] === fenceChar && token.length >= fenceLen && m[2].trim() === '') {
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

function renderHomeHero(hero, isZh, siteOrigin) {
  const parts = [hero.name ? `# ${hero.name}: ${hero.text || ''}`.trim() : '# PaeoniaOS']
  if (hero.tagline) parts.push('', `> ${hero.tagline}`)
  if (!Array.isArray(hero.actions) || hero.actions.length === 0) {
    return parts.join('\n')
  }
  parts.push('', isZh ? '## 快速入口' : '## Quick Entry Routes', '')
  for (const act of hero.actions) {
    if (!act.text || !act.link) continue
    const abs = act.link.startsWith('http') ? act.link : `${siteOrigin}${act.link}`
    parts.push(`- [${act.text}](${abs})`)
  }
  return parts.join('\n')
}

function loadOptionalCatalog(options) {
  if (options && options.catalog) return options.catalog
  if (options && options.catalogPath && fs.existsSync(options.catalogPath)) {
    return JSON.parse(fs.readFileSync(options.catalogPath, 'utf8'))
  }
  return null
}

/**
 * Strip frontmatter, Vue components, and frontend wrappers while preserving fenced code blocks.
 */
export function cleanMarkdownDocument(rawText, relPath, siteOrigin = DEFAULT_SITE_ORIGIN, options = {}) {
  const isZh = relPath === 'zh/index.md' || relPath.startsWith('zh/')
  const { frontmatter, body } = parseFrontmatter(rawText)
  const catalog = loadOptionalCatalog(options)

  let cleaned = splitCodeSegments(body)
    .map((seg) => (seg.code ? seg.text : cleanNonCodeSegment(seg.text, isZh, catalog)))
    .join('\n')

  if (frontmatter.layout === 'home' && frontmatter.hero) {
    const heroMd = renderHomeHero(frontmatter.hero, isZh, siteOrigin)
    const extra = cleaned.trim()
    cleaned = extra ? `${heroMd}\n\n${extra}` : heroMd
  }

  cleaned = cleaned
    .split('\n')
    .map((l) => l.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  const title =
    frontmatter.title ||
    (frontmatter.hero && (frontmatter.hero.text || frontmatter.hero.name)) ||
    extractH1(cleaned) ||
    relPath
  const description = frontmatter.description || (frontmatter.hero && frontmatter.hero.tagline) || ''

  return {
    relPath,
    isZh,
    title: title.trim(),
    description: description.trim(),
    searchDisabled: frontmatter.search === false,
    markdown: `${cleaned}\n`
  }
}
