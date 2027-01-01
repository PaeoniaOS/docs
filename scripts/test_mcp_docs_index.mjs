// SPDX-License-Identifier: Apache-2.0
/**
 * Zero-dependency unit & negative tests for mcp-docs-index.json generation and verification.
 * Run with: node --test scripts/test_mcp_docs_index.mjs
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  cleanMarkdownDocument,
  computeChunkSha256,
  extractContractIds,
  extractHonestyTags,
  extractNrIds,
  generateLlmsArtifacts,
  splitMarkdownChunks
} from './gen_llms_artifacts.mjs'
import { verifyMcpDocsIndex } from './verify_llms_artifacts.mjs'

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..')
const DOCS_DIR = path.join(REPO_ROOT, 'docs')
const SITE_ORIGIN = 'https://paeoniaos.com'

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix))
}

function writeValidFixture(outDir, lang, chunksOverride) {
  const route = lang === 'zh' ? '/zh/sample.md' : '/sample.md'
  const mdPath = path.join(outDir, route.slice(1))
  fs.mkdirSync(path.dirname(mdPath), { recursive: true })
  fs.writeFileSync(mdPath, '# Sample\n\nClean body.\n', 'utf8')

  const baseChunk = {
    chunk_id: `${route}#0`,
    lang,
    route,
    md_url: `${SITE_ORIGIN}${route}`,
    section: lang === 'zh' ? '1. 示例分区' : '1. Sample Section',
    heading: 'Sample Heading',
    body: 'Clean body referencing NR-01 and device.yaml with [PLAN_ONLY] and [SCAFFOLD_ONLY].',
    honesty_tags: ['PLAN_ONLY', 'SCAFFOLD_ONLY'],
    contract_ids: ['device.yaml'],
    nr_ids: ['NR-01']
  }
  baseChunk.sha256 = computeChunkSha256(baseChunk)

  const chunks = chunksOverride ? chunksOverride(baseChunk, route) : [baseChunk]
  const payload = {
    schema_version: 1,
    lang,
    site_url: SITE_ORIGIN,
    generated_by: 'gen_llms_artifacts.mjs',
    source_pages: 1,
    chunk_count: chunks.length,
    chunks
  }
  const indexRel = lang === 'zh' ? path.join('zh', 'mcp-docs-index.json') : 'mcp-docs-index.json'
  const indexPath = path.join(outDir, indexRel)
  fs.mkdirSync(path.dirname(indexPath), { recursive: true })
  fs.writeFileSync(indexPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  return indexPath
}

test('deterministic double build produces byte-identical bilingual MCP indexes', async () => {
  const outA = makeTempDir('paeonia-mcp-a-')
  const outB = makeTempDir('paeonia-mcp-b-')
  try {
    await generateLlmsArtifacts({ docsDir: DOCS_DIR, outDir: outA })
    await generateLlmsArtifacts({ docsDir: DOCS_DIR, outDir: outB })

    for (const rel of ['mcp-docs-index.json', 'zh/mcp-docs-index.json', 'llms.txt', 'zh/llms.txt']) {
      const bufA = fs.readFileSync(path.join(outA, rel))
      const bufB = fs.readFileSync(path.join(outB, rel))
      assert.equal(Buffer.compare(bufA, bufB), 0, `${rel} must be byte-identical across builds`)
    }

    const globalChunkIds = new Set()
    const enFailures = []
    const enRes = verifyMcpDocsIndex({
      indexPath: path.join(outA, 'mcp-docs-index.json'),
      outDir: outA,
      expectedLang: 'en',
      globalChunkIds,
      failures: enFailures
    })
    assert.deepEqual(enFailures, [])
    assert.ok(enRes.chunkCount > 0)
    assert.equal(enRes.nrHits, 10)
    assert.ok(enRes.honestyHits.SCAFFOLD_ONLY > 0)
    assert.ok(enRes.honestyHits.PLAN_ONLY > 0)

    const zhFailures = []
    const zhRes = verifyMcpDocsIndex({
      indexPath: path.join(outA, 'zh', 'mcp-docs-index.json'),
      outDir: outA,
      expectedLang: 'zh',
      globalChunkIds,
      failures: zhFailures
    })
    assert.deepEqual(zhFailures, [])
    assert.ok(zhRes.chunkCount > 0)
    assert.equal(zhRes.nrHits, 10)
    assert.ok(zhRes.honestyHits.SCAFFOLD_ONLY > 0)
    assert.ok(zhRes.honestyHits.PLAN_ONLY > 0)
  } finally {
    fs.rmSync(outA, { recursive: true, force: true })
    fs.rmSync(outB, { recursive: true, force: true })
  }
})

test('splitMarkdownChunks never truncates fenced code blocks containing ## or ###', () => {
  const raw = [
    '---',
    'title: Fence Test',
    '---',
    '',
    '# Fence Test',
    '',
    'Intro paragraph.',
    '',
    '## Real Section',
    '',
    '```bash',
    '## not a heading',
    'echo ok',
    '### also not a heading',
    '```',
    '',
    '~~~markdown',
    '## tilde fake heading',
    '~~~',
    '',
    '### Next Real Heading',
    '',
    'After fence.'
  ].join('\n')

  const cleaned = cleanMarkdownDocument(raw, 'guide/fence.md')
  const chunks = splitMarkdownChunks(cleaned.markdown, cleaned.title)
  assert.equal(chunks.length, 3)
  assert.equal(chunks[0].heading, 'Fence Test')
  assert.equal(chunks[1].heading, 'Real Section')
  assert.match(chunks[1].body, /## not a heading/)
  assert.match(chunks[1].body, /### also not a heading/)
  assert.match(chunks[1].body, /## tilde fake heading/)
  assert.equal(chunks[2].heading, 'Next Real Heading')
})

test('metadata extractors deduplicate and sort honesty_tags, contract_ids, and nr_ids', () => {
  const sample =
    'See NR-10, NR-02, NR-10 and [PLAN_ONLY] with stage1_router.h, device.yaml, djbc_block_t, gki-kcfi-ko-gate, device.yaml.'
  assert.deepEqual(
    extractHonestyTags(sample, '[SCAFFOLD_ONLY: repo has no code yet]'),
    ['PLAN_ONLY', 'SCAFFOLD_ONLY']
  )
  assert.deepEqual(
    extractContractIds(sample),
    ['device.yaml', 'djbc_block_t', 'gki-kcfi-ko-gate', 'stage1_router.h']
  )
  assert.deepEqual(extractNrIds(sample), ['NR-02', 'NR-10'])
})

test('verifier rejects tampered sha256 and malformed sha256', () => {
  const dir = makeTempDir('paeonia-mcp-sha-')
  try {
    const indexPath = writeValidFixture(dir, 'en', (base) => [
      { ...base, body: `${base.body} tampered` }
    ])
    const failures = []
    verifyMcpDocsIndex({ indexPath, outDir: dir, expectedLang: 'en', requireCorpusMarkers: false, failures })
    assert.ok(failures.some((f) => f.startsWith('mcp_sha256_mismatch:')))

    const badFmtPath = writeValidFixture(dir, 'en', (base) => [
      { ...base, sha256: 'not-a-sha256' }
    ])
    const fmtFailures = []
    verifyMcpDocsIndex({ indexPath: badFmtPath, outDir: dir, expectedLang: 'en', requireCorpusMarkers: false, failures: fmtFailures })
    assert.ok(fmtFailures.some((f) => f.startsWith('mcp_bad_sha256_format:')))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('verifier rejects duplicate chunk_id within file and across languages', () => {
  const dir = makeTempDir('paeonia-mcp-dup-')
  try {
    const indexPath = writeValidFixture(dir, 'en', (base) => [base, { ...base }])
    const failures = []
    verifyMcpDocsIndex({ indexPath, outDir: dir, expectedLang: 'en', requireCorpusMarkers: false, failures })
    assert.ok(failures.some((f) => f.startsWith('mcp_duplicate_chunk_id:')))

    const cleanEn = writeValidFixture(dir, 'en')
    const sharedIds = new Set()
    const firstFailures = []
    verifyMcpDocsIndex({
      indexPath: cleanEn,
      outDir: dir,
      expectedLang: 'en',
      globalChunkIds: sharedIds,
      requireCorpusMarkers: false,
      failures: firstFailures
    })
    assert.deepEqual(firstFailures, [])

    const secondFailures = []
    verifyMcpDocsIndex({
      indexPath: cleanEn,
      outDir: dir,
      expectedLang: 'en',
      globalChunkIds: sharedIds,
      requireCorpusMarkers: false,
      failures: secondFailures
    })
    assert.ok(secondFailures.some((f) => f.startsWith('mcp_duplicate_chunk_id:')))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('verifier rejects missing md_url mirror, mismatched md_url, and traversal route', () => {
  const dir = makeTempDir('paeonia-mcp-url-')
  try {
    const missingUrl = `${SITE_ORIGIN}/does-not-exist.md`
    const p1 = writeValidFixture(dir, 'en', (base) => {
      const c = { ...base, route: '/does-not-exist.md', md_url: missingUrl }
      c.sha256 = computeChunkSha256(c)
      return [c]
    })
    const f1 = []
    verifyMcpDocsIndex({ indexPath: p1, outDir: dir, expectedLang: 'en', requireCorpusMarkers: false, failures: f1 })
    assert.ok(f1.some((f) => f.startsWith('mcp_missing_md_mirror:')))

    const p2 = writeValidFixture(dir, 'en', (base) => {
      const c = { ...base, md_url: `${SITE_ORIGIN}/other.md` }
      c.sha256 = computeChunkSha256(c)
      return [c]
    })
    const f2 = []
    verifyMcpDocsIndex({ indexPath: p2, outDir: dir, expectedLang: 'en', requireCorpusMarkers: false, failures: f2 })
    assert.ok(f2.some((f) => f.startsWith('mcp_bad_md_url:')))

    const p3 = writeValidFixture(dir, 'en', (base) => {
      const c = { ...base, route: '/../secret.md', md_url: `${SITE_ORIGIN}/../secret.md` }
      c.sha256 = computeChunkSha256(c)
      return [c]
    })
    const f3 = []
    verifyMcpDocsIndex({ indexPath: p3, outDir: dir, expectedLang: 'en', requireCorpusMarkers: false, failures: f3 })
    assert.ok(f3.some((f) => f.startsWith('mcp_bad_route:')))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('verifier rejects middle dots, legacy docs domain, host paths, and residual Vue tags', () => {
  const dir = makeTempDir('paeonia-mcp-hyg-')
  const legacyUrl = 'https://' + 'paeoniaos.github' + '.io/docs/guide/'
  const hostPath = '/' + 'home' + '/alice/work/file.txt'
  const cases = [
    { body: `bad\u00b7dot`, expect: 'middle_dot_char:' },
    { body: `bad\u30fbkatakana`, expect: 'middle_dot_char:' },
    { body: `See ${legacyUrl}`, expect: 'legacy_github_io_url:' },
    { body: `Path ${hostPath}`, expect: 'host_absolute_path:' },
    { body: `Leak <DeviceHeader model="x" />`, expect: 'residual_vue_or_html_tag:' }
  ]
  try {
    for (const tc of cases) {
      const p = writeValidFixture(dir, 'en', (base) => {
        const c = { ...base, body: tc.body }
        c.sha256 = computeChunkSha256(c)
        return [c]
      })
      const failures = []
      verifyMcpDocsIndex({ indexPath: p, outDir: dir, expectedLang: 'en', requireCorpusMarkers: false, failures })
      assert.ok(
        failures.some((f) => f.startsWith(tc.expect)),
        `Expected ${tc.expect} for ${tc.body}, got: ${failures.join(', ')}`
      )
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('verifier rejects missing corpus honesty tags and NR-01..NR-10 coverage', () => {
  const dir = makeTempDir('paeonia-mcp-cov-')
  try {
    const p = writeValidFixture(dir, 'en', (base) => {
      const c = { ...base, honesty_tags: [], nr_ids: ['NR-01'] }
      c.sha256 = computeChunkSha256(c)
      return [c]
    })
    const failures = []
    verifyMcpDocsIndex({ indexPath: p, outDir: dir, expectedLang: 'en', requireCorpusMarkers: true, failures })
    assert.ok(failures.some((f) => f.includes(':SCAFFOLD_ONLY')))
    assert.ok(failures.some((f) => f.includes(':PLAN_ONLY')))
    assert.ok(failures.some((f) => f.includes(':NR-02')))
    assert.ok(failures.some((f) => f.includes(':NR-10')))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
