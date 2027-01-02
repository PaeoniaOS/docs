---
title: Port a Device (Overview & Intake)
description: Cross-device porting handbook covering the 2+2 repository split, 4-stage workflow, and silicon intake criteria.
---

# Port a Device

Use this section to port HarmonyOS or OpenHarmony to a new ARM64 or x86_64 board without duplicating `PaeoniaOS/core` or sibling silicon code. For legal and zero-blob rules, see [Compliance & BYOF Policy](/legal/compliance).

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/porting-2plus2-light.svg" alt="PaeoniaOS 2+2 porting layout" class="vp-diagram-light" />
  <img src="/diagrams/porting-2plus2-dark.svg" alt="PaeoniaOS 2+2 porting layout" class="vp-diagram-dark" />
</div>

## Four Porting Phases

| Phase | Goal | Guide |
| :--- | :--- | :--- |
| 1. Prepare & Intake | Bootstrap `./paeonia`, verify `2+2` split | This page |
| 2. Stage 0 to Stage 4 | Early logs -> GKI boot -> display -> HALs -> Enforcing | [Stage 0-4 Workflow](/porting/stages) |
| 3. Describe Hardware | Author and validate `device.yaml` & capabilities | [Device Manifest Schema](/porting/manifest-schema) |
| 4. Adapt Subsystems | DRM/KMS, GPU, Sidecar, Recovery & `.para` | [Subsystems][sub], [.para Config][para] |

## `2+2` Repository Layout

Every active target uses four repositories under `PaeoniaOS-Devices` (live catalog in [Devices](/devices/) and `PaeoniaOS/devices`):

| Layer | Naming Pattern | License | Visibility |
| :--- | :--- | :--- | :--- |
| Silicon BSP | `<vendor>-<soc>-bsp` | `Apache-2.0` | Public after cleanup |
| Silicon Kernel | `<vendor>-<soc>-kernel` | `GPL-2.0-only` | Public after cleanup |
| Board Overlay | `<brand>-<codename>-overlay` | `Apache-2.0` | Private -> clean export |
| Firmware Notes | `<brand>-<codename>-firmware` | Private | Permanent private |

Sibling devices sharing the same SoC share `<vendor>-<soc>-{bsp,kernel}` and differentiate via `profiles/<vendor>/<codename>/` on `main` (never fork per-device branches). Qualcomm targets additionally share private `PaeoniaOS-Devices/qualcomm-common`.

## Bootstrap a Porting Workspace

- **Preconditions**: 64-bit Linux host with `git`, `python3 >= 3.11`.
- **Working directory**: Parent directory outside any existing Git repo.

```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git
cd PaeoniaOS
./paeonia check-deps
./paeonia init --device xiaomi/dijun --dry-run
```

- **Expected result**: `check-deps` exits `0` and `init --dry-run` prints the public-only checkout plan.
- **Next step**: Follow [Stage 0 to Stage 4 Workflow](/porting/stages), or submit Stage 0/1 logs via [New Device / Silicon Intake][intake] to request a new `2+2` quartet.

[intake]: https://github.com/PaeoniaOS/.github/issues
[sub]: /porting/subsystems
[para]: /porting/userspace-params
