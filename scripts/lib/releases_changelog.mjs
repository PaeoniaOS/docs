// SPDX-License-Identifier: Apache-2.0
/**
 * GitHub Releases aggregator and bilingual changelog renderer for PaeoniaOS/docs.
 *
 * Three-tier source priority:
 *   1. Explicit --releases-file / PAEONIA_RELEASES_FILE (symlink-guarded regular file)
 *   2. Live GitHub REST API fetch (https:// only, optional Bearer GITHUB_TOKEN)
 *      persisted to .cache/ssot/releases.json after validation
 *   3. Offline cache fallback (.cache/ssot/releases.json), or explicit empty baseline
 *      in non-strict mode (fail-closed in strict mode)
 */

import path from 'node:path'
import { readBufferSafe, readCacheBuffer } from './fs_safe.mjs'
import {
  FORBIDDEN_CONTENT_RE,
  HOST_USER_HOME_RE,
  LEGACY_DOCS_ANY_RE,
  MACOS_USER_HOME_RE,
  TRUSTED_GITHUB_API_HOSTS,
  isPrivateRepoUrl,
  isTrustedGithubTokenHost,
  redactPrivateRepoUrls,
  safeDecodeIterative,
  stripNestedHtmlTags,
  validateApiBase
} from './markdown_security.mjs'
import { MIDDLE_DOT_RE, parseJsonBuffer } from './ssot_validators.mjs'
import { validateRepoIdentity } from './upstream_validator.mjs'

export const DEFAULT_GITHUB_API_BASE = 'https://api.github.com'
export const RELEASES_CACHE_KEY = 'releases.json'

const CTRL_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g
const HOST_HOME_RE = new RegExp(HOST_USER_HOME_RE.source, 'g')
const MACOS_HOME_RE = new RegExp(MACOS_USER_HOME_RE.source, 'g')
const FORBIDDEN_TOKEN_RE = new RegExp(FORBIDDEN_CONTENT_RE.source, 'gi')
const TABLE_SEP_RE = /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/
const UNSAFE_HTML_URL_CHARS_RE = /[\s\x00-\x1f\x7f()<>\\]|[\u00b7\u30fb]/

function yamlQuote(str) {
  const clean = String(str ?? '').replace(/\r?\n/g, ' ').trim()
  if (/[:#"'[\]{},&*?|>!%@`]|^\s|\s$/.test(clean)) return JSON.stringify(clean)
  return clean
}

function validateSafeReleaseHtmlUrl(rawUrl, org, repo, fallbackUrl) {
  const candidate = String(rawUrl || '').trim()
  if (!candidate || UNSAFE_HTML_URL_CHARS_RE.test(candidate)) return fallbackUrl
  let parsed
  try {
    parsed = new URL(candidate)
  } catch {
    return fallbackUrl
  }
  if (
    parsed.protocol !== 'https:' ||
    parsed.hostname.toLowerCase() !== 'github.com' ||
    parsed.port ||
    parsed.username ||
    parsed.password
  ) {
    return fallbackUrl
  }
  const afterScheme = candidate.slice(candidate.indexOf('://') + 3)
  const slashIdx = afterScheme.indexOf('/')
  const rawPath = slashIdx >= 0 ? afterScheme.slice(slashIdx).split(/[?#]/)[0] : ''
  const decodedPath = safeDecodeIterative(parsed.pathname)
  const requiredPrefix = `/${org}/${repo}/releases/`
  if (
    rawPath.split('/').includes('..') ||
    decodedPath.split('/').includes('..') ||
    /[\x00-\x1f\x7f]/.test(decodedPath) ||
    !parsed.pathname.startsWith(requiredPrefix) ||
    !decodedPath.startsWith(requiredPrefix) ||
    isPrivateRepoUrl(candidate)
  ) {
    return fallbackUrl
  }
  return candidate
}

function normalizeReleaseItem(raw, org, repo) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  if (raw.draft === true) return null
  const tagName = String(raw.tag_name || '').trim()
  if (!tagName) return null
  const name = String(raw.name || tagName).trim()
  const publishedAt = String(raw.published_at || raw.created_at || '').trim()
  const encodedTag = encodeURIComponent(tagName).replace(/[()]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
  const fallbackUrl = `https://github.com/${org}/${repo}/releases/tag/${encodedTag}`
  const safeUrl = validateSafeReleaseHtmlUrl(raw.html_url, org, repo, fallbackUrl)
  return {
    org,
    repo,
    slug: `${org}/${repo}`,
    tag_name: tagName,
    name,
    html_url: safeUrl,
    published_at: publishedAt,
    prerelease: Boolean(raw.prerelease),
    body: typeof raw.body === 'string' ? raw.body : ''
  }
}

export function validateReleasesSnapshot(rawData, expectedRepos) {
  if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
    throw new Error('releases_snapshot_not_object')
  }
  if (rawData.schema_version !== 1 || !rawData.repos || typeof rawData.repos !== 'object' || Array.isArray(rawData.repos)) {
    throw new Error('releases_snapshot_bad_schema')
  }
  const normalizedRepos = {}
  for (const { org, repo } of expectedRepos) {
    validateRepoIdentity(org, repo, 'releases_snapshot')
    const slug = `${org}/${repo}`
    const items = rawData.repos[slug]
    if (items === undefined) {
      normalizedRepos[slug] = []
      continue
    }
    if (!Array.isArray(items)) throw new Error(`releases_snapshot_bad_repo_list:${slug}`)
    const cleanItems = []
    for (const item of items) {
      const norm = normalizeReleaseItem(item, org, repo)
      if (norm) cleanItems.push(norm)
    }
    normalizedRepos[slug] = cleanItems
  }
  return {
    schema_version: 1,
    fetched_at: typeof rawData.fetched_at === 'string' ? rawData.fetched_at : '',
    repos: normalizedRepos
  }
}

export function sanitizeReleaseTextLine(rawLine) {
  let out = String(rawLine ?? '')
    .replace(/[\r\n\u2028\u2029]+/g, ' ')
    .replace(CTRL_RE, '')
    .trim()
  if (!out) return ''
  out = stripNestedHtmlTags(out)
  out = out.replace(new RegExp(MIDDLE_DOT_RE.source, 'g'), ' / ')
  out = out.replace(LEGACY_DOCS_ANY_RE, 'https://paeoniaos.com/')
  out = out.replace(HOST_HOME_RE, '/home/user/')
  out = out.replace(MACOS_HOME_RE, '/Users/user/')
  out = out.replace(/(!?)\[([^\]]*)\]\(([^)]*)\)/g, (_m, bang, label, rawTarget) => {
    const href = String(rawTarget || '').trim().split(/\s+/)[0].replace(/^<|>$/g, '')
    const cleanLabel = String(label || '').replace(/`/g, '').trim()
    if (!/^https?:\/\//i.test(href) || /[\s\x00-\x1f\x7f<>\\]/.test(href)) {
      return cleanLabel
    }
    if (isPrivateRepoUrl(href)) return cleanLabel ? `\`${cleanLabel}\`` : '`[private-repo]`'
    return `${bang}[${label}](${href})`
  })
  out = redactPrivateRepoUrls(out)
  out = out.replace(/\bjavascript\s*:/gi, '[blocked]:')
  out = out.replace(FORBIDDEN_TOKEN_RE, '[redacted]')
  out = out.replace(/\b(on[a-z]+)\s*=/gi, '`$1=`')
  out = out.replace(/\b(v-(?:html|on|bind))\b/gi, '`$1`')
  out = out.replace(/(^|\s)(@[a-zA-Z0-9_.-]+)\s*=/g, '$1`$2=`')
  out = out.replace(/\{\{/g, '&#123;&#123;').replace(/\}\}/g, '&#125;&#125;')
  out = out.replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return out.replace(/\s{2,}/g, ' ').trim()
}

function sanitizeReleaseTableCode(raw) {
  const clean = sanitizeReleaseTextLine(raw)
    .replace(/[`[\]\r\n]/g, '')
    .replace(/\\*\|/g, '\\|')
    .trim()
  return clean || 'release'
}

function sanitizeReleaseTableCell(raw) {
  return sanitizeReleaseTextLine(raw)
    .replace(/[`\r\n]/g, '')
    .replace(/\\*\|/g, '\\|')
    .trim()
}

function sanitizeReleaseHeadingTag(raw) {
  const clean = sanitizeReleaseTextLine(raw).replace(/[`[\]\r\n]/g, '').trim()
  return clean || 'release'
}

export function extractSanitizedHighlights(body, maxBullets = 5) {
  const cleanBody = String(body ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/<\s*(script|style|iframe|object|embed|svg|form|meta|base)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
  const lines = cleanBody.split('\n')

  let inHighlights = false
  let foundHighlightsSection = false
  const highlightLines = []
  const fallbackLines = []
  let inCode = false

  for (const raw of lines) {
    if (/^\s*(`{3,}|~{3,})/.test(raw)) {
      inCode = !inCode
      continue
    }
    if (inCode) continue
    const trimmed = raw.trim()
    if (!trimmed || TABLE_SEP_RE.test(trimmed)) continue

    const heading = trimmed.match(/^#{1,6}\s+(.+)$/)
    if (heading) {
      const hTitle = heading[1].trim().toLowerCase()
      if (hTitle.includes('highlight') || hTitle.includes('更新') || hTitle.includes('变更') || hTitle.includes('亮点')) {
        inHighlights = true
        foundHighlightsSection = true
      } else {
        inHighlights = false
      }
      continue
    }

    const normalized = trimmed.startsWith('|')
      ? trimmed
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim())
          .filter(Boolean)
          .join(' - ')
      : trimmed.replace(/^[-*+]\s+/, '')

    const safe = sanitizeReleaseTextLine(normalized)
    if (!safe) continue
    if (inHighlights) highlightLines.push(safe)
    else fallbackLines.push(safe)
  }

  const chosen = foundHighlightsSection && highlightLines.length > 0 ? highlightLines : fallbackLines
  return chosen.slice(0, maxBullets)
}

async function fetchLiveReleases(repos, perPage, apiBase, githubToken, fetchImpl) {
  const cleanBase = validateApiBase(apiBase, { allowLoopback: fetchImpl !== globalThis.fetch })
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'PaeoniaOS-Docs-SSOT-Sync'
  }
  const cleanToken = String(githubToken || '').trim()
  if (cleanToken && isTrustedGithubTokenHost(cleanBase, TRUSTED_GITHUB_API_HOSTS)) {
    headers.Authorization = `Bearer ${cleanToken}`
  }

  const repoMap = {}
  for (const { org, repo } of repos) {
    validateRepoIdentity(org, repo, 'releases_api')
    const slug = `${org}/${repo}`
    const url = `${cleanBase}/repos/${org}/${repo}/releases?per_page=${perPage}`
    const resp = await fetchImpl(url, { headers, signal: AbortSignal.timeout(15000) })
    if (!resp || !resp.ok) {
      throw new Error(`releases_api_http_${resp ? resp.status : 'no_response'}:${slug}`)
    }
    const items = await resp.json()
    if (!Array.isArray(items)) {
      throw new Error(`releases_api_not_array:${slug}`)
    }
    repoMap[slug] = items
      .map((item) => normalizeReleaseItem(item, org, repo))
      .filter(Boolean)
  }
  return {
    schema_version: 1,
    fetched_at: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    repos: repoMap
  }
}

export async function loadReleasesSnapshot({
  repos,
  perPage = 10,
  releasesFile = '',
  cacheDir = '',
  offline = false,
  strict = false,
  apiBase = DEFAULT_GITHUB_API_BASE,
  githubToken = '',
  fetchImpl = globalThis.fetch
} = {}) {
  if (releasesFile) {
    const resolved = path.resolve(releasesFile)
    const buf = readBufferSafe(resolved)
    const { data } = parseJsonBuffer(buf, resolved)
    return {
      snapshot: validateReleasesSnapshot(data, repos),
      source: 'file',
      cachePayload: null
    }
  }

  let remoteErr = null
  if (!offline) {
    try {
      const live = await fetchLiveReleases(repos, perPage, apiBase, githubToken, fetchImpl)
      const validated = validateReleasesSnapshot(live, repos)
      const cachePayload = Buffer.from(`${JSON.stringify(validated, null, 2)}\n`, 'utf8')
      return { snapshot: validated, source: 'remote', cachePayload }
    } catch (err) {
      remoteErr = err
    }
  }

  if (cacheDir) {
    try {
      const cachedBuf = readCacheBuffer(cacheDir, RELEASES_CACHE_KEY)
      const { data } = parseJsonBuffer(cachedBuf, RELEASES_CACHE_KEY)
      return {
        snapshot: validateReleasesSnapshot(data, repos),
        source: 'cache',
        cachePayload: null
      }
    } catch (cacheErr) {
      if (strict) {
        const reason = remoteErr
          ? `remote=${remoteErr.message}; cache=${cacheErr.message}`
          : `cache=${cacheErr.message}`
        throw new Error(`releases_source_unavailable:${reason}`)
      }
    }
  } else if (strict) {
    throw new Error(`releases_source_unavailable:${remoteErr ? remoteErr.message : 'offline_without_cache'}`)
  }

  const emptyRepos = {}
  for (const { org, repo } of repos) emptyRepos[`${org}/${repo}`] = []
  return {
    snapshot: { schema_version: 1, fetched_at: '', repos: emptyRepos, emptyBaseline: true },
    source: 'empty-fallback',
    cachePayload: null
  }
}

function formatIsoDate(iso) {
  const m = String(iso || '').match(/^(\d{4}-\d{2}-\d{2})/)
  return m ? m[1] : '-'
}

export function renderReleasesChangelog(snapshot, entry) {
  const isZh = entry.lang === 'zh'
  const repos = entry.source.repos
  const refDefs = []
  const allReleases = []

  const parts = [
    '---',
    `title: ${yamlQuote(entry.frontmatter.title)}`,
    `description: ${yamlQuote(entry.frontmatter.description)}`,
    '---',
    '',
    `# ${entry.frontmatter.title}`,
    '',
    isZh
      ? `> [!TIP]\n> 本页在构建期由 GitHub Releases API 自动聚合双组织 **${repos.length} 座公开仓库**的发布基线，所有公开仓与 Releases 均保持零闭源固件托管。`
      : `> [!TIP]\n> Auto-aggregated at build time from GitHub Releases across all **${repos.length} public dual-org repositories**. Zero proprietary binaries are hosted in Git or GitHub Releases.`
  ]

  if (snapshot.emptyBaseline) {
    parts.push(
      '',
      isZh
        ? '> [!WARNING]\n> 当前为离线无缓存空基线模式，尚未拉取远端 GitHub Releases 数据。请联网执行 `npm run sync:ssot` 或通过 `--releases-file` 提供离线快照。'
        : '> [!WARNING]\n> Rendered in offline empty-baseline mode with no cached GitHub Releases snapshot yet. Run `npm run sync:ssot` online or pass `--releases-file` to populate release entries.'
    )
  }

  parts.push(
    '',
    isZh ? '## 公开仓库发布基线' : '## Public Repository Baseline',
    '',
    isZh ? '| 仓库 | 最新版本 | 发布日期 | 状态 |' : '| Repository | Latest Tag | Date | Channel |',
    '| :--- | :---: | :---: | :--- |'
  )

  for (let i = 0; i < repos.length; i += 1) {
    const { org, repo } = repos[i]
    const slug = `${org}/${repo}`
    const repoRef = `repo-${i + 1}`
    refDefs.push(`[${repoRef}]: https://github.com/${slug}`)
    const items = (snapshot.repos[slug] || []).slice().sort((a, b) => {
      return String(b.published_at).localeCompare(String(a.published_at)) || String(b.tag_name).localeCompare(String(a.tag_name))
    })
    for (const rel of items) allReleases.push(rel)

    const latest = items[0] || null
    if (!latest) {
      const ch = isZh ? '跟踪 `main`' : 'Tracking `main`'
      parts.push(`| [\`${slug}\`][${repoRef}] | \`main\` | - | ${ch} |`)
      continue
    }
    const tagRef = `tag-${i + 1}`
    refDefs.push(`[${tagRef}]: ${latest.html_url}`)
    const tagLabel = sanitizeReleaseTableCode(latest.tag_name)
    const dateStr = sanitizeReleaseTableCode(formatIsoDate(latest.published_at))
    const channel = sanitizeReleaseTableCell(
      latest.prerelease ? (isZh ? '预发布' : 'Prerelease') : isZh ? '正式版' : 'Release'
    )
    parts.push(`| [\`${slug}\`][${repoRef}] | [\`${tagLabel}\`][${tagRef}] | \`${dateStr}\` | ${channel} |`)
  }

  allReleases.sort((a, b) => {
    const dateCmp = String(b.published_at).localeCompare(String(a.published_at))
    if (dateCmp !== 0) return dateCmp
    const slugCmp = a.slug.localeCompare(b.slug)
    if (slugCmp !== 0) return slugCmp
    return b.tag_name.localeCompare(a.tag_name)
  })

  parts.push('', isZh ? '## 发布时间线' : '## Release Timeline')
  if (allReleases.length === 0) {
    parts.push(
      '',
      isZh ? '当前快照中尚无已发布的 GitHub Release 记录。' : 'No published GitHub Releases found in the active snapshot.'
    )
  } else {
    for (const rel of allReleases) {
      const safeTag = sanitizeReleaseHeadingTag(rel.tag_name)
      const dateStr = formatIsoDate(rel.published_at)
      const kindLabel = rel.prerelease ? (isZh ? '预发布' : 'Prerelease') : isZh ? '正式版' : 'Release'
      parts.push('', `### \`${rel.slug}\` \`${safeTag}\` (${dateStr})`)
      parts.push(
        '',
        isZh
          ? `- **发布链接**：[${rel.slug} ${safeTag}](${rel.html_url})（${kindLabel}）`
          : `- **Release**: [${rel.slug} ${safeTag}](${rel.html_url}) (${kindLabel})`
      )
      for (const bullet of extractSanitizedHighlights(rel.body)) {
        parts.push(`- ${bullet}`)
      }
    }
  }

  if (refDefs.length > 0) parts.push('', refDefs.join('\n'))
  return `${parts.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`
}
