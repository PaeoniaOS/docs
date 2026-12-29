**English** | [简体中文](README.zh-CN.md)

# PaeoniaOS/docs

[![CI](https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml) [![Latest Release](https://img.shields.io/github/v/release/PaeoniaOS/docs?include_prereleases&label=Release)](https://github.com/PaeoniaOS/docs/releases) [![License: CC-BY-4.0](https://img.shields.io/badge/License-CC--BY--4.0-23644C)](LICENSE) [![Docs Portal](https://img.shields.io/badge/Docs-PaeoniaOS_Portal-D62846)](https://paeoniaos.com/)

Source repository for the bilingual VitePress documentation site at [paeoniaos.com](https://paeoniaos.com/) (32 paired English and Simplified Chinese pages, plus `CNAME`, `robots.txt`, `sitemap.xml`, `llms.txt`, `schemas/device.schema.json`, and vector/OG assets).

PaeoniaOS is an open-source porting project bringing HarmonyOS and OpenHarmony to non-native hardware, not a standalone operating system. No proprietary firmware or prebuilt commercial images are hosted here; see [`LEGAL.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.md) for non-affiliation and compliance terms.

## Repository Layout

| Section / Path | Pages | Scope |
| :--- | :--- | :--- |
| `docs/guide/`, `docs/zh/guide/` | 6 pairs | Quickstart and 22-repo map (`ecosystem-map.svg`), CI and local builds, `super` partition layout, Stage 0-4 porting, Approach A/B BYOF, and hotbind testing. |
| `docs/ops/`, `docs/zh/ops/` | 3 pairs | Flashing and anti-brick safeguards, `hdc` sideload and `hilog`/`dmesg`/`faultlogger` capture with redaction, and public known issues. |
| `docs/architecture/`, `docs/zh/architecture/` | 6 pairs | Dual-org boundaries, `switch_root` and unified 16-worker EROFS, `TPIDR_EL0` GPU bridge and Sidecar, SELinux (Stage 3 vs `dijun` Day-0 `Enforcing=1`), 20-module recovery, and open-silicon K/U/F tracks. |
| `docs/devices/`, `docs/zh/devices/` | 5 pairs | Stage 0-4 device matrix, Xiaomi 15S Pro (`dijun`), Huawei MatePad Air 2024 (Soft Light Edition, `BKY-W20N`), Huawei Qingyun L420x, and `device.yaml` schema. |
| `docs/tools/`, `docs/zh/tools/` | 5 pairs | `core`, `builder`, 9 `gki-sdk` commands, 20-module `recovery` (`recovery-architecture.svg`), and `plugin`. |
| `docs/legal/`, `docs/community/`, home | 7 pairs | Home pair, compliance and BYOF policy, changelog, priority/dependency roadmap (no calendar estimates), DCO 1.1 contributing, FAQ, and acknowledgements. |
| `docs/public/` | Assets | `CNAME` (`paeoniaos.com`), `robots.txt`, brand SVGs, `favicon.png`, `paeonia-icon-512.png`, `og-card.{svg,png}` (`1200x630`), 2 architecture SVGs, 6 icons, `llms.txt`, and `schemas/device.schema.json`. |

## Local Preview and Hygiene Checks

Every route under `docs/` has a 1:1 Chinese peer under `docs/zh/` (`32 == 32`), and `docs:build` fails on dead internal links. Tracked files are limited to UTF-8 Markdown, Vue/TS theme sources, SVG 1.1 vectors, and rendered documentation images under `docs/public/`.

```bash
npm install
npm run docs:dev                  # Local bilingual preview server
npm run docs:build                # Build static site, sitemap.xml, CNAME, robots.txt, and check links
python3 scripts/check_hygiene.py  # Check zero secrets, zero forbidden blobs, and DCO 1.1
```

## Related Repositories

The active public ecosystem spans 22 repositories across three namespaces (plus 47 private `2+2` incubation and firmware repos under `PaeoniaOS-Devices` covering 9 silicon families and 13 devices):

- Live site: [paeoniaos.com](https://paeoniaos.com/) ([`llms.txt`](https://paeoniaos.com/llms.txt) | [`sitemap.xml`](https://paeoniaos.com/sitemap.xml) | [`robots.txt`](https://paeoniaos.com/robots.txt))
- `PaeoniaOS` (11 public repos): [`PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) (`./paeonia` and `manifests/`), [`.github`](https://github.com/PaeoniaOS/.github), [`docs`](https://github.com/PaeoniaOS/docs), [`core`](https://github.com/PaeoniaOS/core), [`builder`](https://github.com/PaeoniaOS/builder), [`gki-sdk`](https://github.com/PaeoniaOS/gki-sdk), [`recovery`](https://github.com/PaeoniaOS/recovery), [`ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers), [`mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos), [`devices`](https://github.com/PaeoniaOS/devices), [`plugin`](https://github.com/PaeoniaOS/plugin)
- `PaeoniaOS-Devices` (5 public repos): [`.github`](https://github.com/PaeoniaOS-Devices/.github), `xiaomi-xring-o1-{bsp,kernel}`, `hisilicon-charlotte-{bsp,kernel}`
- `Hi-Jiajun` (6 open K/U/F and companion repos): see the full routing table in [Quickstart & Repo Map](https://paeoniaos.com/guide/getting-started)

## License and Contributing

Documentation prose is licensed under [`CC-BY-4.0`](LICENSE); `scripts/check_hygiene.py` and VitePress theme scripts/components are licensed under [`Apache-2.0`](LICENSE-APACHE).

Commits require DCO 1.1 sign-off (`git commit -s`). Default `.github/CODEOWNERS` across public `PaeoniaOS` repositories is `* @Hi-Jiajun` (`team-core-maintainers` holds `maintain` access and can be `@`-mentioned when review is needed). See [`CONTRIBUTING.md`](https://github.com/PaeoniaOS/.github/blob/main/CONTRIBUTING.md) and [`LEGAL.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.md).
