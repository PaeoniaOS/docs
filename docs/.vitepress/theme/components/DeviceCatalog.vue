<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import rawCatalog from '../../generated/devices.json'

interface ExternalUpstream {
  org: string
  repo: string
  url: string
  ref?: string
  notes?: string
}

interface CatalogDevice {
  id: string
  codename: string
  model: string
  model_zh: string
  soc_label: string
  maintained?: boolean
  stage_short: string
  stage_short_zh: string
  bsp_repo?: string
  bsp_visibility?: string
  overlay_repo?: string
  doc_slug?: string
  notes?: string
  notes_zh?: string
  external_upstream?: ExternalUpstream
}

interface CatalogCandidate {
  codename: string
  model: string
  model_zh: string
  soc_label: string
  status: string
  status_zh: string
}

interface CatalogPool {
  id: string
  repo: string
  visibility: string
  license: string
  status: string
  status_zh: string
  scope: string
  scope_zh: string
}

interface CatalogData {
  socs: unknown[]
  devices: CatalogDevice[]
  candidates?: CatalogCandidate[]
  shared_pools?: CatalogPool[]
}

const PRIVATE_REPO_URL_RE =
  /https?:\/\/(?:www\.)?(?:github\.com|raw\.githubusercontent\.com)\/(?:PaeoniaOS|PaeoniaOS-Devices)\/(?:qualcomm-common|[A-Za-z0-9._-]+-(?:overlay|firmware|dev|private)|qualcomm-sm\d+|qualcomm-sdm\d+|mediatek-mt\d+|apple-a9-)/i

const catalog = rawCatalog as unknown as CatalogData
const { lang } = useData()
const isZh = computed(() => lang.value.toLowerCase().startsWith('zh'))

const socCount = catalog.socs.length
const deviceCount = catalog.devices.length
const maintainedDevices = catalog.devices.filter((d) => d.maintained)
const incubatingDevices = catalog.devices.filter((d) => !d.maintained)
const notedDevices = incubatingDevices.filter((d) => Boolean(d.notes || d.notes_zh))
const candidates = catalog.candidates || []
const sharedPools = catalog.shared_pools || []

function deviceRoute(slug?: string): string {
  const prefix = isZh.value ? '/zh' : ''
  return withBase(slug ? `${prefix}/devices/${slug}` : `${prefix}/devices/`)
}

function shortRepoName(repo?: string): string {
  return (repo || '').split('/').pop() || ''
}

function privateGlobName(repo?: string): string {
  const name = shortRepoName(repo)
  return name ? name.replace(/-bsp$/, '-*') : 'PaeoniaOS-Devices/*'
}

function isSafePublicUrl(url?: string): boolean {
  if (!url || !/^https:\/\/[A-Za-z0-9.-]+\/\S+$/.test(url)) return false
  return !PRIVATE_REPO_URL_RE.test(url)
}

function isPublicBsp(dev: CatalogDevice): boolean {
  return dev.bsp_visibility === 'public' && Boolean(dev.bsp_repo) && isSafePublicUrl(`https://github.com/${dev.bsp_repo}`)
}

function hasPublicExternal(dev: CatalogDevice): boolean {
  return Boolean(dev.external_upstream && isSafePublicUrl(dev.external_upstream.url))
}
</script>

<template>
  <div class="device-catalog-root">
    <p class="catalog-lead">
      <template v-if="isZh">
        当前从权威台账同步跟踪 <strong>{{ socCount }} 个芯片平台、{{ deviceCount }} 台确认设备</strong>，与
        <a href="https://github.com/PaeoniaOS/PaeoniaOS/blob/main/manifests/devices.toml" target="_blank" rel="noopener noreferrer"><code>manifests/devices.toml</code></a>
        及
        <a href="https://github.com/PaeoniaOS/devices/blob/main/PORTING-MATRIX.zh-CN.md" target="_blank" rel="noopener noreferrer"><code>PORTING-MATRIX.zh-CN.md</code></a>
        保持单源一致。私有孵化仓与固件仓一律以行内代码标注，零外网 404 链接。
      </template>
      <template v-else>
        Synchronized from the authoritative catalog across <strong>{{ socCount }} SoCs and {{ deviceCount }} confirmed devices</strong>, aligned with
        <a href="https://github.com/PaeoniaOS/PaeoniaOS/blob/main/manifests/devices.toml" target="_blank" rel="noopener noreferrer"><code>manifests/devices.toml</code></a>
        and
        <a href="https://github.com/PaeoniaOS/devices/blob/main/PORTING-MATRIX.md" target="_blank" rel="noopener noreferrer"><code>PORTING-MATRIX.md</code></a>.
        Private incubation and firmware repositories are shown in inline code only (zero public 404 links).
      </template>
    </p>

    <h2>{{ isZh ? '主力实机维护' : 'Actively Maintained Hardware' }}</h2>
    <p>
      {{
        isZh
          ? '已发布公开 BSP/内核仓并具备实机验证档案的机型：'
          : 'Devices with published public BSP/kernel trees and verified real-hardware profiles:'
      }}
    </p>
    <div class="paeonia-table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ isZh ? '机型（代号）' : 'Device (Codename)' }}</th>
            <th>{{ isZh ? '芯片平台' : 'SoC' }}</th>
            <th>{{ isZh ? '阶段' : 'Stage' }}</th>
            <th>{{ isZh ? '设备页' : 'Profile' }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="dev in maintainedDevices" :key="dev.id">
            <td>
              {{ isZh ? dev.model_zh : dev.model }}
              <template v-if="isZh">（<code>{{ dev.codename }}</code>）</template>
              <template v-else> (<code>{{ dev.codename }}</code>)</template>
            </td>
            <td><code>{{ dev.soc_label }}</code></td>
            <td><code>{{ isZh ? dev.stage_short_zh : dev.stage_short }}</code></td>
            <td>
              <a v-if="dev.doc_slug" :href="deviceRoute(dev.doc_slug)">{{ dev.codename }}</a>
              <code v-else>{{ dev.id }}</code>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2>{{ isZh ? '社区与孵化设备' : 'Community & Incubating Devices' }}</h2>
    <p>
      {{
        isZh
          ? '按 2+2 结构孵化中、待零二进制干净导出后转公的机型（私有仓不放外链）：'
          : 'Devices currently incubating under the 2+2 repository layout before clean-history public graduation:'
      }}
    </p>
    <div class="paeonia-table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ isZh ? '机型（代号）' : 'Device (Codename)' }}</th>
            <th>{{ isZh ? '芯片平台' : 'SoC' }}</th>
            <th>{{ isZh ? '阶段' : 'Stage' }}</th>
            <th>{{ isZh ? '源码位置' : 'Sources' }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="dev in incubatingDevices" :key="dev.id">
            <td>
              {{ isZh ? dev.model_zh : dev.model }}
              <template v-if="isZh">（<code>{{ dev.codename }}</code>）</template>
              <template v-else> (<code>{{ dev.codename }}</code>)</template>
            </td>
            <td><code>{{ dev.soc_label }}</code></td>
            <td><code>{{ isZh ? dev.stage_short_zh : dev.stage_short }}</code></td>
            <td>
              <a
                v-if="isPublicBsp(dev)"
                :href="`https://github.com/${dev.bsp_repo}`"
                target="_blank"
                rel="noopener noreferrer"
              >{{ shortRepoName(dev.bsp_repo) }}</a>
              <code v-else>{{ privateGlobName(dev.bsp_repo) }}</code>
              <template v-if="isPublicBsp(dev) && dev.overlay_repo">
                {{ isZh ? '、' : ', ' }}<code>{{ shortRepoName(dev.overlay_repo) }}</code>
              </template>
              <template v-if="dev.external_upstream">
                {{ isZh ? '、' : ', ' }}
                <a
                  v-if="hasPublicExternal(dev)"
                  :href="dev.external_upstream.url"
                  target="_blank"
                  rel="noopener noreferrer"
                >{{ dev.external_upstream.org }}/{{ dev.external_upstream.repo }}</a>
                <code v-else>{{ dev.external_upstream.org }}/{{ dev.external_upstream.repo }}</code>
              </template>
              <template v-if="dev.notes || dev.notes_zh">
                {{ isZh ? '，' : ', ' }}<a :href="`#note-${dev.codename}`">{{ isZh ? '注' : 'note' }}</a>
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2 v-if="notedDevices.length > 0">{{ isZh ? '说明（Notes）' : 'Notes' }}</h2>
    <ul v-if="notedDevices.length > 0">
      <li v-for="dev in notedDevices" :id="`note-${dev.codename}`" :key="`note-${dev.id}`">
        <strong>
          <code>{{ dev.id }}</code>
          <template v-if="isZh">（{{ dev.model_zh }}）</template>
          <template v-else> ({{ dev.model }})</template>
        </strong>{{ isZh ? '：' : ': ' }}{{ isZh ? dev.notes_zh || dev.notes : dev.notes }}
      </li>
    </ul>

    <template v-if="candidates.length > 0">
      <h2>{{ isZh ? '候选设备' : 'Candidate Devices' }}</h2>
      <div class="paeonia-table-wrap">
        <table>
          <thead>
            <tr>
              <th>{{ isZh ? '机型（代号）' : 'Device (Codename)' }}</th>
              <th>{{ isZh ? '芯片平台' : 'SoC' }}</th>
              <th>{{ isZh ? '当前状态' : 'Status' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="cand in candidates" :key="cand.codename">
              <td>
                {{ isZh ? cand.model_zh : cand.model }}
                <template v-if="isZh">（<code>{{ cand.codename }}</code>）</template>
                <template v-else> (<code>{{ cand.codename }}</code>)</template>
              </td>
              <td><code>{{ cand.soc_label }}</code></td>
              <td>{{ isZh ? cand.status_zh : cand.status }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <template v-if="sharedPools.length > 0">
      <h2>{{ isZh ? '共享复用池' : 'Shared Pools' }}</h2>
      <div class="paeonia-table-wrap">
        <table>
          <thead>
            <tr>
              <th>{{ isZh ? '仓库' : 'Repository' }}</th>
              <th>{{ isZh ? '可见性' : 'Visibility' }}</th>
              <th>{{ isZh ? '状态' : 'Status' }}</th>
              <th>{{ isZh ? '范围' : 'Scope' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="pool in sharedPools" :key="pool.id">
              <td>
                <a
                  v-if="pool.visibility === 'public' && isSafePublicUrl(`https://github.com/${pool.repo}`)"
                  :href="`https://github.com/${pool.repo}`"
                  target="_blank"
                  rel="noopener noreferrer"
                ><code>{{ pool.repo }}</code></a>
                <code v-else>{{ pool.repo }}</code>
              </td>
              <td><code>{{ pool.visibility }}</code></td>
              <td>{{ isZh ? pool.status_zh : pool.status }}</td>
              <td>{{ isZh ? pool.scope_zh : pool.scope }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<style scoped>
.catalog-lead {
  margin-bottom: 18px;
}
</style>
