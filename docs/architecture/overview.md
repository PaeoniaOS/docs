# Architecture Overview

UniOHOS uses a modular, cross-platform architecture to run OpenHarmony userland on ARM64 and x86_64 hardware while keeping license boundaries isolated, avoiding proprietary binary hosting, and supporting both local firmware reuse and open-source driver stacks.

---

## 1. System Layering & Dual-Organization Boundary

```text
+-----------------------------------------------------------------------+
|  OpenHarmony / UniOHOS Userland (Musl libc, ArkUI, samgr, HDF/HDI)    |
+-----------------------------------------------------------------------+
|  UniOHOS/core (Cross-Platform Core Runtime — Apache-2.0)              |
|  [early-bringup] [sidecar-runtime] [hybris-bridge] [anco-engine]      |
|  [device-parts]  |  UniOHOS/recovery (Apache-2.0)  |  UniOHOS/plugin  |
+-----------------------------------+-----------------------------------+
|  UniOHOS-Devices/<vendor>-<soc>-bsp (SoC Hardware Adapters — Apache)  |
|  [display-vdi] [vpu/npu/camera/ril/audio/peripherals/power/recovery]  |
+===================================+===================================+
|            Linux Kernel UAPI (Linux-syscall-note Boundary)            |
+===================================+===================================+
|  UniOHOS-Devices/<vendor>-<soc>-kernel (GPL-2.0-only)                 |
|  [Pure-Text DTS/ACPI] [Linux 6.x Patch Stack] [Out-of-Tree Modules]   |
+-----------------------------------------------------------------------+
```

- **License & Ownership Isolation**: Userland runtime and hardware adapters (`Apache-2.0` / `MIT`) interact with the Linux kernel (`GPL-2.0-only`) over standard kernel UAPI calls (`ioctl`, DRM/KMS, `DMA-BUF`, sysfs/procfs). Optional copyleft or mixed-license plugins (such as `cb1-hdr` under `GPL-2.0-or-later`) live in `UniOHOS/plugin` under repository-level mere aggregation (`GPLv2 Section 2`); loading a `GPL-2.0-or-later` library into an `Apache-2.0` process operates under `GPL-3.0-or-later` compatibility, or out-of-process via CLI/IPC when a pure `Apache-2.0` host process is required.
- **One SoC, Multiple Devices**: Shared silicon adaptation lives once under `common/`, while board-level deltas (panel geometry, speaker count, modem presence, sensor lists) live in `profiles/<vendor>/<codename>/` and per-device DeviceTree/ACPI targets without per-device branches.

---

## 2. Boot Chain, Dynamic Partitions & Tiered Storage

1. **Two-Stage `init_boot` -> `switch_root` Pipeline**:
   - First-stage PID1 (`early-bringup`) initializes pseudo-filesystems, exposes solderless early diagnostics (`misc` persistent ring buffer + ConfigFS `USB ACM`), parses AOSP `super` LP metadata to instantiate `dm-linear` logical block devices, loads essential early `.ko` closures, mounts the OpenHarmony rootfs on `/usr`, and executes `switch_root` into `/bin/init --second-stage`.
2. **Tiered Read-Only Storage & Filesystem Compatibility**:
   - System partitions use read-only **EROFS** (`LZ4`/`LZ4HC`). Hot shared libraries declared in `tier0-preload.txt` can be aligned on `64KB` physical boundaries via `UniOHOS/builder/fs-tools` so ARM64 MMU `PTE_CONT` entries coalesce 16x 4KB pages, reducing cold-start iTLB misses.
   - `/data` stays on native **F2FS**, bridged to OpenHarmony storage APIs via lightweight kernel `HMFS` `ioctl` compatibility (`0xf5xx`) without requiring proprietary filesystem modules.

---

## 3. Dual-Engine Graphics & In-Process `TPIDR_EL0` GPU Bridge

Bridging graphics on ARM64 faces a C-library ABI clash: OpenHarmony userland links against **Musl libc**, whereas Android vendor GPU drivers link against **Bionic libc** and read thread-local storage directly via inline `mrs xN, tpidr_el0` at fixed Bionic TCB slot offsets.

```text
OpenHarmony Thread (Musl TPIDR_EL0)
   │  EGL / GLES / Vulkan call
   ▼
[Dual Graphics Router (UniOHOS/core/hybris-bridge)]
   ├── Proprietary GPU absent / Approach A ──► Open-Source Mesa (PanVK / Turnip)
   └── Proprietary GPU present (Approach B) ─► Static ARM64 `bti c` Trampoline
                                                1. Save Musl TPIDR_EL0
                                                2. Switch to paired Bionic TCB
                                                3. Call vendor driver (0-copy DMA-BUF + sync_file)
                                                4. Restore Musl TPIDR_EL0 & return
```

- **Zero `TEXTREL` & ARMv9 Security Parity**: Trampoline code lives in immutable `.text` with `bti c` landing pads backed by `.data.rel.ro` jump tables, preserving ARMv9 BTI/PAC compatibility.
- **Zero-Copy Buffer Transport**: Both display composition (`composer_vdi` DRM/KMS Atomic) and GPU rendering exchange native `DMA-BUF` handles and `sync_file` fences directly in-process without framebuffer copies.
- **Open-Source Fallback**: In Approach A builds or when vendor libraries are absent/disabled, the router falls back to open-source Mesa (`PanVK` / `Turnip`).

---

## 4. Isolated `Bionic Sidecar` & Typed Cross-Namespace IPC

Non-GPU vendor hardware stacks (VPU video codecs, NPU runtimes, multi-camera ISP pipelines, audio DSPs, and cellular RIL) depend on Android Bionic conventions that are kept isolated from OpenHarmony's Musl userland:

- **Namespace & Filesystem Isolation**: `UniOHOS/core/sidecar-runtime` spawns an isolated mount and linker namespace where vendor and calibration/modem partitions remain `MS_RDONLY` (`ro,norecovery`).
- **Typed IPC & Zero-Copy FD Passing**: Services communicate with OpenHarmony HDI/VDI frontends over `SOCK_SEQPACKET` Unix sockets with `SO_PEERCRED` caller verification and `SCM_RIGHTS` zero-copy `DMA-BUF` descriptor passing.
- **Incremental Open-Source Replacement**: Because each subsystem sits behind an explicit IPC/VDI boundary, individual subsystems can transition to native open-source drivers independently.

---

## 5. Security Model, Container Runtime & Kernel ABI Hygiene

1. **`SELinux Enforcing` & `Fail-Closed` Security**:
   - Incremental `.cil` policy deltas maintain `neverallow == 0`, supporting either Day-0 `Enforcing=1` or atomic boot-complete switching via `enforcing-boot-guard`.
   - Biometric and hardware keystore VDIs enforce `Fail-Closed` behavior: unavailable hardware TEE paths fail cleanly and never synthesize fake success tokens.
2. **`AnCo` Container Runtime**:
   - `UniOHOS/core/anco-engine` integrates `AnCo` (Android compatibility container) viewports via OpenHarmony `XComponent` and `FUSE_PASSTHROUGH` storage, freezing idle background container cgroups (`cgroup.freeze`) on screen-off.
3. **Event-Driven Power Management & Custom Out-of-Tree Kernel Modules**:
   - System daemons use `epoll` / `netlink` / `uevent` instead of polling loops to minimize standby wakeups (`mem` deep sleep or `s2idle`).
   - Optional `GPL-2.0-only` out-of-tree kernel modules adhere to GKI 6.x ABI invariants verified offline by `UniOHOS/gki-sdk`: zero symbol CRC drift (`EXTENDED_MODVERSIONS`), exact `.gnu.linkonce.this_module` size, and zero ARM64 GOT (`311/312`) relocations.
