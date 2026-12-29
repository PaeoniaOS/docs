---
title: 华为擎云 L420x（qingyun-l420x）
description: 华为擎云 L420x（海思麒麟 Kirin 9000C 笔记本）Stage 1 状态速览、短词硬件矩阵与适配说明。
---

# 华为擎云 L420x（`qingyun-l420x`）

由 `@echx9` 维护的 **海思麒麟 Kirin 9000C** ARM64 笔记本 **Stage 1** 移植目标。基于原厂未改 UOS `5.10.97-arm64-desktop-full` 内核引导 OpenHarmony 用户态，已在内置屏输出 CPU/DRM 实时帧并以网口 SSH/SCP 调试；原生 OHOS 桌面受阻于 `SA10`，`GPU/HVGR` 尚未开始。

<DeviceHeader
  model="华为擎云 L420x"
  codename="qingyun-l420x"
  vendor="Huawei"
  soc="海思麒麟 Kirin 9000C"
  form-factor="laptop"
  arch="arm64"
  stage="stage-1"
  stage-text="Stage 1（CPU/DRM 已出实时帧）"
  :specs="[
    { label: '内核基线', value: '原厂 UOS 5.10.97（未改内核 + 可选 ion_compat.c）' },
    { label: '调试通道', value: '网口 SSH/SCP 为主（辅助 HDC）' },
    { label: '显示适配', value: 'CPU/DRM 实时帧；原生桌面受阻于 SA10' },
    { label: 'GPU / HVGR', value: '未开始（仅 CPU 渲染与 DRM/KMS）' },
    { label: '存储结构', value: '内置 SSD（/dev/sdd7 数据盘；UOS/GPT/ESP 不动）' },
    { label: '注册状态', value: 'Stage 1 源码已发布（清单待登记）' }
  ]"
  :links="[
    { label: 'hisilicon-charlotte-bsp', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp' },
    { label: 'hisilicon-charlotte-kernel', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel' },
    { label: 'HARDWARE.zh-CN.md', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.zh-CN.md' }
  ]"
/>

## 状态速览

| 子系统领域 | 当前状态 |
| :--- | :--- |
| [SoC 引导与 SSD 数据盘](#note-boot) | `device-verified` |
| [网口 SSH 与 HDC](#note-boot) | `device-verified` |
| [内置屏显示（CPU/DRM）](#note-display) | `wip` |
| [键盘、触控板与音频](#hw-matrix) | `planned` |
| [Wi-Fi、蓝牙、USB 与电源](#hw-matrix) | `planned` |
| [GPU / HVGR](#note-display) | `planned` |

## 硬件与子系统状态矩阵 {#hw-matrix}

与 [`HARDWARE.zh-CN.md`][hw-md] 同步：

| 子系统 | 目标模块 | 状态 | 备注 |
| :--- | :--- | :--- | :--- |
| SoC 与引导 | 麒麟 `Kirin 9000C` | `device-verified` | [引导说明](#note-boot) |
| 调试与终端 | 网口 SSH / `HDC` | `device-verified` | [引导说明](#note-boot) |
| 显示与渲染 | 内置屏 DRM/KMS | `wip` | [显示说明](#note-display) |
| 存储与分区 | 内置 SSD | `device-verified` | `/dev/sdd7` 数据盘 |
| 网络连接 | 网口 / Wi-Fi / 蓝牙 | `wip` | 仅网口可用 |
| 输入设备 | 键盘与触控板 | `planned` | 暂无输入 HAL |
| 音频 | 扬声器 / 麦克风 / 耳机 | `planned` | 待适配 |
| USB 与外接显示 | USB-A / Type-C / DP | `planned` | 待适配 |
| 电源与散热 | 电池 / ACPI / 休眠 | `planned` | 待适配 |
| 影像与生物 | 摄像头 / 指纹 | `planned` | 待适配 |
| GPU / HVGR | Mali GPU / HVGR | `planned` | 未开始 |

## 说明（Notes）

- <a id="note-boot"></a>**引导、存储与调试**：使用原厂未改 UOS `5.10.97-arm64-desktop-full` 内核与 DTB（补丁序列为空，附可选 `modules/ion/ion_compat.c`）。保留原厂 UOS 根、`/data`、GPT 与 ESP 不动（`bootloader.ab_slots: false`），数据镜像放在 `/dev/sdd7`。以网口 SSH/SCP 为主调试通道（`HDC` 主机侧会话可能陈旧需重连）。
- <a id="note-display"></a>**显示与 `SA10` 阻断**：`drm-query`、`drm-splash` 与 `sw-desktop` 已在内置屏验证 DRM/KMS scanout、dumb buffer、PRIME 与 page flip 并输出实时帧。RenderService 可设置 `bootevent.renderservice.ready`（`ret:0`），但 Foundation 仍报 `GetSaWrap SA:10 not start`（`hidumper -s 10` 返回 `3`），原生首帧尚未产出。GPL-3.0 衍生 HDI VDI 已按许可隔离排除。
- **相关仓库**：[`hisilicon-charlotte-bsp`][char-bsp]（`common/display-vdi/` 与 `profiles/huawei/qingyun-l420x/`）和 [`hisilicon-charlotte-kernel`][char-kern]（`kirin9000c-l420x-required.fragment`、`dts/huawei/qingyun-l420x/`、`modules/ion/ion_compat.c`）。

[hw-md]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.zh-CN.md
[char-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
[char-kern]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel
