---
title: Troubleshooting, Known Issues & FAQ
description: Single authoritative reference for active device limitations, early boot pitfalls, GKI ABI mismatches, flashing failures, and licensing boundaries.
---

# Troubleshooting, Known Issues & FAQ

This is the authoritative troubleshooting and FAQ page for PaeoniaOS. For a concise summary of current repo, toolchain, and device boundaries, see [Known Limitations Summary](/ops/known-issues); for permanently ruled-out paths, see [Negative Results Ledger](/reference/negative-results); for scope and zero-blob rules, see [Compliance & BYOF Policy](/legal/compliance).

## Active Device Known Limits

### Xiaomi 15S Pro (`xiaomi/dijun`)

| Area | Status | Note |
| :--- | :--- | :--- |
| Type-C `DP-1` | `wip` | Patch merged upstream; pending retest ([note 1](#dijun-notes)) |
| GNSS cold boot | `wip` | Whitelist autostart sync in progress |
| SensorHub | `wip` | ALS/orientation live; SCP catalog pending |
| IR (`ir-spi`) | `wip` | Kernel node ready; autostart pending |
| Hardware KVM | `unsupported` | Retail `xhee` owns EL2; no `/dev/kvm` |

<a id="dijun-notes"></a>

- **Notes**: Full matrix and verification commands live in [Xiaomi 15S Pro (`dijun`)](/devices/xiaomi-dijun). The `drm_dp_dpcd_read_link_status` fix is merged in [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`][kmods].

### Huawei Qingyun L420x (`huawei/qingyun-l420x`)

| Area | Status | Note |
| :--- | :--- | :--- |
| Native desktop | `blocked` | Blocked at RenderService `SA10` visibility |
| GPU / HVGR | `planned` | CPU + DRM/KMS live frames only |
| Input & wireless | `planned` | Ethernet SSH primary; Wi-Fi/kbd pending |

Full Stage 1 breakdown lives in [Huawei Qingyun L420x](/devices/huawei-qingyun-l420x). For incubating devices (`jinghu`, `snowcastle`, `r11s`, `violin`, `tschick`, Qualcomm/MTK boards), see [Supported & Incubating Devices](/devices/).

## Flashing, Cloning & Host Tools

::: details `git clone https://github.com/PaeoniaOS` fails with repository not found
`https://github.com/PaeoniaOS` is an organization page, not a Git repository. Clone [`PaeoniaOS/PaeoniaOS.git`](https://github.com/PaeoniaOS/PaeoniaOS.git) and run `./paeonia init --device <vendor>/<codename> --dry-run`, or clone a specific repository listed in [Quickstart & Workspace](/guide/getting-started).
:::

::: details Flashing reports OK, but the wrong slot boots or boot fails
Flash small target-slot partitions first and `super` last, then run `fastboot reboot bootloader` to flush UFS write caches and check `fastboot getvar product` twice before `set_active` and `reboot`. See [Flashing & Anti-Brick Guide](/ops/).
:::

::: details Windows `.bat` scripts fail with `'...' is not recognized`
`cmd.exe` miscomputes byte offsets when UTF-8 text is combined with `chcp 65001`. Keep standalone `.bat` files strictly 7-bit ASCII with `CRLF` line endings and no BOM; put localized guides in Markdown or UTF-8 BOM PowerShell scripts.
:::

::: details `hdc list targets` returns empty after boot
Check the USB data cable and rear motherboard port, then run `hdc kill && hdc start && hdc list targets`. If a new image hangs before `switch_root`, capture early logs via `misc+0x1000`, USB ACM, or `rec_log_export` in [Sideload & Diagnostic Logs](/ops/sideload-and-logs).
:::

::: details Where can I download prebuilt ROMs or proprietary firmware?
Nowhere under PaeoniaOS. All public Git repos and Releases host zero vendor blobs or commercial images. See [CI Builds & Local Compilation](/guide/ci-and-building) and [Compliance & BYOF Policy](/legal/compliance).
:::

## Early Boot & PID1

::: details Non-root OpenHarmony services get `EACCES` on Unix sockets
A restrictive `umask` can leave `/dev` or `/dev/unix/socket` at `0700`. Call `chmod 0755 /dev` explicitly before `switch_root` (handled by `stage1_prepare_early_devfs()` in `PaeoniaOS/core`).
:::

::: details Device hard-reboots at a fixed interval during Stage 0 or Stage 1
Treat `EEXIST` as non-fatal when loading vendor `.ko` modules so hardware watchdog drivers (such as `snps,dw-wdt`) still load before timeout.
:::

::: details Stage-1 init exits with `EBUSY` on `/dev`, `/proc`, or `/sys`
Do not keep AOSP `CHECKCALL(mount(...))` calls on filesystems already mounted by Stage-1 PID1; verify mount state or hand off via `switch_root /usr /bin/init --second-stage`.
:::

## Kernel ABI, Graphics & Licensing

::: details Stock `.ko` modules fail to load on a rebuilt GKI 6.x kernel
GKI 6.6 and 6.18 enforce `EXTENDED_MODVERSIONS` CRCs, exact `.gnu.linkonce.this_module` size, and zero ARM64 GOT (`311`/`312`) relocations under `KCFI`. Run `gki-abi-gate`, `gki-kcfi-ko-gate`, and `gki-btf-diff` from [GKI 6.x Verification SDK](/tools/gki-sdk) before flashing.
:::

::: details Calling vendor GPU libraries from Musl threads crashes immediately
ARM64 Bionic GPU drivers inline `mrs xN, tpidr_el0` assuming Bionic TCB offsets. Use open Mesa during Stage 2 and route Bionic GPU calls through the `TPIDR_EL0` dual-TLS bridge in [Graphics Bridge & Sidecar](/reference/concepts/graphics-and-sidecar).
:::

::: details Why is `dijun` Stage 3 when Day-0 `SELinux Enforcing=1` is already verified?
`dijun` verified cold-boot Day-0 `SELinux Enforcing=1` (`neverallow == 0`) early, while non-security peripheral tail items (`DP-1`, SensorHub catalog, GNSS/IR autostart) remain open under Stage 3.
:::

::: details How do I keep a host process `Apache-2.0` while using a `GPL-2.0-or-later` plugin?
Run the plugin as a separate process over CLI/IPC or omit it at build time. Loading a `GPL-2.0-or-later` library via `dlopen` inside an `Apache-2.0` host runs the combined process under `GPL-3.0-or-later`. See [Optional Plugins](/tools/plugins).
:::

::: details Is PaeoniaOS a new OS, and where do I report bugs or security issues?
PaeoniaOS is a porting project, not a standalone OS; the `PaeoniaOS` org name marks OS-level porting engineering. Discuss in [GitHub Discussions](https://github.com/PaeoniaOS/PaeoniaOS/discussions) or QQ Group `913205784`; file redacted bug reports via [Issues](https://github.com/PaeoniaOS/.github/issues) and security/IP issues via [Private Security Advisories](https://github.com/PaeoniaOS/.github/security/advisories/new).
:::

[kmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules
