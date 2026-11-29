# Device Porting Guide

This guide explains the complete engineering methodology for porting UniOHOS / OpenHarmony onto modern ARM64 A/B Dynamic-Partition (`super`) devices, covering partition orchestration, early bring-up without UART soldering, GKI kernel ABI alignment, two-stage `switch_root`, graphics/VDI, isolated hardware bridging, and SELinux Enforcing.

---

## Prerequisite: Partition Layout & `super` Dynamic Partition Orchestration

Before modifying boot images, you must design how OpenHarmony userland partitions fit alongside (or replace) the target slot inside the device's storage layout.

### 1. Physical Boot Partitions vs `super` Dynamic Partitions

Modern Android GKI 6.x A/B devices separate boot assets into two tiers:
- **Physical A/B Boot Partitions**: `boot_{a,b}` (GKI kernel `Image`), `init_boot_{a,b}` (generic ramdisk + PID1 `/init`), `vendor_boot_{a,b}` (vendor ramdisk, early `.ko` modules, `fstab`), `dtbo_{a,b}` (board DeviceTree overlays), plus `misc` (BCB / persistent early-log scratch space) and `userdata` (`/data`).
- **`super` Dynamic Partition (AOSP `liblp` / Linux `dm-linear`)**: A single large physical partition (typically `8-16 GiB`) containing logical sub-partitions (`system`, `vendor`, `product`, `odm`, `system_ext`, etc.) described by LP metadata headers and mapped at boot via kernel `device-mapper` (`dm-linear`) to `/dev/block/mapper/<name>`.

### 2. Composing Logical Partitions Inside `super`

Whether you are deploying an **Approach A** pure open-source `OpenHarmony` rootfs or an **Approach B** locally synthesized userland on your own unlocked device, the partition orchestration principles are identical (all built strictly with standard open-source AOSP `lpdump` / `lpunpack` / `lpmake` and `mkfs.erofs` tools — UniOHOS never hosts commercial system images):

1. **Inspect Stock `super` Geometry First**:
   ```bash
   lpdump super.img   # Check total super size, block alignment, and slot_a / slot_b group limits
   ```
2. **Slot Planning & Space Budgeting**:
   - **Dual-Boot / Safe Rollback Layout**: Keep all stock `slot_a` logical partitions (`*_a`) untouched inside `super` so `fastboot set_active a` restores stock OS in seconds, and compose the OpenHarmony logical partitions inside `slot_b` (`*_b`) within the remaining `super` budget.
   - **Full-Capacity Single-Target Layout**: When target OpenHarmony rootfs + vendor images exceed half of `super`, shrink unused secondary partitions or reallocate group capacity cleanly with `lpmake` while keeping a full offline backup of the stock `super` image.
   - **External Auxiliary Image Option**: Large optional runtime images (such as `AnCo`) can reside as read-only loop-mounted `.erofs` files under `/data` instead of consuming `super` space.
3. **Source Composition & Adjustments per Logical Partition Inside `super`**:

| Logical Partition (Target Slot) | Base Source | Composition & Required Adjustments |
| :--- | :--- | :--- |
| `system` (`system_b`) | **OpenHarmony / target system rootfs** (Approach A open-source build, or Approach B local user-owned system image; **not** stock Android `system`) | Serves as the post-`switch_root` root and `/system`. Overlay cross-silicon `UniOHOS/core` runtime components (`sidecar-runtime`, `hybris-bridge`, `device-parts`) and incremental `.cil` SELinux deltas, then repack as read-only EROFS (optionally `64KB`-aligned for hot libraries). |
| `vendor` (`vendor_b`) | **Target device stock `vendor`** (or open-source OpenHarmony `vendor` in pure Approach A) | Under Approach B, keep stock device `vendor` firmware, HAL libraries, and hardware configs read-only (mounted in the isolated `Bionic Sidecar` namespace and accessed by the GPU bridge), while injecting/binding SoC hardware adapters (`composer_vdi`, `buffer_vdi`, audio/camera/RIL/power VDIs) and OpenHarmony `init` configs. Repack as read-only EROFS. |
| `sys_prod` (`sys_prod_b`) | **OpenHarmony system product configuration layer** | Strip conflicting reference-device triggers/policies and tune system parameters (resolution, DPI, display, power, and peripheral properties) for the target device. |
| `chip_prod` (`chip_prod_b`) | **SoC & board product layer** (`UniOHOS-Devices/<vendor>-<soc>-bsp/common/` + `profiles/<vendor>/<codename>/`) | Holds silicon `HDF`/`HDI` configs, audio mixer topology, charging/thermal configs, and board-level panel/sensor/modem profiles, keeping `system` device-independent. |
| `odm` (`odm_b`) | **Target device stock `odm`** (conditional) | Retain read-only if the stock `odm` contains device-specific firmware, camera calibration, speaker amp configs, or NFC/sensor assets (either as a dedicated read-only logical partition or mounted for Sidecar access); otherwise trim or omit. |
| `product` / `system_ext` | **Target device stock Android overlays** | Not used by OpenHarmony userland. In the target slot (e.g., `_b`), shrink to zero or drop from the `_b` LP group to free `super` capacity for OpenHarmony partitions (keep `*_a` intact if preserving dual-slot rollback). |
| `vendor_dlkm` / `odm_dlkm` / `system_dlkm` | **Target device stock GKI kernel-module partitions** | GKI devices store loadable `.ko` kernel drivers (Wi-Fi, charging, audio, peripherals) in these logical partitions. Keep read-only (or merge required `.ko` files into `vendor_boot` / `vendor`) so hardware drivers load cleanly on boot. |

4. **Filesystem Selection & Kernel Alignment**:
   - **Read-Only Logical Partitions (`system`, `vendor`, `sys_prod`, `chip_prod`, `odm`)**: Use **EROFS** (`LZ4` / `LZ4HC`, optionally `64KB` extent alignment for hot libraries). Confirm the target kernel enables `CONFIG_EROFS_FS` and matching compression algorithms before flashing.
   - **Writable `/data` Partition**: Keep the device's native **F2FS** filesystem and add lightweight `HMFS` `ioctl` compatibility (`0xf5xx`) in the kernel patch stack instead of destructively migrating to proprietary filesystem formats.

### 3. Adjustments Required for Non-`super` Physical Partitions

| Physical Partition | Modification Needed? | Required Adjustments & Safety Boundary |
| :--- | :--- | :--- |
| `boot_{a,b}` | **Yes (replace/update on target slot)** | Flash the GKI ABI-aligned custom Linux kernel `Image` (enabling needed EROFS algorithms, `HMFS ioctl` compatibility, SELinux options, and device patches). Run `UniOHOS/gki-sdk` offline gates (`gki-abi-gate`, `gki-btf-diff`) before flashing. |
| `init_boot_{a,b}` | **Yes (mandatory on target slot)** | Replace stock Android first-stage ramdisk with OpenHarmony / `UniOHOS/core/early-bringup` first-stage PID1: initializes `misc` early logging and ConfigFS `USB ACM`, parses `super` LP metadata to instantiate `dm-linear` devices, loads early `.ko` closures, mounts `/usr`, fixes `/dev` mode (`0755`), and executes `switch_root /usr /bin/init --second-stage`. |
| `vendor_boot_{a,b}` | **Yes (repack from stock base)** | Unpack the target device's **stock `vendor_boot`** as the baseline: preserve essential early stock `.ko` drivers and firmware, add any custom out-of-tree `.ko` kernel modules (verified with `gki-kcfi-ko-gate`), update first-stage `fstab` / `fstab.required` to match the new `super` logical partitions (keeping modem/calibration partitions `ro,norecovery`), and adjust `bootconfig` / kernel cmdline as needed. |
| `recovery_{a,b}` *(optional)* | **Optional** | Dedicated physical recovery / offline OTA partition (on devices without a standalone `recovery` partition, recovery ramdisk lives inside `vendor_boot`). Optionally deploy an open-source touch recovery & OTA updater (such as `UniOHOS/core/device-parts/recovery-updater`) with `fastbootd` and RSA-4096 verification; verify no OEM script wipes `system` or `userdata`. |
| `dtbo_{a,b}` | **Optional / as needed** | Rebuild board DeviceTree overlays from pure-text `.dts` sources when tuning panel timing, DP Alt-Mode, touch, charging/battery nodes, reserved memory, or peripherals; stock `dtbo` may be reused initially if all required hardware nodes already match. |
| `vbmeta` / `vbmeta_system` / `vbmeta_vendor` | **Yes (verification flags)** | Because `boot`, `init_boot`, `vendor_boot`, and `super` are modified on an unlocked bootloader, flash `vbmeta` with `--disable-verity --disable-verification` (or re-sign with your own AVB keys) so AVB does not block boot. |
| `userdata` (`/data`) | **Backup & initialize as needed** | Keep native **F2FS**. Back up personal data before first boot into OpenHarmony; initialize `/data` if needed, or ensure clean directory separation and SELinux xattr labeling on existing data. |
| `misc` | **Optional offset use only** | Preserve the standard BCB region; during Stage 0 debugging, early bring-up tooling can optionally write persistent kmsg checkpoints to a reserved offset (such as `misc+0x1000`). |
| `persist`, `modem_*`, `nvram`, `nvdata`, `nvcfg`, `protect1`, `protect2` | **Never modify** | Critical modem, EFS, and hardware calibration partitions. Keep completely untouched and mount strictly `ro,norecovery` in both `fstab` and Sidecar. |
| `xloader_*`, `bl2_*`, `uefi_*`, `tee_*`, GPT table | **No changes needed (keep stock recommended)** | Low-level bootloader chain and partition table. OpenHarmony porting does not require modifying these partitions; keeping them stock preserves fastboot recovery. |

---

## Stage 0: Early Bring-up (Solderless Logging & First-Stage PID1)

Modern flagship phones rarely expose accessible UART pads. Stage 0 establishes reliable early observability and fast rollback before attempting full userland boot.

1. **Backup Active Slot Images**: Archive stock `boot`, `init_boot`, `vendor_boot`, `dtbo`, and `vbmeta` locally.
2. **Instrument `init_boot` with `UniOHOS/core/early-bringup`**:
   - **`misc` Persistent Ring Buffer**: Write early `/dev/kmsg` and PID1 stage checkpoints into a reserved offset (`misc+0x1000`) so even a hard reboot or kernel panic preserves the exact failing step for readback from fastboot/stock OS.
   - **Early ConfigFS `USB ACM` Console**: Bring up `usb-udc-guard` early in PID1 to expose `/dev/ttyACM0` over USB alongside `hdc`, providing live interactive shell/log access without soldering wires.
3. **Three Classic Custom-PID1 Pitfalls to Avoid**:
   - **Directory `umask` Trap**: Explicitly `chmod 0755 /dev` (and `/dev/unix/socket`); if early `mkdir("/dev")` inherits a restrictive `umask` (`0700`), all non-root OpenHarmony services fail to connect to Unix domain sockets silently.
   - **Watchdog Module Ordering Trap**: When loading the vendor `.ko` dependency closure in PID1, treat `EEXIST` (already loaded) as non-fatal and ensure hardware watchdog drivers finish loading promptly; otherwise the SoC watchdog forces a fixed-uptime hardware reset.
   - **Android vs OpenHarmony Mount Conflict**: Do not leave AOSP first-stage `CHECKCALL(mount(...))` logic running against already-mounted `/dev`, `/proc`, or `/sys` — `EBUSY` triggers an immediate fatal abort.

---

## Stage 1: Minimal Boot (GKI 6.x ABI Alignment & Two-Stage `switch_root`)

1. **Lock Down GKI 6.x Kernel & Vendor `.ko` Compatibility (`UniOHOS/gki-sdk`)**:
   - Modern GKI 6.6 / 6.18 kernels enforce `EXTENDED_MODVERSIONS` symbol CRCs, `KCFI`, and strict ARM64 module relocations (`.gnu.linkonce.this_module` exact size and zero GOT `311/312` relocations).
   - Verify offline before every kernel flash:
     ```bash
     gki-abi-gate --symvers vendor-modules.symvers --vmlinux-symvers vmlinux.symvers
     gki-kcfi-ko-gate --ko-dir out/kmod
     gki-btf-diff --stock Image.stock --custom vmlinux
     ```
2. **Understand the OpenHarmony Two-Stage Init Chain**:
   - **First Stage (`init_early` / custom `stage1-init`)**: Mounts pseudo-filesystems (`/proc`, `/sys`, `/dev`), parses `super` LP metadata to create `dm-linear` block devices, loads essential early `.ko` modules, mounts the OpenHarmony rootfs onto `/usr` (the standard OpenHarmony `switch_root` staging mountpoint), and reads `fstab.required` (`required` flag is mandatory for critical early mounts).
   - **Root Switch & Second Stage**: Executes `switch_root /usr /bin/init --second-stage`, transitions into the OpenHarmony Musl userland, mounts `/system`, `/vendor`, `/sys_prod`, `/chip_prod`, and `/data`, and starts `samgr`, `hilogd`, `hdf_devmgr`, and `hdcd`.
   - **Avoid Self-Destructive Init Triggers**: Inspect stock `init.cfg` / `fstab` scripts carefully so no OEM recovery/factory-reset trigger formats or unmounts your `system` or `userdata` partitions during bring-up.
3. **Pass Criterion**: Stable USB `hdc shell` login, `hilog` readable, all critical modem/calibration partitions verified `ro,norecovery`.

---

## Stage 2: Graphical Bring-up (DRM/KMS VDI, Input & Open-Source Mesa)

1. **Display Hardware Abstraction (`composer_vdi` & `buffer_vdi`)**:
   - Implement `composer_vdi` over standard Linux **DRM/KMS Atomic Modesetting** (`/dev/dri/card0`): discover active connector/CRTC/plane capabilities, map display layers onto DPU hardware planes, and handle `vsync` / `present_fence` synchronization.
   - Implement `buffer_vdi` over Linux **`DMA-BUF` Heaps** (`/dev/dma_heap/system` or SoC-specific heaps), ensuring proper stride alignment, pixel format translation (`RGBA8888`, `RGBX8888`, `NV12`/`P010`), and non-zero buffer descriptor permissions where required by cross-process IPC.
2. **Open-Source Mesa Graphics Bring-up**:
   - Bring up the desktop compositor first using open-source Mesa Vulkan/GLES to decouple display debugging from proprietary GPU driver quirks:
     - **Qualcomm Adreno**: Upstream Mesa `Turnip` (Vulkan) + `Zink`.
     - **Arm Mali / Immortalis (Valhall / 5th Gen)**: Upstream Mesa `PanVK` / `Panfrost`.
3. **Touch & Input (`evdev`)**:
   - Verify `/dev/input/event*` touchscreen and key nodes report valid `ABS_MT_POSITION_{X,Y}` ranges matching logical panel dimensions, configure display DPI, and connect `multimodalinput`.
4. **Inner-Loop Iteration Discipline**:
   - Avoid rebuilding and reflashing multi-gigabyte `super` images for single-library edits. Use single-file `MS_BIND` hot-mounting (`UniOHOS/builder/harness/hotbind_test_harness.sh`) to test one VDI library or daemon at a time, then merge into `super` once verified.

---

## Stage 3: Full Hardware Adaptation (Isolated Sidecar, Dual-TLS GPU & Subsystems)

1. **Isolated `Bionic Sidecar` Architecture (`UniOHOS/core/sidecar-runtime`)**:
   - Rather than mixing Android Bionic shared libraries into OpenHarmony's Musl rootfs, launch a minimal isolated Bionic mount + linker namespace mounting `/vendor` strictly read-only.
   - Bridge hardware HALs across the namespace boundary via typed **`SOCK_SEQPACKET`** Unix sockets with **`SO_PEERCRED`** caller checks and **`SCM_RIGHTS`** zero-copy `DMA-BUF` file descriptor passing:
     - **Video Codec (VPU)**: Zero-copy `DMA-BUF` decode/encode bridge (`AVC`/`HEVC`/`VP9`/`AV1`) into OpenHarmony Codec HDI.
     - **Camera ISP & NPU**: Multi-camera ISP daemon, metadata/buffer transport, and NPU RPC bridge.
     - **Audio & Cellular RIL**: Speaker/BT/USB-DAC audio bridge and `HRil` <-> modem RIL adapter.
   - **Open-Source Substitution Path**: Because every subsystem speaks over a clean IPC or VDI boundary, any Sidecar service can be independently replaced by a pure open-source native driver whenever one becomes available.
2. **In-Process `TPIDR_EL0` Dual-TLS GPU Bridge (`UniOHOS/core/hybris-bridge`)**:
   - Modern ARM64 proprietary GPU libraries inline `mrs xN, tpidr_el0` assuming Bionic TCB offsets, which crashes if called directly from a Musl thread.
   - `hybris-bridge` uses static ARM64 `bti c` trampolines (`.text` + `.data.rel.ro`, zero `TEXTREL`, PAC/BTI-safe) to swap `TPIDR_EL0` to a per-thread Bionic TCB on entry and restore Musl `TPIDR_EL0` on return, enabling zero-copy in-process EGL/GLES/Vulkan while automatically falling back to open-source Mesa when proprietary GPU blobs are absent.
3. **Multi-Device Registration & Local BYOF Validation**:
   - Author `devices/<vendor>/<codename>/device.yaml` + `capabilities.json` + `tier0-preload.txt` and validate via `uniohos-builder validate-device` and `uniohos-builder byof-plan --device`.
   - For sibling devices sharing the same SoC, reuse the existing `UniOHOS-Devices/<vendor>-<soc>-{bsp,kernel}` repositories via `profiles/<vendor>/<codename>/` (or an optional `device_overlay_repo`) and per-device `dtbo_target`.

---

## Stage 4: Daily-Driver Ready (`SELinux Enforcing`, Standby & Stability)

1. **Two-Stage `SELinux Enforcing=1` Transition**:
   - Keep `neverallow == 0` across all incremental `.cil` policy deltas.
   - Boot early stages cleanly while auditing and resolving AVC denials, repair any unlabeled `/data/app/el1/bundle` extended attributes in-place (without wiping `/data`), and trigger atomic switch to `Enforcing=1` at `BOOT_DONE` via `enforcing-boot-guard`.
2. **Low-Power Standby & Performance Tuning**:
   - Replace polling loops in custom daemons with zero-polling `epoll` / `netlink` / `uevent` listeners and freeze idle background containers (`cgroup.freeze`), targeting `< 1% CPU` combined daemon load in `s2idle`.
   - Align hot read-only system libraries on `64KB` boundaries (`PTE_CONT`) via `UniOHOS/builder/fs-tools` and validate repeated cold boots plus multi-subsystem stability regression (`bench-suite`).
