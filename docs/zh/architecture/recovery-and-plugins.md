# 跨芯片图形恢复与多协议插件隔离架构

为了保持 `PaeoniaOS/core` 与芯片 BSP 仓库结构清晰、协议纯净，社区将**跨芯片图形恢复环境**（`PaeoniaOS/recovery`）与**可选多协议扩展插件**（`PaeoniaOS/plugin`）独立拆仓并明确边界。

## 1. 两层解耦的跨芯片图形恢复环境（`PaeoniaOS/recovery`）

<ArchitectureDiagram diagram="recovery-layers" />

`PaeoniaOS/recovery` 将跨芯片通用逻辑与具体硬件驱动彻底分离：

- **通用核心层（`PaeoniaOS/recovery/core/`，`Apache-2.0`）**：
  - 纯 C11 实现（共 `20` 项核心源文件：包含 `v0.2.0` 的 `19` 个 `rec_*` 模块及 R-B1 120fps 纯平牡丹入场 `paeonia_vec_raster.c`，覆盖 34 屏 WCAG 2.1 AA 界面重构），零芯片头文件依赖，可在 Linux x86_64 主机或 ARM64 目标机直接编译与测试。
  - **界面与动画**：无边框 LVGL v9.2 触控界面（`third_party/lvgl/` 保留原样 `MIT` 子集），提供 OLED 纯黑默认主题与浅色主题、中英文实时切换、16 套解析式 SDF 图标、全屏边缘返回手势，以及单线程与多线程逐比特一致的 `120fps` 开屏渲染器（`rec_intro_anim`）。
  - **关机充电状态机与动态 A/B 槽位控制（`rec_charger` / `rec_boot_ctrl`）**：将独立分层关机充电界面与温控/电量保护状态机与底层供电驱动解耦，并由 `rec_boot_ctrl` 统筹标准 `BCB` / `BCAB` 及可扩展单次控制 `DJBC` 动态 A/B 槽位切换（零物理 GPT 扇区写入）。
  - **协议与存储维护**：OpenHarmony `HDC Sideload`、流式 Sparse/ZIP64 用户态 `Fastbootd`、`liblp` 逻辑分区工具、分区备份还原、文件管理、触屏终端、按需 Wi-Fi 与 6 位 PBKDF2-HMAC-SHA256 PIN 锁。
  - **字体与外部工具协议边界**：字标数据由 **SIL OFL 1.1 `Noto Sans Medium`** 离线预计算欧氏 SDF 生成（零闭源字体文件）；上游 **`f2fs-tools 1.17.0`（`GPL-2.0-only`）** 不入 Git 仓库，构建镜像时经 `scripts/fetch_f2fs_tools.sh` 外部拉取独立编译。
- **芯片硬件适配层（`PaeoniaOS-Devices/<厂商>-<芯片>-bsp/common/recovery-platform/`，`Apache-2.0`）**：
  - 独立收敛具体芯片硬件绑定（XRING O1 在 `common/recovery-platform/` 目录共 25 个文件，包含 `10` 个宿主联测硬件绑定源文件及 `stage1-init/` 路由器），负责 DRM/KMS 原子送显、触控与线性马达反馈、USB ConfigFS FunctionFS（`ACM` + `HDC` + `Fastbootd`）、早期 `.ko` 驱动拓扑加载、充电遥测与 Stage-1 智能路由。

完整主机验证与集成命令见 [PaeoniaOS 跨芯片图形恢复](/zh/tools/recovery)，主机侧恢复自动化与日志取证配合详见 [UnioDeck 真机测试平台](/zh/tools/uniodeck)。

## 2. 可选多协议插件仓（`PaeoniaOS/plugin`）

部分可选硬件增强功能基于采用强著佐权许可证（例如 `GPL-2.0-or-later`）的上游开源项目。为了不污染 `PaeoniaOS/core` 与 `*-bsp` 的纯 `Apache-2.0` 许可属性，[`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) 明确区分仓库层与运行态两道边界：

| 隔离层面 | 技术与协议机制 | 合规边界含义 |
| :--- | :--- | :--- |
| **仓库与存储层** | **单纯聚合（Mere Aggregation，`GPLv2 Section 2`）**：顶层 `Makefile`、`scripts/` 与 `registry/plugins.json` 采用 `Apache-2.0`；每个插件独立位于 `plugins/<id>/` 并自带 `LICENSE`、`NOTICE` 与 `plugin.json`，绝不静态链接进 `PaeoniaOS/core` 或 `*-bsp`。 | 仓库中存放 `cb1-hdr` 等可选插件不会改变 `PaeoniaOS/core` 或 `*-bsp` 源码态的 `Apache-2.0` 许可。 |
| **运行态（进程内 `dlopen` 载入）** | 将 `GPL-2.0-or-later` 动态库（如 `libuniohos_cb1_hdr.so`）动态加载进 `Apache-2.0` 宿主进程。 | 组合后的运行态整体按 **`GPL-3.0-or-later`** 兼容条款运行（依赖 `or later` 条款，`Apache-2.0` 与 `GPL-3.0` 兼容）。 |
| **运行态（独立进程 CLI / IPC）** | 以独立子进程形式通过命令行或 IPC 调用插件，或在构建时直接省略该可选插件。 | 可保持宿主进程在运行态依然严格维持纯 **`Apache-2.0`**。 |

详见 [可选扩展插件（`PaeoniaOS/plugin`）](/zh/tools/plugins) 中的 `cb1-hdr` 编译模式与新插件贡献流程。
