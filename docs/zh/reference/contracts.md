---
title: 跨仓 ABI 与线协议契约
description: 汇总 device.yaml、capabilities.json、stage1_router.h、djbc_block_t、DJSC Sidecar 线协议、GKI 6.x KMI/CRC 与开源许可防火墙契约。
---

# 跨仓 ABI 与线协议契约

本页汇集 `PaeoniaOS` 与 `PaeoniaOS-Devices` 全部公开仓共享的二进制布局、声明式清单字段与许可隔离契约。所有偏移量、魔数与符号均锚定至当前公开源码。

## 1. 设备清单与能力声明契约

由 `PaeoniaOS/devices/scripts/validate_registry.py` 与 `PaeoniaOS/builder`（`paeonia-builder validate-device`）按 [`/schemas/device.schema.json`](/schemas/device.schema.json) 离线校验。

| 文件 | 必选字段 | 硬约束 |
| :--- | :--- | :--- |
| `device.yaml` | 14 项顶层键（`schema_version: "1.0"`） | `zero_remote_blobs: true` |
| `device.yaml` | `selinux.zero_neverallow` | 恒为 `true`（禁用 neverallow） |
| `device.yaml` | `soc.bsp_repo`、`soc.kernel_repo` | 前缀须为 `PaeoniaOS-Devices/` |
| `device.yaml` | 可选 `top_layer: "ohos-oss"` | 分区与 Sidecar 清单必须为空 |
| `capabilities.json` | `schema_version`、`codename`、`controls` | `codename` 须与目录名一致 |

## 2. Stage-1 PID1 启动交接（`stage1_router.h`）

定义于 `PaeoniaOS/core`：`early-bringup/stage1-init/src/stage1_router.h`。

| 符号或类型 | 取值或签名 | 交接不变量 |
| :--- | :--- | :--- |
| `stage1_slot_t` | `UNKNOWN=0`、`A=1`、`B=2` | `_a`/`_b` 冲突时故障关闭停留 |
| `stage1_route_t` | `HOLD=0`、`STOCK_A=1`..`CHARGER=6` | `t=0.5s` 确定性路由决策 |
| `stage1_prepare_early_devfs` | `(const char *root_prefix)` | 强制 `chmod 0755 /dev` |
| `stage1_load_early_modules` | `(mod_root, board_id, hook, ...)` | 遇 `EEXIST` 视为非致命 |
| `stage1_decide_route` | `(misc, volup, cmd, cfg, usb, out)` | 进恢复前先消费 `DJBC` 块 |

## 3. 64 字节 `djbc_block_t` 布局（`misc+0x1000`）

定义于 `PaeoniaOS/core`（`dijun_boot_ctrl.h`）并镜像于 `PaeoniaOS/recovery`（`rec_boot_ctrl.h`），与 AOSP `BCB`（`0x0000..0x07FF`）及 32 字节 `BCAB`（`0x0800..0x0FFF`，魔数 `0x42414342`）严格隔离。

| 偏移 | 字段 | 类型 | 契约 |
| :--- | :--- | :--- | :--- |
| `0x00..0x03` | `magic` | `uint32_t` | `0x43424A44`（`"DJBC"`） |
| `0x04..0x07` | `version`、`flags` | `uint16_t` x2 | `version == 1`；`ONESHOT`/`SAFE_BRI25` |
| `0x08..0x0B` | `target_mode` | `uint32_t` | `0` 正常..`3` 自动 OTA |
| `0x0C..0x0F` | `slot_hint` | `char[4]` | `"_a\0\0"` 或 `"_b\0\0"` |
| `0x10..0x13` | `nonce` | `uint32_t` | 单调递增启动序号 |
| `0x14..0x3B` | `ota_pkg_path` | `char[40]` | 可选 `.sota` 升级包路径 |
| `0x3C..0x3F` | `crc32` | `uint32_t` | 覆盖 `[0x00..0x3B]` 的 IEEE CRC32 |

## 4. 24 字节 Sidecar 线协议头（`struct dijun_sc_hdr`）

定义于 `PaeoniaOS/core`：`sidecar-runtime/include/dijun_sidecar_protocol.h`。传输层为 `/dev/unix/socket/dijun` 下的 `SOCK_SEQPACKET`，配合 `SO_PEERCRED` 鉴权与最多 `16` 枚 `SCM_RIGHTS` FD。

| 偏移 | 字段 | 类型 | 契约 |
| :--- | :--- | :--- | :--- |
| `0x00..0x03` | `magic` | `uint32_t` | `0x444A5343`（`"DJSC"`） |
| `0x04..0x05` | `version` | `uint16_t` | `0x0001` |
| `0x06..0x07` | `subsys`、`msg_type` | `uint8_t` x2 | `CORE=0..CAM=6`；`REQ=1..PING=5` |
| `0x08..0x0B` | `opcode`、`fd_count` | `uint16_t` x2 | 方法号；`fd_count <= 16` |
| `0x0C..0x0F` | `req_id` | `uint32_t` | 单调请求 ID（异步事件为 `0`） |
| `0x10..0x13` | `payload_len` | `uint32_t` | 负载字节数（`<= 65536`） |
| `0x14..0x17` | `status` | `int32_t` | 成功为 `0`，错误为负 POSIX errno |

## 5. GKI 6.x ABI、KMI、KCFI 与 DTBO 契约

由 `PaeoniaOS/gki-sdk` 在宿主机离线校验 `PaeoniaOS-Devices/*-kernel` 构建产物。

| 检查域 | 硬契约 | 校验工具 |
| :--- | :--- | :--- |
| 符号 CRC | `__version_ext_*` 与 `__versions` 零漂移 | `gki-abi-gate`、`gki-kmi-check` |
| `.this_module` | Linux 6.18 GKI 严格等于 `0x680` 字节 | `gki-kcfi-ko-gate` |
| ARM64 重定位 | 零 GOT 重定位（`307..314`，含 `311`/`312`） | `gki-kcfi-ko-gate` |
| 弱未定义符号 | `.ko` 严禁残留 `STB_WEAK` + `SHN_UNDEF` | `gki-kcfi-ko-gate` |
| BTF 与闭包 | 结构体/函数 BTF 对齐与无环拓扑加载序 | `gki-btf-diff`、`gki-module-inventory` |
| DTBO 容器 | 大端 `0xD7B7AB1E` 头部 + FDT `0xD00DFEED` | `gki-mkdtboimg`、`gki-fdtdiff` |

## 6. 开源许可防火墙（`Apache-2.0`/`MIT` vs `GPL-2.0-only`）

| 隔离边界 | 允许范围 | 绝对禁止 |
| :--- | :--- | :--- |
| 用户态仓库 | `Apache-2.0`/`MIT`（`core`、`builder`、`*-bsp`） | 禁静态链接或混入 `GPL-*` 代码 |
| 内核仓库 | `GPL-2.0-only`（`*-kernel`、`ohos-kernel-drivers`） | 仅经 `Linux-syscall-note` 跨越 UAPI |
| 恢复环境 | `Apache-2.0` 核心 + `MIT` LVGL | `f2fs-tools` 须在仓外按需拉取 |
| 可选插件 | `PaeoniaOS/plugin` 按目录独立 `LICENSE` | 独立进程运行或显式 `dlopen` 隔离 |

## Notes

- 上述二进制结构除 Android `dtbo.img` 与 FDT（大端字节序）外，均采用小端字节序（Little-Endian）。
- `djbc_consume_oneshot()` 在切入恢复环境前会先清零 `[0x1000..0x1040)` 并执行 `fsync()`，防止下游崩溃引发死循环重启。
- 当 `top_layer == "ohos-oss"` 时，`validate_registry.py` 自动拦截 `haucet-readonly`、`donor-android-container`、非空 `byof_inputs.local_partitions` 与 `sidecar.enabled: true`。
- 完整架构原理详见 [启动链与存储](/zh/reference/concepts/boot-and-storage)、[图形桥接与 Sidecar](/zh/reference/concepts/graphics-and-sidecar) 与 [合规与 BYOF 政策](/zh/legal/compliance)。
