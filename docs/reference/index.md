---
title: Technical Reference Hub
description: Reverse-lookup tables mapping porting changes to repositories, files, procedures, verification commands, and 52 verified upstream references.
---

# Technical Reference Hub

Use the three tables below to find which repository and file to edit, which specification applies, and which command verifies your change.

## 1. Change Target to Files & Procedure

| Change Target | Repo & Source Path | Procedure |
| :--- | :--- | :--- |
| Add or update device metadata | `PaeoniaOS/devices`: `devices/<v>/<c>/` | [Manifest Schema](/porting/manifest-schema) |
| Workspace sync catalog | `PaeoniaOS/PaeoniaOS`: `manifests/*.toml` | [Quickstart](/guide/getting-started) |
| Stage-1 PID1 & boot routing | `PaeoniaOS/core`: `early-bringup/` | [Boot & Storage](/reference/concepts/boot-and-storage) |
| GPU TLS bridge or Mesa router | `PaeoniaOS/core`: `hybris-bridge/` | [Graphics & Sidecar](/reference/concepts/graphics-and-sidecar) |
| Non-GPU HAL IPC protocol | `PaeoniaOS/core`: `sidecar-runtime/` | [Graphics & Sidecar](/reference/concepts/graphics-and-sidecar) |
| Board HALs & display VDI | `<soc>-bsp`: `common/` + `profiles/` | [Subsystem Porting](/porting/subsystems) |
| Kernel patches & DTBO | `<soc>-kernel`: `patches/`, `overlays/` | [GKI 6.x SDK](/tools/gki-sdk) |
| Graphical recovery UI | `PaeoniaOS/recovery`: `core/src/` | [Recovery & Plugins](/reference/concepts/recovery-and-plugins) |
| Optional GPL plugins | `PaeoniaOS/plugin`: `plugins/<id>/` | [Optional Plugins](/tools/plugins) |

## 2. Authoritative Specifications by Subject

| Subject | Reference Pages |
| :--- | :--- |
| Contracts & limits | [ABI Contracts][r-ctr], [Negative Results][r-neg] |
| Architecture | [Overview][c-ov], [Open-Silicon K/U/F][c-kuf] |
| Boot & storage | [Boot & Storage][c-boot], [Storage Layout][g-stor] |
| Graphics & IPC | [Graphics & Sidecar][c-gfx], [Core Runtime][t-core] |
| Security & legal | [Security & Standby][c-sec], [Compliance][l-comp] |
| Recovery & plugins | [Recovery & Plugins][c-rec], [Recovery][t-rec], [Plugins][t-plug] |
| CLI & verifiers | [Builder CLI][t-bld], [GKI 6.x SDK][t-gki] |
| Upstream (52 links) | [Upstream References][cm-ref], [Acknowledgements][cm-ack] |
| Governance | [Contributing][cm-con], [Roadmap][cm-rm], [Changelog][cm-cl] |

## 3. Verification Commands by Change Scope

| Change Scope | Verification Command | Expected Output |
| :--- | :--- | :--- |
| Hub manifests / CLI | `python3 -B -m unittest discover -s tests` | All tests `OK` |
| Device manifest | `paeonia-builder validate-device <yaml>` | `VALIDATE_DEVICE=PASS` |
| Device registry | `python3 scripts/validate_registry.py` | `REGISTRY_PASS` |
| GKI kernel & `.ko` | `gki-abi-gate` & `gki-kcfi-ko-gate` | Exit `0`, zero drift |
| Recovery core (C11) | `make CC=clang verify` | 3-mode sanitizer PASS |
| Optional plugins | `make hygiene && make all && make test` | `HYGIENE` + tests PASS |
| Docs site & links | `npm run docs:build` + `check_hygiene.py` | Zero dead links, PASS |
| Any public repo PR | `python3 scripts/check_hygiene.py` | `HYGIENE_GATE=PASS` |

[r-ctr]: /reference/contracts
[r-neg]: /reference/negative-results
[c-ov]: /reference/concepts/overview
[c-kuf]: /reference/concepts/open-silicon-tracks
[c-boot]: /reference/concepts/boot-and-storage
[g-stor]: /guide/storage-and-partitions
[c-gfx]: /reference/concepts/graphics-and-sidecar
[t-core]: /tools/core
[c-sec]: /reference/concepts/security-and-power
[l-comp]: /legal/compliance
[c-rec]: /reference/concepts/recovery-and-plugins
[t-rec]: /tools/recovery
[t-plug]: /tools/plugins
[t-bld]: /tools/builder
[t-gki]: /tools/gki-sdk
[cm-ref]: /community/references
[cm-ack]: /community/acknowledgements#acknowledgements
[cm-con]: /community/contributing
[cm-rm]: /community/roadmap
[cm-cl]: /community/changelog
