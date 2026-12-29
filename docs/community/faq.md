# Troubleshooting & FAQ

Answers to common ARM64 bring-up, GKI ABI, graphics bridging, and licensing issues.

::: tip Looking for Flashing, Sideloading, or Known Device Issues?
See **Ops & Support**: [Flashing & Anti-Brick Guide](/ops/), [App Sideloading & Diagnostic Logs](/ops/sideload-and-logs), and [Public Known Issues & FAQ](/ops/known-issues).
:::

## Project Positioning & Naming

::: details Is PaeoniaOS a new operating system? Why does the organization name end in OS?
No. PaeoniaOS is neither a new operating system nor a standalone distribution. It provides open-source kernel patches, BSP adaptation layers, graphical recovery, and verification tools for running HarmonyOS and OpenHarmony on non-native hardware. The project name is **Paeonia** (the peony genus); the GitHub organization name `PaeoniaOS` marks its focus on OS-level porting (kernels, drivers, boot, system integration), distinguishes it from the generic word `Paeonia`, and pairs with `PaeoniaOS-Devices`.
:::

## Boot & Early Bring-up

::: details Why do non-root OpenHarmony services fail to connect to Unix domain sockets after custom PID1 boot?
If Stage-1 PID1 creates `/dev` (or `/dev/unix/socket`) under a restrictive `umask`, `/dev` can end up mode `0700` owned by root, causing non-root OpenHarmony services to fail with `EACCES`. Run `chmod 0755 /dev` explicitly before `switch_root`.
:::

::: details Why does the device hard-reboot at a fixed uptime during Stage 0 or Stage 1?
When loading the vendor `.ko` dependency closure in Stage-1 PID1, treat `EEXIST` (module already built-in or loaded) as non-fatal. Aborting on `EEXIST` prevents hardware watchdog drivers (`snps,dw-wdt`, `xring,adsp-wdt`, etc.) from loading, so the SoC watchdog resets the board after its timeout.
:::

::: details Why does first-stage init crash with EBUSY on /dev, /proc, or /sys?
Do not run stock AOSP `first_stage_init` `CHECKCALL(mount(...))` calls on mountpoints already mounted by a custom PID1 wrapper. Check mount state first or hand off directly via `switch_root /usr /bin/init --second-stage`.
:::

## Kernel ABI & Hardware Boundaries

::: details Why do stock vendor .ko modules refuse to load on a custom Linux 6.18 kernel?
GKI 6.6 / 6.18 kernels enforce `EXTENDED_MODVERSIONS` symbol CRCs, exact `.gnu.linkonce.this_module` struct sizing, and zero ARM64 GOT (`311/312`) relocations under `KCFI`. Run `gki-abi-gate`, `gki-kcfi-ko-gate`, and `gki-btf-diff` from [`PaeoniaOS/gki-sdk`](/tools/gki-sdk) offline before flashing to pinpoint mismatches.
:::

::: details Why does calling a vendor GPU library directly from OpenHarmony Musl crash?
ARM64 Android GPU drivers inline `mrs xN, tpidr_el0` assuming Bionic TCB slot offsets, which clash with Musl libc's TLS layout. Bring up Stage 2 on open-source Mesa (`PaeoniaOS/mesa-ohos`: `PanVK`, `Turnip`, `Freedreno`, `PowerVR`, `Venus`), then enable the static `bti c` GPU cross-ABI bridge (`TPIDR_EL0` dual-TLS switch) in [`PaeoniaOS/core/hybris-bridge`](/architecture/graphics-and-sidecar) during Stage 3.
:::

::: details Why does Xiaomi 15S Pro (dijun) enforce Day-0 SELinux Enforcing=1 while the general guide allows Permissive during Stage 3?
`dijun` remains `Stage 3` pending non-security peripheral items while already passing hardware Day-0 `SELinux Enforcing=1` (`t=0.0s`, `neverallow == 0`). See [Security, SELinux & Standby](/architecture/security-and-power) for the general Stage 0-3 vs Stage 4 policy.
:::

::: details Why is /dev/kvm unavailable on Xiaomi 15S Pro (dijun)?
On retail Xiaomi `XRING O1` hardware, the OEM EL2 hypervisor (`xhee`) occupies EL2, so Linux boots at EL1 without `/dev/kvm`. This boundary is marked `Unsupported` in the device matrix.
:::

## Licensing, BYOF & Community

::: details Can I upload a prebuilt Route B (Local BYOF) image or stock vendor blobs to GitHub Releases or PRs?
No. All Git repositories and GitHub Releases under `PaeoniaOS` and `PaeoniaOS-Devices` host zero proprietary binaries. Share only open-source code, build scripts, patches, and `device.yaml` recipes; **Route B (Local BYOF)** synthesis runs locally on the device owner's machine.
:::

::: details How do I keep a host process Apache-2.0 while using a GPL-2.0-or-later plugin?
Invoke the plugin out-of-process over CLI or IPC (or omit the optional plugin). Dynamically loading (`dlopen`) a `GPL-2.0-or-later` library such as `cb1-hdr` into an `Apache-2.0` process combines them at runtime under `GPL-3.0-or-later` compatibility.
:::

::: details Where should I discuss technical questions or report security/IP issues?
Use [`PaeoniaOS/PaeoniaOS/discussions`](https://github.com/PaeoniaOS/PaeoniaOS/discussions) or QQ Group `913205784` for technical discussion. For vulnerabilities or IP/trademark notices, use GitHub Private Vulnerability Reporting (`Security -> Advisories -> Report a vulnerability`) on the affected repo or [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new).
:::
