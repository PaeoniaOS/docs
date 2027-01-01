// SPDX-License-Identifier: Apache-2.0
/**
 * Zero-dependency ESM generator for PaeoniaOS Agent-Ready documentation artifacts.
 *
 * Emits into VitePress outDir (default: docs/.vitepress/dist):
 *   - /llms.txt and /zh/llms.txt (structured bilingual indexes pointing to .md routes)
 *   - /llms-full.txt and /zh/llms-full.txt (clean full-site Markdown bundles)
 *   - /mcp-docs-index.json and /zh/mcp-docs-index.json (deterministic RAG/MCP chunk indexes)
 *   - 1:1 clean Markdown mirrors at dist/<route>.md for every docs/<route>.md page
 */

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const DEFAULT_SITE_ORIGIN = 'https://paeoniaos.com'

const SECTION_ORDER = [
  {
    id: 'guide',
    enTitle: '1. Build & Guide (`/guide/` & `/ops/`)',
    zhTitle: '1. 构建与上手（`/zh/guide/` 与 `/zh/ops/`）',
    routes: [
      'index.md',
      'guide/index.md',
      'guide/getting-started.md',
      'guide/ci-and-building.md',
      'guide/byof-workflow.md',
      'guide/storage-and-partitions.md',
      'ops/index.md',
      'ops/sideload-and-logs.md',
      'guide/hotbind-iteration.md',
      'guide/faq.md'
    ]
  },
  {
    id: 'porting',
    enTitle: '2. Port a Device (`/porting/`)',
    zhTitle: '2. 移植设备（`/zh/porting/`）',
    routes: [
      'porting/index.md',
      'porting/stages.md',
      'porting/manifest-schema.md',
      'porting/subsystems.md'
    ]
  },
  {
    id: 'devices',
    enTitle: '3. Supported Devices (`/devices/`)',
    zhTitle: '3. 设备支持（`/zh/devices/`）',
    routes: [
      'devices/index.md',
      'devices/xiaomi-dijun.md',
      'devices/huawei-qingyun-l420x.md'
    ]
  },
  {
    id: 'reference',
    enTitle: '4. Technical Reference (`/reference/`, `/tools/`, `/community/`, `/legal/`)',
    zhTitle: '4. 技术参考（`/zh/reference/`、`/zh/tools/`、`/zh/community/`、`/zh/legal/`）',
    routes: [
      'reference/index.md',
      'reference/contracts.md',
      'reference/negative-results.md',
      'reference/concepts/overview.md',
      'reference/concepts/boot-and-storage.md',
      'reference/concepts/graphics-and-sidecar.md',
      'reference/concepts/security-and-power.md',
      'reference/concepts/recovery-and-plugins.md',
      'reference/concepts/open-silicon-tracks.md',
      'tools/core.md',
      'tools/builder.md',
      'tools/gki-sdk.md',
      'tools/recovery.md',
      'tools/plugins.md',
      'community/references.md',
      'community/acknowledgements.md',
      'community/contributing.md',
      'community/roadmap.md',
      'community/changelog.md',
      'legal/compliance.md'
    ]
  }
]

const ROUTE_TAGS = {
  'guide/byof-workflow.md': '[PLAN_ONLY: ohos-plan / byof-plan are offline dry-run planners]',
  'tools/builder.md': '[PLAN_ONLY: ohos-plan / byof-plan are offline dry-run planners]',
  'reference/concepts/overview.md': '[SCAFFOLD_ONLY: mesa-ohos & ohos-kernel-drivers have no source code yet]'
}

const ROUTE_TAGS_ZH = {
  'guide/byof-workflow.md': '[PLAN_ONLY：ohos-plan / byof-plan 仅为离线演练规划器]',
  'tools/builder.md': '[PLAN_ONLY：ohos-plan / byof-plan 仅为离线演练规划器]',
  'reference/concepts/overview.md': '[SCAFFOLD_ONLY：mesa-ohos 与 ohos-kernel-drivers 尚无源码]'
}

const HONESTY_TAG_RE = /\b(?:SCAFFOLD_ONLY|PLAN_ONLY|POC_ONLY|RFC_ONLY|DRAFT_ONLY|STUB_ONLY|MOCK_ONLY|PREVIEW_ONLY|WIP_ONLY|PARTIAL_ONLY)\b/g
const NR_ID_RE = /\bNR-\d{2}\b/g
const CONTRACT_ID_RE =
  /\b(?:device\.yaml|capabilities\.json|device\.schema\.json|stage1_router\.h|dijun_boot_ctrl\.h|rec_boot_ctrl\.h|dijun_sidecar_protocol\.h|djbc_block_t|dijun_sc_hdr|dijun_bionic_tcb_t|stage1_slot_t|stage1_route_t|stage1_prepare_early_devfs|stage1_load_early_modules|stage1_decide_route|djbc_consume_oneshot|gki-abi-gate|gki-kmi-check|gki-kcfi-ko-gate|gki-btf-diff|gki-module-inventory|gki-mkdtboimg|gki-fdtdiff|validate_registry\.py|(?:CONTRACT|ABI)-[A-Z0-9][A-Z0-9_-]*)\b/g

function extractSortedMatches(text, re) {
  const found = new Set()
  const rx = new RegExp(re.source, re.flags)
  let m
  while ((m = rx.exec(text)) !== null) {
    found.add(m[0])
  }
  return [...found].sort()
}

export function extractHonestyTags(text, routeTag = '') {
  const found = new Set(extractSortedMatches(text, HONESTY_TAG_RE))
  if (routeTag) {
    for (const tag of extractSortedMatches(routeTag, HONESTY_TAG_RE)) {
      found.add(tag)
    }
  }
  return [...found].sort()
}

export function extractContractIds(text) {
  return extractSortedMatches(text, CONTRACT_ID_RE)
}

export function extractNrIds(text) {
  return extractSortedMatches(text, NR_ID_RE)
}

export function computeChunkSha256(chunk) {
  const canonical = JSON.stringify({
    chunk_id: chunk.chunk_id,
    heading: chunk.heading,
    body: chunk.body,
    honesty_tags: chunk.honesty_tags,
    contract_ids: chunk.contract_ids,
    nr_ids: chunk.nr_ids,
    md_url: chunk.md_url
  })
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex')
}

export function splitMarkdownChunks(markdown, fallbackHeading = '') {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const chunks = []
  let inCode = false
  let fenceChar = ''
  let fenceLen = 0
  let currentHeading = (fallbackHeading || '').trim()
  let currentLines = []
  let hasHeadingLine = false

  const flush = () => {
    const body = currentLines.join('\n').trim()
    if (!body) {
      currentLines = []
      hasHeadingLine = false
      return
    }
    // Skip bare ##/### wrapper headings that contain no prose/table/code before the next heading
    if (hasHeadingLine) {
      const nonHeading = currentLines.slice(1).join('\n').trim()
      if (!nonHeading) {
        currentLines = []
        hasHeadingLine = false
        return
      }
    }
    const heading = currentHeading || (fallbackHeading || '').trim()
    chunks.push({ heading, body })
    currentLines = []
    hasHeadingLine = false
  }

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})(.*)$/)
    if (fenceMatch) {
      const token = fenceMatch[1]
      if (!inCode) {
        inCode = true
        fenceChar = token[0]
        fenceLen = token.length
        currentLines.push(line)
        continue
      }
      if (token[0] === fenceChar && token.length >= fenceLen && fenceMatch[2].trim() === '') {
        inCode = false
        currentLines.push(line)
        continue
      }
    }

    if (!inCode) {
      const h23Match = line.match(/^#{2,3}\s+(.+?)\s*$/)
      if (h23Match) {
        flush()
        currentHeading = h23Match[1].replace(/`/g, '').trim()
        currentLines = [line]
        hasHeadingLine = true
        continue
      }
      if (!hasHeadingLine && currentLines.length === 0) {
        const h1Match = line.match(/^#\s+(.+?)\s*$/)
        if (h1Match) {
          currentHeading = h1Match[1].replace(/`/g, '').trim()
        }
      }
    }
    currentLines.push(line)
  }
  flush()

  if (chunks.length === 0) {
    const fallbackBody = markdown.replace(/\r\n/g, '\n').trim()
    if (fallbackBody) {
      chunks.push({
        heading: (fallbackHeading || extractH1(fallbackBody) || 'Document').trim(),
        body: fallbackBody
      })
    }
  }
  return chunks
}

function collectOrderedPages(pages, isZh) {
  const byLocalRoute = new Map()
  for (const p of pages) {
    if (p.searchDisabled) continue
    const localKey = isZh ? p.relPath.replace(/^zh\//, '') : p.relPath
    byLocalRoute.set(localKey, p)
  }

  const ordered = []
  const seen = new Set()
  for (const sec of SECTION_ORDER) {
    const sectionTitle = isZh ? sec.zhTitle : sec.enTitle
    for (const localRoute of sec.routes) {
      const p = byLocalRoute.get(localRoute)
      if (p) {
        ordered.push({ page: p, localRoute, section: sectionTitle })
        seen.add(localRoute)
      }
    }
  }
  const extraSection = isZh ? '其他页面' : 'Additional Pages'
  for (const [localRoute, p] of [...byLocalRoute.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (!seen.has(localRoute)) {
      ordered.push({ page: p, localRoute, section: extraSection })
    }
  }
  return ordered
}

export function buildMcpDocsIndex(pages, isZh, siteOrigin = DEFAULT_SITE_ORIGIN) {
  const cleanOrigin = siteOrigin.replace(/\/+$/, '')
  const lang = isZh ? 'zh' : 'en'
  const tagsMap = isZh ? ROUTE_TAGS_ZH : ROUTE_TAGS
  const ordered = collectOrderedPages(pages, isZh)
  const chunks = []

  for (const { page, localRoute, section } of ordered) {
    const route = `/${page.relPath}`
    const mdUrl = `${cleanOrigin}${route}`
    const routeTag = tagsMap[localRoute] || ''
    const parts = splitMarkdownChunks(page.markdown, page.title)

    for (let i = 0; i < parts.length; i += 1) {
      const { heading, body } = parts[i]
      const combined = `${heading}\n${body}`
      const chunk = {
        chunk_id: `${route}#${i}`,
        lang,
        route,
        md_url: mdUrl,
        section,
        heading,
        body,
        honesty_tags: extractHonestyTags(combined, routeTag),
        contract_ids: extractContractIds(combined),
        nr_ids: extractNrIds(combined)
      }
      chunk.sha256 = computeChunkSha256(chunk)
      chunks.push(chunk)
    }
  }

  return {
    schema_version: 1,
    lang,
    site_url: cleanOrigin,
    generated_by: 'gen_llms_artifacts.mjs',
    source_pages: ordered.length,
    chunk_count: chunks.length,
    chunks
  }
}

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
  const lines = fmBlock.split('\n')

  let inHero = false
  let inActions = false
  let currentAction = null

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const indent = line.length - line.trimStart().length
    const trimmed = line.trim()

    if (indent === 0) {
      inHero = false
      inActions = false
      currentAction = null
      const colon = trimmed.indexOf(':')
      if (colon > 0) {
        const key = trimmed.slice(0, colon).trim()
        const val = trimmed.slice(colon + 1).trim()
        if (key === 'hero') {
          fm.hero = { actions: [] }
          inHero = true
        } else if (val === 'true') {
          fm[key] = true
        } else if (val === 'false') {
          fm[key] = false
        } else if (val) {
          fm[key] = unquoteYaml(val)
        }
      }
      continue
    }

    if (inHero && indent === 2) {
      inActions = false
      currentAction = null
      const colon = trimmed.indexOf(':')
      if (colon > 0) {
        const key = trimmed.slice(0, colon).trim()
        const val = trimmed.slice(colon + 1).trim()
        if (key === 'actions') {
          inActions = true
        } else if (val) {
          fm.hero[key] = unquoteYaml(val)
        }
      }
      continue
    }

    if (inHero && inActions && indent >= 4) {
      if (trimmed.startsWith('- ')) {
        currentAction = {}
        fm.hero.actions.push(currentAction)
        const rest = trimmed.slice(2).trim()
        const colon = rest.indexOf(':')
        if (colon > 0) {
          currentAction[rest.slice(0, colon).trim()] = unquoteYaml(rest.slice(colon + 1))
        }
      } else if (currentAction) {
        const colon = trimmed.indexOf(':')
        if (colon > 0) {
          currentAction[trimmed.slice(0, colon).trim()] = unquoteYaml(trimmed.slice(colon + 1))
        }
      }
    }
  }

  return { frontmatter: fm, body }
}

function renderDeviceHeader(tagText, isZh) {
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
    lines.push(isZh ? `- **机型**：${model}${codename ? ` (\`${codename}\`)` : ''}` : `- **Model**: ${model}${codename ? ` (\`${codename}\`)` : ''}`)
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
      lines.push(isZh ? `- **源码与清单**：${linkItems.join(' | ')}` : `- **Sources & Manifests**: ${linkItems.join(' | ')}`)
    }
  }

  return lines.length > 0 ? `\n${lines.join('\n')}\n` : ''
}

function cleanNonCodeSegment(seg, isZh) {
  let out = seg

  // Replace DeviceHeader Vue component with plain Markdown metadata bullets
  out = out.replace(/<DeviceHeader\b[\s\S]*?\/>/g, (match) => renderDeviceHeader(match, isZh))

  // Strip self-closing and paired PascalCase Vue components (HomeShowcase, ArchitectureDiagram, RepoGrid, StageBadge, etc.)
  out = out.replace(/<[A-Z][A-Za-z0-9]*\b[\s\S]*?\/>/g, '')
  out = out.replace(/<[A-Z][A-Za-z0-9]*\b[^>]*>[\s\S]*?<\/[A-Z][A-Za-z0-9]*>/g, '')

  // Strip frontend diagram wrapper divs and theme-switched <img> elements
  out = out.replace(/<div\b[^>]*>\s*/g, '')
  out = out.replace(/<\/div>/g, '')
  out = out.replace(/<img\b[^>]*\/?>/g, '')

  // Strip empty inline HTML anchor tags (<a id="..."></a>)
  out = out.replace(/<a\s+id="[^"]*">\s*<\/a>/g, '')

  // Strip VitePress heading anchor syntax: ## Heading {#id} -> ## Heading
  out = out.replace(/^(#{1,6}\s+.+?)\s+\{#[A-Za-z0-9_-]+\}[ \t]*$/gm, '$1')

  // Flatten VitePress custom containers (::: code-group, ::: details ..., :::)
  const lines = out.split('\n')
  const cleanedLines = []
  for (const line of lines) {
    const trimmed = line.trim()
    if (/^:::\s*code-group\s*$/.test(trimmed)) {
      continue
    }
    const detailsMatch = trimmed.match(/^:::\s*details\s+(.+)$/)
    if (detailsMatch) {
      cleanedLines.push(`### ${detailsMatch[1].trim()}`)
      cleanedLines.push('')
      continue
    }
    const calloutMatch = trimmed.match(/^:::\s*(info|tip|warning|danger)(?:\s+(.*))?$/)
    if (calloutMatch) {
      const kind = calloutMatch[1].toUpperCase()
      const heading = calloutMatch[2] ? ` ${calloutMatch[2].trim()}` : ''
      cleanedLines.push(`> **${kind}**${heading}`)
      continue
    }
    if (trimmed === ':::') {
      continue
    }
    cleanedLines.push(line)
  }
  out = cleanedLines.join('\n')

  return out
}

/**
 * Strip frontmatter, Vue components, and frontend wrappers while preserving fenced code blocks.
 */
export function cleanMarkdownDocument(rawText, relPath, siteOrigin = DEFAULT_SITE_ORIGIN) {
  const isZh = relPath === 'zh/index.md' || relPath.startsWith('zh/')
  const { frontmatter, body } = parseFrontmatter(rawText)

  // Split by fenced code blocks (```...```) so code samples remain verbatim
  const lines = body.split('\n')
  const segments = []
  let buf = []
  let inCode = false
  let fenceChar = ''
  let fenceLen = 0

  for (const line of lines) {
    const m = line.match(/^\s*(`{3,}|~{3,})(.*)$/)
    if (m) {
      const token = m[1]
      if (!inCode) {
        if (buf.length > 0) {
          segments.push({ code: false, text: buf.join('\n') })
          buf = []
        }
        inCode = true
        fenceChar = token[0]
        fenceLen = token.length
        // Normalize VitePress code-group tab suffix: ```bash [Manifest] -> ```bash
        const info = m[2].replace(/\s+\[[^\]]+\]\s*$/, '')
        buf.push(`${token}${info}`)
        continue
      } else if (token[0] === fenceChar && token.length >= fenceLen && m[2].trim() === '') {
        buf.push(line)
        segments.push({ code: true, text: buf.join('\n') })
        buf = []
        inCode = false
        continue
      }
    }
    buf.push(line)
  }
  if (buf.length > 0) {
    segments.push({ code: inCode, text: buf.join('\n') })
  }

  let cleaned = segments
    .map((seg) => (seg.code ? seg.text : cleanNonCodeSegment(seg.text, isZh)))
    .join('\n')

  // Synthesize readable Markdown for VitePress layout: home pages
  if (frontmatter.layout === 'home' && frontmatter.hero) {
    const hero = frontmatter.hero
    const parts = []
    const heading = hero.name ? `# ${hero.name}: ${hero.text || ''}`.trim() : '# PaeoniaOS'
    parts.push(heading)
    if (hero.tagline) {
      parts.push('')
      parts.push(`> ${hero.tagline}`)
    }
    if (Array.isArray(hero.actions) && hero.actions.length > 0) {
      parts.push('')
      parts.push(isZh ? '## 快速入口' : '## Quick Entry Routes')
      parts.push('')
      for (const act of hero.actions) {
        if (act.text && act.link) {
          const abs = act.link.startsWith('http') ? act.link : `${siteOrigin}${act.link}`
          parts.push(`- [${act.text}](${abs})`)
        }
      }
    }
    const extra = cleaned.trim()
    cleaned = extra ? `${parts.join('\n')}\n\n${extra}` : parts.join('\n')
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
  const description =
    frontmatter.description ||
    (frontmatter.hero && frontmatter.hero.tagline) ||
    ''

  return {
    relPath,
    isZh,
    title: title.trim(),
    description: description.trim(),
    searchDisabled: frontmatter.search === false,
    markdown: `${cleaned}\n`
  }
}

function extractH1(markdown) {
  const m = markdown.match(/^#\s+(.+)$/m)
  return m ? m[1].replace(/`/g, '').trim() : ''
}

function walkMarkdownFiles(dir, baseDir = dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.vitepress' || entry.name === 'node_modules' || entry.name === 'public') {
      continue
    }
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...walkMarkdownFiles(full, baseDir))
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/')
      out.push({ rel, full })
    }
  }
  return out.sort((a, b) => a.rel.localeCompare(b.rel))
}

function buildIndexMarkdown(pages, isZh, siteOrigin) {
  const byLocalRoute = new Map()
  for (const p of pages) {
    if (p.searchDisabled) continue
    const localKey = isZh ? p.relPath.replace(/^zh\//, '') : p.relPath
    byLocalRoute.set(localKey, p)
  }

  const lines = []
  if (!isZh) {
    lines.push('# PaeoniaOS Documentation')
    lines.push('')
    lines.push(
      '> Bringing HarmonyOS to more devices. PaeoniaOS is not a standalone operating system or distribution; ' +
        'it provides open-source hardware adaptation (BSP), GKI 6.x verification tools, graphical recovery, ' +
        'and multi-SoC workspace manifests for running HarmonyOS & OpenHarmony on non-native ARM64 and x86_64 hardware. ' +
        'Zero proprietary firmware or commercial binaries are hosted in public Git repositories or GitHub Releases. ' +
        'Builds use upstream OpenHarmony + Mesa 3D (Route A) or local BYOF synthesis from read-only partitions pulled off the user\'s own unlocked device (Route B).'
    )
    lines.push('')
    lines.push('## Ecosystem Topology (16 Dual-Org Public + 6 Personal Companion Repos; 11 SoCs / 15 Devices)')
    lines.push('')
    lines.push(
      '- **PaeoniaOS (11 Public Repos)**: `PaeoniaOS` (Apache-2.0, `./paeonia` CLI & `manifests/`), `.github` (MIT), `docs` (CC-BY-4.0 / Apache-2.0), ' +
        '`core` (Apache-2.0), `builder` (Apache-2.0, manifest validator; `ohos-plan` and `byof-plan` are `[PLAN_ONLY]` offline dry-run planners), ' +
        '`gki-sdk` (MIT, 9 pure-Python offline tools), `recovery` (Apache-2.0 + MIT LVGL), ' +
        '`ohos-kernel-drivers` (GPL-2.0-only, `[SCAFFOLD_ONLY]` RFC / Directory Scaffold, No Source Code Yet), ' +
        '`mesa-ohos` (MIT, `[SCAFFOLD_ONLY]` RFC / Directory Scaffold, No Source Code Yet), ' +
        '`devices` (Apache-2.0), `plugin` (per-directory isolated multi-license plugins).'
    )
    lines.push(
      '- **PaeoniaOS-Devices (5 Public + 55 Private 2+2 Incubation/Firmware Repos)**: `.github` (MIT), `xiaomi-xring-o1-bsp`, `xiaomi-xring-o1-kernel`, ' +
        '`hisilicon-charlotte-bsp`, `hisilicon-charlotte-kernel`. Covers **11 SoCs and 15 confirmed devices** ' +
        '(2 maintained: `xiaomi/dijun` Stage 3, `huawei/qingyun-l420x` Stage 1; 13 incubating: `xiaomi/jinghu`, `xiaomi/violin`, `apple/snowcastle`, ' +
        '`oppo/r11s`, `oneplus/opd2513`, `honor/aap-an00`, `xiaomi/dada` on Qualcomm `SM8750`, `xiaomi/sheng`, `huawei/dby-w09`, `xiaomi/elish`, `xiaomi/chopin` on MediaTek `MT6891`, `motorola/cancunf`, and `xiaomi/tschick` on MediaTek `MT5895`).'
    )
    lines.push(
      '- **Hi-Jiajun Personal Companion Repos (6 Public Repos Outside Dual Orgs)**: `xiaomi-xring-o1-kernel-modules` (K), `xiaomi-xring-o1-user-drivers` (U), ' +
        '`xiaomi-xring-o1-firmware` (F), `xiaomi-dijun-devicetree`, `OmniSU`, `mt6639-wifi7-dijun`.'
    )
  } else {
    lines.push('# PaeoniaOS 官方文档站索引')
    lines.push('')
    lines.push(
      '> 把鸿蒙带到更多设备。PaeoniaOS 并非独立操作系统或发行版，而是面向非原生 ARM64 与 x86_64 硬件运行 HarmonyOS 与 OpenHarmony 的开源硬件适配层（BSP）、' +
        'GKI 6.x 内核离线校验工具包、图形恢复环境与多芯片工作区清单工程。全部公开 Git 仓库与 GitHub Releases 均托管 0 字节闭源固件或商业镜像。' +
        '构建采用路线 A（上游 OpenHarmony 与 Mesa 3D 纯开源方案）或路线 B（在机主本机基于自有已解锁设备只读分区执行本地 BYOF 合成）。'
    )
    lines.push('')
    lines.push('## 生态拓扑（双组织 16 座公仓 + 6 座个人伴生仓；11 芯片 / 15 机型）')
    lines.push('')
    lines.push(
      '- **PaeoniaOS（11 座公开仓）**：`PaeoniaOS`（Apache-2.0，`./paeonia` CLI 与 `manifests/`）、`.github`（MIT）、`docs`（CC-BY-4.0 / Apache-2.0）、' +
        '`core`（Apache-2.0）、`builder`（Apache-2.0，清单校验器；`ohos-plan` 与 `byof-plan` 为 `[PLAN_ONLY]` 离线演练规划器）、' +
        '`gki-sdk`（MIT，9 项纯 Python 离线工具）、`recovery`（Apache-2.0 + MIT LVGL）、' +
        '`ohos-kernel-drivers`（GPL-2.0-only，`[SCAFFOLD_ONLY]` RFC 与目录骨架，尚无源码）、' +
        '`mesa-ohos`（MIT，`[SCAFFOLD_ONLY]` RFC 与目录骨架，尚无源码）、' +
        '`devices`（Apache-2.0）、`plugin`（按目录隔离的多协议可选插件）。'
    )
    lines.push(
      '- **PaeoniaOS-Devices（5 座公仓 + 55 座私有 2+2 孵化与固件隔离仓）**：`.github`（MIT）、`xiaomi-xring-o1-bsp`、`xiaomi-xring-o1-kernel`、' +
        '`hisilicon-charlotte-bsp`、`hisilicon-charlotte-kernel`。覆盖 **11 芯片 / 15 台确认机型**' +
        '（主力 2 台：`xiaomi/dijun` Stage 3、`huawei/qingyun-l420x` Stage 1；孵化 13 台：`xiaomi/jinghu`、`xiaomi/violin`、`apple/snowcastle`、' +
        '`oppo/r11s`、`oneplus/opd2513`、`honor/aap-an00`、高通 `SM8750` 平台 `xiaomi/dada`、`xiaomi/sheng`、`huawei/dby-w09`、`xiaomi/elish`、联发科 `MT6891` 平台 `xiaomi/chopin`、`motorola/cancunf` 及联发科 `MT5895` 平台 `xiaomi/tschick`）。'
    )
    lines.push(
      '- **Hi-Jiajun 个人公开伴生仓（双组织外 6 仓）**：`xiaomi-xring-o1-kernel-modules`（K）、`xiaomi-xring-o1-user-drivers`（U）、' +
        '`xiaomi-xring-o1-firmware`（F）、`xiaomi-dijun-devicetree`、`OmniSU`、`mt6639-wifi7-dijun`。'
    )
  }

  const emitted = new Set()
  const tagsMap = isZh ? ROUTE_TAGS_ZH : ROUTE_TAGS

  for (const sec of SECTION_ORDER) {
    lines.push('')
    lines.push(`## ${isZh ? sec.zhTitle : sec.enTitle}`)
    lines.push('')
    for (const localRoute of sec.routes) {
      const p = byLocalRoute.get(localRoute)
      if (!p) continue
      emitted.add(localRoute)
      const url = `${siteOrigin}/${p.relPath}`
      const tag = tagsMap[localRoute] ? ` ${tagsMap[localRoute]}` : ''
      const desc = p.description ? `: ${p.description}` : ''
      lines.push(`- [${p.title}](${url})${desc}${tag}`)
    }
  }

  const extras = [...byLocalRoute.entries()]
    .filter(([k]) => !emitted.has(k))
    .sort((a, b) => a[0].localeCompare(b[0]))
  if (extras.length > 0) {
    lines.push('')
    lines.push(isZh ? '## 其他页面' : '## Additional Pages')
    lines.push('')
    for (const [, p] of extras) {
      const url = `${siteOrigin}/${p.relPath}`
      const desc = p.description ? `: ${p.description}` : ''
      lines.push(`- [${p.title}](${url})${desc}`)
    }
  }

  lines.push('')
  if (!isZh) {
    lines.push('## Machine-Readable & Full-Text Mirrors')
    lines.push('')
    lines.push(`- [Full English Documentation Bundle (llms-full.txt)](${siteOrigin}/llms-full.txt)`)
    lines.push(`- [Simplified Chinese Index (zh/llms.txt)](${siteOrigin}/zh/llms.txt)`)
    lines.push(`- [Full Simplified Chinese Bundle (zh/llms-full.txt)](${siteOrigin}/zh/llms-full.txt)`)
    lines.push(`- [Device JSON Schema](${siteOrigin}/schemas/device.schema.json) | [XML Sitemap](${siteOrigin}/sitemap.xml) | [Robots Policy](${siteOrigin}/robots.txt)`)
  } else {
    lines.push('## 机读全文与双语镜像')
    lines.push('')
    lines.push(`- [全站简体中文纯净 Markdown 合集（zh/llms-full.txt）](${siteOrigin}/zh/llms-full.txt)`)
    lines.push(`- [英文版站点索引（llms.txt）](${siteOrigin}/llms.txt)`)
    lines.push(`- [英文版全站纯净 Markdown 合集（llms-full.txt）](${siteOrigin}/llms-full.txt)`)
    lines.push(`- [设备清单 JSON Schema](${siteOrigin}/schemas/device.schema.json) | [站点地图 XML](${siteOrigin}/sitemap.xml) | [爬虫策略 robots.txt](${siteOrigin}/robots.txt)`)
  }

  return `${lines.join('\n')}\n`
}

function buildFullBundle(pages, isZh, siteOrigin) {
  const byLocalRoute = new Map()
  for (const p of pages) {
    if (p.searchDisabled) continue
    const localKey = isZh ? p.relPath.replace(/^zh\//, '') : p.relPath
    byLocalRoute.set(localKey, p)
  }

  const ordered = []
  const seen = new Set()
  for (const sec of SECTION_ORDER) {
    for (const localRoute of sec.routes) {
      const p = byLocalRoute.get(localRoute)
      if (p) {
        ordered.push(p)
        seen.add(localRoute)
      }
    }
  }
  for (const [k, p] of [...byLocalRoute.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (!seen.has(k)) ordered.push(p)
  }

  const header = isZh
    ? '# PaeoniaOS 全站中文文档纯净 Markdown 合集\n\n> 自动生成于 `scripts/gen_llms_artifacts.mjs`；已剔除前端包装与 Vue 组件标签。\n'
    : '# PaeoniaOS Full English Documentation Bundle\n\n> Auto-generated by `scripts/gen_llms_artifacts.mjs`; stripped of frontend wrappers and Vue component tags.\n'

  const chunks = [header.trimEnd()]
  for (const p of ordered) {
    const srcUrl = `${siteOrigin}/${p.relPath}`
    chunks.push(`\n\n---\n\n<!-- page: ${p.relPath} -->\nSource: ${srcUrl}\n\n${p.markdown.trimEnd()}`)
  }
  return `${chunks.join('')}\n`
}

export async function generateLlmsArtifacts({
  docsDir,
  outDir,
  siteOrigin = DEFAULT_SITE_ORIGIN
} = {}) {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url))
  const repoRoot = path.resolve(scriptDir, '..')
  const resolvedDocsDir = path.resolve(docsDir || path.join(repoRoot, 'docs'))
  const resolvedOutDir = path.resolve(outDir || path.join(resolvedDocsDir, '.vitepress', 'dist'))
  const cleanOrigin = siteOrigin.replace(/\/+$/, '')

  fs.mkdirSync(resolvedOutDir, { recursive: true })

  const files = walkMarkdownFiles(resolvedDocsDir)
  const enPages = []
  const zhPages = []

  for (const { rel, full } of files) {
    const raw = fs.readFileSync(full, 'utf8')
    const cleaned = cleanMarkdownDocument(raw, rel, cleanOrigin)
    if (cleaned.isZh) {
      zhPages.push(cleaned)
    } else {
      enPages.push(cleaned)
    }
    const targetPath = path.join(resolvedOutDir, rel)
    fs.mkdirSync(path.dirname(targetPath), { recursive: true })
    fs.writeFileSync(targetPath, cleaned.markdown, 'utf8')
  }

  const enIndex = buildIndexMarkdown(enPages, false, cleanOrigin)
  const zhIndex = buildIndexMarkdown(zhPages, true, cleanOrigin)
  const enFull = buildFullBundle(enPages, false, cleanOrigin)
  const zhFull = buildFullBundle(zhPages, true, cleanOrigin)
  const enMcpIndex = buildMcpDocsIndex(enPages, false, cleanOrigin)
  const zhMcpIndex = buildMcpDocsIndex(zhPages, true, cleanOrigin)
  const enMcpJson = `${JSON.stringify(enMcpIndex, null, 2)}\n`
  const zhMcpJson = `${JSON.stringify(zhMcpIndex, null, 2)}\n`

  fs.writeFileSync(path.join(resolvedOutDir, 'llms.txt'), enIndex, 'utf8')
  fs.writeFileSync(path.join(resolvedOutDir, 'llms-full.txt'), enFull, 'utf8')
  fs.writeFileSync(path.join(resolvedOutDir, 'mcp-docs-index.json'), enMcpJson, 'utf8')
  fs.mkdirSync(path.join(resolvedOutDir, 'zh'), { recursive: true })
  fs.writeFileSync(path.join(resolvedOutDir, 'zh', 'llms.txt'), zhIndex, 'utf8')
  fs.writeFileSync(path.join(resolvedOutDir, 'zh', 'llms-full.txt'), zhFull, 'utf8')
  fs.writeFileSync(path.join(resolvedOutDir, 'zh', 'mcp-docs-index.json'), zhMcpJson, 'utf8')

  const stats = {
    totalMarkdownRoutes: files.length,
    enPages: enPages.length,
    zhPages: zhPages.length,
    llmsBytes: Buffer.byteLength(enIndex, 'utf8'),
    zhLlmsBytes: Buffer.byteLength(zhIndex, 'utf8'),
    llmsFullBytes: Buffer.byteLength(enFull, 'utf8'),
    zhLlmsFullBytes: Buffer.byteLength(zhFull, 'utf8'),
    mcpDocsIndexBytes: Buffer.byteLength(enMcpJson, 'utf8'),
    zhMcpDocsIndexBytes: Buffer.byteLength(zhMcpJson, 'utf8'),
    enChunks: enMcpIndex.chunk_count,
    zhChunks: zhMcpIndex.chunk_count
  }
  console.log(
    `[gen_llms_artifacts] routes=${stats.totalMarkdownRoutes} (en=${stats.enPages}, zh=${stats.zhPages}) ` +
      `llms.txt=${stats.llmsBytes}B zh/llms.txt=${stats.zhLlmsBytes}B ` +
      `llms-full.txt=${stats.llmsFullBytes}B zh/llms-full.txt=${stats.zhLlmsFullBytes}B ` +
      `mcp-docs-index.json=${stats.mcpDocsIndexBytes}B(${stats.enChunks}) ` +
      `zh/mcp-docs-index.json=${stats.zhMcpDocsIndexBytes}B(${stats.zhChunks})`
  )
  return stats
}

function parseCliArgs(argv) {
  const opts = {}
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--docs-dir' && argv[i + 1]) {
      opts.docsDir = argv[++i]
    } else if (argv[i] === '--out-dir' && argv[i + 1]) {
      opts.outDir = argv[++i]
    } else if (argv[i] === '--origin' && argv[i + 1]) {
      opts.siteOrigin = argv[++i]
    }
  }
  return opts
}

const isDirectCli =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (isDirectCli) {
  generateLlmsArtifacts(parseCliArgs(process.argv.slice(2))).catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
