#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
/**
 * Build-time SSOT sync CLI for PaeoniaOS/docs.
 *
 * Usage:
 *   node scripts/sync_ssot.mjs [--local-org-root <dir>] [--cache-dir <dir>] [--offline] [--check] [--ref <branch>]
 */

import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { aggregateDocs } from './lib/docs_aggregator.mjs'
import { syncSsot } from './lib/ssot_sync_core.mjs'

export function parseSyncCliArgs(argv, env = process.env) {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url))
  const defaultRepoRoot = path.resolve(scriptDir, '..')
  const envRef = (env.PAEONIA_SSOT_REF || '').trim()
  const strictEnv = String(env.PAEONIA_STRICT_UPSTREAM || '').trim().toLowerCase()
  const opts = {
    repoRoot: defaultRepoRoot,
    localOrgRoot: (env.PAEONIA_SSOT_LOCAL_ROOT || '').trim(),
    cacheDir: '',
    releasesFile: (env.PAEONIA_RELEASES_FILE || '').trim(),
    githubToken: (env.GITHUB_TOKEN || '').trim(),
    offline: false,
    checkOnly: false,
    skipDocs: false,
    strictUpstream: strictEnv === '1' || strictEnv === 'true' || strictEnv === 'yes',
    ref: envRef || 'main',
    refExplicit: Boolean(envRef)
  }

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--local-org-root' && argv[i + 1]) {
      opts.localOrgRoot = argv[++i]
    } else if (arg === '--cache-dir' && argv[i + 1]) {
      opts.cacheDir = argv[++i]
    } else if (arg === '--repo-root' && argv[i + 1]) {
      opts.repoRoot = argv[++i]
    } else if (arg === '--ref' && argv[i + 1]) {
      opts.ref = argv[++i]
      opts.refExplicit = true
    } else if (arg === '--releases-file' && argv[i + 1]) {
      opts.releasesFile = argv[++i]
    } else if (arg === '--offline') {
      opts.offline = true
    } else if (arg === '--check') {
      opts.checkOnly = true
    } else if (arg === '--skip-docs') {
      opts.skipDocs = true
    } else if (arg === '--strict-upstream') {
      opts.strictUpstream = true
    } else if (arg === '--help' || arg === '-h') {
      opts.help = true
    } else {
      throw new Error(`unknown_cli_arg:${arg}`)
    }
  }
  return opts
}

function printHelp() {
  console.log(
    'Usage: node scripts/sync_ssot.mjs [options]\n' +
      '  --local-org-root <dir>  Read SSOT assets & upstream docs from local multi-repo checkout\n' +
      '  --cache-dir <dir>       Offline fallback cache directory (default: .cache/ssot)\n' +
      '  --repo-root <dir>       Target PaeoniaOS/docs repository root\n' +
      '  --ref <branch>          Upstream Git ref for remote raw fetch (default: main)\n' +
      '  --releases-file <path>  Local JSON snapshot for GitHub Releases aggregation\n' +
      '  --offline               Skip network fetch and read from cache directory\n' +
      '  --check                 Verify synced files match upstream without modifying disk\n' +
      '  --skip-docs             Sync Batch 1 assets only (skip multi-repo docs aggregation)\n' +
      '  --strict-upstream       Fail closed on any upstream doc/release error (or PAEONIA_STRICT_UPSTREAM=1)'
  )
}

export async function runCli(argv = process.argv.slice(2), env = process.env) {
  const opts = parseSyncCliArgs(argv, env)
  if (opts.help) {
    printHelp()
    return 0
  }

  const assetRes = await syncSsot({
    repoRoot: opts.repoRoot,
    localOrgRoot: opts.localOrgRoot,
    cacheDir: opts.cacheDir,
    offline: opts.offline,
    checkOnly: opts.checkOnly,
    ref: opts.ref
  })

  const docsRes = opts.skipDocs
    ? null
    : await aggregateDocs({
        repoRoot: opts.repoRoot,
        localOrgRoot: opts.localOrgRoot,
        cacheDir: opts.cacheDir,
        releasesFile: opts.releasesFile,
        offline: opts.offline,
        checkOnly: opts.checkOnly,
        strictUpstream: opts.strictUpstream,
        ref: opts.refExplicit ? opts.ref : '',
        githubToken: opts.githubToken
      })

  const allSources = [...new Set([...assetRes.sources, ...(docsRes ? docsRes.sources : [])])]
  const srcLabel = allSources.join('+') || 'none'
  if (docsRes && docsRes.warnings.length > 0) {
    for (const warn of docsRes.warnings) console.warn(`  WARN: ${warn}`)
  }

  if (opts.checkOnly) {
    const drifted = [...(assetRes.drifted || []), ...(docsRes ? docsRes.drifted || [] : [])]
    if (drifted.length > 0) {
      for (const item of drifted) console.error(`  DRIFT: ${item}`)
      return 1
    }
    const docsPart = docsRes ? ` docs_pages=${docsRes.pagesCount} releases=${docsRes.releasesCount}` : ''
    console.log(
      `PAEONIA_SSOT_CHECK=PASS sources=${srcLabel} diagrams=${assetRes.diagramsCount} ` +
        `socs=${assetRes.socsCount} devices=${assetRes.devicesCount}${docsPart}`
    )
    return 0
  }

  const totalWritten = assetRes.filesWritten + (docsRes ? docsRes.filesWritten : 0)
  const docsPart = docsRes ? ` docs_pages=${docsRes.pagesCount} releases=${docsRes.releasesCount}` : ''
  console.log(
    `PAEONIA_SSOT_SYNC=PASS sources=${srcLabel} diagrams=${assetRes.diagramsCount} ` +
      `socs=${assetRes.socsCount} devices=${assetRes.devicesCount}${docsPart} files=${totalWritten}`
  )
  return 0
}

const isDirectCli =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (isDirectCli) {
  runCli()
    .then((code) => {
      if (code !== 0) process.exit(code)
    })
    .catch((err) => {
      console.error(`PAEONIA_SSOT_SYNC=FAIL ${err.message}`)
      process.exit(1)
    })
}
