# Device Manifest Schema (`device.yaml`)

Every device officially registered in [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) lives under `devices/<vendor>/<codename>/` and is validated mechanically against the published JSON Schema:

- **Published Schema URL**: [`/schemas/device.schema.json`](/schemas/device.schema.json) (byte-for-byte identical to [`PaeoniaOS/builder/schemas/device.schema.json`](https://github.com/PaeoniaOS/builder/blob/main/schemas/device.schema.json))
- **Schema Draft**: JSON Schema Draft 2020-12 (`schema_version: "1.0"`)

## 1. Required Directory Layout

```text
devices/<vendor>/<codename>/
├── device.yaml          # Declarative device manifest validated against device.schema.json
├── capabilities.json    # Feature flags consumed by PaeoniaOS/core/device-parts/control-center
├── tier0-preload.txt    # Hot shared libraries kept uncompressed (>= 64 KiB hot code) in unified 16-worker EROFS
├── README.md            # English device summary & validation commands
└── README.zh-CN.md      # Simplified Chinese companion summary
```

## 2. Top-Level Fields in `device.yaml`

All 14 top-level keys below are **required** by `device.schema.json`:

| Key | Required Sub-Fields | Constraints & Meaning |
| :--- | :--- | :--- |
| `schema_version` | string | Constant `"1.0"`. |
| `device` | `vendor`, `model`, `codename`, `form_factor`, `arch` | `codename` matches `^[a-z0-9_-]+$`; `form_factor` in `phone`, `tablet`, `sbc`, `laptop`; `arch` in `arm64`, `x86_64`. Optional `model_number`. |
| `soc` | `family`, `bsp_repo`, `kernel_repo` | Points to `PaeoniaOS-Devices/<vendor>-<soc>-{bsp,kernel}`. Optional `cpu_clusters`, `bsp_profile` (e.g., `xiaomi/dijun`), and `device_overlay_repo` for sibling devices. |
| `compatibility` | `core_min_version`, `builder_min_version` | Minimum compatible versions of `PaeoniaOS/core` and `PaeoniaOS/builder`. |
| `engineering_stage` | string | One of `stage-0`, `stage-1`, `stage-2`, `stage-3`, `stage-4`. |
| `bootloader` | `ab_slots` | Boolean `ab_slots`; optional `target_slot` (`"a"` or `"b"`) and `official_unlock_required`. |
| `kernel` | `version`, `branch`, `tag`, `custom_kmods` | Kernel version string, branch/tag in `kernel_repo`, list of open-source out-of-tree modules; optional `dtbo_target` and `lz4p_ultra`. |
| `display` | `driver`, `resolution`, `max_refresh_hz`, `dpi` | `max_refresh_hz >= 30`, `dpi >= 72`; optional `ltpo` boolean and `dp_alt_mode` string. |
| `gpu` | `hardware`, `primary_engine`, `fallback_mesa_driver` | `fallback_mesa_driver` enum: `panvk`, `panfrost`, `turnip`, `freedreno`, `radv`, `anv`, `iris`, `llvmpipe`, `zink`. Optional `tpidr_el0_trampoline`. |
| `sidecar` | `enabled`, `services` | Boolean toggle, array of Sidecar service identifiers, optional `bionic_api_level`. |
| `selinux` | `target_mode`, `zero_neverallow` | `target_mode` (`enforcing`/`permissive`), **`zero_neverallow` MUST be `true`**; optional `enforcement_model` (`day-0`/`two-stage`/`permissive`) and `two_stage_boot_done`. |
| `power` | `standby_cpu_budget_pct` | Max `5.0` percent; optional `charge_bypass_percent` (`50` to `100`). |
| `safety` | *(object)* | Optional `oled_bri_zero_guard`, `untouched_bootchain_partitions`, and `ufs_readonly_partitions`. |
| `byof_inputs` | `zero_remote_blobs`, `local_partitions` | **`zero_remote_blobs` MUST be `true`**; `local_partitions` lists user-owned read-only partitions required locally (may be empty `[]` for pure Approach A). |

### Optional One-Base-Two-Tops & Light-Invasive Extension Fields (Backward-Compatible)

| Optional Key | Allowed Values (Enum) | Constraints & Mutual-Exclusion Rules |
| :--- | :--- | :--- |
| `top_layer` | `ohos-oss`, `hmos-donor` | Selects target top layer; `ohos-oss` allows zero-donor `sidecar.enabled: false` and `byof_inputs.local_partitions: []`. |
| `system_patch_mode` | `bind-mount`, `repack`, `hybrid` | `bind-mount` prefers runtime overlays without repacking `system.img`; `repack` / `hybrid` fall back to 16-worker EROFS. |
| `unpacker` | `native`, `haucet-readonly` | `top_layer == "ohos-oss"` forbids forcing `haucet-readonly`; zero GPL-3.0 binaries bundled. |
| `unpacker_subcommands` | string array | When `unpacker == "haucet-readonly"`, restricted to `online`, `unpack`, `partition-info`, `oeminfo`, `entropy` (rejects `erofs repack` and `fastboot`). |
| `container_backend` | `donor-android-container`, `waydroid-lepton-oss`, `none` | `top_layer == "ohos-oss"` forbids `donor-android-container` (only `waydroid-lepton-oss` or `none`). |

## 3. Reference Manifest Examples (`Xiaomi 15S Pro / dijun`)

::: code-group

```yaml [device.yaml (complete valid manifest)]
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
  cpu_clusters: "2x Cortex-X925 + 4x Cortex-A725 + 2x Cortex-A725 + 2x Cortex-A520"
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
  dtbo_target: "6.18.21-os4.0.5.0/dtbo/entry05_id090f0000_rev0.dts"
  lz4p_ultra: true
  custom_kmods:
    - "dijun_hmos_vip_bridge"
    - "dijun_rekernel_hmos"
    - "dijun_pps_smartfv_unlock"

display:
  driver: "xring-drm-dpu-vdi-d1p"
  resolution: "1440x3200"
  max_refresh_hz: 120
  ltpo: true
  dpi: 640
  dp_alt_mode: "4K60 (partial on 6.18.67-4k; fix merged pending retest)"

gpu:
  hardware: "Arm Immortalis-G925 MC16"
  primary_engine: "mali-hybris-g925"
  tpidr_el0_trampoline: true
  fallback_mesa_driver: "panvk"

sidecar:
  enabled: true
  bionic_api_level: 35
  services:
    - "vpu_vc9000_8k_omx"
    - "npu_xring_6core_rpc"
    - "camera_isp_hald8_color_lut"
    - "ril_mtk_t800_5g_dualsim"

selinux:
  target_mode: "enforcing"
  enforcement_model: "day-0"
  two_stage_boot_done: true
  zero_neverallow: true

power:
  charge_bypass_percent: 80
  standby_cpu_budget_pct: 1.0

safety:
  oled_bri_zero_guard: true
  untouched_bootchain_partitions:
    - "xloader_a"
    - "xloader_b"
    - "bl2_a"
    - "bl2_b"
    - "uefi_a"
    - "uefi_b"
    - "tee_a"
    - "tee_b"
    - "gpt"
  ufs_readonly_partitions:
    - "persist"
    - "modem_a"
    - "modem_b"
    - "nvram"
    - "nvdata"
    - "nvcfg"
    - "protect1"
    - "protect2"

byof_inputs:
  zero_remote_blobs: true
  local_partitions:
    - "vendor_a"
    - "odm_a"
    - "vendor_boot_a"
    - "dtbo_a"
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
    "dp_alt_mode_4k60": false,
    "dp_alt_mode_4k60_status": "partial on 6.18.67-4k (drm_dp_dpcd_read_link_status regression; fix merged pending retest)",
    "hald8_color_classic_film_lut": {
      "supported": true,
      "styles": ["natural", "vivid", "mono_natural", "mono_high_contrast", "identity_bypass"]
    },
    "android_container": true,
    "dual_slot_flasher": true,
    "npu_oss_adapter": true,
    "wifi_hal_mt6639": true,
    "euicc_lpa": true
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

> Note: `dijun` stays at `stage-3` while keeping `enforcement_model: "day-0"` verified on hardware; see [Security, SELinux & Standby](/architecture/security-and-power) for the general Stage 0-3 vs Stage 4 policy rule.

## 4. Validating Locally

```bash
# Validate a single device manifest (replace with your own devices/<vendor>/<codename>/device.yaml)
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml --json

# Validate the entire PaeoniaOS/devices registry
python3 scripts/validate_registry.py
python3 scripts/check_hygiene.py
```
