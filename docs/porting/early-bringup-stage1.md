---
title: "Ch.02: UART-Less Observability & Stage-1 Early Bring-Up"
description: Stage 1B specification for three-tier UART-less early observability, init_boot and vendor_boot v4 repacking, deterministic Stage-1 PID1 routing, and the four fatal handoff traps.
---

# Ch.02: UART-Less Observability & Stage-1 Early Bring-Up

This chapter defines Stage 1B: diagnosing early black-screen boot failures on retail devices without soldered physical UART and handing PID1 cleanly from the stock bootloader to HarmonyOS `/bin/init --second-stage`. It anchors all wire formats and boot routing symbols to [`PaeoniaOS/core`][core-repo], [`template-bsp`][tpl-bsp], [`template-kernel`][tpl-kern], and [Cross-Repo ABI Contracts](/reference/contracts).

## 1. Metadata & Stage Specification

::: info Stage 1B Specification
- **Engineering Stage**: `Stage 1B` (UART-less early observability, `init_boot`/`vendor_boot` v4 packing, and Stage-1 PID1 handoff).
- **Applicable Targets**: All ARM64 A/B dynamic-partition targets using Stage-1 PID1 handoff (`stage1_router.h`).
- **Prerequisites**: [Ch.00: Recon & Anti-Brick](/porting/recon-and-baseline), [Ch.01: Kernel & KMI Lock](/porting/kernel-and-abi), and verified `boot.img` + early `.ko` modules.
- **Required Deliverables**: DTBO `ramoops` overlay, verified `stage1_board_hook` config, repacked `init_boot`/`vendor_boot` v4 images, and USB ACM milestone capture log.
- **Objective Acceptance**: `make -C common test` (`0` failures), USB ACM Stage-1 milestone echo, `stat` confirming `0755` on `/dev` and `/dev/unix/socket`, `dm-linear` mapping, and continuous uptime exceeding hardware watchdog timeout.
:::

## 2. Architecture, Mechanism & Diagrams

### Three-Tier UART-Less Early Observability Network

Retail smartphones and tablets rarely expose physical UART pads without invasive disassembly. Stage-1 bring-up enforces one overriding design rule: **early observability channels MUST attach before any block-device availability wait**, ensuring storage or `dm-linear` stalls never silence diagnostics.

1. **Tier 1 — Offline Persistent Breadcrumbs (`misc+0x1000`)**: Uses the 64-byte little-endian `djbc_block_t` control block ([Contracts Section 3](/reference/contracts)), physically disjoint from AOSP `BCB` (`0x0000..0x07FF`) and vendor `BCAB` (`0x0800..0x0FFF`). Protected by IEEE 802.3 CRC32 and cleared via `djbc_consume_oneshot()` (zero + `fsync()`) so downstream crashes never loop recovery. Breadcrumb records survive power loss and hard resets.
2. **Tier 2 — Post-Reset RAM Ring (`pstore` / `ramoops`)**: Reserves a board-verified unused DRAM window via a DeviceTree overlay (see [`example-device.dtsi.example`][dtsi-ex] in `template-kernel` setting `record-size`, `console-size`, and `pmsg-size`). Captures kernel panic stacks and console tails across warm or watchdog resets for inspection under `/sys/fs/pstore/` on the next stock-slot or recovery boot.
3. **Tier 3 — Early Interactive USB Serial (ConfigFS USB ACM)**: Stage-1 PID1 mounts `configfs` (`CONFIG_USB_CONFIGFS_ACM=y`) and brings up `ttyACM0` before block checks. To avoid headless boot deadlock when no host cable is connected, `usb-udc-guard` enforces a bounded UDC poll window (`28 s` wait budget, `29.5 s` hard cap) and automatically continues boot upon timeout. Do NOT issue unsupported blocking read primitives on `/dev/kmsg`; verify persistent log flushing separately from USB ACM serial echo.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch02-nouart-observability-light.svg" alt="Three-tier UART-less early observability architecture combining misc+0x1000 breadcrumbs, pstore/ramoops, and ConfigFS USB ACM with hang-phase triage" class="vp-diagram-light" />
  <img src="/porting/ch02-nouart-observability-dark.svg" alt="Three-tier UART-less early observability architecture combining misc+0x1000 breadcrumbs, pstore/ramoops, and ConfigFS USB ACM with hang-phase triage" class="vp-diagram-dark" />
</div>

### `init_boot` vs `vendor_boot` v4 Split & `cpio` Packing Traps

Modern Android GKI 6.x devices split first-stage ramdisks across two physical partitions: generic Stage-1 PID1 lives in `init_boot`, while early vendor `.ko` modules, `dtb`, and `bootconfig` live in `vendor_boot` v4 (where the vendor ramdisk table follows `dtb` and stock images may append an AVB `vbmeta+footer`). Repacking these images carries three strict binary constraints:

- **`bootconfig` scope boundary**: Only `kernel.*` keys in `bootconfig` are merged into `/proc/cmdline`; `androidboot.*` keys stay strictly inside `/proc/bootconfig`. Certain vendor GKI kernels reject `selinux=0`; inspect active `lsm=` parameters and policy load stages rather than assuming `selinux=0` takes effect.
- **`newc(cpio)` header invariants**: Modifying entries in a `newc` cpio archive MUST recalculate `c_namesize` inside the 110-byte ASCII header and maintain 4-byte padding alignment; stale `c_namesize` triggers `bad name at <offset>` during kernel unpack. Vendor ramdisk directory entries MAY omit a trailing slash (`/`), so unpack tools MUST test `S_IFDIR` rather than string suffixes.
- **`mkbootimg` comparison discipline**: `mkbootimg` neither auto-compresses nor pads raw ramdisks; compare repacked ramdisks by parsed archive entries rather than raw blob equality against stock images.

### Stage-1 PID1 Routing (`stage1_router.h`) & Four Fatal Traps

[`stage1_router.h`][s1-router] in `PaeoniaOS/core` executes deterministic `t=0.5s` routing across `HOLD`, `STOCK_A`, `HMOS`, `RECOVERY`, and `CHARGER`, enforcing fail-closed `STAGE1_ROUTE_FAIL_CLOSED_HOLD` when `/proc/cmdline` and `/proc/bootconfig` disagree on active `_a`/`_b` slot. Every Stage-1 implementation MUST guard four fatal bring-up traps:

1. **Trap 1 — `umask(0077)` leaving `/dev` and `/dev/unix/socket` at `0700` (`NR-05`)**: Restrictive early `umask` causes `samgr`, `hilog`, and every non-root OpenHarmony daemon to fail with `EACCES`. Call `stage1_prepare_early_devfs()` to force `chmod 0755` on `/dev`, `/dev/unix/socket`, `/dev/dri`, and `/dev/input`.
2. **Trap 2 — `CHECKCALL(mount)` `EBUSY` crash & `switch_root` self-deletion (`NR-05`)**: Reusing AOSP `CHECKCALL(mount)` on pre-mounted `/proc`, `/sys`, or `/dev` aborts PID1 on `EBUSY`. Before calling `switch_root`, verify the initial root is `tmpfs` and enforce mountpoint boundaries so `FreeOldRoot` never deletes the live root tree.
3. **Trap 3 — Aborting early `.ko` loading on `EEXIST` triggers watchdog reset (`NR-06`)**: If a module is already built-in or loaded and the loader aborts on `EEXIST`, downstream drivers such as hardware watchdogs (`dw_wdt`) are skipped, causing a silent hard reset hundreds of seconds later. `stage1_load_early_modules()` MUST treat `EEXIST` as non-fatal and complete the dependency DAG.
4. **Trap 4 — `request_firmware` root context & `argc >= 2` `argv` shift**: After `switch_root /usr /bin/init --second-stage`, kernel `request_firmware()` resolves firmware paths under the new root mount view. In addition, Linux forwards unrecognized kernel command-line tokens to `/init` as `argv[1]` (`argc >= 2`); PID1 argument parsing MUST NOT assume `argc == 1`.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch02-stage1-boot-timeline-light.svg" alt="Stage-1 early bring-up timeline from Bootloader through devfs 0755, non-fatal EEXIST module loading, USB ACM window, and switch_root" class="vp-diagram-light" />
  <img src="/porting/ch02-stage1-boot-timeline-dark.svg" alt="Stage-1 early bring-up timeline from Bootloader through devfs 0755, non-fatal EEXIST module loading, USB ACM window, and switch_root" class="vp-diagram-dark" />
</div>

## 3. Inputs & Outputs Contract

| Artifact / Node | Direction | Exact Path or Offset | Contract Rule |
| :--- | :--- | :--- | :--- |
| One-shot control | Read / Write | `misc+0x1000..0x103F` | `djbc_block_t`, IEEE CRC32 |
| `pstore` crash ring | Read (Next boot) | `/sys/fs/pstore/console-ramoops*` | DTBO `reserved-memory` |
| Early USB serial | Output (Live) | Host `/dev/ttyACM0` (`configfs`) | `28 s` poll / `29.5 s` cap |
| Board Stage-1 hook | Input (Repo) | `common/stage1-hook/` (`template-bsp`) | `umask`, `ro,norecovery`, WDT |
| Stage-1 boot imgs | Output (Host) | `init_boot_b.img`, `vendor_boot_b.img` | Explicit `_b` slot suffix |
| Handoff target | Runtime | `switch_root /usr /bin/init` | Passes `--second-stage` |

## 4. Reproducible Procedure

### Step 1: Configure DTBO `ramoops` & Board Stage-1 Hook

1. Copy [`overlays/example-device.dtsi.example`][dtsi-ex] in `<vendor>-<soc>-kernel` to `overlays/<vendor>-<codename>.dtsi`, set a board-verified unused physical DRAM address in `reg = <...>`, and switch `status = "okay"`. Compile and diff with [`PaeoniaOS/gki-sdk`][gki-sdk]:
   ```bash
   dtc -@ -I dts -O dtb -o "$BUILD_DIR/board-overlay.dtbo" "overlays/<vendor>-<codename>.dtsi"
   gki-mkdtboimg create "$BUILD_DIR/dtbo.img" "$BUILD_DIR/board-overlay.dtbo"
   gki-fdtdiff "$STOCK_DTBO" "$BUILD_DIR/dtbo.img"
   ```
2. Update `common/stage1-hook/stage1_board_hook.c` in `<vendor>-<soc>-bsp` (contract in [`stage1_board_hook.h`][s1-hook]) with exact `early_umask`, `wdt_keepalive_sec` (`1..120 s`), and protected `ro,norecovery` partition rules.

### Step 2: Repack `init_boot` & `vendor_boot` v4 Safely

Extract stock `vendor_boot` v4 metadata, verify cpio entries with `S_IFDIR` awareness, and rebuild without losing `dtb` or `bootconfig`:

```bash
# Unpack stock vendor_boot v4 in host-local $PAEONIA_WORK_DIR (outside Git)
unpack_bootimg --boot_img "$PAEONIA_WORK_DIR/stock/vendor_boot_a.img" \
  --out "$PAEONIA_WORK_DIR/unpack/vendor_boot"

# Repack Stage-1 init_boot ramdisk with aligned newc(cpio) format (never hand-edit raw headers)
(cd "$PAEONIA_WORK_DIR/stage1_rootfs" && find . | LC_ALL=C sort | cpio -o -H newc) \
  | lz4 -l -12 > "$PAEONIA_WORK_DIR/out/init_boot_ramdisk.lz4"
```

Compare parsed file lists, modes, and symlinks between stock and repacked vendor ramdisks before flashing.

### Step 3: Flash Inactive Slot With Explicit Suffix & Capture Early Logs

Flash small partitions to the inactive `_b` slot using explicit slot suffixes (especially under `fastbootd`, which otherwise targets the currently active slot), flush via `fastboot reboot bootloader`, and attach the host USB ACM listener immediately:

```bash
# Always specify explicit target slot suffix (_b)
fastboot flash boot_b "$PAEONIA_WORK_DIR/out/boot.img"
fastboot flash init_boot_b "$PAEONIA_WORK_DIR/out/init_boot.img"
fastboot flash vendor_boot_b "$PAEONIA_WORK_DIR/out/vendor_boot.img"
fastboot flash dtbo_b "$PAEONIA_WORK_DIR/out/dtbo.img"
fastboot --disable-verity --disable-verification flash vbmeta_b "$PAEONIA_WORK_DIR/out/vbmeta.img"

fastboot reboot bootloader
fastboot getvar product
fastboot getvar product
fastboot set_active b
fastboot reboot bootloader
fastboot reboot
```

On the Linux host, capture the Stage-1 USB ACM console stream:

```bash
# Wait for /dev/ttyACM0 and log Stage-1 milestones to NVMe
stty -F /dev/ttyACM0 115200 raw -echo
cat /dev/ttyACM0 | tee "$PAEONIA_WORK_DIR/logs/stage1-acm.log"
```

If boot stalls before USB ACM enumerates, switch back to stock slot `_a` and read Tier 2 `/sys/fs/pstore/console-ramoops*` plus Tier 1 `misc+0x1000` to pinpoint the failing phase.

## 5. Objective Verification & Acceptance

Run host contract unit tests and confirm every Stage-1 on-device invariant:

```bash
# 1. Host C11 unit tests for stage1_board_hook (umask, ro,norecovery, WDT, breadcrumb)
make -C common CC=gcc AR=ar \
  CFLAGS="-std=c11 -O2 -g -Wall -Wextra -Werror -Wpedantic" test

# 2. On-device / ACM verification checks
stat -c '%a %n' /dev /dev/unix/socket /dev/dri /dev/input
dmsetup ls 2>/dev/null || ls -l /dev/block/mapper/
cat /proc/uptime
```

Acceptance requires all four objective signals:

1. `make -C common test` exits `0` with `0` failures.
2. Host USB ACM receives Stage-1 milestone markers (`devfs`, `early_modules`, `dm-linear`, `switch_root`) within the `28 s` / `29.5 s` UDC budget.
3. `/dev`, `/dev/unix/socket`, `/dev/dri`, and `/dev/input` report exact mode `755`.
4. `dm-linear` maps `super` partitions cleanly, hands off to `/bin/init`, and continuous uptime exceeds the board's hardware watchdog timeout without forced reset.

::: warning Superficial Checks That MUST NOT Count as Stage 1B Acceptance
- Reaching `/bin/init` briefly before a delayed hardware watchdog reboot MUST NOT count as pass; verify uninterrupted uptime beyond the watchdog timeout window.
- Reading logs only from a temporary volatile RAM buffer without verifying Tier 1 (`misc+0x1000`) or Tier 2 (`pstore`) post-reset readback MUST NOT count as UART-less readiness.
:::

## 6. Failure Modes & Negative Results

| Symptom | Log Signature | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| Non-root OHOS `EACCES` | `samgr`/`hilog` `Permission denied` | `umask(0077)` left `/dev` `0700` | Force `0755` via [`NR-05`][nr] helper |
| Delayed hard reboot | Clean run then sudden reset | `.ko` loop aborted on `EEXIST` | Ignore `EEXIST` ([`NR-06`][nr]); load WDT |
| Flashed wrong slot | Unchanged boot after `fastbootd` | Omitted `_b` slot suffix | Pass explicit `vendor_boot_b` |
| Kernel cpio unpack fail | `bad name at <offset>` | Edited `newc` without `c_namesize` | Rebuild archive with `cpio -H newc` |
| PID1 crash on mount | `CHECKCALL(mount)` `EBUSY` | Stock AOSP mount assertion | Use `stage1_prepare_early_devfs` |

## 7. Silicon Delta & Compliance Boundary

### Per-Silicon Stage-1 Bring-Up Delta

| Silicon Family | Boot Image Split | Key Stage 1B Guardrails |
| :--- | :--- | :--- |
| XRING O1 | `boot` + `init_boot` + `vendor_boot` v4 | `dw_wdt` `.ko`, `xhee`-safe `ramoops` range |
| Qualcomm | `boot` + `init_boot` + `vendor_boot` v4 | QCOM UDC gadget name, `abl` `bootconfig` |
| MediaTek | `boot` + `init_boot` + `vendor_boot` v4 | MTK `wdt` keepalive, `vbmeta` chain flags |
| HiSilicon Kirin | Native HMOS boot layout | Keep stock Stage-1 or minimal overlay hook |

### Compliance & Next Step

- **Zero proprietary binaries (`NR-09`)**: Unpacked stock `vendor_boot` trees, vendor `.ko` modules, and captured logs MUST remain inside host-local `$PAEONIA_WORK_DIR` outside Git.
- **License isolation (`NR-02`)**: Keep `stage1-hook` (`Apache-2.0`) in `<vendor>-<soc>-bsp` and DTBO `.dtsi` overlays (`GPL-2.0-only`) in `<vendor>-<soc>-kernel`.
- **Next Chapter**: Continue to Stage 2A (`Ch.03`: `/porting/storage-and-first-boot`, scheduled next in the handbook roadmap; see [Storage & super Partition Orchestration](/guide/storage-and-partitions) and [MS_BIND Hot-Mount Debugging](/guide/hotbind-iteration) in the meantime).

[core-repo]: https://github.com/PaeoniaOS/core
[tpl-bsp]: https://github.com/PaeoniaOS-Devices/template-bsp
[tpl-kern]: https://github.com/PaeoniaOS-Devices/template-kernel
[gki-sdk]: https://github.com/PaeoniaOS/gki-sdk
[dtsi-ex]: https://github.com/PaeoniaOS-Devices/template-kernel/blob/main/overlays/example-device.dtsi.example
[s1-router]: https://github.com/PaeoniaOS/core/blob/main/early-bringup/stage1-init/src/stage1_router.h
[s1-hook]: https://github.com/PaeoniaOS-Devices/template-bsp/blob/main/common/stage1-hook/stage1_board_hook.h
[nr]: /reference/negative-results
