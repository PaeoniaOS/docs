<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import StageBadge from './StageBadge.vue'

interface RepoItem {
  org: 'PaeoniaOS' | 'PaeoniaOS-Devices'
  name: string
  licenseType: 'apache' | 'mit' | 'gpl' | 'cc' | 'multi'
  licenseText: string
  enDesc: string
  zhDesc: string
}

const props = defineProps<{
  scope?: 'all' | 'core' | 'devices'
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.toLowerCase().startsWith('zh'))

const coreRepos: RepoItem[] = [
  {
    org: 'PaeoniaOS',
    name: '.github',
    licenseType: 'mit',
    licenseText: 'MIT',
    enDesc: 'Organization profile, compliance policy, porting guidelines, brand assets, and reusable hygiene CI.',
    zhDesc: '组织主页、开源合规政策、设备移植准则、品牌视觉资产与复用 CI 门禁。'
  },
  {
    org: 'PaeoniaOS',
    name: 'docs',
    licenseType: 'cc',
    licenseText: 'CC-BY-4.0',
    enDesc: 'Bilingual VitePress documentation portal, architecture guides, and published device JSON Schema.',
    zhDesc: '中英双语 VitePress 文档站、系统架构详解与公开设备 JSON Schema。'
  },
  {
    org: 'PaeoniaOS',
    name: 'core',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'Cross-silicon runtime: early-bringup, sidecar-runtime, TPIDR_EL0 hybris-bridge, android-container, device-parts.',
    zhDesc: '跨芯片核心运行态：early-bringup、sidecar-runtime、hybris-bridge、android-container 与 device-parts。'
  },
  {
    org: 'PaeoniaOS',
    name: 'builder',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'Declarative device.yaml validator, Approach A/B BYOF planner CLI, fs-tools, and hotbind harness.',
    zhDesc: '声明式 device.yaml 校验器、方式 A/B 本地规划 CLI、fs-tools 与单文件热挂载工装。'
  },
  {
    org: 'PaeoniaOS',
    name: 'gki-sdk',
    licenseType: 'mit',
    licenseText: 'MIT',
    enDesc: 'Pure-Python zero-dependency GKI 6.x ABI, KMI, KCFI, BTF, module closure, and DeviceTree toolkit.',
    zhDesc: '零外部依赖纯 Python GKI 6.x ABI、KMI、KCFI、BTF、模块拓扑与设备树验证工具包。'
  },
  {
    org: 'PaeoniaOS',
    name: 'devices',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'Official device registry and declarative manifests organized under devices/<vendor>/<codename>/.',
    zhDesc: '官方设备注册表与声明式机型清单，按 devices/<厂商>/<代号>/ 二级目录归档。'
  },
  {
    org: 'PaeoniaOS',
    name: 'recovery',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'Chipset-agnostic LVGL v9.2 graphical recovery engine, HDC Sideload, streaming Fastbootd, and liblp.',
    zhDesc: '跨芯片 LVGL v9.2 图形恢复核心，集成 HDC Sideload、流式 Fastbootd 与 liblp 分区工具。'
  },
  {
    org: 'PaeoniaOS',
    name: 'plugin',
    licenseType: 'multi',
    licenseText: 'Multi-license',
    enDesc: 'Optional standalone plugins under mere aggregation (e.g. cb1-hdr dynamic HDR under GPL-2.0-or-later).',
    zhDesc: '采用仓库级单纯聚合的可选独立插件集（如 GPL-2.0-or-later 的 cb1-hdr 动态 HDR 插件）。'
  }
]

const deviceOrgMeta: RepoItem = {
  org: 'PaeoniaOS-Devices',
  name: '.github',
  licenseType: 'mit',
  licenseText: 'MIT',
  enDesc: 'Silicon porting organization profile, repository naming convention, and per-SoC team governance policy.',
  zhDesc: '芯片移植分组织主页、仓库命名规范与按芯片族划分的维护团队治理机制。'
}

const siliconRepos: RepoItem[] = [
  {
    org: 'PaeoniaOS-Devices',
    name: 'xiaomi-xring-o1-bsp',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'Shared XRING O1 userspace hardware adaptation (12 subsystems) + Xiaomi 15S Pro (dijun) board profile.',
    zhDesc: '玄戒 XRING O1 共享用户态硬件适配层（12 子系统）与小米 15S Pro（dijun）板级档案。'
  },
  {
    org: 'PaeoniaOS-Devices',
    name: 'xiaomi-xring-o1-kernel',
    licenseType: 'gpl',
    licenseText: 'GPL-2.0-only',
    enDesc: 'Linux 6.18 OpenHarmony / HarmonyOS patch stack, USB Type-C overlays, and custom .ko sources for XRING O1.',
    zhDesc: '玄戒 XRING O1 的 Linux 6.18 补丁栈、设备树叠加层与开源树外 .ko 模块源码。'
  },
  {
    org: 'PaeoniaOS-Devices',
    name: 'hisilicon-charlotte-bsp',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'HiSilicon Kirin 9000C userspace BSP (Qingyun L420x): DRM/KMS & CPU software desktop live frames; native OHOS desktop blocked at SA10; GPL-3.0 HDI VDI excluded.',
    zhDesc: '海思麒麟 9000C 用户态 BSP（擎云 L420x）：DRM/KMS 与 CPU 软件桌面已出实时帧；原生桌面受阻于 SA10；已按许可排除 GPL-3.0 衍生 HDI VDI。'
  },
  {
    org: 'PaeoniaOS-Devices',
    name: 'hisilicon-charlotte-kernel',
    licenseType: 'gpl',
    licenseText: 'GPL-2.0-only',
    enDesc: 'HiSilicon Kirin 9000C kernel track: stock unmodified UOS 5.10.97-arm64-desktop-full baseline (empty patch series), config fragment & optional ion_compat.c; GPU/HVGR not started.',
    zhDesc: '海思麒麟 9000C 内核轨：原厂 UOS 5.10.97-arm64-desktop-full 未改内核基线（空补丁序列）、配置片段与可选 ion_compat.c；GPU/HVGR 未开始。'
  }
]

const showCore = computed(() => !props.scope || props.scope === 'all' || props.scope === 'core')
const showDevices = computed(() => !props.scope || props.scope === 'all' || props.scope === 'devices')
</script>

<template>
  <div class="repo-groups">
    <div v-if="showCore" class="repo-group">
      <div class="repo-group-head">
        <a href="https://github.com/PaeoniaOS" target="_blank" rel="noopener noreferrer" class="repo-org-link">
          PaeoniaOS
        </a>
        <span class="repo-group-meta">
          {{ isZh ? '核心适配与工具链组织（8 个跨平台仓库，非独立 OS）' : 'Porting Core & Tooling Organization (8 Cross-Platform Repos, Not a Standalone OS)' }}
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
        <a href="https://github.com/PaeoniaOS-Devices" target="_blank" rel="noopener noreferrer" class="repo-org-link">
          PaeoniaOS-Devices
        </a>
        <span class="repo-group-meta">
          {{ isZh ? 'HarmonyOS / OpenHarmony 芯片与设备移植分组织（治理仓库 + 按芯片族成对维护 bsp 与 kernel）' : 'HarmonyOS & OpenHarmony Silicon Porting Org (Governance + Paired per-SoC bsp & kernel)' }}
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

      <!-- Paired 2-column silicon grid (balanced rows, zero badge wrapping) -->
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
  align-items: baseline;
  gap: 10px;
  margin-bottom: 12px;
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
