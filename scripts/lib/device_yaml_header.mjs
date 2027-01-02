// SPDX-License-Identifier: Apache-2.0
/**
 * Zero-dependency subset parser for PaeoniaOS device.yaml manifests and
 * renderer for <DeviceHeader /> + protected-partition Markdown summaries.
 */

import { escapeHtmlAttr, escapeJsInDoubleQuotedAttr } from './markdown_security.mjs'

const PARTITION_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,63}$/

export function parseSimpleDeviceYaml(yamlText) {
  const data = {}
  let section = null
  let listKey = null
  for (const rawLine of String(yamlText ?? '').replace(/\r\n/g, '\n').split('\n')) {
    const trimmed = rawLine.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const indent = rawLine.length - rawLine.trimStart().length
    if (indent === 0) {
      listKey = null
      const colon = trimmed.indexOf(':')
      if (colon <= 0) continue
      const key = trimmed.slice(0, colon).trim()
      const val = trimmed.slice(colon + 1).trim().replace(/^["']|["']$/g, '')
      if (!val) {
        data[key] = {}
        section = key
      } else {
        data[key] = val
        section = null
      }
      continue
    }
    if (!section || typeof data[section] !== 'object') continue
    if (trimmed.startsWith('- ') && listKey) {
      data[section][listKey].push(trimmed.slice(2).trim().replace(/^["']|["']$/g, ''))
      continue
    }
    const colon = trimmed.indexOf(':')
    if (colon <= 0) continue
    const key = trimmed.slice(0, colon).trim()
    const val = trimmed.slice(colon + 1).trim().replace(/^["']|["']$/g, '')
    if (!val) {
      data[section][key] = []
      listKey = key
    } else {
      data[section][key] = val
      listKey = null
    }
  }
  return data
}

function validatePartitionName(raw) {
  const name = String(raw ?? '').trim()
  if (!name || !PARTITION_NAME_RE.test(name)) {
    throw new Error(`invalid_device_yaml_partition:${JSON.stringify(String(raw ?? '')).slice(0, 64)}`)
  }
  return name
}

function buildSpecsFromDeviceYaml(yamlData, isZh) {
  const dev = yamlData.device || {}
  const kern = yamlData.kernel || {}
  const disp = yamlData.display || {}
  const gpu = yamlData.gpu || {}
  const sel = yamlData.selinux || {}
  const pwr = yamlData.power || {}

  const specs = []
  if (dev.model_number) specs.push({ label: isZh ? '设备型号' : 'Model Number', value: dev.model_number })
  if (kern.version) specs.push({ label: isZh ? '内核基线' : 'Kernel Baseline', value: `Linux ${kern.version}` })
  if (disp.resolution) {
    const hz = disp.max_refresh_hz ? ` ${disp.max_refresh_hz}Hz` : ''
    const ltpo = disp.ltpo === 'true' ? ' LTPO' : ''
    specs.push({ label: isZh ? '显示规格' : 'Display', value: `${disp.resolution}${ltpo}${hz}` })
  }
  if (gpu.hardware) {
    const fb = gpu.fallback_mesa_driver ? ` + Mesa ${gpu.fallback_mesa_driver}` : ''
    specs.push({ label: isZh ? '图形引擎' : 'GPU Engines', value: `${gpu.hardware}${fb}` })
  }
  if (sel.target_mode) {
    const model = sel.enforcement_model ? `${sel.enforcement_model} ` : ''
    specs.push({ label: isZh ? 'SELinux 状态' : 'SELinux Status', value: `${model}${sel.target_mode}` })
  }
  if (pwr.charge_bypass_percent) {
    specs.push({ label: isZh ? '旁路供电阈值' : 'Charge Bypass', value: `${pwr.charge_bypass_percent}%` })
  }
  return specs
}

export function renderDeviceHeaderTag(headerCard, yamlData, lang) {
  const isZh = lang === 'zh'
  const dev = (yamlData && yamlData.device) || {}
  const model = headerCard.model || dev.model || ''
  const codename = headerCard.codename || dev.codename || ''
  const vendor = headerCard.vendor || dev.vendor || ''
  const soc = headerCard.soc || (yamlData && yamlData.soc && yamlData.soc.family) || ''
  const formFactor = headerCard.form_factor || dev.form_factor || 'phone'
  const arch = headerCard.arch || dev.arch || 'arm64'
  const stage = headerCard.stage || (yamlData && yamlData.engineering_stage) || 'stage-1'
  const specs = headerCard.specs || (yamlData ? buildSpecsFromDeviceYaml(yamlData, isZh) : [])
  const links = headerCard.links || []

  const attrs = [
    `  model="${escapeHtmlAttr(model)}"`,
    `  codename="${escapeHtmlAttr(codename)}"`,
    `  vendor="${escapeHtmlAttr(vendor)}"`,
    `  soc="${escapeHtmlAttr(soc)}"`,
    `  form-factor="${escapeHtmlAttr(formFactor)}"`,
    `  arch="${escapeHtmlAttr(arch)}"`,
    `  stage="${escapeHtmlAttr(stage)}"`
  ]
  if (headerCard.stage_text) attrs.push(`  stage-text="${escapeHtmlAttr(headerCard.stage_text)}"`)
  if (headerCard.summary) attrs.push(`  summary="${escapeHtmlAttr(headerCard.summary)}"`)

  const specLines = specs.map(
    (s) =>
      `    { label: '${escapeJsInDoubleQuotedAttr(s.label)}', value: '${escapeJsInDoubleQuotedAttr(s.value)}' }`
  )
  const linkLines = links.map(
    (l) =>
      `    { label: '${escapeJsInDoubleQuotedAttr(l.label)}', href: '${escapeJsInDoubleQuotedAttr(l.href)}' }`
  )
  attrs.push(specLines.length > 0 ? `  :specs="[\n${specLines.join(',\n')}\n  ]"` : '  :specs="[]"')
  attrs.push(linkLines.length > 0 ? `  :links="[\n${linkLines.join(',\n')}\n  ]"` : '  :links="[]"')
  return `<DeviceHeader\n${attrs.join('\n')}\n/>`
}

export function renderDeviceYamlSummary(yamlData, isZh) {
  if (!yamlData || typeof yamlData !== 'object') return ''
  const safety = yamlData.safety || {}
  const byof = yamlData.byof_inputs || {}
  const lines = []
  const roParts = Array.isArray(safety.ufs_readonly_partitions)
    ? safety.ufs_readonly_partitions.map(validatePartitionName)
    : []
  const bootParts = Array.isArray(safety.untouched_bootchain_partitions)
    ? safety.untouched_bootchain_partitions.map(validatePartitionName)
    : []
  const localParts = Array.isArray(byof.local_partitions)
    ? byof.local_partitions.map(validatePartitionName)
    : []
  if (roParts.length === 0 && bootParts.length === 0 && localParts.length === 0) return ''

  lines.push(
    isZh ? '## 受保护分区与本地 BYOF 输入（来自 `device.yaml`）' : '## Protected Partitions & BYOF Inputs (`device.yaml`)',
    ''
  )
  if (roParts.length > 0) {
    const items = roParts.map((p) => `\`${p}\``).join(', ')
    lines.push(isZh ? `- **\`ro,norecovery\` 只读分区**：${items}` : `- **\`ro,norecovery\` partitions**: ${items}`)
  }
  if (bootParts.length > 0) {
    const items = bootParts.map((p) => `\`${p}\``).join(', ')
    lines.push(isZh ? `- **严禁改动底层引导链**：${items}` : `- **Untouched bootchain**: ${items}`)
  }
  if (localParts.length > 0) {
    const items = localParts.map((p) => `\`${p}\``).join(', ')
    lines.push(
      isZh ? `- **本地 BYOF 供体分区（零远端固件）**：${items}` : `- **Local BYOF inputs (zero remote blobs)**: ${items}`
    )
  }
  return lines.join('\n')
}
