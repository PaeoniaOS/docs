# Storage Layout & `super` Dynamic Partition Orchestration

Map physical boot partitions and `super` logical partitions before modifying any boot image on an ARM64 A/B device so stock rollback stays intact and calibration partitions stay read-only.

## Physical Boot Partitions vs `super` Dynamic Partitions

Android GKI 6.x A/B devices separate storage into physical boot partitions and one dynamic `super` container:

- Physical A/B boot partitions:
  - `boot_{a,b}`: Linux GKI kernel `Image`.
  - `init_boot_{a,b}`: Generic first-stage ramdisk and PID1 `/init`.
  - `vendor_boot_{a,b}`: Vendor ramdisk, early `.ko` kernel modules, `bootconfig`, and early `fstab`.
  - `dtbo_{a,b}`: Board DeviceTree overlay table.
  - `recovery_{a,b}` *(optional)*: Dedicated recovery partition on devices that do not pack recovery inside `vendor_boot`.
  - `vbmeta*`, `misc` (Bootloader Control Block / scratch space), and `userdata` (`/data`).
- `super` dynamic partition (AOSP `liblp` / Linux `dm-linear`):
  - One contiguous physical partition (commonly `8-16 GiB`) divided by LP metadata headers into logical partitions (`system`, `vendor`, `product`, `odm`, `system_ext`, `*_dlkm`), mapped at boot via kernel `device-mapper` (`dm-linear`) under `/dev/block/mapper/<name>`.

## Inspecting Stock `super` Geometry & Slot Planning

Inspect the stock `super` layout first with AOSP `lpdump` / `lpunpack` / `lpmake`:

```bash
lpdump super.img   # Inspect total super size, alignment, and slot_a / slot_b group limits
```

Pick a slot layout based on free `super` capacity:

1. Dual-slot rollback layout (recommended during early bring-up): leave all stock `slot_a` logical partitions (`*_a`) untouched inside `super` and place OpenHarmony logical partitions in `slot_b` (`*_b`). While the stock slot and its boot dependencies remain intact, `fastboot set_active a` switches the next boot back to stock (rollback depends on successful boot and does not guarantee user-data recovery).
2. Full-capacity single-target layout: when OpenHarmony rootfs plus vendor partitions exceed half of `super`, back up the full stock `super.img` offline first, then resize LP group limits with `lpmake`.
3. External loop-mounted auxiliary images: keep large optional runtime images (such as an Android Container rootfs) as read-only `.erofs` files under `/data` and attach them via loop devices on demand instead of consuming `super` space.

## Logical Partition Composition Inside `super`

Both Approach A (pure open-source OpenHarmony build) and Approach B (local BYOF synthesis) share the same logical partition structure:

| Logical Partition (Target Slot) | Base Source | Composition & Required Adjustments |
| :--- | :--- | :--- |
| `system` (`system_b`) | OpenHarmony / target system rootfs (Approach A open-source build, or Approach B local user-owned system image; not stock Android `system`) | Post-`switch_root` root and `/system`. Overlay cross-silicon `PaeoniaOS/core` runtime components (`sidecar-runtime`, `hybris-bridge`, `device-parts`) and incremental `.cil` SELinux deltas, then repack as read-only EROFS (unified 16-worker profile, `64 KiB` cluster, hot code `>= 64 KiB` uncompressed). |
| `vendor` (`vendor_b`) | Target device stock `vendor` (or open-source OpenHarmony `vendor` in Approach A) | Under Approach B, keep stock `vendor` firmware, HAL libraries, and hardware configs read-only (mounted in isolated `Bionic Sidecar` and accessed by the GPU bridge), while injecting/binding SoC adapters (`composer_vdi`, `buffer_vdi`, audio/camera/RIL/power VDIs) and OpenHarmony `init` configs. Repack as read-only EROFS. |
| `sys_prod` (`sys_prod_b`) | OpenHarmony system product config layer | Strip conflicting reference-device triggers or policies and tune resolution, DPI, display, power, and peripheral properties for the target board. |
| `chip_prod` (`chip_prod_b`) | SoC & board product layer (`PaeoniaOS-Devices/<vendor>-<soc>-bsp/common/` + `profiles/<vendor>/<codename>/` or `<brand>-<codename>-overlay`) | Holds silicon `HDF`/`HDI` configs, audio mixer topology, charging/thermal configs, and board panel/sensor/modem profiles so `system` stays device-independent. |
| `odm` (`odm_b`) | Target device stock `odm` (conditional) | Keep read-only if stock `odm` holds board-specific firmware, camera calibration, speaker amp configs, or NFC/sensor assets (as a logical partition or mapped for Sidecar); otherwise trim or omit. |
| `product` / `system_ext` | Target device stock Android overlays | Unused by OpenHarmony userland. In the target slot (e.g. `_b`), shrink to zero or drop from the `_b` LP group to reclaim `super` space (keep `*_a` intact when preserving dual-slot rollback). |
| `vendor_dlkm` / `odm_dlkm` / `system_dlkm` | Target device stock GKI kernel-module partitions | Hold loadable `.ko` drivers (Wi-Fi, charging, audio, peripherals). Keep read-only (or merge required `.ko` files into `vendor_boot` / `vendor`) so hardware drivers load at boot. |

## Physical Partitions Outside `super`

| Physical Partition | Modification Needed | Required Adjustments & Safety Notes |
| :--- | :--- | :--- |
| `boot_{a,b}` | Yes (target slot) | Flash the GKI ABI-aligned Linux kernel `Image` (required EROFS algorithms, `HMFS ioctl` compat, SELinux options, device patches). Run `PaeoniaOS/gki-sdk` offline gates before flashing. |
| `init_boot_{a,b}` | Yes (mandatory on target slot) | Replace stock Android first-stage ramdisk with OpenHarmony / `PaeoniaOS/core/early-bringup` PID1: initializes `misc` logging and ConfigFS `USB ACM`, parses `super` LP metadata for `dm-linear`, loads early `.ko` closures, fixes `/dev` mode (`0755`), mounts `/usr`, and executes `switch_root /usr /bin/init --second-stage`. |
| `vendor_boot_{a,b}` | Yes (repack from stock base) | Unpack stock `vendor_boot` as baseline: keep early `.ko` drivers and firmware, add custom out-of-tree `.ko` modules (checked by `gki-kcfi-ko-gate`), update first-stage `fstab` / `fstab.required` for the new `super` layout (keeping modem/calibration partitions `ro,norecovery`), and adjust `bootconfig` / cmdline as needed. |
| `recovery_{a,b}` *(optional)* | Optional | Dedicated recovery partition. Optionally deploy [`PaeoniaOS/recovery`](/tools/recovery) with per-SoC `recovery-platform/` for `HDC Sideload` and `Fastbootd`; verify no OEM trigger wipes `system` or `userdata`. |
| `dtbo_{a,b}` | Optional / as needed | Rebuild board DeviceTree overlays from pure-text `.dts` sources when tuning panel timing, DP Alt-Mode, touch, USB peripheral role, or charging nodes; reuse stock `dtbo` initially if nodes already match. |
| `vbmeta*` | Yes (verification flags) | On an unlocked bootloader with modified `boot`/`init_boot`/`vendor_boot`/`super`, flash `vbmeta` with `--disable-verity --disable-verification` (or re-sign with your own AVB keys). Only for devices owned and unlocked by the user; never use to bypass device locks. |
| `userdata` (`/data`) | Backup & initialize as needed | Keep native **F2FS**. Back up personal data before first boot into OpenHarmony; initialize `/data` if needed, or maintain clean directory separation and SELinux xattr labels. |
| `misc` | Reserved offset only | Leave the standard BCB region intact; Stage 0 early logging may write checkpoints to a reserved offset (such as `misc+0x1000`). |
| `persist`, `modem_*`, `nvram`, `nvdata`, `nvcfg`, `protect1`, `protect2` | Keep read-only | Critical modem, EFS, and hardware calibration partitions. Leave untouched and mount `ro,norecovery` in both `fstab` and Sidecar. |
| `xloader_*`, `bl2_*`, `uefi_*`, `tee_*`, GPT table | Keep stock | Low-level bootloader chain and partition table do not need changes; leaving them stock preserves fastboot recovery. When flashing a build, verify `fastboot getvar product` twice (`<codename>`), flash small physical target-slot partitions first (`boot`, `init_boot`, `vendor_boot`, `dtbo`, `recovery`, `vbmeta`), stream `super` last, immediately run `fastboot reboot-bootloader` to flush UFS writes, and verify `getvar product` twice again before `set_active` and `reboot`. |

## Filesystem Selection & 16-Worker EROFS Profile

- Read-only logical partitions (`system`, `vendor`, `sys_prod`, `chip_prod`, `odm`): pack with **EROFS** using the unified 2026-12-19 single-profile flags (`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`, without `-Ededupe`), dual-pass determinism (`R1 == R2`), and full `fsck.erofs`. Budget caps: `system_b <= 4.0 GiB` (`4,294,967,296 B`) and `MIN_SUPER_HEADROOM_MIB = 2200.0`.
- Writable `/data`: retain native **F2FS** and add lightweight `HMFS` `ioctl` (`0xf5xx`) compatibility in the kernel patch stack instead of reformatting to proprietary filesystems.

::: tip Next Step
Once the storage layout is settled, continue to [Device Porting Guide (Stage 0-4)](/guide/porting-guide).
:::
