# Public Known Issues & Troubleshooting FAQ

This page tracks objective, public-milestone known limitations and common troubleshooting steps. For architecture-level Q&A (project positioning, `TPIDR_EL0`, GKI `KCFI`, and licensing), see the companion [**Troubleshooting & FAQ**](/community/faq) page.

::: tip Two Complementary Pages
- **Operational issues, flashing & device status**: You are here ([`/ops/known-issues`](/ops/known-issues)).
- **Positioning, kernel ABI, GPU bridge & license Q&A**: See [`/community/faq`](/community/faq).
:::

---

## 1. Current Public Milestone Known Limitations

### Xiaomi 15S Pro (`dijun` / `XRING O1`, `Stage 3 / Alpha 1`)

| Area | Status | Summary & Workaround / Next Step |
| :--- | :--- | :--- |
| **Type-C `DP-1` Alt-Mode** | `Partial` | `drm_dp_dpcd_read_link_status` regression observed on `Linux 6.18.67-4k`; fix merged in `Hi-Jiajun/xiaomi-xring-o1-kernel-modules` and pending joint hardware retest. |
| **GNSS Cold-Boot Whitelist** | `Partial` | Native GNSS bridge and ephemeris channel are online; cold-boot location settings whitelist sync is still in progress. |
| **SensorHub Sub-Sensors** | `Partial` | Basic ALS and orientation fallback work; full SCP sub-sensor catalog recovery is ongoing. |
| **IR Blaster (`ir-spi`)** | `Partial` | Kernel node is ready; cold-boot userspace service autostart is being finalized. |
| **Hardware Virtualization (`/dev/kvm`)** | `Unsupported` | Retail `XRING O1` OEM hypervisor (`xhee`) occupies EL2, so Linux boots at EL1 without `/dev/kvm`. |

Full hardware table: [Xiaomi 15S Pro (`dijun`)](/devices/xiaomi-dijun).

### HUAWEI MatePad Air 2024 (`BKY-W20N` / `hisilicon,charlotte`, Prep)

- Public topic currently covers **security architecture positioning and multi-repo convergence direction only**.
- Full board manifests, user-facing installation guides, and peripheral verification matrices are **not yet publicly released**.
- See [HUAWEI MatePad Air 2024 (`BKY-W20N`)](/devices/huawei-bky-w20n).

### HUAWEI Qingyun L420x (`qingyun-l420x` / `Kirin 9000C`, `Stage 1 Minimal Boot`)

- Runs on the unmodified stock UOS `5.10.97-arm64-desktop-full` kernel (empty patch series + optional `ion_compat.c`), with Ethernet SSH/SCP as the primary debug transport (`HDC` host sessions can go stale and need reconnect) and OpenHarmony data on `/dev/sdd7` (leaving UOS root, `/data`, GPT, and ESP intact).
- `drm-query`, DRM splash, and the CPU software desktop output live frames on the internal panel; **native OpenHarmony desktop is blocked at `SA10` visibility** (RenderService registers SA10, but Foundation still reports `GetSaWrap SA:10 not start`), **`GPU/HVGR: Not started`**, and the **GPL-3.0-derived HDI VDI is excluded by license isolation**.
- Built-in keyboard/touchpad, Wi-Fi/BT, audio, USB/external video, camera/biometrics, and ACPI power management remain planned.
- See [Huawei Qingyun L420x](/devices/huawei-qingyun-l420x).

---

## 2. Quick Troubleshooting FAQ

::: details `git clone https://github.com/PaeoniaOS` fails with "repository not found"
`https://github.com/PaeoniaOS` is a GitHub **organization page**, not a single Git repository. Clone an individual repo instead, such as `git clone https://github.com/PaeoniaOS/docs.git` or `git clone https://github.com/PaeoniaOS/core.git`. See the full 19-repo table in [Quickstart & Repo Map](/guide/getting-started).
:::

::: details Flashing finished, why did the phone boot the wrong slot or fail to start?
Verify you flashed **small physical target-slot partitions first and `super` last**, then ran `fastboot reboot bootloader` to flush UFS writes and re-verified `getvar product` twice before `set_active` and `reboot`. See [Flashing & Anti-Brick Guide](/ops/).
:::

::: details Why does a helper `.bat` file print `'...' is not recognized` on Windows?
Windows `cmd.exe` breaks file-pointer offsets when UTF-8 Chinese characters are mixed with `chcp 65001` inside `.bat` scripts. Keep `.bat` files strictly pure 7-bit ASCII with `CRLF` endings (no BOM, no `chcp 65001`), and place Chinese instructions in Markdown. See [Flashing & Anti-Brick Guide](/ops/).
:::

::: details `hdc list targets` is empty after boot
Check cable data capability and host port first, then run `hdc kill && hdc start && hdc list targets`. If booting a freshly built image, check whether `init_boot` reached `switch_root` using early logs (see [Sideload & Logs](/ops/sideload-and-logs) and [FAQ: PID1 pitfalls](/community/faq)).
:::

::: details Where can I download a prebuilt ROM or closed-source firmware package?
Nowhere from PaeoniaOS. **PaeoniaOS hosts zero proprietary binaries or commercial ROM images** across Git repositories and GitHub Releases. Learn how open-source CI builds and local user-owned BYOF synthesis work in [CI Builds & Local Compilation](/guide/ci-and-building) and [Compliance & BYOF Policy](/legal/compliance).
:::

::: details How do I report a bug with logs safely?
Capture `sysinfo.txt`, `dmesg.txt`, `hilog.txt`, and any matching `faultlogger` dump, complete the **privacy redaction checklist** in [App Sideloading & Diagnostic Logs](/ops/sideload-and-logs), and open an issue in [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues).
:::
