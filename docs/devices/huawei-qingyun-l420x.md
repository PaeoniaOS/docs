---
title: Huawei Qingyun L420x (qingyun-l420x)
description: Stage 1 bootstrap status, subsystem matrix, and repository layout for Huawei Qingyun L420x (HiSilicon Kirin 9000C laptop).
---

# Huawei Qingyun L420x (`qingyun-l420x`)

First laptop/PC HarmonyOS / OpenHarmony bring-up target in `PaeoniaOS-Devices`, powered by **HiSilicon Kirin 9000C**. Currently at **Stage 1 (Minimal Boot)**: the Linux kernel boots into early userspace with Ethernet serial debugging and `HDC` shell verified, while the initial Kirin 9000C repository layout is online and Stage 1 sources are being organized.

<DeviceHeader
  model="Huawei Qingyun L420x"
  codename="qingyun-l420x"
  vendor="Huawei"
  soc="HiSilicon Kirin 9000C"
  form-factor="laptop"
  arch="arm64"
  stage="stage-1"
  stage-text="Stage 1: Minimal Boot (Initial Bootstrap)"
  :specs="[
    { label: 'Form Factor', value: 'Laptop / PC (ARM64)' },
    { label: 'Silicon Platform', value: 'HiSilicon Kirin 9000C' },
    { label: 'Debug Transport', value: 'Ethernet Serial + HDC Shell' },
    { label: 'Display Bring-up', value: 'DRM/KMS + CPU/GPU In Progress' },
    { label: 'Storage Layout', value: 'Internal SSD (rootfs + /data)' },
    { label: 'Registry Status', value: 'Bootstrap (Manifest Pending)' }
  ]"
  :links="[
    { label: 'hisilicon-kirin9000c-bsp', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-kirin9000c-bsp' },
    { label: 'hisilicon-kirin9000c-kernel', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-kirin9000c-kernel' },
    { label: 'Upstream HARDWARE.md', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-kirin9000c-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.md' }
  ]"
/>

::: info Initial Bootstrap Status
The repository layout for `hisilicon-kirin9000c-bsp` (`Apache-2.0`) and `hisilicon-kirin9000c-kernel` (`GPL-2.0-only`) is live under `PaeoniaOS-Devices`, while Stage 1 bring-up patches, DeviceTree/ACPI sources, and the `PaeoniaOS/devices` manifest (`devices/huawei/qingyun-l420x/`) are currently being organized.
:::

## 1. Hardware & Subsystem Status Matrix

Synchronized with [`profiles/huawei/qingyun-l420x/HARDWARE.md`](https://github.com/PaeoniaOS-Devices/hisilicon-kirin9000c-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.md):

| Subsystem | Hardware / Target | Status | Notes |
| :--- | :--- | :--- | :--- |
| **SoC & Boot Chain** | HiSilicon `Kirin 9000C` (Qingyun L420x PC) | <StageBadge type="working" /> | Linux kernel boots into early userspace |
| **Debug & Shell** | Ethernet Serial Debug & `HDC` | <StageBadge type="working" /> | Ethernet serial transport and `HDC` shell verified |
| **Display & Rendering** | Laptop Panel / DRM-KMS / CPU & GPU | <StageBadge type="partial" text="In Progress" /> | Bringing up CPU rendering and display output |
| **Storage & Partitions** | Internal SSD / Rootfs & `/data` | <StageBadge type="partial" text="In Progress" /> | Base mount operational; standard fstab and layout cleanup ongoing |
| **Connectivity** | Ethernet / Wi-Fi / Bluetooth | <StageBadge type="partial" text="In Progress" /> | Ethernet debug working; Wi-Fi and Bluetooth planned |
| **Keyboard & Touchpad** | Built-in Laptop Keyboard & Touchpad | <StageBadge type="planned" /> | Pending input HAL and keymap adaptation |
| **Audio** | Speakers / Microphone / 3.5mm Jack | <StageBadge type="planned" /> | Pending audio route adaptation |
| **USB & External Video** | USB-A / Type-C / DisplayPort / HDMI | <StageBadge type="planned" /> | Pending host controller and display output adaptation |
| **Power & Thermal** | Battery / Charging / ACPI / Suspend | <StageBadge type="planned" /> | Pending power management and thermal tuning |
| **Camera & Biometrics** | Built-in Webcam / Fingerprint | <StageBadge type="planned" /> | Pending peripheral and authentication pipeline adaptation |

## 2. PC / Laptop Differences vs A/B Phones

Porting OpenHarmony onto an ARM64 laptop differs from Android A/B smartphones in several practical ways:

- **Storage**: Uses an internal SSD partition table rather than an Android `super` (`dm-linear`) A/B slot container (`bootloader.ab_slots: false` in `device.yaml`).
- **Stage 0/1 Observability**: Uses Ethernet serial transport + `HDC` instead of relying exclusively on USB ConfigFS `ACM` or `misc+0x1000`.
- **Stage 2 Priorities**: Focuses on DRM/KMS laptop panel modesetting, software/Mesa rendering, and built-in keyboard/touchpad input HALs before moving to audio, Wi-Fi/BT, and ACPI power states.

## 3. Repository Layout & Contributing

- **`hisilicon-kirin9000c-bsp`** (`Apache-2.0`): `common/` shared Kirin 9000C userspace modules + `profiles/huawei/qingyun-l420x/` board profile.
- **`hisilicon-kirin9000c-kernel`** (`GPL-2.0-only`): `patches/` ordered kernel patch series, `dts/huawei/qingyun-l420x/` pure-text DeviceTree/ACPI sources, and `modules/` out-of-tree `.ko` sources.

Contributors with Qingyun L420x or sibling Kirin 9000C hardware can coordinate via [`PaeoniaOS/.github/discussions`](https://github.com/PaeoniaOS/.github/discussions) and open DCO-signed PRs following [Contributing, DCO & Governance](/community/contributing).
