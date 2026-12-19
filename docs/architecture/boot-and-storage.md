# Boot Chain, Dynamic Partitions, Read-Only EROFS & F2FS Storage

Running HarmonyOS & OpenHarmony on Android GKI 6.x A/B hardware requires bridging the device's stock bootloader and `super` dynamic partition layout into OpenHarmony's two-stage `switch_root` initialization chain without touching low-level boot firmware.

## 1. Two-Stage `init_boot` to `switch_root` Pipeline

<ArchitectureDiagram diagram="boot-pipeline" />

### Stage-1 PID1 (`PaeoniaOS/core/early-bringup`)

`init_boot_{a,b}` carries the first-stage ramdisk and modular PID1 router (`stage1-init`):

1. **Early Pseudo-Filesystems & Permissions**: Mounts `/proc`, `/sys`, and `/dev`, explicitly setting `chmod 0755 /dev` (and socket directories) so non-root OpenHarmony services never hit `EACCES` on Unix domain sockets.
2. **Solderless Early Diagnostics & Mode Routing**:
   - Initializes a persistent ring buffer at a reserved offset in `misc` (e.g., `misc+0x1000`, leaving standard BCB untouched) to capture `/dev/kmsg` and PID1 checkpoints across panics or watchdog resets, and routes between normal `switch_root`, graphical recovery (`PaeoniaOS/recovery`), and off-mode charging (`rec_charger`).
   - Starts `usb-udc-guard` to bring up ConfigFS `USB ACM` (`/dev/ttyACM0`) and `hdc` early without physical UART soldering; [`PaeoniaOS/uniodeck`](/tools/uniodeck) consumes early-boot, recovery, and running-OS channels under a single host daemon.
3. **Dynamic Partition Mapping (`super` / `liblp` / `dm-linear`)**:
   - Reads AOSP LP metadata headers from the physical `super` block device and creates `/dev/block/mapper/*` `dm-linear` targets for the active target slot (`system_b`, `vendor_b`, `sys_prod_b`, `chip_prod_b`, `odm_b`, `*_dlkm_b`). When updating via `fastboot`, verify `getvar product` twice (`dijun`), flash small physical partitions first, stream `super` last, then immediately force `fastboot reboot-bootloader` to flush UFS writes and re-verify `getvar product` twice before `set_active` and `reboot`.
4. **Early Kernel Module Closure**:
   - Loads required early `.ko` modules from `vendor_boot` in topological dependency order, treating `EEXIST` (already loaded) as non-fatal so watchdog and storage drivers always initialize.
5. **Staging Mount & `switch_root`**:
   - Mounts the OpenHarmony root filesystem onto `/usr` (OpenHarmony's standard staging mountpoint), applies `fstab.required`, verifies critical modem/calibration partitions remain `ro,norecovery`, and executes:
     ```text
     switch_root /usr /bin/init --second-stage
     ```

### Stage-2 OpenHarmony Init

Once `/bin/init --second-stage` takes over as PID1 inside Musl userland, it mounts `/system`, `/vendor`, `/sys_prod`, `/chip_prod`, and `/data`, brings up `samgr`, `hilogd`, `hdf_devmgr`, and `hdcd`, and triggers graphics and isolated Sidecar services.

## 2. Unified 16-Worker Read-Only EROFS Single Profile (2026-12-19)

Read-only system partitions (`system`, `vendor`, `sys_prod`, `chip_prod`, `odm`) use the unified single-tier EROFS packing command (dual fast/release profiles and `-Ededupe` retired):

```bash
mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking <out.img> <src_dir>
```

- **Capacity Guardrails**: `system_b` upper limit **`4.0 GiB`** (`4,294,967,296 B`); `super` minimum headroom **`2200.0 MiB`** (`MIN_SUPER_HEADROOM_MIB = 2200.0`).
- **Contiguous Hot Code & Zero-Hole Alignment**: Based on kernel `contpte.c:459` verification, `--uncompressed-alignblks=16` padding was removed while keeping hot code segments `>= 64 KiB` uncompressed.
- **Deterministic Offline Verification**: Every packed image passes dual-pass deterministic builds (`R1 == R2`) and full `fsck.erofs` verification on NVMe scratch storage (never `/tmp` or `/dev/shm`).

## 3. Native F2FS `/data` with Lightweight `HMFS ioctl` Compatibility

Instead of requiring destructive conversion of `/data` to a proprietary filesystem format, PaeoniaOS keeps the device's native Linux **F2FS** partition and adds a lightweight `HMFS ioctl` compatibility patch (`0xf5xx`, matching `PaeoniaOS/builder/fs-tools/tools/hmfs_ioctl_compat.h`) inside the `GPL-2.0-only` kernel patch stack (`patches/20-hmos/`). This preserves full native F2FS tooling, `fscrypt` support, and recovery compatibility.
