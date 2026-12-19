# 开源合规与本地 BYOF 政策

> **法律与商标非官方免责声明**
>
> **PaeoniaOS** 是面向非原生硬件的 HarmonyOS 与 OpenHarmony 移植的独立非营利开源技术社区。
> 1. **非官方声明**：本社区与华为技术有限公司（Huawei）、海思（HiSilicon）、开放原子开源基金会（OpenAtom Foundation）、小米科技有限责任公司（Xiaomi）、高通（Qualcomm）、联发科（MediaTek）、Arm Limited 或任何终端厂商**均无隶属、合作、授权或官方背书关系**。文中出现的 `OpenHarmony`、`HarmonyOS`、`鸿蒙`、`HiSilicon`、`Kirin`、`Qingyun`、`Xiaomi`、`HyperOS`、`XRING`、`玄戒`、`Snapdragon`、`Dimensity`、`Arm` 等名称均归各自权利人所有，仅用于客观说明硬件兼容范围。
> 2. **零专有二进制托管**：`PaeoniaOS` 与 `PaeoniaOS-Devices` 的 Git 仓库仅存放开源代码、构建配方与文档，**不存储、托管或再分发任何提取自商业设备的系统镜像、闭源动态库、闭源内核模块、可信应用、闭源固件或商业应用包**。

## 1. Git 源码仓与 GitHub Releases 分发边界

- **Git 源码仓库**：`PaeoniaOS` 与 `PaeoniaOS-Devices` 仅收录纯 UTF-8 源码、声明式 YAML/JSON 配方、文档、矢量 `.svg`、位于 `docs/`/`brand/`/`assets/` 内的文档配图以及有效相对软链。严禁向 Git 历史提交任何编译产物、闭源固件、商业包或非 OFL 字体/字形轮廓（`.so`、`.ko`、`.img`、`.erofs`、`.hap`、`.apk`、`.ta`、`.bin`、`.fw`、`.dtb`、`.dtbo`、`.aml`、`.o`、`.a`、`.pyc`、`.ttf`、`.otf`、`.sdf`）。
- **经批准的单仓白名单例外（`PaeoniaOS/uniodeck`）**：[`PaeoniaOS/uniodeck`](https://github.com/PaeoniaOS/uniodeck) 获组织正式批准仅限保留 **`33` 个可由仓内脚本确定性重建的协议黄金测试向量**（`protocol/vectors/*.bin`，由 `protocol/vectors/generate_vectors.py` 生成、在 `protocol/vectors/golden_frames.json` 中记录可重建的预期十六进制字节清单，并由 `crates/uniodeck-proto/tests/golden_vectors.rs` 逐字节校验）以及 **`4` 个应用 PNG 图标**（`desktop-tauri/src-tauri/icons/128x128.png`、`desktop-tauri/src-tauri/icons/32x32.png`、`desktop-tauri/src-tauri/icons/icon.png` 与 `ui-web/src/assets/uniodeck-icon.png`）。其余所有仓库严禁提交 `.bin` 或非文档图片，所有仓库均严禁提交任何专有固件或编译二进制。
- **GitHub Releases**：**零专有厂商闭源固件托管**；仅允许托管由公开源码经透明构建、附带校验和与源码溯源的开源产物（按各仓库对应 OSI 协议发布，含 `Apache-2.0`、`MIT` 以及 `GPL-2.0` 内核/插件产物）。

## 2. 全组织许可证物理隔离矩阵

| 仓库 / 范围 | 许可证 | 隔离边界 |
| :--- | :--- | :--- |
| `PaeoniaOS/.github`、`PaeoniaOS-Devices/.github`、`PaeoniaOS/gki-sdk` | `MIT` | 治理文档、CI 工作流与纯 Python 离线验证工具。 |
| `PaeoniaOS/docs` | `CC-BY-4.0` + `Apache-2.0` | 文档站点正文遵循 `CC-BY-4.0`（`LICENSE`）；`scripts/check_hygiene.py` 与 VitePress 主题辅助脚本遵循 `Apache-2.0`（`LICENSE-APACHE`）。 |
| `PaeoniaOS/core`、`PaeoniaOS/builder`、`PaeoniaOS/devices`、`PaeoniaOS-Devices/*-bsp` | `Apache-2.0` | 跨芯片运行态、构建工具、机型清单与用户态 BSP，仅经 `Linux-syscall-note` UAPI 与内核交互。 |
| `PaeoniaOS/uniodeck` | `Apache-2.0`（含嵌入式 `CC0-1.0`/`BSD-2-Clause` 与 `zlib`） | 主机工作台核心采用 `Apache-2.0`，嵌入式 `third_party/monocypher`（`CC0-1.0 / BSD-2-Clause`）与 `third_party/nanopb`（`zlib`）；登记 33 个可重建黄金向量（`protocol/vectors/golden_frames.json`）与 4 个精确路径 PNG 图标白名单，以及仓内独立卫生与 DCO CI（`.github/workflows/ci.yml`）。 |
| `PaeoniaOS/recovery` | `Apache-2.0` + `MIT` | 纯 C11 核心（`Apache-2.0`）、原样 LVGL v9.2.2（`MIT`）、SIL OFL 1.1 `Noto Sans Medium` 预计算 SDF；`GPL-2.0-only` 的 `f2fs-tools` 在构建期外部拉取。 |
| `PaeoniaOS-Devices/*-kernel` | `GPL-2.0-only` | 纯源码内核补丁、`.dts`/`.dtsi`/`.asl` 叠加层与开源树外 `.ko` 源码，完整保留上游版权声明。 |
| `PaeoniaOS/plugin` | 多协议隔离 | 仓库级单纯聚合（`GPLv2 Section 2`）。进程内 `dlopen` 载入 `GPL-2.0-or-later` 插件（如 `cb1-hdr`）至 `Apache-2.0` 宿主按 `GPL-3.0-or-later` 兼容运行；需宿主纯 `Apache-2.0` 时改走独立进程 CLI/IPC。 |

## 3. 方式 A 与方式 B 合规要点

1. **方式 A（纯开源 OpenHarmony 基座）**：
   - 通过 `paeonia-builder open-base-info`（兼容别名 `uniohos-builder`）查看 `Apache-2.0` OpenHarmony 基座规格（`0` 字节闭源二进制）；自动化构建配方与 CI 预览镜像列入后续路线图。
2. **方式 B（本地自有固件 BYOF 合成）**：
   - 设备持有人在本人电脑（Git 目录之外）只读备份本人合法解锁设备的 `vendor`/`odm`/`vendor_boot`/`dtbo` 分区，使用 `paeonia-builder validate-device` 与 `byof-plan --dry-run` 规划本地合成。
   - 社区绝不托管、镜像或再分发提取自零售设备的厂商镜像。

## 4. 安全完整性、商标卫生与 DCO 1.1

- **合法解锁与 `Fail-Closed` 保障**：仅面向用户合法持有并自行解锁的设备；禁止绕过云端激活锁、伪造商业认证或提取 DRM 私钥；生物识别与硬件密钥库严格执行 `Fail-Closed`。
- **零 Root 与零隐藏反检测补丁**：官方分支不包含内核 Root 框架或挂载隐藏补丁。
- **第三方商标中性化**：源码、脚本、文件名与公开文档不混入未经授权的第三方商业商标，统一使用中性技术表述。
- **全仓强制 DCO 1.1 与自动化门禁**：双组织所有非合并提交必须通过 `git commit -s` 附带 `Signed-off-by: Name <user@domain.tld>` 签名并通过自动化卫生与 DCO 1.1 校验——双组织 14 座公开仓中 13 座调用共享 `reusable-hygiene-gate.yml`，[`PaeoniaOS/uniodeck`](https://github.com/PaeoniaOS/uniodeck) 经正式登记采用等效的仓内独立卫生与 DCO 1.1 工作流（`.github/workflows/ci.yml`）；两套门禁执行完全一致的提交范围与正则校验规则：PR 检查 `base..head`（回落 `origin/<base>..HEAD`）内全部非合并提交，`push` 检查有效 `before..HEAD` 内全部非合并提交，无有效 `push` 基准或手动触发（`workflow_dispatch`）时统一回落检查最近一条非合并提交（`git rev-list --no-merges -n 1 HEAD`，自动跳过合并提交），且均严格要求邮箱域名含点号的 `Signed-off-by: Name <user@domain.tld>` 格式。

## 5. 知识产权反馈与停更机型归档

- **权利人联系通道**：如对任何文件、署名或表述有疑义，请在 [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) 提交公开 Issue，或通过 [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new) 提交私密报告，写明仓库名、文件路径与诉求。
- **停更移植归档**：连续 6 个月无维护且存在未解决启动或稳定性回归的机型，依据 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md) 标示为 `Archived / Seeking Maintainer`。
