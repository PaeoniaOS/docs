# 跨芯片图形恢复与多协议插件隔离架构

为保持 `PaeoniaOS/core` 与各芯片 BSP 仓纯 `Apache-2.0`，图形恢复环境（PaeoniaOS Recovery，`PaeoniaOS/recovery`）与可选多协议插件（`PaeoniaOS/plugin`）独立拆仓并明确分层与运行时边界。

## 两层跨芯片图形恢复（`PaeoniaOS/recovery`）

<img class="vp-diagram-light" src="/diagrams/recovery-architecture-zh-light.svg" alt="PaeoniaOS 图形恢复环境两层架构图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/recovery-architecture-zh-dark.svg" alt="PaeoniaOS 图形恢复环境两层架构图（深色）" />

<ArchitectureDiagram diagram="recovery-layers" />

`PaeoniaOS/recovery` 将跨芯片恢复逻辑与具体硬件驱动分开维护。

### 通用核心层（`PaeoniaOS/recovery/core/`，`Apache-2.0`）

- 纯 C11 实现，包含 `20` 个核心源文件（`v0.2.0` 的 `19` 个 `rec_*` 模块，含 `rec_charger`、`rec_boot_ctrl`、`rec_log_export`、`rec_intro_anim`，外加 R-B1 120fps 纯平牡丹入场渲染器 `paeonia_vec_raster.c`，覆盖 34 屏 WCAG 2.1 AA 界面），零芯片头文件依赖，可在 Linux x86_64 宿主或 ARM64 目标机直接编译测试。
- 无边框 LVGL v9.2 触控界面（`third_party/lvgl/` 使用上游 LVGL v9.2.2 `MIT` 子集，已裁剪未启用的 `lv_font_simsun_{14,16}_cjk.c`），支持 OLED 纯黑默认主题与浅色主题、中英文实时切换、16 套解析式 SDF 图标、全屏边缘返回手势，以及单线程与多线程逐比特一致的 `120fps` 开屏渲染器（`rec_intro_anim`）。
- `rec_charger` 将关机充电状态机 UI、温控及电量保护与底层供电驱动隔离；`rec_boot_ctrl` 负责标准 `BCB` / `BCAB` 及可扩展单次控制 `DJBC` 动态 A/B 槽位切换，不写物理 GPT 扇区。
- 内置 OpenHarmony `HDC Sideload`、流式 Sparse/ZIP64 用户态 `Fastbootd`、`liblp` 逻辑分区工具、分区备份还原、文件管理、触屏终端、按需 Wi-Fi 与 6 位 PBKDF2-HMAC-SHA256 PIN 锁。
- 字标由 SIL OFL 1.1 `Noto Sans Medium` 离线预计算欧氏 SDF 生成（零闭源字体）；上游 `f2fs-tools 1.17.0`（`GPL-2.0-only`）不提交到 Git，构建镜像时经 `scripts/fetch_f2fs_tools.sh` 外部拉取独立编译。

### 芯片硬件适配层（`PaeoniaOS-Devices/<厂商>-<芯片>-bsp/common/recovery-platform/`，`Apache-2.0`）

集中放置具体芯片的硬件绑定。在 `XRING O1` 上，`common/recovery-platform/` 共 `25` 个文件（含 `10` 个宿主联测硬件绑定源文件与 `stage1-init/` 路由器），覆盖 DRM/KMS 原子送显、触控与线性马达反馈、USB ConfigFS FunctionFS（`ACM` + `HDC` + `Fastbootd`）、早期 `.ko` 拓扑加载、充电遥测与 Stage-1 启动路由。

编译与宿主机验证命令见 [PaeoniaOS 跨芯片图形恢复](/zh/tools/recovery)。

## 可选多协议插件仓（`PaeoniaOS/plugin`）

基于强著佐权上游项目（如 `GPL-2.0-or-later`）的可选硬件插件归口在 [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin)，不放入 `PaeoniaOS/core` 或 `*-bsp`：

| 隔离层面 | 机制 | 许可边界 |
| :--- | :--- | :--- |
| 仓库与存储层 | 按插件目录独立隔离（不与核心层静态链接，依据 `GPLv2 Section 2`）：顶层 `Makefile`、`scripts/` 与 `registry/plugins.json` 为 `Apache-2.0`；每个插件独立置于 `plugins/<id>/` 并自带 `LICENSE`、`NOTICE` 与 `plugin.json`。 | 存放 `cb1-hdr` 等插件不改变 `PaeoniaOS/core` 与 `*-bsp` 源码态的 `Apache-2.0` 许可。 |
| 进程内运行时（`dlopen`） | 将 `GPL-2.0-or-later` 动态库（如 `libuniohos_cb1_hdr.so`）加载到 `Apache-2.0` 宿主进程。 | 组合后的运行时按 `GPL-3.0-or-later` 兼容条款运行（借助 `or later` 条款，`Apache-2.0` 与 `GPL-3.0` 兼容）。 |
| 独立进程运行时（CLI / IPC） | 以独立子进程通过 CLI / IPC 调用插件，或在构建时省略该插件。 | 宿主进程运行时保持纯 `Apache-2.0`。 |

`cb1-hdr` 的输出模式（`SINK=generic` 与 `SINK=xring-o1`）与插件提交流程见 [可选扩展插件（`PaeoniaOS/plugin`）](/zh/tools/plugins)。
