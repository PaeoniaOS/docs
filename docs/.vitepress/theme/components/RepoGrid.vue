<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import StageBadge from './StageBadge.vue'
import rawCatalog from '../../generated/devices.json'

type LicenseBadgeType = 'apache' | 'mit' | 'gpl' | 'cc' | 'multi'

interface RawRepoEntry {
  org: string
  name: string
  license: string
  license_type: string
  description: string
  description_zh: string
}

interface RepoItem {
  org: string
  name: string
  licenseType: LicenseBadgeType
  licenseText: string
  enDesc: string
  zhDesc: string
}

interface CatalogData {
  ecosystem: {
    core_repos: RawRepoEntry[]
    device_org_meta: RawRepoEntry
    silicon_public_repos: RawRepoEntry[]
  }
  socs: unknown[]
  devices: unknown[]
}

const props = defineProps<{
  scope?: 'all' | 'core' | 'devices'
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.toLowerCase().startsWith('zh'))

function toLicenseType(raw: string): LicenseBadgeType {
  if (raw === 'apache' || raw === 'mit' || raw === 'gpl' || raw === 'cc' || raw === 'multi') {
    return raw
  }
  return 'apache'
}

function mapRepo(entry: RawRepoEntry): RepoItem {
  return {
    org: entry.org,
    name: entry.name,
    licenseType: toLicenseType(entry.license_type),
    licenseText: entry.license,
    enDesc: entry.description,
    zhDesc: entry.description_zh || entry.description
  }
}

const catalog = rawCatalog as unknown as CatalogData
const coreRepos: RepoItem[] = catalog.ecosystem.core_repos.map(mapRepo)
const deviceOrgMeta: RepoItem = mapRepo(catalog.ecosystem.device_org_meta)
const siliconRepos: RepoItem[] = catalog.ecosystem.silicon_public_repos.map(mapRepo)
const devicePublicCount = 1 + siliconRepos.length
const socCount = catalog.socs.length
const deviceCount = catalog.devices.length

const showCore = computed(() => !props.scope || props.scope === 'all' || props.scope === 'core')
const showDevices = computed(() => !props.scope || props.scope === 'all' || props.scope === 'devices')
</script>

<template>
  <div class="repo-groups">
    <div v-if="showCore" class="repo-group">
      <div class="repo-group-head">
        <img :src="withBase('/icons/plugin-cube.svg')" alt="" class="repo-group-icon" />
        <a href="https://github.com/PaeoniaOS" target="_blank" rel="noopener noreferrer" class="repo-org-link">
          PaeoniaOS
        </a>
        <span class="repo-group-meta">
          {{
            isZh
              ? `核心适配、工具链与共享驱动池（${coreRepos.length} 座公开仓，非独立 OS）`
              : `Core Adaptation, Tooling & Shared Driver Pools (${coreRepos.length} Public Repos, Not a Standalone OS)`
          }}
        </span>
      </div>
      <div class="paeonia-grid-3">
        <a
          v-for="r in coreRepos"
          :key="r.name"
          :href="`https://github.com/${r.org}/${r.name}`"
          target="_blank"
          rel="noopener noreferrer"
          class="paeonia-card paeonia-card-link repo-card"
        >
          <div class="repo-card-top">
            <span class="repo-name">{{ r.name }}</span>
            <StageBadge :type="r.licenseType" :text="r.licenseText" :dot="false" />
          </div>
          <p class="repo-desc">{{ isZh ? r.zhDesc : r.enDesc }}</p>
        </a>
      </div>
    </div>

    <div v-if="showDevices" class="repo-group">
      <div class="repo-group-head">
        <img :src="withBase('/icons/chip-soc.svg')" alt="" class="repo-group-icon" />
        <a href="https://github.com/PaeoniaOS-Devices" target="_blank" rel="noopener noreferrer" class="repo-org-link">
          PaeoniaOS-Devices
        </a>
        <span class="repo-group-meta">
          {{
            isZh
              ? `2+2 芯片与机型移植组织（${devicePublicCount} 座公开仓 + 私有孵化/固件隔离仓；跟踪 ${socCount} 芯片 / ${deviceCount} 机型）`
              : `2+2 Silicon & Device Porting Org (${devicePublicCount} Public + Private Incubation/Firmware Repos; ${socCount} SoCs / ${deviceCount} Devices)`
          }}
        </span>
      </div>

      <!-- Org governance card -->
      <a
        :href="`https://github.com/${deviceOrgMeta.org}/${deviceOrgMeta.name}`"
        target="_blank"
        rel="noopener noreferrer"
        class="paeonia-card paeonia-card-link repo-card repo-org-strip"
      >
        <div class="repo-strip-inner">
          <div class="repo-strip-left">
            <span class="repo-name">PaeoniaOS-Devices/.github</span>
            <StageBadge :type="deviceOrgMeta.licenseType" :text="deviceOrgMeta.licenseText" :dot="false" />
          </div>
          <p class="repo-desc">{{ isZh ? deviceOrgMeta.zhDesc : deviceOrgMeta.enDesc }}</p>
        </div>
      </a>

      <!-- Paired 2-column silicon grid -->
      <div class="paeonia-grid-2">
        <a
          v-for="r in siliconRepos"
          :key="r.name"
          :href="`https://github.com/${r.org}/${r.name}`"
          target="_blank"
          rel="noopener noreferrer"
          class="paeonia-card paeonia-card-link repo-card"
        >
          <div class="repo-card-top">
            <span class="repo-name">{{ r.name }}</span>
            <StageBadge :type="r.licenseType" :text="r.licenseText" :dot="false" />
          </div>
          <p class="repo-desc">{{ isZh ? r.zhDesc : r.enDesc }}</p>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.repo-groups {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin: 16px 0;
}

.repo-group-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  margin-bottom: 12px;
}

.repo-group-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.dark .repo-group-icon {
  filter: brightness(1.22) saturate(1.1);
}

.repo-org-link {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--vp-c-brand-1) !important;
  text-decoration: none !important;
}

.repo-org-link:hover {
  text-decoration: underline !important;
}

.repo-group-meta {
  font-size: 0.86rem;
  color: var(--vp-c-text-2);
}

.repo-card {
  padding: 15px 16px;
}

.repo-org-strip {
  margin-bottom: 14px;
  background: var(--paeonia-surface-soft);
}

.repo-strip-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 18px;
}

.repo-strip-left {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.repo-card-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.repo-name {
  font-family: var(--vp-font-family-mono);
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.repo-desc {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}
</style>
