---
title: Device Porting Guide (Routing Bridge)
description: Official compatibility route bridging legacy /guide/porting-guide links to the dedicated /porting/ handbook hierarchy.
search: false
---

# Device Porting Guide

All device and silicon porting documentation is maintained under the dedicated **[Port a Device](/porting/)** handbook, organized along the physical boot dependency chain (`Ch.00` through `Ch.09` plus `App.A` and `App.B`). This route remains active solely to preserve zero-404 compatibility for legacy bookmarks and external links.

## Porting Entry Directory

| Task | Scope | Target Page |
| :--- | :--- | :--- |
| Handbook roadmap | `2+2` split, intake, 10-chapter index | [Port a Device][p-idx] |
| Stage progression | Stage 0 to Stage 4 verification checklist | [Stage 0-4 Workflow][p-stg] |
| Hardware manifest | `device.yaml` & `capabilities.json` schema | [Device Manifest][p-sch] |
| Subsystem mapping | Shared bases across core, kernel, recovery | [Subsystems][p-sub] |
| Userspace config | Ch.06 `.para` precedence & donor pruning | [Userspace .para][p-par] |

## Route Boundary (`/guide/` vs `/porting/`)

- Stay in [Build & Setup Overview](/guide/) when preparing a Linux host, running Route A/B builds, flashing target slots ([Flashing & Anti-Brick Guide](/ops/)), or iterating via [MS_BIND Hot-Mount Debugging](/guide/hotbind-iteration).
- Move to [Port a Device](/porting/) when bringing up a new board or SoC, validating GKI/KMI compatibility, adapting display or HAL subsystems, or graduating a target into `PaeoniaOS-Devices`.
- Review [Compliance & BYOF Policy](/legal/compliance) and [Negative Results Ledger](/reference/negative-results) before opening a porting PR.

[p-idx]: /porting/
[p-stg]: /porting/stages
[p-sch]: /porting/manifest-schema
[p-sub]: /porting/subsystems
[p-par]: /porting/userspace-params
