---
title: Storage & super Partition Orchestration
description: Physical A/B boot partitions, dynamic super LP geometry, unified 16-worker EROFS parameters, and read-only calibration guards.
---

# Storage & `super` Partition Orchestration

Before flashing an ARM64 A/B device, inspect `super` capacity and separate modifiable target-slot partitions from read-only calibration and stock bootchain partitions.

## 1. Inspect Stock `super` Geometry

```bash
lpdump super.img
```

Choose a slot layout based on available headroom:

1. **Dual-slot rollback (recommended for bring-up)**: Keep stock `*_a` logical partitions intact and place OpenHarmony partitions in `*_b`, preserving `fastboot set_active a` rollback.
2. **Full-capacity single-target repack**: Back up stock `super.img` offline first, then resize LP groups with `lpmake`.
3. **Loop auxiliary images**: Store large optional container `.erofs` images under `/data` and loop-mount on demand instead of crowding `super`.

## 2. Dynamic `super` Logical Partitions

| Logical Partition | Source | Role & Boundary |
| :--- | :--- | :--- |
| `system` (`_b`) | OpenHarmony / target root | Primary root after `switch_root`; read-only EROFS |
| `vendor` (`_b`) | Stock `vendor` or OSS `vendor` | Read-only vendor HALs + SoC VDI (`MS_RDONLY`) |
| `sys_prod` (`_b`) | System product layer | Target resolution, DPI, display & power props |
| `chip_prod` (`_b`) | `<soc>-bsp` + board profile | SoC HDF/HDI configs & audio/thermal topology |
| `odm` (`_b`) | Stock `odm` (optional) | Keep read-only if board calibration lives here |
| `product`, `system_ext` | Stock Android upper layers | Unused by OHOS; shrink to 0 B on target slot |
| `*_dlkm` (`_b`) | Stock GKI modules | Keep read-only or merge early `.ko` into `vendor_boot` |

## 3. Physical Partitions Outside `super`

| Physical Partition | Action | Safety Boundary |
| :--- | :--- | :--- |
| `boot_{a,b}` | Replace target slot | GKI-aligned Linux `Image`; pass `gki-sdk` first |
| `init_boot_{a,b}` | Replace target slot | Stage-1 PID1 (`early-bringup` + `switch_root`) |
| `vendor_boot_{a,b}` | Repack from stock | Keep early `.ko`, update `fstab`, enforce `ro,norecovery` |
| `recovery_{a,b}` | Optional replace | Deploy [`PaeoniaOS/recovery`](/tools/recovery) |
| `dtbo_{a,b}` | Rebuild if needed | Compile from text `.dts` via `gki-mkdtboimg` |
| `vbmeta*` | Update AVB flags | Unlocked owned devices only (`--disable-verity`) |
| `userdata` (`/data`) | Back up; keep F2FS | Native F2FS + kernel `HMFS ioctl` compat |
| `misc` | Offset `0x1000` only | Keep `0x0000` BCB & `0x0800` BCAB untouched |
| `persist`, `modem_*`, `nv*`, `protect*` | **Never write** | Mandatory `ro,norecovery` in `fstab` & Sidecar |
| `xloader*`, `bl2*`, `uefi*`, `tee*`, `gpt` | **Keep stock** | Preserves Fastboot recovery path |

## 4. Unified 16-Worker EROFS Command

Pack all read-only logical partitions (`system`, `vendor`, `sys_prod`, `chip_prod`, `odm`) with one profile (no `-Ededupe`; stage on NVMe, not `/tmp` or `/dev/shm`):

```bash
mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id \
  -zlz4hc,level=12:zstd,level=9 -Eztailpacking <out.img> <src_dir>
fsck.erofs --extract=no <out.img>
```

Verify deterministic two-pass equality (`R1 == R2`) before flashing. Next step: [Flashing & Anti-Brick Guide](/ops/) or [Port a Device](/porting/).
