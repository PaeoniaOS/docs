---
title: "Ch.07: Day-0 SELinux Enforcing & Security Closure"
description: Stage 4A specification for two-phase Permissive to Day-0 Enforcing=1 progression, libload_policy.z.so handoff, nodontaudit audits, strict secilc35 zero-neverallow gates, parameter_contexts and /data xattr closure, and HAP v3.2 xpm vs HUKS TEE Fail-Closed boundaries.
---

# Ch.07: Day-0 SELinux Enforcing & Security Closure

This chapter specifies Stage 4A: closing the security posture of a ported board by reaching **Day-0 `Enforcing=1`** with zero `neverallow` waivers, complete `parameter_contexts` and `/data` `xattr` labeling, strict HAP v3.2 code-signing alignment, and honest `Fail-Closed` hardware TEE boundaries.

## 1. Metadata & Stage Specification

::: info Stage 4A Specification
- **Engineering Stage**: `Stage 4A` (Day-0 SELinux `Enforcing=1`, Code Signing, and `Fail-Closed` TEE Closure).
- **Applicable Targets**: All Type 1 Android GKI 6.x cross-kernel ports and Type 2 native overlays graduating from Stage 3 bring-up into Stage 4 production readiness.
- **Prerequisites**: [Ch.00](/porting/recon-and-baseline) through [Ch.06](/porting/userspace-params), including Ch.01 `ohos-kernel-drivers` (`xpm-codesign`/`code-decrypt`), Ch.03 EROFS `xattr` gate `X1..X4`, and Ch.06 board `.para` keys.
- **Required Deliverables**: Strictly compiled CIL policy (`secilc35` without `-N`, `0` `neverallow` violations), complete `parameter_contexts`, clean `/data` `xattr` labels, `nodontaudit` audit log, Day-0 `Enforcing=1` cold boot, 4 KiB-aligned HAP v3.2 verification, and verified `HUKS`/TEE `Fail-Closed` behavior.
- **Objective Acceptance**: `secilc` without `-N` exits `0`, `paeonia-builder validate-device` confirms `selinux.zero_neverallow == true`, `hdc shell getenforce` prints `Enforcing`, `dmesg`/`hilog` show zero blocking `avc: denied` hits across cold boot to desktop, and `ls -Z /data/...` reports zero `unlabeled` critical directories.
:::

## 2. Architecture, Mechanism & Diagrams

### Two-Phase `Permissive -> Day-0 Enforcing=1` Progression

Deferring SELinux until the end of a port produces unmaintainable denial storms, while adding wildcard `allow * *:* *` rules destroys isolation. PaeoniaOS enforces a disciplined two-phase convergence anchored to [Security, SELinux & Standby](/reference/concepts/security-and-power):

1. **Phase 1 — Controlled Bring-Up Sampling (Temporary Dev Image Only)**: Collect AVC denials only while the board domain skeleton is under construction. Policy additions MUST strictly separate three distinct layers: **type and attribute declarations**, **domain-transition and target-object `allow` rules**, and **PID1 initial domain handoff**. Note two platform invariants: in HarmonyOS userspace, the Enforcing state switch executes inside `libload_policy.z.so` rather than the `/system/bin/init` binary itself; and several GKI kernels ignore legacy `selinux=0` command-line overrides, requiring control through policy compilation and kernel `lsm=` configuration.
2. **Phase 2 — Day-0 `Enforcing=1` Lock (Mandatory Before Stage 4 Entry)**: Before flipping permanently to `Enforcing=1`, run one full **`nodontaudit` implicit-denial audit** to uncover silent functional regressions masked by `dontaudit` rules. The device MUST then cold-boot directly in `Enforcing=1` to the live desktop and complete core peripheral verification.

### Three Non-Negotiable Policy & Labeling Hard Gates

- **Gate 1 — Strict `secilc35` compilation (NEVER pass `-N`)**: Passing `-N` or any switch that skips `neverallow` evaluation is strictly forbidden. `device.yaml` enforces `selinux.zero_neverallow: true` as a schema constant ([Contracts Section 1](/reference/contracts)), gated automatically by `paeonia-builder validate-device` and CI.
- **Gate 2 — `parameter_contexts` completeness**: Every board-specific `.para` key added or overridden in [Ch.06](/porting/userspace-params) MUST receive an explicit least-privilege entry in `parameter_contexts`. Missing entries cause silent property write denials under `Enforcing=1` even when Permissive boots cleanly.
- **Gate 3 — Full filesystem `xattr` closure (EROFS + `/data`)**: Beyond read-only EROFS `xattr` checks `X1..X4` ([Ch.03](/porting/storage-and-first-boot)), writable `/data` directories MUST preserve valid `security.selinux` labels across first-boot creation and `restorecon`, leaving zero `unlabeled` objects on critical paths.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch07-selinux-enforcing-pipeline-light.svg" alt="Two-phase SELinux pipeline from CIL policy source through strict secilc35 without -N, parameter_contexts and EROFS plus /data xattr closure, libload_policy.z.so loading, and nodontaudit audit to Day-0 Enforcing=1" class="vp-diagram-light" />
  <img src="/porting/ch07-selinux-enforcing-pipeline-dark.svg" alt="Two-phase SELinux pipeline from CIL policy source through strict secilc35 without -N, parameter_contexts and EROFS plus /data xattr closure, libload_policy.z.so loading, and nodontaudit audit to Day-0 Enforcing=1" class="vp-diagram-dark" />
</div>

### Code Signing (`HAP v3.2` / `xpm`) vs TEE / `HUKS` `Fail-Closed` Boundary

App installation verification and hardware-backed cryptographic storage occupy physically separate tracks and MUST NOT be conflated during bring-up or triage:

- **Left Track — HAP v3.2 Code Signing (`bms` + `xpm-codesign`)**: Self-built or re-signed system and test HAPs MUST comply with the HAP v3.2 signature structure and **4 KiB page alignment**, aligning end-to-end with `bms` (`BundleManagerService`) and the kernel `xpm-codesign` / `code-decrypt` modules from [`PaeoniaOS/ohos-kernel-drivers`][ohos-drv] ([Ch.01](/porting/kernel-and-abi)). HAP signature verification runs through `bms` and `xpm`, never through `HUKS`.
- **Right Track — TEE / `HUKS` `Fail-Closed` Honesty**: When a hardware Trusted Execution Environment (such as vendor iTrustee) is absent or non-interoperable across silicon vendors, both **capability queries** and **runtime execution** MUST fail closed with explicit unavailable error codes. Implementations MUST NOT silently fall back to plaintext storage or report hardware-backed trust to callers.
- **Official Public Branch Hardening**: Official branches preserve ARM64 `KCFI`, `PAC/BTI`, and `PAN` and strictly exclude kernel root frameworks, mount-hiding hooks, or EL2 hypervisor bypasses.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch07-codesign-tee-boundary-light.svg" alt="Physical separation between the HAP v3.2 4K-aligned bms plus xpm-codesign verification track and the hardware TEE/HUKS Fail-Closed boundary track" class="vp-diagram-light" />
  <img src="/porting/ch07-codesign-tee-boundary-dark.svg" alt="Physical separation between the HAP v3.2 4K-aligned bms plus xpm-codesign verification track and the hardware TEE/HUKS Fail-Closed boundary track" class="vp-diagram-dark" />
</div>

## 3. Inputs & Outputs Contract

| Artifact / Node | Direction | Exact Path or Tool | Contract Rule |
| :--- | :--- | :--- | :--- |
| CIL policy inputs | Input | `<soc>-bsp` SELinux `.cil` files | Type, `allow` & PID1 separated |
| Policy compiler | Tool (Host) | `secilc35` (no `-N`) | Exit `0`, `0` `neverallow` hits |
| Param contexts | Input | `parameter_contexts` | Label every Ch.06 board `.para` |
| Loader library | Runtime | `libload_policy.z.so` | Performs HMOS Enforcing switch |
| Code-sign nodes | Runtime | `/dev/xpm`, `/dev/code_sign` | HAP v3.2 + 4 KiB page aligned |
| Manifest lock | Input | `profiles/<dev>/device.yaml` | `selinux.zero_neverallow: true` |

## 4. Reproducible Procedure

### Step 1: Compile CIL Strictly Without `-N` & Validate Manifest

Run strict CIL compilation without `-N` on the host, perform a temporary `nodontaudit` build during convergence to audit masked denials, and lock `device.yaml`:

```bash
# 1. Strict production CIL compilation (NEVER pass -N)
secilc35 -M true -G -c 30 -o policy.31 plat_sepolicy.cil board_delta.cil

# 2. One-time nodontaudit build for silent-denial discovery before Stage 4A lock
secilc35 -M true -G -D -c 30 -o policy.nodontaudit.31 plat_sepolicy.cil board_delta.cil

# 3. Validate selinux.zero_neverallow: true in PaeoniaOS/builder
paeonia-builder validate-device profiles/<vendor>/<codename>/device.yaml
```

### Step 2: Close `parameter_contexts` & `/data` `xattr` Labeling

1. Cross-check every property prefix introduced in [Ch.06](/porting/userspace-params) against `parameter_contexts` so only the owning service domain receives write access.
2. Confirm read-only EROFS images pass `X1..X4` ([Ch.03](/porting/storage-and-first-boot)), then verify `/data` `restorecon` and first-boot directory creation rules eliminate all `unlabeled` inodes.

### Step 3: Verify 4 KiB-Aligned HAP v3.2 & `HUKS` `Fail-Closed`

1. Sign test and system HAPs in HAP v3.2 format with 4 KiB alignment and install via `hdc install` under `Enforcing=1` to confirm `bms` + `xpm-codesign` end-to-end execution.
2. On non-native silicon without interoperable hardware TEE, query `HUKS` and biometric capabilities and verify both query and execution return explicit `Fail-Closed` error codes.

## 5. Objective Verification & Acceptance

Run host policy checks and live on-device `Enforcing=1` audits from a clean cold boot:

```bash
# 1. Host strict policy & manifest gates
secilc35 -M true -G -c 30 -o /dev/null plat_sepolicy.cil board_delta.cil
paeonia-builder validate-device profiles/<vendor>/<codename>/device.yaml

# 2. Device: verify Day-0 Enforcing=1, zero blocking AVCs & /data xattrs
hdc shell getenforce
hdc shell 'dmesg | grep "avc:  denied" | head -n 40'
hdc shell 'ls -Z /data /data/service/el1 /data/app | grep unlabeled || echo ZERO_UNLABELED'
```

Stage 4A acceptance requires all four objective signals:

1. `secilc35` (without `-N`) exits `0` with `0` `neverallow` violations, and `validate-device` confirms `selinux.zero_neverallow == true`.
2. `hdc shell getenforce` prints `Enforcing` immediately after an unattended cold boot to the desktop (no post-boot manual toggle).
3. `dmesg` and `hilog` record zero newly introduced blocking `avc: denied` denials across desktop and enabled peripheral scenarios after passing a `nodontaudit` audit.
4. `ls -Z` across critical `/data` subtrees outputs zero `unlabeled` entries, 4K-aligned HAP v3.2 installs via `bms`/`xpm`, and absent hardware TEE returns `Fail-Closed` errors.

::: warning Superficial Checks That MUST NOT Count as Stage 4A Acceptance
- Booting in `Permissive` mode, or flipping `setenforce 1` manually after desktop boot, MUST NOT count as Day-0 `Enforcing=1`.
- Passing policy compilation by supplying `-N` to `secilc35`, deleting upstream `neverallow` assertions, or adding blanket `allow *` rules MUST be rejected.
- Ignoring silent functional failures without running at least one `nodontaudit` pass invalidates Stage 4A sign-off.
:::

## 6. Failure Modes & Negative Results

| Symptom | Log Signature | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| `init` halts early | `init` exits `127` (`0x7f`) | SELinux adapter domain fail | Fix policy, `X1..X4` & PID1 switch |
| Silent `.para` fail | Works in `P`, fails in `E=1` | Key lacks `parameter_contexts` | Add least-priv `parameter_contexts` |
| Silent feature drop | No `avc:` yet service fails | `dontaudit` masked real denial | Run one `nodontaudit` audit build |
| `/data` `EACCES` | `scontext` vs `unlabeled` | Missing `/data` `xattr` label | Fix `restorecon` & first-boot rules |
| CI rejects policy | `zero_neverallow` fail | Used `-N` or broke `neverallow` | Drop `-N`; check [ledger][nr] |

## 7. Silicon Delta & Compliance Boundary

### Per-Silicon Stage 4A Security & TEE Matrix

| Silicon Family | SELinux & Policy Notes | Code Signing & TEE Boundary |
| :--- | :--- | :--- |
| XRING O1 | Day-0 `Enforcing=1`, `0` `neverallow` | `xpm-codesign` active; `HUKS` `Fail-Closed` |
| Qualcomm Snapdragon | QCOM vendor CIL delta + `para` | 4K HAP v3.2 via `bms`/`xpm`; QTEE `Fail-Closed` |
| MediaTek Dimensity | MTK `vendor_dlkm` & `/data` xattr | Separate `xpm` from absent native TEE |
| HiSilicon Kirin | Native HMOS policy alignment | Reuse aligned native TEE where hardware matches |

### Compliance & Next Step

- **Clean security & zero-blob policy (`NR-02`, `NR-09`)**: Policy `.cil` deltas and `parameter_contexts` under `<vendor>-<soc>-bsp` are pure text under `Apache-2.0`; kernel `xpm-codesign` and `code-decrypt` remain in `GPL-2.0-only` [`PaeoniaOS/ohos-kernel-drivers`][ohos-drv]; zero kernel root or hypervisor bypass patches enter official branches.
- **Next Chapter**: Continue to [Ch.08: Graphical Recovery, A/B Anti-Brick & Release Packaging](/porting/recovery-and-release) to build field-recoverable flashing, rollback, and dual-profile release pipelines.

[ohos-drv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[nr]: /reference/negative-results
