---
title: Core Runtime (PaeoniaOS/core)
description: Directory layout, host build verification, and porting notes for the five cross-silicon subsystems in PaeoniaOS/core.
---

# Core Runtime (`PaeoniaOS/core`)

[`PaeoniaOS/core`][core] (`Apache-2.0`) hosts five cross-silicon userland subsystems shared by all device targets. For protocol layouts and architectural invariants, see [Boot Chain & Storage](/reference/concepts/boot-and-storage) and [Graphics Bridge & Sidecar](/reference/concepts/graphics-and-sidecar).

## Subsystem Directory Map

| Directory | Responsibility | Spec |
| :--- | :--- | :--- |
| [`early-bringup/`][eb] | Stage-1 PID1, `misc+0x1000`, `usb-udc-guard` | [Boot][c-boot] |
| [`sidecar-runtime/`][sc] | Bionic namespace & `DJSC` IPC headers | [Graphics][c-gfx] |
| [`hybris-bridge/`][hb] | ARM64 `TPIDR_EL0` bridge & Mesa router | [Graphics][c-gfx] |
| [`android-container/`][ac] | Two-phase Android container viewport | [Graphics][c-gfx] |
| [`device-parts/`][dp] | `control-center`, `hap-signer`, `bootanim` | Controls |

## Host Verification

Requires `python3` and `clang`:

```bash
git clone https://github.com/PaeoniaOS/core.git
cd core
../.github/scripts/hygiene_gate.py --root . --profile core
make -C device-parts/bootanimation/native-player test-cpu
```

## Porting Notes

- `early-bringup/`, `sidecar-runtime/`, `hybris-bridge/`, `device-parts/bootanimation/`, and `hap-signer/` are reusable on new ARM64 SoCs.
- A few modules still retain reference defaults (`dijun_*` symbol prefixes, default UDC name, and `smart_chg` sysfs path) that are being parameterized as new chipsets onboard.

[core]: https://github.com/PaeoniaOS/core
[eb]: https://github.com/PaeoniaOS/core/tree/main/early-bringup
[sc]: https://github.com/PaeoniaOS/core/tree/main/sidecar-runtime
[hb]: https://github.com/PaeoniaOS/core/tree/main/hybris-bridge
[ac]: https://github.com/PaeoniaOS/core/tree/main/android-container
[dp]: https://github.com/PaeoniaOS/core/tree/main/device-parts
[c-boot]: /reference/concepts/boot-and-storage
[c-gfx]: /reference/concepts/graphics-and-sidecar
