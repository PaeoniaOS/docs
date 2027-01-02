---
title: "Ch.04: Display VDI & Graphics Stack (Open Mesa + ANGLE Primary)"
description: Stage 2B specification for Atomic DRM/KMS composer_vdi and buffer_vdi invariants, open-source Mesa (PanVK/Turnip) + ANGLE-on-Vulkan + AFBC primary graphics stack via PaeoniaOS/mesa-ohos, OpenCL isolation, and hybris-bridge fallback.
---

# Ch.04: Display VDI & Graphics Stack (Open Mesa + ANGLE Primary)

This chapter defines Stage 2B: replacing donor proprietary display channels with an Atomic DRM/KMS `composer_vdi` and DMA-BUF `buffer_vdi`, and establishing the **open-source `Mesa (PanVK/Turnip) + ANGLE-on-Vulkan + AFBC` graphics stack** as the primary rendering path anchored directly to [`PaeoniaOS/mesa-ohos`][mesa-ohos]. The legacy `hybris-bridge` dual-TLS trampoline ([`PaeoniaOS/core`][core-repo]) is documented strictly as a fallback when no open Mesa driver exists for the target GPU, while OpenCL compute remains independently isolated.

## 1. Metadata & Stage Specification

::: info Stage 2B Specification
- **Engineering Stage**: `Stage 2B` (Atomic DRM/KMS Display VDI, open Mesa + ANGLE primary GPU stack, and `hybris-bridge` fallback).
- **Applicable Targets**: Type 1 Android GKI 6.x cross-kernel ports and Type 2 overlays bringing up DRM/KMS display output and hardware GPU acceleration.
- **Prerequisites**: [Ch.00](/porting/recon-and-baseline) through [Ch.03](/porting/storage-and-first-boot), [`template-bsp`][tpl-bsp] `display-vdi-stub`, and [`PaeoniaOS/mesa-ohos`][mesa-ohos].
- **Required Deliverables**: Atomic KMS `composer_vdi` + DMA-BUF `buffer_vdi`, verified `mesa-ohos` cross-file/patch/ICD deployment (or justified `hybris-bridge` fallback), isolated OpenCL boundary, and live `RenderService` `RSTree`.
- **Objective Acceptance**: `verify_mesa_ohos.py --root .` (`0` errors), `make -C common test` (`display-vdi-stub`), `hdc shell hidumper -s 10 -a RSTree` showing active Surfaces, `/proc/<pid>/fd` proving `composer_host` owns `/dev/dri/card0`, and active hardware ICD audit (no `SwiftShader`/`llvmpipe` fallback).
:::

## 2. Architecture, Mechanism & Diagrams

### DRM/KMS Atomic `composer_vdi` & `buffer_vdi` — Four Hardware Invariants

Donor display VDIs bind to vendor-proprietary display ioctls and cannot operate on standard Linux `/dev/dri/card0`. Non-native boards MUST implement an Atomic KMS `composer_vdi` paired with a DMA-BUF / `gralloc`-semantic `buffer_vdi` following the contract scaffold in [`board_display_stub.h`][vdi-stub] (`PaeoniaOS-Devices/template-bsp`). Production bring-up requires enforcing four non-negotiable display invariants:

1. **`dpu_lastclose` black-screen trap**: Certain SoC DPU drivers execute `lastclose` and power-gate the display panel the moment the final open file descriptor on `/dev/dri/card0` closes. Diagnostic probes and service-restart handoffs MUST NOT casually open and close `card0`; maintain stable FD ownership across the display lifecycle.
2. **`DRM_MASTER` exclusivity & `ACTIVE` CRTC without PRIMARY plane**: Only `composer_host` MAY hold `DRM_MASTER` to issue atomic commits (`paeonia_vdi_acquire_master()`). Enabling `DRM_CLIENT_CAP_ATOMIC` and `DRM_CLIENT_CAP_UNIVERSAL_PLANES` alters the visible plane list, so the VDI MUST re-enumerate plane IDs immediately afterward. An `ACTIVE` CRTC does NOT guarantee an already-bound `PRIMARY` plane; the VDI MUST explicitly probe and attach a compatible `PRIMARY` plane before committing.
3. **OLED panel safety, LTPO/HGM, 1Hz GRAM AOD & external `DP-1`**: Enforce zero-brightness floor protection (`paeonia_vdi_set_brightness()`), align LTPO / HGM variable refresh rates with VSync pacing, isolate hardware 1Hz GRAM AOD transitions, and clamp color-space metadata and rotated clip rectangles on external `DP-1` multi-display outputs.
4. **VDI error memoization & `/proc/<pid>/fd` truth check**: Never cache an early `init()` failure in a sticky static flag that swallows `GETCONNECTOR` error codes and disguises startup races as permanent hardware failures. To prove which process truly holds `/dev/dri/card0`, inspect `/proc/<pid>/fd` and `/proc/<pid>/stat` rather than relying on `dri/0/clients` (which some vendor DPU drivers do not update reliably).

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch04-display-vdi-kms-pipeline-light.svg" alt="DRM/KMS display VDI pipeline from RenderService through composer_vdi and buffer_vdi DMA-BUF sync fences to Atomic KMS and DPU/Panel with four hardware invariants" class="vp-diagram-light" />
  <img src="/porting/ch04-display-vdi-kms-pipeline-dark.svg" alt="DRM/KMS display VDI pipeline from RenderService through composer_vdi and buffer_vdi DMA-BUF sync fences to Atomic KMS and DPU/Panel with four hardware invariants" class="vp-diagram-dark" />
</div>

### Dual GPU Stack: Open Mesa + ANGLE Primary vs `hybris-bridge` Fallback

PaeoniaOS establishes the **open-source `Mesa + ANGLE-on-Vulkan + AFBC` graphics stack** as the primary path for all supported GPUs, anchored to the live [`PaeoniaOS/mesa-ohos`][mesa-ohos] repository (`MIT` + `BSD-3-Clause` + `GPL-2.0 WITH Linux-syscall-note`):

- **Primary Path (`PaeoniaOS/mesa-ohos`: Mesa + ANGLE-on-Vulkan + AFBC)**:
  - **Call chain**: `RenderService` and OpenHarmony apps (EGL / OpenGL ES / Vulkan) -> `ANGLE` (`libEGL_angle.so` / `libGLESv2_angle.so` carrying native OHOS WSI, 56-byte wire vs 64-byte SDK `OHBufferHandle` marshaling, optional 4K AFBC header alignment `afbc_header_align_B`, `'DJMD'` fail-closed modifier validation, and single-FD `fdConsumed` sync-fence ownership specified in [`wsi-ohos/CONTRACT.md`][wsi-contract]) -> open Mesa Vulkan ICD (`PanVK` for Arm Mali/Immortalis, `Turnip` for Qualcomm Adreno, `Venus` for VirtIO-GPU) -> kernel DRM or `kbase` driver.
  - **Engineering rationale**: Completely eliminates Bionic `libGLES_mali.so` cross-libc `TPIDR_EL0` trampolines (`NR-01`) and closed-driver upgrade breakage, enables transparent source-level debugging of AFBC, compositor, and shader faults, and satisfies Route A pure open-source targets.
  - **OpenCL compute isolation**: Keep the OpenCL compute stack strictly isolated outside the primary graphics rendering path so proprietary compute libraries never couple into EGL/Vulkan/WSI stability or license boundaries.
- **Fallback Path (`PaeoniaOS/core/hybris-bridge` Dual-TLS Trampoline)**:
  - **Activation boundary**: Enable ONLY when no usable open-source Mesa Vulkan/GLES driver exists for the target GPU.
  - **Mechanism (`NR-01`)**: ARM64 Bionic GPU blobs inline `mrs xN, tpidr_el0` and index fixed Bionic TCB offsets (`+0x18`, `+0x20`, `+0x28`), immediately crashing with `SIGSEGV` if called directly on OpenHarmony musl threads. [`hybris-bridge`][hybris-dir] routes cross-ABI calls through PAC/BTI-clean `bti c` trampolines (`dijun_bionic_tcb_t`) that swap and restore `TPIDR_EL0` safely around each boundary crossing (see [Graphics Bridge & Bionic Sidecar](/reference/concepts/graphics-and-sidecar)).

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch04-mesa-angle-vs-hybris-light.svg" alt="Comparison between the primary open-source Mesa PanVK/Turnip plus ANGLE-on-Vulkan path and the fallback hybris-bridge TPIDR_EL0 dual-TLS path with isolated OpenCL compute" class="vp-diagram-light" />
  <img src="/porting/ch04-mesa-angle-vs-hybris-dark.svg" alt="Comparison between the primary open-source Mesa PanVK/Turnip plus ANGLE-on-Vulkan path and the fallback hybris-bridge TPIDR_EL0 dual-TLS path with isolated OpenCL compute" class="vp-diagram-dark" />
</div>

## 3. Inputs & Outputs Contract

| Artifact / Node | Direction | Exact Path or Tool | Contract Rule |
| :--- | :--- | :--- | :--- |
| Display VDI stub | Input (Repo) | `common/display-vdi-stub/` ([tpl][tpl-bsp]) | `DRM_MASTER` & brightness |
| DRM primary node | Runtime | `/dev/dri/card0` | Check via `/proc/<pid>/fd` |
| OHOS WSI contract | Spec (Repo) | `wsi-ohos/CONTRACT.md` ([mesa][mesa-ohos]) | 56/64B handle, AFBC, fence |
| Patch series | Input (Repo) | `panvk/patches/series` & `angle-*` | Dry-run clean, 0 host path |
| Cross-file tool | Tool (Host) | `scripts/render_cross_file.py` | Parameterized Meson `.ini` |
| Vulkan/EGL ICDs | Output (Dev) | `icd/{panfrost,freedreno}_icd*.json` | No silent software fallback |
| Dual-TLS fallback | Fallback | `hybris-bridge/` ([core][core-repo]) | `bti c` `dijun_bionic_tcb_t` |

## 4. Reproducible Procedure

### Step 1: Validate `display-vdi-stub` & Audit `/dev/dri/card0` Ownership

1. Build and run the host C11 contract unit tests for [`board_display_stub.h`][vdi-stub] in `<vendor>-<soc>-bsp`, then wire target Atomic KMS commit, plane re-enumeration, OLED zero-brightness floor, and `DP-1` clip guards.
2. Verify on-device DRM ownership strictly via `/proc/<pid>/fd` and `/proc/<pid>/stat` (never open/close `card0` transiently on `dpu_lastclose`-sensitive panels):
   ```bash
   # Host C11 display-vdi-stub tests
   make -C common CC=gcc AR=ar \
     CFLAGS="-std=c11 -O2 -g -Wall -Wextra -Werror -Wpedantic" test

   # Device: prove true /dev/dri/card0 owner without trusting dri/0/clients
   hdc shell 'for p in /proc/[0-9]*; do ls -l "$p/fd" 2>/dev/null | grep -q /dev/dri/card0 && echo "$p $(cat $p/comm)"; done'
   ```

### Step 2: Validate `PaeoniaOS/mesa-ohos` Recipes, Patches & Cross-Files (Primary Path)

Run the offline verification suite in [`PaeoniaOS/mesa-ohos`][mesa-ohos], validate both Mesa PanVK and ANGLE patch series without hardcoded host paths, and render a clean parameterized Meson cross-file:

```bash
# 1. Offline schema, SPDX, ICD JSON, recipe, and patch-series gate
python3 -O -B scripts/verify_mesa_ohos.py --root .

# 2. Dry-run verify PanVK & ANGLE-on-PanVK patch series (add --target-dir to git apply --check)
python3 -O -B scripts/apply_patches.py --series panvk/patches/series --dry-run
python3 -O -B scripts/apply_patches.py --series panvk/angle-on-panvk/patches/series --dry-run

# 3. Render parameterized Meson cross-file (zero hardcoded host /home paths)
python3 -O -B scripts/render_cross_file.py \
  --template scripts/cross/aarch64-linux-ohos-ndk.ini \
  --set OHOS_NDK_ROOT=/opt/ohos-ndk \
  --set LLVM_BIN=/opt/ohos-ndk/llvm/bin \
  --set OHOS_SYSROOT=/opt/ohos-ndk/sysroot \
  --set MESA_SRC=/opt/src/mesa \
  --set BUILD_DIR=/opt/build/mesa \
  --set WORKSPACE_MAP_ROOT=/opt \
  --output /opt/build/cross-ohos.ini
```

Deploy the compiled `libEGL_angle.so`, `libGLESv2_angle.so`, Mesa Vulkan ICD shared library, and matching `icd/*.json` manifests via the [Ch.03](/porting/storage-and-first-boot) `MS_BIND` inner loop while keeping OpenCL libraries strictly outside the graphics path.

### Step 3: Conditional `hybris-bridge` Fallback (Only Without Open Mesa)

If the target GPU lacks any usable open Mesa Vulkan/GLES driver, route `RenderService` through [`dijun_gpu_router.h`][gpu-router] and `hybris-bridge` (`dijun_bionic_tcb_t` dual-TLS trampolines) against local donor GPU binaries staged strictly under `$PAEONIA_WORK_DIR` (`NR-01`, `NR-09`). Document the concrete gap blocking Mesa adoption in the board profile.

## 5. Objective Verification & Acceptance

Run both host contract suites and live on-device rendering checks:

```bash
# 1. Host gates (mesa-ohos + template-bsp display-vdi-stub)
python3 -O -B scripts/verify_mesa_ohos.py --root .
make -C common test

# 2. Device RenderService tree & hardware ICD provenance audit
hdc shell hidumper -s 10 -a RSTree
hdc shell hidumper -s 10 -a fps
hdc shell 'cat /proc/$(pidof render_service)/maps | grep -E "vulkan|panfrost|freedreno|angle|llvmpipe|swiftshader"'
```

Stage 2B acceptance requires all four objective signals:

1. `verify_mesa_ohos.py --root .` and `make -C common test` exit `0` with `0` failures.
2. `hdc shell hidumper -s 10 -a RSTree` reports populated active `SurfaceNode` / `SurfaceDrawable` trees and visible screen output with zero black-screen stalls.
3. `/proc/<pid>/fd` confirms `composer_host` holds `/dev/dri/card0` stably without `dpu_lastclose` resets.
4. Active `render_service` memory maps and graphics conformance tests confirm the expected hardware ICD (`PanVK`/`Turnip` + `ANGLE` + AFBC, or documented fallback) is loaded with steady frame pacing — NOT `SwiftShader` or `llvmpipe`.

::: warning Superficial Checks That MUST NOT Count as Stage 2B Acceptance
- Passing offline `verify_mesa_ohos.py` or `display-vdi-stub` host tests without live `RSTree` and hardware rendering proof MUST NOT count as Stage 2B pass (`NR-08`).
- Lighting up the panel via CPU software rasterization (`SwiftShader` or `llvmpipe`) without verifying loaded hardware Vulkan/EGL ICDs MUST NOT count as GPU acceleration.
- Checking `dri/0/clients` alone instead of `/proc/<pid>/fd` MUST NOT be accepted as proof of DRM master ownership.
:::

## 6. Failure Modes & Negative Results

| Symptom | Log Signature | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| GPU init `SIGSEGV` | Fault on `mrs xN, tpidr_el0` | Un-decoupled Bionic GPU on musl | Use [mesa-ohos][mesa-ohos] or [`NR-01`][nr] |
| Black screen on probe | Panel dies after tool exits | Last `card0` FD triggered `lastclose` | Hold stable FD in `composer_host` |
| Atomic commit `-EINVAL` | `drmModeAtomicCommit` fails | Enabled `ATOMIC` w/o plane re-enum | Re-enumerate & bind PRIMARY plane |
| Sticky display init fail | Permanent error after race | Static flag hid `GETCONNECTOR` err | Drop error memoization; log errno |
| Mesa patch/cross fail | Hardcoded path or apply err | Local path leak or drifted series | Use `render_cross_file.py` & dry-run |

## 7. Silicon Delta & Compliance Boundary

### Per-Silicon Stage 2B Display & GPU Matrix

| Silicon Family | Primary Open GPU Track | Display VDI & Hardware Notes |
| :--- | :--- | :--- |
| XRING O1 (Mali/Imm.) | `PanVK` + `ANGLE` + 4K AFBC | `kbase` UAPI, `dpu_lastclose`, 1Hz AOD, `DP-1` |
| Qualcomm (Adreno) | `Turnip` / `Freedreno` + `ANGLE` | DRM `msm` / `kgsl` bridge, QCOM plane topology |
| MediaTek (Mali) | `PanVK` / `Panfrost` + `ANGLE` | MTK DRM Atomic KMS & panel LTPO/HGM hooks |
| HiSilicon Kirin | Native HMOS or minimal KMS | Reuse native display path where kernel aligns |

### Compliance & Next Step

- **Multi-license & zero-blob boundaries (`NR-02`, `NR-09`)**: [`PaeoniaOS/mesa-ohos`][mesa-ohos] holds pure-text UTF-8 recipes, patches, and ICD JSONs (`MIT` + `BSD-3-Clause` + `GPL-2.0 WITH Linux-syscall-note`); `<vendor>-<soc>-bsp` and [`PaeoniaOS/core`][core-repo] remain `Apache-2.0`; OpenCL compute stays isolated; zero vendor binaries enter public Git.
- **Next Chapter**: Continue to Stage 3 (`Ch.05`: `/porting/sidecar-and-hals`, scheduled next in the handbook roadmap), or proceed directly to live [Ch.06: Userspace `.para` & Donor Config](/porting/userspace-params) and [Graphics Bridge & Bionic Sidecar](/reference/concepts/graphics-and-sidecar).

[mesa-ohos]: https://github.com/PaeoniaOS/mesa-ohos
[wsi-contract]: https://github.com/PaeoniaOS/mesa-ohos/blob/main/wsi-ohos/CONTRACT.md
[core-repo]: https://github.com/PaeoniaOS/core
[hybris-dir]: https://github.com/PaeoniaOS/core/tree/main/hybris-bridge
[gpu-router]: https://github.com/PaeoniaOS/core/blob/main/hybris-bridge/include/dijun_gpu_router.h
[tpl-bsp]: https://github.com/PaeoniaOS-Devices/template-bsp
[vdi-stub]: https://github.com/PaeoniaOS-Devices/template-bsp/blob/main/common/display-vdi-stub/board_display_stub.h
[nr]: /reference/negative-results
