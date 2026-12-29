---
title: Recovery & Plugin Isolation Architecture
description: Two-layer cross-silicon graphical recovery split (Apache-2.0 C11 core vs per-SoC recovery-platform) and per-directory multi-license plugin isolation.
---

# Recovery & Plugin Isolation Architecture

This page defines two physical isolation boundaries: decoupling cross-silicon graphical recovery (`PaeoniaOS/recovery`) from SoC hardware drivers, and isolating copyleft optional plugins (`PaeoniaOS/plugin`) from `Apache-2.0` core and BSP trees. Input is a recovery/charger boot handoff or optional plugin request; output is a verified flashing/diagnostic session or isolated runtime plugin. Neither repository embeds proprietary fonts, vendor blobs, or statically linked copyleft libraries inside `PaeoniaOS/core`.

<img class="vp-diagram-light" src="/diagrams/recovery-architecture-light.svg" alt="PaeoniaOS graphical recovery two-layer architecture (light)" />
<img class="vp-diagram-dark" src="/diagrams/recovery-architecture-dark.svg" alt="PaeoniaOS graphical recovery two-layer architecture (dark)" />

<ArchitectureDiagram diagram="recovery-layers" />

## Source & Symbol Anchors

| Responsibility | Repo & Path | Key Symbol |
| :--- | :--- | :--- |
| BCB / DJBC | `recovery`: `core/include/` `rec_boot_ctrl.h` | `djbc_block_t`, `rec_bcb_parse()` |
| Charger FSM | `recovery`: `core/include/` `rec_charger.h` | `rec_charger_fsm_tick()` |
| Fastbootd | `recovery`: `core/include/` `rec_fastbootd.h` | Sparse/ZIP64 Fastbootd |
| HDC Sideload | `recovery`: `core/include/` `rec_hdc_sideload.h` | OHOS sideload receiver |
| `liblp` | `recovery`: `core/include/` `rec_liblp.h` | `super` metadata parser |
| Log export | `recovery`: `core/include/` `rec_log_export.h` | Redacted log exporter |
| Intro raster | `recovery`: `core/src/` `paeonia_vec_raster.c` | 120fps SDF renderer |
| `f2fs-tools` | `recovery`: `scripts/` `fetch_f2fs_tools.sh` | External `GPL-2.0` fetch |
| HDR plugin | `plugin`: `plugins/cb1-hdr/include/` `uniohos_cb1_hdr.h` | `dijun_sink_mode_t` |

## Two-Layer Cross-Silicon Recovery Split

| Layer | Path | Scope |
| :--- | :--- | :--- |
| Core (`Apache-2.0`) | `recovery/core/` | C11 LVGL UI, boot ctrl, charger, HDC/Fastbootd |
| SoC binding | `<soc>-bsp/common/recovery-platform/` | DRM/KMS, touch, USB FunctionFS, early `.ko` |
| External GPL tool | `scripts/fetch_f2fs_tools.sh` | Out-of-tree `f2fs-tools` (`GPL-2.0-only`) |

Core compiles with zero SoC headers and passes 3-mode host sanitizers (`Normal`, `ASan+UBSan+LSan`, `TSan`). Build commands live in [PaeoniaOS Recovery](/tools/recovery).

## Multi-License Plugin Isolation (`PaeoniaOS/plugin`)

Optional copyleft plugins (such as `GPL-2.0-or-later` `cb1-hdr`) stay isolated under `PaeoniaOS/plugin/plugins/<id>/`:

| Boundary | Mechanism | License Scope |
| :--- | :--- | :--- |
| Repo / dir | Own `LICENSE` & `NOTICE` (no static link) | `core` & `*-bsp` stay `Apache-2.0` |
| `dlopen` | Load `GPL-2.0+` `.so` in `Apache-2.0` host | Combined process `GPL-3.0+` |
| CLI / IPC | Separate process or omitted at build | Host stays pure `Apache-2.0` |

## Failure Isolation

| Symptom | First Check | Recovery Action |
| :--- | :--- | :--- |
| Recovery UI fails to render | `recovery-platform/` DRM/KMS log | Check dumb buffer format & panel power sequence |
| Charger mode blocks boot | `rec_charger_fsm_boot_block_reason()` | Inspect battery voltage/temp telemetry threshold |
| `f2fs-tools` missing in image | `scripts/fetch_f2fs_tools.sh` | Run external fetch outside Git tree before packing |
| License boundary violation | `git status` & `Makefile` link flags | Keep plugin in `plugins/<id>/`; never static-link into core |
