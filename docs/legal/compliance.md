# Open-Source Compliance & Local BYOF Policy

PaeoniaOS is an open-source porting project (BSP layers, kernel verification, recovery, and tooling) for running HarmonyOS and OpenHarmony on non-native hardware, not a standalone operating system. It is independent of and unaffiliated with Huawei, HiSilicon, the OpenAtom Foundation, Xiaomi, Qualcomm, MediaTek, Apple, OPPO, Arm, or any hardware vendor; trademarked names are used only to identify hardware compatibility.

## Git Repositories and GitHub Releases

Tracked files across public `PaeoniaOS` and `PaeoniaOS-Devices` repositories are restricted to UTF-8 source text, YAML/JSON recipes, documentation, SVG vectors, documentation images under `docs/`, `brand/`, or `assets/`, and valid relative symlinks. Compiled binaries, vendor firmware, commercial packages, and non-OFL font binaries or outlines (`.so`, `.ko`, `.img`, `.erofs`, `.hap`, `.apk`, `.ta`, `.bin`, `.fw`, `.dtb`, `.dtbo`, `.aml`, `.o`, `.a`, `.pyc`, `.ttf`, `.otf`, `.sdf`) are rejected from Git history.

GitHub Releases follow the same zero-vendor-blob rule. Release assets may contain only open-source artifacts built transparently from public source under the repository's OSI-approved license (`Apache-2.0`, `MIT`, or `GPL-2.0-only` / `GPL-2.0-or-later`), accompanied by checksums and source provenance.

## License Boundaries

| Repository / Scope | License | Scope & Isolation Rule |
| :--- | :--- | :--- |
| `PaeoniaOS/.github`, `PaeoniaOS-Devices/.github`, `PaeoniaOS/gki-sdk`, `PaeoniaOS/mesa-ohos` | `MIT` | Governance docs, CI workflows, pure-Python offline GKI tools, and Mesa OpenHarmony WSI patches / ICD templates. |
| `PaeoniaOS/docs` | `CC-BY-4.0` + `Apache-2.0` | Documentation text under `CC-BY-4.0` (`LICENSE`); `scripts/check_hygiene.py` and VitePress theme code under `Apache-2.0` (`LICENSE-APACHE`). |
| `PaeoniaOS/PaeoniaOS`, `PaeoniaOS/core`, `PaeoniaOS/builder`, `PaeoniaOS/devices`, `PaeoniaOS-Devices/*-bsp` | `Apache-2.0` | Workspace bootstrapper (`./paeonia`, `manifests/`), runtime bridges, build CLI, device manifests, and SoC userland adapters communicating with the kernel only across `Linux-syscall-note` UAPI. |
| `PaeoniaOS/recovery` | `Apache-2.0` + `MIT` | Pure-C11 core (`Apache-2.0`), upstream LVGL v9.2.2 (`MIT`, with unused `lv_font_simsun_{14,16}_cjk.c` pruned), SIL OFL 1.1 `Noto Sans Medium` SDF data; `GPL-2.0-only` `f2fs-tools` fetched externally at build time. |
| `PaeoniaOS/ohos-kernel-drivers`, `PaeoniaOS-Devices/*-kernel` | `GPL-2.0-only` | Cross-silicon and per-SoC Linux kernel drivers, patch series, `.dts`/`.dtsi`/`.asl` overlays, Kconfig fragments, and out-of-tree `.ko` C sources with upstream copyrights intact. |
| `PaeoniaOS/plugin` | Multi-license | Isolated per plugin directory (no static linking into core, per `GPLv2 Section 2`). Loading a `GPL-2.0-or-later` plugin (`cb1-hdr`) in-process into an `Apache-2.0` host operates under `GPL-3.0-or-later`; invoke via out-of-process CLI/IPC to keep the host `Apache-2.0`. |

## Route A (Pure OSS) vs Route B (Local BYOF)

- **Route A (Pure OSS)** (`ohos-oss`) builds on upstream OpenHarmony with zero proprietary bytes. Inspect the `paeonia-ohos-open-base-<arch>.erofs` target with `paeonia-builder open-base-info` and `ohos-plan --dry-run` (compat alias `uniohos-builder`). Closed-source HarmonyOS HAPs and HMS Core do not run directly on Route A (Pure OSS).
- **Route B (Local BYOF)** (`hmos-donor`) runs strictly on the device owner's local machine outside Git. Dump read-only partitions (`vendor`, `odm`, `vendor_boot`, `dtbo`) from your own legally unlocked device, then validate with `paeonia-builder validate-device` and `byof-plan --dry-run` (still subject to unlocked bootloader and `OUCS 631008` / `DCM 12000012` platform limits). PaeoniaOS never hosts, mirrors, or redistributes extracted vendor images.
- If you use the optional third-party read-only unpacker [`ljlVink/haucet`](https://github.com/ljlVink/haucet) (`GPL-3.0-only`), install it separately and call its read-only subcommands (`online`, `unpack`, `partition-info`, `oeminfo`, `entropy`) out-of-process. PaeoniaOS (`Apache-2.0`) does not embed, redistribute, or relicense any `GPL-3.0-only` code or binaries.

## Security, Trademarks, and DCO 1.1

PaeoniaOS targets hardware legally owned and unlocked by the user. Bypassing cloud activation locks, spoofing commercial attestation, or extracting DRM private keys is out of scope and prohibited. Biometric and keystore paths enforce `Fail-Closed` behavior, and official branches carry no kernel root frameworks or mount-hiding / anti-detection patches.

Keep unauthorized third-party trademarks out of source code, scripts, filenames, and public docs; use neutral technical descriptors instead.

Every non-merge commit across both organizations must include a dotted-domain `Signed-off-by: Name <user@domain.tld>` trailer (`git commit -s`). All 16 public dual-org repositories (11 under `PaeoniaOS`, 5 under `PaeoniaOS-Devices`) enforce `reusable-hygiene-gate.yml` or the `.github` self-check workflow; full commit-range semantics live in [`LEGAL.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.md). Default `.github/CODEOWNERS` on public `PaeoniaOS` repos is `* @Hi-Jiajun` (`team-core-maintainers` retains `maintain` rights and can be `@`-mentioned when review is needed).

## Rightsholder Notices and Port Archival

For copyright, attribution, or wording concerns, open an issue in [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) or file a private report via [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new) with the repository name, file path, and requested action.

Device ports inactive for 6+ months with unresolved boot or stability regressions are marked `Archived / Seeking Maintainer` under [`DEVICE-GUIDELINES.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.md).
