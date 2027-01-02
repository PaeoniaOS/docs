---
title: 公开工程路线图
description: 按严格技术优先级与依赖队列编排的核心运行时、多芯片设备适配、开源 K/U/F 与新手贡献路线图。
---

# 公开工程路线图

所有任务严格按技术优先级与依赖顺序编排（不做日历工期估算），均须在主机或实机通过防回归测试与卫生门禁后合入。

## 核心运行时、复用池与工具链（`PaeoniaOS`）

| 优先级 | 工程任务 | 前置依赖 | 归口仓库 |
| :---: | :--- | :--- | :--- |
| `P0` | 清除 `core` 剩余板级默认值与硬编码路径 | 无 | [`core`][core]、[`devices`][devs] |
| `P1` | 落地路线 A（纯开源）EROFS 自动配方与 CI | 核心 `P0` | [`builder`][builder]、[`core`][core] |
| `P1` | 推动 `byof-plan` 从干跑演进至本地打包执行 | `fs-tools`、`gki-sdk` | [`builder`][builder]、[`gki-sdk`][gki] |
| `P1` | 向公共内核驱动池与 Mesa 池合入首批源码 | 目标内核 / DRM | [`ohos-kernel-drivers`][kdrv]、[`mesa-ohos`][mesa] |

## 多芯片 `2+2` 设备扩展

实时芯片平台与确认机型名录见 [设备支持](/zh/devices/) 与 [`PaeoniaOS/devices`][devs]。

| 优先级 | 目标机型 | 下一里程碑 | 归口仓库 |
| :---: | :--- | :--- | :--- |
| `P0` | `huawei/qingyun-l420x` | 解除 `SA10` 阻断、补齐输入/Wi-Fi、登记清单 | [`charlotte-bsp`][h-bsp]、[`devices`][devs] |
| `P1` | `xiaomi/dijun` | 收口 `DP-1`/GNSS/红外/SCP 与 `< 1%` 深睡（Stage 4） | [`xring-o1-bsp`][x-bsp] |
| `P1` | `xiaomi/jinghu`、`violin` | 补齐 `jinghu` 无线/音频/强控，推进 `violin` | [`xring-o1-bsp`][x-bsp]、[`devices`][devs] |
| `P2` | `snowcastle`、`dada`、`chopin` 等 | 推进主线 Linux / PanVK / Freedreno / 高通池 | `PaeoniaOS-Devices/*`、[Intake][issues] |

## 开源 Mesa、K/U/F 与纯开源切换

| 优先级 | 演进方向 | 客观验收判据 |
| :---: | :--- | :--- |
| `P0-P1` | 开源 Mesa 零拷贝（`PanVK`/`Turnip`/`pvr`/`Venus`） | DRM/KMS 原子提交 + `mesa-ohos` WSI |
| `P1-P2` | 扩大 BSP 中 U 轨与 F 轨对闭源适配器替代 | 上游 K/U/F 离线门禁全绿 |
| `P1-P2` | 接入 `container-oss`（Waydroid / Lepton / Redroid） | 满足 `>= 2/3` 路线 A 切换判据（[路线对比](/zh/guide/byof-workflow)） |
| `P2` | 维持 Linux 6.18 LTS 零 KMI 漂移与 7.x 预研 | `gki-sdk` 离线 ABI 与 BTF 对比 |

## 新手友好贡献（无需稀缺样机）

| 方向 | 切入点 | 目标仓库 |
| :--- | :--- | :--- |
| GKI 离线门禁 | 补充 ELF64 / BTF / DTBO 边界单测 | [`PaeoniaOS/gki-sdk`][gki] |
| 清单与 Schema | 改进校验报错与非 A/B 夹具 | [`PaeoniaOS/builder`][builder] |
| 图形恢复界面 | 优化 LVGL 布局与 C11 断言 | [`PaeoniaOS/recovery`][rec] |
| 可选扩展插件 | 补充 `SINK=generic` 清理器用例 | [`PaeoniaOS/plugin`][plug] |
| 双语文档站 | 维护中英同步与零死链 | [`PaeoniaOS/docs`][docs] |

各仓本地验收命令统一见 [技术参考反查枢纽](/zh/reference/)。

[core]: https://github.com/PaeoniaOS/core
[devs]: https://github.com/PaeoniaOS/devices
[builder]: https://github.com/PaeoniaOS/builder
[gki]: https://github.com/PaeoniaOS/gki-sdk
[kdrv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa]: https://github.com/PaeoniaOS/mesa-ohos
[rec]: https://github.com/PaeoniaOS/recovery
[plug]: https://github.com/PaeoniaOS/plugin
[docs]: https://github.com/PaeoniaOS/docs
[x-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[h-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
[issues]: https://github.com/PaeoniaOS/.github/issues
