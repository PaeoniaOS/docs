---
title: Upstream References
description: Categorized public upstream documentation, Linux kernel subsystems, AOSP/GKI specs, Mesa graphics, toolchains, vendor kernel sources, and peer porting projects.
---

# Upstream References

This catalog collects the authoritative public upstream specifications, kernel subsystems, open-source drivers, vendor kernel releases, and peer porting communities referenced across PaeoniaOS repositories. For direct acknowledgements and community channels, see [Community & Acknowledgements](/community/acknowledgements#acknowledgements).

## 1. Core Operating Systems & Linux Kernel Subsystems

| Project / Specification | License | Scope |
| :--- | :--- | :--- |
| [OpenHarmony Portal](https://www.openharmony.cn/) | `Apache-2.0` | Upstream OpenHarmony portal and architecture overview |
| [OpenHarmony Code (GitCode)](https://gitcode.com/openharmony) | `Apache-2.0` | Official OpenHarmony upstream source repositories |
| [OpenHarmony Docs](https://gitcode.com/openharmony/docs) | `CC-BY-4.0` / `Apache-2.0` | Official OpenHarmony subsystem and porting documentation |
| [OpenHarmony `developtools_hdc`](https://gitcode.com/openharmony/developtools_hdc) | `Apache-2.0` | HarmonyOS Device Connector (`hdc`) transport and sideload protocol |
| [OpenHarmony `developtools_hapsigner`](https://gitcode.com/openharmony/developtools_hapsigner) | `Apache-2.0` | HAP application signing and certificate verification reference |
| [OpenHarmony `kernel_linux_6.6`](https://gitcode.com/openharmony/kernel_linux_6.6) | `GPL-2.0-only` | Upstream OpenHarmony Linux 6.6 kernel tree |
| [Linux Kernel Archives](https://www.kernel.org/) | `GPL-2.0-only` | Upstream Linux kernel releases and LTS lifecycle |
| [Linux Stable Git Tree](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git) | `GPL-2.0-only` | Upstream Linux stable/LTS commit history |
| [Linux Kernel Documentation](https://docs.kernel.org/) | `GPL-2.0-only` | Authoritative Linux kernel API and subsystem manuals |
| [Linux DRM/KMS Docs](https://docs.kernel.org/gpu/index.html) | `GPL-2.0-only` | Direct Rendering Manager and atomic KMS display pipelines |
| [Linux DMA-BUF Docs](https://docs.kernel.org/driver-api/dma-buf.html) | `GPL-2.0-only` | Zero-copy cross-process buffer sharing across GPU/VPU/ISP |
| [Linux EROFS Docs](https://docs.kernel.org/filesystems/erofs.html) | `GPL-2.0-only` | Read-only EROFS filesystem layout and compression formats |
| [`erofs-utils` Upstream](https://git.kernel.org/pub/scm/linux/kernel/git/xiang/erofs-utils.git) | `GPL-2.0-or-later` / `Apache-2.0` | `mkfs.erofs` and `fsck.erofs` userspace tooling |
| [Linux F2FS Docs](https://docs.kernel.org/filesystems/f2fs.html) | `GPL-2.0-only` | Flash-Friendly File System design and ioctl interfaces |
| [`f2fs-tools` Upstream](https://git.kernel.org/pub/scm/linux/kernel/git/jaegeuk/f2fs-tools.git) | `GPL-2.0-only` / `LGPL-2.1` | `mkfs.f2fs` and `fsck.f2fs` recovery/userdata tooling |
| [Linux OverlayFS Docs](https://docs.kernel.org/filesystems/overlayfs.html) | `GPL-2.0-only` | Layered filesystem semantics for boot and runtime overlays |
| [Linux ConfigFS Docs](https://docs.kernel.org/filesystems/configfs.html) | `GPL-2.0-only` | USB gadget composition (`USB ACM` / `HDC` / `Fastbootd`) |
| [Linux KUnit Docs](https://docs.kernel.org/dev-tools/kunit/index.html) | `GPL-2.0-only` | In-kernel unit testing framework for driver verification |
| [Linux ARM64 PAC/BTI Docs](https://docs.kernel.org/arch/arm64/pointer-authentication.html) | `GPL-2.0-only` | ARM64 Pointer Authentication and Branch Target Identification |
| [`Linux-syscall-note` SPDX](https://spdx.org/licenses/Linux-syscall-note.html) | `Linux-syscall-note` | Userspace syscall boundary exemption separating UAPI and userland |

## 2. Android AOSP, GKI & Boot / Storage Specifications

| Project / Specification | License | Scope |
| :--- | :--- | :--- |
| [Android Open Source Project (AOSP)](https://source.android.com/) | `Apache-2.0` | Android platform architecture and hardware abstraction references |
| [Android GKI Architecture](https://source.android.com/docs/core/architecture/kernel/generic-kernel-image) | `Apache-2.0` / `CC-BY-4.0` | Generic Kernel Image, KMI stability, and vendor module boundary |
| [Android GKI Release Builds](https://source.android.com/docs/core/architecture/kernel/gki-release-builds) | `Apache-2.0` / `CC-BY-4.0` | Official GKI kernel release branches and build tags |
| [AOSP `kernel/common`](https://android.googlesource.com/kernel/common/) | `GPL-2.0-only` | Android Common Kernel (`android16-6.18` / LTS) source repository |
| [Android Dynamic Partitions & `liblp`](https://source.android.com/docs/core/ota/dynamic_partitions/implement) | `Apache-2.0` | `super` partition metadata and logical partition layout |
| [Android `fastbootd` Spec](https://source.android.com/docs/core/architecture/bootloader/fastbootd) | `Apache-2.0` | Userspace fastboot protocol for dynamic partition flashing |
| [Android Verified Boot (AVB)](https://android.googlesource.com/platform/external/avb/) | `MIT` / `Apache-2.0` | `vbmeta` descriptor layout and chained boot verification |
| [Android Binder IPC Overview](https://source.android.com/docs/core/architecture/hidl/binder-ipc) | `Apache-2.0` | Binder transaction model and kernel IPC semantics |
| [Android Bionic libc](https://android.googlesource.com/platform/bionic/) | `BSD-3-Clause` / `Apache-2.0` | Bionic TLS (`TPIDR_EL0`) and dynamic linker internals |
| [Android Cuttlefish](https://source.android.com/docs/devices/cuttlefish) | `Apache-2.0` | Virtual device testing and VirtIO graphics/boot reference |

## 3. Graphics Stack, UI Engine & Typography

| Project / Specification | License | Scope |
| :--- | :--- | :--- |
| [Mesa 3D Portal](https://www.mesa3d.org/) | `MIT` | Open-source Vulkan and OpenGL driver stack |
| [Mesa 3D GitLab](https://gitlab.freedesktop.org/mesa/mesa) | `MIT` | Upstream Mesa source repository and WSI implementations |
| [Mesa Freedreno / Turnip](https://docs.mesa3d.org/drivers/freedreno.html) | `MIT` | Open-source Qualcomm Adreno OpenGL/Vulkan drivers |
| [Mesa Panfrost / PanVK](https://docs.mesa3d.org/drivers/panfrost.html) | `MIT` | Open-source Arm Mali / Immortalis OpenGL/Vulkan drivers |
| [Mesa PowerVR](https://docs.mesa3d.org/drivers/powervr.html) | `MIT` | Open-source Imagination PowerVR Vulkan driver (`pvr`) |
| [Mesa Venus](https://docs.mesa3d.org/drivers/venus.html) & [Mesa Zink](https://docs.mesa3d.org/drivers/zink.html) | `MIT` | VirtIO-GPU Vulkan pass-through (`Venus`) and OpenGL-on-Vulkan (`Zink`) |
| [`virglrenderer`](https://gitlab.freedesktop.org/virgl/virglrenderer) | `MIT` | Host-side VirtIO-GPU / Venus command stream renderer |
| [Khronos Vulkan](https://www.vulkan.org/) | `Apache-2.0` / Khronos | Vulkan API specification and ICD loader contracts |
| [LVGL Graphics Library](https://github.com/lvgl/lvgl) | `MIT` | Embedded GUI framework powering `PaeoniaOS/recovery` |
| [Google Noto Sans](https://github.com/notofonts/latin-greek-cyrillic) | `SIL OFL 1.1` | Font source for offline SDF wordmark generation |

## 4. Cross-ABI Bridging, Containers, Security, Toolchains & Compliance

| Project / Specification | License | Scope |
| :--- | :--- | :--- |
| [`libhybris`](https://github.com/libhybris/libhybris) | `Apache-2.0` | Cross-libc Bionic hardware library bridging design |
| [`musl libc`](https://musl.libc.org/) | `MIT` | Standard C runtime used by OpenHarmony userland |
| [Waydroid](https://github.com/waydroid/waydroid) | `GPL-3.0-only` | Containerized Android runtime on Linux namespaces |
| [Redroid](https://github.com/remote-android/redroid-doc) | `Apache-2.0` | Headless container-based Android runtime reference |
| [SELinux Project](https://github.com/SELinuxProject/selinux) | `GPL-2.0` / `LGPL-2.1` | Mandatory Access Control policies, `checkpolicy`, and `neverallow` |
| [KernelSU](https://github.com/tiann/KernelSU) | `GPL-2.0-only` / `GPL-3.0` | Kernel-space privilege broker and policy gate reference |
| [LLVM / Clang](https://llvm.org/) | `Apache-2.0 WITH LLVM-exception` | Compiler, LLD linker, and sanitizer host-test toolchain |
| [Device Tree Specification](https://www.devicetree.org/) | `Apache-2.0` | Devicetree `.dts`/`.dtb`/`.dtbo` binary encoding specification |
| [Google `repo`](https://gerrit.googlesource.com/git-repo) | `Apache-2.0` | Multi-repository manifest tool (`manifests/default.xml`) |
| [VitePress](https://vitepress.dev/) | `MIT` | Static site generator powering `paeoniaos.com` |
| [SPDX License List](https://spdx.org/licenses/) & [DCO 1.1](https://developercertificate.org/) | `CC0` / `DCO 1.1` | Machine-readable license identifiers and commit sign-off standard |

## 5. Hardware Vendor Kernel Sources & Peer Porting Projects

| Project / Organization | License | Scope |
| :--- | :--- | :--- |
| [Xiaomi Kernel OpenSource (MiCode)](https://github.com/MiCode/Xiaomi_Kernel_OpenSource) | `GPL-2.0-only` | Official Xiaomi Linux kernel source releases |
| [Huawei Open Source Release Center](https://consumer.huawei.com/en/opensource/) | `GPL-2.0` et al. | Official Huawei consumer device open-source releases |
| [`edk2-msm` (Renegade Project)](https://github.com/edk2-porting/edk2-msm) | `BSD-2-Clause-Patent` | Mainline UEFI bootloader for Qualcomm devices |
| [`CroqueMr/libreelec-CB1`](https://github.com/CroqueMr/libreelec-CB1) | `GPL-2.0-or-later` | Dynamic HDR FEL/RPU pipeline reference (`cb1-hdr`) |
| [`ljlVink/haucet`](https://github.com/ljlVink/haucet) | `GPL-3.0-only` | Optional user-installed read-only firmware unpacker |
| [`flyqie/L410-HarmonyOS-Adaptations`](https://github.com/flyqie/L410-HarmonyOS-Adaptations) | Community | HiSilicon Kirin 9000C PC OpenHarmony bring-up notes |
| [UniXNU](https://github.com/UniXNU/UniXNU) | Open Source | Peer multi-device kernel porting docs and evidence-driven matrices |
| [Asahi Linux](https://asahilinux.org/) | Open Source | Peer Apple silicon Linux bring-up, feature matrices, and reference docs |
| [`hakios-xnu-kernel`](https://github.com/oosexgang/hakios-xnu-kernel) | Open Source | Peer kernel porting with strict hardware vs host verification tracking |
| [postmarketOS](https://postmarketos.org/) | Open Source | Peer mainline Linux mobile porting community and device wiki standards |
| [LineageOS](https://lineageos.org/) | Open Source | Peer Android device maintenance lifecycle and charter standards |
