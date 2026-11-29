# Open-Source Compliance & Local BYOF Build Guide

> **Legal & Trademark Notice**
>
> **UniOHOS** is an independent, non-profit open-source community dedicated to OpenHarmony ecosystem porting and multi-platform hardware adaptation.
> 1. **Non-Affiliation**: UniOHOS is **NOT** affiliated with, endorsed by, sponsored by, or authorized by Huawei Technologies Co., Ltd., the OpenAtom Foundation, Xiaomi Corporation, Qualcomm Incorporated, MediaTek Inc., Arm Limited, or any device manufacturer. Product and technology names such as `OpenHarmony`, `HarmonyOS`, `Xiaomi`, `HyperOS`, `XRING`, `Snapdragon`, `Dimensity`, and `Arm` are trademarks of their respective owners and are referenced strictly under **Nominative Fair Use** to describe hardware compatibility and interface specifications.
> 2. **Zero Proprietary Binary Hosting**: UniOHOS and UniOHOS-Devices Git repositories host **ONLY** original open-source source code, build recipes, and documentation. **Zero bytes** of proprietary system images, closed-source shared libraries, closed-source kernel modules, trusted applications, proprietary firmware, or commercial packages are stored, hosted, or redistributed.

## Git Repositories vs GitHub Releases Boundary

- **Git Repositories**: Strictly **0 binaries of any kind** — pure UTF-8 source code, recipes, and docs only.
- **GitHub Releases**: Strictly **0 proprietary vendor blobs**; only transparently CI-built `Apache-2.0` / `MIT` open-source artifacts with provenance and checksums are permitted.

## Approach A vs Approach B Build Directions

1. **Approach A (Pure Open-Source UniOHOS System)**:
   - Run `uniohos-builder open-base-info` to inspect the pure `Apache-2.0` `OpenHarmony`-based UniOHOS ARM64 rootfs specification (build recipe included in [`UniOHOS/builder`](https://github.com/UniOHOS/builder)).
   - Contains **0** proprietary binaries and supports open-source firmware/driver development.
2. **Approach B (Zero-Blob Local BYOF Synthesis)**:
   - On your own computer, dump read-only `vendor`/`odm`/`vendor_boot`/`dtbo` partitions from your own unlocked device into a local private workspace outside Git.
   - Validate your device recipe from [`UniOHOS/devices`](https://github.com/UniOHOS/devices) (`devices/xiaomi/dijun/device.yaml`) and dry-run the synthesis plan:
     ```bash
     uniohos-builder validate-device devices/xiaomi/dijun/device.yaml
     uniohos-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
     ```
   - In `v0.1.0`, `uniohos-builder` ships the declarative schema validator, `--dry-run` local synthesis planner, and `fs-tools`; full automated end-to-end local image assembly is planned to be completed iteratively via community pull requests without ever hosting vendor binaries remotely.

## IP Inquiries & Port Archival

- **IP & Trademark Contact**: Rightsholders may submit any compliance or attribution inquiry via [`UniOHOS/.github`](https://github.com/UniOHOS/.github/security/advisories/new) for prompt review and remediation.
- **Unmaintained Port Archival**: Device ports inactive for 6+ months with unresolved boot or stability regressions are marked `Archived / Seeking Maintainer` per [`DEVICE-GUIDELINES.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.md).
