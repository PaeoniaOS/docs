---
title: Supported & Incubating Devices
description: Active PaeoniaOS device catalog synchronized from PaeoniaOS/devices, split into actively maintained hardware and community incubating targets.
---

# Supported & Incubating Devices

<img class="vp-diagram-light" src="/diagrams/porting-2plus2-light.svg" alt="PaeoniaOS 2+2 multi-silicon porting layout (light)" />
<img class="vp-diagram-dark" src="/diagrams/porting-2plus2-dark.svg" alt="PaeoniaOS 2+2 multi-silicon porting layout (dark)" />

<DeviceCatalog />

## Engineering Stages

| Stage | Goal | Key Gate |
| :--- | :--- | :--- |
| `Stage 0` | Early logs & rollback | `misc` log / USB ACM / UART verified |
| `Stage 1` | Minimal boot & shell | `switch_root`, `hdc` / SSH, `ro,norecovery` |
| `Stage 2` | Display, input & net | DRM/KMS + Mesa or software render |
| `Stage 3` | Hardware adaptation | HALs/Sidecar + `device.yaml` PASS |
| `Stage 4` | Daily-driver ready | `Enforcing=1`, `neverallow == 0`, `< 1%` idle |

## Adding or Adopting a Device

- Start with [Port a Device](/porting/) and [Device Manifest Schema](/porting/manifest-schema).
- Devices with no maintainer updates for 6 months and unresolved boot or SELinux regressions are marked `Archived / Seeking Maintainer` and can be adopted via a verified PR.
