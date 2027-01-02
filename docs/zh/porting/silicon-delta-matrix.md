---
title: "App.A：跨芯片平台差异速查矩阵"
description: 跨章节速查附录：对照小米 XRING O1、高通 Snapdragon、联发科 Dimensity/TV SoC 与华为海思 Charlotte 在引导、内核、显示、GPU、媒体、基带、TEE 与 100% 共享不变层上的复用与替换边界。
---

# App.A：跨芯片平台差异速查矩阵

本附录面向开展新硬件移植的开发者，对照 `PaeoniaOS` 与 `PaeoniaOS-Devices` 现役四大芯片族群的系统栈边界，快速区分“必须 100% 直接复用的共享不变层”与“按芯片或机型隔离替换的板级适配层”。

::: info 附录适用范围与合规提示
- **适用对象**：开展路线选型（[Ch.00][ch00]）或准备合入芯片仓（[Ch.09][ch09]）的设备移植开发者。
- **覆盖芯片族群**：小米 XRING O1、高通 Snapdragon（`SM8250`/`SM8475`/`SM8550`/`SM8750`/`SM8850`）、联发科 Dimensity/TV（`MT6891`/`MT5895`）与华为海思 Charlotte（`Kirin 9000S/9000C`）。
- **私有仓引用红线（`NR-04`）**：共享私有仓 `PaeoniaOS-Devices/qualcomm-common` 仅允许以行内代码标示，严禁出现可点击超链接。
:::

## 1. 跨芯片复用架构与分层原理图

在全部四大芯片族群中，移植工作严格收口为三类图层：（1）位于 `PaeoniaOS` 的 **100% 跨芯片共享不变层**（严禁按芯片复制分叉）；（2）按 GPU 与显示 IP 切换的**标准开源驱动替换轨**（`mesa-ohos`、DRM/KMS、`evdev`、ALSA、V4L2）；（3）收归 `2+2` 芯片仓与 `profiles/<brand>/<codename>/` 的**芯片与板级隔离适配层**。

<div class="paeonia-diagram-wrap">
  <img src="/porting/appa-silicon-reuse-matrix-zh-light.svg" alt="四大芯片族群（XRING O1、高通 Snapdragon、联发科 Dimensity/TV、华为海思 Charlotte）跨引导、内核、显示、GPU 与媒体、Sidecar 与 TEE、Recovery 六层系统栈复用与替换差异矩阵" class="vp-diagram-light" />
  <img src="/porting/appa-silicon-reuse-matrix-zh-dark.svg" alt="四大芯片族群（XRING O1、高通 Snapdragon、联发科 Dimensity/TV、华为海思 Charlotte）跨引导、内核、显示、GPU 与媒体、Sidecar 与 TEE、Recovery 六层系统栈复用与替换差异矩阵" class="vp-diagram-dark" />
</div>

## 2. 引导、内核与存储差异对照

| 芯片家族 | 移植路线 | 内核与 KMI 策略 | 引导与分区要点 |
| :--- | :--- | :--- | :--- |
| 小米 XRING O1 | 跨内核 GKI 6.18 | 严格 `gki-sdk` CRC/KCFI/GOT | 动态 `super`，严守 `NR-10` |
| 高通 Snapdragon | 跨内核 GKI 6.x | KMI CRC + DTBO + `vendor_dlkm` | 保 `xbl`/`abl` 原厂，`NR-10` |
| 联发科 Dimensity/TV | 跨内核 GKI 6.x | GKI 6.x + UFS/eMMC 内建 | 保 `preloader`/`lk` 不动 |
| 华为海思 Charlotte | 原生 HMOS 覆盖 | 原厂内核或最小化补丁 | 对齐原厂分区与槽位规则 |

- **权威参考样本**：XRING O1（[`xiaomi-xring-o1-bsp`][xring-bsp] / [`-kernel`][xring-krn]）构成类型 1 跨内核 GKI 6.18 旗舰参考链；海思 Charlotte（[`hisilicon-charlotte-bsp`][hisi-bsp] / [`-kernel`][hisi-krn]）构成类型 2 原生 HMOS 轻量覆盖参考链。
- **Stage 1 与 Stage 2 通用基线**：全部类型 1 GKI 平台均须通过 `gki-abi-gate` 与 `gki-kcfi-ko-gate`（[Ch.01][ch01]），并在 [Ch.02][ch02] 使用 `stage1_prepare_early_devfs()` 强制 `/dev` `0755`（[`NR-05`][nr]）。

## 3. 显示、GPU 与媒体编解码差异对照

| 芯片家族 | 显示 DRM-KMS | 开源图形栈（`mesa-ohos`） | 兜底与媒体编解码 |
| :--- | :--- | :--- | :--- |
| 小米 XRING O1 | DPU DRM + Display VDI | Mali Immortalis：`PanVK` | Hybris 兜底；V4L2/Sidecar |
| 高通 Snapdragon | MSM/SDE DRM + VDI | Adreno：`Turnip`/Freedreno | 开源 Vulkan + V4L2 `Venus` |
| 联发科 Dimensity/TV | MTK DRM/KMS + VDI | Mali/PVR：`PanVK`/开源 | 先评 V4L2 M2M，次选 Sidecar |
| 华为海思 Charlotte | 原生显示框架直接复用 | 原生 Maleoon 图形栈 | 原厂栈直用，零 ABI 桥接 |

- **图形栈边界（[Ch.04][ch04]）**：路线 A（`top_layer: "ohos-oss"`）全程走 `mesa-ohos` 开源轨且强制 `sidecar.enabled: false`；路线 B 若目标 GPU 尚无可用开源 Vulkan 轨，可选用 `hybris-bridge`（`TPIDR_EL0` 双 TLS 跳板，[`NR-01`][nr]）过渡，且必须如实区分软件回退与真实硬件加速。
- **显示防关屏基线**：送显前必须核验 `ACTIVE` CRTC 挂接有效 `PRIMARY` Plane，并在切换显示客户端时保持哑缓冲保活以防 `dpu_lastclose` 黑屏。

## 4. 外设、基带与安全边界差异对照

| 芯片家族 | 无线与基带隔离 | TEE 与 `HUKS` 边界 | `2+2` 公开参考入口 |
| :--- | :--- | :--- | :--- |
| 小米 XRING O1 | `DJSC` + 基带 `ro` 锁定 | 原厂 TEE 不可达 `Fail-Closed` | [`xiaomi-xring-o1-bsp`][xring-bsp] |
| 高通 Snapdragon | `DJSC` + `qualcomm-common` | 原厂 TEE 不可达 `Fail-Closed` | `qualcomm-common`（`NR-04`） |
| 联发科 Dimensity/TV | `DJSC` + `nvdata` 只读 | 原厂 TEE 不可达 `Fail-Closed` | `mediatek-<soc>-{bsp,kernel}` |
| 华为海思 Charlotte | 原生 HAL（零 Sidecar） | 复用原生安全域 | [`hisilicon-charlotte-bsp`][hisi-bsp] |

- **高通共享私有仓约束（`NR-04`）**：高通系机型（`SM8250`/`SM8475`/`SM8550`/`SM8750`/`SM8850`）除各自公开 `<vendor>-<soc>-{bsp,kernel}` 外，共享私有仓 `PaeoniaOS-Devices/qualcomm-common`，全部公开文档仅允许以行内代码引用该仓库名。
- **安全同权基线（[Ch.05][ch05]、[Ch.07][ch07]）**：所有类型 1 跨内核平台均须将基带与射频校准分区锁死 `ro,norecovery`，将闭源非 GPU HAL 隔离进 `DJSC` Sidecar，实现 Day-0 `Enforcing=1` 零 `neverallow`，并在硬件 TEE 不可达时双端严格 `Fail-Closed`。

## 5. 100% 跨芯片共享不变层清单

以下位于 `PaeoniaOS` 的核心仓库与规范为全芯片共享底座，**严禁按芯片或机型复制分叉**：

| 共享仓库 | 许可证 | 跨芯片不变职责 |
| :--- | :--- | :--- |
| [`PaeoniaOS/core`][core-repo] | `Apache-2.0` | Stage-1 PID1、`DJSC` IPC、Hybris、A/B |
| [`PaeoniaOS/ohos-kernel-drivers`][drv-repo] | `GPL-2.0-only` | 6 跨芯片 OHOS 内核驱动与 17 LTS 片段 |
| [`PaeoniaOS/gki-sdk`][gki-repo] | `Apache-2.0` | KMI/CRC、KCFI/GOT、BTF 与 DTBO 门禁 |
| [`PaeoniaOS/builder`][bld-repo] | `Apache-2.0` | `validate-device`、`fs-tools` 与规划器 |
| [`PaeoniaOS/recovery`][rec-repo] | `Apache-2.0` | LVGL 恢复引擎、Fastbootd、日志导出 |
| [`PaeoniaOS/docs`][docs-repo] | `CC-BY-4.0` | 官方规范手册与 SSOT 门户构建 |

### 关联导航

- **下一附录**：继续查阅 [App.B：启动与运行期故障诊断树][appb] 获取按启动时间线的六阶段排障表与完整 `NR-01` 至 `NR-10` 双向索引。
- **手册与契约**：返回 [移植手册总览](/zh/porting/)、[Ch.09 毕业准入][ch09]、[跨仓 ABI 契约](/zh/reference/contracts) 或 [负结果台账][nr]。

[core-repo]: https://github.com/PaeoniaOS/core
[drv-repo]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[gki-repo]: https://github.com/PaeoniaOS/gki-sdk
[bld-repo]: https://github.com/PaeoniaOS/builder
[rec-repo]: https://github.com/PaeoniaOS/recovery
[docs-repo]: https://github.com/PaeoniaOS/docs
[xring-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[xring-krn]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[hisi-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
[hisi-krn]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel
[ch00]: /zh/porting/recon-and-baseline
[ch01]: /zh/porting/kernel-and-abi
[ch02]: /zh/porting/early-bringup-stage1
[ch04]: /zh/porting/display-and-graphics
[ch05]: /zh/porting/sidecar-and-hals
[ch07]: /zh/porting/selinux-and-security
[ch09]: /zh/porting/testing-and-graduation
[appb]: /zh/porting/troubleshooting-tree
[nr]: /zh/reference/negative-results
