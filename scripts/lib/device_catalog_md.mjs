// SPDX-License-Identifier: Apache-2.0
/**
 * Pure Markdown renderer for <DeviceCatalog /> backed by devices.json SSOT.
 *
 * Ensures dist/devices/index.md, dist/zh/devices/index.md, and llms-full.txt
 * contain complete, readable Markdown device tables with zero private 404 URLs.
 */

const PRIVATE_REPO_URL_RE =
  /https?:\/\/(?:www\.)?(?:github\.com|raw\.githubusercontent\.com)\/(?:PaeoniaOS|PaeoniaOS-Devices)\/(?:qualcomm-common|[A-Za-z0-9._-]+-(?:overlay|firmware|dev|private)|qualcomm-sm\d+|qualcomm-sdm\d+|mediatek-mt\d+|apple-a9-)/i

function isSafePublicUrl(url) {
  if (typeof url !== 'string' || !/^https:\/\/[A-Za-z0-9.-]+\/\S+$/.test(url)) return false
  if (/[()\s]/.test(url)) return false
  return !PRIVATE_REPO_URL_RE.test(url)
}

function formatCatalogSources(dev) {
  const parts = []
  const bspName = (dev.bsp_repo || '').split('/').pop() || ''
  if (dev.bsp_visibility === 'public' && dev.bsp_repo) {
    const url = `https://github.com/${dev.bsp_repo}`
    if (isSafePublicUrl(url)) {
      parts.push(`[${bspName}](${url})`)
    } else if (bspName) {
      parts.push(`\`${bspName}\``)
    }
  } else if (bspName) {
    parts.push(`\`${bspName.replace(/-bsp$/, '-*')}\``)
  }

  if (dev.bsp_visibility === 'public' && dev.overlay_repo) {
    const ovName = dev.overlay_repo.split('/').pop()
    if (ovName) parts.push(`\`${ovName}\``)
  }

  const ext = dev.external_upstream
  if (ext && typeof ext === 'object' && ext.org && ext.repo) {
    if (isSafePublicUrl(ext.url)) {
      parts.push(`[${ext.org}/${ext.repo}](${ext.url})`)
    } else {
      parts.push(`\`${ext.org}/${ext.repo}\``)
    }
  }
  return parts.join(', ') || '`PaeoniaOS-Devices/*`'
}

function renderCatalogNotesAndPools(catalog, isZh, lines) {
  const noted = (catalog.devices || []).filter((d) => !d.maintained && (d.notes || d.notes_zh))
  if (noted.length > 0) {
    lines.push('', isZh ? '## 设备说明' : '## Device Notes', '')
    for (const dev of noted) {
      const model = isZh ? dev.model_zh || dev.model : dev.model
      const note = isZh ? dev.notes_zh || dev.notes : dev.notes
      lines.push(isZh ? `- **\`${dev.id}\`（${model}）**：${note}` : `- **\`${dev.id}\` (${model})**: ${note}`)
    }
  }

  const candidates = Array.isArray(catalog.candidates) ? catalog.candidates : []
  if (candidates.length > 0) {
    lines.push('', isZh ? '## 候选设备' : '## Candidate Devices', '')
    lines.push(isZh ? '| 机型（代号） | 芯片平台 | 状态 |' : '| Device (`Codename`) | SoC | Status |')
    lines.push('| :--- | :--- | :--- |')
    for (const cand of candidates) {
      const model = isZh ? cand.model_zh || cand.model : cand.model
      const status = isZh ? cand.status_zh || cand.status : cand.status
      lines.push(
        isZh
          ? `| ${model}（\`${cand.codename}\`） | \`${cand.soc_label}\` | ${status} |`
          : `| ${model} (\`${cand.codename}\`) | \`${cand.soc_label}\` | ${status} |`
      )
    }
  }

  const pools = Array.isArray(catalog.shared_pools) ? catalog.shared_pools : []
  if (pools.length > 0) {
    lines.push('', isZh ? '## 共享复用池' : '## Shared Pools', '')
    lines.push(isZh ? '| 仓库 | 可见性 | 状态 | 范围 |' : '| Repository | Visibility | Status | Scope |')
    lines.push('| :--- | :--- | :--- | :--- |')
    for (const pool of pools) {
      const repoCell =
        pool.visibility === 'public' && isSafePublicUrl(`https://github.com/${pool.repo}`)
          ? `[\`${pool.repo}\`](https://github.com/${pool.repo})`
          : `\`${pool.repo}\``
      const status = isZh ? pool.status_zh || pool.status : pool.status
      const scope = isZh ? pool.scope_zh || pool.scope : pool.scope
      lines.push(`| ${repoCell} | \`${pool.visibility}\` | ${status} | ${scope} |`)
    }
  }
}

export function renderDeviceCatalogMarkdown(catalog, isZh) {
  if (!catalog || !Array.isArray(catalog.devices)) {
    const matrix = isZh ? 'PORTING-MATRIX.zh-CN.md' : 'PORTING-MATRIX.md'
    const url = `https://github.com/PaeoniaOS/devices/blob/main/${matrix}`
    return isZh
      ? `\n权威设备目录统一维护于 [\`PaeoniaOS/devices\`](${url})。\n`
      : `\nAuthoritative device catalog is maintained in [\`PaeoniaOS/devices\`](${url}).\n`
  }

  const socCount = Array.isArray(catalog.socs) ? catalog.socs.length : 0
  const devices = catalog.devices
  const maintained = devices.filter((d) => d.maintained)
  const incubating = devices.filter((d) => !d.maintained)
  const lines = []

  lines.push(
    isZh
      ? `当前从 \`PaeoniaOS/devices\` 权威台账同步共 **${socCount} 个芯片平台、${devices.length} 台确认设备**（主力实机 ${maintained.length} 台，社区与孵化 ${incubating.length} 台）。私有孵化仓与固件仓一律仅以行内代码标注。`
      : `Synchronized from the authoritative \`PaeoniaOS/devices\` catalog: **${socCount} SoCs and ${devices.length} confirmed devices** (${maintained.length} actively maintained, ${incubating.length} community and incubating). Private incubation and firmware repositories are shown in inline code only.`
  )

  lines.push('', isZh ? '## 主力实机维护' : '## Actively Maintained Hardware', '')
  lines.push(isZh ? '| 机型（代号） | 芯片平台 | 阶段 | 设备页 |' : '| Device (`Codename`) | SoC | Stage | Profile |')
  lines.push('| :--- | :--- | :--- | :--- |')
  for (const dev of maintained) {
    const model = isZh ? dev.model_zh || dev.model : dev.model
    const stage = isZh ? dev.stage_short_zh || dev.stage_short : dev.stage_short
    const route = dev.doc_slug
      ? isZh
        ? `[${dev.codename}](/zh/devices/${dev.doc_slug})`
        : `[${dev.codename}](/devices/${dev.doc_slug})`
      : `\`${dev.id}\``
    lines.push(
      isZh
        ? `| ${model}（\`${dev.codename}\`） | \`${dev.soc_label}\` | \`${stage}\` | ${route} |`
        : `| ${model} (\`${dev.codename}\`) | \`${dev.soc_label}\` | \`${stage}\` | ${route} |`
    )
  }

  lines.push('', isZh ? '## 社区与孵化设备' : '## Community & Incubating Devices', '')
  lines.push(isZh ? '| 机型（代号） | 芯片平台 | 阶段 | 源码位置 |' : '| Device (`Codename`) | SoC | Stage | Sources |')
  lines.push('| :--- | :--- | :--- | :--- |')
  for (const dev of incubating) {
    const model = isZh ? dev.model_zh || dev.model : dev.model
    const stage = isZh ? dev.stage_short_zh || dev.stage_short : dev.stage_short
    const sources = formatCatalogSources(dev)
    lines.push(
      isZh
        ? `| ${model}（\`${dev.codename}\`） | \`${dev.soc_label}\` | \`${stage}\` | ${sources} |`
        : `| ${model} (\`${dev.codename}\`) | \`${dev.soc_label}\` | \`${stage}\` | ${sources} |`
    )
  }

  renderCatalogNotesAndPools(catalog, isZh, lines)
  return `\n${lines.join('\n')}\n`
}
