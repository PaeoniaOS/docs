# 单文件热挂载调试（`MS_BIND` / `hotbind_test_harness.sh`）

硬件适配期间，每次改一个 VDI 或守护进程就重打并刷写数 GB 的 `super` 镜像耗时且伤闪存。[`PaeoniaOS/builder/harness/hotbind_test_harness.sh`](https://github.com/PaeoniaOS/builder/blob/main/harness/hotbind_test_harness.sh) 在设备 `PID1` 挂载命名空间内对单个二进制执行 `MS_BIND` 热挂载，只重启对应的 OpenHarmony 服务。

## 默认安全约束

- 不传模式参数（或设置 `FORCE_DRY_RUN=1`）时默认进入离线 `--dry-run`，只做语法、路径守卫与参数自检，不碰已连接设备。
- 挂载前校验目标路径，拒绝相对路径、空白或 shell 元字符、`..` 路径穿越以及系统顶层挂载点（`/`、`/dev`、`/proc`、`/sys`、`/data`、`/etc`、`/system`、`/vendor`、`/sys_prod`、`/chip_prod`）。
- 在 `nsenter -t 1 -m`（或 `chipset` / `system` 沙箱模式）内检测防重复挂载、执行 `mount -o bind`、核对宿主机与设备端 SHA-256，并仅通过 `param set ohos.ctl.stop/start` 重启指定的单个服务。
- 无人值守测试默认在结束及异常退出 trap 时执行 `BRI=0` 息屏防烧屏；需要盯屏幕看效果时传 `--keep-screen` 跳过。

## 宿主机环境变量

`hotbind_test_harness.sh` 通过宿主机辅助脚本完成设备串口控制和远端命令执行，路径由以下环境变量解析（默认基于 `PAEONIA_WORKSPACE`，兼容旧 `UNIOHOS_WORKSPACE` 回退，均未设置时取 `$(pwd)`）：

| 环境变量 | 默认路径 | 用途 |
| :--- | :--- | :--- |
| `PAEONIA_WORKSPACE`（兼容 `UNIOHOS_WORKSPACE`） | `$(pwd)` | 默认辅助脚本解析基准目录。 |
| `PAEONIA_PROBE_RW_DIR`（兼容 `UNIOHOS_PROBE_RW_DIR`） | `$PAEONIA_WORKSPACE/tools/oled-guard` | 存放宿主机串口读写脚本 `probe_rw.py` 的目录。 |
| `PAEONIA_COLLECTOR_SCRIPT`（兼容 `UNIOHOS_COLLECTOR_SCRIPT`） | `$PAEONIA_WORKSPACE/tools/flash_and_verify.py` | 远端执行封装脚本（`safe_exec`）。 |
| `HDC_BIN` | `$HOME/.local/bin/hdc` | OpenHarmony `hdc` 宿主机二进制路径。 |
| `FORCE_DRY_RUN` | `0` | 设为 `1` 时无条件强制进入 `--dry-run`，忽略其他模式参数。 |

::: info `--dry-run` 外部辅助脚本契约
`probe_rw.py` 与 `flash_and_verify.py` 属于 `PaeoniaOS/builder` 之外的外部宿主机依赖。即便在 `--dry-run` 模式下，脚本在跑静态语法与路径守卫自检前也会导入这两个模块并校验必需符号与函数签名（空占位文件会失败）。请将 `PAEONIA_PROBE_RW_DIR` 与 `PAEONIA_COLLECTOR_SCRIPT`（兼容旧 `UNIOHOS_*` 变量）指向本地工作站工具，或在 CI 中提供满足相同接口签名的测试替身。
:::

## 常用命令

::: code-group

```bash [离线自检（默认）]
# 纯离线语法、路径守卫与参数校验（零设备改动）
sh harness/hotbind_test_harness.sh --dry-run
```

```bash [查看热挂载状态]
# 只读查询 PID1 命名空间内目标路径的热挂载状态与 SHA-256
sh harness/hotbind_test_harness.sh --status --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so --keep-screen
```

```bash [执行单文件热挂载]
# 推送单个动态库，热挂至 PID1 命名空间并仅重启 render_service
sh harness/hotbind_test_harness.sh --apply --local out/libdisplay_composer_vdi_impl.z.so --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so --service render_service --keep-screen
```

```bash [卸载并回滚]
# 卸载热挂载、清理暂存文件并恢复只读原文件
sh harness/hotbind_test_harness.sh --unmount --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so --service render_service --keep-screen
```

:::

## 参数列表

| 参数 | 作用 |
| :--- | :--- |
| `--dry-run` | 默认模式。执行离线语法、路径守卫与桩 CLI 自检。 |
| `--status` | 在 PID1 挂载命名空间内只读查询当前热挂载状态与目标文件 SHA-256。 |
| `--apply` | 推送 `--local <文件>`、热挂至 `--target <设备路径>`、校验 SHA-256 并重启 `--service`。 |
| `--unmount` | 卸载 `--target <设备路径>`、清理暂存文件并重启 `--service`。 |
| `--local <file>` | 本地待推送文件（`--apply` 必填，须为非空普通文件）。 |
| `--target <dev_path>` | 设备端目标绝对路径（`--apply` 与 `--unmount` 必填）。 |
| `--service <svc_or_none>` | 仅重启的单个 OpenHarmony 服务名，或 `none`（`--apply` 与 `--unmount` 必填）。 |
| `--sandbox <mode>` | 目标挂载命名空间模式：`pid1`（默认）、`chipset` 或 `system`。 |
| `--hdc-check <subsys_id>` | 可选：`--apply` 完成后在宿主机执行 `hdc shell hidumper -s <id>` 验证。 |
| `--keep-screen` | 跳过操作后的 `BRI=0` 自动息屏（人眼看屏调试时使用）。 |
| `--log-dir <dir>` | 自定义日志输出目录（默认 `.paeonia-logs/hb_<时间戳>`）。 |

::: tip 内环调试与冷启固化
单文件 `MS_BIND` 热挂载只在内存中生效，重启后即恢复原镜像。验证通过的改动要合入只读 EROFS 分区构建并跑通一次干净冷启动，再关闭里程碑。
:::
