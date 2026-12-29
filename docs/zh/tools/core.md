# 核心运行时框架（`PaeoniaOS/core`）

[`PaeoniaOS/core`](https://github.com/PaeoniaOS/core)（`Apache-2.0`）收录 5 个面向 HarmonyOS / OpenHarmony 移植（非独立操作系统）的跨芯片用户态子系统，将共享 IPC 协议头、GPU 跨 ABI 桥接层与早期引导基础设施集中在单仓维护，避免设备仓重复拷贝。

<img class="vp-diagram-light" src="/diagrams/core-runtime-stack-zh-light.svg" alt="PaeoniaOS 核心运行时全景图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/core-runtime-stack-zh-dark.svg" alt="PaeoniaOS 核心运行时全景图（深色）" />

## 运行时子系统

| 目录 | 范围 |
| :--- | :--- |
| [`early-bringup/`](https://github.com/PaeoniaOS/core/tree/main/early-bringup) | 模块化 Stage-0 / Stage-1 PID1 路由器（`stage1-init`）、`misc+0x1000` 持久化早期日志与 USB 复合通道监控（`usb-udc-guard`，支持 ConfigFS `USB ACM` / `hdc`）。 |
| [`sidecar-runtime/`](https://github.com/PaeoniaOS/core/tree/main/sidecar-runtime) | 隔离态 Android Bionic 挂载与链接命名空间启动器、关键分区 `ro,norecovery` 只读挂载保护、共享属性区与类型化 IPC 协议头（芯片专属音频/DSP 桥接位于 `PaeoniaOS-Devices/*-bsp`）。 |
| [`hybris-bridge/`](https://github.com/PaeoniaOS/core/tree/main/hybris-bridge) | ARM64 静态 `bti c` GPU 跨 ABI 桥接层（`TPIDR_EL0` 双 TLS 切换，`.data.rel.ro`、零 `TEXTREL`）、Musl<->Bionic ABI 垫片、WSI 桥接，以及对接 [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) 的 Mesa `PanVK`/`Turnip` 回退路由器。 |
| [`android-container/`](https://github.com/PaeoniaOS/core/tree/main/android-container) | 两阶段 Android 容器运行时（`android-container/runtime`）：阶段一兼容供体运行时（`XComponent`、`FUSE_PASSTHROUGH`、`cgroup.freeze`、零 Root）；阶段二预留 `container-oss` 接口槽对接 `Waydroid 1.6.3` / `Lepton` / `Redroid` + MIT `hapsigner-rs`。 |
| [`device-parts/`](https://github.com/PaeoniaOS/core/tree/main/device-parts) | 设置页硬件控制扩展（由机型 `capabilities.json` 驱动的 `control-center` 与独立 `hap-signer`），以及 [`bootanimation/`](https://github.com/PaeoniaOS/core/tree/main/device-parts/bootanimation)（`paeonia-bootanim`：原生 120Hz GLES3 实时 SDF 着色器、方案 C 纯几何牡丹 + SIL OFL 1.1 `Noto Sans Medium` SDF 重烘焙、`10-bit Display-P3` 协商、可选无损 1:1 `UOB1` 容器与单目标 `bootanimation` 启动器）。 |

## 主机端验证

```bash
git clone https://github.com/PaeoniaOS/core.git
cd core

# 仓库卫生与 DCO 检查
python3 scripts/check_hygiene.py

# 编译并运行原生 120Hz SDF 开机动画 CPU 自测
make -C device-parts/bootanimation/native-player test-cpu
```

## 跨平台状态与参考默认值

当前实机验证集中在小米 15S Pro（`dijun` / 小米玄戒 `XRING O1`）。跨芯片共享内核驱动位于 [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers)，板级 Android 容器运行时 `.prop` 与 OEM TEE DRM 后端已拆分至 `PaeoniaOS-Devices/xiaomi-xring-o1-bsp`。

`device-parts/bootanimation/`、`hap-signer/`、`hybris-bridge/` 中的 ARM64 GPU 跨 ABI 桥接层（`TPIDR_EL0` 双 TLS 切换）与 Bionic 加载核心、`sidecar-runtime/` 的命名空间与 IPC 骨架，以及 Android 容器运行时宿主视口框架，均可直接面向新 ARM64 芯片测试。

少量文件仍保留 `dijun_*` 符号前缀或参考默认值，包括 `usb-udc-guard` 的默认 UDC 名称、`hybris-bridge` 的 Arm Mali/G925 路径与 `control-center` 的 `smart_chg` sysfs 节点。新芯片接入时通过 PR 逐步参数化替换。
