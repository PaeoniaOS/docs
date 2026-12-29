# Release Changelog (`v0.1.0 -> v0.2.0` & `2026-12`)

The active public layout spans 22 repositories across `PaeoniaOS` (11), `PaeoniaOS-Devices` (5), and `Hi-Jiajun` (6), paired with `2+2` device workspaces covering 8 silicon families and 12 confirmed active devices.

## Public Repository Baselines

| Repository | Release | License | Baseline Notes |
| :--- | :---: | :--- | :--- |
| [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) | `main` | `Apache-2.0` | Workspace manifests (`manifests/`) and `./paeonia` CLI syncing core, driver, and `2+2` device repositories. |
| [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `v0.2.0` + `main` | `CC-BY-4.0` + `Apache-2.0` | Bilingual VitePress portal at [`paeoniaos.com`](https://paeoniaos.com/) with 32 paired EN/ZH topics (64 routes), `CNAME`, `robots.txt`, `sitemap.xml`, `llms.txt`, and `og-card.png`. |
| [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `v0.2.0` + `main` | `Apache-2.0` | Five cross-silicon subsystems (`early-bringup`, `sidecar-runtime`, `hybris-bridge`, `android-container`, `device-parts`) and `paeonia-bootanim` (flat peony + SIL OFL 1.1 `Noto Sans Medium` SDF, `10-bit Display-P3`, optional `UOB1`). |
| [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `v0.2.0` + `main` | `Apache-2.0` | `paeonia-builder` (compat alias `uniohos-builder`): Route A/B CLI, unified 16-worker EROFS single profile (`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`, no `-Ededupe`), and `hotbind_test_harness.sh`. |
| [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `v0.2.0` + `main` | `MIT` | Zero-dependency pure-Python GKI 6.x toolkit (9 CLI commands + `_elfmod.py`): `EXTENDED_MODVERSIONS`, ARM64 GOT/KCFI gates, BTF diff, module DAGs, and DTBO tools. |
| [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `v0.2.0` + `main` | `Apache-2.0` | Declarative device manifest registry indexing active boards, hardware capability matrices, and Stage 0-4 verification state. |
| [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `v0.2.0` -> `main` | `Apache-2.0` + `MIT` | Expanded from 19 pure-C11 core modules (`v0.2.0`, adding `rec_charger` and `rec_log_export`) to 20 modules on `main` (`paeonia_vec_raster.c`, R-B1 120fps flat peony intro, 34 WCAG 2.1 AA screens). |
| [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) | `main` | `GPL-2.0-only` | Cross-silicon OpenHarmony Linux kernel driver pool shared across SoC kernel repositories. |
| [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) | `main` | `MIT` | Mesa 3D OpenHarmony WSI patches and Vulkan/OpenGL ICD templates for Route A (Pure OSS) graphics and fallback. |
| [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | `v0.2.0` | Multi-license | Per-plugin-directory isolated plugin host (no static linking into core) featuring `cb1-hdr` (`GPL-2.0-or-later`, `/vendor/lib64/libuniohos_cb1_hdr.so`, `SINK=generic` and `SINK=xring-o1`). |
| [`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github) & [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github) | `v0.1.0` | `MIT` | Dual-org governance docs, reusable hygiene/DCO/PR-assistant/stale workflows, and Node 24 Action baselines. |
| [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) | `v0.2.0` | `Apache-2.0` | Shared `XRING O1` 12-subsystem HAL layer, `recovery-platform/` (10 host-tested binding sources across 25 files), dual-slot UEFI flash barrier, and `dijun` Day-0 `Enforcing=1` profile. |
| [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | `v0.2.0` + `main` | `GPL-2.0-only` | Linux `6.18.67-4k` LTS (`KMI_GENERATION=6`, `O1_Xhee2KVM`, `xpm173` Step 2 trust root, pure-memory `rust_binder.ko`, `CONFIG_SND_VERBOSE_PROCFS`; stock `6.18.32` compatible), USB/DP `dtbo` overlays, `HMFS ioctl` compatibility, and out-of-tree `.ko` sources. |
| [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) & [`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | `Stage 1` (`main`) | `Apache-2.0` / `GPL-2.0-only` | Stage 1 sources for Huawei Qingyun L420x (`qingyun-l420x`): unmodified stock UOS `5.10.97-arm64-desktop-full` kernel + optional `ion_compat.c`, `drm-query`/DRM splash/CPU desktop live frames, Ethernet SSH/SCP primary + `/dev/sdd7` data (`SA10` native desktop blocker open; `GPU/HVGR` not started; GPL-3.0 HDI VDI excluded). |
| [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `v0.2.0` | `GPL-2.0-only` | Five-branch pure-text DeviceTree (`base.dts` + 8 `dtbo/*.dts`), `dt-bindings/xring/`, `hyperos-4-6.18` (`6.18.32`), and `custom-6.18` (`6.18.67-4k` LTS). |
| [`Hi-Jiajun/OmniSU`](https://github.com/Hi-Jiajun/OmniSU) | `v0.2.0` | `GPL-2.0-only` + `Apache-2.0` | License-separated kernel policy gate (`kmod/`) and 4D runtime privilege broker (`userspace/` / `manager-app/`). |
| [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `v0.1.0` | `GPL-2.0-only` | K-Track: `xring-modules/`, 15 SHA-256-provenanced sibling modules, `6.18.32-4k` / `6.18.67-4k` LTS patches (including `dp_link_status_618`), KUnit and L1-L3 offline gates. |
| [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `v0.1.0` | `Apache-2.0` / `Apache-2.0 OR MIT` (`modem-gpl2/` `GPL-2.0-only`) | U-Track: `open-batterysecret`, `vpu-stateless`, `npu-nnrt`, `npu-timvx-aot`, `camera-cdi`, and IPC-isolated `modem-gpl2/`. |
| [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `v0.1.0` | `Apache-2.0 OR MIT` | F-Track: zero-blob `F-1` (`cirrus-csdsp`), `F-2` (`vdsp-xrp`), and `F-3` (`isp-overlay`) safety validators and protocol specs. |
| [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `v0.3.1-pre` | `GPL-3.0` | Cross-device `MT6639` Wi-Fi 7 / 6GHz EHT hotspot and LE Audio research (`dijun`, `violin`, `jinghu`). |

## `2026-12` Architecture & Governance Alignment

- Launched `PaeoniaOS/PaeoniaOS`, `PaeoniaOS/ohos-kernel-drivers`, and `PaeoniaOS/mesa-ohos`, bringing `PaeoniaOS` to 11 public repositories and the full public footprint to 22 repositories.
- Standardized `PaeoniaOS-Devices` on the `2+2` architecture (`<vendor>-<soc>-{bsp,kernel}` + `<brand>-<codename>-{overlay,firmware}`, plus cross-generation `qualcomm-common`), covering 8 silicon families and 12 confirmed active devices.
- Deployed `.github/CODEOWNERS` and shared hygiene/DCO automation across all 16 public dual-org repositories (`PaeoniaOS` 11, `PaeoniaOS-Devices` 5). Public `PaeoniaOS` repositories default `.github/CODEOWNERS` to `* @Hi-Jiajun`; `team-core-maintainers` keeps `maintain` access without automatic org-wide PR email notifications and can be `@`-mentioned when review is needed.

## Hardware & Portal Milestones

- Xiaomi 15S Pro (`dijun`, Stage 3) passed hardware Day-0 `SELinux Enforcing=1` from `t=0.0s` (`neverallow == 0`) on `Linux 6.18.67-4k LTS`; see [Security, SELinux & Standby](/architecture/security-and-power).
- Xiaomi Pad 7 Ultra (`jinghu`, `XRING O1`) verified Slot-A unplugged boot on hardware with `3200x2136@120Hz` SceneBoard desktop, `120Hz` THP touch, `hdcd`, and persistent `o80_data_a`; sibling `violin` reached `2+2` repository readiness.
- `qingyun-l420x` (`Kirin 9000C`) published Stage 1 CPU/DRM live frames; `snowcastle` reached Stage 1-2; `r11s` brought up mainline Linux with `edk2-msm` UEFI and Freedreno `FD5xx`.
- `PaeoniaOS/docs` switched GitHub Pages root to [`https://paeoniaos.com/`](https://paeoniaos.com/) (`CNAME`, `robots.txt`, `sitemap.xml`, per-page `canonical`/`og:url`, zero `/docs/` prefix), added [Ops & Support](/ops/) and [CI Builds & Local Compilation](/guide/ci-and-building), reaching 32 paired EN/ZH topics (64 routes).
