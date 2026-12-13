# 快速开始与仓库总览

本页帮助你快速理清 **UniOHOS** 的双组织仓库分工、本地 Linux 开发机环境要求，并在不触碰真机的前提下，5 分钟内跑通离线配方校验与单元测试。

## 1. UniOHOS 提供什么

**UniOHOS** 围绕 **OpenHarmony** 跨硬件适配，提供独立的开源硬件适配层、GKI 内核验证工具包、跨芯片图形恢复环境与声明式构建清单，覆盖手机、平板、笔记本电脑（PC）与单板机等 ARM64 / x86_64 硬件。

为了同时守住纯开源合规边界与消费级设备的真实硬件可用性，社区明确区分两种系统构建方向：

- **方式 A（纯开源 OpenHarmony 基座）**：直接基于上游开源 `OpenHarmony`（`Apache-2.0`）构建，零闭源固件依赖。适合新硬件早期启动验证、内核 ABI 检查、DRM/KMS 送显、开源 Mesa 图形栈与开源驱动研发。
- **方式 B（本地自有固件合成，BYOF）**：设备持有人在本人电脑上，将自有已解锁设备的本地只读固件分区（**BYOF**，Bring Your Own Firmware）与 UniOHOS 开源适配层组合，用于 `OpenHarmony / HarmonyOS` 完整硬件适配。社区绝不托管或再分发任何商业镜像或闭源固件。

详细对比见 [方式 A 与方式 B（BYOF）工作流](/zh/guide/byof-workflow)。

## 2. 双组织 14 仓库生态总览

UniOHOS 采用双组织物理分仓结构：跨芯片公共运行态绝不在具体机型仓中重复拷贝，`Apache-2.0` 用户态代码与 `GPL-2.0-only` 内核补丁树严格分仓隔离。

<RepoGrid scope="all" />

::: tip 同芯片多机型不切分叉分支
使用同一颗 SoC 的不同设备共享 `UniOHOS-Devices/<厂商>-<芯片>-bsp/common/`，板级差异收敛在 `profiles/<厂商>/<代号>/` 中；每款机型分别在 `UniOHOS/devices/devices/<厂商>/<代号>/` 登记自己的声明式清单。
:::

## 3. 本地开发机准备

推荐使用 64 位 Linux 工作站（`Ubuntu 24.04`、`Debian 12+`、`Arch Linux` 或 `Fedora`），准备以下基础工具：

| 工具类别 | 软件包 / 命令 | 用途 |
| :--- | :--- | :--- |
| **核心脚本与构建** | `python3 >= 3.9`、`git`、`make` | 运行 `uniohos-builder`、`gki-sdk`、仓库卫生门禁与单元测试 |
| **C/C++ 工具链** | `clang`、`lld`、`llvm`（支持 `-D_FORTIFY_SOURCE=3`） | 编译 `core`、`recovery`、`plugin` 以及主机侧 ASan/UBSan/TSan 测试 |
| **设备树与内核** | `device-tree-compiler`（`dtc`）、`bc`、`flex`、`bison` | 编译 `.dts`/`.dtbo` 叠加层与 Linux 6.x 内核补丁树 |
| **分区与镜像工具** | `erofs-utils`（`mkfs.erofs`、`fsck.erofs`）、AOSP `lpdump`/`lpunpack`/`lpmake` | 查看与重排 `super` 动态分区、构建只读 EROFS 系统镜像 |
| **设备联调工具** | `fastboot`、OpenHarmony `hdc`、`adb`（可选） | 目标槽位刷写、早期日志读取与单文件热挂载测试 |

先配置好 Git 身份信息，确保后续提交附带合规的 DCO 1.1 `Signed-off-by:` 签名：

```bash
git config --global user.name "YourGitHubHandle"
git config --global user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
```

## 4. 五分钟纯离线验证

无需连接手机或电脑目标板，即可在本地跑通设备配方校验、离线规划器、纯 Python GKI SDK 与恢复核心宿主机测试：

::: code-group

```bash [UniOHOS/builder]
git clone https://github.com/UniOHOS/builder.git
cd builder
pip install -e .

# 校验参考机型（小米 15S Pro / dijun）声明式配方
uniohos-builder validate-device examples/dijun-reference.yaml

# 查看方式 A 纯开源 OpenHarmony 基座规格
uniohos-builder open-base-info --arch arm64

# 离线预演方式 B 五步本地合成规划（零远端闭源下载）
uniohos-builder byof-plan --device examples/dijun-reference.yaml --dry-run

# 运行单元测试与仓库卫生检查
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [UniOHOS/gki-sdk]
git clone https://github.com/UniOHOS/gki-sdk.git
cd gki-sdk
pip install -e .

# 运行纯 Python 单元测试（零第三方依赖）
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [UniOHOS/core]
git clone https://github.com/UniOHOS/core.git
cd core

# 运行仓库卫生门禁与原生开机动画 CPU 自测
python3 scripts/check_hygiene.py
make -C device-parts/bootanimation/native-player test-cpu
```

```bash [UniOHOS/recovery]
git clone https://github.com/UniOHOS/recovery.git
cd recovery

# 运行卫生门禁 + 三模式主机全量验证（Normal、ASan+UBSan、TSan）
make CC=clang verify
```

```bash [UniOHOS/plugin]
git clone https://github.com/UniOHOS/plugin.git
cd plugin

# 运行卫生门禁、构建 generic 与 xring-o1 输出后端并运行主机测试
make hygiene && make all && make test
```

```bash [UniOHOS/uniodeck]
git clone https://github.com/UniOHOS/uniodeck.git
cd uniodeck

# 运行 Rust 控制面工作区编译与单测（前置依赖：protobuf-compiler clang ffmpeg）
cargo check --workspace
cargo test --workspace
```

:::

## 5. 下一步阅读建议

- **准备移植一台新设备**：先读 [存储布局与 `super` 分区编排](/zh/guide/storage-and-partitions)，再按 [设备移植指南（Stage 0-4）](/zh/guide/porting-guide) 逐阶段推进。
- **深入理解底层原理**：查看 [系统架构总览](/zh/architecture/overview)，以及 [启动链与存储](/zh/architecture/boot-and-storage)、[双引擎图形桥接与 Sidecar](/zh/architecture/graphics-and-sidecar)。
- **查看真机适配现状**：查阅 [设备支持矩阵](/zh/devices/)、[小米 15S Pro（dijun）](/zh/devices/xiaomi-dijun) 与 [华为擎云 L420x](/zh/devices/huawei-qingyun-l420x)。
- **核对开源协议与贡献规范**：阅读 [开源合规与 BYOF 政策](/zh/legal/compliance) 和 [参与贡献、DCO 与治理](/zh/community/contributing)。
