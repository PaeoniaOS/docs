---
title: 版本演进与更新日志
description: 双组织 16 座公开仓、6 座个人伴生仓与 11 芯片 / 15 机型实机里程碑发布基线。
---

# 版本演进与更新日志（`v0.1.0 -> v0.2.0` 及 `2026-12`）

当前公开体系包含 **双组织 16 座公开仓**（`PaeoniaOS` 11 座、`PaeoniaOS-Devices` 5 座）与 **6 座个人伴生仓**（`Hi-Jiajun/*`），共跟踪 **11 个芯片平台与 15 台确认机型**。

## 公开仓库发布基线

| 仓库 | 版本 | 许可证 | 基线摘要 |
| :--- | :---: | :--- | :--- |
| [`PaeoniaOS/PaeoniaOS`][hub] | `main` | `Apache-2.0` | 仅公开 `./paeonia`、`check-deps`、11 芯 15 机清单 |
| [`PaeoniaOS/docs`][docs] | `v0.2.0`+ | `CC-BY-4.0` | `paeoniaos.com`、4 轨导航、52 条上游参考 |
| [`PaeoniaOS/core`][core] | `v0.2.0`+ | `Apache-2.0` | 5 大跨芯片子系统 + `paeonia-bootanim` |
| [`PaeoniaOS/builder`][builder] | `v0.2.0`+ | `Apache-2.0` | `paeonia-builder`、16 核 EROFS、`hotbind` |
| [`PaeoniaOS/gki-sdk`][gki] | `v0.2.0`+ | `MIT` | 9 个纯 Python GKI 6.x ABI/DTBO 工具 |
| [`PaeoniaOS/devices`][devs] | `v0.2.0`+ | `Apache-2.0` | 机型登记（`dijun`）+ 15 机矩阵 |
| [`PaeoniaOS/recovery`][rec] | `v0.2.0`+ | `Apache-2.0` | 20 个 C11 模块、LVGL v9.2、34 屏界面 |
| [`ohos-kernel-drivers`][kdrv] | `main` | `GPL-2.0-only` | `RFC 骨架`（源码待合入） |
| [`mesa-ohos`][mesa] | `main` | `MIT` | `RFC 骨架`（源码待合入） |
| [`PaeoniaOS/plugin`][plug] | `v0.2.0` | 按插件独立 | `cb1-hdr`（`SINK=generic` / `xring-o1`） |
| [`.github`][org-gh] / [`Devices/.github`][dev-gh] | `v0.1.0` | `MIT` | 共享卫生/DCO 门禁、PR 模板与架构图 |
| [`xiaomi-xring-o1-bsp`][x-bsp] | `v0.2.0` | `Apache-2.0` | 12 套 HAL、`recovery-platform`、`dijun` 配置 |
| [`xiaomi-xring-o1-kernel`][x-kern] | `v0.2.0`+ | `GPL-2.0-only` | Linux `6.18.67-4k` LTS、`dtbo`、`HMFS` 兼容 |
| [`hisilicon-charlotte-*`][h-bsp] | `main` | `Apache`/`GPL` | `qingyun-l420x` Stage 1（`Kirin 9000C`） |
| `Hi-Jiajun/*`（6 仓） | `v0.1-0.3` | 按仓独立 | K/U/F 三轨、设备树、`OmniSU`、`MT6639` |

## `2026-12` 核心里程碑

- **实机进展**：
  - `xiaomi/dijun`（Stage 3）：在 Linux `6.18.67-4k` LTS 真机验证冷启 Day-0 `SELinux Enforcing=1`（`neverallow == 0`）。
  - `xiaomi/chopin`（`MT6891`）：完成红米 Note 10 Pro 5G 联发科天玑 1100 `2+2` 私有工作区建制，当前矩阵覆盖 **11 芯片 / 15 机型**。
  - `xiaomi/dada`（`SM8750`）：完成高通骁龙 8 至尊版 `2+2` 私有工作区与 `qualcomm-common` 接入（`qualcomm-sm8750-*`、`xiaomi-dada-*`）。
  - `xiaomi/tschick`（`MT5895`）：登记 TV 形态 Stage 0 孵化目标（`mediatek-mt5895-*`、`xiaomi-tschick-*`）。
  - `xiaomi/jinghu`：Slot-A 真机已验离电启动、`3200x2136@120Hz` SceneBoard 桌面、`120Hz` THP 触控与 `hdcd`。
  - `huawei/qingyun-l420x`（Stage 1）与 `apple/snowcastle`（Stage 1-2）：发布 CPU/DRM 实时帧与 16K 主线内核点亮进展。
- **治理与文档站**：
  - 官网迁至根域名 [`paeoniaos.com/zh/`](https://paeoniaos.com/zh/)，补齐 52 条已校验上游参考链接，确立 Push/PR 跨仓文档联动规范，并完成对标 4 项顶栏与路由隔离侧边栏重构。

[hub]: https://github.com/PaeoniaOS/PaeoniaOS
[docs]: https://github.com/PaeoniaOS/docs
[core]: https://github.com/PaeoniaOS/core
[builder]: https://github.com/PaeoniaOS/builder
[gki]: https://github.com/PaeoniaOS/gki-sdk
[devs]: https://github.com/PaeoniaOS/devices
[rec]: https://github.com/PaeoniaOS/recovery
[kdrv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa]: https://github.com/PaeoniaOS/mesa-ohos
[plug]: https://github.com/PaeoniaOS/plugin
[org-gh]: https://github.com/PaeoniaOS/.github
[dev-gh]: https://github.com/PaeoniaOS-Devices/.github
[x-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[x-kern]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[h-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
