---
title: Xiaomi 15S Pro (dijun)
description: Hardware and driver status matrix, protected partitions, companion open-silicon repos, and local validation commands for Xiaomi 15S Pro (dijun / Xiaomi XRING O1).
---

# Xiaomi 15S Pro (`dijun`)

Reference **Stage 3 (`Alpha 1`)** target on **Xiaomi XRING O1**, tracking the **Linux 6.18 LTS** kernel baseline (`device.yaml`: `6.18.67-4k`, `KMI_GENERATION=6`, `O1_Xhee2KVM`, pure-memory `rust_binder.ko`, stock `6.18.32` compatible) with **Day-0 `SELinux Enforcing=1`** (`t=0.0s`, `neverallow == 0`) verified on hardware. Primary `1440x3200` LTPO `1-120Hz` + `1Hz` GRAM AOD, `Immortalis-G925` / Mesa `PanVK`, `VC9000D/E`, `USB 3.2 Gen 2 (10Gbps)`, 5G NR RIL, and 90W charging work; `DP-1` Alt-Mode is currently `Partial` (see [Security, SELinux & Standby](/architecture/security-and-power)).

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
    { label: 'Kernel Baseline', value: 'Linux 6.18 LTS (device.yaml: 6.18.67-4k)' },
    { label: 'Display & DP', value: '1440x3200 LTPO 1-120Hz, 1Hz AOD (DP-1 Partial)' },
    { label: 'GPU Engines', value: 'Immortalis-G925 MC16 + Mesa PanVK' },
    { label: 'Video & USB', value: 'VC9000D/E + USB 3.2 Gen 2 (10Gbps)' },
    { label: 'SELinux Status', value: 'Day-0 Enforcing=1 Verified' }
  ]"
  :links="[
    { label: 'device.yaml', href: 'https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml' },
    { label: 'xiaomi-xring-o1-bsp', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp' },
    { label: 'xiaomi-xring-o1-kernel', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel' },
    { label: 'Upstream HARDWARE.md', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.md' }
  ]"
/>

## Hardware & Driver Status Matrix

Mirrors [`profiles/xiaomi/dijun/HARDWARE.md`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.md), paired with the Linux 6.18 DeviceTree ([`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree)) and overlays in [`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel).

| Subsystem | Component | Key DT Compatible | Status | Summary |
| :--- | :--- | :--- | :--- | :--- |
| SoC | CPU / L3 / DDR DVFS | `xring,xr-cpufreq`, `xring,l3_devfreq`, `xring,ddr_devfreq` | <StageBadge type="working" /> | Linux 6.18 LTS (`KMI_GENERATION=6`, `rust_binder.ko`) boots with all clusters scaling |
| SoC | UFS Storage | `xring,ufs` | <StageBadge type="working" /> | Dynamic `super` + `8/8` modem/calibration partitions mounted `ro,norecovery` |
| SoC | PMIC, Power Key, RTC | `xring,pmic-regulator`, `xring,pmic-pwrkey`, `xring,pmic-rtc` | <StageBadge type="working" /> | Regulators, power key, and RTC working |
| SoC | Watchdog & Buses | `snps,dw-wdt`, `xring,dw-apb-uart`, `xring,pinctrl` | <StageBadge type="working" /> | Watchdog, UART/SPI/I2C, and GPIO pinctrl working |
| Display | DPU KMS | `xring,dpu-kms`, `xring,dpu-cmdlist`, `xring,dpu-wb` | <StageBadge type="working" /> | DRM/KMS atomic composition across 8 hardware planes |
| Display | Primary Panel | `xring,dsi-ctrl`, `xring,dsi-display`, `wp,wp_panel` | <StageBadge type="working" /> | `1440x3200` LTPO `1-120Hz` and `1Hz` GRAM AOD verified |
| Display | DP Alt-Mode | `xring,dp-display` | <StageBadge type="partial" /> | `drm_dp_dpcd_read_link_status` fix merged in [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) |
| GPU & Media | GPU (`G925 MC16`) | `arm,mali-midgard`, `xring,gpufreq` | <StageBadge type="working" /> | `TPIDR_EL0` GPU cross-ABI bridge + Mesa `PanVK` fallback |
| GPU & Media | Video (`VC9000D/E`) | `xring,vpu-dec`, `xring,vpu-enc` | <StageBadge type="working" /> | AVC/HEVC/VP9/AV1 decode & 10-bit `P010` 4K60 encode (`DMA-BUF`) |
| GPU & Media | 6-Core NPU | `xring,npu_freq`, `xring,hpc` | <StageBadge type="working" /> | Cross-namespace NPU RPC bridge working |
| Camera | Multi-Camera ISP | `xring,cam-device-manager`, `xring,csi-phy`, `xring,cam-sensor` | <StageBadge type="working" /> | Multi-lens photo & 10-bit `P010` 4K60 video working |
| Camera | Laser ToF | `xring,stmvl53l8` | <StageBadge type="working" /> | ToF ranging working |
| Audio | Audio DSP & Card | `xring,xr-asoc-snd`, `xring,xr-pcm-dsp` | <StageBadge type="working" /> | Speaker, earpiece, Bluetooth, and USB audio working |
| Audio | Dual Speaker Amps | `cirrus,cs35l43`, `cirrus,cs35l45` | <StageBadge type="working" /> | Stereo output with hardware DSP protection |
| Audio | USB Audio Offload | `xring,xr-audio-usb` | <StageBadge type="working" /> | USB-C DAC & headset audio working |
| Audio | Linear Haptics | `cirrus,cs40l26a`, `xring,xr-haptic` | <StageBadge type="working" /> | System haptic feedback working |
| Comms | Wi-Fi / BT (`MT6639`) | `xring,f1-connv3`, `xring,f1-wifi` | <StageBadge type="working" /> | 6GHz `320MHz`, SoftAP, BT audio; research in [`mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) |
| Comms | 5G Modem (`T800`) | `xring,dw-pcie0`, `xring,dw-pcie1`, `xr,pcie-rawchan` | <StageBadge type="working" /> | 5G NR data, VoLTE calls, and SMS/MMS working |
| Comms | GNSS | `xring,f1-connv3` (GNSS) | <StageBadge type="partial" /> | Native bridge & ephemeris online; cold-boot whitelist sync in progress |
| Input & Bio | Touchscreen | `xiaomi-touch-dijun`, `xring,touch_boost` | <StageBadge type="working" /> | Multi-touch input and touch boost working |
| Input & Bio | Fingerprint & TEE | `xring,xrse`, `xsee` (Goodix) | <StageBadge type="working" /> | Enrollment & lockscreen unlock verified (`Fail-Closed`) |
| Input & Bio | SensorHub | `synaptics,sensorhub` | <StageBadge type="partial" /> | ALS & orientation online; remaining SCP sub-sensors in progress |
| Input & Bio | NFC & eSE | `nxp,sn-nci` | <StageBadge type="working" /> | NFC reader/writer working (`Fail-Closed`) |
| Input & Bio | UWB | `nxp,sr200` | <StageBadge type="working" /> | Kernel node and userland service ready |
| Input & Bio | IR Blaster | `ir-spi` | <StageBadge type="partial" /> | Kernel SPI IR node ready; cold-boot autostart in progress |
| USB & Power | USB 3.2 & Type-C | `xring,o1,usb`, `xring,snps,dwc3`, `usb-repeater,PTN3222` | <StageBadge type="working" /> | USB 3.2 Gen 2 (10Gbps), `hdc`, and OTG working |
| USB & Power | Charging & Gauge | `mca,protocol_pd`, `mca,quick_wireless`, `ti,bq27z561_master` | <StageBadge type="working" /> | 90W `PD_PPS`, 50W wireless, 10W reverse, `80%` bypass |
| Security | SELinux | Linux Security Module (`SELinux`) | <StageBadge type="working" /> | Verified Day-0 `Enforcing=1` (`neverallow == 0`, `REQUIRE_HW_TEE=1`) |
| Security | Hardware KVM | `xring,xhee-xrvm` | <StageBadge type="unsupported" /> | Retail EL2 hypervisor (`xhee`) occupies EL2; `/dev/kvm` unavailable |

## Known Limitations & Troubleshooting

- Remaining `Partial` items are Type-C `DP-1` Alt-Mode (fix merged in [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules)), GNSS cold-boot location whitelist sync, SCP SensorHub sub-sensor catalog recovery, and `ir-spi` cold-boot service autostart.
- Retail `xhee` occupies EL2, so `/dev/kvm` is unavailable (`Unsupported`).
- Use the small-partitions-first order and `reboot bootloader` barrier in [Flashing & Anti-Brick Guide](/ops/), collect redacted logs via [Sideload & Diagnostic Logs](/ops/sideload-and-logs), and check milestone caveats in [Public Known Issues & FAQ](/ops/known-issues).

## Protected Partitions, Dual-Slot Flash Barrier & Local BYOF Inputs

Declared in [`devices/xiaomi/dijun/device.yaml`](https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml):

- Read-only (`ro,norecovery`) modem and calibration partitions: `persist`, `modem_a`, `modem_b`, `nvram`, `nvdata`, `nvcfg`, `protect1`, `protect2`.
- Keep stock low-level bootchain partitions untouched: `xloader_{a,b}`, `bl2_{a,b}`, `uefi_{a,b}`, `tee_{a,b}`, and physical `gpt`. Never run `flash_all_lock` or re-lock an active ported slot so fastboot rollback remains available.
- Dual-slot flash sequence: check `fastboot getvar product` twice (`dijun`), flash small target-slot boot partitions first (`boot_b`, `init_boot_b`, `vendor_boot_b`, `dtbo_b`, `recovery_b`, `vbmeta`), stream sparse `super` last, run `fastboot reboot-bootloader` immediately to flush UFS writes, and verify `getvar product` twice again before `set_active` and `reboot`. Do not overwrite `boot_logo_{a,b}` across both slots.
- Local user-owned BYOF inputs (**Route B (Local BYOF)**, extracted on the owner's machine and never uploaded to Git): `vendor_a`, `odm_a`, `vendor_boot_a`, `dtbo_a`.

## XRING O1 Open-Source Companion Repositories

Outside the two organizations (`PaeoniaOS` and `PaeoniaOS-Devices`), `@Hi-Jiajun` maintains OS-neutral companion repositories with zero OEM binaries (see [Open-Silicon K/U/F Replacement Tracks](/architecture/open-silicon-tracks)):

| Track | Repository | License | Scope |
| :--- | :--- | :--- | :--- |
| Kernel (`K`) | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | Linux 6.18 modules, zero-KMI-drift LTS patches, and KUnit / host verification gates |
| Userspace (`U`) | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `MIT` (`modem-gpl2/`: `GPL-2.0-only`) | Independent VPU, NPU, battery, camera CDI, and IPC-isolated `modem-gpl2` drivers |
| Firmware (`F`) | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | Open-source firmware validators and coprocessor tools (`cirrus-csdsp`, `vdsp-xrp`, `isp-overlay`) |
| DeviceTree (`DT`) | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only` (`MIT` tools) | Pure-text Linux DeviceTree (`base.dts` + 8 `dtbo/*.dts`) and KMI `.symvers` |
| Wireless | [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `GPL-3.0` | Cross-device `MT6639` Wi-Fi 7 / 6GHz `320MHz` EHT hotspot and LE Audio research |

## Local Validation & Kernel Overlay Build

> [!NOTE]
> `paeonia-builder` lives in [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder), while [`devices/xiaomi/dijun/device.yaml`](https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml) lives in [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices). Install `builder` into a Python `venv` first, then run manifest commands from the `PaeoniaOS/devices` root directory. Note that `byof-plan` is an **offline dry-run manifest planner** (it prints a 5-step plan referencing the `6.18.21-os4.0.5.0` DTBO target in `device.yaml` and does not unpack firmware or build images).

::: code-group

```bash [Manifest Check]
# 1. Install paeonia-builder into an isolated venv
git clone https://github.com/PaeoniaOS/builder.git
git clone https://github.com/PaeoniaOS/devices.git
python3 -m venv .venv && source .venv/bin/activate
pip install -e ./builder

# 2. Switch to PaeoniaOS/devices root and run offline validation + dry-run plan
cd devices
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
```

```bash [BSP Check]
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp.git
cd xiaomi-xring-o1-bsp

# Reads UNIOHOS_LLVM_ROOT / UNIOHOS_LLVM_BIN, UNIOHOS_MUSL_INC / OHOS_SYSROOT,
# PAEONIA_WORKSPACE (UNIOHOS_WORKSPACE fallback), PAEONIA_CORE_DIR (UNIOHOS_CORE_DIR fallback)
make check
```

```bash [Build DTBO]
# Requires device-tree-compiler (dtc)
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel.git
cd xiaomi-xring-o1-kernel
git clone https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree.git .devicetree
git clone https://github.com/PaeoniaOS/gki-sdk.git .gki-sdk

make overlays
make dtboimg-hmos
make verify
```

```bash [HDR Plugin]
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin/plugins/cb1-hdr
make SINK=xring-o1 all test test-sanitizers
```

:::
