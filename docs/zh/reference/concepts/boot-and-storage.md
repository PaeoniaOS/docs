---
title: 启动链与存储架构
description: 第一阶段 PID1 路由状态机、misc+0x1000 DJBC 字节布局、两阶段 switch_root、16 核单档 EROFS 与原生 F2FS HMFS ioctl 契约。
---

# 启动链与存储架构

本页定义 PaeoniaOS 在不修改原厂底层 Bootloader 的前提下，将 A/B 动态分区引导交接至 OpenHarmony 的完整机制。输入为原厂 Bootloader 移交的 `boot`/`init_boot`/`vendor_boot`/`super`/`misc`；输出为已运行的 OpenHarmony 第二阶段 PID1（`/bin/init --second-stage`）或恢复/充电模式。本层不改写 `xloader`/`bl2`/`uefi`/`tee`，也不破坏原生 F2FS `/data` 格式。

## 源码与符号锚点

| 职责 | 仓与源码路径 | 核心符号 |
| :--- | :--- | :--- |
| PID1 路由 | `core`: `early-bringup/stage1-init/src/` `stage1_router.h` | `stage1_decide_route()` |
| `misc+0x1000` | `core`: `early-bringup/stage1-init/common/` `dijun_boot_ctrl.h` | `djbc_block_t` |
| USB 监控 | `core`: `early-bringup/usb-udc-guard/src/` `dijun_usb_udc_guard.c` | `struct guard_ops` |
| F2FS HMFS | `builder`: `fs-tools/tools/` `hmfs_ioctl_compat.h` | `F2FS_IOCTL_MAGIC` |
| EROFS v2 | `builder`: `fs-tools/tools/` `dijun_fs_v2_core.h` | `dijun_erofs_profile_t` |
| 16 核打包 | `builder`: `fs-tools/tools/` `erofs_v2_64k_packer.py` | 64 KiB 打包器 |

## 两阶段交接与路由状态机

<ArchitectureDiagram diagram="boot-pipeline" />

```mermaid
flowchart LR
    BL["原厂 Bootloader"] --> S1["第一阶段 PID1 (init_boot)"]
    S1 --> DEV["chmod 0755 /dev + dm-linear + 早期 .ko"]
    DEV --> DEC{"stage1_decide_route()"}
    DEC -->|正常启动| OHOS["switch_root /usr /bin/init --second-stage"]
    DEC -->|DJBC / 音量上| REC["解包 recovery -> 恢复界面 / Fastbootd"]
    DEC -->|mode=charger| CHG["关机充电 (rec_charger)"]
    DEC -->|槽位冲突| HOLD["STAGE1_ROUTE_FAIL_CLOSED_HOLD"]
```

第一阶段 PID1 在切根前执行五条确定性不变量：

1. **早期 `/dev` 权限修正**：`stage1_prepare_early_devfs()` 创建目录并强制 `chmod 0755 /dev`，免疫受限 `umask`。
2. **双源槽位防呆门禁**：`stage1_detect_active_slot()` 同时校验 `/proc/cmdline` 与 `/proc/bootconfig`，若 `_a`/`_b` 显式矛盾则立即进入 `STAGE1_ROUTE_FAIL_CLOSED_HOLD`。
3. **原子单次控制消费**：`djbc_consume_oneshot()` 读取 `misc+0x1000` 后，在跳转恢复前立即清零并 `fsync()` 该 64 字节区块，避免下游崩溃造成恢复死循环。
4. **拓扑加载早期 `.ko`**：`stage1_load_early_modules()` 对 `EEXIST` 按非致命处理以保证看门狗按时加载；`usb-udc-guard` 拉起 ConfigFS `USB ACM` 与 `hdc`。
5. **切换至第二阶段**：按 `super` LP 元数据建立 `dm-linear` 映射，确认基带与校准分区以 `ro,norecovery` 挂载，挂载根文件系统至 `/usr` 并执行 `switch_root /usr /bin/init --second-stage`。

## `misc` 分区布局与 `djbc_block_t` 字节契约

`misc` 分区划分三个严格互斥偏移区间，保证不触碰原厂 BCB 与 A/B 槽位元数据：

- `0x0000..0x07FF`：标准 AOSP 启动控制块（`BCB`）
- `0x0800..0x0FFF`：A/B 槽位控制块（`BCAB`，32 字节，魔数 `0x42414342`）
- `0x1000..0x103F`：PaeoniaOS 64 字节小端单次控制块（`djbc_block_t`）

| 偏移 | 字段 | 类型 | 契约说明 |
| :--- | :--- | :--- | :--- |
| `0x00..0x03` | `magic` | `uint32_t` | `0x43424A44`（`"DJBC"`） |
| `0x04..0x07` | `version`、`flags` | `uint16_t` x2 | `version == 1`；`ONESHOT` / `SAFE_BRI25` |
| `0x08..0x0B` | `target_mode` | `uint32_t` | `0` 正常、`1` 恢复、`2` Fastbootd、`3` 自动 OTA |
| `0x0C..0x0F` | `slot_hint` | `char[4]` | `"_a\0\0"` 或 `"_b\0\0"` |
| `0x10..0x13` | `nonce` | `uint32_t` | 单调递增启动序号 |
| `0x14..0x3B` | `ota_pkg_path` | `char[40]` | 可选 `/data/ota_package/<pkg>.sota` |
| `0x3C..0x3F` | `crc32` | `uint32_t` | 覆盖 `[0x00..0x3B]` 的 IEEE 802.3 CRC32 |

## 只读 EROFS 与原生 F2FS 存储契约

- **只读逻辑分区**（`system`、`vendor`、`sys_prod`、`chip_prod`、`odm`）：统一使用 16 核单档 EROFS 参数（`-b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`，不启 `-Ededupe`），保留 `>= 64 KiB` 热代码免压，并通过双遍确定性比对与 `fsck.erofs` 校验。单机分区上限见对应设备清单。
- **可写 `/data` 分区**：保持原生 Linux **F2FS**（兼容 `fscrypt` 与 `f2fs-tools`）。内核补丁栈补充轻量 `HMFS` `ioctl` 兼容层（`F2FS_IOCTL_MAGIC = 0xf5`，操作码 `0x10`/`0x1f`/`0x20`/`0x46`/`0x47`/`0x50`），与 `hmfs_ioctl_compat.h` 一一对应。

## 故障隔离表

| 故障现象 | 首要排查点 | 恢复动作 |
| :--- | :--- | :--- |
| 重启反复落入恢复界面 | `misc+0x1000` 的 `djbc_peek_oneshot()` | 核对 `djbc_consume_oneshot()` 是否清零并 `fsync()` |
| 停在 fail-closed 保持态 | `/proc/cmdline` 与 `/proc/bootconfig` | 通过 `fastboot set_active` + 重启 Bootloader 对齐槽位 |
| 非 root IPC 报 `EACCES` | `stat /dev` 与 `/dev/unix/socket` | 确认 `stage1_prepare_early_devfs()` 设置 `0755` |
| `dm-linear` 缺 `system` | `lpdump super.img` | 按目标槽位后缀与余量重排 `super` |
| F2FS `/data` 报 `ENOTTY` | 内核 `patches/20-hmos/` | 确认 `HMFS_IOC_*` 补丁与 `hmfs_ioctl_compat.h` 一致 |
