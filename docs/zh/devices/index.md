# 设备支持矩阵

登记在 [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) 与 [`PaeoniaOS-Devices`](https://github.com/PaeoniaOS-Devices) 的机型均依据 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md) 定义的客观工程阶段（`Stage 0 早期调试` 至 `Stage 4 日常可用`）标注状态，不夸大未验证能力。

## 1. 活跃适配设备

> 当前维护者实机仅覆盖 **`小米 15S Pro（dijun）`** 与 **`华为 MatePad Air 2024（BKY-W20N）`** 两款设备；其余机型（含笔记本、平板与单板机）欢迎参考 [设备移植指南](/zh/guide/porting-guide) 提交社区贡献。

| 机型与代号 | 芯片平台与形态 | 工程阶段 | 维护者实机 | 详细档案 | 相关仓库 |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **小米 15S Pro**<br>`dijun` | 小米玄戒 `XRING O1`<br>`phone` / `arm64` | <StageBadge type="stage-3" /><br><small>已验证 Day-0 Enforcing=1</small> | 是 | [硬件矩阵](/zh/devices/xiaomi-dijun) | [`devices/xiaomi/dijun`](https://github.com/PaeoniaOS/devices/tree/main/devices/xiaomi/dijun)<br>[`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp)<br>[`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel)<br>[开源 K/U/F 伴生轨](/zh/architecture/open-silicon-tracks) |
| **华为 MatePad Air 2024**<br>`BKY-W20N` | `hisilicon,charlotte`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="筹备专题" /> | 是 | [筹备专题](/zh/devices/huawei-bky-w20n) | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp)<br>[`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) |
| **华为擎云 L420x**<br>`qingyun-l420x` | 海思麒麟 `Kirin 9000C`<br>`laptop` / `arm64` | <StageBadge type="stage-1" text="Stage 1 基础启动" /> | 社区 / Stage 1 | [硬件矩阵](/zh/devices/huawei-qingyun-l420x) | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp)<br>[`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) |

> 小米 15S Pro（`dijun`）已在真机实证 **Day-0 `SELinux Enforcing=1`**（`t=0.0s` 强控、`neverallow == 0`、冷启运行态可行动 AVC 归零），同时明确了双槽安全刷写屏障与 `Hi-Jiajun/xiaomi-*` 开源伴生仓边界（K/U/F 三仓当前为 `v0.1.0`，独立设备树仓当前为 `v0.2.0`）；外设及交互收尾项仍保持客观追踪。

## 2. 客观工程阶段定义

| 工程阶段 | 里程碑目标 | 典型验证判据 | 对应社区工具 |
| :--- | :--- | :--- | :--- |
| <StageBadge type="stage-0" /> | 捕获内核与第一阶段 PID1 早期日志，验证可靠回退路径。 | `misc` 环形日志、UART/以太网串口或早期 ConfigFS `USB ACM` 日志可用且可回退原系统。 | `PaeoniaOS/core`（`early-bringup`） |
| <StageBadge type="stage-1" /> | 内核拉起 OpenHarmony IPC、完成 `switch_root` 并提供稳定 Shell / `hdc`。 | GKI 内核与模块 ABI 校验通过（适用机型），关键基带/校准分区保持 `ro,norecovery`。 | `PaeoniaOS/gki-sdk` + 方式 A 基座 |
| <StageBadge type="stage-2" /> | 原生显示输出、触控或键鼠输入、基础联网与开源 Mesa / 软件渲染可用。 | DRM/KMS 原子送显在开源 Mesa（`PanVK`/`Turnip`/`RADV`/`ANV`）或软件回退下稳定工作。 | 通用 DRM/KMS VDI + Mesa |
| <StageBadge type="stage-3" /> | 硬件 GPU（`Hybris` 或开源驱动）、视频硬解、音频、通信与外设可用；声明式清单校验通过。 | `paeonia-builder validate-device` 通过，且 Git 历史零闭源二进制。 | `PaeoniaOS/core` + `PaeoniaOS/builder` + `PaeoniaOS-Devices/*` |
| <StageBadge type="stage-4" /> | 达成 `SELinux Enforcing=1`（Day-0 或两段式切换、`neverallow == 0`）、低功耗深睡后台 CPU `< 1%` 且连续冷启稳定。 | `getenforce == Enforcing`、`neverallow == 0`，深睡待机与多子系统回归全绿。 | `enforcing-boot-guard` + `perf_daemon` + `bench-suite` |

## 3. 提交新设备或新芯片族

1. **同芯片新增兄弟机型**：
   - 在 `PaeoniaOS-Devices/<厂商>-<芯片>-bsp/profiles/<厂商>/<代号>/` 下补充板级配置（`board.conf` 以及双语 `HARDWARE.md` / `HARDWARE.zh-CN.md`）。
   - 在 `PaeoniaOS-Devices/<厂商>-<芯片>-kernel` 中补充对应设备树或 ACPI 目标。
   - 对照 [设备清单规范](/zh/devices/manifest-schema) 向 [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) 提交 PR 登记 `devices/<厂商>/<代号>/`。
2. **全新芯片族移植**：
   - 先阅读 [设备移植指南](/zh/guide/porting-guide) 与 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md)。
   - 携带 Stage 0 或 Stage 1 实证日志，在 [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) 提交 **New Device / Silicon Intake** Issue，申请在 `PaeoniaOS-Devices` 建立 `<厂商>-<芯片>-bsp` 与 `<厂商>-<芯片>-kernel`。

## 4. 停更移植归档机制

为保持设备矩阵客观准确，连续 **6 个月无维护者更新**且存在未解决启动、SELinux 或稳定性回归的机型，会在 `PaeoniaOS/devices` 与文档站中标注为 `Archived / Seeking Maintainer`。任何持有该硬件的贡献者均可通过回归验证 PR 接手重启维护。
