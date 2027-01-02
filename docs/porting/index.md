---
title: Port a Device (Overview & Intake)
description: Cross-device porting handbook featuring the 10-chapter + 2-appendix HarmonyOS porting roadmap, 2+2 repository split, and silicon intake criteria.
---

# Port a Device

This section specifies how to port HarmonyOS or OpenHarmony to a new ARM64 or x86_64 board without duplicating `PaeoniaOS/core` or sibling silicon code. All public zero-blob and licensing boundaries live in [Compliance & BYOF Policy](/legal/compliance).

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/porting-2plus2-light.svg" alt="PaeoniaOS 2+2 porting layout" class="vp-diagram-light" />
  <img src="/diagrams/porting-2plus2-dark.svg" alt="PaeoniaOS 2+2 porting layout" class="vp-diagram-dark" />
</div>

## Active Porting Entries

| Entry | Scope | Page |
| :--- | :--- | :--- |
| 2+2 code sync | 30-second placement & pre-PR checklist | [2+2 Sync Guide][sync-guide] |
| Stage 0-4 checklist | Hardware safety, boot, display, Enforcing | [Stage 0-4 Workflow][stages] |
| Device manifest | `device.yaml` & `capabilities.json` schema | [Device Manifest][schema] |
| Subsystem map | Core, kernel, Sidecar & recovery bindings | [Subsystems][sub] |
| Userspace `.para` | Ch.06 `.para` precedence & donor pruning | [Userspace .para][para] |

## Porting HarmonyOS from Zero: 10 Chapters + 2 Appendices

The porting handbook follows the physical boot dependency chain from hardware recon through graduation and cross-silicon reference appendices. Every chapter adheres to the 7-section normative template, RFC tone, and `resvg` dual-theme SVG rules in [`CONTRIBUTING-DOCS.md`][docs-style].

| Chapter | Scope | Stage / Route | Status |
| :--- | :--- | :--- | :--- |
| **Ch.00** | Route selection, recon & anti-brick | `Stage 0` [recon-and-baseline][ch00] | `Live` |
| **Ch.01** | Kernel, GKI/KMI & OHOS subsystems | `Stage 1A` [kernel-and-abi][ch01] | `Live` |
| **Ch.02** | UART-less logs & Stage-1 bring-up | `Stage 1B` [early-bringup-stage1][ch02] | `Live` |
| **Ch.03** | Storage, `super` & first desktop | `Stage 2A` [storage-and-first-boot][ch03] | `Live` |
| **Ch.04** | Display VDI & Mesa/ANGLE/Hybris | `Stage 2B` [display-and-graphics][ch04] | `Live` |
| **Ch.05** | Bionic Sidecar & peripheral HALs | `Stage 3` [sidecar-and-hals][ch05] | `Live` |
| **Ch.06** | Userspace `.para` & donor config | `Stage 3B` [userspace-params][para] | `Live` |
| **Ch.07** | Day-0 SELinux Enforcing & security | `Stage 4A` [selinux-and-security][ch07] | `Live` |
| **Ch.08** | Recovery, A/B anti-brick & release | `Stage 4B` [recovery-and-release][ch08] | `Live` |
| **Ch.09** | Decoupling, tests & org graduation | `Graduation` [testing-and-graduation][ch09] | `Live` |
| **App.A** | Cross-silicon delta matrix | `Cross-Cut` [silicon-delta-matrix][appa] | `Live` |
| **App.B** | Boot & runtime diagnostic tree | `Cross-Cut` [troubleshooting-tree][appb] | `Live` |

- **Complete 12/12 handbook**: All 10 chapters (`Ch.00` through `Ch.09`) and 2 cross-cut appendices (`App.A`, `App.B`) are live with bilingual 1:1 parity, dual-theme SVGs, and zero dead links across VitePress builds and `llms.txt`.
- **Companion references**: Pair the handbook with [Stage 0-4 Workflow][stages], [Device Manifest Schema][schema], [Subsystems][sub], [Cross-Repo ABI Contracts](/reference/contracts), and [Negative Results Ledger](/reference/negative-results).

## `2+2` Repository Layout

Every active target uses four repositories under `PaeoniaOS-Devices` (live catalog in [Devices](/devices/) and `PaeoniaOS/devices`):

| Layer | Naming Pattern | License | Visibility |
| :--- | :--- | :--- | :--- |
| Silicon BSP | `<vendor>-<soc>-bsp` | `Apache-2.0` | Public after cleanup |
| Silicon Kernel | `<vendor>-<soc>-kernel` | `GPL-2.0-only` | Public after cleanup |
| Board Overlay | `<brand>-<codename>-overlay` | `Apache-2.0` | Private -> clean export |
| Firmware Notes | `<brand>-<codename>-firmware` | Private | Permanent private |

Sibling devices sharing the same SoC share `<vendor>-<soc>-{bsp,kernel}` and differentiate via `profiles/<vendor>/<codename>/` on `main` (never fork per-device branches). Qualcomm targets additionally share private `PaeoniaOS-Devices/qualcomm-common`. For the 30-second decision flow and pre-PR self-check, see [2+2 Code Sync & Placement Guide][sync-guide].

## Bootstrap a Porting Workspace

- **Preconditions**: 64-bit Linux host with `git`, `python3 >= 3.11`.
- **Working directory**: Parent directory outside any existing Git repo.

```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git
cd PaeoniaOS
./paeonia check-deps
./paeonia init --device xiaomi/dijun --dry-run
```

- **Expected result**: `check-deps` exits `0` and `init --dry-run` prints the public-only checkout plan.
- **Next step**: Follow [Stage 0 to Stage 4 Workflow][stages], or submit Stage 0/1 logs via [New Device / Silicon Intake][intake] to request a new `2+2` quartet.

[intake]: https://github.com/PaeoniaOS/.github/issues
[sync-guide]: /porting/sync-guide
[stages]: /porting/stages
[schema]: /porting/manifest-schema
[sub]: /porting/subsystems
[ch00]: /porting/recon-and-baseline
[ch01]: /porting/kernel-and-abi
[ch02]: /porting/early-bringup-stage1
[ch03]: /porting/storage-and-first-boot
[ch04]: /porting/display-and-graphics
[ch05]: /porting/sidecar-and-hals
[para]: /porting/userspace-params
[ch07]: /porting/selinux-and-security
[ch08]: /porting/recovery-and-release
[ch09]: /porting/testing-and-graduation
[appa]: /porting/silicon-delta-matrix
[appb]: /porting/troubleshooting-tree
[docs-style]: https://github.com/PaeoniaOS/docs/blob/main/CONTRIBUTING-DOCS.md
