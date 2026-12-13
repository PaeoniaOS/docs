# Quickstart & Repository Map

This page gives you a practical map of the **UniOHOS** dual-organization layout, local workstation prerequisites, and a 5-minute offline verification run you can execute without touching any device.

## 1. What UniOHOS Provides

**UniOHOS** builds open-source adaptation layers, kernel ABI verification tools, graphical recovery software, and declarative build manifests for running **OpenHarmony** across ARM64 and x86_64 hardware (phones, tablets, laptops/PCs, and SBCs).

To stay strictly open-source while supporting real consumer devices, the project separates two build directions:

- **Approach A (Pure Open-Source OpenHarmony Base)**: Builds directly on upstream open-source `OpenHarmony` (`Apache-2.0`) with zero proprietary blobs. Suitable for early bring-up, kernel validation, DRM/KMS bring-up, open-source Mesa graphics, and open driver development.
- **Approach B (Local BYOF Synthesis)**: Enables `OpenHarmony / HarmonyOS` ports on your own unlocked device by combining your device's local read-only partitions (**BYOF**, Bring Your Own Firmware) with UniOHOS open-source adaptation layers on your own computer. UniOHOS never hosts or redistributes commercial images or firmware blobs.

See [Approach A vs Approach B (BYOF)](/guide/byof-workflow) for the detailed comparison.

## 2. Dual-Organization & 20-Repository Ecosystem Map

UniOHOS splits repositories across two GitHub organizations so cross-silicon platform code never gets duplicated inside board ports and `Apache-2.0` userland stays physically separated from `GPL-2.0-only` kernel trees. Paired with 6 OS-neutral open-silicon K/U/F and companion repositories under `@Hi-Jiajun`, the public ecosystem spans **20 repositories**:

<div class="uniohos-diagram-wrap">

![UniOHOS 20-Repository Ecosystem Panorama](/diagrams/ecosystem-map.svg)

</div>

<p class="uniohos-diagram-caption"><a href="/docs/diagrams/ecosystem-map.svg" target="_blank" rel="noopener">View full-size SVG diagram</a></p>

Dual-organization repository cards (`14` public repositories across `UniOHOS` and `UniOHOS-Devices`; all `20` repositories including the `6` companion tracks are indexed in the table below):

<RepoGrid scope="all" />

::: tip One SoC, One Pair of Repositories
Devices sharing the same silicon family do not fork separate Git branches. They share `UniOHOS-Devices/<vendor>-<soc>-bsp/common/` and isolate board deltas under `profiles/<vendor>/<codename>/`, while each device registers its manifest under `UniOHOS/devices/devices/<vendor>/<codename>/`.
:::

### What You Want to Do -> Target Repository for PRs

| What You Want to Change | Target Repository | License | Notes & Primary Paths |
| :--- | :--- | :--- | :--- |
| **Update org governance, shared CI, or brand assets** | [`UniOHOS/.github`](https://github.com/UniOHOS/.github) | `MIT` | `profile/README.*`, `LEGAL*`, `DEVICE-GUIDELINES*`, `.github/workflows/reusable-*` |
| **Improve bilingual docs, guides, diagrams, or `llms.txt`** | [`UniOHOS/docs`](https://github.com/UniOHOS/docs) | `CC-BY-4.0` | `docs/` (EN) + `docs/zh/` (ZH) + `docs/public/` |
| **Modify cross-silicon PID1, Sidecar, GPU bridge, Container, or Bootanim** | [`UniOHOS/core`](https://github.com/UniOHOS/core) | `Apache-2.0` | `early-bringup/`, `sidecar-runtime/`, `hybris-bridge/`, `android-container/`, `device-parts/` |
| **Update `uniohos-builder` CLI, JSON schema, `fs-tools`, or `hotbind`** | [`UniOHOS/builder`](https://github.com/UniOHOS/builder) | `Apache-2.0` | `uniohos_builder/`, `schemas/device.schema.json`, `fs-tools/`, `harness/` |
| **Enhance GKI 6.x offline ABI/KMI/KCFI/BTF/DTBO checks** | [`UniOHOS/gki-sdk`](https://github.com/UniOHOS/gki-sdk) | `MIT` | `gki_porting_sdk/tools/` (9 CLI tools + `_elfmod.py`) |
| **Register a new supported device manifest (`device.yaml`)** | [`UniOHOS/devices`](https://github.com/UniOHOS/devices) | `Apache-2.0` | `devices/<vendor>/<codename>/` (`device.yaml`, `capabilities.json`, `tier0-preload.txt`) |
| **Improve chipset-agnostic graphical recovery (`19` C11 modules)** | [`UniOHOS/recovery`](https://github.com/UniOHOS/recovery) | `Apache-2.0` + `MIT` | `core/` (`rec_ui`, `rec_charger`, `rec_boot_ctrl`, `rec_log_export`, `Fastbootd`, `HDC`) |
| **Contribute to host mirroring, 60s GOP forensics, `LeaseGate`, or MCP** | [`UniOHOS/uniodeck`](https://github.com/UniOHOS/uniodeck) | `Apache-2.0` | `protocol/`, `device-agent/`, `crates/`, `adapters/`, `integrations/`, `ui-web/`, `desktop-tauri/` |
| **Add an optional copyleft / mixed-license feature plugin** | [`UniOHOS/plugin`](https://github.com/UniOHOS/plugin) | Multi-license | `plugins/<plugin-id>/` + `registry/plugins.json` (e.g., `cb1-hdr`) |
| **Propose silicon org rules or per-SoC team governance** | [`UniOHOS-Devices/.github`](https://github.com/UniOHOS-Devices/.github) | `MIT` | `TEAM-GOVERNANCE*`, silicon team onboarding standards |
| **Adapt XRING O1 HALs, `recovery-platform`, or `dijun` board profile** | [`UniOHOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp) | `Apache-2.0` | `common/` (12 HALs + 10 host-tested recovery bindings / 25 files) + `profiles/xiaomi/dijun/` |
| **Patch XRING O1 Linux 6.18 OpenHarmony kernel, overlays, or `.ko`** | [`UniOHOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-kernel) | `GPL-2.0-only` | `patches/`, `overlays/`, `kmod/` |
| **Bring up HiSilicon Kirin 9000C / Qingyun L420x PC userspace BSP** | [`UniOHOS-Devices/hisilicon-kirin9000c-bsp`](https://github.com/UniOHOS-Devices/hisilicon-kirin9000c-bsp) | `Apache-2.0` | `common/` + `profiles/huawei/qingyun-l420x/` |
| **Patch Kirin 9000C Linux kernel, DeviceTree/ACPI, or `ION` `.ko`** | [`UniOHOS-Devices/hisilicon-kirin9000c-kernel`](https://github.com/UniOHOS-Devices/hisilicon-kirin9000c-kernel) | `GPL-2.0-only` | `patches/`, `dts/huawei/qingyun-l420x/`, `modules/` |
| **Develop OS-neutral XRING O1 K-track kernel modules & KUnit gates** | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | `xring-modules/`, `kernel-patches/`, `tests/kunit/`, L1-L3 gates |
| **Develop OS-neutral XRING O1 U-track userspace drivers (VPU/NPU/Batt/RIL)** | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `Apache-2.0 OR MIT` (`modem-gpl2/` `GPL-2.0-only`) | `open-batterysecret/`, `vpu-stateless/`, `npu-nnrt/`, `npu-timvx-aot/`, `camera-cdi/`, `modem-gpl2/` |
| **Develop zero-blob F-track firmware safety tools (`F-1`/`F-2`/`F-3`)** | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | `cirrus-csdsp/`, `vdsp-xrp/`, `isp-overlay/` (0 vendor binaries) |
| **Edit `dijun` base DeviceTree (`base.dts` + `8` DTBOs) or KMI symvers** | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only` | 5 branches (`main`, `hyperos-2-6.6-oss`, `hyperos-3-6.6`, `hyperos-4-6.18`, `custom-6.18`) |
| **Work on native kernel policy gate & 4D runtime privilege broker** | [`Hi-Jiajun/unisu`](https://github.com/Hi-Jiajun/unisu) | `GPL-2.0` + `Apache-2.0` | `kmod/` (GPL-2.0-only) separated from `userspace/` / `manager-app/` (Apache-2.0) |
| **Research MT6639 Wi-Fi 7 / 6GHz EHT / LE Audio on `dijun`/`violin`/`jinghu`** | [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `GPL-3.0` | Wireless research modules, patches, and host verification guides |

## 3. Workstation Prerequisites

Install the baseline host tools on a 64-bit Linux workstation (`Ubuntu 24.04`, `Debian 12+`, `Arch Linux`, or `Fedora`):

| Tooling Group | Packages / Tools | Used For |
| :--- | :--- | :--- |
| **Core Runtime & Scripting** | `python3 >= 3.9`, `git`, `make` | `uniohos-builder`, `gki-sdk`, hygiene gates, and test suites |
| **C/C++ Toolchain** | `clang`, `lld`, `llvm` (`-D_FORTIFY_SOURCE=3` ready) | Compiling `core`, `recovery`, `plugin`, and host ASan/UBSan/TSan tests |
| **DeviceTree & Kernel** | `device-tree-compiler` (`dtc`), `bc`, `flex`, `bison` | Compiling `.dts`/`.dtbo` overlays and Linux 6.x kernel trees |
| **Partition & Image Tools** | `erofs-utils` (`mkfs.erofs`, `fsck.erofs`), AOSP `lpdump`/`lpunpack`/`lpmake` | Inspecting and repacking `super` dynamic partitions and read-only EROFS images |
| **Device Communication** | `fastboot`, OpenHarmony `hdc`, `adb` (optional) | Flashing target slots, reading early logs, and running hotbind tests |

Configure your Git identity once so every commit carries a valid DCO 1.1 `Signed-off-by:` trailer:

```bash
git config --global user.name "YourGitHubHandle"
git config --global user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
```

## 4. Five-Minute Offline Verification

Run the declarative device validator, BYOF planner, and pure-Python GKI SDK test suites locally with zero device risk:

::: code-group

```bash [UniOHOS/builder]
git clone https://github.com/UniOHOS/builder.git
cd builder
pip install -e .

# Validate the Xiaomi 15S Pro (dijun) reference manifest
uniohos-builder validate-device examples/dijun-reference.yaml

# Inspect Approach A pure open-source rootfs specification
uniohos-builder open-base-info --arch arm64

# Generate the 5-step offline dry-run BYOF plan
uniohos-builder byof-plan --device examples/dijun-reference.yaml --dry-run

# Run unit tests and repository hygiene checks
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [UniOHOS/gki-sdk]
git clone https://github.com/UniOHOS/gki-sdk.git
cd gki-sdk
pip install -e .

# Run pure-Python unit tests (zero third-party dependencies)
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```

```bash [UniOHOS/core]
git clone https://github.com/UniOHOS/core.git
cd core

# Run repository hygiene gate and native bootanimation CPU self-test
python3 scripts/check_hygiene.py
make -C device-parts/bootanimation/native-player test-cpu
```

```bash [UniOHOS/recovery]
git clone https://github.com/UniOHOS/recovery.git
cd recovery

# Run hygiene check plus 3-mode host verification (Normal, ASan+UBSan, TSan)
make CC=clang verify
```

```bash [UniOHOS/plugin]
git clone https://github.com/UniOHOS/plugin.git
cd plugin

# Run hygiene check, build generic + xring-o1 sinks, and run host tests
make hygiene && make all && make test
```

```bash [UniOHOS/uniodeck]
git clone https://github.com/UniOHOS/uniodeck.git
cd uniodeck

# Run Rust workspace compilation and host test suite (requires protobuf-compiler, clang, ffmpeg)
cargo check --workspace
cargo test --workspace
```

:::

## 5. Where to Go Next

- **Bringing up a new device**: Start with [Storage Layout & `super` Orchestration](/guide/storage-and-partitions), then follow the [Device Porting Guide (Stage 0-4)](/guide/porting-guide).
- **Understanding internals**: Read the [Architecture Overview](/architecture/overview) and the dedicated deep dives on [Boot & Storage](/architecture/boot-and-storage) and [Graphics & Sidecar](/architecture/graphics-and-sidecar).
- **Checking hardware support**: Browse the [Device Support Matrix](/devices/), [Xiaomi 15S Pro (`dijun`)](/devices/xiaomi-dijun), and [Huawei Qingyun L420x](/devices/huawei-qingyun-l420x).
- **Reviewing rules & licenses**: Read [Compliance & BYOF Policy](/legal/compliance) and [Contributing, DCO & Governance](/community/contributing).
