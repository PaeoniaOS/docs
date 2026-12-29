# Open-Silicon K / U / F Replacement Tracks

**Route B (Local BYOF)** brings up hardware using read-only firmware already on an unlocked device. In parallel, PaeoniaOS replaces closed-source kernel modules, userspace HALs, and plaintext firmware tooling with OS-neutral open-source code split into three tracks: **K (Kernel)**, **U (Userspace)**, and **F (Firmware)**.

Using Xiaomi `XRING O1` (`dijun` / `violin`) as the reference silicon, `@Hi-Jiajun` publishes these tracks across 6 public companion repositories (K/U/F, DeviceTree, `mt6639-wifi7-dijun`, and `OmniSU`) with zero vendor binaries and strict license separation.

## Three-Track Layout and Repository Boundaries

| Track / Layer | Public Repository | License | Scope & Boundary |
| :--- | :--- | :--- | :--- |
| K-Track (Kernel Modules) | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | OS-neutral Linux 6.18 pure-source driver modules, 15 SHA-256-provenanced sibling recovered modules (oversized vendor UFS hex arrays stripped), zero-KMI-drift `6.18.32-4k` / `6.18.67-4k` LTS patch stacks, and 4-layer offline verification (`Normal`/`ASan`/`TSan`/`Fortify3`, incl. `dp_link_status_618`, `r8r8_lane_e`, `wave_h1b_hw_native`, native KUnit, `_Static_assert` ABI checks, and 4-core SMP QEMU). |
| U-Track (Userspace Drivers) | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `Apache-2.0 OR MIT` (`modem-gpl2/` isolated `GPL-2.0-only`) | OS-neutral userspace drivers and daemons (`open-batterysecret`, `vpu-stateless`, `npu-nnrt`, `npu-timvx-aot`, `camera-cdi`) plus IPC/socket-isolated `modem-gpl2/` binaries (`OpenMIPC`, `OpenThinMD`, `OpenSpeechCCCI`, `xring-wfc-xcap-ctl`). Zero vendor `.so` binaries and 0 bytes of OEM cryptographic keys. |
| F-Track (Open Firmware Tooling) | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | Pure-source firmware safety validators, wire-format parsers, and coprocessor plugin frameworks (`F-1` `cirrus-csdsp`, `F-2` `vdsp-xrp`, `F-3` `isp-overlay`). Zero proprietary binaries, zero DSP instruction dumps, and no effort against Tier 4-5 signed/encrypted firmware. |
| DeviceTree Baseline (`DT`) | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only` (`MIT` tools) | Single source for pure-text Linux DeviceTree (`base.dts` + 8 `dtbo/*.dts`), `dt-bindings/xring/`, KMI `.symvers`, and custom 6.18 stacks across 5 branches (no DeviceTree copy inside K-track). |
| PaeoniaOS Consumers | [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp), [`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel), [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) | `Apache-2.0` (`bsp`) / `GPL-2.0-only` (`kernel`, `ohos-kernel-drivers`) | Consumes `K/U/F` components behind OpenHarmony VDI/HDI and Sidecar IPC traits (`common/npu-bridge/`, `common/vpu-bridge/`, `common/audio-bt-dac/`, `common/camera-daemon/`, pairing with U-track [`npu-nnrt/`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers/tree/main/npu-nnrt) and [`npu-timvx-aot/`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers/tree/main/npu-timvx-aot)), paired with shared OHOS kernel drivers (`accesstokenid`, `ashmem`, `ion-compat`, multi-LTS Kconfig) and OS kernel overlays. |

::: tip Companion Wireless Research (`Hi-Jiajun/mt6639-wifi7-dijun`)
Cross-device `MT6639` Wi-Fi 7 / 6GHz `320MHz` EHT hotspot and LE Audio work across `dijun`, `violin`, and `jinghu` lives in [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) (`GPL-3.0`), keeping `PaeoniaOS-Devices/xiaomi-xring-o1-bsp` pure `Apache-2.0` while allowing Apache-2.0 HAL wrappers.
:::

## K-Track: Kernel Modules & Offline KUnit/ABI Gates

`Hi-Jiajun/xiaomi-xring-o1-kernel-modules` keeps silicon C drivers separate from OS userland and DeviceTree files:

- DeviceTree sources stay exclusively in `Hi-Jiajun/xiaomi-dijun-devicetree`. K-track holds C driver subsystems (`xring-modules/`, `xiaomi-modules/`, `graphics/dpu_hw/`, `platform/O1/`, `xring-uapi/`) and 15 SHA-256-verified sibling recovered modules.
- Zero-KMI-drift `6.18.32-4k` and `6.18.67-4k` LTS patch stacks cover BBML2/BBML3 silicon-errata allowlists, `rodata=noalias`, container KABI compatibility, `O1_Xhee2KVM`, pure-memory `rust_binder.ko`, `CONFIG_SND_VERBOSE_PROCFS`, and `mt6639-r2/` netns/coex/unload fixes.
- Offline verification runs across four layers (`L1-L3` + KUnit):
  - L1 host suites run under Normal, `ASan+UBSan+LSan`, `TSan`, and `-D_FORTIFY_SOURCE=3`, paired with native Linux KUnit (`tests/kunit/xring_o1_kunit_suite.c`).
  - L2 `_Static_assert` struct checks pair with `PaeoniaOS/gki-sdk` (`gki-abi-gate`, `gki-kcfi-ko-gate`).
  - L3 replays golden protocol vectors and runs 4-core SMP QEMU `6.18.32-4k` stress tests alongside Linux 7.x readiness audits (`scripts/audit_k7_readiness.py`).

## U-Track: Userspace Drivers & `modem-gpl2/` IPC Isolation

`Hi-Jiajun/xiaomi-xring-o1-user-drivers` targets both mainline Linux (`glibc` / `musl`) and OpenHarmony / HarmonyOS (`aarch64-linux-ohos` musl PIE), with zero vendor cryptographic keys or session seeds:

| Subsystem | License | Design & Security Boundary |
| :--- | :--- | :--- |
| `open-batterysecret/` (`U-1`) | `Apache-2.0` | Pure C11 event-driven charging authentication and USB-PD PPS daemon (`NETLINK_KOBJECT_UEVENT` + `poll(-1)`, zero periodic polling, 0 bytes of OEM HMAC keys). |
| `vpu-stateless/` (`U-3a/U-3b`) | `Apache-2.0 OR MIT` | `libxring_vpu_vcmd` + `xring-vpu-vcmd-ctl`: VCMD v1.5.0 encoder/parser, dual-layer `vc9000d_pp0` 32-reg codec, `VC8000E` BT.709/BT.2020 VUI, fixed-point HRD/VBV rate control (`xring_vpu_rc`), and Fail-Closed `hw_build_id` poison guard. |
| `npu-nnrt/` (`U-3b`) | `Apache-2.0 OR MIT` | VIP9000 NanoQI MP6 (`10 MiB` VIP-SRAM, `252 KiB` OCM) `hpc` LP64 UAPI, Fail-Closed `VPMN` validator/synthesizer (`XCRC` tamper guard), zero-copy DMA-BUF queue with idle power release, and OpenHarmony `NNRT HDI v2.1` C adapter (`203+9` ops). |
| `npu-timvx-aot/` (`U-3b`) | `Apache-2.0 OR MIT` | Dual-ABI zero-`ioctl` offline AOT sandbox (`Landlock LSM` + 97-instruction stacked `seccomp-BPF` + atomic `.sha256` sidecar wrapping inner Bionic `xring-timvx-aotc`) plus C++14 TIM-VX adapter (`ImportDmaBufTensor()`). |
| `camera-cdi/` (`U-4b`) | `Apache-2.0 OR MIT` | `libxrisp_cdi` / `xrisp-raw-ctl` RAW10/14-bit exploration tool (`TOPIC_PPM` RPC) running alongside without replacing the stock camera service. |
| `modem-gpl2/` (`U-4a/U-4c`) | `GPL-2.0-only` | Process-level IPC isolation: standalone `OpenMIPC`, `OpenThinMD`, `OpenSpeechCCCI`, and `xring-wfc-xcap-ctl` binaries communicating only over Unix sockets / IPC (`Apache-2.0` targets never include headers from or link against `modem-gpl2/`). |

Every `Apache-2.0` and `GPL-2.0-only` target enforces dual-pass deterministic cross-builds (`Clean R1 == R2`), `TEXTREL=0`, `FULL RELRO`, `BIND_NOW`, `BTI+PAC`, `fchmod=0`, `chmod=0`, and header-leakage checks via `scripts/check_repo_hygiene.py`.

## F-Track: Zero-Blob Firmware Tooling (`F-1` / `F-2` / `F-3`)

`Hi-Jiajun/xiaomi-xring-o1-firmware` (`Apache-2.0 OR MIT`) commits zero vendor binaries — plaintext Tier 1/3 firmware files, DSP instruction dumps, and OEM LUT/waveform tables are all excluded from Git. Devices retain stock read-only firmware bases while F-track supplies fail-closed validators and overlay generators:

- `F-1` (`cirrus-csdsp/`): pure C11 zero-`libm` `libxring_csdsp` and `xring-csdsp-ctl` parsing `WMFW` v1/v2/v3 and `WMDR` v1/v2 wire formats. Enforces fail-closed limits: `VBST <= 64%` (`<= 7040 mV`), `<= 0.0 dB` master/EQ gain, speaker thermal/RMS/DC-resistance bounds, and `CS40L26A` LRA excursion, duty-cycle, F0, and DC-offset checks.
- `F-2` (`vdsp-xrp/`): `libxring_vdsp_xrp`, `xring-vdsp-ctl`, and freestanding plugin templates (`op_id >= 0x80000000` to avoid OEM collisions) for 8x8 Tile `64x64x64` Square 3D LUT / `.cube` conversion. Enforces ELF32/ELF64 `W^X`, MMIO, and VDSP IOVA guards (blocking `0xE9000000..0xE9FFFFFF` and stock SRAM/SROM/COMM/MDR/DTS reserves), `"XVDP"` CRC-32 manifests, finite `[0.0, 1.0]` LUT bounds, and 16-byte VirtIO-RPMSG + `"XRPM"` 64-slot sliding-window anti-replay framing.
- `F-3` (`isp-overlay/`): `libxring_isp_ovl` and `xring-isp-ovl-ctl` generating CRC-32 + SHA-256 verified `"XISO"` v1 (`384 B`) overlays and `V1_7::SetColorCube` `786,432 B` RGB24 tables. Checks finite photometric limits, 3x3 CCM row sums `[0.25, 2.00]` and determinants `[0.10, 4.00]`, monotonic `[0, 1]` 1D tone curves, RFC 3629 UTF-8 watermark filtering (blocking C0/C1/BiDi overrides), plus an isolated Cortex-R82 `ELFCLASS64` / `248 B` `.resource_table` static auditor (`< 0x85C00000` `rproc-boot-da`, `W^X`, zero `XRING_CONT`).
- Tier 4-5 signed or encrypted firmware (`XRING_CONT`, encrypted MiTEE `.ta` applets, production `npu.img`, T800 baseband, MT6639 wireless, UWB, NFC, touch) stays untouched and read-only on the device.

## Offline Host Verification

Run each clone in its own subshell `(cd ...)` from a shared parent directory so working trees do not nest.

### Host Quick Tests (No OHOS SDK Required)

```bash
# K-Track: symlinks, hygiene, DCO, and CI offline mode (--l1-only: L1 host safety/unit tests + L2 static assertions + L3 offline golden replay; no kernel tree required)
git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules.git
(cd xiaomi-xring-o1-kernel-modules && python3 -B scripts/run_l1_l2_l3_gates.py --l1-only --out-dir .build_tmp/gate-out)

# U-Track: hygiene gate + host quick tests (no external OHOS SDK required)
git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers.git
(cd xiaomi-xring-o1-user-drivers && python3 scripts/check_repo_hygiene.py --root . && make host test-obs test-npu test-timvx-aot)

# F-Track: hygiene self-test + host unit tests (no external OHOS SDK required)
git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware.git
(cd xiaomi-xring-o1-firmware && make hygiene-selftest && make host test)
```

### Cross-Architecture `make verify` (Requires Local OHOS Sysroot & LLVM Builtins)

Full `make verify` also builds and audits `aarch64-linux-ohos` musl PIE binaries and requires a local OpenHarmony sysroot (`aarch64-linux-ohos`) plus LLVM builtins:

```bash
# U-Track: 6-mode host L1 verification plus L2/L3 verification for open-batterysecret
(cd xiaomi-xring-o1-user-drivers && make verify)

# F-Track: F-1 + F-2 + F-3 L1-L3 cross-arch safety & deterministic fuzz gates
(cd xiaomi-xring-o1-firmware && make verify)
```
