---
title: Compliance & BYOF Policy
description: Single authoritative PaeoniaOS legal scope, zero-blob Git and Releases boundary, license isolation matrix, and DCO 1.1 policy.
---

# Compliance & BYOF Policy

PaeoniaOS is an independent open-source porting project (BSP adaptation layers, kernel verifiers, graphical recovery, and workspace tooling) bringing HarmonyOS and OpenHarmony to non-native hardware; it is **not a standalone operating system**. PaeoniaOS is unaffiliated with Huawei, HiSilicon, the OpenAtom Foundation, Xiaomi, Qualcomm, MediaTek, Apple, OPPO, Arm, or any OEM.

## Git & Releases Zero-Blob Boundary

Public repositories under `PaeoniaOS` and `PaeoniaOS-Devices` accept UTF-8 source, declarative manifests, docs, `.svg` vectors, allowed docs images (`docs/`/`brand/`/`assets/`), and in-repo symlinks only. Compiled binaries, vendor blobs, commercial apps, and non-OFL fonts (`.so`, `.ko`, `.img`, `.erofs`, `.hap`, `.apk`, `.ta`, `.bin`, `.fw`, `.dtb`, `.dtbo`, `.ttf`, `.otf`, `.sdf`) are rejected by CI.

GitHub Releases obey the same zero-blob rule and may only publish transparent open-source builds with checksums and source provenance.

## License Isolation Matrix

| Scope | License | Isolation Rule |
| :--- | :--- | :--- |
| `.github`, `gki-sdk`, `mesa-ohos` | `MIT` | Org governance, CI, offline tools, Mesa WSI |
| `PaeoniaOS/docs` | `CC-BY-4.0` + `Apache-2.0` | Prose `CC-BY-4.0`; scripts/theme `Apache-2.0` |
| `PaeoniaOS`, `core`, `builder`, `devices`, `*-bsp` | `Apache-2.0` | Userland only; Linux UAPI boundary |
| `PaeoniaOS/recovery` | `Apache-2.0` + `MIT` | C11 core + LVGL; `f2fs-tools` fetched externally |
| `ohos-kernel-drivers`, `*-kernel` | `GPL-2.0-only` | Kernel patches, `.dts`, out-of-tree `.ko` source |
| `PaeoniaOS/plugin` | Multi-license | Per-directory isolated (`plugins/<id>/`) |

## Route A (Pure OSS) vs Route B (Local BYOF)

- **Route A (`ohos-oss`)**: Built solely from upstream OpenHarmony and Mesa 3D (`0` bytes proprietary blobs). Commercial HarmonyOS HAPs and closed HMS Core do not run on Route A.
- **Route B (`hmos-donor`)**: Runs strictly on the device owner's workstation outside Git using read-only backups (`vendor`, `odm`, `vendor_boot`, `dtbo`) from their own unlocked device. Public repos never host or redistribute retail images.
- **Optional external unpacker**: If a user opts into `haucet-readonly`, they install [`ljlVink/haucet`][haucet] (`GPL-3.0-only`) independently and invoke read-only subcommands only; PaeoniaOS never bundles or redistributes it.

## Security, Trademarks, DCO & Contact

- Target legally owned, user-unlocked hardware only; never bypass cloud activation locks, forge attestation, or extract DRM keys. Biometrics and keystore fail closed; official branches omit kernel root or hiding patches.
- All non-merge commits across all 16 dual-org public repos require DCO 1.1 (`Signed-off-by: Name <user@domain.tld>`, see [`LEGAL.md`][legal]).
- Rights holders or security reporters: open an [Issue][issues] or submit a [Private Security Advisory][sec]. Unmaintained targets (6+ months with unresolved boot/SELinux regressions) are marked `Archived / Seeking Maintainer`.

[haucet]: https://github.com/ljlVink/haucet
[legal]: https://github.com/PaeoniaOS/.github/blob/main/LEGAL.md
[issues]: https://github.com/PaeoniaOS/.github/issues
[sec]: https://github.com/PaeoniaOS/.github/security/advisories/new
