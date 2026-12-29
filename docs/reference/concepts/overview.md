---
title: Architecture Overview
description: Four-layer dual-organization repository architecture separating Apache-2.0 userland, GPL-2.0-only kernels, and 2+2 device repos.
---

# Architecture Overview

PaeoniaOS separates cross-silicon runtime code from per-SoC adaptation and kernel trees across two GitHub organizations, preserving strict license isolation across Linux UAPI. It does not distribute proprietary firmware or replace the upstream operating system (see [Compliance & BYOF Policy](/legal/compliance)).

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/ecosystem-map-light.svg" alt="PaeoniaOS dual-organization ecosystem map" class="vp-diagram-light" />
  <img src="/diagrams/ecosystem-map-dark.svg" alt="PaeoniaOS dual-organization ecosystem map" class="vp-diagram-dark" />
</div>

<ArchitectureDiagram diagram="layered-stack" />

## Repository Ownership Split

The public surface consists of **16 dual-organization public repositories** (`PaeoniaOS`: 11, `PaeoniaOS-Devices`: 5) plus **6 personal companion repositories** (`Hi-Jiajun/*`) for cross-OS silicon tracks:

| Layer | Scope | License | Status |
| :--- | :--- | :--- | :--- |
| Hub & docs | `PaeoniaOS/{PaeoniaOS,.github,docs}` | `Apache`/`MIT`/`CC` | Active |
| Core base | `core`, `builder`, `gki-sdk`, `recovery`, `devices` | `Apache-2.0` / `MIT` | Active |
| Shared pools | `ohos-kernel-drivers`, `mesa-ohos` | `GPL-2.0` / `MIT` | `RFC scaffold` |
| Plugins | `PaeoniaOS/plugin` | Per-plugin | Active (`cb1-hdr`) |
| Silicon | `PaeoniaOS-Devices/<soc>-{bsp,kernel}` | `Apache` / `GPL-2.0` | 2 public + `2+2` |
| Companion | `Hi-Jiajun/*` (6 repos) | Per-repo | Active |

## Hard Separation Invariants

1. **No cross-silicon code duplication**: Device repos never copy `PaeoniaOS/core` or `PaeoniaOS/recovery`; compatibility is declared via `compatibility.*_min_version` in `device.yaml`.
2. **License wall across Linux UAPI**: `Apache-2.0` / `MIT` userland interacts with `GPL-2.0-only` kernels solely through standard Linux UAPI (`Linux-syscall-note`: `ioctl`, DRM/KMS, `DMA-BUF`, `sysfs`, `netlink`).
3. **One silicon repo per SoC**: Sibling boards share `<vendor>-<soc>-{bsp,kernel}` via `profiles/<vendor>/<codename>/` on `main` (never per-device branches).

## Core Concept Specifications

| Topic | Key Mechanism | Page |
| :--- | :--- | :--- |
| Boot & storage | PID1 router, `misc+0x1000`, EROFS/F2FS | [Boot & Storage][c-boot] |
| Graphics & Sidecar | `TPIDR_EL0` switch, Mesa, `DJSC` IPC | [Graphics & Sidecar][c-gfx] |
| Security & standby | KCFI, SELinux, `Fail-Closed` | [Security & Standby][c-sec] |
| Recovery & plugins | C11 core vs `recovery-platform`, plugins | [Recovery & Plugins][c-rec] |
| Open-silicon K/U/F | Cross-OS kernel, user & firmware tools | [Open-Silicon K/U/F][c-kuf] |

[c-boot]: /reference/concepts/boot-and-storage
[c-gfx]: /reference/concepts/graphics-and-sidecar
[c-sec]: /reference/concepts/security-and-power
[c-rec]: /reference/concepts/recovery-and-plugins
[c-kuf]: /reference/concepts/open-silicon-tracks
