# Device Support Matrix

Devices indexed in [`UniOHOS/devices`](https://github.com/UniOHOS/devices) report objective engineering status per [`DEVICE-GUIDELINES.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.md) (`Stage 0 Early Bring-up` -> `Stage 4 Daily-Driver Ready`). Detailed per-device hardware & driver tables are maintained by each silicon/device team under [`UniOHOS-Devices`](https://github.com/UniOHOS-Devices) (`profiles/<vendor>/<codename>/`) and linked below.

## Supported Devices

| Vendor | Codename | Model | SoC | Stage | Hardware & Driver Status | Repositories |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Xiaomi** | `dijun` | **Xiaomi 15S Pro** | Xiaomi `XRING O1` | **Stage 4 (Daily-Driver Ready)** | [View Full Hardware & Driver Matrix](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp/blob/main/profiles/xiaomi/dijun/HARDWARE.md) | [`devices/xiaomi/dijun`](https://github.com/UniOHOS/devices/tree/main/devices/xiaomi/dijun)<br>[`xiaomi-xring-o1-bsp`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-bsp)<br>[`xiaomi-xring-o1-kernel`](https://github.com/UniOHOS-Devices/xiaomi-xring-o1-kernel) |

---

## Submitting More Devices

1. **Same SoC, New Device**: Add a two-level board profile under `UniOHOS-Devices/<vendor>-<soc>-bsp/profiles/<vendor>/<codename>/` (including `board.conf` and `HARDWARE.md`, or an optional independent overlay repo), add the DeviceTree target in `<vendor>-<soc>-kernel`, and open a PR to register `devices/<vendor>/<codename>/` in [`UniOHOS/devices`](https://github.com/UniOHOS/devices).
2. **Brand-New SoC Family**: Review the [Device Porting Guide](/guide/porting-guide) and [`DEVICE-GUIDELINES.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.md), then submit a **New Device Intake** issue in [`UniOHOS/.github`](https://github.com/UniOHOS/.github/issues).
