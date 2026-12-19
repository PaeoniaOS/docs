# PaeoniaOS 跨芯片图形恢复环境（`PaeoniaOS/recovery`）

[`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery)（`Apache-2.0` 核心 + 原样 `MIT` LVGL v9.2.2 子集）是面向 OpenHarmony / HarmonyOS 移植编写的跨芯片图形恢复环境。

<div class="paeonia-diagram-wrap">

![PaeoniaOS 跨芯片图形恢复 20 模块与动态 A/B 槽位状态机](/diagrams/recovery-architecture.svg)

</div>

<p class="paeonia-diagram-caption"><a href="/docs/diagrams/recovery-architecture.svg" target="_blank" rel="noopener">查看原图 SVG</a></p>

## 1. 核心特性

- **高刷触控图形界面（34 屏界面重构，通过 WCAG 2.1 AA 对比度校验）**：无边框 LVGL v9.2 界面（参考布局针对 `1440x3200@120fps` 调优，可按不同显示后端自适应），采用 `#D62846` / `#F38FA3` / `#23644C` / 深色曜石界面配色（`>= 4.5:1`），支持中英文实时切换、16 套解析式 SDF 图标、全屏边缘返回手势、空闲息屏与滑动解锁。
- **确定性多线程开屏渲染器（`rec_intro_anim` + `paeonia_vec_raster.c`）**：R-B1 120fps 纯平牡丹入场动画，动态行块线程池实现单线程与多线程逐比特一致输出，默认字标由 SIL OFL 1.1 `Noto Sans Medium` 离线预计算欧氏 SDF 生成。
- **多协议动态 A/B 启动控制与刷写（`rec_boot_ctrl`）**：兼容标准 `BCB` / `BCAB` 及可扩展单次控制协议 `DJBC`（零物理 GPT 写入），内置 OpenHarmony **`HDC Sideload`**、流式 Sparse/ZIP64 用户态 **`Fastbootd`** 与 `liblp` 逻辑分区管理。
- **关机充电状态机与取证日志保护（`rec_charger`）**：独立分层关机充电动画与温控/电量安全状态机，搭配脱敏取证导出模块（`rec_log_export`）。
- **板端维护工具箱**：分区挂载与备份还原、文件管理器、触屏终端、支持多节点 Mesh 最强 BSSID 优选的按需 Wi-Fi、ARMv8 CRC32/SHA-256 校验与 6 位 PBKDF2-HMAC-SHA256 PIN 安全锁。

## 2. 主机端三模式编译与验证

`core/` 下的全部 **20** 项纯 C11 核心源文件（含 `v0.2.0` 拆出的 19 个 `rec_*` 模块，如 `rec_charger`、`rec_boot_ctrl` 与 `rec_log_export`，以及 R-B1 方案 C 新增的牡丹矢量光栅器 `paeonia_vec_raster.c`）均可直接在 Linux x86_64 主机编译，并在 `-D_FORTIFY_SOURCE=3` 下跑通三套测试套件（`test_recovery_core.c`、`test_rec_log_export.c`、`test_charger_mode.c`）的 **Normal**、**ASan+UBSan+LSan** 与 **TSan** 模式：

```bash
git clone https://github.com/PaeoniaOS/recovery.git
cd recovery

# 运行仓库卫生门禁与三模式主机验证套件
make CC=clang verify
```

## 3. 可选本地构建辅助脚本

- **从本机开源字体重新生成开屏字标 SDF 头文件**（仓库默认自带基于 SIL OFL 1.1 `Noto Sans Medium` 预计算的头文件）：
  ```bash
  python3 -B scripts/gen_wordmark_header.py --font /path/to/NotoSans-Medium.ttf --font-sub /path/to/NotoSans-Regular.ttf --out core/include/paeonia_recovery_sdf_data.h
  ```
- **在 Git 仓库外拉取上游 `f2fs-tools 1.17.0`（`GPL-2.0-only`）** 用于组装目标机恢复镜像（保持 `PaeoniaOS/recovery` 本身纯 `Apache-2.0` + `MIT`）：
  ```bash
  bash scripts/fetch_f2fs_tools.sh
  ```

## 4. 为新芯片适配恢复环境

不要按机型分叉 `PaeoniaOS/recovery` 核心仓；请将芯片专属硬件绑定（DRM/KMS 原子送显、触控、线性马达、USB ConfigFS FunctionFS `ACM`+`HDC`+`Fastbootd`、早期 `.ko` 加载与 Stage-1 路由）实现在：

```text
PaeoniaOS-Devices/<厂商>-<芯片>-bsp/common/recovery-platform/
```

可参考 [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp/common/recovery-platform`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/tree/main/common/recovery-platform)，并可结合 [`PaeoniaOS/uniodeck`](/zh/tools/uniodeck) 在主机侧开展真机回溯测试；架构设计详见 [跨芯片恢复与插件隔离](/zh/architecture/recovery-and-plugins)。
