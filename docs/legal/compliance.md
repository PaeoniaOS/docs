# Open-Source Compliance & Local BYOF Build Guide

> **Legal & Trademark Notice**
>
> **UniOHOS** is an independent, non-profit open-source community for OpenHarmony ecosystem porting and multi-platform hardware adaptation.
> 1. **Non-Affiliation**: UniOHOS is **not** affiliated with, endorsed by, sponsored by, or authorized by Huawei Technologies Co., Ltd., HiSilicon, the OpenAtom Foundation, Xiaomi Corporation, Qualcomm Incorporated, MediaTek Inc., Arm Limited, or any device manufacturer. Names such as `OpenHarmony`, `HarmonyOS`, `HiSilicon`, `Kirin`, `Qingyun`, `Xiaomi`, `HyperOS`, `XRING`, `Snapdragon`, `Dimensity`, and `Arm` are trademarks of their respective owners and are used solely for hardware compatibility identification.
> 2. **Zero Proprietary Binary Hosting**: UniOHOS and UniOHOS-Devices Git repositories contain only open-source code, build recipes, and documentation. No proprietary system images, closed-source libraries, firmware blobs, trusted applications, or commercial packages are stored or redistributed.

## Git Repositories vs GitHub Releases Boundary

- **Git Repositories**: Pure UTF-8 source code, recipes, docs, vector `.svg`, and documentation images under `docs/`/`brand/`/`assets/` only — zero compiled or proprietary binaries.
- **GitHub Releases**: **Zero proprietary vendor blobs**; only transparently built open-source artifacts released under the corresponding repository's OSI license (including `Apache-2.0`, `MIT`, and `GPL-2.0` kernel/plugin outputs) with checksums and source provenance.

## Approach A vs Approach B Build Directions

1. **Approach A (Pure Open-Source OpenHarmony Base)**:
   - Run `uniohos-builder open-base-info` to view the target specification for a pure `Apache-2.0` OpenHarmony rootfs (in `v0.1.0`, `UniOHOS/builder` provides the specification CLI; automated build recipes and CI preview images are planned).
   - Contains **0** proprietary binaries and supports open-source firmware and driver development.
2. **Approach B (Zero-Blob Local BYOF Synthesis)**:
   - On your own computer, dump read-only `vendor`/`odm`/`vendor_boot`/`dtbo` partitions from your own unlocked device (**BYOF**, Bring Your Own Firmware) into a local directory outside Git.
   - Validate your device recipe from [`UniOHOS/devices`](https://github.com/UniOHOS/devices) (`devices/xiaomi/dijun/device.yaml`) and dry-run the synthesis plan:
     ```bash
     uniohos-builder validate-device devices/xiaomi/dijun/device.yaml
     uniohos-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
     ```
   - In `v0.1.0`, `uniohos-builder` ships the schema validator, dry-run synthesis planner, and `fs-tools`; end-to-end automated local image assembly is planned to be built iteratively via community PRs.

## IP Inquiries & Port Archival

- **IP & Trademark Contact**: Rightsholders may open an issue in [`UniOHOS/.github/issues`](https://github.com/UniOHOS/.github/issues) or submit a private report via [`UniOHOS/.github/security/advisories/new`](https://github.com/UniOHOS/.github/security/advisories/new).
- **Unmaintained Port Archival**: Device ports inactive for 6+ months with unresolved boot or stability regressions are marked `Archived / Seeking Maintainer` per [`DEVICE-GUIDELINES.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.md).
