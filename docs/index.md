---
layout: home

hero:
  name: "PaeoniaOS"
  text: "Porting HarmonyOS & OpenHarmony to non-native hardware"
  tagline: "Not a standalone operating system or distribution: open-source BSP adaptation layers, GKI 6.x verification, graphical recovery, and testing tooling across ARM64 and x86_64 hardware. Zero proprietary binary hosting."
  image:
    src: /logo.svg
    alt: PaeoniaOS Emblem
  actions:
    - theme: brand
      text: "Get Started"
      link: /guide/getting-started
    - theme: alt
      text: "Device Matrix"
      link: /devices/
    - theme: alt
      text: "Architecture"
      link: /architecture/overview
    - theme: alt
      text: "Chinese (zh-CN)"
      link: /zh/

features:
  - icon:
      src: /icons/layers.svg
    title: "Dual-Org Modular Topology"
    details: "PaeoniaOS hosts 9 cross-platform porting core, recovery, testing, tooling, and plugin repositories while PaeoniaOS-Devices isolates per-silicon Apache-2.0 BSP and GPL-2.0-only kernel teams."
  - icon:
      src: /icons/split-branch.svg
    title: "Approach A & Approach B (BYOF)"
    details: "Build on upstream open-source OpenHarmony with zero blobs (Approach A), or synthesize locally on your own computer using read-only partitions from your own unlocked device (Approach B)."
  - icon:
      src: /icons/gpu-bridge.svg
    title: "Dual-Engine Graphics & TPIDR_EL0"
    details: "In-process ARM64 static bti c trampolines bridge Bionic GPU drivers safely from Musl threads with zero TEXTREL, paired with automatic open-source Mesa (PanVK / Turnip) fallback."
  - icon:
      src: /icons/shield-box.svg
    title: "Isolated Bionic Sidecar"
    details: "Keep non-GPU hardware stacks (VPU, NPU, ISP, Audio, RIL) in an isolated mount/linker namespace over typed SOCK_SEQPACKET, SO_PEERCRED, and zero-copy SCM_RIGHTS DMA-BUF IPC."
  - icon:
      src: /icons/terminal-check.svg
    title: "Pure-Python GKI 6.x SDK"
    details: "Verify EXTENDED_MODVERSIONS symbol CRCs, ARM64 GOT/KCFI invariants, BTF struct layouts, module closures, and DeviceTree overlays offline before flashing a kernel."
  - icon:
      src: /icons/recovery-gear.svg
    title: "Cross-Silicon Graphical Recovery"
    details: "PaeoniaOS/recovery separates pure-C11 LVGL v9.2 UI, HDC Sideload, streaming Fastbootd, and liblp tooling from per-silicon hardware platform layers."
---

<HomeShowcase />
