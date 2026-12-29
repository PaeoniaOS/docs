---
title: Stage 0 to Stage 4 Porting Workflow
description: Reusable five-stage bring-up runbook from Stage 0 crash logs and GKI ABI checks through DRM/KMS display, Sidecar HALs, and SELinux Enforcing=1.
---

# Stage 0 to Stage 4 Porting Workflow

Before modifying images, review [Storage & super Partitions](/guide/storage-and-partitions). Confirm baseband and calibration partitions (`persist`, `modem_*`, `nvram`, `nvdata`, `nvcfg`, `protect1`, `protect2`) are mounted `ro,norecovery`. On OLED hardware, keep `BRI=0` during unattended tests.

## Stage 0: Early Logs & Rollback

1. **Back up stock boot partitions** (`boot`, `init_boot`, `vendor_boot`, `dtbo`, `vbmeta`) outside any Git repository.
2. **Enable crash-survivable logging**:
   - On phones without exposed UART, instrument `init_boot` with `PaeoniaOS/core/early-bringup` to write early checkpoints to `misc+0x1000` and start `usb-udc-guard` for ConfigFS `USB ACM` (`/dev/ttyACM0`) + `hdc`.
   - On laptops/SBCs with Ethernet or UART, use SSH/SCP or serial console directly.
3. **Avoid three Stage-1 PID1 pitfalls**:
   - Call `chmod 0755 /dev` before `switch_root` so non-root services avoid `EACCES`.
   - Treat `EEXIST` as non-fatal when loading early `.ko` modules so hardware watchdog drivers load before timeout.
   - Remove duplicate AOSP `CHECKCALL(mount(...))` calls that exit on `EBUSY`.
- **Gate**: Kernel/PID1 logs are captured reliably and stock rollback boots cleanly.

## Stage 1: Minimal Boot & GKI ABI

1. **Verify GKI 6.x kernel ABI offline** before flashing (working directory: activated Python `venv` with `PaeoniaOS/gki-sdk` installed; set `OUT_DIR` and `WORK_DIR` to your local build and extracted stock module dirs):

```bash
gki-abi-gate --our-symvers "$OUT_DIR/vmlinux.symvers" \
  --moddir vendor_boot="$WORK_DIR/vendor_boot_mods" \
  --moddir vendor_dlkm="$WORK_DIR/vendor_dlkm_mods"
gki-kcfi-ko-gate --dir "$OUT_DIR/kmod" --expect-this-module-size 0x680
gki-btf-diff --a "$WORK_DIR/Image.stock" --b "$OUT_DIR/vmlinux"
```

- **Expected result**: All three commands exit `0` with zero CRC drift and zero ARM64 GOT (`311`/`312`) relocations.
2. **Complete two-stage `switch_root`**:
   - Stage-1 PID1 parses `super` LP metadata, maps `dm-linear` devices, loads early `.ko` modules in topological order, mounts the OpenHarmony root on `/usr`, applies `fstab.required`, and executes `switch_root /usr /bin/init --second-stage`.
   - Audit `init.cfg` and `fstab` to strip OEM triggers that wipe or unmount `system`/`userdata`.
- **Gate**: Stable `hdc shell` or SSH login, readable `hilog`, and verified `ro,norecovery` guards.

## Stage 2: Display, Input & Open Mesa

1. Implement `composer_vdi` on standard Linux DRM/KMS Atomic Modesetting (`/dev/dri/card0`) and `buffer_vdi` on `DMA-BUF` Heaps (`/dev/dma_heap/system`).
2. Start with open-source Mesa (or software `llvmpipe`) before enabling vendor GPU blobs: `PanVK`/`Panfrost` (Mali/Immortalis), `Turnip`/`Freedreno` (Adreno), `pvr` + `Zink` (PowerVR), or `RADV`/`ANV`/`Venus` (x86_64/VirtIO). Note: `PaeoniaOS/mesa-ohos` is currently an RFC scaffold; build Mesa from upstream until recipes land.
3. Verify `/dev/input/event*` ranges and DPI for `multimodalinput`.
4. Iterate single VDI libraries with [MS_BIND Hot-Mount Debugging](/guide/hotbind-iteration) before repacking `super`.
- **Gate**: Native DRM/KMS scanout, working touch or keyboard/trackpad, basic networking, and stable Mesa or CPU rendering.

## Stage 3: Hardware Adaptation & Manifest

1. Isolate vendor Bionic HALs (VPU, NPU, ISP, audio, RIL) inside `PaeoniaOS/core/sidecar-runtime` with `/vendor` mounted `MS_RDONLY` over `SOCK_SEQPACKET` + `SO_PEERCRED` + `SCM_RIGHTS` DMA-BUF passing.
2. If local vendor GPU libraries exist under Route B, enable `PaeoniaOS/core/hybris-bridge` (`TPIDR_EL0` dual-TLS bridge, zero `TEXTREL`, `bti c`); keep Stage 2 Mesa as automatic fallback.
3. Author `devices/<vendor>/<codename>/` in `PaeoniaOS/devices` per [Device Manifest Schema](/porting/manifest-schema) and run offline validation (working directory: `PaeoniaOS/devices` with `builder` installed in a `venv`):

```bash
paeonia-builder validate-device "devices/$VENDOR/$CODENAME/device.yaml"
paeonia-builder byof-plan --device "devices/$VENDOR/$CODENAME/device.yaml" --dry-run
```

- **Expected result**: `VALIDATE_DEVICE=PASS` and `BYOF_PLAN=READY` (offline planner output).
- **Gate**: Core peripherals work, manifest passes schema validation, and public export has zero binary blobs.

## Stage 4: SELinux Enforcing & Standby

1. Collect all AVC denials under `Permissive` during Stage 0-3 while keeping `neverallow == 0` on every incremental `.cil` delta; verify `/data` xattr labels and switch to Day-0 `SELinux Enforcing=1`.
2. Convert platform daemons to event-driven `epoll`/`netlink`/`uevent` loops (zero polling), apply `cgroup.freeze` to idle containers on screen-off, and hold deep-sleep daemon CPU under `1%`.
3. Verify reproducible 16-worker EROFS builds (`R1 == R2`) and consecutive cold-boot soak tests.
- **Gate**: `getenforce == Enforcing`, `neverallow == 0`, standby CPU `< 1%`, and cold-boot regression pass.

## Failure Isolation

| Symptom | First Check | Recovery Action |
| :--- | :--- | :--- |
| Hang before `switch_root` | `misc+0x1000` / USB ACM log | Check `dm-linear` map & `fstab` |
| Fixed-interval reboot | Early `.ko` loader logs | Ignore `EEXIST`; ensure WDT loads |
| Non-root `EACCES` | `ls -ld /dev` | Force `chmod 0755 /dev` in PID1 |
| `.ko` `ENOEXEC` / reject | `gki-abi-gate` & `gki-kcfi-ko-gate` | Align KMI CRC & zero GOT relocs |
| GPU crash in Musl | `tombstone` / `hilog` | Switch to Mesa or `hybris-bridge` |

**Next step**: Author your device record in [Device Manifest Schema](/porting/manifest-schema) or check [Cross-Device Subsystem Porting](/porting/subsystems).
