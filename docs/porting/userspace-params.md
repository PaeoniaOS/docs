---
title: Userspace .para & Donor Configuration Porting
description: Cross-device specification for HarmonyOS 7.0 .para load precedence, device identity, display geometry scaling, non-native GPU backend disabling, donor feature pruning, and ueventd cross-partition constraints.
---

# Userspace `.para` & Donor Configuration Porting

This page specifies HarmonyOS 7.0 userspace `.para` parameter and donor configuration porting requirements after kernel boot and handoff to Stage-2 `init`. It covers `.para` partition load precedence, device identity and system Settings integration, display geometry conversion, non-native GPU backend disabling, donor feature pruning, and cross-partition `ueventd` constraints. All parameter behaviors and constraints documented below are confirmed from live device boot logs and system bytecode analysis, with per-section on-device verification commands. For kernel drivers and subsystem HAL bindings, see [Cross-Device Subsystem Porting](/porting/subsystems).

## 1. `.para` Load Precedence & First-Writer-Wins (`error:107`)

### Partition Load Order & `LOAD_PARAM_ONLY_ADD` Semantics

Unlike the last-writer-wins semantics common in Android `build.prop` overlays, HarmonyOS Stage-2 `init` loads userspace parameter files primarily under **first-writer-wins** precedence. Placing overrides under `/vendor/etc/param/` or naming a file `zz_override.para` allows earlier partitions or filenames to preempt the key, leaving the original value intact without aborting boot.

During Stage-2 startup, `init` calls `InitLoadParamFiles()` across partitions in a fixed priority order:

1. `/system/etc/param/ohos_const/*.para` (`LOAD_PARAM_NORMAL` — highest priority; locks core read-only constants)
2. `/sys_prod/variant/...` (`LOAD_PARAM_ONLY_ADD`)
3. `/chip_prod/etc/param/*.para` (`LOAD_PARAM_ONLY_ADD`)
4. `/sys_prod/etc/param/*.para` (`LOAD_PARAM_ONLY_ADD`)
5. `/chipset/etc/param/*.para` (`/chipset` symlinks to `/vendor`, `LOAD_PARAM_ONLY_ADD`)
6. `/system/etc/param/*.para` (lowest-priority fallback defaults)

<div class="paeonia-diagram-wrap">
  <img src="/porting/userspace-para-priority-light.svg" alt="HarmonyOS .para partition load order, LC_ALL=C byte sort, and parameter_contexts access gate" class="vp-diagram-light" />
  <img src="/porting/userspace-para-priority-dark.svg" alt="HarmonyOS .para partition load order, LC_ALL=C byte sort, and parameter_contexts access gate" class="vp-diagram-dark" />
</div>

Two core loading constraints govern key resolution:

- **`LOAD_PARAM_ONLY_ADD` enforces first-writer-wins**: Once a key is written to the parameter workspace by an earlier partition or file, any subsequent write to the same key returns `PARAM_CODE_READ_ONLY` (error code `107`) and is silently skipped.
- **Same-directory files load in strict `LC_ALL=C` ASCII byte order**: Inside `/sys_prod/etc/param/`, load order proceeds as `00_*.para` -> `about_device_*.para` -> `hw_defaults.para` -> `zz_*.para`. Keys placed in `zz_*.para` are preempted by earlier definitions in `hw_defaults.para`; to override donor defaults, place the key in a higher-priority partition or an earlier-sorting filename such as `00_*.para` or `about_device_*.para`.

### Variant Directory Fallback (`const.cust.devmodel`)

When `const.cust.devmodel` is not set during early boot, `baselayer.cfg` expands `${const.cust.devmodel:-factory}` and falls back to `hw_oem/factory`. Cross-device ports generally retain the `factory` fallback to isolate stock regional, carrier, and satellite variant overrides. Unless `const.cust.devmodel` explicitly targets a model subdirectory, edits under a donor's model-specific `variant/` path do not take effect.

### Custom Prefixes & `parameter_contexts` Access Control

When introducing a custom key prefix (for example `ro.boot.hwproductname`), `init` stores the key in parameter memory during boot, but application processes and shell `param get` calls fail with `errNum=106` or an SELinux AVC denial unless the prefix is mapped to a public readable context in `parameter_contexts`:

```text
# Map custom hardware product name to a public readable context
ro.boot.hwproductname    u:object_r:devinfo_public_param:s0
```

### Verification

```bash
# 1. Check for parameters preempted by higher-priority partitions (PARAM error:107)
dmesg | grep "PARAM error:107"

# 2. Verify active variant fallback and readable custom prefix key
param get const.cust.devmodel
param get ro.boot.hwproductname
```

## 2. Device Identity, "About Phone" & Third-Party Hardware Apps

### Settings "About Phone" Processor Resolution

Even when all kernel CPU cores are online and `/proc/cpuinfo` is populated, **Settings -> About Phone** may still omit the Processor entry. Bytecode analysis of `Settings.hap` confirms that system Settings **does not read `/proc/cpuinfo` or `sysfs`**; visibility and display text are controlled solely by `.para` properties:

- **Visibility gate**: `AboutDeviceUtils.isShowProcessor()` and Settings search indexing (`SearchCheckUtil.isShowProcessorSearch()`) read only `const.settings.processor_info_show`. Its default is `"false"` and it must be explicitly set to `"true"` to render the row and search entry.
- **Display string**: `AboutDeviceUtils.getDeviceCPU()` reads only `const.settings.processor_info_display`. To differentiate multiple SoC variants via `@ohos.deviceInfo.chipType`, optionally configure `const.settings.processor_info_display_bychiptype` using the `chipType1:Name1;chipType2:Name2` format.

<div class="paeonia-diagram-wrap">
  <img src="/porting/userspace-device-info-paths-light.svg" alt="Comparison between Settings About Phone .para path and third-party hardware app procfs/sysfs path" class="vp-diagram-light" />
  <img src="/porting/userspace-device-info-paths-dark.svg" alt="Comparison between Settings About Phone .para path and third-party hardware app procfs/sysfs path" class="vp-diagram-dark" />
</div>

### Device Identity Overrides & Placeholder Cleanup

Audit `/system/etc/param/ohos.para` for residual `default`, `bootloader`, or `firstapiversion=1` placeholder values, then declare the full device identity set in an early-loading `.para` file (such as `00_about_device.para` or `about_device_<codename>.para`):

```ini
# Device identity and Settings "About Phone" processor entry
const.product.manufacturer=<Vendor>
const.product.brand=<Brand>
const.product.name=<Marketing Name>
const.product.model=<Model Number>
const.software.model=<Model Number>
const.build.product=<codename>
const.product.hardwareversion=<SoC Name>
const.product.hardwareprofile=phone
const.product.bootloader.version=<SoC-BL-Version>
const.product.firstapiversion=26
const.chip.name=<SoC Name>
ro.boot.hwproductname=<codename>

# Required for Settings -> About Phone processor entry
const.settings.processor_info_show=true
const.settings.processor_info_display=<SoC Name>
```

::: warning Privacy Constraint & Reference Template
- **Do not hardcode hardware serial numbers in `.para` files**: Pass `ohos.boot.sn` dynamically during early boot from `/proc/bootconfig` or the kernel command line.
- For a public reference configuration, see [`about_device_dijun.para`][dijun-para] in `PaeoniaOS-Devices/xiaomi-xring-o1-bsp`. That template assumes the upstream donor image already sets `const.settings.processor_info_show=true`; when adapting it to another donor or board, add `const.settings.processor_info_show=true` explicitly.
:::

### Third-Party Hardware Info Applications (Live Frequency & SoC)

Third-party hardware information applications use an independent kernel and property query path:

- **Model and platform identification**: Combines `/proc/cpuinfo`, `/sys/devices/soc0/`, and the device identity `.para` properties above.
- **Live core frequency and CPU load**: Reads `/sys/devices/system/cpu/cpu*/cpufreq/{scaling_cur_freq,cpuinfo_min_freq,cpuinfo_max_freq}` and `/proc/stat` directly.

If Settings displays the processor name correctly while third-party applications report blank frequencies or `0 MHz`, isolate the fault in two steps:

1. Verify that the kernel `cpufreq` driver has registered `policy*` nodes.
2. Under SELinux Enforcing mode, inspect `dmesg` for `normal_hap` AVC denials against `sysfs` frequency nodes.

### Verification

```bash
# Verify Settings -> About Phone visibility and display properties
param get const.settings.processor_info_show
param get const.settings.processor_info_display

# Verify kernel cpufreq sysfs nodes and check for normal_hap SELinux denials
cat /sys/devices/system/cpu/cpufreq/policy*/scaling_cur_freq
dmesg | grep -E "avc:.*(cpufreq|normal_hap)"
```

## 3. Display Geometry, Corner Radius, Cutout, Rotation & Volume Alignment

### Physical Pixel (`px`) to Virtual Pixel (`vp`) Conversion

Corner radius and physical key offset parameters consumed by SystemUI and window management are specified in **virtual pixels (`vp`)**, not raw panel pixels (`px`). Supplying unscaled physical pixel values causes excessive corner clipping, status bar inset distortion, or vertical volume slider displacement beyond screen bounds.

Convert using the display density ratio `vpr = dpi / 160`:

```text
vp = physical_px / (dpi / 160)
```

For a `1440p` panel configured at `640 dpi` (`vpr = 4.0`) with a `140 px` physical corner radius:

```text
1440p / 640 dpi -> 140 px / 4.0 = 35 vp
```

Set both `const.product.device_radius=35` and `const.product.real_device_radius=35`. Apply the same `px` to `vp` conversion to `const.systemui.volume_key_top_padding` (read by `volumepanelcomponent.hsp`) based on the distance from the top panel edge to the physical volume rocker, ensuring vertical alignment between the on-screen slider and hardware keys.

<div class="paeonia-diagram-wrap">
  <img src="/porting/userspace-display-geometry-light.svg" alt="Display geometry diagram showing dpi to vp conversion, cutout SVG, corner radius, and volume slider offset" class="vp-diagram-light" />
  <img src="/porting/userspace-display-geometry-dark.svg" alt="Display geometry diagram showing dpi to vp conversion, cutout SVG, corner radius, and volume slider offset" class="vp-diagram-dark" />
</div>

### Calibrating `display_manager_config.xml` and `.para`

Edit `/sys_prod/etc/window/resources/display_manager_config.xml` to match target panel geometry:

- `<dpi>`: Logical panel DPI consistent with the `vpr` calculation.
- `<defaultDisplayCutoutPath>`: SVG contour path for the front camera cutout or notch.
- `<curvedScreenBoundary>`: Set to `0 0 0 0` on flat panels.
- `<isWaterfallAreaCompressionEnableWhenHorizontal>`: Set to `false` on flat panels.

Pair the XML definition with matching `.para` entries:

```ini
persist.systemui.hole_count=1
const.window.screen_shape=0
const.window.is_waterfall_display=false
const.product.device_radius=35
const.product.real_device_radius=35
const.systemui.volume_key_top_padding=<vp_from_top_edge>

# Type constraint: must be numeric string "1"; boolean "true" has no effect
const.window.device.compatible_landscape=1

# Keep enabled on flat panels (controls SceneBoard @ohos.curves transitions)
const.sceneboard.curve=1
```

Observe three configuration constraints when tuning display geometry:

- **Complementary rotation offsets**: When porting across phone and tablet form factors, `rotationOffset` in `display_manager_config.xml` and `phyrotation.offset` in `hw_defaults.para` are complementary. Combining both introduces a 90-degree display rotation offset.
- **`compatible_landscape` value type**: `const.window.device.compatible_landscape` evaluates only the numeric string `"1"`, not `"true"`; specifying a boolean string silently disables landscape compatibility.
- **Keep `const.sceneboard.curve=1` enabled**: This property selects SceneBoard transition animation curves (`@ohos.curves`) and is unrelated to curved-glass geometry. Retain `1` on flat displays; configure flat-panel geometry through `curvedScreenBoundary`, `const.window.screen_shape=0`, and `const.window.is_waterfall_display=false`.

### Verification

```bash
param get const.product.device_radius
param get const.systemui.volume_key_top_padding
param get const.window.device.compatible_landscape
param get const.sceneboard.curve
```

## 4. Disabling Non-Native GPU Backends & External Display Boundaries

### Disabling Proprietary GPU Rendering & Blur Pipelines

Stock donor images enable vendor-specific GPU rendering backends and hardware blur pipelines (Maleoon, HPAE, HVE, HPS, and hardware rounded-corner composition RCD). Retaining these flags on non-native GPUs — including open-source Mesa drivers (`PanVK`, `Turnip`, `Freedreno`, `Zink`) or generic Mali and Adreno drivers — causes black screens, rendering corruption, or continuous `render_service` error logs.

Explicitly disable the proprietary rendering and blur pipelines in a high-priority `.para` file:

```ini
# Disable proprietary GPU backend (required on non-native / Mesa GPUs)
persist.ddgr.maleoon.backend.enable=0
persist.ddgr.maleoon.backend.allProduct=0

# Disable hardware-specific blur and offline composition pipelines
debug.graphic.hpae.blur.enabled=0
persist.sys.graphic.hve.blur.enabled=0
persist.sys.graphic.HpsBlurEnable=0
persist.sys.graphic.hpsEffectEnabled=0
rosen.graphic.hpae.blur.aae.enabled=0
rosen.hpaeoffline.enabled=0

# Disable hardware round-corner layer when unsupported by composer
persist.rosen.screenroundcornerrcd.enabled=0
```

### External Extended Display (DP Alt Mode) & Single-Screen Locking

::: danger Do not enable `const.window.support_window_pcmode_switch=true` on phone donor images
Phone donor images do not include the 2-in-1 desktop mode switching library (`libscb_mode_change_napi.z.so`). Setting `const.window.support_window_pcmode_switch=true` places SceneBoard into an incomplete desktop-mode state: the lockscreen clock shifts to the left edge, AOD rotates 90 degrees counter-clockwise, the lower portion of the PIN keypad is clipped, and `hilog` emits continuous mode-switch errors.
:::

When target hardware supports USB-C DisplayPort Alt Mode on a phone image, lock single-screen phone mode defaults and enable only external extended display support:

```ini
# Lock single-screen phone defaults to prevent incomplete 2-in-1 mode
const.window.support_window_pcmode_switch=false
persist.sceneboard.ispcmode=false
const.multiwindow.freezoom.enable=false
const.desktop.is_support_scale_with_dpi=false

# Enable external extended display support only
persist.display.expand.enabled=1
const.settings.support_expand=true
```

### Verification

```bash
param get | grep -E "maleoon|hpae|hve|HpsBlur|hpsEffect|screenroundcornerrcd|pcmode|expand"
```

## 5. Pruning Donor Feature Flags & Immutable Contract Keys

### Disabling Absent Hardware Feature Flags

Retaining donor feature flags for hardware absent on the target board exposes non-functional Settings entries and causes background daemons to poll missing device nodes. Disable all unsupported peripheral feature flags:

```ini
# No stylus digitizer
const.hiwrite.enable_stylus_settings=false

# No gaze-aware attention dimming sensor
const.display.support_attention_display_brightness=false
const.display.attention_display_brightness_default_enable=false

# No 200MP camera module
const.camera.high_res_200m=false
const.photo.editor.high_res_200m.enable=false

# No NearLink hardware
const.nearlink.enable=false

# No matching proprietary NPU runtime (preserve exact "deivce" spelling)
const.ai.nnrt_deivce=none

# Disable when hardware CodeProtect v2 decryption is unavailable
const.codeProtect2_0.support=false
persist.code_protect.version=0
```

Note the persistence behavior of `persist.code_protect.version=0`: `persist.*` properties are stored on `/data`. During dirty flashes or incremental upgrades over an existing `/data` partition, modifying read-only `.para` files alone does not overwrite cached persistent values; pair the definition with an idempotent `init` trigger (such as `on post-fs-data`) to reset the key.

### Upstream Misspelled Binary Contract Keys (Do Not Alter)

The following three parameter names are hardcoded with literal spelling errors in native `.so` libraries or HAP bytecode. **Do not correct their spelling**; altering the key name reduces binary consumer match rate to `0` and invalidates the intended configuration:

- **`cosnt.bluetooth.hd_call.enable`**: `libbt_bluetooth.z.so` queries the literal `cosnt.` prefix.
- **`const.ai.nnrt_deivce`**: System HAPs and AI services query the literal `deivce` token.
- **`const.multimedia.audio.support_hadware_audio_haptic_sync`**: `libaudio_haptic.z.so` queries the literal `hadware` token.

### Protected Compatibility Anchors

The following parameters participate directly in application ecosystem and security framework runtime validation. Do not modify them for naming uniformity unless all downstream validation impacts are verified:

| Parameter Key | Retention Rationale |
| :--- | :--- |
| `const.security.device_security_level` | Evaluated by security level and auth paths |
| `const.app_eco.hmos_intf_hash` | Validated by app ecosystem interface checks |
| Base compatibility version anchors | Modification breaks framework ABI checks |

### Verification

```bash
param get const.ai.nnrt_deivce
param get cosnt.bluetooth.hd_call.enable
param get persist.code_protect.version
```

## 6. Debug Channels, `ueventd` Permissions & Cross-Partition Conflicts

The following four cross-partition configuration conflicts are independent of individual kernel drivers or HAL bindings, yet remain non-obvious under multi-partition overlays:

| Symptom | Root Cause | Resolution |
| :--- | :--- | :--- |
| Empty `hdc list targets` | Variant sets `user_hdc.disable=true` | Override to `false` in Stage 1-2 |
| Third-party image load fails | `/vendor` sets `/dev/ashmem` `0664` | Restore mode to `0666 0 0` |
| `/vendor` `.para` ignored | `/sys_prod` preempts key (`107`) | Move to higher tier or prefix |
| Doubled storage accounting | Stock F2FS lacks `main_blkaddr` | See [Builder][t-bld] |

### 1. User-Build USB HDC Restriction

If a `user` build boots to the desktop while `hdc list targets` returns no devices on the host, inspect `/system/variant/{phone,tablet}/{base,china}/etc/param/hw_defaults.para`. Donor `user` variants commonly set:

```ini
const.usb.port.user_hdc.disable=true
```

Override this property to `false` at a higher priority during Stage 1-2 bring-up to keep USB HDC debugging active.

### 2. `/dev/ashmem` Permission Regression via `ueventd` Precedence

In contrast to `.para` first-writer-wins loading, `ueventd.config` applies **last-rule-wins** semantics across partitions. If `/vendor/etc/ueventd.config` defines `/dev/ashmem` with mode `0664` and a vendor-specific group, it overwrites the `0666 0 0` rule in `/system/etc/ueventd.config`.

This conflict does not prevent system boot and most built-in applications continue to function, while third-party applications repeatedly log `PixelMap: set ashmem name failed` and fail to load images or avatars. Verify with `ls -l /dev/ashmem` that permissions remain `crw-rw-rw-` (`0666`).

### 3. Cross-Partition Silent Shadowing (`a2dp_offload` Example)

Applying the load-order rule from Section 1, `/sys_prod/etc/param/hw_defaults.para` defines `const.bluetooth.a2dp_offload.supported=true`. Setting `const.bluetooth.a2dp_offload.supported=false` only under `/vendor/etc/param/` has no effect because `/sys_prod` loads before `/vendor`; kernel logs record `PARAM error:107`, and the Bluetooth stack continues reading `true`. Whenever a `/vendor` `.para` edit does not take effect, search `/sys_prod/etc/param/` and `/chip_prod/etc/param/` for an identical key first.

### 4. Standard Linux F2FS Storage Accounting Anomaly

Standard upstream Linux F2FS kernels do not expose the `/sys/fs/hmfs/userdata/main_blkaddr` sysfs node required by HarmonyOS `storage_daemon`, causing daemon errors or Settings storage reports roughly twice the actual usage. Refer to [Builder CLI & fs-tools][t-bld] and [`STORAGE-2X-DESIGN.md`][storage-2x] for the kernel/userspace design and regression test suite.

### Verification

```bash
# 1. Check whether the user variant disables USB HDC
param get const.usb.port.user_hdc.disable

# 2. Confirm /dev/ashmem mode is crw-rw-rw- (0666), not 0664
ls -l /dev/ashmem

# 3. Inspect shadowed /vendor keys and F2FS HMFS sysfs node state
dmesg | grep "PARAM error:107"
ls -l /sys/fs/hmfs/userdata/main_blkaddr
```

- **Next Chapter**: Continue to [Ch.07: Day-0 SELinux Enforcing & Security Closure](/porting/selinux-and-security) to bind `parameter_contexts`, enforce zero `neverallow`, and lock Day-0 `Enforcing=1`.

[dijun-para]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/common/peripherals/battery-hdi/configs/about_device_dijun.para
[t-bld]: /tools/builder
[storage-2x]: https://github.com/PaeoniaOS/builder/blob/main/fs-tools/STORAGE-2X-DESIGN.md
