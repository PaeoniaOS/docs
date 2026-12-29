---
title: Acknowledgements & Community Channels
description: Open-source upstream acknowledgements, community discussion channels, and voluntary sponsorship notice for PaeoniaOS.
---

# Acknowledgements & Community Channels

For legal scope and non-affiliation rules, see [Compliance & BYOF Policy](/legal/compliance).

## Open-Source Acknowledgements {#acknowledgements}

Full 52-link upstream catalog lives in [Upstream References](/community/references).

| Project | License | Role |
| :--- | :--- | :--- |
| [OpenHarmony][ohos] | `Apache-2.0` | Core OS, HDF/HDI/VDI, Musl userland |
| [Linux Kernel][linux] | `GPL-2.0-only` | DRM/KMS, DMA-BUF, EROFS/F2FS, UAPI |
| [AOSP][aosp] & [GKI][gki] | `Apache-2.0` / `GPL-2.0` | GKI 6.x, `fastbootd`, Binder, Bionic |
| [AOSP `liblp`][liblp] | `Apache-2.0` | Dynamic `super` partition metadata |
| [Mesa 3D][mesa] | `MIT` | Open Vulkan/OpenGL (`PanVK`/`Turnip`/`pvr`) |
| [`libhybris`][hybris] | `Apache-2.0` | Cross-libc Bionic bridge design |
| [LVGL][lvgl] (`v9.2`) | `MIT` | `PaeoniaOS/recovery` GUI engine |
| [Noto Sans][noto] | `SIL OFL 1.1` | Offline SDF wordmark font source |
| [`erofs-utils`][erofs] | `GPL-2.0+` / `Apache-2.0` | Read-only EROFS packing & check |
| [`f2fs-tools`][f2fs] | `GPL-2.0` / `LGPL-2.1` | F2FS formatting & repair tools |
| [LLVM / Clang][llvm] | `Apache-2.0-LLVM` | Compiler, LLD & host sanitizers |
| [Google `repo`][repo] | `Apache-2.0` | Multi-repo manifest sync |
| [`edk2-msm`][edk2] | `BSD-2-Clause-Patent` | Qualcomm mainline UEFI reference |
| [`libreelec-CB1`][cb1] | `GPL-2.0-or-later` | Optional `cb1-hdr` plugin reference |
| [`ljlVink/haucet`][haucet] | `GPL-3.0-only` | External optional read-only unpacker |
| [`L410-Adaptations`][l410] | Community | Kirin 9000C PC adaptation reference |
| [Waydroid][waydroid] | `GPL-3.0-only` | Namespace Android container ref |
| [Redroid][redroid] | `Apache-2.0` | Containerized Android runtime ref |
| `Lepton` | Community | Parallel Android container reference |
| [`hapsigner`][hapsign] & `hapsigner-rs` | `Apache-2.0` / `MIT` | OpenHarmony HAP signing tooling |
| `AnyHarmonyOS` / `Next` | Community | Early multi-stage boot research |

## Community Channels {#community-channels}

| Channel | Link / ID | Purpose |
| :--- | :--- | :--- |
| GitHub Discussions | [`PaeoniaOS/discussions`][disc] | Architecture Q&A & collaboration |
| Device / SoC Intake | [`PaeoniaOS/.github/issues`][issues] | New device or silicon requests |
| QQ Group | `913205784` | Chinese developer discussion |
| Security & IP | [Private Advisory][sec] | Vulnerability & IP reports |

## Voluntary Sponsorship {#sponsorship}

Voluntary donations to support hardware testing and CI maintenance can be made via the maintainer's public profile ([`Hi-Jiajun`][sponsor]). Sponsorship is strictly non-transactional and never unlocks proprietary firmware, commercial images, or private packages.

[ohos]: https://www.openharmony.cn/
[linux]: https://www.kernel.org/
[aosp]: https://source.android.com/
[gki]: https://source.android.com/docs/core/architecture/kernel/generic-kernel-image
[liblp]: https://source.android.com/docs/core/ota/dynamic_partitions/implement
[mesa]: https://www.mesa3d.org/
[hybris]: https://github.com/libhybris/libhybris
[lvgl]: https://github.com/lvgl/lvgl
[noto]: https://github.com/notofonts/latin-greek-cyrillic
[erofs]: https://git.kernel.org/pub/scm/linux/kernel/git/xiang/erofs-utils.git
[f2fs]: https://git.kernel.org/pub/scm/linux/kernel/git/jaegeuk/f2fs-tools.git
[llvm]: https://llvm.org/
[repo]: https://gerrit.googlesource.com/git-repo
[edk2]: https://github.com/edk2-porting/edk2-msm
[cb1]: https://github.com/CroqueMr/libreelec-CB1
[haucet]: https://github.com/ljlVink/haucet
[l410]: https://github.com/flyqie/L410-HarmonyOS-Adaptations
[waydroid]: https://github.com/waydroid/waydroid
[redroid]: https://github.com/remote-android/redroid-doc
[hapsign]: https://gitcode.com/openharmony/developtools_hapsigner
[disc]: https://github.com/PaeoniaOS/PaeoniaOS/discussions
[issues]: https://github.com/PaeoniaOS/.github/issues
[sec]: https://github.com/PaeoniaOS/.github/security/advisories/new
[sponsor]: https://github.com/Hi-Jiajun/Hi-Jiajun
