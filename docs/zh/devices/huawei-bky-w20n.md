---
title: 华为 MatePad Air 2024 柔光版（bky-w20n）
description: 华为 MatePad Air 2024 柔光版（huawei/bky-w20n / 海思麒麟 Kirin T90）Stage 3 双轨硬件适配状态、合规边界、受保护分区与仓库结构。
---

# 华为 MatePad Air 2024 柔光版（`bky-w20n`）

**Stage 3（硬件适配）** 适配机型，搭载 **海思麒麟 Kirin T90（`hisilicon,charlotte`）**（`tablet` / `arm64`）。**把鸿蒙带到更多设备。** PaeoniaOS 并非独立操作系统；`bky-w20n` 与华为擎云 L420x（`qingyun-l420x`）共享公开仓 `hisilicon-charlotte-{bsp,kernel}`，声明式清单已合入 [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices/tree/main/devices/huawei/bky-w20n)。

<DeviceHeader
  model="华为 MatePad Air 2024 柔光版"
  codename="bky-w20n"
  vendor="Huawei"
  soc="海思麒麟 Kirin T90（hisilicon,charlotte；4x Cortex-A510 + 3x TaiShan-v120 2T + 1x TaiShan-v120 2T）"
  form-factor="tablet"
  arch="arm64"
  stage="stage-3"
  :specs="[
    { label: '设备型号', value: 'BKY-W20' },
    { label: '跨内核 Linux 轨', value: '6.18.67-lts（Fix 4-P2）+ 5.10.43 #20' },
    { label: '原生覆层轨', value: 'HarmonyOS 7.0 SLG .130 V2.5（Enforcing=1）' },
    { label: '屏幕与 GPU', value: '2800x1840@144Hz LCD / DPU v700 / Maleoon 910（hvgr-tv200）' },
    { label: '输入与无线', value: 'SPI3 THP + 主动笔 / hi1105 Wi-Fi 与 BT' },
    { label: '数据盘与引导限制', value: 'cmdline <= 511 B；6.18 sdd87 NO-GO（tmpfs）' }
  ]"
  :links="[
    { label: '机型声明式清单', href: 'https://github.com/PaeoniaOS/devices/tree/main/devices/huawei/bky-w20n' },
    { label: 'hisilicon-charlotte-bsp', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp' },
    { label: 'hisilicon-charlotte-kernel', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel' },
    { label: '上游 HARDWARE.zh-CN.md', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/bky-w20n/HARDWARE.zh-CN.md' }
  ]"
/>

::: warning 双架构路线严格隔离
`bky-w20n` 并行维护两条严格隔离的路线（严禁跨路线混套 ABI 补丁或镜像）：
1. **跨内核 Linux 轨**：`Linux 6.18.67-lts`（Phase 0..Phase 3 All-In-One Fix 4-P2，离线冷备完成，默认 `tmpfs` `/data`）与 `Linux 5.10.43 #20`（4.2 开源基线叠加 HarmonyOS 7.0 用户态、H1-B2 TEEOS / `49fbc428` 桥接与 `code_decrypt` fail-closed 接口）。
2. **原生 HarmonyOS 7.0 轻量覆层轨**：`SLG .130` V2.5（`SELinux Enforcing=1`，已完成人脸录入/锁屏解锁与 `OmniSU` 预装固化实测）。
:::

## 硬件与子系统适配状态矩阵

与 [`profiles/huawei/bky-w20n/HARDWARE.zh-CN.md`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/bky-w20n/HARDWARE.zh-CN.md) 及 [`devices/huawei/bky-w20n/capabilities.json`](https://github.com/PaeoniaOS/devices/blob/main/devices/huawei/bky-w20n/capabilities.json) 同步。

| 子系统 | 硬件组件 | 当前状态 | 实测备注 |
| :--- | :--- | :--- | :--- |
| 芯片与引导链 | 海思 `Kirin T90` / `hisilicon,charlotte`（8c12t，12 GB + 512 GB） | <StageBadge type="working" /> | 强制校验 Bootloader `cmdline <= 511 B`。`4.2` `5.10.43 #20` 与 `6.18.67-lts` Phase 0..Phase 3 Fix 4-P2（`VA_BITS=39`，离线冷备冻结）均已核验；`6.18` 下 `sdd87` 暂守 `NO-GO`（默认 `bky70.data=tmpfs`）。 |
| 调试与交互通道 | `12d1:5000` `ACM + HDC` / `uart_v500` / `ramoops` | <StageBadge type="working" /> | 已修复 USB `configfs`（`efc00000.dwc3` / `android_usb`）；强制通过显式 `-s <BKY_SER>` 执行总线隔离。原生 V2.5 冷启 `27.5s` 可达 `HDC`（`T_boot=46.5s`）。 |
| 显示与渲染 | `2800x1840@144Hz` LCD / DPU v700 / Maleoon 910（`hvgr-tv200`） | <StageBadge type="working" /> | `5.10.43 #20` 与 `6.18.67-lts` Phase 2/3 Fix 4-P2 均实达 `144Hz` 桌面与 HVGR 渲染；V2.5 已关闭 `RCD` 刷屏日志（`CONFIG_DKMD_DPU_AOD=n`）。 |
| 触控与主动笔 | `SPI3` Huawei THP + `NT36532`（触控与主动笔） | <StageBadge type="working" /> | 已在 `6.18.67-lts` Phase 3 Wave 3A 实测通过（`4/4` 输入回归全绿）。 |
| 存储与分区挂载 | HUFS（`0xfa500000`）/ `512 GB` UFS（`sdd87`） | <StageBadge type="partial" /> | HUFS 在 `5.10.43` 与 `6.18.67` 均已验证。物理 `sdd87`（无 FBE 纯 `f2fs` `BKY70_DATA`）已在 `4.2` `#20` 实跑；`6.18.67` 维持 `sdd87` **`NO-GO`**（fail-closed 保护 + `bky70.data=tmpfs`）。 |
| 无线连接 | `hi1105` Wi-Fi / BT / PCIe0（`19e5:1105`） | <StageBadge type="working" /> | `6.18.67-lts` Fix 3 实测 PCIe0 建链、BT 8 Mbps `126/126`、`wlan0` 建口（4.2 驱动源码 + 机主本地 BYOF 固件 bind）。原生 V2.5 Wi-Fi 已实测可用。 |
| 音频、充电与温控 | 扬声器 / Audio DSP / 电池 / `ThermalHdi` | <StageBadge type="partial" /> | `6.18.67-lts` Audio DSP、V2.5 音频焦点补丁、充电（`BATT=100%`）与 `ThermalHdi` 读背光亮度放行已验证；剩余 7 条后置 `getattr` AVC 待 V2.6 收口；录音/蓝牙音频/快充长稳待补测。 |
| TEE 与安全桥接 | H1-B2 TEEOS 桥接（`49fbc428`）/ `code_decrypt` / `OmniSU` | <StageBadge type="working" /> | `4.2` `#20` 通过 `LOCAL_SIGN_KEY`、`DACMS`、`TSMS` 并提供 `code_decrypt` fail-closed 接口（应用市场 `634001` 受 `4.2` 底座云端双锁拒绝，改走离线侧载 HAP）。原生 V2.5 固化 `OmniSU` Enforcing 全绿（`omnisu_root_avc=0`、`WIRE_V2_OK_0`）。 |
| SELinux | Enforcing 策略轨道 | <StageBadge type="working" /> | 原生 V2.5 已全绿运行 `Enforcing=1`（`policy.31`，453/453 校验）。`4.2` 轨已离线预编译 `enforcing_42_delta.cil`（`202 allow` + `20 allowx`，零新增 `neverallow`），待收敛 9 条上游 `neverallow` 冲突后切入实机。 |
| 生物识别与锁屏 | 人脸解锁 / 锁屏密码（GK1） | <StageBadge type="partial" /> | 原生 V2.5 已通过实硅人脸录入与锁屏解锁验收（`ScheduleParam` 适配）。`4.2` 轨 GK1 锁屏密码全套批测待补验。 |
| 相机 | ISP（`4.2` 原厂 `isp_fw.elf` 兼容基线） | <StageBadge type="partial" /> | `5.10.43 #21` 阶段 1 已通过。阶段 2（`#22 R2`）已打通基础 ISP 初始化、前后摄切换与闪光灯，当前唯一阻塞为 **`0x1005 target_map bit 17`** 返回 `-E2BIG`，排入 `#22 R3`。永久禁止直载 7.0 `isp_fw.elf`。 |

## 未收口项诚实清单

- **相机阶段 2（`5.10.43 #22 R3`）**：`0x1005 target_map bit 17 (0x20000)` 返回 `-E2BIG`。
- **`6.18.67-lts` 物理 `sdd87`**：维持 fail-closed **`NO-GO`**，待专项窗口刷验（默认强制 `bky70.data=tmpfs`）。
- **原生 V2.5 `ThermalHdi`**：暴露 7 条后置 `getattr` AVC，待 V2.6 补齐。
- **`4.2` 应用市场 `634001`**：受 `4.2` 底座云端校验双锁拒绝，该轨仅走离线侧载 HAP。
- **`4.2` `SELinux Enforcing=1`**：9 条上游 `neverallow` 冲突暂隔离于离线清单待收敛。

## 安全、受保护分区与 BYOF 边界

已声明于 [`devices/huawei/bky-w20n/device.yaml`](https://github.com/PaeoniaOS/devices/blob/main/devices/huawei/bky-w20n/device.yaml)，并遵循 [开源合规与 BYOF 政策](/zh/legal/compliance)：

- **可写分区白名单**：仅限 `boot`、`ramdisk`、`super`（严禁跨代混刷 `LUN3` `ptable`）。
- **卖家锁死基带与校准分区（严禁写入或擦除）**：`modem_secure`、`nvme`、`conn_calidata`、`certification`、`oeminfo`、`secure_storage`、`modemnvm_factory`、`modemnvm_backup`、`modemnvm_img`。
- **保持原厂不动的底层引导链分区**：`ptable`、`xloader`、`fastboot`、`bl2`、`bl31`、`teeos`、`dtbo`。
- **本地自有 BYOF 输入（路线 B，零远端闭源托管）**：`vendor`、`odm`、`boot`。公开仓库仅存放纯 UTF-8 源码、声明式配置、纯文本设备树与文档。

## 仓库结构（`2+2`）

| 层级 | 仓库 | 可见性与职责 |
| :--- | :--- | :--- |
| 跨芯片运行时与工具链 | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core)、[`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder)、[`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | 公开；复用通用 PID1、图形恢复环境（PaeoniaOS Recovery）、清单校验与日志采集工具 |
| 芯片用户态 BSP | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | 公开（`Apache-2.0`）；`common/` 存放 `hisilicon,charlotte` 共享适配，[`profiles/huawei/bky-w20n/`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/tree/main/profiles/huawei/bky-w20n) 已通过 PR #10（`6de0cba`）合入 |
| 芯片内核轨 | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | 公开（`GPL-2.0-only`）；双轨补丁栈、DTS、Kconfig 与驱动源码已通过 PR #8（`af8747c`）合入 |
| 板级覆盖层与固件仓 | `huawei-bky-w20n-overlay`、`huawei-bky-w20n-firmware` | `huawei-bky-w20n-overlay`（private）与 `huawei-bky-w20n-firmware`（permanent-private，仅纯文本 BYOF 清单） |
| 设备清单注册表 | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices/tree/main/devices/huawei/bky-w20n) | 公开；标准 `device.yaml` 与 `capabilities.json` 已通过 PR #20（`b384c42`）合入 |

当前公开刷机规范、已知限制与在研机型列表见 [排障与实操](/zh/ops/)、[公开版已知问题与 FAQ](/zh/ops/known-issues) 及 [设备支持矩阵](/zh/devices/)。
