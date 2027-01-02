---
title: Engineering Roadmap
description: Priority and dependency-ordered engineering queues across core runtime, multi-silicon device bring-up, open K/U/F tracks, and Good First Contributions.
---

# Engineering Roadmap

Work items are ordered strictly by technical priority and dependencies (zero calendar estimates). Every milestone merges only after host or hardware regression tests and hygiene gates pass.

## Core Runtime, Shared Pools & Tooling (`PaeoniaOS`)

| Priority | Task | Dependency | Target Repo |
| :---: | :--- | :--- | :--- |
| `P0` | Parameterize remaining board defaults in `core` | None | [`core`][core], [`devices`][devs] |
| `P1` | Automate Route A (`ohos-oss`) EROFS recipes | Core `P0` | [`builder`][builder], [`core`][core] |
| `P1` | Evolve `byof-plan` from dry-run to local packer | `fs-tools`, `gki-sdk` | [`builder`][builder], [`gki-sdk`][gki] |
| `P1` | Land initial source in shared driver/Mesa pools | Target kernel / DRM | [`ohos-kernel-drivers`][kdrv], [`mesa-ohos`][mesa] |

## Multi-Silicon `2+2` Device Bring-up

See [Devices](/devices/) and [`PaeoniaOS/devices`][devs] for the live SoC and device roster.

| Priority | Target | Next Milestone | Repos |
| :---: | :--- | :--- | :--- |
| `P0` | `qingyun-l420x` | Unblock `SA10`, add input/Wi-Fi, register | [`charlotte-bsp`][h-bsp], [`devices`][devs] |
| `P1` | `xiaomi/dijun` | Close `DP-1`/GNSS/IR/SCP & `< 1%` sleep | [`xring-o1-bsp`][x-bsp] |
| `P1` | `jinghu`, `violin` | Finish Wi-Fi/audio/Enforcing & `violin` | [`xring-o1-bsp`][x-bsp], [`devices`][devs] |
| `P2` | Community boards | Mainline / PanVK / Freedreno / QCOM pool | `PaeoniaOS-Devices/*`, [Intake][issues] |

## Open Mesa, K/U/F & Route A Switchover

| Priority | Track | Gate / Criterion |
| :---: | :--- | :--- |
| `P0-P1` | Zero-copy Mesa (`PanVK`/`Turnip`/`pvr`/`Venus`) | Atomic DRM/KMS + `mesa-ohos` WSI |
| `P1-P2` | Expand U-Track & F-Track replacements in BSP | Upstream K/U/F offline gates PASS |
| `P1-P2` | Wire `container-oss` (Waydroid / Lepton / Redroid) | `>= 2/3` Route A switchover rule ([Routes](/guide/byof-workflow)) |
| `P2` | Zero-KMI-drift Linux 6.18 LTS & Linux 7.x prep | `gki-sdk` offline ABI & BTF diff |

## Good First Contributions (No Special Hardware)

| Area | Starter Task | Target Repo |
| :--- | :--- | :--- |
| GKI offline gates | Add ELF64 / BTF / DTBO edge tests | [`PaeoniaOS/gki-sdk`][gki] |
| Manifest & schema | Improve validator errors & non-A/B fixtures | [`PaeoniaOS/builder`][builder] |
| Graphical recovery | Refine LVGL layouts & C11 unit assertions | [`PaeoniaOS/recovery`][rec] |
| Optional plugins | Add `SINK=generic` sanitizer tests | [`PaeoniaOS/plugin`][plug] |
| Documentation | Keep bilingual docs synced & zero dead links | [`PaeoniaOS/docs`][docs] |

Run each repository's local command from the [Technical Reference Hub](/reference/).

[core]: https://github.com/PaeoniaOS/core
[devs]: https://github.com/PaeoniaOS/devices
[builder]: https://github.com/PaeoniaOS/builder
[gki]: https://github.com/PaeoniaOS/gki-sdk
[kdrv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa]: https://github.com/PaeoniaOS/mesa-ohos
[rec]: https://github.com/PaeoniaOS/recovery
[plug]: https://github.com/PaeoniaOS/plugin
[docs]: https://github.com/PaeoniaOS/docs
[x-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[h-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
[issues]: https://github.com/PaeoniaOS/.github/issues
