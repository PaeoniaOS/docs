# Troubleshooting & FAQ

Answers to recurring technical pitfalls encountered during ARM64 bring-up, kernel ABI alignment, graphics bridging, and compliance reviews.

::: tip Looking for Flashing, Sideloading, or Known Device Issues?
See the dedicated **Ops & Support** section: [Flashing & Anti-Brick Guide](/ops/), [App Sideloading & Diagnostic Logs](/ops/sideload-and-logs), and [Public Known Issues & FAQ](/ops/known-issues).
:::

## Project Positioning & Naming

::: details Is PaeoniaOS a new operating system? Why does the organization name end in OS?
No. PaeoniaOS is neither a new operating system nor an independent OS distribution. It focuses strictly on open-source kernel patches, hardware adaptation layers (BSP), graphical recovery, and tooling to run HarmonyOS and OpenHarmony on non-native hardware. The project brand itself is **Paeonia** (the botanical genus of peony). The GitHub organization name `PaeoniaOS` indicates its focus on OS-level porting engineering (kernels, drivers, boot, and system integration), distinguishes the organization from the generic word `Paeonia` on GitHub, and pairs cleanly with `PaeoniaOS-Devices`.
:::

## Boot & Early Bring-up

::: details Why do non-root OpenHarmony services fail to connect to Unix domain sockets after custom PID1 boot?
If your Stage-1 PID1 creates `/dev` (or `/dev/unix/socket`) while a restrictive `umask` is active, `/dev` can end up with mode `0700` owned by root. Non-root OpenHarmony services then fail silently with `EACCES`. Explicitly run `chmod 0755 /dev` before executing `switch_root`.
:::

::: details Why does the device hard-reboot at a fixed uptime during Stage 0 or Stage 1?
When loading the vendor `.ko` dependency closure in Stage-1 PID1, encountering `EEXIST` (a module already built-in or loaded) must be treated as non-fatal. If your loader aborts on `EEXIST`, hardware watchdog modules (`snps,dw-wdt`, `xring,adsp-wdt`, etc.) never load and the SoC watchdog resets the board after a fixed timeout.
:::

::: details Why does first-stage init crash with EBUSY on /dev, /proc, or /sys?
Do not leave stock AOSP `first_stage_init` `CHECKCALL(mount(...))` calls running on mountpoints already initialized by your custom PID1 wrapper. Check mount state first or hand off directly into OpenHarmony's `switch_root /usr /bin/init --second-stage`.
:::

## Kernel ABI & Hardware Capabilities

::: details Why do stock vendor .ko modules refuse to load on a custom Linux 6.18 kernel?
GKI 6.6 / 6.18 kernels enforce `EXTENDED_MODVERSIONS` symbol CRCs, exact `.gnu.linkonce.this_module` struct sizing, and zero ARM64 GOT (`311/312`) relocations under `KCFI`. Run `gki-abi-gate`, `gki-kcfi-ko-gate`, and `gki-btf-diff` from [`PaeoniaOS/gki-sdk`](/tools/gki-sdk) offline before flashing to catch mismatches immediately.
:::

::: details Why does calling a vendor GPU library directly from OpenHarmony Musl crash?
ARM64 Android GPU drivers inline `mrs xN, tpidr_el0` assuming Bionic TCB slot offsets, which are incompatible with Musl libc's TLS layout. Start Stage 2 bring-up on open-source Mesa (`PanVK` / `Turnip`), then enable [`PaeoniaOS/core/hybris-bridge`](/architecture/graphics-and-sidecar) static `bti c` dual-TLS trampolines in Stage 3.
:::

::: details Why does Xiaomi 15S Pro (dijun) enforce Day-0 SELinux Enforcing=1 while the general guide allows Permissive during Stage 3?
`dijun` remains `Stage 3` pending non-security peripheral items while already passing hardware **Day-0 `Enforcing=1`** (`t=0.0s`, `neverallow == 0`). See [Security, SELinux & Standby](/architecture/security-and-power) for the general Stage 0-3 vs Stage 4 rule.
:::

::: details Why is /dev/kvm unavailable on Xiaomi 15S Pro (dijun)?
On retail Xiaomi `XRING O1` hardware, the OEM EL2 hypervisor (`xhee`) occupies EL2, so Linux boots at EL1 without KVM access. This hardware boundary is documented as `Unsupported` in the device matrix.
:::

## Licensing, BYOF & Community

::: details Can I upload a prebuilt Approach B image or stock vendor blobs to GitHub Releases or PRs?
No. All Git repositories and GitHub Releases under `PaeoniaOS` and `PaeoniaOS-Devices` maintain zero proprietary binary hosting. Share only open-source code, build scripts, patches, and `device.yaml` recipes; Approach B synthesis runs strictly on the device owner's local computer.
:::

::: details How do I keep a host process purely Apache-2.0 if I want functionality from a GPL-2.0-or-later plugin?
Run the plugin out-of-process over CLI or IPC (or omit the optional plugin). Dynamically loading (`dlopen`) a `GPL-2.0-or-later` shared library such as `cb1-hdr` into an `Apache-2.0` host process combines them at runtime under `GPL-3.0-or-later` compatibility.
:::

::: details How do I report a security vulnerability or IP/trademark concern?
Use **GitHub Private Vulnerability Reporting** (`Security -> Advisories -> Report a vulnerability`) on the affected repository, or [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new).
:::
