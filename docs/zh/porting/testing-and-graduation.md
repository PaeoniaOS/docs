---
title: "Ch.09：工程解耦、自动化验收与合入 PaeoniaOS-Devices"
description: 毕业准入规范：涵盖四层真解耦、500/800 单文件体量棘轮、PEP 420 与显式 SSOT、机器先行反假绿测试与 # CI Scope 诚实范围声明、2+2 许可防火墙与私仓脱敏导出、MODULE-PROVENANCE.json、PaeoniaOS/devices 准入 PR 及 sync_ssot.mjs 自动上线。
---

# Ch.09：工程解耦、自动化验收与合入 PaeoniaOS-Devices

本章定义毕业准入（Graduation）阶段规范：将“单台跑通的个人移植原型”整理为可持续维护、可复利给同芯片兄弟机型的规范化开源芯片仓，合入 `PaeoniaOS-Devices` 与 [`PaeoniaOS/devices`][devices-repo]，并由 `PaeoniaOS/docs` 构建期 `sync_ssot.mjs` 自动同步上线至官网。

## 1. 元数据与阶段规格

::: info Graduation 毕业准入规格声明
- **适用阶段**：`Graduation`（四层真解耦、机器先行自动化验收、私仓确定性脱敏导出与组织准入）。
- **适用对象**：全部拟从私有孵化仓（`*-overlay`）毕业进入公开 `PaeoniaOS-Devices` 与 `PaeoniaOS/devices` 的类型 1 跨内核 GKI 移植与类型 2 原生轻量覆盖机型。
- **前置条件**：完成 [Ch.00](/zh/porting/recon-and-baseline) 至 [Ch.08](/zh/porting/recovery-and-release)，已通过 Stage 4A 首启 `Enforcing=1` 验收及 Stage 4B 图形恢复与 A/B 回滚演练。
- **必交付产物**：满足四层解耦与 `profiles/<brand>/<codename>/` 布局的公开 `<vendor>-<soc>-{bsp,kernel}` 仓库、100% SPDX 头与 `MODULE-PROVENANCE.json`、带 `# CI Scope` 声明的离线门禁及 [`PaeoniaOS/devices`][devices-repo] 准入 PR（`device.yaml` + `capabilities.json` + 实证日志）。
- **客观验收命令**：`paeonia-builder validate-device` 全绿（`zero_remote_blobs=True`、`selinux.zero_neverallow=True`）、`hygiene_gate.py --root . --profile default --all-commits` 0 错误 0 警告且 100% DCO 1.1、`validate_registry.py` 全绿且 `MODULE-PROVENANCE.json` 逐文件 SHA-256 校验通过。
:::

## 2. 架构机理与双主题原理图

### 四层真解耦、单文件体量棘轮与显式 SSOT

单机调试阶段的原型极易堆出巨型脚本、跨目录复制代码与按机型拉出的分叉分支，导致第二台同芯片机型接入时维护成本失控。毕业准入强制锁定三条工程结构不变量：

1. **四层职责清晰归位**：跨芯片通用用户态运行时归 [`PaeoniaOS/core`][core-repo]；跨芯片 OHOS 内核驱动归 [`PaeoniaOS/ohos-kernel-drivers`][drv-repo]；跨芯片开源图形配方归 [`PaeoniaOS/mesa-ohos`][mesa-repo]；共享图形恢复引擎归 [`PaeoniaOS/recovery`][rec-repo]；芯片专属逻辑归 `PaeoniaOS-Devices/<vendor>-<soc>-{bsp,kernel}`；同芯片兄弟机型统一在 `main` 分支通过 `profiles/<brand>/<codename>/` 区分板级差异（严禁按机型拉分叉分支）。
2. **单文件体量棘轮**：新建自研生产源码（`.c`、`.cpp`、`.h`、`.rs`、`.py`、`.ts` 等）必须严守 `500` 行软预警与 `800` 行硬封顶；独立测试 `<= 1,000` 行；设备端与运维 Shell 脚本 `<= 300` 行。禁止通过删注释、压排版或 `#include "*.c"` 假拆凑数，亦严禁切碎上游第三方原文件（定制逻辑外置独立文件并只留最小 Hook）。
3. **语言纪律与显式 SSOT**：C/C++ 通过显式上下文结构传参，消除跨编译单元可变全局状态；Python 严守 PEP 420（零 `__init__.py`、零裸 `assert`、零 `sys.path` 变异、通过 `python3 -O -B`）；构建与打包脚本以显式文件清单为唯一真相源，禁用盲目通配扫目录。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch09-2plus2-repo-architecture-zh-light.svg" alt="PaeoniaOS 四层真解耦共享底座、PaeoniaOS-Devices 2+2 芯片仓拓扑、profiles/<brand>/<codename>/ 多机型汇聚、Apache-2.0 与 GPL-2.0-only 许可防火墙及 500/800 体量棘轮" class="vp-diagram-light" />
  <img src="/porting/ch09-2plus2-repo-architecture-zh-dark.svg" alt="PaeoniaOS 四层真解耦共享底座、PaeoniaOS-Devices 2+2 芯片仓拓扑、profiles/<brand>/<codename>/ 多机型汇聚、Apache-2.0 与 GPL-2.0-only 许可防火墙及 500/800 体量棘轮" class="vp-diagram-dark" />
</div>

### 机器先行验收阶梯、反假绿测试与诚实范围声明

任何拟合入 PR 在进入人工或独立评审前，必须先跑通全部确定性机器门禁：

1. **全量确定性离线门禁栈**：涵盖编译构建、Clang 清理器（`NR-03`）、`PaeoniaOS/gki-sdk`（`gki-abi-gate`、`gki-kcfi-ko-gate`、`gki-btf-diff`）、`paeonia-builder validate-device`、`hygiene_gate.py --all-commits` 与 DCO 1.1（`Signed-off-by:`）。
2. **反假绿测试与 `# CI Scope`**：严拒空断言、跳过关键路径或过度 Mock 掩盖真实硬件契约的假绿测试。全部 CI 工作流顶部必须以 `# CI Scope` 如实写明“验证了什么”与“未验证什么”（`NR-08`）。
3. **现阶段跨机型验证现状**：当前验收由各权威仓离线门禁与第 00 至 08 章定义的设备端 `hidumper`、`hilog` 及图形实测探针共同构成；未来跨机型统一套件将通过独立 RFC 演进，文档严禁虚构尚未建仓的外部链接。

### `2+2` 许可防火墙、私仓脱敏导出与官网自动上线（`NR-02`、`NR-04`、`NR-09`）

私有孵化仓（`<brand>-<codename>-overlay`、`<brand>-<codename>-firmware`）允许保留未脱敏调试记录与本地分区映射，但严禁直接由私转公。毕业导出必须经确定性脱敏门禁写入 `<vendor>-<soc>-{bsp,kernel}`，做到零闭源二进制（`NR-09`）、零 PII 与 `/home/<user>/` 主机路径、零商业内部细版本号、零私有仓可点击链接（`NR-04`）、100% SPDX 头（`Apache-2.0` 与 `GPL-2.0-only` 隔离，`NR-02`）及 `MODULE-PROVENANCE.json` 逐文件 SHA-256 溯源。随后向 [`PaeoniaOS/devices`][devices-repo] 提交新增机型 PR（含 `device.yaml`、`capabilities.json` 与分阶段实证），触发 `validate_registry.py` 校验合入后，[`PaeoniaOS/docs`][docs-repo] 构建期 `sync_ssot.mjs` 自动同步发布至 `https://paeoniaos.com/zh/devices/` 与 `llms*.txt`。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch09-sanitized-graduation-pipeline-zh-light.svg" alt="五阶毕业准入流水线：私有研发、SPDX 与 MODULE-PROVENANCE.json 确定性脱敏导出、机器先行门禁与实机探针、PaeoniaOS/devices 准入 PR 及 PaeoniaOS/docs sync_ssot.mjs 自动上线" class="vp-diagram-light" />
  <img src="/porting/ch09-sanitized-graduation-pipeline-zh-dark.svg" alt="五阶毕业准入流水线：私有研发、SPDX 与 MODULE-PROVENANCE.json 确定性脱敏导出、机器先行门禁与实机探针、PaeoniaOS/devices 准入 PR 及 PaeoniaOS/docs sync_ssot.mjs 自动上线" class="vp-diagram-dark" />
</div>

## 3. 输入与输出契约

| 产物或门禁 | 方向 | 精确路径或符号 | 契约约束 |
| :--- | :--- | :--- | :--- |
| 公开芯片双仓 | 输出 | `<vendor>-<soc>-{bsp,kernel}` | `Apache-2.0` 与 `GPL-2.0-only` |
| 板级配置目录 | 输出 | `profiles/<brand>/<codename>/` | 汇聚 `main`，禁机型分叉分支 |
| 文件溯源清单 | 输出 | `MODULE-PROVENANCE.json` | 100% SPDX 与逐文件 SHA-256 |
| 设备清单文件 | 输入 / PR | `PaeoniaOS/devices` `device.yaml` | 强制 `zero_remote_blobs: true` |
| 能力矩阵文件 | 输入 / PR | `capabilities.json` | 代号与分阶段实证一致 |
| 官网 SSOT 同步 | 自动 | `PaeoniaOS/docs` `sync_ssot.mjs` | 构建期零手工拷贝自动上线 |

## 4. 可复现实施步骤

### 步骤 1：完成四层解耦并核验体量与 PEP 420 纪律

将跨芯片公共辅助逻辑上浮至共享仓而非复制到 `*-bsp`，按 `profiles/<brand>/<codename>/` 收敛板级差异，并在提交前核验单文件体量与 PEP 420 兼容性：

```bash
# 以严格 PEP 420 模式检查 Python 脚本（-O -B 禁用裸 assert 与字节码）
PYTHONDONTWRITEBYTECODE=1 python3 -O -B -m py_compile scripts/*.py

# 核对单文件行数是否满足 500/800 源码与 300 Shell 体量护栏
wc -l common/*/* profiles/*/*/* scripts/*.sh scripts/*.py 2>/dev/null | sort -n
```

### 步骤 2：执行确定性脱敏导出、溯源校验与全量离线门禁

将脱敏产物导出至公开 `<vendor>-<soc>-{bsp,kernel}` 工作树，生成 `MODULE-PROVENANCE.json`，确认每条提交均带 `Signed-off-by:`（DCO 1.1），并跑通必过离线门禁：

```bash
# 1. 校验 device.yaml 结构、zero_remote_blobs 与 zero_neverallow
paeonia-builder validate-device profiles/<brand>/<codename>/device.yaml

# 2. 执行双组织统一卫生与全提交链 DCO 1.1 门禁
PYTHONDONTWRITEBYTECODE=1 python3 -O -B hygiene_gate.py \
  --root . --profile default --all-commits

# 3. 逐文件核验 MODULE-PROVENANCE.json SHA-256 完整性
PYTHONDONTWRITEBYTECODE=1 python3 -O -B scripts/verify_provenance.py \
  --manifest MODULE-PROVENANCE.json
```

### 步骤 3：提交 `PaeoniaOS/devices` 准入 PR 并触发官网自动同步

待公开 `<vendor>-<soc>-{bsp,kernel}` PR 通过 CI 与评审后，在 [`PaeoniaOS/devices`][devices-repo] 提交新增机型 PR，附 `device.yaml`、`capabilities.json` 与带命令、退出码和时间戳的实机分阶段验收日志：

```bash
# 在 PaeoniaOS/devices 下执行权威台账与 Schema 校验
PYTHONDONTWRITEBYTECODE=1 python3 -O -B scripts/validate_registry.py

# 使用强制 DCO 1.1 签名提交
git commit -s -m "devices(<brand>/<codename>): graduate Stage 4 profile"
```

该 PR 合入 `PaeoniaOS/devices` 后，[`PaeoniaOS/docs`][docs-repo] 在下次构建执行 `npm run sync:ssot`（`scripts/sync_ssot.mjs`）即自动刷新 `/devices/`、`/zh/devices/`、`/llms.txt` 与 `/zh/llms.txt`，无需手工复制页面。

## 5. 客观验收与反伪通过标准

在公开芯片仓与设备台账仓执行完整本地毕业门禁清单：

```bash
# 1. 设备 Schema 与路线 A/B 不变量校验
paeonia-builder validate-device profiles/<brand>/<codename>/device.yaml

# 2. 全提交链组织卫生、SPDX、零闭源、NR-04 与 DCO 1.1 门禁
PYTHONDONTWRITEBYTECODE=1 python3 -O -B hygiene_gate.py \
  --root . --profile default --all-commits

# 3. PaeoniaOS/devices 台账与能力矩阵校验
PYTHONDONTWRITEBYTECODE=1 python3 -O -B scripts/validate_registry.py
```

毕业准入必须同时满足四项客观判据：

1. `paeonia-builder validate-device` 退出码 `0`，且明确验证 `zero_remote_blobs=True` 与 `selinux.zero_neverallow=True`。
2. `hygiene_gate.py --root . --profile default --all-commits` 退出码 `0`，做到 0 错误 0 警告、零闭源二进制、零 `NR-04` 私有仓超链接与 100% DCO 1.1 签名。
3. `PaeoniaOS/devices` 下 `validate_registry.py` 全绿，且 `MODULE-PROVENANCE.json` 逐文件 SHA-256 与 SPDX 头校验 100% 通过。
4. PR 评审前附完整四件套证据（精确仓路径与 `HEAD` SHA、精炼核心 diff、含命令行/退出码/时间戳的实跑日志、`>= 1` 条边界或负向单测）以及 Stage 0 至 Stage 4 实机探针实证。

::: warning 严禁视为毕业准入通过的伪验证情形
- 严禁未经脱敏与溯源校验直接把私有 `*-overlay` 仓库切换为公开，历史提交会永久残留闭源二进制或隐私路径（`NR-09`）。
- 含空断言、跳过关键路径、过度 Mock 硬件契约或缺失 `# CI Scope` 声明的绿色 CI 一律不得充当毕业凭证（`NR-08`）。
- 严禁在文档或 PR 中引用尚未建仓的虚构外部一致性测试套件 URL。
:::

## 6. 高频故障与负结果映射

| 故障现象 | 日志或命令特征 | 根因定位 | 恢复与处理 |
| :--- | :--- | :--- | :--- |
| 卫生门禁拒收 PR | `missing_dco_signoff` | 提交缺失 `-s` 签名行 | 使用 `git commit -s` 重新签名 |
| 私有链接校验失败 | `nr04_private_url` | 写了私有仓可点击超链接 | 改为行内代码标识（[`NR-04`][nr]） |
| 许可防火墙报错 | `gpl_in_apache_repo` | BSP 混入内核或 GPL 代码 | 拆入 `*-kernel`（[`NR-02`][nr]） |
| 闭源或旧域拦截 | `binary_blob` / `github.io` | 混入二进制或旧 Pages 链 | 本地 BYOF 留仓外，用 `paeoniaos.com`（[`NR-09`][nr]） |
| CI 范围表述失实 | 将规划器宣称为整机 ROM | 混淆宿主 CI 与刷机镜像 | 顶部声明 `# CI Scope`（[`NR-08`][nr]） |

## 7. 跨芯片差异与开源合规边界

### 跨芯片平台毕业仓库拓扑速览

| 芯片平台 | 公开 `2+2` 芯片仓 | 多机型汇聚与私有隔离范围 |
| :--- | :--- | :--- |
| XRING O1 | [`xiaomi-xring-o1-bsp`][xring-bsp] / [`-kernel`][xring-krn] | GKI 6.18 跨内核旗舰参考 |
| 高通 Snapdragon | `<vendor>-<soc>-{bsp,kernel}` | 共享私有 `qualcomm-common`（`NR-04`） |
| 联发科 Dimensity/TV | `<vendor>-<soc>-{bsp,kernel}` | 手机与电视共用 `profiles/` 汇聚 |
| 华为海思 Charlotte | [`hisilicon-charlotte-bsp`][hisi-bsp] / [`-kernel`][hisi-krn] | 原生 HMOS 轻量覆盖参考 |

### 合规边界与跨章节速查附录

- **组织合规总纲（`NR-02`、`NR-04`、`NR-08`、`NR-09`）**：公开仓零闭源二进制、严格隔离 `Apache-2.0`/`MIT` 用户态与 `GPL-2.0-only` 内核仓、私有仓仅以行内代码引用，全部文档链接统一指向 `https://paeoniaos.com/`。
- **跨章节速查附录**：继续查阅 [App.A：跨芯片平台差异速查矩阵](/zh/porting/silicon-delta-matrix) 核对各芯片族群复用与替换边界，以及 [App.B：启动与运行期故障诊断树](/zh/porting/troubleshooting-tree) 获取按启动时间线排障与 `NR-01` 至 `NR-10` 完整双向索引。

[core-repo]: https://github.com/PaeoniaOS/core
[drv-repo]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa-repo]: https://github.com/PaeoniaOS/mesa-ohos
[rec-repo]: https://github.com/PaeoniaOS/recovery
[devices-repo]: https://github.com/PaeoniaOS/devices
[docs-repo]: https://github.com/PaeoniaOS/docs
[xring-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[xring-krn]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[hisi-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
[hisi-krn]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel
[nr]: /zh/reference/negative-results
