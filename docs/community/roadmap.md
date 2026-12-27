# Engineering Roadmap (Priority & Dependency Queue)

PaeoniaOS tracks engineering work strictly by **priority tier** and **explicit technical dependency order** rather than calendar estimates. Each milestone ships only after host/device regression tests and hygiene gates pass.

## Stream 1: Cross-Silicon Core Generalization & Builder Automation (`PaeoniaOS/core` -> `builder`)

| Priority | Work Item | Upstream Prerequisite | Target Repositories & Verification Gate |
| :---: | :--- | :--- | :--- |
| **P0** | Parameterize remaining `dijun_*` reference defaults in `PaeoniaOS/core` (default UDC paths in `usb-udc-guard`, Mali path probing in `hybris-bridge`, `capabilities.json`-driven `smart_chg` sysfs bindings in `control-center`). | None (ready for incremental PRs) | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) + [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) (`make -C device-parts/bootanimation/native-player test-cpu`, `check_hygiene.py`) |
| **P1** | Implement end-to-end **Approach A** (`paeonia-ohos-open-base-<arch>.erofs`, legacy compat: `uniohos-open-base-<arch>.erofs`) automated build recipes and CI artifact verification on top of `open-base-info` and `ohos-plan`. | Core P0 parameterization for target arch (`arm64` / `x86_64`) | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) + [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) (`unittest` + `fsck.erofs` SHA-256 roundtrip) |
| **P1** | Extend **Approach B** `byof-plan` from deterministic offline planning (`--dry-run`) to reproducible local EROFS/super synthesis runners with strict `ro,norecovery` assertions. | Unified 16-worker EROFS packer (`fs-tools`) + `gki-sdk` gates | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) + [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) (`R1 == R2` deterministic pack verification) |

## Stream 2: Multi-Silicon & Multi-Form-Factor Expansion (`PaeoniaOS-Devices`)

| Priority | Work Item | Dependency Chain | Target Repositories & Verification Gate |
| :---: | :--- | :--- | :--- |
| **P0** | Advance **Huawei Qingyun L420x (`qingyun-l420x` / Kirin 9000C)** from Stage 1 (CPU/DRM live frames on unmodified stock UOS `5.10.97`, SSH/SCP primary, `/dev/sdd7` data) to **Stage 2** (unblock RenderService `SA10` visibility for native OpenHarmony first frame, built-in keyboard/touchpad input HAL, Wi-Fi/audio, and `PaeoniaOS/devices` manifest registration; `GPU/HVGR` remains `Not started`). | Resolve RenderService `SA10` visibility blocker -> Core P0 parameterization | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp), [`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel), [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) |
| **P1** | Close remaining `Stage 3` peripheral tail items on **Xiaomi 15S Pro (`dijun`)** (Type-C `DP-1` `6.18.67-4k` link-status retest, GNSS whitelist autostart, full SCP sub-sensor catalog, IR service autostart) and validate deep-sleep standby budget (`< 1% CPU`) for **Stage 4** closure. | Existing Day-0 `SELinux Enforcing=1` baseline | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) |
| **P2** | Reuse `xiaomi-xring-o1-{bsp,kernel}` across sibling `XRING O1` tablets (`profiles/xiaomi/<codename>/` + distinct `dtbo_target`) with zero duplicated `common/` code. | Core P0 + `dijun` Stage 3 convergence | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp), [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) |
| **P2** | Onboard additional silicon families (**Qualcomm Snapdragon**, **MediaTek Dimensity**, **Rockchip**, and **`x86_64` PCs**) via New Device Intake issues and dedicated `PaeoniaOS-Devices/<vendor>-<soc>-{bsp,kernel}` pairs. | Stage 0/1 bring-up evidence + Intake review | [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues), [`PaeoniaOS-Devices`](https://github.com/PaeoniaOS-Devices) |

## Stream 3: Pure Open-Source Approach A, Mesa & Open-Silicon `K/U/F` Replacement

1. **Mesa Fallback & DRM/KMS Parity (`P0 -> P1`)**: Harden zero-copy `PanVK` / `Turnip` / `RADV` / `ANV` paths in `PaeoniaOS/core/hybris-bridge` so Stage 2 boots identically with zero proprietary GPU libraries.
2. **K/U/F Driver Replacement Integration (`P1 -> P2`)**: Expand `PaeoniaOS-Devices/xiaomi-xring-o1-bsp` consumption of OS-neutral U-track (`vpu-stateless`, `npu-nnrt`, `npu-timvx-aot`, `open-batterysecret`) and F-track (`cirrus-csdsp`, `vdsp-xrp`, `isp-overlay`) libraries behind clean `Sidecar` / `VDI` boundaries.
3. **Linux 7.x `K7` Kernel Readiness (`P2`)**: Maintain zero-KMI-drift `6.18.32-4k / 6.18.67-4k LTS` stacks while auditing `K7` symbol and struct transitions offline via `audit_k7_readiness.py` and `gki-btf-diff`.
4. **Phase-2 Open Container & Pure-OSS Pivot Criteria (`P1 -> P2`)**: Align the reserved `container-oss` slot with `Waydroid 1.6.3 / Lepton / Redroid` and MIT `hapsigner-rs`; major investment pivots to pure-OSS `ohos-oss` once at least 2 of 3 objective criteria are met (`>= 2/3`): (1) open-source compatibility layer covers mainstream daily-driver apps (can stably run core daily apps), (2) open-source `window_scene_board` and system application suite reach community-sustainable maintainability, and (3) local BYOF synthesis becomes unsustainable due to upstream constraints (or the open-source stack reaches parity with consumer-grade experience) — see [Approach A vs Approach B](/guide/byof-workflow).

## Stream 4: Good First Contributions (Zero Rare Hardware Required)

External contributors can submit PRs on a standard Linux `x86_64` or `arm64` host without owning specialized target phones:

| Area | Good First Contribution Scope | Target Repo | Local Verification Command |
| :--- | :--- | :--- | :--- |
| **GKI Offline Gates** | Add ELF64 edge-case unit tests or extend BTF / DTBO diagnostics in pure Python. | `PaeoniaOS/gki-sdk` | `python3 -m unittest discover -s tests -v` |
| **Manifest & Schema** | Improve error diagnostics in `paeonia-builder` or add schema test fixtures for non-A/B laptops/SBCs. | `PaeoniaOS/builder` | `python3 -m unittest discover -s tests -v` |
| **Graphical Recovery UI** | Polish LVGL v9.2 layouts, translations, or add unit assertions in `tests/test_recovery_core.c`. | `PaeoniaOS/recovery` | `make CC=clang verify` |
| **Optional Plugins** | Add host sanitizer test vectors or build generic plugin adapters (`SINK=generic`). | `PaeoniaOS/plugin` | `make hygiene && make all && make test` |
| **Bilingual Portal & Guides** | Improve English/Chinese technical clarity, troubleshooting FAQs, or architecture diagrams. | `PaeoniaOS/docs` | `npm install && npm run docs:build && python3 scripts/check_hygiene.py` (run `npm install` on first clone) |
