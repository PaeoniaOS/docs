---
title: "Ch.08: Graphical Recovery, A/B Anti-Brick & Release Packaging"
description: Stage 4B specification for decoupling PaeoniaOS/recovery from per-SoC bindings, out-of-tree f2fs-tools isolation (NR-02), Clang sanitizer verification (NR-03), A/B dual-slot anti-brick with misc+0x1000 djbc_block_t and ab_boot_mark, NR-10 flashing barriers, dual-profile builds, and pure 7-bit ASCII CRLF .bat rules (NR-07).
---

# Ch.08: Graphical Recovery, A/B Anti-Brick & Release Packaging

This chapter specifies Stage 4B: turning a bootable board port into a field-recoverable deliverable where users can flash without bricking, recover automatically from broken updates, export redacted logs before wiping `/data`, and package deterministic dual-profile builds anchored to [`PaeoniaOS/recovery`][rec-repo] and [Cross-Repo ABI Contracts](/reference/contracts).

## 1. Metadata & Stage Specification

::: info Stage 4B Specification
- **Engineering Stage**: `Stage 4B` (Cross-Silicon Graphical Recovery, A/B Anti-Brick State Machine & Release Packaging).
- **Applicable Targets**: All Type 1 Android GKI 6.x A/B dynamic-partition ports and Type 2 boards shipping user-flashable images or recovery partitions.
- **Prerequisites**: [Ch.00](/porting/recon-and-baseline) through [Ch.07](/porting/selinux-and-security), [`PaeoniaOS/recovery`][rec-repo], and [Flashing & Anti-Brick Guide](/ops/).
- **Required Deliverables**: Decoupled `<vendor>-<soc>-bsp/common/recovery-platform/` bindings, passing `make CC=clang verify` host sanitizers (`NR-03`), out-of-tree `f2fs-tools` fetch (`NR-02`), verified `misc+0x1000` `djbc_consume_oneshot()` + `ab_boot_mark` rollback drill, `fast-dev`/`release` build profiles, and `NR-07`-compliant ASCII `CRLF` Windows scripts.
- **Objective Acceptance**: `make CC=clang verify` exits `0` in `PaeoniaOS/recovery`, `hygiene_gate.py` confirms 7-bit ASCII `CRLF` flashing scripts, and live on-device recovery tests pass touch/key UI navigation, `rec_log_export`, Fastbootd, and active `slot_b` -> `slot_a` rollback.
:::

## 2. Architecture, Mechanism & Diagrams

### Cross-Silicon Recovery Split & License Firewall (`NR-02`, `NR-03`)

[`PaeoniaOS/recovery`][rec-repo] (`Apache-2.0` C11 core + `MIT` LVGL) provides the shared graphical UI, Fastbootd (`rec_fastbootd.h` + `rec_liblp.h`), HDC Sideload (`rec_hdc_sideload.h`), redacted offline log export (`rec_log_export.h`), and offline charger state machine (`rec_charger.h`), rendered with zero commercial fonts via `paeonia_vec_raster.c`. Three isolation rules are mandatory:

1. **Zero SoC headers in shared core**: Board-specific DRM/KMS dumb buffers, panel power sequencing, `evdev` touch/keys, USB FunctionFS endpoints, and early `.ko` loading live strictly in `<vendor>-<soc>-bsp/common/recovery-platform/` (see [Recovery & Plugin Isolation](/reference/concepts/recovery-and-plugins)). Never copy `recovery/core` sources into a silicon repo.
2. **Out-of-tree `GPL-2.0-only` tool isolation (`NR-02`)**: Never import `f2fs-tools` or other `GPL-2.0-only` utilities into `Apache-2.0` `PaeoniaOS/recovery` or `*-bsp` trees. Fetch them outside Git via [`scripts/fetch_f2fs_tools.sh`][fetch-f2fs] and invoke them as separate executables.
3. **Clang C11 sanitizer baseline (`NR-03`)**: Run host verification strictly with `make CC=clang verify` (`-O2 -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3`, covering Normal, `ASan+UBSan+LSan`, and `TSan`), avoiding default GCC `-Werror` and TSan divergence.

### Dual-Profile Builds (`fast-dev` vs `release`) & `.bat` Rules (`NR-07`)

- **`fast-dev` vs `release`**: Daily iteration uses multi-core incremental `fast-dev` builds paired with [Ch.03](/porting/storage-and-first-boot) `MS_BIND` hot-mounting (staging build caches on NVMe, never `/tmp`). Final release packaging switches to the `release` profile: full unified high-ratio EROFS packing, two-pass deterministic hash verification, `SHA256SUMS`, and recorded component commit anchors.
- **Standalone Windows `.bat` red line (`NR-07`)**: Every redistributed standalone Windows `.bat` flashing helper MUST be **100% pure 7-bit ASCII, zero BOM, strict `CRLF` line endings, zero `chcp 65001`**, and MUST NOT escape parentheses (`^(`) inside double-quoted `set /p` strings. Place localized instructions in sibling Markdown guides or UTF-8-BOM PowerShell `.ps1` scripts tested on Windows.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch08-recovery-engine-split-light.svg" alt="Cross-silicon PaeoniaOS/recovery Apache-2.0 engine split from SoC recovery-platform bindings, out-of-tree f2fs-tools GPL firewall (NR-02), Clang verify gate (NR-03), dual-profile builds, and pure ASCII CRLF .bat rules (NR-07)" class="vp-diagram-light" />
  <img src="/porting/ch08-recovery-engine-split-dark.svg" alt="Cross-silicon PaeoniaOS/recovery Apache-2.0 engine split from SoC recovery-platform bindings, out-of-tree f2fs-tools GPL firewall (NR-02), Clang verify gate (NR-03), dual-profile builds, and pure ASCII CRLF .bat rules (NR-07)" class="vp-diagram-dark" />
</div>

### A/B Dual-Slot Anti-Brick FSM & `misc+0x1000` `djbc_block_t` (`NR-10`)

The 64-byte little-endian `djbc_block_t` at `misc+0x1000` (defined in `dijun_boot_ctrl.h` and mirrored by [`rec_boot_ctrl.h`][rec-bcb], strictly disjoint from AOSP `BCB` at `0x0000..0x07FF` and vendor `BCAB` at `0x0800..0x0FFF`) is the single control handoff between Stage-1 PID1 and Recovery ([Contracts Section 3](/reference/contracts)):

1. **One-shot consumption anti-loop rule**: Before entering Recovery, Stage-1 MUST call `djbc_consume_oneshot()`, zeroing `[0x1000..0x1040)` and calling `fsync()`. If Recovery crashes internally, the next reboot returns cleanly to the normal slot instead of looping into recovery forever.
2. **Deferred `ab_boot_mark` & automatic rollback**: Only after the OS completes a healthy cold boot to ready state does `ab_boot_mark` set `successful_boot=1` on the active slot. If a broken update crashes or resets repeatedly until `slot-retry-count` hits zero, the bootloader automatically falls back to the untouched previous healthy slot.
3. **Flashing order & reboot barrier (`NR-10`)**: Always flash small target-slot partitions first (`boot`, `init_boot`, `vendor_boot`, `dtbo`, `vbmeta`), flash dynamic `super` last, run `fastboot reboot bootloader` to flush UFS caches, and verify `fastboot getvar product` twice before calling `fastboot set_active`.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch08-ab-slot-statemachine-light.svg" alt="A/B dual-slot anti-brick state machine showing NR-10 flashing order barrier, Stage-1 routing, one-shot misc+0x1000 djbc_consume_oneshot(), slot-retry-count automatic rollback, and ab_boot_mark stable commit" class="vp-diagram-light" />
  <img src="/porting/ch08-ab-slot-statemachine-dark.svg" alt="A/B dual-slot anti-brick state machine showing NR-10 flashing order barrier, Stage-1 routing, one-shot misc+0x1000 djbc_consume_oneshot(), slot-retry-count automatic rollback, and ab_boot_mark stable commit" class="vp-diagram-dark" />
</div>

## 3. Inputs & Outputs Contract

| Artifact / Node | Direction | Exact Path or Symbol | Contract Rule |
| :--- | :--- | :--- | :--- |
| Recovery core | Input (Repo) | `PaeoniaOS/recovery` (`core/`) | `Apache-2.0` + `MIT` LVGL |
| Board binding | Output | `<soc>-bsp/common/recovery-platform/` | DRM, touch, FFS; no core copy |
| `f2fs-tools` script | Tool | `scripts/fetch_f2fs_tools.sh` | Out-of-tree `GPL-2.0` (`NR-02`) |
| One-shot control | Runtime | `misc+0x1000` (`djbc_block_t`) | 64B `"DJBC"`, zero + `fsync()` |
| Slot commit hook | Runtime | `ab_boot_mark` | Sets `successful_boot=1` late |
| Release helpers | Output | `SHA256SUMS` & `.bat`/`.ps1` | 7-bit ASCII `CRLF` `.bat` (`NR-07`) |

## 4. Reproducible Procedure

### Step 1: Verify `PaeoniaOS/recovery` with Clang & Fetch External `f2fs-tools`

Run the three-mode Clang sanitizer verification suite (`NR-03`) and stage external `f2fs-tools` outside Git (`NR-02`):

```bash
# 1. Host C11 Normal + ASan/UBSan/LSan + TSan verification (NR-03)
make CC=clang verify

# 2. Fetch GPL-2.0-only f2fs-tools strictly outside any Git working tree (NR-02)
./scripts/fetch_f2fs_tools.sh "$PAEONIA_WORK_DIR/external-f2fs-tools"
```

### Step 2: Flash Inactive Slot Per `NR-10` & Verify `DJBC` One-Shot Handoff

Flash the inactive slot (leaving the stock slot untouched as the rollback anchor), execute the mandatory bootloader reboot barrier, and verify `getvar product` twice before switching slots (full command list in [Flashing & Anti-Brick Guide](/ops/)):

```bash
# Small physical partitions first, super last (NR-10)
fastboot flash boot_b boot.img
fastboot flash init_boot_b init_boot.img
fastboot flash vendor_boot_b vendor_boot.img
fastboot flash dtbo_b dtbo.img
fastboot flash recovery_b recovery.img
fastboot --disable-verity --disable-verification flash vbmeta_b vbmeta.img
fastboot flash super super.img

# Mandatory UFS flush barrier + double product check
fastboot reboot bootloader
fastboot getvar product && fastboot getvar product
fastboot set_active b
fastboot reboot bootloader
fastboot reboot
```

### Step 3: Build `release` Profile & Gate Flashing Scripts (`NR-07`)

Switch from `fast-dev` to `release` mode, verify two-pass deterministic EROFS hashes and `SHA256SUMS`, and audit every standalone `.bat` helper with `hygiene_gate.py` before distributing artifacts:

```bash
# Verify SHA-256 manifest and pure 7-bit ASCII CRLF .bat compliance (NR-07)
sha256sum -c SHA256SUMS
python3 -O -B hygiene_gate.py --root . --profile recovery
```

## 5. Objective Verification & Acceptance

Run host recovery gates and full on-device recovery and rollback drills:

```bash
# 1. Host Clang sanitizer & hygiene gates (NR-03, NR-07)
make CC=clang verify
python3 -O -B hygiene_gate.py --root . --profile recovery

# 2. Device: confirm active slot health & successful_boot mark after clean cold boot
fastboot getvar current-slot
fastboot getvar slot-successful:b
hdc shell 'ls -l /dev/block/by-name/misc'
```

Stage 4B acceptance requires all four verifiable outcomes:

1. `make CC=clang verify` exits `0` across Normal, `ASan+UBSan+LSan`, and `TSan` runs with zero warnings or leaks (`NR-03`).
2. `hygiene_gate.py` confirms zero vendored `f2fs-tools` (`NR-02`) and 100% pure 7-bit ASCII `CRLF` `.bat` scripts (`NR-07`).
3. Cold-booting into Recovery passes live touch/key UI navigation, `rec_log_export` redacted log export, Fastbootd, and `djbc_consume_oneshot()` clearing `misc+0x1000` so subsequent reboots exit Recovery cleanly.
4. An intentional `slot_b` failure or manual rollback drill returns reliably to the healthy `slot_a`, while a healthy `slot_b` boot commits `ab_boot_mark` (`successful_boot=1`).

::: warning Superficial Checks That MUST NOT Count as Stage 4B Acceptance
- Passing host `make CC=clang verify` alone without testing live Recovery display, touch/keys, `rec_log_export`, and Fastbootd on hardware MUST NOT count as Stage 4B pass.
- Skipping an actual `slot_b` -> `slot_a` rollback drill leaves anti-brick guarantees unverified.
- Shipping a `.bat` helper containing `chcp 65001`, UTF-8 BOM, non-ASCII characters, or `LF`-only line endings fails `NR-07` immediately.
:::

## 6. Failure Modes & Negative Results

| Symptom | Log Signature | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| Recovery loops forever | `misc+0x1000` stays `"DJBC"` | Missing `djbc_consume_oneshot()` | Zero `[0x1000..0x1040)` + `fsync()` |
| Boots wrong slot | Old slot boots after flash | Skipped `NR-10` reboot barrier | Small parts first + `reboot bootloader` |
| Host verify fails | GCC `-Werror` / TSan clash | Ran GCC instead of Clang | Use `make CC=clang verify` ([`NR-03`][nr]) |
| License CI rejected | `GPL-2.0` found in `recovery` | Vendored `f2fs-tools` in Git | Use `fetch_f2fs_tools.sh` ([`NR-02`][nr]) |
| `.bat` truncates lines | `'...' is not recognized` | UTF-8 or `chcp 65001` in `.bat` | Pure 7-bit ASCII `CRLF` ([`NR-07`][nr]) |

## 7. Silicon Delta & Compliance Boundary

### Per-Silicon Stage 4B Recovery & Release Matrix

| Silicon Family | Recovery Platform Binding | A/B & Release Packaging Notes |
| :--- | :--- | :--- |
| XRING O1 | DRM dumb buffer, touch, FFS | Full `misc+0x1000` `DJBC` + A/B rollback |
| Qualcomm Snapdragon | QCOM DRM/KMS + UFS slots | Keep `xbl`/`abl`/baseband stock; `NR-10` |
| MediaTek Dimensity | MTK DRM + keypad/touch | Keep `preloader`/lk/nvdata untouched |
| HiSilicon Kirin | Native recovery or minimal UI | Match vendor partition layout & slot rules |

### Compliance & Next Step

- **License & release hygiene (`NR-02`, `NR-07`, `NR-09`)**: [`PaeoniaOS/recovery`][rec-repo] stays `Apache-2.0` (`MIT` LVGL), `f2fs-tools` stays outside Git, zero vendor firmware enters release source trees, and standalone Windows scripts obey `NR-07` ASCII `CRLF`.
- **Next Chapter**: Continue to [Ch.09: Engineering Decoupling, Automated Verification & Org Graduation](/porting/testing-and-graduation) to decouple code into the `2+2` architecture, complete automated verification gates, and submit to `PaeoniaOS-Devices` and `PaeoniaOS/devices`.

[rec-repo]: https://github.com/PaeoniaOS/recovery
[rec-bcb]: https://github.com/PaeoniaOS/recovery/blob/main/core/include/rec_boot_ctrl.h
[fetch-f2fs]: https://github.com/PaeoniaOS/recovery/blob/main/scripts/fetch_f2fs_tools.sh
[nr]: /reference/negative-results
