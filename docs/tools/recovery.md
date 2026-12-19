# PaeoniaOS Graphical Recovery (`PaeoniaOS/recovery`)

[`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) (`Apache-2.0` core + verbatim `MIT` LVGL v9.2.2 subset) is a chipset-agnostic graphical recovery engine built for OpenHarmony / HarmonyOS porting workflows.

<div class="paeonia-diagram-wrap">

![PaeoniaOS Graphical Recovery 20 Modules and Dynamic A/B Slot FSM](/diagrams/recovery-architecture.svg)

</div>

<p class="paeonia-diagram-caption"><a href="/docs/diagrams/recovery-architecture.svg" target="_blank" rel="noopener">View full-size SVG diagram</a></p>

## 1. Key Capabilities

- **Modern High-Refresh Touch UI (34 WCAG 2.1 AA Screens)**: Borderless LVGL v9.2 interface (reference layout tuned for `1440x3200@120fps`, adaptable per display backend), **34 screens refactored in Crimson `#D62846` / Blush `#F38FA3` / Pine Jade `#23644C` / Obsidian (`WCAG 2.1 AA >= 4.5:1`)**, live English/Chinese switching, 16x analytical SDF icons, edge-back gestures, idle blanking, and slide-to-unlock.
- **Deterministic Multi-Threaded Intro Renderer (`rec_intro_anim` + `paeonia_vec_raster.c`)**: R-B1 Option-C 120fps flat peony bloom intro with dynamic row-chunk worker pool (bit-exact 1-thread vs N-thread output) and SIL OFL 1.1 `Noto Sans Medium` precomputed Euclidean SDF wordmark data.
- **Multi-Protocol Dynamic A/B Boot Control & Flashing (`rec_boot_ctrl`)**: Standard `BCB` / `BCAB` plus extensible platform one-shot `DJBC` (zero physical GPT writes), OpenHarmony **`HDC Sideload`**, streaming Sparse/ZIP64 userspace **`Fastbootd`**, and `liblp` logical partition tooling.
- **Off-Mode Charging State Machine & Forensic Guardrails (`rec_charger`)**: Split-layer charger UI & thermal/battery FSM paired with kernel/SoC charging telemetry and redacted forensic log export (`rec_log_export`).
- **On-Device Maintenance**: Partition mount/backup/restore, file manager, touch terminal, on-demand Wi-Fi with strongest-BSSID selection for multi-node Mesh networks, ARMv8 CRC32/SHA-256 verification, and 6-digit PBKDF2-HMAC-SHA256 PIN lock.

## 2. Host Build & Three-Mode Verification

All **20** pure-C11 core source modules in `core/` (19 `rec_*` modules including standalone `rec_charger`, `rec_boot_ctrl`, and `rec_log_export` shipped in `v0.2.0`, plus `paeonia_vec_raster.c` added for the R-B1 Option C peony bloom renderer) compile and pass three standalone test suites (`test_recovery_core.c`, `test_rec_log_export.c`, and `test_charger_mode.c`) directly on a Linux x86_64 host under **Normal**, **ASan+UBSan+LSan**, and **TSan** with Ubuntu 24.04's `-D_FORTIFY_SOURCE=3` hardening:

```bash
git clone https://github.com/PaeoniaOS/recovery.git
cd recovery

# Run hygiene check and 3-mode host verification suite
make CC=clang verify
```

## 3. Optional Local Build Helpers

- **Regenerate the Intro Wordmark SDF Header** from any locally installed OpenType/TrueType font (default ships precomputed from SIL OFL 1.1 `Noto Sans Medium`):
  ```bash
  python3 -B scripts/gen_wordmark_header.py --font /path/to/NotoSans-Medium.ttf --font-sub /path/to/NotoSans-Regular.ttf --out core/include/paeonia_recovery_sdf_data.h
  ```
- **Fetch Upstream `f2fs-tools 1.17.0` (`GPL-2.0-only`)** outside Git for target recovery image assembly (keeps `PaeoniaOS/recovery` pure `Apache-2.0` + `MIT`):
  ```bash
  bash scripts/fetch_f2fs_tools.sh
  ```

## 4. Adapting Recovery to a New SoC

Never fork `PaeoniaOS/recovery` per device. Implement your silicon hardware bindings (DRM/KMS atomic modeset, touchscreen, haptics, USB ConfigFS FunctionFS `ACM`+`HDC`+`Fastbootd`, early `.ko` loader, and Stage-1 router) under:

```text
PaeoniaOS-Devices/<vendor>-<soc>-bsp/common/recovery-platform/
```

See the reference implementation in [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp/common/recovery-platform`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/tree/main/common/recovery-platform), pair host regression verification with [`PaeoniaOS/uniodeck`](/tools/uniodeck), and review the architectural overview in [Recovery & Plugin Isolation](/architecture/recovery-and-plugins).
