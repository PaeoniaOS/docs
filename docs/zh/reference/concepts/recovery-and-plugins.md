---
title: 恢复环境与多协议插件隔离架构
description: 两层跨芯片图形恢复拆分（Apache-2.0 纯 C11 核心 vs 芯片侧 recovery-platform）与按目录独立隔离的多协议插件许可边界。
---

# 恢复环境与多协议插件隔离架构

本页定义两道物理隔离边界：将跨芯片图形恢复核心（`PaeoniaOS/recovery`）与具体芯片驱动解耦，并将强著佐权可选插件（`PaeoniaOS/plugin`）与 `Apache-2.0` 核心及 BSP 仓隔离。输入为恢复/关机充电启动移交或可选插件调用请求；输出为可靠的刷写诊断会话或受控插件运行实例。两仓均不内嵌闭源字体或厂商二进制，亦不与 `PaeoniaOS/core` 静态链接强著佐权库。

<img class="vp-diagram-light" src="/diagrams/recovery-architecture-zh-light.svg" alt="PaeoniaOS 图形恢复环境两层架构图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/recovery-architecture-zh-dark.svg" alt="PaeoniaOS 图形恢复环境两层架构图（深色）" />

<ArchitectureDiagram diagram="recovery-layers" />

## 源码与符号锚点

| 职责 | 仓库与源码路径 | 核心结构体或入口符号 |
| :--- | :--- | :--- |
| BCB / BCAB / DJBC 控制 | `PaeoniaOS/recovery`：`core/include/rec_boot_ctrl.h` | `rec_bcb_msg_t`、`djbc_block_t`、`rec_bcb_parse()` |
| 关机充电状态机 | `PaeoniaOS/recovery`：`core/include/rec_charger.h` | `rec_charger_fsm_t`、`rec_charger_fsm_tick()` |
| 流式 Fastbootd | `PaeoniaOS/recovery`：`core/include/rec_fastbootd.h` | Sparse / ZIP64 用户态 Fastbootd 引擎 |
| HDC Sideload | `PaeoniaOS/recovery`：`core/include/rec_hdc_sideload.h` | OpenHarmony 侧载流式接收器 |
| 逻辑分区（`liblp`） | `PaeoniaOS/recovery`：`core/include/rec_liblp.h` | `super` 元数据解析与槽位工具 |
| 脱敏日志导出 | `PaeoniaOS/recovery`：`core/include/rec_log_export.h` | 取证日志采集与脱敏导出模块 |
| 矢量入场光栅器 | `PaeoniaOS/recovery`：`core/src/paeonia_vec_raster.c` | 120fps 纯平牡丹 SDF 渲染器 |
| 外部拉取 `f2fs-tools` | `PaeoniaOS/recovery`：`scripts/fetch_f2fs_tools.sh` | 构建期仓外拉取 `GPL-2.0-only` 工具 |
| 插件注册与 HDR 接口 | `PaeoniaOS/plugin`：`plugins/cb1-hdr/include/uniohos_cb1_hdr.h` | `dijun_sink_mode_t`、`dijun_hdr_profile_t` |

## 两层跨芯片图形恢复拆分

| 层级 | 路径 | 职责范围 |
| :--- | :--- | :--- |
| 通用核心（`Apache-2.0`） | `recovery/core/` | C11 LVGL 界面、启动控制、充电、HDC/Fastbootd |
| 芯片绑定层 | `<soc>-bsp/common/recovery-platform/` | DRM/KMS、触控、USB FunctionFS、早期 `.ko` |
| 仓外 GPL 工具 | `scripts/fetch_f2fs_tools.sh` | 仓外拉取 `f2fs-tools`（`GPL-2.0-only`） |

通用核心零芯片头文件依赖，支持宿主三模式清理器测试（`Normal`/`ASan+UBSan+LSan`/`TSan`）。编译命令见 [图形恢复环境工具说明](/zh/tools/recovery)。

## 多协议插件隔离（`PaeoniaOS/plugin`）

基于强著佐权上游项目（如 `GPL-2.0-or-later` 的 `cb1-hdr`）的可选插件统一放入 `PaeoniaOS/plugin/plugins/<id>/`：

| 隔离边界 | 机制 | 生效许可 |
| :--- | :--- | :--- |
| 仓库目录 | 独立 `LICENSE`/`NOTICE`（不静态链接） | `core` 与 `*-bsp` 保持 `Apache-2.0` |
| 进程内 `dlopen` | `Apache-2.0` 宿主加载 `GPL-2.0+` 库 | 组合进程按 `GPL-3.0+` 运行 |
| 独立进程 | 子进程 CLI/IPC 或构建期省略 | 宿主保持纯 `Apache-2.0` |

## 故障隔离表

| 故障现象 | 首要排查点 | 恢复动作 |
| :--- | :--- | :--- |
| 恢复界面无显示 | `recovery-platform/` DRM/KMS 日志 | 核对 dumb buffer 格式与面板上电时序 |
| 关机充电禁止开机 | `rec_charger_fsm_boot_block_reason()` | 检查电池电压/温度遥测阈值 |
| 打包缺少 `f2fs-tools` | `scripts/fetch_f2fs_tools.sh` | 在 Git 仓外运行拉取脚本并独立编译 |
| 触发许可隔离告警 | `git status` 与链接参数 | 保持插件在 `plugins/<id>/`，严禁与核心静态链接 |
