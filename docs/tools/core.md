# Core Runtime Framework (`PaeoniaOS/core`)

[`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) (`Apache-2.0`) contains the five cross-silicon userspace runtime subsystems for HarmonyOS & OpenHarmony porting (not a standalone OS). Keeping IPC headers, GPU cross-ABI bridge pools, and early-bringup primitives in one repository avoids per-device drift.

<img class="vp-diagram-light" src="/diagrams/core-runtime-stack-light.svg" alt="PaeoniaOS Core Runtime Stack (Light)" />
<img class="vp-diagram-dark" src="/diagrams/core-runtime-stack-dark.svg" alt="PaeoniaOS Core Runtime Stack (Dark)" />

## Runtime Subsystems

| Directory | Scope |
| :--- | :--- |
| [`early-bringup/`](https://github.com/PaeoniaOS/core/tree/main/early-bringup) | Modular Stage-0 / Stage-1 PID1 router (`stage1-init`), `misc+0x1000` persistent early log, and ConfigFS `USB ACM` / `hdc` composite channel monitor (`usb-udc-guard`). |
| [`sidecar-runtime/`](https://github.com/PaeoniaOS/core/tree/main/sidecar-runtime) | Isolated Android Bionic mount/linker namespace launcher, critical partition `ro,norecovery` read-only mount protection, shared property arena, and typed IPC headers (SoC-specific audio/DSP bridges live in `PaeoniaOS-Devices/*-bsp`). |
| [`hybris-bridge/`](https://github.com/PaeoniaOS/core/tree/main/hybris-bridge) | ARM64 static `bti c` GPU cross-ABI bridge (`TPIDR_EL0` dual-TLS switch, `.data.rel.ro`, zero `TEXTREL`), Musl<->Bionic ABI shim, WSI bridge, and Mesa `PanVK`/`Turnip` fallback router paired with [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos). |
| [`android-container/`](https://github.com/PaeoniaOS/core/tree/main/android-container) | Two-stage Android container runtime (`android-container/runtime`): Phase 1 compatible donor runtime (`XComponent`, `FUSE_PASSTHROUGH`, `cgroup.freeze`, zero root); Phase 2 `container-oss` slot for `Waydroid 1.6.3` / `Lepton` / `Redroid` + MIT `hapsigner-rs`. |
| [`device-parts/`](https://github.com/PaeoniaOS/core/tree/main/device-parts) | Settings hardware extension (`control-center` driven by per-device `capabilities.json` + standalone `hap-signer`) and [`bootanimation/`](https://github.com/PaeoniaOS/core/tree/main/device-parts/bootanimation) (`paeonia-bootanim`: native 120Hz GLES3 real-time SDF shader, Option-C flat peony + SIL OFL 1.1 `Noto Sans Medium` SDF rebake, `10-bit Display-P3` negotiation, optional 1:1 `UOB1` container, single-target `bootanimation` launcher). |

## Host Verification

```bash
git clone https://github.com/PaeoniaOS/core.git
cd core

# Repository hygiene & DCO gate
python3 scripts/check_hygiene.py

# Build and run the native 120Hz SDF bootanimation CPU self-test
make -C device-parts/bootanimation/native-player test-cpu
```

## Portability Status & Reference Defaults

Full-stack hardware validation currently runs on Xiaomi 15S Pro (`dijun` / Xiaomi `XRING O1`). Cross-silicon kernel drivers live in [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers), while board-specific `.prop` files and OEM TEE DRM backends are split into `PaeoniaOS-Devices/xiaomi-xring-o1-bsp`.

`device-parts/bootanimation/`, `hap-signer/`, the ARM64 GPU cross-ABI bridge (`TPIDR_EL0` dual-TLS switch) and Bionic loader core in `hybris-bridge/`, the mount/IPC skeleton in `sidecar-runtime/`, and the Android container runtime viewport framework are ready for bring-up on other ARM64 SoCs.

A few files still retain `dijun_*` symbol prefixes or reference defaults, such as default UDC names in `usb-udc-guard`, Arm Mali/G925 paths in `hybris-bridge`, and `smart_chg` sysfs paths in `control-center`. These defaults are parameterized incrementally via PRs as new SoCs come online.
