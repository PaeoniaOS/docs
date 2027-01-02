---
title: 参与贡献、DCO 签名与联动规范
description: DCO 1.1 签署规范、提交前本地验证入口、Push/PR 跨仓文档联动政策与设备发布 6 项收口清单。
---

# 参与贡献、DCO 签名与联动规范

向 [`PaeoniaOS`][org] 与 [`PaeoniaOS-Devices`][dev-org] 提交 PR 须通过 DCO 1.1 签署、SPDX 许可头、零二进制检查与本地卫生/构建验证。改动归仓路由见 [技术参考反查枢纽](/zh/reference/)。

## 1. DCO 1.1 提交签署

所有非合并提交须带 [DCO 1.1][dco] 的 `Signed-off-by:` 尾注（`git commit -s`）：

```bash
git config user.name "YourGitHubHandle"
git config user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
git commit -s -m "feat(vdi): add panel mode timing parser"
```

## 2. 提交前本地验证入口

| 仓库分组 | 本地验证命令 |
| :--- | :--- |
| 全部公开仓（16 座） | `./paeonia hygiene`（`hygiene_gate.py`）+ `make` / `unittest` |
| 主仓、复用池与 Charlotte（6 座） | `ci.yml` + `reusable-hygiene-gate.yml`（或 `make verify`） |
| 组织治理 `.github` 仓（2 座） | `hygiene-selfcheck.yml`（YAML 与 `CODEOWNERS`） |
| 无线伴生仓（`mt6639`） | 脚本 `sh -n` + `unittest discover -s tests` |

通用合并门槛：

- 零闭源二进制、零 NUL 字节、零私钥与零个人 `/home/<user>/` 路径。
- 新增源码顶部标注与仓库一致的 `SPDX-License-Identifier:`。
- C/C++ 改动需在本地以 `-O2 -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3` 及仓内 Sanitizer 目标（`make CC=clang verify`、`make test-sanitizers`）跑通单测以匹配 Ubuntu 24.04 CI。
- 中英文文档同步维护且零死链；撰写或修订文档与移植教程时须遵循 [`CONTRIBUTING-DOCS.md`][docs-style]（7 段章节骨架、RFC 规范语体、双主题 `resvg` 审图与 `scripts/check_doc_style.py` 门禁）。

## 3. 提交与 PR 跨仓联动文档规范

凡新增或变更公开功能、CLI、阶段状态或设备里程碑，未完成关联文档同步前不宣告完整收口：

- **本仓双语 README 同步**：改公开接口、CLI 参数、目录结构或验证命令时，同仓同步更新 `README.md` 与 `README.zh-CN.md`。
- **跨仓里程碑联动**：同步更新 `PaeoniaOS/docs`、`PaeoniaOS/PaeoniaOS`、`PaeoniaOS/devices`、组织 `profile/README*.md` 与兄弟公开仓互链。
- **`Draft` PR 纪律**：本地自测与文档联动完成前保持 `Draft`（已内置于组织默认 PR 模板）。

### 设备、BSP 与内核仓 6 项联动收口清单

1. **官网文档（`PaeoniaOS/docs`）**：同步双语机型页与 [设备支持](/zh/devices/)；`llms*.txt` 与 `.md` 镜像由 `npm run docs:build` 自动生成。
2. **旗舰主仓（`PaeoniaOS/PaeoniaOS`）**：同步 `manifests/devices.toml` 与双语 `README*.md`。
3. **机型登记仓（`PaeoniaOS/devices`）**：同步 `PORTING-MATRIX*.md` 与 `devices/<厂商>/<代号>/device.yaml`。
4. **组织主页（`PaeoniaOS-Devices/.github`）**：更新 `profile/README*.md`（涉及双组织拓扑变更时一并更新 `PaeoniaOS/.github`）。
5. **兄弟公开仓互链（`*-bsp` / `*-kernel`）**：对齐配对公开仓互相引用，消除“待合入”等过渡表述。
6. **私有仓零 404 规范**：私有仓（`*-overlay`、`*-firmware`、`qualcomm-common`）一律行内代码标注，保持零外网 404 与零闭源二进制。

## 4. 新芯片入驻与品牌视觉

- **新芯片准入与 2+2 归仓**：先看 1 页纸 [2+2 代码同步落位一页纸指南](/zh/porting/sync-guide)，按 [`TEAM-GOVERNANCE.zh-CN.md`][gov] 携带 Stage 0/1 实机日志在 [`PaeoniaOS/.github/issues`][issues] 提交 Intake Issue，由维护者建立 `2+2` 仓并开启 `reusable-hygiene-gate.yml` 与 `main` 保护。
- **CODEOWNERS**：`PaeoniaOS` 公开仓默认 `* @Hi-Jiajun`，核心维护者保留 `maintain` 权限，需要审阅时手动 `@`。
- **品牌标志**：官方纯平 7 路径牡丹矢量（`#D62846`、`#F38FA3`、`#23644C`）见 [`brand/BRAND.zh-CN.md`][brand]，使用时保留 `>= 15%` 留白且不得暗示官方背书。

[org]: https://github.com/PaeoniaOS
[dev-org]: https://github.com/PaeoniaOS-Devices
[dco]: https://developercertificate.org/
[gov]: https://github.com/PaeoniaOS-Devices/.github/blob/main/TEAM-GOVERNANCE.zh-CN.md
[issues]: https://github.com/PaeoniaOS/.github/issues
[brand]: https://github.com/PaeoniaOS/.github/blob/main/brand/BRAND.zh-CN.md
[docs-style]: https://github.com/PaeoniaOS/docs/blob/main/CONTRIBUTING-DOCS.md
