---
title: 小米 15S Pro（dijun）
description: 小米 15S Pro（dijun / 玄戒 XRING O1）硬件与驱动状态矩阵、关键只读分区保护与本地校验命令。
---

# 小米 15S Pro（`dijun`）

UniOHOS 当前 **Stage 3（硬件完整适配）** 参考设备，搭载 **小米玄戒 XRING O1**。基于 **Linux 6.18.32**（可选 `6.18.65` LTS 补丁），已验证 `1440x3200` LTPO `1-120Hz` 屏幕与 `DP-1` 4K60、`Immortalis-G925` / Mesa `PanVK` 双引擎图形、`VC9000D/E` 视频硬编解码、`USB 3.2 Gen 2 (10Gbps)`、5G NR 通信与 90W 快充；Stage 3 期间保持 `SELinux Permissive=0` 采集全量 AVC，计划于 Phase 2 切入 Day-0 `Enforcing=1`。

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
    { label: '内核基线', value: 'Linux 6.18.32（可选 6.18.65 LTS）' },
    { label: '屏幕与外接视频', value: '1440x3200 LTPO 1-120Hz + DP-1 4K60' },
    { label: '图形引擎', value: 'Immortalis-G925 MC16 + Mesa PanVK' },
    { label: '视频与接口', value: 'VC9000D/E + USB 3.2 Gen 2 (10Gbps)' },
    { label: 'SELinux 状态', value: 'Permissive AVC → Day-0 Enforcing' }
  ]"
  :links="[
    { label: '机型声明式清单', href: 'https://github.com/UniOHOS/devices/tree/main/devices/xiaomi/dijun' },
    { label: 'xiaomi-xring-o1-bsp', href: 'https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp' },
    { label: 'xiaomi-xring-o1-kernel', href: 'https://github.com/UniOHOS-Devices/xiaomi-xring-o1-kernel' },
    { label: '上游 HARDWARE.zh-CN.md', href: 'https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.zh-CN.md' }
  ]"
/>

## 1. 硬件与驱动状态矩阵

与 [`profiles/xiaomi/dijun/HARDWARE.zh-CN.md`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.zh-CN.md) 保持同步，按 Linux 6.18 设备树分组（基础设备树位于 [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree)，OpenHarmony / HarmonyOS 增量叠加层位于 [`xiaomi-xring-o1-kernel`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-kernel)）。

| 子系统 | 硬件模块 | 设备树节点 / Compatible | 驱动状态 | 现状说明 |
| :--- | :--- | :--- | :--- | :--- |
| **SoC 与核心** | CPU / L3 / DDR 调频 | `XiaoMi,Xring_o1-o2s-phone`, `xring,xr-cpufreq`, `xring,l3_devfreq`, `xring,ddr_devfreq` | <StageBadge type="working" /> | Linux `6.18.32` 基线（可选 `6.18.65` LTS 补丁）稳定启动，全丛集调频可用 |
| **SoC 与核心** | UFS 存储控制器 | `xring,ufs` | <StageBadge type="working" /> | `super` 动态分区可用，`8/8` 基带与校准分区严格 `ro,norecovery` |
| **SoC 与核心** | PMIC、电源键与 RTC | `xring,pmic-regulator`, `xring,pmic-pwrkey`, `xring,pmic-rtc` | <StageBadge type="working" /> | 电源轨管理、电源键与实时时钟正常 |
| **SoC 与核心** | 看门狗、总线与引脚复用 | `snps,dw-wdt`, `xring,adsp-wdt`, `xring,dw-apb-uart`, `xring,dw-apb-ssi`, `xring,pinctrl` | <StageBadge type="working" /> | 看门狗闭包、UART/SPI/I2C 与 GPIO pinctrl 正常 |
| **显示与视频** | 显示处理器（DPU KMS） | `xring,dpu-kms`, `xring,dpu-cmdlist`, `xring,dpu-wb` | <StageBadge type="working" /> | 基于 DRM/KMS Atomic 支持 8 个硬件平面合成 |
| **显示与视频** | 主屏（MIPI DSI LTPO） | `xring,dsi-ctrl`, `xring,dsi-phy`, `xring,dsi-display`, `wp,wp_panel` | <StageBadge type="working" /> | `1440x3200` LTPO `1-120Hz` 自适应与 `1Hz` 息屏显示可用 |
| **显示与视频** | 外接视频（DP Alt-Mode） | `xring,dp-display` | <StageBadge type="working" /> | Type-C `DP-1` 4K60 外接输出可用 |
| **GPU、媒体与 NPU** | GPU（`Immortalis-G925 MC16`） | `arm,mali-midgard`, `xring,gpufreq` | <StageBadge type="working" /> | `TPIDR_EL0` 进程内 EGL/GLES/Vulkan 桥接 + 开源 Mesa `PanVK` 回退 |
| **GPU、媒体与 NPU** | 视频硬编解码（`VC9000D/E`） | `xring,vpu-dec`, `xring,vpu-enc` | <StageBadge type="working" /> | 硬件 AVC/HEVC/VP9/AV1 解码与 10-bit `P010` 4K60 编码（零拷贝 `DMA-BUF`） |
| **GPU、媒体与 NPU** | 6 核 NPU | `xring,npu_freq`, `xring,npu_dym`, `xring,hpc` | <StageBadge type="working" /> | 跨命名空间 NPU RPC 桥接可用 |
| **相机 ISP** | 多摄 ISP 与闪光灯 | `xring,cam-device-manager`, `xring,csi-phy`, `xring,cam-sensor`, `xring,cam-i2c-flash`, `xring,cam-remote-proc` | <StageBadge type="working" /> | 多焦段拍照与 10-bit `P010` 4K60 录像可用 |
| **相机 ISP** | 激光对焦 ToF | `xring,stmvl53l8` | <StageBadge type="working" /> | ToF 测距可用 |
| **音频与触觉** | 音频 DSP 与声卡 | `xring,xr-asoc-snd`, `xring,xr-pcm-dsp`, `xring,xr-voip-dsp` | <StageBadge type="working" /> | 扬声器、听筒、蓝牙音频与 USB 音频路由可用 |
| **音频与触觉** | 双扬声器功放 | `cirrus,cs35l43`, `cirrus,cs35l45` | <StageBadge type="working" /> | 立体声双扬输出，保留硬件 DSP 保护 |
| **音频与触觉** | USB 音频卸载 | `xring,xr-audio-usb` | <StageBadge type="working" /> | USB-C DAC 与数字耳机可用 |
| **音频与触觉** | 线性触觉马达 | `cirrus,cs40l26a`, `xring,xr-haptic` | <StageBadge type="working" /> | 系统触觉反馈正常 |
| **无线连接与定位** | Wi-Fi 与蓝牙（`MT6639`） | `xring,f1-connv3`, `xring,f1-wifi` | <StageBadge type="working" /> | Wi-Fi 6GHz `320MHz`、SoftAP 热点与高清蓝牙音频可用 |
| **无线连接与定位** | 5G 蜂窝基带（`T800` PCIe） | `xring,dw-pcie0`, `xring,dw-pcie1`, `xr,pcie-rawchan` | <StageBadge type="working" /> | 5G NR 数据、VoLTE 通话与短信/彩信可用 |
| **无线连接与定位** | GNSS 卫星定位 | `xring,f1-connv3`（GNSS 子通道） | <StageBadge type="partial" /> | 原生定位桥接与星历通道在线，冷启定位设置白名单同步收尾中 |
| **触控、生物与传感** | 触摸屏与触控提频 | `xiaomi-touch-dijun`, `xring,touch_boost` | <StageBadge type="working" /> | 多点触控与触控提频可用 |
| **触控、生物与传感** | 超声波指纹与 TEE | `xring,xrse`, `xsee`（汇顶超声波传感器） | <StageBadge type="working" /> | 指纹录入与锁屏解锁已验证（严格 `Fail-Closed`） |
| **触控、生物与传感** | 传感器中枢（SensorHub） | `synaptics,sensorhub`（`sensorhub,als`, `amg`, `bar`, `mag`, `flicker`, `sar`） | <StageBadge type="partial" /> | 基础环境光与方向回退在线，完整 SCP 子传感器目录恢复中 |
| **触控、生物与传感** | NFC 与嵌入式安全芯片 | `nxp,sn-nci` | <StageBadge type="working" /> | NFC 读写通道可用（`Fail-Closed` 硬件安全路径） |
| **触控、生物与传感** | 超宽带（UWB） | `nxp,sr200` | <StageBadge type="working" /> | 内核节点与用户态服务就绪 |
| **触控、生物与传感** | 红外遥控（IR） | `ir-spi` | <StageBadge type="partial" /> | 内核 SPI 红外节点就绪，冷启服务自启收敛中 |
| **USB Type-C 与电源** | USB 3.2 控制器与 Type-C PHY | `xring,o1,usb`, `xring,snps,dwc3`, `xring,o1,usb-combophy`, `usb-c-connector`, `usb-repeater,PTN3222` | <StageBadge type="working" /> | 正反盲插 `USB 3.2 Gen 2（10Gbps）`、`hdc`、OTG 与 DP Alt-Mode 可用 |
| **USB Type-C 与电源** | 有线/无线快充与电量计 | `mca,buckchg_jeita`, `mca,protocol_pd`, `mca,quick_wireless`, `mca,wireless_revchg`, `ti,bq27z561_master` | <StageBadge type="working" /> | 90W `PD_PPS`、50W 无线快充、10W 反向无线充与 `80%` 温控旁路可用 |
| **安全与虚拟化** | SELinux 强制访问控制 | Linux Security Module（`SELinux`） | <StageBadge type="partial" /> | Stage 3 硬件适配期保持 `Permissive=0` 采集全量 AVC；计划于 Phase 2 切入 Day-0 `Enforcing=1` |
| **安全与虚拟化** | 硬件虚拟化（KVM） | `xring,xhee-xrvm` | <StageBadge type="unsupported" /> | 原厂 EL2 虚拟化层（`xhee`）独占 EL2，`/dev/kvm` 不可用 |

## 2. 受保护分区与本地 BYOF 输入清单

在 [`devices/xiaomi/dijun/device.yaml`](https://github.com/UniOHOS/devices/blob/main/devices/xiaomi/dijun/device.yaml) 中显式声明：

- **关键只读保护分区（`ro,norecovery`）**：`persist`、`modem_a`、`modem_b`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2`。
- **无需修改的底层引导链（建议保持原厂）**：`xloader_{a,b}`、`bl2_{a,b}`、`uefi_{a,b}`、`tee_{a,b}` 与 `gpt`。
- **本地自有固件输入（方式 B，仅存个人电脑本地）**：`vendor_a`、`odm_a`、`vendor_boot_a`、`dtbo_a`。

## 3. 本地清单校验与内核叠加层构建

::: code-group

```bash [校验设备清单与 BYOF 规划]
# 在 UniOHOS/devices 与 UniOHOS/builder 环境运行
uniohos-builder validate-device devices/xiaomi/dijun/device.yaml
uniohos-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
```

```bash [BSP 主机侧校验]
git clone https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp.git
cd xiaomi-xring-o1-bsp

# 目标机编译支持标准可移植环境变量：
# UNIOHOS_LLVM_ROOT, UNIOHOS_MUSL_INC, UNIOHOS_SYSROOT, UNIOHOS_WORK_DIR
make check
```

```bash [编译与校验 XRING O1 设备树叠加层]
git clone https://github.com/UniOHOS-Devices/xiaomi-xring-o1-kernel.git
cd xiaomi-xring-o1-kernel
git clone https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree.git .devicetree
git clone https://github.com/UniOHOS/gki-sdk.git .gki-sdk

make overlays
make dtboimg-hmos
make verify

# 完整内核与树外 .ko 模块编译辅助脚本（需本地 AOSP 6.18 内核源码树）：
# scripts/build-kernel.sh --source <aosp-6.18-dir> --out <out-dir> --profile hmos-opt4 --apply-patches
# scripts/build-extmod.sh --kernel-src <aosp-6.18-dir> --mod-src kmod/dijun_hmos_vip_bridge --out <out-dir> --profile hmos-opt4
```

```bash [可选动态 HDR 插件（cb1-hdr）]
git clone https://github.com/UniOHOS/plugin.git
cd plugin/plugins/cb1-hdr
make SINK=xring-o1 all test test-sanitizers
```

:::
