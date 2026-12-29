# Community & Acknowledgements

PaeoniaOS is an independent, non-profit open-source porting project providing hardware adaptation layers, kernel verification tools, and graphical recovery for running HarmonyOS and OpenHarmony on non-native hardware, not a standalone operating system. It is unaffiliated with Huawei, HiSilicon, the OpenAtom Foundation, Xiaomi, Qualcomm, MediaTek, Apple, OPPO, Arm, or any device manufacturer.

## Community Channels {#community-channels}

| Channel | Link / ID | Scope |
| :--- | :--- | :--- |
| GitHub Discussions | [`PaeoniaOS/PaeoniaOS/discussions`](https://github.com/PaeoniaOS/PaeoniaOS/discussions) | Architecture proposals, Q&A, cross-silicon coordination |
| New Device / Silicon Intake | [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) | New device manifests or `PaeoniaOS-Devices` `2+2` repo requests |
| QQ Group | `913205784` | Chinese-speaking developer exchange and hardware bring-up troubleshooting |
| Security & IP Notices | [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new) | Private vulnerability reports and rightsholder inquiries |

## Voluntary Sponsorship {#sponsorship}

Optional personal sponsorship is accepted via the maintainer's public profile ([`github.com/Hi-Jiajun/Hi-Jiajun`](https://github.com/Hi-Jiajun/Hi-Jiajun)) to support open-source development, CI maintenance, and hardware test infrastructure.

Sponsorship is voluntary and non-transactional. It grants no entitlement to closed-source firmware, commercial images, or restricted packages, and all public source code, documentation, and verification tools remain freely available under their respective OSI licenses.

## Open-Source Acknowledgements

| Project | License | Role / Reference |
| :--- | :--- | :--- |
| OpenHarmony | `Apache-2.0` | Core OS architecture, HDF/HDI/VDI interfaces, Musl userland, system service contracts |
| Linux Kernel & AOSP | `GPL-2.0-only` / `Apache-2.0` | Kernel subsystems, DRM/KMS, `DMA-BUF`, ConfigFS, `liblp`, `Linux-syscall-note` UAPI |
| Mesa 3D (`PanVK`, `Panfrost`, `Turnip`, `Freedreno`, `PowerVR`, `Venus`, `Zink`, `RADV`, `ANV`) | `MIT` | Open-source Vulkan and OpenGL drivers for **Route A (Pure OSS)** bring-up and fallback (`PaeoniaOS/mesa-ohos`) |
| `libhybris` | `Apache-2.0` | Design reference for bridging Bionic libraries across C runtimes |
| LVGL (`v9.2.2`) | `MIT` | Embedded graphics engine used by `PaeoniaOS/recovery` |
| `CroqueMr/libreelec-CB1` | `GPL-2.0-or-later` | Dynamic HDR FEL reconstruction and RPU reference for the optional `cb1-hdr` plugin in `PaeoniaOS/plugin` |
| Noto Sans | `SIL OFL 1.1` | Typeface used to generate precomputed Euclidean SDF wordmark data in `PaeoniaOS/recovery` and `paeonia-bootanim` |
| [`ljlVink/haucet`](https://github.com/ljlVink/haucet) | `GPL-3.0-only` | Optional, user-installed external read-only firmware unpacker (`online`, `unpack`, `partition-info`, `oeminfo`, `entropy` out-of-process only; never embedded, redistributed, or relicensed) |
| `Waydroid 1.6.3` / `Lepton` / `Redroid` & `hapsigner-rs` | `MIT` (`hapsigner-rs`) | Phase-2 open-source Android container runtime and signing toolchain references |
| `AnyHarmonyOS` & `AnyHarmonyOSNext` | Community | Early porting explorations in non-invasive multi-stage boot and compatibility layers |
