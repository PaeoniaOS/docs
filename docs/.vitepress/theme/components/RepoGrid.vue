<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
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
    name: 'PaeoniaOS',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'Main entry repo: ./paeonia workspace CLI, manifests/{components,devices}.toml, default.xml, Discussions.',
    zhDesc: '主入口仓：./paeonia 工作区脚本、manifests/{components,devices}.toml、default.xml 与讨论区。'
  },
  {
    org: 'PaeoniaOS',
    name: '.github',
    licenseType: 'mit',
    licenseText: 'MIT',
    enDesc: 'Org profile, legal and device guidelines, brand kit, issue templates, and shared hygiene CI.',
    zhDesc: '组织主页、合规与移植规范、品牌资产、Issue 模板与跨仓 CI 门禁。'
  },
  {
    org: 'PaeoniaOS',
    name: 'docs',
    licenseType: 'cc',
    licenseText: 'CC-BY-4.0',
    enDesc: 'Bilingual VitePress docs site (paeoniaos.com), architecture notes, and device JSON Schema.',
    zhDesc: '中英双语 VitePress 文档站（paeoniaos.com）、架构文档与设备 JSON Schema。'
  },
  {
    org: 'PaeoniaOS',
    name: 'core',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'Cross-silicon runtime: early-bringup, sidecar-runtime, GPU cross-ABI bridge, Android container runtime, and device-parts.',
    zhDesc: '跨芯片运行时：early-bringup、sidecar-runtime、GPU 跨 ABI 桥接层、Android 容器运行时与 device-parts。'
  },
  {
    org: 'PaeoniaOS',
    name: 'builder',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'device.yaml validator, Route A/B BYOF planner CLI, fs-tools, and MS_BIND hot-mount debug tool.',
    zhDesc: 'device.yaml 校验器、路线 A/B BYOF 规划器、fs-tools 与 MS_BIND 热挂载调试工具。'
  },
  {
    org: 'PaeoniaOS',
    name: 'gki-sdk',
    licenseType: 'mit',
    licenseText: 'MIT',
    enDesc: 'Pure-Python offline verifier for Linux GKI 6.x ABI, KMI, KCFI, BTF, module closure, and DTBO.',
    zhDesc: '纯 Python 离线 GKI 6.x ABI、KMI、KCFI、BTF、模块依赖与设备树校验工具。'
  },
  {
    org: 'PaeoniaOS',
    name: 'recovery',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'Cross-silicon graphical recovery (PaeoniaOS Recovery) with LVGL v9.2 UI, HDC Sideload, streaming Fastbootd, and liblp.',
    zhDesc: '跨芯片图形恢复环境（PaeoniaOS Recovery），内置 LVGL v9.2 界面、HDC Sideload、流式 Fastbootd 与 liblp。'
  },
  {
    org: 'PaeoniaOS',
    name: 'ohos-kernel-drivers',
    licenseType: 'gpl',
    licenseText: 'GPL-2.0-only',
    enDesc: 'Status: RFC / Directory Scaffold (No Source Code Yet). Planned home for shared OHOS kernel drivers and LTS Kconfig fragments.',
    zhDesc: '状态：RFC 与目录骨架（源码待合入）。规划承载跨芯片 OHOS 通用内核驱动与 LTS Kconfig 片段。'
  },
  {
    org: 'PaeoniaOS',
    name: 'mesa-ohos',
    licenseType: 'mit',
    licenseText: 'MIT',
    enDesc: 'Status: RFC / Directory Scaffold (No Source Code Yet). Planned home for OpenHarmony Mesa 3D WSI, Vulkan ICD templates, and GPU recipes.',
    zhDesc: '状态：RFC 与目录骨架（源码待合入）。规划承载 OpenHarmony Mesa 3D WSI、Vulkan ICD 模板与 GPU 配方。'
  },
  {
    org: 'PaeoniaOS',
    name: 'devices',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'Device manifests under devices/<vendor>/<codename>/ and PORTING-MATRIX.md (11 SoCs / 15 devices).',
    zhDesc: '机型清单 devices/<厂商>/<代号>/ 与全员矩阵 PORTING-MATRIX.zh-CN.md（11 芯片平台 / 15 机型）。'
  },
  {
    org: 'PaeoniaOS',
    name: 'plugin',
    licenseType: 'multi',
    licenseText: 'Multi-license',
    enDesc: 'Optional standalone plugins isolated per directory without static linking into core (such as cb1-hdr).',
    zhDesc: '按插件目录独立隔离（不与核心层静态链接）的可选扩展插件（如 GPL-2.0-or-later 的 cb1-hdr）。'
  }
]

const deviceOrgMeta: RepoItem = {
  org: 'PaeoniaOS-Devices',
  name: '.github',
  licenseType: 'mit',
  licenseText: 'MIT',
  enDesc: 'Silicon org profile, 2+2 repository layout, visibility fuse, and per-SoC team governance.',
  zhDesc: '芯片移植分组织主页、2+2 仓库分层、可见性保险丝与芯片团队治理规范。'
}

const siliconRepos: RepoItem[] = [
  {
    org: 'PaeoniaOS-Devices',
    name: 'xiaomi-xring-o1-bsp',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'Shared XRING O1 HALs (12 subsystems) and board profiles for dijun (shared by jinghu and violin overlays).',
    zhDesc: '玄戒 XRING O1 共享 HAL（12 子系统）与 dijun 板级档案，供 jinghu、violin 等机型共享。'
  },
  {
    org: 'PaeoniaOS-Devices',
    name: 'xiaomi-xring-o1-kernel',
    licenseType: 'gpl',
    licenseText: 'GPL-2.0-only',
    enDesc: 'Linux 6.18 patch stack, USB Type-C overlays, and out-of-tree .ko sources for XRING O1.',
    zhDesc: '玄戒 XRING O1 Linux 6.18 补丁栈、设备树叠加层与树外 .ko 模块源码。'
  },
  {
    org: 'PaeoniaOS-Devices',
    name: 'hisilicon-charlotte-bsp',
    licenseType: 'apache',
    licenseText: 'Apache-2.0',
    enDesc: 'HiSilicon Kirin 9000C BSP (Qingyun L420x): CPU/DRM live frames; native OHOS desktop blocked at SA10; GPL-3.0 HDI VDI excluded.',
    zhDesc: '海思麒麟 9000C BSP（擎云 L420x）：CPU/DRM 已出实时帧；原生桌面卡在 SA10；已排除 GPL-3.0 衍生 HDI VDI。'
  },
  {
    org: 'PaeoniaOS-Devices',
    name: 'hisilicon-charlotte-kernel',
    licenseType: 'gpl',
    licenseText: 'GPL-2.0-only',
    enDesc: 'HiSilicon Kirin 9000C kernel track: unmodified UOS 5.10.97-arm64-desktop-full baseline, config fragment & optional ion_compat.c; GPU/HVGR not started.',
    zhDesc: '海思麒麟 9000C 内核轨：原厂 UOS 5.10.97 未改基线、配置片段与可选 ion_compat.c；GPU/HVGR 未开始。'
  }
]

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
          {{ isZh ? '核心适配、工具链与共享驱动池（11 座公开仓，非独立 OS）' : 'Core Adaptation, Tooling & Shared Driver Pools (11 Public Repos, Not a Standalone OS)' }}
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
          {{ isZh ? '2+2 芯片与机型移植组织（5 座公开仓 + 55 座私有孵化/固件仓，含 qualcomm-common）' : '2+2 Silicon & Device Porting Org (5 Public + 55 Private Incubation/Firmware Repos, incl. qualcomm-common)' }}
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
