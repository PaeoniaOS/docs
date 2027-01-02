---
title: 移植新设备（总览与准入）
description: 跨机型可复用移植手册总览，涵盖从零移植 HarmonyOS 10 章与 2 附录路线骨架、2+2 仓库分层与新芯片准入流程。
---

# 移植新设备

本节面向将 HarmonyOS 或 OpenHarmony 移植到新 ARM64 / x86_64 硬件的开发者，规定跨芯片公共底座复用边界并避免重复造轮子。零闭源与许可红线见 [开源合规与 BYOF 政策](/zh/legal/compliance)。

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/porting-2plus2-zh-light.svg" alt="PaeoniaOS 2+2 移植架构与工作区同步流程" class="vp-diagram-light" />
  <img src="/diagrams/porting-2plus2-zh-dark.svg" alt="PaeoniaOS 2+2 移植架构与工作区同步流程" class="vp-diagram-dark" />
</div>

## 现役基础入口

| 入口 | 覆盖范围 | 页面链接 |
| :--- | :--- | :--- |
| 2+2 代码同步 | 30 秒仓位决策与提 PR 自查清单 | [2+2 代码同步指南][sync-guide] |
| Stage 0-4 清单 | 防砖基线、引导、送显与 Enforcing | [Stage 0-4 流程][stages] |
| 设备清单规范 | `device.yaml` 与 `capabilities.json` | [设备清单规范][schema] |
| 子系统映射 | 核心运行时、内核、Sidecar 与恢复层 | [子系统入口][sub] |
| 用户态 `.para` | Ch.06 `.para` 优先级与供体裁剪 | [用户态 .para][para] |

## 「从零开始移植 HarmonyOS」10 章 + 2 附录路线总览

移植实战手册按物理启动依赖链从 Stage 0 逐阶推进至组织准入毕业与跨芯片附录。各章撰写须遵守 [`CONTRIBUTING-DOCS.md`][docs-style] 定义的 7 段式章节骨架、RFC 规范语体与 `resvg` 双主题 SVG 审图规范。

| 章节 | 主题与范围 | 阶段与路径 | 状态 |
| :--- | :--- | :--- | :--- |
| **Ch.00** | 路线选型、设备摸底与防砖基线 | `Stage 0` [recon-and-baseline][ch00] | `已上线` |
| **Ch.01** | 内核移植、GKI/KMI 与 OHOS 子系统 | `Stage 1A` [kernel-and-abi][ch01] | `已上线` |
| **Ch.02** | 无串口观测与 Stage-1 早期引导 | `Stage 1B` [early-bringup-stage1][ch02] | `已上线` |
| **Ch.03** | 存储、`super` 打包与首启桌面 | `Stage 2A` [storage-and-first-boot][ch03] | `已上线` |
| **Ch.04** | 显示 VDI 与 Mesa/ANGLE/Hybris | `Stage 2B` [display-and-graphics][ch04] | `已上线` |
| **Ch.05** | Bionic Sidecar 与外设 HAL 适配 | `Stage 3` [sidecar-and-hals][ch05] | `已上线` |
| **Ch.06** | 用户态 `.para` 与供体配置适配 | `Stage 3B` [userspace-params][para] | `已上线` |
| **Ch.07** | SELinux 首启 Enforcing 与安全闭环 | `Stage 4A` [selinux-and-security][ch07] | `已上线` |
| **Ch.08** | 图形 Recovery、双槽防砖与发布 | `Stage 4B` [recovery-and-release][ch08] | `已上线` |
| **Ch.09** | 工程解耦、自动化验收与准入 | `Graduation` [testing-and-graduation][ch09] | `已上线` |
| **App.A** | 跨芯片平台差异速查矩阵 | `Cross-Cut` [silicon-delta-matrix][appa] | `已上线` |
| **App.B** | 启动与运行期故障诊断树 | `Cross-Cut` [troubleshooting-tree][appb] | `已上线` |

- **全书 12/12 完整上线**：全部 10 章（`Ch.00` 至 `Ch.09`）与 2 附录（`App.A`、`App.B`）均已完成中英 1:1 对等上线、双主题 SVG 审图与全站零死链验收，同步纳入 VitePress 与 `llms.txt`。
- **配套参考索引**：结合 [Stage 0-4 移植流程][stages]、[设备清单规范][schema]、[子系统入口][sub]、[跨仓 ABI 契约](/zh/reference/contracts) 与 [负结果台账](/zh/reference/negative-results) 按阶段核验。

## `2+2` 仓库分层

每台确认在研机型在 `PaeoniaOS-Devices` 下采用 4 仓分层（实时清单见 [设备支持](/zh/devices/) 与 `PaeoniaOS/devices`）：

| 层级 | 命名规范 | 许可证 | 可见性 |
| :--- | :--- | :--- | :--- |
| 芯片 BSP | `<vendor>-<soc>-bsp` | `Apache-2.0` | 清理后公开 |
| 芯片内核 | `<vendor>-<soc>-kernel` | `GPL-2.0-only` | 清理后公开 |
| 板级覆盖层 | `<brand>-<codename>-overlay` | `Apache-2.0` | 私有 -> 干净导出 |
| 固件清单 | `<brand>-<codename>-firmware` | 私有 | 永久私有 |

同芯片兄弟机型共享 `<vendor>-<soc>-{bsp,kernel}`，通过 `main` 分支的 `profiles/<厂商>/<代号>/` 区分板级差异（不按机型拉分叉分支）。高通系机型另共享私有 `PaeoniaOS-Devices/qualcomm-common`。30 秒仓位决策图、三步同步流程与提 PR 前自查清单详见 [2+2 代码同步落位一页纸指南][sync-guide]。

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
- **下一步**：进入 [Stage 0 至 Stage 4 移植流程][stages]，或携带 Stage 0/1 实机日志在 [New Device / Silicon Intake][intake] 申请建立新芯片 `2+2` 仓库组。

[intake]: https://github.com/PaeoniaOS/.github/issues
[sync-guide]: /zh/porting/sync-guide
[stages]: /zh/porting/stages
[schema]: /zh/porting/manifest-schema
[sub]: /zh/porting/subsystems
[ch00]: /zh/porting/recon-and-baseline
[ch01]: /zh/porting/kernel-and-abi
[ch02]: /zh/porting/early-bringup-stage1
[ch03]: /zh/porting/storage-and-first-boot
[ch04]: /zh/porting/display-and-graphics
[ch05]: /zh/porting/sidecar-and-hals
[para]: /zh/porting/userspace-params
[ch07]: /zh/porting/selinux-and-security
[ch08]: /zh/porting/recovery-and-release
[ch09]: /zh/porting/testing-and-graduation
[appa]: /zh/porting/silicon-delta-matrix
[appb]: /zh/porting/troubleshooting-tree
[docs-style]: https://github.com/PaeoniaOS/docs/blob/main/CONTRIBUTING-DOCS.md
