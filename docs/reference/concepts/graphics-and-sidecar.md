---
title: Graphics Bridge & Bionic Sidecar Architecture
description: ARM64 TPIDR_EL0 dual-TLS GPU cross-ABI bridge, Mesa 3D fallback router, 24-byte DJSC SOCK_SEQPACKET Sidecar IPC wire layout, and Android container boundary.
---

# Graphics Bridge & Bionic Sidecar Architecture

This page defines how OpenHarmony Musl userspace invokes ARM64 Bionic GPU drivers and non-GPU Android HALs without ABI corruption or filesystem pollution. Input is a standard OpenHarmony EGL/Vulkan/HDI call; output is a zero-copy `DMA-BUF` / `sync_file` buffer or typed IPC response. This layer does not host vendor libraries and automatically falls back to open-source Mesa 3D when local vendor GPU libraries are absent.

<img class="vp-diagram-light" src="/diagrams/core-runtime-stack-light.svg" alt="PaeoniaOS core runtime stack (light)" />
<img class="vp-diagram-dark" src="/diagrams/core-runtime-stack-dark.svg" alt="PaeoniaOS core runtime stack (dark)" />

## Source & Symbol Anchors

| Responsibility | Repo & Path (`PaeoniaOS/core`) | Key Symbol |
| :--- | :--- | :--- |
| Dual-TLS TCB | `hybris-bridge/include/` `dijun_tcb.h` | `dijun_bionic_tcb_t` |
| `bti c` stubs | `hybris-bridge/src/loader/` `dijun_tcb_trampoline_aarch64.S` | `g_dijun_bionic_targets` |
| GPU router | `hybris-bridge/include/` `dijun_gpu_router.h` | `dijun_gpu_engine_t` |
| OHOS WSI | `hybris-bridge/include/` `dijun_ohos_wsi_bridge.h` | `dijun_ohos_surface_ops_t` |
| Sidecar IPC | `sidecar-runtime/include/` `dijun_sidecar_protocol.h` | `struct dijun_sc_hdr` |
| Mount guard | `sidecar-runtime/include/` `dijun_sidecar_mounts.h` | `dijun_is_ufs_baseband_part()` |

## GPU Cross-ABI Bridge (`TPIDR_EL0` Dual-TLS)

<ArchitectureDiagram diagram="gpu-bridge" />

ARM64 Bionic GPU drivers inline `mrs xN, tpidr_el0` and index fixed Bionic TCB slots (for example OpenGL TLS at `+0x18` and `+0x20`). Calling them directly on a Musl thread corrupts TLS and crashes immediately.

- **Route A / fallback**: Routes directly to open-source Mesa (`PanVK`, `Turnip`, `Freedreno`, `PowerVR`, `Venus`, `RADV`, `ANV`, `llvmpipe`).
- **Route B (local vendor GPU present)**: Routes through read-only `.text` ARM64 `bti c` trampolines paired with `.data.rel.ro` target tables (`TEXTREL = 0`, PAC/BTI clean). Each boundary crossing saves Musl `TPIDR_EL0`, switches to a lazily allocated `dijun_bionic_tcb_t`, calls the target, and restores Musl `TPIDR_EL0` on return (nested depth up to `DIJUN_TCB_MAX_DEPTH = 64`).

### `dijun_bionic_tcb_t` Key Offsets

| Offset | Field | Purpose |
| :--- | :--- | :--- |
| `+0x000..+0x07F` | `slots[16]` | Bionic fixed slots (`+0x18` GL, `+0x20` GL API, `+0x28` stack guard) |
| `+0x080`, `+0x088` | `musl_tp`, `bionic_tp` | Paired thread pointer anchors |
| `+0x090`, `+0x098` | `magic`, `depth` | `0x44494A554E544342` (`"DIJUNTCB"`) & nesting counter |
| `+0x0A0..+0x49F` | `ret_lr[64]`, `ret_tp[64]` | Re-entrant return link & TP stacks |
| `+0x4A0..+0x51F` | `mod_tls[16]` | Per-module `R_AARCH64_TLSDESC` TLS allocations |

Both Mesa and bridged backends hand zero-copy `DMA-BUF` FDs and `sync_file` fences straight to DRM/KMS `composer_vdi` / `buffer_vdi`.

## Isolated Bionic Sidecar & `DJSC` Wire Contract

<ArchitectureDiagram diagram="sidecar-ipc" />

Non-GPU vendor HALs (VPU, NPU, ISP, audio DSP, RIL, keystore) run inside a separate mount and linker namespace (`sidecar-runtime`) with `/vendor` and `/odm` mounted `MS_RDONLY` and baseband partitions enforced `ro,norecovery`.

Clients and workers communicate over `SOCK_SEQPACKET` Unix sockets (`SO_PEERCRED` peer check + `SCM_RIGHTS` up to `DIJUN_SC_MAX_FDS = 16` FDs per message) using a packed **24-byte** little-endian header (`struct dijun_sc_hdr`):

| Offset | Field | Type | Contract |
| :--- | :--- | :--- | :--- |
| `0x00..0x03` | `magic` | `uint32_t` | `0x444A5343` (`"DJSC"`) |
| `0x04..0x05` | `version` | `uint16_t` | `0x0001` |
| `0x06`, `0x07` | `subsys`, `msg_type` | `uint8_t` x2 | `CORE`..`CAM` (`0..6`); `REQ`/`RESP`/`ASYNC`/`CANCEL`/`PING` |
| `0x08..0x0B` | `opcode`, `fd_count` | `uint16_t` x2 | Method ID & exact `SCM_RIGHTS` FD count (`0..16`) |
| `0x0C..0x0F` | `req_id` | `uint32_t` | Monotonic request ID (`0` for async events) |
| `0x10..0x13` | `payload_len` | `uint32_t` | Payload bytes (`<= 65536`) |
| `0x14..0x17` | `status` | `int32_t` | `0` on `REQ`/OK, negative POSIX errno on error |

## Android Container Runtime Boundary

| Phase | Backend Slot | Boundary |
| :--- | :--- | :--- |
| Phase 1 (Donor top layer) | `container-legacy` | Zero-copy `XComponent`, `FUSE_PASSTHROUGH`, `cgroup.freeze`, zero root |
| Phase 2 (Open top layer) | `container-oss` | Reserved slot for Waydroid / Lepton / Redroid + MIT `hapsigner-rs` |

## Failure Isolation

| Symptom | First Check | Recovery Action |
| :--- | :--- | :--- |
| Immediate SIGSEGV in GPU init | `tombstone` (`tpidr_el0` / `bti`) | Verify `dijun_tcb_ensure_current()` or force Mesa fallback |
| Sidecar `ECONNREFUSED` / `EACCES` | `ls -ld /dev/unix/socket` | Check PID1 `chmod 0755` and `SO_PEERCRED` UID/SELinux label |
| `EBADMSG` on Sidecar IPC | `dijun_sc_hdr.magic` & `fd_count` | Match packed 24-byte header and `fd_count <= 16` |
| Frame tear or black screen | `dijun_fmt_ohos_to_drm_fourcc()` | Verify `DMA-BUF` stride alignment and `sync_file` fence wait |
