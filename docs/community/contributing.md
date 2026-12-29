# Contributing, DCO Sign-off & Team Governance

Pull requests across [`PaeoniaOS`](https://github.com/PaeoniaOS) and [`PaeoniaOS-Devices`](https://github.com/PaeoniaOS-Devices) require DCO 1.1 sign-off, matching SPDX headers, and passing local hygiene and build checks.

## Developer Certificate of Origin (DCO 1.1)

Every non-merge commit must carry a [DCO 1.1](https://developercertificate.org/) `Signed-off-by:` trailer (`git commit -s`). Use a GitHub no-reply email if you prefer not to publish a personal address (standard personal or work emails are also accepted by CI):

```bash
git config user.name "YourGitHubHandle"
git config user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
git commit -s -m "feat(vdi): add panel mode timing parser"
```

## Repository Routing

| Contribution Scope | Target Repository | License |
| :--- | :--- | :--- |
| Workspace manifests (`manifests/`) and `./paeonia` CLI | [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) | `Apache-2.0` |
| Cross-silicon runtime (`early-bringup`, `sidecar-runtime`, `hybris-bridge`, `android-container`, `device-parts`) | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `Apache-2.0` |
| Cross-silicon graphical recovery core (`LVGL`, `Fastbootd`, `HDC Sideload`, `liblp`) | [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `Apache-2.0` + `MIT` |
| Device schema, `paeonia-builder` CLI, generic `fs-tools`, `hotbind` harness | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `Apache-2.0` |
| Pure-Python GKI ABI/KMI/KCFI/BTF/FDT verification scripts | [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `MIT` |
| Cross-silicon OpenHarmony Linux kernel drivers | [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) | `GPL-2.0-only` |
| Mesa OpenHarmony WSI patches and Vulkan/OpenGL ICD templates | [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) | `MIT` |
| Device manifests (`devices/<vendor>/<codename>/device.yaml`, `capabilities.json`) | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `Apache-2.0` |
| Optional standalone multi-license plugins (`plugins/<id>/`) | [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | Per-plugin |
| Bilingual VitePress docs and architecture guides | [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `CC-BY-4.0` |
| SoC userland adapters (`common/`) and board profiles (`profiles/<vendor>/<codename>/`) | `PaeoniaOS-Devices/<vendor>-<soc>-bsp` | `Apache-2.0` |
| Pure-text `.dts`/`.dtsi`/`.asl` overlays, kernel patch stacks, out-of-tree `.ko` C sources | `PaeoniaOS-Devices/<vendor>-<soc>-kernel` | `GPL-2.0-only` |

See the full 22-repository map in [Quickstart & Repository Map](/guide/getting-started), OS-neutral silicon tracks in [Open-Silicon K/U/F Tracks](/architecture/open-silicon-tracks), and active priorities in [Engineering Roadmap](/community/roadmap).

## PR Review & `CODEOWNERS`

Public `PaeoniaOS` repositories set `.github/CODEOWNERS` to `* @Hi-Jiajun` by default. Members of `team-core-maintainers` hold `maintain` access without triggering automatic org-wide PR email notifications; `@`-mention specific maintainers in the PR when review is needed.

## Pre-PR Local Verification

Run the target repository's verification entry point before opening a Pull Request:

| Repository Group | Repositories | Local Verification Entry Point |
| :--- | :--- | :--- |
| Standard `check_hygiene.py` repos (13) | `PaeoniaOS/{docs,core,builder,gki-sdk,devices,plugin,recovery}`, `PaeoniaOS-Devices/xiaomi-xring-o1-bsp`, `Hi-Jiajun/{xiaomi-dijun-devicetree,OmniSU,xiaomi-xring-o1-kernel-modules,xiaomi-xring-o1-user-drivers,xiaomi-xring-o1-firmware}` | `python3 scripts/check_hygiene.py` (plus `python3 scripts/check_repo_hygiene.py --root . --check-dco` in the 3 `xiaomi-xring-o1-*` repos, and each repo's `make` / `unittest` suite) |
| Workspace, driver, kernel & Charlotte repos (6) | `PaeoniaOS/{PaeoniaOS,ohos-kernel-drivers,mesa-ohos}`, `PaeoniaOS-Devices/{xiaomi-xring-o1-kernel,hisilicon-charlotte-bsp,hisilicon-charlotte-kernel}` | `make verify` (`xiaomi-xring-o1-kernel`) and each repository's `.github/workflows/ci.yml` + shared `reusable-hygiene-gate.yml` |
| Organization governance repos (2) | `PaeoniaOS/.github`, `PaeoniaOS-Devices/.github` | `.github/workflows/hygiene-selfcheck.yml` (YAML syntax, `CODEOWNERS`, zero-checkout PR assistant rule) |
| Wireless research repo (1) | `Hi-Jiajun/mt6639-wifi7-dijun` | `find modules tools tests -type f -name '*.sh' -print0 \| xargs -0 -n 1 sh -n` and `python3 -m unittest discover -s tests -v` |

Compliance and build checks that apply before merging:

- All 22 public repositories require zero proprietary binaries, zero NUL bytes, zero private keys, zero personal workstation home paths (`/home/<user>/`), and valid DCO 1.1 sign-off (`git commit -s`). Automated hygiene and DCO checks run in scripts/CI across 21 repositories (all 16 dual-org repos plus 5 `Hi-Jiajun` repos); in `Hi-Jiajun/mt6639-wifi7-dijun`, CI runs `sh -n` and `unittest discover` while hygiene and DCO are verified during PR review.
- Add an `SPDX-License-Identifier:` header matching the target repository license at the top of each new source file.
- GitHub Actions `ubuntu-latest` (Ubuntu 24.04) defaults to `-D_FORTIFY_SOURCE=3`. Verify C/C++ changes locally with `-O2 -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3` plus ASan/UBSan/TSan where provided (`make CC=clang verify`, `make test-sanitizers`).
- Keep English and Simplified Chinese documentation in separate files (`.md` + `.zh-CN.md`, or `docs/` + `docs/zh/` in `PaeoniaOS/docs`) with zero dead links.

## Documentation & Cross-Repo Sync on Push / PR

Pushing code or opening a PR that adds or changes features, CLI options, stage status, device/BSP/kernel releases, or milestones is not considered complete until linked documentation is updated:

- **In-repo bilingual READMEs**: Any change to public interfaces, CLI subcommands/flags, directory layout, or build/verification commands must update both `README.md` and `README.zh-CN.md` in the same repository.
- **Cross-repo milestone & status sync**: Cross-repo milestones, new capabilities, or device stage promotions must synchronously update `PaeoniaOS/docs` (bilingual device/guide pages and `docs/public/llms.txt`), `PaeoniaOS/PaeoniaOS` (`manifests/devices.toml` and `README*.md`), `PaeoniaOS/devices` (`PORTING-MATRIX*.md` and `device.yaml`), org `profile/README*.md`, and sibling public repository cross-links.
- **`Draft` PR discipline & org PR templates**: Keep PRs in `Draft` status until local self-testing and required documentation sync are complete. Organization-wide default templates in [`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github/blob/main/.github/PULL_REQUEST_TEMPLATE.md) and [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github/blob/main/.github/PULL_REQUEST_TEMPLATE.md) enforce these checklist items automatically.

### 6-Point Release Sync Checklist for Device / BSP / Kernel Repos

1. **Official Site (`PaeoniaOS/docs`)**: Update bilingual device pages, the [Device Support Matrix](/devices/), and `docs/public/llms.txt`.
2. **Flagship Hub (`PaeoniaOS/PaeoniaOS`)**: Sync `manifests/devices.toml` and bilingual `README*.md`.
3. **Device Registry (`PaeoniaOS/devices`)**: Sync `PORTING-MATRIX.md`, `PORTING-MATRIX.zh-CN.md`, and `devices/<vendor>/<codename>/device.yaml`.
4. **Organization Profile (`PaeoniaOS-Devices/.github`)**: Update `profile/README.md` and `profile/README.zh-CN.md` (plus `PaeoniaOS/.github` when org-wide topology changes).
5. **Sibling Public `*-bsp` / `*-kernel` Cross-Links**: Align mutual links across paired public repositories and eliminate transitional "pending merge" wording.
6. **Private Repo Hygiene & Zero Blobs**: Reference private repositories (`*-overlay`, `*-firmware`, `*-dev`, `qualcomm-common`) as inline code only with zero 404 external links and zero proprietary binaries.

## Onboarding a New Silicon Team (`PaeoniaOS-Devices`)

Per [`TEAM-GOVERNANCE.md`](https://github.com/PaeoniaOS-Devices/.github/blob/main/TEAM-GOVERNANCE.md):

1. Open a New Device / Silicon Intake issue in [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) with Stage 0 or Stage 1 logs.
2. Maintainers provision the `2+2` repositories in `PaeoniaOS-Devices` (`<vendor>-<soc>-bsp` under `Apache-2.0` and `<vendor>-<soc>-kernel` under `GPL-2.0-only`, paired with `<brand>-<codename>-{overlay,firmware}` or shared cross-generation bases such as `qualcomm-common`) and grant `maintain` access to `@PaeoniaOS-Devices/team-<vendor>-<soc>`.
3. Enable `PaeoniaOS/.github/.github/workflows/reusable-hygiene-gate.yml@main` and `main` branch protection before accepting PRs.
4. Register each board under [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices).

## Brand & Visual Identity

The PaeoniaOS emblem ([`brand/BRAND.md`](https://github.com/PaeoniaOS/.github/blob/main/brand/BRAND.md)) is a flat, gradient-free 7-path peony SVG (`1024x1024` viewBox, zero raster pixels, no background box) using `#D62846`, `#F38FA3`, and `#23644C` across light and dark backgrounds. The horizontal wordmark (`HarmonyOS Sans`, Huawei Free Commercial License) is distributed only as static outlined SVG `<path>` geometry with zero `.ttf` files in Git. Keep at least 15% clearspace around the mark and never imply vendor endorsement.
