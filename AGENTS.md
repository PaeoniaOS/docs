# AGENTS.md - PaeoniaOS/docs

## 1. Identity & Real Status
- **Repository**: `PaeoniaOS/docs` (bilingual English + Simplified Chinese VitePress documentation portal served at `https://paeoniaos.com/`).
- **Project scope**: PaeoniaOS is **not a standalone OS**; it is an open-source porting project bringing HarmonyOS and OpenHarmony to non-native hardware (`10 SoCs / 14 devices`; `PaeoniaOS-Devices` holds `5 public + 51 active private` repos).
- **Status**: Active production docs portal (`CC-BY-4.0` prose; `Apache-2.0` scripts and VitePress theme code).

## 2. Directory Ownership & Key Symbols
- `docs/`: English source pages (`guide/`, `ops/`, `porting/`, `devices/`, `reference/`, `tools/`, `community/`, `legal/`, plus legacy pointer pages).
- `docs/zh/`: Strict 1:1 Simplified Chinese mirror of every English page in `docs/`.
- `docs/.vitepress/config.mts`: Site config, bilingual sidebars, `transformHead` (`<link rel="alternate" type="text/markdown">`), and `buildEnd` hook.
- `docs/.vitepress/theme/`: Custom Vue components (`HomeShowcase.vue`, `DeviceHeader.vue`, `ArchitectureDiagram.vue`, `RepoGrid.vue`, `StageBadge.vue`).
- `docs/public/`: Static assets (`CNAME`, `robots.txt`, `schemas/device.schema.json`, `diagrams/*.svg`, `icons/*.svg`). Do NOT re-add manual `docs/public/llms.txt`.
- `scripts/gen_llms_artifacts.mjs`: Zero-dep ESM generator emitting `dist/llms.txt`, `dist/zh/llms.txt`, `dist/llms-full.txt`, `dist/zh/llms-full.txt`, and `dist/<route>.md`.
- `scripts/verify_llms_artifacts.mjs`, `scripts/check_markdown_tables.py`, `scripts/check_hygiene.py`: Automated verification gates.

## 3. Clean-Container Verified Commands & CI Boundary
- `npm install && npm run docs:build`: Builds static site, checks dead internal links, and generates `llms*.txt` + `dist/<route>.md`.
- `node scripts/verify_llms_artifacts.mjs`: Verifies all 4 `llms*.txt` files, 100% cited `.md` routes, zero residual Vue tags, zero private 404 URLs, and zero middle dots.
- `python3 scripts/check_markdown_tables.py --strict-p2`: Enforces `<= 4` table columns, narrow cell/row widths, zero P0/P1/P2 defects, and EN/ZH symmetry.
- `python3 scripts/check_hygiene.py`: Verifies `CNAME`, `robots.txt`, Vue SPDX headers, zero blobs, zero secrets, and DCO 1.1.
- **CI verifies**: Hygiene, DCO 1.1, table symmetry (`--strict-p2`), VitePress dead-link build, `llms*.txt` / `.md` artifacts, and Pages deployment.
- **CI does NOT verify**: External third-party URL reachability, visual browser rendering, or any firmware/kernel builds.

## 4. Hard Invariants
- **DCO 1.1**: Every non-merge commit requires `Signed-off-by:` (`git commit -s`).
- **SPDX firewall**: Prose is `CC-BY-4.0`; every `.vue`, `.ts`, `.mts`, `.mjs`, `.py` file must carry `SPDX-License-Identifier: Apache-2.0`.
- **Cross-repo sync**: Update EN + ZH pages together; sync device/stage milestones with `PaeoniaOS/PaeoniaOS`, `PaeoniaOS/devices`, and org `profile/README*.md`.
- **Zero-blob & hygiene**: Zero proprietary binaries, zero private-repo clickable URLs (inline code only), zero personal `/home/<user>/` paths, zero middle dots (`U+00B7`/`U+30FB`).

## 5. Anti-Hallucination & Known Limits
- `docs/public/llms.txt` is intentionally absent; `llms*.txt` and `dist/<route>.md` are single-source generated at build time by `scripts/gen_llms_artifacts.mjs`.
- Always mark `PaeoniaOS/mesa-ohos` and `PaeoniaOS/ohos-kernel-drivers` as `[SCAFFOLD_ONLY]` and `builder` `ohos-plan`/`byof-plan` as `[PLAN_ONLY]`.
- Consult `docs/reference/contracts.md` and `docs/reference/negative-results.md` before changing ABI numbers or build recipes.
- Never reference legacy GitHub Pages subpath URLs; canonical site origin is `https://paeoniaos.com/`.

## 6. PR Discipline
- Keep PRs in `Draft` until `docs:build`, `verify_llms_artifacts.mjs`, `check_markdown_tables.py --strict-p2`, and `check_hygiene.py` all pass.
- Never write bare GitHub user handles or org-team mentions in commits, PR bodies, or docs.
- Preserve Scheme 1 single-maintainer `.github/CODEOWNERS`; never replace it with an org-team entry.
