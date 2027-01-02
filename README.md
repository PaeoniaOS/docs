**English** | [简体中文](README.zh-CN.md)

<p align="center">
  <img src="https://raw.githubusercontent.com/PaeoniaOS/.github/main/brand/paeonia-icon.svg" width="68" height="68" alt="PaeoniaOS Emblem" />
</p>

<h1 align="center">PaeoniaOS/docs</h1>

<p align="center">
  Bilingual VitePress documentation portal for PaeoniaOS at paeoniaos.com
</p>

<p align="center">
  <a href="https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml"><img alt="Pages CI" src="https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml/badge.svg" /></a>
  <a href="LICENSE"><img alt="License: CC-BY-4.0" src="https://img.shields.io/badge/License-CC--BY--4.0-23644C" /></a>
  <a href="https://paeoniaos.com/"><img alt="Live Site" src="https://img.shields.io/badge/Live-paeoniaos.com-D62846" /></a>
</p>

<p align="center">
  <a href="https://paeoniaos.com/">English Portal</a> |
  <a href="https://paeoniaos.com/zh/">简体中文文档站</a> |
  <a href="https://paeoniaos.com/porting/">Port a Device</a> |
  <a href="https://paeoniaos.com/devices/">Devices</a> |
  <a href="https://paeoniaos.com/reference/">Reference</a>
</p>

> [!NOTE]
> PaeoniaOS is **not a standalone operating system** or distribution. This repository holds bilingual Markdown docs and VitePress theme code only (zero vendor firmware or commercial images). Architecture SVGs (`PaeoniaOS/.github`), `devices.json` (`PaeoniaOS/devices`), and `device.schema.json` (`PaeoniaOS/builder`) are synced at build time via `npm run sync:ssot`. See [`PaeoniaOS/.github/LEGAL.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.md).

## Four-Route Documentation Architecture

| Route | Directory | Scope |
| :--- | :--- | :--- |
| `/guide/` & `/ops/` | `docs/{,zh/}{guide,ops}/` | Setup, Route A/B, storage, flashing, unified FAQ |
| `/porting/` | `docs/{,zh/}porting/` | Intake, Stage 0-4, `device.yaml`, subsystems |
| `/devices/` | `docs/{,zh/}devices/` | SSOT-synced device catalog & maintained profiles |
| `/reference/` | `docs/{,zh/}{reference,tools,community,legal}/` | Lookup hub, concepts, CLI tools, 52 upstream refs |
| `/public/` | `docs/public/` | `CNAME`, `robots.txt`, brand icons; diagrams & schema synced at build |

Legacy pointer routes (`/architecture/*`, `/community/faq`, `/guide/porting-guide`, `/devices/manifest-schema`) remain available for zero-404 compatibility; `/ops/known-issues` serves as the complementary known-limitations summary.

## Local Preview & Checks

```bash
npm install
npm test                                            # Run SSOT sync & llms artifact unit tests
npm run sync:ssot                                   # Sync diagrams, devices.json & device.schema.json
npm run docs:dev                                    # Local bilingual preview server
npm run docs:build                                  # Sync SSOT + build site + generate llms*.txt & .md
node scripts/verify_llms_artifacts.mjs              # Verify llms*.txt, .md mirrors, zero Vue tags & zero 404s
python3 scripts/check_markdown_tables.py --strict-p2 # Enforce <=4-col tables & bilingual symmetry
python3 -O -B scripts/check_doc_style.py              # Enforce normative tone, porting H2 parity & NR-04
PYTHONDONTWRITEBYTECODE=1 python3 -O -B ../.github/scripts/hygiene_gate.py --root . --profile docs # Unified org hygiene & DCO 1.1 gate
```

> **CI Scope**: Public GitHub Actions workflows verify DCO 1.1, hygiene, Markdown table symmetry (`--strict-p2`), documentation style and `NR-04` compliance (`check_doc_style.py`), unit tests (`npm test`), build-time SSOT sync, VitePress dead-link builds, `CNAME`/`robots.txt`, and generated `llms*.txt` / `.md` artifacts. CI does **not** verify external third-party URLs, browser rendering, or hardware builds.

## References & Credits

- [VitePress](https://vitepress.dev/) (`MIT`), [OpenHarmony](https://www.openharmony.cn/) (`Apache-2.0`), [Linux Kernel Docs](https://docs.kernel.org/) (`GPL-2.0-only`), [AOSP](https://source.android.com/) (`Apache-2.0`), [SPDX](https://spdx.org/licenses/)
- Full 52-link upstream catalog: [paeoniaos.com/community/references](https://paeoniaos.com/community/references)

## License & Contributing

- Docs prose: [`CC-BY-4.0`](LICENSE); scripts and theme code: [`Apache-2.0`](LICENSE-APACHE).
- Authoring & style specification for tutorials and docs: [`CONTRIBUTING-DOCS.md`](CONTRIBUTING-DOCS.md).
- Commits require DCO 1.1 (`git commit -s`); see [`PaeoniaOS/.github/CONTRIBUTING.md`](https://github.com/PaeoniaOS/.github/blob/main/CONTRIBUTING.md). Independent open-source project, unaffiliated with any OEM.
