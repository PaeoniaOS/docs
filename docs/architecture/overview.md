# Core Architecture Whitepaper

UniOHOS provides a modular, cross-platform system architecture that enables OpenHarmony userland to run across diverse ARM64 and x86_64 devices while preserving strict license isolation, zero proprietary binary hosting, and clean pluggability between proprietary firmware reuse and pure open-source driver stacks.

---

## 1. System Layering & Dual-Organization Boundary

```text
+-----------------------------------------------------------------------+
|  OpenHarmony / UniOHOS Userland (Musl libc, ArkUI, samgr, HDF/HDI)    |
+-----------------------------------------------------------------------+
|  UniOHOS/core (Cross-Platform Core Runtime — Apache-2.0)              |
|  [early-bringup] [sidecar-runtime] [hybris-bridge] [anco-engine]      |
|  [device-parts]  +  UniOHOS/plugin (Optional Isolated Plugins)        |
+-----------------------------------+-----------------------------------+
|  UniOHOS-Devices/<vendor>-<soc>-bsp (SoC Hardware Adapters — Apache)  |
|  [display-vdi] [vpu/npu/camera/ril/audio/peripherals/power/security]  |
+===================================+===================================+
|            Linux Kernel UAPI (Linux-syscall-note Boundary)            |
+===================================+===================================+
|  UniOHOS-Devices/<vendor>-<soc>-kernel (GPL-2.0-only)                 |
|  [Pure-Text DTS/DTBO] [GKI 6.x Patch Stack] [Custom Out-of-Tree ko]   |
+-----------------------------------------------------------------------+
```

- **Strict License & Ownership Isolation**: Userland runtime and hardware adapters (`Apache-2.0` / `MIT`) interact with the Linux kernel (`GPL-2.0-only`) strictly across standard kernel UAPI system calls, `ioctl`s, DRM/KMS, `DMA-BUF`, and sysfs/procfs interfaces. Optional copyleft or mixed-license plugins (such as `cb1-hdr` under `GPL-2.0-or-later`) live in `UniOHOS/plugin` and compile as standalone shared libraries under mere aggregation.
- **One SoC, Multiple Devices**: Shared silicon adaptation lives once under `common/`, while board-level deltas (panel geometry, speaker count, modem presence, sensor lists) live in lightweight `profiles/<vendor>/<codename>/` overlays and per-device DeviceTree targets — eliminating cross-device branch divergence.

---

## 2. Boot Chain, Dynamic Partitions & Tiered Storage

1. **Two-Stage `init_boot` -> `switch_root` Pipeline**:
   - First-stage PID1 (`early-bringup`) initializes pseudo-filesystems, exposes solderless early diagnostics (`misc` persistent ring buffer + ConfigFS `USB ACM`), parses AOSP `super` LP metadata to instantiate `dm-linear` logical block devices, loads essential early `.ko` closures, mounts the OpenHarmony rootfs on `/usr`, and executes `switch_root` into `/bin/init --second-stage`.
2. **Tiered Read-Only Storage & Filesystem Compatibility**:
   - System partitions use read-only **EROFS** (`LZ4`/`LZ4HC`). Hot shared libraries declared in `tier0-preload.txt` can be aligned on `64KB` physical boundaries via `UniOHOS/builder/fs-tools` so ARM64 MMU `PTE_CONT` entries coalesce 16x 4KB pages, reducing cold-start iTLB misses.
   - `/data` stays on native **F2FS**, bridged transparently to OpenHarmony storage APIs via lightweight kernel `HMFS` `ioctl` compatibility (`0xf5xx`) without requiring proprietary filesystem modules.

---

## 3. Dual-Engine Graphics & In-Process `TPIDR_EL0` GPU Bridge

Bridging graphics on ARM64 Linux/OpenHarmony faces a fundamental ABI clash: OpenHarmony userland links against **Musl libc**, whereas OEM Android GPU drivers link against **Bionic libc** and read thread-local storage directly via inline `mrs xN, tpidr_el0` at fixed Bionic TCB slot offsets.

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

- **Zero `TEXTREL` & ARMv9 Security Parity**: Trampoline code lives in immutable `.text` with `bti c` landing pads backed by `.data.rel.ro` jump tables, maintaining full ARMv9 BTI/PAC compatibility.
- **Zero-Copy Buffer Transport**: Both display composition (`composer_vdi` DRM/KMS Atomic) and GPU rendering exchange native `DMA-BUF` handles and `sync_file` fences directly in-process with zero framebuffer copying.
- **Seamless Open-Source Fallback**: When running Approach A pure open-source builds or when vendor libraries are absent/disabled, the router transparently falls back to open-source Mesa (`PanVK` / `Turnip`).

---

## 4. Isolated `Bionic Sidecar` & Typed Cross-Namespace IPC

Non-GPU vendor hardware stacks (VPU video codecs, NPU runtimes, multi-camera ISP pipelines, audio DSPs, and cellular RIL) require Android Bionic runtime conventions that should never pollute OpenHarmony's Musl userland:

- **Namespace & Filesystem Isolation**: `UniOHOS/core/sidecar-runtime` spawns a minimal isolated mount and linker namespace where vendor and calibration/modem partitions remain strictly `MS_RDONLY` (`ro,norecovery`).
- **Typed IPC & Zero-Copy FD Passing**: Services communicate with OpenHarmony HDI/VDI frontends over `SOCK_SEQPACKET` Unix domain sockets enforcing `SO_PEERCRED` identity verification and passing media/camera/audio `DMA-BUF` buffers zero-copy via `SCM_RIGHTS`.
- **Incremental Open-Source Replacement**: Because each subsystem sits behind an explicit IPC/VDI boundary, individual hardware subsystems can transition to native open-source drivers independently without restructuring the core OS.

---

## 5. Security Model, Container Runtime & Kernel ABI Hygiene

1. **Two-Stage `SELinux Enforcing` & `Fail-Closed` Security**:
   - Incremental `.cil` policy deltas maintain `neverallow == 0`. At boot, `enforcing-boot-guard` verifies critical labels (repairing unlabeled `el1/bundle` xattrs in-place when needed) before switching atomically to `Enforcing=1` at `BOOT_DONE`.
   - Biometric and hardware keystore VDIs enforce strict `Fail-Closed` semantics: unavailable hardware TEE paths always fail cleanly and never synthesize fake success tokens.
2. **`AnCo` Container Runtime**:
   - `UniOHOS/core/anco-engine` integrates `AnCo` container viewports directly via OpenHarmony `XComponent` and zero-copy `FUSE_PASSTHROUGH` storage, suspending background container cgroups (`cgroup.freeze`) on screen-off to eliminate idle drain.
3. **Event-Driven Power Management & Custom Out-of-Tree Kernel Modules**:
   - Background system daemons use `epoll` / `netlink` / `uevent` instead of polling loops to keep `s2idle` CPU usage minimal.
   - Optional GPL-2.0 custom out-of-tree `.ko` modules (such as render-priority schedulers or kernel IPC bridges) adhere strictly to GKI 6.x ABI invariants verified offline by `UniOHOS/gki-sdk`: zero symbol CRC drift (`EXTENDED_MODVERSIONS`), exact `.gnu.linkonce.this_module` size, and zero ARM64 GOT (`311/312`) relocations (`R_AARCH64_CALL26` direct resolution).
