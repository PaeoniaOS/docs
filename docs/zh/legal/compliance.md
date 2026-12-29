# 开源合规与本地 BYOF 政策

PaeoniaOS 是面向非原生硬件的 HarmonyOS / OpenHarmony 开源移植项目（提供 BSP 适配层、内核校验、图形恢复与调测工具），并非独立操作系统。本社区与华为、海思、开放原子开源基金会、小米、高通、联发科、苹果、OPPO、Arm 或任何终端厂商均无隶属、合作或背书关系，文中出现的商标仅用于标明硬件兼容范围。

## Git 源码仓与 Releases 边界

`PaeoniaOS` 与 `PaeoniaOS-Devices` 公开仓仅收录纯 UTF-8 源码、YAML/JSON 配方、文档、矢量 `.svg`、位于 `docs/`/`brand/`/`assets/` 的文档配图以及有效相对软链。编译产物、闭源固件、商业应用包以及非 OFL 字体或字形轮廓（`.so`、`.ko`、`.img`、`.erofs`、`.hap`、`.apk`、`.ta`、`.bin`、`.fw`、`.dtb`、`.dtbo`、`.aml`、`.o`、`.a`、`.pyc`、`.ttf`、`.otf`、`.sdf`）一律禁止进入 Git 历史。

GitHub Releases 遵循同样的零厂商闭源规则，仅可发布由公开源码透明构建、附带校验和与源码溯源的开源产物，许可证与所在仓库保持一致（`Apache-2.0`、`MIT` 或 `GPL-2.0-only` / `GPL-2.0-or-later`）。

## 许可证隔离边界

| 仓库 / 范围 | 许可证 | 适用范围与隔离边界 |
| :--- | :--- | :--- |
| `PaeoniaOS/.github`、`PaeoniaOS-Devices/.github`、`PaeoniaOS/gki-sdk`、`PaeoniaOS/mesa-ohos` | `MIT` | 治理文档、CI 工作流、纯 Python 离线 GKI 工具，以及 Mesa OpenHarmony WSI 补丁与 ICD 模板。 |
| `PaeoniaOS/docs` | `CC-BY-4.0` + `Apache-2.0` | 文档正文遵循 `CC-BY-4.0`（`LICENSE`）；`scripts/check_hygiene.py` 与 VitePress 主题代码遵循 `Apache-2.0`（`LICENSE-APACHE`）。 |
| `PaeoniaOS/PaeoniaOS`、`PaeoniaOS/core`、`PaeoniaOS/builder`、`PaeoniaOS/devices`、`PaeoniaOS-Devices/*-bsp` | `Apache-2.0` | 工作区引导（`./paeonia`、`manifests/`）、运行时桥接、构建 CLI、机型清单与用户态 BSP，仅经 `Linux-syscall-note` UAPI 与内核交互。 |
| `PaeoniaOS/recovery` | `Apache-2.0` + `MIT` | 纯 C11 核心（`Apache-2.0`）、上游 LVGL v9.2.2（`MIT`，已裁剪未启用的 `lv_font_simsun_{14,16}_cjk.c`）、SIL OFL 1.1 `Noto Sans Medium` SDF 数据；`GPL-2.0-only` 的 `f2fs-tools` 在构建期外部拉取。 |
| `PaeoniaOS/ohos-kernel-drivers`、`PaeoniaOS-Devices/*-kernel` | `GPL-2.0-only` | 跨芯片与单芯片 Linux 内核驱动、补丁序列、`.dts`/`.dtsi`/`.asl` 叠加层、Kconfig 片段与树外 `.ko` 源码，保留上游版权声明。 |
| `PaeoniaOS/plugin` | 多协议隔离 | 按插件目录独立隔离（不与核心层静态链接，依据 `GPLv2 Section 2`）。在 `Apache-2.0` 宿主进程内 `dlopen` 载入 `GPL-2.0-or-later` 插件（如 `cb1-hdr`）时按 `GPL-3.0-or-later` 运行；需宿主维持纯 `Apache-2.0` 时改走独立进程 CLI/IPC。 |

## 路线 A（纯开源）与路线 B（本地 BYOF）

- **路线 A（纯开源）**（`ohos-oss`）直接基于上游开源 OpenHarmony 构建，不含闭源二进制。可通过 `paeonia-builder open-base-info` 与 `ohos-plan --dry-run`（兼容别名 `uniohos-builder`）查看 `paeonia-ohos-open-base-<arch>.erofs` 规格；商用闭源鸿蒙 HAP 与闭源 HMS Core 不可直接在路线 A（纯开源）中运行。
- **路线 B（本地 BYOF）**（`hmos-donor`）全程在设备持有人本机（Git 目录之外）完成：从本人合法解锁设备只读备份 `vendor`、`odm`、`vendor_boot`、`dtbo` 分区，再用 `paeonia-builder validate-device` 与 `byof-plan --dry-run` 规划本地合成（仍受解锁 BL 与 `OUCS 631008` / `DCM 12000012` 平台约束）。社区不托管、镜像或二次分发提取自零售设备的厂商镜像。
- 如选用外部只读拆包工具 [`ljlVink/haucet`](https://github.com/ljlVink/haucet)（`GPL-3.0-only`），须由用户自行安装并在仓外以独立子进程调用只读命令（`online`、`unpack`、`partition-info`、`oeminfo`、`entropy`）。PaeoniaOS（`Apache-2.0`）不内嵌、不二次分发、不重授权任何 `GPL-3.0-only` 源码或二进制。

## 安全边界、商标规范与 DCO 1.1

项目仅面向用户合法持有并自行解锁的设备，禁止绕过云端激活锁、伪造商业认证或提取 DRM 私钥。生物识别与硬件密钥库执行 `Fail-Closed`，官方分支不包含内核 Root 框架或挂载隐藏/反检测补丁。

源码、脚本、文件名与公开文档中不嵌入未经授权的第三方商业商标，统一采用中性技术表述。

双组织所有非合并提交须附带含点号域名的 `Signed-off-by: Name <user@domain.tld>` 签署行（`git commit -s`）。双组织现役全部 16 座公开仓（`PaeoniaOS` 11 座、`PaeoniaOS-Devices` 5 座）均接入 `reusable-hygiene-gate.yml` 或 `.github` 自检工作流；完整提交范围判定见 [`LEGAL.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.zh-CN.md)。`PaeoniaOS` 公开仓默认 `.github/CODEOWNERS` 为 `* @Hi-Jiajun`（`team-core-maintainers` 保留 `maintain` 协作权，需审阅时手动 `@`）。

## 权利人反馈与停更机型归档

如对文件来源、署名或表述有疑义，请在 [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) 提交公开 Issue，或通过 [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new) 提交私密报告，注明仓库名、文件路径与处理诉求。

连续 6 个月无维护且存在未解决启动或稳定性回归的机型，按 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md) 标记为 `Archived / Seeking Maintainer`。
