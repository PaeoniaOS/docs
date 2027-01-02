---
title: "Ch.05: Bionic Sidecar & Hardware Subsystem HALs"
description: Stage 3 specification for isolating non-GPU Android Bionic HALs inside PaeoniaOS/core sidecar-runtime over 24-byte DJSC SOCK_SEQPACKET IPC, baseband ro,norecovery protection, the L1-L9 peripheral ladder, and Route A boundaries.
---

# Ch.05: Bionic Sidecar & Hardware Subsystem HALs

This chapter specifies Stage 3: crossing the C-library boundary for non-GPU Android vendor HALs without corrupting OpenHarmony musl processes, and bringing up the nine peripheral hardware subsystems (`L1` through `L9`) along their physical dependency ladder. Every wire constant and mount boundary below maps directly to [`PaeoniaOS/core`][core-repo] (`sidecar-runtime/`) and [Cross-Repo ABI Contracts](/reference/contracts).

## 1. Metadata & Stage Specification

::: info Stage 3 Specification
- **Engineering Stage**: `Stage 3` (Bionic Sidecar Isolation & Peripheral Hardware Subsystems `L1..L9`).
- **Applicable Targets**: Type 1 Android GKI 6.x ports running Route B (Local BYOF) that require non-GPU vendor HALs, plus Route A (`ohos-oss`) boards implementing pure open-source native Linux drivers and HDI bindings.
- **Prerequisites**: [Ch.00](/porting/recon-and-baseline) through [Ch.04](/porting/display-and-graphics), verified Stage 2A/2B cold boot, and [`PaeoniaOS/core`][core-repo] `sidecar-runtime/`.
- **Required Deliverables**: Verified `sidecar-runtime` isolation (on Route B) with `ro,norecovery` baseband guards, `L1..L9` subsystem HDI wiring ordered from native kernel direct to isolated Sidecar, explicit `Fail-Closed` hardware security handling, and Route A `sidecar.enabled: false` compliance.
- **Objective Acceptance**: Host `sidecar-runtime` protocol static assertions (`sizeof(struct dijun_sc_hdr) == 24`, `fd_count <= 16`, `payload_len <= 65536`), `paeonia-builder validate-device`, live isolated mount namespace and `ro` `/proc/mounts` check on baseband partitions, plus real on-device `hidumper` and peripheral tests across enabled subsystems.
:::

## 2. Architecture, Mechanism & Diagrams

### Why Non-GPU Vendor HALs MUST Be Isolated in Bionic Sidecar (`NR-01`)

On non-native Android hardware, Modem/RIL stacks, Camera ISP pipelines, audio DSP engines, wireless firmware helpers, fingerprint daemons, and sensor hubs are frequently shipped as ARM64 Android Bionic shared libraries. Linking or `dlopen`-ing those libraries directly inside OpenHarmony musl services causes immediate `TPIDR_EL0` TLS offset collisions, dynamic linker namespace clashes, and symbol-version corruption (`NR-01`).

Whereas GPU rendering prioritizes open-source Mesa + ANGLE ([Ch.04](/porting/display-and-graphics)), non-GPU proprietary HALs are isolated at both the **process** and **namespace** boundaries inside [`sidecar-runtime/`][sidecar-dir]:

1. **Read-only mount & linker namespace isolation**: The Bionic root view, `/vendor`, and `/odm` are mounted read-only (`MS_RDONLY`) inside an isolated mount and linker namespace paired with a BPF device cgroup allowlist ([`dijun_bpf_devcg.h`][bpf-devcg]). The OpenHarmony root tree MUST remain completely unpolluted by Bionic `.so` files.
2. **Baseband & factory calibration write-protection lock**: Every UFS partition carrying modem, RF calibration, or factory identity data (`persist`, `modem_*`, `nvram`, `nvdata`, `nvcfg`, `protect1`, `protect2`) MUST be mounted `ro,norecovery`, enforced by `dijun_is_ufs_baseband_part()` ([`dijun_sidecar_mounts.h`][sc-mounts]) and aligned with the `template-bsp` Stage-1 protected-partition contract.
3. **24-byte `DJSC` wire protocol over `SOCK_SEQPACKET`**: Clients and workers communicate over `/dev/unix/socket/dijun` using message-framed `SOCK_SEQPACKET` sockets with mandatory kernel `SO_PEERCRED` verification (UID/PID/GID) and `SCM_RIGHTS` descriptor passing (`fd_count <= 16` for zero-copy `DMA-BUF` and `sync_file` fences). Every frame begins with the packed little-endian 24-byte `struct dijun_sc_hdr` ([`dijun_sidecar_protocol.h`][sc-proto]): magic `0x444A5343` (`"DJSC"`), `version == 0x0001`, `subsys` (`CORE=0..CAM=6`), `opcode`, `fd_count <= 16`, `payload_len <= 65536`, and negative POSIX errno error status.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch05-bionic-sidecar-ipc-light.svg" alt="Bionic Sidecar dual isolation boundary connecting OpenHarmony musl services over 24-byte DJSC SOCK_SEQPACKET IPC with SO_PEERCRED and SCM_RIGHTS to MS_RDONLY Bionic and ro,norecovery baseband partitions" class="vp-diagram-light" />
  <img src="/porting/ch05-bionic-sidecar-ipc-dark.svg" alt="Bionic Sidecar dual isolation boundary connecting OpenHarmony musl services over 24-byte DJSC SOCK_SEQPACKET IPC with SO_PEERCRED and SCM_RIGHTS to MS_RDONLY Bionic and ro,norecovery baseband partitions" class="vp-diagram-dark" />
</div>

### Nine Hardware Subsystems: Physical Dependency Ladder (`L1..L9`)

Hardware subsystems MUST be brought up bottom-up from low-risk native Linux interfaces to high-privilege isolated zones, avoiding simultaneous multi-subsystem fault coupling:

- **Track 1 — Native Kernel Direct (Preferred across Route A & Route B)**:
  - **`L1` Input, touch & keys**: Prefer standard Linux `evdev` directly into OpenHarmony `multimodalinput` with zero Sidecar overhead; confirm `/dev/input` preserves `0755` traversal permissions (`NR-05`).
  - **`L2` Audio & smart PA**: Connect ALSA / TinyALSA straight to Audio HDI (or minimal shim), isolate Bluetooth audio and smart-PA calibration paths, and verify sample-rate, channel, and exclusive device-node locks to prevent continuous `pcm_writei` underruns.
  - **`L4` Sensors & linear haptics**: Bind accelerometer, gyroscope, ALS/proximity, and Hall sensors to Sensor HDI; keep haptic waveform playback nodes isolated from sensor polling.
  - **`L9` Charging, fast charge & thermal throttling**: Wire standard `sysfs` `power_supply` and `thermal_zone` nodes into Battery and Thermal HDI. Enforced power and temperature ceilings MUST NOT bypass hardware safety cutoffs.
- **Track 2 — Conditional Bionic Sidecar Bridge (Only When Closed HAL Is Required)**:
  - **`L3` Wireless (Wi-Fi / Bluetooth / GNSS)**: Separate `vendor_dlkm` kernel drivers from userspace control planes (`wpa_supplicant`, BlueZ, or vendor HDI bridges). For GNSS, strictly split ephemeris satellite positioning from Network Location (NLP), enforcing `Fail-Closed` fallback when network location keys are absent.
  - **`L5` Media hardware codecs (VPU)**: Evaluate open-source stateless V4L2 M2M userspace decoding first; route through Sidecar with zero-copy `DMA-BUF` FDs only when no open hardware protocol exists.
  - **`L6` Multi-camera ISP**: Expose a unified service boundary passing zero-copy `DMA-BUF` frames over `SCM_RIGHTS`. Keep camera pipelines decoupled from OpenCL compute paths and MUST NOT build parallel state machines inside the bridge layer.
  - **`L7` Cellular baseband (RIL / 5G / eUICC)**: Highest-privilege isolation zone. Keep all baseband partitions `ro,norecovery` and forward only typed AT/QMI/vendor RIL control requests and status callbacks over `DJSC`.
- **Track 3 — `Fail-Closed` Hardware Security & Route A Boundary**:
  - **`L8` Biometrics & hardware keystore (FOD / Face / `HUKS`)**: Enforce strict **Fail-Closed honesty**. When a vendor hardware TEE (such as Huawei iTrustee) is physically unreachable on non-native silicon, software layers MUST NOT forge hardware-backed attestation or silently downgrade to plaintext storage; both capability queries and execution paths MUST return explicit unavailable status codes.
  - **Route A (`top_layer: "ohos-oss"`) constraint**: When `device.yaml` declares `top_layer: "ohos-oss"`, `validate_registry.py` enforces `sidecar.enabled: false` and empty `byof_inputs.local_partitions` ([Contracts Section 1](/reference/contracts)). All peripherals on Route A MUST run pure open-source kernel drivers and standard HDI services.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch05-hal-dependency-ladder-light.svg" alt="Nine hardware subsystems L1 through L9 organized across Native Kernel Direct, Bionic Sidecar Bridge, and Fail-Closed Security plus Route A tracks" class="vp-diagram-light" />
  <img src="/porting/ch05-hal-dependency-ladder-dark.svg" alt="Nine hardware subsystems L1 through L9 organized across Native Kernel Direct, Bionic Sidecar Bridge, and Fail-Closed Security plus Route A tracks" class="vp-diagram-dark" />
</div>

## 3. Inputs & Outputs Contract

| Artifact / Node | Direction | Exact Path or Symbol | Contract Rule |
| :--- | :--- | :--- | :--- |
| Sidecar IPC header | Spec (Repo) | `dijun_sidecar_protocol.h` ([core][sc-proto]) | 24B `DJSC`, `v1`, `<=16` FD |
| Baseband guard | Spec (Repo) | `dijun_sidecar_mounts.h` ([core][sc-mounts]) | `ro,norecovery` lock |
| Device cgroup | Spec (Repo) | `dijun_bpf_devcg.h` ([core][bpf-devcg]) | BPF device allowlist |
| Socket endpoint | Runtime | `/dev/unix/socket/dijun` | `SOCK_SEQPACKET`, `0755` dir |
| Board manifest | Input | `profiles/<dev>/device.yaml` | `ohos-oss` -> `sidecar: false` |
| Peripheral bindings | Output | `<soc>-bsp/common/{audio,vpu}*` | Zero copied `core` sources |

## 4. Reproducible Procedure

### Step 1: Verify `sidecar-runtime` Host Protocol & Manifest Rules

Run the `PaeoniaOS/core` `sidecar-runtime` host tests to verify the 24-byte `struct dijun_sc_hdr` layout, bounds checks (`fd_count <= 16`, `payload_len <= 65536`), and baseband partition guard, then validate `device.yaml` with `paeonia-builder`:

```bash
# 1. Host C11 protocol & mount-guard verification in PaeoniaOS/core
make -C sidecar-runtime test

# 2. Verify device manifest sidecar / Route A consistency in PaeoniaOS/builder
paeonia-builder validate-device profiles/<vendor>/<codename>/device.yaml
```

### Step 2: Enforce Mount Isolation & Bring Up `L1..L4` Native Direct First

1. Confirm Stage-1 sets `/dev` and `/dev/unix/socket` to `0755` (`NR-05`), mounts Bionic views `MS_RDONLY`, and locks every baseband/calibration mount with `ro,norecovery`.
2. Bring up `L1` (`evdev`), `L2` (ALSA/TinyALSA), `L3` (`vendor_dlkm` + `wpa_supplicant`/BlueZ), and `L4` (sensors/haptics) directly against standard Linux nodes before enabling any Sidecar worker.

### Step 3: Wire `L5..L9` & Enforce `L8` `Fail-Closed` Boundaries

1. For `L5` (VPU) and `L6` (Camera ISP), evaluate standard V4L2 M2M first; where closed HALs are mandatory under Route B, bridge strictly over `DJSC` + `SCM_RIGHTS` `DMA-BUF` FDs without duplicating state machines or coupling OpenCL.
2. For `L7` (RIL), isolate AT/QMI control traffic over `DJSC` while keeping modem partitions read-only.
3. For `L8` (Biometrics/`HUKS`), verify capability query and execution error codes when hardware TEE is absent; wire `L9` (`power_supply`/`thermal_zone`) within hardware thermal and charging limits.

## 5. Objective Verification & Acceptance

Execute host layout checks together with live on-device isolation and peripheral proofs:

```bash
# 1. Host assertions: 24B DJSC header, FD/payload caps, manifest validity
make -C sidecar-runtime test
paeonia-builder validate-device profiles/<vendor>/<codename>/device.yaml

# 2. Device: confirm isolated mount namespace & ro baseband mounts
hdc shell 'grep -E "persist|modem|nvram|nvdata|protect" /proc/mounts'
hdc shell 'ls -ld /dev/unix/socket /dev/input'

# 3. Device: audit active HDI services & real peripheral telemetry
hdc shell hidumper -s 3001 -a -h
hdc shell hidumper -s 3601 -a -h
hdc shell 'cat /sys/class/power_supply/*/status /sys/class/thermal/thermal_zone0/temp'
```

Stage 3 acceptance requires all four verifiable outcomes:

1. Host static assertions confirm `sizeof(struct dijun_sc_hdr) == 24`, `fd_count <= 16`, `payload_len <= 65536`, and `validate-device` exits `0`.
2. On-device `/proc/mounts` confirms `MS_RDONLY` on Bionic views and `ro` on all mounted baseband/calibration partitions, with Sidecar running in an isolated mount namespace.
3. Real hardware checks pass across enabled subsystems: audio playback without `pcm_writei` dropouts, wireless scan, sensor readout, battery/thermal reporting, and negative-input rejection (`-EBADMSG` on malformed `DJSC` headers).
4. On boards without interoperable hardware TEE, `L8` returns explicit `Fail-Closed` errors rather than forged software credentials.

::: warning Superficial Checks That MUST NOT Count as Stage 3 Acceptance
- Compile-only success, host mock loopbacks, or empty HDI stubs returning hardcoded `0` MUST NOT be accepted as peripheral bring-up proof.
- Leaving baseband or calibration partitions mounted `rw` inside the Sidecar namespace blocks Stage 3 acceptance immediately.
- Returning forged software-backed success from `HUKS` or biometric interfaces when hardware TEE is unreachable violates the `Fail-Closed` contract.
:::

## 6. Failure Modes & Negative Results

| Symptom | Log Signature | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| HAL crash on `dlopen` | `SIGSEGV` on `tpidr_el0` | Bionic HAL loaded in musl proc | Isolate in Sidecar ([`NR-01`][nr]) |
| Sidecar IPC `EACCES` | `connect()` denied on socket | `/dev/unix/socket` left `0700` | Force `0755` in Stage-1 ([`NR-05`][nr]) |
| IPC returns `-EBADMSG` | Header or FD count mismatch | Bad `DJSC` magic or `>16` FDs | Match 24B `dijun_sc_hdr` contract |
| `validate-device` fail | `sidecar.enabled` rejected | Route A `ohos-oss` sets `true` | Set `sidecar.enabled: false` |
| Audio stream stutters | Repeated `pcm_writei` xrun | Rate/node clash with BT or PA | Isolate BT audio & PA calibration |

## 7. Silicon Delta & Compliance Boundary

### Per-Silicon Stage 3 Peripheral & Isolation Matrix

| Silicon Family | Native Direct (`L1/L2/L4/L9`) | Isolated Sidecar & Security Notes |
| :--- | :--- | :--- |
| XRING O1 | `evdev`, ALSA, sensors, thermal | Route B Sidecar for ISP/VPU/RIL; `HUKS` `Fail-Closed` |
| Qualcomm Snapdragon | `evdev`, ALSA, QCOM `sysfs` | Shared private `PaeoniaOS-Devices/qualcomm-common` |
| MediaTek Dimensity | `evdev`, ALSA, MTK thermal | `vendor_dlkm` Wi-Fi/BT split; modem `ro,norecovery` |
| HiSilicon Kirin | Native Linux & HMOS nodes | Minimal overlay; preserve aligned native TEE path |

### Compliance & Next Step

- **Zero-blob & license boundaries (`NR-02`, `NR-04`, `NR-09`)**: [`PaeoniaOS/core`][core-repo] and `<vendor>-<soc>-bsp` remain pure `Apache-2.0` with zero proprietary Bionic binaries committed to Git. Private helper repos such as `PaeoniaOS-Devices/qualcomm-common` MUST be cited as inline code only (`NR-04`), and Route B donor HALs stay strictly under local `$PAEONIA_WORK_DIR`.
- **Next Chapter**: Continue to [Ch.06: Userspace `.para` & Donor Config Adaptation](/porting/userspace-params) to align property load precedence, display geometry, and donor pruning before entering SELinux `Enforcing=1`.

[core-repo]: https://github.com/PaeoniaOS/core
[sidecar-dir]: https://github.com/PaeoniaOS/core/tree/main/sidecar-runtime
[sc-proto]: https://github.com/PaeoniaOS/core/blob/main/sidecar-runtime/include/dijun_sidecar_protocol.h
[sc-mounts]: https://github.com/PaeoniaOS/core/blob/main/sidecar-runtime/include/dijun_sidecar_mounts.h
[bpf-devcg]: https://github.com/PaeoniaOS/core/blob/main/sidecar-runtime/include/dijun_bpf_devcg.h
[nr]: /reference/negative-results
