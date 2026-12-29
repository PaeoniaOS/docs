---
title: Cross-Repo ABI & Wire Contracts
description: Authoritative cross-repository contracts covering device.yaml, capabilities.json, stage1_router.h, djbc_block_t, DJSC Sidecar IPC, GKI 6.x KMI/CRC, and the license firewall.
---

# Cross-Repo ABI & Wire Contracts

This ledger consolidates the machine-checked binary layouts, manifest schemas, and licensing boundaries shared across `PaeoniaOS` and `PaeoniaOS-Devices` public repositories. Every constant below is anchored to public source files.

## 1. Device Manifest & Capability Contract

Validated by `PaeoniaOS/devices/scripts/validate_registry.py` and `PaeoniaOS/builder` (`paeonia-builder validate-device`) against [`/schemas/device.schema.json`](/schemas/device.schema.json).

| Artifact | Required Fields | Hard Invariant |
| :--- | :--- | :--- |
| `device.yaml` | 14 top-level keys (`schema_version: "1.0"`) | `zero_remote_blobs: true` |
| `device.yaml` | `selinux.zero_neverallow` | Must be `true` (`const`) |
| `device.yaml` | `soc.bsp_repo`, `soc.kernel_repo` | Prefix `PaeoniaOS-Devices/` |
| `device.yaml` | Optional `top_layer: "ohos-oss"` | Empty `local_partitions` & `sidecar` |
| `capabilities.json` | `schema_version`, `codename`, `controls` | `codename` matches dir slug |

## 2. Stage-1 PID1 Boot Handoff (`stage1_router.h`)

Defined in `PaeoniaOS/core`: `early-bringup/stage1-init/src/stage1_router.h`.

| Symbol / Type | Values or Signature | Handoff Invariant |
| :--- | :--- | :--- |
| `stage1_slot_t` | `UNKNOWN=0`, `A=1`, `B=2` | Fail-closed on `_a`/`_b` conflict |
| `stage1_route_t` | `HOLD=0`, `STOCK_A=1` .. `CHARGER=6` | Deterministic `t=0.5s` routing |
| `stage1_prepare_early_devfs` | `(const char *root_prefix)` | Forces `chmod 0755 /dev` |
| `stage1_load_early_modules` | `(mod_root, board_id, hook, ...)` | `EEXIST` is non-fatal |
| `stage1_decide_route` | `(misc, volup, cmd, cfg, usb, out)` | Consumes `DJBC` before recovery |

## 3. 64-Byte `djbc_block_t` Layout (`misc+0x1000`)

Defined in `PaeoniaOS/core` (`dijun_boot_ctrl.h`) and mirrored in `PaeoniaOS/recovery` (`rec_boot_ctrl.h`). Strictly disjoint from AOSP `BCB` (`0x0000..0x07FF`) and 32-byte `BCAB` (`0x0800..0x0FFF`, magic `0x42414342`).

| Offset | Field | Type | Contract |
| :--- | :--- | :--- | :--- |
| `0x00..0x03` | `magic` | `uint32_t` | `0x43424A44` (`"DJBC"`) |
| `0x04..0x07` | `version`, `flags` | `uint16_t` x2 | `version == 1`; `ONESHOT`/`SAFE_BRI25` |
| `0x08..0x0B` | `target_mode` | `uint32_t` | `0` Normal .. `3` Auto-OTA |
| `0x0C..0x0F` | `slot_hint` | `char[4]` | `"_a\0\0"` or `"_b\0\0"` |
| `0x10..0x13` | `nonce` | `uint32_t` | Monotonic boot nonce |
| `0x14..0x3B` | `ota_pkg_path` | `char[40]` | Optional `.sota` package path |
| `0x3C..0x3F` | `crc32` | `uint32_t` | IEEE 802.3 CRC32 over `[0x00..0x3B]` |

## 4. 24-Byte Sidecar IPC Header (`struct dijun_sc_hdr`)

Defined in `PaeoniaOS/core`: `sidecar-runtime/include/dijun_sidecar_protocol.h`. Transport is `SOCK_SEQPACKET` under `/dev/unix/socket/dijun` with `SO_PEERCRED` verification and up to `16` `SCM_RIGHTS` FDs.

| Offset | Field | Type | Contract |
| :--- | :--- | :--- | :--- |
| `0x00..0x03` | `magic` | `uint32_t` | `0x444A5343` (`"DJSC"`) |
| `0x04..0x05` | `version` | `uint16_t` | `0x0001` |
| `0x06..0x07` | `subsys`, `msg_type` | `uint8_t` x2 | `CORE=0..CAM=6`; `REQ=1..PING=5` |
| `0x08..0x0B` | `opcode`, `fd_count` | `uint16_t` x2 | Method ID; `fd_count <= 16` |
| `0x0C..0x0F` | `req_id` | `uint32_t` | Monotonic ID (`0` for async) |
| `0x10..0x13` | `payload_len` | `uint32_t` | Byte length (`<= 65536`) |
| `0x14..0x17` | `status` | `int32_t` | `0` on OK; negative errno on error |

## 5. GKI 6.x ABI, KMI, KCFI & DTBO Contract

Enforced offline by `PaeoniaOS/gki-sdk` across `PaeoniaOS-Devices/*-kernel` builds.

| Domain | Invariant | Enforcing Tool |
| :--- | :--- | :--- |
| Modversions CRC | Zero drift across `__version_ext_*` / `__versions` | `gki-abi-gate`, `gki-kmi-check` |
| `.this_module` | Exact `0x680` bytes on Linux 6.18 GKI | `gki-kcfi-ko-gate` |
| ARM64 relocs | Zero GOT relocs (`307..314`, incl. `311`/`312`) | `gki-kcfi-ko-gate` |
| Weak symbols | Zero `STB_WEAK` + `SHN_UNDEF` in `.ko` | `gki-kcfi-ko-gate` |
| BTF & closure | Matching struct/func BTF & acyclic load DAG | `gki-btf-diff`, `gki-module-inventory` |
| DTBO container | Big-endian `0xD7B7AB1E` header + FDT `0xD00DFEED` | `gki-mkdtboimg`, `gki-fdtdiff` |

## 6. License Firewall (`Apache-2.0` / `MIT` vs `GPL-2.0-only`)

| Boundary | Permitted Scope | Hard Prohibition |
| :--- | :--- | :--- |
| Userland repos | `Apache-2.0` / `MIT` (`core`, `builder`, `*-bsp`) | Zero `GPL-*` static links or headers |
| Kernel repos | `GPL-2.0-only` (`*-kernel`, `ohos-kernel-drivers`) | Cross UAPI via `Linux-syscall-note` |
| Recovery tools | `Apache-2.0` core + `MIT` LVGL | Fetch `f2fs-tools` outside Git |
| Optional plugins | Per-dir `LICENSE` under `PaeoniaOS/plugin` | Separate process or explicit `dlopen` |

## Notes

- All wire structs above are little-endian except Android `dtbo.img` and FDT blobs, which are big-endian.
- `djbc_consume_oneshot()` zeroes `[0x1000..0x1040)` and calls `fsync()` before handing off to recovery so a downstream crash never loops recovery.
- Under `top_layer: "ohos-oss"`, `validate_registry.py` rejects `haucet-readonly`, `donor-android-container`, non-empty `byof_inputs.local_partitions`, and `sidecar.enabled: true`.
- Full architectural context lives in [Boot Chain & Storage](/reference/concepts/boot-and-storage), [Graphics Bridge & Sidecar](/reference/concepts/graphics-and-sidecar), and [Compliance & BYOF Policy](/legal/compliance).
