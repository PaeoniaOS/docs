---
title: 设备移植指南（路由导流页）
description: 兼容历史 /zh/guide/porting-guide 链接的正式导流桥接页，定向至 /zh/porting/ 从零移植手册体系。
search: false
---

# 设备移植指南

全部跨机型与新芯片平台移植文档已归口至独立的 **[移植新设备](/zh/porting/)** 手册体系，按物理启动依赖链组织为 10 章（`Ch.00` 至 `Ch.09`）与 2 篇附录（`App.A`、`App.B`）。本页面保留作为零 404 正式导流桥接入口，兼容既有书签与外部引用。

## 移植文档导航入口

| 目标任务 | 涵盖范围 | 目标页面 |
| :--- | :--- | :--- |
| 移植手册总览 | `2+2` 仓分层、准入与 10 章路线 | [移植新设备][p-idx] |
| 分阶段检查单 | Stage 0 至 Stage 4 验收流程 | [Stage 0-4 流程][p-stg] |
| 硬件清单规范 | `device.yaml` 与 `capabilities.json` | [设备清单规范][p-sch] |
| 子系统映射 | 内核、核心运行时与恢复层绑定 | [子系统入口][p-sub] |
| 用户态配置 | Ch.06 `.para` 优先级与供体裁剪 | [用户态 .para][p-par] |

## 导航域边界（`/zh/guide/` 与 `/zh/porting/`）

- 准备 Linux 宿主机、了解路线 A/B 本地构建、执行安全刷写（[通用刷机与防砖指南](/zh/ops/)）或单文件热替换（[MS_BIND 热挂载调试](/zh/guide/hotbind-iteration)），继续留在 [构建与上手总览](/zh/guide/)。
- 适配新主板或新 SoC、校验 GKI/KMI 内核边界、移植显示或外设 HAL，或申请准入 `PaeoniaOS-Devices`，前往 [移植新设备](/zh/porting/)。
- 提交移植 PR 前，须先核对 [开源合规与 BYOF 政策](/zh/legal/compliance) 与 [负结果台账](/zh/reference/negative-results)。

[p-idx]: /zh/porting/
[p-stg]: /zh/porting/stages
[p-sch]: /zh/porting/manifest-schema
[p-sub]: /zh/porting/subsystems
[p-par]: /zh/porting/userspace-params
