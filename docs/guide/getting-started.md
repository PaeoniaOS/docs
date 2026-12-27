# Quickstart & Repository Map

This page gives you a practical map of the **PaeoniaOS** dual-organization layout, local workstation prerequisites, and an offline verification run you can execute without touching any device.

## 1. What PaeoniaOS Provides

**PaeoniaOS** is not a standalone operating system or distribution. It is an open-source porting project providing hardware adaptation layers (BSP), kernel verification tools, graphical recovery, and testing tooling for running **HarmonyOS & OpenHarmony** on non-native hardware (ARM64 and x86_64 phones, tablets, laptops/PCs, and SBCs).

To stay strictly open-source while supporting real consumer devices, the project separates two porting approaches:

- **Approach A (Pure Open-Source OpenHarmony Base)**: Builds directly on upstream open-source `OpenHarmony` (`Apache-2.0`) with zero proprietary blobs. Suitable for early bring-up, kernel validation, DRM/KMS bring-up, open-source Mesa graphics, and open driver development.
- **Approach B (Local BYOF Synthesis)**: Enables `OpenHarmony / HarmonyOS` ports on your own unlocked device by combining your device's local read-only partitions (**BYOF**, Bring Your Own Firmware) with PaeoniaOS open-source adaptation layers on your own computer. PaeoniaOS never hosts or redistributes commercial images or firmware blobs.

See [Approach A vs Approach B (BYOF)](/guide/byof-workflow) for the detailed comparison.

## 2. Dual-Organization & 19-Repository Ecosystem Map

PaeoniaOS splits repositories across two GitHub organizations so cross-silicon platform code never gets duplicated inside board ports and `Apache-2.0` userland stays physically separated from `GPL-2.0-only` kernel trees. The active ecosystem spans **`16+1` exported public repositories** (`8` `PaeoniaOS` + `3` exported `PaeoniaOS-Devices` + `5` exported `Hi-Jiajun` + `1` companion `Hi-Jiajun/mt6639-wifi7-dijun`; alongside `2` HiSilicon Charlotte Stage 1 source repositories `hisilicon-charlotte-{bsp,kernel}` totaling **19 GitHub public repos**; former `PaeoniaOS/uniodeck` transitioned to private maintenance):

<div class="paeonia-diagram-wrap">

![PaeoniaOS 19-Repository Architecture](/diagrams/ecosystem-map.svg)

</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/ecosystem-map.svg" target="_blank" rel="noopener">View full-size SVG diagram</a></p>

::: warning Do NOT `git clone` the Organization Homepage
`https://github.com/PaeoniaOS` and `https://github.com/PaeoniaOS-Devices` are **GitHub organization pages**, not Git repositories. Running `git clone https://github.com/PaeoniaOS` will fail. Always clone a specific repository:
```bash
git clone https://github.com/PaeoniaOS/docs.git       # Documentation site
git clone https://github.com/PaeoniaOS/core.git       # Cross-silicon runtime
git clone https://github.com/PaeoniaOS/builder.git    # Manifest validator & BYOF planner
git clone https://github.com/PaeoniaOS/recovery.git   # Graphical recovery
```
:::

Dual-organization repository cards (`13` public repositories across `PaeoniaOS` and `PaeoniaOS-Devices`; all `19` repositories including the `6` companion tracks are indexed in the table below):

<RepoGrid scope="all" />

::: tip One SoC, One Pair of Repositories
Devices sharing the same silicon family do not fork separate Git branches. They share `PaeoniaOS-Devices/<vendor>-<soc>-bsp/common/` and isolate board deltas under `profiles/<vendor>/<codename>/`, while each device registers its manifest under `PaeoniaOS/devices/devices/<vendor>/<codename>/`.
:::

### What You Want to Do -> Target Repository for PRs

| What You Want to Change | Target Repository | License | Notes & Primary Paths |
| :--- | :--- | :--- | :--- |
| **Update org governance, shared CI, or brand assets** | [`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github) | `MIT` | `profile/README.*`, `LEGAL*`, `DEVICE-GUIDELINES*`, `.github/workflows/reusable-*` |
| **Improve bilingual docs, guides, diagrams, or `llms.txt`** | [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `CC-BY-4.0` | `docs/` (EN) + `docs/zh/` (ZH) + `docs/public/` |
| **Modify cross-silicon PID1, Sidecar, GPU bridge, Container, or Bootanim** | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `Apache-2.0` | `early-bringup/`, `sidecar-runtime/`, `hybris-bridge/`, `android-container/`, `device-parts/` |
| **Update `paeonia-builder` CLI, JSON schema, `fs-tools`, or `hotbind`** | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `Apache-2.0` | `uniohos_builder/`, `schemas/device.schema.json`, `fs-tools/`, `harness/` |
| **Enhance GKI 6.x offline ABI/KMI/KCFI/BTF/DTBO checks** | [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `MIT` | `gki_porting_sdk/tools/` (9 CLI tools + `_elfmod.py`) |
| **Register a new supported device manifest (`device.yaml`)** | [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `Apache-2.0` | `devices/<vendor>/<codename>/` (`device.yaml`, `capabilities.json`, `tier0-preload.txt`) |
| **Improve chipset-agnostic graphical recovery (`20` C11 modules)** | [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `Apache-2.0` + `MIT` | `core/` (`rec_ui`, `rec_charger`, `rec_boot_ctrl`, `rec_log_export`, `paeonia_vec_raster`, `Fastbootd`, `HDC`) |
| **Add an optional copyleft / mixed-license feature plugin** | [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | Multi-license | `plugins/<plugin-id>/` + `registry/plugins.json` (e.g., `cb1-hdr`) |
| **Propose silicon org rules or per-SoC team governance** | [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github) | `MIT` | `TEAM-GOVERNANCE*`, silicon team onboarding standards |
| **Adapt XRING O1 HALs, `recovery-platform`, or `dijun` board profile** | [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) | `Apache-2.0` | `common/` (12 HALs + 10 host-tested recovery bindings / 25 files) + `profiles/xiaomi/dijun/` |
| **Patch XRING O1 Linux 6.18 OpenHarmony kernel, overlays, or `.ko`** | [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | `GPL-2.0-only` | `patches/`, `overlays/`, `kmod/` |
| **Bring up HiSilicon Kirin 9000C / Qingyun L420x PC userspace BSP** | [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) | `Apache-2.0` | `common/display-vdi/` + `profiles/huawei/qingyun-l420x/` (GPL-3.0 HDI VDI excluded) |
| **Maintain Kirin 9000C kernel baseline, config fragment, or optional `ION` `.ko`** | [`PaeoniaOS-Devices/hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | `GPL-2.0-only` | `patches/` (unmodified UOS `5.10.97` empty series + defconfig fragment), `dts/huawei/qingyun-l420x/`, `modules/ion/` |
| **Develop OS-neutral XRING O1 K-track kernel modules & KUnit gates** | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | `xring-modules/`, `kernel-patches/`, `tests/kunit/`, L1-L3 gates |
| **Develop OS-neutral XRING O1 U-track userspace drivers (VPU/NPU/Batt/RIL)** | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `Apache-2.0 OR MIT` (`modem-gpl2/` `GPL-2.0-only`) | `open-batterysecret/`, `vpu-stateless/`, `npu-nnrt/`, `npu-timvx-aot/`, `camera-cdi/`, `modem-gpl2/` |
| **Develop zero-blob F-track firmware safety tools (`F-1`/`F-2`/`F-3`)** | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | `cirrus-csdsp/`, `vdsp-xrp/`, `isp-overlay/` (0 vendor binaries) |
| **Edit `dijun` base DeviceTree (`base.dts` + `8` DTBOs) or KMI symvers** | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only` | 5 branches (`main`, `hyperos-2-6.6-oss`, `hyperos-3-6.6`, `hyperos-4-6.18`, `custom-6.18`) |
| **Work on native kernel policy gate & 4D runtime privilege broker (`OmniSU`)** | [`Hi-Jiajun/OmniSU`](https://github.com/Hi-Jiajun/OmniSU) | `GPL-2.0-only` + `Apache-2.0` | `kmod/` (GPL-2.0-only) separated from `userspace/` / `manager-app/` (Apache-2.0) |
| **Research MT6639 Wi-Fi 7 / 6GHz EHT / LE Audio on `dijun`/`violin`/`jinghu`** | [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `GPL-3.0` | Wireless research modules, patches, and host verification guides |

## 3. Workstation Prerequisites

Install the baseline host tools on a 64-bit Linux workstation (`Ubuntu 24.04`, `Debian 12+`, `Arch Linux`, or `Fedora`):

| Tooling Group | Packages / Tools | Used For |
| :--- | :--- | :--- |
| **Core Runtime & Scripting** | `python3 >= 3.9`, `git`, `make` | `paeonia-builder`, `gki-sdk`, hygiene gates, and test suites |
| **C/C++ Toolchain** | `clang`, `lld`, `llvm` (`-D_FORTIFY_SOURCE=3` ready) | Compiling `core`, `recovery`, `plugin`, and host ASan/UBSan/TSan tests |
| **DeviceTree & Kernel** | `device-tree-compiler` (`dtc`), `bc`, `flex`, `bison` | Compiling `.dts`/`.dtbo` overlays and Linux 6.x kernel trees |
| **Partition & Image Tools** | `erofs-utils` (`mkfs.erofs`, `fsck.erofs`), AOSP `lpdump`/`lpunpack`/`lpmake` | Inspecting and repacking `super` dynamic partitions and read-only EROFS images |
| **Device Communication** | `fastboot`, OpenHarmony `hdc`, `adb` (optional) | Flashing target slots, reading early logs, and running hotbind tests |

Configure your Git identity once so every commit carries a valid DCO 1.1 `Signed-off-by:` trailer:

```bash
git config --global user.name "YourGitHubHandle"
git config --global user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
```

## 4. Offline Verification

Run the declarative device validator, BYOF planner, and pure-Python GKI SDK test suites locally with zero device risk:

::: code-group

```bash [PaeoniaOS/builder]
git clone https://github.com/PaeoniaOS/builder.git
cd builder
pip install -e .

# Validate the Xiaomi 15S Pro (dijun) reference manifest
paeonia-builder validate-device examples/dijun-reference.yaml

# Inspect Approach A pure open-source rootfs specification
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

## 5. Where to Go Next

- **Bringing up a new device**: Start with [Storage Layout & `super` Orchestration](/guide/storage-and-partitions), then follow the [Device Porting Guide (Stage 0-4)](/guide/porting-guide).
- **Understanding internals**: Read the [Architecture Overview](/architecture/overview) and the subsystem guides on [Boot & Storage](/architecture/boot-and-storage) and [Graphics & Sidecar](/architecture/graphics-and-sidecar).
- **CI & local builds**: Read [CI Builds & Local Compilation](/guide/ci-and-building) to understand GitHub Actions builds vs local BYOF synthesis.
- **Flashing & troubleshooting**: Jump to [Ops & Support](/ops/) for flashing safety, `hdc` sideloading, diagnostic logs, and known issues.
- **Checking hardware support**: Browse the [Device Support Matrix](/devices/), [Xiaomi 15S Pro (`dijun`)](/devices/xiaomi-dijun), [HUAWEI MatePad Air 2024 (`BKY-W20N`)](/devices/huawei-bky-w20n), and [Huawei Qingyun L420x](/devices/huawei-qingyun-l420x).
- **Reviewing rules & licenses**: Read [Compliance & BYOF Policy](/legal/compliance) and [Contributing, DCO & Governance](/community/contributing).
