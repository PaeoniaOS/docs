# Architecture Overview

**PaeoniaOS** is not a standalone operating system or distribution. It uses a modular, cross-platform porting architecture to run HarmonyOS & OpenHarmony userland on ARM64 and x86_64 devices while preserving strict license boundaries, avoiding proprietary binary hosting, and supporting both open-source drivers (Approach A) and local read-only firmware reuse (Approach B).

## 1. Layered System & Dual-Organization Boundary

<ArchitectureDiagram diagram="layered-stack" />

### Why Two Organizations and Four Layers?

1. **Cross-Silicon Core (`PaeoniaOS/core`, `recovery`, `builder`, `gki-sdk`, `uniodeck`, `devices`)**:
   - Houses silicon-independent C/C++/ArkTS runtime code, graphical recovery core, build schema, GKI verification tools, and host device testing/forensic automation (`PaeoniaOS/uniodeck`).
   - Device repositories never copy files from `PaeoniaOS/*`; they declare minimum compatibility versions (`compatibility.core_min_version`, `builder_min_version`) in `device.yaml`.
2. **Per-Silicon Hardware Adaptation (`PaeoniaOS-Devices/<vendor>-<soc>-bsp`, `Apache-2.0`)**:
   - Shared silicon adapters live once under `common/` (`display-vdi`, `gpu-hdr-opencl`, `vpu-bridge`, `npu-bridge`, `camera-daemon`, `ril-bridge`, `audio-bt-dac`, `power-typec`, `peripherals`, `security-fingerprint`, `perf-standby`, `recovery-platform`).
   - Board-level differences (panel geometry, speaker amps, modem presence, sensor lists) live under `profiles/<vendor>/<codename>/` on `main` without per-device Git forks.
3. **Linux Kernel UAPI Boundary (`Linux-syscall-note`)**:
   - All userland components (`Apache-2.0` / `MIT`) interact with the Linux kernel (`GPL-2.0-only`) strictly through standard kernel UAPI interfaces (`ioctl`, DRM/KMS, `DMA-BUF`, `sysfs`, `procfs`, `netlink`).
4. **Pure-Source Kernel & DeviceTree (`PaeoniaOS-Devices/<vendor>-<soc>-kernel`, `GPL-2.0-only`)**:
   - Stores only OpenHarmony / HarmonyOS kernel patches, incremental pure-text `.dts`/`.dtsi`/`.asl` overlays, defconfig fragments, and open-source out-of-tree `.ko` C sources, complemented by OS-neutral silicon `K/U/F` companion repositories (`Hi-Jiajun/xiaomi-xring-o1-*` and `xiaomi-dijun-devicetree` for `XRING O1`).
5. **Optional Multi-License Plugins (`PaeoniaOS/plugin`)**:
   - Independent feature plugins with copyleft or mixed upstream licenses (such as `cb1-hdr` under `GPL-2.0-or-later`) live under `plugins/<id>/` via repository-level mere aggregation (`GPLv2 Section 2`), without statically linking into `PaeoniaOS/core` or `*-bsp`.

## 2. Subsystem Architecture

| Topic | Key Components Covered | Page |
| :--- | :--- | :--- |
| **Boot Chain & Storage** | Stage-1 3-way router (`early-bringup` / recovery / off-mode charger), `misc+0x1000`, `usb-udc-guard`, dual-slot flash barrier, `super`/`dm-linear`, `switch_root`, unified 16-worker EROFS, F2FS `HMFS ioctl` | [Boot Chain & Storage](/architecture/boot-and-storage) |
| **Graphics & Sidecar** | ARM64 `TPIDR_EL0` static `bti c` GPU bridge, Mesa `PanVK`/`Turnip` fallback, `composer_vdi`/`buffer_vdi`, isolated `Bionic Sidecar` IPC, `Android Container` native integration, silicon `K/U/F` OSS replacement path | [Graphics Bridge & Sidecar](/architecture/graphics-and-sidecar) |
| **Security & Standby Power** | Verified Day-0 `SELinux Enforcing=1` (`dijun`), `neverallow == 0`, hardware `Fail-Closed`, `epoll`/`netlink` daemons, `cgroup.freeze`, deep sleep | [Security, SELinux & Standby](/architecture/security-and-power) |
| **Recovery & Plugins** | Split cross-silicon `PaeoniaOS/recovery` (20 pure-C11 modules: LVGL v9.2, `rec_charger`, `rec_boot_ctrl`, `rec_log_export`, `paeonia_vec_raster`) vs `recovery-platform`, external `f2fs-tools`, `PaeoniaOS/plugin` license boundaries | [Recovery & Plugin Isolation](/architecture/recovery-and-plugins) |
| **Open-Silicon K/U/F Tracks** | OS-neutral silicon replacement stack: K-track kernel modules, U-track userspace drivers (IPC-isolated `modem-gpl2/`), F-track zero-blob firmware (`F-1`/`F-2`/`F-3`), and DeviceTree layers | [Open-Silicon K/U/F Tracks](/architecture/open-silicon-tracks) |
| **Host Testing & Forensics** | `PaeoniaOS/uniodeck` **`v2.0.0`** dual-profile (`offline-simulation-v2` / `live-dev-v2`), Tauri v2 desktop app, `/proc/locks` flock `LeaseGate`, 13-variant lifecycle FSM, 60s GOP ring, 13 MCP tools, 13 CLI commands, 33 golden vectors, SQLite WAL diff | [UnioDeck Device Workbench](/tools/uniodeck) |

## 3. Reference Validation Scope

Current real-hardware verification across the full stack has been conducted primarily on **Xiaomi 15S Pro (`dijun` / Xiaomi `XRING O1`, Stage 3 with Day-0 `SELinux Enforcing=1` verified)**, paired with the K/U/F three tracks plus the independent DeviceTree repository (4 companion repositories in total) and automated regression checks in [`PaeoniaOS/uniodeck`](/tools/uniodeck), while **Huawei Qingyun L420x (`qingyun-l420x` / HiSilicon `Kirin 9000C`, Stage 1)** is bootstrapped as the first PC/laptop target. Cross-device generalization PRs and additional SoC test reports are tracked in [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) and [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices).
