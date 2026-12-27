# Core Runtime Framework (`PaeoniaOS/core`)

[`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) (`Apache-2.0`) hosts the five cross-silicon runtime adaptation subsystems for HarmonyOS & OpenHarmony porting (PaeoniaOS is not a standalone OS) so IPC headers, trampoline pools, and early-bringup primitives stay synchronized in one place (including **`paeonia-bootanim`**: Option-C flat peony + SIL OFL 1.1 `Noto Sans Medium` SDF rebake, `10-bit Display-P3` negotiation, optional 1:1 `UOB1` container, and single-target `bootanimation` launcher).

## 1. Core Subsystems

| Directory | Role |
| :--- | :--- |
| [`early-bringup/`](https://github.com/PaeoniaOS/core/tree/main/early-bringup) | Modular Stage-0 / Stage-1 PID1 router (`stage1-init`), `misc+0x1000` persistent early log, and ConfigFS `USB ACM` / `hdc` controller guard (`usb-udc-guard`). |
| [`sidecar-runtime/`](https://github.com/PaeoniaOS/core/tree/main/sidecar-runtime) | Isolated Android Bionic mount/linker namespace launcher, critical partition `ro,norecovery` mount guard, shared property arena, and typed IPC protocol headers (SoC-specific audio/DSP bridges live in `PaeoniaOS-Devices/*-bsp`). |
| [`hybris-bridge/`](https://github.com/PaeoniaOS/core/tree/main/hybris-bridge) | ARM64 static `bti c` `TPIDR_EL0` dual-TLS zero-copy GPU trampoline pools (`.data.rel.ro`, zero `TEXTREL`), Musl<->Bionic ABI shim, WSI bridge, and automatic Mesa `PanVK`/`Turnip` fallback router. |
| [`android-container/`](https://github.com/PaeoniaOS/core/tree/main/android-container) | Two-stage Android Container engine (`android-container/runtime`): Phase 1 compatible donor container (`XComponent`, `FUSE_PASSTHROUGH`, `cgroup.freeze`, zero root); Phase 2 reserved `container-oss` slot for `Waydroid 1.6.3` / `Lepton` / `Redroid` + MIT `hapsigner-rs`. |
| [`device-parts/`](https://github.com/PaeoniaOS/core/tree/main/device-parts) | Settings hardware control extension (`control-center` driven by per-device `capabilities.json` + standalone `hap-signer`) and native 120Hz GLES3 real-time SDF shader [`bootanimation/`](https://github.com/PaeoniaOS/core/tree/main/device-parts/bootanimation). |

## 2. Host Verification

```bash
git clone https://github.com/PaeoniaOS/core.git
cd core

# Run repository hygiene & DCO gate
python3 scripts/check_hygiene.py

# Build and run the native 120Hz SDF bootanimation CPU self-test
make -C device-parts/bootanimation/native-player test-cpu
```

## 3. Portability Status & Reference Defaults

Current full-stack hardware validation of `PaeoniaOS/core` has been performed on **Xiaomi 15S Pro (`dijun` / Xiaomi `XRING O1`)**:

- **Cross-device modules (ready for new SoC testing)**: `device-parts/bootanimation/`, `hap-signer/`, the ARM64 `TPIDR_EL0` trampoline and Bionic loader core in `hybris-bridge/`, the mount/IPC skeleton in `sidecar-runtime/`, and the Android Container host viewport framework.
- **Remaining `XRING O1` / `dijun` reference defaults**: A subset of files still retains `dijun_*` symbol prefixes or reference sysfs/UDC defaults (for example default UDC names in `usb-udc-guard`, Arm Mali/G925 paths in `hybris-bridge`, and `smart_chg` sysfs paths in `control-center`). Board-specific Android Container `.prop` files and OEM TEE DRM backends are already isolated in `PaeoniaOS-Devices/xiaomi-xring-o1-bsp`; remaining defaults are being parameterized iteratively via PRs as additional SoCs come online.
