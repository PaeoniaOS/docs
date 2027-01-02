// SPDX-License-Identifier: Apache-2.0
/**
 * Zero-dependency unit, boundary, and negative tests for PaeoniaOS/docs
 * build-time SSOT sync, atomic rollback, and llms*.txt / .md generation.
 *
 * Run with: node --test scripts/tests/*.test.mjs
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { normalizeRelPath, sha256Buffer } from '../lib/fs_safe.mjs'
import { syncSsot } from '../lib/ssot_sync_core.mjs'
import { cleanMarkdownDocument, generateLlmsArtifacts, parseFrontmatter } from '../gen_llms_artifacts.mjs'
import { scanCleanText, verifyLlmsArtifacts } from '../verify_llms_artifacts.mjs'

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..')
const SITE_ORIGIN = 'https://paeoniaos.com'

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix))
}

function writeFileEnsure(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, content)
}

function buildMockBrandManifest(bufA, bufB) {
  return {
    schema_version: 1,
    source_repo: 'PaeoniaOS/.github',
    assets: [
      {
        id: 'brand-logo',
        category: 'brand',
        source_path: 'brand/logo.svg',
        docs_target: 'docs/public/logo.svg',
        sha256: sha256Buffer(bufA),
        bytes: bufA.length
      },
      {
        id: 'diagram-ecosystem-map',
        category: 'diagram',
        source_path: 'brand/ecosystem-map.svg',
        docs_target: 'docs/public/diagrams/ecosystem-map.svg',
        sha256: sha256Buffer(bufA),
        bytes: bufA.length
      },
      {
        id: 'diagram-recovery-architecture',
        category: 'diagram',
        source_path: 'brand/diagrams/recovery-architecture.svg',
        docs_target: 'docs/public/diagrams/recovery-architecture.svg',
        sha256: sha256Buffer(bufB),
        bytes: bufB.length
      }
    ]
  }
}

function buildMockDevicesCatalog() {
  return {
    schema_version: 1,
    ecosystem: {
      personal_companion_repos_count: 6,
      core_repos: [
        {
          org: 'PaeoniaOS',
          name: 'builder',
          license: 'Apache-2.0',
          license_type: 'apache',
          status: 'active',
          description: 'Builder CLI',
          description_zh: 'Builder 工具'
        },
        {
          org: 'PaeoniaOS',
          name: 'mesa-ohos',
          license: 'MIT',
          license_type: 'mit',
          status: 'rfc-scaffold',
          description: 'Mesa scaffold',
          description_zh: 'Mesa 骨架'
        }
      ],
      device_org_meta: {
        org: 'PaeoniaOS-Devices',
        name: '.github',
        license: 'MIT',
        license_type: 'mit',
        description: 'Silicon org',
        description_zh: '芯片组织'
      },
      silicon_public_repos: [
        {
          org: 'PaeoniaOS-Devices',
          name: 'xiaomi-xring-o1-bsp',
          license: 'Apache-2.0',
          license_type: 'apache',
          description: 'XRING O1 BSP',
          description_zh: '玄戒 BSP'
        }
      ]
    },
    socs: [{ id: 'xiaomi-xring-o1', label: 'XRING O1' }],
    devices: [
      {
        id: 'xiaomi/dijun',
        codename: 'dijun',
        model: 'Xiaomi 15S Pro',
        model_zh: '小米 15S Pro',
        soc: 'xiaomi-xring-o1',
        soc_label: 'XRING O1',
        maintained: true,
        stage_short: 'Stage 3',
        stage_short_zh: 'Stage 3',
        bsp_repo: 'PaeoniaOS-Devices/xiaomi-xring-o1-bsp',
        bsp_visibility: 'public',
        doc_slug: 'xiaomi-dijun',
        notes: 'Reference device.',
        notes_zh: '参考机型。'
      },
      {
        id: 'community/demo-board',
        codename: 'demo-board',
        model: 'Community Demo Board',
        model_zh: '社区示例板',
        soc: 'xiaomi-xring-o1',
        soc_label: 'XRING O1',
        maintained: false,
        stage_short: 'Incubating',
        stage_short_zh: '私有孵化',
        bsp_repo: 'PaeoniaOS-Devices/demo-board-bsp',
        bsp_visibility: 'private',
        overlay_repo: 'PaeoniaOS-Devices/community-demo-board-overlay',
        external_upstream: {
          org: 'ExampleCommunity',
          repo: 'demo-board-ohos',
          url: 'https://github.com/ExampleCommunity/demo-board-ohos'
        },
        notes: 'Federated community port.',
        notes_zh: '外部社区联邦适配。'
      }
    ],
    candidates: [
      {
        codename: 'fuxi',
        model: 'Xiaomi 13',
        model_zh: '小米 13',
        soc_label: 'SM8550',
        status: 'Awaiting maintainer',
        status_zh: '待确认维护者'
      }
    ],
    shared_pools: [
      {
        id: 'mesa-ohos',
        repo: 'PaeoniaOS/mesa-ohos',
        visibility: 'public',
        license: 'MIT',
        status: 'RFC scaffold',
        status_zh: 'RFC 骨架',
        scope: 'Shared Mesa WSI',
        scope_zh: '共享 Mesa WSI'
      },
      {
        id: 'qualcomm-common',
        repo: 'PaeoniaOS-Devices/qualcomm-common',
        visibility: 'private',
        license: 'Apache-2.0',
        status: 'active',
        status_zh: '活跃',
        scope: 'Shared Qualcomm pool',
        scope_zh: '高通共享池'
      }
    ]
  }
}

function buildMockUpstreamWorkspace(baseDir) {
  const svgA = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>\n'
  const svgB = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/></svg>\n'
  const bufA = Buffer.from(svgA, 'utf8')
  const bufB = Buffer.from(svgB, 'utf8')
  const brandManifest = buildMockBrandManifest(bufA, bufB)
  const devicesCatalog = buildMockDevicesCatalog()

  const deviceSchema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'PaeoniaOS Device Schema',
    type: 'object',
    properties: {
      device: {
        type: 'object',
        properties: {
          form_factor: { type: 'string', enum: ['phone', 'tablet', 'sbc', 'laptop', 'tv'] }
        }
      },
      soc: {
        type: 'object',
        properties: {
          external_upstream: { type: 'object' }
        }
      }
    }
  }

  const orgRoot = path.join(baseDir, 'upstream')
  writeFileEnsure(path.join(orgRoot, 'PaeoniaOS', '.github', 'brand', 'manifest.json'), `${JSON.stringify(brandManifest, null, 2)}\n`)
  writeFileEnsure(path.join(orgRoot, 'PaeoniaOS', '.github', 'brand', 'ecosystem-map.svg'), bufA)
  writeFileEnsure(path.join(orgRoot, 'PaeoniaOS', '.github', 'brand', 'diagrams', 'recovery-architecture.svg'), bufB)
  writeFileEnsure(path.join(orgRoot, 'PaeoniaOS', 'devices', 'catalog', 'devices.json'), `${JSON.stringify(devicesCatalog, null, 2)}\n`)
  writeFileEnsure(path.join(orgRoot, 'PaeoniaOS', 'builder', 'schemas', 'device.schema.json'), `${JSON.stringify(deviceSchema, null, 2)}\n`)

  return { orgRoot, brandManifest, devicesCatalog, deviceSchema, bufA, bufB }
}

function buildMinimalDocsTree(repoRoot) {
  const enIndex = '---\nlayout: home\nhero:\n  name: "PaeoniaOS"\n  text: "Home"\n  tagline: "Not a standalone OS."\n  actions:\n    - text: "Devices"\n      link: /devices/\n---\n\n<HomeShowcase />\n'
  const zhIndex = '---\nlayout: home\nhero:\n  name: "PaeoniaOS"\n  text: "首页"\n  tagline: "并非独立操作系统。"\n  actions:\n    - text: "设备"\n      link: /zh/devices/\n---\n\n<HomeShowcase />\n'
  const enDevices = '---\ntitle: Supported Devices\ndescription: SSOT catalog\n---\n\n# Supported Devices\n\n<DeviceCatalog />\n\n## Stages\n\nStage details.\n'
  const zhDevices = '---\ntitle: 已支持设备\ndescription: SSOT 台账\n---\n\n# 已支持设备\n\n<DeviceCatalog />\n\n## 阶段\n\n阶段说明。\n'
  writeFileEnsure(path.join(repoRoot, 'docs', 'index.md'), enIndex)
  writeFileEnsure(path.join(repoRoot, 'docs', 'zh', 'index.md'), zhIndex)
  writeFileEnsure(path.join(repoRoot, 'docs', 'devices', 'index.md'), enDevices)
  writeFileEnsure(path.join(repoRoot, 'docs', 'zh', 'devices', 'index.md'), zhDevices)
}

test('local multi-repo sync populates diagrams, schema, catalog and detects drift on --check', async () => {
  const tmp = makeTempDir('paeonia-ssot-local-')
  try {
    const { orgRoot } = buildMockUpstreamWorkspace(tmp)
    const targetRepo = path.join(tmp, 'docs-repo')
    const cacheDir = path.join(tmp, 'cache')
    fs.mkdirSync(targetRepo, { recursive: true })

    const res = await syncSsot({ repoRoot: targetRepo, localOrgRoot: orgRoot, cacheDir })
    assert.equal(res.ok, true)
    assert.deepEqual(res.sources, ['local'])
    assert.equal(res.diagramsCount, 2)
    assert.equal(res.socsCount, 1)
    assert.equal(res.devicesCount, 2)
    assert.ok(fs.existsSync(path.join(targetRepo, 'docs/public/diagrams/ecosystem-map.svg')))
    assert.ok(fs.existsSync(path.join(targetRepo, 'docs/public/diagrams/recovery-architecture.svg')))
    assert.ok(fs.existsSync(path.join(targetRepo, 'docs/public/schemas/device.schema.json')))
    assert.ok(fs.existsSync(path.join(targetRepo, 'docs/.vitepress/generated/devices.json')))
    // Brand root logo.svg is NOT overwritten into docs/public/diagrams/
    assert.equal(fs.existsSync(path.join(targetRepo, 'docs/public/logo.svg')), false)

    const chkOk = await syncSsot({ repoRoot: targetRepo, localOrgRoot: orgRoot, cacheDir, checkOnly: true })
    assert.equal(chkOk.ok, true)
    assert.deepEqual(chkOk.drifted, [])

    fs.writeFileSync(path.join(targetRepo, 'docs/public/diagrams/ecosystem-map.svg'), '<svg></svg>', 'utf8')
    const chkDrift = await syncSsot({ repoRoot: targetRepo, localOrgRoot: orgRoot, cacheDir, checkOnly: true })
    assert.equal(chkDrift.ok, false)
    assert.ok(chkDrift.drifted.some((d) => d.includes('content_drift:docs/public/diagrams/ecosystem-map.svg')))
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('real sibling multi-repo workspace syncs all 22 diagrams, tv/external_upstream schema, and devices.json', async (t) => {
  const envRoot = (process.env.PAEONIA_SSOT_LOCAL_ROOT || '').trim()
  const workspaceRoot = envRoot ? path.resolve(envRoot) : path.resolve(REPO_ROOT, '..', '..')
  const manifestPath = path.join(workspaceRoot, 'PaeoniaOS', '.github', 'brand', 'manifest.json')
  if (!envRoot && !fs.existsSync(manifestPath)) {
    t.skip('sibling PaeoniaOS/.github repo not present in single-repo checkout')
    return
  }
  const tmp = makeTempDir('paeonia-ssot-live-')
  try {
    const targetRepo = path.join(tmp, 'docs-live')
    const cacheDir = path.join(tmp, 'cache-live')
    fs.mkdirSync(targetRepo, { recursive: true })

    const res = await syncSsot({ repoRoot: targetRepo, localOrgRoot: workspaceRoot, cacheDir })
    assert.equal(res.ok, true)
    assert.equal(res.diagramsCount, 22)
    assert.ok(res.socsCount >= 11)
    assert.ok(res.devicesCount >= 15)

    const diagFiles = fs.readdirSync(path.join(targetRepo, 'docs/public/diagrams')).filter((f) => f.endsWith('.svg'))
    assert.equal(diagFiles.length, 22)
    assert.ok(diagFiles.includes('ecosystem-map.svg'))
    assert.ok(diagFiles.includes('recovery-architecture.svg'))

    const schema = JSON.parse(fs.readFileSync(path.join(targetRepo, 'docs/public/schemas/device.schema.json'), 'utf8'))
    assert.ok(schema.properties.device.properties.form_factor.enum.includes('tv'))
    assert.equal(schema.properties.soc.properties.external_upstream.type, 'object')
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('remote fetch warms cache and offline / network-failure modes fall back to cache-dir', async () => {
  const tmp = makeTempDir('paeonia-ssot-cache-')
  try {
    const { orgRoot } = buildMockUpstreamWorkspace(tmp)
    const cacheDir = path.join(tmp, 'shared-cache')
    const repoA = path.join(tmp, 'repo-remote')
    const repoB = path.join(tmp, 'repo-offline')
    const repoC = path.join(tmp, 'repo-netfail')

    const mockFetchOk = async (url) => {
      const m = url.match(/\/PaeoniaOS\/([^/]+)\/main\/(.+)$/)
      assert.ok(m, `unexpected url ${url}`)
      const filePath = path.join(orgRoot, 'PaeoniaOS', m[1], m[2])
      const data = fs.readFileSync(filePath)
      return { ok: true, status: 200, arrayBuffer: async () => data }
    }

    const r1 = await syncSsot({ repoRoot: repoA, cacheDir, fetchImpl: mockFetchOk })
    assert.equal(r1.ok, true)
    assert.deepEqual(r1.sources, ['remote'])

    const failingFetch = async () => {
      throw new Error('ECONNREFUSED simulated offline')
    }

    const r2 = await syncSsot({ repoRoot: repoB, cacheDir, offline: true, fetchImpl: failingFetch })
    assert.equal(r2.ok, true)
    assert.deepEqual(r2.sources, ['cache'])
    assert.ok(fs.existsSync(path.join(repoB, 'docs/.vitepress/generated/devices.json')))

    const r3 = await syncSsot({ repoRoot: repoC, cacheDir, offline: false, fetchImpl: failingFetch })
    assert.equal(r3.ok, true)
    assert.deepEqual(r3.sources, ['cache'])
    assert.ok(fs.existsSync(path.join(repoC, 'docs/public/diagrams/recovery-architecture.svg')))
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('llms generation expands DeviceCatalog into pure Markdown, is deterministic, and omits deprecated legacy index', async () => {
  const tmp = makeTempDir('paeonia-llms-gen-')
  try {
    const { orgRoot } = buildMockUpstreamWorkspace(tmp)
    const repo = path.join(tmp, 'docs-site')
    const outA = path.join(tmp, 'dist-a')
    const outB = path.join(tmp, 'dist-b')
    buildMinimalDocsTree(repo)

    await syncSsot({ repoRoot: repo, localOrgRoot: orgRoot, cacheDir: path.join(tmp, 'cache') })
    await generateLlmsArtifacts({ docsDir: path.join(repo, 'docs'), outDir: outA, siteOrigin: SITE_ORIGIN })
    await generateLlmsArtifacts({ docsDir: path.join(repo, 'docs'), outDir: outB, siteOrigin: SITE_ORIGIN })

    for (const rel of ['llms.txt', 'zh/llms.txt', 'llms-full.txt', 'zh/llms-full.txt', 'devices/index.md', 'zh/devices/index.md']) {
      assert.equal(
        Buffer.compare(fs.readFileSync(path.join(outA, rel)), fs.readFileSync(path.join(outB, rel))),
        0,
        `${rel} must be deterministic`
      )
    }

    const legacyEn = path.join(outA, 'mcp' + '-docs-index.json')
    const legacyZh = path.join(outA, 'zh', 'mcp' + '-docs-index.json')
    assert.equal(fs.existsSync(legacyEn), false)
    assert.equal(fs.existsSync(legacyZh), false)

    const enDevMd = fs.readFileSync(path.join(outA, 'devices/index.md'), 'utf8')
    const zhDevMd = fs.readFileSync(path.join(outA, 'zh/devices/index.md'), 'utf8')
    assert.match(enDevMd, /\| Xiaomi 15S Pro \(`dijun`\) \| `XRING O1` \| `Stage 3` \|/)
    assert.match(enDevMd, /\[ExampleCommunity\/demo-board-ohos\]\(https:\/\/github\.com\/ExampleCommunity\/demo-board-ohos\)/)
    assert.doesNotMatch(enDevMd, /<DeviceCatalog/)
    assert.match(zhDevMd, /\| 小米 15S Pro（`dijun`） \| `XRING O1` \| `Stage 3` \|/)
    assert.match(fs.readFileSync(path.join(outA, 'llms-full.txt'), 'utf8'), /Community Demo Board/)

    const verifyOk = verifyLlmsArtifacts({
      docsDir: path.join(repo, 'docs'),
      outDir: outA,
      requireHtml: false,
      minFullBytes: 100
    })
    assert.equal(verifyOk.ok, true, verifyOk.failures.join(', '))

    // Planting deprecated legacy JSON index must fail verification
    fs.writeFileSync(legacyEn, '{}\n', 'utf8')
    fs.writeFileSync(legacyZh, '{}\n', 'utf8')
    const verifyBad = verifyLlmsArtifacts({
      docsDir: path.join(repo, 'docs'),
      outDir: outA,
      requireHtml: false,
      minFullBytes: 100
    })
    assert.equal(verifyBad.ok, false)
    assert.ok(verifyBad.failures.some((f) => f.includes('unexpected_removed_artifact:dist/mcp')))
    assert.ok(verifyBad.failures.some((f) => f.includes('unexpected_removed_artifact:dist/zh/mcp')))
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('negative: rejects malformed JSON, SVG SHA-256 tamper, and schema regression', async () => {
  const tmp = makeTempDir('paeonia-ssot-neg-')
  try {
    // 1. Malformed devices.json
    const c1 = buildMockUpstreamWorkspace(path.join(tmp, 'case1'))
    fs.writeFileSync(path.join(c1.orgRoot, 'PaeoniaOS', 'devices', 'catalog', 'devices.json'), '{not-json', 'utf8')
    await assert.rejects(
      syncSsot({ repoRoot: path.join(tmp, 't1'), localOrgRoot: c1.orgRoot }),
      /invalid_json:catalog\/devices\.json/
    )

    // 2. Tampered SVG hash (same byte length to hit sha256 check directly)
    const c2 = buildMockUpstreamWorkspace(path.join(tmp, 'case2'))
    const tampered = c2.bufA.toString('utf8').replace('width="10"', 'width="99"')
    assert.equal(Buffer.byteLength(tampered, 'utf8'), c2.bufA.length)
    fs.writeFileSync(path.join(c2.orgRoot, 'PaeoniaOS', '.github', 'brand', 'ecosystem-map.svg'), tampered, 'utf8')
    await assert.rejects(
      syncSsot({ repoRoot: path.join(tmp, 't2'), localOrgRoot: c2.orgRoot }),
      /svg_sha256_mismatch:/
    )

    // 3. Schema missing 'tv'
    const c3 = buildMockUpstreamWorkspace(path.join(tmp, 'case3'))
    c3.deviceSchema.properties.device.properties.form_factor.enum = ['phone', 'tablet']
    fs.writeFileSync(
      path.join(c3.orgRoot, 'PaeoniaOS', 'builder', 'schemas', 'device.schema.json'),
      JSON.stringify(c3.deviceSchema),
      'utf8'
    )
    await assert.rejects(
      syncSsot({ repoRoot: path.join(tmp, 't3'), localOrgRoot: c3.orgRoot }),
      /device_schema_missing_tv_form_factor/
    )
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('negative: rejects path traversal and symlink sources or targets', async () => {
  const tmp = makeTempDir('paeonia-ssot-sec-')
  try {
    assert.throws(() => normalizeRelPath('../secret.svg'), /path_traversal/)
    assert.throws(() => normalizeRelPath('/etc/passwd'), /path_not_relative/)

    // Path traversal inside brand manifest
    const c1 = buildMockUpstreamWorkspace(path.join(tmp, 'case1'))
    c1.brandManifest.assets[1].docs_target = '../escaped.svg'
    fs.writeFileSync(
      path.join(c1.orgRoot, 'PaeoniaOS', '.github', 'brand', 'manifest.json'),
      JSON.stringify(c1.brandManifest),
      'utf8'
    )
    await assert.rejects(
      syncSsot({ repoRoot: path.join(tmp, 't1'), localOrgRoot: c1.orgRoot }),
      /path_traversal/
    )

    // Symlink target inside destination repo
    const c2 = buildMockUpstreamWorkspace(path.join(tmp, 'case2'))
    const repo2 = path.join(tmp, 't2')
    const outsideSecret = path.join(tmp, 'outside-secret.json')
    fs.writeFileSync(outsideSecret, 'KEEP_ME_UNTOUCHED', 'utf8')
    fs.mkdirSync(path.join(repo2, 'docs', 'public', 'schemas'), { recursive: true })
    fs.symlinkSync(outsideSecret, path.join(repo2, 'docs', 'public', 'schemas', 'device.schema.json'))
    await assert.rejects(
      syncSsot({ repoRoot: repo2, localOrgRoot: c2.orgRoot }),
      /symlink_rejected:/
    )
    assert.equal(fs.readFileSync(outsideSecret, 'utf8'), 'KEEP_ME_UNTOUCHED')

    // Symlink source inside localOrgRoot
    const c3 = buildMockUpstreamWorkspace(path.join(tmp, 'case3'))
    const realSvg = path.join(tmp, 'real-external.svg')
    fs.writeFileSync(realSvg, c3.bufA)
    const srcSvg = path.join(c3.orgRoot, 'PaeoniaOS', '.github', 'brand', 'ecosystem-map.svg')
    fs.unlinkSync(srcSvg)
    fs.symlinkSync(realSvg, srcSvg)
    await assert.rejects(
      syncSsot({ repoRoot: path.join(tmp, 't3'), localOrgRoot: c3.orgRoot }),
      /symlink_rejected:/
    )
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

function findTmpFiles(dir) {
  const found = []
  if (!fs.existsSync(dir)) return found
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      found.push(...findTmpFiles(full))
    } else if (entry.name.endsWith('.tmp')) {
      found.push(full)
    }
  }
  return found
}

test('negative: injected mid-commit failure rolls back modified and newly created targets atomically', async () => {
  const tmp = makeTempDir('paeonia-ssot-rollback-')
  try {
    const { orgRoot } = buildMockUpstreamWorkspace(tmp)
    const repo = path.join(tmp, 'repo-rb')
    const existingDiag = path.join(repo, 'docs', 'public', 'diagrams', 'ecosystem-map.svg')
    const newDiag = path.join(repo, 'docs', 'public', 'diagrams', 'recovery-architecture.svg')
    writeFileEnsure(existingDiag, '<svg>ORIGINAL_SENTINEL</svg>\n')

    let sawNewDiagCreated = false
    await assert.rejects(
      syncSsot({
        repoRoot: repo,
        localOrgRoot: orgRoot,
        onBeforeWrite: (_snap, idx) => {
          if (idx === 2) {
            assert.equal(fs.existsSync(newDiag), true, 'newDiag must already be materialized before fault injection')
            assert.notEqual(fs.readFileSync(existingDiag, 'utf8'), '<svg>ORIGINAL_SENTINEL</svg>\n')
            sawNewDiagCreated = true
            throw new Error('EIO_INJECTED_MID_COMMIT')
          }
        }
      }),
      /EIO_INJECTED_MID_COMMIT/
    )

    assert.equal(sawNewDiagCreated, true)
    assert.equal(fs.readFileSync(existingDiag, 'utf8'), '<svg>ORIGINAL_SENTINEL</svg>\n')
    assert.equal(fs.existsSync(newDiag), false)
    assert.equal(fs.existsSync(path.join(repo, 'docs/.vitepress/generated/devices.json')), false)
    assert.deepEqual(findTmpFiles(repo), [])
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('negative: validates soc/device external_upstream, .git/slash private bypasses, and rawBase/ref', async () => {
  const tmp = makeTempDir('paeonia-ssot-ext-')
  try {
    const badUpstreams = [
      null,
      'https://github.com/ext/repo',
      { org: 'ext', repo: 'r', url: 'http://github.com/ext/r' },
      { org: 'ext', repo: 'r', url: 'https://localhost/ext/r' },
      { org: 'ext', repo: 'r', url: 'https://user:pass@github.com/ext/r' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ext/r?token=1' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ext/r#frag' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ext/../secret' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ExampleOrg/demo-firmware.git/' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ExampleOrg/demo-overlay.git' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ExampleOrg/demo-private/' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ExampleOrg/demo-dev.git/' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ExampleOrg/qualcomm-common.git/' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ExampleOrg/demo%2dfirmware/' },
      { org: 'ext', repo: 'demo-firmware', url: 'https://github.com/ext/public-repo' },
      { org: 'ext\nbad', repo: 'r', url: 'https://github.com/ext/r' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ext/r', ref: 'main..dev' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ext/r', notes: 'bad\x07ctrl' },
      { org: 'ext', repo: 'r', url: 'https://github.com/ext/r', notes: 'bad\u00b7dot' }
    ]

    for (let i = 0; i < badUpstreams.length; i += 1) {
      const ws = buildMockUpstreamWorkspace(path.join(tmp, `soc-${i}`))
      ws.devicesCatalog.socs[0].external_upstream = badUpstreams[i]
      fs.writeFileSync(
        path.join(ws.orgRoot, 'PaeoniaOS', 'devices', 'catalog', 'devices.json'),
        JSON.stringify(ws.devicesCatalog),
        'utf8'
      )
      await assert.rejects(
        syncSsot({ repoRoot: path.join(tmp, `out-soc-${i}`), localOrgRoot: ws.orgRoot }),
        /invalid_external_upstream|invalid_git_ref|devices_catalog_middle_dot|devices_catalog_private_url/
      )
    }

    const wsDev = buildMockUpstreamWorkspace(path.join(tmp, 'dev-fw-bypass'))
    wsDev.devicesCatalog.devices[1].external_upstream = {
      org: 'ExampleOrg',
      repo: 'demo-ohos',
      url: 'https://github.com/ExampleOrg/demo-board-firmware.git/'
    }
    fs.writeFileSync(
      path.join(wsDev.orgRoot, 'PaeoniaOS', 'devices', 'catalog', 'devices.json'),
      JSON.stringify(wsDev.devicesCatalog),
      'utf8'
    )
    await assert.rejects(
      syncSsot({ repoRoot: path.join(tmp, 'out-dev-fw'), localOrgRoot: wsDev.orgRoot }),
      /invalid_external_upstream_private_url/
    )

    const wsGood = buildMockUpstreamWorkspace(path.join(tmp, 'good-base'))
    for (const badRef of ['../main', 'main..dev', 'main?x=1', 'main#frag', 'main\\bad', 'main branch', '-flag']) {
      await assert.rejects(
        syncSsot({ repoRoot: path.join(tmp, 'out-ref'), localOrgRoot: wsGood.orgRoot, ref: badRef }),
        /invalid_git_ref/
      )
    }
    for (const badBase of [
      'http://raw.githubusercontent.com',
      'https://user:pass@raw.githubusercontent.com',
      'https://raw.githubusercontent.com?q=1',
      'https://raw.githubusercontent.com#frag',
      'https://localhost'
    ]) {
      await assert.rejects(
        syncSsot({ repoRoot: path.join(tmp, 'out-base'), localOrgRoot: wsGood.orgRoot, rawBase: badBase }),
        /invalid_raw_base/
      )
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('negative: verifyLlmsArtifacts rejects path traversal and symlink cited .md routes', async () => {
  const tmp = makeTempDir('paeonia-llms-cited-sec-')
  try {
    const { orgRoot } = buildMockUpstreamWorkspace(tmp)
    const repo = path.join(tmp, 'docs-site')
    const outDir = path.join(tmp, 'dist')
    const outsideMd = path.join(tmp, 'outside.md')
    fs.writeFileSync(outsideMd, '# Outside Secret\n', 'utf8')
    buildMinimalDocsTree(repo)

    await syncSsot({ repoRoot: repo, localOrgRoot: orgRoot, cacheDir: path.join(tmp, 'cache') })
    await generateLlmsArtifacts({ docsDir: path.join(repo, 'docs'), outDir, siteOrigin: SITE_ORIGIN })

    // 1. Path traversal cited in llms.txt must fail even though outside.md exists
    const llmsPath = path.join(outDir, 'llms.txt')
    const origLlms = fs.readFileSync(llmsPath, 'utf8')
    fs.writeFileSync(llmsPath, `${origLlms}\n- [Escape](${SITE_ORIGIN}/../outside.md)\n`, 'utf8')
    const resTraversal = verifyLlmsArtifacts({
      docsDir: path.join(repo, 'docs'),
      outDir,
      requireHtml: false,
      minFullBytes: 100
    })
    assert.equal(resTraversal.ok, false)
    assert.ok(
      resTraversal.failures.some((f) => f.includes('unsafe_or_missing_cited_md_route:') && f.includes('path_traversal')),
      `unexpected failures: ${resTraversal.failures.join(', ')}`
    )

    // 2. Symlink cited in llms.txt pointing to outside.md must fail
    const symMd = path.join(outDir, 'symlink-escape.md')
    fs.symlinkSync(outsideMd, symMd)
    fs.writeFileSync(llmsPath, `${origLlms}\n- [Sym](${SITE_ORIGIN}/symlink-escape.md)\n`, 'utf8')
    const resSymlink = verifyLlmsArtifacts({
      docsDir: path.join(repo, 'docs'),
      outDir,
      requireHtml: false,
      minFullBytes: 100
    })
    assert.equal(resSymlink.ok, false)
    assert.ok(
      resSymlink.failures.some((f) => f.includes('unsafe_or_missing_cited_md_route:') && f.includes('symlink_rejected')),
      `unexpected failures: ${resSymlink.failures.join(', ')}`
    )
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('negative: verifier and cleaner handle residual Vue tags, middle dots, private URLs, and code fences', () => {
  const legacyUrl = 'https://' + 'paeoniaos.github' + '.io/docs/guide/'
  const hostPath = '/' + 'home' + '/alice/work/file.txt'
  const privateUrl = 'https://github.com/PaeoniaOS-Devices/xiaomi-dijun-overlay'

  const cases = [
    { text: 'bad\u00b7dot', expect: 'middle_dot_char:' },
    { text: 'bad\u30fbkatakana', expect: 'middle_dot_char:' },
    { text: `See ${privateUrl}`, expect: 'private_404_url:' },
    { text: 'See https://github.com/PaeoniaOS-Devices/xiaomi-dijun-overlay.git', expect: 'private_404_url:' },
    { text: 'See https://github.com/PaeoniaOS-Devices/qualcomm-common.git', expect: 'private_404_url:' },
    { text: 'See https://github.com/PaeoniaOS-Devices/qualcomm-sm8550-bsp', expect: 'private_404_url:' },
    { text: 'See https://github.com/PaeoniaOS-Devices/qualcomm-sdm660-kernel.git', expect: 'private_404_url:' },
    { text: 'See https://github.com/PaeoniaOS-Devices/mediatek-mt6891-bsp', expect: 'private_404_url:' },
    { text: 'See https://github.com/PaeoniaOS-Devices/apple-a9-bsp', expect: 'private_404_url:' },
    { text: `See ${legacyUrl}`, expect: 'legacy_github_io_url:' },
    { text: `Path ${hostPath}`, expect: 'host_absolute_path:' },
    { text: 'Leak <DeviceCatalog /> here', expect: 'residual_vue_or_html_tag:' },
    { text: 'Leak <DeviceHeader model="x" />', expect: 'residual_vue_or_html_tag:' }
  ]
  for (const tc of cases) {
    const failures = []
    scanCleanText('sample.md', tc.text, failures)
    assert.ok(failures.some((f) => f.startsWith(tc.expect)), `Expected ${tc.expect}, got ${failures.join(',')}`)
  }

  // Legitimate public repo URLs must NOT trigger private_404_url
  for (const pubUrl of [
    'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp',
    'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel',
    'https://github.com/PaeoniaOS/core'
  ]) {
    const pubFailures = []
    scanCleanText('public.md', `See ${pubUrl}`, pubFailures)
    assert.deepEqual(pubFailures, [])
  }

  // Fenced code blocks containing HTML/Vue examples must NOT trigger false positives
  const safeCode = '# Code\n\n```html\n<div><DeviceCatalog /></div>\n```\n'
  const safeFailures = []
  scanCleanText('safe.md', safeCode, safeFailures)
  assert.deepEqual(safeFailures, [])

  const fmRes = parseFrontmatter('---\ntitle: "Quoted Title"\nsearch: false\n---\n\n# Heading\n')
  assert.equal(fmRes.frontmatter.title, 'Quoted Title')
  assert.equal(fmRes.frontmatter.search, false)
  const cleaned = cleanMarkdownDocument('# T\n\n```bash\necho <div>\n```\n', 'guide/x.md')
  assert.match(cleaned.markdown, /echo <div>/)
})
