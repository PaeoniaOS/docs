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
            <img :src="withBase('/icons/device-tablet.svg')" alt="" class="paeonia-inline-icon" />{{ isZh ? '硬件适配进度速览' : 'Hardware Bring-up Snapshot' }}
          </h2>
          <p class="paeonia-section-sub">
            {{
              isZh
                ? '当前共跟踪 9 个芯片平台、13 台在研机型；下表列出重点真机验证与筹备机型，完整列表见设备矩阵。'
                : '9 SoC platforms and 13 active devices are tracked across PaeoniaOS-Devices; highlights below, full roster in the Device Matrix.'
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
                <th>{{ isZh ? '真机进展摘要' : 'Hardware Status Summary' }}</th>
                <th>{{ isZh ? '详情' : 'Docs' }}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>{{ isZh ? '小米 15S Pro' : 'Xiaomi 15S Pro' }}</strong><br><code>dijun</code></td>
                <td><code>Xiaomi XRING O1</code><br><small>phone / arm64</small></td>
                <td><StageBadge type="stage-3" /></td>
                <td>{{ isZh ? 'Linux 6.18 LTS 基线、Day-0 Enforcing=1 已验证（neverallow == 0）；DP-1 暂列部分正常' : 'Linux 6.18 LTS baseline, Day-0 Enforcing=1 verified (neverallow == 0); DP-1 currently partial' }}</td>
                <td><a :href="docUrl('/devices/xiaomi-dijun')">{{ isZh ? '档案' : 'Profile' }}</a> / <a :href="docUrl('/ops/known-issues')">{{ isZh ? '已知问题' : 'Issues' }}</a></td>
              </tr>
              <tr>
                <td><strong>{{ isZh ? '小米平板 7 Ultra' : 'Xiaomi Pad 7 Ultra' }}</strong><br><code>jinghu</code></td>
                <td><code>Xiaomi XRING O1</code><br><small>tablet / arm64</small></td>
                <td><StageBadge type="stage-2" :text="isZh ? '私有孵化' : 'Incubating'" /></td>
                <td>{{ isZh ? 'Slot-A 真机已验离电启动、3200x2136@120Hz SceneBoard 桌面、120Hz Goodix THP 触控、hdcd 与持久化 o80_data_a；Wi-Fi/音频/Enforcing 待适配' : 'Slot-A hardware verified: standalone boot, 3200x2136@120Hz SceneBoard desktop, 120Hz Goodix THP touch, hdcd, persistent o80_data_a; Wi-Fi/audio/Enforcing pending' }}</td>
                <td><a :href="docUrl('/devices/')">{{ isZh ? '矩阵' : 'Matrix' }}</a></td>
              </tr>
              <tr>
                <td><strong>{{ isZh ? '华为擎云 L420x' : 'Huawei Qingyun L420x' }}</strong><br><code>qingyun-l420x</code></td>
                <td><code>HiSilicon Kirin 9000C</code><br><small>laptop / arm64</small></td>
                <td><StageBadge type="stage-1" :text="isZh ? 'Stage 1 基础启动' : 'Stage 1 Minimal Boot'" /></td>
                <td>{{ isZh ? '原厂 UOS 5.10.97 未改内核 + 可选 ion_compat.c；CPU/DRM 已出实时帧、SSH/SCP 为主、/dev/sdd7 数据盘；原生桌面卡在 SA10，GPU/HVGR 未开始' : 'Stock UOS 5.10.97 unmodified kernel + optional ion_compat.c; CPU/DRM live frames, SSH/SCP primary, /dev/sdd7 data; native desktop blocked at SA10, GPU/HVGR not started' }}</td>
                <td><a :href="docUrl('/devices/huawei-qingyun-l420x')">{{ isZh ? '档案' : 'Profile' }}</a></td>
              </tr>
              <tr>
                <td><strong>Apple iPhone 6s / 6s Plus</strong><br><code>snowcastle</code></td>
                <td><code>Apple A9</code><br><small>phone / arm64</small></td>
                <td><StageBadge type="stage-2" :text="isZh ? 'Stage 1-2 点亮' : 'Stage 1-2'" /></td>
                <td>{{ isZh ? '16 KiB 页主线 Linux 真机点亮 OHOS 桌面，实验性 Mesa PowerVR（pvr + Zink）Vulkan 加速进行中' : '16 KiB-page mainline Linux boots OHOS desktop on hardware; experimental Mesa PowerVR (pvr + Zink) Vulkan in progress' }}</td>
                <td><a :href="docUrl('/devices/')">{{ isZh ? '矩阵' : 'Matrix' }}</a></td>
              </tr>
              <tr>
                <td><strong>{{ isZh ? '华为 MatePad Air 2024 柔光版' : 'Huawei MatePad Air 2024 (Soft Light Edition)' }}</strong><br><code>bky-w20n</code></td>
                <td><code>HiSilicon Kirin T90</code><br><small>tablet / arm64</small></td>
                <td><StageBadge type="stage-0" :text="isZh ? '私有孵化' : 'Incubating'" /></td>
                <td>{{ isZh ? '2+2 工作区就绪，共享 hisilicon-charlotte-{bsp,kernel}；安全定位与规划进行中' : '2+2 workspace ready sharing hisilicon-charlotte-{bsp,kernel}; security baseline & board bring-up planned' }}</td>
                <td><a :href="docUrl('/devices/huawei-bky-w20n')">{{ isZh ? '专题' : 'Topic' }}</a></td>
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
            <img :src="withBase('/icons/chip-soc.svg')" alt="" class="paeonia-inline-icon" />{{ isZh ? '双组织仓库速查' : 'Dual-Org Repository Map' }}
          </h2>
          <p class="paeonia-section-sub">
            {{
              isZh
                ? '双组织 16 座公开仓（PaeoniaOS 11 座 + PaeoniaOS-Devices 5 座，另含 2+2 私有孵化区）与 6 座 Hi-Jiajun 个人伴生仓物理分离；其中 ohos-kernel-drivers 与 mesa-ohos 当前为 RFC 与目录骨架（源码待合入）。'
                : '16 dual-org public repositories (11 under PaeoniaOS + 5 under PaeoniaOS-Devices, plus private 2+2 incubation) stay separate from 6 personal companion repositories under Hi-Jiajun; ohos-kernel-drivers and mesa-ohos are currently RFC / directory scaffolds (no source code yet).'
            }}
          </p>
        </div>
        <a :href="docUrl('/guide/getting-started')" class="showcase-more-link">
          {{ isZh ? '完整仓库清单' : 'Full Repository Map' }} &rarr;
        </a>
      </div>

      <div class="clone-warn-card">
        <div class="clone-warn-title">
          {{ isZh ? '提示：克隆 PaeoniaOS/PaeoniaOS 或具体子仓，不要直接 git clone 组织主页' : 'Tip: Clone PaeoniaOS/PaeoniaOS or a specific repo, not the org URL' }}
        </div>
        <p class="clone-warn-desc">
          {{
            isZh
              ? 'https://github.com/PaeoniaOS 与 https://github.com/PaeoniaOS-Devices 是组织主页。推荐从主入口仓拉取清单并用 ./paeonia 初始化工作区：'
              : 'https://github.com/PaeoniaOS and https://github.com/PaeoniaOS-Devices are org pages. Start with the entry repo and ./paeonia, or clone individual repos:'
          }}
        </p>
        <div class="clone-cmd-grid">
          <div class="track-cmd"><code>git clone https://github.com/PaeoniaOS/PaeoniaOS.git</code></div>
          <div class="track-cmd"><code>./paeonia init --device xiaomi/dijun --dry-run</code></div>
          <div class="track-cmd"><code>git clone https://github.com/PaeoniaOS/core.git</code></div>
          <div class="track-cmd"><code>git clone https://github.com/PaeoniaOS/builder.git</code></div>
        </div>
      </div>

      <RepoGrid scope="all" />
    </section>

    <!-- Section 3: Two Porting Approaches -->
    <section class="paeonia-section">
      <div class="paeonia-section-head">
        <div>
          <h2 class="paeonia-section-title">
            <img :src="withBase('/icons/kernel-gear.svg')" alt="" class="paeonia-inline-icon" />{{ isZh ? '两条构建路线' : 'Two Build Routes' }}
          </h2>
          <p class="paeonia-section-sub">
            {{
              isZh
                ? 'PaeoniaOS 不是独立操作系统，仓库里不放厂商闭源固件或商业镜像；两条路线都面向非原生硬件上的 HarmonyOS / OpenHarmony 移植。'
                : 'PaeoniaOS is not a standalone OS and hosts zero vendor firmware or commercial images. Both routes target HarmonyOS & OpenHarmony on non-native hardware.'
            }}
          </p>
        </div>
        <a :href="docUrl('/guide/byof-workflow')" class="showcase-more-link">
          {{ isZh ? '查看路线对比' : 'Compare Routes' }} &rarr;
        </a>
      </div>

      <div class="paeonia-grid-2">
        <div class="paeonia-card track-card">
          <div class="track-header">
            <span class="track-kicker">{{ isZh ? '路线 A' : 'Route A' }}</span>
            <StageBadge type="apache" text="100% Apache-2.0" />
          </div>
          <h3 class="track-title">
            {{ isZh ? '路线 A（纯开源）' : 'Route A (Pure OSS)' }}
          </h3>
          <p class="track-desc">
            {{
              isZh
                ? '基于上游开源 OpenHarmony 构建，不含闭源二进制。用于新设备早期点亮、内核 ABI 校验、DRM/KMS 送显、开源 Mesa（Turnip / Freedreno / PowerVR / PanVK / Venus）与纯开源驱动开发。'
                : 'Built from upstream OpenHarmony with zero proprietary binaries. Used for early bring-up, GKI kernel verification, DRM/KMS display, open Mesa (Turnip / Freedreno / PowerVR / PanVK / Venus), and open driver work.'
            }}
          </p>
          <div class="track-cmd"><code>paeonia-builder open-base-info --arch arm64</code></div>
        </div>

        <div class="paeonia-card track-card">
          <div class="track-header">
            <span class="track-kicker">{{ isZh ? '路线 B' : 'Route B' }}</span>
            <StageBadge type="working" :text="isZh ? '本地零托管合成' : 'Zero Remote Blobs'" />
          </div>
          <h3 class="track-title">
            {{ isZh ? '路线 B（本地 BYOF）' : 'Route B (Local BYOF)' }}
          </h3>
          <p class="track-desc">
            {{
              isZh
                ? '机主在本地电脑只读读取本人已解锁设备的厂商分区（vendor / odm / vendor_boot / dtbo），叠加 PaeoniaOS 开源适配层启用硬件功能。'
                : 'Device owners read vendor partitions (vendor / odm / vendor_boot / dtbo) locally off their own unlocked hardware and combine them with PaeoniaOS open-source adaptation layers.'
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
            <img :src="withBase('/icons/book-docs.svg')" alt="" class="paeonia-inline-icon" />{{ isZh ? '文档入口' : 'Entry Points' }}
          </h2>
        </div>
      </div>

      <div class="paeonia-grid-3">
        <a :href="docUrl('/guide/ci-and-building')" class="paeonia-card paeonia-card-link entry-card">
          <div class="entry-head">
            <img :src="withBase('/icons/kernel-gear.svg')" alt="" class="entry-icon" />
            <div class="entry-kicker">01</div>
          </div>
          <h3 class="entry-title">{{ isZh ? '构建与新机移植' : 'Building & Porting' }}</h3>
          <p class="entry-desc">
            {{
              isZh
                ? '开源仓 GitHub Actions 构建边界、路线 B 本地合成，以及 Stage 0-4 移植检查步骤。'
                : 'GitHub Actions build boundaries, Route B local BYOF synthesis, and Stage 0-4 porting steps.'
            }}
          </p>
        </a>

        <a :href="docUrl('/ops/')" class="paeonia-card paeonia-card-link entry-card">
          <div class="entry-head">
            <img :src="withBase('/icons/plugin-cube.svg')" alt="" class="entry-icon" />
            <div class="entry-kicker">02</div>
          </div>
          <h3 class="entry-title">{{ isZh ? '刷机防砖与抓日志' : 'Flashing & Logs' }}</h3>
          <p class="entry-desc">
            {{
              isZh
                ? '先小分区后 super、切槽重启刷盘、HDC 侧载自签名，以及 hilog/dmesg 采集脱敏。'
                : 'Small-partitions-first flashing, reboot-bootloader slot flushes, HDC sideloading, and log redaction.'
            }}
          </p>
        </a>

        <a :href="docUrl('/legal/compliance')" class="paeonia-card paeonia-card-link entry-card">
          <div class="entry-head">
            <img :src="withBase('/icons/community-users.svg')" alt="" class="entry-icon" />
            <div class="entry-kicker">03</div>
          </div>
          <h3 class="entry-title">{{ isZh ? '合规与参与贡献' : 'Compliance & Contributing' }}</h3>
          <p class="entry-desc">
            {{
              isZh
                ? '零闭源托管边界、Apache-2.0 / GPL-2.0-only 与按插件目录独立隔离规则、DCO 1.1 签名与芯片团队入驻。'
                : 'Zero-blob boundaries, Apache-2.0 / GPL-2.0-only & per-directory plugin isolation, DCO 1.1, and silicon teams.'
            }}
          </p>
        </a>
      </div>
    </section>

    <!-- Section 5: Cohesive Community & Open-Source Status Band -->
    <section class="paeonia-section">
      <div class="paeonia-grid-2">
        <div class="paeonia-card status-band-card">
          <div class="status-kicker">{{ isZh ? '项目边界与零闭源策略' : 'Scope & Zero-Blob Policy' }}</div>
          <p class="status-text">
            {{
              isZh
                ? 'PaeoniaOS 不是独立操作系统或发行版。公开仓库只放 UTF-8 源码、声明式清单、矢量资源和文档，不含闭源固件或商业镜像。欢迎提交 Issues、Discussions 与带 DCO 1.1 签名的 PR。'
                : 'PaeoniaOS is not a standalone OS or distribution. Public repos hold UTF-8 source, declarative manifests, vector assets, and docs only, with zero vendor firmware or commercial images. Issues, Discussions, and DCO-signed PRs are welcome.'
            }}
          </p>
          <div class="status-links">
            <a :href="docUrl('/legal/compliance')" class="status-pill-link">
              {{ isZh ? '合规与 BYOF 政策' : 'Compliance & BYOF Policy' }}
            </a>
            <a :href="docUrl('/community/acknowledgements#acknowledgements')" class="status-pill-link">
              {{ isZh ? '开源致谢与赞赏' : 'Acknowledgements & Support' }}
            </a>
          </div>
        </div>

        <div class="paeonia-card status-band-card">
          <div class="status-kicker">{{ isZh ? '社区渠道与非官方声明' : 'Community & Non-Affiliation' }}</div>
          <div class="channel-grid">
            <a href="https://github.com/PaeoniaOS/PaeoniaOS" target="_blank" rel="noopener noreferrer" class="channel-chip">
              <span>Hub</span><code>PaeoniaOS/PaeoniaOS</code>
            </a>
            <a href="https://github.com/PaeoniaOS-Devices" target="_blank" rel="noopener noreferrer" class="channel-chip">
              <span>Org</span><code>PaeoniaOS-Devices</code>
            </a>
            <a href="https://github.com/PaeoniaOS/PaeoniaOS/discussions" target="_blank" rel="noopener noreferrer" class="channel-chip">
              <span>Discussions</span><code>PaeoniaOS</code>
            </a>
            <a :href="docUrl('/community/acknowledgements#community-channels')" class="channel-chip">
              <span>{{ isZh ? 'QQ 群' : 'QQ Group' }}</span><code>913205784</code>
            </a>
          </div>
          <p class="non-affil-note">
            {{
              isZh
                ? 'PaeoniaOS 为独立非营利开源移植项目，与华为、海思、开放原子开源基金会、小米、高通、联发科、Apple、Arm 或任何硬件厂商无隶属或背书关系。'
                : 'PaeoniaOS is an independent, non-profit open-source porting project with no affiliation with or endorsement from Huawei, HiSilicon, the OpenAtom Foundation, Xiaomi, Qualcomm, MediaTek, Apple, Arm, or any OEM.'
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

.entry-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.entry-icon {
  width: 24px;
  height: 24px;
}

.dark .entry-icon {
  filter: brightness(1.22) saturate(1.1);
}

.entry-kicker {
  font-family: var(--vp-font-family-mono);
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--vp-c-brand-1);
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
