# 开源合规与本地 BYOF 构建指南

> **法律与商标非官方免责声明**
>
> **UniOHOS** 是面向开源鸿蒙生态移植与多硬件适配的独立非营利开源技术社区。
> 1. **非官方声明**：本社区与华为技术有限公司（Huawei）、海思（HiSilicon）、开放原子开源基金会（OpenAtom Foundation）、小米科技有限责任公司（Xiaomi）、高通（Qualcomm）、联发科（MediaTek）、Arm Limited 或任何终端厂商**均无隶属、合作、授权或官方背书关系**。文中出现的 `OpenHarmony`、`HarmonyOS`、`鸿蒙`、`HiSilicon`、`Kirin`、`Qingyun`、`Xiaomi`、`HyperOS`、`XRING`、`玄戒`、`Snapdragon`、`Dimensity`、`Arm` 等名称均归各自权利人所有，仅用于客观说明硬件兼容范围。
> 2. **零专有二进制托管**：`UniOHOS` 与 `UniOHOS-Devices` 的 Git 仓库仅存放开源代码、构建配方与文档，**不存储、托管或再分发任何提取自商业设备的系统镜像、闭源动态库、闭源内核模块、可信应用、闭源固件或商业应用包**。

## Git 源码仓与 GitHub Releases 分发边界

- **Git 源码仓库**：仅收录纯 UTF-8 源码、配方、文档、矢量 `.svg` 与文档目录内的配图，零编译产物与零闭源二进制。
- **GitHub Releases**：**零专有厂商闭源固件**；仅允许托管由纯开源源码经透明构建、附带校验和与源码溯源的开源产物（按各仓库对应开源协议发布，涵盖 `Apache-2.0`、`MIT` 与 `GPL-2.0` 内核/插件产物）。

## 两种系统构建方向（方式 A 与 方式 B）

1. **方式 A（开源 OpenHarmony 纯开源基座）**：
   - 运行 `uniohos-builder open-base-info` 查看基于上游开源 `OpenHarmony` 的 `Apache-2.0` 目标构建规格（`v0.1.0` 先行提供规格查询 CLI，完整自动化构建配方与 CI 预览镜像将在后续版本逐步补齐）。
   - 不含任何闭源固件，适合早期启动验证与纯开源驱动研发。
2. **方式 B（结合本地自有固件的 BYOF 合成方向）**：
   - 设备持有人在本人电脑上，从本人合法持有的已解锁设备只读提取 `vendor`/`odm`/`vendor_boot`/`dtbo` 备份（**BYOF**，Bring Your Own Firmware，存放于 Git 仓库外的本地目录）。
   - 使用 `uniohos-builder` 对 [`UniOHOS/devices`](https://github.com/UniOHOS/devices) 中的机型配方（`devices/xiaomi/dijun/device.yaml`）执行校验与离线规划预演：
     ```bash
     uniohos-builder validate-device devices/xiaomi/dijun/device.yaml
     uniohos-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
     ```
   - `v0.1.0` 先行提供声明式配方校验器、离线规划器与 `fs-tools`；端到端全自动本地拼装流水线将随社区 PR 持续补齐。

## 知识产权反馈与停更机型归档

- **知识产权与商标反馈**：如权利人对任何文件或归属有疑义，可在 [`UniOHOS/.github/issues`](https://github.com/UniOHOS/.github/issues) 提交公开 Issue，或通过 [`UniOHOS/.github/security/advisories/new`](https://github.com/UniOHOS/.github/security/advisories/new) 提交私密报告。
- **停更移植归档**：连续 6 个月无维护且存在未解决启动或稳定性回归的机型，依据 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/UniOHOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md) 标示为 `Archived / Seeking Maintainer`。
