# Device Support Matrix

Devices indexed in [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) and [`PaeoniaOS-Devices`](https://github.com/PaeoniaOS-Devices) report objective engineering maturity per [`DEVICE-GUIDELINES.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.md), from `Stage 0` (Early Bring-up) through `Stage 4` (Daily-Driver Ready).

## 1. Active Devices

> Maintainer-held physical validation hardware currently covers **`Xiaomi 15S Pro (dijun)`** and **`HUAWEI MatePad Air 2024 (BKY-W20N)`** only. Community contributions for other devices (including laptops, tablets, and SBCs) are welcome via the [Device Porting Guide](/guide/porting-guide).

| Device | Platform & Form | Stage | Maintainer HW | Detail Page | Upstream Repositories |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Xiaomi 15S Pro**<br>`dijun` | Xiaomi `XRING O1`<br>`phone` / `arm64` | <StageBadge type="stage-3" /><br><small>Day-0 Enforcing=1 Verified</small> | Yes | [Device Profile](/devices/xiaomi-dijun) | [`devices/xiaomi/dijun`](https://github.com/PaeoniaOS/devices/tree/main/devices/xiaomi/dijun)<br>[`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp)<br>[`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel)<br>[Open K/U/F Track](/architecture/open-silicon-tracks) |
| **HUAWEI MatePad Air 2024**<br>`BKY-W20N` | `hisilicon,charlotte`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="Prep Topic" /> | Yes | [Prep Topic](/devices/huawei-bky-w20n) | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp)<br>[`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) |
| **Huawei Qingyun L420x**<br>`qingyun-l420x` | HiSilicon `Kirin 9000C`<br>`laptop` / `arm64` | <StageBadge type="stage-1" text="Stage 1: Minimal Boot" /> | Community / Stage 1 | [Device Profile](/devices/huawei-qingyun-l420x) | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp)<br>[`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) |

> On `dijun`, **Day-0 `SELinux Enforcing=1`** (`t=0.0s`, `neverallow == 0`, zero actionable runtime AVC) is verified on real hardware alongside the dual-slot safe flashing boundary and the `Hi-Jiajun/xiaomi-*` open-source companion repositories (K/U/F tracks currently at `v0.1.0`, independent DeviceTree repository currently at `v0.2.0`). Remaining Stage 3 peripheral and interactive tail items continue to be tracked transparently.

## 2. Engineering Stage Scale

| Stage | Milestone | Typical Verification Criteria | Primary Community Tooling |
| :--- | :--- | :--- | :--- |
| <StageBadge type="stage-0" /> | First kernel + early PID1 log captured; reliable rollback verified. | Persistent `misc` ring buffer, UART/Ethernet console, or early ConfigFS `USB ACM` log plus verified rollback. | `PaeoniaOS/core` (`early-bringup`) |
| <StageBadge type="stage-1" /> | Kernel boots OpenHarmony IPC, mounts rootfs (`switch_root`), and exposes stable shell / `hdc`. | GKI kernel/module ABI check passes (where applicable) and critical calibration partitions remain `ro,norecovery`. | `PaeoniaOS/gki-sdk` + Approach A base |
| <StageBadge type="stage-2" /> | Native display output, responsive input (touch or keyboard/touchpad), networking, and open-source Mesa / CPU rendering. | DRM/KMS atomic commit works with open-source Mesa (`PanVK`/`Turnip`/`RADV`/`ANV`) or software fallback. | Generic DRM/KMS VDI + Mesa |
| <StageBadge type="stage-3" /> | Hardware GPU (`Hybris` or open-source driver), video codec, audio, connectivity, and peripherals operational; declarative `device.yaml` validated. | `paeonia-builder validate-device` passes and Git history stays free of proprietary binaries. | `PaeoniaOS/core` + `PaeoniaOS/builder` + `PaeoniaOS-Devices/*` |
| <StageBadge type="stage-4" /> | `SELinux Enforcing=1` (Day-0 or staged transition) with `neverallow == 0`, low-power deep sleep (`mem` or `s2idle`) `< 1% CPU` daemon idle, and repeated cold boots green. | `getenforce == Enforcing`, `neverallow == 0`, verified deep sleep and multi-subsystem stability regression. | `enforcing-boot-guard` + `perf_daemon` + `bench-suite` |

## 3. Submitting a New Device or Silicon Family

1. **Same SoC, Sibling Device**:
   - Add a board profile under `PaeoniaOS-Devices/<vendor>-<soc>-bsp/profiles/<vendor>/<codename>/` (including `board.conf` and bilingual `HARDWARE.md` / `HARDWARE.zh-CN.md`).
   - Add the DeviceTree or ACPI target in `PaeoniaOS-Devices/<vendor>-<soc>-kernel`.
   - Open a PR to [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) registering `devices/<vendor>/<codename>/` per the [Device Manifest Schema](/devices/manifest-schema).
2. **Brand-New Silicon Family**:
   - Read the [Device Porting Guide](/guide/porting-guide) and [`DEVICE-GUIDELINES.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.md).
   - Open a **New Device / Silicon Intake** issue in [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) with Stage 0 or Stage 1 evidence so core maintainers can provision `<vendor>-<soc>-bsp` and `<vendor>-<soc>-kernel` under `PaeoniaOS-Devices`.

## 4. Unmaintained Port Archival Policy

To keep this matrix honest and accurate, any device port with **no maintainer updates for 6 consecutive months** while carrying unresolved boot, SELinux, or stability regressions is marked `Archived / Seeking Maintainer`. Any contributor with target hardware may revive an archived port via a verified regression PR.
