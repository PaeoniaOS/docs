# 快速开始与仓库总览

**PaeoniaOS** 不是独立操作系统或发行版，而是将 **HarmonyOS 与 OpenHarmony** 移植到非原生 ARM64 和 x86_64 硬件（手机、平板、笔记本电脑与单板机）的开源工程集合，提供硬件适配层（BSP）、内核校验工具、图形恢复与工作区清单。

所有公开仓库的闭源固件托管量恒为 0 字节。构建分两条路线：**路线 A（纯开源）**直接基于上游开源 `OpenHarmony`（`Apache-2.0`）与 `Mesa 3D` 构建；**路线 B（本地 BYOF）**在设备持有人本机上，将开源适配层与从本人已解锁设备提取的只读分区组合。详细边界见 [路线 A 与路线 B（本地 BYOF）工作流](/zh/guide/byof-workflow)。

## 拉取代码与工作区初始化

推荐从 [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) 入手。`./paeonia` 仅依赖 Python 3.11+ 标准库，默认以 `--dry-run` 只打印计划：

```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git && cd PaeoniaOS
./paeonia list-components
./paeonia list-devices
./paeonia show xiaomi/dijun
./paeonia init --device <vendor>/<codename> --dry-run
./paeonia init --device xiaomi/dijun --workspace ./workspace --execute
```

如需用 Google `repo` 一次拉取全部公开仓：

```bash
repo init -u https://github.com/PaeoniaOS/PaeoniaOS.git -b main -m manifests/default.xml
repo sync -j$(nproc)
```

::: warning 切勿直接 `git clone` 组织主页
`https://github.com/PaeoniaOS` 与 `https://github.com/PaeoniaOS-Devices` 是 GitHub 组织主页，不是 Git 仓库。请克隆 [`PaeoniaOS/PaeoniaOS.git`](https://github.com/PaeoniaOS/PaeoniaOS.git) 或具体子仓：
```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git # 工作区脚本与清单
git clone https://github.com/PaeoniaOS/core.git      # 跨芯片运行时
git clone https://github.com/PaeoniaOS/builder.git   # 清单校验与 BYOF 规划器
git clone https://github.com/PaeoniaOS/recovery.git  # 跨芯片图形恢复
```
:::

## 双组织架构与 22 座活跃公开仓

仓库按两个 GitHub 组织拆开：跨芯片通用代码不复制到机型仓里，`Apache-2.0` 用户态与 `GPL-2.0-only` 内核补丁树按仓库物理隔离。当前活跃公开仓共 **22 座**：`PaeoniaOS` **11 座**（含 `PaeoniaOS/PaeoniaOS`、`ohos-kernel-drivers`、`mesa-ohos`）、`PaeoniaOS-Devices` **5 座**，以及 `Hi-Jiajun` **6 座** K/U/F 与伴生仓。

`PaeoniaOS-Devices` 下的芯片与机型仓采用 **`2+2` 分层**：芯片级共享 `<vendor>-<soc>-bsp`（`Apache-2.0`）与 `<vendor>-<soc>-kernel`（`GPL-2.0-only`），单机配套 `<brand>-<codename>-overlay`（`Apache-2.0`）与永久私有的 `<brand>-<codename>-firmware`。高通机型（`SM8850`、`SM8550`、`SM8250`、`SDM660`）还共享私有孵化中的 [`PaeoniaOS-Devices/qualcomm-common`](https://github.com/PaeoniaOS-Devices/qualcomm-common)。目前合计覆盖 **9 个芯片系、13 台确认在研机型**，其中 `xiaomi/dijun` 与 `huawei/bky-w20n`（华为 MatePad Air 2024 柔光版）处于 Stage 3、`xiaomi/jinghu` 已在 Slot-A 真机点亮 `3200x2136@120Hz` SceneBoard 桌面与 120Hz 触控，`huawei/qingyun-l420x` 处于 Stage 1。

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/ecosystem-map-zh-light.svg" alt="PaeoniaOS 双组织 22 仓生态全景图" class="vp-diagram-light" />
  <img src="/diagrams/ecosystem-map-zh-dark.svg" alt="PaeoniaOS 双组织 22 仓生态全景图" class="vp-diagram-dark" />
</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/ecosystem-map-zh-light.svg" target="_blank" rel="noopener">查看浅色原图 SVG</a> | <a href="/diagrams/ecosystem-map-zh-dark.svg" target="_blank" rel="noopener">查看深色原图 SVG</a></p>

下方卡片列出双组织内的 `16` 座公开仓（`PaeoniaOS` `11` 座 + `PaeoniaOS-Devices` `5` 座）；含 `6` 座 `Hi-Jiajun` K/U/F 与伴生仓在内的全部 `22` 座公开仓见后方归仓路由表：

<RepoGrid scope="all" />

::: tip 同芯片机型不拉分叉分支
使用同一颗 SoC 的机型共享 `PaeoniaOS-Devices/<vendor>-<soc>-{bsp,kernel}`（高通芯片另共享 `qualcomm-common`），板级差异放在 `profiles/<vendor>/<codename>/` 或 `<brand>-<codename>-overlay`，并在 `PaeoniaOS/devices/devices/<vendor>/<codename>/` 登记清单。
:::

### 22 座公开仓 PR 归仓路由表

| 改动内容 | 目标公开仓库 | 开源协议 | 主要目录与职责 |
| :--- | :--- | :--- | :--- |
| 修改 `./paeonia` 脚本、`repo` 清单或全局机型/组件索引 | [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) | `Apache-2.0` | `paeonia`、`manifests/{default.xml,components.toml,devices.toml}`、`Documentation/` |
| 修改组织主页、合规准则、可复用 CI 或品牌资产 | [`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github) | `MIT` | `profile/README.*`、`LEGAL*`、`DEVICE-GUIDELINES*`、`.github/workflows/reusable-*` |
| 修订双语文档、架构图或 `llms.txt` | [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `CC-BY-4.0` | `docs/`（英文）、`docs/zh/`（中文）、`docs/public/` |
| 修改跨芯片 PID1、Sidecar、GPU 跨 ABI 桥接层、Android 容器运行时或开机动画 | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `Apache-2.0` | `early-bringup/`、`sidecar-runtime/`、`hybris-bridge/`、`android-container/`、`device-parts/` |
| 更新 `paeonia-builder` CLI、Schema、`fs-tools` 或 `MS_BIND` 热挂载调试工具 | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `Apache-2.0` | `uniohos_builder/`、`schemas/device.schema.json`、`fs-tools/`、`harness/` |
| 改进纯 Python GKI 6.x ABI/KMI/KCFI/BTF/DTBO 校验工具 | [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `MIT` | `gki_porting_sdk/tools/`（9 个 CLI 工具 + `_elfmod.py`） |
| 维护跨芯片 OHOS 通用内核驱动与 LTS Kconfig 片段 | [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) | `GPL-2.0-only` | `accesstokenid/`、`ashmem/`、`ion-compat/`、`configs/{5.10,6.6,6.12,6.18}/` |
| 维护 OpenHarmony Mesa 3D WSI、Vulkan ICD 模板与 GPU 配方 | [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) | `MIT` | `wsi-ohos/`、`turnip/`、`panvk/`、`venus/`、`icd/`、`scripts/` |
| 登记新机型清单（`device.yaml`）或更新移植矩阵 | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `Apache-2.0` | `devices/<vendor>/<codename>/`（`device.yaml`、`capabilities.json`、`tier0-preload.txt`）、`PORTING-MATRIX.*` |
| 改进图形恢复环境（PaeoniaOS Recovery，`20` 个纯 C11 模块） | [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `Apache-2.0` + `MIT` | `core/`（`rec_ui`、`rec_charger`、`rec_boot_ctrl`、`rec_log_export`、`paeonia_vec_raster`、`Fastbootd`、`HDC`） |
| 提交可选强著佐权或混合协议扩展插件 | [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | 多协议独立授权 | `plugins/<plugin-id>/`、`registry/plugins.json`（如 `cb1-hdr`） |
| 修订芯片分组织规则、`2+2` 可见性规范或团队治理 | [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github) | `MIT` | `TEAM-GOVERNANCE*` 与芯片移植团队准入规范 |
| 适配玄戒 XRING O1 HAL、`recovery-platform` 或 `dijun` 板级配置 | [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) | `Apache-2.0` | `common/`（12 个硬件适配 + 10 个宿主联测恢复绑定源文件 / 目录共 25 文件）、`profiles/xiaomi/dijun/` |
| 修改 XRING O1 Linux 6.18 鸿蒙补丁栈、设备树叠加层或 `.ko` | [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | `GPL-2.0-only` | `patches/`、`overlays/`、`kmod/` |
| 推进海思麒麟 Kirin 9000C / 华为擎云 L420x PC 用户态 BSP | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | `Apache-2.0` | `common/display-vdi/`、`profiles/huawei/qingyun-l420x/`（已排除 GPL-3.0 HDI VDI） |
| 维护麒麟 Kirin 9000C 内核基线、配置片段或可选 `ION` `.ko` | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | `GPL-2.0-only` | `patches/`（未改 UOS `5.10.97` 空补丁序列 + 配置片段）、`dts/huawei/qingyun-l420x/`、`modules/ion/` |
| 开发跨 OS 中立 XRING O1 K 轨内核模块与 KUnit 门禁 | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | `xring-modules/`、`kernel-patches/`、`tests/kunit/`、L1-L3 离线门禁 |
| 开发跨 OS 中立 XRING O1 U 轨用户态驱动（VPU/NPU/充电/RIL） | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `Apache-2.0 OR MIT`（`modem-gpl2/` 独立 `GPL-2.0-only`） | `open-batterysecret/`、`vpu-stateless/`、`npu-nnrt/`、`npu-timvx-aot/`、`camera-cdi/`、`modem-gpl2/` |
| 开发零原厂固件 F 轨安全校验器与覆盖工具（`F-1`/`F-2`/`F-3`） | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | `cirrus-csdsp/`、`vdsp-xrp/`、`isp-overlay/`（零原厂二进制） |
| 修改 `dijun` 基础设备树（`base.dts` + `8` 份 `dtbo`）或 KMI symvers | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only` | 5 条版本分支（`main`、`hyperos-2-6.6-oss`、`hyperos-3-6.6`、`hyperos-4-6.18`、`custom-6.18`） |
| 改进原生内核策略门禁与四维运行时权限代理（`OmniSU`） | [`Hi-Jiajun/OmniSU`](https://github.com/Hi-Jiajun/OmniSU) | `GPL-2.0-only` + `Apache-2.0` | `kmod/`（`GPL-2.0-only`）与 `userspace/` / `manager-app/`（`Apache-2.0`）物理隔离 |
| 研究 MT6639 Wi-Fi 7 / 6GHz EHT / LE Audio 跨同芯适配 | [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `GPL-3.0` | `dijun`/`violin`/`jinghu` 无线驱动研究、补丁与验证说明 |

## 本地开发机环境

使用 64 位 Linux 主机（`Ubuntu 24.04`、`Debian 12+`、`Arch Linux` 或 `Fedora`），准备下列工具：

| 类别 | 软件包 / 命令 | 用途 |
| :--- | :--- | :--- |
| 脚本与版本管理 | `python3 >= 3.11`（`builder`/`gki-sdk` 需 `>= 3.9`）、`git`、`make`、`repo`（可选） | 运行 `./paeonia`、`paeonia-builder`、`gki-sdk`、卫生门禁与单元测试 |
| C/C++ 工具链 | `clang`、`lld`、`llvm`（支持 `-D_FORTIFY_SOURCE=3`） | 编译 `core`、`recovery`、`plugin` 以及宿主 ASan/UBSan/TSan 测试 |
| 设备树与内核 | `device-tree-compiler`（`dtc`）、`bc`、`flex`、`bison` | 编译 `.dts`/`.dtbo` 叠加层与 Linux 6.x 内核补丁树 |
| 分区与镜像工具 | `erofs-utils`（`mkfs.erofs`、`fsck.erofs`）、AOSP `lpdump`/`lpunpack`/`lpmake` | 检查与重排 `super` 动态分区、生成只读 EROFS 镜像 |
| 设备联调工具 | `fastboot`、OpenHarmony `hdc`、`adb`（可选） | 刷写非活动槽位、抓早期日志、执行热挂载测试 |

先配好 Git 身份，保证 `git commit -s` 自动生成有效的 DCO 1.1 `Signed-off-by:` 尾注：

```bash
git config --global user.name "YourGitHubHandle"
git config --global user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
```

## 离线验证

以下命令无需连接真机，可在宿主机直接跑通：

::: code-group

```bash [PaeoniaOS/PaeoniaOS]
git clone https://github.com/PaeoniaOS/PaeoniaOS.git
cd PaeoniaOS

# 校验清单与 ./paeonia CLI（不拉取机型仓库）
python3 -B -m unittest discover -s tests -v
./paeonia list-components
./paeonia list-devices
./paeonia init --device xiaomi/dijun --dry-run
```

```bash [PaeoniaOS/builder]
git clone https://github.com/PaeoniaOS/builder.git
cd builder
pip install -e .

# 校验参考机型（小米 15S Pro / dijun）清单
paeonia-builder validate-device examples/dijun-reference.yaml

# 查看路线 A（纯开源）OpenHarmony 根文件系统规格
paeonia-builder open-base-info --arch arm64

# 离线预演路线 B（本地 BYOF）五步合成规划（零远端闭源下载）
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

# 运行卫生门禁 + 三模式主机验证（Normal、ASan+UBSan、TSan）
make CC=clang verify
```

```bash [PaeoniaOS/plugin]
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin

# 运行卫生门禁、构建 generic 与 xring-o1 输出后端并运行主机测试
make hygiene && make all && make test
```

:::

## 延伸阅读

- 新设备开荒：先读 [存储布局与 `super` 分区编排](/zh/guide/storage-and-partitions)，再按 [设备移植指南（Stage 0-4）](/zh/guide/porting-guide) 推进。
- 架构细节：查看 [系统架构总览](/zh/architecture/overview)、[启动链与存储](/zh/architecture/boot-and-storage) 及 [双引擎图形桥接与 Sidecar](/zh/architecture/graphics-and-sidecar)。
- 构建与刷机：阅读 [CI 自编译与本地构建](/zh/guide/ci-and-building) 与 [排障与实操](/zh/ops/)。
- 真机进展：查阅 [设备支持矩阵](/zh/devices/)、[小米 15S Pro（dijun）](/zh/devices/xiaomi-dijun)、[华为 MatePad Air 2024 柔光版（BKY-W20N）](/zh/devices/huawei-bky-w20n) 与 [华为擎云 L420x](/zh/devices/huawei-qingyun-l420x)。
- 协议与贡献：见 [开源合规与 BYOF 政策](/zh/legal/compliance) 和 [参与贡献、DCO 与治理](/zh/community/contributing)。
