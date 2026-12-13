# UniOHOS 跨芯片图形恢复环境（`UniOHOS/recovery`）

[`UniOHOS/recovery`](https://github.com/UniOHOS/recovery)（`Apache-2.0` 核心 + 原样 `MIT` LVGL v9.2.2 子集）是面向 OpenHarmony / HarmonyOS 移植打造的跨芯片图形恢复引擎。

<div class="uniohos-diagram-wrap">

![UniOHOS 跨芯片图形恢复 19 模块与动态 A/B 槽位状态机](/diagrams/recovery-architecture.svg)

</div>

<p class="uniohos-diagram-caption"><a href="/docs/diagrams/recovery-architecture.svg" target="_blank" rel="noopener">查看原图 SVG</a></p>

## 1. 核心特性

- **高刷触控图形界面**：无边框 LVGL v9.2 界面（参考布局针对 `1440x3200@120fps` 调优，可按不同显示后端自适应），默认 OLED 纯黑主题与柔和浅色主题、中英文实时切换、16 套解析式 SDF 图标、全屏边缘返回手势、空闲息屏与滑动解锁。
- **确定性多线程开屏渲染器（`rec_intro_anim`）**：动态行块线程池实现单线程与多线程逐比特一致输出，默认字标由 SIL OFL 1.1 `Noto Sans Medium` 离线预计算欧氏 SDF 生成。
- **多协议动态 A/B 启动控制与刷写（`rec_boot_ctrl`）**：兼容标准 `BCB` / `BCAB` 及可扩展单次控制协议 `DJBC`（零物理 GPT 写入），内置 OpenHarmony **`HDC Sideload`**、流式 Sparse/ZIP64 用户态 **`Fastbootd`** 与 `liblp` 逻辑分区管理。
- **关机充电状态机与取证日志保护（`rec_charger`）**：独立分层关机充电动画与温控/电量安全状态机，搭配脱敏取证导出模块（`rec_log_export`）。
- **板端维护工具箱**：分区挂载与备份还原、文件管理器、触屏终端、支持多节点 Mesh 最强 BSSID 优选的按需 Wi-Fi、ARMv8 CRC32/SHA-256 校验与 6 位 PBKDF2-HMAC-SHA256 PIN 安全锁。

## 2. 主机端三模式编译与验证

`core/` 下的全部 **19** 项纯 C11 核心模块（`v0.2.0` 已完整拆出独立关机充电状态机 `rec_charger`、动态 A/B 控制 `rec_boot_ctrl` 与脱敏日志包导出 `rec_log_export`）均可直接在 Linux x86_64 主机编译并跑通三套独立测试套件（`test_recovery_core.c`、`test_rec_log_export.c` 与 `test_charger_mode.c`），完整覆盖 **Normal**、**ASan+UBSan+LSan** 与 **TSan**（同步启用 Ubuntu 24.04 默认 `-D_FORTIFY_SOURCE=3` 强化）：

```bash
git clone https://github.com/UniOHOS/recovery.git
cd recovery

# 运行仓库卫生门禁与三模式主机验证套件
make CC=clang verify
```

## 3. 可选本地构建辅助脚本

- **从本机开源字体重新生成开屏字标 SDF 头文件**（仓库默认自带基于 SIL OFL 1.1 `Noto Sans Medium` 预计算的头文件）：
  ```bash
  python3 scripts/gen_wordmark_header.py --font /path/to/font.ttf --out core/include/rec_intro_wordmark_data.h
  ```
- **在 Git 仓库外拉取上游 `f2fs-tools 1.17.0`（`GPL-2.0-only`）** 用于组装目标机恢复镜像（保持 `UniOHOS/recovery` 本身纯 `Apache-2.0` + `MIT`）：
  ```bash
  bash scripts/fetch_f2fs_tools.sh
  ```

## 4. 为新芯片适配恢复环境

不要按机型分叉 `UniOHOS/recovery` 核心仓；请将芯片专属硬件绑定（DRM/KMS 原子送显、触控、线性马达、USB ConfigFS FunctionFS `ACM`+`HDC`+`Fastbootd`、早期 `.ko` 加载与 Stage-1 路由）实现在：

```text
UniOHOS-Devices/<厂商>-<芯片>-bsp/common/recovery-platform/
```

可参考 [`UniOHOS-Devices/xiaomi-xring-o1-bsp/common/recovery-platform`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp/tree/main/common/recovery-platform)，并可结合 [`UniOHOS/uniodeck`](/zh/tools/uniodeck) 在主机侧开展真机回溯测试；架构设计详见 [跨芯片恢复与插件隔离](/zh/architecture/recovery-and-plugins)。
