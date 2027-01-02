// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { generateLlmsArtifacts } from '../gen_llms_artifacts.mjs'
import { aggregateDocs } from '../lib/docs_aggregator.mjs'
import { resolveRepoRelativeUrl, transformUpstreamMarkdown } from '../lib/docs_markdown_transform.mjs'
import {
  extractSanitizedHighlights,
  loadReleasesSnapshot,
  renderReleasesChangelog,
  validateReleasesSnapshot
} from '../lib/releases_changelog.mjs'
import { syncSsot } from '../lib/ssot_sync_core.mjs'
import { validateDocsSourcesManifest, validateUpstreamMarkdown } from '../lib/upstream_validator.mjs'
import { parseSyncCliArgs } from '../sync_ssot.mjs'
import { verifyLlmsArtifacts } from '../verify_llms_artifacts.mjs'

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url))
const DOCS_REPO_ROOT = path.resolve(THIS_DIR, '..', '..')
const REAL_WORKSPACE_ROOT = path.resolve(DOCS_REPO_ROOT, '..', '..')

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix))
}

function writeFileEnsure(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, content)
}

function findTmpFiles(dir) {
  const found = []
  if (!fs.existsSync(dir)) return found
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) found.push(...findTmpFiles(full))
    else if (entry.name.endsWith('.tmp')) found.push(full)
  }
  return found
}

function buildMiniManifest() {
  return {
    schema_version: 1,
    defaults: { ref: 'main', on_upstream_error: 'fallback' },
    entries: [
      {
        target: 'docs/tools/builder.md',
        lang: 'en',
        kind: 'upstream_markdown',
        source: { org: 'PaeoniaOS', repo: 'builder', ref: 'main', path: 'README.md' },
        frontmatter: { title: 'Builder CLI', description: 'Builder docs.' },
        honesty_banner: { type: 'note', title: '[PLAN_ONLY]', text: 'Offline planner only.' }
      },
      {
        target: 'docs/zh/tools/builder.md',
        lang: 'zh',
        kind: 'upstream_markdown',
        source: { org: 'PaeoniaOS', repo: 'builder', ref: 'main', path: 'README.zh-CN.md' },
        frontmatter: { title: 'Builder 工具', description: 'Builder 中文文档。' },
        honesty_banner: { type: 'note', title: '[PLAN_ONLY]', text: '仅离线规划。' }
      },
      {
        target: 'docs/tools/core.md',
        lang: 'en',
        kind: 'upstream_markdown',
        source: { org: 'PaeoniaOS', repo: 'core', ref: 'main', path: 'README.md' },
        frontmatter: { title: 'Core Runtime', description: 'Core runtime docs.' }
      },
      {
        target: 'docs/zh/tools/core.md',
        lang: 'zh',
        kind: 'upstream_markdown',
        source: { org: 'PaeoniaOS', repo: 'core', ref: 'main', path: 'README.zh-CN.md' },
        frontmatter: { title: '核心运行时', description: '核心运行时中文文档。' }
      },
      {
        target: 'docs/community/changelog.md',
        lang: 'en',
        kind: 'github_releases',
        source: {
          per_page: 5,
          repos: [
            { org: 'PaeoniaOS', repo: 'core' },
            { org: 'PaeoniaOS-Devices', repo: 'xiaomi-xring-o1-bsp' }
          ]
        },
        frontmatter: { title: 'Changelog', description: 'Release timeline.' }
      },
      {
        target: 'docs/zh/community/changelog.md',
        lang: 'zh',
        kind: 'github_releases',
        source: {
          per_page: 5,
          repos: [
            { org: 'PaeoniaOS', repo: 'core' },
            { org: 'PaeoniaOS-Devices', repo: 'xiaomi-xring-o1-bsp' }
          ]
        },
        frontmatter: { title: '更新日志', description: '版本发布时间线。' }
      }
    ]
  }
}

function buildMiniOrgCheckout(baseDir) {
  const orgRoot = path.join(baseDir, 'org-root')
  writeFileEnsure(
    path.join(orgRoot, 'PaeoniaOS', 'builder', 'README.md'),
    [
      '**English** | [简体中文](README.zh-CN.md)',
      '',
      '<div align="center">',
      '<img src="https://raw.githubusercontent.com/PaeoniaOS/.github/main/brand/paeonia-icon.svg" width="64" />',
      '# PaeoniaOS/builder',
      '</div>',
      '',
      '## Layout',
      '',
      '| Path | Role |',
      '| :--- | :--- |',
      '| [`tools/`](tools/) | CLI helper module. |',
      '',
      'See [License](LICENSE) and placeholder <vendor> plus {{ expr }}.',
      '',
      '```bash',
      'echo "<vendor> {{ expr }}" && cat LICENSE',
      '```',
      ''
    ].join('\n')
  )
  writeFileEnsure(
    path.join(orgRoot, 'PaeoniaOS', 'builder', 'README.zh-CN.md'),
    [
      '[English](README.md) | **简体中文**',
      '',
      '# PaeoniaOS/builder',
      '',
      '## 目录',
      '',
      '| 路径 | 职责 |',
      '| :--- | :--- |',
      '| [`tools/`](tools/) | 命令行工具模块。 |',
      ''
    ].join('\n')
  )
  writeFileEnsure(
    path.join(orgRoot, 'PaeoniaOS', 'core', 'README.md'),
    '**English** | [简体中文](README.zh-CN.md)\n\n# Core\n\nHealthy core body with [Notice](NOTICE).\n'
  )
  writeFileEnsure(
    path.join(orgRoot, 'PaeoniaOS', 'core', 'README.zh-CN.md'),
    '[English](README.md) | **简体中文**\n\n# 核心\n\n正常核心文档，参见 [声明](NOTICE)。\n'
  )
  return orgRoot
}

function buildMiniReleasesFile(baseDir) {
  const filePath = path.join(baseDir, 'releases.json')
  const payload = {
    schema_version: 1,
    fetched_at: '2026-12-13T12:00:00Z',
    repos: {
      'PaeoniaOS/core': [
        {
          tag_name: 'v0.1.0',
          name: 'core v0.1.0',
          html_url: 'https://github.com/PaeoniaOS/core/releases/tag/v0.1.0',
          published_at: '2026-11-29T15:00:00Z',
          prerelease: true,
          draft: false,
          body: 'Initial source release.'
        },
        {
          tag_name: 'v0.2.0',
          name: 'core v0.2.0',
          html_url: 'https://github.com/PaeoniaOS/core/releases/tag/v0.2.0',
          published_at: '2026-12-13T11:21:42Z',
          prerelease: false,
          draft: false,
          body: '## Highlights\n\n- Added container standby freeze.\n- Verified host C11 self-tests.\n'
        },
        {
          tag_name: 'v0.3.0-draft',
          name: 'draft release',
          html_url: 'https://github.com/PaeoniaOS/core/releases/tag/v0.3.0-draft',
          published_at: '2026-12-20T00:00:00Z',
          prerelease: false,
          draft: true,
          body: 'Must be filtered out.'
        }
      ],
      'PaeoniaOS-Devices/xiaomi-xring-o1-bsp': []
    }
  }
  writeFileEnsure(filePath, JSON.stringify(payload, null, 2))
  return filePath
}

test('normal: real sibling multi-repo checkout aggregates all 20 pages, rewrites links, and refreshes llms artifacts', async () => {
  const probe = path.join(REAL_WORKSPACE_ROOT, 'PaeoniaOS', 'builder', 'README.md')
  assert.ok(fs.existsSync(probe), `expected real sibling checkout at ${REAL_WORKSPACE_ROOT}`)

  const tmp = makeTempDir('paeonia-b3-real-')
  try {
    const targetRepo = path.join(tmp, 'docs-repo')
    const cacheDir = path.join(tmp, 'cache')
    fs.mkdirSync(targetRepo, { recursive: true })
    fs.copyFileSync(path.join(DOCS_REPO_ROOT, 'docs-sources.json'), path.join(targetRepo, 'docs-sources.json'))

    // Seed minimal home + devices index pages for llms verification
    writeFileEnsure(
      path.join(targetRepo, 'docs', 'index.md'),
      '---\nlayout: home\ntitle: PaeoniaOS\nhero:\n  name: PaeoniaOS\n  text: Porting\n---\n\nOverview.\n'
    )
    writeFileEnsure(
      path.join(targetRepo, 'docs', 'zh', 'index.md'),
      '---\nlayout: home\ntitle: PaeoniaOS\nhero:\n  name: PaeoniaOS\n  text: 移植\n---\n\n总览。\n'
    )
    writeFileEnsure(
      path.join(targetRepo, 'docs', 'devices', 'index.md'),
      '---\ntitle: Devices\ndescription: Device matrix.\n---\n\n# Devices\n\n<DeviceCatalog />\n'
    )
    writeFileEnsure(
      path.join(targetRepo, 'docs', 'zh', 'devices', 'index.md'),
      '---\ntitle: 设备支持\ndescription: 设备矩阵。\n---\n\n# 设备支持\n\n<DeviceCatalog />\n'
    )
    writeFileEnsure(
      path.join(targetRepo, 'docs', 'reference', 'concepts', 'overview.md'),
      '---\ntitle: Overview\ndescription: Architecture.\n---\n\n# Overview\n\n[SCAFFOLD_ONLY] placeholder.\n'
    )
    writeFileEnsure(
      path.join(targetRepo, 'docs', 'zh', 'reference', 'concepts', 'overview.md'),
      '---\ntitle: 架构总览\ndescription: 架构。\n---\n\n# 架构总览\n\n[SCAFFOLD_ONLY] 占位。\n'
    )

    const releasesFile = buildMiniReleasesFile(tmp)
    await syncSsot({ repoRoot: targetRepo, localOrgRoot: REAL_WORKSPACE_ROOT, cacheDir })
    const res = await aggregateDocs({
      repoRoot: targetRepo,
      localOrgRoot: REAL_WORKSPACE_ROOT,
      cacheDir,
      releasesFile,
      strictUpstream: true
    })

    assert.equal(res.ok, true)
    assert.equal(res.pagesCount, 20)
    assert.equal(res.filesWritten, 20)
    assert.equal(res.warnings.length, 0)

    const builderMd = fs.readFileSync(path.join(targetRepo, 'docs', 'tools', 'builder.md'), 'utf8')
    assert.match(builderMd, /\[PLAN_ONLY\]/)
    assert.doesNotMatch(builderMd, /\*\*English\*\*\s*\|/)
    assert.match(builderMd, /class="paeonia-diagram-wrap"/)
    assert.match(builderMd, /\[up-1\]: https:\/\/github\.com\/PaeoniaOS\/builder\/tree\/main\/uniohos_builder/)
    assert.match(builderMd, /::: details /)

    const gkiMd = fs.readFileSync(path.join(targetRepo, 'docs', 'tools', 'gki-sdk.md'), 'utf8')
    assert.match(gkiMd, /::: details Checking real kernel builds & current CI test scope/)
    assert.doesNotMatch(gkiMd, /<details>/)

    const dijunMd = fs.readFileSync(path.join(targetRepo, 'docs', 'devices', 'xiaomi-dijun.md'), 'utf8')
    assert.match(dijunMd, /<DeviceHeader/)
    assert.match(dijunMd, /Linux 6\.18\.67-4k/)
    assert.match(dijunMd, /25042PN24C/)
    assert.match(dijunMd, /## Protected Partitions & BYOF Inputs/)

    const l420xMd = fs.readFileSync(path.join(targetRepo, 'docs', 'devices', 'huawei-qingyun-l420x.md'), 'utf8')
    assert.match(l420xMd, /<DeviceHeader/)
    assert.match(
      l420xMd,
      /\[l420x-dir\]: https:\/\/github\.com\/PaeoniaOS-Devices\/hisilicon-charlotte-bsp\/tree\/main\/profiles\/huawei\/qingyun-l420x/
    )

    const changelogEn = fs.readFileSync(path.join(targetRepo, 'docs', 'community', 'changelog.md'), 'utf8')
    const changelogZh = fs.readFileSync(path.join(targetRepo, 'docs', 'zh', 'community', 'changelog.md'), 'utf8')
    assert.match(changelogEn, /v0\.2\.0/)
    assert.doesNotMatch(changelogEn, /v0\.3\.0-draft/)
    assert.ok(changelogEn.indexOf('v0.2.0') < changelogEn.indexOf('v0.1.0'))
    assert.match(changelogZh, /## 公开仓库发布基线/)

    // --check mode passes then catches single-byte drift
    const chkOk = await aggregateDocs({
      repoRoot: targetRepo,
      localOrgRoot: REAL_WORKSPACE_ROOT,
      cacheDir,
      releasesFile,
      checkOnly: true,
      strictUpstream: true
    })
    assert.equal(chkOk.ok, true)
    assert.equal(chkOk.drifted.length, 0)

    fs.appendFileSync(path.join(targetRepo, 'docs', 'tools', 'core.md'), '\ndrift\n')
    const chkDrift = await aggregateDocs({
      repoRoot: targetRepo,
      localOrgRoot: REAL_WORKSPACE_ROOT,
      cacheDir,
      releasesFile,
      checkOnly: true,
      strictUpstream: true
    })
    assert.equal(chkDrift.ok, false)
    assert.ok(chkDrift.drifted.some((d) => d.includes('docs/tools/core.md')))

    // Restore and verify llms*.txt + dist/<route>.md full integration
    await aggregateDocs({
      repoRoot: targetRepo,
      localOrgRoot: REAL_WORKSPACE_ROOT,
      cacheDir,
      releasesFile,
      strictUpstream: true
    })
    const outDir = path.join(targetRepo, 'docs', '.vitepress', 'dist')
    const llmsStats = await generateLlmsArtifacts({ docsDir: path.join(targetRepo, 'docs'), outDir })
    assert.equal(llmsStats.enPages, 13)
    assert.equal(llmsStats.zhPages, 13)

    const verifyRes = verifyLlmsArtifacts({
      docsDir: path.join(targetRepo, 'docs'),
      outDir,
      requireHtml: false,
      minFullBytes: 2000
    })
    assert.equal(verifyRes.ok, true, `unexpected verify failures: ${verifyRes.failures.join(', ')}`)
    const dijunMirror = fs.readFileSync(path.join(outDir, 'devices', 'xiaomi-dijun.md'), 'utf8')
    assert.match(dijunMirror, /\*\*Model\*\*: Xiaomi 15S Pro/)
    assert.doesNotMatch(dijunMirror, /<DeviceHeader/)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('normal: transformUpstreamMarkdown rewrites relative URLs/imgs and escapes Vue syntax only outside code', () => {
  const entry = {
    lang: 'en',
    source: { org: 'PaeoniaOS', repo: 'builder', ref: 'main', path: 'docs/sub/GUIDE.md' },
    frontmatter: { title: 'Guide', description: 'Guide desc' },
    transforms: {}
  }
  const raw = [
    '**English** | [简体中文](GUIDE.zh-CN.md)',
    '',
    '# Upstream Heading',
    '',
    'Text with <vendor> and {{ mustache }} and `<keep>` and [rel](file.md#sec) and [parent](../root.md) and [site](/guide/) and [anchor](#top) and <https://paeoniaos.com>.',
    '',
    '<img src="../img/pic.png" alt="pic" />',
    '',
    '[ref-def]: ../schemas/test.json',
    '',
    '```bash',
    'echo "<vendor> {{ mustache }}" && cat [rel](file.md)',
    '```'
  ].join('\n')

  const out = transformUpstreamMarkdown(raw, entry)
  assert.match(out, /&lt;vendor&gt;/)
  assert.match(out, /&#123;&#123; mustache &#125;&#125;/)
  assert.match(out, /`<keep>`/)
  assert.match(out, /\[rel\]\(https:\/\/github\.com\/PaeoniaOS\/builder\/blob\/main\/docs\/sub\/file\.md#sec\)/)
  assert.match(out, /\[parent\]\(https:\/\/github\.com\/PaeoniaOS\/builder\/blob\/main\/docs\/root\.md\)/)
  assert.match(out, /\[site\]\(\/guide\/\)/)
  assert.match(out, /\[anchor\]\(#top\)/)
  assert.match(out, /<https:\/\/paeoniaos\.com>/)
  assert.match(out, /src="https:\/\/raw\.githubusercontent\.com\/PaeoniaOS\/builder\/main\/docs\/img\/pic\.png"/)
  assert.match(out, /\[ref-def\]: https:\/\/github\.com\/PaeoniaOS\/builder\/blob\/main\/docs\/schemas\/test\.json/)
  assert.match(out, /echo "<vendor> \{\{ mustache \}\}" && cat \[rel\]\(file\.md\)/)
  assert.equal(resolveRepoRelativeUrl('../a.md', entry.source), 'https://github.com/PaeoniaOS/builder/blob/main/docs/a.md')
})

test('boundary: remote fetch warms cache with Bearer token, offline and network failures recover cleanly', async () => {
  const tmp = makeTempDir('paeonia-b3-cache-')
  try {
    const manifest = buildMiniManifest()
    const repoA = path.join(tmp, 'repo-a')
    const repoB = path.join(tmp, 'repo-b')
    const repoC = path.join(tmp, 'repo-c')
    const cacheDir = path.join(tmp, 'cache')
    for (const r of [repoA, repoB, repoC]) {
      writeFileEnsure(path.join(r, 'docs-sources.json'), JSON.stringify(manifest, null, 2))
    }

    const orgRoot = buildMiniOrgCheckout(tmp)
    const seenAuth = []
    const mockFetchOk = async (url, init = {}) => {
      if (init.headers && init.headers.Authorization) seenAuth.push(init.headers.Authorization)
      if (url.startsWith('https://api.github.com/repos/')) {
        const m = url.match(/\/repos\/([^/]+)\/([^/]+)\/releases/)
        const slug = `${m[1]}/${m[2]}`
        const payload =
          slug === 'PaeoniaOS/core'
            ? [
                {
                  tag_name: 'v0.2.0',
                  name: 'core v0.2.0',
                  html_url: 'https://github.com/PaeoniaOS/core/releases/tag/v0.2.0',
                  published_at: '2026-12-13T10:00:00Z',
                  prerelease: false,
                  draft: false,
                  body: '- Remote release highlight.'
                }
              ]
            : []
        return { ok: true, status: 200, json: async () => payload }
      }
      const m = url.match(/https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/main\/(.+)$/)
      const buf = fs.readFileSync(path.join(orgRoot, m[1], m[2], m[3]))
      return { ok: true, status: 200, arrayBuffer: async () => buf }
    }
    const failingFetch = async () => {
      throw new Error('network_down')
    }

    const r1 = await aggregateDocs({
      repoRoot: repoA,
      cacheDir,
      githubToken: 'test-token-value',
      fetchImpl: mockFetchOk,
      strictUpstream: true
    })
    assert.equal(r1.ok, true)
    assert.equal(r1.pagesCount, 6)
    assert.ok(seenAuth.includes('Bearer test-token-value'))
    assert.ok(fs.existsSync(path.join(cacheDir, 'releases.json')))

    const r2 = await aggregateDocs({
      repoRoot: repoB,
      cacheDir,
      offline: true,
      fetchImpl: failingFetch,
      strictUpstream: true
    })
    assert.equal(r2.ok, true)
    assert.ok(r2.sources.includes('cache'))
    assert.ok(r2.sources.includes('releases:cache'))

    const r3 = await aggregateDocs({
      repoRoot: repoC,
      cacheDir,
      offline: false,
      fetchImpl: failingFetch,
      strictUpstream: true
    })
    assert.equal(r3.ok, true)
    assert.match(fs.readFileSync(path.join(repoC, 'docs', 'community', 'changelog.md'), 'utf8'), /Remote release highlight/)

    // Empty baseline in offline non-strict mode without cache vs fail-closed in strict mode
    const emptySnap = await loadReleasesSnapshot({
      repos: [{ org: 'PaeoniaOS', repo: 'core' }],
      cacheDir: path.join(tmp, 'empty-cache'),
      offline: true,
      strict: false
    })
    assert.equal(emptySnap.source, 'empty-fallback')
    assert.equal(emptySnap.snapshot.emptyBaseline, true)

    await assert.rejects(
      loadReleasesSnapshot({
        repos: [{ org: 'PaeoniaOS', repo: 'core' }],
        cacheDir: path.join(tmp, 'empty-cache'),
        offline: true,
        strict: true
      }),
      /releases_source_unavailable/
    )
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('boundary: single-page corrupt upstream falls back to healthy cache in fallback mode and aborts in strict mode', async () => {
  const tmp = makeTempDir('paeonia-b3-fallback-')
  try {
    const manifest = buildMiniManifest()
    const orgRoot = buildMiniOrgCheckout(tmp)
    const releasesFile = buildMiniReleasesFile(tmp)
    const repo = path.join(tmp, 'repo')
    const cacheDir = path.join(tmp, 'cache')
    writeFileEnsure(path.join(repo, 'docs-sources.json'), JSON.stringify(manifest, null, 2))

    // Step 1: warm healthy cache
    await aggregateDocs({ repoRoot: repo, localOrgRoot: orgRoot, cacheDir, releasesFile, strictUpstream: true })

    // Step 2: corrupt one upstream README with a broken table + update another healthy page
    writeFileEnsure(
      path.join(orgRoot, 'PaeoniaOS', 'core', 'README.md'),
      '# Broken Core\n\n| A | B |\n| :--- | :--- |\n| 1 | 2 | 3 |\n'
    )
    writeFileEnsure(
      path.join(orgRoot, 'PaeoniaOS', 'builder', 'README.md'),
      '# PaeoniaOS/builder\n\nUpdated healthy builder content.\n'
    )

    // Step 3: fallback mode isolates failure, warns, reuses healthy cached core.md, still updates builder.md
    const fbRes = await aggregateDocs({
      repoRoot: repo,
      localOrgRoot: orgRoot,
      cacheDir,
      releasesFile,
      strictUpstream: false
    })
    assert.equal(fbRes.ok, true)
    assert.equal(fbRes.warnings.length, 1)
    assert.match(fbRes.warnings[0], /fallback_used:docs\/tools\/core\.md/)
    assert.match(fs.readFileSync(path.join(repo, 'docs', 'tools', 'core.md'), 'utf8'), /Healthy core body/)
    assert.match(fs.readFileSync(path.join(repo, 'docs', 'tools', 'builder.md'), 'utf8'), /Updated healthy builder content/)

    // Step 4: strict mode rejects immediately
    await assert.rejects(
      aggregateDocs({
        repoRoot: repo,
        localOrgRoot: orgRoot,
        cacheDir,
        releasesFile,
        strictUpstream: true
      }),
      /upstream_validation_failed:docs\/tools\/core\.md:table_col_mismatch/
    )
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('boundary: mid-commit write failure atomically rolls back modified and newly created targets with zero .tmp left', async () => {
  const tmp = makeTempDir('paeonia-b3-rollback-')
  try {
    const manifest = buildMiniManifest()
    const orgRoot = buildMiniOrgCheckout(tmp)
    const releasesFile = buildMiniReleasesFile(tmp)
    const repo = path.join(tmp, 'repo')
    writeFileEnsure(path.join(repo, 'docs-sources.json'), JSON.stringify(manifest, null, 2))

    const existingTarget = path.join(repo, 'docs', 'tools', 'builder.md')
    const newTarget = path.join(repo, 'docs', 'zh', 'tools', 'builder.md')
    writeFileEnsure(existingTarget, 'ORIGINAL_BUILDER_SENTINEL\n')
    assert.equal(fs.existsSync(newTarget), false)

    await assert.rejects(
      aggregateDocs({
        repoRoot: repo,
        localOrgRoot: orgRoot,
        cacheDir: path.join(tmp, 'cache'),
        releasesFile,
        strictUpstream: true,
        onBeforeWrite: (_snap, idx) => {
          if (idx === 2) throw new Error('injected_commit_io_failure')
        }
      }),
      /injected_commit_io_failure/
    )

    assert.equal(fs.readFileSync(existingTarget, 'utf8'), 'ORIGINAL_BUILDER_SENTINEL\n')
    assert.equal(fs.existsSync(newTarget), false)
    assert.deepEqual(findTmpFiles(repo), [])
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('negative: rejects malformed docs-sources.json, non-whitelisted org/ref, traversal, protected stubs, and bilingual mismatch', () => {
  assert.throws(() => validateDocsSourcesManifest(null), /docs_sources_not_object/)
  assert.throws(() => validateDocsSourcesManifest({ schema_version: 2, entries: [] }), /docs_sources_bad_schema/)

  const baseEn = {
    target: 'docs/tools/x.md',
    lang: 'en',
    kind: 'upstream_markdown',
    source: { org: 'PaeoniaOS', repo: 'core', ref: 'main', path: 'README.md' },
    frontmatter: { title: 'X', description: 'Desc' }
  }
  const baseZh = {
    target: 'docs/zh/tools/x.md',
    lang: 'zh',
    kind: 'upstream_markdown',
    source: { org: 'PaeoniaOS', repo: 'core', ref: 'main', path: 'README.zh-CN.md' },
    frontmatter: { title: 'X', description: '描述' }
  }

  // Disallowed org
  assert.throws(
    () =>
      validateDocsSourcesManifest({
        schema_version: 1,
        entries: [{ ...baseEn, source: { ...baseEn.source, org: 'EvilOrg' } }, baseZh]
      }),
    /disallowed_org/
  )

  // Private repo slug
  const restrictedStore = 'paeonia' + '-store'
  for (const badRepo of ['xiaomi-dijun-overlay', 'xiaomi-dijun-firmware', 'qualcomm-common', 'qualcomm-sm8850-bsp', restrictedStore]) {
    assert.throws(
      () =>
        validateDocsSourcesManifest({
          schema_version: 1,
          entries: [{ ...baseEn, source: { ...baseEn.source, repo: badRepo } }, baseZh]
        }),
      /forbidden_private_repo/
    )
  }

  // Invalid git ref
  for (const badRef of ['../evil', 'main?x=1', 'main#frag', '-bad']) {
    assert.throws(
      () =>
        validateDocsSourcesManifest({
          schema_version: 1,
          entries: [{ ...baseEn, source: { ...baseEn.source, ref: badRef } }, baseZh]
        }),
      /invalid_git_ref/
    )
  }

  // Path traversal & backslash
  assert.throws(
    () =>
      validateDocsSourcesManifest({
        schema_version: 1,
        entries: [{ ...baseEn, target: 'docs/../escape.md' }, baseZh]
      }),
    /path_traversal/
  )
  assert.throws(
    () =>
      validateDocsSourcesManifest({
        schema_version: 1,
        entries: [{ ...baseEn, source: { ...baseEn.source, path: '../../etc/passwd.md' } }, baseZh]
      }),
    /path_traversal/
  )
  assert.throws(
    () =>
      validateDocsSourcesManifest({
        schema_version: 1,
        entries: [{ ...baseEn, target: 'docs\\tools\\x.md' }, baseZh]
      }),
    /invalid_target_path/
  )

  // Protected stub targets forbidden
  for (const stub of [
    'docs/architecture/overview.md',
    'docs/devices/index.md',
    'docs/devices/manifest-schema.md',
    'docs/community/faq.md'
  ]) {
    assert.throws(
      () =>
        validateDocsSourcesManifest({
          schema_version: 1,
          entries: [{ ...baseEn, target: stub }, baseZh]
        }),
      /protected_target_forbidden/
    )
  }

  // Missing bilingual mirror
  assert.throws(
    () => validateDocsSourcesManifest({ schema_version: 1, entries: [baseEn] }),
    /bilingual_pair_missing_zh/
  )
})

test('negative: rejects symlink upstream sources, symlink targets, and symlink releases-file', async () => {
  const tmp = makeTempDir('paeonia-b3-sym-')
  try {
    const manifest = buildMiniManifest()
    const orgRoot = buildMiniOrgCheckout(tmp)
    const releasesFile = buildMiniReleasesFile(tmp)

    // 1. Symlink upstream source
    const secretFile = path.join(tmp, 'secret.md')
    fs.writeFileSync(secretFile, '# Secret\n')
    const coreReadme = path.join(orgRoot, 'PaeoniaOS', 'core', 'README.md')
    fs.unlinkSync(coreReadme)
    fs.symlinkSync(secretFile, coreReadme)

    const repo1 = path.join(tmp, 'repo1')
    writeFileEnsure(path.join(repo1, 'docs-sources.json'), JSON.stringify(manifest, null, 2))
    await assert.rejects(
      aggregateDocs({ repoRoot: repo1, localOrgRoot: orgRoot, releasesFile, strictUpstream: true }),
      /symlink_rejected/
    )

    // Restore clean core README
    fs.unlinkSync(coreReadme)
    fs.writeFileSync(coreReadme, '# Core\n\nClean.\n')

    // 2. Symlink target inside docs repo
    const repo2 = path.join(tmp, 'repo2')
    writeFileEnsure(path.join(repo2, 'docs-sources.json'), JSON.stringify(manifest, null, 2))
    const targetLink = path.join(repo2, 'docs', 'tools', 'core.md')
    fs.mkdirSync(path.dirname(targetLink), { recursive: true })
    fs.symlinkSync(secretFile, targetLink)
    await assert.rejects(
      aggregateDocs({ repoRoot: repo2, localOrgRoot: orgRoot, releasesFile, strictUpstream: true }),
      /symlink_rejected|unsafe_existing_target/
    )

    // 3. Symlink --releases-file
    const symReleases = path.join(tmp, 'releases-link.json')
    fs.symlinkSync(releasesFile, symReleases)
    const repo3 = path.join(tmp, 'repo3')
    writeFileEnsure(path.join(repo3, 'docs-sources.json'), JSON.stringify(manifest, null, 2))
    await assert.rejects(
      aggregateDocs({ repoRoot: repo3, localOrgRoot: orgRoot, releasesFile: symReleases, strictUpstream: true }),
      /symlink_rejected/
    )
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('negative: validateUpstreamMarkdown blocks NUL, middle dots, private .git URLs, host paths, unclosed fences, broken tables, and bare script/style', () => {
  assert.throws(() => validateUpstreamMarkdown('', 'empty.md'), /empty_markdown/)
  assert.throws(() => validateUpstreamMarkdown('hi\0world', 'nul.md'), /binary_nul_byte/)
  assert.throws(() => validateUpstreamMarkdown('a\u00b7b', 'dot1.md'), /middle_dot_char/)
  assert.throws(() => validateUpstreamMarkdown('a\u30fbb', 'dot2.md'), /middle_dot_char/)

  for (const privUrl of [
    'https://github.com/PaeoniaOS-Devices/xiaomi-dijun-overlay.git',
    'https://github.com/PaeoniaOS-Devices/qualcomm-sm8850-bsp',
    'https://github.com/PaeoniaOS-Devices/qualcomm-common',
    'https://github.com/PaeoniaOS/' + 'paeonia' + '-store'
  ]) {
    assert.throws(() => validateUpstreamMarkdown(`Link: ${privUrl}\n`, 'priv.md'), /private_repo_url/)
  }

  const legacyUrl = 'https://paeoniaos.github' + '.io/docs/guide/'
  assert.throws(() => validateUpstreamMarkdown(`Old: ${legacyUrl}\n`, 'legacy.md'), /legacy_docs_url/)

  const hostPath = '/' + 'home' + '/alice/work/file.txt'
  assert.throws(() => validateUpstreamMarkdown(`Path: ${hostPath}\n`, 'host.md'), /host_user_home/)

  assert.throws(() => validateUpstreamMarkdown('# Title\n\n```bash\necho hi\n', 'fence.md'), /unclosed_code_fence/)

  const colCollapse = '# T\n\n| A | B |\n| :--- | :--- |\n| 1 | 2 | 3 |\n'
  assert.throws(() => validateUpstreamMarkdown(colCollapse, 'tbl1.md'), /table_col_mismatch/)

  const unescapedPipeInCode = '# T\n\n| A | B |\n| :--- | :--- |\n| `x|y` | ok |\n'
  assert.throws(() => validateUpstreamMarkdown(unescapedPipeInCode, 'tbl2.md'), /table_col_mismatch|table_unescaped_pipe_in_code/)

  const wideCell = `# T\n\n| A | B |\n| :--- | :--- |\n| x | ${'a'.repeat(90)} |\n`
  assert.throws(() => validateUpstreamMarkdown(wideCell, 'tbl3.md', { strictP2: true }), /table_p2_wide/)

  assert.throws(() => validateUpstreamMarkdown('# T\n\n<script>alert(1)</script>\n', 'xss.md'), /forbidden_html_tag/)
  assert.throws(() => validateUpstreamMarkdown('# T\n\n<style>body{}</style>\n', 'css.md'), /forbidden_html_tag/)

  // Script tag inside fenced code block is allowed
  assert.equal(validateUpstreamMarkdown('# T\n\n```html\n<script>ok()</script>\n```\n', 'code.md').ok, true)
})

test('negative: releases sanitizer neutralizes hostile release bodies/URLs and rejects illegal apiBase', async () => {
  for (const badBase of [
    'http://api.github.com',
    'https://user:pass@api.github.com',
    'https://api.github.com/a/../b',
    'https://api.github.com?q=1'
  ]) {
    await assert.rejects(
      loadReleasesSnapshot({
        repos: [{ org: 'PaeoniaOS', repo: 'core' }],
        apiBase: badBase,
        strict: true,
        fetchImpl: async () => ({ ok: true, json: async () => [] })
      }),
      /invalid_raw_base|releases_source_unavailable/
    )
  }

  const hostileBody = [
    '<script>alert(1)</script>',
    `- Note with a\u00b7b and /${'home'}/alice/secret/path`,
    '- Click [fw](https://github.com/PaeoniaOS-Devices/xiaomi-dijun-firmware.git) and https://paeoniaos.github' + '.io/docs/',
    '- Secret {{ token }} and <vendor> tag',
    '| broken | table | extra | col |',
    '| :--- | :--- |',
    '| c1 | c2 | c3 | c4 |'
  ].join('\n')

  const highlights = extractSanitizedHighlights(hostileBody)
  assert.ok(highlights.length >= 3)
  const joined = highlights.join('\n')
  assert.doesNotMatch(joined, /<script/i)
  assert.doesNotMatch(joined, /[\u00b7\u30fb]/)
  assert.doesNotMatch(joined, /\/alice\//)
  assert.doesNotMatch(joined, /xiaomi-dijun-firmware\.git/)
  assert.doesNotMatch(joined, /paeoniaos\.github\.io\/docs/i)

  const entry = buildMiniManifest().entries[4]
  const validatedSnap = validateReleasesSnapshot(
    {
      schema_version: 1,
      fetched_at: '2026-12-13T00:00:00Z',
      repos: {
        'PaeoniaOS/core': [
          {
            tag_name: 'v0.2.0',
            name: 'v0.2.0',
            html_url: 'javascript:alert(1)',
            published_at: '2026-12-13T00:00:00Z',
            prerelease: false,
            body: hostileBody
          }
        ],
        'PaeoniaOS-Devices/xiaomi-xring-o1-bsp': []
      }
    },
    entry.source.repos
  )
  assert.equal(
    validatedSnap.repos['PaeoniaOS/core'][0].html_url,
    'https://github.com/PaeoniaOS/core/releases/tag/v0.2.0'
  )
  const rendered = renderReleasesChangelog(validatedSnap, entry)
  assert.doesNotMatch(rendered, /javascript:/i)
  assert.equal(validateUpstreamMarkdown(rendered, 'changelog-sanitized.md', { strictP2: true }).ok, true)

  // Verify CLI flag parsing for new Batch 3 flags
  const parsed = parseSyncCliArgs(
    ['--skip-docs', '--strict-upstream', '--releases-file', '/tmp/rel.json', '--offline', '--check'],
    { GITHUB_TOKEN: 'tok-xyz' }
  )
  assert.equal(parsed.skipDocs, true)
  assert.equal(parsed.strictUpstream, true)
  assert.equal(parsed.releasesFile, '/tmp/rel.json')
  assert.equal(parsed.githubToken, 'tok-xyz')
  assert.equal(parsed.offline, true)
  assert.equal(parsed.checkOnly, true)
})
