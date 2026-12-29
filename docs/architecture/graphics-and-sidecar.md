# Dual-Engine Graphics Bridge & Isolated Bionic Sidecar

On ARM64 devices, HarmonyOS and OpenHarmony userland links against Musl libc, while Android BSP GPU and HAL binaries link against Bionic libc. PaeoniaOS handles the two workloads differently: an in-process GPU cross-ABI bridge (`TPIDR_EL0` dual-TLS switch) for graphics calls, and a separate mount/linker namespace (`Bionic Sidecar`) for non-GPU hardware services.

<img class="vp-diagram-light" src="/diagrams/core-runtime-stack-light.svg" alt="PaeoniaOS Core Runtime Stack (Light)" />
<img class="vp-diagram-dark" src="/diagrams/core-runtime-stack-dark.svg" alt="PaeoniaOS Core Runtime Stack (Dark)" />

## Dual-Engine Graphics & In-Process `TPIDR_EL0` GPU Bridge

<ArchitectureDiagram diagram="gpu-bridge" />

### ARM64 Musl vs Bionic TLS Conflict

ARM64 Bionic GPU drivers (EGL, GLES, Vulkan) inline `mrs xN, tpidr_el0` to read thread-local storage directly from fixed Bionic Thread Control Block (TCB) offsets. Calling a vendor GPU symbol directly from an OpenHarmony Musl thread reads the wrong struct layout and crashes immediately.

### How `PaeoniaOS/core/hybris-bridge` Resolves It

- Under **Route A (Pure OSS)** or when local vendor GPU libraries are absent or disabled, the router selects open-source Mesa 3D via [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos), covering `Turnip`, `Freedreno FD5xx`, `PowerVR` (`pvr` + Zink), `PanVK`, and `Venus` on ARM64 (plus `RADV`, `ANV`, `Iris`, and `llvmpipe` on x86_64/PC).
- Under **Route B (Local BYOF)**, when vendor GPU libraries exist on read-only `/vendor`, calls pass through the static ARM64 GPU cross-ABI bridge (`TPIDR_EL0` dual-TLS switch).
- Bridge stubs live in immutable `.text` with ARMv9 `bti c` landing pads and store target pointers in `.data.rel.ro` (zero `TEXTREL`, PAC/BTI compatible). At each call boundary, the stub saves the thread's Musl `TPIDR_EL0`, swaps to a lazily initialized per-thread Bionic TCB, executes the vendor GPU symbol in-process, and restores Musl `TPIDR_EL0` on return.
- Both Mesa and bridged backends export Linux `DMA-BUF` handles and `sync_file` fences directly to `composer_vdi` and `buffer_vdi` (DRM/KMS atomic modesetting) without framebuffer copies.

## Isolated `Bionic Sidecar` & Cross-Namespace IPC

<ArchitectureDiagram diagram="sidecar-ipc" />

Non-GPU vendor hardware stacks — video codecs (`VPU`), neural accelerators (`NPU`), multi-camera `ISP` pipelines, audio DSPs, and cellular `RIL` — rely on Android Bionic conventions and stay isolated from the OpenHarmony Musl root filesystem.

- `PaeoniaOS/core/sidecar-runtime` starts a minimal Bionic mount and linker namespace where `/vendor` and `/odm` stay `MS_RDONLY` and modem/calibration partitions stay `ro,norecovery`.
- OpenHarmony HDI/VDI frontends talk to Sidecar backends over `SOCK_SEQPACKET` Unix sockets (preserving message boundaries), authenticate callers with `SO_PEERCRED`, and pass video/camera/audio `DMA-BUF` descriptors zero-copy via `SCM_RIGHTS`.
- Because each hardware service sits behind an IPC or VDI contract, individual subsystems can migrate to open-source drivers independently. On Xiaomi `XRING O1`, the companion `K/U/F` repos provide kernel modules (`xiaomi-xring-o1-kernel-modules`, `GPL-2.0-only`), OS-neutral userspace drivers (`xiaomi-xring-o1-user-drivers`: `open-batterysecret`, `vpu-stateless`, `npu-nnrt`, `npu-timvx-aot`, `camera-cdi`, and IPC-isolated `modem-gpl2`), firmware validators (`xiaomi-xring-o1-firmware`), and pure-text DeviceTree (`xiaomi-dijun-devicetree`).

## Android Container Runtime Tracks (`PaeoniaOS/core/android-container`)

| Phase | Runtime Track | Architecture & Boundary |
| :--- | :--- | :--- |
| Phase 1 (Near-Term) | Compatible Donor Android Container Runtime (`container-legacy`, `hmos-donor` only) | Zero-copy `XComponent` viewport composition, `FUSE_PASSTHROUGH` storage, `cgroup.freeze` standby suspension; zero root, no anti-detection patches, `SELinux Enforcing=1`. |
| Phase 2 (Long-Term OSS) | `Waydroid 1.6.3` / `Lepton` / `Redroid` (`container-oss` reserved slot) | Targets `ohos-oss` behind the same viewport, storage, and freeze boundary, paired with MIT-licensed `hapsigner-rs` signing tooling. |
