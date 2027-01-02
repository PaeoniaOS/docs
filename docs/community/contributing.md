---
title: Contributing, DCO & Cross-Repo Sync Policy
description: DCO 1.1 sign-off workflow, local verification checklist, Push/PR cross-repo documentation sync policy, and 6-point device release checklist.
---

# Contributing, DCO & Cross-Repo Sync Policy

All PRs to [`PaeoniaOS`][org] and [`PaeoniaOS-Devices`][dev-org] require DCO 1.1 sign-off, matching SPDX headers, zero binary blobs, and passing local hygiene/build gates. Repository routing lives in [Technical Reference Hub](/reference/).

## 1. Developer Certificate of Origin (DCO 1.1)

Every non-merge commit must include a [DCO 1.1][dco] `Signed-off-by:` trailer (`git commit -s`):

```bash
git config user.name "YourGitHubHandle"
git config user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
git commit -s -m "feat(vdi): add panel mode timing parser"
```

## 2. Local Pre-PR Verification Gates

| Repo Group | Local Verification Entry |
| :--- | :--- |
| Public repos (16) | `./paeonia hygiene` (`hygiene_gate.py`) + `make` / `unittest` |
| Hub, pools & Charlotte repos (6) | `ci.yml` + `reusable-hygiene-gate.yml` (or `make verify`) |
| Org `.github` repos (2) | `hygiene-selfcheck.yml` (YAML, `CODEOWNERS`) |
| Wireless companion (`mt6639`) | `sh -n` on scripts + `unittest discover -s tests` |

Additional merge requirements:

- Zero binaries, NUL bytes, private keys, or personal `/home/<user>/` paths.
- Matching `SPDX-License-Identifier:` at the top of new source files.
- Test C/C++ changes with `-O2 -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3` and repo sanitizer targets (`make CC=clang verify`, `make test-sanitizers`) to match Ubuntu 24.04 CI.
- Keep English and Simplified Chinese docs in sync with zero dead links; follow [`CONTRIBUTING-DOCS.md`][docs-style] for the 7-section porting chapter skeleton, RFC normative tone, dual-theme `resvg` SVG QA, and `scripts/check_doc_style.py` gates.

## 3. Push / PR Cross-Repo Documentation Sync Policy

No feature, CLI, stage, or device milestone is complete until linked documentation is synchronized:

- **Same-repo bilingual README sync**: Update both `README.md` and `README.zh-CN.md` whenever public interfaces, CLI flags, directory layout, or verification commands change.
- **Cross-repo milestone sync**: Update `PaeoniaOS/docs`, `PaeoniaOS/PaeoniaOS`, `PaeoniaOS/devices`, org `profile/README*.md`, and paired BSP/kernel cross-links together.
- **`Draft` PR discipline**: Keep PRs in `Draft` until self-tests pass and linked docs are updated (enforced by org default PR templates in `PaeoniaOS/.github` and `PaeoniaOS-Devices/.github`).

### 6-Point Device, BSP & Kernel Release Checklist

1. **Docs portal (`PaeoniaOS/docs`)**: Update bilingual device page and [Devices](/devices/); `llms*.txt` and `.md` mirrors regenerate on `npm run docs:build`.
2. **Flagship hub (`PaeoniaOS/PaeoniaOS`)**: Sync `manifests/devices.toml` and bilingual `README*.md`.
3. **Device registry (`PaeoniaOS/devices`)**: Sync `PORTING-MATRIX*.md` and `devices/<vendor>/<codename>/device.yaml`.
4. **Org profiles (`PaeoniaOS-Devices/.github`)**: Update `profile/README*.md` (and `PaeoniaOS/.github` if dual-org topology changes).
5. **Sibling public repos (`*-bsp` / `*-kernel`)**: Align cross-links and remove stale "pending merge" wording.
6. **Private repo hygiene**: Render private repos (`*-overlay`, `*-firmware`, `qualcomm-common`) in inline code only (zero 404 links, zero blobs).

## 4. Silicon Team Onboarding & Brand Assets

- **New silicon intake & 2+2 placement**: Start with the 1-page [2+2 Code Sync & Placement Guide](/porting/sync-guide), follow [`TEAM-GOVERNANCE.md`][gov], and submit a Stage 0/1 Intake Issue under [`PaeoniaOS/.github/issues`][issues]; maintainers provision the `2+2` repo quartet with `reusable-hygiene-gate.yml` and `main` protection.
- **CODEOWNERS**: Public `PaeoniaOS` repos default to `* @Hi-Jiajun`; core maintainers retain `maintain` access and can be mentioned manually when review is needed.
- **Brand kit**: Official flat 7-path vector peony logo (`#D62846`, `#F38FA3`, `#23644C`) lives in [`brand/BRAND.md`][brand]; keep `>= 15%` clear space and never imply OEM endorsement.

[org]: https://github.com/PaeoniaOS
[dev-org]: https://github.com/PaeoniaOS-Devices
[dco]: https://developercertificate.org/
[gov]: https://github.com/PaeoniaOS-Devices/.github/blob/main/TEAM-GOVERNANCE.md
[issues]: https://github.com/PaeoniaOS/.github/issues
[brand]: https://github.com/PaeoniaOS/.github/blob/main/brand/BRAND.md
[docs-style]: https://github.com/PaeoniaOS/docs/blob/main/CONTRIBUTING-DOCS.md
