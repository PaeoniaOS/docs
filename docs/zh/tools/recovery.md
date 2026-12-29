# PaeoniaOS 跨芯片图形恢复环境（`PaeoniaOS/recovery`）

[`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery)（`Apache-2.0` 核心 + 上游 LVGL v9.2.2 `MIT` 子集，已裁剪未启用的 `lv_font_simsun_{14,16}_cjk.c`）是面向 OpenHarmony / HarmonyOS 移植的跨芯片图形恢复环境（PaeoniaOS Recovery）。

<img class="vp-diagram-light" src="/diagrams/recovery-architecture-zh-light.svg" alt="PaeoniaOS 图形恢复环境架构图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/recovery-architecture-zh-dark.svg" alt="PaeoniaOS 图形恢复环境架构图（深色）" />

<p class="paeonia-diagram-caption"><a href="/diagrams/recovery-architecture-zh-light.svg" target="_blank" rel="noopener">查看浅色原图 SVG</a> / <a href="/diagrams/recovery-architecture-zh-dark.svg" target="_blank" rel="noopener">深色原图 SVG</a></p>

## 模块与能力

| 模块/范围 | 说明 |
| :--- | :--- |
| 触控界面（34 屏，WCAG 2.1 AA） | 无边框 LVGL v9.2 界面（参考布局面向 `1440x3200@120fps`，可按显示后端适配），采用 `#D62846` / `#F38FA3` / `#23644C` / 深色曜石配色（`>= 4.5:1`），支持中英文实时切换、16 套解析式 SDF 图标、边缘返回手势、空闲息屏与滑动解锁。 |
| 开屏渲染器（`rec_intro_anim`、`paeonia_vec_raster.c`） | R-B1 方案 C 120fps 纯平牡丹入场动画，动态行块线程池保证单线程与多线程输出逐比特一致，默认字标由 SIL OFL 1.1 `Noto Sans Medium` 预计算欧氏 SDF 生成。 |
| 启动控制与刷写（`rec_boot_ctrl`） | 兼容标准 `BCB` / `BCAB` 与可扩展单次控制协议 `DJBC`（零物理 GPT 写入），内置 OpenHarmony `HDC Sideload`、流式 Sparse/ZIP64 用户态 `Fastbootd` 与 `liblp` 逻辑分区工具。 |
| 关机充电与日志（`rec_charger`、`rec_log_export`） | 独立分层关机充电界面与温控/电量状态机，对接内核充电遥测，配套脱敏取证日志导出模块。 |
| 板端维护 | 分区挂载与备份还原、文件管理器、触屏终端、支持多节点 Mesh 最强 BSSID 优选的按需 Wi-Fi、ARMv8 CRC32/SHA-256 校验与 6 位 PBKDF2-HMAC-SHA256 PIN 锁。 |

## 主机端三模式编译与验证

`core/` 下全部 20 个纯 C11 核心源文件（含 `v0.2.0` 拆出的 19 个 `rec_*` 模块如 `rec_charger`、`rec_boot_ctrl`、`rec_log_export`，以及 R-B1 方案 C 的牡丹矢量光栅器 `paeonia_vec_raster.c`）均可在 Linux x86_64 主机编译，并在 `-D_FORTIFY_SOURCE=3` 下跑通三套测试套件（`test_recovery_core.c`、`test_rec_log_export.c`、`test_charger_mode.c`）的 Normal、ASan+UBSan+LSan 与 TSan 模式：

```bash
git clone https://github.com/PaeoniaOS/recovery.git
cd recovery

# 卫生检查与三模式主机验证
make CC=clang verify
```

## 可选本地构建脚本

### 重新生成开屏字标 SDF 头文件

可从本机 OpenType/TrueType 字体重新生成 `core/include/paeonia_recovery_sdf_data.h`（仓库默认内置基于 SIL OFL 1.1 `Noto Sans Medium` 预计算的数据）：

```bash
python3 -B scripts/gen_wordmark_header.py \
  --font /path/to/NotoSans-Medium.ttf \
  --font-sub /path/to/NotoSans-Regular.ttf \
  --out core/include/paeonia_recovery_sdf_data.h
```

### 拉取上游 `f2fs-tools 1.17.0`（`GPL-2.0-only`）

在 Git 仓库外下载 `f2fs-tools` 供目标恢复镜像打包使用，保持 `PaeoniaOS/recovery` 源码为纯 `Apache-2.0` + `MIT`：

```bash
bash scripts/fetch_f2fs_tools.sh
```

## 为新芯片适配恢复环境

不要按机型分叉 `PaeoniaOS/recovery`。将芯片硬件绑定（DRM/KMS 原子送显、触控、线性马达、USB ConfigFS FunctionFS `ACM`+`HDC`+`Fastbootd`、早期 `.ko` 加载与 Stage-1 路由）实现在：

```text
PaeoniaOS-Devices/<厂商>-<芯片>-bsp/common/recovery-platform/
```

参考实现见 [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp/common/recovery-platform`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/tree/main/common/recovery-platform)，架构拆分见 [跨芯片恢复与插件隔离](/zh/architecture/recovery-and-plugins)。
