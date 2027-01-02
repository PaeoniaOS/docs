---
title: "Ch.08：图形 Recovery、双槽防砖与发布打包"
description: Stage 4B 规范：涵盖 PaeoniaOS/recovery 跨芯片通用引擎与板级绑定解耦、NR-02 仓外 f2fs-tools 许可隔离、NR-03 Clang 三态验证、A/B 双槽与 misc+0x1000 djbc_block_t 一次性消费及 ab_boot_mark、NR-10 刷机顺序屏障、fast-dev/release 双档构建与 NR-07 纯 ASCII CRLF .bat 红线。
---

# Ch.08：图形 Recovery、双槽防砖与发布打包

本章定义 Stage 4B 工程规范：将“能进桌面的开发原型”升级为“用户刷不砖、坏了能自救、擦除前能导出脱敏日志、双档可确定性打包”的完整交付形态，全部核心契约直指 [`PaeoniaOS/recovery`][rec-repo] 与 [跨仓 ABI 契约](/zh/reference/contracts)。

## 1. 元数据与阶段规格

::: info Stage 4B 规格声明
- **适用阶段**：`Stage 4B`（跨芯片图形恢复环境、A/B 双槽防砖状态机与双档发布打包）。
- **适用对象**：全部面向实机交付的 A/B 动态分区类型 1 Android GKI 6.x 移植机型与配备恢复分区的类型 2 机型。
- **前置条件**：完成 [Ch.00](/zh/porting/recon-and-baseline) 至 [Ch.07](/zh/porting/selinux-and-security)，备妥 [`PaeoniaOS/recovery`][rec-repo] 与 [通用刷机与防砖指南](/zh/ops/)。
- **必交付产物**：解耦的 `<vendor>-<soc>-bsp/common/recovery-platform/` 板级绑定、通过 `make CC=clang verify` 的宿主三态检验（`NR-03`）、仓外 `f2fs-tools` 拉取（`NR-02`）、经实机演练的 `misc+0x1000` `djbc_consume_oneshot()` 与 `ab_boot_mark` 回滚、`fast-dev`/`release` 双档构建及满足 `NR-07` 的纯 ASCII `CRLF` 刷机脚本。
- **客观验收命令**：`PaeoniaOS/recovery` 下 `make CC=clang verify` 退出码 `0`、`hygiene_gate.py` 校验发布脚本满足纯 7-bit ASCII `CRLF`，以及设备侧触控/按键导航、`rec_log_export` 导出、Fastbootd 与 `slot_b` -> `slot_a` 主动回滚全通。
:::

## 2. 架构机理与双主题原理图

### 跨芯片图形恢复引擎与许可防火墙（`NR-02`、`NR-03`）

[`PaeoniaOS/recovery`][rec-repo]（`Apache-2.0` C11 核心 + `MIT` LVGL）提供跨芯片共享的图形界面引擎、Fastbootd（`rec_fastbootd.h` + `rec_liblp.h`）、HDC Sideload（`rec_hdc_sideload.h`）、离线脱敏日志导出（`rec_log_export.h`）与关机充电状态机（`rec_charger.h`），由 `paeonia_vec_raster.c` 以 SDF 矢量渲染且零商业字体。实施必须严守三条隔离红线：

1. **通用核心零芯片头文件**：DRM/KMS 哑缓冲、面板上电时序、`evdev` 触控与物理按键、USB FunctionFS 端点与早期 `.ko` 加载全部收敛至 `<vendor>-<soc>-bsp/common/recovery-platform/`（见 [恢复环境与插件隔离](/zh/reference/concepts/recovery-and-plugins)），严禁将 `recovery/core` 源码拷贝进芯片仓。
2. **仓外 `GPL-2.0-only` 工具许可隔离（`NR-02`）**：严禁将 `f2fs-tools` 等 GPL 工具混入 `Apache-2.0` 的 `PaeoniaOS/recovery` 或 `*-bsp` 源码树，必须通过 [`scripts/fetch_f2fs_tools.sh`][fetch-f2fs] 在 Git 仓外按需拉取并以独立进程调用。
3. **Clang C11 清理器验证基线（`NR-03`）**：宿主机验证统一执行 `make CC=clang verify`（匹配 `-O2 -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3` 与 Normal / `ASan+UBSan+LSan` / `TSan` 三态），规避默认 GCC `-Werror` 告警与 TSan 行为偏离。

### `fast-dev` / `release` 双档构建与 `.bat` 红线（`NR-07`）

- **`fast-dev` 与 `release` 分流**：日常联调走 `fast-dev` 多核增量档，配合 [Ch.03](/zh/porting/storage-and-first-boot) `MS_BIND` 热挂载极速验证（大缓存落 NVMe，禁写 `/tmp`）；正式封版切换 `release` 档，执行单配置高压缩全量 EROFS 打包、双遍确定性哈希校验并输出 `SHA256SUMS` 与构件版本锚点。
- **独立 Windows `.bat` 刷机脚本红线（`NR-07`）**：所有对外分发的独立 `.bat` 必须 100% 满足**纯 7-bit ASCII、无 BOM、严格 `CRLF` 换行、禁 `chcp 65001`**，且严禁在双引号 `set /p` 内使用 `^(` 转义。中文引导说明统一放入配套 Markdown 文档，中文交互脚本改用带 UTF-8 BOM 的 PowerShell `.ps1` 并在 Windows 实机跑通。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch08-recovery-engine-split-zh-light.svg" alt="PaeoniaOS/recovery 通用引擎与板级绑定解耦、仓外 f2fs-tools 许可隔离（NR-02）、Clang 三态校验（NR-03）、双档构建与纯 ASCII CRLF .bat 红线（NR-07）" class="vp-diagram-light" />
  <img src="/porting/ch08-recovery-engine-split-zh-dark.svg" alt="PaeoniaOS/recovery 通用引擎与板级绑定解耦、仓外 f2fs-tools 许可隔离（NR-02）、Clang 三态校验（NR-03）、双档构建与纯 ASCII CRLF .bat 红线（NR-07）" class="vp-diagram-dark" />
</div>

### A/B 双槽防砖状态机与 `misc+0x1000` `djbc_block_t`（`NR-10`）

位于 `misc+0x1000` 的 64 字节小端结构体 `djbc_block_t`（定义于 `dijun_boot_ctrl.h` 并由 [`rec_boot_ctrl.h`][rec-bcb] 镜像，与 `0x0000..0x07FF` AOSP `BCB` 及 `0x0800..0x0FFF` 厂商 `BCAB` 严格互不重叠）是 Stage-1 与 Recovery 之间唯一控制契约（见 [跨仓契约第 3 节](/zh/reference/contracts)）：

1. **一次性消费防死循环铁律**：切入 Recovery 前，Stage-1 必须先调用 `djbc_consume_oneshot()` 清零 `[0x1000..0x1040)` 并执行 `fsync()`，确保即使恢复环境内部崩溃，下次重启也能回到正常槽位，绝不陷入无限重进恢复模式的死循环。
2. **延迟 `ab_boot_mark` 与自动回滚**：仅当系统完整冷启到达就绪态后，才由 `ab_boot_mark` 标记当前槽 `successful_boot=1`。若新槽连续启动失败耗尽 `slot-retry-count`，Bootloader 自动回切至未被覆写的上一健康槽位。
3. **刷机顺序与重启屏障铁律（`NR-10`）**：先刷目标非活动槽小分区（`boot`、`init_boot`、`vendor_boot`、`dtbo`、`vbmeta`）、最后刷动态 `super`，再执行 `fastboot reboot bootloader` 刷盘并两次核验 `fastboot getvar product` 后再切换活动槽。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch08-ab-slot-statemachine-zh-light.svg" alt="A/B 双槽防砖状态机：NR-10 刷机顺序与重启屏障、Stage-1 路由、misc+0x1000 djbc_consume_oneshot() 消费防死循环、slot-retry-count 自动回滚与 ab_boot_mark 稳态" class="vp-diagram-light" />
  <img src="/porting/ch08-ab-slot-statemachine-zh-dark.svg" alt="A/B 双槽防砖状态机：NR-10 刷机顺序与重启屏障、Stage-1 路由、misc+0x1000 djbc_consume_oneshot() 消费防死循环、slot-retry-count 自动回滚与 ab_boot_mark 稳态" class="vp-diagram-dark" />
</div>

## 3. 输入与输出契约

| 产物或节点 | 方向 | 精确路径或符号 | 契约约束 |
| :--- | :--- | :--- | :--- |
| 恢复核心引擎 | 输入（仓库） | `PaeoniaOS/recovery`（`core/`） | `Apache-2.0` + `MIT` LVGL |
| 芯片板级绑定 | 输出 | `<soc>-bsp/common/recovery-platform/` | DRM、触控、FFS，禁拷贝核心 |
| `f2fs-tools` 脚本 | 工具 | `scripts/fetch_f2fs_tools.sh` | 仓外 `GPL-2.0` 拉取（`NR-02`） |
| 一次性控制块 | 运行时 | `misc+0x1000`（`djbc_block_t`） | 64B `"DJBC"`，清零加 `fsync()` |
| 启动成功标记 | 运行时 | `ab_boot_mark` | 完整就绪后写 `successful_boot=1` |
| 发布产物与脚本 | 输出 | `SHA256SUMS` 与 `.bat`/`.ps1` | 纯 7-bit ASCII `CRLF`（`NR-07`） |

## 4. 可复现实施步骤

### 步骤 1：运行 Clang 三态校验并仓外拉取 `f2fs-tools`

在 [`PaeoniaOS/recovery`][rec-repo] 下运行 Clang 清理器套件（`NR-03`），并在 Git 树之外按需拉取 `f2fs-tools`（`NR-02`）：

```bash
# 1. 宿主 C11 Normal + ASan/UBSan/LSan + TSan 验证（NR-03）
make CC=clang verify

# 2. 在 Git 工作树之外拉取 GPL-2.0-only f2fs-tools（NR-02）
./scripts/fetch_f2fs_tools.sh "$PAEONIA_WORK_DIR/external-f2fs-tools"
```

### 步骤 2：按 `NR-10` 顺序刷写非活动槽并演练 `DJBC` 交接

向非活动槽刷入镜像（保留原厂健康槽作回滚锚点），严守重启屏障与双次 `product` 核验（完整清单见 [通用刷机与防砖指南](/zh/ops/)）：

```bash
# 先刷小分区，最后刷动态 super（NR-10）
fastboot flash boot_b boot.img
fastboot flash init_boot_b init_boot.img
fastboot flash vendor_boot_b vendor_boot.img
fastboot flash dtbo_b dtbo.img
fastboot flash recovery_b recovery.img
fastboot --disable-verity --disable-verification flash vbmeta_b vbmeta.img
fastboot flash super super.img

# 强制 UFS 刷盘屏障 + 双次代号校验后再切槽
fastboot reboot bootloader
fastboot getvar product && fastboot getvar product
fastboot set_active b
fastboot reboot bootloader
fastboot reboot
```

### 步骤 3：切换 `release` 封版档并跑通发布卫生门禁（`NR-07`）

由 `fast-dev` 切换至 `release` 档完成双遍哈希校验与 `SHA256SUMS` 生成，并用 `hygiene_gate.py` 校验全部独立 `.bat` 符合纯 7-bit ASCII `CRLF`：

```bash
# 核验 SHA256SUMS 与纯 7-bit ASCII CRLF .bat 卫生门禁（NR-07）
sha256sum -c SHA256SUMS
python3 -O -B hygiene_gate.py --root . --profile recovery
```

## 5. 客观验收与反伪通过标准

执行宿主恢复引擎校验与设备侧恢复、回滚实机演练：

```bash
# 1. 宿主 Clang 三态与卫生门禁（NR-03 / NR-07）
make CC=clang verify
python3 -O -B hygiene_gate.py --root . --profile recovery

# 2. 设备侧核验干净冷启后的活动槽与 successful_boot 标记
fastboot getvar current-slot
fastboot getvar slot-successful:b
hdc shell 'ls -l /dev/block/by-name/misc'
```

Stage 4B 验收必须同时满足四项客观判据：

1. `PaeoniaOS/recovery` 下 `make CC=clang verify` 退出码 `0`，Normal、`ASan+UBSan+LSan` 与 `TSan` 全绿零泄漏（`NR-03`）。
2. `hygiene_gate.py` 证实零仓内 `f2fs-tools`（`NR-02`）且独立 `.bat` 满足 100% 纯 7-bit ASCII `CRLF`（`NR-07`）。
3. 实机冷启进入 Recovery 后，触控/按键导航、`rec_log_export` 日志导出与 Fastbootd 全通，且 `djbc_consume_oneshot()` 清零 `misc+0x1000` 使后续重启正常脱离恢复模式。
4. 主动演练 `slot_b` 失败回滚或手动切回健康 `slot_a` 均成功恢复，正常启动 `slot_b` 后 `ab_boot_mark` 准确置 `successful_boot=1`。

::: warning 严禁视为 Stage 4B 通过的伪验证情形
- 仅通过宿主 `make CC=clang verify` 而未在实机验收 Recovery 显示、触控按键、`rec_log_export` 与 Fastbootd 的，不得算通过。
- 未实际执行 `slot_b` -> `slot_a` 回滚演练即宣称具备防砖能力，不得签收 Stage 4B。
- 发布包 `.bat` 含 `chcp 65001`、UTF-8 BOM、中文字符或 `LF` 换行的，直接按 `NR-07` 驳回。
:::

## 6. 高频故障与负结果映射

| 故障现象 | 日志或命令特征 | 根因定位 | 恢复与处理 |
| :--- | :--- | :--- | :--- |
| 无限重进 Recovery | `misc+0x1000` 仍留 `"DJBC"` | 遗漏 `djbc_consume_oneshot()` | 清零 `[0x1000..0x1040)` 并 `fsync()` |
| 刷完仍进旧槽 | 新镜像未生效或回落 | 跳过 `NR-10` 重启屏障 | 先小分区后 `super` 再 `reboot bootloader` |
| 宿主校验报错 | GCC `-Werror` / TSan 冲突 | 用默认 GCC 而非 Clang | 改跑 `make CC=clang verify`（[`NR-03`][nr]） |
| 许可门禁拦截 | `recovery` 含 `GPL-2.0` | 将 `f2fs-tools` 混入 Git | 改用 `fetch_f2fs_tools.sh`（[`NR-02`][nr]） |
| `.bat` 刷机截断 | 报 `'...' is not recognized` | 含 UTF-8 或 `chcp 65001` | 改纯 7-bit ASCII `CRLF`（[`NR-07`][nr]） |

## 7. 跨芯片差异与开源合规边界

### 跨芯片平台 Stage 4B 恢复与发布差异

| 芯片平台 | 恢复层板级绑定 | A/B 与发布打包要点 |
| :--- | :--- | :--- |
| XRING O1 | DRM 哑缓冲、触控、FFS | 完整 `misc+0x1000` `DJBC` 与 A/B 回滚 |
| 高通 Snapdragon | 高通 DRM/KMS 与 UFS 双槽 | 保留 `xbl`/`abl` 与基带原厂态，严守 `NR-10` |
| 联发科 Dimensity | MTK DRM 与物理按键触控 | 保留 `preloader`/lk/`nvdata` 不动 |
| 华为麒麟 HiSilicon | 原生恢复或最小化图形恢复 | 对齐原厂分区布局与槽位规则 |

### 合规边界与下一章

- **许可与发布卫生边界（`NR-02`、`NR-07`、`NR-09`）**：[`PaeoniaOS/recovery`][rec-repo] 严守 `Apache-2.0`（`MIT` LVGL），`f2fs-tools` 留置仓外，零闭源固件进入公开源码树，独立 Windows 刷机脚本严守 `NR-07` 纯 ASCII `CRLF`。
- **下一章**：继续推进 [Ch.09：工程解耦、自动化验收与合入 PaeoniaOS-Devices](/zh/porting/testing-and-graduation)，完成四层真解耦、自动化验证与合入 `PaeoniaOS-Devices` 和 `PaeoniaOS/devices`。

[rec-repo]: https://github.com/PaeoniaOS/recovery
[rec-bcb]: https://github.com/PaeoniaOS/recovery/blob/main/core/include/rec_boot_ctrl.h
[fetch-f2fs]: https://github.com/PaeoniaOS/recovery/blob/main/scripts/fetch_f2fs_tools.sh
[nr]: /zh/reference/negative-results
