---
title: Huawei Qingyun L420x (qingyun-l420x)
description: Stage 1 status summary, Asahi-style hardware matrix, and bring-up notes for Huawei Qingyun L420x (HiSilicon Kirin 9000C laptop).
---

# Huawei Qingyun L420x (`qingyun-l420x`)

**Stage 1** ARM64 laptop target on **HiSilicon Kirin 9000C**, maintained by `@echx9`. Boots OpenHarmony userspace on the unmodified stock UOS `5.10.97-arm64-desktop-full` kernel with CPU/DRM live frames and Ethernet SSH/SCP debugging; native OHOS desktop is blocked at `SA10` and `GPU/HVGR` has not started.

<DeviceHeader
  model="Huawei Qingyun L420x"
  codename="qingyun-l420x"
  vendor="Huawei"
  soc="HiSilicon Kirin 9000C"
  form-factor="laptop"
  arch="arm64"
  stage="stage-1"
  stage-text="Stage 1 (CPU/DRM Live Frames)"
  :specs="[
    { label: 'Kernel Baseline', value: 'Stock UOS 5.10.97 (unmodified + optional ion_compat.c)' },
    { label: 'Debug Shell', value: 'Ethernet SSH/SCP primary (HDC auxiliary)' },
    { label: 'Display', value: 'CPU/DRM live frames; native desktop blocked at SA10' },
    { label: 'GPU / HVGR', value: 'Not started (CPU + DRM/KMS only)' },
    { label: 'Storage', value: 'Internal SSD (/dev/sdd7 data; stock UOS/GPT/ESP intact)' },
    { label: 'Registry', value: 'Stage 1 source published (manifest pending)' }
  ]"
  :links="[
    { label: 'hisilicon-charlotte-bsp', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp' },
    { label: 'hisilicon-charlotte-kernel', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel' },
    { label: 'HARDWARE.md', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.md' }
  ]"
/>

## Status Summary

| Area | Status |
| :--- | :--- |
| [SoC Boot & SSD Data](#note-boot) | `device-verified` |
| [Ethernet SSH & HDC](#note-boot) | `device-verified` |
| [Built-in Display (CPU/DRM)](#note-display) | `wip` |
| [Keyboard, Trackpad & Audio](#hw-matrix) | `planned` |
| [Wi-Fi, BT, USB & Power](#hw-matrix) | `planned` |
| [GPU / HVGR](#note-display) | `planned` |

## Hardware Matrix {#hw-matrix}

Mirrors [`HARDWARE.md`][hw-md]:

| Subsystem | Target | Status | Notes |
| :--- | :--- | :--- | :--- |
| SoC & Boot | Kirin 9000C | `device-verified` | [boot note](#note-boot) |
| Debug Shell | Ethernet SSH / HDC | `device-verified` | [boot note](#note-boot) |
| Display | Panel DRM/KMS | `wip` | [display note](#note-display) |
| Storage | Internal SSD | `device-verified` | `/dev/sdd7` data |
| Networking | Ethernet / Wi-Fi / BT | `wip` | Ethernet only |
| Input | Keyboard / trackpad | `planned` | No input HAL yet |
| Audio | Speakers / mic / jack | `planned` | Pending |
| USB & Ext. Display | USB-A / Type-C / DP | `planned` | Pending |
| Power & Thermal | Battery / ACPI / sleep | `planned` | Pending |
| Camera & Bio | Webcam / fingerprint | `planned` | Pending |
| GPU / HVGR | Mali GPU / HVGR | `planned` | Not started |

## Notes

- <a id="note-boot"></a>**Boot, Storage & Debug**: Runs unmodified stock UOS `5.10.97-arm64-desktop-full` kernel and DTB (empty patch stack + optional `modules/ion/ion_compat.c`). Keeps stock UOS root, `/data`, GPT, and ESP untouched (`bootloader.ab_slots: false`), placing the OHOS data image on `/dev/sdd7`. Primary debug shell is Ethernet SSH/SCP (`HDC` works but host sessions can go stale).
- <a id="note-display"></a>**Display & `SA10` Block**: `drm-query`, `drm-splash`, and `sw-desktop` verify DRM/KMS scanout, dumb buffers, PRIME, and page flip on the built-in panel. RenderService sets `bootevent.renderservice.ready` (`ret:0`), but Foundation still reports `GetSaWrap SA:10 not start` (`hidumper -s 10` returns `3`), blocking native OHOS first frame. GPL-3.0-derived HDI VDI is excluded under license isolation.
- **Repositories**: [`hisilicon-charlotte-bsp`][char-bsp] (`common/display-vdi/` and `profiles/huawei/qingyun-l420x/`) and [`hisilicon-charlotte-kernel`][char-kern] (`kirin9000c-l420x-required.fragment`, `dts/huawei/qingyun-l420x/`, `modules/ion/ion_compat.c`).

[hw-md]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.md
[char-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
[char-kern]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel
