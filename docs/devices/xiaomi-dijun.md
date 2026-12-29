---
title: Xiaomi 15S Pro (dijun)
description: Hardware status summary, Asahi-style subsystem matrix, protected partitions, and local validation commands for Xiaomi 15S Pro (dijun / XRING O1).
---

# Xiaomi 15S Pro (`dijun`)

Reference **Stage 3** target on **Xiaomi XRING O1**, tracking **Linux 6.18 LTS** (`6.18.67-4k`, `KMI_GENERATION=6`, stock `6.18.32` compatible) with **Day-0 `SELinux Enforcing=1`** (`neverallow == 0`) verified on hardware.

<DeviceHeader
  model="Xiaomi 15S Pro"
  codename="dijun"
  vendor="Xiaomi"
  soc="Xiaomi XRING O1 (2x Cortex-X925 + 6x A725 + 2x A520)"
  form-factor="phone"
  arch="arm64"
  stage="stage-3"
  :specs="[
    { label: 'Model Number', value: '25042PN24C' },
    { label: 'Kernel Baseline', value: 'Linux 6.18 LTS (6.18.67-4k)' },
    { label: 'Display & DP', value: '1440x3200 LTPO 1-120Hz, 1Hz AOD (DP-1 wip)' },
    { label: 'GPU Engines', value: 'Immortalis-G925 MC16 + Mesa PanVK' },
    { label: 'Video & USB', value: 'VC9000D/E + USB 3.2 Gen 2 (10Gbps)' },
    { label: 'SELinux Status', value: 'Day-0 Enforcing=1 Verified' }
  ]"
  :links="[
    { label: 'device.yaml', href: 'https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml' },
    { label: 'xiaomi-xring-o1-bsp', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp' },
    { label: 'xiaomi-xring-o1-kernel', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel' },
    { label: 'HARDWARE.md', href: 'https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.md' }
  ]"
/>

## Status Summary

States use fixed tokens: `device-verified`, `host-verified`, `wip`, `planned`, `unsupported`.

| Area | Status |
| :--- | :--- |
| [SoC, UFS & Power](#hw-matrix) | `device-verified` |
| [Primary Display & DPU](#note-display) | `device-verified` |
| [DP-1 Alt-Mode](#note-dp) | `wip` |
| [GPU, VPU & NPU](#note-gpu) | `device-verified` |
| [Camera & Audio](#hw-matrix) | `device-verified` |
| [Wi-Fi 7, BT & 5G Modem](#note-comms) | `device-verified` |
| [GNSS, SensorHub & IR](#note-wip) | `wip` |
| [Touch, Fingerprint, NFC & UWB](#note-sec) | `device-verified` |
| [SELinux Day-0 Enforcing](#note-sec) | `device-verified` |
| [Hardware KVM (`/dev/kvm`)](#note-kvm) | `unsupported` |

## Hardware Matrix {#hw-matrix}

Mirrors [`HARDWARE.md`][hw-md], paired with [`xiaomi-dijun-devicetree`][dt-repo] and [`xiaomi-xring-o1-kernel`][kern-repo].

| Subsystem | Component | Status | Notes |
| :--- | :--- | :--- | :--- |
| SoC | CPU / L3 / DDR DVFS | `device-verified` | Linux 6.18 LTS |
| SoC | UFS storage | `device-verified` | `super` + `ro` guards |
| SoC | PMIC, power key, RTC | `device-verified` | Regulators & RTC |
| SoC | Watchdog & buses | `device-verified` | WDT, UART, SPI, I2C |
| Display | DPU KMS | `device-verified` | 8 atomic planes |
| Display | Primary LTPO panel | `device-verified` | [display note](#note-display) |
| Display | DP-1 Alt-Mode | `wip` | [DP note](#note-dp) |
| GPU & Media | Immortalis-G925 MC16 | `device-verified` | [GPU note](#note-gpu) |
| GPU & Media | VC9000D/E video | `device-verified` | 4K60 `P010` DMA-BUF |
| GPU & Media | 6-core NPU | `device-verified` | Sidecar RPC |
| Camera | Multi-camera ISP | `device-verified` | Photo & 4K60 video |
| Camera | Laser ToF (`vl53l8`) | `device-verified` | Ranging active |
| Audio | Audio DSP & card | `device-verified` | Spk, BT, USB DAC |
| Audio | Dual speaker amps | `device-verified` | `cs35l43` / `cs35l45` |
| Audio | USB audio offload | `device-verified` | Type-C DAC |
| Audio | Linear haptics | `device-verified` | `cs40l26a` |
| Comms | Wi-Fi / BT (`MT6639`) | `device-verified` | [comms note](#note-comms) |
| Comms | 5G modem (`T800`) | `device-verified` | 5G NR, VoLTE, SMS |
| Comms | GNSS | `wip` | [wip note](#note-wip) |
| Input & Bio | Touchscreen | `device-verified` | Multi-touch + boost |
| Input & Bio | Ultrasonic FP & TEE | `device-verified` | `Fail-Closed` |
| Input & Bio | SensorHub (`SCP`) | `wip` | [wip note](#note-wip) |
| Input & Bio | NFC & eSE (`sn-nci`) | `device-verified` | `Fail-Closed` |
| Input & Bio | UWB (`sr200`) | `device-verified` | Node + service |
| Input & Bio | IR blaster (`ir-spi`) | `wip` | [wip note](#note-wip) |
| USB & Power | USB 3.2 Gen 2 | `device-verified` | 10Gbps, `hdc`, OTG |
| USB & Power | Fast charge & gauge | `device-verified` | 90W / 50W / 80% |
| Security | SELinux | `device-verified` | [security note](#note-sec) |
| Security | Hardware KVM | `unsupported` | [KVM note](#note-kvm) |

## Notes

- <a id="note-display"></a>**Primary display**: `1440x3200` LTPO `1-120Hz` and `1Hz` GRAM AOD verified (`xring,dpu-kms`, `xring,dsi-display`, `wp,wp_panel`).
- <a id="note-dp"></a>**DP-1 Alt-Mode (`xring,dp-display`)**: `drm_dp_dpcd_read_link_status` fix is merged in [`xiaomi-xring-o1-kernel-modules`][kmods], pending hardware retest.
- <a id="note-gpu"></a>**GPU**: Uses `TPIDR_EL0` GPU cross-ABI bridge for local Bionic Mali libraries with open Mesa `PanVK` fallback (`arm,mali-midgard`, `xring,gpufreq`).
- <a id="note-comms"></a>**MT6639 wireless**: 6GHz `320MHz`, SoftAP, and Bluetooth audio verified (`xring,f1-connv3`); companion research in [`mt6639-wifi7-dijun`][mt6639].
- <a id="note-wip"></a>**Open `wip` items**: GNSS cold-boot whitelist sync, remaining SCP sub-sensor catalog recovery (`synaptics,sensorhub`), and `ir-spi` cold-boot autostart.
- <a id="note-sec"></a>**SELinux & Fail-Closed**: Verified cold-boot Day-0 `Enforcing=1` (`t=0.0s`, `neverallow == 0`, `REQUIRE_HW_TEE=1`). Fingerprint (`xring,xrse` / Goodix) and NFC/eSE (`nxp,sn-nci`) fail closed.
- <a id="note-kvm"></a>**Hardware KVM (`xring,xhee-xrvm`)**: Retail EL2 hypervisor (`xhee`) occupies EL2; Linux runs at EL1 so `/dev/kvm` is unavailable.

## Protected Partitions & BYOF Inputs

Declared in [`devices/xiaomi/dijun/device.yaml`][dev-yaml]:

- **`ro,norecovery` partitions**: `persist`, `modem_a`, `modem_b`, `nvram`, `nvdata`, `nvcfg`, `protect1`, `protect2`.
- **Untouched bootchain**: `xloader_{a,b}`, `bl2_{a,b}`, `uefi_{a,b}`, `tee_{a,b}`, and `gpt`. Never re-lock (`flash_all_lock`) an active ported slot.
- **Local BYOF inputs** (host-local only): `vendor_a`, `odm_a`, `vendor_boot_a`, `dtbo_a`.
- Flashing barriers and troubleshooting live in [Flashing & Anti-Brick Guide](/ops/) and [Troubleshooting & FAQ](/guide/faq).

## Open-Silicon Companion Repos

Cross-OS companion tracks maintained outside the dual orgs (see [Open-Silicon K/U/F Tracks](/reference/concepts/open-silicon-tracks)):

| Track | Repository | License |
| :--- | :--- | :--- |
| Kernel (`K`) | [`xiaomi-xring-o1-kernel-modules`][kmods] | `GPL-2.0-only` |
| Userspace (`U`) | [`xiaomi-xring-o1-user-drivers`][umods] | `Apache-2.0` / `MIT` |
| Firmware (`F`) | [`xiaomi-xring-o1-firmware`][fmods] | `Apache-2.0 OR MIT` |
| DeviceTree | [`xiaomi-dijun-devicetree`][dt-repo] | `GPL-2.0-only` |
| Wireless | [`mt6639-wifi7-dijun`][mt6639] | `GPL-3.0` |

## Local Validation & Build

> [!NOTE]
> Install `paeonia-builder` in a Python `venv`, then run manifest checks from `PaeoniaOS/devices`. `byof-plan` is an offline dry-run planner (prints the 5-step plan only; does not unpack firmware or build images).

::: code-group

```bash [Manifest]
git clone https://github.com/PaeoniaOS/builder.git
git clone https://github.com/PaeoniaOS/devices.git
python3 -m venv .venv && source .venv/bin/activate
pip install -e ./builder
cd devices
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
```

```bash [BSP]
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp.git
cd xiaomi-xring-o1-bsp
make check
```

```bash [DTBO]
# Requires device-tree-compiler (dtc)
git clone https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel.git
cd xiaomi-xring-o1-kernel
git clone https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree.git .devicetree
git clone https://github.com/PaeoniaOS/gki-sdk.git .gki-sdk
make overlays && make dtboimg-hmos && make verify
```

```bash [HDR Plugin]
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin/plugins/cb1-hdr
make SINK=xring-o1 all test test-sanitizers
```

:::

[hw-md]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.md
[dev-yaml]: https://github.com/PaeoniaOS/devices/blob/main/devices/xiaomi/dijun/device.yaml
[kern-repo]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[dt-repo]: https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree
[kmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules
[umods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers
[fmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware
[mt6639]: https://github.com/Hi-Jiajun/mt6639-wifi7-dijun
