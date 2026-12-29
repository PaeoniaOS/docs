# `MS_BIND` Hot-Mount Debug Tool (`hotbind_test_harness.sh`)

Rebuilding and flashing a multi-gigabyte `super` image for every single VDI or daemon edit slows down bring-up and wears flash. [`PaeoniaOS/builder/harness/hotbind_test_harness.sh`](https://github.com/PaeoniaOS/builder/blob/main/harness/hotbind_test_harness.sh) bind-mounts a single compiled binary inside the device's `PID1` mount namespace and restarts only the target OpenHarmony service.

## Default Safety Guards

- Running without a mode flag (or with `FORCE_DRY_RUN=1`) defaults to offline `--dry-run`, executing syntax and argument checks without touching any connected device.
- Target paths are checked before mount: relative paths, shell metacharacters, `..` traversal, and top-level mountpoints (`/`, `/dev`, `/proc`, `/sys`, `/data`, `/etc`, `/system`, `/vendor`, `/sys_prod`, `/chip_prod`) are rejected.
- `mount -o bind` runs inside `nsenter -t 1 -m` (or `chipset`/`system` sandbox mode), rejects duplicate mounts, verifies host-to-device SHA-256 parity, and restarts only the specified service via `param set ohos.ctl.stop/start`.
- Unattended runs set `BRI=0` after operations and on abnormal exit traps for OLED protection; pass `--keep-screen` when inspecting UI interactively.

## Host Environment Variables

`hotbind_test_harness.sh` delegates serial control and remote command execution to local host helpers resolved through environment variables (defaulting under `PAEONIA_WORKSPACE`, falling back to legacy `UNIOHOS_WORKSPACE` or `$(pwd)`):

| Environment Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PAEONIA_WORKSPACE` (`UNIOHOS_WORKSPACE` fallback) | `$(pwd)` | Base directory for resolving default helper paths. |
| `PAEONIA_PROBE_RW_DIR` (`UNIOHOS_PROBE_RW_DIR` fallback) | `$PAEONIA_WORKSPACE/tools/oled-guard` | Directory containing host serial helper `probe_rw.py`. |
| `PAEONIA_COLLECTOR_SCRIPT` (`UNIOHOS_COLLECTOR_SCRIPT` fallback) | `$PAEONIA_WORKSPACE/tools/flash_and_verify.py` | Remote execution helper script (`safe_exec`). |
| `HDC_BIN` | `$HOME/.local/bin/hdc` | Path to the OpenHarmony `hdc` host binary. |
| `FORCE_DRY_RUN` | `0` | Set to `1` to force `--dry-run` regardless of mode flags. |

::: info `--dry-run` External Helper Contract
`probe_rw.py` and `flash_and_verify.py` are external host dependencies not bundled inside `PaeoniaOS/builder`. Even in `--dry-run` mode, the harness imports both modules and checks required symbols and function signatures before running its static syntax and argument-guard self-checks (empty placeholder files fail). Point `PAEONIA_PROBE_RW_DIR` and `PAEONIA_COLLECTOR_SCRIPT` (legacy `UNIOHOS_*` also accepted) at your workstation helpers or interface-compatible test doubles in CI.
:::

## Command Reference

::: code-group

```bash [Dry-Run Self-Check]
# Offline syntax, guard, and CLI validation (zero device mutation)
sh harness/hotbind_test_harness.sh --dry-run
```

```bash [Inspect Active Bind Status]
# Read-only check of current hotbind mounts and target SHA-256
sh harness/hotbind_test_harness.sh --status --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so --keep-screen
```

```bash [Apply Single-File Hotbind]
# Push one binary, bind-mount into PID1 namespace, and restart only render_service
sh harness/hotbind_test_harness.sh --apply --local out/libdisplay_composer_vdi_impl.z.so --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so --service render_service --keep-screen
```

```bash [Rollback & Unmount]
# Unmount the bind override, clean staging files, and restore the stock read-only file
sh harness/hotbind_test_harness.sh --unmount --target /vendor/lib64/libdisplay_composer_vdi_impl.z.so --service render_service --keep-screen
```

:::

## Supported Flags

| Flag | Description |
| :--- | :--- |
| `--dry-run` | Default mode. Offline hygiene, path guard, and CLI stub self-check. |
| `--status` | Read-only status query and target SHA-256 check inside the PID1 mount namespace. |
| `--apply` | Push `--local <file>`, bind-mount onto `--target <dev_path>`, verify SHA-256, and restart `--service`. |
| `--unmount` | Unmount `--target <dev_path>`, clean temporary staged file, and restart `--service`. |
| `--local <file>` | Local compiled binary or config to push (required for `--apply`). |
| `--target <dev_path>` | Absolute on-device destination path (required for `--apply` and `--unmount`). |
| `--service <svc_or_none>` | Single OpenHarmony service name to restart, or `none` (required for `--apply` and `--unmount`). |
| `--sandbox <mode>` | Target mount namespace mode: `pid1` (default), `chipset`, or `system`. |
| `--hdc-check <subsys_id>` | Optional post-apply host-side `hdc shell hidumper -s <id>` verification. |
| `--keep-screen` | Skip post-run `BRI=0` screen blanking when viewing the screen interactively. |
| `--log-dir <dir>` | Custom log output directory (defaults to `.paeonia-logs/hb_<ts>`). |

::: tip Inner Loop vs Cold Boot
`MS_BIND` overlays live in memory only and disappear on reboot. Fold verified binaries back into your EROFS partition build and pass a clean cold boot before closing a milestone.
:::
