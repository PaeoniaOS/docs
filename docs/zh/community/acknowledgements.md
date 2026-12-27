# 社区渠道与开源致谢

## 1. 官方交流渠道 {#community-channels}

欢迎与维护者交流移植进展、反馈问题或提交新机型计划：

| 交流渠道 | 地址 / 群号 | 适用场景 |
| :--- | :--- | :--- |
| **GitHub Discussions** | [`PaeoniaOS/.github/discussions`](https://github.com/PaeoniaOS/.github/discussions) | 架构方案讨论、技术问答与跨芯片协作 |
| **新设备 / 新芯片准入** | [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) | 提交新机型登记申请或申请 `PaeoniaOS-Devices` 芯片仓库 |
| **QQ 交流群** | `913205784` | 中文开发者日常交流与真机适配排障 |
| **安全与版权私密通道** | [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new) | 安全漏洞私密披露与权利人沟通 |

## 2. 自愿开源赞赏说明 {#sponsorship}

PaeoniaOS 是独立的非营利开源移植项目。如果这里的移植文档、校验工具或适配框架对你有帮助，可以通过维护者公开主页（[`github.com/Hi-Jiajun`](https://github.com/Hi-Jiajun)）自愿支持项目的开源研发与测试基础设施维护。

- **纯粹自愿、非商业交易**：赞赏仅用于支持开源研发、CI 维护与测试基础设施投入，不涉及任何商业镜像交易或受限资源交换，亦不对应任何闭源固件包获取资格。
- **公开资源完全平等**：无论是否赞赏，全部公开源码、双语文档与离线校验工具均依对应 OSI 开源协议免费公开获取。

## 3. 开源致谢清单

PaeoniaOS 基于或参考了以下开源项目与社区实践：

- **OpenHarmony 项目**（`Apache-2.0`）：核心操作系统架构、HDF/HDI/VDI 接口规范、Musl 用户态与系统服务契约。
- **Linux 内核与 Android 开源项目（AOSP）**（`GPL-2.0-only` / `Apache-2.0`）：内核子系统、DRM/KMS、`DMA-BUF`、ConfigFS、`liblp` 以及 `Linux-syscall-note` UAPI 契约。
- **Mesa 3D（`PanVK` / `Panfrost` / `Turnip` / `Zink` / `RADV` / `ANV`）**（`MIT`）：开源 Vulkan 与 OpenGL 图形驱动栈，支撑方式 A 纯开源图形启动与开源回退。
- **`libhybris`**（`Apache-2.0`）：跨 C 运行时桥接 Bionic 硬件库的基础设计启发。
- **LVGL（`v9.2.2`）**（`MIT`）：驱动 `PaeoniaOS/recovery` 跨芯片图形界面的开源嵌入式图形库。
- **`CroqueMr/libreelec-CB1`**（`GPL-2.0-or-later`）：为 `PaeoniaOS/plugin` 中可选 `cb1-hdr` 动态 HDR 插件提供上游算法与 RPU 解析基础。
- **Noto Sans（`SIL OFL 1.1`）**：用于以可复现方式离线生成 `PaeoniaOS/recovery` 预计算欧氏 SDF 开屏字标数据的开源字体。
- **`ljlVink/haucet`**（`GPL-3.0-only`，[`github.com/ljlVink/haucet`](https://github.com/ljlVink/haucet)）：独立外部可选只读固件拆包工具鸣谢（仅允许用户自装子进程调用 `online`/`unpack`/`partition-info`/`oeminfo`/`entropy`；PaeoniaOS 不内嵌、不二次分发、不重授权其二进制或源码）。
- **`Waydroid 1.6.3` / `Lepton` / `Redroid` 与 `hapsigner-rs`（`MIT`）**：远期阶段二纯开源安卓容器与签名工具链参考方向。
- **`AnyHarmonyOS` 与 `AnyHarmonyOSNext`**：早期非侵入式多阶段启动与兼容层实践。

::: info 项目定位与非官方关联说明
**PaeoniaOS** 并非独立操作系统或新发行版，而是将 HarmonyOS 与 OpenHarmony 移植到非原生硬件的独立非营利开源项目；与华为、海思、开放原子开源基金会、小米、高通、联发科、Arm 及任何终端厂商均无隶属、合作、授权或官方背书关系。
:::
