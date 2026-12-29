# Engineering Roadmap

Work is ordered strictly by priority tier and technical dependency with no calendar estimates. Items merge after passing host or on-device regression tests and repository hygiene gates.

## Core, Shared Drivers & Builder (`PaeoniaOS`)

| Priority | Work Item | Prerequisite | Target & Verification Gate |
| :---: | :--- | :--- | :--- |
| **P0** | Parameterize remaining `dijun_*` defaults in `PaeoniaOS/core` (`usb-udc-guard` UDC paths, `hybris-bridge` GPU library probing, `capabilities.json`-driven `smart_chg` sysfs bindings in `control-center`). | None | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) + [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) (`make -C device-parts/bootanimation/native-player test-cpu`, `check_hygiene.py`) |
| **P1** | Implement automated **Route A (Pure OSS)** (`paeonia-ohos-open-base-<arch>.erofs`, compat alias `uniohos-open-base-<arch>.erofs`) build recipes and CI artifact verification on top of `open-base-info`, `ohos-plan`, and `PaeoniaOS/PaeoniaOS` manifests. | Core P0 parameterization for target arch (`arm64` / `x86_64`) | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) + [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) (`unittest` + `fsck.erofs` SHA-256 roundtrip) |
| **P1** | Advance **Route B (Local BYOF)** `byof-plan` from offline `--dry-run` planning to deterministic local EROFS/`super` synthesis runners with `ro,norecovery` assertions. | Unified 16-worker EROFS packer (`fs-tools`) + `gki-sdk` gates | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) + [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) (`R1 == R2` deterministic pack verification) |
| **P1** | Consolidate shared OpenHarmony Linux kernel drivers in `PaeoniaOS/ohos-kernel-drivers` and Mesa WSI patches / ICD templates in `PaeoniaOS/mesa-ohos` across silicon families. | Target SoC kernel / DRM-KMS baseline | [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers), [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) (`reusable-hygiene-gate.yml` + build checks) |

## Multi-Silicon `2+2` Device Expansion (`PaeoniaOS-Devices`)

Active `2+2` workspaces span 9 silicon families and 13 confirmed devices (including shared `qualcomm-common`).

| Priority | Work Item | Dependency Chain | Target Repositories |
| :---: | :--- | :--- | :--- |
| **P0** | Advance **Huawei Qingyun L420x (`qingyun-l420x` / Kirin 9000C)** from Stage 1 (unmodified stock UOS `5.10.97`, CPU/DRM live frames, SSH/SCP primary, `/dev/sdd7` data) to Stage 2: resolve RenderService `SA10` visibility blocker for native OpenHarmony first frame, add keyboard/touchpad input HAL, Wi-Fi/audio, and register in `PaeoniaOS/devices` (`GPU/HVGR` remains not started; GPL-3.0 HDI VDI stays excluded). | Resolve `SA10` visibility blocker -> Core P0 parameterization | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp), [`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel), [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) |
| **P1** | Close remaining `Stage 3` peripheral tail items on **Xiaomi 15S Pro (`dijun`)** (Type-C `DP-1` `6.18.67-4k` link-status retest, GNSS whitelist autostart, full SCP sub-sensor catalog, `ir-spi` autostart) and validate deep-sleep standby (`< 1% CPU`) for Stage 4. | Verified Day-0 `SELinux Enforcing=1` baseline | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) |
| **P1** | Advance **Xiaomi Pad 7 Ultra (`jinghu` / `XRING O1`)** beyond Slot-A hardware-verified unplugged boot (`3200x2136@120Hz` SceneBoard, `120Hz` THP touch, `hdcd`, persistent `o80_data_a`) and bring up sibling `violin` (`2+2` ready) while sharing `xiaomi-xring-o1-{bsp,kernel}` with zero duplicated `common/` code. | Core P0 + `dijun` Stage 3 convergence | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp), [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) |
| **P1 -> P2** | Close remaining Stage 3 tail items on **Huawei MatePad Air 2024 (Soft Light Edition)** (`bky-w20n` / `Kirin T90`): `6.18.67-lts` physical `sdd87` verification (`tmpfs` default until cleared), `5.10.43 #22 R3` camera `0x1005 bit 17`, native V2.5 `ThermalHdi` 7 trailing `getattr` AVCs, and `4.2` `SELinux Enforcing=1` conflicts; continue **`snowcastle`** (Stage 1-2), **`r11s`** (mainline Linux + `edk2-msm` UEFI + Freedreno `FD5xx`), Qualcomm targets sharing `qualcomm-common`, and new silicon families via Intake issues. | Stage 0/1/3 bring-up evidence + Intake review | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp), [`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel), [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices), [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) |

## Route A (Pure OSS), Mesa & Open-Silicon `K/U/F` Tracks

| Priority | Track | Dependency / Objective Criteria |
| :---: | :--- | :--- |
| **P0 -> P1** | Harden zero-copy `PanVK` / `Turnip` / `Freedreno` / `PowerVR` / `Venus` / `RADV` / `ANV` paths across `PaeoniaOS/mesa-ohos` and `PaeoniaOS/core/hybris-bridge` so Stage 2 boots without proprietary GPU libraries. | DRM/KMS atomic commit + `mesa-ohos` WSI alignment |
| **P1 -> P2** | Expand `xiaomi-xring-o1-bsp` adoption of U-track (`vpu-stateless`, `npu-nnrt`, `npu-timvx-aot`, `open-batterysecret`) and F-track (`cirrus-csdsp`, `vdsp-xrp`, `isp-overlay`) libraries behind clean Sidecar / VDI boundaries. | Upstream K/U/F offline gates green |
| **P2** | Keep `6.18.32-4k` / `6.18.67-4k LTS` zero-KMI-drift while auditing Linux 7.x `K7` symbol and struct transitions offline with `audit_k7_readiness.py` and `gki-btf-diff`. | `PaeoniaOS/gki-sdk` offline ABI gates |
| **P1 -> P2** | Align the reserved `container-oss` slot with `Waydroid 1.6.3` / `Lepton` / `Redroid` and MIT `hapsigner-rs`; shift primary investment to pure-OSS `ohos-oss` once at least 2 of 3 criteria hold (`>= 2/3`): (1) open-source compatibility layer stably runs core daily apps, (2) open-source `window_scene_board` and system apps are community-maintainable, and (3) local BYOF synthesis becomes unsustainable due to upstream constraints or the open-source stack reaches daily-driver parity; see [Route A vs Route B (Local BYOF)](/guide/byof-workflow). | Objective `>= 2/3` trigger check |

## Good First Contributions (No Target Hardware Required)

These tasks run on a standard Linux `x86_64` or `arm64` host:

| Area | Scope | Target Repo | Local Check |
| :--- | :--- | :--- | :--- |
| GKI offline gates | Add ELF64 edge-case unit tests or extend pure-Python BTF / DTBO diagnostics. | `PaeoniaOS/gki-sdk` | `python3 -m unittest discover -s tests -v` |
| Manifest & schema | Improve `paeonia-builder` error diagnostics or add schema fixtures for non-A/B laptops and SBCs. | `PaeoniaOS/builder` | `python3 -m unittest discover -s tests -v` |
| Graphical recovery | Refine LVGL v9.2 layouts and translations, or add unit assertions in `tests/test_recovery_core.c`. | `PaeoniaOS/recovery` | `make CC=clang verify` |
| Optional plugins | Add host sanitizer test vectors or generic plugin adapters (`SINK=generic`). | `PaeoniaOS/plugin` | `make hygiene && make all && make test` |
| Bilingual docs | Tighten EN/ZH technical clarity, troubleshooting FAQs, or architecture diagrams. | `PaeoniaOS/docs` | `npm install && npm run docs:build && python3 scripts/check_hygiene.py` |
