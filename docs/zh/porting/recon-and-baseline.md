---
title: "Ch.00：路线选型、设备摸底与防砖基线"
description: Stage 0 规范：涵盖三类硬件移植路线裁定、Android A/B 分区与 super 逻辑组摸底、冷备与回刷防砖基线，以及从 template-bsp 与 template-kernel 实例化双仓。
---

# Ch.00：路线选型、设备摸底与防砖基线

本章定义新硬件接入 PaeoniaOS 的 Stage 0 起点规范。在修改内核源码或刷写任何自定义镜像前，移植者必须先完成硬件路线裁定、只读硬件与存储摸底、可核验的离线冷备与原厂槽位回刷实测，并基于 [`template-bsp`][tpl-bsp] 与 [`template-kernel`][tpl-kern] 实例化干净的 `2+2` 仓库骨架。

## 1. 元数据与阶段规格

::: info Stage 0 规格声明
- **适用阶段**：`Stage 0`（第 0 天只读摸底、路线裁定与防砖基线）。
- **适用对象**：全部 ARM64 与 x86_64 目标设备（覆盖非华为 Android GKI 6.x 跨内核移植与原生 HarmonyOS 轻量覆盖机型）。
- **前置条件**：机主自有且已解锁的设备（`verifiedbootstate=orange`）、64 位 Linux 主机（含 `git`、`python3 >= 3.11`、`adb`/`fastboot`）及 [开源合规与 BYOF 政策](/zh/legal/compliance)。
- **必交付产物**：仓外冷备归档（`PAEONIA_WORK_DIR`）、已实例化的 `<vendor>-<soc>-{bsp,kernel}` 骨架、通过校验的 `device.yaml` 及原厂槽位回刷实测记录。
- **客观验收命令**：`paeonia-builder validate-device`、`make -C common test`（`0` 失败）、`python3 -O -B scripts/verify_layout.py --root .` 与实机原厂槽位回退验证。
:::

## 2. 架构机理与双主题原理图

### 三条物理移植路线与「一底两顶」模型

在未明确底层内核形态前直接堆叠适配代码，必然引入冗余桥接层与许可证冲突。每台新机型动代码前必须沿硬件类型与上层路线两个正交维度完成裁定：

1. **类型 1：非华为 Android GKI 6.x 跨内核移植**（例如 XRING O1、高通 Snapdragon、联发科 Dimensity 与 TV 芯片平台）：原厂内核缺少 OpenHarmony/HarmonyOS 所需的 IPC 扩展、权限令牌与代码签名子系统，且强依赖数十至数百个闭源 `vendor_dlkm` 模块。此类机型必须完整走通跨内核链路：GKI/KMI 符号 CRC 锁死（[Ch.01](/zh/porting/kernel-and-abi)）、`PaeoniaOS/ohos-kernel-drivers`、Stage-1 PID1 交棒（[Ch.02](/zh/porting/early-bringup-stage1)）、DRM/KMS Display VDI、开源 Mesa/ANGLE（或 `hybris-bridge` 兜底）、Bionic Sidecar 隔离与 Day-0 SELinux `Enforcing=1`。
2. **类型 2：原生 HarmonyOS / 麒麟设备轻量覆盖**（例如 HiSilicon Charlotte 机型）：原厂内核已包含核心 HMOS 内核能力，可选跳过完整 Android GKI KMI 重建与 Bionic Sidecar 桥接链，仅按需引入最小内核补丁或 `ion-compat`、DRM/KMS 显示适配与用户态覆盖层。
3. **类型 3：路线 A（纯开源 OHOS）与路线 B（本地 BYOF 组装）一底两顶模型**：两类硬件复用同一套公开 `southbound-oss` 契约（见 [路线 A 与路线 B](/zh/guide/byof-workflow)）。**路线 A（`top_layer: "ohos-oss"`）** 直接在公开仓构建上游 OpenHarmony + Mesa（`local_partitions: []`、`sidecar.enabled: false`）；**路线 B（`top_layer: "hmos-donor"`）** 严格在仓外本地目录（`PAEONIA_WORK_DIR`）使用合法获取的自有供体固件完成合成，确保公开仓库闭源二进制恒为 `0` 字节（`NR-09`）。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch00-route-decision-zh-light.svg" alt="Stage 0 移植路线判定树：区分跨内核 GKI、原生 HMOS 轻量覆盖与路线 A/B 一底两顶模型" class="vp-diagram-light" />
  <img src="/porting/ch00-route-decision-zh-dark.svg" alt="Stage 0 移植路线判定树：区分跨内核 GKI、原生 HMOS 轻量覆盖与路线 A/B 一底两顶模型" class="vp-diagram-dark" />
</div>

### 只读摸底与存储防砖不变量

设备在早期黑屏或崩溃后能否无损救回，取决于 Stage 0 确立的三项物理不变量：

- **底层引导链原样保留与校准区只读保护**：底层引导分区（`gpt`、`xloader_*`、`bl2_*`、`uefi_*`、`tee_*`）是系统槽启动失败后唯一可靠的 Fastboot 恢复入口，禁止任何改写。基带与工厂校准分区（`persist`、`modem_*`、`nvram`、`nvdata`、`protect*`）承载不可再生射频与传感器数据，必须在 `fstab` 与运行期强制 `ro,norecovery`。
- **`super` 双重容量上限与整分区回读尾部残留**：动态分区 `super` 同时受物理分区总容量与 LP 元数据中逻辑组（group）上限的双重约束；忽略逻辑组上限会导致 `lpmake` 或 `dm-linear` 失败。对已刷写分区用 `dd` 整分区回读校验哈希时，分区尾部可能残留历史写入数据，必须按实际刷入镜像字节长度截断后再比对 SHA-256。
- **Bootloader `fastboot boot` 能力与刷写顺序屏障（`NR-10`）**：部分厂商 ABL 拒绝临时 `fastboot boot`，须采用保留原厂 `_a` 槽、仅改写非活动 `_b` 槽的双槽策略。在 UFS/UEFI 平台刷机必须先刷小分区、最后刷 `super`，随后执行 `fastboot reboot bootloader` 并连续两次校验 `fastboot getvar product` 后再执行 `fastboot set_active`。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch00-partition-mapping-zh-light.svg" alt="Android A/B 物理分区经 Stage-1 dm-linear 映射至 HarmonyOS 运行时挂载视图与防砖保护区" class="vp-diagram-light" />
  <img src="/porting/ch00-partition-mapping-zh-dark.svg" alt="Android A/B 物理分区经 Stage-1 dm-linear 映射至 HarmonyOS 运行时挂载视图与防砖保护区" class="vp-diagram-dark" />
</div>

## 3. 输入与输出契约

Stage 0 各采集输入与产物必须遵守以下路径与隔离约束：

| 产物或节点 | 方向 | 精确路径或分区 | 契约约束 |
| :--- | :--- | :--- | :--- |
| 引导变量基线 | 输入（只读） | `fastboot getvar all` | 核验 `orange` 与当前槽 |
| GPT 与 LP 元数据 | 输入（只读） | `sgdisk` / `lpdump super.img` | 同核物理与逻辑组上限 |
| 原厂冷备归档 | 输出（宿主） | `$PAEONIA_WORK_DIR/stock/` | 仓外存放并录 SHA-256 |
| 原厂驱动盘点 | 输入（只读） | `/vendor_dlkm`、`/dev/dri/*` | 录 `.ko`、GPU 与 KMS 节点 |
| BSP 仓骨架 | 输出（仓库） | `profiles/<vendor>/<dev>/` | `Apache-2.0`（[模板][tpl-bsp]） |
| 内核仓骨架 | 输出（仓库） | `configs/`、`overlays/` | `GPL-2.0-only`（[模板][tpl-kern]） |

## 4. 可复现实施步骤

### 步骤 1：核查主机依赖与 Bootloader 能力

在独立父目录（位于其他 Git 仓库之外）克隆总入口仓 `PaeoniaOS/PaeoniaOS` 并检查工具链依赖：

```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git
cd PaeoniaOS
./paeonia check-deps
```

将已解锁的自有设备引导至 Fastboot 模式，记录解锁态、双槽与下载上限：

```bash
export PAEONIA_WORK_DIR="/opt/paeonia-work/<codename>"
mkdir -p "$PAEONIA_WORK_DIR/stock" "$PAEONIA_WORK_DIR/logs"

fastboot getvar product
fastboot getvar current-slot
fastboot getvar unlocked
fastboot getvar is-logical:system_a
fastboot getvar max-download-size
# 核实厂商 ABL 是否放行临时 fastboot boot，并记录支持或拒绝结果
```

### 步骤 2：只读硬件、驱动与动态分区摸底

在原厂系统（`adb shell`）或只读恢复环境下采集驱动与存储信息，禁止改动 `/vendor` 或校准分区：

```bash
# 1. 采集内核版本、启动参数与原厂 vendor_dlkm 模块清单
uname -r
cat /proc/cmdline
cat /proc/bootconfig 2>/dev/null || true
find /vendor_dlkm /vendor/lib/modules -name '*.ko' 2>/dev/null | sort

# 2. 盘点 DRM/KMS 节点、GPU 架构（Mali/Immortalis vs Adreno vs PowerVR）与 super 布局
ls -l /dev/dri/ /sys/class/drm/
cat /sys/class/misc/mali0/device/gpuinfo 2>/dev/null || ls /sys/class/kgsl/ 2>/dev/null || true
lpdump /dev/block/by-name/super 2>/dev/null || true
```

若目标机型采用路线 B（`hmos-donor`），供体固件选型应当优先满足架构一致（ARM64）、形态一致（手机对手机、平板对平板）、分辨率档位与外设特征接近，避免强行混配跨形态供体导致窗口旋转或系统服务缺失。

### 步骤 3：全分区冷备与原厂槽位回刷演练

将 GPT 分区表及原厂 `boot`、`init_boot`、`vendor_boot`、`dtbo`、`vbmeta`、`super` 镜像备份至仓外 `$PAEONIA_WORK_DIR/stock/`，计算 SHA-256 并在块设备回读校验时按写入镜像实际字节数截断：

```bash
sha256sum "$PAEONIA_WORK_DIR"/stock/*.img > "$PAEONIA_WORK_DIR/stock/SHA256SUMS"
# 校验整分区 dd 回读哈希时必须按实际写入长度截断，剔除尾部历史残留字节：
IMG_BYTES=$(stat -c '%s' "$PAEONIA_WORK_DIR/stock/boot_a.img")
head -c "$IMG_BYTES" "$PAEONIA_WORK_DIR/stock/boot_a_readback.raw" | sha256sum
```

首次向非活动槽（`_b`）刷写任何自编译产物前，必须按 [`NR-10`](/zh/ops/) 刷写屏障实测切回原厂 `_a` 槽可正常开机：

```bash
fastboot reboot bootloader
fastboot getvar product
fastboot getvar product
fastboot set_active a
fastboot reboot bootloader
fastboot reboot
```

### 步骤 4：从双模板仓实例化最小骨架

通过 GitHub 的 **Use this template**（或干净本地模板克隆）分别从 [`PaeoniaOS-Devices/template-bsp`][tpl-bsp]（`Apache-2.0`）与 [`PaeoniaOS-Devices/template-kernel`][tpl-kern]（`GPL-2.0-only`）实例化 `PaeoniaOS-Devices/<vendor>-<soc>-bsp` 与 `PaeoniaOS-Devices/<vendor>-<soc>-kernel`：

1. 在 `<vendor>-<soc>-bsp` 中将 `profiles/example-device/` 重命名为 `profiles/<vendor>/<codename>/`。
2. 按 [设备清单规范](/zh/porting/manifest-schema) 填写 `profiles/<vendor>/<codename>/device.yaml`（强制保留 `zero_remote_blobs: true`、`selinux.zero_neverallow: true`，并准确声明 `untouched_bootchain_partitions` 与 `ufs_readonly_partitions`）。
3. 按目标板级身份填写 `profiles/<vendor>/<codename>/para/device_identity.para`，禁止硬编码 `ohos.boot.sn` 或设备序列号。
4. 在 `<vendor>-<soc>-kernel` 中基于 `configs/6.18/baseline.env.example` 与 `overlays/example-device.dtsi.example` 建立目标内核基线与设备树覆盖模板。

## 5. 客观验收与反伪通过标准

在已实例化的两个模板仓中执行全部三项主机校验，并与原厂槽位回刷实测记录一并留档：

```bash
# 1. 按 PaeoniaOS/builder Schema 校验 device.yaml（退出码 0 且 zero_remote_blobs=True）
paeonia-builder validate-device profiles/<vendor>/<codename>/device.yaml --json

# 2. 运行 template-bsp 宿主 C11 桩单测（退出码 0，0 失败）
make -C common CC=gcc AR=ar \
  CFLAGS="-std=c11 -O2 -g -Wall -Wextra -Werror -Wpedantic" test

# 3. 运行 template-kernel 布局、SPDX 与 Kconfig 门禁（退出码 0）
PYTHONDONTWRITEBYTECODE=1 python3 -O -B scripts/verify_layout.py --root .
```

::: warning 严禁视为 Stage 0 通过的伪验证情形
- 仅有口头「已备份」而缺少冷备 `SHA256SUMS`、`lpdump` 逻辑组上限记录及原厂槽位回刷实测日志的，一律不算 Stage 0 通过。
- 保留 `example-device` 占位值或遗漏 `ufs_readonly_partitions` 声明的 `device.yaml` 禁止推进至 Stage 1A。
:::

## 6. 高频故障与负结果映射

| 故障现象 | 日志或命令特征 | 根因定位 | 恢复与处理 |
| :--- | :--- | :--- | :--- |
| 刷机后仍启旧槽 | `current-slot` 重启回落 | 跳过 `reboot bootloader` | 严格执行 [`NR-10`][nr] 屏障 |
| BSP 卫生 CI 失败 | `*-bsp` 现 `GPL-2.0` 头 | 内核源码误入 `Apache-2.0` | 迁至 `*-kernel`（[`NR-02`][nr]） |
| `lpmake` 打包报错 | `not enough space in group` | 仅核物理空间未核组上限 | 同步核对 `lpdump` 组上限 |
| 回读镜像哈希不符 | `dd` 回读 `sha256sum` 漂移 | 分区尾部残留历史填充 | 按镜像字节长度截断比对 |
| `fastboot boot` 拒启 | `FAILED (remote: not allowed)` | 厂商 ABL 禁止临时引导 | 改用保留 `_a`、刷 `_b` 双槽法 |

## 7. 跨芯片差异与开源合规边界

### 跨芯片平台 Stage 0 摸底差异

| 芯片平台 | 常见路线 | Stage 0 核心核查点 |
| :--- | :--- | :--- |
| XRING O1 | 类型 1（GKI 6.x） | `vendor_dlkm`、Mali/Immortalis、`xhee` EL2 |
| 高通 Snapdragon | 类型 1（GKI 6.x） | ABL `fastboot boot`、Adreno、`qualcomm-common` |
| 联发科 Dimensity/TV | 类型 1（GKI 6.x） | `preloader`/VBMeta 标志、Mali/PowerVR、TV DTBO |
| 华为麒麟 HiSilicon | 类型 2（原生 HMOS） | 原厂 HMOS 内核基线、DRM/KMS、`ion-compat` |

### 合规边界与下一章

- **公开仓零闭源红线（`NR-09`）**：原厂冷备镜像、`super.img` 与路线 B 供体材料必须严格保存在仓外 `$PAEONIA_WORK_DIR`，严禁进入 Git 历史。
- **许可证物理隔离（`NR-02`）**：`Apache-2.0` 用户态 BSP 与配置归口 `<vendor>-<soc>-bsp`，`GPL-2.0-only` 内核补丁、配置片段与模块源码归口 `<vendor>-<soc>-kernel`。
- **私有仓引用规范（`NR-04`）**：板级覆盖仓（`` `PaeoniaOS-Devices/<brand>-<codename>-overlay` ``）、固件仓（`` `PaeoniaOS-Devices/<brand>-<codename>-firmware` ``）与 `` `PaeoniaOS-Devices/qualcomm-common` `` 在公开文档中必须仅以行内代码呈现。
- **下一章**：进入 [Ch.01：内核移植、GKI/KMI 锁死与 OHOS 内核子系统](/zh/porting/kernel-and-abi)。

[tpl-bsp]: https://github.com/PaeoniaOS-Devices/template-bsp
[tpl-kern]: https://github.com/PaeoniaOS-Devices/template-kernel
[nr]: /zh/reference/negative-results
