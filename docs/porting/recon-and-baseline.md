---
title: "Ch.00: Route Selection, Device Recon & Anti-Brick Baseline"
description: Stage 0 specification for classifying hardware routes, auditing stock Android A/B partitions and super LP geometry, capturing verified cold backups, and bootstrapping template-bsp and template-kernel.
---

# Ch.00: Route Selection, Device Recon & Anti-Brick Baseline

This chapter defines Stage 0 for every new PaeoniaOS hardware port. Before modifying kernel sources or flashing custom images, porters MUST classify the target hardware track, complete read-only hardware and storage reconnaissance, record a verifiable cold backup with a tested stock rollback path, and instantiate a clean `2+2` repository skeleton from [`template-bsp`][tpl-bsp] and [`template-kernel`][tpl-kern].

## 1. Metadata & Stage Specification

::: info Stage 0 Specification
- **Engineering Stage**: `Stage 0` (Day-0 reconnaissance, route decision, and anti-brick baseline).
- **Applicable Targets**: All ARM64 and x86_64 targets (both Android GKI 6.x cross-kernel ports and native HarmonyOS lightweight overlays).
- **Prerequisites**: Unlocked legally owned hardware (`verifiedbootstate=orange`), 64-bit Linux host with `git`, `python3 >= 3.11`, `adb`/`fastboot`, and [Compliance & BYOF Policy](/legal/compliance).
- **Required Deliverables**: Verified host-local cold backup archive (`PAEONIA_WORK_DIR`), instantiated `<vendor>-<soc>-{bsp,kernel}` skeletons, schema-valid `device.yaml`, and a tested stock-slot rollback log.
- **Objective Acceptance**: `paeonia-builder validate-device`, `make -C common test` (`0` failures), `python3 -O -B scripts/verify_layout.py --root .`, and verified stock-slot recovery.
:::

## 2. Architecture, Mechanism & Diagrams

### Three Physical Porting Routes & "One-Base Dual-Top"

Modifying kernel or framework code before classifying the hardware architecture creates unnecessary bridge layers and license conflicts. Every new target MUST be classified across two orthogonal axes:

1. **Type 1 — Non-Huawei Android GKI 6.x Cross-Kernel Port** (for example XRING O1, Qualcomm Snapdragon, MediaTek Dimensity, and MediaTek TV SoCs): The stock kernel lacks native OpenHarmony/HarmonyOS IPC, access-token, and code-signing subsystems while depending on dozens to hundreds of closed `vendor_dlkm` modules. These targets MUST execute the complete cross-kernel stack: GKI/KMI CRC lock ([Ch.01](/porting/kernel-and-abi)), `PaeoniaOS/ohos-kernel-drivers`, Stage-1 PID1 handoff ([Ch.02](/porting/early-bringup-stage1)), DRM/KMS Display VDI, open-source Mesa/ANGLE (or `hybris-bridge` fallback), Bionic Sidecar isolation, and Day-0 SELinux `Enforcing=1`.
2. **Type 2 — Native HarmonyOS / Kirin Lightweight Overlay** (for example HiSilicon Charlotte platforms): The stock kernel already provides core HarmonyOS kernel subsystems. Porters MAY bypass full Android GKI KMI reconstruction and the Bionic Sidecar bridge, focusing instead on minimal kernel or `ion-compat` adjustments, DRM/KMS display integration, and userspace configuration overlays.
3. **Type 3 — One-Base Dual-Top Model (Route A vs Route B)**: Both hardware classes share one public `southbound-oss` contract ([Route A vs Route B](/guide/byof-workflow)). **Route A (`top_layer: "ohos-oss"`)** builds pure open-source OpenHarmony + Mesa directly from public repositories (`local_partitions: []`, `sidecar.enabled: false`). **Route B (`top_layer: "hmos-donor"`)** assembles legally owned donor firmware strictly inside a host-local directory (`PAEONIA_WORK_DIR`) outside Git so public repositories hold `0` bytes of proprietary binaries (`NR-09`).

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch00-route-decision-light.svg" alt="Stage 0 porting route decision tree covering cross-kernel GKI, native HMOS overlay, Route A, and Route B" class="vp-diagram-light" />
  <img src="/porting/ch00-route-decision-dark.svg" alt="Stage 0 porting route decision tree covering cross-kernel GKI, native HMOS overlay, Route A, and Route B" class="vp-diagram-dark" />
</div>

### Read-Only Recon & Anti-Brick Storage Invariants

Recoverability depends on two physical invariants established at Stage 0:

- **Untouched low-level bootchain and read-only calibration**: Low-level boot partitions (`gpt`, `xloader_*`, `bl2_*`, `uefi_*`, `tee_*`) preserve Fastboot entry when an OS slot fails to boot and MUST NEVER be modified. Calibration and modem partitions (`persist`, `modem_*`, `nvram`, `nvdata`, `protect*`) contain irreplaceable factory RF and sensor data and MUST remain mounted `ro,norecovery`.
- **Dual capacity ceilings on `super` and trailing readback garbage**: Dynamic `super` partitions enforce both a total physical partition size and a logical group (`group`) ceiling inside LP metadata; exceeding either fails `lpmake` or `dm-linear` mapping even when free physical space appears sufficient. When reading back a flashed partition via `dd` for SHA-256 verification, raw block reads include historical trailing bytes beyond the image length; porters MUST truncate readback comparisons to the exact written byte count.
- **Bootloader `fastboot boot` capability and flash ordering (`NR-10`)**: Several vendor ABL implementations reject transient `fastboot boot` images on unlocked retail units, requiring inactive-slot (`_b`) flashing while keeping stock `_a` untouched. On UFS/UEFI fastboot stacks, porters MUST flash small target-slot partitions first, flash `super` last, execute `fastboot reboot bootloader`, and verify `fastboot getvar product` twice before invoking `fastboot set_active`.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch00-partition-mapping-light.svg" alt="Mapping from Android A/B physical flash partitions through Stage-1 dm-linear to HarmonyOS Stage-2 mounts and anti-brick guards" class="vp-diagram-light" />
  <img src="/porting/ch00-partition-mapping-dark.svg" alt="Mapping from Android A/B physical flash partitions through Stage-1 dm-linear to HarmonyOS Stage-2 mounts and anti-brick guards" class="vp-diagram-dark" />
</div>

## 3. Inputs & Outputs Contract

Every Stage 0 artifact MUST conform to the following paths and storage boundaries:

| Artifact / Node | Direction | Exact Path or Partition | Contract Rule |
| :--- | :--- | :--- | :--- |
| Bootloader vars | Input (RO) | `fastboot getvar all` | Confirm `orange` & slot |
| GPT & LP metadata | Input (RO) | `sgdisk` / `lpdump super.img` | Record physical & group cap |
| Stock cold backup | Output (Host) | `$PAEONIA_WORK_DIR/stock/` | Outside Git; SHA-256 log |
| Stock driver inventory | Input (RO) | `/vendor_dlkm`, `/dev/dri/*` | List `.ko`, GPU & KMS ioctl |
| BSP skeleton | Output (Repo) | `profiles/<vendor>/<dev>/` | `Apache-2.0` (`template-bsp`) |
| Kernel skeleton | Output (Repo) | `configs/`, `overlays/` | `GPL-2.0-only` ([kernel][tpl-kern]) |

## 4. Reproducible Procedure

### Step 1: Verify Host Tooling & Bootloader Capabilities

Initialize the workspace hub (`PaeoniaOS/PaeoniaOS`) and check host prerequisites outside any existing Git repository:

```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git
cd PaeoniaOS
./paeonia check-deps
```

Boot the legally owned unlocked device into Fastboot and record bootloader state before touching any partition:

```bash
export PAEONIA_WORK_DIR="/opt/paeonia-work/<codename>"
mkdir -p "$PAEONIA_WORK_DIR/stock" "$PAEONIA_WORK_DIR/logs"

fastboot getvar product
fastboot getvar current-slot
fastboot getvar unlocked
fastboot getvar is-logical:system_a
fastboot getvar max-download-size
# Test whether ABL permits transient fastboot boot (record PASS or REJECTED)
```

### Step 2: Execute Read-Only Hardware & Storage Recon

From stock OS (`adb shell`) or a read-only recovery shell, collect the hardware baseline without mutating `/vendor` or calibration partitions:

```bash
# 1. Kernel release, bootconfig, and stock vendor_dlkm module inventory
uname -r
cat /proc/cmdline
cat /proc/bootconfig 2>/dev/null || true
find /vendor_dlkm /vendor/lib/modules -name '*.ko' 2>/dev/null | sort

# 2. Display DRM/KMS nodes, GPU architecture, and super dynamic layout
ls -l /dev/dri/ /sys/class/drm/
cat /sys/class/misc/mali0/device/gpuinfo 2>/dev/null || ls /sys/class/kgsl/ 2>/dev/null || true
lpdump /dev/block/by-name/super 2>/dev/null || true
```

When preparing a Route B (`hmos-donor`) target, select donor firmware matching the target architecture (`arm64`), form factor (phone-to-phone or tablet-to-tablet), panel resolution class, and peripheral profile to avoid cross-form-factor layout and service failures.

### Step 3: Capture Verifiable Cold Backup & Test Stock Rollback

Back up GPT metadata and stock `boot`, `init_boot`, `vendor_boot`, `dtbo`, `vbmeta`, and `super` images into `$PAEONIA_WORK_DIR/stock/` (never inside Git). Record SHA-256 digests and verify readback integrity using the exact image byte length:

```bash
sha256sum "$PAEONIA_WORK_DIR"/stock/*.img > "$PAEONIA_WORK_DIR/stock/SHA256SUMS"
# When verifying a raw block readback, truncate to the written image byte size:
IMG_BYTES=$(stat -c '%s' "$PAEONIA_WORK_DIR/stock/boot_a.img")
head -c "$IMG_BYTES" "$PAEONIA_WORK_DIR/stock/boot_a_readback.raw" | sha256sum
```

Before flashing any custom build to the inactive slot (`_b`), confirm that switching slots via the [`NR-10`](/ops/) barrier returns cleanly to stock `_a`:

```bash
fastboot reboot bootloader
fastboot getvar product
fastboot getvar product
fastboot set_active a
fastboot reboot bootloader
fastboot reboot
```

### Step 4: Instantiate `template-bsp` & `template-kernel`

Use GitHub **Use this template** (or a clean local clone) to create `PaeoniaOS-Devices/<vendor>-<soc>-bsp` from [`PaeoniaOS-Devices/template-bsp`][tpl-bsp] (`Apache-2.0`) and `PaeoniaOS-Devices/<vendor>-<soc>-kernel` from [`PaeoniaOS-Devices/template-kernel`][tpl-kern] (`GPL-2.0-only`):

1. In `<vendor>-<soc>-bsp`, rename `profiles/example-device/` to `profiles/<vendor>/<codename>/`.
2. Edit `profiles/<vendor>/<codename>/device.yaml` following [Device Manifest Schema](/porting/manifest-schema) (`zero_remote_blobs: true`, `selinux.zero_neverallow: true`, and exact `untouched_bootchain_partitions` / `ufs_readonly_partitions`).
3. Populate `profiles/<vendor>/<codename>/para/device_identity.para` without hardcoding `ohos.boot.sn` or serial numbers.
4. In `<vendor>-<soc>-kernel`, copy `configs/6.18/baseline.env.example` and `overlays/example-device.dtsi.example` to match the target kernel branch and reserved memory map.

## 5. Objective Verification & Acceptance

Run all three host verification commands from the instantiated repositories and archive the exit codes alongside the device rollback log:

```bash
# 1. Validate device.yaml against PaeoniaOS/builder schema (expect exit 0, zero_remote_blobs=True)
paeonia-builder validate-device profiles/<vendor>/<codename>/device.yaml --json

# 2. Run template-bsp host C11 stub unit tests (expect exit 0, 0 failures)
make -C common CC=gcc AR=ar \
  CFLAGS="-std=c11 -O2 -g -Wall -Wextra -Werror -Wpedantic" test

# 3. Run template-kernel layout, SPDX, and Kconfig gate (expect exit 0)
PYTHONDONTWRITEBYTECODE=1 python3 -O -B scripts/verify_layout.py --root .
```

::: warning Superficial Checks That MUST NOT Count as Stage 0 Acceptance
- A verbal claim that "stock partitions were backed up" without recorded `SHA256SUMS`, `lpdump` group capacity logs, and a live stock-slot rollback verification MUST NOT be treated as Stage 0 pass.
- Passing `validate-device` with placeholder `example-device` fields or omitted `ufs_readonly_partitions` MUST NOT advance to Stage 1A.
:::

## 6. Failure Modes & Negative Results

| Symptom | Log Signature | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| Device boots stale slot | `current-slot` reverts on boot | Skipped `reboot bootloader` | Enforce [`NR-10`][nr] barrier |
| BSP hygiene CI fails | `GPL-2.0` header in `*-bsp` | Kernel source in `Apache-2.0` | Move to `*-kernel` ([`NR-02`][nr]) |
| `lpmake` or mount fails | `not enough space in group` | Ignored `super` LP group cap | Audit `lpdump` physical & group |
| Readback hash differs | `sha256sum` mismatch on `dd` | Trailing old flash garbage | Truncate readback to image size |
| `fastboot boot` fails | `FAILED (remote: not allowed)` | Vendor ABL blocks temp boot | Use inactive slot `_b` workflow |

## 7. Silicon Delta & Compliance Boundary

### Per-Silicon Reconnaissance Differences

| Silicon Family | Typical Track | Key Stage 0 Audit Points |
| :--- | :--- | :--- |
| XRING O1 | Type 1 (GKI 6.x) | `vendor_dlkm`, Mali/Immortalis, `xhee` EL2 |
| Qualcomm | Type 1 (GKI 6.x) | `abl` `fastboot boot`, Adreno, `qualcomm-common` |
| MediaTek | Type 1 (GKI 6.x) | `preloader`/VBMeta flags, Mali/PowerVR, TV DTBO |
| HiSilicon Kirin | Type 2 (Native HMOS) | Stock HMOS kernel baseline, DRM/KMS, `ion-compat` |

### Compliance & Next Step

- **Zero proprietary binaries (`NR-09`)**: Stock partition dumps, `super.img`, and Route B donor inputs MUST remain exclusively inside `$PAEONIA_WORK_DIR` outside Git.
- **License firewall (`NR-02`)**: Keep `Apache-2.0` BSP manifests and hooks in `<vendor>-<soc>-bsp`, and isolate all `GPL-2.0-only` kernel configs, overlays, and `.ko` sources in `<vendor>-<soc>-kernel`.
- **Private repo syntax (`NR-04`)**: Board overlays (`` `PaeoniaOS-Devices/<brand>-<codename>-overlay` ``), firmware repos (`` `PaeoniaOS-Devices/<brand>-<codename>-firmware` ``), and `` `PaeoniaOS-Devices/qualcomm-common` `` MUST be cited strictly as inline code.
- **Next Chapter**: Proceed to [Ch.01: Kernel Porting, GKI/KMI Lock & OHOS Kernel Subsystems](/porting/kernel-and-abi).

[tpl-bsp]: https://github.com/PaeoniaOS-Devices/template-bsp
[tpl-kern]: https://github.com/PaeoniaOS-Devices/template-kernel
[nr]: /reference/negative-results
