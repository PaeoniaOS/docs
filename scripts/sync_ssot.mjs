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
import { syncSsot } from './lib/ssot_sync_core.mjs'

export function parseSyncCliArgs(argv, env = process.env) {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url))
  const defaultRepoRoot = path.resolve(scriptDir, '..')
  const opts = {
    repoRoot: defaultRepoRoot,
    localOrgRoot: (env.PAEONIA_SSOT_LOCAL_ROOT || '').trim(),
    cacheDir: '',
    offline: false,
    checkOnly: false,
    ref: (env.PAEONIA_SSOT_REF || 'main').trim() || 'main'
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
    } else if (arg === '--offline') {
      opts.offline = true
    } else if (arg === '--check') {
      opts.checkOnly = true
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
      '  --local-org-root <dir>  Read SSOT assets directly from local multi-repo checkout\n' +
      '  --cache-dir <dir>       Offline fallback cache directory (default: .cache/ssot)\n' +
      '  --repo-root <dir>       Target PaeoniaOS/docs repository root\n' +
      '  --ref <branch>          Upstream Git ref for remote raw fetch (default: main)\n' +
      '  --offline               Skip network fetch and read from cache directory\n' +
      '  --check                 Verify synced files match upstream without modifying disk'
  )
}

export async function runCli(argv = process.argv.slice(2), env = process.env) {
  const opts = parseSyncCliArgs(argv, env)
  if (opts.help) {
    printHelp()
    return 0
  }
  const result = await syncSsot(opts)
  const srcLabel = result.sources.join('+') || 'none'
  if (result.mode === 'check') {
    if (!result.ok) {
      for (const item of result.drifted) {
        console.error(`  DRIFT: ${item}`)
      }
      return 1
    }
    console.log(
      `PAEONIA_SSOT_CHECK=PASS sources=${srcLabel} diagrams=${result.diagramsCount} ` +
        `socs=${result.socsCount} devices=${result.devicesCount}`
    )
    return 0
  }
  console.log(
    `PAEONIA_SSOT_SYNC=PASS sources=${srcLabel} diagrams=${result.diagramsCount} ` +
      `socs=${result.socsCount} devices=${result.devicesCount} files=${result.filesWritten}`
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
