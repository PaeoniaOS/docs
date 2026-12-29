---
title: 华为 MatePad Air 2024 柔光版（bky-w20n）
description: 华为 MatePad Air 2024 柔光版（huawei/bky-w20n / 海思麒麟 Kirin T90）私有孵化状态、合规边界与 2+2 仓库结构说明。
---

# 华为 MatePad Air 2024 柔光版（`bky-w20n`）

该机型处于私有孵化阶段，`PaeoniaOS-Devices` 下的 `2+2` 工作区已就绪。当前尚未公开发布 `device.yaml` 机型清单或面向用户的刷机包。

## 平台与工作区概况

| 字段 | 信息 |
| :--- | :--- |
| 设备名称 | 华为 MatePad Air 2024 柔光版 |
| 设备标识 / 代号 | `huawei/bky-w20n`（`bky-w20n`） |
| 芯片平台与形态 | 海思麒麟 `Kirin T90 (charlotte)`（`tablet` / `arm64`） |
| 维护者 | `@ljlVink`、`@Hi-Jiajun` |
| 当前状态 | <StageBadge type="stage-0" text="私有孵化" />（`2+2` 私有孵化工作区就绪） |
| 共享公开芯片仓 | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp)、[`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) |

## 安全与合规边界

面向 `hisilicon,charlotte` 的公开工程遵循 [开源合规与 BYOF 政策](/zh/legal/compliance)：

- 公开代码仅针对用户合法持有的硬件设备，不包含激活锁绕过、DRM 私钥提取、隐藏 Root 补丁或未公开平台提权细节。
- 公开仓库只存放纯 UTF-8 源码、声明式配置、纯文本设备树/叠加层与文档，不向 Git 或 GitHub Releases 提交商业固件或厂商提取文件。
- 后续里程碑沿用 PaeoniaOS 统一的 `Fail-Closed` 边界、SELinux `neverallow == 0` 准则及关键校准分区 `ro,norecovery` 只读保护。

## 仓库结构（`2+2`）

| 层级 | 仓库 | 可见性与职责 |
| :--- | :--- | :--- |
| 跨芯片运行时与工具链 | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core)、[`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder)、[`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | 公开；复用通用 PID1、图形恢复环境（PaeoniaOS Recovery）、清单校验与日志采集工具 |
| 芯片用户态 BSP | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | 公开（`Apache-2.0`）；`common/` 存放 `hisilicon,charlotte` 共享适配，`profiles/huawei/` 存放板级差异 |
| 芯片内核轨 | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | 公开（`GPL-2.0-only`）；纯源码补丁序列、设备树/ACPI 资产与树外 `.ko` 源码 |
| 板级覆盖层与固件仓 | `huawei-bky-w20n-overlay`、`huawei-bky-w20n-firmware` | `PaeoniaOS-Devices` 下私有孵化覆盖层与永久私有固件仓 |
| 设备清单注册表 | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | 公开；待公开 Stage 0/1 里程碑稳定后登记标准 `device.yaml` 与 `capabilities.json` |

当前公开刷机规范、已知限制与在研机型列表见 [排障与实操](/zh/ops/)、[公开版已知问题与 FAQ](/zh/ops/known-issues) 及 [设备支持矩阵](/zh/devices/)。
