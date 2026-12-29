---
title: 开源致谢与社区渠道
description: PaeoniaOS 上游开源项目致谢、社区交流渠道与自愿开源赞赏说明。
---

# 开源致谢与社区渠道

项目定位与非官方免责声明统一见 [开源合规与 BYOF 政策](/zh/legal/compliance)。

## 开源致谢 {#acknowledgements}

完整 52 条上游参考目录见 [公共上游参考资料](/zh/community/references)。

| 项目 | 许可证 | 用途与参考 |
| :--- | :--- | :--- |
| [OpenHarmony][ohos] | `Apache-2.0` | 核心系统架构、HDF/HDI/VDI、Musl |
| [Linux 内核][linux] | `GPL-2.0-only` | DRM/KMS、DMA-BUF、EROFS/F2FS |
| [AOSP][aosp] 与 [GKI][gki] | `Apache-2.0` / `GPL-2.0` | GKI 6.x、`fastbootd`、Binder、Bionic |
| [AOSP `liblp`][liblp] | `Apache-2.0` | `super` 动态分区元数据规范 |
| [Mesa 3D][mesa] | `MIT` | 开源 Vulkan/OpenGL 驱动栈 |
| [`libhybris`][hybris] | `Apache-2.0` | 跨 libc 桥接 Bionic 硬件库参考 |
| [LVGL][lvgl]（`v9.2`） | `MIT` | `PaeoniaOS/recovery` 恢复界面引擎 |
| [Noto Sans][noto] | `SIL OFL 1.1` | 离线 SDF 字标字体源 |
| [`erofs-utils`][erofs] | `GPL-2.0+` / `Apache-2.0` | 只读 EROFS 打包与校验工具 |
| [`f2fs-tools`][f2fs] | `GPL-2.0` / `LGPL-2.1` | F2FS 格式化与修复工具 |
| [LLVM / Clang][llvm] | `Apache-2.0-LLVM` | 编译器、LLD 与宿主清理器 |
| [Google `repo`][repo] | `Apache-2.0` | 多仓库清单同步工具 |
| [`edk2-msm`][edk2] | `BSD-2-Clause-Patent` | 高通主线 UEFI 启动参考 |
| [`libreelec-CB1`][cb1] | `GPL-2.0-or-later` | 可选 `cb1-hdr` 动态 HDR 参考 |
| [`ljlVink/haucet`][haucet] | `GPL-3.0-only` | 外部可选只读拆包工具（不内嵌） |
| [`L410-Adaptations`][l410] | 社区参考 | 海思麒麟 9000C PC 端实践 |
| [Waydroid][waydroid] | `GPL-3.0-only` | Linux 命名空间容器参考 |
| [Redroid][redroid] | `Apache-2.0` | 容器化 Android 运行时参考 |
| `Lepton` | 社区参考 | 并行参考的 Android 容器方案 |
| [`hapsigner`][hapsign] 与 `hapsigner-rs` | `Apache-2.0` / `MIT` | OpenHarmony HAP 签名工具参考 |
| `AnyHarmonyOS` / `Next` | 社区探索 | 早期非侵入式多阶段启动实践 |

## 社区渠道 {#community-channels}

| 渠道 | 地址 / 群号 | 适用场景 |
| :--- | :--- | :--- |
| GitHub Discussions | [`PaeoniaOS/discussions`][disc] | 架构讨论、问答与跨芯片协作 |
| 新设备 / 新芯片准入 | [`PaeoniaOS/.github/issues`][issues] | 提交清单或申请 `2+2` 芯片仓 |
| QQ 交流群 | `913205784` | 中文开发者交流与真机排障 |
| 安全与版权私密通道 | [私密安全通告][sec] | 安全漏洞披露与权利人联系 |

## 自愿开源赞赏 {#sponsorship}

可通过维护者公开主页（[`Hi-Jiajun`][sponsor]）自愿支持硬件测试与 CI 维护。赞赏为纯粹自愿的非交易行为，不对应任何闭源固件、商业镜像或受限包；全部公开源码与文档均依各自 OSI 许可证免费开放。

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
