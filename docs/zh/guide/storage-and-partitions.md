---
title: 存储布局与 super 分区编排
description: 物理 A/B 引导分区、super 动态逻辑分区规划、统一 16 核 EROFS 打包命令与基带校准只读边界。
---

# 存储布局与 `super` 分区编排

改写 ARM64 A/B 设备镜像前，先盘点 `super` 可用空间并厘清可修改目标槽位、只读基带校准分区与原厂底层引导链的边界。

## 1. 盘点原机 `super` 容量

```bash
lpdump super.img
```

按容量余量选择槽位方案：

1. **双槽回退布局（开荒推荐）**：保留 `super` 内 `_a` 槽原厂逻辑分区不动，在 `_b` 槽排布 OpenHarmony 分区，保留 `fastboot set_active a` 回退通道。
2. **满容量重排布局**：先在宿主机完整离线备份原厂 `super.img`，再用 `lpmake` 调整逻辑组上限。
3. **外置 loop 辅助镜像**：体积较大的可选容器 `.erofs` 放在 `/data` 下按需 loop 挂载，避免挤占 `super`。

## 2. `super` 内部逻辑分区编排

| 逻辑分区（目标槽） | 来源 | 职责与边界 |
| :--- | :--- | :--- |
| `system`（`_b`） | OpenHarmony / 目标根 | `switch_root` 后主根；只读 EROFS |
| `vendor`（`_b`） | 原厂或纯开源 `vendor` | 原厂 HAL + 芯片 VDI（`MS_RDONLY`） |
| `sys_prod`（`_b`） | 系统产品配置层 | 分辨率、DPI、显示与电源属性 |
| `chip_prod`（`_b`） | `<soc>-bsp` + 板级配置 | 芯片 HDF/HDI 与音频温控拓扑 |
| `odm`（`_b`） | 原厂 `odm`（按需） | 含板级校准或固件时保持只读挂载 |
| `product`、`system_ext` | 原厂 Android 上层 | OHOS 无需使用，目标槽可缩为零字节 |
| `*_dlkm`（`_b`） | 原厂 GKI 模块分区 | 保持只读或归入 `vendor_boot` 加载 |

## 3. `super` 之外的物理分区

| 物理分区 | 操作 | 安全边界 |
| :--- | :--- | :--- |
| `boot_{a,b}` | 替换目标槽 | 对齐 GKI ABI 内核；先过 `gki-sdk` |
| `init_boot_{a,b}` | 替换目标槽 | 第一阶段 PID1（`early-bringup` + `switch_root`） |
| `vendor_boot_{a,b}` | 基于原厂重打 | 保留早期 `.ko`，更新 `fstab` 与 `ro,norecovery` |
| `recovery_{a,b}` | 按需替换 | 部署 [`PaeoniaOS/recovery`](/zh/tools/recovery) |
| `dtbo_{a,b}` | 按需重编 | 从纯文本 `.dts` 经 `gki-mkdtboimg` 打包 |
| `vbmeta*` | 更新校验标志 | 仅限本人已解锁设备（`--disable-verity`） |
| `userdata`（`/data`） | 备份并保 F2FS | 原生 F2FS + 内核 `HMFS ioctl` 兼容 |
| `misc` | 仅用 `0x1000` | 保留 `0x0000` BCB 与 `0x0800` BCAB 不动 |
| `persist`、`modem_*`、`nv*`、`protect*` | **严禁写入** | `fstab` 与 Sidecar 强制 `ro,norecovery` |
| `xloader*`、`bl2*`、`uefi*`、`tee*`、`gpt` | **保持原厂** | 保留 Fastboot 救砖回退口 |

## 4. 统一 16 核单档 EROFS 打包命令

所有只读逻辑分区统一采用以下参数（禁用 `-Ededupe`，临时目录放 NVMe，禁写 `/tmp` 或 `/dev/shm`）：

```bash
mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id \
  -zlz4hc,level=12:zstd,level=9 -Eztailpacking <out.img> <src_dir>
fsck.erofs --extract=no <out.img>
```

刷机前完成双遍确定性一致比对（`R1 == R2`）。下一步：[通用刷机与防砖指南](/zh/ops/) 或 [移植设备](/zh/porting/)。
