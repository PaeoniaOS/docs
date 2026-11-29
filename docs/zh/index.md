---
layout: home

hero:
  name: "UniOHOS"
  text: "面向鸿蒙生态的跨平台移植与多硬件适配开源社区"
  tagline: "开源鸿蒙跨平台移植 | 方式 A 开源 OpenHarmony 开发基座 + 方式 B 本地 BYOF 合成 | 社区零闭源固件托管"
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
      text: "核心架构白皮书"
      link: /zh/architecture/overview
    - theme: alt
      text: "English"
      link: /

features:
  - title: "双组织清晰分工"
    details: "UniOHOS 主组织聚焦 7 个跨芯片核心与插件仓库，UniOHOS-Devices 分组织物理隔离各芯片族硬件适配与 GPL 内核团队，跨仓 0 重复代码。"
  - title: "方式 A 与方式 B 两种构建方向"
    details: "方式 A 目前初步本质上就是开源 OpenHarmony，可作为开发基座或纯开源实现（支持独立开发开源固件/驱动）；方式 B 在本地合规复用设备自带闭源固件合成完整系统，社区 0 字节闭源托管。"
  - title: "双引擎图形桥接与隔离 Sidecar"
    details: "支持 ARM64 TPIDR_EL0 双 TLS 进程内 GPU 桥接与开源 Mesa PanVK/Turnip 自动回退，配合独立命名空间 Bionic Sidecar 隔离承载各类硬件服务。"
  - title: "动态分区编排与系统安全"
    details: "基于标准 AOSP super/dm-linear 分区布局、OpenHarmony 两级 switch_root 启动链、EROFS/F2FS 存储优化与双段式 SELinux Enforcing 策略。"
---

> **开发阶段、合规说明与共建邀请**：当前项目仍处于早期积极完善阶段，相关文档、接口与仓库结构可能会发生重大变更，暂不具备稳定性，使用前请知悉相关风险；出于合规性考虑，公开仓库部分代码与配置已作脱敏或裁剪处理，需开发者结合自身环境自行修订与配置后正常使用。十分欢迎各位开发者通过 Issue、Discussions 与 PR 加入 UniOHOS，一起完善各模块与设备支持。

## 社区交流渠道

- **GitHub Discussions**：[UniOHOS/.github/discussions](https://github.com/UniOHOS/.github/discussions)
- **QQ 群**：`913205784`
- **Telegram**：[t.me/UniOHOS](https://t.me/UniOHOS)

## 法律与商标非官方免责声明

**UniOHOS** 为独立非营利开源技术社区，与华为、开放原子开源基金会、小米、高通、联发科、Arm 或任何终端厂商均无隶属、合作或官方背书关系。社区绝不存储或分发任何提取自商业设备的专有镜像或闭源二进制。详见 [合规与构建指南](/zh/legal/compliance)。
