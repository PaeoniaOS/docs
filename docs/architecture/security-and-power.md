# Security Model, SELinux & Standby Power Architecture

Platform security gates and standby power budgets are enforced starting from early bring-up rather than retrofitted after desktop boot.

## Kernel Hardening & Zero Root / Stealth Policy

- Official PaeoniaOS branches keep ARM64 `KCFI`, `PAC/BTI`, and `PAN` enabled. Out-of-tree `.ko` modules are checked offline by `gki-kcfi-ko-gate` for zero GOT (`311/312`) relocations and matching `.gnu.linkonce.this_module` size.
- Public `PaeoniaOS` and `PaeoniaOS-Devices` repositories exclude kernel root frameworks, mount-hiding patches, and attestation-spoofing hooks.
- On retail devices where an OEM hypervisor occupies EL2 (such as `xhee` on Xiaomi `XRING O1`), `/dev/kvm` is documented as `Unsupported` instead of bypassed.

## Two-Phase `SELinux` Enforcement

Moving a multi-subsystem port to `SELinux Enforcing=1` without silent `dontaudit` blind spots follows two phases:

| Phase | Enforcement State | Goal |
| :--- | :--- | :--- |
| Phase 1 (Stage 0-3 Porting Guideline) | `Permissive (Enforcing=0)` + full AVC collection | Keep `neverallow == 0` across every `.cil` delta; collect full kernel AVC and `hilog` audit logs across subsystems and strip `dontaudit` blind spots before lock-down. |
| Phase 2 (Stage 4 Requirement — Verified on `dijun`) | Day-0 `Enforcing=1` (from `t=0.0s`) | Lock `Enforcing=1` from cold boot (`t=0.0s`) with verified `/data` xattr contexts (`el1`/`bundle`), `neverallow == 0`, and zero unresolved actionable AVC denials (verified across multi-boot runs on Xiaomi 15S Pro `dijun`). |

::: info Porting Stage Rule vs Xiaomi 15S Pro (`dijun`) Status
Per the [Device Porting Guide](/guide/porting-guide), new ports may stay in `Permissive` through Stage 0-3 while converging AVC logs, and must reach `SELinux Enforcing=1` by Stage 4. Xiaomi 15S Pro (`dijun`) remains listed at `Stage 3` because minor non-security peripheral items (such as full SCP sub-sensor catalog recovery) are still closing, while its SELinux baseline has already passed Phase 2 on real hardware (Day-0 `Enforcing=1` at `t=0.0s`, `neverallow == 0`, zero actionable runtime AVC).
:::

## Hardware `Fail-Closed` Paths

Security-sensitive hardware interfaces reject requests rather than falling back to software stubs:

- Biometrics (`UserAuth` / ultrasonic fingerprint) fail closed whenever the sensor or TEE channel is unavailable; no software fallback or synthetic pass token is returned.
- Keystore (`HUKS`) and NFC/eSE propagate errors directly when TEE or secure-element verification fails.

## Event-Driven Power Management & Deep Sleep

- Platform daemons (`perf_daemon`, `usb-udc-guard`) use `epoll` / `netlink` / `uevent` loops instead of periodic polling, reacting on demand to kernel uevents, display state changes, and `l3_devfreq` / thermal transitions.
- Devices use native suspend states (`mem` deep sleep with `syscore_ops` on mobile SoCs like `XRING O1`, or `s2idle` where supported), paired with `cgroup.freeze` on idle background containers to keep combined daemon idle CPU under `1%`.
- For unattended screen-off soak tests on OLED panels, enforce `BRI=0` with panel power-off to prevent burn-in; on extended bench or CI runs, enable thermal current limits or `80%` charge bypass where supported by the fuel gauge/charger.
