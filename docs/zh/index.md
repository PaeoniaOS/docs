---
layout: home

hero:
  name: "PaeoniaOS"
  text: "把鸿蒙带到更多设备"
  tagline: "并非独立操作系统或新发行版：面向 HarmonyOS 与 OpenHarmony 移植，提供硬件适配层（BSP）、GKI 6.x 内核校验、跨芯片图形恢复与测试工具链，支持 ARM64 与 x86_64 硬件，社区零闭源固件托管。"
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
    title: "双组织模块化拓扑"
    details: "PaeoniaOS 主组织维护 8 个跨平台核心适配、恢复、工具链与插件仓库；PaeoniaOS-Devices 分组织按芯片族隔离 Apache-2.0 用户态 BSP 与 GPL-2.0-only 内核团队。"
  - icon:
      src: /icons/split-branch.svg
    title: "方式 A 与方式 B（本地 BYOF）"
    details: "方式 A 直接基于上游开源 OpenHarmony 构建纯开源基座；方式 B 在本人电脑上只读复用自有已解锁设备分区完成本地合成，社区零闭源托管。"
  - icon:
      src: /icons/gpu-bridge.svg
    title: "双引擎图形桥接与 TPIDR_EL0"
    details: "通过静态 ARM64 bti c 跳板在 Musl 线程内安全桥接 Bionic GPU 驱动（零 TEXTREL），并在缺失闭源库时自动回退开源 Mesa（PanVK / Turnip）。"
  - icon:
      src: /icons/shield-box.svg
    title: "隔离态 Bionic Sidecar"
    details: "将 VPU、NPU、多摄 ISP、音频与蜂窝 RIL 隔离在独立挂载与链接命名空间中，基于 SOCK_SEQPACKET、SO_PEERCRED 与零拷贝 SCM_RIGHTS DMA-BUF 通信。"
  - icon:
      src: /icons/terminal-check.svg
    title: "纯 Python GKI 6.x 验证工具包"
    details: "零第三方依赖离线校验 EXTENDED_MODVERSIONS 符号 CRC、ARM64 GOT/KCFI 约束、BTF 结构体布局、模块依赖闭包与设备树叠加层。"
  - icon:
      src: /icons/recovery-gear.svg
    title: "跨芯片图形恢复环境"
    details: "PaeoniaOS/recovery 将纯 C11 LVGL v9.2 界面、HDC Sideload、流式 Fastbootd 与 liblp 逻辑分区工具同芯片专属硬件适配层彻底解耦。"
---

<HomeShowcase />
