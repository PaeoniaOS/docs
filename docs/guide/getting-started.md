---
title: Quickstart & Workspace
description: Initialize a PaeoniaOS workspace with ./paeonia, check host dependencies, review the 16 dual-org public + 6 companion repository map, and run offline tests.
---

# Quickstart & Workspace

Clone [`PaeoniaOS/PaeoniaOS`][hub] to bootstrap a multi-repository workspace. Project scope, license isolation, and zero-blob rules live in [Compliance & BYOF Policy](/legal/compliance).

## 1. Initialize Workspace (`./paeonia`)

`./paeonia` uses Python 3.11+ stdlib only, defaults to `--dry-run`, and **clones public repositories only by default** (pass `--include-private` only if you hold org member access):

```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git && cd PaeoniaOS
./paeonia check-deps
./paeonia list-components
./paeonia list-devices
./paeonia init --device xiaomi/dijun --dry-run
./paeonia init --device xiaomi/dijun --workspace ./workspace --execute
```

Alternative with Google `repo`:

```bash
repo init -u https://github.com/PaeoniaOS/PaeoniaOS.git -b main -m manifests/default.xml
repo sync -j$(nproc)
```

::: warning Clone a Repository, Not the Org URL
`https://github.com/PaeoniaOS` and `https://github.com/PaeoniaOS-Devices` are organization pages. Always clone `PaeoniaOS/PaeoniaOS.git` or a specific repository below.
:::

## 2. Host Dependencies

Prepare a 64-bit Linux host (`Ubuntu 24.04`, `Debian 12+`, `Arch Linux`, or `Fedora`):

| Category | Packages / Tools | Purpose |
| :--- | :--- | :--- |
| Scripts & VCS | `python3 >= 3.11`, `git`, `make` | `./paeonia`, `builder`, `gki-sdk` |
| C/C++ toolchain | `clang`, `lld`, `llvm` | `core`, `recovery`, `plugin` |
| Kernel & DT | `dtc`, `bc`, `flex`, `bison` | `.dts`/`.dtbo` & kernel builds |
| Storage tools | `erofs-utils`, `lpdump`, `lpmake` | EROFS & `super` inspection |
| Device debug | `fastboot`, `hdc`, `adb` | Slot flashing & log capture |

Configure Git identity so `git commit -s` writes a valid DCO 1.1 trailer:

```bash
git config --global user.name "YourGitHubHandle"
git config --global user.email "<ID>+YourGitHubHandle@users.noreply.github.com"
```

## 3. Repository Routing Map

Public repositories separate **16 dual-org public repos** (`PaeoniaOS`: 11, `PaeoniaOS-Devices`: 5; see [Devices](/devices/) and [`PaeoniaOS/devices`][devs] for the live SoC and device catalog) from **6 personal companion repos** (`Hi-Jiajun/*`). Note that `ohos-kernel-drivers` and `mesa-ohos` are currently **RFC / directory scaffolds (no source code yet)**.

### Dual-Org Public Repositories (16)

| Repository | License | Scope |
| :--- | :--- | :--- |
| [`PaeoniaOS/PaeoniaOS`][hub] | `Apache-2.0` | `./paeonia` CLI & `manifests/` |
| [`PaeoniaOS/.github`][org-gh] | `MIT` | Policies, diagrams, shared CI |
| [`PaeoniaOS/docs`][docs] | `CC-BY-4.0` | Bilingual docs (`paeoniaos.com`) |
| [`PaeoniaOS/core`][core] | `Apache-2.0` | Early boot, Sidecar, GPU bridge |
| [`PaeoniaOS/builder`][builder] | `Apache-2.0` | Schema, dry-run planner, `fs-tools` |
| [`PaeoniaOS/gki-sdk`][gki] | `MIT` | Offline GKI 6.x ABI/DTBO tools |
| [`PaeoniaOS/recovery`][rec] | `Apache-2.0` | Cross-silicon LVGL recovery |
| [`PaeoniaOS/ohos-kernel-drivers`][kdrv] | `GPL-2.0-only` | `RFC scaffold` (no code yet) |
| [`PaeoniaOS/mesa-ohos`][mesa] | `MIT` | `RFC scaffold` (no code yet) |
| [`PaeoniaOS/devices`][devs] | `Apache-2.0` | Device manifests & matrix |
| [`PaeoniaOS/plugin`][plug] | Per-plugin | Isolated optional plugins |
| [`PaeoniaOS-Devices/.github`][dev-gh] | `MIT` | Silicon org governance |
| [`xiaomi-xring-o1-bsp`][x-bsp] | `Apache-2.0` | XRING O1 HALs & profiles |
| [`xiaomi-xring-o1-kernel`][x-kern] | `GPL-2.0-only` | XRING O1 Linux 6.18 stack |
| [`hisilicon-charlotte-bsp`][h-bsp] | `Apache-2.0` | Kirin 9000C BSP |
| [`hisilicon-charlotte-kernel`][h-kern] | `GPL-2.0-only` | Kirin 9000C kernel |

### Personal Companion Repositories (6, Outside Dual Orgs)

| Repository | License | Scope |
| :--- | :--- | :--- |
| [`xiaomi-xring-o1-kernel-modules`][kmods] | `GPL-2.0-only` | K-Track kernel modules |
| [`xiaomi-xring-o1-user-drivers`][umods] | `Apache-2.0` / `MIT` | U-Track userspace drivers |
| [`xiaomi-xring-o1-firmware`][fmods] | `Apache-2.0 OR MIT` | F-Track zero-blob validators |
| [`xiaomi-dijun-devicetree`][dt] | `GPL-2.0-only` | Text `base.dts` & `dtbo/*.dts` |
| [`OmniSU`][omnisu] | `GPL-2.0` + `Apache-2.0` | Kernel policy & proxy |
| [`mt6639-wifi7-dijun`][mt6639] | `GPL-3.0` | MT6639 Wi-Fi 7 research |

## 4. Offline Host Verification

All commands below pass on a clean Linux host with no device attached:

::: code-group

```bash [PaeoniaOS]
git clone https://github.com/PaeoniaOS/PaeoniaOS.git && cd PaeoniaOS
python3 -B -m unittest discover -s tests -v
./paeonia init --device xiaomi/dijun --dry-run
```

```bash [builder]
git clone https://github.com/PaeoniaOS/builder.git && cd builder
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
paeonia-builder validate-device examples/dijun-reference.yaml
python3 -m unittest discover -s tests -v
```

```bash [gki-sdk]
git clone https://github.com/PaeoniaOS/gki-sdk.git && cd gki-sdk
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
python3 -m unittest discover -s tests -v
```

```bash [recovery]
git clone https://github.com/PaeoniaOS/recovery.git && cd recovery
make CC=clang verify
```

```bash [plugin]
git clone https://github.com/PaeoniaOS/plugin.git && cd plugin
make hygiene && make all && make test
```

:::

**Next step**: Compare [CI Builds & Local Compilation](/guide/ci-and-building) or [Route A vs Route B](/guide/byof-workflow).

[hub]: https://github.com/PaeoniaOS/PaeoniaOS
[org-gh]: https://github.com/PaeoniaOS/.github
[docs]: https://github.com/PaeoniaOS/docs
[core]: https://github.com/PaeoniaOS/core
[builder]: https://github.com/PaeoniaOS/builder
[gki]: https://github.com/PaeoniaOS/gki-sdk
[rec]: https://github.com/PaeoniaOS/recovery
[kdrv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa]: https://github.com/PaeoniaOS/mesa-ohos
[devs]: https://github.com/PaeoniaOS/devices
[plug]: https://github.com/PaeoniaOS/plugin
[dev-gh]: https://github.com/PaeoniaOS-Devices/.github
[x-bsp]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp
[x-kern]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[h-bsp]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp
[h-kern]: https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel
[kmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules
[umods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers
[fmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware
[dt]: https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree
[omnisu]: https://github.com/Hi-Jiajun/OmniSU
[mt6639]: https://github.com/Hi-Jiajun/mt6639-wifi7-dijun
