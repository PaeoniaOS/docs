# 参与贡献、DCO 签名与团队治理

向 [`PaeoniaOS`](https://github.com/PaeoniaOS) 与 [`PaeoniaOS-Devices`](https://github.com/PaeoniaOS-Devices) 提交 PR 须满足 DCO 1.1 签名、SPDX 许可头以及对应仓库的本地卫生与构建检查。

## Developer Certificate of Origin（DCO 1.1）

所有非合并提交须附带 [DCO 1.1](https://developercertificate.org/) 的 `Signed-off-by:` 尾部声明（`git commit -s`）。不希望公开个人邮箱时可使用 GitHub no-reply 地址（CI 同样接受常规个人或工作邮箱）：

```bash
git config user.name "YourGitHubHandle"
git config user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
git commit -s -m "feat(vdi): add panel mode timing parser"
```

## 仓库归口路由

| 贡献范围 | 目标仓库 | 许可证 |
| :--- | :--- | :--- |
| 工作区清单（`manifests/`）与 `./paeonia` CLI | [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) | `Apache-2.0` |
| 跨芯片运行时（`early-bringup`、`sidecar-runtime`、`hybris-bridge`、`android-container`、`device-parts`） | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `Apache-2.0` |
| 跨芯片图形恢复环境（PaeoniaOS Recovery：`LVGL`、`Fastbootd`、`HDC Sideload`、`liblp`） | [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `Apache-2.0` + `MIT` |
| 设备 Schema、`paeonia-builder` CLI、通用 `fs-tools` 与 `MS_BIND` 热挂载调试工具 | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `Apache-2.0` |
| 纯 Python GKI ABI/KMI/KCFI/BTF/FDT 离线验证脚本 | [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `MIT` |
| 跨芯片共享的 OpenHarmony Linux 内核驱动 | [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) | `GPL-2.0-only` |
| Mesa OpenHarmony WSI 补丁与 Vulkan/OpenGL ICD 模板 | [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) | `MIT` |
| 设备清单（`devices/<厂商>/<代号>/device.yaml`、`capabilities.json`） | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `Apache-2.0` |
| 可选独立多协议扩展插件（`plugins/<id>/`） | [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | 按插件独立 |
| 双语 VitePress 文档站与系统架构文档 | [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `CC-BY-4.0` |
| 芯片用户态硬件适配（`common/`）与板级配置（`profiles/<厂商>/<代号>/`） | `PaeoniaOS-Devices/<厂商>-<芯片>-bsp` | `Apache-2.0` |
| 纯文本 `.dts`/`.dtsi`/`.asl` 叠加层、内核补丁栈与树外 `.ko` 源码 | `PaeoniaOS-Devices/<厂商>-<芯片>-kernel` | `GPL-2.0-only` |

完整 22 仓拓扑见 [快速开始与仓库总览](/zh/guide/getting-started)，芯片级纯开源三轨见 [芯片级纯开源 K/U/F 替代轨](/zh/architecture/open-silicon-tracks)，优先级队列见 [公开工程路线图](/zh/community/roadmap)。

## PR 审阅与 `CODEOWNERS`

`PaeoniaOS` 公开仓默认 `.github/CODEOWNERS` 为 `* @Hi-Jiajun`。`team-core-maintainers` 成员保留 `maintain` 协作权但不触发全仓 PR 自动邮件通知，需要特定维护者审阅时请在 PR 中主动 `@`。

## 提交 PR 前本地检查

提交 PR 前按目标仓库执行对应验证入口：

| 仓库分组 | 涵盖仓库 | 本地验证入口 |
| :--- | :--- | :--- |
| 含 `scripts/check_hygiene.py` 仓库（13 座） | `PaeoniaOS/{docs,core,builder,gki-sdk,devices,plugin,recovery}`、`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`、`Hi-Jiajun/{xiaomi-dijun-devicetree,OmniSU,xiaomi-xring-o1-kernel-modules,xiaomi-xring-o1-user-drivers,xiaomi-xring-o1-firmware}` | `python3 scripts/check_hygiene.py`（3 座 `xiaomi-xring-o1-*` 仓另跑 `python3 scripts/check_repo_hygiene.py --root . --check-dco`，并执行各仓 `make` / `unittest`） |
| 工作区、驱动、内核与 Charlotte 仓（6 座） | `PaeoniaOS/{PaeoniaOS,ohos-kernel-drivers,mesa-ohos}`、`PaeoniaOS-Devices/{xiaomi-xring-o1-kernel,hisilicon-charlotte-bsp,hisilicon-charlotte-kernel}` | `make verify`（`xiaomi-xring-o1-kernel`）及各自 `.github/workflows/ci.yml` + 共享 `reusable-hygiene-gate.yml` |
| 组织治理仓（2 座） | `PaeoniaOS/.github`、`PaeoniaOS-Devices/.github` | `.github/workflows/hygiene-selfcheck.yml`（YAML 语法、`CODEOWNERS`、零检出 PR 助手规则） |
| 无线研究仓（1 座） | `Hi-Jiajun/mt6639-wifi7-dijun` | `find modules tools tests -type f -name '*.sh' -print0 \| xargs -0 -n 1 sh -n` 与 `python3 -m unittest discover -s tests -v` |

合并前须满足的通用要求：

- 全部 22 座公开仓统一禁止提交闭源二进制、NUL 字节、私钥与个人开发机路径（`/home/<user>/`），且须通过 DCO 1.1 签名（`git commit -s`）。其中 21 座仓库（双组织 16 座 + 个人 5 座）由脚本或 CI 自动校验卫生与 DCO；`Hi-Jiajun/mt6639-wifi7-dijun` 的 CI 当前运行 `sh -n` 与 `unittest discover`，卫生与 DCO 在 PR 人工审阅阶段核验。
- 新增源码文件顶部须标注与目标仓库一致的 `SPDX-License-Identifier:`。
- GitHub Actions `ubuntu-latest`（Ubuntu 24.04）默认启用 `-D_FORTIFY_SOURCE=3`，C/C++ 改动请先在本地以 `-O2 -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3` 及仓内 Sanitizer 目标（`make CC=clang verify`、`make test-sanitizers`）跑通单测。
- 中英文文档分别维护（`.md` + `.zh-CN.md`，文档站为 `docs/` + `docs/zh/`），提交前确认零死链。

## 提交与 PR 联动更新文档规范

凡推送代码或发起 PR（尤其是新增或变更功能、CLI、阶段状态、设备/BSP/内核仓发布或里程碑推进），未完成关联文档同步前不宣告完整收口：

- **本仓双语 README 同步**：修改公开接口、CLI 子命令/参数、目录结构或构建校验命令时，必须在同一仓库同步更新 `README.md` 与 `README.zh-CN.md`。
- **跨仓里程碑与状态联动**：跨仓里程碑推进、新能力合入或设备阶段变化时，必须联动更新 `PaeoniaOS/docs`（双语机型/指引页与 `docs/public/llms.txt`）、`PaeoniaOS/PaeoniaOS`（`manifests/devices.toml` 与 `README*.md`）、`PaeoniaOS/devices`（`PORTING-MATRIX*.md` 与 `device.yaml`）、组织主页 `profile/README*.md` 及兄弟公开仓互链。
- **`Draft` PR 纪律与组织默认模板**：未完成本地自测或尚未同步关联文档前，PR 必须保持 `Draft` 状态；[`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github/blob/main/.github/PULL_REQUEST_TEMPLATE.md) 与 [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github/blob/main/.github/PULL_REQUEST_TEMPLATE.md) 提供的组织级默认 PR 模板已内置对应勾选项并全组织自动继承。

### 设备、BSP 与内核仓 6 项联动收口清单

1. **官网文档（`PaeoniaOS/docs`）**：同步双语机型页、[设备支持矩阵](/zh/devices/) 与 `docs/public/llms.txt`。
2. **旗舰主仓（`PaeoniaOS/PaeoniaOS`）**：同步 `manifests/devices.toml` 与双语 `README*.md`。
3. **机型登记仓（`PaeoniaOS/devices`）**：同步 `PORTING-MATRIX.md`、`PORTING-MATRIX.zh-CN.md` 与 `devices/<厂商>/<代号>/device.yaml`。
4. **组织主页（`PaeoniaOS-Devices/.github`）**：更新 `profile/README.md` 与 `profile/README.zh-CN.md`（涉及双组织拓扑变更时一并更新 `PaeoniaOS/.github`）。
5. **兄弟公开仓互链（`*-bsp` / `*-kernel`）**：对齐配对公开仓互相引用链接，并消除“待合入”等过渡表述。
6. **私有仓规范与零闭源二进制**：私有仓（`*-overlay`、`*-firmware`、`*-dev`、`qualcomm-common`）仅用行内代码标注，保持零 404 外链与零闭源二进制。

## 新芯片团队入驻（`PaeoniaOS-Devices`）

按 [`TEAM-GOVERNANCE.zh-CN.md`](https://github.com/PaeoniaOS-Devices/.github/blob/main/TEAM-GOVERNANCE.zh-CN.md) 执行：

1. 携带 Stage 0 或 Stage 1 实机日志，在 [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) 提交 New Device / Silicon Intake Issue。
2. 维护者在 `PaeoniaOS-Devices` 创建 `2+2` 仓库组（`<厂商>-<芯片>-bsp` 为 `Apache-2.0`，`<厂商>-<芯片>-kernel` 为 `GPL-2.0-only`，按需配套 `<品牌>-<代号>-{overlay,firmware}` 或跨代共享仓如 `qualcomm-common`），并向 `@PaeoniaOS-Devices/team-<厂商>-<芯片>` 授予 `maintain` 权限。
3. 接收 PR 前启用 `PaeoniaOS/.github/.github/workflows/reusable-hygiene-gate.yml@main` 与 `main` 分支保护。
4. 在 [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) 登记各机型清单。

## 品牌视觉与标志使用

官方标志（[`brand/BRAND.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/brand/BRAND.zh-CN.md)）为纯平无渐变 7 路径牡丹矢量（`1024x1024` viewBox，零位图、零外框底板），配色为 `#D62846`、`#F38FA3` 与 `#23644C`，适配深浅背景。横版字标（`HarmonyOS Sans`，Huawei Free Commercial License）仅以静态 SVG `<path>` 分发，仓内不含 `.ttf`。使用时保留不少于图标宽度 15% 的留白，且不得暗示与硬件厂商存在官方背书关系。
