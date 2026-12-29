---
title: 公共上游参考资料
description: 按 5 大类整理的 PaeoniaOS 权威上游文档、Linux 内核子系统、AOSP/GKI、Mesa 图形栈、工具链、芯片开源源与同行开源移植标杆目录。
---

# 公共上游参考资料

本页按 5 大类别收录 PaeoniaOS 双组织与各子仓共同依赖的权威上游规范、内核子系统文档、开源驱动、硬件厂商开源内核源以及同行开源移植项目。直接开源致谢与社区渠道见 [社区渠道与开源致谢](/zh/community/acknowledgements#acknowledgements)。

## 1. 核心操作系统与 Linux 内核子系统

| 上游项目 / 规范 | 许可证 | 适用范围 |
| :--- | :--- | :--- |
| [OpenHarmony 官网](https://www.openharmony.cn/) | `Apache-2.0` | OpenHarmony 上游门户与架构概览 |
| [OpenHarmony 官方代码仓（GitCode）](https://gitcode.com/openharmony) | `Apache-2.0` | OpenHarmony 官方源码托管组织 |
| [OpenHarmony 官方文档仓](https://gitcode.com/openharmony/docs) | `CC-BY-4.0` / `Apache-2.0` | OpenHarmony 官方子系统与移植指南 |
| [OpenHarmony `developtools_hdc`](https://gitcode.com/openharmony/developtools_hdc) | `Apache-2.0` | HarmonyOS Device Connector（`hdc`）传输与侧载协议 |
| [OpenHarmony `developtools_hapsigner`](https://gitcode.com/openharmony/developtools_hapsigner) | `Apache-2.0` | HAP 应用签名与证书校验规范 |
| [OpenHarmony `kernel_linux_6.6`](https://gitcode.com/openharmony/kernel_linux_6.6) | `GPL-2.0-only` | OpenHarmony 上游 Linux 6.6 内核树 |
| [Linux Kernel Archives](https://www.kernel.org/) | `GPL-2.0-only` | Linux 内核官方发布与 LTS 生命周期 |
| [Linux Stable Git 树](https://git.kernel.org/pub/scm/linux/kernel/git/stable/linux.git) | `GPL-2.0-only` | Linux 稳定版 / LTS 提交历史 |
| [Linux Kernel 官方文档](https://docs.kernel.org/) | `GPL-2.0-only` | Linux 内核 API 与各子系统权威手册 |
| [Linux DRM/KMS 文档](https://docs.kernel.org/gpu/index.html) | `GPL-2.0-only` | DRM/KMS 原子显示管线规范 |
| [Linux DMA-BUF 文档](https://docs.kernel.org/driver-api/dma-buf.html) | `GPL-2.0-only` | GPU/VPU/ISP 跨进程零拷贝缓冲共享机制 |
| [Linux EROFS 文档](https://docs.kernel.org/filesystems/erofs.html) | `GPL-2.0-only` | 只读 EROFS 文件系统结构与压缩格式 |
| [`erofs-utils` 上游源码](https://git.kernel.org/pub/scm/linux/kernel/git/xiang/erofs-utils.git) | `GPL-2.0-or-later` / `Apache-2.0` | `mkfs.erofs` 与 `fsck.erofs` 用户态工具 |
| [Linux F2FS 文档](https://docs.kernel.org/filesystems/f2fs.html) | `GPL-2.0-only` | F2FS 闪存文件系统设计与 ioctl 接口 |
| [`f2fs-tools` 上游源码](https://git.kernel.org/pub/scm/linux/kernel/git/jaegeuk/f2fs-tools.git) | `GPL-2.0-only` / `LGPL-2.1` | 恢复环境与数据分区 `mkfs.f2fs`/`fsck.f2fs` 工具 |
| [Linux OverlayFS 文档](https://docs.kernel.org/filesystems/overlayfs.html) | `GPL-2.0-only` | 启动与运行时分层叠加文件系统语义 |
| [Linux ConfigFS 文档](https://docs.kernel.org/filesystems/configfs.html) | `GPL-2.0-only` | USB 复合设备配置（`USB ACM`/`HDC`/`Fastbootd`） |
| [Linux KUnit 文档](https://docs.kernel.org/dev-tools/kunit/index.html) | `GPL-2.0-only` | 内核驱动单元测试框架 |
| [Linux ARM64 PAC/BTI 文档](https://docs.kernel.org/arch/arm64/pointer-authentication.html) | `GPL-2.0-only` | ARM64 指针认证与分支目标识别规范 |
| [`Linux-syscall-note` SPDX 豁免](https://spdx.org/licenses/Linux-syscall-note.html) | `Linux-syscall-note` | 隔离内核 UAPI 与用户态软件的许可豁免边界 |

## 2. Android AOSP、GKI 与启动存储规范

| 上游项目 / 规范 | 许可证 | 适用范围 |
| :--- | :--- | :--- |
| [Android Open Source Project (AOSP)](https://source.android.com/) | `Apache-2.0` | Android 平台架构与硬件抽象参考 |
| [Android GKI 架构文档](https://source.android.com/docs/core/architecture/kernel/generic-kernel-image) | `Apache-2.0` / `CC-BY-4.0` | GKI 通用内核镜像、KMI 稳定性与厂商模块边界 |
| [Android GKI 发布构建页](https://source.android.com/docs/core/architecture/kernel/gki-release-builds) | `Apache-2.0` / `CC-BY-4.0` | GKI 官方发布分支与构建标签 |
| [AOSP `kernel/common`](https://android.googlesource.com/kernel/common/) | `GPL-2.0-only` | Android Common Kernel（`android16-6.18` / LTS）源码仓 |
| [Android 动态分区与 `liblp`](https://source.android.com/docs/core/ota/dynamic_partitions/implement) | `Apache-2.0` | `super` 动态分区元数据与逻辑分区编排 |
| [Android `fastbootd` 规范](https://source.android.com/docs/core/architecture/bootloader/fastbootd) | `Apache-2.0` | 动态分区用户态 Fastboot 刷写协议 |
| [Android Verified Boot (AVB)](https://android.googlesource.com/platform/external/avb/) | `MIT` / `Apache-2.0` | `vbmeta` 描述符结构与链式启动校验 |
| [Android Binder IPC 概览](https://source.android.com/docs/core/architecture/hidl/binder-ipc) | `Apache-2.0` | Binder 事务模型与内核 IPC 语义 |
| [Android Bionic libc](https://android.googlesource.com/platform/bionic/) | `BSD-3-Clause` / `Apache-2.0` | Bionic TLS（`TPIDR_EL0`）与动态链接器细节 |
| [Android Cuttlefish](https://source.android.com/docs/devices/cuttlefish) | `Apache-2.0` | 虚拟设备测试与 VirtIO 图形/启动参考 |

## 3. 图形栈、UI 引擎与字体资产

| 上游项目 / 规范 | 许可证 | 适用范围 |
| :--- | :--- | :--- |
| [Mesa 3D 官网](https://www.mesa3d.org/) | `MIT` | 开源 Vulkan 与 OpenGL 图形驱动栈 |
| [Mesa 3D 上游 GitLab](https://gitlab.freedesktop.org/mesa/mesa) | `MIT` | Mesa 上游源码与 WSI 实现 |
| [Mesa Freedreno / Turnip 文档](https://docs.mesa3d.org/drivers/freedreno.html) | `MIT` | 高通 Adreno 开源 OpenGL/Vulkan 驱动 |
| [Mesa Panfrost / PanVK 文档](https://docs.mesa3d.org/drivers/panfrost.html) | `MIT` | Arm Mali / Immortalis 开源 OpenGL/Vulkan 驱动 |
| [Mesa PowerVR 文档](https://docs.mesa3d.org/drivers/powervr.html) | `MIT` | Imagination PowerVR 开源 Vulkan 驱动（`pvr`） |
| [Mesa Venus](https://docs.mesa3d.org/drivers/venus.html) 与 [Mesa Zink](https://docs.mesa3d.org/drivers/zink.html) | `MIT` | VirtIO-GPU Vulkan 透传（`Venus`）与 OpenGL-on-Vulkan（`Zink`） |
| [`virglrenderer`](https://gitlab.freedesktop.org/virgl/virglrenderer) | `MIT` | Venus 宿主端 VirtIO-GPU 渲染器 |
| [Khronos Vulkan](https://www.vulkan.org/) | `Apache-2.0` / Khronos | Vulkan API 规范与 ICD 加载器契约 |
| [LVGL 图形库](https://github.com/lvgl/lvgl) | `MIT` | 驱动 `PaeoniaOS/recovery` 的嵌入式图形引擎 |
| [Google Noto Sans 字体源](https://github.com/notofonts/latin-greek-cyrillic) | `SIL OFL 1.1` | 离线生成欧氏 SDF 字标的字体源 |

## 4. 跨 ABI 桥接、容器、安全、工具链与合规标准

| 上游项目 / 规范 | 许可证 | 适用范围 |
| :--- | :--- | :--- |
| [`libhybris`](https://github.com/libhybris/libhybris) | `Apache-2.0` | 跨 C 运行时桥接 Bionic 硬件库设计参考 |
| [`musl libc`](https://musl.libc.org/) | `MIT` | OpenHarmony 用户态标准 C 库 |
| [Waydroid](https://github.com/waydroid/waydroid) | `GPL-3.0-only` | 基于 Linux 命名空间的 Android 容器集成 |
| [Redroid](https://github.com/remote-android/redroid-doc) | `Apache-2.0` | 无头容器化 Android 运行时参考 |
| [SELinux Project](https://github.com/SELinuxProject/selinux) | `GPL-2.0` / `LGPL-2.1` | 强制访问控制策略、`checkpolicy` 与 `neverallow` |
| [KernelSU](https://github.com/tiann/KernelSU) | `GPL-2.0-only` / `GPL-3.0` | 内核态策略门禁与权限代理参考 |
| [LLVM / Clang](https://llvm.org/) | `Apache-2.0 WITH LLVM-exception` | 编译器、LLD 链接器与宿主清理器测试工具链 |
| [Device Tree Specification](https://www.devicetree.org/) | `Apache-2.0` | 设备树 `.dts`/`.dtb`/`.dtbo` 二进制格式规范 |
| [Google `repo`](https://gerrit.googlesource.com/git-repo) | `Apache-2.0` | 多仓库清单同步工具（`manifests/default.xml`） |
| [VitePress](https://vitepress.dev/) | `MIT` | 驱动 `paeoniaos.com` 的静态文档站框架 |
| [SPDX License List](https://spdx.org/licenses/) 与 [DCO 1.1](https://developercertificate.org/) | `CC0` / `DCO 1.1` | 开源协议标识规范与提交者来源声明标准 |

## 5. 硬件厂商内核开源源与同行开源移植项目

| 项目 / 组织 | 许可证 | 适用范围 |
| :--- | :--- | :--- |
| [Xiaomi Kernel OpenSource（MiCode）](https://github.com/MiCode/Xiaomi_Kernel_OpenSource) | `GPL-2.0-only` | 小米官方 Linux 内核源码发布仓 |
| [Huawei Open Source Release Center](https://consumer.huawei.com/en/opensource/) | `GPL-2.0` 等 | 华为消费者终端官方开源代码发布中心 |
| [`edk2-msm`（Renegade Project）](https://github.com/edk2-porting/edk2-msm) | `BSD-2-Clause-Patent` | 高通设备主线 UEFI 启动引导实现 |
| [`CroqueMr/libreelec-CB1`](https://github.com/CroqueMr/libreelec-CB1) | `GPL-2.0-or-later` | 动态 HDR FEL/RPU 管线参考（`cb1-hdr`） |
| [`ljlVink/haucet`](https://github.com/ljlVink/haucet) | `GPL-3.0-only` | 外部独立可选只读固件拆包工具 |
| [`flyqie/L410-HarmonyOS-Adaptations`](https://github.com/flyqie/L410-HarmonyOS-Adaptations) | 社区参考 | 海思麒麟 9000C PC 端 OpenHarmony 适配实践 |
| [UniXNU](https://github.com/UniXNU/UniXNU) | 开源项目 | 同行多设备内核移植文档与证据分级矩阵参考 |
| [Asahi Linux](https://asahilinux.org/) | 开源项目 | 同行 Apple 芯片 Linux 移植、特性矩阵与参考资料标杆 |
| [`hakios-xnu-kernel`](https://github.com/oosexgang/hakios-xnu-kernel) | 开源项目 | 同行内核移植与真机/宿主验证分层标杆 |
| [postmarketOS](https://postmarketos.org/) | 开源项目 | 同行主线 Linux 移动设备移植社区与文档规范 |
| [LineageOS](https://lineageos.org/) | 开源项目 | 同行移动设备长期维护周期与治理章程参考 |
