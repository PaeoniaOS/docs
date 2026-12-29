---
title: Huawei MatePad Air 2024 (Soft Light Edition) (bky-w20n)
description: Public status, compliance boundary, and 2+2 repository layout for Huawei MatePad Air 2024 (Soft Light Edition) (huawei/bky-w20n / HiSilicon Kirin T90).
---

# Huawei MatePad Air 2024 (Soft Light Edition) (`bky-w20n`)

This target is in private incubation with its `2+2` workspace provisioned under `PaeoniaOS-Devices`. No public `device.yaml` manifest or user-facing flashing package is released yet.

## Platform & Workspace

| Field | Value |
| :--- | :--- |
| Device | Huawei MatePad Air 2024 (Soft Light Edition) |
| Device ID / Codename | `huawei/bky-w20n` (`bky-w20n`) |
| SoC / Family | `HiSilicon Kirin T90 (charlotte)` (`tablet` / `arm64`) |
| Maintainers | `@ljlVink`, `@Hi-Jiajun` |
| Status | <StageBadge type="stage-0" text="Incubating" /> (`2+2` private incubation workspace ready) |
| Shared Public Silicon Repos | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp), [`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) |

## Security & Compliance Boundary

Work targeting `hisilicon,charlotte` follows the [Compliance & BYOF Policy](/legal/compliance):

- Public code covers legally owned hardware only; activation-lock bypasses, DRM key extraction, stealth root patches, and undisclosed privilege-escalation details are out of scope.
- Public repositories store only pure UTF-8 source, declarative configs, text DeviceTree/overlay files, and docs; commercial firmware and extracted vendor binaries stay out of Git and GitHub Releases.
- Future milestones use the same `Fail-Closed` boundary, `neverallow == 0` SELinux rule, and `ro,norecovery` protection for calibration partitions used across PaeoniaOS.

## Repository Layout (`2+2`)

| Layer | Repository | Visibility & Role |
| :--- | :--- | :--- |
| Cross-silicon runtime & tooling | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core), [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder), [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | Public; shared PID1, graphical recovery, manifest validation, and log tooling |
| Silicon userspace BSP | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | Public (`Apache-2.0`); shared `hisilicon,charlotte` adapters under `common/` and board profiles under `profiles/huawei/` |
| Silicon kernel track | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | Public (`GPL-2.0-only`); pure-source patch series, DeviceTree/ACPI files, and out-of-tree `.ko` sources |
| Board overlay & firmware | `huawei-bky-w20n-overlay`, `huawei-bky-w20n-firmware` | Private incubation overlay + permanently private firmware repo under `PaeoniaOS-Devices` |
| Device manifest registry | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | Public; `device.yaml` and `capabilities.json` registered after Stage 0/1 public milestones stabilize |

For flashing discipline, known caveats, and active targets, see [Ops & Support](/ops/), [Public Known Issues & FAQ](/ops/known-issues), and the [Device Support Matrix](/devices/).
