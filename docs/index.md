---
layout: home

hero:
  name: "UniOHOS"
  text: "OpenHarmony Porting & Multi-Platform Hardware Adaptation"
  tagline: "Open-source OpenHarmony base (Approach A) and local BYOF firmware synthesis (Approach B). Zero proprietary binary hosting."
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
      text: "Architecture Overview"
      link: /architecture/overview
    - theme: alt
      text: "简体中文"
      link: /zh/

features:
  - title: "Dual-Org Modular Structure"
    details: "UniOHOS hosts 8 cross-platform core, recovery, and plugin repositories while UniOHOS-Devices separates per-silicon BSP and GPL-2.0-only kernel teams."
  - title: "Two System Build Directions"
    details: "Approach A builds on upstream OpenHarmony as a pure Apache-2.0 base; Approach B synthesizes locally on the user's computer using device-owned firmware (BYOF) without remote blob hosting."
  - title: "Dual-Engine Graphics & Isolated Sidecar"
    details: "In-process ARM64 TPIDR_EL0 dual-TLS GPU bridging with open-source Mesa (PanVK/Turnip) fallback, paired with an isolated Bionic Sidecar namespace for hardware HALs."
  - title: "Dynamic Partitions, Storage & Security"
    details: "Standard AOSP super/dm-linear partition orchestration, two-stage switch_root, EROFS/F2FS storage tooling, and SELinux Enforcing transitions."
---

> **Development Status**: UniOHOS is under active early development and interfaces may change. Public repositories contain source code, recipes, and documentation only (zero proprietary firmware). Contributions via Issues, Discussions, and Pull Requests are welcome.

## Community Channels

- **GitHub Discussions**: [UniOHOS/.github/discussions](https://github.com/UniOHOS/.github/discussions)
- **QQ Group**: `913205784`
- **Telegram**: [t.me/UniOHOS](https://t.me/UniOHOS)

## Non-Affiliation Notice

**UniOHOS** is an independent open-source community with no affiliation with or endorsement from Huawei, HiSilicon, OpenAtom Foundation, Xiaomi, Qualcomm, MediaTek, Arm, or any OEM. See [Compliance & BYOF Guide](/legal/compliance).
