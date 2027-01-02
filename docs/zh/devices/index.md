---
title: 已支持与孵化设备总览
description: 从 PaeoniaOS/devices 权威台账自动同步的设备目录，拆分为主力实机维护与社区孵化设备两张短词简表。
---

# 已支持与孵化设备总览

<img class="vp-diagram-light" src="/diagrams/porting-2plus2-zh-light.svg" alt="PaeoniaOS 2+2 多芯片多机型移植架构图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/porting-2plus2-zh-dark.svg" alt="PaeoniaOS 2+2 多芯片多机型移植架构图（深色）" />

<DeviceCatalog />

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
