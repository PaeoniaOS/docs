# Dual-Engine Graphics Bridge & Isolated Bionic Sidecar

On modern ARM64 hardware, OpenHarmony userland links against **Musl libc**, whereas vendor GPU and hardware HAL libraries from Android BSPs link against **Bionic libc**. UniOHOS solves these two cases with separate, cleanly isolated mechanisms: **in-process dual-TLS bridging** for latency-critical graphics, and an **isolated mount/linker namespace Sidecar** for non-GPU hardware services.

## 1. Dual-Engine Graphics & In-Process `TPIDR_EL0` GPU Bridge

<ArchitectureDiagram diagram="gpu-bridge" />

### The ARM64 Musl vs Bionic TLS Conflict

ARM64 Bionic GPU drivers (EGL, GLES, Vulkan) inline `mrs xN, tpidr_el0` instructions to read thread-local storage directly from fixed Bionic Thread Control Block (TCB) slot offsets. Invoking a vendor GPU symbol directly from an OpenHarmony Musl thread immediately reads the wrong memory layout and crashes.

### How `UniOHOS/core/hybris-bridge` Resolves It

1. **Dual-Engine Router**:
   - In **Approach A** (pure open-source OpenHarmony) or when vendor GPU libraries are absent/disabled, the router selects open-source **Mesa 3D** (`PanVK` / `Panfrost` for Arm Mali/Immortalis, `Turnip` / `Zink` for Qualcomm Adreno, `RADV` / `ANV` / `Iris` / `llvmpipe` on x86_64/PC).
   - In **Approach B** when local vendor GPU libraries are present on read-only `/vendor`, the router dispatches through static ARM64 dual-TLS trampolines.
2. **Static ARM64 `bti c` Trampolines (Zero `TEXTREL`)**:
   - Trampoline entry points live in immutable `.text` with ARMv9 `bti c` landing pads; target function pointers live in `.data.rel.ro`, ensuring **zero `TEXTREL`** and full **PAC/BTI** security compatibility.
   - On each call boundary, the trampoline saves the thread's Musl `TPIDR_EL0`, switches `TPIDR_EL0` to a lazily initialized per-thread Bionic TCB, executes the underlying GPU symbol in-process, and restores Musl `TPIDR_EL0` before returning.
3. **Zero-Copy Display Composition (`composer_vdi` & `buffer_vdi`)**:
   - Both Mesa and bridged GPU backends allocate and pass native Linux **`DMA-BUF`** handles and **`sync_file`** fences directly to `composer_vdi` (DRM/KMS Atomic Modesetting) with zero framebuffer copies.

## 2. Isolated `Bionic Sidecar` & Typed Cross-Namespace IPC

<ArchitectureDiagram diagram="sidecar-ipc" />

Non-GPU vendor hardware stacks — video codecs (`VPU`), neural accelerators (`NPU`), multi-camera `ISP` pipelines, audio DSPs, and cellular `RIL` — expect Android Bionic runtime conventions that must never pollute OpenHarmony's Musl root filesystem.

- **Mount & Linker Namespace Isolation (`UniOHOS/core/sidecar-runtime`)**:
  - Launches a dedicated minimal Bionic mount and linker namespace where `/vendor` and `/odm` stay strictly **`MS_RDONLY`** and modem/calibration partitions remain **`ro,norecovery`**.
- **Typed IPC & Zero-Copy FD Passing**:
  - OpenHarmony HDI/VDI frontends communicate with Sidecar backends over **`SOCK_SEQPACKET`** Unix domain sockets (preserving message boundaries), authenticated via **`SO_PEERCRED`**, and transferring video/camera/audio `DMA-BUF` descriptors zero-copy over **`SCM_RIGHTS`**.
- **Incremental Open-Source Replacement**:
  - Because every subsystem sits behind an explicit IPC or VDI interface, any single subsystem (for example audio, VPU, or camera) can transition to a native open-source implementation independently without disturbing the rest of the system.

## 3. `AnCo` Container Engine (`UniOHOS/core/anco-engine`)

For workloads needing an Android compatibility container alongside OpenHarmony:

- Renders container surfaces into OpenHarmony **`XComponent`** viewports with zero-copy buffer handoff.
- Uses kernel **`FUSE_PASSTHROUGH`** for native-speed shared file I/O.
- Suspends idle background container cgroups on screen-off via **`cgroup.freeze`** so standby wakeups remain minimal.
