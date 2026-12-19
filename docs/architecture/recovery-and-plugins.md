# Cross-Silicon Graphical Recovery & Multi-License Plugin Isolation

Two subsystems require extra architectural care to keep `PaeoniaOS/core` and per-silicon BSP repositories clean and license-pure: the **graphical recovery environment** (`PaeoniaOS/recovery`) and **optional copyleft/mixed-license plugins** (`PaeoniaOS/plugin`).

## 1. Two-Layer Graphical Recovery (`PaeoniaOS/recovery`)

<ArchitectureDiagram diagram="recovery-layers" />

`PaeoniaOS/recovery` cleanly separates silicon-independent recovery logic from SoC hardware drivers:

- **Core Layer (`PaeoniaOS/recovery/core/`, `Apache-2.0`)**:
  - Pure-C11 implementation (`20` core source modules: `19` `rec_*` modules from `v0.2.0` plus `paeonia_vec_raster.c` for the R-B1 120fps flat peony bloom renderer across 34 WCAG 2.1 AA screens) compiling on any Linux x86_64 host or ARM64 target with zero SoC headers.
  - **UI & Rendering**: Borderless LVGL v9.2 touch interface (`third_party/lvgl/` verbatim `MIT` subset), OLED pure-black default and soft light themes, live English/Chinese switching, 16x analytical SDF icons, full-screen edge-back gestures, and a multi-threaded `120fps` intro renderer (`rec_intro_anim`) with deterministic 1-thread vs N-thread bit-exact output.
  - **Off-Mode Charging State Machine & Dynamic A/B Slot Control (`rec_charger` / `rec_boot_ctrl`)**: Separates off-mode charger FSM UI and battery/thermal protection cleanly from SoC power drivers, and coordinates dynamic A/B slot switching (`BCB` / `BCAB` / extensible one-shot `DJBC`) without writing physical GPT partition tables.
  - **Protocols & Maintenance**: OpenHarmony `HDC Sideload`, streaming Sparse/ZIP64 userspace `Fastbootd`, `liblp` logical partition tools, partition backup/restore, file manager, touch terminal, lazy on-demand Wi-Fi, and a 6-digit PBKDF2-HMAC-SHA256 PIN gate.
  - **Font & Tooling License Hygiene**: Ships precomputed Euclidean SDF wordmark data generated reproducibly from **SIL OFL 1.1 `Noto Sans Medium`** (zero proprietary fonts). Upstream **`f2fs-tools 1.17.0` (`GPL-2.0-only`)** is never committed to Git and is fetched externally at image-build time via `scripts/fetch_f2fs_tools.sh`.
- **Silicon Adaptation Layer (`PaeoniaOS-Devices/<vendor>-<soc>-bsp/common/recovery-platform/`, `Apache-2.0`)**:
  - Keeps SoC hardware bindings isolated (for XRING O1: `10` host-tested hardware binding sources out of `25` files total in `common/recovery-platform/`, including the `stage1-init/` router) covering DRM/KMS atomic modeset, touchscreen and linear haptics bindings, USB ConfigFS FunctionFS (`ACM` + `HDC` + `Fastbootd`), early `.ko` DAG loading, charger telemetry, and Stage-1 smart boot routing.

See [PaeoniaOS Graphical Recovery](/tools/recovery) for build/host-test commands and [UnioDeck Device Workbench](/tools/uniodeck) for host-side recovery and early-boot test automation.

## 2. Optional Multi-License Plugins (`PaeoniaOS/plugin`)

Some optional hardware features build on upstream open-source projects carrying strong copyleft licenses (such as `GPL-2.0-or-later`). Placing them inside `PaeoniaOS/core` or `*-bsp` would muddy the pure `Apache-2.0` license posture of core repositories.

[`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) solves this with explicit structural and runtime boundaries:

| Boundary Layer | Legal / Technical Mechanism | Implication |
| :--- | :--- | :--- |
| **Repository & Storage Level** | **Mere Aggregation (`GPLv2 Section 2`)**: Top-level scaffolding (`Makefile`, `scripts/`, `registry/plugins.json`) is `Apache-2.0`; each plugin under `plugins/<id>/` is self-contained with its own `LICENSE`, `NOTICE`, and `plugin.json`, and is never statically linked into `PaeoniaOS/core` or `*-bsp`. | Keeping `cb1-hdr` in `PaeoniaOS/plugin` does not alter the `Apache-2.0` license of `PaeoniaOS/core` or `*-bsp` in source form. |
| **Runtime — In-Process (`dlopen`)** | Dynamically loading a `GPL-2.0-or-later` shared library (e.g., `libuniohos_cb1_hdr.so`) into an `Apache-2.0` host process. | Combined runtime work operates under **`GPL-3.0-or-later`** compatibility (via the "or later" clause, since `Apache-2.0` is compatible with `GPL-3.0`). |
| **Runtime — Out-of-Process (CLI / IPC)** | Executing the plugin as a standalone process communicating over CLI or IPC, or omitting the optional plugin entirely. | Keeps the host process strictly **`Apache-2.0`** at runtime. |

See [Optional Plugins (`PaeoniaOS/plugin`)](/tools/plugins) for `cb1-hdr` sink modes (`SINK=generic` vs `SINK=xring-o1`) and plugin contribution steps.
