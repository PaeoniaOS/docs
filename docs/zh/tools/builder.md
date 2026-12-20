# Builder 移植配方工具链与存储打包（`PaeoniaOS/builder`）

[`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder)（`Apache-2.0`，包名 `paeonia-builder`，兼容别名 `uniohos-builder`）面向 HarmonyOS / OpenHarmony 移植（并非独立操作系统），提供声明式 `device.yaml` 校验器、方式 A OpenHarmony 规格查询 CLI、方式 B 五步本地合成规划器、统一 16 核单档 EROFS 存储工具（`fs-tools/`）以及单文件热挂载工装（`harness/`）。

## 1. 安装方式

```bash
git clone https://github.com/PaeoniaOS/builder.git
cd builder
pip install -e .
```

也可不安装直接通过 `python3 -m uniohos_builder`（或兼容别名 `uniohos-builder`）调用。

## 2. 子命令参考（`paeonia-builder`）

### `validate-device`

对照 [`schemas/device.schema.json`](/schemas/device.schema.json) 校验 `device.yaml`，强制核对必填字段、枚举范围、`zero_remote_blobs == true` 与 `zero_neverallow == true`。

```bash
paeonia-builder validate-device examples/dijun-reference.yaml
paeonia-builder validate-device examples/dijun-reference.yaml --schema schemas/device.schema.json --json
```

### `open-base-info`

查看 **方式 A** 纯开源 `Apache-2.0` OpenHarmony 基座根文件系统目标规格（`uniohos-open-base-<arch>.erofs`）。

```bash
paeonia-builder open-base-info --arch arm64
paeonia-builder open-base-info --arch x86_64 --json
```

### `byof-plan`

校验机型清单并生成可复现的 **方式 B** 五步纯离线本地合成规划（`remote_blob_downloads: 0`）。

```bash
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run --json
```

| 子命令 | 必填参数 | 可选参数 |
| :--- | :--- | :--- |
| `validate-device` | `<device_yaml>` | `--schema <路径>`、`--json` |
| `open-base-info` | *（无）* | `--arch arm64\|x86_64`（默认 `arm64`）、`--json` |
| `byof-plan` | `--device <device_yaml>` | `--schema <路径>`、`--dry-run`（默认开启）、`--json` |

## 3. 存储工具（`fs-tools/`）与热挂载工装（`harness/`）

- **`fs-tools/tools/`（2026-12-19 统一 16 核单档 EROFS）**：统一采用单档参数 `mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`（禁启 `-Ededupe`，`system_b <= 4.0 GiB`，`MIN_SUPER_HEADROOM_MIB = 2200.0`），配合双遍可复现校验（`R1 == R2`）与全量 `fsck.erofs` 验证。
- **`fs-tools/tools/hmfs_ioctl_compat.h`**：与内核原生 F2FS 兼容层配套的用户态 `HMFS` `ioctl` 头文件。
- **`fs-tools/configs/`**：通用 `erofs_tier_rules_super_v21.json` 与 `erofs_compress_hints_super_v21.txt` 规则模板。
- **`harness/hotbind_test_harness.sh`**：单文件 `MS_BIND` 内环调试工装，详见 [单文件热挂载调试（MS_BIND）](/zh/guide/hotbind-iteration)。

## 4. 运行自测与卫生门禁

```bash
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```
