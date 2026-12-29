# 设备支持矩阵

登记在 [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) 与 [`PaeoniaOS-Devices`](https://github.com/PaeoniaOS-Devices) 的机型按 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md) 的 `Stage 0` 至 `Stage 4` 客观阶段标注，下表与 [`manifests/devices.toml`](https://github.com/PaeoniaOS/PaeoniaOS/blob/main/manifests/devices.toml) 及 [`PORTING-MATRIX.zh-CN.md`](https://github.com/PaeoniaOS/devices/blob/main/PORTING-MATRIX.zh-CN.md) 同步。

每台确认在研机型均采用 `2+2` 仓库结构（`<芯片厂商>-<芯片>-{bsp,kernel}` 搭配私有 `<品牌>-<代号>-overlay` 与永久私有 `*-firmware`）；私有孵化仓在完成零二进制干净历史导出前以行内代码标注，不直接给出外网 404 链接。

<img class="vp-diagram-light" src="/diagrams/porting-2plus2-zh-light.svg" alt="PaeoniaOS 2+2 多芯片多机型移植架构图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/porting-2plus2-zh-dark.svg" alt="PaeoniaOS 2+2 多芯片多机型移植架构图（深色）" />

## 在研设备总览（9 芯片系 / 13 台确认机型）

| 机型与代号 | 芯片平台与形态 | 阶段与实测现状 | 维护者 | 详细页与相关仓库 |
| :--- | :--- | :--- | :--- | :--- |
| **小米 15S Pro**<br>`xiaomi/dijun` | 小米玄戒 `XRING O1`<br>`phone` / `arm64` | <StageBadge type="stage-3" /><br><small>Linux `6.18.67-4k` LTS；Day-0 `SELinux Enforcing=1`（`neverallow == 0`）</small> | `@Hi-Jiajun` | [硬件矩阵](/zh/devices/xiaomi-dijun)<br>[`devices/xiaomi/dijun`](https://github.com/PaeoniaOS/devices/tree/main/devices/xiaomi/dijun)<br>[`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp)、[`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel)<br>[开源 K/U/F 伴生轨](/zh/architecture/open-silicon-tracks) |
| **小米平板 7 Ultra**<br>`xiaomi/jinghu` | 小米玄戒 `XRING O1`<br>`tablet` / `arm64` | <StageBadge type="stage-2" text="私有孵化" /><br><small>Slot-A 真机已验离电启动、`3200x2136@120Hz` SceneBoard 桌面、`120Hz` Goodix GT7997F THP 触控、`hdcd` 与持久化 `4512 MiB` `o80_data_a`；Wi-Fi（`MT6639`）、八扬声器音频与 Enforcing 待适配</small> | `@wfqefwqf`、`@ayyy7128`、`@Lw5959` | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp)、[`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel)<br>`xiaomi-jinghu-overlay`（私有） |
| **华为擎云 L420x**<br>`huawei/qingyun-l420x` | 海思麒麟 `Kirin 9000C`<br>`laptop` / `arm64` | <StageBadge type="stage-1" text="Stage 1 基础启动" /><br><small>未改原厂 UOS `5.10.97-arm64-desktop-full` 内核、CPU/DRM 实时帧、SSH/SCP、`/dev/sdd7`；原生 OHOS 桌面卡在 `SA10`，GPU/HVGR 未开始</small> | `@echx9` | [硬件矩阵](/zh/devices/huawei-qingyun-l420x)<br>[`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp)、[`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) |
| **Apple iPhone 6s / 6s Plus**<br>`apple/snowcastle` | `Apple A9`<br>`phone` / `arm64` | <StageBadge type="stage-2" text="Stage 1-2" /><br><small>16 KiB 页主线 Linux 真机点亮 OHOS 桌面；实验性 Mesa PowerVR（`pvr` + Zink）Vulkan 加速</small> | `@NanoTurtle1145` | `apple-a9-{bsp,kernel}`（私有）<br>`apple-snowcastle-overlay`（私有） |
| **OPPO R11s**<br>`oppo/r11s` | 高通骁龙 `SDM660`<br>`phone` / `arm64` | <StageBadge type="stage-0" text="私有孵化" /><br><small>主线 Linux + `edk2-msm` UEFI 启动基础就绪；OHOS 适配与 Mesa Freedreno `FD5xx` 进行中</small> | `@NanoTurtle1145` | `qualcomm-common`（私有）<br>`qualcomm-sdm660-{bsp,kernel}`（私有） |
| **小米平板 7S Pro 12.5**<br>`xiaomi/violin` | 小米玄戒 `XRING O1`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="私有孵化" /><br><small>`2+2` 工作区就绪</small> | `@ChaYeWuu` | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp)、[`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel)<br>`xiaomi-violin-overlay`（私有） |
| **华为 MatePad Air 2024 柔光版**<br>`huawei/bky-w20n` | 海思麒麟 `Kirin T90`<br>`tablet` / `arm64` | <StageBadge type="stage-3" /><br><small>`Linux 6.18.67-lts` Fix 4-P2（`sdd87` `NO-GO`，`tmpfs`）+ `5.10.43 #20` H1-B2 TEEOS；原生 `SLG .130` V2.5 `Enforcing=1`</small> | `@ljlVink`、`@Hi-Jiajun` | [硬件矩阵](/zh/devices/huawei-bky-w20n)<br>[`devices/huawei/bky-w20n`](https://github.com/PaeoniaOS/devices/tree/main/devices/huawei/bky-w20n)<br>[`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp)、[`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) |
| **一加平板 3 Pro**<br>`oneplus/opd2513` | 高通骁龙 `SM8850`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="私有孵化" /><br><small>`2+2` 工作区就绪</small> | `@ljlVink` | `qualcomm-common`（私有）<br>`qualcomm-sm8850-{bsp,kernel}`（私有） |
| **荣耀 WIN**<br>`honor/aap-an00` | 高通骁龙 `SM8850`<br>`phone` / `arm64` | <StageBadge type="stage-0" text="私有孵化" /><br><small>`2+2` 工作区就绪</small> | `@Moss37` | `qualcomm-common`（私有）<br>`qualcomm-sm8850-{bsp,kernel}`（私有） |
| **小米平板 6S Pro 12.4**<br>`xiaomi/sheng` | 高通骁龙 `SM8550`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="私有孵化" /><br><small>`2+2` 工作区就绪</small> | `@Mark8924` | `qualcomm-common`（私有）<br>`qualcomm-sm8550-{bsp,kernel}`（私有） |
| **华为 MatePad 11**<br>`huawei/dby-w09` | 高通骁龙 `SM8250`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="私有孵化" /><br><small>`2+2` 工作区就绪</small> | `@UBC2008` | `qualcomm-common`（私有）<br>`qualcomm-sm8250-{bsp,kernel}`（私有） |
| **小米平板 5 Pro**<br>`xiaomi/elish` | 高通骁龙 `SM8250-AC`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="私有孵化" /><br><small>`2+2` 工作区就绪</small> | `@Lw5959` | `qualcomm-common`（私有）<br>`qualcomm-sm8250-{bsp,kernel}`（私有） |
| **摩托罗拉 Moto G54 5G**<br>`motorola/cancunf` | 联发科天玑 `MT6855`<br>`phone` / `arm64` | <StageBadge type="stage-0" text="私有孵化" /><br><small>`2+2` 工作区就绪</small> | `@Cookie222333` | `mediatek-mt6855-{bsp,kernel}`（私有）<br>`motorola-cancunf-overlay`（私有） |

高通系机型（`SDM660`、`SM8250`、`SM8250-AC`、`SM8550`、`SM8850`）共享私有用户态复用池 `PaeoniaOS-Devices/qualcomm-common`（`qrtr-glink`、`audio-spf`、`fastrpc`、`wcn-connectivity`）；跨芯片公开仓 [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) 与 [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) 当前为 **RFC 与目录骨架（源码待合入）**。

## 工程阶段定义

| 工程阶段 | 里程碑目标 | 典型验证判据 | 对应工具 |
| :--- | :--- | :--- | :--- |
| <StageBadge type="stage-0" /> | 捕获内核与 PID1 早期日志，确认可靠回退路径。 | `misc` 环形日志、UART/网口串口或 ConfigFS `USB ACM` 日志可用且可退回原系统。 | `PaeoniaOS/core`（`early-bringup`） |
| <StageBadge type="stage-1" /> | 内核拉起 OpenHarmony IPC、完成 `switch_root` 并提供稳定 Shell 或 `hdc`。 | 适用机型的 GKI 内核与模块 ABI 校验通过，基带/校准分区保持 `ro,norecovery` 只读挂载保护。 | `PaeoniaOS/gki-sdk` + 路线 A（纯开源）基础镜像 |
| <StageBadge type="stage-2" /> | 原生显示输出、触控或键鼠输入、基础联网与开源 Mesa 或软件渲染可用。 | DRM/KMS 原子送显在 Mesa（`PanVK`/`Turnip`/`Freedreno`/`PowerVR`/`RADV`/`ANV`）或软件回退下稳定工作。 | 通用 DRM/KMS VDI + `PaeoniaOS/mesa-ohos` |
| <StageBadge type="stage-3" /> | 硬件 GPU（`Hybris` 或开源驱动）、视频硬解、音频、通信与外设可用；`device.yaml` 通过校验。 | `paeonia-builder validate-device` 通过，且 Git 历史零闭源二进制。 | `PaeoniaOS/core` + `PaeoniaOS/builder` + `PaeoniaOS-Devices/*` |
| <StageBadge type="stage-4" /> | 达成 `SELinux Enforcing=1`（Day-0 或两段式切换、`neverallow == 0`）、低功耗深睡后台 CPU `< 1%` 且连续冷启通过。 | `getenforce == Enforcing`、`neverallow == 0`，深睡待机与多子系统回归全绿。 | `enforcing-boot-guard` + `perf_daemon` + `bench-suite` |

## 提交新设备或新芯片族

同芯片新增兄弟机型时，在 `PaeoniaOS-Devices/<厂商>-<芯片>-bsp/profiles/<厂商>/<代号>/` 添加 `board.conf` 与双语 `HARDWARE.md`、`HARDWARE.zh-CN.md`，在 `PaeoniaOS-Devices/<厂商>-<芯片>-kernel` 补充设备树或 ACPI 目标，再对照 [设备清单规范](/zh/devices/manifest-schema) 向 [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) 提交 PR 登记 `devices/<厂商>/<代号>/`。

移植全新芯片族前，先阅读 [设备移植指南](/zh/guide/porting-guide) 与 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md)，携带 Stage 0 或 Stage 1 实证日志在 [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) 提交 **New Device / Silicon Intake** Issue，由维护者建立 `<厂商>-<芯片>-{bsp,kernel}`。

## 停更移植归档机制

连续 6 个月无维护者更新且存在未解决启动、SELinux 或稳定性回归的机型，会在 `PaeoniaOS/devices` 与文档站标注为 `Archived / Seeking Maintainer`。持有对应硬件的贡献者可通过回归验证 PR 接手维护。
