---
title: CI Builds & Local Compilation
description: Separation between public GitHub Actions open-source CI verification and host-local Route B BYOF image assembly.
---

# CI Builds & Local Compilation

Public GitHub Actions workflows compile and verify pure open-source code only; Route B local BYOF synthesis runs strictly on the device owner's workstation outside Git directories (see [Compliance & BYOF Policy](/legal/compliance)).

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/byof-build-flow-light.svg" alt="PaeoniaOS dual-route build flow" class="vp-diagram-light" />
  <img src="/diagrams/byof-build-flow-dark.svg" alt="PaeoniaOS dual-route build flow" class="vp-diagram-dark" />
</div>

## Build Domain Split

| Domain | Runner | Allowed Inputs | Outputs |
| :--- | :--- | :--- | :--- |
| Public CI | GitHub Actions (`ubuntu-24.04`) | UTF-8 source, `.dts`, synthetic fixtures | Unit/sanitizer logs, `paeoniaos.com` |
| Local BYOF | Owner Linux host (outside Git) | Open repos + local read-only partitions | Local images only (never uploaded) |

## Public CI Coverage & Local Parity

All active public repos run `reusable-hygiene-gate.yml` (DCO 1.1, zero-blob, visibility checks). Full local verification commands live in the [Technical Reference Hub](/reference/#_3-verification-commands-by-change-scope):

| Repository | CI Coverage | Evidence Tier |
| :--- | :--- | :--- |
| [`PaeoniaOS/PaeoniaOS`][hub] | Manifest/CLI unit tests + hygiene | `host-verified` |
| [`PaeoniaOS/docs`][docs] | VitePress build, `llms*.txt`, tables, hygiene | `host-verified` |
| [`PaeoniaOS/core`][core] | `bootanimation` CPU test + hygiene | `host-verified` |
| [`PaeoniaOS/recovery`][rec] | 3-mode sanitizer (`clang`) + hygiene | `host-verified` |
| [`PaeoniaOS/builder`][builder] | Schema/CLI tests + hygiene | `host-verified` |
| [`PaeoniaOS/gki-sdk`][gki] | 9-tool synthetic fixture tests + hygiene | `host-verified` |
| [`PaeoniaOS/plugin`][plug] | `generic`/`xring-o1` build + sanitizers | `host-verified` |
| [`xiaomi-xring-o1-kernel`][x-kern] | `dtc` overlay build, `dtbo.img`, KMI | `host-verified` |
| [`ohos-kernel-drivers`][kdrv], [`mesa-ohos`][mesa] | Docs & hygiene only (`RFC scaffold`) | `planned` |

## Local Route B Assembly Checklist

1. Store read-only stock backups (`vendor_a`, `odm_a`, `vendor_boot_a`, `dtbo_a`) under `PAEONIA_WORK_DIR` outside Git.
2. Run offline manifest and GKI gates (`validate-device`, `byof-plan --dry-run`, `gki-abi-gate`, `gki-kcfi-ko-gate`).
3. Pack read-only partitions using the unified 16-worker EROFS command in [Storage & super Partitions](/guide/storage-and-partitions) and verify two-pass equality + `fsck.erofs`.
4. Flash to the inactive slot following [Flashing & Anti-Brick Guide](/ops/).

[hub]: https://github.com/PaeoniaOS/PaeoniaOS
[docs]: https://github.com/PaeoniaOS/docs
[core]: https://github.com/PaeoniaOS/core
[rec]: https://github.com/PaeoniaOS/recovery
[builder]: https://github.com/PaeoniaOS/builder
[gki]: https://github.com/PaeoniaOS/gki-sdk
[plug]: https://github.com/PaeoniaOS/plugin
[x-kern]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[kdrv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa]: https://github.com/PaeoniaOS/mesa-ohos
