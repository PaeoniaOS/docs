// SPDX-License-Identifier: Apache-2.0
/**
 * Build-time SSOT sync engine for PaeoniaOS/docs (Batch 1B).
 *
 * Consumes explicit upstream SSOT manifests & schemas:
 *   - PaeoniaOS/.github/brand/manifest.json -> 22 docs/public/diagrams/*.svg
 *   - PaeoniaOS/devices/catalog/devices.json -> docs/.vitepress/generated/devices.json
 *   - PaeoniaOS/builder/schemas/device.schema.json -> docs/public/schemas/device.schema.json
 *
 * Three-tier source priority:
 *   1. Local multi-repo root (--local-org-root / PAEONIA_SSOT_LOCAL_ROOT)
 *   2. Remote GitHub raw fetch (persisted to .cache/ssot/ after validation)
 *   3. Offline cache fallback (.cache/ssot/) when --offline or network unavailable
 */

import fs from 'node:fs'
import path from 'node:path'
import {
  assertWithinRoot,
  commitFilesAtomically,
  normalizeRelPath,
  readBufferSafe,
  readCacheBuffer,
  sha256Buffer,
  writeCacheBuffer
} from './fs_safe.mjs'

export const DEFAULT_GITHUB_RAW_BASE = 'https://raw.githubusercontent.com'
export const BRAND_MANIFEST_REL = 'brand/manifest.json'
export const DEVICES_CATALOG_REL = 'catalog/devices.json'
export const DEVICE_SCHEMA_REL = 'schemas/device.schema.json'
export const TARGET_CATALOG_REL = 'docs/.vitepress/generated/devices.json'
export const TARGET_SCHEMA_REL = 'docs/public/schemas/device.schema.json'
export const DIAGRAM_TARGET_RE = /^docs\/public\/diagrams\/[A-Za-z0-9._-]+\.svg$/

const SHA256_HEX_RE = /^[0-9a-f]{64}$/
const MIDDLE_DOT_RE = /[\u00b7\u30fb]/
const PRIVATE_URL_RE =
  /https?:\/\/(?:www\.)?(?:github\.com|raw\.githubusercontent\.com)\/(?:PaeoniaOS|PaeoniaOS-Devices)\/(?:qualcomm-common|[A-Za-z0-9._-]+-(?:overlay|firmware|dev|private)|qualcomm-sm\d+|qualcomm-sdm\d+|mediatek-mt\d+|apple-a9-)/i
const UTF8_DECODER = new TextDecoder('utf-8', { fatal: true })

function decodeStrictUtf8(buf, label) {
  if (buf.includes(0)) {
    throw new Error(`binary_nul_byte:${label}`)
  }
  try {
    return UTF8_DECODER.decode(buf)
  } catch {
    throw new Error(`invalid_utf8:${label}`)
  }
}

function parseJsonBuffer(buf, label) {
  const text = decodeStrictUtf8(buf, label)
  try {
    return { data: JSON.parse(text), text }
  } catch (err) {
    throw new Error(`invalid_json:${label}:${err.message}`)
  }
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

function validateExternalUpstream(ext, label) {
  if (!ext || typeof ext !== 'object' || Array.isArray(ext)) {
    throw new Error(`invalid_external_upstream:${label}`)
  }
  if (typeof ext.org !== 'string' || !ext.org.trim() || typeof ext.repo !== 'string' || !ext.repo.trim()) {
    throw new Error(`invalid_external_upstream_repo:${label}`)
  }
  if (typeof ext.url !== 'string' || !/^https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9._/-]+$/.test(ext.url)) {
    throw new Error(`invalid_external_upstream_url:${label}`)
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

function resolveLocalRepoFile(localOrgRoot, repo, relPath) {
  const safeRel = normalizeRelPath(relPath)
  const root = path.resolve(localOrgRoot)
  const orgSubdir = path.join(root, 'PaeoniaOS')
  const candidate = fs.existsSync(orgSubdir)
    ? path.join(orgSubdir, repo, safeRel)
    : path.join(root, repo, safeRel)
  assertWithinRoot(root, candidate)
  return candidate
}

async function fetchRepoBuffer(ctx, repo, relPath, cacheKey) {
  const safeRel = normalizeRelPath(relPath)

  if (ctx.localOrgRoot) {
    const localPath = resolveLocalRepoFile(ctx.localOrgRoot, repo, safeRel)
    const buf = readBufferSafe(localPath, ctx.localOrgRoot)
    return { buf, source: 'local', cacheKey }
  }

  let remoteErr = null
  if (!ctx.offline) {
    const url = `${ctx.rawBase}/PaeoniaOS/${repo}/${ctx.ref}/${safeRel}`
    try {
      const resp = await ctx.fetchImpl(url, { signal: AbortSignal.timeout(15000) })
      if (!resp || !resp.ok) {
        throw new Error(`http_${resp ? resp.status : 'no_response'}:${url}`)
      }
      const arrBuf = await resp.arrayBuffer()
      return { buf: Buffer.from(arrBuf), source: 'remote', cacheKey }
    } catch (err) {
      remoteErr = err
    }
  }

  if (ctx.cacheDir) {
    try {
      const buf = readCacheBuffer(ctx.cacheDir, cacheKey)
      return { buf, source: 'cache', cacheKey }
    } catch (cacheErr) {
      const reason = remoteErr ? `remote=${remoteErr.message}; cache=${cacheErr.message}` : `cache=${cacheErr.message}`
      throw new Error(`ssot_source_unavailable:${repo}/${safeRel} (${reason})`)
    }
  }

  throw new Error(`ssot_source_unavailable:${repo}/${safeRel} (${remoteErr ? remoteErr.message : 'offline_without_cache'})`)
}

function checkTargetsMatch(repoRoot, plannedWrites) {
  const drifted = []
  for (const item of plannedWrites) {
    const rel = path.relative(repoRoot, item.targetPath).replace(/\\/g, '/')
    try {
      const existing = readBufferSafe(item.targetPath, repoRoot)
      if (Buffer.compare(existing, item.content) !== 0) {
        drifted.push(`content_drift:${rel}`)
      }
    } catch (err) {
      drifted.push(`missing_or_unsafe:${rel}:${err.message}`)
    }
  }
  return drifted
}

export async function syncSsot({
  repoRoot,
  localOrgRoot = '',
  cacheDir = '',
  offline = false,
  checkOnly = false,
  ref = 'main',
  rawBase = DEFAULT_GITHUB_RAW_BASE,
  fetchImpl = globalThis.fetch,
  onBeforeWrite = null
} = {}) {
  const resolvedRoot = path.resolve(repoRoot)
  const resolvedCache = cacheDir ? path.resolve(cacheDir) : path.join(resolvedRoot, '.cache', 'ssot')
  const ctx = {
    localOrgRoot: localOrgRoot ? path.resolve(localOrgRoot) : '',
    cacheDir: resolvedCache,
    offline: Boolean(offline),
    ref,
    rawBase: rawBase.replace(/\/+$/, ''),
    fetchImpl
  }

  const sources = new Set()
  const cacheUpdates = []
  const plannedWrites = []

  // 1. Brand manifest + 22 diagram SVGs
  const manifestRes = await fetchRepoBuffer(ctx, '.github', BRAND_MANIFEST_REL, `github/${BRAND_MANIFEST_REL}`)
  const { data: manifestData } = parseJsonBuffer(manifestRes.buf, BRAND_MANIFEST_REL)
  const diagrams = validateBrandManifest(manifestData)
  sources.add(manifestRes.source)
  if (manifestRes.source !== 'cache') cacheUpdates.push({ key: manifestRes.cacheKey, buf: manifestRes.buf })

  for (const asset of diagrams) {
    const svgRes = await fetchRepoBuffer(ctx, '.github', asset.source_path, `github/${asset.source_path}`)
    validateSvgPayload(svgRes.buf, asset)
    sources.add(svgRes.source)
    if (svgRes.source !== 'cache') cacheUpdates.push({ key: svgRes.cacheKey, buf: svgRes.buf })
    plannedWrites.push({
      targetPath: path.join(resolvedRoot, asset.docs_target),
      content: svgRes.buf
    })
  }

  // 2. Authoritative devices.json catalog
  const catalogRes = await fetchRepoBuffer(ctx, 'devices', DEVICES_CATALOG_REL, `devices/${DEVICES_CATALOG_REL}`)
  const { data: catalogData, text: catalogText } = parseJsonBuffer(catalogRes.buf, DEVICES_CATALOG_REL)
  validateDevicesCatalog(catalogData, catalogText)
  sources.add(catalogRes.source)
  if (catalogRes.source !== 'cache') cacheUpdates.push({ key: catalogRes.cacheKey, buf: catalogRes.buf })
  plannedWrites.push({
    targetPath: path.join(resolvedRoot, TARGET_CATALOG_REL),
    content: catalogRes.buf
  })

  // 3. Authoritative device.schema.json
  const schemaRes = await fetchRepoBuffer(ctx, 'builder', DEVICE_SCHEMA_REL, `builder/${DEVICE_SCHEMA_REL}`)
  const { data: schemaData } = parseJsonBuffer(schemaRes.buf, DEVICE_SCHEMA_REL)
  validateDeviceSchema(schemaData)
  sources.add(schemaRes.source)
  if (schemaRes.source !== 'cache') cacheUpdates.push({ key: schemaRes.cacheKey, buf: schemaRes.buf })
  plannedWrites.push({
    targetPath: path.join(resolvedRoot, TARGET_SCHEMA_REL),
    content: schemaRes.buf
  })

  if (checkOnly) {
    const drifted = checkTargetsMatch(resolvedRoot, plannedWrites)
    return {
      ok: drifted.length === 0,
      mode: 'check',
      sources: [...sources],
      diagramsCount: diagrams.length,
      socsCount: catalogData.socs.length,
      devicesCount: catalogData.devices.length,
      drifted
    }
  }

  const filesWritten = commitFilesAtomically(plannedWrites, {
    rootDir: resolvedRoot,
    onBeforeWrite
  })

  // Persist validated upstream assets to offline cache only after commit succeeds
  if (ctx.cacheDir) {
    for (const item of cacheUpdates) {
      writeCacheBuffer(ctx.cacheDir, item.key, item.buf)
    }
  }

  return {
    ok: true,
    mode: 'sync',
    sources: [...sources],
    diagramsCount: diagrams.length,
    socsCount: catalogData.socs.length,
    devicesCount: catalogData.devices.length,
    filesWritten
  }
}
