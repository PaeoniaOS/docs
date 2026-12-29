# Boot Chain, Dynamic Partitions, Read-Only EROFS & F2FS Storage

On Android GKI 6.x A/B devices, PaeoniaOS keeps the stock bootloader untouched and bridges `super` dynamic partitions into OpenHarmony's two-stage `switch_root` initialization chain.

## Two-Stage `init_boot` to `switch_root` Pipeline

<ArchitectureDiagram diagram="boot-pipeline" />

### Stage-1 PID1 (`PaeoniaOS/core/early-bringup`)

`init_boot_{a,b}` carries the first-stage ramdisk and modular PID1 router (`stage1-init`), executing five steps in order:

1. Mount `/proc`, `/sys`, and `/dev`, then run `chmod 0755 /dev` (and socket directories) so non-root OpenHarmony services do not hit `EACCES` on Unix domain sockets.
2. Initialize a persistent ring buffer at a reserved offset in `misc` (`misc+0x1000`, leaving standard BCB untouched) to preserve `/dev/kmsg` and PID1 checkpoints across kernel panics or watchdog resets, and dispatch between normal `switch_root`, graphical recovery (`PaeoniaOS/recovery`), and off-mode charging (`rec_charger`). In parallel, start `usb-udc-guard` to bring up ConfigFS `USB ACM` (`/dev/ttyACM0`) and `hdc` for solderless live logs across early boot, recovery, and running-OS stages.
3. Parse AOSP LP metadata headers on the physical `super` block device and create `/dev/block/mapper/*` `dm-linear` targets for the active slot (`system_b`, `vendor_b`, `sys_prod_b`, `chip_prod_b`, `odm_b`, `*_dlkm_b`). When flashing over `fastboot`, check `getvar product` twice against `<codename>`, flash small physical partitions first, stream `super` last, immediately run `fastboot reboot-bootloader` to flush UFS writes, and verify `getvar product` twice again before `set_active` and `reboot`.
4. Load required early `.ko` modules from `vendor_boot` in topological dependency order, treating `EEXIST` as non-fatal so storage and watchdog drivers finish initializing.
5. Mount the OpenHarmony root filesystem onto the standard staging mountpoint `/usr`, apply `fstab.required`, verify critical modem and calibration partitions stay `ro,norecovery`, and hand off:
   ```text
   switch_root /usr /bin/init --second-stage
   ```

### Stage-2 OpenHarmony Init

`/bin/init --second-stage` takes over as PID1 inside Musl userland, mounts `/system`, `/vendor`, `/sys_prod`, `/chip_prod`, and `/data`, starts `samgr`, `hilogd`, `hdf_devmgr`, and `hdcd`, then brings up graphics and isolated Sidecar services.

## Unified 16-Worker Read-Only EROFS Profile (2026-12-19)

Read-only partitions (`system`, `vendor`, `sys_prod`, `chip_prod`, `odm`) use one packing profile; the old fast/release split and `-Ededupe` are retired:

```bash
mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking <out.img> <src_dir>
```

- `system_b` is capped at `4.0 GiB` (`4,294,967,296 B`); `super` requires at least `2200.0 MiB` free headroom (`MIN_SUPER_HEADROOM_MIB = 2200.0`).
- Per kernel `contpte.c:459` analysis, `--uncompressed-alignblks=16` padding was dropped while hot code segments `>= 64 KiB` remain uncompressed.
- Packed images are built on NVMe scratch storage (never `/tmp` or `/dev/shm`) and must pass dual-pass deterministic comparison (`R1 == R2`) plus `fsck.erofs`.

## Native F2FS `/data` and Kernel Compatibility

PaeoniaOS keeps the device's native Linux F2FS `/data` partition rather than reformatting to a proprietary filesystem. Within the `GPL-2.0-only` kernel layer, `patches/20-hmos/` adds lightweight `HMFS ioctl` compatibility (`0xf5xx`, matching `PaeoniaOS/builder/fs-tools/tools/hmfs_ioctl_compat.h`), while [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) provides the shared OpenHarmony kernel subsystems (`accesstokenid`, `ashmem`, `ion-compat`) and multi-LTS Kconfig fragments. Standard F2FS tooling, `fscrypt`, and recovery compatibility remain intact.
