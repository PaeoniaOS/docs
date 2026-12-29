---
title: Security, SELinux & Standby Architecture
description: GKI KCFI/GOT module invariants, two-phase SELinux Enforcing transition, Fail-Closed hardware authentication, and event-driven low-power standby.
---

# Security, SELinux & Standby Architecture

This page defines kernel hardening invariants, SELinux enforcement progression, `Fail-Closed` hardware authentication boundaries, and event-driven standby power rules across all PaeoniaOS targets. Input is kernel/module builds, policy CIL deltas, and runtime power events; output is verifiable `Enforcing=1` and low-idle power behavior. Official branches exclude kernel root frameworks, mount hiding, and hypervisor bypasses.

## Source & Symbol Anchors

| Responsibility | Repo & Path | Key Symbol |
| :--- | :--- | :--- |
| `.ko` KCFI/GOT | `gki-sdk`: `gki_porting_sdk/tools/` `kcfi-ko-gate.py` | `gki-kcfi-ko-gate` |
| KMI CRC check | `gki-sdk`: `gki_porting_sdk/tools/` `abi-gate.py` | `gki-abi-gate` |
| Baseband guard | `core`: `sidecar-runtime/include/` `dijun_sidecar_mounts.h` | `dijun_is_ufs_baseband_part()` |
| Device cgroup | `core`: `sidecar-runtime/include/` `dijun_bpf_devcg.h` | BPF device allowlist |
| USB uevent loop | `core`: `early-bringup/usb-udc-guard/src/` `dijun_usb_udc_guard.c` | `NETLINK_KOBJECT_UEVENT` |

## Kernel Hardening & Invariants

| Invariant | Enforcement Point | Verification |
| :--- | :--- | :--- |
| ARM64 `KCFI` + `PAC/BTI` + `PAN` | Kernel config & module build | `gki-kcfi-ko-gate` (`host-verified`) |
| Zero GOT (`311`/`312`) in `.ko` | Out-of-tree module link | `gki-kcfi-ko-gate --dir <dir>` |
| Exact `this_module` struct size | Kernel ABI match | `gki-kcfi-ko-gate --expect-this-module-size` |
| Zero root / hide patches | Public repo review & hygiene | Clean source tree policy |
| Stock EL2 hypervisor respected | Device profile declaration | Mark `/dev/kvm` `unsupported` when EL2 owned |

## Two-Phase SELinux Enforcement

| Phase | Mode | Goal |
| :--- | :--- | :--- |
| Phase 1 (Stage 0-3) | `Permissive` (`0`) | Collect AVCs, clear `dontaudit`, `neverallow == 0` |
| Phase 2 (Stage 4) | Day-0 `Enforcing=1` | Verify `/data` xattrs, zero actionable AVCs |

Per-device SELinux verification status (for example `dijun` Day-0 `Enforcing=1` profile) lives on each target's page under [Devices](/devices/).

## Hardware `Fail-Closed` Boundaries

Authentication and hardware-backed key paths must return hard errors whenever TEE or sensor links fail; software fallback tokens are prohibited:

- **Biometrics (`UserAuth` / fingerprint / face)**: Reject authentication if sensor or TEE transport fails.
- **Keystore (`HUKS`) & NFC/eSE**: Propagate TEE or secure-element errors directly without software key downgrade.

## Event-Driven Standby & Power Rules

- Platform daemons must block on `epoll`, `netlink`, or `uevent` file descriptors rather than polling timers.
- On screen-off, idle container workloads are frozen via `cgroup.freeze`; deep sleep uses platform-native `mem` or `s2idle` paths with a combined idle daemon CPU budget `< 1%`.
- Unattended OLED testing requires `BRI=0` and panel power-off to prevent burn-in; soak runs should enable thermal throttling or charge bypass where supported.

## Failure Isolation

| Symptom | First Check | Recovery Action |
| :--- | :--- | :--- |
| `.ko` fails `insmod` with `KCFI` | `gki-kcfi-ko-gate` JSON report | Rebuild with matching Clang/LTO & zero GOT relocs |
| Service breaks under `Enforcing=1` | `dmesg \| grep avc:` & `hilog` | Add minimal `.cil` allow rule; re-check `neverallow == 0` |
| `/data` access denied after flip | `ls -Z /data` | Restore `el1`/`bundle` xattr labels before cold boot |
| High idle drain in sleep | `top` / `wakeup_sources` | Replace daemon polling loops with `epoll`/`uevent` |
