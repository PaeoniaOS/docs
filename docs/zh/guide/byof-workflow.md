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
| **当前 Builder 支持（Release `v0.2.0` / Python 包 `0.2.0` / Schema `v1.0`）** | `paeonia-builder open-base-info` + `ohos-plan --dry-run`（兼容别名 `uniohos-builder`） | `paeonia-builder validate-device` + `byof-plan --dry-run` + `fs-tools` |

## 2. 一底两顶可操作南向契约表（`southbound-oss` 共享基座）

两类顶层共享同一套 `southbound-oss` 通用南向基础设施，通过明确边界将供体耦合降至最低：

| 南向契约面 | 方式 A：纯开源 `ohos-oss` 顶层 | 方式 B：本地 BYOF `hmos-donor` 顶层 |
| :--- | :--- | :--- |
| **`HDI / VDI` 接口** | 标准 OpenHarmony `HDI/VDI` + 开源 Mesa `PanVK/Turnip/RADV/llvmpipe`，零闭源 `sidecar`。 | 复用同套 `HDI/VDI`；仅在本地存在原厂库时启用隔离 `Bionic Sidecar` 与双 TLS GPU 桥接。 |
| **`fstab` 与只读保护** | `ro,norecovery` 锁死基带/校准分区；`byof_inputs.local_partitions` 为 `[]`。 | 保持 `ro,norecovery` 锁死基带/校准分区；`/vendor` 与 `/odm` 以 `MS_RDONLY` 只读挂载。 |
| **`init` 两阶段引导** | `stage1-init` -> `switch_root /usr /bin/init --second-stage`（`paeonia-ohos-open-base-<arch>.erofs`）。 | 复用同套 `stage1-init` 与两阶段切根；严禁误删用户分区或修改引导链。 |
| **`SELinux` 强控** | `Day-0 Enforcing=1`，`neverallow == 0`。 | `Day-0 Enforcing=1`（或两阶段强控），`neverallow == 0`。 |
| **系统整合模式（`system_patch_mode`）** | `bind-mount` 或纯开源直编 `paeonia-ohos-open-base-<arch>.erofs`（无需重压供体 `system.img`）。 | **`bind-mount` 优先**（运行态覆层热挂载，不重压 `system.img`）；仅在静态分区布局必须变更时回退 **`repack` / `hybrid`** 16 核混合 EROFS。 |
| **拆包边界（`unpacker`）** | `native`（零外部拆包器依赖，禁止强制耦合 `haucet-readonly`）。 | `native` 或用户自装外部只读 **`haucet-readonly`** 子进程（仅限 `online`/`unpack`/`partition-info`/`oeminfo`/`entropy`，明确拒绝 `erofs repack` / `fastboot`）。 |
| **容器后端（`container_backend`）** | `none` 或远期 `waydroid-lepton-oss`（禁止绑定 `donor-android-container`）。 | 近期可选 `donor-android-container`（原厂兼容安卓容器，零 Root）；远期可切换 `waydroid-lepton-oss`。 |

::: info 外部只读拆包工具上游鸣谢（`ljlVink/haucet`）
选择 `unpacker: "haucet-readonly"` 时，需由用户在本地自行安装 [`ljlVink/haucet`](https://github.com/ljlVink/haucet)（`GPL-3.0-only`）并以独立子进程调用（例如 `haucet unpack <本地固件包> --out <本地工作目录>`）。PaeoniaOS（`Apache-2.0`）**不内嵌、不链接、不二次分发、不重授权** `haucet` 的任何二进制文件或源码。
:::

## 3. 生态与安全硬边界，以及纯开源 OHOS 重仓切换的 3 项客观判据

- **方式 A（`ohos-oss`）生态硬边界**：纯开源 OpenHarmony 顶层**不能直接运行**商用闭源鸿蒙 HAP 或闭源 HMS Core 服务。
- **方式 B（`hmos-donor`）安全与服务硬边界**：依赖设备持有人合法解锁 Bootloader，且云端/TEE 认证与部分受保护能力仍受 `OUCS 631008` 与 `DCM 12000012` 等服务端与信任根制约，社区绝不提供绕过手段。
- **纯开源 OHOS（`ohos-oss`）重仓切换的 3 项客观判据（满足至少 2 项，`>= 2/3`）**：
  1. 开源兼容层覆盖主流日常生态应用（能稳定运行核心日常应用）；
  2. 开源 `window_scene_board` 与系统应用套件具备社区可持续维护能力；
  3. 本地合成路线因上游限制不再可持续（或开源方案已全面追平消费级体验）。

## 4. 方式 A：查看纯开源基座规格与干跑计划

使用 `PaeoniaOS/builder` 查询面向 `arm64` 或 `x86_64` 的 `Apache-2.0` OpenHarmony 基座规格，并预演纯开源顶层计划：

```bash
paeonia-builder open-base-info --arch arm64
paeonia-builder open-base-info --arch x86_64 --json
paeonia-builder ohos-plan --arch arm64 --dry-run --json
```

其中 `arm64` 规格对应 `paeonia-ohos-open-base-arm64.erofs`（兼容旧名 `uniohos-open-base-arm64.erofs`，`Apache-2.0`，`proprietary_blobs_bytes: 0`），包含：

- OpenHarmony Musl libc、`init`、`samgr`、`hilog`、`hdf_devmgr` 与 `hdc`
- `PaeoniaOS/core` 下的 `early-bringup` 以及通用 DRM/KMS `composer_vdi`、`buffer_vdi`
- 开源 Mesa 3D 图形栈（Arm Mali/Immortalis 走 `PanVK`，高通 Adreno 走 `Turnip`，辅以 `llvmpipe` 兜底）
- 关键基带与校准分区的 `ro,norecovery` 只读保护机制

## 5. 方式 B：本地 BYOF 合成流程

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
