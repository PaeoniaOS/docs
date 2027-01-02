// SPDX-License-Identifier: Apache-2.0
/**
 * Validation guards for PaeoniaOS/docs build-time SSOT sync:
 *   - Git ref & HTTPS rawBase URL validation
 *   - Federated external_upstream URL/slug/ref/notes validation
 *   - Brand manifest, SVG integrity, devices.json catalog, and device.schema.json checks
 */

import { normalizeRelPath, sha256Buffer } from './fs_safe.mjs'

export const DIAGRAM_TARGET_RE = /^docs\/public\/diagrams\/[A-Za-z0-9._-]+\.svg$/

const SHA256_HEX_RE = /^[0-9a-f]{64}$/
export const MIDDLE_DOT_RE = /[\u00b7\u30fb]/
const FQDN_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/
const CTRL_RE = /[\x00-\x1f\x7f]/
const CTRL_OR_WS_RE = /[\s\x00-\x1f\x7f]/
const GIT_REF_RE = /^[A-Za-z0-9][A-Za-z0-9._/-]{0,127}$/
const PRIVATE_REPO_SUFFIXES = ['-firmware', '-overlay', '-private', '-dev']
const RESTRICTED_STORE_REPO = 'paeonia' + '-store'
const RESTRICTED_INST_REPO = 'paeonia' + '-installer'
const PRIVATE_REPO_NAMES = new Set(['qualcomm-common', RESTRICTED_STORE_REPO, RESTRICTED_INST_REPO])
const ALLOWED_EXT_KEYS = new Set(['org', 'repo', 'url', 'ref', 'notes'])
export const PRIVATE_URL_RE = new RegExp(
  'https?://(?:www\\.)?(?:github\\.com|raw\\.githubusercontent\\.com)/(?:PaeoniaOS|PaeoniaOS-Devices)/(?:(?:qualcomm-common|' +
    RESTRICTED_STORE_REPO +
    '|' +
    RESTRICTED_INST_REPO +
    '|[A-Za-z0-9._-]+-(?:overlay|firmware|dev|private))(?:\\.git)?(?![A-Za-z0-9._-])|(?:qualcomm-sm\\d+|qualcomm-sdm\\d+|mediatek-mt\\d+|apple-a9)-[A-Za-z0-9._-]+(?:\\.git)?(?![A-Za-z0-9._-]))',
  'i'
)
const UTF8_DECODER = new TextDecoder('utf-8', { fatal: true })

export function decodeStrictUtf8(buf, label) {
  if (buf.includes(0)) {
    throw new Error(`binary_nul_byte:${label}`)
  }
  try {
    return UTF8_DECODER.decode(buf)
  } catch {
    throw new Error(`invalid_utf8:${label}`)
  }
}

export function parseJsonBuffer(buf, label) {
  const text = decodeStrictUtf8(buf, label)
  try {
    return { data: JSON.parse(text), text }
  } catch (err) {
    throw new Error(`invalid_json:${label}:${err.message}`)
  }
}

function extractRawUrlPath(rawUrl) {
  const schemeIdx = rawUrl.indexOf('://')
  if (schemeIdx < 0) return ''
  const afterScheme = rawUrl.slice(schemeIdx + 3)
  const slashIdx = afterScheme.indexOf('/')
  return slashIdx >= 0 ? afterScheme.slice(slashIdx) : ''
}

export function isForbiddenPrivateRepoSegment(segment) {
  let clean = String(segment ?? '').trim().toLowerCase()
  let prev = ''
  while (clean !== prev) {
    prev = clean
    clean = clean.replace(/\.+$/, '')
    if (clean.endsWith('.git')) {
      clean = clean.slice(0, -4)
    }
  }
  if (!clean) return false
  if (PRIVATE_REPO_NAMES.has(clean)) return true
  if (/^(?:qualcomm-sm\d+|qualcomm-sdm\d+|mediatek-mt\d+)(?:-|$)|^apple-a9-/.test(clean)) return true
  return PRIVATE_REPO_SUFFIXES.some((suffix) => clean.endsWith(suffix))
}

export function validateGitRef(ref, label = 'ssot_ref') {
  if (
    typeof ref !== 'string' ||
    !ref ||
    CTRL_OR_WS_RE.test(ref) ||
    MIDDLE_DOT_RE.test(ref) ||
    ref.includes('..') ||
    ref.includes('?') ||
    ref.includes('#') ||
    ref.includes('\\') ||
    ref.includes('//') ||
    ref.includes('@{') ||
    ref.startsWith('-') ||
    ref.startsWith('/') ||
    ref.endsWith('/') ||
    ref.endsWith('.') ||
    ref.endsWith('.lock') ||
    !GIT_REF_RE.test(ref)
  ) {
    throw new Error(`invalid_git_ref:${label}:${String(ref)}`)
  }
  return ref
}

export function validateRawBase(rawBase) {
  if (
    typeof rawBase !== 'string' ||
    !rawBase ||
    CTRL_OR_WS_RE.test(rawBase) ||
    MIDDLE_DOT_RE.test(rawBase) ||
    rawBase.includes('\\') ||
    rawBase.includes('?') ||
    rawBase.includes('#')
  ) {
    throw new Error(`invalid_raw_base:${String(rawBase)}`)
  }
  let parsed
  try {
    parsed = new URL(rawBase)
  } catch {
    throw new Error(`invalid_raw_base_url:${rawBase}`)
  }
  if (parsed.protocol !== 'https:' || !FQDN_RE.test(parsed.hostname)) {
    throw new Error(`invalid_raw_base_https_host:${rawBase}`)
  }
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error(`invalid_raw_base_components:${rawBase}`)
  }
  if (extractRawUrlPath(rawBase).split('/').includes('..')) {
    throw new Error(`invalid_raw_base_path:${rawBase}`)
  }
  return rawBase.replace(/\/+$/, '')
}

export function validateBrandManifest(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('brand_manifest_not_object')
  }
  if (data.schema_version !== 1 || !Array.isArray(data.assets)) {
    throw new Error('brand_manifest_bad_schema')
  }
  const diagrams = []
  const seenTargets = new Set()

  for (const asset of data.assets) {
    if (!asset || typeof asset !== 'object') {
      throw new Error('brand_manifest_invalid_asset')
    }
    const sourceRel = normalizeRelPath(asset.source_path)
    const targetRel = normalizeRelPath(asset.docs_target)
    if (!SHA256_HEX_RE.test(String(asset.sha256 || ''))) {
      throw new Error(`brand_manifest_bad_sha256:${asset.id || sourceRel}`)
    }
    if (!Number.isInteger(asset.bytes) || asset.bytes <= 0) {
      throw new Error(`brand_manifest_bad_bytes:${asset.id || sourceRel}`)
    }
    if (asset.category !== 'diagram') continue
    if (!DIAGRAM_TARGET_RE.test(targetRel)) {
      throw new Error(`brand_manifest_invalid_diagram_target:${targetRel}`)
    }
    if (seenTargets.has(targetRel)) {
      throw new Error(`brand_manifest_duplicate_target:${targetRel}`)
    }
    seenTargets.add(targetRel)
    diagrams.push({
      id: String(asset.id || targetRel),
      source_path: sourceRel,
      docs_target: targetRel,
      sha256: asset.sha256,
      bytes: asset.bytes
    })
  }
  if (diagrams.length === 0) {
    throw new Error('brand_manifest_empty_diagrams')
  }
  return diagrams
}

export function validateSvgPayload(buf, asset) {
  if (buf.length !== asset.bytes) {
    throw new Error(`svg_size_mismatch:${asset.docs_target}:expected=${asset.bytes}:actual=${buf.length}`)
  }
  const actualSha = sha256Buffer(buf)
  if (actualSha !== asset.sha256) {
    throw new Error(`svg_sha256_mismatch:${asset.docs_target}:expected=${asset.sha256}:actual=${actualSha}`)
  }
  const text = decodeStrictUtf8(buf, asset.docs_target)
  if (!text.includes('<svg') || !text.includes('</svg>')) {
    throw new Error(`svg_malformed_markup:${asset.docs_target}`)
  }
}

export function validateExternalUpstream(ext, label) {
  if (!ext || typeof ext !== 'object' || Array.isArray(ext)) {
    throw new Error(`invalid_external_upstream:${label}`)
  }
  for (const key of Object.keys(ext)) {
    if (!ALLOWED_EXT_KEYS.has(key)) {
      throw new Error(`invalid_external_upstream_key:${label}:${key}`)
    }
  }
  for (const key of ['org', 'repo']) {
    const val = ext[key]
    if (
      typeof val !== 'string' ||
      !val.trim() ||
      CTRL_OR_WS_RE.test(val) ||
      MIDDLE_DOT_RE.test(val) ||
      val.includes('/') ||
      val.includes('\\') ||
      val.includes('..')
    ) {
      throw new Error(`invalid_external_upstream_${key}:${label}`)
    }
  }
  if (isForbiddenPrivateRepoSegment(ext.repo)) {
    throw new Error(`invalid_external_upstream_private_repo:${label}`)
  }
  const rawUrl = ext.url
  if (
    typeof rawUrl !== 'string' ||
    !rawUrl ||
    CTRL_OR_WS_RE.test(rawUrl) ||
    MIDDLE_DOT_RE.test(rawUrl) ||
    rawUrl.includes('\\') ||
    rawUrl.includes('?') ||
    rawUrl.includes('#')
  ) {
    throw new Error(`invalid_external_upstream_url:${label}`)
  }
  let parsed
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error(`invalid_external_upstream_url:${label}`)
  }
  if (parsed.protocol !== 'https:' || !FQDN_RE.test(parsed.hostname)) {
    throw new Error(`invalid_external_upstream_url_host:${label}`)
  }
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error(`invalid_external_upstream_url_components:${label}`)
  }
  let decodedPath
  try {
    decodedPath = decodeURIComponent(parsed.pathname)
  } catch {
    throw new Error(`invalid_external_upstream_url_encoding:${label}`)
  }
  if (extractRawUrlPath(rawUrl).split('/').includes('..') || decodedPath.split('/').includes('..')) {
    throw new Error(`invalid_external_upstream_url_traversal:${label}`)
  }
  const normPath = decodedPath.replace(/\/+$/, '').replace(/\.git$/i, '')
  const segments = normPath.split('/').filter(Boolean)
  if (segments.length === 0) {
    throw new Error(`invalid_external_upstream_url_path:${label}`)
  }
  if (segments.some((seg) => isForbiddenPrivateRepoSegment(seg))) {
    throw new Error(`invalid_external_upstream_private_url:${label}`)
  }
  if (ext.ref !== undefined) {
    validateGitRef(ext.ref, `external_upstream:${label}`)
  }
  if (ext.notes !== undefined) {
    if (typeof ext.notes !== 'string' || CTRL_RE.test(ext.notes) || MIDDLE_DOT_RE.test(ext.notes)) {
      throw new Error(`invalid_external_upstream_notes:${label}`)
    }
  }
}

export function validateDevicesCatalog(data, rawText) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('devices_catalog_not_object')
  }
  if (data.schema_version !== 1) {
    throw new Error(`devices_catalog_bad_version:${data.schema_version}`)
  }
  if (!data.ecosystem || !Array.isArray(data.ecosystem.core_repos) || !Array.isArray(data.ecosystem.silicon_public_repos)) {
    throw new Error('devices_catalog_missing_ecosystem')
  }
  if (!Array.isArray(data.socs) || data.socs.length === 0) {
    throw new Error('devices_catalog_empty_socs')
  }
  if (!Array.isArray(data.devices) || data.devices.length === 0) {
    throw new Error('devices_catalog_empty_devices')
  }
  if (MIDDLE_DOT_RE.test(rawText)) {
    throw new Error('devices_catalog_middle_dot')
  }
  if (PRIVATE_URL_RE.test(rawText)) {
    throw new Error('devices_catalog_private_url')
  }
  for (const soc of data.socs) {
    if (!soc || typeof soc !== 'object' || Array.isArray(soc)) {
      throw new Error('devices_catalog_bad_soc')
    }
    if (typeof soc.id !== 'string' || !soc.id.trim()) {
      throw new Error('devices_catalog_missing_soc_id')
    }
    if (soc.external_upstream !== undefined) {
      validateExternalUpstream(soc.external_upstream, `soc:${soc.id}`)
    }
  }
  const required = ['id', 'codename', 'model', 'model_zh', 'soc', 'soc_label', 'stage_short', 'stage_short_zh']
  for (const dev of data.devices) {
    if (!dev || typeof dev !== 'object') throw new Error('devices_catalog_bad_device')
    for (const field of required) {
      if (typeof dev[field] !== 'string' || !dev[field].trim()) {
        throw new Error(`devices_catalog_missing_${field}:${dev.id || 'unknown'}`)
      }
    }
    if (dev.external_upstream !== undefined) {
      validateExternalUpstream(dev.external_upstream, dev.id)
    }
  }
}

export function validateDeviceSchema(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('device_schema_not_object')
  }
  const formFactors = data?.properties?.device?.properties?.form_factor?.enum
  if (!Array.isArray(formFactors) || !formFactors.includes('tv')) {
    throw new Error('device_schema_missing_tv_form_factor')
  }
  const extProp = data?.properties?.soc?.properties?.external_upstream
  if (!extProp || extProp.type !== 'object') {
    throw new Error('device_schema_missing_external_upstream')
  }
}
