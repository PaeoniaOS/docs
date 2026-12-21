---
title: 小米 15S Pro（dijun）
description: 小米 15S Pro（dijun / 玄戒 XRING O1）硬件与驱动状态矩阵、关键只读分区保护与本地校验命令。
---

# 小米 15S Pro（`dijun`）

PaeoniaOS 移植项目当前 **Stage 3（`Alpha 1`）** HarmonyOS / OpenHarmony 适配参考设备，搭载 **小米玄戒 XRING O1** 与 **Linux 6.18.67-4k LTS**（`KMI_GENERATION=6`、`O1_Xhee2KVM`、纯内存 `rust_binder.ko`、`CONFIG_SND_VERBOSE_PROCFS`，兼容原厂 `6.18.32`）。已验证 `1440x3200` LTPO `1-120Hz` 与硬件 **`1Hz` GRAM AOD**、`Immortalis-G925` / Mesa `PanVK`、`VC9000D/E`、`USB 3.2 Gen 2（10Gbps）`、5G NR 与 90W 快充；`DP-1` 暂列部分正常待联测复核。实机已验证 **Day-0 `SELinux Enforcing=1`**（`t=0.0s`，`neverallow == 0`），详见 [安全模型、SELinux 与低功耗](/zh/architecture/security-and-power)。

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
    { label: '内核基线', value: 'Linux 6.18.67-4k LTS' },
    { label: '屏幕与外接视频', value: '1440x3200 LTPO 1-120Hz、1Hz AOD（DP-1 部分正常）' },
    { label: '图形引擎', value: 'Immortalis-G925 MC16 + Mesa PanVK' },
    { label: '视频与接口', value: 'VC9000D/E + USB 3.2 Gen 2（10Gbps）' },
    { label: 'SELinux 状态', value: 'Day-0 Enforcing=1 已验证' }
  ]"
  :links="[
    { label: '机型声明式清单', href: 'https://github.com/PaeoniaOS/devices/tree/main/devices/xiaomi/dijun' },
    { label: 'xiaomi-xring-o1-bsp', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp' },
    { label: 'xiaomi-xring-o1-kernel', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel' },
    { label: '上游 HARDWARE.zh-CN.md', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.zh-CN.md' }
  ]"
/>

## 1. 硬件与驱动状态矩阵

与 [`profiles/xiaomi/dijun/HARDWARE.zh-CN.md`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.zh-CN.md) 保持同步，按 Linux 6.18 设备树分组（基础设备树位于 [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree)，OpenHarmony / HarmonyOS 增量叠加层位于 [`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel)）。

| 子系统 | 硬件模块 | 设备树节点 / Compatible | 驱动状态 | 现状说明 |
| :--- | :--- | :--- | :--- | :--- |
| **SoC 与基础平台** | CPU / L3 / DDR 调频 | `XiaoMi,Xring_o1-o2s-phone`, `xring,xr-cpufreq`, `xring,l3_devfreq`, `xring,ddr_devfreq` | <StageBadge type="working" /> | Linux `6.18.67-4k` LTS（`KMI_GENERATION=6`、`O1_Xhee2KVM`、纯内存 `rust_binder.ko`、`CONFIG_SND_VERBOSE_PROCFS`，兼容原厂 `6.18.32`）稳定启动，全核簇 DVFS 调频正常 |
| **SoC 与基础平台** | UFS 存储控制器 | `xring,ufs` | <StageBadge type="working" /> | `super` 动态分区可用，`8/8` 基带与校准分区严格 `ro,norecovery` |
| **SoC 与基础平台** | PMIC、电源键与 RTC | `xring,pmic-regulator`, `xring,pmic-pwrkey`, `xring,pmic-rtc` | <StageBadge type="working" /> | 电源轨管理、电源键与实时时钟正常 |
| **SoC 与基础平台** | 看门狗、总线与引脚复用 | `snps,dw-wdt`, `xring,adsp-wdt`, `xring,dw-apb-uart`, `xring,dw-apb-ssi`, `xring,pinctrl` | <StageBadge type="working" /> | 看门狗闭包、UART/SPI/I2C 与 GPIO pinctrl 正常 |
| **显示与视频输出** | 显示处理器（DPU KMS） | `xring,dpu-kms`, `xring,dpu-cmdlist`, `xring,dpu-wb` | <StageBadge type="working" /> | 基于 DRM/KMS Atomic 支持 8 个硬件平面合成 |
| **显示与视频输出** | 主屏（MIPI DSI LTPO） | `xring,dsi-ctrl`, `xring,dsi-phy`, `xring,dsi-display`, `wp,wp_panel` | <StageBadge type="working" /> | `1440x3200` LTPO `1-120Hz` 自适应与硬件 `1Hz` GRAM AOD 已点亮验证 |
| **显示与视频输出** | 外接视频输出（DP Alt-Mode） | `xring,dp-display` | <StageBadge type="partial" /> | `Linux 6.18.67-4k` 存在 `drm_dp_dpcd_read_link_status` 回归；补丁已合入 `Hi-Jiajun/xiaomi-xring-o1-kernel-modules`，待下轮联测复核 |
| **GPU、多媒体与 NPU** | GPU（`Immortalis-G925 MC16`） | `arm,mali-midgard`, `xring,gpufreq` | <StageBadge type="working" /> | `TPIDR_EL0` 进程内 EGL/GLES/Vulkan 桥接 + 开源 Mesa `PanVK` 回退 |
| **GPU、多媒体与 NPU** | 视频硬编解码（`VC9000D/E`） | `xring,vpu-dec`, `xring,vpu-enc` | <StageBadge type="working" /> | 硬件 AVC/HEVC/VP9/AV1 解码与 10-bit `P010` 4K60 编码（零拷贝 `DMA-BUF`） |
| **GPU、多媒体与 NPU** | 6 核 NPU 推理单元 | `xring,npu_freq`, `xring,npu_dym`, `xring,hpc` | <StageBadge type="working" /> | 跨命名空间 NPU RPC 桥接可用 |
| **影像与相机 ISP** | 多摄 ISP 与闪光灯 | `xring,cam-device-manager`, `xring,csi-phy`, `xring,cam-sensor`, `xring,cam-i2c-flash`, `xring,cam-remote-proc` | <StageBadge type="working" /> | 多焦段拍照与 10-bit `P010` 4K60 录像可用 |
| **影像与相机 ISP** | 激光对焦 ToF | `xring,stmvl53l8` | <StageBadge type="working" /> | ToF 测距可用 |
| **音频与马达** | 音频 DSP 与声卡 | `xring,xr-asoc-snd`, `xring,xr-pcm-dsp`, `xring,xr-voip-dsp` | <StageBadge type="working" /> | 扬声器、听筒、蓝牙音频与 USB 音频路由可用 |
| **音频与马达** | 双扬声器功放 | `cirrus,cs35l43`, `cirrus,cs35l45` | <StageBadge type="working" /> | 立体声双扬输出，保留硬件 DSP 保护 |
| **音频与马达** | USB 音频直通 | `xring,xr-audio-usb` | <StageBadge type="working" /> | Type-C 耳机与外接 USB DAC 正常 |
| **音频与马达** | 线性马达 | `cirrus,cs40l26a`, `xring,xr-haptic` | <StageBadge type="working" /> | 系统振感反馈正常 |
| **无线通信与定位** | Wi-Fi 与蓝牙（`MT6639`） | `xring,f1-connv3`, `xring,f1-wifi` | <StageBadge type="working" /> | Wi-Fi 6GHz `320MHz`、AP 热点与高清蓝牙音频可用 |
| **无线通信与定位** | 5G 蜂窝基带（PCIe `T800`） | `xring,dw-pcie0`, `xring,dw-pcie1`, `xr,pcie-rawchan` | <StageBadge type="working" /> | 5G NR 数据、VoLTE 通话与短信/彩信可用 |
| **无线通信与定位** | GNSS 卫星定位 | `xring,f1-connv3`（GNSS 子通道） | <StageBadge type="partial" /> | 原生定位桥接与星历通道在线，冷启定位设置白名单同步收尾中 |
| **触控、生物识别与外设** | 触摸屏与触控提频 | `xiaomi-touch-dijun`, `xring,touch_boost` | <StageBadge type="working" /> | 多点触控与触控提频可用 |
| **触控、生物识别与外设** | 汇顶（Goodix）超声波指纹 | `xring,xrse`, `xsee` | <StageBadge type="working" /> | 指纹录入与锁屏解锁已验证，严格遵守 `Fail-Closed` |
| **触控、生物识别与外设** | 传感器中枢（光线/陀螺仪/气压/地磁/SAR） | `synaptics,sensorhub`（`sensorhub,als`、`amg`、`bar`、`mag`、`flicker`、`sar`） | <StageBadge type="partial" /> | 基础环境光与方向回退在线，完整 SCP 子传感器目录恢复中 |
| **触控、生物识别与外设** | NFC 与安全芯片（eSE） | `nxp,sn-nci` | <StageBadge type="working" /> | NFC 读写通道可用（`Fail-Closed` 硬件安全路径） |
| **触控、生物识别与外设** | 超宽带（UWB） | `nxp,sr200` | <StageBadge type="working" /> | 内核节点与用户态服务就绪 |
| **触控、生物识别与外设** | 红外发射（IR） | `ir-spi` | <StageBadge type="partial" /> | 内核 SPI 红外节点就绪，冷启服务自启收敛中 |
| **USB Type-C 与充电** | USB 3.2 控制器与 Type-C PHY | `xring,o1,usb`, `xring,snps,dwc3`, `xring,o1,usb-combophy`, `usb-c-connector`, `usb-repeater,PTN3222` | <StageBadge type="working" /> | USB 3.2 Gen 2（10Gbps）、`hdc` 与 OTG 可用（DP Alt-Mode 当前在 6.18.67-4k 为部分正常，详见显示行） |
| **USB Type-C 与充电** | 有线/无线快充与电量计 | `mca,buckchg_jeita`, `mca,protocol_pd`, `mca,quick_wireless`, `mca,wireless_revchg`, `ti,bq27z561_master` | <StageBadge type="working" /> | 90W `PD_PPS`、50W 无线快充、10W 反向无线充与 `80%` 温控旁路可用 |
| **安全与虚拟化** | SELinux 强制访问控制 | Linux Security Module（`SELinux`） | <StageBadge type="working" /> | 已实机验证 **Day-0 `Enforcing=1`**（`t=0.0s`、`neverallow == 0`、`REQUIRE_HW_TEE=1`、`SOFTWARE_FALLBACK=0`、`Alpha 1`） |
| **安全与虚拟化** | 硬件虚拟化（KVM） | `xring,xhee-xrvm` | <StageBadge type="unsupported" /> | 原厂 EL2 虚拟化层（`xhee`）独占 EL2，`/dev/kvm` 不可用 |

## 2. 公开已知限制摘要与排障入口

- **外设收尾项（`部分正常`）**：Type-C `DP-1` 外接显示（`drm_dp_dpcd_read_link_status` 补丁已合入，待 `6.18.67-4k` 联测复核）、GNSS 冷启定位设置白名单同步、完整 SCP 子传感器目录恢复以及 `ir-spi` 红外服务冷启自启。
- **硬件固有边界（`硬件受限`）**：量产机原厂 EL2 虚拟化层（`xhee`）独占 EL2，`/dev/kvm` 不可用。
- **安全刷机与排障参考**：请遵循 [通用刷机与防砖排障](/zh/ops/) 的先小分区后 `super` 与 `reboot bootloader` 流程，按 [应用侧载与诊断日志采集](/zh/ops/sideload-and-logs) 抓取脱敏日志，并在 [公开版已知问题与 FAQ](/zh/ops/known-issues) 查看里程碑边界。

## 3. 受保护分区、双槽安全刷写屏障与本地 BYOF 输入

在 [`devices/xiaomi/dijun/device.yaml`](https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml) 中显式声明：

- **关键只读保护分区（`ro,norecovery`）**：`persist`、`modem_a`、`modem_b`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2`。
- **严禁触碰的底层引导链（保留原厂）**：`xloader_{a,b}`、`bl2_{a,b}`、`uefi_{a,b}`、`tee_{a,b}` 与物理 `gpt` 分区表。严禁对开源移植槽执行回锁操作（禁止运行 `flash_all_lock`），确保线刷 Fastboot 救砖口始终可用。
- **双槽安全刷写与 UEFI 屏障**：必须先连续两次校验 `fastboot getvar product` 返回 `dijun`，再先刷入体积较小的目标槽物理启动分区（`boot_b`、`init_boot_b`、`vendor_boot_b`、`dtbo_b`、`recovery_b`、`vbmeta`），最后刷入大体积 Sparse 格式 `super` 镜像，刷完 `super` 后立刻强制执行 `fastboot reboot-bootloader` 冲刷 UFS 写缓存同步落盘，并再次连续两次复验 `getvar product` 返回 `dijun` 后再执行 `set_active` 与 `reboot`；严禁跨双槽盲刷或魔改 `boot_logo_{a,b}`。
- **本地自有固件输入（方式 B，仅存个人电脑本地）**：`vendor_a`、`odm_a`、`vendor_boot_a`、`dtbo_a`。

## 4. 玄戒 `XRING O1` 开源配套 `K/U/F` 伴生轨

与 [`PaeoniaOS`](https://github.com/PaeoniaOS) / [`PaeoniaOS-Devices`](https://github.com/PaeoniaOS-Devices) 双组织仓库并行，维护者 `@Hi-Jiajun` 发布了零厂商闭源二进制、跨操作系统中立的独立开源芯片伴生仓库（K/U/F 三座芯片仓当前为 `v0.1.0`，独立设备树仓当前为 `v0.2.0`，详细分层与安全校验体系见 [芯片级纯开源 K/U/F 替代轨](/zh/architecture/open-silicon-tracks)）：

| 分支轨道 | 公开仓库 | 许可证 | 覆盖范围与客观边界 |
| :--- | :--- | :--- | :--- |
| **内核态（`K`，`v0.1.0`）** | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | 纯源码 Linux 6.18 驱动模块、零 KMI 漂移 `6.18.32-4k` 与 `6.18.67-4k` LTS 补丁栈、同源分支找回模块与 KUnit / L1-L3 离线门禁（含 `dp_link_status_618`、`r8r8_lane_e`、`wave_h1b_hw_native`）。 |
| **用户态（`U`，`v0.1.0`）** | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `Apache-2.0 OR MIT`（`modem-gpl2/` 独立 `GPL-2.0-only`） | 操作系统中立用户态驱动：`open-batterysecret`、`vpu-stateless`（`xring-vpu-vcmd-ctl`）、`npu-nnrt`、`npu-timvx-aot`、`camera-cdi`（`libxrisp_cdi` / `xrisp-raw-ctl` 独立 RAW10/14-bit 探索工具，不干扰日用原生相机栈）以及严格 IPC 隔离的 `modem-gpl2`。 |
| **固件工具（`F`，`v0.1.0`）** | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | 零闭源固件工具链、安全校验器与协处理器脚本（`cirrus-csdsp`、`vdsp-xrp`、`isp-overlay`）。 |
| **设备树（`DT`，`v0.2.0`）** | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only`（工具脚本 `MIT`） | 纯文本 Linux 设备树（`base.dts` 与 8 份 `dtbo/*.dts`）、`dt-bindings/xring/`、KMI `.symvers` 与 HyperOS 2/3/4 兼容内核栈。 |

## 5. 本地清单校验与内核叠加层构建

::: code-group

```bash [校验设备清单与 BYOF 规划]
# 在 PaeoniaOS/devices 与 PaeoniaOS/builder 环境运行
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
```

```bash [BSP 主机侧校验]
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp.git
cd xiaomi-xring-o1-bsp

# 当前构建脚本读取 UNIOHOS_LLVM_ROOT / UNIOHOS_LLVM_BIN、UNIOHOS_MUSL_INC / OHOS_SYSROOT；
# 工作区路径主变量 PAEONIA_WORKSPACE（兼容 UNIOHOS_WORKSPACE），核心仓路径 PAEONIA_CORE_DIR（兼容 UNIOHOS_CORE_DIR）
make check
```

```bash [编译与校验 XRING O1 设备树叠加层]
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel.git
cd xiaomi-xring-o1-kernel
git clone https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree.git .devicetree
git clone https://github.com/PaeoniaOS/gki-sdk.git .gki-sdk

make overlays
make dtboimg-hmos
make verify

# 完整内核与树外 .ko 模块编译辅助脚本（需本地 AOSP 6.18 内核源码树）：
# scripts/build-kernel.sh --source <aosp-6.18-dir> --out <out-dir> --profile hmos-opt4 --apply-patches
# scripts/build-extmod.sh --kernel-src <aosp-6.18-dir> --mod-src kmod/dijun_hmos_vip_bridge --out <out-dir> --profile hmos-opt4
```

```bash [可选动态 HDR 插件（cb1-hdr）]
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin/plugins/cb1-hdr
make SINK=xring-o1 all test test-sanitizers
```

:::
