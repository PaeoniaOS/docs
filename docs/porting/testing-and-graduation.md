---
title: "Ch.09: Engineering Decoupling, Automated Verification & Org Graduation"
description: Graduation specification covering four-layer decoupling, the 500/800-line volume ratchet, PEP 420 and explicit SSOT, machine-first anti-fake-green gates with # CI Scope, 2+2 license firewall and sanitized export, MODULE-PROVENANCE.json, PaeoniaOS/devices intake PRs, and automatic sync_ssot.mjs publication.
---

# Ch.09: Engineering Decoupling, Automated Verification & Org Graduation

This chapter defines the Graduation stage: refactoring a working single-board port into a maintainable, cleanly licensed silicon repository quartet under `PaeoniaOS-Devices` and registering the device in [`PaeoniaOS/devices`][devices-repo] so sibling hardware reuses the shared base and `PaeoniaOS/docs` publishes the board automatically via `sync_ssot.mjs`.

## 1. Metadata & Stage Specification

::: info Graduation Stage Specification
- **Engineering Stage**: `Graduation` (Four-Layer Code Decoupling, Automated Offline & Live Verification, Sanitized Public Export & Org Intake).
- **Applicable Targets**: Every Type 1 cross-kernel GKI port and Type 2 native lightweight overlay graduating from private bring-up (`*-overlay`) into public `PaeoniaOS-Devices` and `PaeoniaOS/devices`.
- **Prerequisites**: [Ch.00](/porting/recon-and-baseline) through [Ch.08](/porting/recovery-and-release), passing Stage 4A Day-0 `Enforcing=1`, and passing Stage 4B recovery and A/B rollback drills.
- **Required Deliverables**: Four-layer decoupled `<vendor>-<soc>-{bsp,kernel}` repositories with `profiles/<brand>/<codename>/`, 100% SPDX headers and `MODULE-PROVENANCE.json`, passing offline gates and `# CI Scope` workflow headers, and a `PaeoniaOS/devices` registry PR (`device.yaml` + `capabilities.json` + stage evidence).
- **Objective Acceptance**: `paeonia-builder validate-device` passes (`zero_remote_blobs=True`, `selinux.zero_neverallow=True`), `hygiene_gate.py --root . --profile default --all-commits` exits `0` with `0` warnings and 100% DCO 1.1, `validate_registry.py` passes, and `MODULE-PROVENANCE.json` SHA-256 verification succeeds for every tracked artifact.
:::

## 2. Architecture, Mechanism & Diagrams

### Four-Layer Decoupling, Single-File Ratchet & Explicit SSOT

Single-board bring-up prototypes frequently accumulate monolithic scripts, duplicated C utilities, and board-specific branches that break whenever a second device on the same SoC arrives. Graduation enforces three structural invariants:

1. **Four-layer ownership boundaries**: Cross-silicon userland runtime belongs in [`PaeoniaOS/core`][core-repo]; cross-silicon OHOS kernel drivers belong in [`PaeoniaOS/ohos-kernel-drivers`][drv-repo]; cross-silicon open graphics recipes belong in [`PaeoniaOS/mesa-ohos`][mesa-repo]; shared graphical recovery belongs in [`PaeoniaOS/recovery`][rec-repo]; silicon-specific code belongs in `PaeoniaOS-Devices/<vendor>-<soc>-{bsp,kernel}`; sibling boards sharing that SoC converge on `main` under `profiles/<brand>/<codename>/` (never fork per-device branches).
2. **Single-file volume ratchet**: New self-authored production source files (`.c`, `.cpp`, `.h`, `.rs`, `.py`, `.ts`) MUST observe a `500`-line soft warning and an `800`-line hard ceiling; standalone test suites MUST stay `<= 1,000` lines; on-device or operational shell scripts MUST stay `<= 300` lines. Contributors MUST NOT strip comments, compress formatting, or use fake `#include "*.c"` splits to cheat line counts, and MUST NOT shred upstream third-party files (isolate customizations into external files with minimal hooks).
3. **Language discipline & explicit SSOT**: C/C++ modules pass explicit context structs instead of cross-TU mutable globals; Python tools follow PEP 420 (zero `__init__.py`, zero bare `assert`, zero `sys.path` mutation, passing `python3 -O -B`); build systems and packagers declare explicit file lists as the sole source of truth instead of blind wildcard directory globs.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch09-2plus2-repo-architecture-light.svg" alt="Four-layer PaeoniaOS shared core architecture, PaeoniaOS-Devices 2+2 silicon repository quartet, profiles/<brand>/<codename>/ convergence, Apache-2.0 vs GPL-2.0-only license firewall, and 500/800 code volume ratchet" class="vp-diagram-light" />
  <img src="/porting/ch09-2plus2-repo-architecture-dark.svg" alt="Four-layer PaeoniaOS shared core architecture, PaeoniaOS-Devices 2+2 silicon repository quartet, profiles/<brand>/<codename>/ convergence, Apache-2.0 vs GPL-2.0-only license firewall, and 500/800 code volume ratchet" class="vp-diagram-dark" />
</div>

### Machine-First Verification, Anti-Fake-Green & Honest Scope

Every graduating PR MUST pass deterministic machine gates before human or independent review begins:

1. **Deterministic offline gate stack**: Compilation, Clang sanitizers (`NR-03`), `PaeoniaOS/gki-sdk` (`gki-abi-gate`, `gki-kcfi-ko-gate`, `gki-btf-diff`), `paeonia-builder validate-device`, `hygiene_gate.py --all-commits`, and DCO 1.1 (`Signed-off-by:`).
2. **Anti-fake-green tests & `# CI Scope`**: Reject empty assertions, skipped critical paths, or over-mocked tests that mask broken hardware contracts. Every CI workflow MUST open with a `# CI Scope` comment block stating both what the job verifies and what it does NOT verify (`NR-08`).
3. **Current cross-device verification scope**: At present, verification combines each authoritative repository's offline CI gates with on-device `hidumper`, `hilog`, and graphics probes documented in Chapters 00 through 08. A future unified cross-device conformance suite will evolve through an independent RFC rather than an uncreated repository URL.

### `2+2` License Firewall, Sanitized Export & Portal Intake (`NR-02`, `NR-04`, `NR-09`)

Private incubation repositories (`<brand>-<codename>-overlay`, `<brand>-<codename>-firmware`) MAY hold unredacted bring-up notes and host-local partition maps, but MUST NEVER be flipped directly from private to public. Graduation requires deterministic sanitized export into `<vendor>-<soc>-{bsp,kernel}` enforcing zero proprietary binaries (`NR-09`), zero PII or `/home/<user>/` host paths, zero OEM internal fine build versions, zero clickable private repo URLs (`NR-04`), 100% SPDX headers (`Apache-2.0` vs `GPL-2.0-only`, `NR-02`), and per-file SHA-256 tracking in `MODULE-PROVENANCE.json`. Opening the device intake PR in [`PaeoniaOS/devices`][devices-repo] (`device.yaml` + `capabilities.json` + stage evidence) runs `validate_registry.py`; once merged, [`PaeoniaOS/docs`][docs-repo] build-time `sync_ssot.mjs` automatically publishes the new board to `https://paeoniaos.com/devices/` and refreshes `llms*.txt`.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch09-sanitized-graduation-pipeline-light.svg" alt="Five-stage sanitized graduation pipeline from private bring-up and SPDX/MODULE-PROVENANCE.json clean export through machine-first offline gates and device probes to PaeoniaOS/devices PR intake and automatic PaeoniaOS/docs sync_ssot.mjs publication" class="vp-diagram-light" />
  <img src="/porting/ch09-sanitized-graduation-pipeline-dark.svg" alt="Five-stage sanitized graduation pipeline from private bring-up and SPDX/MODULE-PROVENANCE.json clean export through machine-first offline gates and device probes to PaeoniaOS/devices PR intake and automatic PaeoniaOS/docs sync_ssot.mjs publication" class="vp-diagram-dark" />
</div>

## 3. Inputs & Outputs Contract

| Artifact / Gate | Direction | Exact Path or Symbol | Contract Rule |
| :--- | :--- | :--- | :--- |
| Silicon public pair | Output | `<vendor>-<soc>-{bsp,kernel}` | `Apache-2.0` vs `GPL-2.0-only` |
| Board profile | Output | `profiles/<brand>/<codename>/` | Converge on `main`, no fork |
| Provenance ledger | Output | `MODULE-PROVENANCE.json` | 100% SPDX & file SHA-256 |
| Device manifest | Input / PR | `PaeoniaOS/devices` `device.yaml` | `zero_remote_blobs: true` |
| Capability ledger | Input / PR | `capabilities.json` | Matches codename & stage |
| Portal SSOT sync | Automated | `PaeoniaOS/docs` `sync_ssot.mjs` | Zero manual catalog copy |

## 4. Reproducible Procedure

### Step 1: Decouple Into Four Layers & Audit Line Ratchets

Move cross-silicon runtime helpers upstream instead of duplicating them in `*-bsp`, isolate board differences under `profiles/<brand>/<codename>/`, and verify file line caps and PEP 420 compliance before opening a PR:

```bash
# Audit Python scripts under strict PEP 420 (-O -B disables assert & bytecode)
PYTHONDONTWRITEBYTECODE=1 python3 -O -B -m py_compile scripts/*.py

# Check line counts against 500/800 source and 300 shell ratchets
wc -l common/*/* profiles/*/*/* scripts/*.sh scripts/*.py 2>/dev/null | sort -n
```

### Step 2: Run Sanitized Export, Provenance & Offline Machine Gates

Export clean files from private incubation into the public `<vendor>-<soc>-{bsp,kernel}` working trees, attach `MODULE-PROVENANCE.json`, verify every commit carries `Signed-off-by:` (DCO 1.1), and run the mandatory offline gates:

```bash
# 1. Validate device.yaml schema, zero_remote_blobs & zero_neverallow
paeonia-builder validate-device profiles/<brand>/<codename>/device.yaml

# 2. Run unified organization hygiene & full-history DCO 1.1 gate
PYTHONDONTWRITEBYTECODE=1 python3 -O -B hygiene_gate.py \
  --root . --profile default --all-commits

# 3. Verify MODULE-PROVENANCE.json per-file SHA-256 integrity
PYTHONDONTWRITEBYTECODE=1 python3 -O -B scripts/verify_provenance.py \
  --manifest MODULE-PROVENANCE.json
```

### Step 3: Submit `PaeoniaOS/devices` Intake PR & Trigger Automatic Portal Sync

After the public `<vendor>-<soc>-{bsp,kernel}` PRs pass CI and review, submit the matching registry PR in [`PaeoniaOS/devices`][devices-repo] with `device.yaml`, `capabilities.json`, and real on-device stage logs (exact command, exit code, timestamp, and hardware probe output):

```bash
# Validate registry schema & cross-file consistency in PaeoniaOS/devices
PYTHONDONTWRITEBYTECODE=1 python3 -O -B scripts/validate_registry.py

# Commit with mandatory DCO 1.1 sign-off
git commit -s -m "devices(<brand>/<codename>): graduate Stage 4 profile"
```

Once merged into `PaeoniaOS/devices`, the next build of [`PaeoniaOS/docs`][docs-repo] runs `npm run sync:ssot` (`scripts/sync_ssot.mjs`) to refresh `/devices/`, `/zh/devices/`, `/llms.txt`, and `/zh/llms.txt` without manual copy-paste.

## 5. Objective Verification & Acceptance

Run the complete local graduation checklist across the silicon repo and the device registry clone:

```bash
# 1. Device schema & Route A/B invariants
paeonia-builder validate-device profiles/<brand>/<codename>/device.yaml

# 2. Org hygiene, SPDX, zero-blob, NR-04 & DCO 1.1 across all commits
PYTHONDONTWRITEBYTECODE=1 python3 -O -B hygiene_gate.py \
  --root . --profile default --all-commits

# 3. PaeoniaOS/devices registry validation
PYTHONDONTWRITEBYTECODE=1 python3 -O -B scripts/validate_registry.py
```

Graduation requires all four verifiable outcomes:

1. `paeonia-builder validate-device` exits `0` with `zero_remote_blobs=True` and `selinux.zero_neverallow=True`.
2. `hygiene_gate.py --root . --profile default --all-commits` exits `0` with `0` errors, `0` warnings, zero proprietary binaries, zero `NR-04` private URLs, and 100% DCO 1.1 sign-off.
3. `PaeoniaOS/devices` `validate_registry.py` exits `0` and every exported file matches its recorded SHA-256 in `MODULE-PROVENANCE.json` with valid SPDX headers.
4. PR descriptions attach a complete four-piece evidence pack (exact repo and `HEAD` SHA, concise core diff, timestamped real run logs with exit codes, and `>= 1` boundary or negative test) plus real hardware Stage 0 through Stage 4 probe results.

::: warning Superficial Checks That MUST NOT Count as Graduation
- Flipping a private `*-overlay` repository directly to public without deterministic sanitization and provenance checks MUST NOT be performed; private history retains blobs and PII permanently (`NR-09`).
- Green CI tests that use empty assertions, skip critical paths, mock hardware contracts, or omit `# CI Scope` boundaries MUST NOT be accepted as graduation evidence (`NR-08`).
- Claiming compliance against uncreated or fictional external conformance repository URLs is strictly forbidden.
:::

## 6. Failure Modes & Negative Results

| Symptom | Log Signature | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| Hygiene rejects PR | `missing_dco_signoff` | Commit lacks `-s` trailer | Re-commit with `git commit -s` |
| Private link fails | `nr04_private_url` | Clickable private repo URL | Use inline code slug ([`NR-04`][nr]) |
| License gate fails | `gpl_in_apache_repo` | Kernel or GPL code in BSP | Split to `*-kernel` ([`NR-02`][nr]) |
| Blob or URL reject | `binary_blob` / `github.io` | Vendor binary or old URL | Keep BYOF local; `paeoniaos.com` ([`NR-09`][nr]) |
| CI scope mismatch | Claimed ROM from planner | Confused host CI with ROM | Declare `# CI Scope` ([`NR-08`][nr]) |

## 7. Silicon Delta & Compliance Boundary

### Per-Silicon Graduation Topology Summary

| Silicon Family | Public `2+2` Silicon Repos | Multi-Device & Private Scope |
| :--- | :--- | :--- |
| XRING O1 | [`xiaomi-xring-o1-bsp`][xring-bsp] / [`-kernel`][xring-krn] | Flagship GKI 6.18 reference |
| Qualcomm Snapdragon | `<vendor>-<soc>-{bsp,kernel}` | Shares private `qualcomm-common` (`NR-04`) |
| MediaTek Dimensity/TV | `<vendor>-<soc>-{bsp,kernel}` | Converge phones/TVs via `profiles/` |
| HiSilicon Charlotte | [`hisilicon-charlotte-bsp`][hisi-bsp] / [`-kernel`][hisi-krn] | Native HMOS lightweight overlay |

### Compliance & Cross-Cut Appendices

- **Organization compliance (`NR-02`, `NR-04`, `NR-08`, `NR-09`)**: Public repositories host zero proprietary blobs, separate `Apache-2.0`/`MIT` userland from `GPL-2.0-only` kernel trees, cite private repos strictly as inline code, and publish all docs under `https://paeoniaos.com/`.
- **Cross-Cut Reference Appendices**: Continue to [App.A: Cross-Silicon Delta Matrix](/porting/silicon-delta-matrix) for per-SoC reuse vs replacement comparisons, and [App.B: Boot & Runtime Diagnostic Tree](/porting/troubleshooting-tree) for timeline fault triage and the full `NR-01` through `NR-10` bidirectional index.

[core-repo]: https://github.com/PaeoniaOS/core
[drv-repo]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa-repo]: https://github.com/PaeoniaOS/mesa-ohos
[rec-repo]: https://github.com/PaeoniaOS/recovery
[devices-repo]: https://github.com/PaeoniaOS/devices
[docs-repo]: https://github.com/PaeoniaOS/docs
[xring-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[xring-krn]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[hisi-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
[hisi-krn]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel
[nr]: /reference/negative-results
