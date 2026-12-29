# Builder CLI & Storage Tooling (`PaeoniaOS/builder`)

[`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) (`Apache-2.0`, package `paeonia-builder`, compat alias `uniohos-builder`) ships the `device.yaml` validator, **Route A (Pure OSS)** OpenHarmony spec CLI, **Route B (Local BYOF)** offline planner for HarmonyOS / OpenHarmony porting (not a standalone OS), 16-worker EROFS tooling (`fs-tools/`), and the single-file `MS_BIND` hot-mount debug tool (`harness/`).

<img class="vp-diagram-light" src="/diagrams/byof-build-flow-light.svg" alt="PaeoniaOS Route A and Route B Build Flow (Light)" />
<img class="vp-diagram-dark" src="/diagrams/byof-build-flow-dark.svg" alt="PaeoniaOS Route A and Route B Build Flow (Dark)" />

## Installation

Install directly from the standalone repository, or check out the full workspace through [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) (`./paeonia` and `manifests/`):

```bash
git clone https://github.com/PaeoniaOS/builder.git
cd builder
pip install -e .
```

To run without editable installation, invoke `python3 -m uniohos_builder` (or the compatibility alias `uniohos-builder`).

## Subcommands (`paeonia-builder`)

### `validate-device`

Checks a `device.yaml` recipe against [`schemas/device.schema.json`](/schemas/device.schema.json), verifying required sections, enum values, `zero_remote_blobs == true`, and `zero_neverallow == true`.

```bash
paeonia-builder validate-device examples/dijun-reference.yaml
paeonia-builder validate-device examples/dijun-reference.yaml --schema schemas/device.schema.json --json
```

### `open-base-info`

Prints the **Route A (Pure OSS)** `Apache-2.0` OpenHarmony base rootfs specification (`paeonia-ohos-open-base-<arch>.erofs`, legacy compat alias `uniohos-open-base-<arch>.erofs`).

```bash
paeonia-builder open-base-info --arch arm64
paeonia-builder open-base-info --arch x86_64 --json
```

### `ohos-plan`

Emits a dry-run open-source OpenHarmony top-layer plan listing `southbound-oss` assembly steps, HDI/VDI checks, and zero-proprietary-donor assertions.

```bash
paeonia-builder ohos-plan --arch arm64 --dry-run
paeonia-builder ohos-plan --arch x86_64 --dry-run --json
```

### `byof-plan`

Validates a device recipe and outputs the reproducible 5-step **Route B (Local BYOF)** offline dry-run plan (`remote_blob_downloads: 0`, `bundled_gpl3_binaries: 0`). Supports `unpacker` (`native` or external read-only `haucet-readonly` subprocess) and `system_patch_mode` (`bind-mount` without repacking `system.img`, or `repack` / `hybrid` 16-worker EROFS fallback). External read-only firmware unpacking uses [`ljlVink/haucet`](https://github.com/ljlVink/haucet) (`GPL-3.0-only`, external process only, never bundled).

```bash
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run --json
```

| Subcommand | Required Arguments | Optional Flags |
| :--- | :--- | :--- |
| `validate-device` | `<device_yaml>` | `--schema <path>`, `--json` |
| `open-base-info` | *(none)* | `--arch arm64\|x86_64` (default `arm64`), `--json` |
| `ohos-plan` | *(none)* | `--device <device_yaml>`, `--arch arm64\|x86_64` (default `arm64`), `--dry-run`, `--json` |
| `byof-plan` | `--device <device_yaml>` | `--schema <path>`, `--dry-run` (default true), `--json` |

## Storage Tooling (`fs-tools/`) & `MS_BIND` Hot-Mount Debug Tool (`harness/`)

| Path | Role |
| :--- | :--- |
| `fs-tools/tools/` | Unified 16-worker EROFS packer (`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`, no `-Ededupe`, `system_b <= 4.0 GiB`, `MIN_SUPER_HEADROOM_MIB = 2200.0`), dual-pass deterministic `R1 == R2` checks, and `fsck.erofs` verification. |
| `fs-tools/tools/hmfs_ioctl_compat.h` | Userspace `HMFS` `ioctl` UAPI header matching the kernel's native F2FS compatibility layer. |
| `fs-tools/configs/` | Generic `erofs_tier_rules_super_v21.json` and `erofs_compress_hints_super_v21.txt` templates. |
| `harness/hotbind_test_harness.sh` | Single-file `MS_BIND` hot-mount debug tool for rapid inner-loop testing; see [Inner-Loop Hotbind Testing](/guide/hotbind-iteration). |

## Tests & Hygiene Checks

```bash
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```
