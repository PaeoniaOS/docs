---
layout: home

hero:
  name: "PaeoniaOS"
  text: "把鸿蒙带到更多设备"
  tagline: "面向非原生 ARM64 与 x86_64 硬件的 HarmonyOS / OpenHarmony 开源移植工程：提供 BSP 适配、GKI 6.x 校验、图形恢复与调测工具。并非独立操作系统，不托管任何闭源固件。"
  image:
    src: /logo.svg
    alt: PaeoniaOS 标志
  actions:
    - theme: brand
      text: "快速开始与仓库地图"
      link: /zh/guide/getting-started
    - theme: alt
      text: "设备支持矩阵"
      link: /zh/devices/
    - theme: alt
      text: "排障与日志采集"
      link: /zh/ops/
    - theme: alt
      text: "加入交流群 (913205784)"
      link: /zh/community/acknowledgements#community-channels

features:
  - icon:
      src: /icons/layers.svg
    title: "双组织分仓架构"
    details: "PaeoniaOS 维护 11 座核心、驱动、Mesa、恢复与清单公开仓（含 ./paeonia 引导）；PaeoniaOS-Devices 按芯片平台隔离 5 座公开仓与 47 座 2+2 私有孵化仓，覆盖 9 大芯片平台与 13 台在研机型。"
  - icon:
      src: /icons/split-branch.svg
    title: "路线 A（纯开源）与路线 B（本地 BYOF）"
    details: "路线 A（纯开源）直接基于上游 OpenHarmony 与 Mesa 3D 构建零闭源系统；路线 B（本地 BYOF）在本机只读复用本人已解锁设备分区完成本地合成，社区不托管厂商镜像。"
  - icon:
      src: /icons/gpu-bridge.svg
    title: "GPU 跨 ABI 桥接层与开源 Mesa 3D"
    details: "通过 ARM64 bti c 双 TLS 切换（TPIDR_EL0）在 Musl 线程内零 TEXTREL 调用本地 Bionic GPU 驱动，缺失厂商库时自动回退开源 Mesa（PanVK、Turnip、Freedreno、PowerVR）。"
  - icon:
      src: /icons/shield-box.svg
    title: "隔离态 Bionic Sidecar"
    details: "将 VPU、NPU、ISP、音频与 RIL 放入独立挂载与链接命名空间，经 SOCK_SEQPACKET、SO_PEERCRED 鉴权与 SCM_RIGHTS 零拷贝 DMA-BUF 通信。"
  - icon:
      src: /icons/terminal-check.svg
    title: "离线 GKI 6.x 内核校验"
    details: "零第三方依赖 Python 工具在刷机前离线核验 EXTENDED_MODVERSIONS 符号 CRC、ARM64 GOT/KCFI 约束、BTF 结构体布局、模块闭包与设备树叠加层。"
  - icon:
      src: /icons/recovery-gear.svg
    title: "图形恢复环境（PaeoniaOS Recovery）"
    details: "PaeoniaOS/recovery 将纯 C11 LVGL v9.2 界面、HDC Sideload、流式 Fastbootd 与 liblp 分区工具放在芯片无关层，底层仅对接轻量 SoC 平台接口。"
---

<HomeShowcase />
