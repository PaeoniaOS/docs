<!-- SPDX-License-Identifier: Apache-2.0 -->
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
    <!-- Section 1: Compact Device Progress Snapshot Table -->
    <section class="paeonia-section">
      <div class="paeonia-section-head">
        <div>
          <h2 class="paeonia-section-title">
            {{ isZh ? '当前设备进度速览' : 'Device Progress Snapshot' }}
          </h2>
          <p class="paeonia-section-sub">
            {{
              isZh
                ? '当前维护者实机仅覆盖 dijun 与 BKY-W20N；其余机型欢迎按移植指南提交贡献。'
                : 'Maintainer-held hardware currently covers dijun and BKY-W20N only; community ports are welcome via the porting guide.'
            }}
          </p>
        </div>
        <a :href="docUrl('/devices/')" class="showcase-more-link">
          {{ isZh ? '完整设备矩阵' : 'Full Device Matrix' }} &rarr;
        </a>
      </div>

      <div class="vp-doc snapshot-table-host">
        <div class="paeonia-table-wrap">
          <table>
            <thead>
              <tr>
                <th>{{ isZh ? '设备 / 代号' : 'Device / Codename' }}</th>
                <th>{{ isZh ? '芯片平台' : 'Silicon Platform' }}</th>
                <th>{{ isZh ? '当前阶段' : 'Stage' }}</th>
                <th>{{ isZh ? '公开进展摘要' : 'Public Status Summary' }}</th>
                <th>{{ isZh ? '详情与排障' : 'Docs' }}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>{{ isZh ? '小米 15S Pro' : 'Xiaomi 15S Pro' }}</strong><br><code>dijun</code></td>
                <td><code>Xiaomi XRING O1</code><br><small>phone / arm64</small></td>
                <td><StageBadge type="stage-3" /></td>
                <td>{{ isZh ? 'Linux 6.18.67-4k LTS、Day-0 Enforcing=1 已验证；DP-1 暂列部分正常待复测' : 'Linux 6.18.67-4k LTS, Day-0 Enforcing=1 verified; DP-1 Partial pending retest' }}</td>
                <td><a :href="docUrl('/devices/xiaomi-dijun')">{{ isZh ? '档案' : 'Profile' }}</a> / <a :href="docUrl('/ops/known-issues')">{{ isZh ? '已知问题' : 'Issues' }}</a></td>
              </tr>
              <tr>
                <td><strong>{{ isZh ? '华为 MatePad Air 2024' : 'HUAWEI MatePad Air 2024' }}</strong><br><code>BKY-W20N</code></td>
                <td><code>hisilicon,charlotte</code><br><small>tablet / arm64</small></td>
                <td><StageBadge type="stage-0" :text="isZh ? '筹备专题' : 'Prep Topic'" /></td>
                <td>{{ isZh ? '公开安全架构定位与多仓收敛方向规划中（维护者实机）' : 'Public security positioning & multi-repo convergence roadmap (maintainer device)' }}</td>
                <td><a :href="docUrl('/devices/huawei-bky-w20n')">{{ isZh ? '专题' : 'Topic' }}</a></td>
              </tr>
              <tr>
                <td><strong>{{ isZh ? '华为擎云 L420x' : 'HUAWEI Qingyun L420x' }}</strong><br><code>qingyun-l420x</code></td>
                <td><code>HiSilicon Kirin 9000C</code><br><small>laptop / arm64</small></td>
                <td><StageBadge type="stage-1" :text="isZh ? 'Stage 1 基础启动' : 'Stage 1 Minimal Boot'" /></td>
                <td>{{ isZh ? '原厂 UOS 5.10.97 未改内核 + 可选 ion_compat.c；CPU/DRM 已出实时帧、SSH/SCP 为主、/dev/sdd7 数据盘；原生桌面受阻于 SA10，GPU/HVGR 未开始，已按许可排除 GPL-3.0 VDI' : 'Stock UOS 5.10.97 unmodified kernel + optional ion_compat.c; CPU/DRM live frames, SSH/SCP primary, /dev/sdd7 data; native desktop blocked at SA10, GPU/HVGR not started, GPL-3.0 VDI excluded' }}</td>
                <td><a :href="docUrl('/devices/huawei-qingyun-l420x')">{{ isZh ? '档案' : 'Profile' }}</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Section 2: Dual-Org Repository Quick Card (Anti-Mistake Clone Callout) -->
    <section class="paeonia-section">
      <div class="paeonia-section-head">
        <div>
          <h2 class="paeonia-section-title">
            {{ isZh ? '双组织仓库速查卡' : 'Dual-Org Repository Quick Card' }}
          </h2>
          <p class="paeonia-section-sub">
            {{
              isZh
                ? '跨芯片核心仓与分芯片移植仓物理分离，联合 6 座开源 K/U/F 及伴生仓构成全生态 19 仓拓扑。'
                : 'Cross-silicon core/tooling repos and per-silicon BSP/kernel repos are physically separated alongside 6 companion repos (19 total).'
            }}
          </p>
        </div>
        <a :href="docUrl('/guide/getting-started')" class="showcase-more-link">
          {{ isZh ? '完整 19 仓归仓表' : 'Full 19-Repo Map' }} &rarr;
        </a>
      </div>

      <div class="clone-warn-card">
        <div class="clone-warn-title">
          {{ isZh ? '避坑提示：切勿直接 git clone 组织主页' : 'Tip: Do NOT git clone the Organization URL' }}
        </div>
        <p class="clone-warn-desc">
          {{
            isZh
              ? 'https://github.com/PaeoniaOS 与 https://github.com/PaeoniaOS-Devices 是 GitHub 组织主页，不是单个 Git 仓库。请按需克隆具体子仓库：'
              : 'https://github.com/PaeoniaOS and https://github.com/PaeoniaOS-Devices are GitHub organization pages, not Git repositories. Clone individual repositories:'
          }}
        </p>
        <div class="clone-cmd-grid">
          <div class="track-cmd"><code>git clone https://github.com/PaeoniaOS/docs.git</code></div>
          <div class="track-cmd"><code>git clone https://github.com/PaeoniaOS/core.git</code></div>
          <div class="track-cmd"><code>git clone https://github.com/PaeoniaOS/builder.git</code></div>
          <div class="track-cmd"><code>git clone https://github.com/PaeoniaOS/recovery.git</code></div>
        </div>
      </div>

      <RepoGrid scope="all" />
    </section>

    <!-- Section 3: Two Porting Approaches -->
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
        <a :href="docUrl('/guide/ci-and-building')" class="paeonia-card paeonia-card-link entry-card">
          <div class="entry-kicker">01</div>
          <h3 class="entry-title">{{ isZh ? 'CI 自编译与新机移植' : 'CI Building & Porting' }}</h3>
          <p class="entry-desc">
            {{
              isZh
                ? '了解开源仓库 GitHub Actions 自动构建、BYOF 本地合成边界，以及 Stage 0-4 移植指南。'
                : 'Understand open-source GitHub Actions CI builds, local BYOF synthesis limits, and the Stage 0-4 porting playbook.'
            }}
          </p>
        </a>

        <a :href="docUrl('/ops/')" class="paeonia-card paeonia-card-link entry-card">
          <div class="entry-kicker">02</div>
          <h3 class="entry-title">{{ isZh ? '刷机防砖、侧载与抓日志' : 'Flashing, Sideload & Logs' }}</h3>
          <p class="entry-desc">
            {{
              isZh
                ? '查阅先小分区后 super、切槽重启刷盘、HDC 侧载自签名、hilog/dmesg 采集与隐私脱敏清单。'
                : 'Check small-partitions-first flashing, reboot-bootloader slot flushes, HDC sideloading, and log redaction checklists.'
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
                ? 'PaeoniaOS 并非独立操作系统或新发行版，而是将 HarmonyOS 与 OpenHarmony 移植到非原生硬件的开源项目。所有公开 Git 仓库仅存放纯 UTF-8 源码、声明式配方、矢量资源与文档（零闭源固件与零商业二进制）。欢迎通过 GitHub Issues、Discussions 与附带 DCO 1.1 签名的 PR 参与共建。'
                : 'PaeoniaOS is not a standalone operating system or distribution. It is an open-source porting project for running HarmonyOS & OpenHarmony on non-native hardware. All public Git repositories hold UTF-8 source code, declarative recipes, vector assets, and documentation only (zero proprietary firmware or commercial binaries). Issues, Discussions, and DCO-signed PRs are welcome.'
            }}
          </p>
          <div class="status-links">
            <a :href="docUrl('/legal/compliance')" class="status-pill-link">
              {{ isZh ? '开源合规与 BYOF 政策' : 'Compliance & BYOF Policy' }}
            </a>
            <a :href="docUrl('/community/acknowledgements#sponsorship')" class="status-pill-link">
              {{ isZh ? '自愿赞赏与致谢' : 'Sponsorship & Credits' }}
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
            <a :href="docUrl('/community/acknowledgements#community-channels')" class="channel-chip">
              <span>{{ isZh ? 'QQ 交流群' : 'QQ Group' }}</span><code>913205784</code>
            </a>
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
.snapshot-table-host .paeonia-table-wrap {
  margin: 0;
}

.clone-warn-card {
  margin: 0 0 18px;
  padding: 16px 18px;
  border-radius: 12px;
  border: 1px solid rgba(217, 119, 6, 0.34);
  border-left: 4px solid #D97706;
  background: var(--paeonia-surface-soft);
}

.clone-warn-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--vp-c-text-1);
  margin-bottom: 6px;
}

.clone-warn-desc {
  margin: 0 0 12px;
  font-size: 0.86rem;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.clone-cmd-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

@media (max-width: 720px) {
  .clone-cmd-grid {
    grid-template-columns: 1fr;
  }
}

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
