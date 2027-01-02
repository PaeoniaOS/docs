// SPDX-License-Identifier: Apache-2.0
/**
 * Dedicated security & regression test suite for PaeoniaOS/docs Batch 3 R2 fixes:
 *   - DeviceHeader HTML/JS attribute escaping, header_card validation, partition checks
 *   - CommonMark inline code scanner, backslash-backtick bypasses, unsafe markup/Vue
 *   - Private repo URL obfuscation (%2d, %00, .git.git, //, api/codeload/git@)
 *   - Releases html_url strict validation, nested HTML stripping, table pipe hardening
 *   - GITHUB_TOKEN least-privilege host whitelist and empty-fallback cache protection
 *   - P2 regressions (PAEONIA_STRICT_UPSTREAM, defaults.ref/on_upstream_error, P2-4 transforms)
 */

import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { renderDeviceHeaderTag, renderDeviceYamlSummary } from '../lib/device_yaml_header.mjs'
import { aggregateDocs } from '../lib/docs_aggregator.mjs'
import { transformUpstreamMarkdown } from '../lib/docs_markdown_transform.mjs'
import {
  TRUSTED_GITHUB_API_HOSTS,
  TRUSTED_GITHUB_RAW_HOSTS,
  escapeHtmlAttr,
  escapeJsInDoubleQuotedAttr,
  findPrivateRepoUrlViolation,
  isTrustedGithubTokenHost,
  splitInlineCodeSpans,
  stripInlineCodeSpans
} from '../lib/markdown_security.mjs'
import {
  extractSanitizedHighlights,
  loadReleasesSnapshot,
  renderReleasesChangelog,
  sanitizeReleaseTextLine,
  validateReleasesSnapshot
} from '../lib/releases_changelog.mjs'
import { validateDocsSourcesManifest, validateUpstreamMarkdown } from '../lib/upstream_validator.mjs'
import { parseSyncCliArgs } from '../sync_ssot.mjs'

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix))
}

function writeFileEnsure(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, content)
}

function buildTinyManifest(overrides = {}) {
  return {
    schema_version: 1,
    defaults: overrides.defaults || { ref: 'main', on_upstream_error: 'fallback' },
    entries: overrides.entries || [
      {
        target: 'docs/tools/core.md',
        lang: 'en',
        kind: 'upstream_markdown',
        source: { org: 'PaeoniaOS', repo: 'core', path: 'README.md' },
        frontmatter: { title: 'Core', description: 'Core docs.' }
      },
      {
        target: 'docs/zh/tools/core.md',
        lang: 'zh',
        kind: 'upstream_markdown',
        source: { org: 'PaeoniaOS', repo: 'core', path: 'README.zh-CN.md' },
        frontmatter: { title: '核心', description: '核心文档。' }
      },
      {
        target: 'docs/community/changelog.md',
        lang: 'en',
        kind: 'github_releases',
        source: { per_page: 5, repos: [{ org: 'PaeoniaOS', repo: 'core' }] },
        frontmatter: { title: 'Changelog', description: 'Release timeline.' }
      },
      {
        target: 'docs/zh/community/changelog.md',
        lang: 'zh',
        kind: 'github_releases',
        source: { per_page: 5, repos: [{ org: 'PaeoniaOS', repo: 'core' }] },
        frontmatter: { title: '更新日志', description: '版本时间线。' }
      }
    ]
  }
}

test('security P1-2: DeviceHeader escapes hostile HTML/JS attributes and validates from_device_yaml overrides & partitions', () => {
  const hostileAttr = 'Phone" \' <x> & {{1+1}}\r\n\x07\u2028\u2029'
  const escapedAttr = escapeHtmlAttr(hostileAttr)
  assert.doesNotMatch(escapedAttr, /["'<>\r\n\x07\u2028\u2029]/)
  assert.doesNotMatch(escapedAttr, /\{\{|\}\}/)
  assert.match(escapedAttr, /&quot;/)
  assert.match(escapedAttr, /&#39;/)
  assert.match(escapedAttr, /&lt;x&gt;/)
  assert.match(escapedAttr, /&amp;/)
  assert.match(escapedAttr, /&#123;&#123;1\+1&#125;&#125;/)

  const escapedJs = escapeJsInDoubleQuotedAttr('a\\b\'c"d&e<f>g\rh\ni\u2028j\u2029k{{1+1}}')
  assert.doesNotMatch(escapedJs, /["&<>\r\n\u2028\u2029]/)
  assert.doesNotMatch(escapedJs, /\{\{|\}\}/)
  assert.match(escapedJs, /\\u0022/)
  assert.match(escapedJs, /\\u0026/)
  assert.match(escapedJs, /\\u003c/)
  assert.match(escapedJs, /\\u003e/)
  assert.match(escapedJs, /\\u000d/)
  assert.match(escapedJs, /\\u000a/)
  assert.match(escapedJs, /\\u2028/)
  assert.match(escapedJs, /\\u2029/)

  const tag = renderDeviceHeaderTag(
    {
      from_device_yaml: true,
      stage_text: 'Stage "1" {{1+1}}',
      summary: 'Line1\n<img src=x>',
      links: [{ label: "Spec 'A' \"B\"", href: 'https://github.com/PaeoniaOS/core' }]
    },
    {
      device: {
        model: 'Model" onclick="alert(1)',
        codename: 'dev<1>',
        vendor: 'Acme & Co',
        model_number: 'M1" \u2028 \'{{1+1}}\''
      },
      soc: { family: 'soc-1' }
    },
    'en'
  )
  assert.match(tag, /model="Model&quot; onclick=&quot;alert\(1\)"/)
  assert.match(tag, /stage-text="Stage &quot;1&quot; &#123;&#123;1\+1&#125;&#125;"/)
  assert.match(tag, /summary="Line1 &lt;img src=x&gt;"/)
  assert.match(tag, /\\u0022 \\u2028 \\'\\u007b\\u007b1\+1\\u007d\\u007d\\'/)
  assert.doesNotMatch(tag, /\{\{1\+1\}\}/)

  // validateHeaderCard must validate overrides even when from_device_yaml: true
  const basePair = buildTinyManifest().entries.slice(0, 2)
  const badCards = [
    { from_device_yaml: true, model: 'bad\u00b7dot' },
    { from_device_yaml: true, stage_text: 'bad\x07ctrl' },
    { from_device_yaml: true, summary: '   ' },
    { from_device_yaml: true, specs: 'not-array' },
    { from_device_yaml: true, specs: [{ label: 'K', value: 'bad\nval' }] },
    { from_device_yaml: true, links: [{ label: 'JS', href: 'javascript:alert(1)' }] },
    { from_device_yaml: true, links: [{ label: 'HTTP', href: 'http://github.com/PaeoniaOS/core' }] },
    {
      from_device_yaml: true,
      links: [{ label: 'Priv', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-dijun%2doverlay' }]
    }
  ]
  for (const card of badCards) {
    assert.throws(
      () =>
        validateDocsSourcesManifest({
          schema_version: 1,
          entries: [{ ...basePair[0], header_card: card }, basePair[1]]
        }),
      /invalid_text_field|missing_text_field|invalid_header_card|non_https_or_unsafe_url|private_url_forbidden|invalid_https_url/
    )
  }

  // renderDeviceYamlSummary rejects backticks, control chars, newlines, and HTML in partition names
  for (const badPart of ['persist`<script>alert(1)</script>`', 'persist\n<script>', 'persist\x07', 'bad part']) {
    assert.throws(
      () => renderDeviceYamlSummary({ safety: { ufs_readonly_partitions: [badPart] } }, false),
      /invalid_device_yaml_partition/
    )
  }
  const okSummary = renderDeviceYamlSummary(
    { safety: { ufs_readonly_partitions: ['persist', 'modem_a'] }, byof_inputs: { local_partitions: ['vendor_a'] } },
    false
  )
  assert.match(okSummary, /`persist`, `modem_a`/)
})

test('security P1-3: CommonMark inline code scanner defeats backslash-backtick bypass and blocks unsafe HTML/Vue/JS', () => {
  // Backslash-escaped backticks do NOT start an inline code span
  const escapedAttack = '\\` <script>alert(1)</script> \\`'
  const segs = splitInlineCodeSpans(escapedAttack)
  assert.equal(segs.some((s) => s.code), false)
  assert.match(stripInlineCodeSpans(escapedAttack), /<script>alert\(1\)<\/script>/)
  assert.throws(() => validateUpstreamMarkdown(`# T\n\n${escapedAttack}\n`, 'bs-xss.md'), /forbidden_html_tag/)

  // Equal-length double backticks work for safe inline placeholders, while dangerous tags
  // outside fenced code blocks are rejected fail-closed regardless of inline backticks
  assert.equal(validateUpstreamMarkdown('# T\n\n`` `<vendor>/<codename>` ``\n', 'double-bt-safe.md').ok, true)
  assert.throws(() => validateUpstreamMarkdown('# T\n\n`` `<script>ok</script>` ``\n', 'double-bt.md'), /forbidden_html_tag/)
  assert.throws(
    () => validateUpstreamMarkdown('# T\n\n`code \\` <script>alert(1)</script>`\n', 'inner-bs.md'),
    /forbidden_html_tag/
  )

  // Dangerous HTML tags, event handlers, Vue directives, and javascript: protocol
  const unsafeSamples = [
    { md: '# T\n\n<iframe src="https://evil.example"></iframe>\n', err: /forbidden_html_tag/ },
    { md: '# T\n\n<object data="x"></object>\n', err: /forbidden_html_tag/ },
    { md: '# T\n\n<embed src="x" />\n', err: /forbidden_html_tag/ },
    { md: '# T\n\n<svg onload="alert(1)"></svg>\n', err: /forbidden_html_tag/ },
    { md: '# T\n\n<form action="/x"></form>\n', err: /forbidden_html_tag/ },
    { md: '# T\n\n<meta http-equiv="refresh" content="0" />\n', err: /forbidden_html_tag/ },
    { md: '# T\n\n<base href="https://evil.example/" />\n', err: /forbidden_html_tag/ },
    { md: '# T\n\n<img src="x" onerror="alert(1)" />\n', err: /forbidden_event_handler/ },
    { md: '# T\n\n<div v-html="payload"></div>\n', err: /forbidden_vue_directive/ },
    { md: '# T\n\n<div v-on:click="run()"></div>\n', err: /forbidden_vue_directive/ },
    { md: '# T\n\n<div v-bind:title="x"></div>\n', err: /forbidden_vue_directive/ },
    { md: '# T\n\n<button @click="alert(1)">go</button>\n', err: /forbidden_vue_directive/ },
    { md: '# T\n\n[click](javascript:alert(1))\n', err: /forbidden_javascript_url/ },
    { md: '# T\n\n| A | B |\n| :--- | :--- |\n| ok | <script>alert(1)</script> |\n', err: /forbidden_html_tag/ },
    { md: '# T\n\n| A | B |\n| :--- | :--- |\n| ok | <img src="x" onerror="alert(1)"> |\n', err: /forbidden_event_handler/ }
  ]
  for (const tc of unsafeSamples) {
    assert.throws(() => validateUpstreamMarkdown(tc.md, 'unsafe.md'), tc.err)
  }

  // transformUpstreamMarkdown tightens autolink check and escapes upstream Vue components
  const entry = {
    lang: 'en',
    source: { org: 'PaeoniaOS', repo: 'core', ref: 'main', path: 'README.md' },
    frontmatter: { title: 'Core', description: 'Desc' },
    transforms: {}
  }
  const transformed = transformUpstreamMarkdown(
    [
      '# Core',
      '',
      'Autolink <https://paeoniaos.com> vs fake <foo bar="a://b"> vs <HomeShowcase /> and <DeviceHeader model="x" />.',
      '',
      escapedAttack
    ].join('\n'),
    entry
  )
  assert.match(transformed, /<https:\/\/paeoniaos\.com>/)
  assert.match(transformed, /&lt;foo bar="a:\/\/b"&gt;/)
  assert.match(transformed, /&lt;HomeShowcase \/&gt;/)
  assert.match(transformed, /&lt;DeviceHeader model="x" \/&gt;/)
  assert.match(transformed, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/)
})

test('security P1-3: blocks percent-encoded, double-.git, traversal, protocol-relative, API, codeload, git://, trailing-dot, and SSH private URLs', () => {
  const restrictedStore = 'paeonia' + '-store'
  const privateVectors = [
    'https://github.com/PaeoniaOS-Devices/xiaomi-dijun%2doverlay',
    'https://github.com/PaeoniaOS-Devices/xiaomi-dijun%252doverlay',
    'https://github.com/PaeoniaOS-Devices/xiaomi-dijun-overlay%00',
    'https://github.com/PaeoniaOS-Devices/xiaomi-dijun-overlay.git.git',
    'https://github.com/PaeoniaOS-Devices//xiaomi-dijun-firmware',
    'https://github.com/PaeoniaOS-Devices/public/../xiaomi-dijun-private',
    '//github.com/PaeoniaOS-Devices/xiaomi-dijun-dev',
    'https://github.com./PaeoniaOS-Devices/xiaomi-dijun-overlay',
    'git://github.com/PaeoniaOS-Devices/xiaomi-dijun-firmware.git',
    'https://api.github.com/repos/PaeoniaOS/uniodeck/releases',
    'https://api.github.com/repos/PaeoniaOS-Devices/xiaomi-dijun-firmware/releases',
    'https://codeload.github.com/PaeoniaOS-Devices/qualcomm-sm8850-bsp/zip/main',
    'https://raw.githubusercontent.com/PaeoniaOS-Devices/qualcomm-common/main/README.md',
    'https://github.com/PaeoniaOS-Devices/qualcomm-sdm660-kernel',
    'https://github.com/PaeoniaOS-Devices/mediatek-mt6891-bsp',
    'https://github.com/PaeoniaOS-Devices/apple-a9-bsp',
    'git@github.com:PaeoniaOS-Devices/xiaomi-dijun-overlay.git',
    `https://api.github.com/repos/PaeoniaOS/${restrictedStore}`
  ]
  for (const vec of privateVectors) {
    assert.ok(findPrivateRepoUrlViolation(`Ref: ${vec}`), `expected violation for ${vec}`)
    assert.throws(() => validateUpstreamMarkdown(`# T\n\nRef: ${vec}\n`, 'priv-vec.md'), /private_repo_url/)
  }

  const publicUrls = [
    'https://github.com/PaeoniaOS/core',
    'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp',
    'https://api.github.com/repos/PaeoniaOS/core/releases',
    'https://codeload.github.com/PaeoniaOS/builder/zip/main',
    'git@github.com:PaeoniaOS/builder.git'
  ]
  for (const pub of publicUrls) {
    assert.equal(findPrivateRepoUrlViolation(`See ${pub}`), null, `unexpected violation for ${pub}`)
  }
})

test('security P1-4: hardens releases html_url, nested tags, javascript links, private URLs, and table pipe escaping', () => {
  const repos = [{ org: 'PaeoniaOS', repo: 'core' }]
  const hostileUrls = [
    'https://github.com/PaeoniaOS/core/releases/tag/v1)([evil](https://evil.example)',
    'https://github.com/PaeoniaOS/core/releases/../../PaeoniaOS-Devices/xiaomi-dijun-overlay',
    'https://github.com/PaeoniaOS/core/issues/1',
    'https://user:pass@github.com/PaeoniaOS/core/releases/tag/v1',
    'https://evil.github.com/PaeoniaOS/core/releases/tag/v1',
    'https://github.com:8443/PaeoniaOS/core/releases/tag/v1',
    'javascript:alert(1)'
  ]
  for (const badUrl of hostileUrls) {
    const snap = validateReleasesSnapshot(
      {
        schema_version: 1,
        fetched_at: '2026-12-13T00:00:00Z',
        repos: {
          'PaeoniaOS/core': [
            { tag_name: 'v1.0.0', name: 'v1', html_url: badUrl, published_at: '2026-12-13T00:00:00Z', body: '' }
          ]
        }
      },
      repos
    )
    assert.equal(snap.repos['PaeoniaOS/core'][0].html_url, 'https://github.com/PaeoniaOS/core/releases/tag/v1.0.0')
  }

  const sanitized = sanitizeReleaseTextLine(
    'Try [x](javascript:alert(1)) and <scr<b>ipt>alert(1)</scr<b>ipt> and <unclosed and git@github.com:PaeoniaOS-Devices/xiaomi-dijun-overlay.git'
  )
  assert.doesNotMatch(sanitized, /javascript:/i)
  assert.doesNotMatch(sanitized, /<script/i)
  assert.doesNotMatch(sanitized, /[<>]/)
  assert.doesNotMatch(sanitized, /xiaomi-dijun-overlay/)

  const entry = buildTinyManifest().entries[2]
  const pipeSnap = validateReleasesSnapshot(
    {
      schema_version: 1,
      fetched_at: '2026-12-13T00:00:00Z',
      repos: {
        'PaeoniaOS/core': [
          {
            tag_name: 'tag|name`evil\n|fake|',
            name: 'pipe tag',
            html_url: 'https://github.com/PaeoniaOS/core/releases/tag/v1',
            published_at: '2026-12-13T00:00:00Z',
            body: '- [bad](javascript:alert(1)) and <scr<b>ipt>evil()</scr<b>ipt>'
          }
        ]
      }
    },
    repos
  )
  const rendered = renderReleasesChangelog(pipeSnap, entry)
  assert.doesNotMatch(rendered, /javascript:/i)
  assert.doesNotMatch(rendered, /<script/i)
  assert.equal(validateUpstreamMarkdown(rendered, 'changelog-pipe.md', { strictP2: true }).ok, true)
})

test('security P1-4: GITHUB_TOKEN never leaks to non-GitHub apiBase/rawBase and empty-fallback never overwrites healthy cache', async () => {
  assert.equal(isTrustedGithubTokenHost('https://api.github.com', TRUSTED_GITHUB_API_HOSTS), true)
  assert.equal(isTrustedGithubTokenHost('https://raw.githubusercontent.com', TRUSTED_GITHUB_RAW_HOSTS), true)
  for (const untrusted of [
    'http://api.github.com',
    'https://api.github.com:8443',
    'https://api.github.com.evil.example',
    'https://evil.example',
    'https://localhost',
    'https://user:pass@api.github.com'
  ]) {
    assert.equal(isTrustedGithubTokenHost(untrusted, TRUSTED_GITHUB_API_HOSTS), false)
    assert.equal(isTrustedGithubTokenHost(untrusted, TRUSTED_GITHUB_RAW_HOSTS), false)
  }

  // Verify loadReleasesSnapshot does NOT attach Authorization to custom apiBase or loopback mock
  const seenApiHeaders = []
  for (const customApi of ['https://mirror.example', 'https://localhost:8443']) {
    await loadReleasesSnapshot({
      repos: [{ org: 'PaeoniaOS', repo: 'core' }],
      apiBase: customApi,
      githubToken: 'secret-token-must-not-leak',
      strict: true,
      fetchImpl: async (_url, init) => {
        seenApiHeaders.push({ base: customApi, auth: init?.headers?.Authorization || null })
        return { ok: true, status: 200, json: async () => [] }
      }
    })
  }
  assert.deepEqual(seenApiHeaders, [
    { base: 'https://mirror.example', auth: null },
    { base: 'https://localhost:8443', auth: null }
  ])

  // Verify aggregateDocs never leaks GITHUB_TOKEN to custom rawBase / apiBase
  const tmp = makeTempDir('paeonia-sec-tok-')
  try {
    const repo = path.join(tmp, 'repo')
    const cacheDir = path.join(tmp, 'cache')
    writeFileEnsure(path.join(repo, 'docs-sources.json'), JSON.stringify(buildTinyManifest(), null, 2))
    const observedAuth = []
    await aggregateDocs({
      repoRoot: repo,
      cacheDir,
      rawBase: 'https://evil-raw.example',
      apiBase: 'https://evil-api.example',
      githubToken: 'secret-token-must-not-leak',
      strictUpstream: true,
      fetchImpl: async (url, init) => {
        observedAuth.push({ url, auth: init?.headers?.Authorization || null })
        if (url.includes('/releases')) return { ok: true, status: 200, json: async () => [] }
        return { ok: true, status: 200, arrayBuffer: async () => Buffer.from('# Core\n\nClean body.\n', 'utf8') }
      }
    })
    assert.ok(observedAuth.length >= 3)
    assert.equal(observedAuth.every((item) => item.auth === null), true)

    // Warm healthy cache with v0.2.0 release, then delete releases.json and simulate offline empty-fallback
    const healthyCacheDir = path.join(tmp, 'healthy-cache')
    const repoGood = path.join(tmp, 'repo-good')
    writeFileEnsure(path.join(repoGood, 'docs-sources.json'), JSON.stringify(buildTinyManifest(), null, 2))
    await aggregateDocs({
      repoRoot: repoGood,
      cacheDir: healthyCacheDir,
      strictUpstream: true,
      fetchImpl: async (url) => {
        if (url.includes('/releases')) {
          return {
            ok: true,
            status: 200,
            json: async () => [
              {
                tag_name: 'v0.2.0',
                name: 'v0.2.0',
                html_url: 'https://github.com/PaeoniaOS/core/releases/tag/v0.2.0',
                published_at: '2026-12-13T00:00:00Z',
                body: '- Healthy cached release note.'
              }
            ]
          }
        }
        return { ok: true, status: 200, arrayBuffer: async () => Buffer.from('# Core\n\nHealthy.\n', 'utf8') }
      }
    })
    fs.unlinkSync(path.join(healthyCacheDir, 'releases.json'))

    // Offline non-strict run must reuse healthy cached changelog and NOT overwrite upstream-valid/
    const fbRes = await aggregateDocs({
      repoRoot: repoGood,
      cacheDir: healthyCacheDir,
      offline: true,
      strictUpstream: false
    })
    assert.equal(fbRes.ok, true)
    assert.ok(fbRes.sources.includes('cache-fallback'))
    assert.ok(fbRes.warnings.some((w) => w.includes('docs/community/changelog.md')))
    const keptChangelog = fs.readFileSync(path.join(repoGood, 'docs', 'community', 'changelog.md'), 'utf8')
    assert.match(keptChangelog, /Healthy cached release note/)
    const keptCache = fs.readFileSync(
      path.join(healthyCacheDir, 'upstream-valid', 'docs', 'community', 'changelog.md'),
      'utf8'
    )
    assert.match(keptCache, /Healthy cached release note/)

    // Fresh cache without healthy changelog must NOT persist empty-fallback into upstream-valid/
    const freshCache = path.join(tmp, 'fresh-cache')
    const orgRoot = path.join(tmp, 'org')
    writeFileEnsure(path.join(orgRoot, 'PaeoniaOS', 'core', 'README.md'), '# Core\n\nOK.\n')
    writeFileEnsure(path.join(orgRoot, 'PaeoniaOS', 'core', 'README.zh-CN.md'), '# 核心\n\n正常。\n')
    const repoFresh = path.join(tmp, 'repo-fresh')
    writeFileEnsure(path.join(repoFresh, 'docs-sources.json'), JSON.stringify(buildTinyManifest(), null, 2))
    const emptyRes = await aggregateDocs({
      repoRoot: repoFresh,
      localOrgRoot: orgRoot,
      cacheDir: freshCache,
      offline: true,
      strictUpstream: false
    })
    assert.equal(emptyRes.ok, true)
    assert.equal(fs.existsSync(path.join(freshCache, 'upstream-valid', 'docs', 'community', 'changelog.md')), false)
    assert.equal(fs.existsSync(path.join(freshCache, 'upstream-valid', 'docs', 'zh', 'community', 'changelog.md')), false)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('P2 regressions: strict env, defaults.ref/on_upstream_error/honesty_banner validation, and P2-4 transforms', async () => {
  assert.equal(parseSyncCliArgs([], { PAEONIA_STRICT_UPSTREAM: '1' }).strictUpstream, true)
  assert.equal(parseSyncCliArgs([], { PAEONIA_STRICT_UPSTREAM: 'true' }).strictUpstream, true)
  assert.equal(parseSyncCliArgs([], {}).strictUpstream, false)

  // P2-3: defaults & honesty_banner validation
  assert.throws(
    () => validateDocsSourcesManifest(buildTinyManifest({ defaults: { ref: 'main', on_upstream_error: 'ignore' } })),
    /docs_sources_invalid_on_upstream_error/
  )
  assert.throws(
    () => validateDocsSourcesManifest(buildTinyManifest({ defaults: { ref: '../bad', on_upstream_error: 'fallback' } })),
    /invalid_git_ref/
  )
  const basePair = buildTinyManifest().entries.slice(0, 2)
  assert.throws(
    () =>
      validateDocsSourcesManifest({
        schema_version: 1,
        entries: [{ ...basePair[0], honesty_banner: { type: 'bogus', text: 'Hi' } }, basePair[1]]
      }),
    /invalid_honesty_banner_type/
  )
  assert.throws(
    () =>
      validateDocsSourcesManifest({
        schema_version: 1,
        entries: [{ ...basePair[0], honesty_banner: { type: 'note', title: 'bad\u00b7dot', text: 'Hi' } }, basePair[1]]
      }),
    /invalid_text_field/
  )

  // P2-3: manifest.defaults.ref flows into aggregateDocs fetch URL when entry omits source.ref
  const tmp = makeTempDir('paeonia-p2-ref-')
  try {
    const repo = path.join(tmp, 'repo')
    writeFileEnsure(
      path.join(repo, 'docs-sources.json'),
      JSON.stringify(buildTinyManifest({ defaults: { ref: 'release-v2', on_upstream_error: 'strict' } }), null, 2)
    )
    const fetchedUrls = []
    await aggregateDocs({
      repoRoot: repo,
      cacheDir: path.join(tmp, 'cache'),
      fetchImpl: async (url) => {
        fetchedUrls.push(url)
        if (url.includes('/releases')) return { ok: true, status: 200, json: async () => [] }
        return { ok: true, status: 200, arrayBuffer: async () => Buffer.from('# Core\n\nBody.\n', 'utf8') }
      }
    })
    assert.ok(fetchedUrls.includes('https://raw.githubusercontent.com/PaeoniaOS/core/release-v2/README.md'))
    assert.ok(fetchedUrls.includes('https://raw.githubusercontent.com/PaeoniaOS/core/release-v2/README.zh-CN.md'))
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }

  // P2-4: <details open>, angle-bracket ref def, single-quoted <img>, and collision-free ref IDs
  const entry = {
    lang: 'en',
    source: { org: 'PaeoniaOS', repo: 'builder', ref: 'main', path: 'docs/GUIDE.md' },
    frontmatter: { title: 'Guide', description: 'Desc' },
    transforms: {}
  }
  const md = [
    '# Guide',
    '',
    '<details open><summary>Expanded Box</summary>',
    'Inside details.',
    '</details>',
    '',
    "<img src='../assets/diagram.png' alt='diag' />",
    '',
    '| Col | Ref |',
    '| :--- | :--- |',
    '| A | [Spec](sub/spec.md) |',
    '',
    '[up-1]: <../schemas/existing.json>',
    ''
  ].join('\n')
  const out = transformUpstreamMarkdown(md, entry)
  assert.match(out, /::: details Expanded Box/)
  assert.match(out, /src='https:\/\/raw\.githubusercontent\.com\/PaeoniaOS\/builder\/main\/assets\/diagram\.png'/)
  assert.match(out, /\[up-1\]: <https:\/\/github\.com\/PaeoniaOS\/builder\/blob\/main\/schemas\/existing\.json>/)
  assert.match(out, /\[Spec\]\[up-2\]/)
  assert.match(out, /\[up-2\]: https:\/\/github\.com\/PaeoniaOS\/builder\/blob\/main\/docs\/sub\/spec\.md/)
})

test('negative: validateUpstreamMarkdown blocks NUL, middle dots, legacy URLs, host paths, unclosed fences, and broken tables', () => {
  assert.throws(() => validateUpstreamMarkdown('', 'empty.md'), /empty_markdown/)
  assert.throws(() => validateUpstreamMarkdown('hi\0world', 'nul.md'), /binary_nul_byte/)
  assert.throws(() => validateUpstreamMarkdown('a\u00b7b', 'dot1.md'), /middle_dot_char/)
  assert.throws(() => validateUpstreamMarkdown('a\u30fbb', 'dot2.md'), /middle_dot_char/)

  const legacyUrl = 'https://paeoniaos.github' + '.io/docs/guide/'
  assert.throws(() => validateUpstreamMarkdown(`Old: ${legacyUrl}\n`, 'legacy.md'), /legacy_docs_url/)

  const hostPath = '/' + 'home' + '/alice/work/file.txt'
  assert.throws(() => validateUpstreamMarkdown(`Path: ${hostPath}\n`, 'host.md'), /host_user_home/)

  assert.throws(() => validateUpstreamMarkdown('# Title\n\n```bash\necho hi\n', 'fence.md'), /unclosed_code_fence/)
  assert.throws(
    () => validateUpstreamMarkdown('# T\n\n| A | B |\n| :--- | :--- |\n| 1 | 2 | 3 |\n', 'tbl1.md'),
    /table_col_mismatch/
  )
  assert.throws(
    () => validateUpstreamMarkdown('# T\n\n| A | B |\n| :--- | :--- |\n| `x|y` | ok |\n', 'tbl2.md'),
    /table_col_mismatch|table_unescaped_pipe_in_code/
  )
  assert.throws(
    () => validateUpstreamMarkdown(`# T\n\n| A | B |\n| :--- | :--- |\n| x | ${'a'.repeat(90)} |\n`, 'tbl3.md', { strictP2: true }),
    /table_p2_wide/
  )
  assert.throws(() => validateUpstreamMarkdown('# T\n\n<script>alert(1)</script>\n', 'xss.md'), /forbidden_html_tag/)
  assert.throws(() => validateUpstreamMarkdown('# T\n\n<style>body{}</style>\n', 'css.md'), /forbidden_html_tag/)
  assert.equal(validateUpstreamMarkdown('# T\n\n```html\n<script>ok()</script>\n```\n', 'code.md').ok, true)
})

test('negative: releases sanitizer rejects illegal apiBase and scrubs hostile release highlights', async () => {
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
})

test('security P1-3A/B: blocks multiline CommonMark backtick bypass, full Vue directives/shorthands, entity-encoded protocols, and parenthesized release tags', () => {
  // Multiline CommonMark code span bypasses must be caught by cross-line stripping
  const multilineImg = '# T\n\n`open\n` <img src="x" onerror="alert(1)"> `\n'
  assert.throws(() => validateUpstreamMarkdown(multilineImg, 'ml-img.md'), /forbidden_event_handler/)

  const multilineVue = '# T\n\n`open\n` <div v-html="payload"></div> `\n'
  assert.throws(() => validateUpstreamMarkdown(multilineVue, 'ml-vue.md'), /forbidden_vue_directive/)

  const multilineScript = '# T\n\n`open\n` <script>alert(1)</script> `\n'
  assert.throws(() => validateUpstreamMarkdown(multilineScript, 'ml-script.md'), /forbidden_html_tag/)

  // All Vue 3 directives & shorthands on allowed HTML tags must be blocked
  for (const vuePayload of [
    '<div v-if="1">x</div>',
    '<div v-for="i in 3">x</div>',
    '<div v-text="secret">x</div>',
    '<div v-model="x"></div>',
    '<a :href="alert(1)">click</a>',
    '<div :title="constructor.constructor(\'return 1\')()">x</div>',
    '<a\n:href="alert(1)">x</a>',
    '<div @[ev]="alert(1)">x</div>',
    '<template #default="slotProps">x</template>',
    '<DeviceHeader\n  :specs="[]"\n/>'
  ]) {
    assert.throws(
      () => validateUpstreamMarkdown(`# T\n\n${vuePayload}\n`, 'vue-dir.md'),
      /forbidden_vue_directive/,
      `expected forbidden_vue_directive for ${vuePayload}`
    )
  }

  // Entity-encoded javascript:, vbscript:, and data:text/html must be blocked
  for (const protoPayload of [
    '<a href="&#106;avascript:alert(1)">x</a>',
    '<a href="&#x6a;avascript:alert(1)">x</a>',
    '<a href="java&tab;script&colon;alert(1)">x</a>',
    '<a href="vbscript:msgbox(1)">x</a>',
    '<a href="data:text/html;base64,PHNjcmlwdD4=">x</a>'
  ]) {
    assert.throws(
      () => validateUpstreamMarkdown(`# T\n\n${protoPayload}\n`, 'proto.md'),
      /forbidden_javascript_url/,
      `expected forbidden_javascript_url for ${protoPayload}`
    )
  }

  // Nit-1: Parenthesized release tag fallback URL must percent-encode ( and )
  const validated = validateReleasesSnapshot(
    {
      schema_version: 1,
      repos: {
        'PaeoniaOS/core': [
          {
            tag_name: 'v1.0(beta)',
            name: 'v1.0(beta)',
            html_url: 'https://evil.example/bad',
            published_at: '2026-12-30T00:00:00Z',
            body: '- Release note'
          }
        ]
      }
    },
    [{ org: 'PaeoniaOS', repo: 'core' }]
  )
  assert.equal(
    validated.repos['PaeoniaOS/core'][0].html_url,
    'https://github.com/PaeoniaOS/core/releases/tag/v1.0%28beta%29'
  )
})

test('security R3: blocks CommonMark Type-6 HTML block & attr-backtick bypasses and multiline/quoted-gt/zero-ws HTML5+Vue vectors', () => {
  const entry = {
    lang: 'en',
    source: { org: 'PaeoniaOS', repo: 'core', ref: 'main', path: 'README.md' },
    frontmatter: { title: 'Core', description: 'Core docs' },
    transforms: {}
  }

  // P1-3A PoC-1: CommonMark Type 6 HTML block with backticks around script/onerror
  for (const raw of [
    '<div>`<script>alert(1)</script>`</div>',
    '<div>`<img src="x" onerror="alert(1)">`</div>'
  ]) {
    assert.throws(() => validateUpstreamMarkdown(`# T\n\n${raw}\n`, 'html-block.md'), /forbidden_/)
    const transformed = transformUpstreamMarkdown(`# T\n\n${raw}\n`, entry)
    assert.doesNotMatch(transformed, /<script>/i)
    if (raw.includes('onerror')) {
      assert.throws(() => validateUpstreamMarkdown(transformed, 'html-block-xf.md'), /forbidden_event_handler/)
    }
  }

  // P1-3A PoC-2: Inline HTML attribute containing a backtick paired with trailing backtick
  const attrBacktick = '<a title="`"><script>alert(1)</script></a>`'
  assert.throws(() => validateUpstreamMarkdown(`# T\n\n${attrBacktick}\n`, 'attr-bt.md'), /forbidden_html_tag/)
  const xfAttrBt = transformUpstreamMarkdown(`# T\n\n${attrBacktick}\n`, entry)
  assert.match(xfAttrBt, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/)

  // P1-3B PoC-1..4: Multiline open tag, quoted '>' in attr, 'attr\n=', 'java\nscript:', zero-ws adjacent attrs
  const vectors = [
    { md: '<a :href="alert(1)"\n>click</a>', expect: /forbidden_vue_directive/ },
    { md: '<a\n  id="x" :href="alert(1)"\n>click</a>', expect: /forbidden_vue_directive/ },
    { md: '<a title="a>b" :href="alert(1)">click</a>', expect: /forbidden_vue_directive/ },
    { md: '<img src="x" onerror\n="alert(1)">', expect: /forbidden_event_handler/ },
    { md: '<div @click\n="alert(1)">x</div>', expect: /forbidden_vue_directive/ },
    { md: '<a href="java\nscript:alert(1)">click</a>', expect: /forbidden_javascript_url/ },
    { md: '<div id="x"@click="alert(1)">x</div>', expect: /forbidden_vue_directive/ },
    { md: '<div id="x":title="alert(1)">x</div>', expect: /forbidden_vue_directive/ },
    { md: '<div id="x"onclick="alert(1)">x</div>', expect: /forbidden_event_handler/ }
  ]
  for (const { md, expect } of vectors) {
    assert.throws(() => validateUpstreamMarkdown(`# T\n\n${md}\n`, 'r3-vec.md'), expect, `raw failed: ${md}`)
    const xf = transformUpstreamMarkdown(`# T\n\n${md}\n`, entry)
    assert.throws(() => validateUpstreamMarkdown(xf, 'r3-xf.md'), expect, `transformed failed: ${md}`)
  }

  // Legitimate HTML with '#' or ':' inside quoted attribute values must NOT false-positive
  const safeHtml = '# T\n\n<a href="https://paeoniaos.com/guide/#sec=1" title="note: ok">link</a>\n'
  assert.equal(validateUpstreamMarkdown(safeHtml, 'safe-html.md').ok, true)
})

test('security R4: blocks CommonMark 6.5/6.6 inline-atom differentials, HTML block types 1-7, and unclosed-quote tag masking', () => {
  const entry = {
    lang: 'en',
    source: { org: 'PaeoniaOS', repo: 'core', ref: 'main', path: 'README.md' },
    frontmatter: { title: 'Core', description: 'Core docs' },
    transforms: {}
  }

  // P1-4A: Over-broad fake tags must NOT eat backticks; comments/PI/decl/CDATA/autolinks MUST consume backticks
  const p14aVectors = [
    { md: '</a `> ` <script>alert(1)</script> `', expect: /forbidden_html_tag/, hasScript: true },
    { md: '<a `> ` <img src="x" onerror="alert(1)"> `', expect: /forbidden_event_handler/, hasScript: false },
    { md: 'x <!-- ` --> <script>alert(1)</script> `', expect: /forbidden_html_tag/, hasScript: true },
    { md: 'x <? ` ?> <script>alert(1)</script> `', expect: /forbidden_html_tag/, hasScript: true },
    { md: 'x <!A ` > <script>alert(1)</script> `', expect: /forbidden_html_tag/, hasScript: true },
    { md: 'x <![CDATA[ ` ]]> <script>alert(1)</script> `', expect: /forbidden_html_tag/, hasScript: true },
    { md: '<https://example.com/`> <img src="x" onerror="alert(1)"> `', expect: /forbidden_event_handler/, hasScript: false }
  ]
  for (const { md, expect, hasScript } of p14aVectors) {
    assert.throws(() => validateUpstreamMarkdown(`# T\n\n${md}\n`, 'r4a.md'), expect, `raw failed: ${md}`)
    const xf = transformUpstreamMarkdown(`# T\n\n${md}\n`, entry)
    if (hasScript) {
      assert.doesNotMatch(xf, /<script>/i, `script survived transform: ${md}`)
    } else {
      assert.throws(() => validateUpstreamMarkdown(xf, 'r4a-xf.md'), expect, `xf failed: ${md}`)
    }
  }

  // P1-4B: CommonMark HTML Block Type 1 (textarea), Type 3-5, and Type 7 (single-line inline open tag)
  const p14bVectors = [
    { md: '<span>\n`<script>alert(1)</script>`\n</span>', expect: /forbidden_html_tag/, mode: 'escaped_script' },
    { md: '<span>\n`<img src="x" onerror="alert(1)">`\n</span>', expect: /forbidden_event_handler/, mode: 'reject_xf' },
    { md: '<textarea>\n`</textarea><img src="x" onerror="alert(1)">`', expect: /forbidden_event_handler/, mode: 'escaped_textarea' },
    { md: '<?xml version="1.0"?>\n`<img src="x" onerror="alert(1)">`', expect: /forbidden_event_handler/, mode: 'reject_xf' }
  ]
  for (const { md, expect, mode } of p14bVectors) {
    assert.throws(() => validateUpstreamMarkdown(`# T\n\n${md}\n`, 'r4b.md'), expect, `raw failed: ${md}`)
    const xf = transformUpstreamMarkdown(`# T\n\n${md}\n`, entry)
    if (mode === 'escaped_script') {
      assert.doesNotMatch(xf, /<script>/i, `script survived transform: ${md}`)
    } else if (mode === 'escaped_textarea') {
      assert.doesNotMatch(xf, /<\/?textarea\b/i, `textarea survived transform: ${md}`)
    } else {
      assert.throws(() => validateUpstreamMarkdown(xf, 'r4b-xf.md'), expect, `xf failed: ${md}`)
    }
  }

  // P1-4C: Malformed unclosed-quote tag before multiline Vue shorthand must NOT mask inner tag
  for (const md of [
    '<a title="x\n<a\n:href="alert(1)"\n>click</a>',
    '<a title="x\n<a\n:href="alert(1)"\n>click</a>">'
  ]) {
    assert.throws(() => validateUpstreamMarkdown(`# T\n\n${md}\n`, 'r4c.md'), /forbidden_vue_directive/, `raw failed: ${md}`)
    const xf = transformUpstreamMarkdown(`# T\n\n${md}\n`, entry)
    assert.throws(() => validateUpstreamMarkdown(xf, 'r4c-xf.md'), /forbidden_vue_directive/, `xf failed: ${md}`)
  }
})

test('security R5: zero backtick-differential fail-closed guard defeats NBSP, control chars, Type 1-5 cross-blank/container HTML blocks, cross-cell tables, and fake fences', () => {
  const entry = {
    lang: 'en',
    source: { org: 'PaeoniaOS', repo: 'core', ref: 'main', path: 'README.md' },
    frontmatter: { title: 'Core', description: 'Core docs' },
    transforms: {}
  }

  // P1-5A: NBSP in autolink/unquoted attr/Type-7 block and ASCII control char in autolink
  const p15a = [
    { md: '<https://example.com/\u00a0`> <script>alert(1)</script> `', expect: /forbidden_html_tag/ },
    { md: '<a title=x\u00a01 href="`"> <script>alert(1)</script> `', expect: /forbidden_html_tag/ },
    { md: '<span title=a\u00a01>\n`<img src="x" onerror="alert(1)">`\n</span>', expect: /forbidden_event_handler/ },
    { md: '<https://example.com/\x07`> ` <script>alert(1)</script> `', expect: /forbidden_control_char/ }
  ]
  for (const { md, expect } of p15a) {
    assert.throws(() => validateUpstreamMarkdown(`# T\n\n${md}\n`, 'r5a.md'), expect, `P1-5A failed: ${md}`)
  }

  // P1-5B: Type 1-5 HTML blocks crossing blank lines & container-prefixed HTML blocks (> and list items)
  const p15b = [
    { md: '<pre>\n\n`<img src="x" onerror="alert(1)">`', expect: /forbidden_event_handler/ },
    { md: '<!--\n\n`--><img src="x" onerror="alert(1)">`', expect: /forbidden_event_handler/ },
    { md: '<textarea>\n\n`</textarea><img src="x" onerror="alert(1)">`', expect: /forbidden_event_handler/ },
    { md: '> <div>\n> `<img src="x" onerror="alert(1)">`\n> </div>', expect: /forbidden_event_handler/ },
    { md: '- <span>\n  `<script>alert(1)</script>`\n  </span>', expect: /forbidden_html_tag/ }
  ]
  for (const { md, expect } of p15b) {
    assert.throws(() => validateUpstreamMarkdown(`# T\n\n${md}\n`, 'r5b.md'), expect, `P1-5B failed: ${md}`)
  }

  // P1-5C: GFM table cross-cell backtick pairing bypasses
  const p15c = [
    {
      md: '| A | B | C |\n| --- | --- | --- |\n| `x | <img src="x" onerror="alert(1)"> | y` |',
      expect: /forbidden_event_handler/
    },
    {
      md: '| A | B |\n| --- | --- |\n| ` | <script>alert(1)</script>` |',
      expect: /forbidden_html_tag/
    }
  ]
  for (const { md, expect } of p15c) {
    assert.throws(() => validateUpstreamMarkdown(`# T\n\n${md}\n`, 'r5c.md'), expect, `P1-5C failed: ${md}`)
    const xf = transformUpstreamMarkdown(`# T\n\n${md}\n`, entry)
    if (md.includes('onerror')) {
      assert.throws(() => validateUpstreamMarkdown(xf, 'r5c-xf.md'), expect)
    } else {
      assert.doesNotMatch(xf, /<script>/i)
    }
  }

  // P1-5D: Fake fenced code blocks (backtick inside backtick info string, 4-space indented ~~~)
  const p15d = [
    '```a`\n<script>alert(1)</script>\n```',
    'para\n    ~~~\n<script>alert(1)</script>\n~~~'
  ]
  for (const md of p15d) {
    assert.throws(() => validateUpstreamMarkdown(`# T\n\n${md}\n`, 'r5d.md'), /forbidden_html_tag/, `P1-5D failed: ${md}`)
    const xf = transformUpstreamMarkdown(`# T\n\n${md}\n`, entry)
    assert.doesNotMatch(xf, /<script>/i)
  }

  // Valid strict top-level fenced code block still allowed
  assert.equal(
    validateUpstreamMarkdown('# T\n\n```html\n<script>ok()</script>\n<img src="x" onerror="ok()">\n```\n', 'ok-fence.md').ok,
    true
  )
})

test('security R6: blocks HTML-block swallowed fences, list fence polarity inversion, HTML5 non-hyphen tag names, and slash-separated base tags', () => {
  // P1-6A: HTML block swallowing fences (Type 2 comment & Type 6 div)
  const htmlBlockCommentFence = [
    '# T',
    '',
    '<!--',
    '```',
    '-->',
    '<script>alert(1)</script>',
    '<img src="x" onerror="alert(1)">',
    '```',
    ''
  ].join('\n')
  assert.throws(() => validateUpstreamMarkdown(htmlBlockCommentFence, 'p16a-comment.md'), /forbidden_html_tag/)

  const htmlBlockDivFence = [
    '# T',
    '',
    '<div>',
    '```',
    '<img src="x" onerror="alert(1)">',
    '<div @click="alert(1)">x</div>',
    '```',
    '</div>',
    ''
  ].join('\n')
  assert.throws(() => validateUpstreamMarkdown(htmlBlockDivFence, 'p16a-div.md'), /forbidden_event_handler/)

  // P1-6B: List-embedded fenced code polarity inversion (2-space indented closing fence must NOT open inCode)
  const listInversion = [
    '# T',
    '',
    '- ```',
    '  a',
    '  ```',
    '<script>alert(1)</script>',
    '- ```',
    '  b',
    '  ```',
    ''
  ].join('\n')
  assert.throws(() => validateUpstreamMarkdown(listInversion, 'p16b-list.md'), /forbidden_html_tag/)

  // P1-6C: HTML5/Vue-3 non-hyphen tag names (underscore/dot) carrying :is / :title bindings
  for (const tagPayload of [
    '<div>\n<a_b :is="constructor.constructor(\'alert(1)\')()">x</a_b>\n</div>',
    '<div>\n<a.b :title="alert(1)">x</a.b>\n</div>',
    '<div>\n<a_b/id="x" :href="alert(1)">x</a_b>\n</div>'
  ]) {
    assert.throws(() => validateUpstreamMarkdown(`# T\n\n${tagPayload}\n`, 'p16c.md'), /forbidden_vue_directive/)
  }

  // P1-6D: Slash-separated <base/href="..."> must be rejected while bare <base> git placeholder remains allowed
  assert.throws(
    () => validateUpstreamMarkdown('# T\n\n<div>\n<base/href="https://evil.example/">\n</div>\n', 'p16d.md'),
    /forbidden_html_tag/
  )
  assert.equal(validateUpstreamMarkdown('# T\n\nFallback `origin/<base>..HEAD`.\n', 'p16d-ok.md').ok, true)
})

test('security R7: blocks indented closing fence fail-open, Type 6/7 table/heading/NBSP escapes, bare CR fence split, and dynamic v-on args', () => {
  // P1-7A: 1-3 space indented closing fence closes top-level fence in CommonMark; subsequent payload must NOT be skipped
  const indentedClose = '# T\n\n```\nsafe\n   ```\n<script>alert(1)</script>\n<img src="x" onerror="alert(1)">\n```\n'
  assert.throws(() => validateUpstreamMarkdown(indentedClose, 'p17a.md'), /forbidden_html_tag/)

  // P1-7B(a): Type 6 HTML block containing table before fence must NOT reset HTML block state
  const type6TableFence = '# T\n\n<div>\n| a | b |\n| --- | --- |\n```\n<script>alert(1)</script>\n```\n</div>\n'
  assert.throws(() => validateUpstreamMarkdown(type6TableFence, 'p17b-a.md'), /forbidden_html_tag/)

  // P1-7B(b): Type 7 HTML block directly after ATX heading without blank line
  const headingType7 = '# T\n<span id="x">\n```\n<script>alert(1)</script>\n```\n</span>\n'
  assert.throws(() => validateUpstreamMarkdown(headingType7, 'p17b-b.md'), /forbidden_html_tag/)

  // P1-7B(c): NBSP pseudo-blank line and NBSP trailing whitespace on Type 7 tag
  const nbspBlank = '# T\n\n<div>\n\u00a0\n```\n<script>alert(1)</script>\n```\n</div>\n'
  assert.throws(() => validateUpstreamMarkdown(nbspBlank, 'p17b-c1.md'), /forbidden_html_tag/)
  const nbspType7 = '# T\n\n<span>\u00a0\n```\n<script>alert(1)</script>\n```\n</span>\n'
  assert.throws(() => validateUpstreamMarkdown(nbspType7, 'p17b-c2.md'), /forbidden_html_tag/)

  // P1-7C: Bare CR line ending splitting closing fence from payload
  const bareCr = '# T\n\n```\nsafe\n```\r<script>alert(1)</script>\n```\n'
  assert.throws(() => validateUpstreamMarkdown(bareCr, 'p17c.md'), /forbidden_control_char/)

  // Nit: Dynamic Vue directive arguments (v-on:[a+b])
  assert.throws(
    () => validateUpstreamMarkdown('# T\n\n<div><button v-on:[a+b]="alert(1)">go</button></div>\n', 'p17-nit.md'),
    /forbidden_vue_directive/
  )
})
