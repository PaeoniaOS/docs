---
title: 小米 15S Pro（dijun）
description: 小米 15S Pro（dijun / 玄戒 XRING O1）状态速览表、短词硬件矩阵、受保护分区与本地校验命令。
---

# 小米 15S Pro（`dijun`）

参考级 **Stage 3** 实机机型，搭载 **小米玄戒 XRING O1**，跟踪 **Linux 6.18 LTS** 内核基线（`6.18.67-4k`、`KMI_GENERATION=6`，兼容原厂 `6.18.32`），已在实机验证 **Day-0 `SELinux Enforcing=1`**（`neverallow == 0`）。

<DeviceHeader
  model="小米 15S Pro"
  codename="dijun"
  vendor="Xiaomi"
  soc="小米玄戒 XRING O1（2x Cortex-X925 + 6x A725 + 2x A520）"
  form-factor="phone"
  arch="arm64"
  stage="stage-3"
  :specs="[
    { label: '设备型号', value: '25042PN24C' },
    { label: '内核基线', value: 'Linux 6.18 LTS（6.18.67-4k）' },
    { label: '主屏与外接视频', value: '1440x3200 LTPO 1-120Hz、1Hz AOD（DP-1 wip）' },
    { label: '图形引擎', value: 'Immortalis-G925 MC16 + Mesa PanVK' },
    { label: '视频与接口', value: 'VC9000D/E + USB 3.2 Gen 2（10Gbps）' },
    { label: 'SELinux 状态', value: 'Day-0 Enforcing=1 已验证' }
  ]"
  :links="[
    { label: 'device.yaml 清单', href: 'https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml' },
    { label: 'xiaomi-xring-o1-bsp', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp' },
    { label: 'xiaomi-xring-o1-kernel', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel' },
    { label: 'HARDWARE.zh-CN.md', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.zh-CN.md' }
  ]"
/>

## 状态速览

使用统一确定性状态词：`device-verified`、`host-verified`、`wip`、`planned`、`unsupported`。

| 子系统领域 | 当前状态 |
| :--- | :--- |
| [SoC、UFS 与电源](#hw-matrix) | `device-verified` |
| [主屏与 DPU 送显](#note-display) | `device-verified` |
| [DP-1 外接显示](#note-dp) | `wip` |
| [GPU、VPU 与 NPU](#note-gpu) | `device-verified` |
| [影像与音频](#hw-matrix) | `device-verified` |
| [Wi-Fi 7、蓝牙与 5G 基带](#note-comms) | `device-verified` |
| [GNSS、传感器中枢与红外](#note-wip) | `wip` |
| [触控、指纹、NFC 与 UWB](#note-sec) | `device-verified` |
| [SELinux Day-0 Enforcing](#note-sec) | `device-verified` |
| [硬件虚拟化（`/dev/kvm`）](#note-kvm) | `unsupported` |

## 硬件与驱动状态矩阵 {#hw-matrix}

与 [`HARDWARE.zh-CN.md`][hw-md] 同步，配套 [`xiaomi-dijun-devicetree`][dt-repo] 与 [`xiaomi-xring-o1-kernel`][kern-repo]。

| 子系统 | 硬件模块 | 状态 | 备注 |
| :--- | :--- | :--- | :--- |
| SoC | CPU / L3 / DDR 调频 | `device-verified` | Linux 6.18 LTS |
| SoC | UFS 存储控制器 | `device-verified` | `super` + 只读保护 |
| SoC | PMIC、电源键与 RTC | `device-verified` | 电源轨与时钟 |
| SoC | 看门狗与总线 | `device-verified` | WDT、UART、SPI、I2C |
| 显示 | 显示处理器（DPU） | `device-verified` | 8 硬件原子平面 |
| 显示 | 主屏（MIPI LTPO） | `device-verified` | [显示说明](#note-display) |
| 显示 | 外接显示（DP-1） | `wip` | [DP 说明](#note-dp) |
| GPU 与媒体 | GPU（`G925 MC16`） | `device-verified` | [GPU 说明](#note-gpu) |
| GPU 与媒体 | 视频编解码（`VC9000`） | `device-verified` | 4K60 `P010` DMA-BUF |
| GPU 与媒体 | 6 核 NPU | `device-verified` | Sidecar RPC |
| 影像 | 多摄 ISP 与闪光灯 | `device-verified` | 拍照与 4K60 录像 |
| 影像 | 激光对焦（`vl53l8`） | `device-verified` | ToF 测距可用 |
| 音频 | 音频 DSP 与声卡 | `device-verified` | 扬声器、蓝牙、USB |
| 音频 | 双扬声器功放 | `device-verified` | `cs35l43` / `cs35l45` |
| 音频 | USB 音频直通 | `device-verified` | Type-C 外接 DAC |
| 音频 | 线性马达 | `device-verified` | `cs40l26a` |
| 通信 | Wi-Fi / 蓝牙（`MT6639`） | `device-verified` | [无线说明](#note-comms) |
| 通信 | 5G 基带（`T800`） | `device-verified` | 5G NR、VoLTE、短信 |
| 通信 | GNSS 定位 | `wip` | [尾项说明](#note-wip) |
| 触控与传感 | 触摸屏与触控提频 | `device-verified` | 多点触控与提频 |
| 触控与传感 | 超声波指纹与 TEE | `device-verified` | `Fail-Closed` |
| 触控与传感 | 传感器中枢（`SCP`） | `wip` | [尾项说明](#note-wip) |
| 触控与传感 | NFC 与安全芯片 | `device-verified` | `Fail-Closed` |
| 触控与传感 | 超宽带（`sr200`） | `device-verified` | 节点与服务就绪 |
| 触控与传感 | 红外发射（`ir-spi`） | `wip` | [尾项说明](#note-wip) |
| USB 与充电 | USB 3.2 Gen 2 | `device-verified` | 10Gbps、`hdc`、OTG |
| USB 与充电 | 快充与电量计 | `device-verified` | 90W / 50W / 80% 旁路 |
| 安全 | SELinux | `device-verified` | [安全说明](#note-sec) |
| 安全 | 硬件虚拟化（KVM） | `unsupported` | [KVM 说明](#note-kvm) |

## 说明（Notes）

- <a id="note-display"></a>**主屏显示**：`1440x3200` LTPO `1-120Hz` 与硬件 `1Hz` GRAM AOD 已验证（`xring,dpu-kms`、`xring,dsi-display`、`wp,wp_panel`）。
- <a id="note-dp"></a>**DP-1 外接显示（`xring,dp-display`）**：`drm_dp_dpcd_read_link_status` 修复已合入 [`xiaomi-xring-o1-kernel-modules`][kmods]，待硬件复测。
- <a id="note-gpu"></a>**GPU 引擎**：本地存在原厂 Bionic Mali 库时走 `TPIDR_EL0` 跨 ABI 桥接层，缺失时自动回退开源 Mesa `PanVK`（`arm,mali-midgard`、`xring,gpufreq`）。
- <a id="note-comms"></a>**MT6639 无线**：6GHz `320MHz`、AP 热点与蓝牙音频已验证（`xring,f1-connv3`）；无线研究见 [`mt6639-wifi7-dijun`][mt6639]。
- <a id="note-wip"></a>**进行中（`wip`）尾项**：GNSS 冷启白名单同步、其余 SCP 子传感器目录恢复（`synaptics,sensorhub`）以及 `ir-spi` 冷启自启。
- <a id="note-sec"></a>**SELinux 与硬件 `Fail-Closed`**：已验证冷启 Day-0 `Enforcing=1`（`t=0.0s`、`neverallow == 0`、`REQUIRE_HW_TEE=1`）；超声波指纹（`xring,xrse` / 汇顶）与 NFC/eSE（`nxp,sn-nci`）均执行 `Fail-Closed`。
- <a id="note-kvm"></a>**硬件 KVM（`xring,xhee-xrvm`）**：量产机原厂 EL2 虚拟化层（`xhee`）独占 EL2，Linux 运行在 EL1，`/dev/kvm` 不可用。

## 受保护分区与本地 BYOF 输入

声明在 [`devices/xiaomi/dijun/device.yaml`][dev-yaml]：

- **`ro,norecovery` 只读保护分区**：`persist`、`modem_a`、`modem_b`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2`。
- **保持原厂不动的引导链分区**：`xloader_{a,b}`、`bl2_{a,b}`、`uefi_{a,b}`、`tee_{a,b}` 与 `gpt`。严禁对移植槽回锁（禁 `flash_all_lock`）。
- **路线 B 本地 BYOF 输入**（仅存个人电脑本地）：`vendor_a`、`odm_a`、`vendor_boot_a`、`dtbo_a`。
- 双槽刷写顺序与排障见 [通用刷机与防砖指南](/zh/ops/) 和 [常见问题与排障](/zh/guide/faq)。

## 开源芯片伴生仓库

双组织外的跨 OS 中立伴生仓（详见 [芯片级纯开源 K/U/F 替代轨](/zh/reference/concepts/open-silicon-tracks)）：

| 轨道 | 公开仓库 | 许可证 |
| :--- | :--- | :--- |
| 内核态（`K`） | [`xiaomi-xring-o1-kernel-modules`][kmods] | `GPL-2.0-only` |
| 用户态（`U`） | [`xiaomi-xring-o1-user-drivers`][umods] | `Apache-2.0` / `MIT` |
| 固件工具（`F`） | [`xiaomi-xring-o1-firmware`][fmods] | `Apache-2.0 OR MIT` |
| 设备树 | [`xiaomi-dijun-devicetree`][dt-repo] | `GPL-2.0-only` |
| 无线研究 | [`mt6639-wifi7-dijun`][mt6639] | `GPL-3.0` |

## 本地校验与构建

> [!NOTE]
> 先在 Python `venv` 中安装 `paeonia-builder`，再切换至 `PaeoniaOS/devices` 根目录执行校验。`byof-plan` 为离线干跑清单规划器（仅打印 5 步规划，不执行实际拆包或构建）。

::: code-group

```bash [清单校验]
git clone https://github.com/PaeoniaOS/builder.git
git clone https://github.com/PaeoniaOS/devices.git
python3 -m venv .venv && source .venv/bin/activate
pip install -e ./builder
cd devices
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
```

```bash [BSP 校验]
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp.git
cd xiaomi-xring-o1-bsp
make check
```

```bash [构建 DTBO]
# 需先安装 device-tree-compiler (dtc)
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel.git
cd xiaomi-xring-o1-kernel
git clone https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree.git .devicetree
git clone https://github.com/PaeoniaOS/gki-sdk.git .gki-sdk
make overlays && make dtboimg-hmos && make verify
```

```bash [HDR 插件]
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin/plugins/cb1-hdr
make SINK=xring-o1 all test test-sanitizers
```

:::

[hw-md]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.zh-CN.md
[dev-yaml]: https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml
[kern-repo]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[dt-repo]: https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree
[kmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules
[umods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers
[fmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware
[mt6639]: https://github.com/Hi-Jiajun/mt6639-wifi7-dijun
