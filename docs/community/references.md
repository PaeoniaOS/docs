---
title: Upstream References (52 Verified Links)
description: Categorized directory of 52 HTTP-200 verified upstream OS, Linux kernel, AOSP/GKI, Mesa/graphics, toolchain, OEM kernel, and peer porting references.
---

# Upstream References

Categorized catalog of 52 verified upstream specifications, kernel subsystems, open graphics stacks, vendor kernel trees, and peer porting communities. Direct credits and channels live in [Acknowledgements & Channels](/community/acknowledgements#acknowledgements).

## 1. Core OS & Linux Kernel Subsystems

| Project / Spec | License | Scope |
| :--- | :--- | :--- |
| [OpenHarmony Portal][oh-home] | `Apache-2.0` | Upstream portal & overview |
| [OpenHarmony GitCode][oh-git] | `Apache-2.0` | Official source organization |
| [OpenHarmony Docs][oh-docs] | `CC-BY-4.0` / `Apache-2.0` | Subsystem & porting docs |
| [OpenHarmony `developtools_hdc`][oh-hdc] | `Apache-2.0` | `hdc` transport & sideload |
| [OpenHarmony `hapsigner`][oh-sign] | `Apache-2.0` | HAP signing specification |
| [OpenHarmony `kernel_linux_6.6`][oh-k66] | `GPL-2.0-only` | Upstream Linux 6.6 tree |
| [Linux Kernel Archives][k-org] | `GPL-2.0-only` | Official releases & LTS |
| [Linux Stable Git][k-stable] | `GPL-2.0-only` | Stable / LTS git history |
| [Linux Kernel Docs][k-docs] | `GPL-2.0-only` | Subsystem manuals |
| [Linux DRM/KMS Docs][k-drm] | `GPL-2.0-only` | Atomic display pipeline |
| [Linux DMA-BUF Docs][k-dmabuf] | `GPL-2.0-only` | Zero-copy buffer sharing |
| [Linux EROFS Docs][k-erofs] | `GPL-2.0-only` | Read-only EROFS format |
| [`erofs-utils` Upstream][erofs-u] | `GPL-2.0+` / `Apache-2.0` | `mkfs.erofs` & `fsck.erofs` |
| [Linux F2FS Docs][k-f2fs] | `GPL-2.0-only` | Flash filesystem & ioctls |
| [`f2fs-tools` Upstream][f2fs-u] | `GPL-2.0` / `LGPL-2.1` | `mkfs.f2fs` & `fsck.f2fs` |
| [Linux OverlayFS Docs][k-ovl] | `GPL-2.0-only` | Layered overlay mounts |
| [Linux ConfigFS Docs][k-cfgfs] | `GPL-2.0-only` | USB composite gadgets |
| [Linux KUnit Docs][k-kunit] | `GPL-2.0-only` | Kernel unit testing |
| [Linux ARM64 PAC/BTI][k-pac] | `GPL-2.0-only` | ARM64 pointer auth & BTI |
| [`Linux-syscall-note`][spdx-sys] | `Linux-syscall-note` | UAPI license boundary |

## 2. Android AOSP, GKI & Boot Storage

| Project / Spec | License | Scope |
| :--- | :--- | :--- |
| [Android Open Source Project][aosp] | `Apache-2.0` | Platform & HAL reference |
| [Android GKI Architecture][gki-arch] | `Apache-2.0` / `CC-BY-4.0` | KMI stability & vendor ABI |
| [Android GKI Releases][gki-rel] | `Apache-2.0` / `CC-BY-4.0` | Official GKI build tags |
| [AOSP `kernel/common`][aosp-k] | `GPL-2.0-only` | Android Common Kernel |
| [Android Dynamic Partitions][aosp-lp] | `Apache-2.0` | `super` & `liblp` geometry |
| [Android `fastbootd` Spec][aosp-fb] | `Apache-2.0` | Userland Fastboot flashing |
| [Android Verified Boot][aosp-avb] | `MIT` / `Apache-2.0` | `vbmeta` & boot verification |
| [Android Binder IPC][aosp-bind] | `Apache-2.0` | Binder IPC semantics |
| [Android Bionic libc][aosp-bio] | `BSD-3` / `Apache-2.0` | Bionic TLS (`TPIDR_EL0`) |
| [Android Cuttlefish][aosp-cf] | `Apache-2.0` | VirtIO virtual test reference |

## 3. Graphics Stack, UI & Fonts

| Project / Spec | License | Scope |
| :--- | :--- | :--- |
| [Mesa 3D Portal][mesa-home] | `MIT` | Open Vulkan & OpenGL stack |
| [Mesa 3D GitLab][mesa-git] | `MIT` | Upstream source & WSI |
| [Mesa Freedreno / Turnip][mesa-fd] | `MIT` | Qualcomm Adreno drivers |
| [Mesa Panfrost / PanVK][mesa-pan] | `MIT` | Arm Mali / Immortalis |
| [Mesa PowerVR][mesa-pvr] | `MIT` | Imagination PowerVR (`pvr`) |
| [Mesa Venus][mesa-ven] & [Zink][mesa-znk] | `MIT` | VirtIO Vulkan & GL-on-VK |
| [`virglrenderer`][virgl] | `MIT` | Venus host renderer |
| [Khronos Vulkan][vulkan] | `Apache-2.0` / Khronos | Vulkan API & ICD contract |
| [LVGL][lvgl] | `MIT` | Recovery GUI engine |
| [Google Noto Sans][noto] | `SIL OFL 1.1` | Offline SDF wordmark source |

## 4. Bridge, Containers, Security & Standards

| Project / Spec | License | Scope |
| :--- | :--- | :--- |
| [`libhybris`][hybris] | `Apache-2.0` | Cross-libc Bionic bridge |
| [`musl libc`][musl] | `MIT` | OpenHarmony userland libc |
| [Waydroid][waydroid] | `GPL-3.0-only` | Linux namespace container |
| [Redroid][redroid] | `Apache-2.0` | Headless Android container |
| [SELinux Project][selinux] | `GPL-2.0` / `LGPL-2.1` | MAC policy & `neverallow` |
| [KernelSU][ksu] | `GPL-2.0` / `GPL-3.0` | Kernel policy gate reference |
| [LLVM / Clang][llvm] | `Apache-2.0-LLVM` | Compiler & sanitizers |
| [Device Tree Spec][dtspec] | `Apache-2.0` | `.dts`/`.dtb`/`.dtbo` spec |
| [Google `repo`][repo] | `Apache-2.0` | Multi-repo manifest sync |
| [VitePress][vp] | `MIT` | Static documentation engine |
| [SPDX List][spdx] & [DCO 1.1][dco] | `CC0` / `DCO 1.1` | License IDs & sign-off |

## 5. OEM Kernel Trees & Peer Porting Projects

| Project / Org | License | Scope |
| :--- | :--- | :--- |
| [Xiaomi Kernel (MiCode)][micode] | `GPL-2.0-only` | Official Xiaomi kernels |
| [Huawei Open Source][hw-oss] | `GPL-2.0` etc. | Huawei consumer sources |
| [`edk2-msm`][edk2-msm] | `BSD-2-Clause-Patent` | Qualcomm mainline UEFI |
| [`CroqueMr/libreelec-CB1`][cb1] | `GPL-2.0-or-later` | Dynamic HDR reference |
| [`ljlVink/haucet`][haucet] | `GPL-3.0-only` | Optional external unpacker |
| [`flyqie/L410-Adaptations`][l410] | Community | Kirin 9000C PC OHOS port |
| [UniXNU][unixnu] | Open source | Multi-device port & docs |
| [Asahi Linux][asahi] | Open source | Apple silicon matrix & refs |
| [`hakios-xnu-kernel`][hakios] | Open source | Tiered evidence standard |
| [postmarketOS][pmos] | Open source | Mobile mainline community |
| [LineageOS][los] | Open source | Device lifecycle charter |

[oh-home]: https://www.openharmony.cn/
[oh-git]: https://gitcode.com/openharmony
[oh-docs]: https://gitcode.com/openharmony/docs
[oh-hdc]: https://gitcode.com/openharmony/developtools_hdc
[oh-sign]: https://gitcode.com/openharmony/developtools_hapsigner
[oh-k66]: https://gitcode.com/openharmony/kernel_linux_6.6
[k-org]: https://www.kernel.org/
[k-stable]: https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git
[k-docs]: https://docs.kernel.org/
[k-drm]: https://docs.kernel.org/gpu/index.html
[k-dmabuf]: https://docs.kernel.org/driver-api/dma-buf.html
[k-erofs]: https://docs.kernel.org/filesystems/erofs.html
[erofs-u]: https://git.kernel.org/pub/scm/linux/kernel/git/xiang/erofs-utils.git
[k-f2fs]: https://docs.kernel.org/filesystems/f2fs.html
[f2fs-u]: https://git.kernel.org/pub/scm/linux/kernel/git/jaegeuk/f2fs-tools.git
[k-ovl]: https://docs.kernel.org/filesystems/overlayfs.html
[k-cfgfs]: https://docs.kernel.org/filesystems/configfs.html
[k-kunit]: https://docs.kernel.org/dev-tools/kunit/index.html
[k-pac]: https://docs.kernel.org/arch/arm64/pointer-authentication.html
[spdx-sys]: https://spdx.org/licenses/Linux-syscall-note.html
[aosp]: https://source.android.com/
[gki-arch]: https://source.android.com/docs/core/architecture/kernel/generic-kernel-image
[gki-rel]: https://source.android.com/docs/core/architecture/kernel/gki-release-builds
[aosp-k]: https://android.googlesource.com/kernel/common/
[aosp-lp]: https://source.android.com/docs/core/ota/dynamic_partitions/implement
[aosp-fb]: https://source.android.com/docs/core/architecture/bootloader/fastbootd
[aosp-avb]: https://android.googlesource.com/platform/external/avb/
[aosp-bind]: https://source.android.com/docs/core/architecture/hidl/binder-ipc
[aosp-bio]: https://android.googlesource.com/platform/bionic/
[aosp-cf]: https://source.android.com/docs/devices/cuttlefish
[mesa-home]: https://www.mesa3d.org/
[mesa-git]: https://gitlab.freedesktop.org/mesa/mesa
[mesa-fd]: https://docs.mesa3d.org/drivers/freedreno.html
[mesa-pan]: https://docs.mesa3d.org/drivers/panfrost.html
[mesa-pvr]: https://docs.mesa3d.org/drivers/powervr.html
[mesa-ven]: https://docs.mesa3d.org/drivers/venus.html
[mesa-znk]: https://docs.mesa3d.org/drivers/zink.html
[virgl]: https://gitlab.freedesktop.org/virgl/virglrenderer
[vulkan]: https://www.vulkan.org/
[lvgl]: https://github.com/lvgl/lvgl
[noto]: https://github.com/notofonts/latin-greek-cyrillic
[hybris]: https://github.com/libhybris/libhybris
[musl]: https://musl.libc.org/
[waydroid]: https://github.com/waydroid/waydroid
[redroid]: https://github.com/remote-android/redroid-doc
[selinux]: https://github.com/SELinuxProject/selinux
[ksu]: https://github.com/tiann/KernelSU
[llvm]: https://llvm.org/
[dtspec]: https://www.devicetree.org/
[repo]: https://gerrit.googlesource.com/git-repo
[vp]: https://vitepress.dev/
[spdx]: https://spdx.org/licenses/
[dco]: https://developercertificate.org/
[micode]: https://github.com/MiCode/Xiaomi_Kernel_OpenSource
[hw-oss]: https://consumer.huawei.com/en/opensource/
[edk2-msm]: https://github.com/edk2-porting/edk2-msm
[cb1]: https://github.com/CroqueMr/libreelec-CB1
[haucet]: https://github.com/ljlVink/haucet
[l410]: https://github.com/flyqie/L410-HarmonyOS-Adaptations
[unixnu]: https://github.com/UniXNU/UniXNU
[asahi]: https://asahilinux.org/
[hakios]: https://github.com/oosexgang/hakios-xnu-kernel
[pmos]: https://postmarketos.org/
[los]: https://lineageos.org/
