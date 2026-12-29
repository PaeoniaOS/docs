# Cross-Silicon Graphical Recovery & Multi-License Plugin Isolation

To keep `PaeoniaOS/core` and per-silicon BSP repos strictly `Apache-2.0`, the graphical recovery environment (`PaeoniaOS Recovery`, `PaeoniaOS/recovery`) and optional copyleft/mixed-license extensions (`PaeoniaOS/plugin`) live in dedicated repositories with explicit layering and runtime boundaries.

## Two-Layer Graphical Recovery (`PaeoniaOS/recovery`)

<img class="vp-diagram-light" src="/diagrams/recovery-architecture-light.svg" alt="PaeoniaOS Recovery Two-Layer Architecture (Light)" />
<img class="vp-diagram-dark" src="/diagrams/recovery-architecture-dark.svg" alt="PaeoniaOS Recovery Two-Layer Architecture (Dark)" />

<ArchitectureDiagram diagram="recovery-layers" />

`PaeoniaOS/recovery` splits silicon-independent recovery logic from SoC hardware drivers.

### Core Layer (`PaeoniaOS/recovery/core/`, `Apache-2.0`)

- Pure C11 implementation spanning `20` core source modules (`19` `rec_*` modules from `v0.2.0` — including `rec_charger`, `rec_boot_ctrl`, `rec_log_export`, and `rec_intro_anim` — plus `paeonia_vec_raster.c` for the R-B1 120fps flat peony bloom renderer across 34 WCAG 2.1 AA screens). Builds on Linux x86_64 hosts or ARM64 targets with zero SoC headers.
- Borderless LVGL v9.2 touch UI (`third_party/lvgl/` upstream LVGL v9.2.2 `MIT` subset, unused `lv_font_simsun_{14,16}_cjk.c` pruned) with OLED pure-black default and soft light themes, live English/Chinese switching, 16x analytical SDF icons, full-screen edge-back gestures, and a multi-threaded `120fps` intro renderer (`rec_intro_anim`) whose 1-thread and N-thread outputs are bit-exact.
- `rec_charger` separates the off-mode charging FSM UI and thermal/battery protection from SoC power drivers; `rec_boot_ctrl` handles dynamic A/B slot switching (`BCB` / `BCAB` / extensible one-shot `DJBC`) without writing physical GPT partition tables.
- Includes OpenHarmony `HDC Sideload`, streaming Sparse/ZIP64 userspace `Fastbootd`, `liblp` logical partition tools, backup/restore, file manager, touch terminal, on-demand Wi-Fi, and a 6-digit PBKDF2-HMAC-SHA256 PIN lock.
- Wordmark SDF data is precomputed reproducibly from SIL OFL 1.1 `Noto Sans Medium` (zero proprietary fonts). Upstream `f2fs-tools 1.17.0` (`GPL-2.0-only`) is excluded from Git and fetched at image-build time via `scripts/fetch_f2fs_tools.sh`.

### Silicon Adaptation Layer (`PaeoniaOS-Devices/<vendor>-<soc>-bsp/common/recovery-platform/`, `Apache-2.0`)

Holds per-SoC hardware bindings separately from the core recovery layer. On `XRING O1`, `common/recovery-platform/` contains `25` files (`10` host-tested hardware binding sources plus the `stage1-init/` router) covering DRM/KMS atomic modeset, touchscreen and linear haptics, USB ConfigFS FunctionFS (`ACM` + `HDC` + `Fastbootd`), early `.ko` DAG loading, charger telemetry, and Stage-1 boot routing.

Build and host-test commands are in [PaeoniaOS Graphical Recovery](/tools/recovery).

## Optional Multi-License Plugins (`PaeoniaOS/plugin`)

Optional hardware features derived from strong-copyleft upstream projects (such as `GPL-2.0-or-later`) live in [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) instead of `PaeoniaOS/core` or `*-bsp`:

| Boundary Layer | Mechanism | License Implication |
| :--- | :--- | :--- |
| Repository & Storage | Isolated per plugin directory (no static linking into `core` or `*-bsp`, per `GPLv2 Section 2`): top-level `Makefile`, `scripts/`, and `registry/plugins.json` are `Apache-2.0`; each plugin under `plugins/<id>/` carries its own `LICENSE`, `NOTICE`, and `plugin.json`. | Hosting `cb1-hdr` in `PaeoniaOS/plugin` leaves `PaeoniaOS/core` and `*-bsp` pure `Apache-2.0` in source form. |
| In-Process Runtime (`dlopen`) | Dynamically loading a `GPL-2.0-or-later` shared library (e.g. `libuniohos_cb1_hdr.so`) into an `Apache-2.0` host process. | Combined runtime operates under `GPL-3.0-or-later` compatibility (via the "or later" clause, since `Apache-2.0` is compatible with `GPL-3.0`). |
| Out-of-Process Runtime (CLI / IPC) | Running the plugin as a standalone process over CLI/IPC, or omitting it at build time. | Host process remains `Apache-2.0` at runtime. |

See [Optional Plugins (`PaeoniaOS/plugin`)](/tools/plugins) for `cb1-hdr` sink modes (`SINK=generic` vs `SINK=xring-o1`) and plugin submission rules.
