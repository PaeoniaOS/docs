---
title: 小米 15S Pro（dijun）
description: 小米 15S Pro（dijun / 玄戒 XRING O1）硬件与驱动状态矩阵、关键只读分区保护、开源伴生仓与本地校验命令。
---

# 小米 15S Pro（`dijun`）

当前 **Stage 3（`Alpha 1`）** 参考适配机型，搭载 **小米玄戒 XRING O1**，跟踪 **Linux 6.18 LTS** 内核基线（[`device.yaml`](https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml) 记录 `6.18.67-4k`、`KMI_GENERATION=6`、`O1_Xhee2KVM`、纯内存 `rust_binder.ko`，兼容原厂 `6.18.32`），已在实机验证 **Day-0 `SELinux Enforcing=1`**（`t=0.0s`，`neverallow == 0`）。主屏 `1440x3200` LTPO `1-120Hz` + `1Hz` GRAM AOD、`Immortalis-G925` / Mesa `PanVK`、`VC9000D/E`、`USB 3.2 Gen 2（10Gbps）`、5G NR 与 90W 快充均可用；`DP-1` 外接显示当前为部分正常（详见 [安全模型、SELinux 与低功耗](/zh/architecture/security-and-power)）。

<DeviceHeader
  model="小米 15S Pro"
  codename="dijun"
  vendor="Xiaomi"
  soc="小米玄戒 XRING O1（2x Cortex-X925 + 4x A725 + 2x A725 + 2x A520）"
  form-factor="phone"
  arch="arm64"
  stage="stage-3"
  :specs="[
    { label: '设备型号', value: '25042PN24C' },
    { label: '内核基线', value: 'Linux 6.18 LTS（device.yaml: 6.18.67-4k）' },
    { label: '屏幕与外接视频', value: '1440x3200 LTPO 1-120Hz、1Hz AOD（DP-1 部分正常）' },
    { label: '图形引擎', value: 'Immortalis-G925 MC16 + Mesa PanVK' },
    { label: '视频与接口', value: 'VC9000D/E + USB 3.2 Gen 2（10Gbps）' },
    { label: 'SELinux 状态', value: 'Day-0 Enforcing=1 已验证' }
  ]"
  :links="[
    { label: 'device.yaml 清单', href: 'https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml' },
    { label: 'xiaomi-xring-o1-bsp', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp' },
    { label: 'xiaomi-xring-o1-kernel', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel' },
    { label: '上游 HARDWARE.zh-CN.md', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.zh-CN.md' }
  ]"
/>

## 硬件与驱动状态矩阵

与 [`profiles/xiaomi/dijun/HARDWARE.zh-CN.md`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.zh-CN.md) 同步，对应 Linux 6.18 基础设备树（[`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree)）与叠加层（[`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel)）。

| 子系统 | 硬件模块 | 核心设备树节点 | 状态 | 现状说明 |
| :--- | :--- | :--- | :--- | :--- |
| SoC | CPU / L3 / DDR 调频 | `xring,xr-cpufreq`, `xring,l3_devfreq`, `xring,ddr_devfreq` | <StageBadge type="working" /> | Linux 6.18 LTS（`KMI_GENERATION=6`、`rust_binder.ko`）全核簇调频可用 |
| SoC | UFS 存储控制器 | `xring,ufs` | <StageBadge type="working" /> | `super` 动态分区可用，`8/8` 基带校准分区以 `ro,norecovery` 挂载 |
| SoC | PMIC、电源键与 RTC | `xring,pmic-regulator`, `xring,pmic-pwrkey`, `xring,pmic-rtc` | <StageBadge type="working" /> | 电源轨管理、电源键与实时时钟正常 |
| SoC | 看门狗与总线 | `snps,dw-wdt`, `xring,dw-apb-uart`, `xring,pinctrl` | <StageBadge type="working" /> | 看门狗、UART/SPI/I2C 与 GPIO 引脚复用正常 |
| 显示 | 显示处理器（DPU） | `xring,dpu-kms`, `xring,dpu-cmdlist`, `xring,dpu-wb` | <StageBadge type="working" /> | DRM/KMS 原子合成支持 8 硬件平面 |
| 显示 | 主屏（MIPI LTPO） | `xring,dsi-ctrl`, `xring,dsi-display`, `wp,wp_panel` | <StageBadge type="working" /> | `1440x3200` LTPO `1-120Hz` 与硬件 `1Hz` GRAM AOD 已验证 |
| 显示 | 外接显示（DP Alt-Mode） | `xring,dp-display` | <StageBadge type="partial" /> | `drm_dp_dpcd_read_link_status` 修复已合入 [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) |
| GPU 与媒体 | GPU（`G925 MC16`） | `arm,mali-midgard`, `xring,gpufreq` | <StageBadge type="working" /> | `TPIDR_EL0` GPU 跨 ABI 桥接层 + 开源 Mesa `PanVK` 回退 |
| GPU 与媒体 | 视频编解码（`VC9000`） | `xring,vpu-dec`, `xring,vpu-enc` | <StageBadge type="working" /> | AVC/HEVC/VP9/AV1 硬件解码与 10-bit `P010` 4K60 编码（`DMA-BUF`） |
| GPU 与媒体 | 6 核 NPU | `xring,npu_freq`, `xring,hpc` | <StageBadge type="working" /> | 跨命名空间 NPU RPC 桥接可用 |
| 影像 | 多摄 ISP 与闪光灯 | `xring,cam-device-manager`, `xring,csi-phy`, `xring,cam-sensor` | <StageBadge type="working" /> | 多焦段拍照与 10-bit `P010` 4K60 录像可用 |
| 影像 | 激光对焦 ToF | `xring,stmvl53l8` | <StageBadge type="working" /> | ToF 测距可用 |
| 音频 | 音频 DSP 与声卡 | `xring,xr-asoc-snd`, `xring,xr-pcm-dsp` | <StageBadge type="working" /> | 扬声器、听筒、蓝牙音频与 USB 音频可用 |
| 音频 | 双扬声器功放 | `cirrus,cs35l43`, `cirrus,cs35l45` | <StageBadge type="working" /> | 立体声输出并保留硬件 DSP 保护 |
| 音频 | USB 音频直通 | `xring,xr-audio-usb` | <StageBadge type="working" /> | Type-C 耳机与外接 USB DAC 正常 |
| 音频 | 线性马达 | `cirrus,cs40l26a`, `xring,xr-haptic` | <StageBadge type="working" /> | 系统振感反馈正常 |
| 通信 | Wi-Fi / 蓝牙（`MT6639`） | `xring,f1-connv3`, `xring,f1-wifi` | <StageBadge type="working" /> | 6GHz `320MHz`、AP 热点与蓝牙音频可用；配套见 [`mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) |
| 通信 | 5G 基带（`T800`） | `xring,dw-pcie0`, `xring,dw-pcie1`, `xr,pcie-rawchan` | <StageBadge type="working" /> | 5G NR 数据、VoLTE 通话与短信/彩信可用 |
| 通信 | GNSS 定位 | `xring,f1-connv3`（GNSS） | <StageBadge type="partial" /> | 原生桥接与星历在线，冷启白名单同步收尾中 |
| 触控与传感 | 触摸屏与触控提频 | `xiaomi-touch-dijun`, `xring,touch_boost` | <StageBadge type="working" /> | 多点触控与触控提频可用 |
| 触控与传感 | 超声波指纹与 TEE | `xring,xrse`, `xsee`（汇顶） | <StageBadge type="working" /> | 指纹录入与锁屏解锁已验证（`Fail-Closed`） |
| 触控与传感 | 传感器中枢 | `synaptics,sensorhub` | <StageBadge type="partial" /> | 环境光与方向在线，其余 SCP 子传感器目录恢复中 |
| 触控与传感 | NFC 与安全芯片 | `nxp,sn-nci` | <StageBadge type="working" /> | NFC 读写可用（`Fail-Closed` 硬件安全路径） |
| 触控与传感 | 超宽带（UWB） | `nxp,sr200` | <StageBadge type="working" /> | 内核节点与用户态服务就绪 |
| 触控与传感 | 红外发射（IR） | `ir-spi` | <StageBadge type="partial" /> | 内核 SPI 红外节点就绪，冷启自启收敛中 |
| USB 与充电 | USB 3.2 与 Type-C | `xring,o1,usb`, `xring,snps,dwc3`, `usb-repeater,PTN3222` | <StageBadge type="working" /> | USB 3.2 Gen 2（10Gbps）、`hdc` 与 OTG 可用 |
| USB 与充电 | 快充与电量计 | `mca,protocol_pd`, `mca,quick_wireless`, `ti,bq27z561_master` | <StageBadge type="working" /> | 90W `PD_PPS`、50W 无线、10W 反充与 `80%` 旁路可用 |
| 安全 | SELinux | Linux Security Module（`SELinux`） | <StageBadge type="working" /> | 已验 Day-0 `Enforcing=1`（`neverallow == 0`、`REQUIRE_HW_TEE=1`） |
| 安全 | 硬件虚拟化（KVM） | `xring,xhee-xrvm` | <StageBadge type="unsupported" /> | 原厂 EL2 虚拟化层（`xhee`）独占 EL2，`/dev/kvm` 不可用 |

## 公开已知限制与排障入口

- 当前 `部分正常` 项包括 Type-C `DP-1` 外接显示（修复补丁已合入 [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules)）、GNSS 冷启定位白名单同步、其余 SCP 子传感器目录恢复以及 `ir-spi` 冷启自启。
- 量产机原厂 `xhee` 独占 EL2，`/dev/kvm` 不可用（`硬件受限`）。
- 刷机请按 [通用刷机与防砖排障](/zh/ops/) 执行先小分区后 `super` 与 `reboot bootloader` 流程，按 [应用侧载与诊断日志采集](/zh/ops/sideload-and-logs) 抓取脱敏日志，里程碑边界见 [公开版已知问题与 FAQ](/zh/ops/known-issues)。

## 受保护分区、双槽刷写屏障与本地 BYOF 输入

均显式声明在 [`devices/xiaomi/dijun/device.yaml`](https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml)：

- `ro,norecovery` 只读挂载保护分区：`persist`、`modem_a`、`modem_b`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2`。
- 保持原厂不动的底层引导链分区：`xloader_{a,b}`、`bl2_{a,b}`、`uefi_{a,b}`、`tee_{a,b}` 与物理 `gpt`。严禁对移植槽回锁（禁止执行 `flash_all_lock`），保留 Fastboot 救砖回退口。
- 双槽刷写顺序：先连续两次确认 `fastboot getvar product` 返回 `dijun`，先刷入目标槽小体积启动分区（`boot_b`、`init_boot_b`、`vendor_boot_b`、`dtbo_b`、`recovery_b`、`vbmeta`），最后刷入 Sparse 格式 `super` 镜像；刷完 `super` 后立刻执行 `fastboot reboot-bootloader` 冲刷 UFS 写缓存，再连续两次确认 `getvar product` 返回 `dijun` 后才执行 `set_active` 与 `reboot`。不要跨双槽改写 `boot_logo_{a,b}`。
- **路线 B（本地 BYOF）** 本地自有固件输入（仅存个人电脑本地，不上传 Git）：`vendor_a`、`odm_a`、`vendor_boot_a`、`dtbo_a`。

## 玄戒 `XRING O1` 开源伴生仓库

在双组织（`PaeoniaOS` 与 `PaeoniaOS-Devices`）之外，维护者 `@Hi-Jiajun` 维护零厂商闭源二进制的跨 OS 中立芯片伴生仓库（详见 [芯片级纯开源 K/U/F 替代轨](/zh/architecture/open-silicon-tracks)）：

| 分支轨道 | 公开仓库 | 许可证 | 覆盖范围 |
| :--- | :--- | :--- | :--- |
| 内核态（`K`） | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | 纯源码 Linux 6.18 驱动模块、零 KMI 漂移 LTS 补丁与 KUnit / 主机校验门禁 |
| 用户态（`U`） | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `MIT`（`modem-gpl2/`: `GPL-2.0-only`） | VPU、NPU、电池、相机 CDI 与 IPC 隔离的 `modem-gpl2` 驱动 |
| 固件工具（`F`） | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | 零闭源固件安全校验器与协处理器工具（`cirrus-csdsp`、`vdsp-xrp`、`isp-overlay`） |
| 设备树（`DT`） | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only`（工具 `MIT`） | 纯文本 Linux 设备树（`base.dts` 与 8 份 `dtbo/*.dts`）与 KMI `.symvers` |
| 无线研究 | [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `GPL-3.0` | `MT6639` Wi-Fi 7 / 6GHz `320MHz` 热点与 LE Audio 跨同芯研究 |

## 本地清单校验与内核叠加层构建

> [!NOTE]
> `paeonia-builder` 位于 [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder)，而 [`devices/xiaomi/dijun/device.yaml`](https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml) 位于 [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices)。请先在 Python `venv` 中安装 `builder`，再切换至 `PaeoniaOS/devices` 根目录执行校验命令。`byof-plan` 为**离线干跑清单规划器**（仅按 `device.yaml` 打印 5 步规划文本，含当前 `6.18.21-os4.0.5.0` DTBO 目标路径，不执行实际固件拆包或镜像构建）。

::: code-group

```bash [清单校验]
# 1. 在独立虚拟环境中安装 paeonia-builder
git clone https://github.com/PaeoniaOS/builder.git
git clone https://github.com/PaeoniaOS/devices.git
python3 -m venv .venv && source .venv/bin/activate
pip install -e ./builder

# 2. 切换至 PaeoniaOS/devices 根目录运行离线校验与干跑规划
cd devices
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
```

```bash [BSP 校验]
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp.git
cd xiaomi-xring-o1-bsp

# 读取 UNIOHOS_LLVM_ROOT / UNIOHOS_LLVM_BIN、UNIOHOS_MUSL_INC / OHOS_SYSROOT，
# 以及 PAEONIA_WORKSPACE（兼容 UNIOHOS_WORKSPACE）、PAEONIA_CORE_DIR（兼容 UNIOHOS_CORE_DIR）
make check
```

```bash [构建 DTBO]
# 需先安装 device-tree-compiler (dtc)
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel.git
cd xiaomi-xring-o1-kernel
git clone https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree.git .devicetree
git clone https://github.com/PaeoniaOS/gki-sdk.git .gki-sdk

make overlays
make dtboimg-hmos
make verify
```

```bash [HDR 插件]
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin/plugins/cb1-hdr
make SINK=xring-o1 all test test-sanitizers
```

:::
