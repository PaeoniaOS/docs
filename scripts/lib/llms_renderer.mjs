// SPDX-License-Identifier: Apache-2.0
/**
 * Data-driven bilingual renderer for /llms.txt, /zh/llms.txt,
 * /llms-full.txt, and /zh/llms-full.txt backed by synced devices.json SSOT.
 */

import { DEFAULT_SITE_ORIGIN } from './markdown_cleaner.mjs'

export { DEFAULT_SITE_ORIGIN }

export const SECTION_ORDER = [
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
      'ops/known-issues.md',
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
      'porting/sync-guide.md',
      'porting/stages.md',
      'porting/manifest-schema.md',
      'porting/subsystems.md',
      'porting/recon-and-baseline.md',
      'porting/kernel-and-abi.md',
      'porting/early-bringup-stage1.md',
      'porting/storage-and-first-boot.md',
      'porting/display-and-graphics.md',
      'porting/sidecar-and-hals.md',
      'porting/userspace-params.md',
      'porting/selinux-and-security.md',
      'porting/recovery-and-release.md',
      'porting/testing-and-graduation.md',
      'porting/silicon-delta-matrix.md',
      'porting/troubleshooting-tree.md'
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

export const ROUTE_TAGS = {
  'guide/byof-workflow.md': '[PLAN_ONLY: ohos-plan / byof-plan are offline dry-run planners]',
  'tools/builder.md': '[PLAN_ONLY: ohos-plan / byof-plan are offline dry-run planners]',
  'reference/concepts/overview.md': '[SCAFFOLD_ONLY: mesa-ohos & ohos-kernel-drivers have no source code yet]'
}

export const ROUTE_TAGS_ZH = {
  'guide/byof-workflow.md': '[PLAN_ONLY：ohos-plan / byof-plan 仅为离线演练规划器]',
  'tools/builder.md': '[PLAN_ONLY：ohos-plan / byof-plan 仅为离线演练规划器]',
  'reference/concepts/overview.md': '[SCAFFOLD_ONLY：mesa-ohos 与 ohos-kernel-drivers 尚无源码]'
}

const COMPANION_REPOS_EN =
  '`xiaomi-xring-o1-kernel-modules` (K), `xiaomi-xring-o1-user-drivers` (U), ' +
  '`xiaomi-xring-o1-firmware` (F), `xiaomi-dijun-devicetree`, `OmniSU`, `mt6639-wifi7-dijun`'

const COMPANION_REPOS_ZH =
  '`xiaomi-xring-o1-kernel-modules`（K）、`xiaomi-xring-o1-user-drivers`（U）、' +
  '`xiaomi-xring-o1-firmware`（F）、`xiaomi-dijun-devicetree`、`OmniSU`、`mt6639-wifi7-dijun`'

function formatCoreRepoEntry(repo, isZh) {
  const tags = []
  if (repo.status === 'rfc-scaffold') {
    tags.push(isZh ? '`[SCAFFOLD_ONLY]` RFC 与目录骨架，尚无源码' : '`[SCAFFOLD_ONLY]` RFC / Directory Scaffold, No Source Code Yet')
  }
  if (repo.name === 'builder') {
    tags.push(isZh ? '`ohos-plan` 与 `byof-plan` 为 `[PLAN_ONLY]` 离线演练规划器' : '`ohos-plan` and `byof-plan` are `[PLAN_ONLY]` offline dry-run planners')
  }
  const detail = [repo.license, ...tags].filter(Boolean).join(isZh ? '，' : ', ')
  return isZh ? `\`${repo.name}\`（${detail}）` : `\`${repo.name}\` (${detail})`
}

function formatDeviceToken(dev, isZh) {
  const ext = dev.external_upstream
  const extNote = ext && ext.org && ext.repo ? ` [${ext.org}/${ext.repo}]` : ''
  if (dev.maintained) {
    const st = isZh ? dev.stage_short_zh || dev.stage_short : dev.stage_short
    return `\`${dev.id}\` ${st}${extNote}`
  }
  return `\`${dev.id}\` (\`${dev.soc_label}\`)${extNote}`
}

export function buildEcosystemSummaryLines(catalog, isZh) {
  const lines = []
  if (!catalog || !catalog.ecosystem || !Array.isArray(catalog.devices)) {
    lines.push(isZh ? '## 生态拓扑（由 `PaeoniaOS/devices` 权威台账驱动）' : '## Ecosystem Topology (Driven by `PaeoniaOS/devices` SSOT)')
    lines.push('')
    lines.push(
      isZh
        ? '- 核心组织 `PaeoniaOS`（`builder` 的 `ohos-plan`/`byof-plan` 为 `[PLAN_ONLY]`；`ohos-kernel-drivers` 与 `mesa-ohos` 为 `[SCAFFOLD_ONLY]`）与芯片移植组织 `PaeoniaOS-Devices`（公开芯片仓与私有 2+2 孵化/固件隔离仓）。'
        : '- Core org `PaeoniaOS` (`builder` `ohos-plan`/`byof-plan` are `[PLAN_ONLY]`; `ohos-kernel-drivers` and `mesa-ohos` are `[SCAFFOLD_ONLY]`) plus silicon org `PaeoniaOS-Devices` (public silicon repos and private 2+2 incubation/firmware repos).'
    )
    return lines
  }

  const coreRepos = Array.isArray(catalog.ecosystem.core_repos) ? catalog.ecosystem.core_repos : []
  const siliconPublic = Array.isArray(catalog.ecosystem.silicon_public_repos)
    ? catalog.ecosystem.silicon_public_repos
    : []
  const devicePublicCount = 1 + siliconPublic.length
  const dualOrgPublicCount = coreRepos.length + devicePublicCount
  const companionCount = catalog.ecosystem.personal_companion_repos_count ?? 6
  const socCount = Array.isArray(catalog.socs) ? catalog.socs.length : 0
  const devices = catalog.devices
  const maintained = devices.filter((d) => d.maintained)
  const incubating = devices.filter((d) => !d.maintained)

  const coreList = coreRepos.map((r) => formatCoreRepoEntry(r, isZh)).join(isZh ? '、' : ', ')
  const siliconList = ['`.github`', ...siliconPublic.map((r) => `\`${r.name}\``)].join(isZh ? '、' : ', ')
  const maintList = maintained.map((d) => formatDeviceToken(d, isZh)).join(isZh ? '、' : ', ')
  const incList = incubating.map((d) => formatDeviceToken(d, isZh)).join(isZh ? '、' : ', ')

  if (!isZh) {
    lines.push(
      `## Ecosystem Topology (${dualOrgPublicCount} Dual-Org Public + ${companionCount} Personal Companion Repos; ${socCount} SoCs / ${devices.length} Devices)`
    )
    lines.push('')
    lines.push(`- **PaeoniaOS (${coreRepos.length} Public Repos)**: ${coreList}.`)
    lines.push(
      `- **PaeoniaOS-Devices (${devicePublicCount} Public + Private 2+2 Incubation/Firmware Repos)**: ${siliconList}. ` +
        `Tracks **${socCount} SoCs and ${devices.length} confirmed devices** ` +
        `(${maintained.length} maintained: ${maintList}; ${incubating.length} incubating: ${incList}).`
    )
    lines.push(
      `- **Hi-Jiajun Personal Companion Repos (${companionCount} Public Repos Outside Dual Orgs)**: ${COMPANION_REPOS_EN}.`
    )
  } else {
    lines.push(
      `## 生态拓扑（双组织 ${dualOrgPublicCount} 座公仓 + ${companionCount} 座个人伴生仓；${socCount} 芯片 / ${devices.length} 机型）`
    )
    lines.push('')
    lines.push(`- **PaeoniaOS（${coreRepos.length} 座公开仓）**：${coreList}。`)
    lines.push(
      `- **PaeoniaOS-Devices（${devicePublicCount} 座公仓 + 私有 2+2 孵化与固件隔离仓）**：${siliconList}。` +
        `覆盖 **${socCount} 芯片 / ${devices.length} 台确认机型**` +
        `（主力 ${maintained.length} 台：${maintList}；孵化 ${incubating.length} 台：${incList}）。`
    )
    lines.push(`- **Hi-Jiajun 个人公开伴生仓（双组织外 ${companionCount} 仓）**：${COMPANION_REPOS_ZH}。`)
  }
  return lines
}

function indexSearchablePages(pages, isZh) {
  const byLocalRoute = new Map()
  for (const p of pages) {
    if (p.searchDisabled) continue
    const localKey = isZh ? p.relPath.replace(/^zh\//, '') : p.relPath
    byLocalRoute.set(localKey, p)
  }
  return byLocalRoute
}

export function buildIndexMarkdown(pages, isZh, siteOrigin = DEFAULT_SITE_ORIGIN, catalog = null) {
  const cleanOrigin = siteOrigin.replace(/\/+$/, '')
  const byLocalRoute = indexSearchablePages(pages, isZh)
  const lines = []

  if (!isZh) {
    lines.push('# PaeoniaOS Documentation', '')
    lines.push(
      '> Bringing HarmonyOS to more devices. PaeoniaOS is not a standalone operating system or distribution; ' +
        'it provides open-source hardware adaptation (BSP), GKI 6.x verification tools, graphical recovery, ' +
        'and multi-SoC workspace manifests for running HarmonyOS & OpenHarmony on non-native ARM64 and x86_64 hardware. ' +
        'Zero proprietary firmware or commercial binaries are hosted in public Git repositories or GitHub Releases. ' +
        "Builds use upstream OpenHarmony + Mesa 3D (Route A) or local BYOF synthesis from read-only partitions pulled off the user's own unlocked device (Route B)."
    )
  } else {
    lines.push('# PaeoniaOS 官方文档站索引', '')
    lines.push(
      '> 把鸿蒙带到更多设备。PaeoniaOS 并非独立操作系统或发行版，而是面向非原生 ARM64 与 x86_64 硬件运行 HarmonyOS 与 OpenHarmony 的开源硬件适配层（BSP）、' +
        'GKI 6.x 内核离线校验工具包、图形恢复环境与多芯片工作区清单工程。全部公开 Git 仓库与 GitHub Releases 均托管 0 字节闭源固件或商业镜像。' +
        '构建采用路线 A（上游 OpenHarmony 与 Mesa 3D 纯开源方案）或路线 B（在机主本机基于自有已解锁设备只读分区执行本地 BYOF 合成）。'
    )
  }

  lines.push('', ...buildEcosystemSummaryLines(catalog, isZh))

  const emitted = new Set()
  const tagsMap = isZh ? ROUTE_TAGS_ZH : ROUTE_TAGS
  for (const sec of SECTION_ORDER) {
    lines.push('', `## ${isZh ? sec.zhTitle : sec.enTitle}`, '')
    for (const localRoute of sec.routes) {
      const p = byLocalRoute.get(localRoute)
      if (!p) continue
      emitted.add(localRoute)
      const tag = tagsMap[localRoute] ? ` ${tagsMap[localRoute]}` : ''
      const desc = p.description ? `: ${p.description}` : ''
      lines.push(`- [${p.title}](${cleanOrigin}/${p.relPath})${desc}${tag}`)
    }
  }

  const extras = [...byLocalRoute.entries()]
    .filter(([k]) => !emitted.has(k))
    .sort((a, b) => a[0].localeCompare(b[0]))
  if (extras.length > 0) {
    lines.push('', isZh ? '## 其他页面' : '## Additional Pages', '')
    for (const [, p] of extras) {
      const desc = p.description ? `: ${p.description}` : ''
      lines.push(`- [${p.title}](${cleanOrigin}/${p.relPath})${desc}`)
    }
  }

  lines.push('')
  if (!isZh) {
    lines.push(
      '## Machine-Readable & Full-Text Mirrors',
      '',
      `- [Full English Documentation Bundle (llms-full.txt)](${cleanOrigin}/llms-full.txt)`,
      `- [Simplified Chinese Index (zh/llms.txt)](${cleanOrigin}/zh/llms.txt)`,
      `- [Full Simplified Chinese Bundle (zh/llms-full.txt)](${cleanOrigin}/zh/llms-full.txt)`,
      `- [Device JSON Schema](${cleanOrigin}/schemas/device.schema.json) | [XML Sitemap](${cleanOrigin}/sitemap.xml) | [Robots Policy](${cleanOrigin}/robots.txt)`
    )
  } else {
    lines.push(
      '## 机读全文与双语镜像',
      '',
      `- [全站简体中文纯净 Markdown 合集（zh/llms-full.txt）](${cleanOrigin}/zh/llms-full.txt)`,
      `- [英文版站点索引（llms.txt）](${cleanOrigin}/llms.txt)`,
      `- [英文版全站纯净 Markdown 合集（llms-full.txt）](${cleanOrigin}/llms-full.txt)`,
      `- [设备清单 JSON Schema](${cleanOrigin}/schemas/device.schema.json) | [站点地图 XML](${cleanOrigin}/sitemap.xml) | [爬虫策略 robots.txt](${cleanOrigin}/robots.txt)`
    )
  }
  return `${lines.join('\n')}\n`
}

export function buildFullBundle(pages, isZh, siteOrigin = DEFAULT_SITE_ORIGIN) {
  const cleanOrigin = siteOrigin.replace(/\/+$/, '')
  const byLocalRoute = indexSearchablePages(pages, isZh)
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
    chunks.push(`\n\n---\n\n<!-- page: ${p.relPath} -->\nSource: ${cleanOrigin}/${p.relPath}\n\n${p.markdown.trimEnd()}`)
  }
  return `${chunks.join('')}\n`
}
