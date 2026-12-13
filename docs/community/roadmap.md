# Engineering Roadmap (Priority & Dependency Queue)

UniOHOS tracks engineering work strictly by **priority tier** and **explicit technical dependency order** rather than calendar estimates. Each milestone ships only after host/device regression tests and hygiene gates pass.

## Stream 1: Cross-Silicon Core Generalization & Builder Automation (`UniOHOS/core` -> `builder`)

| Priority | Work Item | Upstream Prerequisite | Target Repositories & Verification Gate |
| :---: | :--- | :--- | :--- |
| **P0** | Parameterize remaining `dijun_*` reference defaults in `UniOHOS/core` (default UDC paths in `usb-udc-guard`, Mali path probing in `hybris-bridge`, `capabilities.json`-driven `smart_chg` sysfs bindings in `control-center`). | None (ready for incremental PRs) | [`UniOHOS/core`](https://github.com/UniOHOS/core) + [`UniOHOS/devices`](https://github.com/UniOHOS/devices) (`make -C device-parts/bootanimation/native-player test-cpu`, `check_hygiene.py`) |
| **P1** | Implement end-to-end **Approach A** (`uniohos-open-base-<arch>.erofs`) automated build recipes and CI artifact verification on top of `open-base-info`. | Core P0 parameterization for target arch (`arm64` / `x86_64`) | [`UniOHOS/builder`](https://github.com/UniOHOS/builder) + [`UniOHOS/core`](https://github.com/UniOHOS/core) (`unittest` + `fsck.erofs` SHA-256 roundtrip) |
| **P1** | Extend **Approach B** `byof-plan` from deterministic offline planning (`--dry-run`) to reproducible local EROFS/super synthesis runners with strict `ro,norecovery` assertions. | `fs-tools` `64KB PTE_CONT` packer + `gki-sdk` gates | [`UniOHOS/builder`](https://github.com/UniOHOS/builder) + [`UniOHOS/gki-sdk`](https://github.com/UniOHOS/gki-sdk) (`R1 == R2` deterministic pack verification) |

## Stream 2: Multi-Silicon & Multi-Form-Factor Expansion (`UniOHOS-Devices`)

| Priority | Work Item | Dependency Chain | Target Repositories & Verification Gate |
| :---: | :--- | :--- | :--- |
| **P0** | Advance **Huawei Qingyun L420x (`qingyun-l420x` / Kirin 9000C)** from Stage 1 (`Ethernet serial + HDC`) to **Stage 2** (DRM/KMS laptop panel display, `ION` compatibility, SSD `fstab`, built-in keyboard/touchpad input, and `UniOHOS/devices` manifest registration). | Merge open Kirin 9000C Stage 1 BSP/Kernel PRs -> Core P0 parameterization | [`hisilicon-kirin9000c-bsp`](https://github.com/UniOHOS-Devices/hisilicon-kirin9000c-bsp), [`hisilicon-kirin9000c-kernel`](https://github.com/UniOHOS-Devices/hisilicon-kirin9000c-kernel), [`UniOHOS/devices`](https://github.com/UniOHOS/devices) |
| **P1** | Close remaining `Stage 3` peripheral tail items on **Xiaomi 15S Pro (`dijun`)** (GNSS whitelist autostart, full SCP sub-sensor catalog, IR service autostart) and validate deep-sleep standby budget (`< 1% CPU`) for **Stage 4** closure. | Existing Day-0 `SELinux Enforcing=1` baseline + `UniOHOS/uniodeck` regression harness | [`xiaomi-xring-o1-bsp`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp), [`UniOHOS/uniodeck`](https://github.com/UniOHOS/uniodeck) |
| **P2** | Reuse `xiaomi-xring-o1-{bsp,kernel}` across sibling `XRING O1` tablets (`profiles/xiaomi/<codename>/` + distinct `dtbo_target`) with zero duplicated `common/` code. | Core P0 + `dijun` Stage 3 convergence | [`xiaomi-xring-o1-bsp`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp), [`UniOHOS/devices`](https://github.com/UniOHOS/devices) |
| **P2** | Onboard additional silicon families (**Qualcomm Snapdragon**, **MediaTek Dimensity**, **Rockchip**, and **`x86_64` PCs**) via New Device Intake issues and dedicated `UniOHOS-Devices/<vendor>-<soc>-{bsp,kernel}` pairs. | Stage 0/1 bring-up evidence + Intake review | [`UniOHOS/.github/issues`](https://github.com/UniOHOS/.github/issues), [`UniOHOS-Devices`](https://github.com/UniOHOS-Devices) |

## Stream 3: Pure Open-Source Approach A, Mesa & Open-Silicon `K/U/F` Replacement

1. **Mesa Fallback & DRM/KMS Parity (`P0 -> P1`)**: Harden zero-copy `PanVK` / `Turnip` / `RADV` / `ANV` paths in `UniOHOS/core/hybris-bridge` so Stage 2 boots identically with zero proprietary GPU libraries.
2. **K/U/F Driver Replacement Integration (`P1 -> P2`)**: Expand `UniOHOS-Devices/xiaomi-xring-o1-bsp` consumption of OS-neutral U-track (`vpu-stateless`, `npu-nnrt`, `npu-timvx-aot`, `open-batterysecret`) and F-track (`cirrus-csdsp`, `vdsp-xrp`, `isp-overlay`) libraries behind clean `Sidecar` / `VDI` boundaries.
3. **Linux 7.x `K7` Kernel Readiness (`P2`)**: Maintain zero-KMI-drift `6.18.32-4k` stacks while auditing `K7` symbol and struct transitions offline via `audit_k7_readiness.py` and `gki-btf-diff`.

## Stream 4: Good First Contributions (Zero Rare Hardware Required)

External contributors can land high-impact PRs on a standard Linux `x86_64` or `arm64` host without owning specialized target phones:

| Area | Good First Contribution Scope | Target Repo | Local Verification Command |
| :--- | :--- | :--- | :--- |
| **GKI Offline Gates** | Add ELF64 edge-case unit tests or extend BTF / DTBO diagnostics in pure Python. | `UniOHOS/gki-sdk` | `python3 -m unittest discover -s tests -v` |
| **Manifest & Schema** | Improve error diagnostics in `uniohos-builder` or add schema test fixtures for non-A/B laptops/SBCs. | `UniOHOS/builder` | `python3 -m unittest discover -s tests -v` |
| **Graphical Recovery UI** | Polish LVGL v9.2 layouts, translations, or add unit assertions in `tests/test_recovery_core.c`. | `UniOHOS/recovery` | `make CC=clang verify` |
| **Host Workbench & MCP** | Extend `offline-simulation-v2` deterministic fixtures or UI accessibility in `@uniodeck/ui`. | `UniOHOS/uniodeck` | `cargo test --workspace` (control plane); `pnpm install --frozen-lockfile && pnpm --filter @uniodeck/ui typecheck && pnpm --filter @uniodeck/ui test` (UI) |
| **Optional Plugins** | Add host sanitizer test vectors or build generic plugin adapters (`SINK=generic`). | `UniOHOS/plugin` | `make hygiene && make all && make test` |
| **Bilingual Portal & Guides** | Improve English/Chinese technical clarity, troubleshooting FAQs, or architecture diagrams. | `UniOHOS/docs` | `npm install && npm run docs:build && python3 scripts/check_hygiene.py` (run `npm install` on first clone) |
