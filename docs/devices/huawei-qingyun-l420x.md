---
title: Huawei Qingyun L420x (qingyun-l420x)
description: "Stage 1 hardware status, subsystem matrix, and repository layout for Huawei Qingyun L420x (HiSilicon Kirin 9000C laptop): unmodified stock UOS 5.10.97 kernel, DRM/KMS CPU live frames, SA10 native desktop blocker, GPU/HVGR not started."
---

# Huawei Qingyun L420x (`qingyun-l420x`)

ARM64 laptop bring-up target maintained by `@echx9` on **HiSilicon Kirin 9000C**. Stage 1 boots OpenHarmony userland on the unmodified stock UOS `5.10.97-arm64-desktop-full` kernel with CPU/DRM live frames on the internal panel, Ethernet SSH/SCP debugging, and `/dev/sdd7` data storage; native OpenHarmony desktop is blocked at `SA10`, `GPU/HVGR` is not started, and the GPL-3.0-derived HDI VDI implementation is excluded by license boundary.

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

## Hardware & Subsystem Status Matrix

Mirrors [`profiles/huawei/qingyun-l420x/HARDWARE.md`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.md):

| Subsystem | Hardware / Target | Status | Notes |
| :--- | :--- | :--- | :--- |
| SoC & Boot Chain | HiSilicon `Kirin 9000C` (Qingyun L420x PC) | <StageBadge type="working" /> | Unmodified stock UOS `5.10.97-arm64-desktop-full` kernel and DTB boot OpenHarmony userland (patch series intentionally empty) |
| Debug & Shell | Ethernet SSH/SCP & `HDC` | <StageBadge type="working" /> | Ethernet SSH/SCP is the primary debug path; `HDC` works, though host sessions can go stale and need reconnect |
| Display & Rendering | Internal Panel / DRM-KMS / CPU Rendering | <StageBadge type="partial" text="In Progress" /> | `drm-query`, `drm-splash`, and `sw-desktop` verify DRM/KMS scanout, dumb buffers, PRIME, page flip, and live frames; native OpenHarmony desktop is blocked at `SA10` (GPL-3.0-derived HDI VDI excluded) |
| Storage & Partitions | Internal SSD / UOS Root & `/data` | <StageBadge type="working" /> | UOS root, `/data`, GPT, and ESP remain untouched; OpenHarmony data image lives on `/dev/sdd7` (factory UOS partition example) |
| Connectivity | Ethernet / Wi-Fi / Bluetooth | <StageBadge type="partial" text="In Progress" /> | Ethernet debug transport works; Wi-Fi and Bluetooth are not adapted yet |
| Keyboard & Touchpad | Built-in Laptop Keyboard & Touchpad | <StageBadge type="planned" /> | No input HAL or keymap source in Stage 1 |
| Audio | Speakers / Microphone / 3.5mm Jack | <StageBadge type="planned" /> | No audio routing or codec source in Stage 1 |
| USB & External Video | USB-A / Type-C / DisplayPort / HDMI | <StageBadge type="planned" /> | Host controller and external display output not adapted yet |
| Power & Thermal | Battery / Charging / ACPI / Suspend | <StageBadge type="planned" /> | Power management and thermal tuning not adapted yet |
| Camera & Biometrics | Built-in Webcam / Fingerprint | <StageBadge type="planned" /> | Peripheral and authentication paths not adapted yet |
| GPU / HVGR | Mali GPU / HVGR | <StageBadge type="planned" text="Not started" /> | Stage 1 is CPU rendering plus DRM/KMS only; no HVGR or GPU kernel work included |

### Verification Evidence

- `drm-query`, `drm-splash`, and `sw-desktop` confirm internal panel connector/CRTC modes, dumb-buffer allocation, PRIME, and page flip with live frames on hardware.
- RenderService starts and sets `bootevent.renderservice.ready` (`SystemSetParameter bootevent.renderservice.ready ret:0`), but Foundation still logs `GetSaWrap SA:10 not start`, `hidumper -s 10` returns `3`, and no native OpenHarmony first frame is produced.

## Differences from A/B Phones

- Storage leaves the stock UOS root, `/data`, GPT, and ESP untouched on the internal SSD and mounts the OpenHarmony data image from a separate partition (`/dev/sdd7` factory example; `bootloader.ab_slots: false` in `device.yaml`).
- Early bring-up uses Ethernet SSH/SCP as the primary console (with `HDC` secondary) rather than USB ConfigFS `ACM` or `misc+0x1000`.
- Next steps for Stage 2 are unblocking RenderService `SA10` visibility for a native first frame and adding built-in keyboard/touchpad input HALs, before tackling audio, Wi-Fi/BT, ACPI power states, and GPU/HVGR.

## Repository Layout & Contributing

- `hisilicon-charlotte-bsp` (`Apache-2.0`): `common/display-vdi/` DRM/KMS and CPU display tools (`drm-query`, `drm-splash`, `sw-desktop`; GPL-3.0-derived HDI VDI excluded) and `profiles/huawei/qingyun-l420x/` (`HARDWARE.md`, GRUB one-shot cfg, cmdlines, `fstab`).
- `hisilicon-charlotte-kernel` (`GPL-2.0-only`): `patches/` unmodified stock UOS `5.10.97-arm64-desktop-full` baseline docs (empty patch series), `kirin9000c-l420x-required.fragment`, `dts/huawei/qingyun-l420x/`, and optional `modules/ion/ion_compat.c`.
- `PaeoniaOS/devices`: `devices/huawei/qingyun-l420x/` manifest will be registered once finalized.

Contributors with Qingyun L420x or sibling Kirin 9000C hardware can coordinate in [`PaeoniaOS/.github/discussions`](https://github.com/PaeoniaOS/.github/discussions) and open DCO-signed PRs per [Contributing, DCO & Governance](/community/contributing).
