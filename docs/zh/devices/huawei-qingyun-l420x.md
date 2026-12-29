---
title: 华为擎云 L420x（qingyun-l420x）
description: "华为擎云 L420x（海思麒麟 Kirin 9000C 笔记本）Stage 1 硬件适配状态、子系统矩阵与仓库结构：原厂 UOS 5.10.97 未改内核、DRM/KMS CPU 实时帧、SA10 原生桌面阻断与 GPU/HVGR 未开始。"
---

# 华为擎云 L420x（`qingyun-l420x`）

由 `@echx9` 维护的 **海思麒麟 Kirin 9000C** ARM64 笔记本移植目标。当前 Stage 1 直接使用未修改原厂 UOS `5.10.97-arm64-desktop-full` 内核引导 OpenHarmony 用户态，已在内置屏输出 CPU/DRM 实时帧，使用网口 SSH/SCP 调试并将数据镜像放在 `/dev/sdd7`；原生 OpenHarmony 桌面阻塞于 `SA10`，`GPU/HVGR` 未开始，GPL-3.0 衍生 HDI VDI 已按许可边界排除。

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

## 硬件与子系统状态矩阵

与 [`profiles/huawei/qingyun-l420x/HARDWARE.zh-CN.md`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.zh-CN.md) 同步：

| 子系统 | 硬件模块 / 目标 | 当前状态 | 现状说明 |
| :--- | :--- | :--- | :--- |
| SoC 与启动链 | 海思麒麟 `Kirin 9000C`（擎云 L420x PC） | <StageBadge type="working" /> | 未修改原厂 UOS `5.10.97-arm64-desktop-full` 内核与 DTB 引导 OpenHarmony 用户态（补丁序列有意为空） |
| 调试与终端 | 网口 SSH/SCP 与 `HDC` | <StageBadge type="working" /> | 网口 SSH/SCP 为主调试通道；`HDC` 可用，但主机侧会话可能失效需重连 |
| 显示与渲染 | 内置屏幕 / DRM-KMS / CPU 渲染 | <StageBadge type="partial" text="适配中" /> | `drm-query`、`drm-splash` 与 `sw-desktop` 已验证 DRM/KMS scanout、dumb buffer、PRIME、page flip 并出实时帧；原生 OpenHarmony 桌面卡在 `SA10` 可见性（GPL-3.0 衍生 HDI VDI 已排除） |
| 存储与分区 | 内置 SSD / UOS 根与 `/data` | <StageBadge type="working" /> | 保留原厂 UOS 根、`/data`、GPT 与 ESP 不动；OpenHarmony 数据镜像落在 `/dev/sdd7`（出厂 UOS 分区示例） |
| 网络连接 | 有线网口 / Wi-Fi / 蓝牙 | <StageBadge type="partial" text="适配中" /> | 有线网口调试链路可用；Wi-Fi 与蓝牙尚未适配 |
| 键盘与触控板 | 笔记本内置键盘与触控板 | <StageBadge type="planned" /> | Stage 1 源码不含输入 HAL 或键位映射 |
| 音频 | 扬声器 / 麦克风 / 3.5mm 音频口 | <StageBadge type="planned" /> | Stage 1 源码不含音频路由或编解码源码 |
| USB 与外接显示 | USB-A / Type-C / DisplayPort / HDMI | <StageBadge type="planned" /> | 主机控制器与外接显示尚未适配 |
| 电源与散热 | 电池 / 充电 / ACPI / 休眠唤醒 | <StageBadge type="planned" /> | 电源管理与温控尚未适配 |
| 摄像头与生物识别 | 内置摄像头 / 指纹模块 | <StageBadge type="planned" /> | 外设与认证链路尚未适配 |
| GPU / HVGR | Mali GPU / HVGR | <StageBadge type="planned" text="未开始" /> | 本阶段仅包含 CPU 渲染与 DRM/KMS，未开展 HVGR 或 GPU 内核工作 |

### 实测验证记录

- `drm-query`、`drm-splash` 与 `sw-desktop` 已在内置屏验证连接器/CRTC 模式、dumb-buffer 分配、PRIME 与 page flip 并输出实时帧。
- RenderService 可拉起并设置 `bootevent.renderservice.ready`（`SystemSetParameter bootevent.renderservice.ready ret:0`），但 Foundation 仍报 `GetSaWrap SA:10 not start`，`hidumper -s 10` 返回 `3`，原生 OpenHarmony 首帧尚未产出。

## 与 Android A/B 手机的适配差异

- 存储侧保留内置 SSD 原厂 UOS 根、`/data`、GPT 与 ESP，OpenHarmony 数据镜像放在独立分区 `/dev/sdd7`（出厂 UOS 分区示例；`device.yaml` 中 `bootloader.ab_slots: false`）。
- 早期调试以网口 SSH/SCP 为主、辅以 `HDC`，不依赖 USB ConfigFS `ACM` 或 `misc+0x1000`。
- Stage 2 优先解决 RenderService `SA10` 可见性以点亮原生首帧并补齐内置键盘/触控板输入 HAL，再推进音频、Wi-Fi/蓝牙、ACPI 电源管理与 GPU/HVGR。

## 仓库结构与参与共建

- `hisilicon-charlotte-bsp`（`Apache-2.0`）：`common/display-vdi/` 下的 DRM/KMS 与 CPU 显示工具（`drm-query`、`drm-splash`、`sw-desktop`，已排除 GPL-3.0 衍生 HDI VDI）及 `profiles/huawei/qingyun-l420x/`（`HARDWARE.zh-CN.md`、GRUB 单次启动配置、启动参数与 `fstab`）。
- `hisilicon-charlotte-kernel`（`GPL-2.0-only`）：`patches/` 原厂未改 UOS `5.10.97-arm64-desktop-full` 基线说明（空补丁序列）、`kirin9000c-l420x-required.fragment`、`dts/huawei/qingyun-l420x/` 及可选 `modules/ion/ion_compat.c`。
- `PaeoniaOS/devices`：`devices/huawei/qingyun-l420x/` 清单待定稿后登记。

持有擎云 L420x 或同系列麒麟 9000C 硬件的开发者可在 [`PaeoniaOS/.github/discussions`](https://github.com/PaeoniaOS/.github/discussions) 沟通，并按 [参与贡献、DCO 与治理](/zh/community/contributing) 提交带 DCO 签署的 PR。
