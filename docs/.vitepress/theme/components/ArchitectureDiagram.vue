<!-- SPDX-License-Identifier: Apache-2.0 -->
<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

defineProps<{
  diagram: 'layered-stack' | 'boot-pipeline' | 'gpu-bridge' | 'sidecar-ipc' | 'recovery-layers'
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.toLowerCase().startsWith('zh'))
</script>

<template>
  <div class="paeonia-diagram-wrap">
    <!-- 1. Layered Stack & Dual-Org Boundary (22 Public Repos / 8 SoCs / 12 Devices) -->
    <svg v-if="diagram === 'layered-stack'" viewBox="0 0 960 476" role="img" :aria-label="isZh ? 'PaeoniaOS 分层架构与双组织 22 仓边界图' : 'PaeoniaOS Layered Architecture and 22-Repo Dual-Org Boundary'">
      <!-- Layer 1: OpenHarmony Userland -->
      <rect x="24" y="16" width="912" height="60" rx="10" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" stroke-width="1.5" />
      <text x="44" y="40" fill="var(--paeonia-svg-text)" font-size="14" font-weight="700">
        {{ isZh ? 'HarmonyOS / OpenHarmony 用户态（由 PaeoniaOS 开源适配层承接，并非独立操作系统）' : 'HarmonyOS / OpenHarmony Userland (PaeoniaOS open adaptation layers, not a standalone OS)' }}
      </text>
      <text x="44" y="61" fill="var(--paeonia-svg-muted)" font-size="12">
        {{ isZh ? 'Musl libc | ArkUI | RenderService | samgr | hilogd | HDF / HDI 接口契约' : 'Musl libc | ArkUI | RenderService | samgr | hilogd | HDF / HDI Contracts' }}
      </text>

      <!-- Layer 2: PaeoniaOS Core Org (11 Public Repos) -->
      <rect x="24" y="90" width="592" height="106" rx="10" fill="var(--paeonia-svg-card-brand)" stroke="var(--paeonia-svg-border-brand)" stroke-width="1.6" />
      <text x="44" y="114" fill="var(--paeonia-svg-border-brand)" font-size="13.5" font-weight="700">
        {{ isZh ? 'PaeoniaOS 主组织核心运行时与工具链（11 座公开仓，含 PaeoniaOS 主仓）' : 'PaeoniaOS Core Runtime &amp; Tooling (11 Public Repos incl. Hub)' }}
      </text>
      <rect x="44" y="126" width="126" height="24" rx="6" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" />
      <text x="107" y="142" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="11.5">early-bringup</text>
      <rect x="180" y="126" width="138" height="24" rx="6" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" />
      <text x="249" y="142" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="11.5">sidecar-runtime</text>
      <rect x="328" y="126" width="130" height="24" rx="6" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" />
      <text x="393" y="142" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="11.5">hybris-bridge</text>
      <rect x="468" y="126" width="130" height="24" rx="6" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" />
      <text x="533" y="142" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="11.5">android-container</text>
      <text x="44" y="170" fill="var(--paeonia-svg-muted)" font-size="11.5">
        {{ isZh ? 'device-parts（控制中心、120Hz 动效）| builder + gki-sdk + devices + docs + .github' : 'device-parts (control-center, 120Hz bootanimation) | builder + gki-sdk + devices + docs + .github' }}
      </text>
      <text x="44" y="187" fill="var(--paeonia-svg-border-teal)" font-size="11" font-weight="600">
        {{ isZh ? '共享驱动池：mesa-ohos（MIT：Turnip / Freedreno / PowerVR / PanVK / Venus）与 ohos-kernel-drivers（GPL-2.0-only）' : 'Shared Pools: mesa-ohos (MIT: Turnip / Freedreno / PowerVR / PanVK / Venus) &amp; ohos-kernel-drivers (GPL-2.0-only)' }}
      </text>

      <!-- Side boxes: Recovery & Plugin -->
      <rect x="632" y="90" width="304" height="49" rx="10" fill="var(--paeonia-svg-card-teal)" stroke="var(--paeonia-svg-border-teal)" stroke-width="1.5" />
      <text x="648" y="111" fill="var(--paeonia-svg-text)" font-size="12.5" font-weight="700">
        {{ isZh ? '图形恢复环境（PaeoniaOS Recovery）' : 'PaeoniaOS/recovery (Apache-2.0)' }}
      </text>
      <text x="648" y="129" fill="var(--paeonia-svg-muted)" font-size="11">
        {{ isZh ? 'LVGL v9.2 | HDC 线刷 | Fastbootd' : 'LVGL v9.2 | HDC Sideload | Fastbootd' }}
      </text>

      <rect x="632" y="147" width="304" height="49" rx="10" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" stroke-width="1.5" stroke-dasharray="5 3" />
      <text x="648" y="168" fill="var(--paeonia-svg-text)" font-size="12.5" font-weight="700">
        {{ isZh ? 'PaeoniaOS/plugin（多许可证）' : 'PaeoniaOS/plugin (Multi-license)' }}
      </text>
      <text x="648" y="186" fill="var(--paeonia-svg-muted)" font-size="10.8">
        {{ isZh ? '按插件目录独立隔离，不与核心层静态链接' : 'Per-directory isolated plugins (no static link to core)' }}
      </text>

      <!-- Layer 3: PaeoniaOS-Devices 2+2 Architecture -->
      <rect x="24" y="210" width="912" height="106" rx="10" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border-brand)" stroke-width="1.5" />
      <text x="44" y="234" fill="var(--paeonia-svg-text)" font-size="13.5" font-weight="700">
        {{ isZh ? 'PaeoniaOS-Devices 2+2 芯片与机型层（5 座公开仓 + 47 座私仓 | 8 芯片平台 / 12 台机型）' : 'PaeoniaOS-Devices 2+2 Silicon &amp; Device Layer (5 Public + 47 Private | 8 SoCs / 12 Devices)' }}
      </text>
      <text x="44" y="256" fill="var(--paeonia-svg-muted)" font-size="11.5">
        {{ isZh ? '<vendor>-<soc>-bsp（Apache-2.0）：显示 VDI、GPU/HDR、VPU/NPU、相机、蜂窝、音频、电源与恢复平台 HAL' : '<vendor>-<soc>-bsp (Apache-2.0): display-vdi, gpu-hdr-opencl, vpu/npu-bridge, camera, ril, audio-bt-dac, power-typec, recovery-platform' }}
      </text>
      <text x="44" y="276" fill="var(--paeonia-svg-muted)" font-size="11.5">
        {{ isZh ? '单机层：<brand>-<codename>-overlay（Apache-2.0）+ 永久私有 <brand>-<codename>-firmware + 高通复用池 qualcomm-common' : 'Device Layer: <brand>-<codename>-overlay (Apache-2.0) + permanent-private -firmware + shared qualcomm-common' }}
      </text>
      <text x="44" y="300" fill="var(--paeonia-svg-border-brand)" font-size="11.5" font-weight="600">
        {{ isZh ? '公开伴生轨：Hi-Jiajun 6 座开源 K/U/F 与设备树仓，合计 22 座活跃公开仓' : 'Companion Tracks: 6 public Hi-Jiajun open-silicon K/U/F &amp; DT repos (22 active public repos total)' }}
      </text>

      <!-- UAPI Boundary -->
      <rect x="24" y="330" width="912" height="32" rx="8" fill="var(--paeonia-svg-card-uapi)" stroke="var(--paeonia-svg-border)" stroke-width="1.2" stroke-dasharray="6 4" />
      <text x="480" y="351" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="12" font-weight="700">
        {{ isZh ? 'Linux 内核 UAPI 边界（Linux-syscall-note: ioctl / DRM-KMS / DMA-BUF / sysfs / procfs）' : 'Linux Kernel UAPI Boundary (Linux-syscall-note: ioctl / DRM-KMS / DMA-BUF / sysfs / procfs)' }}
      </text>

      <!-- Layer 4: Kernel -->
      <rect x="24" y="376" width="912" height="82" rx="10" fill="var(--paeonia-svg-card-kernel)" stroke="var(--paeonia-svg-border-kernel)" stroke-width="1.6" />
      <text x="44" y="402" fill="var(--paeonia-svg-border-kernel)" font-size="14" font-weight="700">
        {{ isZh ? 'PaeoniaOS-Devices/<vendor>-<soc>-kernel + PaeoniaOS/ohos-kernel-drivers（GPL-2.0-only）' : 'PaeoniaOS-Devices/<vendor>-<soc>-kernel + PaeoniaOS/ohos-kernel-drivers (GPL-2.0-only)' }}
      </text>
      <text x="44" y="425" fill="var(--paeonia-svg-muted)" font-size="12">
        {{ isZh ? '纯文本 DTS/ACPI 叠加层 | Linux 6.x GKI 与主线补丁栈（accesstokenid / ashmem / ion-compat / F2FS HMFS ioctl）' : 'Pure-text DTS/ACPI Overlays | Linux 6.x GKI &amp; Mainline Patches (accesstokenid / ashmem / ion-compat / F2FS HMFS ioctl)' }}
      </text>
      <text x="44" y="445" fill="var(--paeonia-svg-muted)" font-size="11.5">
        {{ isZh ? '树外 .ko 驱动源码与多 LTS Kconfig 片段（零闭源编译产物）' : 'Out-of-tree .ko driver sources &amp; multi-LTS Kconfig fragments (zero compiled binaries)' }}
      </text>
    </svg>

    <!-- 2. Two-Stage Boot Pipeline -->
    <svg v-else-if="diagram === 'boot-pipeline'" viewBox="0 0 960 272" role="img" :aria-label="isZh ? '两级启动链与 switch_root 流程图' : 'Two-Stage Boot and switch_root Pipeline'">
      <defs>
        <marker id="arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--paeonia-svg-border-brand)" />
        </marker>
      </defs>

      <!-- Step 1 -->
      <rect x="16" y="34" width="180" height="176" rx="10" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" stroke-width="1.5" />
      <text x="32" y="60" fill="var(--paeonia-svg-muted)" font-size="11" font-weight="700">{{ isZh ? '01 / 引导程序' : '01 / BOOTLOADER' }}</text>
      <text x="32" y="82" fill="var(--paeonia-svg-text)" font-size="13.5" font-weight="700">{{ isZh ? '原厂引导链与 AVB' : 'Stock Boot &amp; AVB' }}</text>
      <text x="32" y="108" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? 'boot_{a,b}（GKI 内核）' : 'boot_{a,b} (GKI Image)' }}</text>
      <text x="32" y="129" fill="var(--paeonia-svg-muted)" font-size="11.5">init_boot + vendor_boot</text>
      <text x="32" y="150" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? 'dtbo 与 vbmeta 校验' : 'dtbo + vbmeta flags' }}</text>
      <text x="32" y="182" fill="var(--paeonia-svg-border-teal)" font-size="11" font-weight="600">{{ isZh ? '保留底层引导链不变' : 'Low-level chain stock' }}</text>

      <line x1="196" y1="122" x2="224" y2="122" stroke="var(--paeonia-svg-border-brand)" stroke-width="2" marker-end="url(#arr-b)" />

      <!-- Step 2 -->
      <rect x="228" y="20" width="264" height="204" rx="10" fill="var(--paeonia-svg-card-brand)" stroke="var(--paeonia-svg-border-brand)" stroke-width="1.6" />
      <text x="244" y="46" fill="var(--paeonia-svg-border-brand)" font-size="11" font-weight="700">{{ isZh ? '02 / Stage-1 引导' : '02 / STAGE-1 PID1' }}</text>
      <text x="244" y="68" fill="var(--paeonia-svg-text)" font-size="13.5" font-weight="700">early-bringup / init_early</text>
      <text x="244" y="94" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '1. 挂载 /proc、/sys、/dev（0755）' : '1. /proc, /sys, /dev (chmod 0755)' }}</text>
      <text x="244" y="114" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '2. misc+0x1000 与 USB 复合通道' : '2. misc+0x1000 + USB ACM console' }}</text>
      <text x="244" y="134" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '3. 解析 super LP 映射 dm-linear' : '3. Parse super LP → dm-linear' }}</text>
      <text x="244" y="154" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '4. 加载早期 .ko（安全处理 EEXIST）' : '4. Load early .ko (EEXIST safe)' }}</text>
      <text x="244" y="174" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '5. 挂载 OpenHarmony 根至 /usr' : '5. Mount OpenHarmony root → /usr' }}</text>
      <text x="244" y="202" fill="var(--paeonia-svg-border-brand)" font-size="11.5" font-weight="600">fstab.required &rarr; switch_root</text>

      <line x1="492" y1="122" x2="520" y2="122" stroke="var(--paeonia-svg-border-brand)" stroke-width="2" marker-end="url(#arr-b)" />

      <!-- Step 3 -->
      <rect x="524" y="34" width="204" height="176" rx="10" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" stroke-width="1.5" />
      <text x="540" y="60" fill="var(--paeonia-svg-muted)" font-size="11" font-weight="700">{{ isZh ? '03 / Stage-2 初始化' : '03 / STAGE-2 INIT' }}</text>
      <text x="540" y="82" fill="var(--paeonia-svg-text)" font-size="13" font-weight="700">/bin/init --second-stage</text>
      <text x="540" y="108" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '/system、/vendor（EROFS）' : '/system, /vendor (EROFS)' }}</text>
      <text x="540" y="129" fill="var(--paeonia-svg-muted)" font-size="11.5">/sys_prod, /chip_prod</text>
      <text x="540" y="150" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '/data（F2FS + HMFS ioctl）' : '/data (F2FS + HMFS ioctl)' }}</text>
      <text x="540" y="182" fill="var(--paeonia-svg-border-teal)" font-size="11" font-weight="600">{{ isZh ? 'ro,norecovery 只读挂载保护' : 'modem/nvram: ro,norecovery' }}</text>

      <line x1="728" y1="122" x2="756" y2="122" stroke="var(--paeonia-svg-border-brand)" stroke-width="2" marker-end="url(#arr-b)" />

      <!-- Step 4 -->
      <rect x="760" y="34" width="184" height="176" rx="10" fill="var(--paeonia-svg-card-teal)" stroke="var(--paeonia-svg-border-teal)" stroke-width="1.5" />
      <text x="776" y="60" fill="var(--paeonia-svg-border-teal)" font-size="11" font-weight="700">{{ isZh ? '04 / 用户态就绪' : '04 / USERLAND' }}</text>
      <text x="776" y="82" fill="var(--paeonia-svg-text)" font-size="13.5" font-weight="700">{{ isZh ? '服务与图形就绪' : 'Services Ready' }}</text>
      <text x="776" y="108" fill="var(--paeonia-svg-muted)" font-size="11.5">samgr / hilogd / hdcd</text>
      <text x="776" y="129" fill="var(--paeonia-svg-muted)" font-size="11.5">hdf_devmgr / VDI</text>
      <text x="776" y="150" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? 'Bionic Sidecar（只读）' : 'Bionic Sidecar (ro)' }}</text>
      <text x="776" y="182" fill="var(--paeonia-svg-text)" font-size="11" font-weight="600">RenderService + ArkUI</text>

      <text x="480" y="252" text-anchor="middle" fill="var(--paeonia-svg-muted)" font-size="11.5">
        {{ isZh ? '故障快速回退：保留 _a 槽原厂逻辑分区不动，fastboot set_active a 即可切回原系统' : 'Safe Rollback: Keep stock _a logical partitions untouched; fastboot set_active a restores stock OS' }}
      </text>
    </svg>

    <!-- 3. Dual-Engine TPIDR_EL0 GPU Bridge -->
    <svg v-else-if="diagram === 'gpu-bridge'" viewBox="0 0 960 294" role="img" :aria-label="isZh ? '双引擎图形路由与 GPU 跨 ABI 桥接层架构' : 'Dual-Engine Graphics Router and TPIDR_EL0 GPU Cross-ABI Bridge'">
      <defs>
        <marker id="arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--paeonia-svg-border-brand)" />
        </marker>
        <marker id="arr-g-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--paeonia-svg-border-teal)" />
        </marker>
      </defs>

      <!-- Caller -->
      <rect x="16" y="90" width="194" height="110" rx="10" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" stroke-width="1.5" />
      <text x="32" y="118" fill="var(--paeonia-svg-text)" font-size="13.5" font-weight="700">{{ isZh ? 'OpenHarmony 渲染线程' : 'OpenHarmony Thread' }}</text>
      <text x="32" y="142" fill="var(--paeonia-svg-muted)" font-size="12">Musl libc TPIDR_EL0</text>
      <text x="32" y="168" fill="var(--paeonia-svg-border-brand)" font-size="11.5" font-weight="600">EGL / GLES / Vulkan</text>

      <line x1="210" y1="145" x2="244" y2="145" stroke="var(--paeonia-svg-border-brand)" stroke-width="2" marker-end="url(#arr-g)" />

      <!-- Router -->
      <rect x="248" y="74" width="224" height="142" rx="10" fill="var(--paeonia-svg-card-brand)" stroke="var(--paeonia-svg-border-brand)" stroke-width="1.6" />
      <text x="264" y="102" fill="var(--paeonia-svg-border-brand)" font-size="13.5" font-weight="700">{{ isZh ? 'hybris-bridge 图形路由' : 'hybris-bridge Router' }}</text>
      <text x="264" y="124" fill="var(--paeonia-svg-muted)" font-size="11.5">PaeoniaOS/core/hybris-bridge</text>
      <text x="264" y="149" fill="var(--paeonia-svg-text)" font-size="11.5">{{ isZh ? '自动检测本地 GPU 引擎' : 'Detects available GPU engine' }}</text>
      <text x="264" y="171" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '统一零拷贝 DMA-BUF 缓冲' : 'Unified zero-copy DMA-BUF' }}</text>
      <text x="264" y="193" fill="var(--paeonia-svg-muted)" font-size="11">{{ isZh ? 'sync_file 栅栏 → composer_vdi' : 'sync_file fence → composer_vdi' }}</text>

      <!-- Branch A: Mesa -->
      <path d="M 472 112 L 496 112 L 496 68 L 516 68" fill="none" stroke="var(--paeonia-svg-border-teal)" stroke-width="2" marker-end="url(#arr-g-teal)" />
      <rect x="520" y="20" width="424" height="96" rx="10" fill="var(--paeonia-svg-card-teal)" stroke="var(--paeonia-svg-border-teal)" stroke-width="1.5" />
      <text x="538" y="48" fill="var(--paeonia-svg-border-teal)" font-size="13.5" font-weight="700">
        {{ isZh ? '路线 A / 回退：开源 Mesa 3D 驱动' : 'Route A / Fallback: Open-Source Mesa 3D' }}
      </text>
      <text x="538" y="72" fill="var(--paeonia-svg-text)" font-size="12">Turnip / Freedreno | PowerVR | PanVK / Venus</text>
      <text x="538" y="94" fill="var(--paeonia-svg-muted)" font-size="11.5">
        {{ isZh ? 'RADV / ANV / Iris / llvmpipe (PC/x86_64) | 零闭源依赖' : 'RADV / ANV / Iris / llvmpipe (PC/x86_64) | Zero proprietary blobs' }}
      </text>

      <!-- Branch B: GPU Cross-ABI Bridge -->
      <path d="M 472 178 L 496 178 L 496 206 L 516 206" fill="none" stroke="var(--paeonia-svg-border-brand)" stroke-width="2" marker-end="url(#arr-g)" />
      <rect x="520" y="136" width="424" height="138" rx="10" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border-brand)" stroke-width="1.6" />
      <text x="538" y="164" fill="var(--paeonia-svg-text)" font-size="13.5" font-weight="700">
        {{ isZh ? '路线 B：GPU 跨 ABI 桥接层（TPIDR_EL0 双 TLS 切换）' : 'Route B: GPU Cross-ABI Bridge (TPIDR_EL0 Dual-TLS)' }}
      </text>
      <text x="538" y="188" fill="var(--paeonia-svg-muted)" font-size="11.5">1. {{ isZh ? '保存 Musl TPIDR_EL0，切换至配对 Bionic TCB' : 'Save Musl TPIDR_EL0 and switch to paired Bionic TCB' }}</text>
      <text x="538" y="209" fill="var(--paeonia-svg-muted)" font-size="11.5">2. {{ isZh ? '进程内调用本地驱动（零拷贝 DMA-BUF + sync_file）' : 'Call local vendor GPU (0-copy DMA-BUF + sync_file)' }}</text>
      <text x="538" y="230" fill="var(--paeonia-svg-muted)" font-size="11.5">3. {{ isZh ? '原子恢复 Musl TPIDR_EL0 并返回调用线程' : 'Restore Musl TPIDR_EL0 and return to caller thread' }}</text>
      <text x="538" y="256" fill="var(--paeonia-svg-border-brand)" font-size="11.5" font-weight="600">
        {{ isZh ? '.text + .data.rel.ro | 零 TEXTREL | 兼容 ARMv9 PAC/BTI' : '.text + .data.rel.ro | Zero TEXTREL | ARMv9 PAC/BTI safe' }}
      </text>
    </svg>

    <!-- 4. Isolated Bionic Sidecar IPC -->
    <svg v-else-if="diagram === 'sidecar-ipc'" viewBox="0 0 960 270" role="img" :aria-label="isZh ? '隔离态 Bionic Sidecar 与跨命名空间 IPC 架构' : 'Isolated Bionic Sidecar and Cross-Namespace IPC'">
      <defs>
        <marker id="arr-i" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--paeonia-svg-border-brand)" />
        </marker>
      </defs>

      <!-- Left: OpenHarmony Musl Namespace -->
      <rect x="16" y="22" width="296" height="224" rx="12" fill="var(--paeonia-svg-card-brand)" stroke="var(--paeonia-svg-border-brand)" stroke-width="1.6" />
      <text x="36" y="50" fill="var(--paeonia-svg-border-brand)" font-size="13.5" font-weight="700">
        {{ isZh ? 'OpenHarmony Musl 命名空间' : 'OpenHarmony Musl Namespace' }}
      </text>
      <text x="36" y="72" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '标准 HDI / VDI 前端服务' : 'Standard HDI / VDI Frontends' }}</text>
      <rect x="36" y="88" width="256" height="28" rx="6" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" />
      <text x="164" y="106" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="11.5">{{ isZh ? '编解码 HDI（VPU）/ 媒体 DRM' : 'Codec HDI (VPU) / Media DRM' }}</text>
      <rect x="36" y="124" width="256" height="28" rx="6" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" />
      <text x="164" y="142" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="11.5">{{ isZh ? '相机 HDI / NPU 客户端' : 'Camera HDI / NPU Client' }}</text>
      <rect x="36" y="160" width="256" height="28" rx="6" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" />
      <text x="164" y="178" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="11.5">{{ isZh ? '音频 HDI / 蜂窝 HRil' : 'Audio HDI / Cellular HRil' }}</text>
      <rect x="36" y="196" width="256" height="28" rx="6" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border)" />
      <text x="164" y="214" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="11.5">
        {{ isZh ? 'Android 容器运行时宿主' : 'Android Container Runtime Host' }}
      </text>

      <!-- Middle: Typed IPC Channel -->
      <line x1="316" y1="116" x2="364" y2="116" stroke="var(--paeonia-svg-border-brand)" stroke-width="2" marker-end="url(#arr-i)" />
      <line x1="364" y1="154" x2="316" y2="154" stroke="var(--paeonia-svg-border-brand)" stroke-width="2" marker-end="url(#arr-i)" />

      <rect x="368" y="44" width="224" height="178" rx="10" fill="var(--paeonia-svg-card-uapi)" stroke="var(--paeonia-svg-border)" stroke-width="1.4" stroke-dasharray="5 3" />
      <text x="480" y="74" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="13.5" font-weight="700">{{ isZh ? '强类型 Unix IPC' : 'Typed Unix IPC' }}</text>
      <text x="480" y="102" text-anchor="middle" fill="var(--paeonia-svg-border-brand)" font-size="12" font-weight="600">SOCK_SEQPACKET</text>
      <text x="480" y="126" text-anchor="middle" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? 'SO_PEERCRED 对端鉴权' : 'SO_PEERCRED auth' }}</text>
      <text x="480" y="150" text-anchor="middle" fill="var(--paeonia-svg-border-teal)" font-size="11.5" font-weight="600">{{ isZh ? 'SCM_RIGHTS 传递 FD' : 'SCM_RIGHTS FD pass' }}</text>
      <text x="480" y="174" text-anchor="middle" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '零拷贝 DMA-BUF 句柄' : '0-copy DMA-BUF handles' }}</text>
      <text x="480" y="202" text-anchor="middle" fill="var(--paeonia-svg-muted)" font-size="11">{{ isZh ? '可逐子系统替换为开源驱动' : 'Swappable with OSS drivers' }}</text>

      <line x1="596" y1="116" x2="644" y2="116" stroke="var(--paeonia-svg-border-brand)" stroke-width="2" marker-end="url(#arr-i)" />
      <line x1="644" y1="154" x2="596" y2="154" stroke="var(--paeonia-svg-border-brand)" stroke-width="2" marker-end="url(#arr-i)" />

      <!-- Right: Isolated Bionic Sidecar -->
      <rect x="648" y="22" width="296" height="224" rx="12" fill="var(--paeonia-svg-card)" stroke="var(--paeonia-svg-border-kernel)" stroke-width="1.6" />
      <text x="668" y="50" fill="var(--paeonia-svg-border-kernel)" font-size="13.5" font-weight="700">
        {{ isZh ? '隔离 Bionic Sidecar 命名空间' : 'Isolated Bionic Sidecar' }}
      </text>
      <text x="668" y="72" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '独立 mount + linker 命名空间' : 'Isolated mount + linker namespace' }}</text>
      <rect x="668" y="88" width="256" height="28" rx="6" fill="var(--paeonia-svg-card-kernel)" stroke="var(--paeonia-svg-border-kernel)" />
      <text x="796" y="106" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="11.5">{{ isZh ? '/vendor 与 /odm（MS_RDONLY 只读）' : '/vendor &amp; /odm (MS_RDONLY)' }}</text>
      <rect x="668" y="124" width="256" height="28" rx="6" fill="var(--paeonia-svg-card-teal)" stroke="var(--paeonia-svg-border-teal)" />
      <text x="796" y="142" text-anchor="middle" fill="var(--paeonia-svg-text)" font-size="11.5">{{ isZh ? 'modem / persist（ro,norecovery）' : 'modem / persist (ro,norecovery)' }}</text>
      <text x="668" y="176" fill="var(--paeonia-svg-muted)" font-size="11.5">{{ isZh ? '承载本地只读硬件服务：' : 'Hosts local read-only HALs:' }}</text>
      <text x="668" y="198" fill="var(--paeonia-svg-text)" font-size="11.5">{{ isZh ? 'VPU / NPU / 多摄 ISP 管线' : 'VPU / NPU / Multi-Camera ISP' }}</text>
      <text x="668" y="218" fill="var(--paeonia-svg-text)" font-size="11.5">{{ isZh ? '音频 DSP / 蜂窝通信 RIL' : 'Audio DSP / Cellular RIL' }}</text>
    </svg>

    <!-- 5. Recovery & Plugin Separation -->
    <svg v-else-if="diagram === 'recovery-layers'" viewBox="0 0 960 266" role="img" :aria-label="isZh ? '图形恢复环境（PaeoniaOS Recovery）分层架构' : 'PaeoniaOS Recovery Layered Architecture'">
      <!-- Top: Recovery Core -->
      <rect x="24" y="16" width="612" height="122" rx="12" fill="var(--paeonia-svg-card-brand)" stroke="var(--paeonia-svg-border-brand)" stroke-width="1.6" />
      <text x="44" y="42" fill="var(--paeonia-svg-border-brand)" font-size="14" font-weight="700">
        {{ isZh ? 'PaeoniaOS/recovery（core/ Apache-2.0 + third_party/lvgl MIT）' : 'PaeoniaOS/recovery (core/ Apache-2.0 + third_party/lvgl MIT)' }}
      </text>
      <text x="44" y="65" fill="var(--paeonia-svg-text)" font-size="12">
        {{ isZh ? '纯 C11 核心：LVGL v9.2 120fps | 关机充电状态机（rec_charger）| 动态 A/B BCB/BCAB/DJBC' : 'Pure C11 Core: LVGL v9.2 120fps | Off-mode Charger FSM | Dynamic A/B rec_boot_ctrl' }}
      </text>
      <text x="44" y="87" fill="var(--paeonia-svg-muted)" font-size="11.5">
        {{ isZh ? 'HDC 线刷 | 流式 Sparse/ZIP64 Fastbootd | liblp | 备份与还原' : 'HDC Sideload | Streaming Sparse/ZIP64 Fastbootd | liblp | Backup/Restore' }}
      </text>
      <text x="44" y="106" fill="var(--paeonia-svg-muted)" font-size="11.5">
        {{ isZh ? '文件管理器 | 触屏终端 | 按需 Wi-Fi | 6 位 PBKDF2 PIN 锁' : 'File Manager | Touch Terminal | On-Demand Wi-Fi | 6-Digit PBKDF2 PIN' }}
      </text>
      <text x="44" y="126" fill="var(--paeonia-svg-muted)" font-size="11">
        {{ isZh ? '字标：SIL OFL 1.1 Noto Sans Medium 预计算欧氏 SDF（零闭源字体）' : 'Wordmark: Precomputed Euclidean SDF from SIL OFL 1.1 Noto Sans Medium' }}
      </text>

      <!-- Right: External GPL fetch -->
      <rect x="652" y="16" width="284" height="122" rx="12" fill="var(--paeonia-svg-card-kernel)" stroke="var(--paeonia-svg-border-kernel)" stroke-width="1.5" stroke-dasharray="5 3" />
      <text x="670" y="42" fill="var(--paeonia-svg-border-kernel)" font-size="13.5" font-weight="700">
        {{ isZh ? '构建期外部拉取（不入 Git）' : 'Build-Time External Fetch' }}
      </text>
      <text x="670" y="68" fill="var(--paeonia-svg-text)" font-size="12">f2fs-tools 1.17.0 (GPL-2.0-only)</text>
      <text x="670" y="92" fill="var(--paeonia-svg-muted)" font-size="11.5">scripts/fetch_f2fs_tools.sh</text>
      <text x="670" y="118" fill="var(--paeonia-svg-muted)" font-size="11">{{ isZh ? '独立静态编译，核心仓保持纯 Apache-2.0' : 'External build keeps core Apache-2.0' }}</text>

      <!-- Bottom: Silicon platform -->
      <rect x="24" y="156" width="912" height="92" rx="12" fill="var(--paeonia-svg-card-teal)" stroke="var(--paeonia-svg-border-teal)" stroke-width="1.5" />
      <text x="44" y="184" fill="var(--paeonia-svg-border-teal)" font-size="14" font-weight="700">
        {{ isZh ? 'PaeoniaOS-Devices/<vendor>-<soc>-bsp/common/recovery-platform/（Apache-2.0）' : 'PaeoniaOS-Devices/<vendor>-<soc>-bsp/common/recovery-platform/ (Apache-2.0)' }}
      </text>
      <text x="44" y="208" fill="var(--paeonia-svg-text)" font-size="12">
        {{ isZh ? '芯片平台适配：DRM/KMS 原子送显 | 触控与线性马达反馈 | USB ConfigFS FunctionFS（ACM + HDC + Fastbootd）' : 'Silicon Adaptation: DRM/KMS Atomic Modeset | Touch &amp; Haptics | USB ConfigFS FunctionFS (ACM + HDC + Fastbootd)' }}
      </text>
      <text x="44" y="230" fill="var(--paeonia-svg-muted)" font-size="11.5">
        {{ isZh ? '参考实现：xiaomi-xring-o1-bsp（1440x3200@120Hz DRM、CS40L26A 触觉、Stage-1 路由）' : 'Reference: xiaomi-xring-o1-bsp (1440x3200@120Hz DRM, CS40L26A haptics, Stage-1 router)' }}
      </text>
    </svg>
  </div>
</template>
