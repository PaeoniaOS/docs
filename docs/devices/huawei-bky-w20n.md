---
title: Huawei MatePad Air 2024 (Soft Light Edition) (bky-w20n)
description: Stage 3 dual-track hardware status matrix, compliance boundary, protected partitions, and repository layout for Huawei MatePad Air 2024 (Soft Light Edition) (huawei/bky-w20n / HiSilicon Kirin T90).
---

# Huawei MatePad Air 2024 (Soft Light Edition) (`bky-w20n`)

**Stage 3: Hardware Adaptation** target on **HiSilicon Kirin T90 (`hisilicon,charlotte`)** (`tablet` / `arm64`). **Bringing HarmonyOS to more devices.** PaeoniaOS is not a standalone operating system; `bky-w20n` shares the public `hisilicon-charlotte-{bsp,kernel}` silicon base alongside Huawei Qingyun L420x (`qingyun-l420x`) and registers its declarative manifest in [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices/tree/main/devices/huawei/bky-w20n).

<DeviceHeader
  model="Huawei MatePad Air 2024 (Soft Light Edition)"
  codename="bky-w20n"
  vendor="Huawei"
  soc="HiSilicon Kirin T90 (hisilicon,charlotte; 4x Cortex-A510 + 3x TaiShan-v120 2T + 1x TaiShan-v120 2T)"
  form-factor="tablet"
  arch="arm64"
  stage="stage-3"
  :specs="[
    { label: 'Model Number', value: 'BKY-W20' },
    { label: 'Linux Track', value: '6.18.67-lts (Fix 4-P2) + 5.10.43 #20' },
    { label: 'Native Overlay Track', value: 'HarmonyOS 7.0 SLG .130 V2.5 (Enforcing=1)' },
    { label: 'Display & GPU', value: '2800x1840@144Hz LCD / DPU v700 / Maleoon 910 (hvgr-tv200)' },
    { label: 'Input & Connectivity', value: 'SPI3 THP + Active Stylus / hi1105 Wi-Fi & BT' },
    { label: 'Data & Boot Limit', value: 'cmdline <= 511 B; 6.18 sdd87 NO-GO (tmpfs)' }
  ]"
  :links="[
    { label: 'Device Manifest', href: 'https://github.com/PaeoniaOS/devices/tree/main/devices/huawei/bky-w20n' },
    { label: 'hisilicon-charlotte-bsp', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp' },
    { label: 'hisilicon-charlotte-kernel', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel' },
    { label: 'Upstream HARDWARE.md', href: 'https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/bky-w20n/HARDWARE.md' }
  ]"
/>

::: warning Dual-Architecture Separation
`bky-w20n` maintains two strictly separated tracks (do not mix ABI patches or images across tracks):
1. **Cross-Kernel Linux Track**: `Linux 6.18.67-lts` (Phase 0..Phase 3 All-In-One Fix 4-P2; offline cold-backed and verified with `tmpfs` `/data`) and `Linux 5.10.43 #20` (open-source 4.2 base with HarmonyOS 7.0 userspace, H1-B2 TEEOS / `49fbc428` bridge, and `code_decrypt` fail-closed interface).
2. **Native HarmonyOS 7.0 Lightweight Overlay Track**: `SLG .130` V2.5 (`SELinux Enforcing=1`, face enrollment/lockscreen unlock, and pre-installed `OmniSU` verified on hardware).
:::

## Hardware & Subsystem Status Matrix

Mirrors [`profiles/huawei/bky-w20n/HARDWARE.md`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/blob/main/profiles/huawei/bky-w20n/HARDWARE.md) and [`devices/huawei/bky-w20n/capabilities.json`](https://github.com/PaeoniaOS/devices/blob/main/devices/huawei/bky-w20n/capabilities.json).

| Subsystem | Hardware / Target | Status | Verified Notes |
| :--- | :--- | :--- | :--- |
| SoC & Boot Chain | HiSilicon `Kirin T90` / `hisilicon,charlotte` (8c12t, 12 GB + 512 GB) | <StageBadge type="working" /> | Bootloader `cmdline <= 511 B` enforced. `4.2` `5.10.43 #20` base and `6.18.67-lts` Phase 0..Phase 3 Fix 4-P2 (`VA_BITS=39`, offline cold-backed) verified; `6.18` `sdd87` stays `NO-GO` (`bky70.data=tmpfs`). |
| Debug & Shell | `12d1:5000` `ACM + HDC` / `uart_v500` / `ramoops` | <StageBadge type="working" /> | USB `configfs` patched (`efc00000.dwc3` / `android_usb`); Bus isolation enforced via explicit `-s <BKY_SER>`. Native V2.5 reaches `HDC` in `27.5s` (`T_boot=46.5s`). |
| Display & Rendering | `2800x1840@144Hz` LCD / DPU v700 / Maleoon 910 (`hvgr-tv200`) | <StageBadge type="working" /> | `144Hz` desktop and HVGR verified across `5.10.43 #20` and `6.18.67-lts` Phase 2/3 Fix 4-P2; `RCD` log spam silenced in V2.5 (`CONFIG_DKMD_DPU_AOD=n`). |
| Touch & Stylus | `SPI3` Huawei THP + `NT36532` (touch & active stylus) | <StageBadge type="working" /> | Verified on `6.18.67-lts` Phase 3 Wave 3A (`4/4` input tests PASS). |
| Storage & Partitions | HUFS (`0xfa500000`) / `512 GB` UFS (`sdd87`) | <StageBadge type="partial" /> | HUFS verified on `5.10.43` and `6.18.67`. Physical `sdd87` (`BKY70_DATA` non-FBE `f2fs`) runs on `4.2` `#20`; `6.18.67` keeps `sdd87` **`NO-GO`** (fail-closed patch + `bky70.data=tmpfs`). |
| Connectivity | `hi1105` Wi-Fi / BT / PCIe0 (`19e5:1105`) | <StageBadge type="working" /> | On `6.18.67-lts` Fix 3: PCIe0 up, BT 8 Mbps `126/126`, `wlan0` brought up via 4.2 driver source + owner-extracted BYOF firmware bind. Wi-Fi verified on native V2.5. |
| Audio, Charging & Thermal | Speakers / Audio DSP / Battery / `ThermalHdi` | <StageBadge type="partial" /> | Audio DSP (`6.18.67-lts`), audio focus patch, charging (`BATT=100%`), and `ThermalHdi` backlight read rule verified on V2.5; 7 trailing `ThermalHdi` `getattr` AVC denials queued for V2.6; standalone recording/BT audio and fast-charge soak pending. |
| TEE & Security Bridge | H1-B2 TEEOS Bridge (`49fbc428`) / `code_decrypt` / `OmniSU` | <StageBadge type="working" /> | `4.2` `#20` passes `LOCAL_SIGN_KEY`, `DACMS`, `TSMS` with fail-closed `code_decrypt` interface (AppGallery `634001` remains cloud-rejected on `4.2`; offline HAP sideloading used). Native V2.5 ships `OmniSU` Enforcing all green (`omnisu_root_avc=0`, `WIRE_V2_OK_0`). |
| SELinux | Enforcing Policy Track | <StageBadge type="working" /> | Native V2.5 runs `Enforcing=1` cleanly (`policy.31`, 453/453 checks). `4.2` track has `enforcing_42_delta.cil` (`202 allow` + `20 allowx`, zero new `neverallow`) precompiled offline pending live flip after 9 upstream `neverallow` conflicts are resolved. |
| Biometrics & Lockscreen | Face Unlock / PIN (GK1) | <StageBadge type="partial" /> | Face enrollment and lockscreen unlock verified on native V2.5 (`ScheduleParam` adaptation). Full GK1 lockscreen PIN matrix on `4.2` pending batch test. |
| Camera | ISP (`4.2` `isp_fw.elf` compat baseline) | <StageBadge type="partial" /> | Stage 1 verified on `5.10.43 #21`. Stage 2 (`#22 R2`) completes basic ISP setup, front/rear switch, and flash, but blocks on **`0x1005 target_map bit 17`** (`-E2BIG`), queued for `#22 R3`. Direct loading of 7.0 `isp_fw.elf` is permanently prohibited. |

## Open Items (Honest Status)

- **Camera Stage 2 (`5.10.43 #22 R3`)**: `0x1005 target_map bit 17 (0x20000)` returns `-E2BIG`.
- **`6.18.67-lts` physical `sdd87`**: remains fail-closed **`NO-GO`** pending dedicated window verification (`bky70.data=tmpfs` mandatory).
- **Native V2.5 `ThermalHdi`**: 7 trailing `getattr` AVC denials queued for V2.6.
- **`4.2` AppGallery `634001`**: cloud-rejected on `4.2` base; offline HAP sideloading only on that track.
- **`4.2` `SELinux Enforcing=1`**: 9 upstream `neverallow` conflicts remain isolated offline pending resolution.

## Security, Protected Partitions & BYOF Boundary

Declared in [`devices/huawei/bky-w20n/device.yaml`](https://github.com/PaeoniaOS/devices/blob/main/devices/huawei/bky-w20n/device.yaml) under the [Compliance & BYOF Policy](/legal/compliance):

- **Writable whitelist**: `boot`, `ramdisk`, `super` only (do not mix `LUN3` `ptable` across firmware generations).
- **Seller-locked calibration & modem partitions (never modify or erase)**: `modem_secure`, `nvme`, `conn_calidata`, `certification`, `oeminfo`, `secure_storage`, `modemnvm_factory`, `modemnvm_backup`, `modemnvm_img`.
- **Untouched low-level bootchain partitions**: `ptable`, `xloader`, `fastboot`, `bl2`, `bl31`, `teeos`, `dtbo`.
- **Local user-owned BYOF inputs (Route B, zero remote blobs)**: `vendor`, `odm`, `boot`. Public repositories contain only pure UTF-8 source, declarative configs, text DeviceTree files, and docs.

## Repository Layout (`2+2`)

| Layer | Repository | Visibility & Role |
| :--- | :--- | :--- |
| Cross-silicon runtime & tooling | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core), [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder), [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | Public; shared PID1, graphical recovery, manifest validation, and log tooling |
| Silicon userspace BSP | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | Public (`Apache-2.0`); shared `hisilicon,charlotte` adapters under `common/` and board profile under [`profiles/huawei/bky-w20n/`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp/tree/main/profiles/huawei/bky-w20n) (merged via PR #10 `6de0cba`) |
| Silicon kernel track | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | Public (`GPL-2.0-only`); dual-track patch stacks, DTS, Kconfigs, and driver sources (merged via PR #8 `af8747c`) |
| Board overlay & firmware | `huawei-bky-w20n-overlay`, `huawei-bky-w20n-firmware` | `huawei-bky-w20n-overlay` (private) + `huawei-bky-w20n-firmware` (permanent-private, plain-text BYOF manifest only) |
| Device manifest registry | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices/tree/main/devices/huawei/bky-w20n) | Public; `device.yaml` and `capabilities.json` registered and merged via PR #20 (`b384c42`) |

For flashing discipline, known caveats, and active targets, see [Ops & Support](/ops/), [Public Known Issues & FAQ](/ops/known-issues), and the [Device Support Matrix](/devices/).
