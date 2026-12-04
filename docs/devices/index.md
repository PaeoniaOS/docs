# Device Support Matrix

Devices indexed in [`UniOHOS/devices`](https://github.com/UniOHOS/devices) report objective engineering status per [`DEVICE-GUIDELINES.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.md) (`Stage 0 Early Bring-up` -> `Stage 4 Daily-Driver Ready`). Per-device hardware & driver tables live under [`UniOHOS-Devices`](https://github.com/UniOHOS-Devices) (`profiles/<vendor>/<codename>/`).

## Active Devices

| Vendor | Codename | Model | Form Factor | SoC | Stage | Hardware & Driver Status | Repositories |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Xiaomi** | `dijun` | **Xiaomi 15S Pro** | `phone` | Xiaomi `XRING O1` | **Stage 3 (Hardware Adaptation)** | [Hardware & Driver Matrix](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.md) | [`devices/xiaomi/dijun`](https://github.com/UniOHOS/devices/tree/main/devices/xiaomi/dijun)<br>[`xiaomi-xring-o1-bsp`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp)<br>[`xiaomi-xring-o1-kernel`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-kernel) |
| **Huawei** | `qingyun-l420x` | **Qingyun L420x** | `laptop` | HiSilicon `Kirin 9000C` | **Stage 1 (Minimal Boot — Initial Bootstrap)** | [Hardware & Subsystem Status](https://github.com/UniOHOS-Devices/hisilicon-kirin9000c-bsp/blob/main/profiles/huawei/qingyun-l420x/HARDWARE.md) | [`hisilicon-kirin9000c-bsp`](https://github.com/UniOHOS-Devices/hisilicon-kirin9000c-bsp)<br>[`hisilicon-kirin9000c-kernel`](https://github.com/UniOHOS-Devices/hisilicon-kirin9000c-kernel) |

---

## Submitting More Devices

1. **Same SoC, New Device**: Add a board profile under `UniOHOS-Devices/<vendor>-<soc>-bsp/profiles/<vendor>/<codename>/` (including `board.conf` and `HARDWARE.md`), add the DeviceTree/ACPI target in `<vendor>-<soc>-kernel`, and open a PR to register `devices/<vendor>/<codename>/` in [`UniOHOS/devices`](https://github.com/UniOHOS/devices).
2. **Brand-New SoC Family**: Review the [Device Porting Guide](/guide/porting-guide) and [`DEVICE-GUIDELINES.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.md), then submit a **New Device Intake** issue in [`UniOHOS/.github`](https://github.com/UniOHOS/.github/issues).
