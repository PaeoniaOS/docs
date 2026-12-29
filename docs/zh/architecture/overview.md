# 系统架构总览

PaeoniaOS 是面向 ARM64 与 x86_64 硬件的 HarmonyOS / OpenHarmony 移植适配层，并非独立操作系统或发行版。仓内不托管闭源二进制，保持明确的许可证物理边界，同时支持 **路线 A（纯开源）** 与 **路线 B（本地 BYOF）** 本地只读固件复用。

## 生态仓库全景图

<img class="vp-diagram-light" src="/diagrams/ecosystem-map-zh-light.svg" alt="PaeoniaOS 22 座活跃公开仓生态全景图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/ecosystem-map-zh-dark.svg" alt="PaeoniaOS 22 座活跃公开仓生态全景图（深色）" />

## 分层结构与组织边界

<ArchitectureDiagram diagram="layered-stack" />

当前公开仓共 22 座，分为 `PaeoniaOS`（11 座）、`PaeoniaOS-Devices`（5 座）与 `Hi-Jiajun`（6 座开源 K/U/F 及伴生仓）。将跨芯片运行时与芯片平台专属代码拆仓，可把 `Apache-2.0` 用户态与 `GPL-2.0-only` 内核源码物理隔离，同时让同芯片多款机型复用同一套适配层。

### 跨芯片核心与公共栈（`PaeoniaOS/*`，11 座公开仓）

- `PaeoniaOS/PaeoniaOS` 作为项目主入口仓，`.github` 与 `docs` 存放组织规范、CI 门禁和文档站。
- `core`、`recovery`、`builder`、`gki-sdk` 与 `devices` 存放芯片无关的 C/C++/ArkTS 运行时组件、图形恢复环境（PaeoniaOS Recovery）、构建 Schema、GKI ABI/KMI 检查工具与设备清单。设备仓不拷贝 `PaeoniaOS/*` 源码，仅在 `device.yaml` 中通过 `compatibility.core_min_version` 和 `builder_min_version` 声明最低版本。
- `mesa-ohos` 维护面向 OpenHarmony 的 Mesa 3D 驱动，覆盖 `Turnip`、`Freedreno FD5xx`、`PowerVR`（`pvr` + Zink）、`PanVK` 与 `Venus`。
- `ohos-kernel-drivers`（`GPL-2.0-only`）集中提供公共鸿蒙内核子系统（`accesstokenid`、`ashmem`、`ion-compat`）与多 LTS 版本 Kconfig 片段。
- `plugin` 将强著佐权或混合协议的可选插件（如 `GPL-2.0-or-later` 的 `cb1-hdr`）按插件目录独立隔离在 `plugins/<id>/` 下（不与核心层静态链接，依据 `GPLv2 Section 2`）。

### 芯片适配层与内核（`PaeoniaOS-Devices/*`，5 座公开仓）

`PaeoniaOS-Devices` 采用标准 `2+2` 架构：芯片级共享层为 `<vendor>-<soc>-{bsp,kernel}`，机型层为 `<brand>-<codename>-{overlay,firmware}`，并设跨代高通共享池 `qualcomm-common`。组织当前覆盖 9 个芯片系、13 台在研机型，公开仓为 `.github`、`xiaomi-xring-o1-{bsp,kernel}` 与 `hisilicon-charlotte-{bsp,kernel}`。

- 用户态硬件适配（`<vendor>-<soc>-bsp`，`Apache-2.0`）集中在 `common/` 下的 12 个子系统：`display-vdi`、`gpu-hdr-opencl`、`vpu-bridge`、`npu-bridge`、`camera-daemon`、`ril-bridge`、`audio-bt-dac`、`power-typec`、`peripherals`、`security-fingerprint`、`perf-standby` 与 `recovery-platform`。板级差异（屏幕几何、功放、基带、传感器清单）放进 `main` 分支下的 `profiles/<厂商>/<代号>/`，不按机型开分叉分支。
- 所有 `Apache-2.0` / `MIT` 用户态代码仅通过标准 Linux UAPI（`Linux-syscall-note`：`ioctl`、DRM/KMS、`DMA-BUF`、`sysfs`、`procfs`、`netlink`）调用 `GPL-2.0-only` 内核。
- 内核仓（`<vendor>-<soc>-kernel`，`GPL-2.0-only`）仅保存 OpenHarmony / HarmonyOS 补丁栈、纯文本 `.dts`/`.dtsi`/`.asl` 叠加层、defconfig 片段与开源树外 `.ko` 源码。

### 跨 OS 芯片开源替代轨（`Hi-Jiajun/*`，6 座公开仓）

6 座伴生仓（`xiaomi-xring-o1-kernel-modules`、`xiaomi-xring-o1-user-drivers`、`xiaomi-xring-o1-firmware`、`xiaomi-dijun-devicetree`、`mt6639-wifi7-dijun` 与 `OmniSU`）提供操作系统中立的内核模块、用户态驱动、固件安全校验器、纯文本设备树与策略工具，供下游移植仓消费。

## 子系统架构

| 专题 | 覆盖组件 | 页面 |
| :--- | :--- | :--- |
| 启动链与存储 | Stage-1 三路路由（`early-bringup` / 恢复 / 关机充电）、`misc+0x1000`、`usb-udc-guard`、双槽刷写屏障、`super`/`dm-linear`、`switch_root`、16 核 EROFS、F2FS `HMFS ioctl` | [启动链、动态分区与存储](/zh/architecture/boot-and-storage) |
| 图形桥接与 Sidecar | GPU 跨 ABI 桥接层（`TPIDR_EL0` 双 TLS 切换，ARMv9 `bti c`）、`mesa-ohos`（`Turnip`/`FD5xx`/`PowerVR`/`PanVK`/`Venus`）、`composer_vdi`/`buffer_vdi`、隔离 `Bionic Sidecar` IPC、Android 容器运行时、`K/U/F` 替代路径 | [双引擎图形桥接与 Sidecar](/zh/architecture/graphics-and-sidecar) |
| 安全与待机功耗 | Day-0 `SELinux Enforcing=1`（`dijun`）、`neverallow == 0`、硬件 `Fail-Closed`、`epoll`/`netlink` 守护、`cgroup.freeze`、深睡待机 | [安全模型、SELinux 与低功耗](/zh/architecture/security-and-power) |
| 恢复与插件隔离 | `PaeoniaOS/recovery`（20 项 C11 模块：LVGL v9.2、`rec_charger`、`rec_boot_ctrl`、`rec_log_export`、`paeonia_vec_raster`）与 `recovery-platform` 分层、外部拉取 `f2fs-tools`、`PaeoniaOS/plugin` 许可边界 | [跨芯片恢复与插件隔离](/zh/architecture/recovery-and-plugins) |
| 芯片级 K/U/F 替代轨 | 跨 OS 芯片替代栈：K 轨内核模块、U 轨用户态驱动（IPC 隔离 `modem-gpl2/`）、F 轨零二进制固件工具（`F-1`/`F-2`/`F-3`）与设备树 | [芯片级纯开源 K/U/F 替代轨](/zh/architecture/open-silicon-tracks) |

## 当前实机验证范围

完整栈实机验证主要在小米 15S Pro（`dijun` / 小米玄戒 `XRING O1`，Stage 3，已验证 Day-0 `SELinux Enforcing=1` 零可行动 AVC）上完成，配套 K/U/F 三轨与 `xiaomi-dijun-devicetree`。华为擎云 L420x（`qingyun-l420x` / 海思麒麟 `Kirin 9000C`，Stage 1）已发布基于原厂未改 UOS `5.10.97` 内核及可选 `ion_compat.c` 的 CPU/DRM 实时帧源码（原生桌面受阻于 `SA10`，`GPU/HVGR` 未开始）。跨平台适配与其他芯片实测记录在 [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) 和 [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) 追踪。
