// SPDX-License-Identifier: Apache-2.0
/**
 * Zero-dependency ESM generator for PaeoniaOS Agent-Ready documentation artifacts.
 *
 * Emits into VitePress outDir (default: docs/.vitepress/dist):
 *   - /llms.txt and /zh/llms.txt (structured bilingual indexes pointing to .md routes)
 *   - /llms-full.txt and /zh/llms-full.txt (clean full-site Markdown bundles)
 *   - 1:1 clean Markdown mirrors at dist/<route>.md for every docs/<route>.md page
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { readJsonSafe, readUtf8Safe, writeFileAtomic } from './lib/fs_safe.mjs'
import {
  DEFAULT_SITE_ORIGIN,
  cleanMarkdownDocument,
  parseFrontmatter
} from './lib/markdown_cleaner.mjs'
import { buildFullBundle, buildIndexMarkdown } from './lib/llms_renderer.mjs'

export { cleanMarkdownDocument, parseFrontmatter }

function walkMarkdownFiles(dir, baseDir = dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.vitepress' || entry.name === 'node_modules' || entry.name === 'public') {
      continue
    }
    const full = path.join(dir, entry.name)
    if (entry.isSymbolicLink()) {
      throw new Error(`symlink_rejected:${full}`)
    }
    if (entry.isDirectory()) {
      out.push(...walkMarkdownFiles(full, baseDir))
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/')
      out.push({ rel, full })
    }
  }
  return out.sort((a, b) => a.rel.localeCompare(b.rel))
}

function loadSyncedCatalog(resolvedDocsDir, catalog, catalogPath) {
  if (catalog) return catalog
  const target = catalogPath
    ? path.resolve(catalogPath)
    : path.join(resolvedDocsDir, '.vitepress', 'generated', 'devices.json')
  if (!fs.existsSync(target)) {
    return null
  }
  const boundRoot = catalogPath ? path.dirname(target) : resolvedDocsDir
  return readJsonSafe(target, boundRoot)
}

export async function generateLlmsArtifacts({
  docsDir,
  outDir,
  siteOrigin = DEFAULT_SITE_ORIGIN,
  catalogPath = '',
  catalog = null
} = {}) {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url))
  const repoRoot = path.resolve(scriptDir, '..')
  const resolvedDocsDir = path.resolve(docsDir || path.join(repoRoot, 'docs'))
  const resolvedOutDir = path.resolve(outDir || path.join(resolvedDocsDir, '.vitepress', 'dist'))
  const cleanOrigin = siteOrigin.replace(/\/+$/, '')

  fs.mkdirSync(resolvedOutDir, { recursive: true })
  const loadedCatalog = loadSyncedCatalog(resolvedDocsDir, catalog, catalogPath)
  const files = walkMarkdownFiles(resolvedDocsDir)
  const enPages = []
  const zhPages = []

  for (const { rel, full } of files) {
    const raw = readUtf8Safe(full, resolvedDocsDir)
    const cleaned = cleanMarkdownDocument(raw, rel, cleanOrigin, { catalog: loadedCatalog })
    if (cleaned.isZh) {
      zhPages.push(cleaned)
    } else {
      enPages.push(cleaned)
    }
    const targetPath = path.join(resolvedOutDir, rel)
    writeFileAtomic(targetPath, cleaned.markdown, { rootDir: resolvedOutDir })
  }

  const enIndex = buildIndexMarkdown(enPages, false, cleanOrigin, loadedCatalog)
  const zhIndex = buildIndexMarkdown(zhPages, true, cleanOrigin, loadedCatalog)
  const enFull = buildFullBundle(enPages, false, cleanOrigin)
  const zhFull = buildFullBundle(zhPages, true, cleanOrigin)

  writeFileAtomic(path.join(resolvedOutDir, 'llms.txt'), enIndex, { rootDir: resolvedOutDir })
  writeFileAtomic(path.join(resolvedOutDir, 'llms-full.txt'), enFull, { rootDir: resolvedOutDir })
  writeFileAtomic(path.join(resolvedOutDir, 'zh', 'llms.txt'), zhIndex, { rootDir: resolvedOutDir })
  writeFileAtomic(path.join(resolvedOutDir, 'zh', 'llms-full.txt'), zhFull, { rootDir: resolvedOutDir })

  const stats = {
    totalMarkdownRoutes: files.length,
    enPages: enPages.length,
    zhPages: zhPages.length,
    llmsBytes: Buffer.byteLength(enIndex, 'utf8'),
    zhLlmsBytes: Buffer.byteLength(zhIndex, 'utf8'),
    llmsFullBytes: Buffer.byteLength(enFull, 'utf8'),
    zhLlmsFullBytes: Buffer.byteLength(zhFull, 'utf8')
  }
  console.log(
    `[gen_llms_artifacts] routes=${stats.totalMarkdownRoutes} (en=${stats.enPages}, zh=${stats.zhPages}) ` +
      `llms.txt=${stats.llmsBytes}B zh/llms.txt=${stats.zhLlmsBytes}B ` +
      `llms-full.txt=${stats.llmsFullBytes}B zh/llms-full.txt=${stats.zhLlmsFullBytes}B`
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
    } else if (argv[i] === '--catalog' && argv[i + 1]) {
      opts.catalogPath = argv[++i]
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
