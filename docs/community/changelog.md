# Release Changelog (`v0.1.0` to `v0.2.0`)

Objective milestone summary tracking UniOHOS source-only releases, open-silicon track launches, hardware verification milestones, and dual-organization automation rollouts.

## 1. Ecosystem Release Matrix (`v0.2.0` & `v0.1.0` Public Baselines)

Twelve core, tooling, device-porting, and companion repositories now publish verified **`v0.2.0` source-only releases** (zero proprietary binaries), complemented by the three open-silicon `K/U/F` `v0.1.0` repositories, dual-organization governance baselines (`v0.1.0`), Kirin 9000C Stage 1 bootstrap repos, and the `MT6639` Wi-Fi 7 companion track:

| Repository | Release Tag | License | Key `v0.1.0 -> v0.2.0` Engineering Highlights |
| :--- | :---: | :--- | :--- |
| [`UniOHOS/docs`](https://github.com/UniOHOS/docs) | `v0.2.0` | `CC-BY-4.0` | Upgraded to 28 bilingual EN/ZH topics, 4 vector/OG visual assets (`og-card.png`), VitePress `sitemap.xml`, `llms.txt`, and `v0.2.0` nav switcher. |
| [`UniOHOS/core`](https://github.com/UniOHOS/core) | `v0.2.0` | `Apache-2.0` | Five cross-silicon subsystems (`early-bringup`, `sidecar-runtime`, `hybris-bridge`, `android-container`, `device-parts`) with native 120Hz GLES3/CPU bootanimation (`uniohos_uobp.c`). |
| [`UniOHOS/builder`](https://github.com/UniOHOS/builder) | `v0.2.0` | `Apache-2.0` | Declarative `device.yaml` validator (`v1.0` schema), Approach A `open-base-info` CLI, Approach B offline `byof-plan`, generic `64KB` `PTE_CONT` `fs-tools`, and `hotbind_test_harness.sh`. |
| [`UniOHOS/gki-sdk`](https://github.com/UniOHOS/gki-sdk) | `v0.2.0` | `MIT` | Zero-dependency pure-Python GKI 6.x toolkit (`9` CLI commands + `_elfmod.py`) covering `EXTENDED_MODVERSIONS`, ARM64 GOT/KCFI gates, BTF diff, module DAGs, and DTBO tools. |
| [`UniOHOS/devices`](https://github.com/UniOHOS/devices) | `v0.2.0` | `Apache-2.0` | Verified registry indexing `Xiaomi 15S Pro (dijun)` with Day-0 `SELinux Enforcing=1` status and schema CI gates. |
| [`UniOHOS/recovery`](https://github.com/UniOHOS/recovery) | `v0.2.0` | `Apache-2.0` + `MIT` | Expanded from `17` to **19 pure-C11 core modules**: split out standalone off-mode charger FSM (`rec_charger`), redacted fault-bundle export (`rec_log_export`), and dynamic A/B slot control (`rec_boot_ctrl`) with 3 host sanitizer suites. |
| [`UniOHOS/uniodeck`](https://github.com/UniOHOS/uniodeck) | `v0.2.0` | `Apache-2.0` | Six-layer unidirectional workbench: `offline-simulation-v2` / `live-dev-v2` profiles, read-only ledger + `/proc/locks` flock `LeaseGate`, 120Hz zero-copy video path, 60s GOP ring, SQLite WAL 17-field baseline diff, and 12 lean MCP tools. |
| [`UniOHOS/plugin`](https://github.com/UniOHOS/plugin) | `v0.2.0` | Multi-license | Mere-aggregation plugin host featuring `cb1-hdr` (`GPL-2.0-or-later`) with both `SINK=generic` and `SINK=xring-o1` paths under host sanitizers. |
| [`UniOHOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp) | `v0.2.0` | `Apache-2.0` | Shared `XRING O1` 12-subsystem HAL layer, decoupled 10-file `recovery-platform/`, dual-slot UEFI flash barrier, and `dijun` Day-0 `Enforcing=1` profile. |
| [`UniOHOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-kernel) | `v0.2.0` | `GPL-2.0-only` | Linux `6.18.32` (opt. `6.18.65`) patch stack, USB/DP `dtbo` overlays, `HMFS ioctl` compatibility, and custom out-of-tree `.ko` modules. |
| [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `v0.2.0` | `GPL-2.0-only` | Authoritative 5-branch pure-text DeviceTree (`base.dts` + 8 `dtbo/*.dts`), `dt-bindings/xring/`, and KMI `.symvers` across HyperOS 2/3/4 and custom 6.18. |
| [`Hi-Jiajun/unisu`](https://github.com/Hi-Jiajun/unisu) | `v0.2.0` | `GPL-2.0` + `Apache-2.0` | License-separated kernel policy gate (`kmod/`) and 4D runtime privilege broker (`userspace/` / `manager-app/`) with zero private packaging scripts. |
| [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `v0.1.0` | `GPL-2.0-only` | Initial public **K-Track** release: `xring-modules/`, 15 SHA-256-provenanced sibling modules, `6.18.32-4k` patches, KUnit + L1-L3 offline gates. |
| [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `v0.1.0` | `Apache-2.0` + IPC `GPL-2.0` | Initial public **U-Track** release: `open-batterysecret`, `vpu-stateless`, `npu-nnrt`, `npu-timvx-aot`, `camera-cdi`, and IPC-isolated `modem-gpl2/`. |
| [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `v0.1.0` | `Apache-2.0 OR MIT` | Initial public **F-Track** release: absolute zero-blob `F-1` (`cirrus-csdsp`), `F-2` (`vdsp-xrp`), and `F-3` (`isp-overlay`) safety validators and protocol specs. |
| [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `v0.3.1-pre` | `GPL-3.0` | Cross-device `MT6639` Wi-Fi 7 / 6GHz EHT hotspot and LE Audio research (`dijun`, `violin`, `jinghu`) with full bilingual README split. |
| [`UniOHOS/.github`](https://github.com/UniOHOS/.github) & [`UniOHOS-Devices/.github`](https://github.com/UniOHOS-Devices/.github) | `v0.1.0` | `MIT` | Dual-org governance constitution, 20-repo panorama map, reusable hygiene/PR-assistant/stale workflows, and 6-section 4-badge bilingual README alignment. |
| `hisilicon-kirin9000c-{bsp,kernel}` | Bootstrap | `Apache-2.0` / `GPL-2.0-only` | Stage 1 laptop bootstrap on **Huawei Qingyun L420x** (`qingyun-l420x`): Ethernet serial + `HDC` verified, DRM/KMS & `ION` `.ko` PRs in review. |

## 2. Major Engineering Milestones (`v0.1.0 -> v0.2.0`)

- **Xiaomi 15S Pro (`dijun`) Day-0 `SELinux Enforcing=1`**: Transitioned reference hardware to strict early-boot `Enforcing=1` (`t=0.0s`, `neverallow == 0`, zero actionable runtime AVC on cold boot) paired with mandatory dual-slot `fastboot reboot-bootloader` UEFI barriers.
- **UnioDeck Control Plane & 120Hz Zero-Copy Pipeline**: Unified host observation, live display mirroring, `LeaseGate` `/proc/locks` flock coordination, and 60s GOP forensic recording across Fastboot, Stage-1, Recovery, and live OpenHarmony targets.
- **Recovery 19-Module Core Split**: Separated silicon-agnostic pure-C11 core modules (`19` modules including `rec_charger`, `rec_boot_ctrl`, and `rec_log_export`) cleanly from per-silicon `recovery-platform/` bindings.
- **Organization-Wide Governance Automation**: Deployed `.github/CODEOWNERS`, weekly grouped `github-actions` Dependabot rules (`groups.github-actions.patterns: ["*"]`), Node 24 Action major baselines (`checkout@v7`, `setup-node@v7`, `setup-python@v7`, `github-script@v9`, `stale@v11`, `deploy-pages@v5`), zero-checkout bilingual `PR Assistant`, and 60-day/14-day `Stale` lifecycle workflows across all 16+ public repositories.
