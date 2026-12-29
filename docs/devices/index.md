# Device Support Matrix

Active ports tracked in [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) and [`PaeoniaOS-Devices`](https://github.com/PaeoniaOS-Devices) follow the `Stage 0` to `Stage 4` definitions in [`DEVICE-GUIDELINES.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.md). The table below mirrors [`manifests/devices.toml`](https://github.com/PaeoniaOS/PaeoniaOS/blob/main/manifests/devices.toml) and [`PORTING-MATRIX.md`](https://github.com/PaeoniaOS/devices/blob/main/PORTING-MATRIX.md).

Each confirmed target uses a `2+2` repository set: `<vendor>-<soc>-{bsp,kernel}` plus private `<brand>-<codename>-overlay` and permanently private `*-firmware`. Private incubation repositories are shown in code font until clean-history public export.

<img class="vp-diagram-light" src="/diagrams/porting-2plus2-light.svg" alt="PaeoniaOS 2+2 Device Porting Architecture (Light)" />
<img class="vp-diagram-dark" src="/diagrams/porting-2plus2-dark.svg" alt="PaeoniaOS 2+2 Device Porting Architecture (Dark)" />

## Active Devices (9 Chipsets / 13 Confirmed Targets)

| Device | Platform & Form | Stage & Current Status | Maintainers | Profile & Repositories |
| :--- | :--- | :--- | :--- | :--- |
| **Xiaomi 15S Pro**<br>`xiaomi/dijun` | Xiaomi `XRING O1`<br>`phone` / `arm64` | <StageBadge type="stage-3" /><br><small>Linux `6.18.67-4k` LTS; Day-0 `SELinux Enforcing=1` (`neverallow == 0`)</small> | `@Hi-Jiajun` | [Profile](/devices/xiaomi-dijun)<br>[`devices/xiaomi/dijun`](https://github.com/PaeoniaOS/devices/tree/main/devices/xiaomi/dijun)<br>[`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp), [`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel)<br>[Open K/U/F Track](/architecture/open-silicon-tracks) |
| **Xiaomi Pad 7 Ultra**<br>`xiaomi/jinghu` | Xiaomi `XRING O1`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="Incubating" /><br><small>Slot-A standalone boot, `3200x2136@120Hz` SceneBoard desktop, `120Hz` Goodix GT7997F THP touch, `hdcd`, persistent `4512 MiB` `o80_data_a`; Wi-Fi (`MT6639`), 8-speaker audio & Enforcing pending</small> | `@wfqefwqf`, `@ayyy7128`, `@Lw5959` | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp), [`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel)<br>`xiaomi-jinghu-overlay` (private) |
| **Huawei Qingyun L420x**<br>`huawei/qingyun-l420x` | HiSilicon `Kirin 9000C`<br>`laptop` / `arm64` | <StageBadge type="stage-1" text="Stage 1: Minimal Boot" /><br><small>Unmodified stock UOS `5.10.97-arm64-desktop-full`, CPU/DRM live frames, SSH/SCP, `/dev/sdd7`; native OHOS desktop blocked at `SA10`, GPU/HVGR not started</small> | `@echx9` | [Profile](/devices/huawei-qingyun-l420x)<br>[`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp), [`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) |
| **Apple iPhone 6s / 6s Plus**<br>`apple/snowcastle` | `Apple A9`<br>`phone` / `arm64` | <StageBadge type="stage-2" text="Stage 1-2" /><br><small>16 KiB-page mainline Linux boots OHOS desktop on hardware; experimental Mesa PowerVR (`pvr` + Zink) Vulkan acceleration</small> | `@NanoTurtle1145` | `apple-a9-{bsp,kernel}` (private)<br>`apple-snowcastle-overlay` (private) |
| **OPPO R11s**<br>`oppo/r11s` | Qualcomm `SDM660`<br>`phone` / `arm64` | <StageBadge type="stage-0" text="Incubating" /><br><small>Mainline Linux + `edk2-msm` UEFI base ready; OHOS adaptation & Mesa Freedreno `FD5xx` in progress</small> | `@NanoTurtle1145` | `qualcomm-common` (private)<br>`qualcomm-sdm660-{bsp,kernel}` (private) |
| **Xiaomi Pad 7S Pro 12.5**<br>`xiaomi/violin` | Xiaomi `XRING O1`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="Incubating" /><br><small>`2+2` workspace ready</small> | `@ChaYeWuu` | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp), [`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel)<br>`xiaomi-violin-overlay` (private) |
| **Huawei MatePad Air 2024 (Soft Light Edition)**<br>`huawei/bky-w20n` | HiSilicon `Kirin T90`<br>`tablet` / `arm64` | <StageBadge type="stage-3" /><br><small>`Linux 6.18.67-lts` Fix 4-P2 (`sdd87` `NO-GO`, `tmpfs`) + `5.10.43 #20` H1-B2 TEEOS; Native `SLG .130` V2.5 `Enforcing=1`</small> | `@ljlVink`, `@Hi-Jiajun` | [Profile](/devices/huawei-bky-w20n)<br>[`devices/huawei/bky-w20n`](https://github.com/PaeoniaOS/devices/tree/main/devices/huawei/bky-w20n)<br>[`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp), [`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) |
| **OnePlus Pad 3 Pro**<br>`oneplus/opd2513` | Qualcomm `SM8850`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="Incubating" /><br><small>`2+2` workspace ready</small> | `@ljlVink` | `qualcomm-common` (private)<br>`qualcomm-sm8850-{bsp,kernel}` (private) |
| **Honor WIN**<br>`honor/aap-an00` | Qualcomm `SM8850`<br>`phone` / `arm64` | <StageBadge type="stage-0" text="Incubating" /><br><small>`2+2` workspace ready</small> | `@Moss37` | `qualcomm-common` (private)<br>`qualcomm-sm8850-{bsp,kernel}` (private) |
| **Xiaomi Pad 6S Pro 12.4**<br>`xiaomi/sheng` | Qualcomm `SM8550`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="Incubating" /><br><small>`2+2` workspace ready</small> | `@Mark8924` | `qualcomm-common` (private)<br>`qualcomm-sm8550-{bsp,kernel}` (private) |
| **Huawei MatePad 11**<br>`huawei/dby-w09` | Qualcomm `SM8250`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="Incubating" /><br><small>`2+2` workspace ready</small> | `@UBC2008` | `qualcomm-common` (private)<br>`qualcomm-sm8250-{bsp,kernel}` (private) |
| **Xiaomi Pad 5 Pro**<br>`xiaomi/elish` | Qualcomm `SM8250-AC`<br>`tablet` / `arm64` | <StageBadge type="stage-0" text="Incubating" /><br><small>`2+2` workspace ready</small> | `@Lw5959` | `qualcomm-common` (private)<br>`qualcomm-sm8250-{bsp,kernel}` (private) |
| **Motorola Moto G54 5G**<br>`motorola/cancunf` | MediaTek `MT6855`<br>`phone` / `arm64` | <StageBadge type="stage-0" text="Incubating" /><br><small>`2+2` workspace ready</small> | `@Cookie222333` | `mediatek-mt6855-{bsp,kernel}` (private)<br>`motorola-cancunf-overlay` (private) |

All Qualcomm targets (`SDM660`, `SM8250`, `SM8250-AC`, `SM8550`, `SM8850`) share the private `PaeoniaOS-Devices/qualcomm-common` userspace pool (`qrtr-glink`, `audio-spf`, `fastrpc`, `wcn-connectivity`). Cross-silicon kernel drivers and Mesa WSI recipes live in [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) and [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos).

## Engineering Stage Scale

| Stage | Milestone | Typical Verification Criteria | Primary Tooling |
| :--- | :--- | :--- | :--- |
| <StageBadge type="stage-0" /> | First kernel + early PID1 log captured; rollback verified. | Persistent `misc` ring buffer, UART/Ethernet console, or ConfigFS `USB ACM` log plus verified rollback. | `PaeoniaOS/core` (`early-bringup`) |
| <StageBadge type="stage-1" /> | Kernel boots OpenHarmony IPC, mounts rootfs (`switch_root`), and exposes stable shell or `hdc`. | GKI kernel/module ABI check passes where applicable; calibration partitions stay `ro,norecovery`. | `PaeoniaOS/gki-sdk` + Route A (Pure OSS) base |
| <StageBadge type="stage-2" /> | Native display output, touch or keyboard/touchpad input, networking, and open-source Mesa or CPU rendering. | DRM/KMS atomic commit works with Mesa (`PanVK`/`Turnip`/`Freedreno`/`PowerVR`/`RADV`/`ANV`) or software fallback. | Generic DRM/KMS VDI + `PaeoniaOS/mesa-ohos` |
| <StageBadge type="stage-3" /> | Hardware GPU (`Hybris` or open-source driver), video codec, audio, connectivity, and peripherals working; `device.yaml` validated. | `paeonia-builder validate-device` passes and Git history contains zero proprietary binaries. | `PaeoniaOS/core` + `PaeoniaOS/builder` + `PaeoniaOS-Devices/*` |
| <StageBadge type="stage-4" /> | `SELinux Enforcing=1` (Day-0 or two-stage) with `neverallow == 0`, deep sleep (`mem` or `s2idle`) `< 1% CPU` idle, and repeated cold boots green. | `getenforce == Enforcing`, `neverallow == 0`, verified deep sleep and multi-subsystem regression. | `enforcing-boot-guard` + `perf_daemon` + `bench-suite` |

## Submitting a Device or Silicon Family

For a sibling device on an existing SoC, add `board.conf` plus bilingual `HARDWARE.md` and `HARDWARE.zh-CN.md` under `PaeoniaOS-Devices/<vendor>-<soc>-bsp/profiles/<vendor>/<codename>/`, add the DeviceTree or ACPI target to `PaeoniaOS-Devices/<vendor>-<soc>-kernel`, and open a PR to [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) registering `devices/<vendor>/<codename>/` against the [Device Manifest Schema](/devices/manifest-schema).

For a new silicon family, read the [Device Porting Guide](/guide/porting-guide) and [`DEVICE-GUIDELINES.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.md), then open a **New Device / Silicon Intake** issue in [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) with Stage 0 or Stage 1 logs so maintainers can provision `<vendor>-<soc>-{bsp,kernel}` under `PaeoniaOS-Devices`.

## Unmaintained Port Archival Policy

Any port with no maintainer updates for 6 consecutive months and unresolved boot, SELinux, or stability regressions is marked `Archived / Seeking Maintainer`. Any contributor with hardware can revive an archived target through a regression-verified PR.
