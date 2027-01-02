---
title: Builder CLI & fs-tools (PaeoniaOS/builder)
description: Installation, CLI flag reference, fs-tools layout, and unit tests for paeonia-builder (uniohos-builder).
---

# Builder CLI & `fs-tools` (`PaeoniaOS/builder`)

[`PaeoniaOS/builder`][builder] (`Apache-2.0`, CLI `paeonia-builder`, legacy alias `uniohos-builder`) validates `device.yaml` manifests, prints offline Route A/B dry-run plans, and hosts `fs-tools/` and `harness/`. For Route A vs Route B rules, see [Route A vs Route B](/guide/byof-workflow).

## Install (Isolated `venv`)

```bash
git clone https://github.com/PaeoniaOS/builder.git && cd builder
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
```

## CLI Subcommands

> [!NOTE]
> `ohos-plan` and `byof-plan` are **offline dry-run planners** only; they emit structured JSON/text plans and do not unpack firmware or build images.

| Subcommand | Required Args | Optional Flags |
| :--- | :--- | :--- |
| `validate-device` | `<device_yaml>` | `--schema <path>`, `--json` |
| `open-base-info` | *(none)* | `--arch arm64\|x86_64`, `--json` |
| `ohos-plan` | *(none)* | `--device <yaml>`, `--arch`, `--dry-run`, `--json` |
| `byof-plan` | `--device <yaml>` | `--schema <path>`, `--dry-run`, `--json` |

```bash
paeonia-builder validate-device examples/dijun-reference.yaml --json
paeonia-builder open-base-info --arch arm64
paeonia-builder ohos-plan --arch arm64 --dry-run --json
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run
```

## `fs-tools/` & `harness/` Layout

| Path | Responsibility |
| :--- | :--- |
| `fs-tools/tools/` | Unified 16-worker EROFS packer & `dijun_fs_v2_tool.c` |
| `fs-tools/tools/hmfs_ioctl_compat.h` | Userland F2FS `HMFS` `ioctl` UAPI header |
| `fs-tools/configs/` | EROFS tier rules & compression hint templates |
| `harness/hotbind_test_harness.sh` | Single-file [MS_BIND Hot-Mount](/guide/hotbind-iteration) tool |

Unified EROFS command lives in [Storage & super Partitions](/guide/storage-and-partitions).

## Host Tests

```bash
python3 -m unittest discover -s tests -v
../.github/scripts/hygiene_gate.py --root . --profile default
```

[builder]: https://github.com/PaeoniaOS/builder
