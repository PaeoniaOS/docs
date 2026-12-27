# 设备清单规范（`device.yaml`）

凡登记在 [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) 中的设备均按 `devices/<厂商>/<代号>/` 二级目录组织，并由机器对照公开 JSON Schema 执行严格校验：

- **公开 Schema 地址**：[`/schemas/device.schema.json`](/schemas/device.schema.json)（与 [`PaeoniaOS/builder/schemas/device.schema.json`](https://github.com/PaeoniaOS/builder/blob/main/schemas/device.schema.json) 逐字节完全一致）
- **Schema 标准**：JSON Schema Draft 2020-12（`schema_version: "1.0"`）

## 1. 标准目录结构

```text
devices/<厂商>/<代号>/
├── device.yaml          # 对照 device.schema.json 校验的声明式机型清单
├── capabilities.json    # 供 PaeoniaOS/core/device-parts/control-center 读取的硬件能力开关
├── tier0-preload.txt    # 统一 16 核单档 EROFS 中建议保持免压的热高频共享库清单（>= 64 KiB 热代码）
├── README.md            # 英文机型简介与本地校验命令
└── README.zh-CN.md      # 简体中文伴生说明
```

## 2. `device.yaml` 顶层字段说明

`device.schema.json` 要求以下 14 个顶层键全部必填：

| 顶层字段 | 必填子字段 | 约束条件与含义 |
| :--- | :--- | :--- |
| `schema_version` | string | 固定常量 `"1.0"`。 |
| `device` | `vendor`, `model`, `codename`, `form_factor`, `arch` | `codename` 须匹配 `^[a-z0-9_-]+$`；`form_factor` 取值 `phone` / `tablet` / `sbc` / `laptop`；`arch` 取值 `arm64` / `x86_64`；可选 `model_number`。 |
| `soc` | `family`, `bsp_repo`, `kernel_repo` | 指向 `PaeoniaOS-Devices/<厂商>-<芯片>-{bsp,kernel}`；可选 `cpu_clusters`、`bsp_profile`（如 `xiaomi/dijun`）及兄弟机型的 `device_overlay_repo`。 |
| `compatibility` | `core_min_version`, `builder_min_version` | 声明所需的 `PaeoniaOS/core` 与 `PaeoniaOS/builder` 最低兼容版本。 |
| `engineering_stage` | string | 取值范围：`stage-0`、`stage-1`、`stage-2`、`stage-3`、`stage-4`。 |
| `bootloader` | `ab_slots` | 布尔值 `ab_slots`；可选 `target_slot`（`"a"` 或 `"b"`）与 `official_unlock_required`。 |
| `kernel` | `version`, `branch`, `tag`, `custom_kmods` | 内核版本、`kernel_repo` 分支/标签与开源树外模块列表；可选 `dtbo_target` 与 `lz4p_ultra`。 |
| `display` | `driver`, `resolution`, `max_refresh_hz`, `dpi` | `max_refresh_hz >= 30`、`dpi >= 72`；可选布尔 `ltpo` 与外接视频字段 `dp_alt_mode`。 |
| `gpu` | `hardware`, `primary_engine`, `fallback_mesa_driver` | `fallback_mesa_driver` 枚举：`panvk` / `panfrost` / `turnip` / `freedreno` / `radv` / `anv` / `iris` / `llvmpipe` / `zink`；可选 `tpidr_el0_trampoline`。 |
| `sidecar` | `enabled`, `services` | 布尔开关、Sidecar 服务标识数组以及可选 `bionic_api_level`。 |
| `selinux` | `target_mode`, `zero_neverallow` | `target_mode`（`enforcing` / `permissive`），**`zero_neverallow` 必须为 `true`**；可选 `enforcement_model`（`day-0` / `two-stage` / `permissive`）与 `two_stage_boot_done`。 |
| `power` | `standby_cpu_budget_pct` | 休眠守护 CPU 预算上限不超过 `5.0`%；可选 `charge_bypass_percent`（`50` 至 `100`）。 |
| `safety` | *（对象）* | 可选 `oled_bri_zero_guard`、`untouched_bootchain_partitions` 与 `ufs_readonly_partitions`。 |
| `byof_inputs` | `zero_remote_blobs`, `local_partitions` | **`zero_remote_blobs` 必须为 `true`**；`local_partitions` 列出本地需提供的只读分区名（方式 A 纯开源可为空数组 `[]`）。 |

### 一底两顶与轻侵入可选扩展字段（向后兼容既有配方）

| 可选字段 | 允许取值（枚举） | 约束与互斥规则 |
| :--- | :--- | :--- |
| `top_layer` | `ohos-oss`、`hmos-donor` | 一底两顶目标顶层：`ohos-oss` 允许 `sidecar.enabled: false` 与 `byof_inputs.local_partitions: []` 零闭源供体声明。 |
| `system_patch_mode` | `bind-mount`、`repack`、`hybrid` | `bind-mount` 优先不重压 `system.img`；`repack` / `hybrid` 兜底走 16 核混合 EROFS。 |
| `unpacker` | `native`、`haucet-readonly` | `top_layer == "ohos-oss"` 禁止强依赖 `haucet-readonly`；启用 `haucet-readonly` 时零内嵌 GPL-3.0 二进制。 |
| `unpacker_subcommands` | string 数组 | 在 `unpacker == "haucet-readonly"` 时仅允许 `online`、`unpack`、`partition-info`、`oeminfo`、`entropy`，明确拒绝 `erofs repack` 与 `fastboot`。 |
| `container_backend` | `donor-android-container`、`waydroid-lepton-oss`、`none` | `top_layer == "ohos-oss"` 禁止使用 `donor-android-container`，仅允许 `waydroid-lepton-oss` 或 `none`。 |

## 3. 参考清单示例（小米 15S Pro / `dijun`）

::: code-group

```yaml [device.yaml（完整合法清单）]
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

> 注：`dijun` 维持 `stage-3` 并已在实机验证 `enforcement_model: "day-0"`，通用 Stage 0-3 与 Stage 4 阶段规则详见 [安全模型、SELinux 与低功耗](/zh/architecture/security-and-power)。

## 4. 本地校验命令

```bash
# 校验单个机型清单（按需替换为自己的 devices/<厂商>/<代号>/device.yaml）
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml --json

# 校验整个 PaeoniaOS/devices 注册表与卫生门禁
python3 scripts/validate_registry.py
python3 scripts/check_hygiene.py
```
