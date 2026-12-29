---
title: 图形恢复环境（PaeoniaOS/recovery）
description: PaeoniaOS/recovery 纯 C11 LVGL v9.2 恢复环境的三模式宿主校验、可选脚本与新芯片适配入口。
---

# 图形恢复环境（`PaeoniaOS/recovery`）

[`PaeoniaOS/recovery`][rec]（`Apache-2.0` 纯 C11 核心 + `MIT` LVGL v9.2.2 子集）是芯片无关图形恢复环境。两层架构与符号锚点见 [恢复环境与插件隔离](/zh/reference/concepts/recovery-and-plugins)。

## 核心模块概览

| 模块分组 | 覆盖能力 |
| :--- | :--- |
| 触控界面（`rec_ui.c`） | 无边框 LVGL v9.2、双语、WCAG 2.1 AA、SDF 图标 |
| 开屏动画（`paeonia_vec_raster.c`） | 120fps 纯平牡丹 SDF（`Noto Sans` SIL OFL 1.1） |
| 启动与刷写（`rec_boot_ctrl.c`） | `BCB`/`BCAB`/`DJBC`、HDC Sideload、Fastbootd、`liblp` |
| 充电与日志（`rec_charger.c`） | 关机充电状态机与脱敏 `rec_log_export` |
| 板端维护 | 备份还原、文件管理、终端、按需 Wi-Fi、PIN 锁 |

## 宿主机三模式验证

需安装 `clang` 与 `make`（在 `-D_FORTIFY_SOURCE=3` 下跑通 `Normal`、`ASan+UBSan+LSan` 与 `TSan`）：

```bash
git clone https://github.com/PaeoniaOS/recovery.git && cd recovery
make CC=clang verify
```

## 可选本地脚本

- **重新生成字标 SDF 头文件**（需安装 Python `numpy` 与 `fonttools`，并将 `FONT_MEDIUM` / `FONT_REGULAR` 指向本机 `.ttf`）：

```bash
python3 -B scripts/gen_wordmark_header.py \
  --font "$FONT_MEDIUM" --font-sub "$FONT_REGULAR" \
  --out core/include/paeonia_recovery_sdf_data.h
```

- **仓外拉取上游 `f2fs-tools`（`GPL-2.0-only`）** 供目标镜像打包：

```bash
bash scripts/fetch_f2fs_tools.sh
```

## 为新芯片绑定恢复环境

禁止按机型分叉 `PaeoniaOS/recovery`。将 DRM/KMS、触控、马达、USB FunctionFS 与早期 `.ko` 绑定写在 `PaeoniaOS-Devices/<vendor>-<soc>-bsp/common/recovery-platform/`（参考实现见 [`xiaomi-xring-o1-bsp`][xring-rec]）。

[rec]: https://github.com/PaeoniaOS/recovery
[xring-rec]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/tree/main/common/recovery-platform
