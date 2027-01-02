---
title: Device Manifest Schema (device.yaml)
description: Machine-validated schema for devices/<vendor>/<codename>/{device.yaml,capabilities.json,tier0-preload.txt} under PaeoniaOS/devices.
---

# Device Manifest Schema (`device.yaml`)

Every registered target under [`PaeoniaOS/devices`][devices-repo] lives at `devices/<vendor>/<codename>/` and validates against [`/schemas/device.schema.json`](/schemas/device.schema.json) (JSON Schema Draft 2020-12, `schema_version: "1.0"`).

## Standard Directory Layout

```text
devices/<vendor>/<codename>/
├── device.yaml          # Validated against device.schema.json
├── capabilities.json    # Feature flags read by control-center
├── tier0-preload.txt    # Hot >= 64 KiB libraries kept uncompressed in EROFS
├── README.md            # English device summary & local check commands
└── README.zh-CN.md      # Simplified Chinese mirror
```

## Required Top-Level Keys (14)

| Key | Required Subfields | Rule / Enum |
| :--- | :--- | :--- |
| `schema_version` | string | Constant `"1.0"` |
| `device` | `vendor`, `model`, `codename`, `form_factor`, `arch` | `arm64`/`x86_64`; `phone`/`tablet`/`laptop`/`sbc`/`tv` |
| `soc` | `family`, `bsp_repo`, `kernel_repo` | Must point to `PaeoniaOS-Devices/*` |
| `compatibility` | `core_min_version`, `builder_min_version` | SemVer strings |
| `engineering_stage` | string | `stage-0`..`stage-4` |
| `bootloader` | `ab_slots` | Bool; optional `target_slot` |
| `kernel` | `version`, `branch`, `tag`, `custom_kmods` | Optional `dtbo_target` |
| `display` | `driver`, `resolution`, `max_refresh_hz`, `dpi` | `hz >= 30`, `dpi >= 72` |
| `gpu` | `hardware`, `primary_engine`, `fallback_mesa_driver` | `panvk`/`turnip`/`freedreno`/`llvmpipe` etc. |
| `sidecar` | `enabled`, `services` | Bool + string list |
| `selinux` | `target_mode`, `zero_neverallow` | **`zero_neverallow: true` mandatory** |
| `power` | `standby_cpu_budget_pct` | `<= 5.0` |
| `safety` | object | Optional `ufs_readonly_partitions` |
| `byof_inputs` | `zero_remote_blobs`, `local_partitions` | **`zero_remote_blobs: true` mandatory** |

## Optional Top-Layer Extension Keys

| Key | Allowed Values | Constraint |
| :--- | :--- | :--- |
| `top_layer` | `ohos-oss`, `hmos-donor` | `ohos-oss` requires zero donor inputs |
| `system_patch_mode` | `bind-mount`, `repack`, `hybrid` | Prefer `bind-mount` |
| `unpacker` | `native`, `haucet-readonly` | `ohos-oss` forbids `haucet-readonly` |
| `unpacker_subcommands` | string list | Read-only subcommands only ([note](#ext-notes)) |
| `container_backend` | `donor-android-container`, `waydroid-lepton-oss`, `none` | `ohos-oss` forbids donor container |

<a id="ext-notes"></a>

- **Notes**: When `top_layer == "ohos-oss"`, `sidecar.enabled` must be `false`, `sidecar.services` and `byof_inputs.local_partitions` must be `[]`, and neither `haucet-readonly` nor `donor-android-container` is allowed. Under `haucet-readonly`, allowed subcommands are restricted to `online`, `unpack`, `partition-info`, `oeminfo`, and `entropy` (`repack` and `fastboot` are rejected).

## Reference Example (`xiaomi/dijun`)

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

## Validate Locally

- **Working directory**: `PaeoniaOS/devices` root (with `paeonia-builder` installed in a Python `venv`).

```bash
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml --json
python3 scripts/validate_registry.py --check-matrix
../.github/scripts/hygiene_gate.py --root . --profile default
```

- **Expected result**: `VALIDATE_DEVICE=PASS`, `PAEONIA_DEVICES_REGISTRY_PASS`, and `PAEONIA_HYGIENE_GATE=PASS`.

[devices-repo]: https://github.com/PaeoniaOS/devices
