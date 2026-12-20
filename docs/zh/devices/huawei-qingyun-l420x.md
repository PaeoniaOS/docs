---
title: 华为擎云 L420x（qingyun-l420x）
description: 华为擎云 L420x（海思麒麟 Kirin 9000C 笔记本）Stage 1 初始建仓状态、子系统矩阵与仓库结构。
---

# 华为擎云 L420x（`qingyun-l420x`）

`PaeoniaOS-Devices` 首个笔记本电脑（PC）形态 HarmonyOS / OpenHarmony 移植目标，搭载 **海思麒麟 Kirin 9000C**。当前处于 **Stage 1（基础启动）**：Linux 内核已可启动至早期用户态，以太网串口调试与 `HDC` Shell 通道已验证；芯片双仓初始目录布局已上线，Stage 1 源码正在整理归档。

<DeviceHeader
  model="华为擎云 L420x"
  codename="qingyun-l420x"
  vendor="Huawei"
  soc="海思麒麟 Kirin 9000C"
  form-factor="laptop"
  arch="arm64"
  stage="stage-1"
  stage-text="Stage 1 基础启动（初始建仓）"
  :specs="[
    { label: '设备形态', value: '笔记本电脑 / PC（ARM64）' },
    { label: '芯片平台', value: '海思麒麟 Kirin 9000C' },
    { label: '调试通道', value: '以太网串口 + HDC Shell' },
    { label: '显示适配', value: 'DRM/KMS + CPU/GPU 推进中' },
    { label: '存储结构', value: '内置 SSD（rootfs + /data）' },
    { label: '注册表状态', value: '初始建仓（清单待合入）' }
  ]"
  :links="[
    { label: 'hisilicon-kirin9000c-bsp', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-kirin9000c-bsp' },
    { label: 'hisilicon-kirin9000c-kernel', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-kirin9000c-kernel' },
    { label: '上游 HARDWARE.zh-CN.md', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-kirin9000c-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.zh-CN.md' }
  ]"
/>

::: info 初始建仓阶段说明
`hisilicon-kirin9000c-bsp`（`Apache-2.0`）与 `hisilicon-kirin9000c-kernel`（`GPL-2.0-only`）的初始目录布局已在 `PaeoniaOS-Devices` 上线；Stage 1 内核补丁、设备树/ACPI 源码与 `PaeoniaOS/devices` 机型清单（`devices/huawei/qingyun-l420x/`）正在持续整理与提交。
:::

## 1. 硬件与子系统状态矩阵

与 [`profiles/huawei/qingyun-l420x/HARDWARE.zh-CN.md`](https://github.com/PaeoniaOS-Devices/hisilicon-kirin9000c-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.zh-CN.md) 保持同步：

| 子系统 | 硬件模块 / 目标 | 当前状态 | 现状说明 |
| :--- | :--- | :--- | :--- |
| **SoC 与启动链** | 海思麒麟 `Kirin 9000C`（擎云 L420x PC） | <StageBadge type="working" /> | Linux 内核可稳定引导进入早期用户态 |
| **调试与终端** | 以太网串口调试与 `HDC` | <StageBadge type="working" /> | 以太网串口传输与 `HDC` Shell 已验证 |
| **显示与渲染** | 笔记本屏幕 / DRM-KMS / CPU 与 GPU | <StageBadge type="partial" text="适配中" /> | 正在推进 CPU 渲染与显示送显链路 |
| **存储与分区** | 内置 SSD / 根文件系统与 `/data` | <StageBadge type="partial" text="适配中" /> | 基础挂载可用，标准 fstab 与分区布局整理中 |
| **网络连接** | 有线以太网 / Wi-Fi / 蓝牙 | <StageBadge type="partial" text="适配中" /> | 有线以太网调试正常，Wi-Fi 与蓝牙规划中 |
| **键盘与触控板** | 笔记本内置键盘与触控板 | <StageBadge type="planned" /> | 待补齐输入 HAL 与键位映射 |
| **音频** | 扬声器 / 麦克风 / 3.5mm 耳机孔 | <StageBadge type="planned" /> | 待适配音频通路 |
| **USB 与外接显示** | USB-A / Type-C / DisplayPort / HDMI | <StageBadge type="planned" /> | 待适配主机控制器与外接显示输出 |
| **电源与散热** | 电池 / 充电 / ACPI / 休眠 | <StageBadge type="planned" /> | 待适配电源管理与温控调优 |
| **摄像头与生物识别** | 内置摄像头 / 指纹模块 | <StageBadge type="planned" /> | 待适配外设与认证链路 |

## 2. PC 形态与 Android A/B 手机的适配差异

将 OpenHarmony 移植到 ARM64 笔记本电脑时，工程路径与手机形态有几处显著不同：

- **存储布局**：采用内置 SSD 标准分区表，而非 Android A/B `super`（`dm-linear`）动态分区（`device.yaml` 中 `bootloader.ab_slots: false`）。
- **Stage 0/1 观测方式**：直接使用以太网串口与 `HDC` 通道，无需依赖 USB ConfigFS `ACM` 或 `misc+0x1000`。
- **Stage 2 优先级**：先打通 DRM/KMS 笔记本屏幕送显、软件/Mesa 渲染以及内置键盘与触控板输入，再推进音频、Wi-Fi/蓝牙与 ACPI 电源状态。

## 3. 仓库结构与参与共建

- **`hisilicon-kirin9000c-bsp`**（`Apache-2.0`）：`common/` 共享麒麟 9000C 用户态模块 + `profiles/huawei/qingyun-l420x/` 板级档案。
- **`hisilicon-kirin9000c-kernel`**（`GPL-2.0-only`）：`patches/` 有序内核补丁序列、`dts/huawei/qingyun-l420x/` 纯文本设备树/ACPI 源码与 `modules/` 树外 `.ko` 源码目录。

持有擎云 L420x 或同系列麒麟 9000C 设备的开发者欢迎在 [`PaeoniaOS/.github/discussions`](https://github.com/PaeoniaOS/.github/discussions) 交流协作，并遵循 [参与贡献、DCO 与治理](/zh/community/contributing) 提交 PR。
