---
title: Supported & Incubating Devices
description: Active PaeoniaOS device catalog across 11 chipsets and 15 devices, split into actively maintained hardware and community incubating targets.
---

# Supported & Incubating Devices

Tracked across **11 SoCs and 15 devices**, synchronized with [`manifests/devices.toml`][devices-toml] and [`PORTING-MATRIX.md`][porting-matrix]. Private incubation and firmware repositories are shown in inline code only (zero public 404 links).

<img class="vp-diagram-light" src="/diagrams/porting-2plus2-light.svg" alt="PaeoniaOS 2+2 multi-silicon porting layout (light)" />
<img class="vp-diagram-dark" src="/diagrams/porting-2plus2-dark.svg" alt="PaeoniaOS 2+2 multi-silicon porting layout (dark)" />

## Actively Maintained Hardware

Devices with published public BSP/kernel trees and verified real-hardware profiles:

| Device (`Codename`) | SoC | Stage | Profile |
| :--- | :--- | :--- | :--- |
| Xiaomi 15S Pro (`dijun`) | `XRING O1` | `Stage 3` | [dijun](/devices/xiaomi-dijun) |
| Qingyun L420x (`qingyun-l420x`) | `Kirin 9000C` | `Stage 1` | [qingyun-l420x](/devices/huawei-qingyun-l420x) |

## Community & Incubating Devices

Devices currently incubating under the `2+2` repository layout before clean-history public graduation:

| Device (`Codename`) | SoC | Stage | Sources |
| :--- | :--- | :--- | :--- |
| Xiaomi Pad 7 Ultra (`jinghu`) | `XRING O1` | `Stage 2 (inc.)` | [xring-o1][xring-bsp], [note](#note-jinghu) |
| iPhone 6s / 6s Plus (`snowcastle`) | `Apple A9` | `Stage 1-2` | `apple-a9-*`, [note](#note-snowcastle) |
| OPPO R11s (`r11s`) | `SDM660` | `Incubating` | `qualcomm-sdm660-*`, [note](#note-r11s) |
| Xiaomi Pad 7S Pro (`violin`) | `XRING O1` | `Incubating` | [xring-o1][xring-bsp], `xiaomi-violin-*` |
| OnePlus Pad 3 Pro (`opd2513`) | `SM8850` | `Incubating` | `qualcomm-sm8850-*` |
| Honor WIN (`aap-an00`) | `SM8850` | `Incubating` | `qualcomm-sm8850-*` |
| Xiaomi 15 (`dada`) | `SM8750` | `Incubating` | `qualcomm-sm8750-*`, [note](#note-dada) |
| Xiaomi Pad 6S Pro (`sheng`) | `SM8550` | `Incubating` | `qualcomm-sm8550-*` |
| Huawei MatePad 11 (`dby-w09`) | `SM8250` | `Incubating` | `qualcomm-sm8250-*` |
| Xiaomi Pad 5 Pro (`elish`) | `SM8250-AC` | `Incubating` | `qualcomm-sm8250-*` |
| Redmi Note 10 Pro 5G (`chopin`) | `MT6891` | `Incubating` | `mediatek-mt6891-*`, [note](#note-chopin) |
| Moto G54 5G (`cancunf`) | `MT6855` | `Incubating` | `mediatek-mt6855-*` |
| Mi TV Master 77 (`tschick`) | `MT5895` | `Stage 0` | `mediatek-mt5895-*`, [note](#note-tschick) |

## Notes

- <a id="note-jinghu"></a>**`xiaomi/jinghu` (Xiaomi Pad 7 Ultra)**: Hardware-verified on Slot-A for standalone boot, `3200x2136@120Hz` SceneBoard desktop, `120Hz` Goodix GT7997F THP touch, `hdcd`, and persistent `4512 MiB` `o80_data_a`. Wi-Fi (`MT6639`), 8-speaker audio, and SELinux Enforcing are pending. Shares public [`xiaomi-xring-o1-bsp`][xring-bsp] and [`xiaomi-xring-o1-kernel`][xring-kern] with private `xiaomi-jinghu-overlay`.
- <a id="note-snowcastle"></a>**`apple/snowcastle` (iPhone 6s / 6s Plus)**: Boots OpenHarmony desktop on real hardware using a 16 KiB-page mainline Linux kernel with experimental Mesa PowerVR (`pvr` + Zink) Vulkan acceleration; private `apple-a9-{bsp,kernel}` and `apple-snowcastle-overlay`.
- <a id="note-r11s"></a>**`oppo/r11s` (OPPO R11s)**: Mainline Linux and `edk2-msm` UEFI boot foundation ready; OHOS adaptation and Mesa Freedreno `FD5xx` work in progress.
- <a id="note-dada"></a>**`xiaomi/dada` (Xiaomi 15)**: Qualcomm `SM8750` (Snapdragon 8 Elite) phone target in private incubation (`qualcomm-sm8750-{bsp,kernel}`, `xiaomi-dada-{overlay,firmware}`, sharing `PaeoniaOS-Devices/qualcomm-common`).
- <a id="note-chopin"></a>**`xiaomi/chopin` (Redmi Note 10 Pro 5G)**: MediaTek `MT6891` (Dimensity 1100, China 5G edition) phone target in private incubation (`mediatek-mt6891-{bsp,kernel}`, `xiaomi-chopin-{overlay,firmware}`).
- <a id="note-tschick"></a>**`xiaomi/tschick` (Xiaomi Mi TV Master 77 OLED, `L77M7-Z1`)**: TV form-factor Stage 0 incubation on MediaTek `MT5895` (`Mali-G52 Bifrost v7`), targeting HarmonyOS 7.0 / OpenHarmony over Linux 6.18 LTS, mainline `drm/panfrost`, and Mesa PanVK / ANGLE-on-PanVK (`mediatek-mt5895-{bsp,kernel}`, `xiaomi-tschick-{overlay,firmware}`).
- **Shared pools**: Qualcomm targets (`SDM660`, `SM8250`, `SM8250-AC`, `SM8550`, `SM8750`, `SM8850`) share private `PaeoniaOS-Devices/qualcomm-common`. Public [`PaeoniaOS/ohos-kernel-drivers`][ohos-drv] and [`PaeoniaOS/mesa-ohos`][mesa-ohos] are currently **RFC / directory scaffolds (no source code yet)**.

## Engineering Stages

| Stage | Goal | Key Gate |
| :--- | :--- | :--- |
| `Stage 0` | Early logs & rollback | `misc` log / USB ACM / UART verified |
| `Stage 1` | Minimal boot & shell | `switch_root`, `hdc` / SSH, `ro,norecovery` |
| `Stage 2` | Display, input & net | DRM/KMS + Mesa or software render |
| `Stage 3` | Hardware adaptation | HALs/Sidecar + `device.yaml` PASS |
| `Stage 4` | Daily-driver ready | `Enforcing=1`, `neverallow == 0`, `< 1%` idle |

## Adding or Adopting a Device

- Start with [Port a Device](/porting/) and [Device Manifest Schema](/porting/manifest-schema).
- Devices with no maintainer updates for 6 months and unresolved boot or SELinux regressions are marked `Archived / Seeking Maintainer` and can be adopted via a verified PR.

[devices-toml]: https://github.com/PaeoniaOS/PaeoniaOS/blob/main/manifests/devices.toml
[porting-matrix]: https://github.com/PaeoniaOS/devices/blob/main/PORTING-MATRIX.md
[xring-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[xring-kern]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[ohos-drv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa-ohos]: https://github.com/PaeoniaOS/mesa-ohos
