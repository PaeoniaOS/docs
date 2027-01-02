// SPDX-License-Identifier: Apache-2.0
/**
 * Multi-repo documentation aggregator for PaeoniaOS/docs (Batch 3).
 *
 * Drives explicit docs-sources.json manifest with:
 *   - Three-tier upstream fetch: --local-org-root -> GitHub raw -> .cache/ssot/
 *   - Per-page transformation and pre-write strict-p2 / hygiene validation
 *   - Single-page isolation & graceful fallback to last-known-good cached page
 *     (or fail-closed + atomic rollback under --strict-upstream)
 *   - Transactional multi-file writes via commitFilesAtomically
 */

import fs from 'node:fs'
import path from 'node:path'
import {
  assertWithinRoot,
  commitFilesAtomically,
  normalizeRelPath,
  readBufferSafe,
  readCacheBuffer,
  readJsonSafe,
  writeCacheBuffer
} from './fs_safe.mjs'
import { DEFAULT_GITHUB_RAW_BASE } from './ssot_sync_core.mjs'
import { TRUSTED_GITHUB_RAW_HOSTS, isTrustedGithubTokenHost } from './markdown_security.mjs'
import { decodeStrictUtf8, validateGitRef, validateRawBase } from './ssot_validators.mjs'
import { transformUpstreamMarkdown } from './docs_markdown_transform.mjs'
import {
  DEFAULT_GITHUB_API_BASE,
  RELEASES_CACHE_KEY,
  loadReleasesSnapshot,
  renderReleasesChangelog
} from './releases_changelog.mjs'
import { validateDocsSourcesManifest, validateUpstreamMarkdown } from './upstream_validator.mjs'

export const DOCS_SOURCES_REL = 'docs-sources.json'

function resolveLocalOrgFile(localOrgRoot, org, repo, relPath) {
  const safeRel = normalizeRelPath(relPath)
  const root = path.resolve(localOrgRoot)
  const orgDir = path.join(root, org)
  const candidate = fs.existsSync(orgDir)
    ? path.join(orgDir, repo, safeRel)
    : org === 'PaeoniaOS'
      ? path.join(root, repo, safeRel)
      : path.join(orgDir, repo, safeRel)
  assertWithinRoot(root, candidate)
  return candidate
}

async function fetchUpstreamFile(ctx, source) {
  const effectiveRef = ctx.refOverride || source.ref
  const safeRel = normalizeRelPath(source.path)
  const cacheKey = `upstream-raw/${source.org}/${source.repo}/${effectiveRef}/${safeRel}`

  if (ctx.localOrgRoot) {
    const localPath = resolveLocalOrgFile(ctx.localOrgRoot, source.org, source.repo, safeRel)
    const buf = readBufferSafe(localPath, ctx.localOrgRoot)
    return { buf, source: 'local', cacheKey }
  }

  let remoteErr = null
  if (!ctx.offline) {
    const url = `${ctx.rawBase}/${source.org}/${source.repo}/${effectiveRef}/${safeRel}`
    const headers = { 'User-Agent': 'PaeoniaOS-Docs-SSOT-Sync' }
    if (ctx.githubToken && isTrustedGithubTokenHost(ctx.rawBase, TRUSTED_GITHUB_RAW_HOSTS)) {
      headers.Authorization = `Bearer ${ctx.githubToken}`
    }
    try {
      const resp = await ctx.fetchImpl(url, { headers, signal: AbortSignal.timeout(15000) })
      if (!resp || !resp.ok) throw new Error(`http_${resp ? resp.status : 'no_response'}:${url}`)
      return { buf: Buffer.from(await resp.arrayBuffer()), source: 'remote', cacheKey }
    } catch (err) {
      remoteErr = err
    }
  }

  if (ctx.cacheDir) {
    try {
      const buf = readCacheBuffer(ctx.cacheDir, cacheKey)
      return { buf, source: 'cache', cacheKey }
    } catch (cacheErr) {
      const reason = remoteErr
        ? `remote=${remoteErr.message}; cache=${cacheErr.message}`
        : `cache=${cacheErr.message}`
      throw new Error(`upstream_unavailable:${source.org}/${source.repo}/${safeRel} (${reason})`)
    }
  }
  throw new Error(
    `upstream_unavailable:${source.org}/${source.repo}/${safeRel} (${remoteErr ? remoteErr.message : 'offline_without_cache'})`
  )
}

function loadHealthyPageFallback(cacheDir, targetRel, allowGeneratedDeviceHeader = false) {
  if (!cacheDir) throw new Error(`no_cache_dir_for_fallback:${targetRel}`)
  const validKey = `upstream-valid/${targetRel}`
  const cachedBuf = readCacheBuffer(cacheDir, validKey)
  const { text } = validateUpstreamMarkdown(cachedBuf, `${targetRel}(cached-fallback)`, {
    strictP2: true,
    allowGeneratedDeviceHeader
  })
  return Buffer.from(text, 'utf8')
}

async function buildMarkdownEntry(ctx, entry, sources, cacheUpdates, warnings) {
  const validKey = `upstream-valid/${entry.target}`
  try {
    const mdRes = await fetchUpstreamFile(ctx, entry.source)
    const rawMd = decodeStrictUtf8(mdRes.buf, `${entry.source.org}/${entry.source.repo}/${entry.source.path}`)
    sources.add(mdRes.source)
    if (mdRes.source !== 'cache') cacheUpdates.push({ key: mdRes.cacheKey, buf: mdRes.buf })

    let deviceYamlText = null
    if (entry.device_yaml) {
      const yamlRes = await fetchUpstreamFile(ctx, entry.device_yaml)
      deviceYamlText = decodeStrictUtf8(yamlRes.buf, `${entry.device_yaml.org}/${entry.device_yaml.repo}/${entry.device_yaml.path}`)
      sources.add(yamlRes.source)
      if (yamlRes.source !== 'cache') cacheUpdates.push({ key: yamlRes.cacheKey, buf: yamlRes.buf })
    }

    const effectiveEntry = ctx.refOverride
      ? { ...entry, source: { ...entry.source, ref: ctx.refOverride } }
      : entry
    const rendered = transformUpstreamMarkdown(rawMd, effectiveEntry, { deviceYamlText })
    validateUpstreamMarkdown(rendered, entry.target, {
      strictP2: true,
      allowGeneratedDeviceHeader: Boolean(entry.header_card)
    })
    const outBuf = Buffer.from(rendered, 'utf8')
    cacheUpdates.push({ key: validKey, buf: outBuf })
    return outBuf
  } catch (err) {
    if (ctx.strictUpstream) throw err
    try {
      const fallbackBuf = loadHealthyPageFallback(ctx.cacheDir, entry.target, Boolean(entry.header_card))
      sources.add('cache-fallback')
      warnings.push(`fallback_used:${entry.target}:${err.message}`)
      return fallbackBuf
    } catch (fbErr) {
      throw new Error(`upstream_failed_without_healthy_cache:${entry.target}:${err.message} (fallback=${fbErr.message})`)
    }
  }
}

function checkDriftedTargets(repoRoot, plannedWrites) {
  const drifted = []
  for (const item of plannedWrites) {
    const rel = path.relative(repoRoot, item.targetPath).replace(/\\/g, '/')
    try {
      const existing = readBufferSafe(item.targetPath, repoRoot)
      if (Buffer.compare(existing, item.content) !== 0) drifted.push(`content_drift:${rel}`)
    } catch (err) {
      drifted.push(`missing_or_unsafe:${rel}:${err.message}`)
    }
  }
  return drifted
}

async function buildReleasesEntry(ctx, entry, state, sources, cacheUpdates, warnings) {
  const validKey = `upstream-valid/${entry.target}`
  try {
    if (!state.snapshotRes) {
      state.snapshotRes = await loadReleasesSnapshot({
        repos: entry.source.repos,
        perPage: entry.source.per_page,
        releasesFile: ctx.releasesFile,
        cacheDir: ctx.cacheDir,
        offline: ctx.offline,
        strict: ctx.strictUpstream,
        apiBase: ctx.apiBase,
        githubToken: ctx.githubToken,
        fetchImpl: ctx.fetchImpl
      })
      sources.add(`releases:${state.snapshotRes.source}`)
      if (state.snapshotRes.cachePayload) {
        cacheUpdates.push({ key: RELEASES_CACHE_KEY, buf: state.snapshotRes.cachePayload })
      }
      state.total = Object.values(state.snapshotRes.snapshot.repos).reduce((acc, list) => acc + list.length, 0)
    }

    const isEmptyFallback = state.snapshotRes.source === 'empty-fallback'
    if (isEmptyFallback) {
      try {
        const fallbackBuf = loadHealthyPageFallback(ctx.cacheDir, entry.target)
        sources.add('cache-fallback')
        const msg = `fallback_used:${entry.target}:releases_empty_fallback_reused_healthy_cache`
        warnings.push(msg)
        console.warn(`::warning::${msg}`)
        return fallbackBuf
      } catch {
        const msg = `empty_baseline_rendered:${entry.target}:no_healthy_cache_available`
        warnings.push(msg)
        console.warn(`::warning::${msg}`)
      }
    }

    const rendered = renderReleasesChangelog(state.snapshotRes.snapshot, entry)
    validateUpstreamMarkdown(rendered, entry.target, { strictP2: true })
    const outBuf = Buffer.from(rendered, 'utf8')
    if (!isEmptyFallback) {
      cacheUpdates.push({ key: validKey, buf: outBuf })
    }
    return outBuf
  } catch (err) {
    if (ctx.strictUpstream) throw err
    try {
      const fallbackBuf = loadHealthyPageFallback(ctx.cacheDir, entry.target)
      sources.add('cache-fallback')
      const msg = `fallback_used:${entry.target}:${err.message}`
      warnings.push(msg)
      console.warn(`::warning::${msg}`)
      return fallbackBuf
    } catch (fbErr) {
      throw new Error(`releases_failed_without_healthy_cache:${entry.target}:${err.message} (fallback=${fbErr.message})`)
    }
  }
}

export async function aggregateDocs({
  repoRoot,
  manifestPath = '',
  localOrgRoot = '',
  cacheDir = '',
  releasesFile = '',
  offline = false,
  checkOnly = false,
  strictUpstream = false,
  ref = '',
  rawBase = DEFAULT_GITHUB_RAW_BASE,
  apiBase = DEFAULT_GITHUB_API_BASE,
  githubToken = '',
  fetchImpl = globalThis.fetch,
  onBeforeWrite = null
} = {}) {
  const resolvedRoot = path.resolve(repoRoot)
  const resolvedManifest = manifestPath ? path.resolve(manifestPath) : path.join(resolvedRoot, DOCS_SOURCES_REL)
  const manifestRoot = manifestPath ? path.dirname(resolvedManifest) : resolvedRoot
  const manifestData = readJsonSafe(resolvedManifest, manifestRoot)
  const entries = validateDocsSourcesManifest(manifestData)

  const resolvedCache = cacheDir ? path.resolve(cacheDir) : path.join(resolvedRoot, '.cache', 'ssot')
  const cleanRawBase = validateRawBase(rawBase)
  const cleanRefOverride = ref ? validateGitRef(ref, 'docs_ref') : ''
  const defaultStrict = manifestData?.defaults?.on_upstream_error === 'strict'
  const ctx = {
    localOrgRoot: localOrgRoot ? path.resolve(localOrgRoot) : '',
    cacheDir: resolvedCache,
    releasesFile,
    offline: Boolean(offline),
    strictUpstream: Boolean(strictUpstream || defaultStrict),
    refOverride: cleanRefOverride,
    rawBase: cleanRawBase,
    apiBase,
    githubToken: String(githubToken || '').trim(),
    fetchImpl
  }

  const sources = new Set()
  const cacheUpdates = []
  const warnings = []
  const plannedWrites = []
  const releasesState = { snapshotRes: null, total: 0 }

  for (const entry of entries) {
    const contentBuf =
      entry.kind === 'upstream_markdown'
        ? await buildMarkdownEntry(ctx, entry, sources, cacheUpdates, warnings)
        : await buildReleasesEntry(ctx, entry, releasesState, sources, cacheUpdates, warnings)
    plannedWrites.push({ targetPath: path.join(resolvedRoot, entry.target), content: contentBuf })
  }

  if (checkOnly) {
    const drifted = checkDriftedTargets(resolvedRoot, plannedWrites)
    return {
      ok: drifted.length === 0,
      mode: 'check',
      pagesCount: entries.length,
      releasesCount: releasesState.total,
      sources: [...sources],
      warnings,
      drifted
    }
  }

  const filesWritten = commitFilesAtomically(plannedWrites, { rootDir: resolvedRoot, onBeforeWrite })
  if (resolvedCache) {
    for (const item of cacheUpdates) writeCacheBuffer(resolvedCache, item.key, item.buf)
  }

  return {
    ok: true,
    mode: 'sync',
    pagesCount: entries.length,
    releasesCount: releasesState.total,
    sources: [...sources],
    warnings,
    filesWritten
  }
}
