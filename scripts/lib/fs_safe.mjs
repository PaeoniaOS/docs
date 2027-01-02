// SPDX-License-Identifier: Apache-2.0
/**
 * Shared low-level filesystem safety, symlink guard, SHA-256, atomic write with
 * transactional rollback, and offline cache helpers for PaeoniaOS/docs scripts.
 */

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const UTF8_DECODER = new TextDecoder('utf-8', { fatal: true })

export function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex')
}

export function sha256Text(text) {
  return sha256Buffer(Buffer.from(text, 'utf8'))
}

/**
 * Validate and normalize a relative POSIX path, rejecting absolute paths,
 * home prefixes, drive letters, NUL bytes, and parent directory traversal.
 */
export function normalizeRelPath(relPath) {
  if (typeof relPath !== 'string' || relPath.length === 0) {
    throw new Error('path_empty: relative path must be a non-empty string')
  }
  if (relPath.includes('\0')) {
    throw new Error(`path_nul_byte: ${relPath}`)
  }
  const slashNorm = relPath.replace(/\\/g, '/')
  if (slashNorm.startsWith('/') || slashNorm.startsWith('~') || /^[A-Za-z]:/.test(slashNorm)) {
    throw new Error(`path_not_relative: ${relPath}`)
  }
  const segments = slashNorm.split('/')
  const clean = []
  for (const seg of segments) {
    if (!seg || seg === '.') {
      throw new Error(`path_invalid_segment: ${relPath}`)
    }
    if (seg === '..') {
      throw new Error(`path_traversal: ${relPath}`)
    }
    clean.push(seg)
  }
  return clean.join('/')
}

function assertNotDanglingSymlink(candidatePath) {
  try {
    if (fs.lstatSync(candidatePath).isSymbolicLink()) {
      throw new Error(`symlink_rejected: ${candidatePath}`)
    }
  } catch (err) {
    if (err && err.code !== 'ENOENT') throw err
  }
}

/**
 * Assert that targetPath stays strictly within rootDir and traverses zero symlinks
 * anywhere inside rootDir (including targetPath itself if it already exists).
 */
export function assertWithinRoot(rootDir, targetPath) {
  const resolvedRoot = path.resolve(rootDir)
  const resolvedTarget = path.resolve(targetPath)
  const inBounds =
    resolvedTarget === resolvedRoot || resolvedTarget.startsWith(resolvedRoot + path.sep)
  if (!inBounds) {
    throw new Error(`path_escape: ${targetPath} escapes ${resolvedRoot}`)
  }

  const realRoot = fs.existsSync(resolvedRoot) ? fs.realpathSync(resolvedRoot) : resolvedRoot
  const rel = path.relative(resolvedRoot, resolvedTarget)
  if (!rel) return resolvedTarget

  let current = resolvedRoot
  for (const part of rel.split(path.sep)) {
    current = path.join(current, part)
    if (!fs.existsSync(current)) {
      assertNotDanglingSymlink(current)
      continue
    }
    const st = fs.lstatSync(current)
    if (st.isSymbolicLink()) {
      throw new Error(`symlink_rejected: ${current}`)
    }
    const realCurrent = fs.realpathSync(current)
    const realInBounds =
      realCurrent === realRoot || realCurrent.startsWith(realRoot + path.sep)
    if (!realInBounds) {
      throw new Error(`realpath_escape: ${current} -> ${realCurrent}`)
    }
  }
  return resolvedTarget
}

export function assertRegularFileSafe(filePath, rootDir = null) {
  const resolved = rootDir ? assertWithinRoot(rootDir, filePath) : path.resolve(filePath)
  let st
  try {
    st = fs.lstatSync(resolved)
  } catch (err) {
    throw new Error(`missing_file: ${resolved} (${err.code || err.message})`)
  }
  if (st.isSymbolicLink()) {
    throw new Error(`symlink_rejected: ${resolved}`)
  }
  if (!st.isFile()) {
    throw new Error(`not_regular_file: ${resolved}`)
  }
  return st
}

export function readBufferSafe(filePath, rootDir = null) {
  assertRegularFileSafe(filePath, rootDir)
  return fs.readFileSync(filePath)
}

export function readUtf8Safe(filePath, rootDir = null) {
  const buf = readBufferSafe(filePath, rootDir)
  if (buf.includes(0)) {
    throw new Error(`binary_nul_byte: ${filePath}`)
  }
  try {
    return UTF8_DECODER.decode(buf)
  } catch {
    throw new Error(`invalid_utf8: ${filePath}`)
  }
}

export function readJsonSafe(filePath, rootDir = null) {
  const text = readUtf8Safe(filePath, rootDir)
  try {
    return JSON.parse(text)
  } catch (err) {
    throw new Error(`invalid_json: ${filePath} (${err.message})`)
  }
}

export function ensureSafeDir(dirPath, rootDir = null) {
  const resolvedDir = rootDir ? assertWithinRoot(rootDir, dirPath) : path.resolve(dirPath)
  if (!rootDir) {
    fs.mkdirSync(resolvedDir, { recursive: true })
    return resolvedDir
  }
  const resolvedRoot = path.resolve(rootDir)
  if (!fs.existsSync(resolvedRoot)) {
    fs.mkdirSync(resolvedRoot, { recursive: true })
  }
  const rel = path.relative(resolvedRoot, resolvedDir)
  if (!rel) return resolvedDir

  let current = resolvedRoot
  for (const part of rel.split(path.sep)) {
    current = path.join(current, part)
    try {
      const st = fs.lstatSync(current)
      if (st.isSymbolicLink() || !st.isDirectory()) {
        throw new Error(`invalid_dir_component: ${current}`)
      }
    } catch (err) {
      if (err && err.code === 'ENOENT') {
        fs.mkdirSync(current)
      } else {
        throw err
      }
    }
  }
  return resolvedDir
}

function cleanupTempWrite(fd, tmpPath) {
  if (fd !== null) {
    try {
      fs.closeSync(fd)
    } catch {
      // Ignore close error on cleanup path
    }
  }
  try {
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath)
  } catch {
    // Ignore temp cleanup error
  }
}

export function writeFileAtomic(targetPath, content, options = {}) {
  const rootDir = options.rootDir ?? null
  const mode = options.mode ?? 0o644
  const resolvedTarget = rootDir ? assertWithinRoot(rootDir, targetPath) : path.resolve(targetPath)
  if (!rootDir) {
    assertNotDanglingSymlink(resolvedTarget)
  }
  const parentDir = path.dirname(resolvedTarget)
  ensureSafeDir(parentDir, rootDir)

  const buf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8')
  const suffix = `${process.pid}.${crypto.randomBytes(6).toString('hex')}`
  const tmpPath = path.join(parentDir, `.${path.basename(resolvedTarget)}.${suffix}.tmp`)

  let fd = null
  try {
    fd = fs.openSync(tmpPath, 'wx', mode)
    fs.writeFileSync(fd, buf)
    fs.fsyncSync(fd)
    fs.closeSync(fd)
    fd = null
    fs.renameSync(tmpPath, resolvedTarget)
  } catch (err) {
    cleanupTempWrite(fd, tmpPath)
    throw err
  }
  return resolvedTarget
}

function rollbackAppliedSnapshots(applied, resolvedRoot) {
  for (let i = applied.length - 1; i >= 0; i -= 1) {
    const snap = applied[i]
    try {
      if (snap.existed) {
        writeFileAtomic(snap.targetPath, snap.originalBytes, { rootDir: resolvedRoot })
      } else if (fs.existsSync(snap.targetPath)) {
        fs.unlinkSync(snap.targetPath)
      }
    } catch {
      // Best-effort restore of remaining entries during rollback
    }
  }
}

/**
 * Transactionally commit a batch of files inside rootDir. If any write fails
 * (including via optional test hook onBeforeWrite), every already-written target
 * is rolled back to its original bytes or unlinked if newly created.
 */
export function commitFilesAtomically(entries, options = {}) {
  const rootDir = options.rootDir
  const onBeforeWrite = options.onBeforeWrite ?? null
  if (!rootDir) {
    throw new Error('commit_requires_rootDir')
  }
  const resolvedRoot = path.resolve(rootDir)
  const seen = new Set()
  const snapshots = []

  for (const entry of entries) {
    const resolvedTarget = assertWithinRoot(resolvedRoot, entry.targetPath)
    if (seen.has(resolvedTarget)) {
      throw new Error(`duplicate_commit_target: ${resolvedTarget}`)
    }
    seen.add(resolvedTarget)

    let existed = false
    let originalBytes = null
    try {
      const st = fs.lstatSync(resolvedTarget)
      if (st.isSymbolicLink() || !st.isFile()) {
        throw new Error(`unsafe_existing_target: ${resolvedTarget}`)
      }
      existed = true
      originalBytes = fs.readFileSync(resolvedTarget)
    } catch (err) {
      if (err && err.code !== 'ENOENT') throw err
    }
    snapshots.push({ targetPath: resolvedTarget, content: entry.content, existed, originalBytes })
  }

  const applied = []
  try {
    for (let i = 0; i < snapshots.length; i += 1) {
      const snap = snapshots[i]
      if (typeof onBeforeWrite === 'function') {
        onBeforeWrite(snap, i)
      }
      writeFileAtomic(snap.targetPath, snap.content, { rootDir: resolvedRoot })
      applied.push(snap)
    }
  } catch (err) {
    rollbackAppliedSnapshots(applied, resolvedRoot)
    throw err
  }
  return applied.length
}

export function writeCacheBuffer(cacheDir, relKey, buf) {
  const safeRel = normalizeRelPath(relKey)
  const target = path.join(path.resolve(cacheDir), safeRel)
  return writeFileAtomic(target, buf, { rootDir: cacheDir })
}

export function readCacheBuffer(cacheDir, relKey) {
  const safeRel = normalizeRelPath(relKey)
  const target = path.join(path.resolve(cacheDir), safeRel)
  return readBufferSafe(target, cacheDir)
}
