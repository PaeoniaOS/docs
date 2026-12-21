---
title: 华为 MatePad Air 2024（BKY-W20N）
description: 华为 MatePad Air 2024（BKY-W20N / hisilicon,charlotte）筹备公开专题页，说明公开安全架构定位与多仓收敛方向。
---

# 华为 MatePad Air 2024（`BKY-W20N`）

::: info 筹备公开专题说明
本页仅用于说明 **华为 MatePad Air 2024（`BKY-W20N` / `hisilicon,charlotte`）** 的**公开安全架构定位**与**多仓收敛方向**。当前尚非面向普通用户的刷机教程，正式机型清单（`device.yaml`）与外设验证矩阵尚未公开发布。
:::

## 1. 平台概况与维护范围

| 字段 | 公开信息 |
| :--- | :--- |
| **设备名称** | 华为 MatePad Air 2024 |
| **型号 / 代号** | `BKY-W20N` |
| **平台族标识** | `hisilicon,charlotte`（`tablet` / `arm64`） |
| **维护者实机** | 维护者持有实机用于基线验证 |
| **当前公开状态** | 筹备专题（安全架构定位与多仓收敛方向） |

## 2. 公开安全架构定位

遵循 [开源合规与 BYOF 政策](/zh/legal/compliance)，面向 `hisilicon,charlotte` 的后续全部公开工程均严守以下红线：

- **仅限合法自有设备研究**：公开代码仅服务于用户合法持有设备的技术研究，不涉及激活锁绕过、DRM 私钥提取、Root/隐藏反检测补丁或任何未公开平台提权细节。
- **零闭源固件托管**：公开仓库仅存放纯 UTF-8 源码、声明式配置、纯文本设备树/叠加层资产与文档，严禁向 Git 或 GitHub Releases 提交商业固件或厂商提取文件。
- **统一安全验证基线**：后续适配里程碑沿用 PaeoniaOS 全生态一致的 `Fail-Closed` 安全边界、SELinux `neverallow == 0` 准则及关键基带/校准分区 `ro,norecovery` 只读保护。

## 3. 多仓收敛方向

`BKY-W20N` 后续公开代码将按职责收敛至既有双组织拓扑，避免按单机型制造分叉碎片：

| 层级 | 目标仓库 | 收敛职责 |
| :--- | :--- | :--- |
| **跨芯片运行态与工具链** | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core)、[`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder)、[`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | 复用通用 PID1、恢复模式界面、清单校验与日志采集工具，零重复拷贝 |
| **芯片用户态 BSP** | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | `common/` 沉淀 `hisilicon,charlotte` 共享适配，板级差异隔离于 `profiles/huawei/` |
| **芯片内核轨** | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | 纯源码内核补丁序列、设备树/ACPI 资产与树外 `.ko` 源码（`GPL-2.0-only`） |
| **设备清单注册表** | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | 待公开 Stage 0/1 里程碑稳定后登记标准 `device.yaml` 与 `capabilities.json` |

当前公开实操与已知边界请查阅 [排障与实操](/zh/ops/)、[公开版已知问题与 FAQ](/zh/ops/known-issues) 以及 [设备支持矩阵](/zh/devices/)。
