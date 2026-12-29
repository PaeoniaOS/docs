---
title: 开源合规与 BYOF 政策
description: PaeoniaOS 全站唯一的项目定性、零闭源 Git 与 Releases 边界、许可证隔离矩阵及 DCO 1.1 权威合规页。
---

# 开源合规与 BYOF 政策

PaeoniaOS 是将 HarmonyOS 与 OpenHarmony 移植到非原生硬件的独立开源项目（提供 BSP 适配层、内核校验工具、图形恢复与工作区清单），**并非独立操作系统**。本社区与华为、海思、开放原子开源基金会、小米、高通、联发科、苹果、OPPO、Arm 及任何终端厂商均无隶属或背书关系。

## Git 仓与 Releases 零闭源边界

`PaeoniaOS` 与 `PaeoniaOS-Devices` 公开仓仅收录纯 UTF-8 源码、声明式清单、文档、矢量 `.svg`、允许目录（`docs/`/`brand/`/`assets/`）内的文档配图及有效相对软链。编译产物、闭源固件、商业包与非 OFL 字体（`.so`、`.ko`、`.img`、`.erofs`、`.hap`、`.apk`、`.ta`、`.bin`、`.fw`、`.dtb`、`.dtbo`、`.ttf`、`.otf`、`.sdf`）一律由 CI 拦截。

GitHub Releases 遵循同样零闭源规则，仅可发布由公开源码透明构建并附校验和与溯源说明的开源产物。

## 许可证隔离矩阵

| 适用范围 | 许可证 | 隔离规则 |
| :--- | :--- | :--- |
| `.github`、`gki-sdk`、`mesa-ohos` | `MIT` | 组织治理、CI、离线工具与 Mesa WSI |
| `PaeoniaOS/docs` | `CC-BY-4.0` + `Apache-2.0` | 文档正文 `CC-BY-4.0`；脚本与主题 `Apache-2.0` |
| `PaeoniaOS`、`core`、`builder`、`devices`、`*-bsp` | `Apache-2.0` | 纯用户态，仅经 Linux UAPI 交互 |
| `PaeoniaOS/recovery` | `Apache-2.0` + `MIT` | C11 核心 + LVGL；`f2fs-tools` 仓外拉取 |
| `ohos-kernel-drivers`、`*-kernel` | `GPL-2.0-only` | 内核补丁、`.dts` 与树外 `.ko` 源码 |
| `PaeoniaOS/plugin` | 多协议隔离 | 按插件目录独立隔离（`plugins/<id>/`） |

## 路线 A（纯开源）与路线 B（本地 BYOF）

- **路线 A（`ohos-oss`）**：仅基于上游开源 OpenHarmony 与 Mesa 3D 构建（闭源 `0` 字节），不直接运行商用闭源鸿蒙 HAP 或闭源 HMS Core。
- **路线 B（`hmos-donor`）**：全程在机主本机 Git 目录之外执行，只读复用本人已解锁设备的 `vendor`/`odm`/`vendor_boot`/`dtbo` 分区；社区永不托管或二次分发零售镜像。
- **外部只读拆包工具**：若启用 `haucet-readonly`，须由用户自行安装 [`ljlVink/haucet`][haucet]（`GPL-3.0-only`）并仅以子进程调用只读子命令；PaeoniaOS 不内嵌也不分发。

## 安全边界、商标、DCO 与权利人联系

- 仅面向用户合法持有并自行解锁的设备，禁止绕过云端激活锁、伪造商业认证或提取 DRM 私钥。生物识别与密钥库执行 `Fail-Closed`，官方分支不含内核 Root 或隐藏补丁。
- 双组织全部 16 座公开仓的非合并提交须附带 DCO 1.1（`Signed-off-by: Name <user@domain.tld>`，详规见 [`LEGAL.zh-CN.md`][legal]）。
- 权利人或安全反馈：提交公开 [Issue][issues] 或 [私密安全通告][sec]。连续 6 个月无维护且存在未解决启动或 SELinux 回归的机型标为 `Archived / Seeking Maintainer`。

[haucet]: https://github.com/ljlVink/haucet
[legal]: https://github.com/PaeoniaOS/.github/blob/main/LEGAL.zh-CN.md
[issues]: https://github.com/PaeoniaOS/.github/issues
[sec]: https://github.com/PaeoniaOS/.github/security/advisories/new
