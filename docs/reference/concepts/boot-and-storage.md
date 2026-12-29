---
title: Boot Chain & Storage Architecture
description: Stage-1 PID1 boot router, misc+0x1000 DJBC wire layout, two-stage switch_root, single-tier 16-worker EROFS, and F2FS HMFS ioctl compatibility.
---

# Boot Chain & Storage Architecture

This page defines how PaeoniaOS boots OpenHarmony on A/B dynamic-partition hardware without modifying stock low-level bootloaders. Input is a stock bootloader handoff (`boot`, `init_boot`, `vendor_boot`, `super`, `misc`); output is a running OpenHarmony Stage-2 PID1 (`/bin/init --second-stage`) or recovery/charger mode. This layer does not modify `xloader`/`bl2`/`uefi`/`tee` or reformat `/data` away from native F2FS.

## Source & Symbol Anchors

| Responsibility | Repo & Path | Key Symbol |
| :--- | :--- | :--- |
| Stage-1 router | `core`: `early-bringup/stage1-init/src/` `stage1_router.h` | `stage1_decide_route()` |
| `misc+0x1000` | `core`: `early-bringup/stage1-init/common/` `dijun_boot_ctrl.h` | `djbc_block_t` |
| USB guard | `core`: `early-bringup/usb-udc-guard/src/` `dijun_usb_udc_guard.c` | `struct guard_ops` |
| F2FS HMFS | `builder`: `fs-tools/tools/` `hmfs_ioctl_compat.h` | `F2FS_IOCTL_MAGIC` |
| EROFS v2 | `builder`: `fs-tools/tools/` `dijun_fs_v2_core.h` | `dijun_erofs_profile_t` |
| 16w packer | `builder`: `fs-tools/tools/` `erofs_v2_64k_packer.py` | 64 KiB EROFS packer |

## Two-Stage Handoff & Routing State Machine

<ArchitectureDiagram diagram="boot-pipeline" />

```mermaid
flowchart LR
    BL["Stock Bootloader"] --> S1["Stage-1 PID1 (init_boot)"]
    S1 --> DEV["chmod 0755 /dev + dm-linear + early .ko"]
    DEV --> DEC{"stage1_decide_route()"}
    DEC -->|Normal| OHOS["switch_root /usr /bin/init --second-stage"]
    DEC -->|DJBC / VolUp| REC["Unpack recovery_b -> Recovery UI / Fastbootd"]
    DEC -->|mode=charger| CHG["Offline Charger (rec_charger)"]
    DEC -->|Slot Conflict| HOLD["STAGE1_ROUTE_FAIL_CLOSED_HOLD"]
```

Stage-1 PID1 executes five deterministic invariants before handoff:

1. **Early devfs permissions**: `stage1_prepare_early_devfs()` creates `/dev` nodes and forces `chmod 0755 /dev` regardless of `umask`.
2. **Fail-closed slot detection**: `stage1_detect_active_slot()` cross-checks `/proc/cmdline` and `/proc/bootconfig`; an explicit `_a` vs `_b` contradiction halts in `STAGE1_ROUTE_FAIL_CLOSED_HOLD`.
3. **One-shot control & early log**: `djbc_consume_oneshot()` reads `misc+0x1000` and zeroes + `fsync()`s the 64-byte slot before booting recovery so a crash never loops recovery.
4. **Topological early `.ko` load**: `stage1_load_early_modules()` treats `EEXIST` as non-fatal so hardware watchdogs load reliably; `usb-udc-guard` exposes ConfigFS `USB ACM` + `hdc`.
5. **Root handoff**: Maps `super` LP partitions via `dm-linear`, enforces `ro,norecovery` on baseband/calibration partitions, mounts root on `/usr`, and invokes `switch_root /usr /bin/init --second-stage`.

## `misc` Partition Layout & `djbc_block_t` Wire Contract

The `misc` partition keeps three strictly disjoint regions so stock BCB and A/B slot metadata are never corrupted:

- `0x0000..0x07FF`: Standard AOSP Bootloader Control Block (`BCB`)
- `0x0800..0x0FFF`: Vendor A/B slot control block (`BCAB`, 32 bytes, magic `0x42414342`)
- `0x1000..0x103F`: PaeoniaOS 64-byte little-endian one-shot block (`djbc_block_t`)

| Offset | Field | Type | Contract |
| :--- | :--- | :--- | :--- |
| `0x00..0x03` | `magic` | `uint32_t` | `0x43424A44` (`"DJBC"`) |
| `0x04..0x07` | `version`, `flags` | `uint16_t` x2 | `version == 1`; `ONESHOT` / `SAFE_BRI25` |
| `0x08..0x0B` | `target_mode` | `uint32_t` | `0` Normal, `1` Recovery, `2` Fastbootd, `3` Auto-OTA |
| `0x0C..0x0F` | `slot_hint` | `char[4]` | `"_a\0\0"` or `"_b\0\0"` |
| `0x10..0x13` | `nonce` | `uint32_t` | Monotonic boot nonce |
| `0x14..0x3B` | `ota_pkg_path` | `char[40]` | Optional `/data/ota_package/<pkg>.sota` |
| `0x3C..0x3F` | `crc32` | `uint32_t` | IEEE 802.3 CRC32 over `[0x00..0x3B]` |

## Read-Only EROFS & Native F2FS Storage Contract

- **Read-only system partitions** (`system`, `vendor`, `sys_prod`, `chip_prod`, `odm`): Packed with the unified 16-worker EROFS profile (`-b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`, no `-Ededupe`), keeping `>= 64 KiB` hot code uncompressed. Every image must pass deterministic two-pass equality and `fsck.erofs`. Per-device size caps live in each device manifest.
- **Writable `/data`**: Remains native Linux **F2FS** (`fscrypt` and `f2fs-tools` compatible). Kernel patch stacks add lightweight `HMFS` `ioctl` compatibility (`F2FS_IOCTL_MAGIC = 0xf5`, opcodes `0x10`/`0x1f`/`0x20`/`0x46`/`0x47`/`0x50`) mirrored by `hmfs_ioctl_compat.h`.

## Failure Isolation

| Symptom | First Check | Recovery Action |
| :--- | :--- | :--- |
| Boot loops into recovery | `djbc_peek_oneshot()` at `misc+0x1000` | Verify `djbc_consume_oneshot()` zeroes + `fsync()` |
| Halts in fail-closed hold | `/proc/cmdline` vs `/proc/bootconfig` | Align active slot via `fastboot set_active` + reboot-bootloader |
| Non-root IPC `EACCES` | `stat /dev` & `/dev/unix/socket` | Ensure `stage1_prepare_early_devfs()` sets `0755` |
| `dm-linear` missing `system` | `lpdump super.img` | Repack `super` with matching slot suffix and headroom |
| F2FS `/data` ioctl `ENOTTY` | Kernel `patches/20-hmos/` | Verify `HMFS_IOC_*` patch matches `hmfs_ioctl_compat.h` |
