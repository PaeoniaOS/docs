# 设备支持矩阵

登记在 [`UniOHOS/devices`](https://github.com/UniOHOS/devices) 与 [`UniOHOS-Devices`](https://github.com/UniOHOS-Devices) 的机型依据 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md) 按客观工程阶段（`Stage 0 早期调试` -> `Stage 4 日常可用`）标注状态。完整硬件与驱动状态表由对应芯片团队在 `profiles/<厂商>/<代号>/` 下维护。

## 活跃适配设备

| 生产厂商 | 设备代号 | 机型名称 | 形态 | 芯片平台 | 工程阶段 | 硬件与驱动状态 | 相关仓库 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **小米** | `dijun` | **Xiaomi 15S Pro** | `phone` | 小米玄戒 `XRING O1` | **Stage 3（硬件适配中）** | [按设备树查看硬件与驱动状态](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.zh-CN.md) | [`devices/xiaomi/dijun`](https://github.com/UniOHOS/devices/tree/main/devices/xiaomi/dijun)<br>[`xiaomi-xring-o1-bsp`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp)<br>[`xiaomi-xring-o1-kernel`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-kernel) |
| **华为** | `qingyun-l420x` | **擎云 L420x** | `laptop` | 海思麒麟 `Kirin 9000C` | **Stage 1（基础启动，初始建仓）** | [查看硬件与子系统状态](https://github.com/UniOHOS-Devices/hisilicon-kirin9000c-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.zh-CN.md) | [`hisilicon-kirin9000c-bsp`](https://github.com/UniOHOS-Devices/hisilicon-kirin9000c-bsp)<br>[`hisilicon-kirin9000c-kernel`](https://github.com/UniOHOS-Devices/hisilicon-kirin9000c-kernel) |

---

## 提交更多设备

1. **同款芯片新增机型**：在 `UniOHOS-Devices/<厂商>-<芯片>-bsp/profiles/<厂商>/<代号>/` 新增板级配置（含 `board.conf` 与 `HARDWARE.zh-CN.md`），在 `<厂商>-<芯片>-kernel` 补充设备树或 ACPI 配置，并向 [`UniOHOS/devices`](https://github.com/UniOHOS/devices) 提交 PR 登记 `devices/<厂商>/<代号>/`。
2. **全新芯片族移植**：请先阅读 [设备移植指南](/zh/guide/porting-guide) 与 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md)，并在 [`UniOHOS/.github`](https://github.com/UniOHOS/.github/issues) 提交 **New Device Intake** Issue。
