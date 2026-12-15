# 版本演进与更新日志（`v0.1.0`、`v0.2.0` 与 UnioDeck `v2.0.0`）

客观汇总 UniOHOS 全生态纯源码 Release 里程碑、UnioDeck `v2.0.0` 升级、芯片级开源 `K/U/F` 建仓进展、关键实机安全突破与双组织自动化治理上线记录。

## 1. 全生态仓库发布基线总览（`v0.2.0`、UnioDeck `v2.0.0` 与 `v0.1.0`）

全生态已有 **11 座核心、工具、设备移植与伴生仓**发布可核验的 **`v0.2.0` 纯源码 Release**，同时 **`UniOHOS/uniodeck`** 已正式跃升至 **`v2.0.0`**（12 座正式发布仓全部零厂商闭源二进制），并与 3 座芯片级开源 `K/U/F` `v0.1.0` 公开仓、双组织治理仓（`v0.1.0`）、麒麟 9000C Stage 1 初始仓及 `MT6639` Wi-Fi 7 研究仓共同组成完整开放体系：

| 公开仓库 | 发布版本 | 许可证 | 核心演进内容 |
| :--- | :---: | :--- | :--- |
| [`UniOHOS/docs`](https://github.com/UniOHOS/docs) | `v0.2.0`（含发布后 `main` 增补） | `CC-BY-4.0` + `Apache-2.0` | `v0.2.0` 标签发布 25 组中英双语专题；**`v0.2.0` 发布后 `main` 文档增补**扩充至 28 组专题、4 套品牌矢量与分享卡片资产（`og-card.png`）、`sitemap.xml`、`llms.txt`、`LICENSE-APACHE` 与顶栏 `v0.2.0` 版本与更新导航菜单。 |
| [`UniOHOS/core`](https://github.com/UniOHOS/core) | `v0.2.0` | `Apache-2.0` | 沉淀五大跨芯片核心子系统（`early-bringup`、`sidecar-runtime`、`hybris-bridge`、`android-container`、`device-parts`），补全原生 120Hz 开机动画 `uniohos_uobp.c`。 |
| [`UniOHOS/builder`](https://github.com/UniOHOS/builder) | `v0.2.0` | `Apache-2.0` | Builder Release `v0.2.0`（Python 包 `0.1.0`、声明式清单 Schema `v1.0`）：提供方式 A `open-base-info`、方式 B 离线 `byof-plan`、通用 `64KB PTE_CONT` `fs-tools` 与 `hotbind_test_harness.sh`。 |
| [`UniOHOS/gki-sdk`](https://github.com/UniOHOS/gki-sdk) | `v0.2.0` | `MIT` | 纯 Python 零第三方依赖工具箱（`9` 个 CLI 命令 + `_elfmod.py`），覆盖 `EXTENDED_MODVERSIONS`、ARM64 GOT/KCFI 门禁、BTF 对比与 DTBO 工具。 |
| [`UniOHOS/devices`](https://github.com/UniOHOS/devices) | `v0.2.0` | `Apache-2.0` | 设备注册索引正式纳管 `小米 15S Pro（dijun）` 并登记 Day-0 `SELinux Enforcing=1` 实机验证状态与 Schema CI 校验。 |
| [`UniOHOS/recovery`](https://github.com/UniOHOS/recovery) | `v0.2.0` | `Apache-2.0` + `MIT` | 从 `17` 个模块演进至 **19 项纯 C11 核心模块**：新增 `rec_charger`（独立关机充电状态机）与 `rec_log_export`（脱敏故障日志导出）2 个新模块，持续演进既有 `rec_boot_ctrl`，并配套 3 套主机 Sanitizer 单测。 |
| [`UniOHOS/uniodeck`](https://github.com/UniOHOS/uniodeck) | `v2.0.0` | `Apache-2.0` | 从 `v0.2.0`（六层双模工作台、13 变体状态机、`LeaseGate`、120Hz 投屏、60 秒 GOP 环形缓冲、SQLite WAL 对比与 12 工具 MCP）正式升级至 **`v2.0.0`**：交付新一代原生三段式工作台、新超椭圆品牌与 67 枚光学对齐 UI 图标、常驻流式 `hilog`/`kmsg` 65k 日志引擎、FaultLogger/Pstore 只读取证、L1 物理屏探针、L3 USB 光学回环、13 工具 MCP（`physical_snapshot`）与 HistFix-4 全栈运行时加固。 |
| [`UniOHOS/plugin`](https://github.com/UniOHOS/plugin) | `v0.2.0` | 多协议独立授权 | 单纯聚合扩展插件宿主仓，涵盖同时支持 `SINK=generic` 与 `SINK=xring-o1` 的 `cb1-hdr`（`GPL-2.0-or-later`）及全套主机 Sanitizer 测试。 |
| [`UniOHOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp) | `v0.2.0` | `Apache-2.0` | 玄戒 `XRING O1` 12 子系统共享 HAL 适配、`recovery-platform/`（10 个宿主联测硬件绑定源文件，目录共 25 文件，含 Stage-1 路由器）、双槽 UEFI 刷写屏障与 `dijun` Day-0 `Enforcing=1` 配置。 |
| [`UniOHOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-kernel) | `v0.2.0` | `GPL-2.0-only` | Linux `6.18.32`（可选 `6.18.65`）鸿蒙补丁栈、USB/DP `dtbo` 叠加层、`HMFS ioctl` 兼容补丁及树外 `.ko` 源码。 |
| [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `v0.2.0` | `GPL-2.0-only` | 5 分支权威纯文本设备树仓库（`base.dts` + 8 份 `dtbo/*.dts`）、`dt-bindings/xring/` 与覆盖 HyperOS 2/3/4 及自建 6.18 的 KMI `.symvers`。 |
| [`Hi-Jiajun/unisu`](https://github.com/Hi-Jiajun/unisu) | `v0.2.0` | `GPL-2.0` + `Apache-2.0` | 物理隔离的内核策略门禁（`kmod/`）与四维运行时权限代理（`userspace/` / `manager-app/`），已清除私有构建打包脚本。 |
| [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `v0.1.0` | `GPL-2.0-only` | 芯片开源 **K 轨**首次公开建仓：收拢 `xring-modules/`、15 份 SHA-256 溯源找回模块、`6.18.32-4k` 补丁栈与 KUnit + L1-L3 离线门禁。 |
| [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `v0.1.0` | `Apache-2.0` / `Apache-2.0 OR MIT`（`modem-gpl2/` 独立 `GPL-2.0-only`） | 芯片开源 **U 轨**首次公开建仓：上线 `open-batterysecret`、`vpu-stateless`、`npu-nnrt`、`npu-timvx-aot`、`camera-cdi` 与独立进程 IPC 隔离的 `modem-gpl2/`。 |
| [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `v0.1.0` | `Apache-2.0 OR MIT` | 芯片开源 **F 轨**首次公开建仓：落地绝对零原厂二进制的 `F-1`（`cirrus-csdsp`）、`F-2`（`vdsp-xrp`）与 `F-3`（`isp-overlay`）硬件安全校验器与协议文档。 |
| [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `v0.3.1-pre` | `GPL-3.0` | `MT6639` Wi-Fi 7 / 6GHz EHT 热点与 LE Audio 研究（覆盖 `dijun`、`violin`、`jinghu`），并完成中英双语根 README 拆分规范化。 |
| [`UniOHOS/.github`](https://github.com/UniOHOS/.github) 与 [`UniOHOS-Devices/.github`](https://github.com/UniOHOS-Devices/.github) | `v0.1.0` *(预发布)* | `MIT` | 双组织宪法文档、20 仓生态全景图、可复用卫生/PR 协助/Stale 工作流，以及 18 座已发布仓的 4 徽章双语根 README 规范化升级。 |
| `hisilicon-kirin9000c-{bsp,kernel}` | Bootstrap | `Apache-2.0` / `GPL-2.0-only` | 笔记本形态 **华为擎云 L420x（`qingyun-l420x`）** 完成 Stage 1 初始建仓，以太网串口与 `HDC` 已验证，DRM/KMS 与 `ION` PR 推进中。 |

## 2. 重点工程突破（`v0.1.0 -> v0.2.0` 与 UnioDeck `v2.0.0`）

- **小米 15S Pro（`dijun`）实机达成 Day-0 `SELinux Enforcing=1`**：参考机型在冷启极早期（`t=0.0s`）启用 `Enforcing=1`（`neverallow == 0`，冷启运行态可行动 AVC 为 0），配合双槽 `fastboot reboot-bootloader` UEFI 安全刷写屏障。
- **UnioDeck `v2.0.0` 三段式工作台、65k 流式日志与 HistFix-4 全栈加固**：主机控制面正式升级至 `v2.0.0`，在单一架构内贯通新一代三段式 Tauri v2/浏览器工作台、超椭圆品牌与 67 枚光学对齐 UI 图标、常驻 `hilog`/`kmsg` 65k 流式日志引擎、FaultLogger/Pstore 只读取证、L1 物理屏探针、L3 USB 光学回环、13 工具 MCP（`physical_snapshot`）、`/proc/locks` flock `LeaseGate`、60 秒 GOP 环形取证与 HistFix-4 全栈加固。
- **Recovery 拆分 19 模块演进**：完成跨芯片纯 C11 核心与硬件适配层彻底拆分，`v0.2.0` 新增 `rec_charger`（独立关机充电状态机）与 `rec_log_export`（脱敏故障日志导出）2 个模块并演进既有 `rec_boot_ctrl`。
- **双组织自动化治理基线落地（按仓实测覆盖）**：已向 **14** 座双组织仓部署 `.github/CODEOWNERS`，向 **12** 座非初始建仓双组织仓部署完整组织自动化（每周分组打包 `github-actions` Dependabot、Node 24 Action 主版本基线、零检出双语 `PR Assistant` 与 60 天/14 天 `Stale` 生命周期工作流），并向 **18** 座已发布仓完成 4 徽章双语根 README 升级（2 座未发布的麒麟 Stage 1 初始仓保持轻量基础 CI，6 座个人伴生仓维护独立工作流）。
