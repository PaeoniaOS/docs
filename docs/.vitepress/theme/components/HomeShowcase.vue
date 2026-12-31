<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import StageBadge from './StageBadge.vue'

const { lang } = useData()
const isZh = computed(() => lang.value.toLowerCase().startsWith('zh'))
const prefix = computed(() => (isZh.value ? '/zh' : ''))

function docUrl(path: string): string {
  return withBase(`${prefix.value}${path}`)
}

const flagshipDevices = [
  {
    nameEn: 'Xiaomi 15S Pro',
    nameZh: '小米 15S Pro',
    codename: 'xiaomi/dijun',
    soc: 'XRING O1',
    stage: 'stage-3' as const,
    stageEn: 'Stage 3',
    stageZh: 'Stage 3',
    noteEn: 'Linux 6.18 LTS, Day-0 Enforcing=1, 12 public HALs',
    noteZh: 'Linux 6.18 LTS、Day-0 Enforcing=1、12 套公开 HAL',
    href: '/devices/xiaomi-dijun'
  },
  {
    nameEn: 'Huawei Qingyun L420x',
    nameZh: '华为擎云 L420x',
    codename: 'huawei/qingyun-l420x',
    soc: 'Kirin 9000C',
    stage: 'stage-1' as const,
    stageEn: 'Stage 1',
    stageZh: 'Stage 1',
    noteEn: 'Stock UOS 5.10.97 kernel, CPU/DRM live frames, SSH',
    noteZh: '原厂 UOS 5.10.97、CPU/DRM 实时帧与 SSH',
    href: '/devices/huawei-qingyun-l420x'
  }
]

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
    descEn: 'Track 11 SoCs and 15 devices: 2 actively maintained targets plus 13 community and incubating boards.',
    descZh: '跟踪 11 个芯片平台与 15 台在研机型：2 台主力实机维护与 13 台社区及孵化设备。',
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
                ? '共跟踪 11 个芯片平台、15 台设备（双组织 16 座公开仓 + 6 座个人伴生仓）。'
                : 'Tracking 11 SoCs and 15 devices across 16 dual-org public repos and 6 personal companion repos.'
            }}
          </p>
        </div>
        <a :href="docUrl('/devices/')" class="showcase-more-link">
          {{ isZh ? '查看全部 15 台设备' : 'All 15 devices' }} &rarr;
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
