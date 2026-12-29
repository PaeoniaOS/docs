---
title: Route A vs Route B (Local BYOF)
description: Comparison of Route A (Pure OSS OpenHarmony + Mesa) and Route B (Local BYOF), shared southbound-oss contracts, and dry-run planner commands.
---

# Route A vs Route B (Local BYOF)

PaeoniaOS hosts zero proprietary firmware across all public repos ([Compliance & BYOF Policy](/legal/compliance)). Builds follow **Route A (Pure OSS)** or **Route B (Local BYOF)** over the same `southbound-oss` contract.

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/byof-build-flow-light.svg" alt="PaeoniaOS dual-route workflow" class="vp-diagram-light" />
  <img src="/diagrams/byof-build-flow-dark.svg" alt="PaeoniaOS dual-route workflow" class="vp-diagram-dark" />
</div>

## Route Comparison

| Dimension | Route A (Pure OSS) | Route B (Local BYOF) |
| :--- | :--- | :--- |
| Rootfs source | Upstream OpenHarmony (`Apache-2.0`) | Local unlocked-device partitions + OSS layers |
| Remote blobs | `0` bytes | `0` bytes |
| Graphics stack | Open Mesa (`PanVK`/`Turnip`/`pvr`/`llvmpipe`) | `hybris-bridge` + Mesa fallback |
| Non-GPU HALs | Open kernel drivers & native VDI | Isolated Bionic Sidecar (`MS_RDONLY`) |
| Typical stage | Stage 0-2 bring-up & OSS drivers | Stage 3-4 consumer hardware |
| Builder CLI | `open-base-info`, `ohos-plan --dry-run` | `validate-device`, `byof-plan --dry-run` |

## Shared `southbound-oss` Contract

| Contract | `ohos-oss` (Route A) | `hmos-donor` (Route B) |
| :--- | :--- | :--- |
| `HDI / VDI` | Native VDI + Mesa (no Sidecar) | Same VDI + optional Sidecar / GPU bridge |
| `fstab` guards | `ro,norecovery`; `local_partitions: []` | `ro,norecovery`; `/vendor` `MS_RDONLY` |
| `init` handoff | `stage1-init` -> `switch_root /usr` | Same two-stage handoff |
| `SELinux` | Day-0 `Enforcing=1`, `neverallow == 0` | Day-0 / two-stage `Enforcing=1` |
| `system_patch_mode` | `bind-mount` or OSS EROFS | Prefer `bind-mount`; fallback `repack` |
| `unpacker` | `native` only (`haucet` forbidden) | `native` or user-installed `haucet-readonly` |
| `container_backend` | `none` / `waydroid-lepton-oss` | `donor-android-container` or OSS slot |

- **External unpacker notice**: When `unpacker: "haucet-readonly"` is configured, the user installs [`ljlVink/haucet`][haucet] (`GPL-3.0-only`) externally as a separate subprocess (read-only subcommands only). PaeoniaOS never bundles or redistributes `haucet`.
- **Switchover criteria (`>= 2/3`)**: Primary focus shifts fully to Route A (`ohos-oss`) once at least two of three conditions hold: (1) open compatibility layer runs daily apps reliably, (2) open `window_scene_board` and system apps are sustainably maintained, or (3) local BYOF becomes unsustainable or OSS reaches parity.

## Route A & Route B Offline Planner Commands

> [!NOTE]
> `ohos-plan` and `byof-plan` in `PaeoniaOS/builder` are **offline manifest planners** (`--dry-run` default); they validate `device.yaml` and print the 5-step plan without unpacking firmware or building images. See [Builder CLI Reference](/tools/builder) for full flags.

```bash
# Route A (Pure OSS) specification & dry-run plan
paeonia-builder open-base-info --arch arm64
paeonia-builder ohos-plan --arch arm64 --dry-run --json

# Route B (Local BYOF) validation & 5-step dry-run plan (run from PaeoniaOS/devices)
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml --json
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run --json
```

**Five dry-run synthesis stages**: `verify_local_byof_inputs` -> `verify_gki_kernel_and_dtbo` -> `compile_core_and_bsp` -> `pack_erofs_and_selinux` (unified 16-worker EROFS) -> `emit_non_destructive_slot_plan`.

[haucet]: https://github.com/ljlVink/haucet
