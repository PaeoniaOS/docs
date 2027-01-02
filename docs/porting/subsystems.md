---
title: Cross-Device Subsystem Porting
description: Reusable entry points for porting Stage-1 boot, GKI kernels, DRM/KMS display, GPU bridge, Bionic Sidecar, and graphical recovery to new silicon.
---

# Cross-Device Subsystem Porting

Map each hardware subsystem to its reusable cross-silicon base, SoC-level binding location, and architecture contract. Do not copy `PaeoniaOS/core` or `PaeoniaOS/recovery` files into device repos.

## Subsystem Wiring Map

| Subsystem | Shared Base | SoC Binding | Contract |
| :--- | :--- | :--- | :--- |
| Early boot | `core/early-bringup` | `common/recovery-platform/` | [Boot][c-boot] |
| Kernel & DT | `PaeoniaOS/gki-sdk` | `patches/`, `overlays/` | [GKI SDK][t-gki] |
| Display & GPU | `core/hybris-bridge` | `common/display-vdi/` | [Graphics][c-gfx] |
| Non-GPU HALs | `core/sidecar-runtime` | `common/{vpu,npu,audio}*` | [Graphics][c-gfx] |
| Security | `core` + `gki-sdk` | `common/{security,perf}*` | [Security][c-sec] |
| Userspace `.para` | `hw_defaults` + XML | `common/` `.para` configs | [Userspace .para][p-para] |
| Recovery UI | `recovery/core` | `common/recovery-platform/` | [Recovery][c-rec] |

## Cross-Silicon Reuse Pools

| Shared Pool | Status | Scope |
| :--- | :--- | :--- |
| [`ohos-kernel-drivers`][ohos-drv] | `RFC scaffold` | Planned shared OHOS kernel drivers |
| [`mesa-ohos`][mesa-ohos] | `RFC scaffold` | Planned Mesa WSI & ICD recipes |
| `qualcomm-common` | `Private` | Shared Qualcomm userspace pool |

## Checklist Before Opening a Ready PR

1. Keep PR as `Draft` until local verification passes (`./paeonia hygiene` / `PaeoniaOS/.github` `hygiene_gate.py`, host sanitizers, or `gki-sdk` gates).
2. Keep `Apache-2.0` userland physically isolated from `GPL-2.0-only` kernel trees across Linux UAPI.
3. Follow the 6-point cross-repo sync checklist in [Contributing & Sync Policy](/community/contributing) when device stage or public repos change.

[ohos-drv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa-ohos]: https://github.com/PaeoniaOS/mesa-ohos
[c-boot]: /reference/concepts/boot-and-storage
[c-gfx]: /reference/concepts/graphics-and-sidecar
[c-sec]: /reference/concepts/security-and-power
[c-rec]: /reference/concepts/recovery-and-plugins
[t-gki]: /tools/gki-sdk
[p-para]: /porting/userspace-params
