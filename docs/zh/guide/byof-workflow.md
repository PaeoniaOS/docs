---
title: 路线 A 与路线 B（本地 BYOF）工作流
description: 路线 A（纯开源 OpenHarmony + Mesa）与路线 B（本地 BYOF）对比、共享 southbound-oss 南向契约及离线规划命令。
---

# 路线 A 与路线 B（本地 BYOF）工作流

公开仓闭源固件托管恒为 0 字节（见 [开源合规与 BYOF 政策](/zh/legal/compliance)）。两条构建路线共享同一套 `southbound-oss` 南向适配契约。

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/byof-build-flow-zh-light.svg" alt="PaeoniaOS 双轨构建与离线校验流程" class="vp-diagram-light" />
  <img src="/diagrams/byof-build-flow-zh-dark.svg" alt="PaeoniaOS 双轨构建与离线校验流程" class="vp-diagram-dark" />
</div>

## 两条路线对比

| 对比维度 | 路线 A（纯开源） | 路线 B（本地 BYOF） |
| :--- | :--- | :--- |
| 根文件系统来源 | 上游开源 OpenHarmony（`Apache-2.0`） | 本机已解锁设备只读分区 + 开源适配层 |
| 社区远端闭源托管 | `0` 字节 | `0` 字节 |
| 图形渲染栈 | 开源 Mesa（`PanVK`/`Turnip`/`pvr`/`llvmpipe`） | `hybris-bridge` + 开源 Mesa 回退 |
| 非 GPU 硬件子系统 | 纯开源内核驱动与原生 VDI | 隔离 Bionic Sidecar（`MS_RDONLY`） |
| 典型适用阶段 | Stage 0-2 点亮与开源驱动开发 | Stage 3-4 消费级硬件适配 |
| Builder CLI | `open-base-info`、`ohos-plan --dry-run` | `validate-device`、`byof-plan --dry-run` |

## 共享南向契约（`southbound-oss`）

| 契约面 | `ohos-oss`（路线 A） | `hmos-donor`（路线 B） |
| :--- | :--- | :--- |
| `HDI / VDI` | 原生 VDI + Mesa（零 Sidecar） | 同套 VDI + 可选 Sidecar / GPU 桥接 |
| `fstab` 保护 | `ro,norecovery`；`local_partitions: []` | `ro,norecovery`；`/vendor` `MS_RDONLY` |
| `init` 两阶段引导 | `stage1-init` -> `switch_root /usr` | 同套两阶段切根 |
| `SELinux` | Day-0 `Enforcing=1`、`neverallow == 0` | Day-0 或两阶段 `Enforcing=1` |
| `system_patch_mode` | `bind-mount` 或纯开源 EROFS | 优先 `bind-mount`，按需回退 `repack` |
| `unpacker` | 仅 `native`（禁 `haucet`） | `native` 或用户自装 `haucet-readonly` |
| `container_backend` | `none` / `waydroid-lepton-oss` | `donor-android-container` 或开源槽位 |

- **外部只读拆包声明**：启用 `unpacker: "haucet-readonly"` 时，由用户在仓外自装 [`ljlVink/haucet`][haucet]（`GPL-3.0-only`）并以子进程仅调只读子命令；PaeoniaOS 不内嵌也不分发 `haucet`。
- **纯开源切换判据（`>= 2/3`）**：满足以下至少 2 项时主力研发切换至路线 A：① 开源兼容层稳定运行日常应用；② 开源 `window_scene_board` 与系统应用达到社区可持续维护水平；③ 本地 BYOF 不再可持续或开源栈体验追平。

## 离线规划命令

> [!NOTE]
> `PaeoniaOS/builder` 的 `ohos-plan` 与 `byof-plan` 当前为**离线干跑清单规划器**（默认 `--dry-run`），只校验 `device.yaml` 并打印 5 步规划，不执行实际固件拆包或镜像构建。完整参数见 [Builder 工具链](/zh/tools/builder)。

```bash
# 路线 A（纯开源）规格查询与干跑计划
paeonia-builder open-base-info --arch arm64
paeonia-builder ohos-plan --arch arm64 --dry-run --json

# 路线 B（本地 BYOF）清单校验与 5 步干跑计划（在 PaeoniaOS/devices 根目录运行）
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml --json
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run --json
```

**五步离线合成规划**：`verify_local_byof_inputs` -> `verify_gki_kernel_and_dtbo` -> `compile_core_and_bsp` -> `pack_erofs_and_selinux`（统一 16 核 EROFS）-> `emit_non_destructive_slot_plan`。

[haucet]: https://github.com/ljlVink/haucet
