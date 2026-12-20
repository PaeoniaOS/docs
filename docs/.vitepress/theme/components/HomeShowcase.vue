<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import StageBadge from './StageBadge.vue'
import RepoGrid from './RepoGrid.vue'

const { lang } = useData()
const isZh = computed(() => lang.value.toLowerCase().startsWith('zh'))
const prefix = computed(() => (isZh.value ? '/zh' : ''))

function docUrl(path: string): string {
  return withBase(`${prefix.value}${path}`)
}
</script>

<template>
  <div class="home-showcase">
    <!-- Section 1: Two Porting Approaches -->
    <section class="paeonia-section">
      <div class="paeonia-section-head">
        <div>
          <h2 class="paeonia-section-title">
            {{ isZh ? '两种移植路线' : 'Two Porting Approaches' }}
          </h2>
          <p class="paeonia-section-sub">
            {{
              isZh
                ? 'PaeoniaOS 并非独立操作系统，公开仓库严格零闭源固件托管；以下两条路线均服务于在非原生硬件上移植运行 HarmonyOS / OpenHarmony。'
                : 'PaeoniaOS is not a standalone OS and hosts zero proprietary binaries. Both approaches focus on porting HarmonyOS & OpenHarmony to non-native hardware.'
            }}
          </p>
        </div>
        <a :href="docUrl('/guide/byof-workflow')" class="showcase-more-link">
          {{ isZh ? '查看工作流对比' : 'Compare Workflows' }} &rarr;
        </a>
      </div>

      <div class="paeonia-grid-2">
        <div class="paeonia-card track-card">
          <div class="track-header">
            <span class="track-kicker">{{ isZh ? '方式 A' : 'Approach A' }}</span>
            <StageBadge type="apache" text="100% Apache-2.0" />
          </div>
          <h3 class="track-title">
            {{ isZh ? '纯开源 OpenHarmony 基座' : 'Pure Open-Source OpenHarmony Base' }}
          </h3>
          <p class="track-desc">
            {{
              isZh
                ? '直接基于上游开源 OpenHarmony 构建，不含任何商业闭源二进制。适合新设备早期启动验证、内核 ABI 检查、DRM/KMS 送显、开源 Mesa（PanVK / Turnip）渲染与纯开源驱动研发。'
                : 'Built directly on upstream OpenHarmony with zero proprietary binaries. Ideal for early bring-up, GKI kernel verification, DRM/KMS display bring-up, open-source Mesa (PanVK / Turnip) rendering, and open driver development.'
            }}
          </p>
          <div class="track-cmd"><code>paeonia-builder open-base-info --arch arm64</code></div>
        </div>

        <div class="paeonia-card track-card">
          <div class="track-header">
            <span class="track-kicker">{{ isZh ? '方式 B' : 'Approach B' }}</span>
            <StageBadge type="working" :text="isZh ? '本地零托管合成' : 'Zero Remote Blobs'" />
          </div>
          <h3 class="track-title">
            {{ isZh ? '本地自有固件合成（BYOF）' : 'Local BYOF Firmware Synthesis' }}
          </h3>
          <p class="track-desc">
            {{
              isZh
                ? '设备持有人在本人电脑上只读复用自有已解锁设备的厂商分区（vendor / odm / vendor_boot / dtbo），结合 PaeoniaOS 开源适配层完成 OpenHarmony / HarmonyOS 硬件全能力启用。'
                : 'Device owners combine read-only firmware partitions from their own unlocked device locally with PaeoniaOS open-source adaptation layers to enable full OpenHarmony / HarmonyOS hardware capabilities.'
            }}
          </p>
          <div class="track-cmd"><code>paeonia-builder byof-plan --device device.yaml --dry-run</code></div>
        </div>
      </div>
    </section>

    <!-- Section 2: Active Devices Snapshot -->
    <section class="paeonia-section">
      <div class="paeonia-section-head">
        <div>
          <h2 class="paeonia-section-title">
            {{ isZh ? '活跃适配设备进展' : 'Active Porting Targets' }}
          </h2>
          <p class="paeonia-section-sub">
            {{
              isZh
                ? '依据客观工程阶段（Stage 0 至 Stage 4）如实披露硬件子系统状态与已知边界。'
                : 'Objective engineering maturity from Stage 0 (Early Bring-up) to Stage 4 (Daily-Driver Ready).'
            }}
          </p>
        </div>
        <a :href="docUrl('/devices/')" class="showcase-more-link">
          {{ isZh ? '完整设备矩阵' : 'Full Device Matrix' }} &rarr;
        </a>
      </div>

      <div class="paeonia-grid-2">
        <a :href="docUrl('/devices/xiaomi-dijun')" class="paeonia-card paeonia-card-link device-snap-card">
          <div class="device-snap-top">
            <div>
              <div class="device-snap-name">{{ isZh ? '小米 15S Pro' : 'Xiaomi 15S Pro' }}</div>
              <div class="device-snap-meta">
                <code>dijun</code>
                <span>Xiaomi XRING O1 (phone / arm64)</span>
              </div>
            </div>
            <StageBadge type="stage-3" />
          </div>
          <div class="device-snap-tags">
            <span class="spec-chip">Linux 6.18.67-4k LTS</span>
            <span class="spec-chip">1440x3200 LTPO 1-120Hz</span>
            <span class="spec-chip">1Hz GRAM AOD</span>
            <span class="spec-chip">G925 + PanVK</span>
            <span class="spec-chip">VC9000D/E</span>
            <span class="spec-chip">USB 3.2 Gen 2 (10Gbps)</span>
            <span class="spec-chip">Alpha 1</span>
            <span class="spec-chip">{{ isZh ? 'Day-0 Enforcing=1 已验证' : 'Day-0 Enforcing=1 Verified' }}</span>
          </div>
          <p class="device-snap-note">
            {{
              isZh
                ? '玄戒 O1 参考适配机型：显示、1Hz GRAM AOD、GPU 双引擎、硬编解码、5G 基带、多摄 ISP、Wi-Fi 6GHz 与 90W 快充已适配（Type-C DP-1 暂列部分正常待回归复核），Day-0 SELinux Enforcing=1 零可行动 AVC 已验证，并配套 4 座开源 K/U/F 伴生仓。'
                : 'Reference XRING O1 target: display, 1Hz GRAM AOD, dual-engine GPU, VC9000D/E video, 5G RIL, multi-camera ISP, Wi-Fi 6GHz, and 90W charging active (Type-C DP-1 Partial pending retest); Day-0 SELinux Enforcing=1 verified alongside 4 open K/U/F companion repos.'
            }}
          </p>
        </a>

        <a :href="docUrl('/devices/huawei-qingyun-l420x')" class="paeonia-card paeonia-card-link device-snap-card">
          <div class="device-snap-top">
            <div>
              <div class="device-snap-name">{{ isZh ? '华为擎云 L420x' : 'Huawei Qingyun L420x' }}</div>
              <div class="device-snap-meta">
                <code>qingyun-l420x</code>
                <span>HiSilicon Kirin 9000C (laptop / arm64)</span>
              </div>
            </div>
            <StageBadge type="stage-1" />
          </div>
          <div class="device-snap-tags">
            <span class="spec-chip">{{ isZh ? 'PC 笔记本形态' : 'Laptop / PC' }}</span>
            <span class="spec-chip">{{ isZh ? '以太网串口 + HDC' : 'Ethernet Serial + HDC' }}</span>
            <span class="spec-chip">{{ isZh ? 'DRM/KMS 适配中' : 'DRM/KMS In Progress' }}</span>
            <span class="spec-chip">{{ isZh ? '初始建仓阶段' : 'Initial Bootstrap' }}</span>
          </div>
          <p class="device-snap-note">
            {{
              isZh
                ? 'PC 形态首批移植目标：内核早期用户态、以太网串口调试与 HDC 通道已打通，芯片仓库骨架已上线，Stage 1 源码正在整理归档。'
                : 'First laptop/PC bring-up target: kernel early userspace, Ethernet serial debug, and HDC shell verified. Initial Kirin 9000C repository layout is online while Stage 1 sources are being organized.'
            }}
          </p>
        </a>
      </div>
    </section>

    <!-- Section 3: Dual-Org Ecosystem Map -->
    <section class="paeonia-section">
      <div class="paeonia-section-head">
        <div>
          <h2 class="paeonia-section-title">
            {{ isZh ? '双组织 14 仓结构图' : 'Dual-Org 14-Repo Topology' }}
          </h2>
          <p class="paeonia-section-sub">
            {{
              isZh
                ? '跨芯片核心适配与工具链组织同芯片移植分组织物理分离，并联合 6 座开源 K/U/F 及无线伴生仓构成全生态 20 仓拓扑。'
                : 'Physical separation between cross-silicon porting core/tooling repositories and per-silicon BSP/kernel teams, joined by 6 open-silicon K/U/F companion repos (20 public repos total).'
            }}
          </p>
        </div>
        <a :href="docUrl('/guide/getting-started')" class="showcase-more-link">
          {{ isZh ? '快速上手与环境准备' : 'Quickstart & Setup' }} &rarr;
        </a>
      </div>

      <RepoGrid scope="all" />
    </section>

    <!-- Section 4: Role-Based Reading Paths -->
    <section class="paeonia-section">
      <div class="paeonia-section-head">
        <div>
          <h2 class="paeonia-section-title">
            {{ isZh ? '按角色进入文档' : 'Choose Your Entry Point' }}
          </h2>
        </div>
      </div>

      <div class="paeonia-grid-3">
        <a :href="docUrl('/guide/porting-guide')" class="paeonia-card paeonia-card-link entry-card">
          <div class="entry-kicker">01</div>
          <h3 class="entry-title">{{ isZh ? '我要移植一台新设备' : 'Porting a New Device' }}</h3>
          <p class="entry-desc">
            {{
              isZh
                ? '从 super 动态分区编排、无串口 Stage 0 取证、GKI 6.x 内核对齐到图形 VDI 与 Sidecar 逐关推进。'
                : 'Follow the Stage 0 to Stage 4 engineering playbook covering super partitioning, solderless logging, GKI ABI gates, VDI, and Sidecar.'
            }}
          </p>
        </a>

        <a :href="docUrl('/tools/core')" class="paeonia-card paeonia-card-link entry-card">
          <div class="entry-kicker">02</div>
          <h3 class="entry-title">{{ isZh ? '核心运行态、工具与测试台' : 'Core, Builder, Recovery & UnioDeck' }}</h3>
          <p class="entry-desc">
            {{
              isZh
                ? '查阅 PaeoniaOS/core 模块结构、builder 校验命令、9 个纯 Python GKI 工具、图形恢复架构与 UnioDeck 真机测试平台。'
                : 'Inspect PaeoniaOS/core modules, builder CLI flags, 9 GKI gates, PaeoniaOS Recovery, and the UnioDeck device workbench.'
            }}
          </p>
        </a>

        <a :href="docUrl('/legal/compliance')" class="paeonia-card paeonia-card-link entry-card">
          <div class="entry-kicker">03</div>
          <h3 class="entry-title">{{ isZh ? '审查合规与参与贡献' : 'Compliance & Contributing' }}</h3>
          <p class="entry-desc">
            {{
              isZh
                ? '核对零闭源托管边界、Apache-2.0 / GPL-2.0-only / 多协议插件隔离规则、DCO 1.1 签名与芯片团队入驻流程。'
                : 'Review zero-blob boundaries, Apache-2.0 / GPL-2.0-only / multi-license plugin rules, DCO 1.1 sign-off, and silicon team onboarding.'
            }}
          </p>
        </a>
      </div>
    </section>

    <!-- Section 5: Cohesive Community & Open-Source Status Band -->
    <section class="paeonia-section">
      <div class="paeonia-grid-2">
        <div class="paeonia-card status-band-card">
          <div class="status-kicker">{{ isZh ? '开放状态与零闭源边界' : 'Development Status & Zero-Blob Policy' }}</div>
          <p class="status-text">
            {{
              isZh
                ? 'PaeoniaOS 并非独立操作系统或新发行版，而是将 HarmonyOS 与 OpenHarmony 移植到非原生硬件的开源项目。目前处于早期积极迭代阶段，所有公开 Git 仓库仅存放纯 UTF-8 源码、声明式配方、矢量资源与文档（零闭源固件与零商业二进制）。欢迎通过 GitHub Issues、Discussions 与附带 DCO 1.1 签名的 PR 参与共建。'
                : 'PaeoniaOS is not a standalone operating system or distribution. It is an open-source porting project for running HarmonyOS & OpenHarmony on non-native hardware, currently under active early development. All public Git repositories hold UTF-8 source code, declarative recipes, vector assets, and documentation only (zero proprietary firmware or commercial binaries). Issues, Discussions, and DCO-signed PRs are welcome.'
            }}
          </p>
          <div class="status-links">
            <a :href="docUrl('/legal/compliance')" class="status-pill-link">
              {{ isZh ? '开源合规与 BYOF 政策' : 'Compliance & BYOF Policy' }}
            </a>
            <a :href="docUrl('/community/acknowledgements')" class="status-pill-link">
              {{ isZh ? '开源致谢清单' : 'Acknowledgements' }}
            </a>
          </div>
        </div>

        <div class="paeonia-card status-band-card">
          <div class="status-kicker">{{ isZh ? '社区交流渠道与非官方声明' : 'Community Channels & Non-Affiliation' }}</div>
          <div class="channel-grid">
            <a href="https://github.com/PaeoniaOS" target="_blank" rel="noopener noreferrer" class="channel-chip">
              <span>GitHub</span><code>PaeoniaOS</code>
            </a>
            <a href="https://github.com/PaeoniaOS-Devices" target="_blank" rel="noopener noreferrer" class="channel-chip">
              <span>GitHub</span><code>PaeoniaOS-Devices</code>
            </a>
            <a href="https://github.com/PaeoniaOS/.github/discussions" target="_blank" rel="noopener noreferrer" class="channel-chip">
              <span>Discussions</span><code>.github</code>
            </a>
            <div class="channel-chip channel-static">
              <span>{{ isZh ? 'QQ 交流群' : 'QQ Group' }}</span><code>913205784</code>
            </div>
          </div>
          <p class="non-affil-note">
            {{
              isZh
                ? 'PaeoniaOS 并非独立操作系统或发行版，而是独立非营利开源移植项目，与华为、海思、开放原子开源基金会、小米、高通、联发科、Arm 及任何终端厂商均无隶属、合作或官方背书关系。'
                : 'PaeoniaOS is not a standalone OS or distribution; it is an independent, non-profit open-source porting project with no affiliation with or endorsement from Huawei, HiSilicon, the OpenAtom Foundation, Xiaomi, Qualcomm, MediaTek, Arm, or any OEM.'
            }}
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-showcase {
  max-width: 1152px;
  margin: 0 auto;
  padding: 0 4px 20px;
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

.track-card {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.track-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.track-kicker {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--vp-c-brand-1);
}

.track-title {
  margin: 0 0 8px !important;
  font-size: 1.12rem !important;
  font-weight: 700 !important;
}

.track-desc {
  margin: 0 0 16px;
  font-size: 0.9rem;
  line-height: 1.62;
  color: var(--vp-c-text-2);
}

.track-cmd {
  margin-top: auto;
  padding: 9px 12px;
  border-radius: 8px;
  background: var(--paeonia-surface-soft);
  border: 1px solid var(--paeonia-border);
  overflow-x: auto;
}

.track-cmd code {
  border: none !important;
  background: transparent !important;
  padding: 0 !important;
  font-size: 0.82rem !important;
  color: var(--vp-c-text-1);
  white-space: nowrap;
}

.device-snap-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 12px;
}

.device-snap-name {
  font-size: 1.12rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.device-snap-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  font-size: 0.84rem;
  color: var(--vp-c-text-2);
}

.device-snap-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.spec-chip {
  font-size: 0.76rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--paeonia-surface-soft);
  border: 1px solid var(--paeonia-border);
  color: var(--vp-c-text-2);
}

.device-snap-note {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.entry-kicker {
  font-family: var(--vp-font-family-mono);
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  margin-bottom: 6px;
}

.entry-title {
  margin: 0 0 8px !important;
  font-size: 1.05rem !important;
  font-weight: 700 !important;
}

.entry-desc {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.status-band-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--paeonia-surface-soft);
}

.status-kicker {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.status-text {
  font-size: 0.87rem;
  line-height: 1.64;
  color: var(--vp-c-text-2);
}

.status-links {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 4px;
}

.status-pill-link {
  display: inline-flex;
  align-items: center;
  padding: 5px 11px;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none !important;
  color: var(--vp-c-brand-1) !important;
  background: var(--vp-c-brand-soft);
  border: 1px solid rgba(214, 40, 70, 0.22);
}

.status-pill-link:hover {
  border-color: var(--vp-c-brand-1);
}

.channel-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.channel-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 8px;
  font-size: 0.8rem;
  background: var(--paeonia-surface);
  border: 1px solid var(--paeonia-border);
  color: var(--vp-c-text-2) !important;
  text-decoration: none !important;
  transition: border-color 0.16s ease;
}

.channel-chip:not(.channel-static):hover {
  border-color: var(--paeonia-border-hover);
}

.channel-chip code {
  border: none !important;
  background: transparent !important;
  padding: 0 !important;
  font-size: 0.8rem !important;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.non-affil-note {
  margin-top: auto !important;
  font-size: 0.82rem;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}
</style>
