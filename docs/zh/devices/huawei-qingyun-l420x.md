---
title: 华为擎云 L420x（qingyun-l420x）
description: "华为擎云 L420x（海思麒麟 Kirin 9000C 笔记本）Stage 1 硬件适配状态、子系统矩阵与仓库结构：原厂 UOS 5.10.97 未改内核、DRM/KMS CPU 实时帧、SA10 原生桌面阻断与 GPU/HVGR 未开始。"
---

# 华为擎云 L420x（`qingyun-l420x`）

`PaeoniaOS-Devices` 首个笔记本电脑（PC）形态 HarmonyOS / OpenHarmony 移植目标，搭载 **海思麒麟 Kirin 9000C**。Stage 1 源码已发布于 `hisilicon-charlotte-bsp` 与 `hisilicon-charlotte-kernel`：直接基于**原厂未修改 UOS `5.10.97-arm64-desktop-full` 内核**引导 OpenHarmony 用户态（内核补丁序列有意为空，配套所需配置片段与可选 `ion_compat.c`）；以网口 **SSH/SCP** 为主要调试通道（`HDC` 已实测但主机侧会话可能陈旧需重连）；内置 SSD 保留 UOS 根、`/data`、GPT 与 ESP 不动，OpenHarmony 数据盘复用 `/dev/sdd7`；`drm-query`、DRM splash 与 CPU 软件桌面均已在内置屏输出实时帧。**原生 OpenHarmony 桌面当前阻塞于 `SA10` 可见性**，**`GPU/HVGR` 为未开始（`Not started`）**，且 **GPL-3.0 衍生 HDI VDI 已按许可隔离排除**。

<DeviceHeader
  model="华为擎云 L420x"
  codename="qingyun-l420x"
  vendor="Huawei"
  soc="海思麒麟 Kirin 9000C"
  form-factor="laptop"
  arch="arm64"
  stage="stage-1"
  stage-text="Stage 1 基础启动（CPU/DRM 已出实时帧）"
  :specs="[
    { label: '内核基线', value: '原厂 UOS 5.10.97-arm64-desktop-full（未改内核 + 可选 ion_compat.c）' },
    { label: '调试通道', value: '网口 SSH/SCP 为主（辅助 HDC）' },
    { label: '显示适配', value: 'CPU/DRM 已出实时帧；原生桌面受阻于 SA10' },
    { label: 'GPU / HVGR', value: '未开始（仅 CPU 渲染与 DRM/KMS）' },
    { label: '存储结构', value: '内置 SSD（/dev/sdd7 数据区；UOS/GPT/ESP 不动）' },
    { label: '注册表状态', value: 'Stage 1 源码已发布（清单待登记）' }
  ]"
  :links="[
    { label: 'hisilicon-charlotte-bsp', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp' },
    { label: 'hisilicon-charlotte-kernel', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel' },
    { label: '上游 HARDWARE.zh-CN.md', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.zh-CN.md' }
  ]"
/>

::: info Stage 1 实测状态与许可边界
`hisilicon-charlotte-bsp`（`Apache-2.0`）已发布 Stage 1 DRM/KMS 与 CPU 显示源码（`common/display-vdi/`）及板级配置（`profiles/huawei/qingyun-l420x/`）；`hisilicon-charlotte-kernel`（`GPL-2.0-only`）记录未修改原厂 UOS `5.10.97-arm64-desktop-full` 基线（补丁序列有意为空）、所需配置片段与可选 `modules/ion/ion_compat.c`。**源自 GPL-3.0 的 HDI VDI 实现按许可隔离边界排除**，且在 `SA10` 对 Foundation 不可见前**不虚报原生 OpenHarmony 桌面可用**。`PaeoniaOS/devices` 机型清单（`devices/huawei/qingyun-l420x/`）待清单定稿后登记。
:::

## 1. 硬件与子系统状态矩阵

与 [`profiles/huawei/qingyun-l420x/HARDWARE.zh-CN.md`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.zh-CN.md) 保持同步：

| 子系统 | 硬件模块 / 目标 | 当前状态 | 现状说明 |
| :--- | :--- | :--- | :--- |
| **SoC 与启动链** | 海思麒麟 `Kirin 9000C`（擎云 L420x PC） | <StageBadge type="working" /> | 原厂未修改 UOS `5.10.97-arm64-desktop-full` 内核与 DTB 引导 OpenHarmony 用户态（补丁序列有意为空） |
| **调试与终端** | 网口 SSH/SCP 与 `HDC` | <StageBadge type="working" /> | 网口 SSH/SCP 为主要调试通道；`HDC` 已实测，但主机侧会话可能失效需重连 |
| **显示与渲染** | 内置屏幕 / DRM-KMS / CPU 渲染 | <StageBadge type="partial" text="适配中" /> | `drm-query`、DRM 启动画面与 CPU 软件桌面已验证 DRM/KMS scanout、dumb buffer、PRIME、page flip 并出实时帧；**原生 OpenHarmony 桌面阻塞于 `SA10` 可见性**（已按许可排除 GPL-3.0 衍生 HDI VDI） |
| **存储与分区** | 内置 SSD / UOS 根与 `/data` | <StageBadge type="working" /> | 保留原厂 UOS 根与 `/data`；OpenHarmony 数据镜像放在专用 `/dev/sdd7`（出厂 UOS 分区示例）数据区，GPT、ESP 与分区表未改 |
| **网络连接** | 有线网口 / Wi-Fi / 蓝牙 | <StageBadge type="partial" text="适配中" /> | 有线调试链路可用；Wi-Fi 与蓝牙计划中 |
| **键盘与触控板** | 笔记本内置键盘与触控板 | <StageBadge type="planned" /> | 当前 Stage 1 源码批次不含输入 HAL 或键位映射 |
| **音频** | 扬声器 / 麦克风 / 3.5mm 音频口 | <StageBadge type="planned" /> | 当前 Stage 1 源码批次不含音频路由或编解码源码 |
| **USB 与外接显示** | USB-A / Type-C / DisplayPort / HDMI | <StageBadge type="planned" /> | 主机控制器与外接显示输出尚未适配 |
| **电源与散热** | 电池 / 充电 / ACPI / 休眠唤醒 | <StageBadge type="planned" /> | 电源管理与温控策略尚未适配 |
| **摄像头与生物识别** | 内置摄像头 / 指纹模块 | <StageBadge type="planned" /> | 外设与认证链路尚未适配 |
| **GPU / HVGR** | Mali GPU / HVGR | <StageBadge type="planned" text="未开始" /> | 本阶段仅 CPU 渲染与 DRM/KMS，不包含 HVGR 或 GPU 内核工作 |

### 实测验证记录（不虚报原生桌面可用）

- **已验证的 CPU/DRM 路径**：`drm-query`、`drm-splash` 与 `sw-desktop` 已在内置屏幕实测连接器/CRTC 模式、dumb-buffer 分配、PRIME 与 page flip 并输出实时帧。
- **原生 OpenHarmony 桌面阻断（`SA10`）**：RenderService 可启动并注册 SA10（`SystemSetParameter bootevent.renderservice.ready ret:0`），但 Foundation 仍记录 `GetSaWrap SA:10 not start`、`hidumper -s 10` 返回 `3`，尚无原生首帧。

## 2. PC 形态与 Android A/B 手机的适配差异

将 OpenHarmony 移植到 ARM64 笔记本电脑时，工程路径与手机形态有几处显著不同：

- **存储布局**：保留内置 SSD 原厂 UOS 根、`/data`、GPT 与 ESP，OpenHarmony 数据镜像独立落在 `/dev/sdd7`（出厂 UOS 分区示例；`device.yaml` 中 `bootloader.ab_slots: false`）。
- **Stage 0/1 观测方式**：优先以网口 SSH/SCP 作为主调试通道（辅以 `HDC`），无需依赖 USB ConfigFS `ACM` 或 `misc+0x1000`。
- **Stage 2 优先级**：优先攻克 RenderService `SA10` 可见性以点亮原生 OpenHarmony 首帧、补齐内置键盘与触控板输入 HAL，再依次推进音频、Wi-Fi/蓝牙、ACPI 电源管理与 GPU/HVGR。

## 3. 仓库结构与参与共建

- **`hisilicon-charlotte-bsp`**（`Apache-2.0`）：`common/display-vdi/` DRM/KMS 与 CPU 显示源码（`drm-query`、`drm-splash`、`sw-desktop`，已按许可排除 GPL-3.0 衍生 HDI VDI）+ `profiles/huawei/qingyun-l420x/` 板级档案（`HARDWARE.zh-CN.md`、GRUB 单次启动配置、启动参数与 `fstab`）。
- **`hisilicon-charlotte-kernel`**（`GPL-2.0-only`）：`patches/` 原厂未改 UOS `5.10.97-arm64-desktop-full` 基线说明（空补丁序列）与 `kirin9000c-l420x-required.fragment`、`dts/huawei/qingyun-l420x/` 及可选 `modules/ion/ion_compat.c`。

持有擎云 L420x 或同系列麒麟 9000C 设备的开发者欢迎在 [`PaeoniaOS/.github/discussions`](https://github.com/PaeoniaOS/.github/discussions) 交流协作，并遵循 [参与贡献、DCO 与治理](/zh/community/contributing) 提交 PR。
