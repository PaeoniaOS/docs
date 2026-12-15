# 系统架构总览

**UniOHOS** 采用模块化、跨平台的四层架构，使 OpenHarmony 用户态能够稳定运行在 ARM64 与 x86_64 硬件之上，同时保持严格的许可证物理边界、零闭源二进制托管，并兼容纯开源驱动（方式 A）与本地只读固件复用（方式 B）两条路线。

## 1. 整体分层与双组织边界

<ArchitectureDiagram diagram="layered-stack" />

### 为什么拆分双组织与四层架构

1. **跨芯片核心平台（`UniOHOS/core`、`recovery`、`builder`、`gki-sdk`、`uniodeck`、`devices`）**：
   - 统一承载与具体芯片无关的 C/C++/ArkTS 运行态、图形恢复核心、声明式 Schema、GKI 离线验证工具以及主机侧设备测试取证平台（`UniOHOS/uniodeck`）。
   - 各设备仓库绝不拷贝 `UniOHOS/*` 中的公共模块，仅在 `device.yaml` 中通过 `compatibility` 声明最低兼容版本。
2. **芯片专属硬件适配层（`UniOHOS-Devices/<厂商>-<芯片>-bsp`，`Apache-2.0`）**：
   - 同款芯片共享 `common/` 下的 12 个硬件适配模块（`display-vdi`、`gpu-hdr-opencl`、`vpu-bridge`、`npu-bridge`、`camera-daemon`、`ril-bridge`、`audio-bt-dac`、`power-typec`、`peripherals`、`security-fingerprint`、`perf-standby`、`recovery-platform`）。
   - 具体机型的板级差异（屏幕几何、功放配置、有无基带、传感器列表）独立收敛在 `profiles/<厂商>/<代号>/` 下，共享 `main` 分支而不切分叉分支。
3. **Linux 内核 UAPI 边界（`Linux-syscall-note`）**：
   - 所有用户态代码（`Apache-2.0` / `MIT`）均严格经由标准 Linux 系统调用边界（`ioctl`、DRM/KMS、`DMA-BUF`、`sysfs`、`procfs`、`netlink`）与 `GPL-2.0-only` 内核交互。
4. **纯源码内核与设备树层（`UniOHOS-Devices/<厂商>-<芯片>-kernel`，`GPL-2.0-only`）**：
   - 仅存放 OpenHarmony / HarmonyOS 内核补丁栈、纯文本 `.dts`/`.dtsi`/`.asl` 叠加层、配置片段与开源树外 `.ko` 模块源码；并由跨操作系统中立的 `K/U/F` 伴生仓库（针对 `XRING O1` 为 `Hi-Jiajun/xiaomi-xring-o1-*` 与 `xiaomi-dijun-devicetree`）补充芯片级纯开源替代路线。
5. **可选多协议插件仓（`UniOHOS/plugin`）**：
   - 涉及强著佐权或混合上游协议的可选插件（例如 `GPL-2.0-or-later` 的 `cb1-hdr`）独立归口在 `plugins/<id>/` 做仓库级单纯聚合（`GPLv2 Section 2`），不静态链接进 `UniOHOS/core` 或 `*-bsp`。

## 2. 架构专题详解

按模块深入阅读各子系统设计细节：

| 架构专题 | 涵盖核心内容 | 详情页面 |
| :--- | :--- | :--- |
| **启动链、动态分区与存储** | 第一阶段三路路由（`early-bringup` / 恢复 / 关机充电）、`misc+0x1000`、`usb-udc-guard`、双槽刷写屏障、`super`/`dm-linear`、`switch_root`、`64KB PTE_CONT` EROFS、F2FS `HMFS ioctl` | [启动链、动态分区与存储](/zh/architecture/boot-and-storage) |
| **双引擎图形桥接与 Sidecar** | ARM64 `TPIDR_EL0` 静态 `bti c` GPU 跳板、Mesa `PanVK`/`Turnip` 回退、`composer_vdi`/`buffer_vdi`、隔离 `Bionic Sidecar` IPC、安卓方案（安卓容器方案）原生融合、芯片级 `K/U/F` 开源替代路线 | [双引擎图形桥接与 Sidecar](/zh/architecture/graphics-and-sidecar) |
| **安全模型、SELinux 与低功耗** | 已验证 Day-0 `SELinux Enforcing=1`（`dijun`）、`neverallow == 0`、硬件 `Fail-Closed`、`epoll`/`netlink` 守护、`cgroup.freeze`、深睡待机 | [安全模型、SELinux 与低功耗](/zh/architecture/security-and-power) |
| **跨芯片恢复与插件隔离** | 拆分跨芯片图形恢复（`19` 项纯 C11 模块：LVGL v9.2、`rec_charger`、`rec_boot_ctrl`、`rec_log_export`）与 `recovery-platform` 边界、外部拉取 `f2fs-tools`、`UniOHOS/plugin` 许可隔离 | [跨芯片恢复与插件隔离](/zh/architecture/recovery-and-plugins) |
| **芯片级纯开源 K/U/F 替代轨** | 操作系统中立的芯片开源替代三轨：K 轨内核模块、U 轨用户态驱动（IPC 隔离 `modem-gpl2/`）、F 轨零原厂二进制固件工具（`F-1`/`F-2`/`F-3`）与设备树分层边界 | [芯片级纯开源 K/U/F 替代轨](/zh/architecture/open-silicon-tracks) |
| **主机侧真机测试与取证** | `UniOHOS/uniodeck` `v2.0.0`：双模（`offline-simulation-v2` / `live-dev-v2`）、新一代原生三段式工作台与 67 枚 UI 图标、常驻流式 65k `hilog`/`kmsg` 日志引擎与 FaultLogger/Pstore 只读取证、`/proc/locks` flock `LeaseGate`、13 变体生命周期状态机、60 秒 GOP 环形取证、L1 物理屏探针、L3 USB 光学回环、13 工具低 Token MCP（`physical_snapshot`）、HistFix-4 全栈加固与 SQLite WAL 对比 | [UnioDeck 真机测试平台](/zh/tools/uniodeck) |

## 3. 当前实机验证范围

目前全栈实机验证主要围绕参考设备 **小米 15S Pro（`dijun` / 小米玄戒 `XRING O1`，Stage 3，已验证 Day-0 `SELinux Enforcing=1` 零可行动 AVC）** 开展，并配套 K/U/F 三轨及独立设备树仓（共四仓）与 [`UniOHOS/uniodeck`](/zh/tools/uniodeck) 主机端自动化回归；首批笔记本形态目标 **华为擎云 L420x（`qingyun-l420x` / 海思麒麟 `Kirin 9000C`，Stage 1）** 已完成初始建仓。跨芯片参数化改造与其他平台的真机测试报告统一在 [`UniOHOS/core`](https://github.com/UniOHOS/core) 与 [`UniOHOS/devices`](https://github.com/UniOHOS/devices) 追踪。
