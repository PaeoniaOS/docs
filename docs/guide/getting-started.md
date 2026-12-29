# Quickstart & Repository Map

**PaeoniaOS** is not a standalone operating system or distribution. It provides open-source BSP adaptation layers, kernel verification tooling, graphical recovery, and workspace manifests for running **HarmonyOS & OpenHarmony** on non-native ARM64 and x86_64 hardware (phones, tablets, laptops/PCs, and SBCs).

Every public repository holds 0 bytes of proprietary vendor binaries. Builds follow two routes: **Route A (Pure OSS)** compiles against upstream `OpenHarmony` (`Apache-2.0`) and `Mesa 3D`, while **Route B (Local BYOF)** combines open adaptation layers with read-only partitions pulled locally from your own unlocked device. See [Route A vs Route B (Local BYOF)](/guide/byof-workflow).

## Workspace Bootstrap

Start from [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS). `./paeonia` uses Python 3.11+ stdlib only and defaults to `--dry-run`:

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
git clone https://github.com/PaeoniaOS/builder.git   # Manifest validator & BYOF planner
git clone https://github.com/PaeoniaOS/recovery.git  # Graphical recovery
```
:::

## Dual-Organization Layout (22 Public Repositories)

Repositories are split across two GitHub organizations so cross-silicon platform code stays out of board trees and `Apache-2.0` userland stays physically separated from `GPL-2.0-only` kernel trees. The active public surface spans **22 repositories**: **11** under `PaeoniaOS` (including `PaeoniaOS/PaeoniaOS`, `ohos-kernel-drivers`, and `mesa-ohos`), **5** under `PaeoniaOS-Devices`, and **6** `Hi-Jiajun` K/U/F and companion repositories.

Device bring-up under `PaeoniaOS-Devices` uses a **`2+2` split**: shared `<vendor>-<soc>-bsp` (`Apache-2.0`) and `<vendor>-<soc>-kernel` (`GPL-2.0-only`), paired with per-device `<brand>-<codename>-overlay` (`Apache-2.0`) and permanent-private `<brand>-<codename>-firmware`. Qualcomm targets (`SM8850`, `SM8550`, `SM8250`, `SDM660`) also share [`PaeoniaOS-Devices/qualcomm-common`](https://github.com/PaeoniaOS-Devices/qualcomm-common) (private incubation). Together these tracks cover **9 chipsets and 13 confirmed active devices** — including `xiaomi/dijun` at Stage 3, `huawei/bky-w20n` (Huawei MatePad Air 2024 (Soft Light Edition)) at Stage 3, `xiaomi/jinghu` running Slot-A `3200x2136@120Hz` SceneBoard desktop and 120Hz touch, and `huawei/qingyun-l420x` at Stage 1.

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/ecosystem-map-light.svg" alt="PaeoniaOS 22-Repository Dual-Organization Ecosystem" class="vp-diagram-light" />
  <img src="/diagrams/ecosystem-map-dark.svg" alt="PaeoniaOS 22-Repository Dual-Organization Ecosystem" class="vp-diagram-dark" />
</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/ecosystem-map-light.svg" target="_blank" rel="noopener">Open Light SVG</a> | <a href="/diagrams/ecosystem-map-dark.svg" target="_blank" rel="noopener">Open Dark SVG</a></p>

Below are the `16` dual-organization public repositories (`11` in `PaeoniaOS` and `5` in `PaeoniaOS-Devices`); all `22` active public repositories including the `6` `Hi-Jiajun` K/U/F and companion tracks are listed in the routing table that follows:

<RepoGrid scope="all" />

::: tip One SoC, Shared Base Repos
Devices on the same SoC do not fork separate Git branches. They share `PaeoniaOS-Devices/<vendor>-<soc>-{bsp,kernel}` (plus `qualcomm-common` on Qualcomm chips), isolate board deltas in `profiles/<vendor>/<codename>/` or `<brand>-<codename>-overlay`, and register manifests under `PaeoniaOS/devices/devices/<vendor>/<codename>/`.
:::

### PR Routing Table (22 Public Repositories)

| Change Scope | Target Repository | License | Primary Paths |
| :--- | :--- | :--- | :--- |
| Workspace CLI (`./paeonia`), `repo` manifest, or global device/component index | [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) | `Apache-2.0` | `paeonia`, `manifests/{default.xml,components.toml,devices.toml}`, `Documentation/` |
| Org governance, legal/device guidelines, shared CI, or brand assets | [`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github) | `MIT` | `profile/README.*`, `LEGAL*`, `DEVICE-GUIDELINES*`, `.github/workflows/reusable-*` |
| Bilingual docs, guides, diagrams, or `llms.txt` | [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `CC-BY-4.0` | `docs/` (EN), `docs/zh/` (ZH), `docs/public/` |
| Cross-silicon PID1, Sidecar, GPU bridge, container, or bootanimation | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `Apache-2.0` | `early-bringup/`, `sidecar-runtime/`, `hybris-bridge/`, `android-container/`, `device-parts/` |
| `paeonia-builder` CLI, JSON schema, `fs-tools`, or `MS_BIND` hot-mount debug tool | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `Apache-2.0` | `uniohos_builder/`, `schemas/device.schema.json`, `fs-tools/`, `harness/` |
| GKI 6.x offline ABI/KMI/KCFI/BTF/DTBO checks | [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `MIT` | `gki_porting_sdk/tools/` (9 CLI tools + `_elfmod.py`) |
| Shared OHOS kernel drivers and LTS Kconfig fragments | [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) | `GPL-2.0-only` | `accesstokenid/`, `ashmem/`, `ion-compat/`, `configs/{5.10,6.6,6.12,6.18}/` |
| OpenHarmony Mesa 3D WSI, Vulkan ICD templates, and GPU recipes | [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) | `MIT` | `wsi-ohos/`, `turnip/`, `panvk/`, `venus/`, `icd/`, `scripts/` |
| Device manifests (`device.yaml`) and porting matrix | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `Apache-2.0` | `devices/<vendor>/<codename>/` (`device.yaml`, `capabilities.json`, `tier0-preload.txt`), `PORTING-MATRIX.*` |
| Chipset-agnostic graphical recovery (`20` C11 modules) | [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `Apache-2.0` + `MIT` | `core/` (`rec_ui`, `rec_charger`, `rec_boot_ctrl`, `rec_log_export`, `paeonia_vec_raster`, `Fastbootd`, `HDC`) |
| Optional copyleft or mixed-license feature plugins | [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | Multi-license | `plugins/<plugin-id>/`, `registry/plugins.json` (e.g. `cb1-hdr`) |
| Silicon org rules, `2+2` visibility rules, or per-SoC team governance | [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github) | `MIT` | `TEAM-GOVERNANCE*`, silicon team onboarding standards |
| XRING O1 HALs, `recovery-platform`, or `dijun` board profile | [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) | `Apache-2.0` | `common/` (12 HALs + 10 host-tested recovery bindings / 25 files), `profiles/xiaomi/dijun/` |
| XRING O1 Linux 6.18 OpenHarmony kernel patches, overlays, or `.ko` | [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | `GPL-2.0-only` | `patches/`, `overlays/`, `kmod/` |
| HiSilicon Kirin 9000C / Qingyun L420x PC userspace BSP | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | `Apache-2.0` | `common/display-vdi/`, `profiles/huawei/qingyun-l420x/` (GPL-3.0 HDI VDI excluded) |
| Kirin 9000C kernel baseline, config fragment, or optional `ION` `.ko` | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | `GPL-2.0-only` | `patches/` (unmodified UOS `5.10.97` empty series + defconfig fragment), `dts/huawei/qingyun-l420x/`, `modules/ion/` |
| OS-neutral XRING O1 K-track kernel modules & KUnit gates | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | `xring-modules/`, `kernel-patches/`, `tests/kunit/`, L1-L3 gates |
| OS-neutral XRING O1 U-track userspace drivers (VPU/NPU/Batt/RIL) | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `Apache-2.0 OR MIT` (`modem-gpl2/` `GPL-2.0-only`) | `open-batterysecret/`, `vpu-stateless/`, `npu-nnrt/`, `npu-timvx-aot/`, `camera-cdi/`, `modem-gpl2/` |
| Zero-blob F-track firmware safety tools (`F-1`/`F-2`/`F-3`) | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | `cirrus-csdsp/`, `vdsp-xrp/`, `isp-overlay/` (0 vendor binaries) |
| `dijun` base DeviceTree (`base.dts` + `8` DTBOs) or KMI symvers | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only` | 5 branches (`main`, `hyperos-2-6.6-oss`, `hyperos-3-6.6`, `hyperos-4-6.18`, `custom-6.18`) |
| Native kernel policy gate & 4D runtime privilege broker (`OmniSU`) | [`Hi-Jiajun/OmniSU`](https://github.com/Hi-Jiajun/OmniSU) | `GPL-2.0-only` + `Apache-2.0` | `kmod/` (`GPL-2.0-only`) separated from `userspace/` / `manager-app/` (`Apache-2.0`) |
| MT6639 Wi-Fi 7 / 6GHz EHT / LE Audio research on `dijun`/`violin`/`jinghu` | [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `GPL-3.0` | Wireless research modules, patches, and host verification guides |

## Workstation Prerequisites

Use a 64-bit Linux host (`Ubuntu 24.04`, `Debian 12+`, `Arch Linux`, or `Fedora`) with:

| Group | Packages / Tools | Used For |
| :--- | :--- | :--- |
| Core runtime & VCS | `python3 >= 3.11` (`>= 3.9` for `builder`/`gki-sdk`), `git`, `make`, `repo` (optional) | `./paeonia`, `paeonia-builder`, `gki-sdk`, hygiene gates, unit tests |
| C/C++ toolchain | `clang`, `lld`, `llvm` (`-D_FORTIFY_SOURCE=3` ready) | Compiling `core`, `recovery`, `plugin`, and host ASan/UBSan/TSan suites |
| DeviceTree & kernel | `device-tree-compiler` (`dtc`), `bc`, `flex`, `bison` | Compiling `.dts`/`.dtbo` overlays and Linux 6.x kernel trees |
| Partition & image tools | `erofs-utils` (`mkfs.erofs`, `fsck.erofs`), AOSP `lpdump`/`lpunpack`/`lpmake` | Inspecting and repacking `super` dynamic partitions and EROFS images |
| Device transport | `fastboot`, OpenHarmony `hdc`, `adb` (optional) | Flashing inactive slots, pulling early logs, running hotbind tests |

Set your Git identity before committing so `git commit -s` writes a valid DCO 1.1 `Signed-off-by:` trailer:

```bash
git config --global user.name "YourGitHubHandle"
git config --global user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
```

## Offline Verification

All checks below run locally with no device attached:

::: code-group

```bash [PaeoniaOS/PaeoniaOS]
git clone https://github.com/PaeoniaOS/PaeoniaOS.git
cd PaeoniaOS

# Validate manifests and CLI without cloning device repos
python3 -B -m unittest discover -s tests -v
./paeonia list-components
./paeonia list-devices
./paeonia init --device xiaomi/dijun --dry-run
```

```bash [PaeoniaOS/builder]
git clone https://github.com/PaeoniaOS/builder.git
cd builder
pip install -e .

# Validate the Xiaomi 15S Pro (dijun) reference manifest
paeonia-builder validate-device examples/dijun-reference.yaml

# Inspect Route A (Pure OSS) OpenHarmony rootfs specification
paeonia-builder open-base-info --arch arm64

# Generate the 5-step offline dry-run BYOF plan
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run

# Run unit tests and repository hygiene checks
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [PaeoniaOS/gki-sdk]
git clone https://github.com/PaeoniaOS/gki-sdk.git
cd gki-sdk
pip install -e .

# Run pure-Python unit tests (zero third-party dependencies)
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [PaeoniaOS/core]
git clone https://github.com/PaeoniaOS/core.git
cd core

# Run repository hygiene gate and native bootanimation CPU self-test
python3 scripts/check_hygiene.py
make -C device-parts/bootanimation/native-player test-cpu
```

```bash [PaeoniaOS/recovery]
git clone https://github.com/PaeoniaOS/recovery.git
cd recovery

# Run hygiene check plus 3-mode host verification (Normal, ASan+UBSan, TSan)
make CC=clang verify
```

```bash [PaeoniaOS/plugin]
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin

# Run hygiene check, build generic + xring-o1 sinks, and run host tests
make hygiene && make all && make test
```

:::

## Next Pages

- Bringing up a board: read [Storage Layout & `super` Orchestration](/guide/storage-and-partitions), then work through [Device Porting Guide (Stage 0-4)](/guide/porting-guide).
- Architecture internals: see [Architecture Overview](/architecture/overview), [Boot & Storage](/architecture/boot-and-storage), and [Graphics & Sidecar](/architecture/graphics-and-sidecar).
- Builds & flashing: check [CI Builds & Local Compilation](/guide/ci-and-building) and [Ops & Support](/ops/).
- Device status: browse [Device Support Matrix](/devices/), [Xiaomi 15S Pro (`dijun`)](/devices/xiaomi-dijun), [Huawei MatePad Air 2024 (Soft Light Edition) (`BKY-W20N`)](/devices/huawei-bky-w20n), and [Huawei Qingyun L420x](/devices/huawei-qingyun-l420x).
- Compliance & contributions: review [Compliance & BYOF Policy](/legal/compliance) and [Contributing, DCO & Governance](/community/contributing).
