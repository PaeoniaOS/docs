# 开源合规与本地 BYOF 构建指南

> **法律与商标非官方免责声明**
>
> **UniOHOS** 是面向鸿蒙生态移植开发与多硬件平台适配的独立非营利开源技术社区。
> 1. **非官方声明**：本社区与华为技术有限公司（Huawei）、开放原子开源基金会（OpenAtom Foundation）、小米科技有限责任公司（Xiaomi）、高通（Qualcomm）、联发科（MediaTek）、Arm Limited 或任何终端制造商**均无隶属、合作、授权或官方背书关系**。文档中提及的 `OpenHarmony`、`HarmonyOS`、`鸿蒙`、`Xiaomi`、`HyperOS`、`XRING`、`玄戒`、`Snapdragon`、`Dimensity` 等名称均为各自权利人的商标，此处仅依据商标法「指示性合理使用（Nominative Fair Use）」原则客观描述兼容硬件与接口规格。
> 2. **零专有二进制托管原则**：`UniOHOS` 与 `UniOHOS-Devices` 旗下所有 Git 源码仓库仅存放原创开源代码、构建配方与文档；**绝不存储、托管或再分发任何提取自商业零售设备的专有系统镜像、闭源动态库、闭源内核模块、可信应用、闭源固件或商业应用包**。

## Git 源码仓与 GitHub Releases 分发边界

- **Git 源码仓库**：严格 **0 任何类型二进制文件**，仅收录纯 UTF-8 源码、配方与文档。
- **GitHub Releases**：严格 **0 专有厂商闭源固件**，仅允许托管由纯开源代码经公开 CI 透明构建并附带校验和的 `Apache-2.0` / `MIT` 产物。

## 两种系统构建方向（方式 A 与 方式 B）

1. **方式 A（开源 OpenHarmony 开发基座 / 纯开源实现）**：
   - 运行 `uniohos-builder open-base-info` 查看基于开源 `OpenHarmony` 的 `Apache-2.0` ARM64 系统构建规格（配方随 [`UniOHOS/builder`](https://github.com/UniOHOS/builder) 提供）。
   - 镜像内含 **0 字节**闭源固件，可合法公开构建与再分发，适合作为开发基座与纯开源固件/驱动研发。
2. **方式 B（结合本地自有固件的 BYOF 合成方向）**：
   - 设备持有人在本人电脑上，从本人合法持有的已解锁设备只读提取 `vendor`/`odm`/`vendor_boot`/`dtbo` 备份（存放于 Git 仓库外的本地私有目录）。
   - 使用 `uniohos-builder` 对 [`UniOHOS/devices`](https://github.com/UniOHOS/devices) 中的机型配方（`devices/xiaomi/dijun/device.yaml`）执行校验与纯离线合成规划：
     ```bash
     uniohos-builder validate-device devices/xiaomi/dijun/device.yaml
     uniohos-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
     ```
   - `v0.1.0` 先行提供声明式配方校验器、`--dry-run` 本地合成规划器与 `fs-tools`；端到端全自动本地拼装流水线将随社区 PR 持续补齐，社区仓库始终不托管任何专有系统镜像。

## 知识产权反馈与端口归档

- **知识产权与商标反馈**：如权利人对任何文件或归属有疑义，请通过 [`UniOHOS/.github`](https://github.com/UniOHOS/.github/security/advisories/new) 联系，社区维护者将及时核实并处理。
- **无维护端口归档**：连续 6 个月无维护且存在未解决启动或稳定性回归的机型，依据 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md) 标示为 `Archived / Seeking Maintainer`。
