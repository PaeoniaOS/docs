# Community & Acknowledgements

## 1. Community Channels {#community-channels}

Connect with maintainers, share bring-up logs, or propose a new device port:

| Channel | Link / ID | Best Used For |
| :--- | :--- | :--- |
| **GitHub Discussions** | [`PaeoniaOS/.github/discussions`](https://github.com/PaeoniaOS/.github/discussions) | Architecture design proposals, Q&A, and cross-silicon coordination |
| **New Device / Silicon Intake** | [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) | Proposing a new device manifest or requesting `PaeoniaOS-Devices` repositories |
| **QQ Group** | `913205784` | Chinese-speaking developer exchange and hardware bring-up troubleshooting |
| **Security & IP Notices** | [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new) | Private vulnerability reports and rightsholder inquiries |

## 2. Voluntary Open-Source Sponsorship {#sponsorship}

PaeoniaOS is maintained as an independent, non-profit open-source project. If these documentation guides, verification tools, or porting frameworks help your work, you may optionally support ongoing open-source research and testing infrastructure via the maintainer's public profile ([`github.com/Hi-Jiajun`](https://github.com/Hi-Jiajun)).

- **Strictly Voluntary & Non-Transactional**: Sponsorship supports open-source R&D, CI maintenance, and hardware test infrastructure only. It is **never** a commercial transaction and grants zero entitlement to closed-source firmware, commercial images, or restricted packages.
- **Equal Public Access**: All public source code, documentation, and verification tooling remain freely available under their respective OSI licenses regardless of sponsorship.

## 3. Open-Source Acknowledgements

PaeoniaOS uses and acknowledges the following open-source projects and community efforts:

- **OpenHarmony Project** (`Apache-2.0`) — core OS architecture, HDF/HDI/VDI specifications, Musl userland, and system service contracts.
- **Linux Kernel & Android Open Source Project (AOSP)** (`GPL-2.0-only` / `Apache-2.0`) — kernel subsystems, DRM/KMS, `DMA-BUF`, ConfigFS, `liblp`, and `Linux-syscall-note` UAPI contracts.
- **Mesa 3D (`PanVK` / `Panfrost` / `Turnip` / `Zink` / `RADV` / `ANV`)** (`MIT`) — open-source Vulkan and OpenGL graphics drivers enabling pure open-source Approach A graphical bring-up and fallback.
- **`libhybris`** (`Apache-2.0`) — foundational design inspiration for bridging Bionic libraries across C runtimes.
- **LVGL (`v9.2.2`)** (`MIT`) — embedded graphics library used by the cross-silicon UI inside `PaeoniaOS/recovery`.
- **`CroqueMr/libreelec-CB1`** (`GPL-2.0-or-later`) — upstream dynamic HDR FEL reconstruction and RPU reference used by the optional `cb1-hdr` plugin in `PaeoniaOS/plugin`.
- **Noto Sans (`SIL OFL 1.1`)** — open-source typeface used to reproducibly generate the precomputed Euclidean SDF wordmark data in `PaeoniaOS/recovery`.
- **`ljlVink/haucet`** (`GPL-3.0-only`, [`github.com/ljlVink/haucet`](https://github.com/ljlVink/haucet)) — acknowledged as an independent, optional, user-installed external read-only firmware unpacker (`online`/`unpack`/`partition-info`/`oeminfo`/`entropy` only; never embedded, redistributed, or relicensed by PaeoniaOS).
- **`Waydroid 1.6.3` / `Lepton` / `Redroid` & `hapsigner-rs` (`MIT`)** — Phase-2 open-source Android container and signing toolchain references.
- **`AnyHarmonyOS` & `AnyHarmonyOSNext`** — early community porting explorations in non-invasive multi-stage boot and compatibility layers.

::: info Positioning & Non-Affiliation Reminder
**PaeoniaOS** is not a standalone operating system or distribution; it is an independent, non-profit open-source porting project providing adaptation layers and tooling for running HarmonyOS & OpenHarmony on non-native hardware. It is not affiliated with, endorsed by, or sponsored by Huawei, HiSilicon, the OpenAtom Foundation, Xiaomi, Qualcomm, MediaTek, Arm, or any device manufacturer.
:::
