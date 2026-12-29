# Device Porting Guide (Stage 0 to Stage 4)

Engineering stages for porting **HarmonyOS & OpenHarmony** onto ARM64 A/B dynamic-partition (`super`) devices as well as non-A/B laptops and SBCs, aligned with [`DEVICE-GUIDELINES.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.md).

::: info Prerequisites
- Plan `super` logical partitions and physical boot partitions first; see [Storage Layout & `super` Orchestration](/guide/storage-and-partitions).
- Verify that `persist`, `modem_*`, `nvram`, `nvdata`, `nvcfg`, `protect1`, and `protect2` (where present) mount `ro,norecovery` before userland starts.
- Keep OLED panels at `BRI=0` with panel power off during unattended screen-off test runs, and enable thermal current limiting or `80%` charge bypass where supported.
:::

## Workspace Bootstrap & `2+2` Repository Layout

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/porting-2plus2-light.svg" alt="PaeoniaOS 2+2 Porting Architecture and Workspace Workflow" class="vp-diagram-light" />
  <img src="/diagrams/porting-2plus2-dark.svg" alt="PaeoniaOS 2+2 Porting Architecture and Workspace Workflow" class="vp-diagram-dark" />
</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/porting-2plus2-light.svg" target="_blank" rel="noopener">Open Light SVG</a> | <a href="/diagrams/porting-2plus2-dark.svg" target="_blank" rel="noopener">Open Dark SVG</a></p>

Initialize a per-device workspace from [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) (or sync all public repos with `repo`):

```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git && cd PaeoniaOS
./paeonia init --device <vendor>/<codename> --dry-run
```

```bash
repo init -u https://github.com/PaeoniaOS/PaeoniaOS.git -b main -m manifests/default.xml
repo sync -j$(nproc)
```

Device adaptation under `PaeoniaOS-Devices` follows a `2+2` split across the active 9 chipsets and 13 confirmed devices (alongside the 22 active public repositories across `PaeoniaOS`, `PaeoniaOS-Devices`, and `Hi-Jiajun`): shared `<vendor>-<soc>-bsp` (`Apache-2.0`) and `<vendor>-<soc>-kernel` (`GPL-2.0-only`), plus per-device `<brand>-<codename>-overlay` (`Apache-2.0`) and permanent-private `<brand>-<codename>-firmware`. Qualcomm targets (`SM8850`, `SM8550`, `SM8250`, `SDM660`) also share `PaeoniaOS-Devices/qualcomm-common`.

## Stage 0: Early Bring-up (Solderless Logging & First-Stage PID1)

<StageBadge type="stage-0" />

Retail phones rarely expose UART test pads without hardware mods. Stage 0 sets up early crash logging and confirmed rollback before starting userland.

1. Back up active-slot `boot`, `init_boot`, `vendor_boot`, `dtbo`, and `vbmeta` images offline outside Git.
2. Instrument `init_boot` with `PaeoniaOS/core/early-bringup`:
   - Write early `/dev/kmsg` and PID1 checkpoints to a reserved `misc` ring-buffer offset (`misc+0x1000`). After a hard reboot or kernel panic, booting back to stock OS or fastboot recovers the last checkpoint.
   - Start `usb-udc-guard` early in PID1 to expose ConfigFS `USB ACM` (`/dev/ttyACM0`) alongside `hdc` for live logging without soldering UART wires.
   - On laptops and SBCs with Ethernet or UART (such as Huawei Qingyun L420x), use Ethernet SSH/SCP or serial UART as the primary Stage 0/1 debug transport.

::: warning Three Classic Custom-PID1 Pitfalls
1. Directory `umask`: run `chmod 0755 /dev` (and `/dev/unix/socket`) explicitly. If early `mkdir("/dev")` inherits `0700`, non-root OpenHarmony services fail on Unix sockets silently with `EACCES`.
2. Watchdog module ordering: treat `EEXIST` (module already loaded) as non-fatal when loading vendor `.ko` closures in PID1 and load hardware watchdog drivers promptly, or the SoC watchdog forces a fixed-uptime reset.
3. Mount conflicts with Android `first_stage_init`: do not keep AOSP `CHECKCALL(mount(...))` calls against already-mounted `/dev`, `/proc`, or `/sys`, where `EBUSY` causes an immediate abort.
:::

Stage 0 exit criterion: repeatable kernel + PID1 early log capture alongside verified rollback to stock OS.

## Stage 1: Minimal Boot (GKI 6.x ABI Alignment & Two-Stage `switch_root`)

<StageBadge type="stage-1" />

1. Lock down GKI 6.x kernel and vendor `.ko` compatibility with `PaeoniaOS/gki-sdk`. Linux 6.6 / 6.18 GKI kernels enforce `EXTENDED_MODVERSIONS` symbol CRCs, `KCFI`, exact `.gnu.linkonce.this_module` sizing, and zero ARM64 GOT (`311/312`) relocations. Run host gates before every kernel or out-of-tree `.ko` flash (see [GKI 6.x Verification SDK](/tools/gki-sdk)):
   ```bash
   # Verify zero symbol CRC drift across vendor_boot / vendor_dlkm .ko trees
   gki-abi-gate --our-symvers out/vmlinux.symvers --moddir vendor_boot=work/vendor_boot_mods --moddir vendor_dlkm=work/vendor_dlkm_mods

   # Verify zero ARM64 GOT (311/312) relocations and exact .this_module size
   gki-kcfi-ko-gate --dir out/kmod --expect-this-module-size 0x680

   # Compare kernel BTF struct layouts and function prototypes against stock Image
   gki-btf-diff --a work/Image.stock --b out/vmlinux
   ```
2. Pull shared OpenHarmony kernel drivers (`accesstokenid`, `ashmem`, `ion-compat`) and versioned LTS Kconfig fragments (`5.10`/`6.6`/`6.12`/`6.18`) from [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) rather than maintaining diverging per-SoC copies.
3. Bring up the OpenHarmony two-stage init chain:
   - First stage (`init_early` / `stage1-init`) mounts `/proc`, `/sys`, `/dev`, parses `super` LP metadata to create `dm-linear` devices, loads early `.ko` closures in topological order (`gki-module-inventory`), mounts the OpenHarmony rootfs on `/usr`, and processes `fstab.required`.
   - `switch_root /usr /bin/init --second-stage` enters OpenHarmony Musl userland, mounts `/system`, `/vendor`, `/sys_prod`, `/chip_prod`, and `/data`, and starts `samgr`, `hilogd`, `hdf_devmgr`, and `hdcd`.
   - Audit `init.cfg` and `fstab` so no OEM recovery or factory-reset trigger wipes or unmounts `system` or `userdata`.

Stage 1 exit criterion: stable USB `hdc shell` (or Ethernet `hdc`) login, readable `hilog`, clean GKI ABI gates, and critical modem/calibration partitions verified `ro,norecovery`.

## Stage 2: Graphical Bring-up (DRM/KMS VDI, Input & Open-Source Mesa)

<StageBadge type="stage-2" />

1. Implement `composer_vdi` over Linux **DRM/KMS Atomic Modesetting** (`/dev/dri/card0`): enumerate connectors, CRTCs, and DPU planes, map compositor layers to hardware planes, and wire `vsync` + `present_fence`. Implement `buffer_vdi` over **`DMA-BUF` Heaps** (`/dev/dma_heap/system` or SoC heaps) with stride alignment, pixel format translation (`RGBA8888`, `RGBX8888`, `NV12`, `P010`), and cross-process FD permissions.
2. Bring up rendering on open-source Mesa first using [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) (`wsi-ohos/` + Vulkan ICD templates) before touching proprietary GPU drivers:
   - Arm Mali / Immortalis (Valhall / 5th Gen): Mesa `PanVK` / `Panfrost`.
   - Qualcomm Adreno: Mesa `Turnip` (Vulkan) + `Zink`, or `Freedreno` (`FD5xx`).
   - Imagination PowerVR (e.g. Apple A9): experimental Mesa `pvr` + `Zink`.
   - x86_64 / PC / VirtIO: Mesa `RADV`, `ANV`, `Iris`, `Venus`, or software `llvmpipe`.
3. Wire `/dev/input/event*` nodes (`ABS_MT_POSITION_{X,Y}` ranges or laptop keyboard/touchpad), physical DPI, and `multimodalinput`. As a hardware reference, `xiaomi/jinghu` (Xiaomi Pad 7 Ultra) boots Slot-A standalone to a `3200x2136@120Hz` SceneBoard desktop with `120Hz` Goodix GT7997F THP touch and `hdcd` online.
4. Use [`hotbind_test_harness.sh`](/guide/hotbind-iteration) to test single VDI `.so` or daemon builds via `MS_BIND` instead of repacking multi-gigabyte `super` images on every compile.

Stage 2 exit criterion: native DRM/KMS display output, working touch or keyboard/touchpad input, basic networking, and Mesa or software rendering online.

## Stage 3: Hardware Adaptation (Isolated Sidecar, Dual-TLS GPU & Manifests)

<StageBadge type="stage-3" />

1. Run vendor Android libraries inside an isolated `Bionic Sidecar` (`PaeoniaOS/core/sidecar-runtime`) instead of mixing Bionic shared libraries into OpenHarmony's Musl rootfs. Mount `/vendor` `MS_RDONLY` and calibration/modem partitions `ro,norecovery`. Bridge hardware services over `SOCK_SEQPACKET` Unix sockets with `SO_PEERCRED` caller checks and `SCM_RIGHTS` zero-copy `DMA-BUF` FD passing:
   - VPU codec (`AVC`/`HEVC`/`VP9`/`AV1`) into OpenHarmony Codec HDI.
   - Multi-camera ISP daemon, frame/metadata transport, and NPU RPC bridge.
   - Audio routing (speaker/earpiece/BT/USB-DAC) and `HRil` <-> modem RIL adapter.
   - Each service sits behind an IPC/VDI boundary so native open-source drivers can replace it independently.
2. Where local vendor GPU libraries are present, load them via `PaeoniaOS/core/hybris-bridge`. ARM64 proprietary GPU libraries inline `mrs xN, tpidr_el0` assuming Bionic TCB offsets; `hybris-bridge` implements an in-process GPU cross-ABI bridge (`TPIDR_EL0` dual-TLS switching via static ARM64 `bti c` stubs in `.text` + `.data.rel.ro`, zero `TEXTREL`, PAC/BTI-safe) that swaps `TPIDR_EL0` to a paired Bionic TCB on entry and restores Musl `TPIDR_EL0` on return, falling back to Stage 2 Mesa when vendor GPU libraries are absent.
3. Register `devices/<vendor>/<codename>/` (`device.yaml`, `capabilities.json`, `tier0-preload.txt`, bilingual READMEs) in `PaeoniaOS/devices` per [Device Manifest Schema](/devices/manifest-schema) and run offline validation:
   ```bash
   paeonia-builder validate-device devices/xiaomi/dijun/device.yaml
   paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
   ```
   Sibling devices sharing an existing SoC reuse `PaeoniaOS-Devices/<vendor>-<soc>-{bsp,kernel}` (plus `qualcomm-common` for Qualcomm chips) via `profiles/<vendor>/<codename>/` or `<brand>-<codename>-overlay` with a distinct `dtbo_target` — for example `xiaomi/jinghu` and `xiaomi/violin` share `xiaomi-xring-o1-{bsp,kernel}`, and `huawei/bky-w20n` (Huawei MatePad Air 2024 (Soft Light Edition)) shares `hisilicon-charlotte-{bsp,kernel}`.

Stage 3 exit criterion: core hardware subsystems operational, `device.yaml` passing schema validation, and a clean zero-binary Git export passing public CI before graduation.

## Stage 4: Daily-Driver Hardening (`SELinux Enforcing` & Standby)

<StageBadge type="stage-4" />

1. Keep `neverallow == 0` across all incremental `.cil` policy deltas. Resolve AVC denials during Stage 3 (`Permissive`, `Enforcing=0`), verify `/data` security contexts, and switch to Day-0 `Enforcing=1` (`t=0.0s`, verified on Xiaomi 15S Pro `dijun` with zero actionable runtime AVC).
2. Replace polling loops in custom daemons with `epoll` / `netlink` / `uevent` listeners and freeze idle containers with `cgroup.freeze`, targeting `< 1% CPU` combined daemon load in deep sleep (`mem` or `s2idle`).
3. Keep hot code segments `>= 64 KiB` uncompressed (no hole padding) under the unified 16-worker EROFS profile via `PaeoniaOS/builder/fs-tools`, and verify repeated cold boots plus subsystem regressions.

Stage 4 exit criterion: `getenforce == Enforcing`, `neverallow == 0`, deep sleep power budget verified, and repeated cold-boot regressions green.
