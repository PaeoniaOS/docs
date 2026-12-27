# 快速开始与仓库总览

本页介绍 **PaeoniaOS** 的双组织仓库分工、本地 Linux 开发机环境要求，以及在不触碰真机前提下即可执行的离线配方校验与单元测试。

## 1. PaeoniaOS 提供什么

**PaeoniaOS** 并非独立操作系统或新发行版，而是将 **HarmonyOS 与 OpenHarmony** 移植到非原生硬件的开源项目，提供硬件适配层（BSP）、内核校验工具、图形恢复与测试工具链，覆盖手机、平板、笔记本电脑（PC）与单板机等 ARM64 / x86_64 硬件。

为了同时守住纯开源合规边界与消费级设备的真实硬件可用性，社区明确区分两种移植路线：

- **方式 A（纯开源 OpenHarmony 基座）**：直接基于上游开源 `OpenHarmony`（`Apache-2.0`）构建，零闭源固件依赖。适合新硬件早期启动验证、内核 ABI 检查、DRM/KMS 送显、开源 Mesa 图形栈与开源驱动研发。
- **方式 B（本地自有固件合成，BYOF）**：设备持有人在本人电脑上，将自有已解锁设备的本地只读固件分区（**BYOF**，Bring Your Own Firmware）与 PaeoniaOS 开源适配层组合，用于 `OpenHarmony / HarmonyOS` 完整硬件适配。社区绝不托管或再分发任何商业镜像或闭源固件。

详细对比见 [方式 A 与方式 B（BYOF）工作流](/zh/guide/byof-workflow)。

## 2. 双组织与 19 仓拓扑结构

PaeoniaOS 采用双组织物理分仓结构：跨芯片公共运行态绝不在具体机型仓中重复拷贝，`Apache-2.0` 用户态代码与 `GPL-2.0-only` 内核补丁树严格分仓隔离。当前共导出 **`16+1` 座活跃公开仓**（`8` 座 `PaeoniaOS` + `3` 座已导出 `PaeoniaOS-Devices` + `5` 座已导出 `Hi-Jiajun` 伴生仓 + `1` 座无线研究伴生仓 `Hi-Jiajun/mt6639-wifi7-dijun`；另含 `2` 座海思 Charlotte Stage 1 实码仓 `hisilicon-charlotte-{bsp,kernel}`，GitHub 公开总览合计 **19 座公开仓**；原 `PaeoniaOS/uniodeck` 已转为私有维护）：

<div class="paeonia-diagram-wrap">

![PaeoniaOS 19 仓拓扑图](/diagrams/ecosystem-map.svg)

</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/ecosystem-map.svg" target="_blank" rel="noopener">查看原图 SVG</a></p>

::: warning 避坑提示：切勿直接 `git clone` 组织主页
`https://github.com/PaeoniaOS` 与 `https://github.com/PaeoniaOS-Devices` 是 **GitHub 组织主页**，不是单个 Git 仓库，直接 `git clone https://github.com/PaeoniaOS` 会报错。请按需克隆具体子仓库：
```bash
git clone https://github.com/PaeoniaOS/docs.git       # 双语文档站
git clone https://github.com/PaeoniaOS/core.git       # 跨芯片核心运行态
git clone https://github.com/PaeoniaOS/builder.git    # 清单校验与 BYOF 规划器
git clone https://github.com/PaeoniaOS/recovery.git   # 跨芯片图形恢复
```
:::

双组织仓库卡片（展示 `PaeoniaOS` 与 `PaeoniaOS-Devices` 共 `13` 座双组织公开仓；含 `6` 座伴生仓在内的完整 `19` 仓归仓路由见下方表格）：

<RepoGrid scope="all" />

::: tip 同芯片多机型不切分叉分支
使用同一颗 SoC 的不同设备共享 `PaeoniaOS-Devices/<厂商>-<芯片>-bsp/common/`，板级差异收敛在 `profiles/<厂商>/<代号>/` 中；每款机型分别在 `PaeoniaOS/devices/devices/<厂商>/<代号>/` 登记自己的声明式清单。
:::

### 你想做什么 -> 该提哪个仓库 PR（全生态 19 仓归仓决策表）

| 你想贡献或修改什么 | 目标公开仓库 | 开源协议 | 主要目录与职责说明 |
| :--- | :--- | :--- | :--- |
| **修改组织主页、合规准则、可复用 CI 或品牌资产** | [`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github) | `MIT` | `profile/README.*`、`LEGAL*`、`DEVICE-GUIDELINES*`、`.github/workflows/reusable-*` |
| **补充或修订双语文档、架构图与 `llms.txt`** | [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `CC-BY-4.0` | `docs/`（英文）+ `docs/zh/`（中文）+ `docs/public/` |
| **演进跨芯片 PID1、Sidecar、GPU 跳板、容器或开机动画** | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `Apache-2.0` | `early-bringup/`、`sidecar-runtime/`、`hybris-bridge/`、`android-container/`、`device-parts/` |
| **更新 `paeonia-builder` CLI、Schema、`fs-tools` 或热挂载工装** | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `Apache-2.0` | `uniohos_builder/`、`schemas/device.schema.json`、`fs-tools/`、`harness/` |
| **增强纯 Python GKI 6.x ABI/KMI/KCFI/BTF/DTBO 校验工具** | [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `MIT` | `gki_porting_sdk/tools/`（9 个 CLI 工具 + `_elfmod.py`） |
| **提交新适配机型的声明式清单（`device.yaml`）** | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `Apache-2.0` | `devices/<厂商>/<代号>/`（`device.yaml`、`capabilities.json`、`tier0-preload.txt`） |
| **改进跨芯片图形恢复核心（`20` 个纯 C11 模块）** | [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `Apache-2.0` + `MIT` | `core/`（`rec_ui`、`rec_charger`、`rec_boot_ctrl`、`rec_log_export`、`paeonia_vec_raster`、`Fastbootd`、`HDC`） |
| **提交可选强著佐权或混合协议扩展插件** | [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | 多协议独立授权 | `plugins/<插件名>/` 与 `registry/plugins.json`（如 `cb1-hdr`） |
| **修订芯片分组织主页或芯片团队治理规范** | [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github) | `MIT` | `TEAM-GOVERNANCE*` 与芯片移植团队准入准则 |
| **适配玄戒 XRING O1 HAL、`recovery-platform` 或 `dijun` 板级配置** | [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) | `Apache-2.0` | `common/`（12 个硬件适配 + 10 个宿主联测恢复绑定源文件 / 目录共 25 文件）+ `profiles/xiaomi/dijun/` |
| **修改 XRING O1 Linux 6.18 鸿蒙补丁栈、设备树叠加层或 `.ko`** | [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | `GPL-2.0-only` | `patches/`、`overlays/`、`kmod/` |
| **推进海思麒麟 Kirin 9000C / 华为擎云 L420x PC 用户态 BSP** | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | `Apache-2.0` | `common/display-vdi/` + `profiles/huawei/qingyun-l420x/`（已按许可排除 GPL-3.0 HDI VDI） |
| **维护麒麟 Kirin 9000C 内核基线、配置片段或可选 `ION` `.ko`** | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | `GPL-2.0-only` | `patches/`（未改 UOS `5.10.97` 空补丁序列 + 配置片段）、`dts/huawei/qingyun-l420x/`、`modules/ion/` |
| **开发跨 OS 中立 XRING O1 K 轨内核模块与 KUnit 门禁** | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | `xring-modules/`、`kernel-patches/`、`tests/kunit/`、L1-L3 离线门禁 |
| **开发跨 OS 中立 XRING O1 U 轨用户态驱动（VPU/NPU/充电/RIL）** | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `Apache-2.0 OR MIT`（`modem-gpl2/` 独立 `GPL-2.0-only`） | `open-batterysecret/`、`vpu-stateless/`、`npu-nnrt/`、`npu-timvx-aot/`、`camera-cdi/`、`modem-gpl2/` |
| **开发零原厂固件 F 轨安全校验器与覆盖工具（`F-1`/`F-2`/`F-3`）** | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | `cirrus-csdsp/`、`vdsp-xrp/`、`isp-overlay/`（零原厂二进制） |
| **修改 `dijun` 基础设备树（`base.dts` + `8` 份 `dtbo`）或 KMI symvers** | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only` | 5 条版本分支（`main`、`hyperos-2-6.6-oss`、`hyperos-3-6.6`、`hyperos-4-6.18`、`custom-6.18`） |
| **改进原生内核策略门禁与四维运行时权限代理（`OmniSU`）** | [`Hi-Jiajun/OmniSU`](https://github.com/Hi-Jiajun/OmniSU) | `GPL-2.0-only` + `Apache-2.0` | `kmod/`（GPL-2.0-only）与 `userspace/` / `manager-app/`（Apache-2.0）严格物理隔离 |
| **研究 MT6639 Wi-Fi 7 / 6GHz EHT / LE Audio 跨同芯适配** | [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `GPL-3.0` | `dijun`/`violin`/`jinghu` 无线驱动研究、补丁与验证说明 |

## 3. 本地开发机准备

推荐使用 64 位 Linux 工作站（`Ubuntu 24.04`、`Debian 12+`、`Arch Linux` 或 `Fedora`），准备以下基础工具：

| 工具类别 | 软件包 / 命令 | 用途 |
| :--- | :--- | :--- |
| **核心脚本与构建** | `python3 >= 3.9`、`git`、`make` | 运行 `paeonia-builder`、`gki-sdk`、仓库卫生门禁与单元测试 |
| **C/C++ 工具链** | `clang`、`lld`、`llvm`（支持 `-D_FORTIFY_SOURCE=3`） | 编译 `core`、`recovery`、`plugin` 以及主机侧 ASan/UBSan/TSan 测试 |
| **设备树与内核** | `device-tree-compiler`（`dtc`）、`bc`、`flex`、`bison` | 编译 `.dts`/`.dtbo` 叠加层与 Linux 6.x 内核补丁树 |
| **分区与镜像工具** | `erofs-utils`（`mkfs.erofs`、`fsck.erofs`）、AOSP `lpdump`/`lpunpack`/`lpmake` | 查看与重排 `super` 动态分区、构建只读 EROFS 系统镜像 |
| **设备联调工具** | `fastboot`、OpenHarmony `hdc`、`adb`（可选） | 目标槽位刷写、早期日志读取与单文件热挂载测试 |

先配置好 Git 身份信息，确保后续提交附带合规的 DCO 1.1 `Signed-off-by:` 签名：

```bash
git config --global user.name "YourGitHubHandle"
git config --global user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
```

## 4. 离线验证

无需连接手机或电脑目标板，即可在本地跑通设备配方校验、离线规划器、纯 Python GKI SDK 与恢复核心宿主机测试：

::: code-group

```bash [PaeoniaOS/builder]
git clone https://github.com/PaeoniaOS/builder.git
cd builder
pip install -e .

# 校验参考机型（小米 15S Pro / dijun）声明式配方
paeonia-builder validate-device examples/dijun-reference.yaml

# 查看方式 A 纯开源 OpenHarmony 基座规格
paeonia-builder open-base-info --arch arm64

# 离线预演方式 B 五步本地合成规划（零远端闭源下载）
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run

# 运行单元测试与仓库卫生检查
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [PaeoniaOS/gki-sdk]
git clone https://github.com/PaeoniaOS/gki-sdk.git
cd gki-sdk
pip install -e .

# 运行纯 Python 单元测试（零第三方依赖）
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [PaeoniaOS/core]
git clone https://github.com/PaeoniaOS/core.git
cd core

# 运行仓库卫生门禁与原生开机动画 CPU 自测
python3 scripts/check_hygiene.py
make -C device-parts/bootanimation/native-player test-cpu
```

```bash [PaeoniaOS/recovery]
git clone https://github.com/PaeoniaOS/recovery.git
cd recovery

# 运行卫生门禁 + 三模式主机全量验证（Normal、ASan+UBSan、TSan）
make CC=clang verify
```

```bash [PaeoniaOS/plugin]
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin

# 运行卫生门禁、构建 generic 与 xring-o1 输出后端并运行主机测试
make hygiene && make all && make test
```

:::

## 5. 下一步阅读建议

- **准备移植一台新设备**：先读 [存储布局与 `super` 分区编排](/zh/guide/storage-and-partitions)，再按 [设备移植指南（Stage 0-4）](/zh/guide/porting-guide) 逐阶段推进。
- **深入理解底层原理**：查看 [系统架构总览](/zh/architecture/overview)，以及 [启动链与存储](/zh/architecture/boot-and-storage)、[双引擎图形桥接与 Sidecar](/zh/architecture/graphics-and-sidecar)。
- **CI 自编译与本地构建**：阅读 [CI 自编译与本地构建](/zh/guide/ci-and-building)，了解开源仓自动构建与本地 BYOF 合成边界。
- **刷机防砖与排障**：前往 [排障与实操](/zh/ops/) 查阅安全刷机、`hdc` 侧载、诊断日志采集与已知问题。
- **查看真机适配现状**：查阅 [设备支持矩阵](/zh/devices/)、[小米 15S Pro（dijun）](/zh/devices/xiaomi-dijun)、[华为 MatePad Air 2024（BKY-W20N）](/zh/devices/huawei-bky-w20n) 与 [华为擎云 L420x](/zh/devices/huawei-qingyun-l420x)。
- **核对开源协议与贡献规范**：阅读 [开源合规与 BYOF 政策](/zh/legal/compliance) 和 [参与贡献、DCO 与治理](/zh/community/contributing)。
