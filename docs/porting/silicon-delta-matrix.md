---
title: "App.A: Cross-Silicon Delta Matrix"
description: Cross-cutting porting reference comparing Xiaomi XRING O1, Qualcomm Snapdragon, MediaTek Dimensity/TV SoC, and HiSilicon Charlotte across boot, kernel, display, GPU, media, baseband, TEE, and the 100% shared cross-silicon invariant layer.
---

# App.A: Cross-Silicon Delta Matrix

This appendix provides a cross-silicon lookup matrix for porters bringing up new hardware across the four major silicon families active in `PaeoniaOS` and `PaeoniaOS-Devices`. Use it to distinguish layers that MUST be reused directly from `PaeoniaOS` versus board-scoped layers replaced per SoC.

::: info Appendix Scope & Compliance
- **Audience**: Device porters selecting routes ([Ch.00][ch00]) or graduating silicon repositories ([Ch.09][ch09]).
- **Covered Silicon Families**: Xiaomi XRING O1, Qualcomm Snapdragon (`SM8250`/`SM8475`/`SM8550`/`SM8750`/`SM8850`), MediaTek Dimensity/TV (`MT6891`/`MT5895`), and HiSilicon Charlotte (`Kirin 9000S/9000C`).
- **Private Repository Rule (`NR-04`)**: Shared private repositories such as `PaeoniaOS-Devices/qualcomm-common` are cited strictly as inline code slugs with zero clickable links.
:::

## 1. Cross-Silicon Reuse Architecture

Across all four silicon families, porting effort splits into three strict bands: (1) the **100% shared cross-silicon core** in `PaeoniaOS` that MUST NOT be forked per SoC, (2) **standard open-source driver tracks** (`mesa-ohos`, DRM/KMS, `evdev`, ALSA, V4L2) swapped by GPU and display IP, and (3) **SoC-isolated adaptation layers** housed in `2+2` silicon repositories and `profiles/<brand>/<codename>/`.

<div class="paeonia-diagram-wrap">
  <img src="/porting/appa-silicon-reuse-matrix-light.svg" alt="Cross-silicon six-layer reuse matrix comparing Xiaomi XRING O1, Qualcomm Snapdragon, MediaTek Dimensity/TV, and HiSilicon Charlotte across Boot, Kernel, Display, GPU/Media, Sidecar/TEE, and Recovery layers" class="vp-diagram-light" />
  <img src="/porting/appa-silicon-reuse-matrix-dark.svg" alt="Cross-silicon six-layer reuse matrix comparing Xiaomi XRING O1, Qualcomm Snapdragon, MediaTek Dimensity/TV, and HiSilicon Charlotte across Boot, Kernel, Display, GPU/Media, Sidecar/TEE, and Recovery layers" class="vp-diagram-dark" />
</div>

## 2. Boot, Kernel & Storage Delta

| Silicon Family | Porting Track | Kernel & KMI Strategy | Boot & Partition Rules |
| :--- | :--- | :--- | :--- |
| Xiaomi XRING O1 | Cross-kernel GKI 6.18 | Strict `gki-sdk` CRC/KCFI/GOT | Dynamic `super`, `NR-10` barrier |
| Qualcomm Snapdragon | Cross-kernel GKI 6.x | KMI CRC + DTBO + `vendor_dlkm` | Keep `xbl`/`abl` stock; `NR-10` |
| MediaTek Dimensity/TV | Cross-kernel GKI 6.x | GKI 6.x + UFS/eMMC built-in | Keep `preloader`/`lk` stock |
| HiSilicon Charlotte | Native HMOS overlay | Stock kernel / thin overlay | Match stock slot & table |

- **Reference implementation**: XRING O1 ([`xiaomi-xring-o1-bsp`][xring-bsp] / [`-kernel`][xring-krn]) defines the flagship Type 1 cross-kernel GKI 6.18 bring-up chain; HiSilicon Charlotte ([`hisilicon-charlotte-bsp`][hisi-bsp] / [`-kernel`][hisi-krn]) defines the Type 2 native lightweight overlay chain.
- **Stage 1 & 2 rules**: All Type 1 GKI platforms MUST pass `gki-abi-gate` and `gki-kcfi-ko-gate` ([Ch.01][ch01]) and enforce `stage1_prepare_early_devfs()` (`chmod 0755 /dev`, [`NR-05`][nr]) during [Ch.02][ch02] bring-up.

## 3. Display, GPU & Media Delta

| Silicon Family | Display DRM-KMS | Open GPU (`mesa-ohos`) | Fallback & Media Codec |
| :--- | :--- | :--- | :--- |
| Xiaomi XRING O1 | DPU DRM + Display VDI | Mali Immortalis: `PanVK` | Hybris fallback; V4L2/Sidecar |
| Qualcomm Snapdragon | MSM/SDE DRM + VDI | Adreno: `Turnip`/Freedreno | Open Vulkan + V4L2 `Venus` |
| MediaTek Dimensity/TV | MTK DRM/KMS + VDI | Mali/PVR: `PanVK`/open | V4L2 M2M first, else Sidecar |
| HiSilicon Charlotte | Native display stack | Native Maleoon GPU | Native stack; no ABI bridge |

- **Graphics boundary ([Ch.04][ch04])**: Route A (`top_layer: "ohos-oss"`) uses `mesa-ohos` open tracks exclusively (`sidecar.enabled: false`). Route B boards that lack a ready open Vulkan path MAY use `hybris-bridge` (`TPIDR_EL0` dual-TLS trampoline, [`NR-01`][nr]) as an interim layer while keeping software rendering clearly distinguished from hardware acceleration.
- **Display bring-up**: Always verify `ACTIVE` CRTC attachment to a valid `PRIMARY` plane and hold a live dumb buffer when switching display clients to prevent `dpu_lastclose` panel blanking.

## 4. Peripherals, Baseband & Security Delta

| Silicon Family | Wireless & Baseband | TEE & `HUKS` Boundary | Public `2+2` Reference |
| :--- | :--- | :--- | :--- |
| Xiaomi XRING O1 | `DJSC` + baseband `ro` | Absent TEE -> `Fail-Closed` | [`xiaomi-xring-o1-bsp`][xring-bsp] |
| Qualcomm Snapdragon | `DJSC` + `qualcomm-common` | Absent TEE -> `Fail-Closed` | `qualcomm-common` (`NR-04`) |
| MediaTek Dimensity/TV | `DJSC` + `nvdata` `ro` | Absent TEE -> `Fail-Closed` | `mediatek-<soc>-{bsp,kernel}` |
| HiSilicon Charlotte | Native HALs (no Sidecar) | Native security domain | [`hisilicon-charlotte-bsp`][hisi-bsp] |

- **Qualcomm shared private code (`NR-04`)**: Qualcomm targets (`SM8250`/`SM8475`/`SM8550`/`SM8750`/`SM8850`) share common private bring-up assets in `PaeoniaOS-Devices/qualcomm-common` alongside their public `<vendor>-<soc>-{bsp,kernel}` pair. Public docs MUST reference `PaeoniaOS-Devices/qualcomm-common` strictly as inline code.
- **Security parity ([Ch.05][ch05], [Ch.07][ch07])**: All Type 1 boards lock baseband and RF calibration partitions `ro,norecovery`, isolate closed non-GPU HALs behind `DJSC`, enforce Day-0 SELinux `Enforcing=1` with zero `neverallow`, and return explicit `Fail-Closed` errors when vendor hardware TEE is unreachable.

## 5. 100% Cross-Silicon Shared Invariant Layer

The following components in `PaeoniaOS` MUST be consumed directly and MUST NEVER be copied or forked inside silicon or board repositories:

| Shared Repository | License | Cross-Silicon Invariant Responsibility |
| :--- | :--- | :--- |
| [`PaeoniaOS/core`][core-repo] | `Apache-2.0` | Stage-1 PID1, `DJSC` IPC, Hybris TLS, `DJBC` |
| [`PaeoniaOS/ohos-kernel-drivers`][drv-repo] | `GPL-2.0-only` | 6 shared OHOS kernel drivers & 17 LTS frags |
| [`PaeoniaOS/gki-sdk`][gki-repo] | `Apache-2.0` | KMI/CRC, KCFI/GOT, BTF & DTBO offline gates |
| [`PaeoniaOS/builder`][bld-repo] | `Apache-2.0` | `validate-device`, `fs-tools` & `[PLAN_ONLY]` |
| [`PaeoniaOS/recovery`][rec-repo] | `Apache-2.0` | LVGL engine, Fastbootd, HDC sideload, logs |
| [`PaeoniaOS/docs`][docs-repo] | `CC-BY-4.0` | Normative porting handbook & SSOT portal |

### Related Navigation

- **Next Appendix**: Proceed to [App.B: Boot & Runtime Diagnostic Tree][appb] for six-stage fault isolation and the complete `NR-01` through `NR-10` bidirectional index.
- **Handbook & Contracts**: Return to [Porting Handbook Overview](/porting/), [Ch.09: Graduation][ch09], [Cross-Repo ABI Contracts](/reference/contracts), or [Negative Results Ledger][nr].

[core-repo]: https://github.com/PaeoniaOS/core
[drv-repo]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[gki-repo]: https://github.com/PaeoniaOS/gki-sdk
[bld-repo]: https://github.com/PaeoniaOS/builder
[rec-repo]: https://github.com/PaeoniaOS/recovery
[docs-repo]: https://github.com/PaeoniaOS/docs
[xring-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[xring-krn]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[hisi-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
[hisi-krn]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel
[ch00]: /porting/recon-and-baseline
[ch01]: /porting/kernel-and-abi
[ch02]: /porting/early-bringup-stage1
[ch04]: /porting/display-and-graphics
[ch05]: /porting/sidecar-and-hals
[ch07]: /porting/selinux-and-security
[ch09]: /porting/testing-and-graduation
[appb]: /porting/troubleshooting-tree
[nr]: /reference/negative-results
