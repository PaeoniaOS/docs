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
  <a href="https://paeoniaos.com/guide/getting-started">Quickstart</a> |
  <a href="https://paeoniaos.com/devices/">Device Matrix</a> |
  <a href="https://github.com/PaeoniaOS/PaeoniaOS">Hub Repo</a>
</p>

> [!NOTE]
> PaeoniaOS is **not a standalone operating system** or distribution. This repository holds bilingual Markdown docs, VitePress theme components, SVG 1.1 diagrams, and `device.schema.json` only (zero vendor firmware or commercial images). See [`LEGAL.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.md).

## Dual-Organization Ecosystem

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/public/diagrams/ecosystem-map-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/public/diagrams/ecosystem-map-light.svg" />
    <img src="docs/public/diagrams/ecosystem-map-light.svg" alt="PaeoniaOS 22-Repository Dual-Organization Ecosystem" width="100%" />
  </picture>
</p>

## Repository Layout

| Section / Path | Pages | Scope |
| :--- | :--- | :--- |
| `docs/guide/`, `docs/zh/guide/` | 6 pairs | Quickstart, CI vs local compilation, `super` partitions, Stage 0-4 porting, Route A/B BYOF, and `MS_BIND` hot-mount debugging. |
| `docs/ops/`, `docs/zh/ops/` | 3 pairs | Flashing and anti-brick guide, `hdc` sideload and redacted log capture, and known issues. |
| `docs/architecture/`, `docs/zh/architecture/` | 6 pairs | Dual-org boundaries, boot and storage, GPU cross-ABI bridge and Sidecar, SELinux, recovery and plugins, and open-silicon K/U/F tracks. |
| `docs/devices/`, `docs/zh/devices/` | 5 pairs | Stage 0-4 matrix, Xiaomi 15S Pro (`dijun`), Huawei MatePad Air 2024 (Soft Light Edition), Huawei Qingyun L420x, and `device.yaml` schema. |
| `docs/tools/`, `docs/zh/tools/` | 5 pairs | `core`, `builder`, 9 `gki-sdk` commands, `PaeoniaOS Recovery`, and `plugin`. |
| `docs/legal/`, `docs/community/`, home | 8 pairs | Home page, compliance policy, changelog, engineering roadmap, contributing, FAQ, acknowledgements, and upstream references. |
| `docs/public/` | Assets | `CNAME` (`paeoniaos.com`), `robots.txt`, brand marks, 5 dual-theme SVG diagram sets, 12 linear module icons, `llms.txt`, and `device.schema.json`. |

## Local Preview & Checks

Every English route under `docs/` has a 1:1 Chinese peer under `docs/zh/` (`33 == 33`), and `docs:build` fails on any dead internal link:

```bash
npm install
npm run docs:dev                  # Local bilingual preview server
npm run docs:build                # Build static site, sitemap.xml, and verify zero dead links
python3 scripts/check_hygiene.py  # Check zero secrets, zero forbidden blobs, and DCO 1.1
```

## References & Credits

- [VitePress](https://vitepress.dev/) (`MIT`) static documentation site generator
- [OpenHarmony](https://www.openharmony.cn/) (`Apache-2.0`) and [Linux Kernel Documentation](https://docs.kernel.org/) (`GPL-2.0-only`)
- [Android Open Source Project (AOSP)](https://source.android.com/) (`Apache-2.0`) and [SPDX License List](https://spdx.org/licenses/)
- Full categorized upstream catalog (52 verified links): [paeoniaos.com/community/references](https://paeoniaos.com/community/references)

## License & Contributing

- Documentation prose is licensed under [`CC-BY-4.0`](LICENSE); `scripts/check_hygiene.py` and VitePress theme code are licensed under [`Apache-2.0`](LICENSE-APACHE).
- Commits require DCO 1.1 sign-off (`git commit -s`). See [`CONTRIBUTING.md`](https://github.com/PaeoniaOS/.github/blob/main/CONTRIBUTING.md). Independent open-source project, unaffiliated with any hardware vendor.
