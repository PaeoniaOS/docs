---
layout: home

hero:
  name: "PaeoniaOS"
  text: "Bringing HarmonyOS to more devices"
  tagline: "Open-source BSP adaptation, GKI 6.x verification, graphical recovery, and bring-up tooling for running HarmonyOS and OpenHarmony on non-native ARM64 and x86_64 hardware. Not a standalone OS; zero vendor blobs hosted."
  image:
    src: /logo.svg
    alt: PaeoniaOS Emblem
  actions:
    - theme: brand
      text: "Quickstart & Repo Map"
      link: /guide/getting-started
    - theme: alt
      text: "Device Matrix"
      link: /devices/
    - theme: alt
      text: "Ops & Log Capture"
      link: /ops/
    - theme: alt
      text: "Join Community (913205784)"
      link: /community/acknowledgements#community-channels

features:
  - icon:
      src: /icons/layers.svg
    title: "Dual-Org Repo Layout"
    details: "11 public core, driver, Mesa, recovery, and manifest repos under PaeoniaOS (with ./paeonia bootstrap), 5 public SoC repos plus 47 private 2+2 incubation repos under PaeoniaOS-Devices, and 6 open K/U/F companion repos."
  - icon:
      src: /icons/split-branch.svg
    title: "Route A & Route B (Local BYOF)"
    details: "Boot pure open-source OpenHarmony with zero vendor binaries under Route A (Pure OSS), or synthesize images locally from read-only partitions pulled off your own unlocked device under Route B (Local BYOF)."
  - icon:
      src: /icons/gpu-bridge.svg
    title: "GPU Cross-ABI Bridge & Mesa 3D"
    details: "In-process ARM64 bti c dual-TLS switching (TPIDR_EL0) invokes local Bionic GPU libraries from Musl threads without TEXTREL, falling back to open-source Mesa (PanVK, Turnip, Freedreno, PowerVR) when absent."
  - icon:
      src: /icons/shield-box.svg
    title: "Isolated Bionic Sidecar"
    details: "Runs non-GPU HALs (VPU, NPU, ISP, audio, RIL) in a separate mount and linker namespace over typed SOCK_SEQPACKET IPC with SO_PEERCRED checks and zero-copy DMA-BUF FD passing."
  - icon:
      src: /icons/terminal-check.svg
    title: "Offline GKI 6.x Verification"
    details: "Zero-dependency Python tools check EXTENDED_MODVERSIONS CRCs, ARM64 GOT/KCFI invariants, BTF struct layouts, module dependency closures, and DTBO overlays before you flash."
  - icon:
      src: /icons/recovery-gear.svg
    title: "PaeoniaOS Recovery"
    details: "Pure-C11 LVGL v9.2 UI, HDC Sideload, streaming Fastbootd, and liblp partition tools sit above a decoupled per-SoC platform interface in PaeoniaOS/recovery."
---

<HomeShowcase />
