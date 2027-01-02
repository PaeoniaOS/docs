<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import StageBadge from './StageBadge.vue'
import rawCatalog from '../../generated/devices.json'

type StageBadgeType = 'stage-0' | 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4'

interface CatalogDevice {
  id: string
  model: string
  model_zh: string
  soc_label: string
  maintained?: boolean
  flagship?: boolean
  stage_code?: string
  stage_short: string
  stage_short_zh: string
  highlight?: string
  highlight_zh?: string
  notes?: string
  notes_zh?: string
  doc_slug?: string
}

interface CatalogData {
  ecosystem: {
    personal_companion_repos_count?: number
    core_repos: unknown[]
    silicon_public_repos: unknown[]
  }
  socs: unknown[]
  devices: CatalogDevice[]
}

const catalog = rawCatalog as unknown as CatalogData
const { lang } = useData()
const isZh = computed(() => lang.value.toLowerCase().startsWith('zh'))
const prefix = computed(() => (isZh.value ? '/zh' : ''))

function docUrl(path: string): string {
  return withBase(`${prefix.value}${path}`)
}

function toBadgeStage(code?: string): StageBadgeType {
  if (code === 'stage-0' || code === 'stage-1' || code === 'stage-2' || code === 'stage-3' || code === 'stage-4') {
    return code
  }
  return 'stage-1'
}

const socCount = catalog.socs.length
const deviceCount = catalog.devices.length
const maintainedDevices = catalog.devices.filter((d) => d.maintained)
const maintainedCount = maintainedDevices.length
const incubatingCount = deviceCount - maintainedCount
const dualOrgPublicCount =
  catalog.ecosystem.core_repos.length + 1 + catalog.ecosystem.silicon_public_repos.length
const companionCount = catalog.ecosystem.personal_companion_repos_count ?? 6

const flagshipDevices = catalog.devices
  .filter((d) => d.flagship || d.maintained)
  .map((d) => ({
    nameEn: d.model,
    nameZh: d.model_zh || d.model,
    codename: d.id,
    soc: d.soc_label,
    stage: toBadgeStage(d.stage_code),
    stageEn: d.stage_short,
    stageZh: d.stage_short_zh || d.stage_short,
    noteEn: d.highlight || d.notes || '',
    noteZh: d.highlight_zh || d.notes_zh || '',
    href: d.doc_slug ? `/devices/${d.doc_slug}` : '/devices/'
  }))

const navCards = [
  {
    num: '01',
    icon: '/icons/kernel-gear.svg',
    titleEn: 'Build & Guide',
    titleZh: '构建与上手',
    descEn: 'Initialize ./paeonia workspace, compare Route A (Pure OSS) vs Route B (Local BYOF), flash safely, and check FAQ.',
    descZh: '初始化 ./paeonia 工作区、对比路线 A（纯开源）与路线 B（本地 BYOF）、安全刷机与排障 FAQ。',
    href: '/guide/'
  },
  {
    num: '02',
    icon: '/icons/chip-soc.svg',
    titleEn: 'Port a Device',
    titleZh: '移植设备',
    descEn: 'Follow Stage 0 to Stage 4 bring-up, author device.yaml manifests, and adapt cross-device subsystems.',
    descZh: '按 Stage 0 至 Stage 4 推进开荒、编写 device.yaml 清单并对接跨机型子系统接口。',
    href: '/porting/'
  },
  {
    num: '03',
    icon: '/icons/device-tablet.svg',
    titleEn: 'Supported Devices',
    titleZh: '设备支持',
    descEn: `Track ${socCount} SoCs and ${deviceCount} devices: ${maintainedCount} actively maintained targets plus ${incubatingCount} community and incubating boards.`,
    descZh: `跟踪 ${socCount} 个芯片平台与 ${deviceCount} 台在研机型：${maintainedCount} 台主力实机维护与 ${incubatingCount} 台社区及孵化设备。`,
    href: '/devices/'
  },
  {
    num: '04',
    icon: '/icons/book-docs.svg',
    titleEn: 'Technical Reference',
    titleZh: '技术参考',
    descEn: 'Look up source files and checks by task, read core architecture concepts, CLI tools, and 52 upstream links.',
    descZh: '按改动目标反查源码与验收命令，查阅核心原理、工具规范与 52 条实测上游参考。',
    href: '/reference/'
  }
]
</script>

<template>
  <div class="home-showcase">
    <!-- Compact Flagship Hardware Strip -->
    <section class="paeonia-section home-band">
      <div class="paeonia-section-head">
        <div>
          <h2 class="paeonia-section-title">
            {{ isZh ? '主力实机速览' : 'Actively Maintained Hardware' }}
          </h2>
          <p class="paeonia-section-sub">
            {{
              isZh
                ? `共跟踪 ${socCount} 个芯片平台、${deviceCount} 台设备（双组织 ${dualOrgPublicCount} 座公开仓 + ${companionCount} 座个人伴生仓）。`
                : `Tracking ${socCount} SoCs and ${deviceCount} devices across ${dualOrgPublicCount} dual-org public repos and ${companionCount} personal companion repos.`
            }}
          </p>
        </div>
        <a :href="docUrl('/devices/')" class="showcase-more-link">
          {{ isZh ? `查看全部 ${deviceCount} 台设备` : `All ${deviceCount} devices` }} &rarr;
        </a>
      </div>

      <div class="paeonia-grid-2">
        <a
          v-for="dev in flagshipDevices"
          :key="dev.codename"
          :href="docUrl(dev.href)"
          class="paeonia-card paeonia-card-link device-strip-card"
        >
          <div class="device-strip-top">
            <code class="device-strip-code">{{ dev.codename }}</code>
            <StageBadge :type="dev.stage" :text="isZh ? dev.stageZh : dev.stageEn" />
          </div>
          <div class="device-strip-name">{{ isZh ? dev.nameZh : dev.nameEn }}</div>
          <div class="device-strip-soc">{{ dev.soc }}</div>
          <p class="device-strip-note">{{ isZh ? dev.noteZh : dev.noteEn }}</p>
        </a>
      </div>
    </section>

    <!-- 4-Card Core Task Entry Grid -->
    <section class="paeonia-section home-band">
      <div class="paeonia-grid-4">
        <a
          v-for="card in navCards"
          :key="card.num"
          :href="docUrl(card.href)"
          class="paeonia-card paeonia-card-link entry-card"
        >
          <div class="entry-head">
            <img :src="withBase(card.icon)" alt="" class="entry-icon" />
            <span class="entry-kicker">{{ card.num }}</span>
          </div>
          <h3 class="entry-title">{{ isZh ? card.titleZh : card.titleEn }}</h3>
          <p class="entry-desc">{{ isZh ? card.descZh : card.descEn }}</p>
        </a>
      </div>
    </section>

    <!-- Minimal Compliance, Credits & Community Footer Strip -->
    <section class="home-footer-strip">
      <p class="home-footer-note">
        {{
          isZh
            ? 'PaeoniaOS 并非独立操作系统，公开仓零闭源固件托管；支持路线 A（纯开源）与路线 B（本地 BYOF）。'
            : 'PaeoniaOS is not a standalone OS and hosts zero vendor firmware; supports Route A (Pure OSS) and Route B (Local BYOF).'
        }}
        <a :href="docUrl('/legal/compliance')">{{ isZh ? '合规与 BYOF 政策' : 'Compliance & BYOF Policy' }}</a>
      </p>
      <div class="home-footer-links">
        <a :href="docUrl('/community/acknowledgements#acknowledgements')">{{ isZh ? '开源致谢' : 'Acknowledgements' }}</a>
        <a :href="docUrl('/community/references')">{{ isZh ? '上游参考' : 'Upstream References' }}</a>
        <a href="https://github.com/PaeoniaOS/PaeoniaOS/discussions" target="_blank" rel="noopener noreferrer">Discussions</a>
        <a :href="docUrl('/community/acknowledgements#community-channels')">{{ isZh ? 'QQ 群 913205784' : 'QQ Group 913205784' }}</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-showcase {
  max-width: 1152px;
  margin: 0 auto;
  padding: 0 4px 12px;
}

.home-band {
  margin-top: 28px;
}

.showcase-more-link {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--vp-c-brand-1) !important;
  text-decoration: none !important;
  white-space: nowrap;
}

.showcase-more-link:hover {
  text-decoration: underline !important;
}

.device-strip-card {
  padding: 16px 18px;
  gap: 6px;
}

.device-strip-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.device-strip-code {
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.device-strip-name {
  font-size: 1rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
  line-height: 1.35;
}

.device-strip-soc {
  font-size: 0.8rem;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-2);
}

.device-strip-note {
  margin-top: 4px !important;
  font-size: 0.84rem;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.entry-card {
  padding: 18px;
}

.entry-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.entry-icon {
  width: 22px;
  height: 22px;
}

.dark .entry-icon {
  filter: brightness(1.22) saturate(1.1);
}

.entry-kicker {
  font-family: var(--vp-font-family-mono);
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.entry-title {
  margin: 0 0 6px !important;
  font-size: 1.02rem !important;
  font-weight: 700 !important;
}

.entry-desc {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.56;
  color: var(--vp-c-text-2);
}

.home-footer-strip {
  margin-top: 28px;
  padding: 14px 18px;
  border-radius: 12px;
  border: 1px solid var(--paeonia-border);
  background: var(--paeonia-surface-soft);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 18px;
}

.home-footer-note {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.home-footer-note a,
.home-footer-links a {
  color: var(--vp-c-brand-1) !important;
  font-weight: 600;
  text-decoration: none !important;
}

.home-footer-note a:hover,
.home-footer-links a:hover {
  text-decoration: underline !important;
}

.home-footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 0.84rem;
}
</style>
