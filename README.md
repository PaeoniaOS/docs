**English** | [简体中文](README.zh-CN.md)

# PaeoniaOS/docs

[![CI](https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml) [![Latest Release](https://img.shields.io/github/v/release/PaeoniaOS/docs?include_prereleases&label=Release)](https://github.com/PaeoniaOS/docs/releases) [![License: CC-BY-4.0](https://img.shields.io/badge/License-CC--BY--4.0-23644C)](LICENSE) [![Docs Portal](https://img.shields.io/badge/Docs-PaeoniaOS_Portal-D62846)](https://paeoniaos.com/)

> **Official Documentation**: [PaeoniaOS Documentation Portal (`https://paeoniaos.com/`)](https://paeoniaos.com/)  
> **Project Scope & Compliance**: **Bringing HarmonyOS to more devices.** PaeoniaOS is **not a standalone operating system**; it is an open-source project porting HarmonyOS & OpenHarmony to non-native hardware (BSP, verification, recovery, and tooling). Currently under active development with zero proprietary firmware or prebuilt commercial images hosted; see [`LEGAL.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.md).

**Bringing HarmonyOS to more devices.** Bilingual (**English + Simplified Chinese**) VitePress documentation portal for **PaeoniaOS** (an open-source project porting HarmonyOS & OpenHarmony to non-native hardware, not a standalone operating system), delivering **32 paired bilingual topic pages**, 4 Crimson / Pine Jade / Obsidian vector & OG social visual assets (`og-card.png`), root custom-domain `CNAME` (`paeoniaos.com`), `docs/public/robots.txt`, native `sitemap.xml`, per-page `canonical` / `og:url` / dynamic bilingual SEO Meta, `v0.2.0` version & updates navigation menu, machine-readable `docs/public/llms.txt`, and `docs/public/schemas/device.schema.json`.

---

## 1. Repository Layout & Portal Structure

| Section / Path | Scope | Highlights |
| :--- | :--- | :--- |
| **Guide & Building (`docs/guide/`, `docs/zh/guide/`)** | 6 paired guides | Quickstart & 19-repo PR routing table (with org-clone warning & `ecosystem-map.svg`), **CI Builds & Local Compilation**, `super` layout, Stage 0-4 porting, Approach A/B BYOF, and hotbind testing. |
| **Ops & Support (`docs/ops/`, `docs/zh/ops/`)** | 3 paired ops guides | General flashing & anti-brick checklist, `hdc` sideload & `hilog`/`dmesg`/`faultlogger` capture with redaction, and public known issues / FAQ. |
| **Architecture (`docs/architecture/`, `docs/zh/architecture/`)** | 6 paired architecture guides | Dual-org layers, `switch_root` & unified 16-worker EROFS, `TPIDR_EL0` GPU bridge & Sidecar, SELinux (Stage 3 vs `dijun` Day-0 `Enforcing=1`), 20-module Recovery isolation, and **Open-Silicon K/U/F Tracks**. |
| **Devices (`docs/devices/`, `docs/zh/devices/`)** | 5 paired references | Objective Stage 0-4 matrix, `Xiaomi 15S Pro (dijun)`, **`HUAWEI MatePad Air 2024 (BKY-W20N)`** prep topic, `Huawei Qingyun L420x`, and `device.yaml` schema reference. |
| **Tools & Recovery (`docs/tools/`, `docs/zh/tools/`)** | 5 paired tool docs | `core`, `builder`, 9 `gki-sdk` commands, 20-module `recovery` (with `recovery-architecture.svg`), and `plugin`. |
| **Legal & Community (`docs/legal/`, `docs/community/`)** | 6 paired topics + home pair | Compliance & BYOF policy, **`v0.1.0 -> v0.2.0` Changelog**, **Priority & Dependency Roadmap**, DCO 1.1 Contributing, FAQ, and Acknowledgements (with voluntary sponsorship note). |
| **Public Assets (`docs/public/`)** | Machine & visual assets | `CNAME` (`paeoniaos.com`), `robots.txt`, `logo.svg`, `paeonia-icon.svg`, `paeonia-lockup-light.svg`, `paeonia-lockup-dark.svg`, `favicon.png`, `paeonia-icon-512.png`, `og-card.svg` + `og-card.png` (`1200x630`), 2 architecture `.svg` diagrams, 6 SVG icons, `llms.txt`, and `schemas/device.schema.json`. |

---

## 2. Hard Boundaries & Link Hygiene

- **Strict 1:1 Bilingual Parity**: Every English Markdown route under `docs/` has a matching Simplified Chinese peer under `docs/zh/` (`32 == 32`), verified against dead internal links during `npm run docs:build`.
- **Zero Proprietary Blobs & Zero Calendar Estimates**: Only pure UTF-8 Markdown, Vue/TS theme code, pure SVG 1.1 vectors, and program-rendered `docs/public/og-card.png` (`1200x630`); `roadmap.md` uses strict priority/dependency ordering with zero calendar timelines.

---

## 3. Quick Start (Local Preview & Build)

```bash
npm install
npm run docs:dev                  # Start local bilingual preview server
npm run docs:build                # Build static site, sitemap.xml, CNAME, robots.txt, and verify zero dead links
python3 scripts/check_hygiene.py  # Verify zero secrets, zero forbidden blobs, and DCO 1.1
```

---

## 4. Upstream & Downstream Ecosystem

- **Live Documentation Portal**: [`https://paeoniaos.com/`](https://paeoniaos.com/) ([`llms.txt`](https://paeoniaos.com/llms.txt) | [`sitemap.xml`](https://paeoniaos.com/sitemap.xml) | [`robots.txt`](https://paeoniaos.com/robots.txt))
- **Organization Constitution & 19-Repo Map**: [`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github) & [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github)
- **Core, Tooling & Silicon Ports**: [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core), [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder), [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk), [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices), [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery), [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin)

---

## 5. License & Compliance

- Documentation prose is licensed under [`CC-BY-4.0`](LICENSE); `scripts/check_hygiene.py` and VitePress theme scripts/components are licensed under [`Apache-2.0`](LICENSE-APACHE).
- **Compliance & Contributing**: Source and configuration only (zero proprietary binaries); commits require DCO 1.1 sign-off (`git commit -s`). See [`LEGAL.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.md) and [`CONTRIBUTING.md`](https://github.com/PaeoniaOS/.github/blob/main/CONTRIBUTING.md).
- **Non-Affiliation**: PaeoniaOS is not a standalone operating system; it is an independent open-source project porting HarmonyOS & OpenHarmony to non-native hardware, not affiliated with any silicon or device vendor; brand names are used solely for hardware compatibility identification.
