---
title: 快速开始与工作区
description: 通过 ./paeonia 初始化多仓库工作区、核验宿主机依赖、查阅双组织 16 公开仓与 6 个人伴生仓路由表并运行离线测试。
---

# 快速开始与工作区

从主入口仓 [`PaeoniaOS/PaeoniaOS`][hub] 拉取工作区并核验环境。项目定位、许可隔离与零闭源规则统一见 [开源合规与 BYOF 政策](/zh/legal/compliance)。

## 1. 初始化工作区（`./paeonia`）

`./paeonia` 仅依赖 Python 3.11+ 标准库，默认 `--dry-run` 且**默认仅包含公开仓**（具备成员权限时再传 `--include-private`）：

```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git && cd PaeoniaOS
./paeonia check-deps
./paeonia list-components
./paeonia list-devices
./paeonia init --device xiaomi/dijun --dry-run
./paeonia init --device xiaomi/dijun --workspace ./workspace --execute
```

或使用 Google `repo` 同步全部公开仓：

```bash
repo init -u https://github.com/PaeoniaOS/PaeoniaOS.git -b main -m manifests/default.xml
repo sync -j$(nproc)
```

::: warning 切勿直接克隆组织主页
`https://github.com/PaeoniaOS` 与 `https://github.com/PaeoniaOS-Devices` 是组织主页而非 Git 仓库，请克隆 `PaeoniaOS/PaeoniaOS.git` 或下方具体子仓。
:::

## 2. 宿主机工具环境

准备 64 位 Linux 主机（`Ubuntu 24.04`、`Debian 12+`、`Arch Linux` 或 `Fedora`）：

| 类别 | 软件包 / 命令 | 用途 |
| :--- | :--- | :--- |
| 脚本与版本 | `python3 >= 3.11`、`git`、`make` | `./paeonia`、`builder`、`gki-sdk` |
| C/C++ 编译 | `clang`、`lld`、`llvm` | `core`、`recovery`、`plugin` |
| 内核与设备树 | `dtc`、`bc`、`flex`、`bison` | `.dts`/`.dtbo` 与内核编译 |
| 存储工具 | `erofs-utils`、`lpdump`、`lpmake` | EROFS 与 `super` 分区检查 |
| 设备联调 | `fastboot`、`hdc`、`adb` | 槽位刷写与日志抓取 |

配置 Git 身份以确保 `git commit -s` 自动生成有效的 DCO 1.1 签署行：

```bash
git config --global user.name "YourGitHubHandle"
git config --global user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
```

## 3. 仓库归口路由表

公开仓库严格区分 **双组织 16 座公开仓**（`PaeoniaOS` 11 座 + `PaeoniaOS-Devices` 5 座；实时芯片与机型清单见 [设备支持](/zh/devices/) 与 [`PaeoniaOS/devices`][devs]）与 **6 座个人伴生仓**（`Hi-Jiajun/*`）。其中 `ohos-kernel-drivers` 与 `mesa-ohos` 当前为 **RFC 与目录骨架（源码待合入）**。

### 双组织 16 座公开仓

| 仓库 | 许可证 | 职责范围 |
| :--- | :--- | :--- |
| [`PaeoniaOS/PaeoniaOS`][hub] | `Apache-2.0` | `./paeonia` 脚本与 `manifests/` |
| [`PaeoniaOS/.github`][org-gh] | `MIT` | 组织规范、架构图与共享 CI |
| [`PaeoniaOS/docs`][docs] | `CC-BY-4.0` | 双语文档站（`paeoniaos.com`） |
| [`PaeoniaOS/core`][core] | `Apache-2.0` | 早期引导、Sidecar、GPU 桥接 |
| [`PaeoniaOS/builder`][builder] | `Apache-2.0` | 清单校验、干跑规划、`fs-tools` |
| [`PaeoniaOS/gki-sdk`][gki] | `MIT` | 离线 GKI 6.x ABI/DTBO 工具 |
| [`PaeoniaOS/recovery`][rec] | `Apache-2.0` | 跨芯片 LVGL 图形恢复环境 |
| [`PaeoniaOS/ohos-kernel-drivers`][kdrv] | `GPL-2.0-only` | `RFC 骨架`（源码待合入） |
| [`PaeoniaOS/mesa-ohos`][mesa] | `MIT` | `RFC 骨架`（源码待合入） |
| [`PaeoniaOS/devices`][devs] | `Apache-2.0` | 机型清单与移植矩阵 |
| [`PaeoniaOS/plugin`][plug] | 按插件独立 | 按目录隔离的可选扩展插件 |
| [`PaeoniaOS-Devices/.github`][dev-gh] | `MIT` | 芯片移植分组织治理 |
| [`xiaomi-xring-o1-bsp`][x-bsp] | `Apache-2.0` | XRING O1 HAL 与板级配置 |
| [`xiaomi-xring-o1-kernel`][x-kern] | `GPL-2.0-only` | XRING O1 Linux 6.18 补丁栈 |
| [`hisilicon-charlotte-bsp`][h-bsp] | `Apache-2.0` | 麒麟 9000C BSP |
| [`hisilicon-charlotte-kernel`][h-kern] | `GPL-2.0-only` | 麒麟 9000C 内核轨 |

### 6 座个人伴生仓（双组织之外）

| 仓库 | 许可证 | 职责范围 |
| :--- | :--- | :--- |
| [`xiaomi-xring-o1-kernel-modules`][kmods] | `GPL-2.0-only` | K 轨纯源码内核模块 |
| [`xiaomi-xring-o1-user-drivers`][umods] | `Apache-2.0` / `MIT` | U 轨跨 OS 用户态驱动 |
| [`xiaomi-xring-o1-firmware`][fmods] | `Apache-2.0 OR MIT` | F 轨零闭源安全校验器 |
| [`xiaomi-dijun-devicetree`][dt] | `GPL-2.0-only` | 纯文本 `base.dts` 与 `dtbo/*.dts` |
| [`OmniSU`][omnisu] | `GPL-2.0` + `Apache-2.0` | 内核策略门禁与权限代理 |
| [`mt6639-wifi7-dijun`][mt6639] | `GPL-3.0` | MT6639 Wi-Fi 7 研究 |

## 4. 宿主机离线验证

以下命令无需连接真机，可在干净 Linux 宿主机直接跑通：

::: code-group

```bash [PaeoniaOS]
git clone https://github.com/PaeoniaOS/PaeoniaOS.git && cd PaeoniaOS
python3 -B -m unittest discover -s tests -v
./paeonia init --device xiaomi/dijun --dry-run
```

```bash [builder]
git clone https://github.com/PaeoniaOS/builder.git && cd builder
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
paeonia-builder validate-device examples/dijun-reference.yaml
python3 -m unittest discover -s tests -v
```

```bash [gki-sdk]
git clone https://github.com/PaeoniaOS/gki-sdk.git && cd gki-sdk
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
python3 -m unittest discover -s tests -v
```

```bash [recovery]
git clone https://github.com/PaeoniaOS/recovery.git && cd recovery
make CC=clang verify
```

```bash [plugin]
git clone https://github.com/PaeoniaOS/plugin.git && cd plugin
make hygiene && make all && make test
```

:::

**下一步**：查看 [CI 自编译与本地构建](/zh/guide/ci-and-building) 或 [路线 A 与路线 B](/zh/guide/byof-workflow)。

[hub]: https://github.com/PaeoniaOS/PaeoniaOS
[org-gh]: https://github.com/PaeoniaOS/.github
[docs]: https://github.com/PaeoniaOS/docs
[core]: https://github.com/PaeoniaOS/core
[builder]: https://github.com/PaeoniaOS/builder
[gki]: https://github.com/PaeoniaOS/gki-sdk
[rec]: https://github.com/PaeoniaOS/recovery
[kdrv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa]: https://github.com/PaeoniaOS/mesa-ohos
[devs]: https://github.com/PaeoniaOS/devices
[plug]: https://github.com/PaeoniaOS/plugin
[dev-gh]: https://github.com/PaeoniaOS-Devices/.github
[x-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[x-kern]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[h-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
[h-kern]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel
[kmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules
[umods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers
[fmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware
[dt]: https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree
[omnisu]: https://github.com/Hi-Jiajun/OmniSU
[mt6639]: https://github.com/Hi-Jiajun/mt6639-wifi7-dijun
