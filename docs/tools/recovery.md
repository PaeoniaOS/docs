# PaeoniaOS Graphical Recovery (`PaeoniaOS/recovery`)

[`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) (`Apache-2.0` core + upstream `MIT` LVGL v9.2.2 subset, with unused `lv_font_simsun_{14,16}_cjk.c` pruned) is a chipset-agnostic graphical recovery environment (`PaeoniaOS Recovery`) for OpenHarmony / HarmonyOS porting.

<img class="vp-diagram-light" src="/diagrams/recovery-architecture-light.svg" alt="PaeoniaOS Recovery Architecture (Light)" />
<img class="vp-diagram-dark" src="/diagrams/recovery-architecture-dark.svg" alt="PaeoniaOS Recovery Architecture (Dark)" />

<p class="paeonia-diagram-caption"><a href="/diagrams/recovery-architecture-light.svg" target="_blank" rel="noopener">View full-size light SVG</a> / <a href="/diagrams/recovery-architecture-dark.svg" target="_blank" rel="noopener">dark SVG</a></p>

## Modules & Capabilities

| Area | Details |
| :--- | :--- |
| Touch UI (34 WCAG 2.1 AA screens) | Borderless LVGL v9.2 UI (reference layout tuned for `1440x3200@120fps`, adaptable per display backend), `#D62846` / `#F38FA3` / `#23644C` / obsidian dark palette (`>= 4.5:1`), live English/Chinese toggle, 16x analytical SDF icons, edge-back gestures, idle blanking, and slide-to-unlock. |
| Intro renderer (`rec_intro_anim`, `paeonia_vec_raster.c`) | R-B1 Option-C 120fps flat peony bloom intro using a dynamic row-chunk worker pool (bit-exact between 1-thread and N-thread runs) and precomputed Euclidean SDF wordmark data from SIL OFL 1.1 `Noto Sans Medium`. |
| Boot control & flashing (`rec_boot_ctrl`) | Standard `BCB` / `BCAB` plus extensible one-shot `DJBC` (zero physical GPT writes), OpenHarmony `HDC Sideload`, streaming Sparse/ZIP64 userspace `Fastbootd`, and `liblp` logical partition tooling. |
| Off-mode charging & logs (`rec_charger`, `rec_log_export`) | Split-layer charger UI and thermal/battery FSM reading kernel/SoC charging telemetry, paired with redacted forensic log export. |
| On-device maintenance | Partition mount/backup/restore, file manager, touch terminal, on-demand Wi-Fi with strongest-BSSID selection on multi-node Mesh networks, ARMv8 CRC32/SHA-256 verification, and 6-digit PBKDF2-HMAC-SHA256 PIN lock. |

## Host Build & Three-Mode Verification

All 20 pure-C11 source modules under `core/` (19 `rec_*` modules including standalone `rec_charger`, `rec_boot_ctrl`, and `rec_log_export` from `v0.2.0`, plus `paeonia_vec_raster.c` for the R-B1 Option-C renderer) build and pass three standalone test suites (`test_recovery_core.c`, `test_rec_log_export.c`, `test_charger_mode.c`) on Linux x86_64 under Normal, ASan+UBSan+LSan, and TSan with Ubuntu 24.04's `-D_FORTIFY_SOURCE=3` hardening:

```bash
git clone https://github.com/PaeoniaOS/recovery.git
cd recovery

# Hygiene check and 3-mode host verification suite
make CC=clang verify
```

## Optional Local Build Helpers

### Regenerate the Intro Wordmark SDF Header

Rebuilds `core/include/paeonia_recovery_sdf_data.h` from locally installed OpenType/TrueType fonts (repository ships precomputed data from SIL OFL 1.1 `Noto Sans Medium`):

```bash
python3 -B scripts/gen_wordmark_header.py \
  --font /path/to/NotoSans-Medium.ttf \
  --font-sub /path/to/NotoSans-Regular.ttf \
  --out core/include/paeonia_recovery_sdf_data.h
```

### Fetch Upstream `f2fs-tools 1.17.0` (`GPL-2.0-only`)

Downloads `f2fs-tools` outside Git for target recovery image assembly so `PaeoniaOS/recovery` stays `Apache-2.0` + `MIT`:

```bash
bash scripts/fetch_f2fs_tools.sh
```

## Adapting Recovery to a New SoC

Do not fork `PaeoniaOS/recovery` per device. Place silicon hardware bindings (DRM/KMS atomic modeset, touchscreen, haptics, USB ConfigFS FunctionFS `ACM`+`HDC`+`Fastbootd`, early `.ko` loader, and Stage-1 router) under:

```text
PaeoniaOS-Devices/<vendor>-<soc>-bsp/common/recovery-platform/
```

See the reference binding in [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp/common/recovery-platform`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/tree/main/common/recovery-platform) and the split design in [Recovery & Plugin Isolation](/architecture/recovery-and-plugins).
