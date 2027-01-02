# AGENTS.md - PaeoniaOS/docs

## 1. Identity & Real Status
- **Repository**: `PaeoniaOS/docs` (bilingual English + Simplified Chinese VitePress documentation portal served at `https://paeoniaos.com/`).
- **Project scope**: PaeoniaOS is **not a standalone OS**; it is an open-source porting project bringing HarmonyOS and OpenHarmony to non-native hardware. Authoritative device and silicon counts are sourced at build time from `PaeoniaOS/devices` (`catalog/devices.json`), never hardcoded in prose or components.
- **Status**: Active production docs portal (`CC-BY-4.0` prose; `Apache-2.0` scripts and VitePress theme code).

## 2. Directory Ownership & Key Symbols
- `docs/`: English source pages (`guide/`, `ops/`, `porting/`, `devices/`, `reference/`, `tools/`, `community/`, `legal/`, plus legacy pointer stubs).
- `docs/zh/`: Strict 1:1 Simplified Chinese mirror of every English page in `docs/`.
- `docs/.vitepress/config.mts` & `docs/.vitepress/sidebar.mts`: Site config, bilingual sidebars, `transformHead` (`<link rel="alternate" type="text/markdown">`), and `buildEnd` hook.
- `docs/.vitepress/theme/`: Data-driven Vue components (`HomeShowcase.vue`, `RepoGrid.vue`, `DeviceCatalog.vue`, `DeviceHeader.vue`, `ArchitectureDiagram.vue`, `StageBadge.vue`).
- `docs/public/`: Tracked static assets (`CNAME`, `robots.txt`, `icons/*.svg`, core brand SVGs). Build-time synced `docs/public/diagrams/*.svg`, `docs/public/schemas/device.schema.json`, and `docs/.vitepress/generated/devices.json` are gitignored and populated by `scripts/sync_ssot.mjs`. Do NOT re-add manual `docs/public/llms.txt`.
- `docs-sources.json`: Explicit SSOT manifest declaring the 22 build-time aggregated bilingual pages (`tools/*`, `devices/{xiaomi-dijun,huawei-qingyun-l420x}`, `legal/compliance`, `porting/{stages,sync-guide}`, and GitHub Releases `community/changelog`).
- `scripts/lib/`: Decoupled shared ESM modules (`fs_safe.mjs`, `ssot_validators.mjs`, `ssot_sync_core.mjs`, `upstream_validator.mjs`, `device_yaml_header.mjs`, `docs_markdown_transform.mjs`, `releases_changelog.mjs`, `docs_aggregator.mjs`, `markdown_cleaner.mjs`, `device_catalog_md.mjs`, `llms_renderer.mjs`).
- `scripts/sync_ssot.mjs`: Build-time SSOT sync & multi-repo docs aggregation CLI (`--local-org-root`, `--cache-dir`, `--releases-file`, `--offline`, `--check`, `--skip-docs`, `--strict-upstream`).
- `scripts/gen_llms_artifacts.mjs`: Zero-dep ESM generator emitting `dist/llms.txt`, `dist/zh/llms.txt`, `dist/llms-full.txt`, `dist/zh/llms-full.txt`, and 1:1 `dist/<route>.md` mirrors.
- `scripts/verify_llms_artifacts.mjs`, `scripts/tests/*.test.mjs`, `scripts/tests/test_*.py`, `scripts/check_markdown_tables.py`, `scripts/check_doc_style.py`, `CONTRIBUTING-DOCS.md`, `.paeonia-hygiene.json`: Authoring specification and automated verification gates (`profile: docs` enforced by `PaeoniaOS/.github/scripts/hygiene_gate.py`).

## 3. Clean-Container Verified Commands & CI Boundary
- `npm test`: Runs Node SSOT/LLMs tests (`scripts/tests/*.test.mjs`), Python style-gate unit tests (`scripts/tests/test_*.py`), and `scripts/check_doc_style.py`.
- `python3 -O -B scripts/check_doc_style.py`: Enforces zero middle dots (`docs/zh/` & `CONTRIBUTING-DOCS.md`), anti-colloquial/AI cliché rules in `porting/`, EN/ZH porting H2 symmetry, and `NR-04` private-URL blocking.
- `npm run sync:ssot`: Syncs authoritative diagrams, `device.schema.json`, and `devices.json` (supports `PAEONIA_SSOT_LOCAL_ROOT` or `--local-org-root` for local multi-repo offline builds).
- `npm install && npm run docs:build`: Runs `sync:ssot`, builds static site, checks dead internal links, and generates `llms*.txt` + `dist/<route>.md`.
- `node scripts/verify_llms_artifacts.mjs`: Verifies all 4 `llms*.txt` files, 100% cited `.md` routes, rendered device tables, zero residual Vue tags, zero private 404 URLs, and zero middle dots.
- `python3 scripts/check_markdown_tables.py --strict-p2`: Enforces `<= 4` table columns, narrow cell/row widths, zero P0/P1/P2 defects, and EN/ZH symmetry.
- `PYTHONDONTWRITEBYTECODE=1 python3 -O -B ../.github/scripts/hygiene_gate.py --root . --profile docs`: Verifies `CNAME`, `robots.txt`, Vue SPDX headers, zero blobs, zero secrets, and DCO 1.1 (or `./paeonia hygiene --target . --profile docs`).
- **CI verifies**: Hygiene, DCO 1.1, table symmetry (`--strict-p2`), unit tests (`npm test`), SSOT sync, VitePress dead-link build, `llms*.txt` / `.md` artifacts, and Pages deployment.
- **CI does NOT verify**: External third-party URL reachability, visual browser rendering, or any firmware/kernel builds.

## 4. Hard Invariants
- **DCO 1.1**: Every non-merge commit requires `Signed-off-by:` (`git commit -s`).
- **SPDX firewall**: Prose is `CC-BY-4.0`; every `.vue`, `.ts`, `.mts`, `.mjs`, `.py` file must carry `SPDX-License-Identifier: Apache-2.0`.
- **Single-source sync**: Never re-commit duplicate `docs/public/diagrams/*.svg`, `docs/public/schemas/device.schema.json`, or hardcoded device arrays; edit upstream SSOT repos instead. Preserve all compatibility stub pages (`architecture/*.md`, `devices/manifest-schema.md`, `community/faq.md`, and `/zh/` mirrors).
- **Zero-blob & hygiene**: Zero proprietary binaries, zero private-repo clickable URLs (inline code only), zero personal `/home/<user>/` paths, zero middle dots (`U+00B7`/`U+30FB`).

## 5. Anti-Hallucination & Known Limits
- `docs/public/llms.txt` is intentionally absent; `llms*.txt` and `dist/<route>.md` are single-source generated at build time by `scripts/gen_llms_artifacts.mjs`.
- Always mark `PaeoniaOS/mesa-ohos` and `PaeoniaOS/ohos-kernel-drivers` as `[SCAFFOLD_ONLY]` and `builder` `ohos-plan`/`byof-plan` as `[PLAN_ONLY]`.
- Consult `docs/reference/contracts.md` and `docs/reference/negative-results.md` before changing ABI numbers or build recipes.
- Never reference legacy GitHub Pages subpath URLs; canonical site origin is `https://paeoniaos.com/`.

## 6. PR Discipline
- Keep PRs in `Draft` until `npm test`, `docs:build`, `verify_llms_artifacts.mjs`, `check_markdown_tables.py --strict-p2`, and the unified `PaeoniaOS/.github` hygiene gate all pass.
- Never write bare GitHub user handles or org-team mentions in commits, PR bodies, or docs.
- Preserve Scheme 1 single-maintainer `.github/CODEOWNERS`; never replace it with an org-team entry.
