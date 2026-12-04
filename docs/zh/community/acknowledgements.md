# 社区渠道与开源致谢

## 1. 官方交流渠道

欢迎与维护者交流移植进展、反馈问题或提交新机型计划：

| 交流渠道 | 地址 / 群号 | 适用场景 |
| :--- | :--- | :--- |
| **GitHub Discussions** | [`UniOHOS/.github/discussions`](https://github.com/UniOHOS/.github/discussions) | 架构方案讨论、技术问答与跨芯片协作 |
| **新设备 / 新芯片准入** | [`UniOHOS/.github/issues`](https://github.com/UniOHOS/.github/issues) | 提交新机型登记申请或申请 `UniOHOS-Devices` 芯片仓库 |
| **QQ 交流群** | `913205784` | 中文开发者日常交流与真机适配排障 |
| **Telegram** | [`t.me/UniOHOS`](https://t.me/UniOHOS) | 国际社区实时交流与动态同步 |
| **安全与版权私密通道** | [`UniOHOS/.github/security/advisories/new`](https://github.com/UniOHOS/.github/security/advisories/new) | 安全漏洞私密披露与权利人沟通 |

## 2. 开源致谢清单

UniOHOS 的架构演进与工具链建设得益于以下开源项目与社区先驱的宝贵成果，在此逐条致谢：

- **OpenHarmony 项目**（`Apache-2.0`）：核心操作系统架构、HDF/HDI/VDI 接口规范、Musl 用户态与系统服务契约。
- **Linux 内核与 Android 开源项目（AOSP）**（`GPL-2.0-only` / `Apache-2.0`）：内核子系统、DRM/KMS、`DMA-BUF`、ConfigFS、`liblp` 以及 `Linux-syscall-note` UAPI 契约。
- **Mesa 3D（`PanVK` / `Panfrost` / `Turnip` / `Zink` / `RADV` / `ANV`）**（`MIT`）：开源 Vulkan 与 OpenGL 图形驱动栈，支撑方式 A 纯开源图形启动与开源回退。
- **`libhybris`**（`Apache-2.0`）：跨 C 运行时桥接 Bionic 硬件库的基础设计启发。
- **LVGL（`v9.2.2`）**（`MIT`）：驱动 `UniOHOS/recovery` 跨芯片图形界面的开源嵌入式图形库。
- **`CroqueMr/libreelec-CB1`**（`GPL-2.0-or-later`）：为 `UniOHOS/plugin` 中可选 `cb1-hdr` 动态 HDR 插件提供上游算法与 RPU 解析基础。
- **Noto Sans（`SIL OFL 1.1`）**：用于以可复现方式离线生成 `UniOHOS/recovery` 预计算欧氏 SDF 开屏字标数据的开源字体。
- **`AnyHarmonyOS` 与 `AnyHarmonyOSNext`**：早期社区在非侵入式多阶段引导与兼容层方向上的先锋探索。

::: info 非官方关联说明
**UniOHOS** 是独立非营利开源技术社区，与华为、海思、开放原子开源基金会、小米、高通、联发科、Arm 及任何终端厂商均无隶属、合作、授权或官方背书关系。
:::
