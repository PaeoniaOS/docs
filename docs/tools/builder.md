# Builder CLI & Storage Tooling (`PaeoniaOS/builder`)

[`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) (`Apache-2.0`, package `paeonia-builder`, compat alias `uniohos-builder`) provides the declarative device manifest validator, Approach A OpenHarmony specification CLI, Approach B offline BYOF planner for HarmonyOS / OpenHarmony porting (not a standalone OS), unified 16-worker EROFS tooling (`fs-tools/`), and single-file hotbind harness (`harness/`).

## 1. Installation

```bash
git clone https://github.com/PaeoniaOS/builder.git
cd builder
pip install -e .
```

You can also invoke the CLI directly without editable installation via `python3 -m uniohos_builder` (or via the compatibility alias `uniohos-builder`).

## 2. Subcommand Reference (`paeonia-builder`)

### `validate-device`

Validates a declarative `device.yaml` recipe against [`schemas/device.schema.json`](/schemas/device.schema.json), verifying required sections, enum constraints, `zero_remote_blobs == true`, and `zero_neverallow == true`.

```bash
paeonia-builder validate-device examples/dijun-reference.yaml
paeonia-builder validate-device examples/dijun-reference.yaml --schema schemas/device.schema.json --json
```

### `open-base-info`

Displays the **Approach A** pure open-source `Apache-2.0` OpenHarmony base rootfs specification (`paeonia-ohos-open-base-<arch>.erofs`, legacy compat alias: `uniohos-open-base-<arch>.erofs`).

```bash
paeonia-builder open-base-info --arch arm64
paeonia-builder open-base-info --arch x86_64 --json
```

### `ohos-plan`

Generates a dry-run pure open-source OpenHarmony top-layer plan detailing `southbound-oss` assembly steps, HDI/VDI checks, and zero-proprietary-donor assertions.

```bash
paeonia-builder ohos-plan --arch arm64 --dry-run
paeonia-builder ohos-plan --arch x86_64 --dry-run --json
```

### `byof-plan`

Validates a device recipe and emits the reproducible 5-step **Approach B** offline dry-run synthesis plan (`remote_blob_downloads: 0`, `bundled_gpl3_binaries: 0`), supporting `unpacker` (`native` / external read-only `haucet-readonly` subprocess) and `system_patch_mode` (`bind-mount` preferred without repacking `system.img` vs `repack` / `hybrid` 16-worker EROFS fallback). External read-only firmware unpacking acknowledges [`ljlVink/haucet`](https://github.com/ljlVink/haucet) (`GPL-3.0-only`, never bundled).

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

## 3. Storage Tooling (`fs-tools/`) & Hotbind Harness (`harness/`)

- **`fs-tools/tools/` (Unified 16-Worker EROFS Profile)**: Aligned with the 2026-12-19 single-profile packer (`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`, no `-Ededupe`, `system_b <= 4.0 GiB`, `MIN_SUPER_HEADROOM_MIB = 2200.0`), dual-pass deterministic `R1 == R2` checks, and full `fsck.erofs` verification.
- **`fs-tools/tools/hmfs_ioctl_compat.h`**: Userspace `HMFS` `ioctl` UAPI header paired with the kernel's native F2FS compatibility layer.
- **`fs-tools/configs/`**: Generic `erofs_tier_rules_super_v21.json` and `erofs_compress_hints_super_v21.txt` templates.
- **`harness/hotbind_test_harness.sh`**: Fast single-file `MS_BIND` testing harness; see [Inner-Loop Hotbind Testing](/guide/hotbind-iteration).

## 4. Running Tests & Hygiene Checks

```bash
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```
