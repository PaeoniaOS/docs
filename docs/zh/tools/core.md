---
title: 核心运行时（PaeoniaOS/core）
description: PaeoniaOS/core 五大跨芯片用户态子系统的目录映射、宿主机验证命令与新芯片适配说明。
---

# 核心运行时（`PaeoniaOS/core`）

[`PaeoniaOS/core`][core]（`Apache-2.0`）收录 5 个跨芯片用户态子系统。具体线协议、偏移表与架构不变量见 [启动链与存储](/zh/reference/concepts/boot-and-storage) 与 [图形桥接与 Sidecar](/zh/reference/concepts/graphics-and-sidecar)。

## 子系统目录映射

| 目录 | 职责 | 原理 |
| :--- | :--- | :--- |
| [`early-bringup/`][eb] | PID1 路由、`misc+0x1000`、`usb-udc-guard` | [启动链][c-boot] |
| [`sidecar-runtime/`][sc] | Bionic 命名空间与 `DJSC` IPC 头 | [图形桥接][c-gfx] |
| [`hybris-bridge/`][hb] | ARM64 `TPIDR_EL0` 桥接与 Mesa 路由 | [图形桥接][c-gfx] |
| [`android-container/`][ac] | 两阶段 Android 容器宿主视口 | [图形桥接][c-gfx] |
| [`device-parts/`][dp] | `control-center`、`hap-signer`、`bootanim` | 硬件设置 |

## 宿主机验证

需安装 `python3` 与 `clang`：

```bash
git clone https://github.com/PaeoniaOS/core.git
cd core
../.github/scripts/hygiene_gate.py --root . --profile core
make -C device-parts/bootanimation/native-player test-cpu
```

## 新芯片适配提示

- `early-bringup/`、`sidecar-runtime/`、`hybris-bridge/`、`device-parts/bootanimation/` 与 `hap-signer/` 可直接面向新 ARM64 芯片测试。
- 少量文件仍保留参考默认值（`dijun_*` 符号前缀、默认 UDC 名称与 `smart_chg` sysfs 节点），新芯片接入时通过 PR 逐步参数化。

[core]: https://github.com/PaeoniaOS/core
[eb]: https://github.com/PaeoniaOS/core/tree/main/early-bringup
[sc]: https://github.com/PaeoniaOS/core/tree/main/sidecar-runtime
[hb]: https://github.com/PaeoniaOS/core/tree/main/hybris-bridge
[ac]: https://github.com/PaeoniaOS/core/tree/main/android-container
[dp]: https://github.com/PaeoniaOS/core/tree/main/device-parts
[c-boot]: /zh/reference/concepts/boot-and-storage
[c-gfx]: /zh/reference/concepts/graphics-and-sidecar
