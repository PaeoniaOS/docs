---
title: MS_BIND 热挂载调试工具
description: 使用 hotbind_test_harness.sh 在设备 PID1 挂载命名空间内单文件热替换 VDI 或守护进程，免重打 super.img。
---

# `MS_BIND` 热挂载调试工具（`hotbind_test_harness.sh`）

硬件适配期间，[`PaeoniaOS/builder`][builder] 提供 `harness/hotbind_test_harness.sh` 在设备 `PID1` 挂载命名空间内热替换单个二进制，仅重启对应服务，避免反复重打 `super.img`。

::: warning 外部宿主机辅助脚本前提
即便在 `--dry-run` 模式下，脚本仍会导入位于公开 `PaeoniaOS/builder` 仓之外的两个宿主机辅助模块（`probe_rw.py` 与 `flash_and_verify.py`）。运行前请将 `PAEONIA_PROBE_RW_DIR` 与 `PAEONIA_COLLECTOR_SCRIPT` 指向本地工具或符合签名的测试替身。
:::

## 默认安全约束

- 不传模式参数（或 `FORCE_DRY_RUN=1`）时默认进入离线 `--dry-run`，不操作已连接设备。
- 拒绝相对路径、shell 元字符、`..` 路径穿越及系统顶层挂载点（`/`、`/dev`、`/proc`、`/sys`、`/data`、`/etc`、`/system`、`/vendor`、`/sys_prod`、`/chip_prod`）。
- 挂载后核对宿主与设备 SHA-256，并在退出时默认执行 `BRI=0` 息屏防烧屏（看屏调试时传 `--keep-screen`）。

## 宿主机环境变量

| 环境变量 | 默认值 | 用途 |
| :--- | :--- | :--- |
| `PAEONIA_WORKSPACE` | `$(pwd)` | 辅助脚本基准解析目录 |
| `PAEONIA_PROBE_RW_DIR` | `$WS/tools/oled-guard` | 存放 `probe_rw.py` 的目录 |
| `PAEONIA_COLLECTOR_SCRIPT` | `$WS/tools/flash_and_verify.py` | 远端 `safe_exec` 封装脚本 |
| `HDC_BIN` | `$HOME/.local/bin/hdc` | OpenHarmony `hdc` 路径 |
| `FORCE_DRY_RUN` | `0` | 设为 `1` 时强制 `--dry-run` |

同时向下兼容旧环境变量前缀 `UNIOHOS_*`。

## 常用命令

::: code-group

```bash [离线自检]
sh harness/hotbind_test_harness.sh --dry-run
```

```bash [查询状态]
sh harness/hotbind_test_harness.sh --status \
  --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so --keep-screen
```

```bash [单文件热挂]
sh harness/hotbind_test_harness.sh --apply \
  --local out/libdisplay_composer_vdi_impl.z.so \
  --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so \
  --service render_service --keep-screen
```

```bash [卸载回滚]
sh harness/hotbind_test_harness.sh --unmount \
  --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so \
  --service render_service --keep-screen
```

:::

## 参数列表

| 参数 | 作用 |
| :--- | :--- |
| `--dry-run` | 默认模式，执行离线语法、路径与辅助模块检查 |
| `--status` | 只读查询挂载状态与目标 SHA-256 |
| `--apply` | 推送 `--local`、热挂至 `--target` 并重启 `--service` |
| `--unmount` | 卸载 `--target`、清理暂存并重启 `--service` |
| `--local <file>` | 本地待推送文件（`--apply` 必填） |
| `--target <path>` | 设备端绝对路径（`--apply`/`--unmount` 必填） |
| `--service <name>` | 仅重启的单个 OHOS 服务名，或 `none` |
| `--sandbox <mode>` | 命名空间：`pid1`（默认）、`chipset` 或 `system` |
| `--hdc-check <id>` | 可选：热挂后跑 `hdc shell hidumper -s <id>` |
| `--keep-screen` | 跳过退出后的 `BRI=0` 自动息屏 |
| `--log-dir <dir>` | 自定义日志目录（默认 `.paeonia-logs/hb_*`） |

热挂载仅在内存中生效，重启即恢复；验证通过后须合入只读 EROFS 并跑通干净冷启。

[builder]: https://github.com/PaeoniaOS/builder
