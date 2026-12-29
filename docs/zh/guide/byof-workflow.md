# 路线 A（纯开源）与路线 B（本地 BYOF）工作流

所有公开 PaeoniaOS 仓库不托管任何闭源二进制。构建分两条路线：**路线 A（纯开源）** 直接接基于上游开源 `OpenHarmony` 与 `Mesa 3D` 构建；**路线 B（本地 BYOF）** 在设备持有人本机上结合本人已解锁设备的只读分区合成。

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/byof-build-flow-zh-light.svg" alt="PaeoniaOS 双轨构建与离线校验流程" class="vp-diagram-light" />
  <img src="/diagrams/byof-build-flow-zh-dark.svg" alt="PaeoniaOS 双轨构建与离线校验流程" class="vp-diagram-dark" />
</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/byof-build-flow-zh-light.svg" target="_blank" rel="noopener">查看浅色原图 SVG</a> | <a href="/diagrams/byof-build-flow-zh-dark.svg" target="_blank" rel="noopener">查看深色原图 SVG</a></p>

## 两条移植路线对比

| 对比维度 | 路线 A（纯开源） | 路线 B（本地 BYOF） |
| :--- | :--- | :--- |
| 目标系统根文件系统来源 | 上游开源 `OpenHarmony`（`Apache-2.0`） | 机主在本地电脑上结合本人已解锁设备的只读分区（**BYOF**，Bring Your Own Firmware）与 PaeoniaOS 开源适配层合成 |
| 社区远端闭源托管量 | `0` 字节 | `0` 字节（仅公开开源源码、Schema 与 `device.yaml` 清单） |
| 图形渲染栈 | 开源 Mesa（`PanVK` / `Turnip` / `Freedreno` / `PowerVR` / `RADV` / `ANV` / `Venus` / `llvmpipe`），配套 `PaeoniaOS/mesa-ohos` | 双引擎路由：本地存在 GPU 库时走 GPU 跨 ABI 桥接层（`hybris-bridge`），否则自动回退开源 Mesa |
| 非 GPU 硬件子系统 | 纯开源内核驱动与原生 VDI | 隔离 `Bionic Sidecar` 只读挂载本地 `/vendor`，可按子系统逐步替换为开源驱动 |
| 适用阶段 | Stage 0-2 早期启动、内核 ABI 验证、开源驱动与固件开发 | Stage 3-4 消费级硬件适配（`OpenHarmony / HarmonyOS`） |
| 当前 Builder 支持（Release `v0.2.0` / Python 包 `0.2.0` / Schema `v1.0`） | `paeonia-builder open-base-info` + `ohos-plan --dry-run`（兼容别名 `uniohos-builder`） | `paeonia-builder validate-device` + `byof-plan --dry-run` + `fs-tools` |

## 共享南向契约（`southbound-oss`）

两类顶层共用同一套 `southbound-oss` 南向适配层，把供体耦合隔离在上层：

| 南向契约面 | 路线 A（纯开源 `ohos-oss`） | 路线 B（本地 BYOF `hmos-donor`） |
| :--- | :--- | :--- |
| `HDI / VDI` 接口 | 标准 OpenHarmony `HDI/VDI` + 开源 Mesa（`PanVK/Turnip/Freedreno/PowerVR/RADV/llvmpipe`），零供体 `sidecar`。 | 复用同套 `HDI/VDI`；仅在本地存在原厂库时启用隔离 `Bionic Sidecar` 与 GPU 跨 ABI 桥接层（`TPIDR_EL0` 双 TLS 切换）。 |
| `fstab` 与只读挂载保护 | 对基带与校准分区启用 `ro,norecovery` 只读挂载保护；`byof_inputs.local_partitions` 为 `[]`。 | 保持 `ro,norecovery` 只读挂载保护；`/vendor` 与 `/odm` 以 `MS_RDONLY` 只读挂载。 |
| `init` 两阶段引导 | `stage1-init` -> `switch_root /usr /bin/init --second-stage`（`paeonia-ohos-open-base-<arch>.erofs`）。 | 复用同套 `stage1-init` 与两阶段切根；不改动底层引导链。 |
| `SELinux` 强控 | `Day-0 Enforcing=1`，`neverallow == 0`。 | `Day-0 Enforcing=1`（或两阶段强控），`neverallow == 0`。 |
| `system_patch_mode` | `bind-mount` 或纯开源直编 `paeonia-ohos-open-base-<arch>.erofs`（无需重压供体 `system.img`）。 | 优先 `bind-mount`（运行时覆层热挂载，不重压 `system.img`）；仅在静态分区布局必须变更时回退 `repack` / `hybrid` 16 核混合 EROFS。 |
| `unpacker` 拆包边界 | `native`（零外部拆包器依赖，禁止 `haucet-readonly`）。 | `native` 或用户自装外部只读 `haucet-readonly` 子进程（仅限 `online`/`unpack`/`partition-info`/`oeminfo`/`entropy`，拒绝 `erofs repack` 与 `fastboot`）。 |
| `container_backend` | `none` 或远期 `waydroid-lepton-oss`（禁止 `donor-android-container`）。 | 近期可选 `donor-android-container`（原厂兼容 Android 容器运行时，零 Root）；远期可切换 `waydroid-lepton-oss`。 |

::: info 外部只读拆包工具上游鸣谢（`ljlVink/haucet`）
选择 `unpacker: "haucet-readonly"` 时，由用户在本地自行安装 [`ljlVink/haucet`](https://github.com/ljlVink/haucet)（`GPL-3.0-only`）并以独立子进程调用（例如 `haucet unpack <本地固件包> --out <本地工作目录>`）。PaeoniaOS（`Apache-2.0`）不内嵌、不链接、不二次分发、不重授权 `haucet` 的任何二进制或源码。
:::

## 生态与安全边界及纯开源切换判据

- 路线 A（纯开源 `ohos-oss`）顶层无法直接运行商用闭源鸿蒙 HAP 或闭源 HMS Core 服务。
- 路线 B（本地 BYOF `hmos-donor`）运行在设备持有人已解锁 Bootloader 上，服务端与 TEE 认证仍受 `OUCS 631008`、`DCM 12000012` 等约束，社区不提供绕过手段。
- 满足以下 3 项客观条件中的至少 2 项（`>= 2/3`）时，主力投入转向路线 A（纯开源 `ohos-oss`）：
  1. 开源兼容层能够稳定运行主流日常应用；
  2. 开源 `window_scene_board` 与系统应用套件达到社区可持续维护水平；
  3. 本地 BYOF 合成因上游变化不再可持续，或纯开源方案的日用体验追平现有路线。

## 路线 A（纯开源）：规格与预演

通过 `PaeoniaOS/builder` 查询面向 `arm64` 或 `x86_64` 的 `Apache-2.0` OpenHarmony 根文件系统规格，并生成纯开源干跑计划：

```bash
paeonia-builder open-base-info --arch arm64
paeonia-builder open-base-info --arch x86_64 --json
paeonia-builder ohos-plan --arch arm64 --dry-run --json
```

`arm64` 规格对应 `paeonia-ohos-open-base-arm64.erofs`（兼容旧名 `uniohos-open-base-arm64.erofs`，`Apache-2.0`，`proprietary_blobs_bytes: 0`），包含：

- OpenHarmony Musl libc、`init`、`samgr`、`hilog`、`hdf_devmgr` 与 `hdc`
- `PaeoniaOS/core` 下的 `early-bringup` 及通用 DRM/KMS `composer_vdi`、`buffer_vdi`
- 开源 Mesa 3D 图形栈（Mali/Immortalis 走 `PanVK`，Adreno 走 `Turnip`/`Freedreno`，另含 `PowerVR` + `Zink` 与 `llvmpipe` 兜底）
- 关键基带与校准分区的 `ro,norecovery` 只读挂载保护

## 路线 B（本地 BYOF）：本地合成步骤

路线 B 下，提取自本人设备的厂商只读分区始终留在本地工作目录（Git 仓库外），不提交进任何仓库。

### 第 1 步：在 Git 仓库外备份设备只读分区

从本人合法持有且已解锁的设备备份 `device.yaml` 中 `byof_inputs.local_partitions` 所列分区（例如 `vendor_a`、`odm_a`、`vendor_boot_a`、`dtbo_a`）至独立本地工作目录（`PAEONIA_WORK_DIR`，兼容旧变量 `UNIOHOS_WORK_DIR`）。不要把这些文件提交进 Git 或附加到 Issue/PR。

### 第 2 步：校验机型清单

```bash
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml --json
```

校验器按 `device.schema.json`（`v1.0`）检查必填项，并验证 `byof_inputs.zero_remote_blobs == true` 与 `selinux.zero_neverallow == true`。

### 第 3 步：生成五步离线合成规划

```bash
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run --json
```

`byof-plan` 输出可复现的 5 步纯离线规划（`remote_blob_downloads: 0`）：

1. `verify_local_byof_inputs`：核对所需本地只读分区齐备，并列出保持原样的底层引导链分区。
2. `verify_gki_kernel_and_dtbo`：对照 `<vendor>-<soc>-kernel` 分支/标签与 `dtbo_target`，通过 `PaeoniaOS/gki-sdk` 验证零 GKI ABI 符号漂移及树外 `.ko` 约束。
3. `compile_core_and_bsp`：编译 `PaeoniaOS/core` 与 `<vendor>-<soc>-bsp`（指定 `bsp_profile` 或 `device_overlay_repo`），装配主图形引擎、开源 Mesa 回退和声明的 Sidecar 服务。
4. `pack_erofs_and_selinux`：按 2026-12-19 统一 16 核单档 EROFS 参数打包（`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`，不启 `-Ededupe`，`system_b <= 4.0 GiB`，`super` 余量 `>= 2200 MiB`），生成 `neverallow == 0` 增量 SELinux `.cil` 策略并校验关键分区的 `ro,norecovery` 保护。
5. `emit_non_destructive_slot_plan`：生成目标槽位部署计划（例如 `_b` 槽，保留 `_a` 槽原厂回退）。

::: warning 开源合规边界
`PaeoniaOS` 与 `PaeoniaOS-Devices` 的源码仓与 GitHub Releases 均不托管量产设备提取的闭源固件、商业系统镜像或 `.so`/`.ko`/`.ta` 文件。完整规则见 [开源合规与 BYOF 政策](/zh/legal/compliance) 与 [`LEGAL.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.zh-CN.md)。
:::
