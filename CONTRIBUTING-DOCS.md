# PaeoniaOS Documentation Authoring & Style Specification

> Normative specification for authoring and reviewing bilingual documentation in `PaeoniaOS/docs` (`https://paeoniaos.com/`).
> Scope: `CC-BY-4.0` prose under `docs/` and `docs/zh/`; `Apache-2.0` scripts and VitePress theme code.

## 1. Scope & Diataxis Information Architecture

PaeoniaOS is an open-source hardware porting project bringing HarmonyOS and OpenHarmony to non-native hardware; it is **not** a standalone operating system or distribution. Documentation in this repository MUST preserve strict separation across four routes:

| Route | Audience | Normative Responsibility |
| :--- | :--- | :--- |
| `/guide/` & `/ops/` | Users & builders | Host setup, Route A/B, flashing, known limits, FAQ |
| `/porting/` | Device porters | 10-chapter + 2-appendix porting handbook (`Stage 0-4`) |
| `/devices/` | All readers | SSOT-synced catalog from `PaeoniaOS/devices` |
| `/reference/` | Engineers & agents | ABI contracts, `NR-XX` ledger, concepts, SDKs, legal |

Contributors MUST NOT duplicate upstream SSOT pages declared in `docs-sources.json` (synced at build time via `npm run sync:ssot`) or copy `PaeoniaOS/core` / `PaeoniaOS/recovery` source listings into documentation.

## 2. Mandatory 7-Section Skeleton for Porting Chapters

Every new handbook chapter under `docs/porting/` and `docs/zh/porting/` (`Ch.00` through `Ch.09`, with cross-cutting adaptation for `App.A` and `App.B`) MUST follow this ordered seven-section structure:

| # | Section | Required Content | Verification Anchor |
| :--- | :--- | :--- | :--- |
| 1 | Spec Header | Stage, target class, prereqs, outputs | Frontmatter + spec callout |
| 2 | Mechanism & SVG | Kernel/framework mechanism + 1-2 SVGs | Dual-theme `resvg` QA |
| 3 | I/O Contract | Exact files, nodes, partitions, keys | Compact contract table |
| 4 | Procedure | Ordered commands & minimal snippets | Upstream repo links |
| 5 | Verification | Host/device checks & pass criteria | Real exit code & output |
| 6 | Failure Modes | `<=4`-col table linked to `NR-XX` | Bidirectional ledger link |
| 7 | Delta & Policy | Per-SoC diffs, BYOF & license bounds | Zero-blob & SPDX rules |

### Section-by-Section Rules

1. **Metadata Spec Header**: Declare applicable engineering stage (`Stage 0`..`Stage 4` or `Graduation`), target class (cross-kernel GKI port vs native HMOS lightweight overlay), prerequisite chapters, concrete deliverables, and the objective acceptance command.
2. **Architecture & Mechanism + Dual-Theme SVG**: Explain why the layer exists and what kernel, boot, or OpenHarmony framework invariant fails when omitted. Embed 1 to 2 dual-theme SVG diagrams (see Section 4).
3. **Inputs / Outputs Contract**: Enumerate exact file paths, sysfs/dev nodes, partition names, or configuration keys read and written in a compact table so readers never guess paths.
4. **Reproducible Procedure**: Provide commands in strict execution order with minimal configuration snippets. Reference authoritative source files in `PaeoniaOS/*` or `PaeoniaOS-Devices/*` by URL rather than pasting long source copies that drift.
5. **Objective Verification & Acceptance**: Provide directly executable host or on-device commands, expected exit codes, and required output tokens. Explicitly state which superficial checks (compile-only, mocked unit tests, or SELinux Permissive bypass) MUST NOT be treated as acceptance.
6. **Compact Failure Modes & `NR-XX` Table**: Use a 4-column table (`Symptom | Log Signature | Root Cause | Resolution`; strictly within the 5-column ceiling and enforced at `<=4` columns by `--strict-p2`) and cross-link ruled-out paths to `/reference/negative-results` (`NR-XX`).
7. **Silicon Delta & Compliance Boundary**: Document platform adaptation points across silicon families (XRING O1, Qualcomm, MediaTek, HiSilicon) and restate local BYOF assembly, zero proprietary blobs, and license isolation (`Apache-2.0` userland vs `GPL-2.0-only` kernel).

## 3. Official Normative Tone & Anti-AI Rules

All technical documentation MUST use objective third-person normative prose anchored to verifiable engineering evidence.

### RFC Normative Vocabulary

| English | Chinese | Normative Interpretation |
| :--- | :--- | :--- |
| **MUST** | **必须** | Mandatory requirement; violation blocks merge |
| **SHOULD** | **应当** | Strong recommendation unless justified in writing |
| **MUST NOT** | **禁止** | Absolute prohibition enforced by review or CI |
| **MAY** | **可选** | Truly optional behavior or configuration |

### Evidence & Honesty Constraints

- Every technical claim MUST map to a real kernel subsystem, OpenHarmony service, ABI contract (`/reference/contracts`), or negative result (`/reference/negative-results`).
- Contributors MUST distinguish live verified behavior from unverified hypotheses, state host-verified vs target-board build boundaries for active source pools (`ohos-kernel-drivers`, `mesa-ohos`), and preserve `[PLAN_ONLY]` markers on `PaeoniaOS/builder` dry-run planners (`ohos-plan` / `byof-plan`).
- Informal analogies MAY appear only as brief secondary clarifications after the exact technical definition.

### Prohibited Colloquial & AI Filler Patterns

The following informal blog phrases and AI transition clichés are banned in `docs/porting/` and `docs/zh/porting/` and are mechanically rejected by `scripts/check_doc_style.py`:

| Locale | Banned Patterns | Normative Replacement |
| :--- | :--- | :--- |
| Chinese | `很多人`、`不少新手`、`新手小白` | 直接陈述对象与约束条件 |
| Chinese | `一文看懂`、`一文带你`、`保姆级` | 使用客观章节范围声明 |
| Chinese | `其实很简单`、`踩坑无数`、`避坑指南` | 给出精确前提与故障机理 |
| Chinese | `综上所述`、`总而言之`、`众所周知` | 以验收命令与下一章收尾 |
| Chinese | `值得注意的是`、`让我们一起来看看` | 直接陈述规则、风险或命令 |
| English | `Many people think`, `In conclusion` | State invariant or verdict |
| English | `It is worth noting`, `Let's dive in` | State constraint directly |
| English | `As we all know`, `Simply put` | Cite concrete ABI or doc |

## 4. Dual-Theme SVG & `resvg` Visual QA

All architectural and workflow diagrams in `Porting` chapters MUST follow the dual-theme specification established by `docs/porting/userspace-params.md`:

- **Paired theme files**: Provide both light and dark SVG variants (`<name>-light.svg` and `<name>-dark.svg`), plus localized Simplified Chinese pairs (`<name>-zh-light.svg` and `<name>-zh-dark.svg`) whenever diagrams contain text.
- **Asset placement**: Cross-repository org diagrams live in `PaeoniaOS/.github/brand/` (`manifest.json` SSOT, synced to `docs/public/diagrams/` at build time). Chapter-specific porting diagrams live under `docs/public/porting/`.
- **VitePress markup**: Wrap light/dark pairs in `<div class="paeonia-diagram-wrap">` with `class="vp-diagram-light"` and `class="vp-diagram-dark"` and descriptive `alt` text.
- **Mandatory `resvg` visual review**: Before opening a ready PR, rasterize every added or edited SVG variant with `resvg` and visually inspect the rendered PNGs for:
  1. Zero text clipping, label overflow, or stroke/box collision.
  2. Legible contrast against both light (`#ffffff`) and dark (`#1b1b1f`) page surfaces.
  3. Clean arrow endpoints, symmetric spacing, and zero embedded proprietary fonts.

## 5. Bilingual 1:1 Alignment & Typography Hygiene

- **1:1 file and heading parity**: Every `docs/<path>.md` MUST have a matching `docs/zh/<path>.md`. Pages under `docs/porting/` and `docs/zh/porting/` (excluding SSOT-generated `stages.md`) MUST match in file set and H2 (`##`) heading count, with matching anchor IDs, diagram order, and code block sequence.
- **Zero middle dots**: Unicode middle-dot characters (`U+00B7` and `U+30FB`) are strictly forbidden across all Markdown files (`docs/`, `docs/zh/`, `CONTRIBUTING-DOCS.md`, and `README*.md`). Use standard Chinese pauses (`、`), hyphens (`-`), or spaces instead.
- **Compact tables (`--strict-p2`)**:
  - Column count MUST NOT exceed `4` columns (`check_markdown_tables.py --strict-p2` rejects `>=5` columns, strictly tighter than the 5-column maximum).
  - Keep visual row width `< 140`, cell width `< 85` (non-ASCII counts as width `2`), inline code `< 50` characters, and URL length `< 65` (use Markdown reference links `[text][ref]`).
  - Always place a blank line before every Markdown table and never put raw HTML tags (`<br>`, `<div>`, `<span>`) inside table cells.
- **Canonical terminology**: Use consistent bilingual terms across the portal (`Route A` / `路线 A`, `Route B (Local BYOF)` / `路线 B（本地 BYOF）`, `runtime` -> `运行时`, `SoC` -> `芯片平台`, `Device` -> `机型`, `PaeoniaOS Recovery` -> `图形恢复环境`).

## 6. Compliance, Privacy & `NR-04` Guardrails

- **`NR-04` private repository rule**: Private repositories (`*-overlay`, `*-firmware`, `*-dev`, `*-private`, `qualcomm-common`, `porters-hub`, `.github-private`, and internal incubation repos) MUST be referenced strictly as inline code slugs (for example `` `PaeoniaOS-Devices/qualcomm-common` ``). Clickable `https://github.com/...` URLs pointing to private repositories are forbidden and fail both `check_doc_style.py` and `hygiene_gate.py`.
- **Zero proprietary binaries or PII**: Never commit vendor `.so`/`.ko`/`.img`/`.fw` files, commercial fonts, OEM internal fine build strings, serial numbers, or personal `/home/<user>/` workstation paths.
- **Canonical domain & handles**: All portal URLs MUST target `https://paeoniaos.com/` (never legacy GitHub Pages subpath URLs). Never write bare personal GitHub handles or org-team mentions in docs or commits.
- **SPDX license separation**: Documentation prose is licensed under `CC-BY-4.0`. Every `.py`, `.mjs`, `.ts`, `.mts`, and `.vue` file MUST include `SPDX-License-Identifier: Apache-2.0`.

## 7. Automated Pre-PR Verification Gates

PRs MUST remain in `Draft` until every local verification gate passes and commits carry DCO 1.1 sign-off (`git commit -s`):

| Gate | Tool / Script | Checked Invariant |
| :--- | :--- | :--- |
| Unit & style tests | `npm test` | SSOT, LLMs, and doc style unit tests |
| Normative style | `check_doc_style.py` | Middle dots, clichés, porting H2, `NR-04` |
| Table & symmetry | `check_markdown_tables.py` | `<=4`-col `--strict-p2` & EN/ZH mirror |
| Static site build | `npm run docs:build` | SSOT sync, VitePress dead links, `dist/` |
| LLMs artifacts | `npm run docs:verify-llms` | `llms*.txt`, `.md` mirrors, zero 404 |
| Org hygiene & DCO | `hygiene_gate.py` | `profile=docs`, `CNAME`, `robots.txt`, DCO |

Run the full local verification sequence from the repository root before marking a PR ready:

```bash
npm test
npm run docs:build
npm run docs:llms
npm run docs:verify-llms
PYTHONDONTWRITEBYTECODE=1 python3 -O -B scripts/check_markdown_tables.py --strict-p2
PYTHONDONTWRITEBYTECODE=1 python3 -O -B scripts/check_doc_style.py
PYTHONDONTWRITEBYTECODE=1 python3 -O -B ../.github/scripts/hygiene_gate.py --root . --profile docs
```
