# Route A (Pure OSS) vs Route B (Local BYOF)

All public PaeoniaOS repositories hold 0 bytes of proprietary vendor binaries. Builds follow either **Route A (Pure OSS)** against upstream `OpenHarmony` + `Mesa 3D`, or **Route B (Local BYOF)** combining open adaptation layers with read-only partitions pulled locally off the owner's own unlocked device.

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/byof-build-flow-light.svg" alt="PaeoniaOS Dual-Route Build and Offline Verification Flow" class="vp-diagram-light" />
  <img src="/diagrams/byof-build-flow-dark.svg" alt="PaeoniaOS Dual-Route Build and Offline Verification Flow" class="vp-diagram-dark" />
</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/byof-build-flow-light.svg" target="_blank" rel="noopener">Open Light SVG</a> | <a href="/diagrams/byof-build-flow-dark.svg" target="_blank" rel="noopener">Open Dark SVG</a></p>

## Route Comparison

| Dimension | Route A (Pure OSS) | Route B (Local BYOF) |
| :--- | :--- | :--- |
| Target OS rootfs source | Upstream open-source `OpenHarmony` (`Apache-2.0`) | Synthesized locally on the owner's computer from user-owned read-only partitions (**BYOF**, Bring Your Own Firmware) + PaeoniaOS adaptation layers |
| Proprietary blobs hosted by PaeoniaOS | `0` bytes | `0` bytes (only open-source code, schemas, and `device.yaml` recipes are published) |
| Graphics stack | Open-source Mesa (`PanVK` / `Turnip` / `Freedreno` / `PowerVR` / `RADV` / `ANV` / `Venus` / `llvmpipe`) via `PaeoniaOS/mesa-ohos` | Dual-engine router: GPU cross-ABI bridge (`hybris-bridge`) with automatic Mesa fallback |
| Non-GPU hardware | Open-source kernel & native VDI drivers | Isolated `Bionic Sidecar` mounting local `/vendor` read-only, incrementally replaceable by open drivers |
| Primary use case | Stage 0-2 bring-up, kernel/ABI testing, open driver & firmware development | Stage 3-4 hardware enablement (`OpenHarmony / HarmonyOS`) on user-owned unlocked devices |
| Builder support (`Release v0.2.0` / Python pkg `0.2.0` / Schema `v1.0`) | `paeonia-builder open-base-info` + `ohos-plan --dry-run` (compat alias `uniohos-builder`) | `paeonia-builder validate-device` + `byof-plan --dry-run` + `fs-tools` |

## Shared Southbound Contract (`southbound-oss`)

Both routes sit on one shared `southbound-oss` layer while keeping donor-only coupling isolated:

| Contract Surface | Route A (Pure OSS, `ohos-oss`) | Route B (Local BYOF, `hmos-donor`) |
| :--- | :--- | :--- |
| `HDI / VDI` interfaces | Standard OpenHarmony `HDI/VDI` + open-source Mesa (`PanVK/Turnip/Freedreno/PowerVR/RADV/llvmpipe`); zero donor `sidecar`. | Same `HDI/VDI` layer; optional isolated `Bionic Sidecar` and GPU cross-ABI bridge (`TPIDR_EL0` dual-TLS switch) only when local vendor libs exist. |
| `fstab` & read-only mount protection | `ro,norecovery` read-only mount protection on modem/calibration partitions; `byof_inputs.local_partitions: []`. | Same `ro,norecovery` read-only mount protection; `/vendor` and `/odm` mounted `MS_RDONLY`. |
| `init` two-stage boot | `stage1-init` -> `switch_root /usr /bin/init --second-stage` (`paeonia-ohos-open-base-<arch>.erofs`). | Shared `stage1-init` and two-stage root switch; zero bootchain modification. |
| `SELinux` enforcement | `Day-0 Enforcing=1`, `neverallow == 0`. | `Day-0 Enforcing=1` (or two-stage), `neverallow == 0`. |
| `system_patch_mode` | `bind-mount` or direct OSS build of `paeonia-ohos-open-base-<arch>.erofs` (zero donor `system.img` repack). | `bind-mount` preferred (runtime overlay without repacking `system.img`); fall back to `repack` / `hybrid` 16-worker EROFS only when static layout changes require it. |
| `unpacker` boundary | `native` (zero external unpacker dependency; `haucet-readonly` disallowed). | `native` or user-installed external `haucet-readonly` subprocess (`online`/`unpack`/`partition-info`/`oeminfo`/`entropy` only; `erofs repack` and `fastboot` rejected). |
| `container_backend` | `none` or future `waydroid-lepton-oss` (`donor-android-container` forbidden). | Phase-1 `donor-android-container` (compatible donor container, zero root); Phase-2 switchable to `waydroid-lepton-oss`. |

::: info External Read-Only Unpacker Attribution (`ljlVink/haucet`)
When choosing `unpacker: "haucet-readonly"`, install [`ljlVink/haucet`](https://github.com/ljlVink/haucet) (`GPL-3.0-only`) separately and invoke it out-of-process (for example `haucet unpack <local_firmware_pkg> --out <local_work_dir>`). PaeoniaOS (`Apache-2.0`) does not embed, link, redistribute, or relicense any `haucet` binary or source code.
:::

## Ecosystem Limits & Pure-OSS Pivot Criteria

- Commercial closed-source HarmonyOS HAPs and closed-source HMS Core do not run directly on the pure open-source `ohos-oss` top layer (**Route A (Pure OSS)**).
- **Route B (Local BYOF)** (`hmos-donor`) runs on an unlocked bootloader and remains subject to server/TEE attestation gates including `OUCS 631008` and `DCM 12000012`; PaeoniaOS does not provide bypasses.
- Major engineering effort pivots to pure-OSS `ohos-oss` once at least 2 of 3 objective criteria (`>= 2/3`) hold:
  1. Open-source compatibility layers run mainstream daily apps stably.
  2. Open-source `window_scene_board` and core system apps are maintainable by the community.
  3. Local BYOF synthesis stops being viable due to upstream changes, or the open-source stack reaches daily-driver parity.

## Route A (Pure OSS): Spec & Dry-Run Plan

Query the `Apache-2.0` OpenHarmony base target specification and generate a dry-run `southbound-oss` plan for `arm64` or `x86_64` via `PaeoniaOS/builder`:

```bash
paeonia-builder open-base-info --arch arm64
paeonia-builder open-base-info --arch x86_64 --json
paeonia-builder ohos-plan --arch arm64 --dry-run --json
```

The `arm64` spec targets `paeonia-ohos-open-base-arm64.erofs` (compat alias: `uniohos-open-base-arm64.erofs`, `Apache-2.0`, `proprietary_blobs_bytes: 0`), assembling:

- OpenHarmony Musl libc, `init`, `samgr`, `hilog`, `hdf_devmgr`, and `hdc`
- `PaeoniaOS/core` `early-bringup` plus generic DRM/KMS `composer_vdi` and `buffer_vdi`
- Open-source Mesa 3D (`PanVK` for Arm Mali/Immortalis, `Turnip`/`Freedreno` for Qualcomm Adreno, `PowerVR` + `Zink`, `llvmpipe` fallback)
- `ro,norecovery` read-only mount protection on critical modem and calibration partitions

## Route B (Local BYOF): Local Synthesis Steps

Under **Route B (Local BYOF)**, device-specific proprietary partitions stay on the owner's local workstation outside every Git directory.

### Step 1: Dump Local Read-Only Partitions Outside Git

From your own unlocked device, archive the partitions listed in `byof_inputs.local_partitions` in `device.yaml` (such as `vendor_a`, `odm_a`, `vendor_boot_a`, `dtbo_a`) into a private local directory (`PAEONIA_WORK_DIR`, legacy `UNIOHOS_WORK_DIR` fallback). Never commit or attach these files to Git, Issues, or Pull Requests.

### Step 2: Validate the Device Recipe

```bash
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml --json
```

The validator enforces `device.schema.json` (`v1.0`), checking `byof_inputs.zero_remote_blobs == true` and `selinux.zero_neverallow == true`.

### Step 3: Generate the 5-Step Offline Synthesis Plan

```bash
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run --json
```

`byof-plan` emits a deterministic 5-step local execution plan with `remote_blob_downloads: 0`:

1. `verify_local_byof_inputs`: checks required local read-only partitions are present and lists untouched low-level bootchain partitions.
2. `verify_gki_kernel_and_dtbo`: validates `<vendor>-<soc>-kernel` branch/tag, `dtbo_target`, zero GKI ABI CRC drift, and out-of-tree `.ko` modules via `PaeoniaOS/gki-sdk`.
3. `compile_core_and_bsp`: builds `PaeoniaOS/core` and `<vendor>-<soc>-bsp` (`bsp_profile` or `device_overlay_repo`), primary GPU engine plus fallback Mesa driver, and declared Sidecar services.
4. `pack_erofs_and_selinux`: packs local read-only EROFS images with the unified 16-worker profile (`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`, no `-Ededupe`, `system_b <= 4.0 GiB`, `super` headroom `>= 2200 MiB`) and incremental SELinux `.cil` policy (`neverallow == 0`), enforcing `ro,norecovery` on critical partitions.
5. `emit_non_destructive_slot_plan`: outputs the target slot deployment plan (e.g. `slot _b`, keeping `slot _a` untouched for rollback).

::: warning Compliance Boundary
`PaeoniaOS` and `PaeoniaOS-Devices` repositories and GitHub Releases never host extracted OEM firmware, commercial system images, or proprietary `.so`/`.ko`/`.ta` files. See [Compliance & BYOF Policy](/legal/compliance) and [`LEGAL.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.md).
:::
