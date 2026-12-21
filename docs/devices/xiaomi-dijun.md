---
title: Xiaomi 15S Pro (dijun)
description: Hardware and driver status matrix, protected partitions, and local validation commands for Xiaomi 15S Pro (dijun / Xiaomi XRING O1).
---

# Xiaomi 15S Pro (`dijun`)

Reference **Stage 3 (`Alpha 1`)** HarmonyOS / OpenHarmony porting target powered by **Xiaomi XRING O1**, running **Linux 6.18.67-4k LTS** (`KMI_GENERATION=6`, `O1_Xhee2KVM`, pure-memory `rust_binder.ko`, `CONFIG_SND_VERBOSE_PROCFS`; stock `6.18.32` compatible). Core working capabilities include `1440x3200` LTPO `1-120Hz` display with **`1Hz` GRAM AOD**, dual-engine `Immortalis-G925` / Mesa `PanVK` graphics, `VC9000D/E` video codec, `USB 3.2 Gen 2 (10Gbps)`, 5G NR RIL, and 90W charging; `DP-1` is `Partial` pending retest. On `dijun`, **Day-0 `SELinux Enforcing=1`** (`t=0.0s`, `neverallow == 0`) is already verified on hardware; see [Security, SELinux & Standby](/architecture/security-and-power).

<DeviceHeader
  model="Xiaomi 15S Pro"
  codename="dijun"
  vendor="Xiaomi"
  soc="Xiaomi XRING O1 (2x Cortex-X925 + 4x A725 + 2x A725 + 2x A520)"
  form-factor="phone"
  arch="arm64"
  stage="stage-3"
  :specs="[
    { label: 'Model Number', value: '25042PN24C' },
    { label: 'Kernel Baseline', value: 'Linux 6.18.67-4k LTS' },
    { label: 'Display & DP', value: '1440x3200 LTPO 1-120Hz, 1Hz AOD (DP-1 Partial)' },
    { label: 'GPU Engines', value: 'Immortalis-G925 MC16 + Mesa PanVK' },
    { label: 'Video & USB', value: 'VC9000D/E + USB 3.2 Gen 2 (10Gbps)' },
    { label: 'SELinux Status', value: 'Day-0 Enforcing=1 Verified' }
  ]"
  :links="[
    { label: 'Device Manifest', href: 'https://github.com/PaeoniaOS/devices/tree/main/devices/xiaomi/dijun' },
    { label: 'xiaomi-xring-o1-bsp', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp' },
    { label: 'xiaomi-xring-o1-kernel', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel' },
    { label: 'Upstream HARDWARE.md', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.md' }
  ]"
/>

## 1. Hardware & Driver Status Matrix

Synchronized with [`profiles/xiaomi/dijun/HARDWARE.md`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.md) and grouped by the Linux 6.18 DeviceTree (`Hi-Jiajun/xiaomi-dijun-devicetree` + OpenHarmony / HarmonyOS incremental overlays in `xiaomi-xring-o1-kernel`).

| Subsystem | Hardware Component | DeviceTree Compatible / Node | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **SoC & Core** | CPU / L3 / DDR DVFS | `XiaoMi,Xring_o1-o2s-phone`, `xring,xr-cpufreq`, `xring,l3_devfreq`, `xring,ddr_devfreq` | <StageBadge type="working" /> | Linux `6.18.67-4k` LTS (`KMI_GENERATION=6`, `O1_Xhee2KVM`, `rust_binder.ko`, `CONFIG_SND_VERBOSE_PROCFS`; stock `6.18.32` compatible) boots with full cluster DVFS |
| **SoC & Core** | UFS Storage Controller | `xring,ufs` | <StageBadge type="working" /> | Dynamic `super` + `8/8` modem/calibration partitions mounted `ro,norecovery` |
| **SoC & Core** | PMIC, Power Key & RTC | `xring,pmic-regulator`, `xring,pmic-pwrkey`, `xring,pmic-rtc` | <StageBadge type="working" /> | Regulators, power key, and RTC operational |
| **SoC & Core** | Watchdog, Buses & Pinctrl | `snps,dw-wdt`, `xring,adsp-wdt`, `xring,dw-apb-uart`, `xring,dw-apb-ssi`, `xring,pinctrl` | <StageBadge type="working" /> | Watchdog closure, UART/SPI/I2C, and GPIO pinctrl working |
| **Display & Video** | Display Processor (DPU KMS) | `xring,dpu-kms`, `xring,dpu-cmdlist`, `xring,dpu-wb` | <StageBadge type="working" /> | DRM/KMS Atomic composition across 8 hardware planes |
| **Display & Video** | Primary Panel (MIPI DSI LTPO) | `xring,dsi-ctrl`, `xring,dsi-phy`, `xring,dsi-display`, `wp,wp_panel` | <StageBadge type="working" /> | `1440x3200` LTPO `1-120Hz` and hardware `1Hz` GRAM AOD lit and verified |
| **Display & Video** | External Video (DP Alt-Mode) | `xring,dp-display` | <StageBadge type="partial" /> | `drm_dp_dpcd_read_link_status` regression observed on `Linux 6.18.67-4k`; fix merged in `Hi-Jiajun/xiaomi-xring-o1-kernel-modules`, pending next joint on-device retest |
| **GPU, Media & NPU** | GPU (`Immortalis-G925 MC16`) | `arm,mali-midgard`, `xring,gpufreq` | <StageBadge type="working" /> | In-process `TPIDR_EL0` EGL/GLES/Vulkan bridge + open-source Mesa `PanVK` fallback |
| **GPU, Media & NPU** | Video Codec (`VC9000D/E`) | `xring,vpu-dec`, `xring,vpu-enc` | <StageBadge type="working" /> | Hardware AVC/HEVC/VP9/AV1 decode & 10-bit `P010` 4K60 encode via zero-copy `DMA-BUF` |
| **GPU, Media & NPU** | 6-Core NPU | `xring,npu_freq`, `xring,npu_dym`, `xring,hpc` | <StageBadge type="working" /> | Cross-namespace NPU RPC bridge operational |
| **Camera ISP** | Multi-Camera ISP & Flash | `xring,cam-device-manager`, `xring,csi-phy`, `xring,cam-sensor`, `xring,cam-i2c-flash`, `xring,cam-remote-proc` | <StageBadge type="working" /> | Multi-lens photo & 10-bit `P010` 4K60 video working |
| **Camera ISP** | Laser Focus ToF | `xring,stmvl53l8` | <StageBadge type="working" /> | ToF ranging operational |
| **Audio & Haptics** | Audio DSP & Sound Card | `xring,xr-asoc-snd`, `xring,xr-pcm-dsp`, `xring,xr-voip-dsp` | <StageBadge type="working" /> | Speaker, earpiece, Bluetooth audio, and USB audio routing working |
| **Audio & Haptics** | Dual Speaker Amplifiers | `cirrus,cs35l43`, `cirrus,cs35l45` | <StageBadge type="working" /> | Stereo dual-speaker output with hardware DSP protection |
| **Audio & Haptics** | USB Audio Offload | `xring,xr-audio-usb` | <StageBadge type="working" /> | USB-C DAC & headset audio working |
| **Audio & Haptics** | Linear Haptics Motor | `cirrus,cs40l26a`, `xring,xr-haptic` | <StageBadge type="working" /> | System haptic feedback working |
| **Connectivity & GNSS** | Wi-Fi & Bluetooth (`MT6639`) | `xring,f1-connv3`, `xring,f1-wifi` | <StageBadge type="working" /> | Wi-Fi 6GHz `320MHz`, SoftAP hotspot, and high-bitrate BT audio working |
| **Connectivity & GNSS** | Cellular 5G Modem (`T800` PCIe) | `xring,dw-pcie0`, `xring,dw-pcie1`, `xr,pcie-rawchan` | <StageBadge type="working" /> | 5G NR data, VoLTE calls, and SMS/MMS working |
| **Connectivity & GNSS** | GNSS Satellite Positioning | `xring,f1-connv3` (GNSS sub-channel) | <StageBadge type="partial" /> | Native GNSS bridge & ephemeris channel online; cold-boot location settings whitelist sync in progress |
| **Touch, Bio & Sensors** | Touchscreen & Touch Boost | `xiaomi-touch-dijun`, `xring,touch_boost` | <StageBadge type="working" /> | Multi-touch input and touch boost operational |
| **Touch, Bio & Sensors** | Ultrasonic Fingerprint & TEE | `xring,xrse`, `xsee` (Goodix ultrasonic) | <StageBadge type="working" /> | Enrollment & lockscreen unlock verified (`Fail-Closed`) |
| **Touch, Bio & Sensors** | SensorHub (ALS/IMU/Baro/Mag/SAR) | `synaptics,sensorhub` (`sensorhub,als`, `amg`, `bar`, `mag`, `flicker`, `sar`) | <StageBadge type="partial" /> | Basic ALS & orientation fallback online; full SCP sub-sensor catalog recovery in progress |
| **Touch, Bio & Sensors** | NFC & Embedded Secure Element | `nxp,sn-nci` | <StageBadge type="working" /> | NFC reader/writer working (`Fail-Closed` hardware path) |
| **Touch, Bio & Sensors** | Ultra-Wideband (UWB) | `nxp,sr200` | <StageBadge type="working" /> | Kernel node and userland service ready |
| **Touch, Bio & Sensors** | Infrared Blaster (IR) | `ir-spi` | <StageBadge type="partial" /> | Kernel SPI IR driver node ready; cold-boot service autostart in progress |
| **USB Type-C & Power** | USB 3.2 Controller & Type-C PHY | `xring,o1,usb`, `xring,snps,dwc3`, `xring,o1,usb-combophy`, `usb-c-connector`, `usb-repeater,PTN3222` | <StageBadge type="working" /> | USB 3.2 Gen 2 (10Gbps), `hdc`, and OTG working (DP Alt-Mode currently Partial on 6.18.67-4k; see Display row) |
| **USB Type-C & Power** | Wired/Wireless Charging & Fuel Gauge | `mca,buckchg_jeita`, `mca,protocol_pd`, `mca,quick_wireless`, `mca,wireless_revchg`, `ti,bq27z561_master` | <StageBadge type="working" /> | 90W `PD_PPS`, 50W wireless, 10W reverse wireless, and `80%` thermal bypass working |
| **Security & Virt** | SELinux Access Control | Linux Security Module (`SELinux`) | <StageBadge type="working" /> | Verified **Day-0 `Enforcing=1`** (`t=0.0s`, `neverallow == 0`, `REQUIRE_HW_TEE=1`, `SOFTWARE_FALLBACK=0`, `Alpha 1`) |
| **Security & Virt** | Hardware Virtualization (KVM) | `xring,xhee-xrvm` | <StageBadge type="unsupported" /> | OEM EL2 hypervisor (`xhee`) occupies EL2; `/dev/kvm` unavailable |

## 2. Public Known Limitations Summary & Troubleshooting

- **Peripheral tail items (`Partial`)**: Type-C `DP-1` Alt-Mode (`drm_dp_dpcd_read_link_status` fix merged, pending joint retest on `6.18.67-4k`), GNSS cold-boot location whitelist sync, full SCP SensorHub sub-sensor catalog, and `ir-spi` service autostart.
- **Hardware boundary (`Unsupported`)**: Retail `xhee` occupies EL2, so `/dev/kvm` is unavailable.
- **Safe flashing & diagnostics**: Follow the small-partitions-first order and `reboot bootloader` barrier in [Flashing & Anti-Brick Guide](/ops/), capture redacted logs via [Sideload & Diagnostic Logs](/ops/sideload-and-logs), and check milestone caveats in [Public Known Issues & FAQ](/ops/known-issues).

## 3. Protected Partitions, Dual-Slot Flash Barrier & Local BYOF Inputs

Declared in [`devices/xiaomi/dijun/device.yaml`](https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml):

- **Critical Read-Only (`ro,norecovery`) Partitions**: `persist`, `modem_a`, `modem_b`, `nvram`, `nvdata`, `nvcfg`, `protect1`, `protect2`.
- **Untouched Low-Level Bootchain (Never Modify / Keep Stock)**: `xloader_{a,b}`, `bl2_{a,b}`, `uefi_{a,b}`, `tee_{a,b}`, and physical `gpt`. Do not re-lock an active open-source bootloader slot (`flash_all_lock` stays forbidden) so fastboot rollback remains intact.
- **Dual-Slot Safe Flashing & UEFI Barrier**: First verify `fastboot getvar product` twice (`dijun`), flash small physical target-slot boot partitions first (`boot_b`, `init_boot_b`, `vendor_boot_b`, `dtbo_b`, `recovery_b`, `vbmeta`), stream the large `super` sparse image last, then immediately force `fastboot reboot-bootloader` to flush UFS writes and re-verify `getvar product` twice before `set_active` and `reboot`. Never modify `boot_logo_{a,b}` blindly across both slots.
- **Local User-Owned BYOF Inputs (Approach B)**: `vendor_a`, `odm_a`, `vendor_boot_a`, `dtbo_a` (extracted locally on the device owner's computer; never uploaded to Git).

## 4. XRING O1 Open-Source K/U/F Companion Track

In parallel with the [`PaeoniaOS`](https://github.com/PaeoniaOS) / [`PaeoniaOS-Devices`](https://github.com/PaeoniaOS-Devices) repositories, `@Hi-Jiajun` publishes an independent open-source silicon stack with zero proprietary OEM binaries and OS-neutral interfaces (the three K/U/F repositories are at `v0.1.0`, and the independent DeviceTree repository is at `v0.2.0`; see [Open-Silicon K/U/F Replacement Tracks](/architecture/open-silicon-tracks)):

| Track | Repository | License | Scope & Objective Status |
| :--- | :--- | :--- | :--- |
| **Kernel (`K`, `v0.1.0`)** | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | Pure-source Linux 6.18 kernel modules, zero-KMI-drift `6.18.32-4k` / `6.18.67-4k` LTS patches, sibling recovered modules, and KUnit / L1-L3 verification gates (incl. `dp_link_status_618`, `r8r8_lane_e`, `wave_h1b_hw_native`). |
| **Userspace (`U`, `v0.1.0`)** | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `Apache-2.0 OR MIT` (`modem-gpl2/` isolated `GPL-2.0-only`) | Independent drivers: `open-batterysecret`, `vpu-stateless` (`xring-vpu-vcmd-ctl`), `npu-nnrt`, `npu-timvx-aot`, `camera-cdi` (`libxrisp_cdi` / `xrisp-raw-ctl` independent 14-bit/RAW10 exploration tool without replacing stock camera service), and IPC-isolated `modem-gpl2`. |
| **Firmware (`F`, `v0.1.0`)** | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | Open-source firmware tooling, safety validators, and coprocessor scripts (`cirrus-csdsp`, `vdsp-xrp`, `isp-overlay`; zero vendor binaries). |
| **DeviceTree (`DT`, `v0.2.0`)** | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only` (`MIT` build tools) | Pure-text Linux DeviceTree (`base.dts` + 8 `dtbo/*.dts`), `dt-bindings/xring/`, KMI `.symvers`, and custom kernel stack across HyperOS 2/3/4. |

## 5. Local Validation & Kernel Overlay Build

::: code-group

```bash [Validate Manifest & BYOF Plan]
# Inside PaeoniaOS/devices + PaeoniaOS/builder
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
```

```bash [BSP Host Verification]
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp.git
cd xiaomi-xring-o1-bsp

# Build scripts read UNIOHOS_LLVM_ROOT / UNIOHOS_LLVM_BIN, UNIOHOS_MUSL_INC / OHOS_SYSROOT;
# workspace path reads PAEONIA_WORKSPACE (UNIOHOS_WORKSPACE fallback) and PAEONIA_CORE_DIR (UNIOHOS_CORE_DIR fallback)
make check
```

```bash [Build & Verify XRING O1 Kernel Overlays]
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel.git
cd xiaomi-xring-o1-kernel
git clone https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree.git .devicetree
git clone https://github.com/PaeoniaOS/gki-sdk.git .gki-sdk

make overlays
make dtboimg-hmos
make verify

# Optional full kernel / out-of-tree .ko build helpers (with local AOSP 6.18 tree):
# scripts/build-kernel.sh --source <aosp-6.18-dir> --out <out-dir> --profile hmos-opt4 --apply-patches
# scripts/build-extmod.sh --kernel-src <aosp-6.18-dir> --mod-src kmod/dijun_hmos_vip_bridge --out <out-dir> --profile hmos-opt4
```

```bash [Optional Dynamic HDR Plugin (cb1-hdr)]
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin/plugins/cb1-hdr
make SINK=xring-o1 all test test-sanitizers
```

:::
