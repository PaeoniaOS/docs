---
title: Negative Results Ledger (Ruled-Out Paths)
description: Publicly verifiable engineering dead ends, falsified hypotheses, and rejected approaches across PaeoniaOS to prevent repeated failures by contributors and AI agents.
---

# Negative Results Ledger (Ruled-Out Paths)

This ledger records publicly verifiable engineering paths that have been tested and ruled out across PaeoniaOS repositories. Check this table before proposing refactors, build-flag changes, or cross-ABI shortcuts.

## Summary Matrix

| ID | Ruled-Out Path | Failure Mode | Required Alternative |
| :--- | :--- | :--- | :--- |
| `NR-01` | Direct glibc/Bionic call on OHOS musl | `TPIDR_EL0` SIGSEGV & ABI clash | `TPIDR_EL0` bridge / Sidecar / Mesa |
| `NR-02` | `GPL-2.0-only` code in `Apache-2.0` repo | License violation & CI rejection | Separate kernel/plugin repos |
| `NR-03` | Default GCC `-Werror` on C11 sanitizers | Toolchain warning/TSan divergence | `make CC=clang verify` |
| `NR-04` | Clickable private repo URLs in docs | Public HTTP 404 & hygiene fail | Inline code slug only |
| `NR-05` | Stock AOSP `CHECKCALL(mount)` in PID1 | `EBUSY` crash or `/dev` `0700` | `stage1_prepare_early_devfs` |
| `NR-06` | Fatal `EEXIST` or ARM64 GOT in `.ko` | Watchdog reset / `-ENOEXEC` | Ignore `EEXIST`; `gki-kcfi-ko-gate` |
| `NR-07` | UTF-8 or `chcp 65001` in `.bat` | `cmd.exe` offset corruption | Pure 7-bit ASCII `CRLF` `.bat` |
| `NR-08` | Treating planners or host pools as ROMs | Planner outputs plan; no board img | Respect `[PLAN_ONLY]` & CI scope |
| `NR-09` | Proprietary blobs or legacy docs URLs | Hygiene CI fail & history taint | Host-local BYOF; `paeoniaos.com` |
| `NR-10` | Flashing `super` before small slots | Wrong-slot boot / UFS cache drift | Small parts first + reboot barrier |

## Detailed Entries

### `NR-01`: Calling Un-Decoupled glibc/Bionic Binaries Directly on OHOS Musl

- **Falsified path**: Linking or invoking ARM64 Bionic GPU drivers or un-decoupled glibc binaries directly from OpenHarmony Musl threads.
- **Verified root cause**: ARM64 Bionic binaries read `mrs xN, tpidr_el0` assuming Bionic TCB slot offsets (`+0x18`, `+0x20`, `+0x28`), immediately corrupting Musl TLS and triggering `SIGSEGV`; glibc binaries collide on dynamic linker and symbol versions.
- **Required alternative**: Route GPU calls through `hybris-bridge` (`dijun_bionic_tcb_t` dual-TLS trampoline) or Route A open Mesa, and isolate non-GPU HALs in `sidecar-runtime` over `SOCK_SEQPACKET` (`DJSC`).

### `NR-02`: Mixing `GPL-2.0-only` Sources into `Apache-2.0` Core or BSP Repos

- **Falsified path**: Importing Linux kernel drivers, `f2fs-tools`, or `GPL-2.0-or-later` plugins directly into `PaeoniaOS/core`, `PaeoniaOS/recovery`, or `PaeoniaOS-Devices/*-bsp`.
- **Verified root cause**: `Apache-2.0` and `GPL-2.0-only` cannot be statically combined in one binary; mixing breaks SPDX compliance and downstream redistributability.
- **Required alternative**: Keep kernel sources in `GPL-2.0-only` repos (`ohos-kernel-drivers`, `*-kernel`), fetch `f2fs-tools` externally (`scripts/fetch_f2fs_tools.sh`), and isolate plugins under `PaeoniaOS/plugin/plugins/<id>/`.

### `NR-03`: Running C11 Recovery/Sanitizer Verification with Unconfigured GCC `-Werror`

- **Falsified path**: Running `make verify` with default GCC under `-Werror` without `CC=clang` or matching sanitizer/fortify flags.
- **Verified root cause**: GCC diagnostic sets, `_FORTIFY_SOURCE=3` warnings, and sanitizer runtime behavior diverge from the verified Ubuntu 24.04 Clang CI baseline.
- **Required alternative**: Build and test C11 host sanitizer suites with `make CC=clang verify` and `-O2 -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3` (see [PaeoniaOS Recovery](/tools/recovery) and [Contributing](/community/contributing)).

### `NR-04`: Placing Clickable Links to Private Repositories in Public Docs

- **Falsified path**: Writing clickable Markdown hyperlinks to private `*-overlay`, `*-firmware`, `*-dev`, `*-private`, or `qualcomm-common` repositories in public Markdown.
- **Verified root cause**: Public readers without org membership hit GitHub HTTP 404, and both `reusable-hygiene-gate.yml` and `check_markdown_tables.py` fail the build.
- **Required alternative**: Render private repository identifiers strictly as inline code (for example `` `PaeoniaOS-Devices/qualcomm-common` ``).

### `NR-05`: Keeping AOSP `CHECKCALL(mount)` or Relying on Default `/dev` `umask`

- **Falsified path**: Reusing stock AOSP mount assertions on `/dev`, `/proc`, `/sys` or omitting explicit `/dev` permissions in Stage-1 PID1.
- **Verified root cause**: Pre-mounted pseudo-filesystems return `EBUSY`, and a restrictive `umask` leaves `/dev` or `/dev/unix/socket` at `0700`, causing `EACCES` for non-root OpenHarmony daemons.
- **Required alternative**: Use `stage1_prepare_early_devfs()` (`chmod 0755 /dev`) and hand off via `switch_root /usr /bin/init --second-stage`.

### `NR-06`: Fatal `EEXIST` Module Loading & Unchecked ARM64 GOT Relocations

- **Falsified path**: Aborting early `.ko` loading on `EEXIST` or shipping out-of-tree GKI 6.x modules without checking GOT relocations and `.gnu.linkonce.this_module` size.
- **Verified root cause**: Stopping on `EEXIST` prevents hardware watchdog drivers from loading before timeout; ARM64 kernel module loader rejects GOT relocations (`311`/`312`) and mismatched `this_module` sizes with `-ENOEXEC`.
- **Required alternative**: Treat `EEXIST` as non-fatal in `stage1_load_early_modules()` and gate every `.ko` with `gki-abi-gate` and `gki-kcfi-ko-gate`.

### `NR-07`: UTF-8 Text or `chcp 65001` Inside Standalone Windows `.bat` Scripts

- **Falsified path**: Embedding non-ASCII strings, UTF-8 BOM, or `chcp 65001` in standalone `.bat` flashing helpers.
- **Verified root cause**: `cmd.exe` miscalculates batch file byte offsets under `chcp 65001`, causing label jumps and quoted prompts to fail mid-script; the unified `PaeoniaOS/.github` `hygiene_gate.py` rejects non-ASCII or LF-only `.bat` files.
- **Required alternative**: Keep standalone `.bat` files 100% 7-bit ASCII with `CRLF` endings and no BOM; place localized instructions in Markdown or UTF-8-BOM PowerShell scripts.

### `NR-08`: Assuming Offline Planners or Host-Verified Pools Emit Flashable Images

- **Falsified path**: Expecting `paeonia-builder {ohos-plan,byof-plan}` to unpack firmware or emit flashable `.img` files, or assuming CI in `PaeoniaOS/ohos-kernel-drivers` and `PaeoniaOS/mesa-ohos` compiles full target-board kernels or Mesa GPU binaries.
- **Verified root cause**: `ohos-plan` and `byof-plan` remain `[PLAN_ONLY]` offline dry-run planners. Both shared pools now ship active source code and offline verification gates (`ohos-kernel-drivers`: 6 driver directories, 17 LTS `.config` fragments, and host C UAPI tests; `mesa-ohos`: `wsi-ohos/`, `panvk/`, `angle-on-panvk/`, `icd/`, and parameterized Meson recipes), whereas full target-board kernel or Mesa compilation still requires external upstream source trees and target toolchains.
- **Required alternative**: Check repository `AGENTS.md`, workflow `# CI Scope` boundaries, `/llms.txt`, and [CI Builds & Local Compilation](/guide/ci-and-building) for verified build scope before invoking commands.

### `NR-09`: Committing Proprietary Blobs or Legacy GitHub Pages Subpath URLs

- **Falsified path**: Checking vendor `.so`/`.ko`/`.img`/`.fw` blobs into public Git repos or referencing legacy `github.io` subpath documentation URLs.
- **Verified root cause**: Blobs contaminate Git history permanently and fail `reusable-hygiene-gate.yml`; legacy `github.io` subpath links fail the canonical domain gate.
- **Required alternative**: Keep Route B BYOF backups strictly outside Git (`PAEONIA_WORK_DIR`) and point all documentation links to `https://paeoniaos.com/`.

### `NR-10`: Flashing `super` First or Omitting the Bootloader Reboot Barrier

- **Falsified path**: Flashing `super` before small target-slot partitions or running `fastboot set_active` without flushing UFS caches via `fastboot reboot bootloader`.
- **Verified root cause**: Slot metadata and large sparse writes can desynchronize across UFS caches, causing the device to boot the wrong slot.
- **Required alternative**: Flash small target-slot partitions first, `super` last, run `fastboot reboot bootloader`, and verify `fastboot getvar product` twice before `set_active` (see [Flashing & Anti-Brick Guide](/ops/)).

## Notes

- Every entry above is grounded solely in public repositories, public CI gates, and documented hardware constraints.
- When a formerly ruled-out limitation is resolved by a merged public change, move it out of this ledger and link the verifying commit or test in [Changelog](/community/changelog).
