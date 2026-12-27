# Open-Source Compliance & Local BYOF Policy

> **Legal & Trademark Notice**
>
> **PaeoniaOS** is not a standalone operating system or distribution. It is an open-source porting project providing hardware adaptation layers (BSP), kernel verification tools, graphical recovery, and testing tooling for running HarmonyOS & OpenHarmony on non-native hardware.
> 1. **Non-Affiliation**: PaeoniaOS is **not** affiliated with, endorsed by, sponsored by, or authorized by Huawei Technologies Co., Ltd., HiSilicon, the OpenAtom Foundation, Xiaomi Corporation, Qualcomm Incorporated, MediaTek Inc., Arm Limited, or any device manufacturer. Names such as `OpenHarmony`, `HarmonyOS`, `HiSilicon`, `Kirin`, `Qingyun`, `Xiaomi`, `HyperOS`, `XRING`, `Snapdragon`, `Dimensity`, and `Arm` are trademarks of their respective owners and are used solely for hardware compatibility identification.
> 2. **Zero Proprietary Binary Hosting**: PaeoniaOS and PaeoniaOS-Devices Git repositories contain only open-source code, build recipes, and documentation. No proprietary system images, closed-source libraries, firmware blobs, trusted applications, or commercial packages are stored or redistributed.

## 1. Git Repositories vs GitHub Releases Boundary

- **Git Source Repositories**: Tracked files across `PaeoniaOS` and `PaeoniaOS-Devices` must be pure UTF-8 source text, declarative YAML/JSON recipes, documentation, vector `.svg` assets, documentation images under `docs/`/`brand/`/`assets/`, or valid relative symlinks. Compiled binaries, firmware blobs, commercial packages, and non-OFL font binaries/outlines (`.so`, `.ko`, `.img`, `.erofs`, `.hap`, `.apk`, `.ta`, `.bin`, `.fw`, `.dtb`, `.dtbo`, `.aml`, `.o`, `.a`, `.pyc`, `.ttf`, `.otf`, `.sdf`) are prohibited from Git history. (The former `uniodeck` workbench repository and its historical exception list have transitioned to private maintenance and are no longer publicly hosted.)
- **GitHub Releases**: **Zero proprietary vendor blobs** extracted from retail devices or commercial SDKs may be uploaded. Releases may distribute only transparently built open-source artifacts released under the source repository's OSI-approved license (`Apache-2.0`, `MIT`, or `GPL-2.0-only / GPL-2.0-or-later` kernel and plugin builds) with matching checksums and source provenance.

## 2. License Domain Separation Matrix

| Repository / Scope | License | Isolation Rule |
| :--- | :--- | :--- |
| `PaeoniaOS/.github`, `PaeoniaOS-Devices/.github`, `PaeoniaOS/gki-sdk` | `MIT` | Governance docs, CI workflows, and pure-Python offline verification tools. |
| `PaeoniaOS/docs` | `CC-BY-4.0` + `Apache-2.0` | Documentation prose under `CC-BY-4.0` (`LICENSE`); `scripts/check_hygiene.py` and VitePress theme scripts/components under `Apache-2.0` (`LICENSE-APACHE`). |
| `PaeoniaOS/core`, `PaeoniaOS/builder`, `PaeoniaOS/devices`, `PaeoniaOS-Devices/*-bsp` | `Apache-2.0` | Cross-silicon runtime, build tooling, manifests, and SoC userland adapters communicating with the kernel strictly over `Linux-syscall-note` UAPI. |
| `PaeoniaOS/recovery` | `Apache-2.0` + `MIT` | Pure-C11 core (`Apache-2.0`), upstream LVGL v9.2.2 (`MIT`, with unused `lv_font_simsun_{14,16}_cjk.c` pruned), SIL OFL 1.1 `Noto Sans Medium` precomputed SDF; `GPL-2.0-only` `f2fs-tools` fetched externally at build time. |
| `PaeoniaOS-Devices/*-kernel` | `GPL-2.0-only` | Pure-source Linux kernel patches, `.dts`/`.dtsi`/`.asl` overlays, and custom out-of-tree `.ko` C sources with upstream copyrights preserved. |
| `PaeoniaOS/plugin` | Multi-license | Repository-level mere aggregation (`GPLv2 Section 2`). Loading a `GPL-2.0-or-later` plugin (`cb1-hdr`) into an `Apache-2.0` process operates under `GPL-3.0-or-later`; use out-of-process CLI/IPC to keep a host process purely `Apache-2.0`. |

## 3. Approach A vs Approach B Compliance Summary

1. **Approach A (Pure Open-Source OpenHarmony Base, `ohos-oss`)**:
   - Run `paeonia-builder open-base-info` and `ohos-plan --dry-run` (compat alias `uniohos-builder`) to inspect the `paeonia-ohos-open-base-<arch>.erofs` spec (`0` proprietary bytes). Commercial closed-source HarmonyOS HAPs and closed-source HMS Core cannot run directly under Approach A.
2. **Approach B (Zero-Blob Local BYOF Synthesis, `hmos-donor`)**:
   - Device owners dump read-only partitions (`vendor`, `odm`, `vendor_boot`, `dtbo`) from their own legally unlocked device locally outside Git and run `paeonia-builder validate-device` and `byof-plan --dry-run` (still bounded by unlocked BL and `OUCS 631008` / `DCM 12000012` limits).
   - If using the optional external read-only unpacker [`ljlVink/haucet`](https://github.com/ljlVink/haucet) (`GPL-3.0-only`), users install it separately and invoke read-only commands (`online`/`unpack`/`partition-info`/`oeminfo`/`entropy`) out-of-process. PaeoniaOS (`Apache-2.0`) **does NOT embed, redistribute, or relicense** any `GPL-3.0-only` binary or source code.
   - PaeoniaOS never hosts, mirrors, or redistributes extracted vendor images.

## 4. Security Integrity, Trademarks & DCO 1.1

- **Authorized Unlock & `Fail-Closed` Security**: PaeoniaOS targets devices legally owned and unlocked by the user. Bypassing cloud activation locks, spoofing commercial attestation, or extracting DRM private keys is prohibited. Biometrics and keystore paths enforce `Fail-Closed` behavior.
- **Zero Root & Stealth Patches**: Official branches do not carry kernel root frameworks or mount-hiding / anti-detection patches.
- **Third-Party Trademark Hygiene**: Unauthorized third-party commercial trademarks must not be embedded in source code, scripts, filenames, or documentation; use neutral technical descriptors instead.
- **Mandatory DCO 1.1 & Automated Hygiene CI**: Every non-merge commit across both organizations requires dotted-domain `Signed-off-by: Name <user@domain.tld>` (`git commit -s`). All `13` public dual-org repositories call `reusable-hygiene-gate.yml` (or its self-check equivalent for `.github` repos); full commit-range semantics are defined in [`LEGAL.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.md).

## 5. IP Inquiries & Port Archival

- **Rightsholder Contact**: Open a public issue in [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) or submit a private report via [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new) with the repository name, file path, and requested correction or removal.
- **Unmaintained Port Archival**: Device ports inactive for 6+ months with unresolved boot or stability regressions are marked `Archived / Seeking Maintainer` per [`DEVICE-GUIDELINES.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.md).
