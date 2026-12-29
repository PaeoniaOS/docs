---
title: 公共上游参考资料（52 条实链）
description: 按 5 大类整理的 52 条实测 HTTP 200 权威上游规范、Linux 内核、AOSP/GKI、Mesa 图形栈、工具链、厂商开源源与同行标杆目录。
---

# 公共上游参考资料

按 5 大类别收录 52 条经实测可达的权威上游文档、内核子系统、开源图形栈、厂商内核源与同行移植社区。开源致谢与社区渠道见 [开源致谢与社区渠道](/zh/community/acknowledgements#acknowledgements)。

## 1. 核心操作系统与 Linux 内核子系统

| 上游项目 / 规范 | 许可证 | 适用范围 |
| :--- | :--- | :--- |
| [OpenHarmony 官网][oh-home] | `Apache-2.0` | OpenHarmony 门户与架构 |
| [OpenHarmony GitCode][oh-git] | `Apache-2.0` | 官方源码托管组织 |
| [OpenHarmony 官方文档][oh-docs] | `CC-BY-4.0` / `Apache-2.0` | 子系统与移植手册 |
| [OpenHarmony `developtools_hdc`][oh-hdc] | `Apache-2.0` | `hdc` 传输与侧载协议 |
| [OpenHarmony `hapsigner`][oh-sign] | `Apache-2.0` | HAP 签名与证书规范 |
| [OpenHarmony `kernel_linux_6.6`][oh-k66] | `GPL-2.0-only` | 上游 Linux 6.6 内核树 |
| [Linux Kernel Archives][k-org] | `GPL-2.0-only` | 官方发布与 LTS 周期 |
| [Linux Stable Git][k-stable] | `GPL-2.0-only` | 稳定版 / LTS 提交历史 |
| [Linux Kernel 官方文档][k-docs] | `GPL-2.0-only` | 内核 API 与子系统手册 |
| [Linux DRM/KMS 文档][k-drm] | `GPL-2.0-only` | 原子显示管线规范 |
| [Linux DMA-BUF 文档][k-dmabuf] | `GPL-2.0-only` | 零拷贝缓冲共享机制 |
| [Linux EROFS 文档][k-erofs] | `GPL-2.0-only` | 只读 EROFS 压缩格式 |
| [`erofs-utils` 上游][erofs-u] | `GPL-2.0+` / `Apache-2.0` | `mkfs.erofs` 与 `fsck.erofs` |
| [Linux F2FS 文档][k-f2fs] | `GPL-2.0-only` | F2FS 设计与 ioctl 接口 |
| [`f2fs-tools` 上游][f2fs-u] | `GPL-2.0` / `LGPL-2.1` | `mkfs.f2fs` 与 `fsck.f2fs` |
| [Linux OverlayFS 文档][k-ovl] | `GPL-2.0-only` | 分层叠加挂载语义 |
| [Linux ConfigFS 文档][k-cfgfs] | `GPL-2.0-only` | USB 复合设备配置 |
| [Linux KUnit 文档][k-kunit] | `GPL-2.0-only` | 内核驱动单元测试框架 |
| [Linux ARM64 PAC/BTI][k-pac] | `GPL-2.0-only` | 指针认证与分支目标识别 |
| [`Linux-syscall-note`][spdx-sys] | `Linux-syscall-note` | UAPI 许可豁免边界 |

## 2. Android AOSP、GKI 与启动存储规范

| 上游项目 / 规范 | 许可证 | 适用范围 |
| :--- | :--- | :--- |
| [AOSP 官网][aosp] | `Apache-2.0` | Android 平台与 HAL 参考 |
| [Android GKI 架构][gki-arch] | `Apache-2.0` / `CC-BY-4.0` | KMI 稳定性与厂商 ABI |
| [Android GKI 发布页][gki-rel] | `Apache-2.0` / `CC-BY-4.0` | 官方 GKI 分支与标签 |
| [AOSP `kernel/common`][aosp-k] | `GPL-2.0-only` | Android 通用内核树 |
| [Android 动态分区][aosp-lp] | `Apache-2.0` | `super` 与 `liblp` 规范 |
| [Android `fastbootd`][aosp-fb] | `Apache-2.0` | 用户态 Fastboot 刷写 |
| [Android Verified Boot][aosp-avb] | `MIT` / `Apache-2.0` | `vbmeta` 链式校验 |
| [Android Binder IPC][aosp-bind] | `Apache-2.0` | Binder 内核 IPC 语义 |
| [Android Bionic libc][aosp-bio] | `BSD-3` / `Apache-2.0` | Bionic TLS（`TPIDR_EL0`） |
| [Android Cuttlefish][aosp-cf] | `Apache-2.0` | VirtIO 虚拟测试参考 |

## 3. 图形栈、UI 引擎与字体资产

| 上游项目 / 规范 | 许可证 | 适用范围 |
| :--- | :--- | :--- |
| [Mesa 3D 官网][mesa-home] | `MIT` | 开源 Vulkan / OpenGL 栈 |
| [Mesa 3D GitLab][mesa-git] | `MIT` | 上游源码与 WSI 实现 |
| [Mesa Freedreno / Turnip][mesa-fd] | `MIT` | 高通 Adreno 开源驱动 |
| [Mesa Panfrost / PanVK][mesa-pan] | `MIT` | Arm Mali / Immortalis |
| [Mesa PowerVR][mesa-pvr] | `MIT` | PowerVR 开源 Vulkan（`pvr`） |
| [Mesa Venus][mesa-ven] 与 [Zink][mesa-znk] | `MIT` | VirtIO Vulkan 与 GL-on-VK |
| [`virglrenderer`][virgl] | `MIT` | Venus 宿主渲染器 |
| [Khronos Vulkan][vulkan] | `Apache-2.0` / Khronos | Vulkan API 与 ICD 契约 |
| [LVGL 图形库][lvgl] | `MIT` | 恢复环境嵌入式 GUI 引擎 |
| [Google Noto Sans][noto] | `SIL OFL 1.1` | 离线 SDF 字标字体源 |

## 4. 桥接、容器、安全、工具链与标准

| 上游项目 / 规范 | 许可证 | 适用范围 |
| :--- | :--- | :--- |
| [`libhybris`][hybris] | `Apache-2.0` | 跨 libc 桥接 Bionic 参考 |
| [`musl libc`][musl] | `MIT` | OpenHarmony 用户态 C 库 |
| [Waydroid][waydroid] | `GPL-3.0-only` | Linux 命名空间容器 |
| [Redroid][redroid] | `Apache-2.0` | 无头 Android 容器参考 |
| [SELinux Project][selinux] | `GPL-2.0` / `LGPL-2.1` | 强控策略与 `neverallow` |
| [KernelSU][ksu] | `GPL-2.0` / `GPL-3.0` | 内核策略门禁参考 |
| [LLVM / Clang][llvm] | `Apache-2.0-LLVM` | 编译器与清理器工具链 |
| [Device Tree 规范][dtspec] | `Apache-2.0` | `.dts`/`.dtb`/`.dtbo` 规范 |
| [Google `repo`][repo] | `Apache-2.0` | 多仓库清单同步工具 |
| [VitePress][vp] | `MIT` | 静态文档站构建框架 |
| [SPDX 清单][spdx] 与 [DCO 1.1][dco] | `CC0` / `DCO 1.1` | 协议标识与提交者声明 |

## 5. 厂商内核开源源与同行开源移植标杆

| 项目 / 组织 | 许可证 | 适用范围 |
| :--- | :--- | :--- |
| [Xiaomi Kernel (MiCode)][micode] | `GPL-2.0-only` | 小米官方 Linux 内核源码 |
| [Huawei Open Source][hw-oss] | `GPL-2.0` 等 | 华为终端官方开源中心 |
| [`edk2-msm`][edk2-msm] | `BSD-2-Clause-Patent` | 高通主线 UEFI 引导 |
| [`CroqueMr/libreelec-CB1`][cb1] | `GPL-2.0-or-later` | 动态 HDR 管线参考 |
| [`ljlVink/haucet`][haucet] | `GPL-3.0-only` | 外部可选只读拆包工具 |
| [`flyqie/L410-Adaptations`][l410] | 社区参考 | 麒麟 9000C PC 端实践 |
| [UniXNU][unixnu] | 开源项目 | 同行多设备移植与文档标杆 |
| [Asahi Linux][asahi] | 开源项目 | 同行矩阵与参考资料标杆 |
| [`hakios-xnu-kernel`][hakios] | 开源项目 | 同行证据分级标杆 |
| [postmarketOS][pmos] | 开源项目 | 同行主线移动移植社区 |
| [LineageOS][los] | 开源项目 | 同行生命周期治理章程 |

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
