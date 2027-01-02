---
title: "App.B: Boot & Runtime Diagnostic Tree"
description: Cross-cutting troubleshooting hub mapping the five-step minimal forensics discipline, six boot-timeline fault triage tables from flashing to SELinux Enforcing=1, and the complete bidirectional NR-01 through NR-10 index.
---

# App.B: Boot & Runtime Diagnostic Tree

This appendix serves as the central fault-isolation hub across Chapters 00 through 09 and [Negative Results Ledger][nr]. Follow the physical boot timeline from top to bottom so every failure maps deterministically from observable log signatures to root cause, recovery action, and authoritative chapter reference.

::: info Appendix Scope & Triage Rule
- **Timeline Coverage**: Stage 1 (Flashing & Slots) through Stage 6 (Sidecar & Day-0 SELinux `Enforcing=1`).
- **Rule of Evidence**: Never guess fixes from symptom analogies; run the minimal probe command for the earliest failing stage first and stop after two consecutive failed attempts to re-read source contracts.
:::

## 1. Five-Step Minimal Forensics Discipline

Apply these five steps before modifying any code, `.para` key, policy rule, or partition image:

1. **Lock boot timestamps**: Record exact host UTC/local time and on-device monotonic kernel timestamps so logs from an earlier boot never contaminate the active run.
2. **Separate offline hashes from live boot windows**: Verify image SHA-256, `gki-sdk` offline gates, and EROFS `xattr` checks on the host before blaming runtime code.
3. **Observe before editing**: Capture `fastboot getvar`, `pstore`/`ramoops`, USB ACM, `dmesg`, or `hilog` output intact before changing configuration.
4. **Change one falsifiable variable at a time**: Mutate a single kernel flag, `.ko`, `.para` entry, or CIL rule per flash cycle so causality stays unambiguous.
5. **Keep probe commands repeatable**: Record exact shell commands and exit codes so sibling porters and PR reviewers can reproduce both the failure and the fix.

<div class="paeonia-diagram-wrap">
  <img src="/porting/appb-boot-diagnostic-tree-light.svg" alt="Top-down six-stage boot and runtime diagnostic decision tree covering Fastboot slots, kernel and early .ko loading, Stage-1 UART-less logs, super mount and first boot, display and graphics stack, and Sidecar plus Day-0 SELinux Enforcing=1" class="vp-diagram-light" />
  <img src="/porting/appb-boot-diagnostic-tree-dark.svg" alt="Top-down six-stage boot and runtime diagnostic decision tree covering Fastboot slots, kernel and early .ko loading, Stage-1 UART-less logs, super mount and first boot, display and graphics stack, and Sidecar plus Day-0 SELinux Enforcing=1" class="vp-diagram-dark" />
</div>

## 2. Stage 1-2: Flashing, Slots, Kernel & Early `.ko`

### Stage 1: Flashing, Slots & Bootloader

| Symptom | Probe Signature | Root Cause | Fix & Back-Link |
| :--- | :--- | :--- | :--- |
| Reverts to old slot | `current-slot` unchanged | Skipped `NR-10` barrier | Small parts first ([Ch.08][ch08], [`NR-10`][nr]) |
| Wrong slot flashed | Old kernel banner boots | Slot `_a`/`_b` mismatch | Check `getvar product` ([Ch.00][ch00]) |
| `.bat` halts early | `'...' not recognized` | UTF-8 / `chcp 65001` | ASCII `CRLF` ([Ch.08][ch08], [`NR-07`][nr]) |
| Dump hash mismatch | Trailing bytes past EOF | Raw readback residue | Truncate to hdr size ([Ch.00][ch00]) |

### Stage 2: Kernel & Early `.ko` Loading

| Symptom | Probe Signature | Root Cause | Fix & Back-Link |
| :--- | :--- | :--- | :--- |
| `.ko` `-ENOEXEC` | GOT `311`/`312` or size | Bad reloc / `!=0x680` | `gki-kcfi-ko-gate` ([Ch.01][ch01], [`NR-06`][nr]) |
| Early WDT reboot | `insmod` stops `EEXIST` | WDT `.ko` skipped | Ignore `EEXIST` ([Ch.01][ch01], [`NR-06`][nr]) |
| Symbol CRC reject | `disagrees about ver` | KMI CRC drift | Run `gki-abi-gate` ([Ch.01][ch01]) |
| Rootfs not found | `by-name` empty | UFS driver is `.ko` | Build UFS `=y` ([Ch.01][ch01]) |

## 3. Stage 3-4: Stage-1 PID1, UART-Less Logs, `super` & First Boot

### Stage 3: Stage-1 PID1 & UART-Less Observability

| Symptom | Probe Signature | Root Cause | Fix & Back-Link |
| :--- | :--- | :--- | :--- |
| Daemons `EACCES` | `/dev` mode `0700` | Tight PID1 `umask` | `chmod 0755` ([Ch.02][ch02], [`NR-05`][nr]) |
| PID1 mount crash | `CHECKCALL` `EBUSY` | AOSP mount assert | Allow pre-mount ([Ch.02][ch02], [`NR-05`][nr]) |
| Ramdisk fail | `cpio: bad name` | Corrupt cpio hdr | Repack `fs-tools` ([Ch.02][ch02]) |
| Missing args | Flags absent | No `bootconfig` | Check `vendor_boot` ([Ch.02][ch02]) |

### Stage 4: `super` Mount & First-Boot Service Chain

| Symptom | Probe Signature | Root Cause | Fix & Back-Link |
| :--- | :--- | :--- | :--- |
| `init` exits early | `init` `exit 127` | SELinux load fail | Check `libload_policy` ([Ch.07][ch07]) |
| Services fail | EROFS `unlabeled` | Lost `xattr` `X1..X4` | Re-run `xattr` gate ([Ch.03][ch03]) |
| Empty `hilog` | Socket refused | Socket name/mode | Check `/dev/unix` ([Ch.02][ch02], [Ch.03][ch03]) |
| `SceneBoard` hang | `HUKS` log error | Misread `.para`/DRM | Check `.para`/DRM ([Ch.06][ch06], [Ch.07][ch07]) |

## 4. Stage 5-6: Display, Graphics Stack, Sidecar & SELinux `Enforcing`

### Stage 5: Blank Display & Graphics Stack Crashes

| Symptom | Probe Signature | Root Cause | Fix & Back-Link |
| :--- | :--- | :--- | :--- |
| Panel blanks | `dpu_lastclose` | Last DRM FD closed | Hold dumb buffer ([Ch.04][ch04]) |
| Black CRTC | No `PRIMARY` plane | Plane unbound | Bind primary plane ([Ch.04][ch04]) |
| GPU `SIGSEGV` | `mrs tpidr_el0` | Direct Bionic call | Mesa/dual-TLS ([Ch.04][ch04], [`NR-01`][nr]) |
| Slow desktop | `llvmpipe` active | SW fallback active | Run Vulkan probe ([Ch.04][ch04]) |

### Stage 6: Sidecar Isolation & SELinux `Enforcing`

| Symptom | Probe Signature | Root Cause | Fix & Back-Link |
| :--- | :--- | :--- | :--- |
| Fails only `E=1` | Works Permissive | Missing CIL rule | Add minimal CIL ([Ch.07][ch07]) |
| Silent denial | No AVC in logs | `dontaudit` active | Run `nodontaudit` ([Ch.07][ch07]) |
| `.para` denied | `avc: denied` set | No `param_contexts` | Label board keys ([Ch.06][ch06], [Ch.07][ch07]) |
| `/data` denied | `ls -Z` `unlabeled` | Missing `restorecon` | Fix `/data` labels ([Ch.07][ch07]) |
| `HUKS` error | Key unavailable | Absent vendor TEE | Expected `Fail-Closed` ([Ch.05][ch05], [Ch.07][ch07]) |

## 5. Complete `NR-01` to `NR-10` Bidirectional Index

Every entry below cross-links the authoritative [Negative Results Ledger][nr] with its primary handbook chapter:

| ID | Ruled-Out Engineering Path | Primary Handbook Chapters | Ledger Link |
| :--- | :--- | :--- | :--- |
| `NR-01` | Direct glibc/Bionic call on OHOS musl | [Ch.04][ch04], [Ch.05][ch05] | [`NR-01`][nr] |
| `NR-02` | Mixing `GPL-2.0-only` into `Apache-2.0` | [Ch.01][ch01], [Ch.08][ch08], [Ch.09][ch09] | [`NR-02`][nr] |
| `NR-03` | Default GCC `-Werror` on C11 verify | [Ch.08][ch08], [Ch.09][ch09] | [`NR-03`][nr] |
| `NR-04` | Clickable private repo URLs in docs | [Ch.09][ch09], [App.A][appa] | [`NR-04`][nr] |
| `NR-05` | AOSP `CHECKCALL(mount)` / `/dev` `0700` | [Ch.02][ch02], [Ch.05][ch05] | [`NR-05`][nr] |
| `NR-06` | Fatal `EEXIST` or ARM64 GOT in `.ko` | [Ch.01][ch01] | [`NR-06`][nr] |
| `NR-07` | UTF-8 or `chcp 65001` in Windows `.bat` | [Ch.08][ch08] | [`NR-07`][nr] |
| `NR-08` | Treating planners/host pools as ROMs | [Ch.00][ch00], [Ch.09][ch09] | [`NR-08`][nr] |
| `NR-09` | Proprietary blobs or old `github.io` URL | [Ch.00][ch00], [Ch.08][ch08], [Ch.09][ch09] | [`NR-09`][nr] |
| `NR-10` | Flashing `super` first / no reboot barrier | [Ch.00][ch00], [Ch.08][ch08] | [`NR-10`][nr] |

### Related Navigation

- **Cross-Silicon Matrix**: Consult [App.A: Cross-Silicon Delta Matrix][appa] to separate shared core invariants from per-SoC deltas.
- **Handbook Root & Ledger**: Return to [Porting Handbook Overview](/porting/), [Ch.09: Graduation][ch09], or [Negative Results Ledger][nr].

[ch00]: /porting/recon-and-baseline
[ch01]: /porting/kernel-and-abi
[ch02]: /porting/early-bringup-stage1
[ch03]: /porting/storage-and-first-boot
[ch04]: /porting/display-and-graphics
[ch05]: /porting/sidecar-and-hals
[ch06]: /porting/userspace-params
[ch07]: /porting/selinux-and-security
[ch08]: /porting/recovery-and-release
[ch09]: /porting/testing-and-graduation
[appa]: /porting/silicon-delta-matrix
[nr]: /reference/negative-results
