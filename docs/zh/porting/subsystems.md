---
title: 跨机型子系统移植入口
description: 将第一阶段引导、GKI 内核、DRM/KMS 显示、GPU 桥接、Bionic Sidecar 与图形恢复适配至新芯片平台的复用映射表。
---

# 跨机型子系统移植入口

下表给出各子系统的跨芯片公共底座、芯片侧绑定目录与对应原理文档。芯片仓禁止直接拷贝 `PaeoniaOS/core` 或 `PaeoniaOS/recovery` 源码。

## 子系统绑定映射

| 子系统 | 公共底座 | 芯片仓绑定路径 | 原理 |
| :--- | :--- | :--- | :--- |
| 早期引导 | `core/early-bringup` | `common/recovery-platform/` | [启动链][c-boot] |
| 内核与 DT | `PaeoniaOS/gki-sdk` | `patches/`、`overlays/` | [GKI SDK][t-gki] |
| 显示与 GPU | `core/hybris-bridge` | `common/display-vdi/` | [图形桥接][c-gfx] |
| 非 GPU HAL | `core/sidecar-runtime` | `common/{vpu,npu,audio}*` | [图形桥接][c-gfx] |
| 安全与待机 | `core` + `gki-sdk` | `common/{security,perf}*` | [安全待机][c-sec] |
| 用户态 `.para` | `hw_defaults` + XML | `common/` 参数与覆写 | [用户态 .para][p-para] |
| 图形恢复 | `recovery/core` | `common/recovery-platform/` | [恢复插件][c-rec] |

## 跨芯片公共复用池

| 公共复用池 | 当前状态 | 覆盖范围 |
| :--- | :--- | :--- |
| [`ohos-kernel-drivers`][ohos-drv] | `RFC 骨架` | 规划承载通用 OHOS 内核驱动 |
| [`mesa-ohos`][mesa-ohos] | `RFC 骨架` | 规划承载 Mesa WSI 与 ICD 模板 |
| `qualcomm-common` | `私有孵化` | 跨代高通通用用户态复用池 |

## 提交 Ready PR 前检查

1. 本地自测（`./paeonia hygiene` / `PaeoniaOS/.github` `hygiene_gate.py`、宿主 Sanitizer 测试或 `gki-sdk` 门禁）未通过前保持 `Draft`。
2. 保持 `Apache-2.0` 用户态与 `GPL-2.0-only` 内核树物理分仓，仅经 Linux UAPI 交互。
3. 涉及设备阶段推进或公开仓发布时，按 [参与贡献与联动规范](/zh/community/contributing) 完成 6 项跨仓同步。

[ohos-drv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa-ohos]: https://github.com/PaeoniaOS/mesa-ohos
[c-boot]: /zh/reference/concepts/boot-and-storage
[c-gfx]: /zh/reference/concepts/graphics-and-sidecar
[c-sec]: /zh/reference/concepts/security-and-power
[c-rec]: /zh/reference/concepts/recovery-and-plugins
[t-gki]: /zh/tools/gki-sdk
[p-para]: /zh/porting/userspace-params
