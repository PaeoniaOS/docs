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
  writeCacheBuffer
} from './fs_safe.mjs'
import {
  DIAGRAM_TARGET_RE,
  parseJsonBuffer,
  validateBrandManifest,
  validateDeviceSchema,
  validateDevicesCatalog,
  validateExternalUpstream,
  validateGitRef,
  validateRawBase,
  validateSvgPayload
} from './ssot_validators.mjs'

export const DEFAULT_GITHUB_RAW_BASE = 'https://raw.githubusercontent.com'
export const BRAND_MANIFEST_REL = 'brand/manifest.json'
export const DEVICES_CATALOG_REL = 'catalog/devices.json'
export const DEVICE_SCHEMA_REL = 'schemas/device.schema.json'
export const TARGET_CATALOG_REL = 'docs/.vitepress/generated/devices.json'
export const TARGET_SCHEMA_REL = 'docs/public/schemas/device.schema.json'

export {
  DIAGRAM_TARGET_RE,
  validateBrandManifest,
  validateDeviceSchema,
  validateDevicesCatalog,
  validateExternalUpstream,
  validateGitRef,
  validateRawBase,
  validateSvgPayload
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
  const cleanRef = validateGitRef(ref, 'sync_ref')
  const cleanRawBase = validateRawBase(rawBase)
  const ctx = {
    localOrgRoot: localOrgRoot ? path.resolve(localOrgRoot) : '',
    cacheDir: resolvedCache,
    offline: Boolean(offline),
    ref: cleanRef,
    rawBase: cleanRawBase,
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
