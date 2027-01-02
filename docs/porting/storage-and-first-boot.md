---
title: "Ch.03: Storage, super Packing, Donor Assembly & First Desktop"
description: Stage 2A specification for dynamic super dm-linear layout, unified EROFS packing with xattr X1..X4 closure, local BYOF donor pruning, first-boot service triage to SceneBoard, and MS_BIND hot-mount iteration.
---

# Ch.03: Storage, `super` Packing, Donor Assembly & First Desktop

This chapter defines Stage 2A: assembling a host-local BYOF donor or pure open-source OpenHarmony root filesystem into a bootable dynamic `super` image, verifying extended-attribute (`xattr`) integrity, walking the real first-boot service dependency chain up to the `SceneBoard` desktop, and immediately switching to the `MS_BIND` hot-mount inner loop. All storage boundaries and tools anchor to [`PaeoniaOS/builder`][builder], [Storage & `super` Orchestration](/guide/storage-and-partitions), [MS_BIND Hot-Mount Debugging](/guide/hotbind-iteration), and [Negative Results Ledger](/reference/negative-results).

## 1. Metadata & Stage Specification

::: info Stage 2A Specification
- **Engineering Stage**: `Stage 2A` (EROFS packing, `super` LP orchestration, local BYOF pruning, first desktop boot, and `MS_BIND` inner loop).
- **Applicable Targets**: Type 1 Android GKI 6.x dynamic-partition ports and Type 2 native overlays assembling `super` or read-only EROFS system partitions.
- **Prerequisites**: [Ch.00: Recon & Anti-Brick](/porting/recon-and-baseline), [Ch.01: Kernel & KMI Lock](/porting/kernel-and-abi), and [Ch.02: UART-Less Logs & Stage-1 Bring-Up](/porting/early-bringup-stage1).
- **Required Deliverables**: Verified EROFS partition images passing `xattr` `X1..X4` closure, `lpmake` `super.img` checked by `lpdump`, pruned local rootfs manifest, live `SceneBoard` boot, and validated `MS_BIND` single-file hot-swap.
- **Objective Acceptance**: `fsck.erofs` & `dump.erofs` confirming intact `security.selinux` xattrs, `lpdump` group capacity within ceiling, `hdc shell hidumper -s 401` + `param get bootevent.boot.completed` + `ps -ef` confirming core services online, and verified `MS_BIND` service restart.
:::

## 2. Architecture, Mechanism & Diagrams

### Dynamic `super`, `dm-linear`, Unified EROFS Packing & `xattr` Closure (`X1..X4`)

Route B BYOF donor assembly MUST execute strictly inside host-local `$PAEONIA_WORK_DIR` outside every Git repository so public repositories remain at zero bytes of proprietary binaries (`NR-09`). When packing logical partitions into dynamic `super`, porters MUST satisfy four storage invariants:

1. **Dual capacity verification (`super` physical ceiling & LP group ceiling)**: `lpmake` enforces both total physical `super` bytes and the per-slot logical partition (`group`) size ceiling. Place the largest and most frequently adjusted `system` partition at the **tail** of the logical group so incremental size changes minimize offset displacement across sibling partitions (`vendor`, `sys_prod`, `chip_prod`, `odm`). Never overflow large auxiliary container images into unrelated small physical partitions; keep them under `/data` and loop-mount on demand.
2. **Single-profile multi-worker EROFS compression**: Pack all read-only logical partitions with one unified multi-worker profile (`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`), staged on NVMe rather than `/tmp` or `/dev/shm`. Do NOT blindly enable `-Ededupe` on compatibility-sensitive targets; tune cluster sizing for small high-frequency metadata blocks as needed. Note that EROFS superblock feature bits alone do NOT prove payload data is compressed — always inspect actual extent layout via `dump.erofs`.
3. **Mandatory `xattr` closure gate (`X1..X4`)**: Unprivileged host `tar` extraction or plain file copies silently strip `security.selinux` extended attributes, causing batch `EACCES` rejections immediately after `/bin/init` starts. Enforce four sequential checks:
   - **`X1` (Extraction preservation)**: Preserve `security.selinux` and POSIX capabilities during local donor extraction, or pair every extracted tree with explicit `file_contexts` and `fs_config`.
   - **`X2` (Pack-time binding)**: Pass deterministic `--file-contexts` and `--fs-config-file` inputs to `mkfs.erofs` so every inode receives a verified SELinux label at image build time.
   - **`X3` (Image readback audit)**: Inspect generated `.img` files offline with `fsck.erofs --extract=no` and `dump.erofs` to confirm non-empty `security.selinux` xattrs on `/bin/init`, `/system/bin/*`, `/vendor/lib64/*`, and `/etc/*`.
   - **`X4` (Runtime label check)**: Confirm mounted EROFS paths on-device expose identical `security.selinux` labels (`ls -Z`) rather than `unlabeled`.
4. **Native F2FS `/data` with HMFS ioctl & `fscrypt` consistency**: Preserve native F2FS on `userdata` (`/data`) backed by the kernel HMFS ioctl compatibility layer ([Ch.01](/porting/kernel-and-abi)). On first mount, verify `fscrypt` policy version and encryption metadata alignment before launching user-data daemons.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch03-super-erofs-xattr-light.svg" alt="Local BYOF assembly pipeline through unified EROFS packing, X1 to X4 xattr closure, lpmake super layout, dm-linear mount, and MS_BIND hot overlay" class="vp-diagram-light" />
  <img src="/porting/ch03-super-erofs-xattr-dark.svg" alt="Local BYOF assembly pipeline through unified EROFS packing, X1 to X4 xattr closure, lpmake super layout, dm-linear mount, and MS_BIND hot overlay" class="vp-diagram-dark" />
</div>

### Donor Pruning & First-Boot Service Dependency Chain

Unmodified donor partitions contain vendor bloatware and non-target SoC libraries that waste `super` headroom and trigger continuous crash loops during bring-up. Prune unused preinstalled bundles and foreign-SoC proprietary libraries locally before packing, then diagnose first boot strictly along the physical service dependency chain so downstream failures are never misread as root causes:

1. **`/bin/init` & SELinux adapter**: OpenHarmony `init` terminating with `exit 127` (`0x7f`) commonly indicates that the SELinux adapter invoked `_exit(0x7f)` upon domain-transition or policy failure — NOT a missing binary or `execve` `ENOENT`.
2. **`samgr` + `hilog` (`hilogd`)**: `init` pre-creates the `hilog` server socket. When logs fail to appear, verify four items independently: socket directory permissions (`/dev/unix/socket` MUST be `0755`, `NR-05`), directory and socket ownership, server `bind()` return code, and exact socket-name parity between server and clients.
3. **`storage_daemon` / `fscrypt`**: Mounts `/data` and unlocks per-user encryption keys and directories (`el1`/`el2`) required by package and account databases.
4. **`bms` (Bundle Manager Service) & code-signing boundary**: When bundle installation fails with code-signature or `fs-verity` errors, audit the `/dev/xpm` and `/dev/code_sign` verification path independently of `HUKS`. **HAP signature verification does NOT traverse `HUKS`**; do NOT misattribute a stalled `bms` or missing desktop to `HUKS` log noise.
5. **`accountmgr` (User 100) -> `foundation` -> `SceneBoard`**: `accountmgr` creates and initializes User `100` databases, enabling `foundation` to launch `SceneBoard` and present the desktop shell.

For crash forensics, always inspect the **head** of `faultloggerd` `cppcrash` JSON files where the active call stack resides; the summary tail only enumerates open file descriptors. Correlate persistent `hilog` archives with three-segment boot timestamps to bound reboot windows accurately.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch03-firstboot-service-chain-light.svg" alt="First-boot service dependency ladder from init through samgr, hilog, fscrypt, bms/xpm, accountmgr User 100, to SceneBoard with per-node triage rules" class="vp-diagram-light" />
  <img src="/porting/ch03-firstboot-service-chain-dark.svg" alt="First-boot service dependency ladder from init through samgr, hilog, fscrypt, bms/xpm, accountmgr User 100, to SceneBoard with per-node triage rules" class="vp-diagram-dark" />
</div>

### Immediate Transition to the `MS_BIND` Hot-Mount Inner Loop

Repacking and flashing a multi-gigabyte `super.img` for single-library or `.para` iterations consumes over ten minutes per cycle and wears UFS flash needlessly. As soon as Stage 2A establishes a stable `hdc` or USB debug channel, switch immediately to [`hotbind_test_harness.sh`][hotbind-doc] from [`PaeoniaOS/builder`][builder]. Placing revised `.so`, `.cfg`, or `.para` files under `/data/local/...` and bind-mounting them onto read-only EROFS targets inside the `PID1` mount namespace compresses each edit-test cycle to `2-5` minutes. Because `MS_BIND` overlays live in RAM only, fold every verified edit back into EROFS and run a clean cold boot before closing any milestone.

## 3. Inputs & Outputs Contract

| Artifact / Node | Direction | Exact Path or Tool | Contract Rule |
| :--- | :--- | :--- | :--- |
| Local BYOF stage | Input (Host) | `$PAEONIA_WORK_DIR/rootfs/` | Outside Git (`NR-09`) |
| EROFS images | Output (Host) | `$PAEONIA_WORK_DIR/out/*.erofs` | `X1..X4` xattrs intact |
| Dynamic `super` | Output (Host) | `$PAEONIA_WORK_DIR/out/super.img` | `system` at group tail |
| Mapper devices | Runtime | `/dev/block/mapper/*_b` | `dm-linear` RO EROFS |
| Userdata mount | Runtime | `/data` (native F2FS) | HMFS ioctl + `fscrypt` |
| Crash records | Output (Dev) | `/data/log/faultlog/faultlogger/` | Read `cppcrash` head |
| Hot-mount tool | Tool (Host) | `harness/hotbind_test_harness.sh` | RAM overlay + SHA-256 |

## 4. Reproducible Procedure

### Step 1: Prune Local Rootfs & Pack EROFS With `X1..X4` Closure

Stage all donor or Route A root trees on NVMe inside `$PAEONIA_WORK_DIR` (outside Git). Remove unused OEM bloatware and foreign-SoC binaries, then pack each logical partition with the unified 16-worker EROFS profile and run `X3` offline readback checks:

```bash
# Pack system_b (and repeat for vendor_b, sys_prod_b, chip_prod_b, odm_b)
mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id \
  -zlz4hc,level=12:zstd,level=9 -Eztailpacking \
  --file-contexts="$PAEONIA_WORK_DIR/meta/file_contexts" \
  --fs-config-file="$PAEONIA_WORK_DIR/meta/system_fs_config.txt" \
  "$PAEONIA_WORK_DIR/out/system_b.img" \
  "$PAEONIA_WORK_DIR/rootfs/system"

# X3 offline audit: integrity, actual extent layout, and security.selinux xattr
fsck.erofs --extract=no "$PAEONIA_WORK_DIR/out/system_b.img"
dump.erofs --path=/bin/init "$PAEONIA_WORK_DIR/out/system_b.img"
```

Verify `dump.erofs` prints a valid `security.selinux` attribute and real compressed extents (do not infer compression solely from superblock feature flags).

### Step 2: Assemble `super.img` With `lpmake` & Flash Under `NR-10`

Inspect stock LP geometry (`lpdump`), confirm both physical `super` bytes and the target logical group ceiling, and list `system_b` last in `lpmake`:

```bash
lpdump "$PAEONIA_WORK_DIR/stock/super.img" > "$PAEONIA_WORK_DIR/meta/stock-lpdump.txt"

# Example lpmake layout placing system_b at the tail of the logical group
lpmake --metadata-size 65536 --super-name super --metadata-slots 3 \
  --device "super:$SUPER_BYTES" \
  --group "hmos_dynamic_partitions_b:$GROUP_CAP_BYTES" \
  --partition "vendor_b:readonly:$VENDOR_BYTES:hmos_dynamic_partitions_b" \
  --image "vendor_b=$PAEONIA_WORK_DIR/out/vendor_b.img" \
  --partition "sys_prod_b:readonly:$SYS_PROD_BYTES:hmos_dynamic_partitions_b" \
  --image "sys_prod_b=$PAEONIA_WORK_DIR/out/sys_prod_b.img" \
  --partition "chip_prod_b:readonly:$CHIP_PROD_BYTES:hmos_dynamic_partitions_b" \
  --image "chip_prod_b=$PAEONIA_WORK_DIR/out/chip_prod_b.img" \
  --partition "system_b:readonly:$SYSTEM_BYTES:hmos_dynamic_partitions_b" \
  --image "system_b=$PAEONIA_WORK_DIR/out/system_b.img" \
  --sparse --output "$PAEONIA_WORK_DIR/out/super.img"

lpdump "$PAEONIA_WORK_DIR/out/super.img"
```

Flash target-slot small partitions first, `super` last, then run `fastboot reboot bootloader` and verify `fastboot getvar product` twice before `set_active` ([Flashing & Anti-Brick Guide](/ops/), `NR-10`).

### Step 3: Walk the First-Boot Chain & Switch to `MS_BIND`

Once booted, verify `X4` runtime labels, inspect service health in dependency order, and transition iterative fixes onto `MS_BIND`:

```bash
# X4 on-device xattr check & core service dependency audit
hdc shell ls -Z /bin/init /vendor/lib64
hdc shell hidumper -s 401
hdc shell param get bootevent.boot.completed
hdc shell ps -ef | grep -E 'samgr|hilogd|storage_daemon|bundle|accountmgr|foundation|sceneboard'

# Switch to MS_BIND hot-mount inner loop for rapid single-file iteration
sh harness/hotbind_test_harness.sh --apply \
  --local "$PAEONIA_WORK_DIR/out/libtarget.z.so" \
  --target /vendor/lib64/libtarget.z.so \
  --service foundation --keep-screen
```

## 5. Objective Verification & Acceptance

Run both host packaging gates and on-device service readiness checks:

```bash
# 1. Host EROFS & super LP verification
fsck.erofs --extract=no "$PAEONIA_WORK_DIR/out/system_b.img"
dump.erofs --path=/bin/init "$PAEONIA_WORK_DIR/out/system_b.img" | grep -E 'selinux|Compressed'
lpdump "$PAEONIA_WORK_DIR/out/super.img"

# 2. Device first-boot & MS_BIND verification
hdc shell hidumper -s 401
hdc shell param get bootevent.boot.completed
hdc shell ps -ef | grep -E 'samgr|hilogd|bms|accountmgr|foundation|sceneboard'
sh harness/hotbind_test_harness.sh --status \
  --target /vendor/lib64/libtarget.z.so --keep-screen
```

Stage 2A acceptance requires all four objective signals:

1. `fsck.erofs --extract=no` exits `0`, `dump.erofs` confirms intact `security.selinux` xattrs (`X3`), and on-device `ls -Z` matches (`X4`).
2. `lpdump` confirms total partition allocation and logical group usage stay strictly within `super` physical and LP group ceilings.
3. `hdc shell hidumper -s 401`, `bootevent.boot.completed`, and `ps -ef` confirm `samgr`, `hilogd`, `storage_daemon`, `bms`, `accountmgr` (User 100), `foundation`, and `SceneBoard` are online.
4. `hotbind_test_harness.sh --apply` plus `--status` confirms SHA-256 parity and clean targeted service restart.

::: warning Superficial Checks That MUST NOT Count as Stage 2A Acceptance
- Inferring EROFS compression or label integrity from `mkfs.erofs` exit code or superblock flags without `dump.erofs` extent and `security.selinux` verification MUST NOT count as pass.
- Reading only the open-FD summary tail of a `cppcrash` file instead of the head call stack MUST NOT be used to close a service crash.
- Closing Stage 2A solely on RAM-only `MS_BIND` mounts without repacking verified changes into EROFS and passing a clean cold boot MUST NOT count as milestone sign-off.
:::

## 6. Failure Modes & Negative Results

| Symptom | Log Signature | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| Batch boot `EACCES` | `unlabeled` / `avc: denied` | Unprivileged unpack lost xattr | Enforce `X1..X4` (`--file-contexts`) |
| `init` exits `127` | Exit status `127` (`0x7f`) | SELinux adapter `_exit(0x7f)` | Fix policy/domain; see [`NR-05`][nr] |
| `bms` / desktop stall | `code_sign` fail; noisy `HUKS` log | Blamed `HUKS` (HAP skips `HUKS`) | Audit `/dev/xpm` & `/dev/code_sign` |
| `lpmake` group error | `not enough space in group` | LP group cap < physical `super` | Check `lpdump`; place `system` last |
| Old slot boots back | Unchanged rootfs after flashing | Skipped reboot barrier before slot | Flash `super` last ([`NR-10`][nr]) |

## 7. Silicon Delta & Compliance Boundary

### Per-Silicon Stage 2A Storage & First-Boot Delta

| Silicon Family | `super` & Storage Layout | First-Boot & Pruning Notes |
| :--- | :--- | :--- |
| XRING O1 | A/B dynamic `super` + native F2FS | Prune non-target blobs; verify HMFS ioctl |
| Qualcomm | A/B dynamic `super` + QCOM F2FS | Preserve `odm`/calibration `ro,norecovery` |
| MediaTek | A/B dynamic `super` / TV EROFS | Align `lpmake` group cap with MTK `vbmeta` |
| HiSilicon Kirin | Native HMOS partition topology | Reuse native `fscrypt`/HMFS; prune overlay |

### Compliance & Next Step

- **Zero proprietary binaries (`NR-09`)**: Donor extractions, `file_contexts` captures, packed `.erofs` images, and `super.img` MUST stay strictly inside host-local `$PAEONIA_WORK_DIR` outside Git.
- **License isolation (`NR-02`)**: Keep `Apache-2.0` builder/harness scripts in [`PaeoniaOS/builder`][builder] and `<vendor>-<soc>-bsp`; never mix `GPL-2.0-only` kernel code into userland repos.
- **Next Chapter**: Proceed to [Ch.04: Display VDI & Graphics Stack](/porting/display-and-graphics) to bring up Atomic KMS `composer_vdi` / `buffer_vdi` and open-source Mesa + ANGLE hardware rendering.

[builder]: https://github.com/PaeoniaOS/builder
[hotbind-doc]: /guide/hotbind-iteration
[nr]: /reference/negative-results
