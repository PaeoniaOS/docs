---
title: HUAWEI MatePad Air 2024 (BKY-W20N)
description: Public preparation topic for HUAWEI MatePad Air 2024 (BKY-W20N / hisilicon,charlotte), covering open security positioning and multi-repo convergence direction.
---

# HUAWEI MatePad Air 2024 (`BKY-W20N`)

::: info Public Preparation Topic
This page tracks the public **security architecture positioning** and **multi-repository convergence direction** for **HUAWEI MatePad Air 2024 (`BKY-W20N` / `hisilicon,charlotte`)**. It is **not** a finished installation guide, and no device manifest (`device.yaml`) or user-facing flashing package is publicly released yet.
:::

## 1. Platform Overview & Maintainer Scope

| Field | Public Value |
| :--- | :--- |
| **Device** | HUAWEI MatePad Air 2024 |
| **Model / Codename** | `BKY-W20N` |
| **Platform Family** | `hisilicon,charlotte` (`tablet` / `arm64`) |
| **Maintainer Hardware** | Held by project maintainer for baseline verification |
| **Current Public Status** | Preparation topic (architecture positioning & repo convergence) |

## 2. Public Security Architecture Positioning

In alignment with the [Compliance & BYOF Policy](/legal/compliance), all future public work targeting `hisilicon,charlotte` follows strict open-source boundaries:

- **Authorized Hardware Research Only**: Any public code targets legally owned hardware only; PaeoniaOS does not publish activation-lock bypasses, DRM key extraction, stealth/root patches, or undisclosed platform privilege-escalation details.
- **Zero Proprietary Binary Hosting**: Public repositories contain only pure UTF-8 source code, declarative configs, text DeviceTree/overlay assets, and documentation. Commercial firmware or extracted vendor blobs are never committed to Git or GitHub Releases.
- **Standardized Security Verification**: Future adaptation milestones adopt the same `Fail-Closed` security boundary, `neverallow == 0` SELinux policy rules, and read-only critical calibration partition protections (`ro,norecovery`) documented across PaeoniaOS.

## 3. Multi-Repository Convergence Direction

Rather than creating fragmented single-device forks, public work on `BKY-W20N` converges into the existing dual-organization layout:

| Layer | Target Repository | Convergence Role |
| :--- | :--- | :--- |
| **Cross-Silicon Runtime & Tooling** | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core), [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder), [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | Reuse generic PID1, recovery UI, manifest validation, and logging tooling without duplicating code |
| **Silicon Userspace BSP** | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | Shared `hisilicon,charlotte` userspace adapters under `common/` with board deltas isolated under `profiles/huawei/` |
| **Silicon Kernel Track** | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | Pure-source kernel patch series, DeviceTree/ACPI assets, and out-of-tree `.ko` sources (`GPL-2.0-only`) |
| **Device Manifest Registry** | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | Standardized `device.yaml` and `capabilities.json` registration once Stage 0/1 public milestones stabilize |

For current public operational guidance and known boundaries, see [Ops & Support](/ops/), [Public Known Issues & FAQ](/ops/known-issues), and the [Device Support Matrix](/devices/).
