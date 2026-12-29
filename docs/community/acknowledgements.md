---
title: Community & Acknowledgements
description: Open-source upstream acknowledgements, community channels, and optional voluntary sponsorship for PaeoniaOS.
---

# Community & Acknowledgements

PaeoniaOS is an independent, non-profit open-source porting project providing hardware adaptation layers, kernel verification tools, and graphical recovery for running HarmonyOS and OpenHarmony on non-native hardware, not a standalone operating system. It is unaffiliated with Huawei, HiSilicon, the OpenAtom Foundation, Xiaomi, Qualcomm, MediaTek, Apple, OPPO, Arm, or any device manufacturer.

## Open-Source Acknowledgements {#acknowledgements}

PaeoniaOS builds on and takes engineering inspiration from the upstream projects below. For the complete 5-category catalog of upstream specifications, kernel subsystems, vendor open sources, and peer porting projects, see [Upstream References](/community/references).

| Project | License | Role / Reference |
| :--- | :--- | :--- |
| [OpenHarmony](https://www.openharmony.cn/) ([GitCode](https://gitcode.com/openharmony)) | `Apache-2.0` | Core OS architecture, HDF/HDI/VDI contracts, Musl userland, and system services |
| [Linux Kernel](https://www.kernel.org/) ([Docs](https://docs.kernel.org/)) | `GPL-2.0-only` | Kernel subsystems, DRM/KMS, `DMA-BUF`, ConfigFS, EROFS/F2FS, and [`Linux-syscall-note`](https://spdx.org/licenses/Linux-syscall-note.html) UAPI |
| [AOSP](https://source.android.com/) & [GKI](https://source.android.com/docs/core/architecture/kernel/generic-kernel-image) | `Apache-2.0` / `GPL-2.0-only` | GKI 6.x kernel model, [`fastbootd`](https://source.android.com/docs/core/architecture/bootloader/fastbootd), [Binder IPC](https://source.android.com/docs/core/architecture/hidl/binder-ipc), and [Bionic](https://android.googlesource.com/platform/bionic/) reference |
| [AOSP `liblp` (Dynamic Partitions)](https://source.android.com/docs/core/ota/dynamic_partitions/implement) | `Apache-2.0` | Dynamic `super` partition metadata and logical partition layout specification |
| [Mesa 3D](https://www.mesa3d.org/) ([GitLab](https://gitlab.freedesktop.org/mesa/mesa)) | `MIT` | Open-source Vulkan/OpenGL drivers (`PanVK`, `Turnip`, `Freedreno`, `PowerVR`, `Venus`, `Zink`) for **Route A (Pure OSS)** |
| [`libhybris`](https://github.com/libhybris/libhybris) | `Apache-2.0` | Design reference for bridging Bionic hardware libraries across C runtimes |
| [LVGL](https://github.com/lvgl/lvgl) (`v9.2`) | `MIT` | Embedded UI engine used in `PaeoniaOS/recovery` |
| [Google Noto Sans](https://github.com/notofonts/latin-greek-cyrillic) | `SIL OFL 1.1` | Typeface used offline to generate SDF wordmark assets in `recovery` and `paeonia-bootanim` |
| [`erofs-utils`](https://git.kernel.org/pub/scm/linux/kernel/git/xiang/erofs-utils.git) | `GPL-2.0-or-later` / `Apache-2.0` | Read-only EROFS image creation and verification tooling |
| [`f2fs-tools`](https://git.kernel.org/pub/scm/linux/kernel/git/jaegeuk/f2fs-tools.git) | `GPL-2.0-only` / `LGPL-2.1` | F2FS userdata formatting and filesystem check tooling |
| [LLVM / Clang](https://llvm.org/) | `Apache-2.0 WITH LLVM-exception` | C/C++ compiler, LLD linker, and ASan/UBSan/TSan host verification toolchain |
| [Google `repo`](https://gerrit.googlesource.com/git-repo) | `Apache-2.0` | Multi-repository manifest synchronization tool (`manifests/default.xml`) |
| [`edk2-msm` (Renegade Project)](https://github.com/edk2-porting/edk2-msm) | `BSD-2-Clause-Patent` | UEFI bootloader reference for Qualcomm mainline targets (e.g. `oppo/r11s`) |
| [`CroqueMr/libreelec-CB1`](https://github.com/CroqueMr/libreelec-CB1) | `GPL-2.0-or-later` | Dynamic HDR FEL reconstruction and RPU reference for the optional `cb1-hdr` plugin |
| [`ljlVink/haucet`](https://github.com/ljlVink/haucet) | `GPL-3.0-only` | Optional user-installed external read-only firmware unpacker invoked out-of-process only; never bundled or redistributed |
| [`flyqie/L410-HarmonyOS-Adaptations`](https://github.com/flyqie/L410-HarmonyOS-Adaptations) | Community | HiSilicon Kirin 9000C / PC OpenHarmony adaptation reference |
| [Waydroid](https://github.com/waydroid/waydroid) | `GPL-3.0-only` | Reference for Linux-namespace Android container integration |
| [Redroid](https://github.com/remote-android/redroid-doc) | `Apache-2.0` | Reference for headless container-based Android runtime architecture |
| `Lepton` | Community | Container runtime architecture reference explored alongside Android container tooling |
| [OpenHarmony `developtools_hapsigner`](https://gitcode.com/openharmony/developtools_hapsigner) & `hapsigner-rs` | `Apache-2.0` / `MIT` | OpenHarmony HAP package signing specification and Rust signing reference |
| `AnyHarmonyOS` & `AnyHarmonyOSNext` | Community | Early community explorations in non-invasive multi-stage boot and compatibility layers |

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
