---
title: 移植新设备（总览与准入）
description: 跨机型可复用移植总览，涵盖 2+2 仓库分层、四阶段移植路径、工作区初始化与新芯片准入流程。
---

# 移植新设备

本节面向将 HarmonyOS 或 OpenHarmony 移植到新 ARM64 / x86_64 硬件的开发者，帮助复用 `PaeoniaOS/core` 与同芯片代码而避免重复造轮子。零闭源与许可红线见 [开源合规与 BYOF 政策](/zh/legal/compliance)。

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/porting-2plus2-zh-light.svg" alt="PaeoniaOS 2+2 移植架构与工作区同步流程" class="vp-diagram-light" />
  <img src="/diagrams/porting-2plus2-zh-dark.svg" alt="PaeoniaOS 2+2 移植架构与工作区同步流程" class="vp-diagram-dark" />
</div>

## 移植四阶段路径

| 阶段 | 核心任务 | 页面入口 |
| :--- | :--- | :--- |
| 1. 准备与准入 | 初始化 `./paeonia` 与 `2+2` 分层 | 当前页面 |
| 2. Stage 0-4 推进 | 早期日志 -> 启动 -> 送显 -> HAL -> Enforcing | [Stage 0-4 移植流程](/zh/porting/stages) |
| 3. 描述硬件清单 | 编写并离线校验 `device.yaml` 与能力开关 | [设备清单规范](/zh/porting/manifest-schema) |
| 4. 子系统与用户态 | 对接 DRM/KMS、GPU、Sidecar 与 `.para` 参数 | [子系统入口][sub]、[.para 配置][para] |

## `2+2` 仓库分层

每台确认在研机型在 `PaeoniaOS-Devices` 下采用 4 仓分层（实时清单见 [设备支持](/zh/devices/) 与 `PaeoniaOS/devices`）：

| 层级 | 命名规范 | 许可证 | 可见性 |
| :--- | :--- | :--- | :--- |
| 芯片 BSP | `<vendor>-<soc>-bsp` | `Apache-2.0` | 清理后公开 |
| 芯片内核 | `<vendor>-<soc>-kernel` | `GPL-2.0-only` | 清理后公开 |
| 板级覆盖层 | `<brand>-<codename>-overlay` | `Apache-2.0` | 私有 -> 干净导出 |
| 固件清单 | `<brand>-<codename>-firmware` | 私有 | 永久私有 |

同芯片兄弟机型共享 `<vendor>-<soc>-{bsp,kernel}`，通过 `main` 分支的 `profiles/<厂商>/<代号>/` 区分板级差异（不按机型拉分叉分支）。高通系机型另共享私有 `PaeoniaOS-Devices/qualcomm-common`。

## 初始化移植工作区

- **前置条件**：64 位 Linux 主机，已安装 `git` 与 `python3 >= 3.11`。
- **工作目录**：任意独立父目录（位于其他 Git 仓库之外）。

```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git
cd PaeoniaOS
./paeonia check-deps
./paeonia init --device xiaomi/dijun --dry-run
```

- **预期结果**：`check-deps` 返回 `0`，`init --dry-run` 输出仅含公开仓的拉取计划。
- **下一步**：进入 [Stage 0 至 Stage 4 移植流程](/zh/porting/stages)，或携带 Stage 0/1 实机日志在 [New Device / Silicon Intake][intake] 申请建立新芯片 `2+2` 仓库组。

[intake]: https://github.com/PaeoniaOS/.github/issues
[sub]: /zh/porting/subsystems
[para]: /zh/porting/userspace-params
