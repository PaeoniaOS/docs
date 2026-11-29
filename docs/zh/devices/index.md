# 设备支持矩阵

登记在 [`UniOHOS/devices`](https://github.com/UniOHOS/devices) 的机型依据 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md) 按客观工程阶段（`Stage 0 早期调试` -> `Stage 4 日常可用`）标注当前支持状态。各机型的完整设备树硬件与驱动状态表由对应设备移植团队在 [`UniOHOS-Devices`](https://github.com/UniOHOS-Devices) 的二级目录 `profiles/<厂商>/<代号>/` 下维护，此处提供直接索引跳转。

## 已支持设备

| 生产厂商 | 设备代号 | 机型名称 | 芯片平台 | 工程状态 | 硬件驱动状态 | 相关仓库 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **小米** | `dijun` | **Xiaomi 15S Pro** | 小米玄戒 `XRING O1` | **Stage 4（日常可用）** | [按设备树查看完整硬件与驱动状态](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.zh-CN.md) | [`devices/xiaomi/dijun`](https://github.com/UniOHOS/devices/tree/main/devices/xiaomi/dijun)<br>[`xiaomi-xring-o1-bsp`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp)<br>[`xiaomi-xring-o1-kernel`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-kernel) |

---

## 提交更多设备

1. **同款芯片新增机型**：在 `UniOHOS-Devices/<厂商>-<芯片>-bsp/profiles/<厂商>/<代号>/` 增加二级板级目录（含 `board.conf` 与硬件驱动状态表 `HARDWARE.zh-CN.md`，或使用可选独立覆盖仓）、在 `<厂商>-<芯片>-kernel` 增加对应设备树目标，并向 [`UniOHOS/devices`](https://github.com/UniOHOS/devices) 发起 PR 注册 `devices/<厂商>/<代号>/` 档案即可，无需切分独立 Git 分支。
2. **全新芯片族移植**：请先阅读 [设备移植指南](/zh/guide/porting-guide) 与 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md)，并在 [`UniOHOS/.github`](https://github.com/UniOHOS/.github/issues) 提交 **New Device Intake** Issue。
