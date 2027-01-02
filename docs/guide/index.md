---
title: Build & Setup Overview
description: Step-by-step path from workspace initialization and Route A/B storage planning to flashing, hot-mount debugging, and troubleshooting.
---

# Build & Setup Overview

Follow the four stages in this section to prepare a Linux host, understand build routes and partitions, flash safely, and resolve issues. Project scope and zero-blob rules live in [Compliance & BYOF Policy](/legal/compliance).

## Reading Path

| Stage | Goal | Page |
| :--- | :--- | :--- |
| 1. Prepare | Clone `./paeonia` workspace and check host tools | [Quickstart & Workspace](/guide/getting-started) |
| 1. CI vs Local | Understand GitHub Actions CI vs local synthesis | [CI Builds & Local Compilation](/guide/ci-and-building) |
| 2. Routes | Choose Route A (Pure OSS) or Route B (Local BYOF) | [Route A vs Route B](/guide/byof-workflow) |
| 2. Storage | Plan A/B boot partitions and `super` geometry | [Storage & super Partitions](/guide/storage-and-partitions) |
| 3. Flashing | Flash inactive slots with UFS flush barriers | [Flashing & Anti-Brick Guide](/ops/) |
| 3. Logs & Sideload | Sign test HAPs and redact `hilog` / `dmesg` | [Sideload & Diagnostic Logs](/ops/sideload-and-logs) |
| 3. Fast Iteration | Hot-mount single binaries without repacking `super` | [MS_BIND Hot-Mount Debugging](/guide/hotbind-iteration) |
| 4. Troubleshoot | Resolve boot, ABI, flashing, and device limits | [Troubleshooting & FAQ](/guide/faq) |

## Next Steps

- Porting a new board or chipset? Go to [Port a Device](/porting/).
- Checking hardware support across tracked SoCs and devices? Go to [Devices](/devices/).
- Looking up source files or verification commands by task? Go to [Technical Reference](/reference/).
