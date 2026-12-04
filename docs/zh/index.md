---
layout: home

hero:
  name: "UniOHOS"
  text: "面向开源鸿蒙的跨平台移植与多硬件适配社区"
  tagline: "支持基于开源 OpenHarmony 的纯开源基座（方式 A）与本地自有固件合成（方式 B），社区零闭源固件托管。"
  image:
    src: /logo.svg
    alt: UniOHOS
  actions:
    - theme: brand
      text: "设备支持矩阵"
      link: /zh/devices/
    - theme: alt
      text: "设备移植指南"
      link: /zh/guide/porting-guide
    - theme: alt
      text: "系统架构说明"
      link: /zh/architecture/overview
    - theme: alt
      text: "English"
      link: /

features:
  - title: "双组织清晰分工"
    details: "UniOHOS 主组织承载 8 个跨平台核心、恢复与插件仓库；UniOHOS-Devices 分组织独立维护各芯片族硬件适配与 GPL-2.0-only 内核团队。"
  - title: "方式 A 与方式 B 两种构建方向"
    details: "方式 A 直接基于上游开源 OpenHarmony 构建纯开源基座；方式 B 在本人电脑本地复用自有设备只读固件（BYOF）完成合成，社区零闭源托管。"
  - title: "双引擎图形桥接与隔离 Sidecar"
    details: "支持 ARM64 TPIDR_EL0 双 TLS 进程内 GPU 桥接及开源 Mesa（PanVK/Turnip）回退，配合独立命名空间 Bionic Sidecar 承载各类硬件服务。"
  - title: "动态分区编排与系统安全"
    details: "基于标准 AOSP super/dm-linear 分区布局、OpenHarmony 两级 switch_root 启动链、EROFS/F2FS 存储工具与 SELinux Enforcing 安全策略。"
---

> **开发阶段说明**：UniOHOS 处于早期积极迭代阶段，接口与目录结构仍可能调整。公开仓库仅存放源码、配方与文档，不含闭源固件。欢迎通过 GitHub Issues、Discussions 与 Pull Request 参与共建。

## 社区交流渠道

- **GitHub Discussions**：[UniOHOS/.github/discussions](https://github.com/UniOHOS/.github/discussions)
- **QQ 群**：`913205784`
- **Telegram**：[t.me/UniOHOS](https://t.me/UniOHOS)

## 非官方关联声明

**UniOHOS** 为独立非营利开源社区，与华为、海思、开放原子开源基金会、小米、高通、联发科、Arm 及任何终端厂商均无隶属或官方背书关系。详见 [合规与构建指南](/zh/legal/compliance)。
