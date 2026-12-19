# 单文件热挂载调试（`MS_BIND` / `hotbind_test_harness.sh`）

在硬件适配阶段，每修改一行 VDI 或守护进程代码就重打并刷写数 GB 的 `super` 镜像不仅耗时，也会加速闪存磨损。[`PaeoniaOS/builder/harness/hotbind_test_harness.sh`](https://github.com/PaeoniaOS/builder/blob/main/harness/hotbind_test_harness.sh) 通过在设备 `PID1` 挂载命名空间内执行单文件 `MS_BIND` 热挂载并仅重启目标服务，实现秒级内环验证。

## 1. 安全默认与设计保障

- **默认严格 `--dry-run`**：未传执行模式参数（或设置 `FORCE_DRY_RUN=1`）时，脚本仅执行纯离线语法、路径守卫与参数自检，绝不触碰已连接设备。
- **目标路径白名单防误伤**：拒绝相对路径、空白与 shell 元字符、`..` 路径穿越以及系统顶层挂载点（`/`、`/dev`、`/proc`、`/sys`、`/data`、`/etc`、`/system`、`/vendor`、`/sys_prod`、`/chip_prod`）。
- **命名空间 `MS_BIND` 与端到端 SHA-256 校验**：在 `nsenter -t 1 -m`（或 `chipset` / `system` 沙箱模式）内检测防重复挂载、执行 `mount -o bind`、比对宿主机与设备端 SHA-256，并仅重启指定单个 OpenHarmony 服务（`param set ohos.ctl.stop/start`）。
- **可选 OLED 息屏保护**：无人值守自动化测试默认在操作结束及异常退出 trap 时执行 `BRI=0` 息屏；若需在屏幕上肉眼观察界面效果，传入 `--keep-screen` 即可跳过。

## 2. 宿主机环境变量前置说明

`hotbind_test_harness.sh` 通过宿主机辅助脚本完成设备串口控制与安全远端命令执行，脚本路径由以下环境变量定位（默认相对于 `PAEONIA_WORKSPACE`，兼容旧 `UNIOHOS_WORKSPACE` 回退，未设置时取当前目录 `$(pwd)`）：

| 环境变量 | 默认路径 | 用途 |
| :--- | :--- | :--- |
| `PAEONIA_WORKSPACE`（兼容 `UNIOHOS_WORKSPACE`） | `$(pwd)` | 默认辅助脚本解析基准目录。 |
| `PAEONIA_PROBE_RW_DIR`（兼容 `UNIOHOS_PROBE_RW_DIR`） | `$PAEONIA_WORKSPACE/tools/oled-guard` | 包含宿主机串口读写辅助脚本 `probe_rw.py` 的目录。 |
| `PAEONIA_COLLECTOR_SCRIPT`（兼容 `UNIOHOS_COLLECTOR_SCRIPT`） | `$PAEONIA_WORKSPACE/tools/flash_and_verify.py` | 远端安全执行封装脚本（`safe_exec`）。 |
| `HDC_BIN` | `$HOME/.local/bin/hdc` | OpenHarmony `hdc` 宿主机可执行文件路径。 |
| `FORCE_DRY_RUN` | `0` | 设为 `1` 时无条件强制进入 `--dry-run`，忽略其他执行模式参数。 |

::: info 关于 `--dry-run` 外部辅助脚本接口契约
`probe_rw.py` 与 `flash_and_verify.py` 属于 `PaeoniaOS/builder` 之外的外部宿主机工作站依赖。即便在 `--dry-run` 模式下，脚本在跑静态语法与参数守卫自检前也会实际导入这两个模块并校验必需符号与函数签名（空占位文件无法通过）。运行前请将 `PAEONIA_PROBE_RW_DIR` 与 `PAEONIA_COLLECTOR_SCRIPT`（兼容旧 `UNIOHOS_*` 变量）指向你本机满足导入与签名契约的辅助工具（或在 CI 中提供满足相同接口契约的测试替身）。
:::

## 3. 常用命令示例

::: code-group

```bash [离线自检（默认）]
# 纯离线静态卫生、路径守卫与参数校验（零设备改动）
sh harness/hotbind_test_harness.sh --dry-run
```

```bash [查看热挂载状态]
# 只读查询 PID1 命名空间内目标路径的热挂载状态与 SHA-256
sh harness/hotbind_test_harness.sh   --status   --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so   --keep-screen
```

```bash [执行单文件热挂载]
# 推送单个动态库，热挂至 PID1 命名空间并仅重启 render_service
sh harness/hotbind_test_harness.sh   --apply   --local out/libdisplay_composer_vdi_impl.z.so   --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so   --service render_service   --keep-screen
```

```bash [卸载并回滚]
# 卸载热挂载、清理暂存文件并恢复只读原文件
sh harness/hotbind_test_harness.sh   --unmount   --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so   --service render_service   --keep-screen
```

:::

## 4. 完整参数说明

| 参数 | 作用说明 |
| :--- | :--- |
| `--dry-run` | 默认模式。执行离线语法、路径守卫与桩 CLI 自检。 |
| `--status` | 在 PID1 挂载命名空间内只读查询当前热挂载状态与目标文件 SHA-256。 |
| `--apply` | 推送 `--local <文件>`、热挂至 `--target <设备路径>`、校验 SHA-256 并重启 `--service`。 |
| `--unmount` | 卸载 `--target <设备路径>`、清理暂存文件并重启 `--service`。 |
| `--local <file>` | 本地待推送文件（`--apply` 必填，须为非空普通文件）。 |
| `--target <dev_path>` | 设备端目标绝对路径（`--apply` 与 `--unmount` 必填）。 |
| `--service <svc_or_none>` | 仅重启的单个 OpenHarmony 服务名，或 `none`（`--apply` 与 `--unmount` 必填）。 |
| `--sandbox <mode>` | 目标挂载命名空间模式：`pid1`（默认）、`chipset` 或 `system`。 |
| `--hdc-check <subsys_id>` | 可选：在 `--apply` 完成后于宿主机通过 `hdc shell hidumper -s <id>` 验证。 |
| `--keep-screen` | 跳过操作后的 `BRI=0` 自动息屏（人眼观察屏幕调试时使用）。 |
| `--log-dir <dir>` | 指定日志目录（默认 `.paeonia-logs/hb_<时间戳>`）。 |

::: tip 内环调试与外环固化
单文件 `MS_BIND` 热挂载仅存在于内存中，重启后会恢复原镜像。验证通过的修改务必合入只读 EROFS 分区构建并执行一次完整冷启动验证，再标记里程碑完成。
:::
