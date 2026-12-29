---
title: 架构总览与仓拓扑
description: 双组织四层仓库架构总览，阐明 Apache-2.0 用户态、GPL-2.0-only 内核与 2+2 设备仓的物理隔离边界。
---

# 架构总览与仓拓扑

PaeoniaOS 通过双 GitHub 组织将跨芯片运行时、芯片硬件适配与内核树物理拆仓，经标准 Linux UAPI 保持严格许可隔离；公开仓不托管任何闭源固件，合规红线统一见 [开源合规与 BYOF 政策](/zh/legal/compliance)。

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/ecosystem-map-zh-light.svg" alt="PaeoniaOS 双组织与伴生仓生态全景图" class="vp-diagram-light" />
  <img src="/diagrams/ecosystem-map-zh-dark.svg" alt="PaeoniaOS 双组织与伴生仓生态全景图" class="vp-diagram-dark" />
</div>

<ArchitectureDiagram diagram="layered-stack" />

## 仓库分层与真实状态

公开体系严格区分 **双组织 16 座公开仓**（`PaeoniaOS` 11 座、`PaeoniaOS-Devices` 5 座）与双组织外的 **6 座个人伴生仓**（`Hi-Jiajun/*`）：

| 层级 | 仓库范围 | 许可证 | 实现状态 |
| :--- | :--- | :--- | :--- |
| 入口与治理 | `PaeoniaOS/{PaeoniaOS,.github,docs}` | `Apache-2.0` / `MIT` / `CC-BY-4.0` | 活跃维护 |
| 跨芯片底座 | `PaeoniaOS/{core,builder,gki-sdk,recovery,devices}` | `Apache-2.0` / `MIT` | 活跃维护 |
| 公共驱动池 | `PaeoniaOS/{ohos-kernel-drivers,mesa-ohos}` | `GPL-2.0-only` / `MIT` | `RFC 骨架`（源码待合入） |
| 可选插件 | `PaeoniaOS/plugin` | 按插件目录独立 | 活跃（`cb1-hdr`） |
| 芯片 BSP/内核 | `PaeoniaOS-Devices/<vendor>-<soc>-{bsp,kernel}` | `Apache-2.0` / `GPL-2.0-only` | 2 组公开 + 私有 `2+2` |
| 个人伴生轨 | `Hi-Jiajun/*`（双组织外 6 仓） | 按仓独立 | 活跃（XRING O1 与 `OmniSU`） |

## 三项硬性隔离不变量

1. **禁止跨芯片复制**：设备仓不拷贝 `PaeoniaOS/core` 或 `PaeoniaOS/recovery` 源码，仅在 `device.yaml` 声明最低兼容版本。
2. **Linux UAPI 许可墙**：`Apache-2.0` / `MIT` 用户态仅经 `Linux-syscall-note` UAPI（`ioctl`、DRM/KMS、`DMA-BUF`、`sysfs`、`netlink`）调用 `GPL-2.0-only` 内核。
3. **同芯共仓不分叉**：同芯片兄弟机型共用 `<vendor>-<soc>-{bsp,kernel}`，通过 `main` 分支下的 `profiles/<厂商>/<代号>/` 区分板级配置。

## 核心原理专题

| 专题 | 核心契约 | 页面 |
| :--- | :--- | :--- |
| 启动链与存储 | 第一阶段 PID1 路由、`misc+0x1000`、EROFS/F2FS | [启动链与存储](/zh/reference/concepts/boot-and-storage) |
| 图形桥接与 Sidecar | `TPIDR_EL0` 双 TLS 切换、Mesa 回退、`DJSC` IPC | [图形桥接与 Sidecar](/zh/reference/concepts/graphics-and-sidecar) |
| 安全与待机 | GKI KCFI、两阶段 SELinux、`Fail-Closed` | [安全模型与待机](/zh/reference/concepts/security-and-power) |
| 恢复与插件隔离 | C11 恢复核心 vs `recovery-platform`、插件边界 | [恢复与插件隔离](/zh/reference/concepts/recovery-and-plugins) |
| 开源芯片 K/U/F | 跨 OS 内核、用户态与零闭源固件校验工具 | [芯片级 K/U/F 替代轨](/zh/reference/concepts/open-silicon-tracks) |
