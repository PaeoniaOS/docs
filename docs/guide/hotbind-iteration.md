---
title: MS_BIND Hot-Mount Debugging
description: Hot-swap single VDI libraries or daemons inside PID1 mount namespaces via hotbind_test_harness.sh without repacking super.img.
---

# `MS_BIND` Hot-Mount Debugging (`hotbind_test_harness.sh`)

During hardware bring-up, [`PaeoniaOS/builder`][builder] provides `harness/hotbind_test_harness.sh` to bind-mount a single updated binary inside the device's `PID1` mount namespace and restart only its owning service instead of repacking `super.img`.

::: warning External Host Helper Precondition
Even `--dry-run` imports two workstation helper scripts (`probe_rw.py` and `flash_and_verify.py`) located outside the public `PaeoniaOS/builder` repository. Set `PAEONIA_PROBE_RW_DIR` and `PAEONIA_COLLECTOR_SCRIPT` to your local helpers (or matching test doubles) before running.
:::

## Safety Invariants

- Defaults to offline `--dry-run` when invoked without a mode flag (or with `FORCE_DRY_RUN=1`).
- Rejects relative paths, shell metacharacters, `..` traversal, and top-level mount points (`/`, `/dev`, `/proc`, `/sys`, `/data`, `/etc`, `/system`, `/vendor`, `/sys_prod`, `/chip_prod`).
- Verifies host-to-device SHA-256 after `mount -o bind` and resets OLED `BRI=0` on exit unless `--keep-screen` is passed.

## Environment Variables

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PAEONIA_WORKSPACE` | `$(pwd)` | Base directory for helper resolution |
| `PAEONIA_PROBE_RW_DIR` | `$WS/tools/oled-guard` | Directory containing `probe_rw.py` |
| `PAEONIA_COLLECTOR_SCRIPT` | `$WS/tools/flash_and_verify.py` | Remote `safe_exec` wrapper script |
| `HDC_BIN` | `$HOME/.local/bin/hdc` | Host OpenHarmony `hdc` binary |
| `FORCE_DRY_RUN` | `0` | Forces `--dry-run` when set to `1` |

Legacy `UNIOHOS_*` variable names remain supported as fallbacks.

## Common Commands

::: code-group

```bash [Dry-Run]
sh harness/hotbind_test_harness.sh --dry-run
```

```bash [Status]
sh harness/hotbind_test_harness.sh --status \
  --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so --keep-screen
```

```bash [Apply]
sh harness/hotbind_test_harness.sh --apply \
  --local out/libdisplay_composer_vdi_impl.z.so \
  --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so \
  --service render_service --keep-screen
```

```bash [Unmount]
sh harness/hotbind_test_harness.sh --unmount \
  --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so \
  --service render_service --keep-screen
```

:::

## CLI Options

| Flag | Purpose |
| :--- | :--- |
| `--dry-run` | Default offline syntax, path, and helper check |
| `--status` | Read-only mount status & target SHA-256 |
| `--apply` | Push `--local`, bind-mount `--target`, restart `--service` |
| `--unmount` | Unmount `--target`, clean temp file, restart `--service` |
| `--local <file>` | Local binary to push (required by `--apply`) |
| `--target <path>` | Device absolute path (required by `--apply`/`--unmount`) |
| `--service <name>` | Single OHOS service to restart, or `none` |
| `--sandbox <mode>` | Target namespace: `pid1` (default), `chipset`, `system` |
| `--hdc-check <id>` | Optional `hdc shell hidumper -s <id>` post-check |
| `--keep-screen` | Skip automatic `BRI=0` screen-off trap |
| `--log-dir <dir>` | Custom log directory (default `.paeonia-logs/hb_*`) |

Hot-mount edits live in RAM only; always pack verified changes into EROFS and run a clean cold boot before closing a milestone.

[builder]: https://github.com/PaeoniaOS/builder
