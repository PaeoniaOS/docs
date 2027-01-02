---
title: "Ch.05：Bionic Sidecar 与硬件子系统适配"
description: Stage 3 规范：涵盖非 GPU 闭源 Android 厂商 HAL 跨 C 库隔离、24 字节 DJSC SOCK_SEQPACKET 线协议与 SO_PEERCRED/SCM_RIGHTS、基带 ro,norecovery 写保护、9 大硬件子系统 L1 至 L9 依赖阶梯与路线 A 纯开源边界。
---

# Ch.05：Bionic Sidecar 与硬件子系统适配

本章定义 Stage 3 工程规范：在杜绝 OpenHarmony musl 进程内存破坏的前提下，隔离非 GPU 闭源 Android 厂商 HAL，并沿物理依赖阶梯逐级打通 9 大硬件子系统（`L1` 至 `L9`）。文内全部线协议字段与挂载保护均锚定公开仓库 [`PaeoniaOS/core`][core-repo]（`sidecar-runtime/`）与 [跨仓 ABI 契约](/zh/reference/contracts)。

## 1. 元数据与阶段规格

::: info Stage 3 规格声明
- **适用阶段**：`Stage 3`（Bionic Sidecar 隔离运行时与 `L1..L9` 外设硬件子系统适配）。
- **适用对象**：全部需要接入非 GPU 厂商 HAL 的路线 B（本地 BYOF）类型 1 Android GKI 6.x 机型，以及仅使用纯开源内核与标准 HDI 驱动的路线 A（`ohos-oss`）机型。
- **前置条件**：完成 [Ch.00](/zh/porting/recon-and-baseline) 至 [Ch.04](/zh/porting/display-and-graphics)、Stage 2A/2B 干净冷启及 [`PaeoniaOS/core`][core-repo] `sidecar-runtime/`。
- **必交付产物**：经验证的 Sidecar 隔离运行时（路线 B）与基带 `ro,norecovery` 锁、按原生直通到 Sidecar 桥接分层落地的 `L1..L9` 外设适配、诚实 `Fail-Closed` 硬件安全边界及路线 A `sidecar.enabled: false` 校验。
- **客观验收命令**：宿主 `sidecar-runtime` 协议静态断言（`sizeof(struct dijun_sc_hdr) == 24`、`fd_count <= 16`、`payload_len <= 65536`）、`paeonia-builder validate-device`、设备侧独立只读挂载命名空间与基带 `/proc/mounts` `ro` 核验，以及各子系统实机 `hidumper` 与硬件实测。
:::

## 2. 架构机理与双主题原理图

### 为何非 GPU 厂商 HAL 必须隔离进 Bionic Sidecar（`NR-01`）

非原生硬件的 Modem/RIL、相机 ISP、音频 DSP、无线固件加载器、指纹与传感器厂商 HAL 多以 Android Bionic 动态链接编译。将其直接混链或 `dlopen` 进 OpenHarmony musl 进程，会因 `TPIDR_EL0` TLS 偏移冲突、动态链接器命名空间碰撞与符号版本不匹配触发崩溃或静默内存破坏（`NR-01`）。

GPU 渲染主推开源 Mesa + ANGLE（见 [Ch.04](/zh/porting/display-and-graphics)），而非 GPU 闭源 HAL 须经 [`sidecar-runtime/`][sidecar-dir] 实施**进程级**与**命名空间级**双隔离：

1. **只读挂载与链接器命名空间隔离**：Bionic 根视图与 `/vendor`、`/odm` 以 `MS_RDONLY` 只读挂载于独立挂载与链接器命名空间内，并叠加 BPF 设备 cgroup 白名单（[`dijun_bpf_devcg.h`][bpf-devcg]），禁止污染 OpenHarmony 主根树。
2. **基带与出厂校准分区写保护锁**：凡涉及基带、射频校准与安全出厂数据的 UFS 分区（`persist`、`modem_*`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2`），在挂载表中必须锁死 `ro,norecovery`，由 `dijun_is_ufs_baseband_part()`（[`dijun_sidecar_mounts.h`][sc-mounts]）与 `template-bsp` Stage-1 保护分区契约双重守卫，杜绝侧车异常改写不可逆出厂数据。
3. **24 字节 `DJSC` 线协议与 `SOCK_SEQPACKET`**：客户端与侧车进程经 `/dev/unix/socket/dijun` 下的保边界 `SOCK_SEQPACKET` 通信，内核态强制通过 `SO_PEERCRED` 核验调用方 UID/PID/GID，并经 `SCM_RIGHTS` 传递零拷贝 `DMA-BUF` 与 `sync_file` 文件描述符（`fd_count <= 16`）。每帧以 24 字节紧凑小端头 `struct dijun_sc_hdr`（[`dijun_sidecar_protocol.h`][sc-proto]）起始：魔数 `0x444A5343`（`"DJSC"`）、`version == 0x0001`、子系统号 `subsys`（`CORE=0..CAM=6`）、`opcode`、`fd_count <= 16`、`payload_len <= 65536`，错误统一返回负 POSIX errno。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch05-bionic-sidecar-ipc-zh-light.svg" alt="Bionic Sidecar 双重隔离架构：OHOS musl 服务经 24 字节 DJSC SOCK_SEQPACKET 协议与 SO_PEERCRED、SCM_RIGHTS 对接 MS_RDONLY Bionic 命名空间及 ro,norecovery 基带保护分区" class="vp-diagram-light" />
  <img src="/porting/ch05-bionic-sidecar-ipc-zh-dark.svg" alt="Bionic Sidecar 双重隔离架构：OHOS musl 服务经 24 字节 DJSC SOCK_SEQPACKET 协议与 SO_PEERCRED、SCM_RIGHTS 对接 MS_RDONLY Bionic 命名空间及 ro,norecovery 基带保护分区" class="vp-diagram-dark" />
</div>

### 9 大硬件子系统物理依赖阶梯（`L1..L9`）

硬件外设适配必须沿物理依赖从底到顶、从低风险到高风险逐阶打通，避免多子系统故障叠加：

- **轨 1：原生内核直通（路线 A 与路线 B 均优先采用）**：
  - **`L1` 基础交互（输入/触控/按键）**：优先标准 Linux `evdev` 内核事件直通 OHOS `multimodalinput`，无需 Sidecar；核查 `/dev/input` 目录权限保持 `0755`（`NR-05`）。
  - **`L2` 音频与智能功放**：ALSA / TinyALSA 直连 Audio HDI 或最小桥接，隔离蓝牙音频与智能功放校准路径；校验采样率、通道与设备节点独占，防止连续 `pcm_writei` 断流回归。
  - **`L4` 传感器与线性马达**：按加速度、陀螺仪、光距、霍尔类型对接 Sensor HDI，隔离马达波形播放与触觉反馈节点。
  - **`L9` 充放电、快充与温控调频**：基于 `sysfs` `power_supply` 与 `thermal_zone` 对接 Battery/Thermal HDI，严格设置功率与温度安全上限，禁止绕过硬件保护阈值。
- **轨 2：按需 Bionic Sidecar 隔离桥接（仅无开源替代时启用）**：
  - **`L3` 无线连接（Wi-Fi / 蓝牙 / GNSS）**：区分内核 `vendor_dlkm` 无线驱动与用户态控制面（`wpa_supplicant`、BlueZ 或厂商 HDI 桥接）；GNSS 必须区分星历卫星定位与网络定位（NLP），明确配置分流与无密钥时的 `Fail-Closed` 降级边界。
  - **`L5` 媒体硬编解码（VPU）**：优先评估标准 V4L2 M2M 与无状态解码开源用户态路径；仅当硬件无可用开源协议时经 Sidecar 桥接并传递零拷贝 `DMA-BUF` FD。
  - **`L6` 多摄影像（Camera ISP）**：建立统一服务边界并经 `SCM_RIGHTS` 交换 `DMA-BUF` 帧缓冲，与独立 OpenCL 计算路径解耦，严禁在桥接层另建平行状态机。
  - **`L7` 蜂窝基带（RIL / 5G / eUICC）**：最高权限隔离区，保持基带分区 `ro,norecovery` 只读，仅通过 `DJSC` 控制面转发 AT/QMI/厂商 RIL 请求与状态回报。
- **轨 3：`Fail-Closed` 硬件安全与路线 A 边界**：
  - **`L8` 生物识别与安全存储（FOD / 人脸 / `HUKS`）**：严格执行 **Fail-Closed 诚实边界**。当原厂硬件级 TEE（如华为 iTrustee）在非原生芯片上物理不可达时，严禁在软件层伪造硬件可信凭据或静默降级明文，必须明确区分标准 OHOS 密钥查询与硬件安全能力缺失响应。
  - **路线 A（`top_layer: "ohos-oss"`）差异边界**：当 `device.yaml` 声明 `top_layer: "ohos-oss"` 时，`validate_registry.py` 强制要求 `sidecar.enabled: false` 与空本地供体分区（见 [契约第 1 节](/zh/reference/contracts)），全部外设必须走纯开源内核与标准 HDI 驱动。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch05-hal-dependency-ladder-zh-light.svg" alt="九大硬件子系统 L1 至 L9 按原生内核直通、Bionic Sidecar 隔离桥接与 Fail-Closed 硬件安全及路线 A 约束三轨对照阶梯图" class="vp-diagram-light" />
  <img src="/porting/ch05-hal-dependency-ladder-zh-dark.svg" alt="九大硬件子系统 L1 至 L9 按原生内核直通、Bionic Sidecar 隔离桥接与 Fail-Closed 硬件安全及路线 A 约束三轨对照阶梯图" class="vp-diagram-dark" />
</div>

## 3. 输入与输出契约

| 产物或节点 | 方向 | 精确路径或符号 | 契约约束 |
| :--- | :--- | :--- | :--- |
| Sidecar 线协议 | 规范（仓库） | `dijun_sidecar_protocol.h`（[core][sc-proto]） | 24B `DJSC`、`v1`、`<=16` FD |
| 基带写保护锁 | 规范（仓库） | `dijun_sidecar_mounts.h`（[core][sc-mounts]） | 强锁 `ro,norecovery` |
| 设备白名单 | 规范（仓库） | `dijun_bpf_devcg.h`（[core][bpf-devcg]） | BPF 设备 cgroup 守卫 |
| 通信套接字 | 运行时 | `/dev/unix/socket/dijun` | `SOCK_SEQPACKET`、`0755` |
| 板级设备清单 | 输入 | `profiles/<dev>/device.yaml` | `ohos-oss` 禁开侧车 |
| 外设板级绑定 | 输出 | `<soc>-bsp/common/{audio,vpu}*` | 禁拷贝 `core` 源码 |

## 4. 可复现实施步骤

### 步骤 1：运行 `sidecar-runtime` 宿主契约测试与清单校验

在 [`PaeoniaOS/core`][core-repo] 运行协议布局静态断言与基带挂载单测（核验 24 字节头、`fd_count <= 16`、`payload_len <= 65536`），并在 `PaeoniaOS/builder` 校验板级 `device.yaml` 的 `sidecar` 声明：

```bash
# 1. 在 PaeoniaOS/core 运行 sidecar-runtime 宿主单测
make -C sidecar-runtime test

# 2. 校验 device.yaml 的 sidecar 与路线 A/B 一致性
paeonia-builder validate-device profiles/<vendor>/<codename>/device.yaml
```

### 步骤 2：锁定隔离挂载并优先打通 `L1..L4` 原生内核直通

1. 确认 Stage-1 已强制 `/dev` 与 `/dev/unix/socket` 权限为 `0755`（`NR-05`），以 `MS_RDONLY` 挂载 Bionic 视图，并对全部基带与校准分区启用 `ro,norecovery`。
2. 在启用任何 Sidecar 工作进程前，优先对接 `L1`（`evdev`）、`L2`（ALSA/TinyALSA）、`L3`（`vendor_dlkm` + `wpa_supplicant`/BlueZ）与 `L4`（传感器与马达）。

### 步骤 3：逐级接入 `L5..L9` 并落实 `L8` `Fail-Closed`

1. `L5`（VPU）与 `L6`（Camera ISP）优先评估开源 V4L2 M2M 路径；路线 B 下确需闭源 HAL 时，严格经 `DJSC` + `SCM_RIGHTS` 传递零拷贝 `DMA-BUF` FD，不耦合 OpenCL 且不另建平行状态机。
2. `L7`（RIL）在基带分区只读的前提下经 `DJSC` 转发控制面请求与状态回报。
3. `L8`（生物识别与 `HUKS`）在非原生硬件 TEE 不可达时落实查询与执行双端 `Fail-Closed` 报错；`L9`（充电与温控）严守硬件功率温度阈值。

## 5. 客观验收与反伪通过标准

执行宿主契约断言与实机隔离、外设实测：

```bash
# 1. 宿主校验：24B DJSC 布局、FD/载荷上限与清单合法性
make -C sidecar-runtime test
paeonia-builder validate-device profiles/<vendor>/<codename>/device.yaml

# 2. 设备侧核验基带只读挂载标志与套接字目录权限
hdc shell 'grep -E "persist|modem|nvram|nvdata|protect" /proc/mounts'
hdc shell 'ls -ld /dev/unix/socket /dev/input'

# 3. 设备侧核验 HDI 服务与外设真实遥测
hdc shell hidumper -s 3001 -a -h
hdc shell hidumper -s 3601 -a -h
hdc shell 'cat /sys/class/power_supply/*/status /sys/class/thermal/thermal_zone0/temp'
```

Stage 3 验收必须同时满足四项客观判据：

1. 宿主单测证实 `sizeof(struct dijun_sc_hdr) == 24`、`fd_count <= 16`、`payload_len <= 65536`，且 `validate-device` 返回 `0`。
2. 设备侧证实 Sidecar 运行于独立只读挂载命名空间，且 `/proc/mounts` 中全部基带与校准分区明确含 `ro` 标志。
3. 各启用子系统通过实机实测：音频连续播放无 `pcm_writei` 断流、无线扫描与传感器上报正常、电池温控读数有效，且异常 `DJSC` 请求返回明确 `-EBADMSG` 拒绝码。
4. 在缺少互通硬件 TEE 的板卡上，`L8` 诚实返回 `Fail-Closed` 不可用错误，无软件伪造凭据。

::: warning 严禁视为 Stage 3 通过的伪验证情形
- 严禁拿编译通过、本地 Mock 回环或始终返回 `0` 的空壳 HDI 桩代码代替实机外设验收。
- 若 Sidecar 命名空间内基带或校准分区呈 `rw` 可写态，直接判定 Stage 3 门禁不通过。
- 硬件 TEE 不可达时在软件层伪造 `HUKS` 或生物识别成功响应，违反诚实安全边界并阻断合入。
:::

## 6. 高频故障与负结果映射

| 故障现象 | 日志或命令特征 | 根因定位 | 恢复与处理 |
| :--- | :--- | :--- | :--- |
| 外设 HAL 启动崩溃 | `tpidr_el0` 触发 `SIGSEGV` | Bionic 库直接混入 musl 进程 | 迁入 Sidecar（[`NR-01`][nr]） |
| 侧车通信 `EACCES` | `connect()` 权限被拒 | `/dev/unix/socket` 为 `0700` | Stage-1 强制 `0755`（[`NR-05`][nr]） |
| 线协议返 `-EBADMSG` | 魔数或 FD 数量校验失败 | 线头不符 24B 或 `fd_count>16` | 对齐 `dijun_sc_hdr` 字段定义 |
| `validate-device` 报错 | `sidecar.enabled` 遭拒 | 路线 A `ohos-oss` 启用了侧车 | 设为 `sidecar.enabled: false` |
| 音频播放频繁卡顿 | 连续 `pcm_writei` 断流 | 与蓝牙音频或功放节点争抢 | 隔离蓝牙通路与功放校准路径 |

## 7. 跨芯片差异与开源合规边界

### 跨芯片平台 Stage 3 外设与隔离差异

| 芯片平台 | 原生直通（`L1/L2/L4/L9`） | Sidecar 隔离与安全边界要点 |
| :--- | :--- | :--- |
| XRING O1 | `evdev`、ALSA、传感器、温控 | 路线 B Sidecar 承接 ISP/VPU/RIL；`HUKS` `Fail-Closed` |
| 高通 Snapdragon | `evdev`、ALSA、高通 `sysfs` | 共享私有 `PaeoniaOS-Devices/qualcomm-common` |
| 联发科 Dimensity | `evdev`、ALSA、MTK 温控节点 | `vendor_dlkm` 无线分流；基带强锁 `ro,norecovery` |
| 华为麒麟 HiSilicon | 原生 Linux 与 HMOS 节点 | 最小覆盖适配；保留一致的原生硬件 TEE 通道 |

### 合规边界与下一章

- **零闭源与许可边界（`NR-02`、`NR-04`、`NR-09`）**：[`PaeoniaOS/core`][core-repo] 与 `<vendor>-<soc>-bsp` 保持纯 `Apache-2.0`，公开仓 0 字节闭源 Bionic 二进制。私有辅助仓（如 `PaeoniaOS-Devices/qualcomm-common`）仅限行内代码引用（`NR-04`）；路线 B 本地供体 HAL 严守仓外 `$PAEONIA_WORK_DIR`。
- **下一章**：继续阅读 [Ch.06：用户态 `.para` 与供体配置适配](/zh/porting/userspace-params)，在进入 SELinux `Enforcing=1` 前收口参数优先级、屏幕几何与供体裁剪。

[core-repo]: https://github.com/PaeoniaOS/core
[sidecar-dir]: https://github.com/PaeoniaOS/core/tree/main/sidecar-runtime
[sc-proto]: https://github.com/PaeoniaOS/core/blob/main/sidecar-runtime/include/dijun_sidecar_protocol.h
[sc-mounts]: https://github.com/PaeoniaOS/core/blob/main/sidecar-runtime/include/dijun_sidecar_mounts.h
[bpf-devcg]: https://github.com/PaeoniaOS/core/blob/main/sidecar-runtime/include/dijun_bpf_devcg.h
[nr]: /zh/reference/negative-results
