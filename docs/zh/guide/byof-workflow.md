# 方式 A 与方式 B（本地 BYOF）工作流

PaeoniaOS 在所有公开仓库中严格保持零闭源二进制托管，同时为开发者提供「纯开源基座」与「本地自有固件合成」两条清晰工作流。

## 1. 两种移植路线对照

| 对比维度 | 方式 A：纯开源 OpenHarmony 基座 | 方式 B：本地自有固件合成（BYOF） |
| :--- | :--- | :--- |
| **目标系统（OpenHarmony / HarmonyOS）根文件系统来源** | 直接基于上游开源 `OpenHarmony`（`Apache-2.0`）构建 | 由设备持有人在本人电脑上结合自有已解锁设备的本地只读分区（**BYOF**，Bring Your Own Firmware）与 PaeoniaOS 开源适配层本地合成 |
| **社区远端闭源托管量** | `0` 字节 | `0` 字节（社区仅公开开源源码、Schema 与 `device.yaml` 清单） |
| **图形渲染栈** | 开源 Mesa（`PanVK` / `Turnip` / `RADV` / `ANV` / `llvmpipe`） | 双引擎路由：本地存在 GPU 库时走 `hybris-bridge`，否则自动回退开源 Mesa |
| **非 GPU 硬件子系统** | 纯开源内核驱动与原生 VDI | 隔离态 `Bionic Sidecar` 只读挂载本地 `/vendor`，支持按子系统逐步替换为开源驱动 |
| **适用阶段与场景** | Stage 0-2 早期启动、内核 ABI 验证、纯开源驱动与固件研发 | Stage 3-4 消费级硬件全能力适配（`OpenHarmony / HarmonyOS`） |
| **当前 Builder 支持（Release `v0.2.0` / Python 包 `0.2.0` / Schema `v1.0`）** | `paeonia-builder open-base-info`（兼容别名 `uniohos-builder`；规格查询 CLI） | `paeonia-builder validate-device` + `byof-plan --dry-run` + `fs-tools` |

## 2. 方式 A：查看纯开源基座目标规格

使用 `PaeoniaOS/builder` 查询面向 `arm64` 或 `x86_64` 的 `Apache-2.0` OpenHarmony 基座规格：

```bash
paeonia-builder open-base-info --arch arm64
paeonia-builder open-base-info --arch x86_64 --json
```

其中 `arm64` 规格对应 `uniohos-open-base-arm64.erofs`（`Apache-2.0`，`proprietary_blobs_bytes: 0`），包含：

- OpenHarmony Musl libc、`init`、`samgr`、`hilog`、`hdf_devmgr` 与 `hdc`
- `PaeoniaOS/core` 下的 `early-bringup` 以及通用 DRM/KMS `composer_vdi`、`buffer_vdi`
- 开源 Mesa 3D 图形栈（Arm Mali/Immortalis 走 `PanVK`，高通 Adreno 走 `Turnip`，辅以 `llvmpipe` 兜底）
- 关键基带与校准分区的 `ro,norecovery` 只读保护机制

## 3. 方式 B：本地 BYOF 合成流程

在方式 B 下，所有提取自本人设备的厂商只读分区文件均严格留在个人电脑的本地工作目录（Git 仓库外），不上传至任何公开仓库。

### 第 1 步：在 Git 仓库外本地备份设备只读分区

从本人合法持有且已解锁的设备中，备份 `device.yaml` 中 `byof_inputs.local_partitions` 所列分区（例如 `vendor_a`、`odm_a`、`vendor_boot_a`、`dtbo_a`）至独立本地工作目录（`PAEONIA_WORK_DIR`，兼容旧变量 `UNIOHOS_WORK_DIR`）。严禁将这些文件提交进 Git 或作为 Issue/PR 附件上传。

### 第 2 步：校验机型声明式清单

```bash
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml --json
```

校验器依据 `device.schema.json`（`v1.0`）强制检查必填字段，并确保 `byof_inputs.zero_remote_blobs == true` 与 `selinux.zero_neverallow == true`。

### 第 3 步：生成五步离线本地合成规划

```bash
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run --json
```

`byof-plan` 会输出可复现的 5 步纯离线规划（`remote_blob_downloads: 0`）：

1. **`verify_local_byof_inputs`**：核对所需本地只读分区备份齐备，并列出保持原样不动的底层引导链分区清单。
2. **`verify_gki_kernel_and_dtbo`**：对照 `<厂商>-<芯片>-kernel` 分支/标签与 `dtbo_target`，经 `PaeoniaOS/gki-sdk` 验证零 GKI ABI 符号漂移与树外 `.ko` 模块约束。
3. **`compile_core_and_bsp`**：编译 `PaeoniaOS/core` 与 `<厂商>-<芯片>-bsp`（指定 `bsp_profile` 或 `device_overlay_repo`），装配主图形引擎、开源 Mesa 回退以及声明的 Sidecar 服务。
4. **`pack_erofs_and_selinux`**：按 2026-12-19 统一 16 核单档 EROFS 参数打包（`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`，不启 `-Ededupe`，`system_b <= 4.0 GiB`，`super` 余量 `>= 2200 MiB`），生成 `neverallow == 0` 增量 SELinux `.cil` 策略并校验关键分区的 `ro,norecovery` 保护。
5. **`emit_non_destructive_slot_plan`**：生成针对目标槽位（例如 `_b` 槽，保留 `_a` 槽原厂回退）的本地测试清单。

::: warning 开源合规红线
`PaeoniaOS` 与 `PaeoniaOS-Devices` 的任何源码仓与 GitHub Releases 均不托管提取自量产设备的闭源固件、商业系统镜像或 `.so`/`.ko`/`.ta` 文件。完整规则见 [开源合规与 BYOF 政策](/zh/legal/compliance) 与 [`LEGAL.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.zh-CN.md)。
:::
