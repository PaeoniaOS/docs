# 参与贡献、DCO 签名与团队治理

向 [`PaeoniaOS`](https://github.com/PaeoniaOS) 或 [`PaeoniaOS-Devices`](https://github.com/PaeoniaOS-Devices) 提交代码、设备档案或文档时，请遵循以下清晰、轻量的工程协作流程。

## 1. Developer Certificate of Origin（DCO 1.1）签名

每次提交均须附带 [DCO 1.1](https://developercertificate.org/) 的 `Signed-off-by:` 尾部声明（使用 `git commit -s` 自动附加）。如不希望在公开 Git 历史中暴露个人邮箱，可配置 GitHub no-reply 邮箱（CI 同样接受常规个人或工作邮箱）：

```bash
git config user.name "YourGitHubHandle"
git config user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
git commit -s -m "feat(vdi): add panel mode timing parser"
```

## 2. 仓库路由表（零重复分工）

| 贡献内容类型 | 目标仓库 | 许可证 |
| :--- | :--- | :--- |
| 跨芯片核心运行态（`early-bringup`、`sidecar-runtime`、`hybris-bridge`、`android-container`、`device-parts`） | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `Apache-2.0` |
| 跨芯片图形恢复核心（`LVGL`、`Fastbootd`、`HDC Sideload`、`liblp`） | [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `Apache-2.0` |
| 主机侧真机测试、实时投屏、多源日志脱敏取证与租约门控自动化平台 | [`PaeoniaOS/uniodeck`](https://github.com/PaeoniaOS/uniodeck) | `Apache-2.0` |
| 设备 Schema、`paeonia-builder` CLI、通用 `fs-tools` 与 `hotbind` 工装 | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `Apache-2.0` |
| 纯 Python GKI ABI/KMI/KCFI/BTF/FDT 离线验证脚本 | [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `MIT` |
| 设备注册档案（`devices/<厂商>/<代号>/device.yaml`、`capabilities.json`） | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `Apache-2.0` |
| 可选独立多协议扩展插件（`plugins/<id>/`） | [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | 按插件独立 |
| 双语 VitePress 文档站与系统架构文档 | [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `CC-BY-4.0` |
| 芯片用户态硬件适配（`common/`）与板级配置（`profiles/<厂商>/<代号>/`） | `PaeoniaOS-Devices/<厂商>-<芯片>-bsp` | `Apache-2.0` |
| 纯文本 `.dts`/`.dtsi`/`.asl` 叠加层、内核补丁栈与开源树外 `.ko` 源码 | `PaeoniaOS-Devices/<厂商>-<芯片>-kernel` | `GPL-2.0-only` |

完整全生态 20 仓归仓速查表见 [快速开始与仓库总览](/zh/guide/getting-started)，芯片级纯开源三轨见 [芯片级纯开源 K/U/F 替代轨](/zh/architecture/open-silicon-tracks)，优先级队列见 [公开工程路线图](/zh/community/roadmap)。

## 3. 提交 PR 前本地检查清单

1. **按目标仓库运行对应本地验证入口**：
   提交 PR 前，请依据目标仓库 README 与 CI 工作流执行对应检查：

   | 仓库分组 | 涵盖仓库 | 本地验证入口 |
   | :--- | :--- | :--- |
   | **含 `scripts/check_hygiene.py` 仓库（`13` 座）** | `PaeoniaOS/{docs,core,builder,gki-sdk,devices,plugin,recovery}`、`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`、`Hi-Jiajun/{xiaomi-dijun-devicetree,unisu,xiaomi-xring-o1-kernel-modules,xiaomi-xring-o1-user-drivers,xiaomi-xring-o1-firmware}` | `python3 scripts/check_hygiene.py`（其中 3 座 `xiaomi-xring-o1-*` 芯片仓另须运行 `python3 scripts/check_repo_hygiene.py --root . --check-dco`，并按各仓 README 运行 `make` / `unittest` 套件） |
   | **组织治理仓库（`2` 座）** | `PaeoniaOS/.github`、`PaeoniaOS-Devices/.github` | 由 `.github/workflows/hygiene-selfcheck.yml` 校验（YAML 语法、`CODEOWNERS`、零检出 PR 助手规则） |
   | **UnioDeck 真机测试平台（`1` 座）** | `PaeoniaOS/uniodeck` | 由 `.github/workflows/ci.yml` 仓内独立卫生与 DCO 作业校验，并运行 `cargo test --workspace`、`make -C device-agent host` 与 `pnpm --filter @uniodeck/ui test` |
   | **XRING O1 内核与麒麟初始仓（`3` 座）** | `PaeoniaOS-Devices/xiaomi-xring-o1-kernel`、`PaeoniaOS-Devices/hisilicon-kirin9000c-{bsp,kernel}` | `make verify`（`xiaomi-xring-o1-kernel`）及各自 `.github/workflows/ci.yml` + 共享 `reusable-hygiene-gate.yml` |
   | **MT6639 无线研究仓（`1` 座）** | `Hi-Jiajun/mt6639-wifi7-dijun` | `find modules tools tests -type f -name '*.sh' -print0 \| xargs -0 -n 1 sh -n` 与 `python3 -m unittest discover -s tests -v` |

   - **贡献者统一合规要求（全部 `20` 仓）**：无论各仓 CI 自动化覆盖颗粒度如何，面向全部 20 座公开仓的提交均须遵守零闭源二进制（遵循已登记的单仓白名单例外）、零 NUL 字节、零私钥、零个人开发机路径（`/home/<用户>/`）以及合法的 DCO 1.1 `Signed-off-by: Name <email>` 签署规范（`git commit -s`）。
   - **各仓 CI 自动门禁实际覆盖范围（`19` 仓自动化卫生与 DCO 门禁 + `1` 仓 PR 人工审查核验）**：前 `19` 座仓库（`13` 座复用共享 `reusable-hygiene-gate.yml` 的双组织仓 + `PaeoniaOS/uniodeck` 独立 `.github/workflows/ci.yml` + 芯片 `3` 仓 + `Hi-Jiajun/unisu` + `Hi-Jiajun/xiaomi-dijun-devicetree`）均由自动化脚本或 CI 校验仓库卫生与 DCO 1.1；`Hi-Jiajun/mt6639-wifi7-dijun` 当前 `.github/workflows/ci.yml` 仅自动执行 Shell 语法检查（`sh -n`）与 Python 离线单元测试（`unittest discover`），其 DCO 1.1 与卫生合规在 PR 人工审查阶段核验。
2. **补充匹配的 SPDX 许可头**：新增源码文件顶部须标注与目标仓库一致的 `SPDX-License-Identifier:`。
3. **对齐 Ubuntu 24.04 编译强化选项**：GitHub Actions `ubuntu-latest`（Ubuntu 24.04）默认开启 `-D_FORTIFY_SOURCE=3`，C/C++ 变更建议本地先以 `-O2 -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3` 与 ASan/UBSan/TSan 跑通主机单测（`make CC=clang verify`、`make test-sanitizers`）。
4. **保持中英文档分离与零死链**：公开仓库主文档为纯英文，中文内容放在独立的 `.zh-CN.md`（文档站放在 `docs/zh/`）中。

## 4. 新芯片团队入驻流程（`PaeoniaOS-Devices`）

依据 [`TEAM-GOVERNANCE.zh-CN.md`](https://github.com/PaeoniaOS-Devices/.github/blob/main/TEAM-GOVERNANCE.zh-CN.md)：

1. 携带 Stage 0 或 Stage 1 实证日志，在 [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) 提交 **New Device / Silicon Intake** Issue。
2. 核心维护者在 `PaeoniaOS-Devices` 创建 `<厂商>-<芯片>-bsp`（`Apache-2.0`）与 `<厂商>-<芯片>-kernel`（`GPL-2.0-only`），并将 `Maintain` 权限授予 `@PaeoniaOS-Devices/team-<厂商>-<芯片>`。
3. 启用 `PaeoniaOS/.github/.github/workflows/reusable-hygiene-gate.yml@main` 与 `main` 分支保护。
4. 在 [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) 注册每款支持机型的声明式清单。

## 5. 品牌视觉与标志使用提示

官方标志（[`brand/BRAND.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/brand/BRAND.zh-CN.md)）为纯平无渐变 7 路径牡丹矢量（`1024x1024` viewBox，零位图、零外框底板）：国色朱绯 `#D62846`、柔绯 `#F38FA3` 与古玉苍柏绿 `#23644C`，黑白双底通用；横版字标 `Wordmark set in HarmonyOS Sans (Huawei Free Commercial License)` 仅以纯 SVG 静态路径分发（仓内零 `.ttf`）。使用时请保留不少于图标宽度 15% 的留白，且不得暗示与任何硬件厂商存在官方背书关系。
