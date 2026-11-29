---
layout: home

hero:
  name: "UniOHOS"
  text: "OpenHarmony Ecosystem Porting & Multi-Platform Adaptation"
  tagline: "Two build directions: Open-Source OpenHarmony Base (Approach A) & Local BYOF Firmware Synthesis (Approach B). Zero proprietary binary hosting."
  image:
    src: /logo.svg
    alt: UniOHOS
  actions:
    - theme: brand
      text: "Device Support Matrix"
      link: /devices/
    - theme: alt
      text: "Device Porting Guide"
      link: /guide/porting-guide
    - theme: alt
      text: "简体中文"
      link: /zh/

features:
  - title: "Dual-Org Modular Structure"
    details: "UniOHOS hosts 7 cross-platform core and plugin repositories while UniOHOS-Devices isolates per-silicon BSP & GPL kernel teams with zero code duplication."
  - title: "Two System Build Directions"
    details: "Approach A uses upstream OpenHarmony directly as a pure Apache-2.0 development base or open-source implementation; Approach B synthesizes locally on the user's computer using device firmware without hosting blobs."
  - title: "Dual-Engine Graphics & Isolated Sidecar"
    details: "In-process ARM64 TPIDR_EL0 dual-TLS GPU bridging with automatic open-source Mesa PanVK/Turnip fallback, paired with an isolated Bionic Sidecar namespace for hardware HALs."
  - title: "Dynamic Partitions, Storage & Security"
    details: "Standard AOSP super/dm-linear partition orchestration, two-stage switch_root, EROFS/F2FS storage tuning, and two-stage SELinux Enforcing transitions."
---

> **Early Development & Compliance Notice**: UniOHOS is under active early development. Documentation, interfaces, and repository layouts may undergo major breaking changes and are not yet stable; parts of the public code and configs have been sanitized or omitted for open-source compliance, so developers will need to review and locally adapt relevant sections on their own hardware. Developers are warmly welcome to join via GitHub Issues, Discussions, and Pull Requests to build and complete the project together.

## Community Channels

- **GitHub Discussions**: [UniOHOS/.github/discussions](https://github.com/UniOHOS/.github/discussions)
- **QQ Group**: `913205784`
- **Telegram**: [t.me/UniOHOS](https://t.me/UniOHOS)

## Legal & Non-Affiliation Notice

**UniOHOS** is an independent, non-profit open-source community. It is **not** affiliated with, authorized by, or endorsed by Huawei, OpenAtom Foundation, Xiaomi, Qualcomm, MediaTek, Arm, or any OEM. Zero proprietary firmware blobs are hosted or redistributed. See [Compliance & Build Guide](/legal/compliance).
