# Architecture Overview

PaeoniaOS is a porting layer, not a standalone operating system or distribution. It runs HarmonyOS and OpenHarmony userland on ARM64 and x86_64 hardware across strict license boundaries, with zero proprietary binary hosting, supporting both **Route A (Pure OSS)** and **Route B (Local BYOF)** local read-only firmware reuse.

## Ecosystem Repository Map

<img class="vp-diagram-light" src="/diagrams/ecosystem-map-light.svg" alt="PaeoniaOS 22-Repository Ecosystem Map (Light)" />
<img class="vp-diagram-dark" src="/diagrams/ecosystem-map-dark.svg" alt="PaeoniaOS 22-Repository Ecosystem Map (Dark)" />

## Layered Stack and Organization Boundary

<ArchitectureDiagram diagram="layered-stack" />

Public development spans 22 active repositories: 11 under `PaeoniaOS`, 5 under `PaeoniaOS-Devices`, and 6 OS-neutral silicon/companion repositories under `Hi-Jiajun`. Separating the core runtime from per-silicon hardware code keeps `Apache-2.0` userland isolated from `GPL-2.0-only` kernel sources and lets multiple boards share one SoC adaptation layer.

### Cross-Silicon Core and Shared Stacks (`PaeoniaOS/*`, 11 public repos)

- `PaeoniaOS/PaeoniaOS` serves as the top-level entry repository; `.github` and `docs` hold org policies, hygiene CI, and documentation.
- `core`, `recovery`, `builder`, `gki-sdk`, and `devices` contain silicon-independent C/C++/ArkTS runtime components, the graphical recovery environment (`PaeoniaOS Recovery`), build schemas, GKI ABI/KMI gates, and device manifests. Device repos never copy files from `PaeoniaOS/*`; they pin minimum versions (`compatibility.core_min_version`, `builder_min_version`) in `device.yaml`.
- `mesa-ohos` maintains OpenHarmony-targeted Mesa 3D graphics drivers covering `Turnip`, `Freedreno FD5xx`, `PowerVR` (`pvr` + Zink), `PanVK`, and `Venus`.
- `ohos-kernel-drivers` (`GPL-2.0-only`) provides shared OpenHarmony kernel subsystems (`accesstokenid`, `ashmem`, `ion-compat`) and multi-LTS Kconfig fragments.
- `plugin` isolates optional copyleft or mixed-license extensions (such as `cb1-hdr` under `GPL-2.0-or-later`) per plugin directory under `plugins/<id>/` (no static linking into `core` or `*-bsp`, per `GPLv2 Section 2`).

### Per-Silicon Adaptation and Kernel (`PaeoniaOS-Devices/*`, 5 public repos)

`PaeoniaOS-Devices` follows a `2+2` repository layout: `<vendor>-<soc>-{bsp,kernel}` for shared silicon layers and `<brand>-<codename>-{overlay,firmware}` for board-specific layers, plus the cross-generation Qualcomm pool `qualcomm-common`. The organization tracks 9 SoC families and 13 active devices, with `.github`, `xiaomi-xring-o1-{bsp,kernel}`, and `hisilicon-charlotte-{bsp,kernel}` published publicly.

- Userland hardware adapters (`<vendor>-<soc>-bsp`, `Apache-2.0`) live once under `common/` across 12 subsystems: `display-vdi`, `gpu-hdr-opencl`, `vpu-bridge`, `npu-bridge`, `camera-daemon`, `ril-bridge`, `audio-bt-dac`, `power-typec`, `peripherals`, `security-fingerprint`, `perf-standby`, and `recovery-platform`. Board differences (panel geometry, speaker amps, modem presence, sensors) live under `profiles/<vendor>/<codename>/` on `main` without per-device branches.
- All userland code (`Apache-2.0` / `MIT`) crosses into the `GPL-2.0-only` kernel solely through Linux UAPI (`Linux-syscall-note`: `ioctl`, DRM/KMS, `DMA-BUF`, `sysfs`, `procfs`, `netlink`).
- Kernel repositories (`<vendor>-<soc>-kernel`, `GPL-2.0-only`) contain only OpenHarmony / HarmonyOS patch stacks, pure-text `.dts`/`.dtsi`/`.asl` overlays, defconfig fragments, and open-source out-of-tree `.ko` C sources.

### OS-Neutral Silicon Replacement (`Hi-Jiajun/*`, 6 public repos)

Six companion repositories (`xiaomi-xring-o1-kernel-modules`, `xiaomi-xring-o1-user-drivers`, `xiaomi-xring-o1-firmware`, `xiaomi-dijun-devicetree`, `mt6639-wifi7-dijun`, and `OmniSU`) publish OS-neutral silicon drivers, firmware validators, DeviceTree sources, and kernel policy tooling consumed by downstream ports.

## Subsystems

| Subsystem | Covered Components | Page |
| :--- | :--- | :--- |
| Boot Chain & Storage | Stage-1 3-way router (`early-bringup` / recovery / off-mode charger), `misc+0x1000`, `usb-udc-guard`, dual-slot flash barrier, `super`/`dm-linear`, `switch_root`, 16-worker EROFS, F2FS `HMFS ioctl` | [Boot Chain & Storage](/architecture/boot-and-storage) |
| Graphics & Sidecar | ARM64 `TPIDR_EL0` dual-TLS GPU cross-ABI bridge (`bti c`), `mesa-ohos` (`Turnip`/`FD5xx`/`PowerVR`/`PanVK`/`Venus`), `composer_vdi`/`buffer_vdi`, isolated `Bionic Sidecar` IPC, Android container runtime, `K/U/F` replacement path | [Graphics Bridge & Sidecar](/architecture/graphics-and-sidecar) |
| Security & Standby | Day-0 `SELinux Enforcing=1` (`dijun`), `neverallow == 0`, hardware `Fail-Closed`, `epoll`/`netlink` daemons, `cgroup.freeze`, deep sleep | [Security, SELinux & Standby](/architecture/security-and-power) |
| Recovery & Plugins | Split `PaeoniaOS/recovery` (20 C11 modules: LVGL v9.2, `rec_charger`, `rec_boot_ctrl`, `rec_log_export`, `paeonia_vec_raster`) vs `recovery-platform`, external `f2fs-tools`, `PaeoniaOS/plugin` license boundaries | [Recovery & Plugin Isolation](/architecture/recovery-and-plugins) |
| Open-Silicon K/U/F | OS-neutral silicon stack: K-track kernel modules, U-track userspace drivers (IPC-isolated `modem-gpl2/`), F-track zero-blob firmware (`F-1`/`F-2`/`F-3`), DeviceTree | [Open-Silicon K/U/F Tracks](/architecture/open-silicon-tracks) |

## Hardware Validation Scope

Full-stack bring-up is primarily verified on Xiaomi 15S Pro (`dijun` / Xiaomi `XRING O1`, Stage 3, Day-0 `SELinux Enforcing=1` verified), paired with the K/U/F tracks and `xiaomi-dijun-devicetree`. Huawei Qingyun L420x (`qingyun-l420x` / HiSilicon `Kirin 9000C`, Stage 1) publishes CPU/DRM live-frame bring-up on stock unmodified UOS `5.10.97` plus optional `ion_compat.c` (native OpenHarmony desktop blocked at `SA10`, `GPU/HVGR: Not started`). Cross-device generalization and additional SoC reports are tracked in [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) and [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices).
