---
title: 设备清单规范（device.yaml）
description: PaeoniaOS/devices 下 devices/<厂商>/<代号>/{device.yaml,capabilities.json,tier0-preload.txt} 的 JSON Schema 机器校验规范。
---

# 设备清单规范（`device.yaml`）

登记在 [`PaeoniaOS/devices`][devices-repo] 中的机型位于 `devices/<厂商>/<代号>/`，对照 [`/schemas/device.schema.json`](/schemas/device.schema.json)（JSON Schema Draft 2020-12，`schema_version: "1.0"`）校验。

## 标准目录结构

```text
devices/<厂商>/<代号>/
├── device.yaml          # 对照 device.schema.json 校验的声明式清单
├── capabilities.json    # 供 control-center 读取的硬件能力开关
├── tier0-preload.txt    # 16 核 EROFS 中建议免压的 >= 64 KiB 热库清单
├── README.md            # 英文机型简介与本地校验命令
└── README.zh-CN.md      # 简体中文伴生说明
```

## 顶层必填字段（14 项）

| 字段 | 必填子字段 | 约束 / 枚举 |
| :--- | :--- | :--- |
| `schema_version` | string | 固定常量 `"1.0"` |
| `device` | `vendor`、`model`、`codename`、`form_factor`、`arch` | `arm64`/`x86_64`；`phone`/`tablet`/`laptop`/`sbc`/`tv` |
| `soc` | `family`、`bsp_repo`、`kernel_repo` | 须指向 `PaeoniaOS-Devices/*` |
| `compatibility` | `core_min_version`、`builder_min_version` | 最低兼容语义版本号 |
| `engineering_stage` | string | `stage-0`..`stage-4` |
| `bootloader` | `ab_slots` | 布尔值；可选 `target_slot` |
| `kernel` | `version`、`branch`、`tag`、`custom_kmods` | 可选 `dtbo_target` |
| `display` | `driver`、`resolution`、`max_refresh_hz`、`dpi` | `hz >= 30`、`dpi >= 72` |
| `gpu` | `hardware`、`primary_engine`、`fallback_mesa_driver` | `panvk`/`turnip`/`freedreno`/`llvmpipe` 等 |
| `sidecar` | `enabled`、`services` | 布尔开关 + 服务列表 |
| `selinux` | `target_mode`、`zero_neverallow` | **`zero_neverallow: true` 必填** |
| `power` | `standby_cpu_budget_pct` | 上限 `<= 5.0` |
| `safety` | object | 可选 `ufs_readonly_partitions` |
| `byof_inputs` | `zero_remote_blobs`、`local_partitions` | **`zero_remote_blobs: true` 必填** |

## 一底两顶可选扩展字段

| 字段 | 允许枚举值 | 互斥约束 |
| :--- | :--- | :--- |
| `top_layer` | `ohos-oss`、`hmos-donor` | `ohos-oss` 要求零供体声明 |
| `system_patch_mode` | `bind-mount`、`repack`、`hybrid` | 优先 `bind-mount` |
| `unpacker` | `native`、`haucet-readonly` | `ohos-oss` 禁用 `haucet-readonly` |
| `unpacker_subcommands` | string 数组 | 仅限只读子命令（[注](#ext-notes)） |
| `container_backend` | `donor-android-container`、`waydroid-lepton-oss`、`none` | `ohos-oss` 禁用供体容器 |

<a id="ext-notes"></a>

- **说明**：`top_layer == "ohos-oss"` 时要求 `sidecar.enabled: false`、`sidecar.services: []`、`byof_inputs.local_partitions: []`，并禁止启用 `haucet-readonly` 或 `donor-android-container`。启用 `haucet-readonly` 时，仅允许 `online`、`unpack`、`partition-info`、`oeminfo`、`entropy` 五个只读子命令（拒绝 `repack` 与 `fastboot`）。

## 参考示例（`xiaomi/dijun`）

::: code-group

```yaml [device.yaml]
schema_version: "1.0"
device:
  vendor: "Xiaomi"
  model: "Xiaomi 15S Pro"
  codename: "dijun"
  model_number: "25042PN24C"
  form_factor: "phone"
  arch: "arm64"
soc:
  family: "xiaomi-xring-o1"
  bsp_repo: "PaeoniaOS-Devices/xiaomi-xring-o1-bsp"
  bsp_profile: "xiaomi/dijun"
  kernel_repo: "PaeoniaOS-Devices/xiaomi-xring-o1-kernel"
compatibility:
  core_min_version: "0.2.0"
  builder_min_version: "0.2.0"
engineering_stage: "stage-3"
bootloader:
  ab_slots: true
  target_slot: "b"
kernel:
  version: "6.18.67-4k"
  branch: "main"
  tag: "v0.2.0"
  custom_kmods: ["dijun_hmos_vip_bridge", "dijun_rekernel_hmos"]
display:
  driver: "xring-drm-dpu-vdi-d1p"
  resolution: "1440x3200"
  max_refresh_hz: 120
  ltpo: true
  dpi: 640
gpu:
  hardware: "Arm Immortalis-G925 MC16"
  primary_engine: "mali-hybris-g925"
  tpidr_el0_trampoline: true
  fallback_mesa_driver: "panvk"
sidecar:
  enabled: true
  bionic_api_level: 35
  services: ["vpu_vc9000_8k_omx", "npu_xring_6core_rpc"]
selinux:
  target_mode: "enforcing"
  enforcement_model: "day-0"
  zero_neverallow: true
power:
  charge_bypass_percent: 80
  standby_cpu_budget_pct: 1.0
safety:
  oled_bri_zero_guard: true
  ufs_readonly_partitions: ["persist", "modem_a", "modem_b", "nvram"]
byof_inputs:
  zero_remote_blobs: true
  local_partitions: ["vendor_a", "odm_a", "vendor_boot_a", "dtbo_a"]
```

```json [capabilities.json]
{
  "schema_version": "1.0",
  "codename": "dijun",
  "model": "Xiaomi 15S Pro",
  "soc": "xiaomi-xring-o1",
  "engineering_stage": "stage-3",
  "controls": {
    "charge_bypass_80pct": true,
    "ltpo_adaptive_refresh": [1, 10, 24, 30, 60, 90, 120],
    "smart_aod_1hz_pixel_shift": true,
    "android_container": true,
    "dual_slot_flasher": true
  }
}
```

```text [tier0-preload.txt]
/system/lib64/librender_service_base.z.so
/system/lib64/librender_service.z.so
/system/lib64/platformsdk/libace_compatible.z.so
/system/lib64/chipset-pub-sdk/libipc_single.z.so
/vendor/lib64/libdisplay_composer_vdi_impl.z.so
/vendor/lib64/libdisplay_buffer_vdi_impl.z.so
```

:::

## 本地校验命令

- **工作目录**：`PaeoniaOS/devices` 根目录（Python `venv` 中已安装 `paeonia-builder`）。

```bash
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml --json
python3 scripts/validate_registry.py --check-matrix
../.github/scripts/hygiene_gate.py --root . --profile default
```

- **预期结果**：依次输出 `VALIDATE_DEVICE=PASS`、`PAEONIA_DEVICES_REGISTRY_PASS` 与 `PAEONIA_HYGIENE_GATE=PASS`。

[devices-repo]: https://github.com/PaeoniaOS/devices
