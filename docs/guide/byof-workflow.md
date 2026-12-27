# Approach A vs Approach B (Local BYOF Workflow)

PaeoniaOS keeps all public repositories 100% free of proprietary vendor binaries while supporting both pure open-source OpenHarmony base builds and local hardware bring-up on consumer devices.

## 1. Side-by-Side Comparison

| Dimension | Approach A: Pure Open-Source OpenHarmony Base | Approach B: Local BYOF Firmware Synthesis |
| :--- | :--- | :--- |
| **Target OS Rootfs Source** | Upstream open-source `OpenHarmony` (`Apache-2.0`) | Locally synthesized on the user's computer from user-owned partitions (**BYOF**, Bring Your Own Firmware) + PaeoniaOS open-source adaptation layers |
| **Proprietary Blobs Hosted by PaeoniaOS** | `0` bytes | `0` bytes (only open-source code, schemas, and `device.yaml` recipes are published) |
| **Graphics Stack** | Open-source Mesa (`PanVK` / `Turnip` / `RADV` / `ANV` / `llvmpipe`) | Dual-engine router: local GPU via `hybris-bridge` with automatic Mesa fallback |
| **Non-GPU Hardware** | Open-source kernel & native VDI drivers | Isolated `Bionic Sidecar` mounting local `/vendor` read-only, incrementally replaceable by open drivers |
| **Primary Use Case** | Stage 0-2 bring-up, kernel/ABI testing, open driver & firmware development | Stage 3-4 full hardware enablement (`OpenHarmony / HarmonyOS`) on user-owned unlocked devices |
| **Current Builder Support (`Release v0.2.0` / Python pkg `0.2.0` / Schema `v1.0`)** | `paeonia-builder open-base-info` + `ohos-plan --dry-run` (compat alias `uniohos-builder`) | `paeonia-builder validate-device` + `byof-plan --dry-run` + `fs-tools` |

## 2. One-Base-Two-Tops Southbound Contract (`southbound-oss`)

Both top layers share one common `southbound-oss` foundation while isolating donor-only coupling:

| Contract Surface | Approach A: Pure OSS `ohos-oss` | Approach B: Local BYOF `hmos-donor` |
| :--- | :--- | :--- |
| **`HDI / VDI` Interfaces** | Standard OpenHarmony `HDI/VDI` + open-source Mesa (`PanVK/Turnip/RADV/llvmpipe`); zero donor `sidecar`. | Same `HDI/VDI` layer; optional isolated `Bionic Sidecar` and dual-TLS GPU bridge only when local donor libs exist. |
| **`fstab` & Read-Only Guards** | `ro,norecovery` on modem/calibration partitions; `byof_inputs.local_partitions: []`. | Same `ro,norecovery` guards; `/vendor` and `/odm` mounted strictly `MS_RDONLY`. |
| **`init` Two-Stage Boot** | `stage1-init` -> `switch_root /usr /bin/init --second-stage` (`paeonia-ohos-open-base-<arch>.erofs`). | Shared `stage1-init` and two-stage root switch; zero bootchain modification. |
| **`SELinux` Enforcement** | `Day-0 Enforcing=1`, `neverallow == 0`. | `Day-0 Enforcing=1` (or two-stage), `neverallow == 0`. |
| **System Patch Mode (`system_patch_mode`)** | `bind-mount` or direct OSS build of `paeonia-ohos-open-base-<arch>.erofs` (zero donor `system.img` repack). | **`bind-mount` preferred** (runtime overlay without repacking `system.img`); fall back to **`repack` / `hybrid`** 16-worker EROFS only when static layout changes require it. |
| **Unpacker Boundary (`unpacker`)** | `native` (zero external unpacker dependency; `haucet-readonly` disallowed). | `native` or user-installed external **`haucet-readonly`** subprocess (`online`/`unpack`/`partition-info`/`oeminfo`/`entropy` only; `erofs repack` / `fastboot` rejected). |
| **Container Backend (`container_backend`)** | `none` or future `waydroid-lepton-oss` (`donor-android-container` forbidden). | Phase-1 `donor-android-container` (compatible donor container, zero root); Phase-2 switchable to `waydroid-lepton-oss`. |

::: info External Read-Only Unpacker Attribution (`ljlVink/haucet`)
When choosing `unpacker: "haucet-readonly"`, users install [`ljlVink/haucet`](https://github.com/ljlVink/haucet) (`GPL-3.0-only`) separately and invoke it out-of-process (e.g., `haucet unpack <local_firmware_pkg> --out <local_work_dir>`). PaeoniaOS (`Apache-2.0`) **does NOT embed, link, redistribute, or relicense** any `haucet` binary or source code.
:::

## 3. Hard Ecosystem/Security Limits & 3 Objective Criteria for Pure-OSS Pivot

- **Approach A (`ohos-oss`) Ecosystem Limit**: Commercial closed-source HarmonyOS HAPs and closed-source HMS Core **cannot** run directly on the pure open-source OpenHarmony top layer.
- **Approach B (`hmos-donor`) Security & Attestation Limits**: Constrained by an unlocked bootloader and server/TEE attestation gates including `OUCS 631008` and `DCM 12000012`; PaeoniaOS never supplies bypasses.
- **3 Objective Criteria to Pivot Major Investment to Pure-OSS `ohos-oss` (threshold `>= 2/3`, at least 2 of 3 met)**:
  1. Open-source compatibility layer covers mainstream daily-driver apps (can stably run core daily apps);
  2. Open-source `window_scene_board` and system application suite reach community-sustainable maintainability;
  3. Local BYOF synthesis becomes unsustainable due to upstream constraints (or the open-source stack reaches parity with consumer-grade experience).

## 4. Approach A: Inspecting the Pure Open-Source Base Spec & Dry-Run Plan

Use `PaeoniaOS/builder` to query the `Apache-2.0` OpenHarmony base target specification and emit a dry-run `southbound-oss` plan for `arm64` or `x86_64`:

```bash
paeonia-builder open-base-info --arch arm64
paeonia-builder open-base-info --arch x86_64 --json
paeonia-builder ohos-plan --arch arm64 --dry-run --json
```

The `arm64` specification targets `paeonia-ohos-open-base-arm64.erofs` (legacy compat alias: `uniohos-open-base-arm64.erofs`, `Apache-2.0`, `proprietary_blobs_bytes: 0`), combining:

- OpenHarmony Musl libc, `init`, `samgr`, `hilog`, `hdf_devmgr`, and `hdc`
- `PaeoniaOS/core` `early-bringup` plus generic DRM/KMS `composer_vdi` and `buffer_vdi`
- Open-source Mesa 3D (`PanVK` for Arm Mali/Immortalis, `Turnip` for Qualcomm Adreno, `llvmpipe` fallback)
- Critical modem and calibration partition `ro,norecovery` guards

## 5. Approach B: Local BYOF Synthesis Workflow

Under Approach B, all device-specific proprietary files stay strictly on the device owner's local workstation outside any Git directory.

### Step 1: Dump Local Read-Only Partitions Outside Git

From your own unlocked device, archive the partitions declared under `byof_inputs.local_partitions` in `device.yaml` (for example `vendor_a`, `odm_a`, `vendor_boot_a`, `dtbo_a`) into a private local workspace directory (`PAEONIA_WORK_DIR`, legacy `UNIOHOS_WORK_DIR` fallback). Never commit or attach these files to Git, Issues, or Pull Requests.

### Step 2: Validate the Device Recipe

```bash
paeonia-builder validate-device devices/xiaomi/dijun/device.yaml --json
```

The validator enforces `device.schema.json` (`v1.0`), including `byof_inputs.zero_remote_blobs == true` and `selinux.zero_neverallow == true`.

### Step 3: Generate the 5-Step Offline Synthesis Plan

```bash
paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run --json
```

`byof-plan` emits a deterministic 5-step local execution plan with `remote_blob_downloads: 0`:

1. **`verify_local_byof_inputs`**: Confirm required local read-only partitions are present and list untouched low-level bootchain partitions.
2. **`verify_gki_kernel_and_dtbo`**: Validate `<vendor>-<soc>-kernel` branch/tag, `dtbo_target`, zero GKI ABI CRC drift, and custom out-of-tree `.ko` modules via `PaeoniaOS/gki-sdk`.
3. **`compile_core_and_bsp`**: Build `PaeoniaOS/core` and `<vendor>-<soc>-bsp` (`bsp_profile` or `device_overlay_repo`), primary GPU engine plus fallback Mesa driver, and declared Sidecar services.
4. **`pack_erofs_and_selinux`**: Pack local read-only EROFS images using the unified 16-worker single profile (`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`, no `-Ededupe`, `system_b <= 4.0 GiB`, `super` headroom `>= 2200 MiB`) and incremental SELinux `.cil` policy (`neverallow == 0`), enforcing `ro,norecovery` guards on critical partitions.
5. **`emit_non_destructive_slot_plan`**: Produce the target slot deployment plan (e.g., `slot _b`, keeping `slot _a` untouched for rollback).

::: warning Compliance Boundary
`PaeoniaOS` and `PaeoniaOS-Devices` repositories and GitHub Releases never host extracted OEM firmware, commercial system images, or proprietary `.so`/`.ko`/`.ta` files. See [Compliance & BYOF Policy](/legal/compliance) and [`LEGAL.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.md).
:::
