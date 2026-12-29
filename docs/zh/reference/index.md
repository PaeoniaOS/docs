---
title: 技术参考反查枢纽
description: 三张紧凑反查表打通改动目标、归口仓库与源码路径、对应流程、验收命令及 52 条已实测上游参考链接。
---

# 技术参考反查枢纽

按以下三张反查表快速定位「改什么 -> 改哪个仓与文件 -> 按哪篇流程 -> 跑哪条验收命令」，并直达全部架构原理、工具规范与 52 条实测上游资料。

## 1. 按改动目标反查仓库与流程

| 改动目标 | 归口仓库与源码路径 | 对应流程 |
| :--- | :--- | :--- |
| 新增或更新机型清单 | `PaeoniaOS/devices`：`devices/<v>/<c>/` | [设备清单规范](/zh/porting/manifest-schema) |
| 工作区与清单目录 | `PaeoniaOS/PaeoniaOS`：`manifests/*.toml` | [快速开始](/zh/guide/getting-started) |
| 第一阶段 PID1 与路由 | `PaeoniaOS/core`：`early-bringup/` | [启动链与存储](/zh/reference/concepts/boot-and-storage) |
| GPU 桥接或 Mesa 路由 | `PaeoniaOS/core`：`hybris-bridge/` | [图形桥接与 Sidecar](/zh/reference/concepts/graphics-and-sidecar) |
| 非 GPU HAL 跨进程 IPC | `PaeoniaOS/core`：`sidecar-runtime/` | [图形桥接与 Sidecar](/zh/reference/concepts/graphics-and-sidecar) |
| 芯片 HAL 与显示 VDI | `<soc>-bsp`：`common/` + `profiles/` | [子系统移植入口](/zh/porting/subsystems) |
| 内核补丁与 DTBO | `<soc>-kernel`：`patches/`、`overlays/` | [GKI 6.x 工具包](/zh/tools/gki-sdk) |
| 图形恢复界面与刷写 | `PaeoniaOS/recovery`：`core/src/` | [恢复与插件隔离](/zh/reference/concepts/recovery-and-plugins) |
| 可选 GPL 扩展插件 | `PaeoniaOS/plugin`：`plugins/<id>/` | [可选扩展插件](/zh/tools/plugins) |

## 2. 按主题查权威规范与上游资料

| 主题 | 权威参考页 |
| :--- | :--- |
| 契约与负结果 | [跨仓 ABI 契约][r-ctr]、[负结果台账][r-neg] |
| 架构与仓拓扑 | [架构总览][c-ov]、[K/U/F 替代轨][c-kuf] |
| 启动与存储 | [启动链与存储][c-boot]、[存储布局][g-stor] |
| 图形与容器 | [图形与 Sidecar][c-gfx]、[核心运行时][t-core] |
| 安全与合规 | [安全与待机][c-sec]、[合规政策][l-comp] |
| 恢复与插件 | [恢复与插件][c-rec]、[恢复工具][t-rec]、[插件][t-plug] |
| CLI 与校验 | [Builder][t-bld]、[GKI 6.x 工具包][t-gki] |
| 上游参考 | [52 条上游实链][cm-ref]、[开源致谢][cm-ack] |
| 治理与路线图 | [参与贡献][cm-con]、[路线图][cm-rm]、[日志][cm-cl] |

## 3. 按改动范围查验收命令

| 改动范围 | 本地验收命令 | 预期输出 |
| :--- | :--- | :--- |
| 主仓清单与 CLI | `python3 -B -m unittest discover -s tests` | 全部单测 `OK` |
| 单机 `device.yaml` | `paeonia-builder validate-device <yaml>` | `VALIDATE_DEVICE=PASS` |
| 全量机型注册表 | `python3 scripts/validate_registry.py` | `REGISTRY_PASS` |
| GKI 内核与 `.ko` | `gki-abi-gate` 与 `gki-kcfi-ko-gate` | 退出码 `0`，零漂移 |
| 恢复环境（C11） | `make CC=clang verify` | 三模式清理器 PASS |
| 可选扩展插件 | `make hygiene && make all && make test` | 卫生与单测 PASS |
| 官网文档与死链 | `npm run docs:build` + `check_hygiene.py` | 零死链，PASS |
| 任意公开仓 PR | `python3 scripts/check_hygiene.py` | `HYGIENE_GATE=PASS` |

[r-ctr]: /zh/reference/contracts
[r-neg]: /zh/reference/negative-results
[c-ov]: /zh/reference/concepts/overview
[c-kuf]: /zh/reference/concepts/open-silicon-tracks
[c-boot]: /zh/reference/concepts/boot-and-storage
[g-stor]: /zh/guide/storage-and-partitions
[c-gfx]: /zh/reference/concepts/graphics-and-sidecar
[t-core]: /zh/tools/core
[c-sec]: /zh/reference/concepts/security-and-power
[l-comp]: /zh/legal/compliance
[c-rec]: /zh/reference/concepts/recovery-and-plugins
[t-rec]: /zh/tools/recovery
[t-plug]: /zh/tools/plugins
[t-bld]: /zh/tools/builder
[t-gki]: /zh/tools/gki-sdk
[cm-ref]: /zh/community/references
[cm-ack]: /zh/community/acknowledgements#acknowledgements
[cm-con]: /zh/community/contributing
[cm-rm]: /zh/community/roadmap
[cm-cl]: /zh/community/changelog
