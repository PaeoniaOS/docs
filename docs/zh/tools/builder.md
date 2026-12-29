# Builder 工具链与存储打包（`PaeoniaOS/builder`）

[`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder)（`Apache-2.0`，包名 `paeonia-builder`，兼容别名 `uniohos-builder`）用于 HarmonyOS / OpenHarmony 移植（非独立操作系统），包含 `device.yaml` 校验器、**路线 A（纯开源）** OpenHarmony 规格查询 CLI、**路线 B（本地 BYOF）** 离线规划器、16 核单档 EROFS 存储工具（`fs-tools/`）以及单文件 `MS_BIND` 热挂载调试工具（`harness/`）。

<img class="vp-diagram-light" src="/diagrams/byof-build-flow-zh-light.svg" alt="PaeoniaOS 双轨构建与本地 BYOF 流程图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/byof-build-flow-zh-dark.svg" alt="PaeoniaOS 双轨构建与本地 BYOF 流程图（深色）" />

## 安装

可直接克隆单仓安装，或通过主入口仓 [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS)（`./paeonia` 与 `manifests/`）拉取完整工作区：

```bash
git clone https://github.com/PaeoniaOS/builder.git
cd builder
pip install -e .
```

不执行可编辑安装时，可直接运行 `python3 -m uniohos_builder`（或兼容别名 `uniohos-builder`）。

## 子命令参考（`paeonia-builder`）

### `validate-device`

对照 [`schemas/device.schema.json`](/schemas/device.schema.json) 校验 `device.yaml`，检查必填字段、枚举范围、`zero_remote_blobs == true` 与 `zero_neverallow == true`。

```bash
paeonia-builder validate-device examples/dijun-reference.yaml
paeonia-builder validate-device examples/dijun-reference.yaml --schema schemas/device.schema.json --json
```

### `open-base-info`

输出 **路线 A（纯开源）** `Apache-2.0` OpenHarmony 基础根文件系统规格（`paeonia-ohos-open-base-<arch>.erofs`，兼容旧名 `uniohos-open-base-<arch>.erofs`）。

```bash
paeonia-builder open-base-info --arch arm64
paeonia-builder open-base-info --arch x86_64 --json
```

### `ohos-plan`

生成纯开源 OpenHarmony 顶层干跑计划，列出 `southbound-oss` 南向组装步骤、HDI/VDI 检查与零闭源供体断言。

```bash
paeonia-builder ohos-plan --arch arm64 --dry-run
paeonia-builder ohos-plan --arch x86_64 --dry-run --json
```

### `byof-plan`

校验机型清单并输出可复现的 **路线 B（本地 BYOF）** 五步离线本地合成计划（`remote_blob_downloads: 0`，`bundled_gpl3_binaries: 0`）。按配置支持 `unpacker`（`native` 或外部只读 `haucet-readonly` 子进程）和 `system_patch_mode`（优先 `bind-mount` 免重压 `system.img`，或回退至 `repack` / `hybrid` 16 核 EROFS 打包）。外部只读拆包调用 [`ljlVink/haucet`](https://github.com/ljlVink/haucet)（`GPL-3.0-only`，仅作外部进程调用，不内嵌分发）。

```bash
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run --json
```

| 子命令 | 必填参数 | 可选参数 |
| :--- | :--- | :--- |
| `validate-device` | `<device_yaml>` | `--schema <路径>`、`--json` |
| `open-base-info` | *（无）* | `--arch arm64\|x86_64`（默认 `arm64`）、`--json` |
| `ohos-plan` | *（无）* | `--device <device_yaml>`、`--arch arm64\|x86_64`（默认 `arm64`）、`--dry-run`、`--json` |
| `byof-plan` | `--device <device_yaml>` | `--schema <路径>`、`--dry-run`（默认开启）、`--json` |

## 存储工具（`fs-tools/`）与 `MS_BIND` 热挂载调试工具（`harness/`）

| 路径 | 职责 |
| :--- | :--- |
| `fs-tools/tools/` | 统一 16 核单档 EROFS 打包工具（`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`，禁用 `-Ededupe`，约束 `system_b <= 4.0 GiB` 与 `MIN_SUPER_HEADROOM_MIB = 2200.0`），附双遍可复现比对（`R1 == R2`）与 `fsck.erofs` 校验。 |
| `fs-tools/tools/hmfs_ioctl_compat.h` | 与内核 F2FS 兼容层配套的用户态 `HMFS` `ioctl` UAPI 头文件。 |
| `fs-tools/configs/` | 通用 `erofs_tier_rules_super_v21.json` 与 `erofs_compress_hints_super_v21.txt` 模板。 |
| `harness/hotbind_test_harness.sh` | 单文件 `MS_BIND` 热挂载调试工具，用法见 [单文件热挂载调试（MS_BIND）](/zh/guide/hotbind-iteration)。 |

## 测试与卫生检查

```bash
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```
