---
title: PaeoniaOS Recovery (PaeoniaOS/recovery)
description: Host sanitizer verification, optional helper scripts, and SoC binding guide for the pure-C11 LVGL v9.2 PaeoniaOS Recovery.
---

# PaeoniaOS Recovery (`PaeoniaOS/recovery`)

[`PaeoniaOS/recovery`][rec] (`Apache-2.0` C11 core + `MIT` LVGL v9.2.2 subset) is the hardware-agnostic graphical recovery environment. Architecture split and symbol anchors live in [Recovery & Plugin Isolation](/reference/concepts/recovery-and-plugins).

## Core Capabilities

| Module Group | Scope |
| :--- | :--- |
| Touch UI (`rec_ui.c`) | Borderless LVGL v9.2, bilingual, WCAG 2.1 AA, SDF icons |
| Intro (`paeonia_vec_raster.c`) | 120fps flat peony SDF renderer (`Noto Sans` SIL OFL 1.1) |
| Flashing (`rec_boot_ctrl.c`) | `BCB`/`BCAB`/`DJBC`, HDC Sideload, Fastbootd, `liblp` |
| Charger & logs (`rec_charger.c`) | Offline charger FSM & redacted `rec_log_export` |
| Maintenance | Backup/restore, file mgr, terminal, Wi-Fi, PIN lock |

## Host Verification (3-Mode Sanitizers)

Requires `clang` and `make` (runs `Normal`, `ASan+UBSan+LSan`, and `TSan` with `-D_FORTIFY_SOURCE=3`):

```bash
git clone https://github.com/PaeoniaOS/recovery.git && cd recovery
make CC=clang verify
```

## Optional Helper Scripts

- **Regenerate wordmark SDF header** (requires Python packages `numpy` and `fonttools`; set `FONT_MEDIUM` and `FONT_REGULAR` to local `.ttf` files):

```bash
python3 -B scripts/gen_wordmark_header.py \
  --font "$FONT_MEDIUM" --font-sub "$FONT_REGULAR" \
  --out core/include/paeonia_recovery_sdf_data.h
```

- **Fetch upstream `f2fs-tools` (`GPL-2.0-only`)** outside Git for target image builds:

```bash
bash scripts/fetch_f2fs_tools.sh
```

## Binding a New SoC

Never fork `PaeoniaOS/recovery` per device. Place DRM/KMS, touch, haptics, USB FunctionFS, and early `.ko` bindings under `PaeoniaOS-Devices/<vendor>-<soc>-bsp/common/recovery-platform/` (reference: [`xiaomi-xring-o1-bsp`][xring-rec]).

[rec]: https://github.com/PaeoniaOS/recovery
[xring-rec]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/tree/main/common/recovery-platform
