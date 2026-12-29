---
title: Open-Silicon K/U/F Replacement Tracks
description: Cross-OS open-source Kernel (K), Userspace (U), and Firmware validator (F) replacement tracks isolating licenses and removing vendor binaries.
---

# Open-Silicon K/U/F Replacement Tracks

While Route B (Local BYOF) reuses read-only stock partitions on unlocked hardware, PaeoniaOS progressively replaces closed kernel modules, userland HALs, and plaintext firmware tools across three OS-neutral tracks (**K / U / F**). Input is standard hardware documentation and UAPI contracts; output is clean, license-isolated source packages consumed by downstream BSP and kernel repos. Signed or encrypted platform firmware (TEE TAs, modem, wireless) remains read-only on device and is never modified or redistributed.

## Track Topology & License Split

Reference silicon implementation is maintained as 6 public personal companion repositories outside the dual orgs:

| Track | Repository | License | Scope |
| :--- | :--- | :--- | :--- |
| Kernel (`K`) | [`xiaomi-xring-o1-kernel-modules`][kmods] | `GPL-2.0-only` | Linux 6.18 modules, LTS patches, KUnit |
| Userspace (`U`) | [`xiaomi-xring-o1-user-drivers`][umods] | `Apache-2.0` / `MIT` | VPU, NPU, battery, camera CDI ([note](#u-note)) |
| Firmware (`F`) | [`xiaomi-xring-o1-firmware`][fmods] | `Apache-2.0 OR MIT` | Zero-blob validators (`F-1`/`F-2`/`F-3`) |
| DeviceTree | [`xiaomi-dijun-devicetree`][dt] | `GPL-2.0-only` | Text `base.dts`, `dtbo/*.dts`, `.symvers` |
| Wireless | [`mt6639-wifi7-dijun`][mt6639] | `GPL-3.0` | Wi-Fi 7 & LE Audio research (isolated) |
| Policy | [`OmniSU`][omnisu] | `GPL-2.0` + `Apache-2.0` | Isolated `kmod/` & userspace proxy |

<a id="u-note"></a>

- **IPC license boundary**: Within the U-Track, `modem-gpl2/` (`OpenMIPC`, `OpenThinMD`, `OpenSpeechCCCI`) is licensed `GPL-2.0-only` and runs as separate IPC-only processes; `Apache-2.0` targets never include its headers or link against it.

## Track Responsibilities

### K-Track: Kernel Drivers & Offline ABI Gates

- Keeps DeviceTree strictly in the DT repository; K-Track holds pure C kernel modules, LTS zero-KMI-drift patches, and offline verification gates (host sanitizer suite, native KUnit, `_Static_assert` ABI checks, and `PaeoniaOS/gki-sdk` validation).

### U-Track: Cross-OS Userland Drivers

| Module | License | Scope |
| :--- | :--- | :--- |
| `open-batterysecret/` | `Apache-2.0` | Event-driven USB-PD PPS daemon (`poll`, zero HMAC keys) |
| `vpu-stateless/` | `Apache-2.0 OR MIT` | Stateless VCMD codec library & rate control |
| `npu-nnrt/` | `Apache-2.0 OR MIT` | LP64 NPU UAPI, fail-closed verifier & NNRT HDI |
| `npu-timvx-aot/` | `Apache-2.0 OR MIT` | Sandboxed AOT compiler wrapper (`Landlock` + `seccomp`) |
| `camera-cdi/` | `Apache-2.0 OR MIT` | Standalone RAW10/14-bit camera exploration tool |
| `modem-gpl2/` | `GPL-2.0-only` | Separate IPC-isolated modem daemons |

### F-Track: Zero-Blob Firmware Validators

Zero OEM firmware blobs or DSP instruction dumps enter Git. F-Track ships fail-closed wire validators and safe overlay generators:

- **`F-1` (`cirrus-csdsp/`)**: Pure C11 parser and safety limiter for speaker amp & LRA haptics firmware envelopes.
- **`F-2` (`vdsp-xrp/`)**: Fail-closed ELF/MMIO/IOVA bounds checker and 3D LUT tooling for VDSP plugins.
- **`F-3` (`isp-overlay/`)**: Checksummed ISP color-LUT / tone-curve validator and static `.resource_table` auditor.

## Host Offline Verification

Run each repository inside a sibling directory using subshells (no external OHOS SDK required for fast host gates):

```bash
git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules.git
(cd xiaomi-xring-o1-kernel-modules && python3 -B scripts/run_l1_l2_l3_gates.py --l1-only --out-dir .build_tmp/gate-out)

git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers.git
(cd xiaomi-xring-o1-user-drivers && python3 scripts/check_repo_hygiene.py --root . && make host test-obs test-npu test-timvx-aot)

git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware.git
(cd xiaomi-xring-o1-firmware && make hygiene-selftest && make host test)
```

Full cross-architecture `make verify` additionally builds and audits `aarch64-linux-ohos` PIE targets when a local OHOS sysroot and LLVM builtins are configured.

## Failure Isolation

| Symptom | First Check | Recovery Action |
| :--- | :--- | :--- |
| K-Track KMI mismatch | `gki-abi-gate` output | Rebase LTS patch against target `.symvers` |
| U-Track license gate fail | `check_repo_hygiene.py` | Remove any `modem-gpl2/` header include from `Apache-2.0` code |
| F-Track rejects overlay | Validator exit code & stderr | Fix out-of-range gain/LUT/MMIO bounds (fail-closed) |

[kmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules
[umods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers
[fmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware
[dt]: https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree
[mt6639]: https://github.com/Hi-Jiajun/mt6639-wifi7-dijun
[omnisu]: https://github.com/Hi-Jiajun/OmniSU
