# Contributing, DCO Sign-off & Team Governance

Contributions across [`UniOHOS`](https://github.com/UniOHOS) and [`UniOHOS-Devices`](https://github.com/UniOHOS-Devices) follow a lightweight, consistent engineering workflow designed to protect contributors and keep every repository clean.

## 1. Developer Certificate of Origin (DCO 1.1)

Every commit must include a [DCO 1.1](https://developercertificate.org/) `Signed-off-by:` trailer (`git commit -s`). Using your GitHub no-reply address is recommended if you prefer not to expose a personal email in public Git history (standard personal or work emails are also accepted by CI):

```bash
git config user.name "YourGitHubHandle"
git config user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
git commit -s -m "feat(vdi): add panel mode timing parser"
```

## 2. Where Your Change Belongs (Zero-Duplication Routing)

| Type of Contribution | Target Repository | License |
| :--- | :--- | :--- |
| Cross-silicon runtime (`early-bringup`, `sidecar-runtime`, `hybris-bridge`, `android-container`, `device-parts`) | [`UniOHOS/core`](https://github.com/UniOHOS/core) | `Apache-2.0` |
| Cross-silicon graphical recovery core (`LVGL`, `Fastbootd`, `HDC Sideload`, `liblp`) | [`UniOHOS/recovery`](https://github.com/UniOHOS/recovery) | `Apache-2.0` |
| Host device testing, mirroring, log redaction forensics & automation workbench | [`UniOHOS/uniodeck`](https://github.com/UniOHOS/uniodeck) | `Apache-2.0` |
| Device manifest schema, `uniohos-builder` CLI, generic `fs-tools`, `hotbind` harness | [`UniOHOS/builder`](https://github.com/UniOHOS/builder) | `Apache-2.0` |
| Pure-Python GKI ABI/KMI/KCFI/BTF/FDT verification scripts | [`UniOHOS/gki-sdk`](https://github.com/UniOHOS/gki-sdk) | `MIT` |
| Device manifest (`devices/<vendor>/<codename>/device.yaml`, `capabilities.json`) | [`UniOHOS/devices`](https://github.com/UniOHOS/devices) | `Apache-2.0` |
| Optional standalone multi-license plugins (`plugins/<id>/`) | [`UniOHOS/plugin`](https://github.com/UniOHOS/plugin) | Per-plugin |
| Bilingual documentation portal & architecture guides | [`UniOHOS/docs`](https://github.com/UniOHOS/docs) | `CC-BY-4.0` |
| SoC-specific userland adapters (`common/`) & board profiles (`profiles/<vendor>/<codename>/`) | `UniOHOS-Devices/<vendor>-<soc>-bsp` | `Apache-2.0` |
| Pure-text `.dts`/`.dtsi`/`.asl` overlays, kernel patch stacks, out-of-tree `.ko` C sources | `UniOHOS-Devices/<vendor>-<soc>-kernel` | `GPL-2.0-only` |

See the complete 20-repository routing table in [Quickstart & Repository Map](/guide/getting-started), OS-neutral silicon tracks in [Open-Silicon K/U/F Replacement Tracks](/architecture/open-silicon-tracks), and the priority work queues in [Engineering Roadmap](/community/roadmap).

## 3. Pre-PR Local Verification Checklist

Before opening a Pull Request:

1. **Run the Target Repository's Local Verification Entry Point**:
   Run the check defined by your target repository's README and CI workflow before opening a Pull Request:

   | Repository Group | Repositories | Local Verification Entry Point |
   | :--- | :--- | :--- |
   | **Standard `check_hygiene.py` Repositories (`13` repos)** | `UniOHOS/{docs,core,builder,gki-sdk,devices,plugin,recovery}`, `UniOHOS-Devices/xiaomi-xring-o1-bsp`, `Hi-Jiajun/{xiaomi-dijun-devicetree,unisu,xiaomi-xring-o1-kernel-modules,xiaomi-xring-o1-user-drivers,xiaomi-xring-o1-firmware}` | `python3 scripts/check_hygiene.py` (plus `python3 scripts/check_repo_hygiene.py --root . --check-dco` in the 3 `xiaomi-xring-o1-*` chip repos and each repo's `make` / `unittest` suite) |
   | **Organization Governance Repositories (`2` repos)** | `UniOHOS/.github`, `UniOHOS-Devices/.github` | Validated by `.github/workflows/hygiene-selfcheck.yml` (YAML syntax, `CODEOWNERS`, zero-checkout PR assistant rule) |
   | **UnioDeck Workbench (`1` repo)** | `UniOHOS/uniodeck` | In-repo hygiene/DCO job in `.github/workflows/ci.yml`, plus `cargo test --workspace`, `make -C device-agent host`, and `pnpm --filter @uniodeck/ui test` |
   | **XRING O1 Kernel & Kirin Bootstrap (`3` repos)** | `UniOHOS-Devices/xiaomi-xring-o1-kernel`, `UniOHOS-Devices/hisilicon-kirin9000c-{bsp,kernel}` | `make verify` (for `xiaomi-xring-o1-kernel`) and each repository's `.github/workflows/ci.yml` + shared `reusable-hygiene-gate.yml` |
   | **MT6639 Wireless Research (`1` repo)** | `Hi-Jiajun/mt6639-wifi7-dijun` | `find modules tools tests -type f -name '*.sh' -print0 \| xargs -0 -n 1 sh -n` and `python3 -m unittest discover -s tests -v` |

   - **Contributor Compliance Obligation (All `20` Repositories)**: Regardless of each repository's CI automation granularity, every contribution across all 20 repositories must obey zero proprietary binaries (respecting registered repository allowlists), zero NUL bytes, zero private keys, zero personal workstation paths (`/home/<user>/`), and valid DCO 1.1 `Signed-off-by: Name <email>` sign-off (`git commit -s`).
   - **Actual CI Automated Gate Coverage (`19` Automated Hygiene/DCO Repos vs `1` Manual-Review Repo)**: Automated hygiene and DCO 1.1 checks run in scripts/CI across the first `19` repositories (`13` dual-org repos using shared `reusable-hygiene-gate.yml` + `UniOHOS/uniodeck` independent `.github/workflows/ci.yml` + `3` XRING O1 K/U/F chip repos + `Hi-Jiajun/unisu` + `Hi-Jiajun/xiaomi-dijun-devicetree`). In `Hi-Jiajun/mt6639-wifi7-dijun`, `.github/workflows/ci.yml` currently runs only Shell syntax checks (`sh -n`) and Python offline unit tests (`unittest discover`), while DCO 1.1 and hygiene compliance are verified during manual PR review.
2. **Add Matching SPDX Headers**: Place `SPDX-License-Identifier:` matching the target repository license at the top of new source files.
3. **Compile & Test C/C++ with Ubuntu 24.04 Hardening**: CI runs on `ubuntu-latest` (Ubuntu 24.04), which defaults to `-D_FORTIFY_SOURCE=3`. Verify host tests locally with `-O2 -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3` plus ASan/UBSan/TSan where provided (`make CC=clang verify`, `make test-sanitizers`).
4. **Keep Documentation Bilingual & Link-Safe**: Public repositories use pure-English primary Markdown files paired with standalone `.zh-CN.md` (or `docs/zh/` in `UniOHOS/docs`) files.

## 4. Onboarding a New Silicon Team (`UniOHOS-Devices`)

Per [`TEAM-GOVERNANCE.md`](https://github.com/UniOHOS-Devices/.github/blob/main/TEAM-GOVERNANCE.md):

1. Open a **New Device / Silicon Intake** issue in [`UniOHOS/.github/issues`](https://github.com/UniOHOS/.github/issues) with Stage 0 or Stage 1 evidence.
2. Core maintainers create `<vendor>-<soc>-bsp` (`Apache-2.0`) and `<vendor>-<soc>-kernel` (`GPL-2.0-only`) in `UniOHOS-Devices` and grant `Maintain` access to `@UniOHOS-Devices/team-<vendor>-<soc>`.
3. Enable `UniOHOS/.github/.github/workflows/reusable-hygiene-gate.yml@main` and `main` branch protection before accepting PRs.
4. Register each supported board under [`UniOHOS/devices`](https://github.com/UniOHOS/devices).

## 5. Brand & Visual Identity Quick Reference

The official UniOHOS emblem ([`brand/BRAND.md`](https://github.com/UniOHOS/.github/blob/main/brand/BRAND.md)) uses pure vector geometry (`1024x1024` viewBox, zero raster pixels): Deep Obsidian squircle `#090D16`, Pure White upper O-ring `#FFFFFF`, and Cobalt Blue lower U-cradle arc `#0A59F7`. Keep at least 15% clearspace around the mark and never imply official vendor endorsement.
