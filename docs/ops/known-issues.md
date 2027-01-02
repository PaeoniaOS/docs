---
title: Known Limitations & Status Summary
description: Current public toolchain, shared-pool, hardware, and runtime limitations across PaeoniaOS, complementing FAQ troubleshooting and the Negative Results Ledger.
---

# Known Limitations & Status Summary

This page records active public limitations across PaeoniaOS repositories, maintained hardware profiles, and runtime boundaries. It complements symptom-driven Q&A and permanently ruled-out engineering paths without duplicating their content.

## Document Scope & Responsibility Split

| Page | Primary Role | Update Trigger |
| :--- | :--- | :--- |
| Known Limitations (this page) | Current platform, tool & device gaps | Milestone closure or new gap |
| [Troubleshooting & FAQ][faq] | Flashing, boot & ABI Q&A recovery | Recurring user/porter issues |
| [Negative Results Ledger][nr] | Permanently ruled-out paths (`NR-XX`) | Falsified path or CI rule |

## Public Repository & Toolchain Boundaries

Public repositories strictly enforce zero proprietary binaries (`NR-09`). Contributors MUST verify build scope before invoking commands against shared pools or planners (`NR-08`):

| Component | Status Marker | Current Public Boundary |
| :--- | :--- | :--- |
| `PaeoniaOS/ohos-kernel-drivers` | `Host-Verified` | 6 driver dirs & 17 configs; no board kernel CI |
| `PaeoniaOS/mesa-ohos` | `Host-Verified` | WSI/PanVK/ANGLE/ICD recipes; no GPU CI |
| `builder` `ohos-plan`/`byof-plan` | `[PLAN_ONLY]` | Offline planners; no image packing |
| Public Git & GitHub Releases | `Zero-blob` | No vendor firmware or commercial ROMs |

## Maintained Hardware Limitations

Authoritative device status is sourced from `PaeoniaOS/devices` ([Supported & Incubating Devices](/devices/)). Active limitations on maintained public profiles:

| Device | Stage | Active Limitations |
| :--- | :--- | :--- |
| [Xiaomi 15S Pro (`dijun`)][dev-dj] | `Stage 3` | `DP-1` retest; GNSS/IR/SCP tail; no `/dev/kvm` |
| [Huawei Qingyun L420x][dev-l4] | `Stage 1` | Desktop blocked at `SA10`; GPU/Wi-Fi pending |

- On `xiaomi/dijun`, retail `xhee` owns EL2, so hardware KVM (`/dev/kvm`) is permanently unsupported on retail firmware; Day-0 `SELinux Enforcing=1` is verified while non-security peripheral items converge.
- On `huawei/qingyun-l420x`, current verification covers CPU rendering and live DRM/KMS frames over Ethernet SSH; HVGR GPU acceleration and wireless/input bring-up remain pending.

## Cross-Device Runtime & Host Constraints

- **Hardware TEE / HUKS `Fail-Closed` boundary**: When vendor secure-world keys or TEE services are unreachable on a target board, hardware-backed keystore and biometric queries MUST fail closed across both capability query and execution paths rather than emulate hardware attestation.
- **Standard upstream Linux F2FS storage accounting**: Upstream Linux F2FS kernels omit `/sys/fs/hmfs/userdata/main_blkaddr`, causing HarmonyOS `storage_daemon` errors or roughly 2x reported usage unless patched; see [Userspace `.para` Config](/porting/userspace-params) and [Builder CLI & fs-tools](/tools/builder).
- **Flashing & host script invariants**: Flashing `super` before small boot partitions or skipping `fastboot reboot bootloader` before `set_active` risks slot drift (`NR-10`; see [Flashing & Anti-Brick Guide](/ops/)). Standalone Windows `.bat` helpers MUST remain 100% 7-bit ASCII with `CRLF` endings (`NR-07`).

## Reporting New Limitations

Before opening a new issue at [`PaeoniaOS/.github/issues`][issues]:

1. Check [Troubleshooting & FAQ][faq] and [Negative Results Ledger][nr] to confirm the symptom is not an already documented pitfall.
2. Capture and redact diagnostics (`dmesg`, `hilog`, `fastboot getvar product`, `current-slot`) following [Sideload & Diagnostic Logs](/ops/sideload-and-logs).
3. Include target codename, public commit SHA, and exact reproduction commands without proprietary binaries or device PII.

[faq]: /guide/faq
[nr]: /reference/negative-results
[dev-dj]: /devices/xiaomi-dijun
[dev-l4]: /devices/huawei-qingyun-l420x
[issues]: https://github.com/PaeoniaOS/.github/issues
