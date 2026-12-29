# Public Known Issues & Troubleshooting FAQ

Device-level known limitations and operational troubleshooting steps. For architecture, ABI, `TPIDR_EL0`, and licensing Q&A, see [Troubleshooting & FAQ](/community/faq).

## Current Known Limitations by Device

### Xiaomi 15S Pro (`dijun` / `XRING O1`, Stage 3, Day-0 `SELinux Enforcing=1`)

| Area | Status | Notes / Next Step |
| :--- | :--- | :--- |
| Type-C `DP-1` Alt-Mode | `Partial` | `drm_dp_dpcd_read_link_status` regression observed on `Linux 6.18.67-4k`; fix merged in `Hi-Jiajun/xiaomi-xring-o1-kernel-modules` and pending hardware retest. |
| GNSS cold-boot whitelist | `Partial` | Native GNSS bridge and ephemeris channel are online; cold-boot location settings whitelist sync is still in progress. |
| SensorHub sub-sensors | `Partial` | Basic ALS and orientation fallback work; full SCP sub-sensor catalog recovery is ongoing. |
| IR blaster (`ir-spi`) | `Partial` | Kernel node is ready; cold-boot userspace service autostart is being finalized. |
| Hardware virtualization (`/dev/kvm`) | `Unsupported` | Retail `XRING O1` OEM hypervisor (`xhee`) occupies EL2, so Linux boots at EL1 without `/dev/kvm`. |

Full hardware table: [Xiaomi 15S Pro (`dijun`)](/devices/xiaomi-dijun).

### Huawei MatePad Air 2024 (Soft Light Edition, `bky-w20n` / `Kirin T90`, Stage 3)

| Area | Status | Notes / Next Step |
| :--- | :--- | :--- |
| Camera Stage 2 (`5.10.43 #22 R3`) | `Partial` | `0x1005 target_map bit 17 (0x20000)` returns `-E2BIG`. Direct loading of 7.0 `isp_fw.elf` is permanently prohibited. |
| `6.18.67-lts` physical `sdd87` | `NO-GO` | Kept fail-closed on `bky70.data=tmpfs` pending dedicated live window verification. |
| Native V2.5 `ThermalHdi` | `Partial` | 7 trailing post-read `getattr` AVC denials queued for V2.6. |
| `4.2` AppGallery `634001` | `Limitation` | Cloud-rejected on the `4.2` base; use offline HAP sideloading on that track. |
| `4.2` `SELinux Enforcing=1` | `Pending` | 9 upstream `neverallow` conflicts remain isolated offline pending resolution (`enforcing_42_delta.cil` precompiled). |

Full hardware table: [Huawei MatePad Air 2024 (Soft Light Edition, `bky-w20n`)](/devices/huawei-bky-w20n).

### Huawei Qingyun L420x (`qingyun-l420x` / `Kirin 9000C`, Stage 1)

- Boots the unmodified stock UOS `5.10.97-arm64-desktop-full` kernel (empty patch series + optional `ion_compat.c`), using Ethernet SSH/SCP as the primary debug channel (`HDC` host sessions can go stale and need reconnect) and `/dev/sdd7` for OpenHarmony data while leaving UOS root, `/data`, GPT, and ESP untouched.
- `drm-query`, DRM splash, and the CPU software desktop render live frames on the internal panel. Native OpenHarmony desktop is blocked at `SA10` visibility (RenderService registers SA10, while Foundation still logs `GetSaWrap SA:10 not start`), `GPU/HVGR` has not started, and the GPL-3.0-derived HDI VDI is excluded under license isolation.
- Built-in keyboard/touchpad, Wi-Fi/BT, audio, USB/external display, camera/biometrics, and ACPI power management remain unimplemented; see [Huawei Qingyun L420x](/devices/huawei-qingyun-l420x).

### Other Active Bring-Up Targets

| Device / Codename | Silicon | Current Status & Open Gaps |
| :--- | :--- | :--- |
| Xiaomi Pad 7 Ultra (`xiaomi/jinghu`) | `XRING O1` (private incubation) | Boots off-charger on Slot-A to `3200x2136@120Hz` SceneBoard desktop with `120Hz` Goodix GT7997F THP touch, `hdcd`, and persistent `o80_data_a`. Wi-Fi, audio, and `SELinux Enforcing` remain pending. |
| iPhone 6s / 6s Plus (`apple/snowcastle`) | Apple A9 | Stage 1-2: 16K mainline Linux boots the OpenHarmony desktop with experimental Mesa PowerVR Vulkan. |
| OPPO R11s (`oppo/r11s`) | Qualcomm MSM | Mainline Linux + `edk2-msm` UEFI + Freedreno `FD5xx` bring-up track. |
| Xiaomi Pad 7S Pro 12.5 (`xiaomi/violin`) | `XRING O1` | `2+2` repo layout ready; private bring-up in progress. |

## Quick Troubleshooting FAQ

::: details `git clone https://github.com/PaeoniaOS` fails with "repository not found"
`https://github.com/PaeoniaOS` is a GitHub organization page, not a Git repository. Clone the workspace repo (`git clone https://github.com/PaeoniaOS/PaeoniaOS.git`) or an individual repository such as `PaeoniaOS/docs.git` or `PaeoniaOS/core.git`. See the 22-repo map in [Quickstart & Repo Map](/guide/getting-started).
:::

::: details Flashing finished, why did the device boot the wrong slot or fail to start?
Verify you flashed small physical partitions on the inactive slot before `super`, ran `fastboot reboot bootloader` to flush UFS writes, and re-verified `getvar product` twice before `set_active` and `reboot`. See [Flashing & Anti-Brick Guide](/ops/).
:::

::: details Why does a helper `.bat` file print `'...' is not recognized` on Windows?
Windows `cmd.exe` corrupts script byte offsets when UTF-8 Chinese text is mixed with `chcp 65001` inside `.bat` files. Keep `.bat` scripts strictly 7-bit ASCII with `CRLF` endings (no BOM, no `chcp 65001`), and move localized notes into Markdown. See [Flashing & Anti-Brick Guide](/ops/).
:::

::: details `hdc list targets` is empty after boot
Check the USB cable (data-capable) and rear host port first, then run `hdc kill && hdc start && hdc list targets`. On a newly flashed image, verify whether `init_boot` reached `switch_root` using early boot logs (see [App Sideloading & Diagnostic Logs](/ops/sideload-and-logs) and [FAQ](/community/faq)).
:::

::: details Where can I download a prebuilt ROM or closed-source firmware package?
Nowhere from PaeoniaOS. Both organizations host zero proprietary binaries or commercial ROM images across Git repositories and GitHub Releases. See [CI Builds & Local Compilation](/guide/ci-and-building) and [Compliance & BYOF Policy](/legal/compliance) for open-source builds and local user-owned BYOF synthesis.
:::

::: details How do I report a bug with logs safely?
Collect `sysinfo.txt`, `dmesg.txt`, `hilog.txt`, and any matching `faultlogger` dump, run through the privacy redaction checklist in [App Sideloading & Diagnostic Logs](/ops/sideload-and-logs), and file an issue in [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues).
:::
