# 快速开始与仓库总览

**PaeoniaOS** 不是独立操作系统或发行版，而是将 **HarmonyOS 与 OpenHarmony** 移植到非原生 ARM64 和 x86_64 硬件（手机、平板、笔记本电脑与单板机）的开源工程集合，提供硬件适配层（BSP）、内核校验工具、图形恢复与工作区清单。

所有公开仓库的闭源固件托管量恒为 0 字节。构建分两条路线：**路线 A（纯开源）** 直接基于上游开源 `OpenHarmony`（`Apache-2.0`）与 `Mesa 3D` 构建；**路线 B（本地 BYOF）** 在设备持有人本机上，将开源适配层与从本人已解锁设备提取的只读分区组合。详细边界见 [路线 A 与路线 B（本地 BYOF）工作流](/zh/guide/byof-workflow)。

## 拉取代码与工作区初始化

推荐从 [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) 入手。`./paeonia` 仅依赖 Python 3.11+ 标准库，默认执行 `--dry-run` 且**默认仅拉取公开仓**（仅具备私有仓团队权限时再附加 `--include-private`）：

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
git clone https://github.com/PaeoniaOS/builder.git   # 清单校验与离线 BYOF 规划器
git clone https://github.com/PaeoniaOS/recovery.git  # 跨芯片图形恢复
```
:::

## 双组织 16 座公开仓与 6 座个人伴生仓

仓库按两个 GitHub 组织拆开：跨芯片通用代码不复制到机型仓里，`Apache-2.0` 用户态与 `GPL-2.0-only` 内核补丁树按仓库物理隔离。公开仓分为两部分：**双组织 16 座公开仓**（`PaeoniaOS` **11 座** + `PaeoniaOS-Devices` **5 座**），以及维护者个人账号下的 **6 座伴生仓**（`Hi-Jiajun/*`，用于跨 OS 中立的芯片 K/U/F 与无线研究）。

> [!NOTE]
> `PaeoniaOS/ohos-kernel-drivers` 与 `PaeoniaOS/mesa-ohos` 当前处于 **RFC 与目录骨架（源码待合入）** 阶段，CI 仅运行文档与仓库卫生校验，待首批真实代码合入后再开启编译门禁。

`PaeoniaOS-Devices` 下的芯片与机型仓采用 **`2+2` 分层**：芯片级共享 `<vendor>-<soc>-bsp`（`Apache-2.0`）与 `<vendor>-<soc>-kernel`（`GPL-2.0-only`），单机配套 `<brand>-<codename>-overlay`（`Apache-2.0`）与永久私有的 `<brand>-<codename>-firmware`。高通机型（`SM8850`、`SM8550`、`SM8250`、`SDM660`）还共享私有孵化中的 `PaeoniaOS-Devices/qualcomm-common`。目前合计覆盖 **9 个芯片平台、13 台确认在研机型**，其中 `xiaomi/dijun` 与 `huawei/bky-w20n`（华为 MatePad Air 2024 柔光版）处于 Stage 3、`xiaomi/jinghu` 已在 Slot-A 真机点亮 `3200x2136@120Hz` SceneBoard 桌面与 120Hz 触控，`huawei/qingyun-l420x` 处于 Stage 1。

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/ecosystem-map-zh-light.svg" alt="PaeoniaOS 双组织与伴生仓生态全景图" class="vp-diagram-light" />
  <img src="/diagrams/ecosystem-map-zh-dark.svg" alt="PaeoniaOS 双组织与伴生仓生态全景图" class="vp-diagram-dark" />
</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/ecosystem-map-zh-light.svg" target="_blank" rel="noopener">查看浅色原图 SVG</a> | <a href="/diagrams/ecosystem-map-zh-dark.svg" target="_blank" rel="noopener">查看深色原图 SVG</a></p>

下方卡片展示双组织内的 **16 座公开仓**（`PaeoniaOS` `11` 座 + `PaeoniaOS-Devices` `5` 座），完整归仓路由表分列双组织公开仓与 6 座个人伴生仓：

<RepoGrid scope="all" />

::: tip 同芯片机型不拉分叉分支
使用同一颗 SoC 的机型共享 `PaeoniaOS-Devices/<vendor>-<soc>-{bsp,kernel}`（高通芯片另共享私有 `qualcomm-common`），板级差异放在 `profiles/<vendor>/<codename>/` 或 `<brand>-<codename>-overlay`，并在 `PaeoniaOS/devices/devices/<vendor>/<codename>/` 登记清单。
:::

### 归仓路由表：双组织 16 座公开仓

| 改动范围 | 目标公开仓库 | 开源协议 | 核心目录 |
| :--- | :--- | :--- | :--- |
| `./paeonia` 脚本与工作区清单 | [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) | `Apache-2.0` | `paeonia`、`manifests/`、`Documentation/` |
| 组织主页、合规准则与共享 CI | [`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github) | `MIT` | `profile/`、`LEGAL*`、`.github/workflows/` |
| 双语文档站与 `paeoniaos.com` | [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `CC-BY-4.0` | `docs/`、`docs/zh/`、`docs/public/` |
| 跨芯片核心运行时 | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `Apache-2.0` | `early-bringup/`、`sidecar-runtime/`、`hybris-bridge/` |
| 清单校验与离线 BYOF 规划器 | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `Apache-2.0` | `uniohos_builder/`、`schemas/`、`fs-tools/` |
| 纯 Python GKI 6.x 校验工具包 | [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `MIT` | `gki_porting_sdk/tools/`（9 个 CLI 工具） |
| 通用 OHOS 内核驱动（RFC 骨架） | [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) | `GPL-2.0-only` | `accesstokenid/`、`ashmem/`、`configs/`（源码待合入） |
| OHOS Mesa 3D WSI（RFC 骨架） | [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) | `MIT` | `wsi-ohos/`、`turnip/`、`panvk/`、`icd/`（源码待合入） |
| 机型清单与移植矩阵 | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `Apache-2.0` | `devices/<厂商>/<代号>/`、`PORTING-MATRIX.*` |
| 图形恢复环境（20 个 C11 模块） | [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `Apache-2.0` + `MIT` | `core/`（LVGL v9.2、Fastbootd、HDC、`liblp`） |
| 按目录隔离的可选扩展插件 | [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | 多协议独立授权 | `plugins/<plugin-id>/`、`registry/plugins.json` |
| 芯片分组织与 `2+2` 团队治理 | [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github) | `MIT` | `TEAM-GOVERNANCE*`、`profile/` |
| XRING O1 HAL 与 `dijun` 配置 | [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) | `Apache-2.0` | `common/`、`profiles/xiaomi/dijun/` |
| XRING O1 Linux 6.18 补丁与叠加层 | [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | `GPL-2.0-only` | `patches/`、`overlays/`、`kmod/` |
| 麒麟 9000C / 擎云 L420x BSP | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | `Apache-2.0` | `common/display-vdi/`、`profiles/huawei/qingyun-l420x/` |
| 麒麟 9000C 内核基线与 `ION` | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | `GPL-2.0-only` | `patches/`、`dts/huawei/qingyun-l420x/`、`modules/ion/` |

### 归仓路由表：6 座个人伴生仓（`Hi-Jiajun/*`）

| 改动范围 | 目标公开仓库 | 开源协议 | 核心目录 |
| :--- | :--- | :--- | :--- |
| XRING O1 K 轨内核模块 | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | `xring-modules/`、`kernel-patches/`、`tests/kunit/` |
| XRING O1 U 轨用户态驱动 | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `MIT`（`modem-gpl2/`: `GPL-2.0-only`） | `vpu-stateless/`、`npu-nnrt/`、`camera-cdi/`、`modem-gpl2/` |
| 零闭源 F 轨固件安全工具 | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | `cirrus-csdsp/`、`vdsp-xrp/`、`isp-overlay/` |
| `dijun` 基础设备树与 KMI symvers | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only`（工具 `MIT`） | `base.dts`、8 份 `dtbo/*.dts`、5 条分支 |
| 原生内核策略门禁（`OmniSU`） | [`Hi-Jiajun/OmniSU`](https://github.com/Hi-Jiajun/OmniSU) | `GPL-2.0-only` + `Apache-2.0` | `kmod/` 与 `userspace/`、`manager-app/` 隔离 |
| `MT6639` Wi-Fi 7 / LE Audio 研究 | [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `GPL-3.0` | 无线驱动模块、补丁与主机验证说明 |

## 本地开发机环境

使用 64 位 Linux 主机（`Ubuntu 24.04`、`Debian 12+`、`Arch Linux` 或 `Fedora`），准备下列工具：

| 类别 | 软件包 / 命令 | 用途 |
| :--- | :--- | :--- |
| 脚本与版本管理 | `python3 >= 3.11`、`git`、`make`、`repo` | 运行 `./paeonia`、`paeonia-builder`、`gki-sdk` 与单测 |
| C/C++ 工具链 | `clang`、`lld`、`llvm` | 编译 `core`、`recovery`、`plugin` 与宿主清理器测试 |
| 设备树与内核 | `device-tree-compiler`（`dtc`）、`bc`、`flex`、`bison` | 编译 `.dts`/`.dtbo` 叠加层与 Linux 6.x 内核树 |
| 分区与镜像工具 | `erofs-utils`、AOSP `lpdump`/`lpunpack`/`lpmake` | 检查与重排 `super` 动态分区和 EROFS 镜像 |
| 设备联调工具 | `fastboot`、OpenHarmony `hdc`、`adb` | 刷写非活动槽位与抓取诊断日志 |

先配好 Git 身份，保证 `git commit -s` 自动生成有效的 DCO 1.1 `Signed-off-by:` 尾注：

```bash
git config --global user.name "YourGitHubHandle"
git config --global user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
```

## 离线验证

以下命令无需连接真机，可在宿主机直接跑通：

::: code-group

```bash [PaeoniaOS]
git clone https://github.com/PaeoniaOS/PaeoniaOS.git
cd PaeoniaOS

python3 -B -m unittest discover -s tests -v
./paeonia list-components
./paeonia list-devices
./paeonia init --device xiaomi/dijun --dry-run
```

```bash [builder]
git clone https://github.com/PaeoniaOS/builder.git
cd builder
python3 -m venv .venv && source .venv/bin/activate
pip install -e .

# 校验参考清单并输出离线干跑规划（仅规划打印，不执行拆包或构建）
paeonia-builder validate-device examples/dijun-reference.yaml
paeonia-builder open-base-info --arch arm64
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run

python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [gki-sdk]
git clone https://github.com/PaeoniaOS/gki-sdk.git
cd gki-sdk
python3 -m venv .venv && source .venv/bin/activate
pip install -e .

python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [core]
git clone https://github.com/PaeoniaOS/core.git
cd core

python3 scripts/check_hygiene.py
make -C device-parts/bootanimation/native-player test-cpu
```

```bash [recovery]
git clone https://github.com/PaeoniaOS/recovery.git
cd recovery

make CC=clang verify
```

```bash [plugin]
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin

make hygiene && make all && make test
```

:::

## 延伸阅读

- 新设备开荒：先读 [存储布局与 `super` 分区编排](/zh/guide/storage-and-partitions)，再按 [设备移植指南（Stage 0-4）](/zh/guide/porting-guide) 推进。
- 架构细节：查看 [系统架构总览](/zh/architecture/overview)、[启动链与存储](/zh/architecture/boot-and-storage) 及 [双引擎图形桥接与 Sidecar](/zh/architecture/graphics-and-sidecar)。
- 构建与刷机：阅读 [CI 自编译与本地构建](/zh/guide/ci-and-building) 与 [排障与实操](/zh/ops/)。
- 真机进展：查阅 [设备支持矩阵](/zh/devices/)、[小米 15S Pro（dijun）](/zh/devices/xiaomi-dijun)、[华为 MatePad Air 2024 柔光版（BKY-W20N）](/zh/devices/huawei-bky-w20n) 与 [华为擎云 L420x](/zh/devices/huawei-qingyun-l420x)。
- 上游资料与合规：查阅 [公共上游参考资料](/zh/community/references)、[开源合规与 BYOF 政策](/zh/legal/compliance) 和 [参与贡献、DCO 与治理](/zh/community/contributing)。
