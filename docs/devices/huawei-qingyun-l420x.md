---
title: Huawei Qingyun L420x (qingyun-l420x)
description: "Stage 1 hardware status, subsystem matrix, and repository layout for Huawei Qingyun L420x (HiSilicon Kirin 9000C laptop): unmodified stock UOS 5.10.97 kernel, DRM/KMS CPU live frames, SA10 native desktop blocker, GPU/HVGR not started."
---

# Huawei Qingyun L420x (`qingyun-l420x`)

First laptop/PC HarmonyOS / OpenHarmony bring-up target in `PaeoniaOS-Devices`, powered by **HiSilicon Kirin 9000C**. Stage 1 sources are published in `hisilicon-charlotte-bsp` and `hisilicon-charlotte-kernel`: the board boots OpenHarmony userland on the **unmodified stock UOS `5.10.97-arm64-desktop-full` kernel** (empty patch series + config fragment + optional `ion_compat.c`), with Ethernet **SSH/SCP** as the primary debug path (`HDC` works but host sessions can go stale), OpenHarmony data stored on `/dev/sdd7` (leaving UOS root, `/data`, GPT, and ESP intact), and `drm-query`, DRM splash, and the CPU software desktop rendering live frames on the internal panel. **Native OpenHarmony desktop is currently blocked at `SA10` visibility**, **`GPU/HVGR: Not started`**, and the **GPL-3.0-derived HDI VDI implementation is intentionally excluded by license boundary**.

<DeviceHeader
  model="Huawei Qingyun L420x"
  codename="qingyun-l420x"
  vendor="Huawei"
  soc="HiSilicon Kirin 9000C"
  form-factor="laptop"
  arch="arm64"
  stage="stage-1"
  stage-text="Stage 1: Minimal Boot (CPU/DRM Live)"
  :specs="[
    { label: 'Kernel Baseline', value: 'Stock UOS 5.10.97-arm64-desktop-full (Unmodified + Optional ion_compat.c)' },
    { label: 'Debug Transport', value: 'Ethernet SSH/SCP Primary (+ HDC)' },
    { label: 'Display Bring-up', value: 'CPU/DRM Live Frames; Native Desktop Blocked at SA10' },
    { label: 'GPU / HVGR', value: 'Not started (CPU + DRM/KMS Only)' },
    { label: 'Storage Layout', value: 'Internal SSD (/dev/sdd7 Data; GPT/ESP/UOS Intact)' },
    { label: 'Registry Status', value: 'Stage 1 Sources Live (Manifest Pending)' }
  ]"
  :links="[
    { label: 'hisilicon-charlotte-bsp', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp' },
    { label: 'hisilicon-charlotte-kernel', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel' },
    { label: 'Upstream HARDWARE.md', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.md' }
  ]"
/>

::: info Stage 1 Status & License Boundary
Stage 1 DRM/KMS and CPU display sources (`common/display-vdi/`) plus the board profile (`profiles/huawei/qingyun-l420x/`) are published in `hisilicon-charlotte-bsp` (`Apache-2.0`), while `hisilicon-charlotte-kernel` (`GPL-2.0-only`) documents the unmodified stock UOS `5.10.97-arm64-desktop-full` baseline (empty patch series), required defconfig fragment, and optional `modules/ion/ion_compat.c`. The **GPL-3.0-derived HDI VDI implementation is excluded by license isolation**, and native OpenHarmony desktop is **not** claimed working while `SA10` remains invisible to Foundation. The `PaeoniaOS/devices` registry entry (`devices/huawei/qingyun-l420x/`) will be added once the declarative manifest is finalized.
:::

## 1. Hardware & Subsystem Status Matrix

Synchronized with [`profiles/huawei/qingyun-l420x/HARDWARE.md`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.md):

| Subsystem | Hardware / Target | Status | Notes |
| :--- | :--- | :--- | :--- |
| **SoC & Boot Chain** | HiSilicon `Kirin 9000C` (Qingyun L420x PC) | <StageBadge type="working" /> | Stock unmodified UOS `5.10.97-arm64-desktop-full` kernel and DTB boot the OpenHarmony userland (patch series intentionally empty) |
| **Debug & Shell** | Ethernet SSH/SCP & `HDC` | <StageBadge type="working" /> | Ethernet SSH/SCP is the primary debug path; `HDC` has been exercised, though host sessions can become stale and need reconnect |
| **Display & Rendering** | Internal Panel / DRM-KMS / CPU Rendering | <StageBadge type="partial" text="In Progress" /> | `drm-query`, DRM splash, and CPU software desktop verify DRM/KMS scanout, dumb buffers, PRIME, page flip, and live frames; **native OpenHarmony desktop is blocked at `SA10` visibility** (GPL-3.0-derived HDI VDI excluded) |
| **Storage & Partitions** | Internal SSD / UOS Root & `/data` | <StageBadge type="working" /> | UOS root and `/data` are preserved; OpenHarmony data image lives on `/dev/sdd7` (factory UOS partition example) with GPT, ESP, and partition table unchanged |
| **Connectivity** | Ethernet / Wi-Fi / Bluetooth | <StageBadge type="partial" text="In Progress" /> | Ethernet debug transport works; Wi-Fi and Bluetooth are planned |
| **Keyboard & Touchpad** | Built-in Laptop Keyboard & Touchpad | <StageBadge type="planned" /> | No input HAL or keymap source is included in this Stage 1 drop |
| **Audio** | Speakers / Microphone / 3.5mm Jack | <StageBadge type="planned" /> | No audio routing or codec source is included in this Stage 1 drop |
| **USB & External Video** | USB-A / Type-C / DisplayPort / HDMI | <StageBadge type="planned" /> | Host controller and external display output are not adapted yet |
| **Power & Thermal** | Battery / Charging / ACPI / Suspend | <StageBadge type="planned" /> | Power management and thermal tuning are not adapted yet |
| **Camera & Biometrics** | Built-in Webcam / Fingerprint | <StageBadge type="planned" /> | Peripheral and authentication pipelines are not adapted yet |
| **GPU / HVGR** | Mali GPU / HVGR | <StageBadge type="planned" text="Not started" /> | Stage 1 is CPU rendering plus DRM/KMS only; no HVGR or GPU kernel work is included |

### Verification Evidence (No Fake Native Desktop Claims)

- **Verified CPU/DRM path**: `drm-query`, `drm-splash`, and `sw-desktop` confirm internal panel connector/CRTC modes, dumb-buffer allocation, PRIME, and page flip with live frames.
- **Native OpenHarmony desktop blocker (`SA10`)**: RenderService starts and registers SA10 (`SystemSetParameter bootevent.renderservice.ready ret:0`), but Foundation still logs `GetSaWrap SA:10 not start`, `hidumper -s 10` returns `3`, and no native first frame is produced.

## 2. PC / Laptop Differences vs A/B Phones

Porting OpenHarmony onto an ARM64 laptop differs from Android A/B smartphones in several practical ways:

- **Storage**: Preserves the stock UOS root, `/data`, GPT, and ESP on the internal SSD and places the OpenHarmony data image on a dedicated partition (`/dev/sdd7` factory example; `bootloader.ab_slots: false` in `device.yaml`).
- **Stage 0/1 Observability**: Uses Ethernet SSH/SCP as the primary transport (with `HDC` secondary) instead of relying exclusively on USB ConfigFS `ACM` or `misc+0x1000`.
- **Stage 2 Priorities**: Unblock RenderService `SA10` visibility for native OpenHarmony first frame, add built-in keyboard/touchpad input HALs, and then expand to audio, Wi-Fi/BT, ACPI power states, and GPU/HVGR.

## 3. Repository Layout & Contributing

- **`hisilicon-charlotte-bsp`** (`Apache-2.0`): `common/display-vdi/` DRM/KMS and CPU display sources (`drm-query`, `drm-splash`, `sw-desktop`; GPL-3.0-derived HDI VDI excluded) + `profiles/huawei/qingyun-l420x/` board profile (`HARDWARE.md`, GRUB one-shot cfg, cmdlines, `fstab`).
- **`hisilicon-charlotte-kernel`** (`GPL-2.0-only`): `patches/` unmodified stock UOS `5.10.97-arm64-desktop-full` baseline docs (empty patch series) + `kirin9000c-l420x-required.fragment`, `dts/huawei/qingyun-l420x/`, and optional `modules/ion/ion_compat.c`.

Contributors with Qingyun L420x or sibling Kirin 9000C hardware can coordinate via [`PaeoniaOS/.github/discussions`](https://github.com/PaeoniaOS/.github/discussions) and open DCO-signed PRs following [Contributing, DCO & Governance](/community/contributing).
