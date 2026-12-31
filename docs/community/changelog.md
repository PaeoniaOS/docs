---
title: Changelog (v0.2.0 & 2026-12)
description: Release baseline across 16 dual-org public repositories, 6 personal companion repositories, and 11-SoC / 15-device milestones.
---

# Changelog (`v0.1.0 -> v0.2.0` & `2026-12`)

Current public footprint: **16 dual-org public repositories** (`PaeoniaOS`: 11, `PaeoniaOS-Devices`: 5) plus **6 personal companion repositories** (`Hi-Jiajun/*`), tracking **11 SoCs and 15 confirmed devices**.

## Public Repository Baseline

| Repository | Release | License | Highlight |
| :--- | :---: | :--- | :--- |
| [`PaeoniaOS/PaeoniaOS`][hub] | `main` | `Apache-2.0` | Public-only `./paeonia`, `check-deps`, 11-SoC/15-dev TOML |
| [`PaeoniaOS/docs`][docs] | `v0.2.0`+ | `CC-BY-4.0` | `paeoniaos.com`, 4-tab IA, 52 upstream links |
| [`PaeoniaOS/core`][core] | `v0.2.0`+ | `Apache-2.0` | 5 runtime subsystems + `paeonia-bootanim` |
| [`PaeoniaOS/builder`][builder] | `v0.2.0`+ | `Apache-2.0` | `paeonia-builder` CLI, 16-worker EROFS, `hotbind` |
| [`PaeoniaOS/gki-sdk`][gki] | `v0.2.0`+ | `MIT` | 9 pure-Python GKI 6.x ABI/DTBO tools |
| [`PaeoniaOS/devices`][devs] | `v0.2.0`+ | `Apache-2.0` | Registry (`dijun`) + 15-dev matrix |
| [`PaeoniaOS/recovery`][rec] | `v0.2.0`+ | `Apache-2.0` | 20 C11 modules, LVGL v9.2, 34 WCAG AA screens |
| [`ohos-kernel-drivers`][kdrv] | `main` | `GPL-2.0-only` | `RFC scaffold` (no source code yet) |
| [`mesa-ohos`][mesa] | `main` | `MIT` | `RFC scaffold` (no source code yet) |
| [`PaeoniaOS/plugin`][plug] | `v0.2.0` | Per-plugin | `cb1-hdr` (`SINK=generic`, `SINK=xring-o1`) |
| [`.github`][org-gh] / [`Devices/.github`][dev-gh] | `v0.1.0` | `MIT` | Shared hygiene/DCO CI, PR templates, brand SVGs |
| [`xiaomi-xring-o1-bsp`][x-bsp] | `v0.2.0` | `Apache-2.0` | 12 HALs, `recovery-platform`, `dijun` profile |
| [`xiaomi-xring-o1-kernel`][x-kern] | `v0.2.0`+ | `GPL-2.0-only` | Linux `6.18.67-4k` LTS, `dtbo`, `HMFS` compat |
| [`hisilicon-charlotte-*`][h-bsp] | `main` | `Apache`/`GPL` | `qingyun-l420x` Stage 1 (`Kirin 9000C`) |
| `Hi-Jiajun/*` (6 repos) | `v0.1-0.3` | Per-repo | K/U/F tracks, DeviceTree, `OmniSU`, `MT6639` |

## `2026-12` Key Milestones

- **Hardware milestones**:
  - `xiaomi/dijun` (Stage 3): Verified cold-boot Day-0 `SELinux Enforcing=1` (`neverallow == 0`) on Linux `6.18.67-4k` LTS.
  - `xiaomi/chopin` (`MT6891`): Provisioned MediaTek Dimensity 1100 `2+2` private workspace for Redmi Note 10 Pro 5G, expanding coverage to **11 SoCs / 15 devices**.
  - `xiaomi/dada` (`SM8750`): Provisioned Snapdragon 8 Elite `2+2` private workspace and `qualcomm-common` access (`qualcomm-sm8750-*`, `xiaomi-dada-*`).
  - `xiaomi/tschick` (`MT5895`): Registered TV form-factor Stage 0 target (`mediatek-mt5895-*`, `xiaomi-tschick-*`).
  - `xiaomi/jinghu`: Verified Slot-A standalone boot, `3200x2136@120Hz` SceneBoard desktop, `120Hz` THP touch, and `hdcd`.
  - `huawei/qingyun-l420x` (Stage 1) and `apple/snowcastle` (Stage 1-2): Published CPU/DRM live frames and 16K mainline OHOS desktop progress.
- **Governance & portal**:
  - Migrated `PaeoniaOS/docs` to custom apex [`paeoniaos.com`](https://paeoniaos.com/), added 52 verified upstream links, enforced Push/PR cross-repo documentation sync, and refactored IA to 4 top-level routes with collapsed Reference groups.

[hub]: https://github.com/PaeoniaOS/PaeoniaOS
[docs]: https://github.com/PaeoniaOS/docs
[core]: https://github.com/PaeoniaOS/core
[builder]: https://github.com/PaeoniaOS/builder
[gki]: https://github.com/PaeoniaOS/gki-sdk
[devs]: https://github.com/PaeoniaOS/devices
[rec]: https://github.com/PaeoniaOS/recovery
[kdrv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa]: https://github.com/PaeoniaOS/mesa-ohos
[plug]: https://github.com/PaeoniaOS/plugin
[org-gh]: https://github.com/PaeoniaOS/.github
[dev-gh]: https://github.com/PaeoniaOS-Devices/.github
[x-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[x-kern]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[h-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
