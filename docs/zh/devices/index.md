---
title: 已支持与孵化设备总览
description: 覆盖 11 个芯片平台与 15 台机型的 PaeoniaOS 设备目录，拆分为主力实机维护与社区孵化设备两张短词简表。
---

# 已支持与孵化设备总览

当前共跟踪 **11 个芯片平台、15 台设备**，与 [`manifests/devices.toml`][devices-toml] 及 [`PORTING-MATRIX.zh-CN.md`][porting-matrix] 同步。私有孵化仓与固件仓一律以行内代码标注，零外网 404 链接。

<img class="vp-diagram-light" src="/diagrams/porting-2plus2-zh-light.svg" alt="PaeoniaOS 2+2 多芯片多机型移植架构图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/porting-2plus2-zh-dark.svg" alt="PaeoniaOS 2+2 多芯片多机型移植架构图（深色）" />

## 主力实机维护

已发布公开 BSP/内核仓并具备实机验证档案的机型：

| 机型（代号） | 芯片平台 | 阶段 | 设备页 |
| :--- | :--- | :--- | :--- |
| 小米 15S Pro（`dijun`） | `XRING O1` | `Stage 3` | [dijun](/zh/devices/xiaomi-dijun) |
| 华为擎云 L420x（`qingyun-l420x`） | `Kirin 9000C` | `Stage 1` | [qingyun-l420x](/zh/devices/huawei-qingyun-l420x) |

## 社区与孵化设备

按 `2+2` 结构孵化中、待零二进制干净导出后转公的机型（私有仓不放外链）：

| 机型（代号） | 芯片平台 | 阶段 | 源码位置 |
| :--- | :--- | :--- | :--- |
| 小米平板 7 Ultra（`jinghu`） | `XRING O1` | `Stage 2（孵化）` | [xring-o1][xring-bsp]，[注](#note-jinghu) |
| iPhone 6s / 6s Plus（`snowcastle`） | `Apple A9` | `Stage 1-2` | `apple-a9-*`，[注](#note-snowcastle) |
| OPPO R11s（`r11s`） | `SDM660` | `私有孵化` | `qualcomm-sdm660-*`，[注](#note-r11s) |
| 小米平板 7S Pro（`violin`） | `XRING O1` | `私有孵化` | [xring-o1][xring-bsp]、`xiaomi-violin-*` |
| 一加平板 3 Pro（`opd2513`） | `SM8850` | `私有孵化` | `qualcomm-sm8850-*` |
| 荣耀 WIN（`aap-an00`） | `SM8850` | `私有孵化` | `qualcomm-sm8850-*` |
| 小米 15（`dada`） | `SM8750` | `私有孵化` | `qualcomm-sm8750-*`，[注](#note-dada) |
| 小米平板 6S Pro（`sheng`） | `SM8550` | `私有孵化` | `qualcomm-sm8550-*` |
| 华为 MatePad 11（`dby-w09`） | `SM8250` | `私有孵化` | `qualcomm-sm8250-*` |
| 小米平板 5 Pro（`elish`） | `SM8250-AC` | `私有孵化` | `qualcomm-sm8250-*` |
| 红米 Note 10 Pro 5G（`chopin`） | `MT6891` | `私有孵化` | `mediatek-mt6891-*`，[注](#note-chopin) |
| 摩托罗拉 Moto G54（`cancunf`） | `MT6855` | `私有孵化` | `mediatek-mt6855-*` |
| 小米电视大师 77（`tschick`） | `MT5895` | `Stage 0` | `mediatek-mt5895-*`，[注](#note-tschick) |

## 说明（Notes）

- <a id="note-jinghu"></a>**`xiaomi/jinghu`（小米平板 7 Ultra）**：Slot-A 真机已验离电启动、`3200x2136@120Hz` SceneBoard 桌面、`120Hz` Goodix GT7997F THP 触控、`hdcd` 与持久化 `4512 MiB` `o80_data_a`；Wi-Fi（`MT6639`）、八扬声器音频与 SELinux Enforcing 待适配。共享公开 [`xiaomi-xring-o1-bsp`][xring-bsp] 与 [`xiaomi-xring-o1-kernel`][xring-kern]，板级层为私有 `xiaomi-jinghu-overlay`。
- <a id="note-snowcastle"></a>**`apple/snowcastle`（Apple iPhone 6s / 6s Plus）**：16 KiB 页主线 Linux 内核已真机点亮 OpenHarmony 桌面，实验性 Mesa PowerVR（`pvr` + Zink）Vulkan 加速推进中；仓库为私有 `apple-a9-{bsp,kernel}` 与 `apple-snowcastle-overlay`。
- <a id="note-r11s"></a>**`oppo/r11s`（OPPO R11s）**：主线 Linux 与 `edk2-msm` UEFI 启动基础就绪，OHOS 适配与 Mesa Freedreno `FD5xx` 协同推进中。
- <a id="note-dada"></a>**`xiaomi/dada`（小米 15）**：高通 `SM8750`（骁龙 8 至尊版）手机形态私有孵化机型（私有 `qualcomm-sm8750-{bsp,kernel}`、`xiaomi-dada-{overlay,firmware}`，共享 `PaeoniaOS-Devices/qualcomm-common`）。
- <a id="note-chopin"></a>**`xiaomi/chopin`（红米 Note 10 Pro 5G）**：联发科 `MT6891`（天玑 1100，国行 5G 版）手机形态私有孵化机型（私有 `mediatek-mt6891-{bsp,kernel}`、`xiaomi-chopin-{overlay,firmware}`）。
- <a id="note-tschick"></a>**`xiaomi/tschick`（小米电视大师 77 英寸 OLED / `L77M7-Z1`）**：TV 形态 Stage 0 私有孵化起步，芯片平台为联发科 `MT5895`（`Mali-G52 Bifrost v7`），面向 HarmonyOS 7.0 / OpenHarmony，采用 Linux 6.18 LTS、主线 `drm/panfrost` 与 Mesa PanVK / ANGLE-on-PanVK 路线（私有 `mediatek-mt5895-{bsp,kernel}`、`xiaomi-tschick-{overlay,firmware}`）。
- **公共复用池**：高通系机型（`SDM660`、`SM8250`、`SM8250-AC`、`SM8550`、`SM8750`、`SM8850`）共享私有 `PaeoniaOS-Devices/qualcomm-common`；公开仓 [`PaeoniaOS/ohos-kernel-drivers`][ohos-drv] 与 [`PaeoniaOS/mesa-ohos`][mesa-ohos] 当前处于 **RFC 与目录骨架（源码待合入）** 阶段。

## 工程阶段定义

| 阶段 | 里程碑目标 | 核心验收判据 |
| :--- | :--- | :--- |
| `Stage 0` | 早期日志与可回退 | `misc` 日志 / USB ACM / 串口可用 |
| `Stage 1` | 基础启动与 Shell | `switch_root`、`hdc`/SSH、`ro,norecovery` |
| `Stage 2` | 显示输入与联网 | DRM/KMS + 开源 Mesa 或软件渲染 |
| `Stage 3` | 硬件深度适配 | HAL/Sidecar 可用 + `device.yaml` 校验通过 |
| `Stage 4` | 日常可用收口 | `Enforcing=1`、`neverallow == 0`、深睡 `< 1%` |

## 新机型接入与停更接手

- 提交新机型或新芯片族前，先阅读 [移植设备](/zh/porting/) 与 [设备清单规范](/zh/porting/manifest-schema)。
- 连续 6 个月无维护且存在未解决启动或 SELinux 回归的机型标为 `Archived / Seeking Maintainer`，可由新维护者通过回归验证 PR 接手。

[devices-toml]: https://github.com/PaeoniaOS/PaeoniaOS/blob/main/manifests/devices.toml
[porting-matrix]: https://github.com/PaeoniaOS/devices/blob/main/PORTING-MATRIX.zh-CN.md
[xring-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[xring-kern]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[ohos-drv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa-ohos]: https://github.com/PaeoniaOS/mesa-ohos
