---
title: 社区渠道与开源致谢
description: PaeoniaOS 上游开源项目致谢、社区交流渠道与自愿开源赞赏说明。
---

# 社区渠道与开源致谢

PaeoniaOS 是将 HarmonyOS 与 OpenHarmony 移植到非原生硬件的独立非营利开源项目（提供硬件适配层、内核校验工具与图形恢复环境），并非独立操作系统。项目与华为、海思、开放原子开源基金会、小米、高通、联发科、苹果、OPPO、Arm 及任何终端厂商均无隶属、合作或背书关系。

## 开源致谢 {#acknowledgements}

PaeoniaOS 的工程实现与设计均受益于以下上游开源项目与社区。全部 5 大类上游文档、内核子系统、芯片开源源与同行移植参考清单见 [公共上游参考资料](/zh/community/references)。

| 项目 | 许可证 | 用途与参考 |
| :--- | :--- | :--- |
| [OpenHarmony](https://www.openharmony.cn/)（[GitCode](https://gitcode.com/openharmony)） | `Apache-2.0` | 核心系统架构、HDF/HDI/VDI 契约、Musl 用户态与系统服务框架 |
| [Linux 内核](https://www.kernel.org/)（[文档](https://docs.kernel.org/)） | `GPL-2.0-only` | 内核子系统、DRM/KMS、`DMA-BUF`、ConfigFS、EROFS/F2FS 与 [`Linux-syscall-note`](https://spdx.org/licenses/Linux-syscall-note.html) UAPI |
| [AOSP](https://source.android.com/) 与 [GKI](https://source.android.com/docs/core/architecture/kernel/generic-kernel-image) | `Apache-2.0` / `GPL-2.0-only` | GKI 6.x 内核模型、[`fastbootd`](https://source.android.com/docs/core/architecture/bootloader/fastbootd)、[Binder IPC](https://source.android.com/docs/core/architecture/hidl/binder-ipc) 与 [Bionic](https://android.googlesource.com/platform/bionic/) 参考 |
| [AOSP `liblp`（动态分区）](https://source.android.com/docs/core/ota/dynamic_partitions/implement) | `Apache-2.0` | `super` 动态分区元数据与逻辑分区编排规范 |
| [Mesa 3D](https://www.mesa3d.org/)（[GitLab](https://gitlab.freedesktop.org/mesa/mesa)） | `MIT` | **路线 A（纯开源）** 开源 Vulkan/OpenGL 驱动（`PanVK`、`Turnip`、`Freedreno`、`PowerVR`、`Venus`、`Zink`） |
| [`libhybris`](https://github.com/libhybris/libhybris) | `Apache-2.0` | 跨 C 运行时桥接 Bionic 硬件库的设计参考 |
| [LVGL](https://github.com/lvgl/lvgl)（`v9.2`） | `MIT` | `PaeoniaOS/recovery` 跨芯片图形恢复界面引擎 |
| [Google Noto Sans](https://github.com/notofonts/latin-greek-cyrillic) | `SIL OFL 1.1` | 离线生成 `recovery` 与 `paeonia-bootanim` 欧氏 SDF 字标数据 |
| [`erofs-utils`](https://git.kernel.org/pub/scm/linux/kernel/git/xiang/erofs-utils.git) | `GPL-2.0-or-later` / `Apache-2.0` | 只读 EROFS 镜像打包与校验工具 |
| [`f2fs-tools`](https://git.kernel.org/pub/scm/linux/kernel/git/jaegeuk/f2fs-tools.git) | `GPL-2.0-only` / `LGPL-2.1` | F2FS 用户数据分区格式化与文件系统检查工具 |
| [LLVM / Clang](https://llvm.org/) | `Apache-2.0 WITH LLVM-exception` | C/C++ 编译器、LLD 链接器与 ASan/UBSan/TSan 主机校验工具链 |
| [Google `repo`](https://gerrit.googlesource.com/git-repo) | `Apache-2.0` | 多仓库清单同步工具（`manifests/default.xml`） |
| [`edk2-msm`（Renegade Project）](https://github.com/edk2-porting/edk2-msm) | `BSD-2-Clause-Patent` | 高通主线机型（如 `oppo/r11s`）UEFI 启动参考 |
| [`CroqueMr/libreelec-CB1`](https://github.com/CroqueMr/libreelec-CB1) | `GPL-2.0-or-later` | `PaeoniaOS/plugin` 中可选 `cb1-hdr` 动态 HDR 插件的 FEL 与 RPU 参考 |
| [`ljlVink/haucet`](https://github.com/ljlVink/haucet) | `GPL-3.0-only` | 独立外部可选只读固件拆包工具，仅由用户自装并子进程调用，不内嵌不分发 |
| [`flyqie/L410-HarmonyOS-Adaptations`](https://github.com/flyqie/L410-HarmonyOS-Adaptations) | 社区参考 | 海思麒麟 9000C / PC 端 OpenHarmony 适配实践参考 |
| [Waydroid](https://github.com/waydroid/waydroid) | `GPL-3.0-only` | Linux 命名空间 Android 容器集成参考 |
| [Redroid](https://github.com/remote-android/redroid-doc) | `Apache-2.0` | 容器化 Android 运行时架构参考 |
| `Lepton` | 社区参考 | 与 Android 容器运行时方案并行参考的容器实现 |
| [OpenHarmony `developtools_hapsigner`](https://gitcode.com/openharmony/developtools_hapsigner) 与 `hapsigner-rs` | `Apache-2.0` / `MIT` | OpenHarmony HAP 签名规范与 Rust 签名工具参考 |
| `AnyHarmonyOS` 与 `AnyHarmonyOSNext` | 社区探索 | 早期非侵入式多阶段启动与兼容层实践 |

## 社区渠道 {#community-channels}

| 渠道 | 地址 / 群号 | 适用场景 |
| :--- | :--- | :--- |
| GitHub Discussions | [`PaeoniaOS/PaeoniaOS/discussions`](https://github.com/PaeoniaOS/PaeoniaOS/discussions) | 架构方案讨论、技术问答与跨芯片协作 |
| 新设备 / 新芯片准入 | [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) | 提交新机型清单或申请 `PaeoniaOS-Devices` `2+2` 芯片仓 |
| QQ 交流群 | `913205784` | 中文开发者交流与真机适配排障 |
| 安全与版权私密通道 | [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new) | 安全漏洞私密披露与权利人联系 |

## 自愿开源赞赏 {#sponsorship}

可通过维护者公开主页（[`github.com/Hi-Jiajun/Hi-Jiajun`](https://github.com/Hi-Jiajun/Hi-Jiajun)）自愿支持开源研发、CI 维护与测试硬件投入。

赞赏属于纯粹自愿的非交易行为，不对应任何闭源固件、商业镜像或受限包获取资格。无论是否赞赏，全部公开源码、文档与校验工具均依各自 OSI 许可证免费开放。
