# Quickstart & Repository Map

**PaeoniaOS** is not a standalone operating system or distribution. It provides open-source BSP adaptation layers, kernel verification tooling, graphical recovery, and workspace manifests for running **HarmonyOS & OpenHarmony** on non-native ARM64 and x86_64 hardware (phones, tablets, laptops/PCs, and SBCs).

Every public repository holds 0 bytes of proprietary vendor binaries. Builds follow two routes: **Route A (Pure OSS)** compiles against upstream `OpenHarmony` (`Apache-2.0`) and `Mesa 3D`, while **Route B (Local BYOF)** combines open adaptation layers with read-only partitions pulled locally from your own unlocked device. See [Route A vs Route B (Local BYOF)](/guide/byof-workflow).

## Workspace Bootstrap

Start from [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS). `./paeonia` uses Python 3.11+ stdlib only, defaults to `--dry-run`, and only includes public repositories by default (pass `--include-private` only if you have team access to private incubation repos):

```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git && cd PaeoniaOS
./paeonia list-components
./paeonia list-devices
./paeonia show xiaomi/dijun
./paeonia init --device <vendor>/<codename> --dry-run
./paeonia init --device xiaomi/dijun --workspace ./workspace --execute
```

To fetch all public repositories with Google `repo`:

```bash
repo init -u https://github.com/PaeoniaOS/PaeoniaOS.git -b main -m manifests/default.xml
repo sync -j$(nproc)
```

::: warning Do NOT `git clone` the Organization Homepage
`https://github.com/PaeoniaOS` and `https://github.com/PaeoniaOS-Devices` are GitHub organization pages, not Git repositories. Clone [`PaeoniaOS/PaeoniaOS.git`](https://github.com/PaeoniaOS/PaeoniaOS.git) or a specific repository directly:
```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git # Workspace CLI & manifests
git clone https://github.com/PaeoniaOS/core.git      # Cross-silicon runtime
git clone https://github.com/PaeoniaOS/builder.git   # Manifest validator & offline BYOF planner
git clone https://github.com/PaeoniaOS/recovery.git  # Graphical recovery
```
:::

## Dual-Organization Layout (16 Dual-Org Public + 6 Personal Companion Repos)

Repositories are split across two GitHub organizations so cross-silicon platform code stays out of board trees and `Apache-2.0` userland stays physically separated from `GPL-2.0-only` kernel trees. The public footprint consists of **16 dual-organization public repositories** (**11** under `PaeoniaOS` and **5** under `PaeoniaOS-Devices`), complemented by **6 personal companion repositories** maintained under `Hi-Jiajun` for OS-neutral silicon K/U/F stacks and tools.

> [!NOTE]
> `PaeoniaOS/ohos-kernel-drivers` and `PaeoniaOS/mesa-ohos` are currently **Status: RFC / Directory Scaffold (No Source Code Yet)**. Their CI workflows currently run documentation and hygiene checks only until initial code lands.

Device bring-up under `PaeoniaOS-Devices` uses a **`2+2` split**: shared `<vendor>-<soc>-bsp` (`Apache-2.0`) and `<vendor>-<soc>-kernel` (`GPL-2.0-only`), paired with per-device `<brand>-<codename>-overlay` (`Apache-2.0`) and permanent-private `<brand>-<codename>-firmware`. Qualcomm targets (`SM8850`, `SM8550`, `SM8250`, `SDM660`) also share `PaeoniaOS-Devices/qualcomm-common` (private incubation). Together these tracks cover **9 chipsets and 13 confirmed active devices** — including `xiaomi/dijun` at Stage 3, `huawei/bky-w20n` (Huawei MatePad Air 2024 (Soft Light Edition)) at Stage 3, `xiaomi/jinghu` running Slot-A `3200x2136@120Hz` SceneBoard desktop and 120Hz touch, and `huawei/qingyun-l420x` at Stage 1.

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/ecosystem-map-light.svg" alt="PaeoniaOS Dual-Organization Ecosystem Map" class="vp-diagram-light" />
  <img src="/diagrams/ecosystem-map-dark.svg" alt="PaeoniaOS Dual-Organization Ecosystem Map" class="vp-diagram-dark" />
</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/ecosystem-map-light.svg" target="_blank" rel="noopener">Open Light SVG</a> | <a href="/diagrams/ecosystem-map-dark.svg" target="_blank" rel="noopener">Open Dark SVG</a></p>

Below are the **16 dual-organization public repositories** (`11` in `PaeoniaOS` and `5` in `PaeoniaOS-Devices`), followed by PR routing tables covering both the 16 dual-org repos and the 6 personal companion repos:

<RepoGrid scope="all" />

::: tip One SoC, Shared Base Repos
Devices on the same SoC do not fork separate Git branches. They share `PaeoniaOS-Devices/<vendor>-<soc>-{bsp,kernel}` (plus private `qualcomm-common` on Qualcomm chips), isolate board deltas in `profiles/<vendor>/<codename>/` or `<brand>-<codename>-overlay`, and register manifests under `PaeoniaOS/devices/devices/<vendor>/<codename>/`.
:::

### PR Routing: 16 Dual-Org Public Repositories

| Scope | Target Repository | License | Key Paths |
| :--- | :--- | :--- | :--- |
| Workspace CLI (`./paeonia`) & manifests | [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) | `Apache-2.0` | `paeonia`, `manifests/`, `Documentation/` |
| Org governance, legal & shared CI | [`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github) | `MIT` | `profile/`, `LEGAL*`, `.github/workflows/` |
| Bilingual docs & `paeoniaos.com` | [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `CC-BY-4.0` | `docs/`, `docs/zh/`, `docs/public/` |
| Cross-silicon runtime subsystems | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `Apache-2.0` | `early-bringup/`, `sidecar-runtime/`, `hybris-bridge/` |
| Manifest validator & offline BYOF planner | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `Apache-2.0` | `uniohos_builder/`, `schemas/`, `fs-tools/` |
| Pure-Python GKI 6.x verification SDK | [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `MIT` | `gki_porting_sdk/tools/` (9 CLI tools) |
| Shared OHOS kernel drivers *(RFC Scaffold)* | [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) | `GPL-2.0-only` | `accesstokenid/`, `ashmem/`, `configs/` (no code yet) |
| OHOS Mesa 3D WSI & ICD *(RFC Scaffold)* | [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) | `MIT` | `wsi-ohos/`, `turnip/`, `panvk/`, `icd/` (no code yet) |
| Device manifests & porting matrix | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `Apache-2.0` | `devices/<vendor>/<codename>/`, `PORTING-MATRIX.*` |
| Graphical recovery (`20` C11 modules) | [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `Apache-2.0` + `MIT` | `core/` (LVGL v9.2, Fastbootd, HDC, `liblp`) |
| Optional isolated plugins | [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | Multi-license | `plugins/<plugin-id>/`, `registry/plugins.json` |
| Silicon org & `2+2` team governance | [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github) | `MIT` | `TEAM-GOVERNANCE*`, `profile/` |
| XRING O1 HALs & `dijun` profile | [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) | `Apache-2.0` | `common/`, `profiles/xiaomi/dijun/` |
| XRING O1 Linux 6.18 patches & overlays | [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | `GPL-2.0-only` | `patches/`, `overlays/`, `kmod/` |
| Kirin 9000C / Qingyun L420x BSP | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | `Apache-2.0` | `common/display-vdi/`, `profiles/huawei/qingyun-l420x/` |
| Kirin 9000C kernel baseline & `ION` | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | `GPL-2.0-only` | `patches/`, `dts/huawei/qingyun-l420x/`, `modules/ion/` |

### PR Routing: 6 Personal Companion Repositories (`Hi-Jiajun/*`)

| Scope | Target Repository | License | Key Paths |
| :--- | :--- | :--- | :--- |
| XRING O1 K-track kernel modules | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | `xring-modules/`, `kernel-patches/`, `tests/kunit/` |
| XRING O1 U-track userspace drivers | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `MIT` (`modem-gpl2/`: `GPL-2.0-only`) | `vpu-stateless/`, `npu-nnrt/`, `camera-cdi/`, `modem-gpl2/` |
| Zero-blob F-track firmware tools | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | `cirrus-csdsp/`, `vdsp-xrp/`, `isp-overlay/` |
| `dijun` base DeviceTree & KMI symvers | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only` (`MIT` tools) | `base.dts`, 8 `dtbo/*.dts`, 5 branches |
| Native kernel policy gate (`OmniSU`) | [`Hi-Jiajun/OmniSU`](https://github.com/Hi-Jiajun/OmniSU) | `GPL-2.0-only` + `Apache-2.0` | `kmod/` isolated from `userspace/` & `manager-app/` |
| `MT6639` Wi-Fi 7 / LE Audio research | [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `GPL-3.0` | Wireless modules, patches, verification guides |

## Workstation Prerequisites

Use a 64-bit Linux host (`Ubuntu 24.04`, `Debian 12+`, `Arch Linux`, or `Fedora`) with:

| Group | Packages / Tools | Used For |
| :--- | :--- | :--- |
| Runtime & VCS | `python3 >= 3.11`, `git`, `make`, `repo` | `./paeonia`, `paeonia-builder`, `gki-sdk`, tests |
| C/C++ toolchain | `clang`, `lld`, `llvm` | `core`, `recovery`, `plugin`, host sanitizers |
| DeviceTree & kernel | `device-tree-compiler` (`dtc`), `bc`, `flex`, `bison` | `.dts`/`.dtbo` overlays and Linux 6.x builds |
| Partition tools | `erofs-utils`, AOSP `lpdump`/`lpunpack`/`lpmake` | Dynamic `super` partitions and EROFS images |
| Device transport | `fastboot`, OpenHarmony `hdc`, `adb` | Inactive-slot flashing and diagnostic logs |

Set your Git identity before committing so `git commit -s` writes a valid DCO 1.1 `Signed-off-by:` trailer:

```bash
git config --global user.name "YourGitHubHandle"
git config --global user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
```

## Offline Verification

All checks below run locally with no device attached:

::: code-group

```bash [PaeoniaOS]
git clone https://github.com/PaeoniaOS/PaeoniaOS.git
cd PaeoniaOS

python3 -B -m unittest discover -s tests -v
./paeonia list-components
./paeonia list-devices
./paeonia init --device xiaomi/dijun --dry-run
```

```bash [builder]
git clone https://github.com/PaeoniaOS/builder.git
cd builder
python3 -m venv .venv && source .venv/bin/activate
pip install -e .

# Validate reference manifest & print offline dry-run plan (planner only; no image build)
paeonia-builder validate-device examples/dijun-reference.yaml
paeonia-builder open-base-info --arch arm64
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run

python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [gki-sdk]
git clone https://github.com/PaeoniaOS/gki-sdk.git
cd gki-sdk
python3 -m venv .venv && source .venv/bin/activate
pip install -e .

python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [core]
git clone https://github.com/PaeoniaOS/core.git
cd core

python3 scripts/check_hygiene.py
make -C device-parts/bootanimation/native-player test-cpu
```

```bash [recovery]
git clone https://github.com/PaeoniaOS/recovery.git
cd recovery

make CC=clang verify
```

```bash [plugin]
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin

make hygiene && make all && make test
```

:::

## Next Pages

- Bringing up a board: read [Storage Layout & `super` Orchestration](/guide/storage-and-partitions), then work through [Device Porting Guide (Stage 0-4)](/guide/porting-guide).
- Architecture internals: see [Architecture Overview](/architecture/overview), [Boot & Storage](/architecture/boot-and-storage), and [Graphics & Sidecar](/architecture/graphics-and-sidecar).
- Builds & flashing: check [CI Builds & Local Compilation](/guide/ci-and-building) and [Ops & Support](/ops/).
- Device status: browse [Device Support Matrix](/devices/), [Xiaomi 15S Pro (`dijun`)](/devices/xiaomi-dijun), [Huawei MatePad Air 2024 (Soft Light Edition) (`BKY-W20N`)](/devices/huawei-bky-w20n), and [Huawei Qingyun L420x](/devices/huawei-qingyun-l420x).
- Upstream links & compliance: review [Upstream References](/community/references), [Compliance & BYOF Policy](/legal/compliance), and [Contributing, DCO & Governance](/community/contributing).
