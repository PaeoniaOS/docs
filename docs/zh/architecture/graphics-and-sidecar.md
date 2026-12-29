# 双引擎图形桥接与隔离态 Bionic Sidecar

在 ARM64 硬件上，HarmonyOS 与 OpenHarmony 用户态链接 Musl libc，而 Android BSP 的 GPU 驱动及硬件 HAL 动态库依赖 Bionic libc。PaeoniaOS 按负载特征分两条路径处理：延迟敏感的图形调用走进程内 GPU 跨 ABI 桥接层（`TPIDR_EL0` 双 TLS 切换），非 GPU 硬件子系统放进独立挂载/链接命名空间的 `Bionic Sidecar`。

<img class="vp-diagram-light" src="/diagrams/core-runtime-stack-zh-light.svg" alt="PaeoniaOS 核心运行时全景图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/core-runtime-stack-zh-dark.svg" alt="PaeoniaOS 核心运行时全景图（深色）" />

## 双引擎图形路由与 GPU 跨 ABI 桥接层（`TPIDR_EL0` 双 TLS 切换）

<ArchitectureDiagram diagram="gpu-bridge" />

### ARM64 Musl 与 Bionic TLS 冲突

ARM64 Bionic GPU 驱动（EGL / GLES / Vulkan）会在热路径中内联 `mrs xN, tpidr_el0` 指令，按 Bionic 线程控制块（TCB）固定偏移读写线程局部存储。从 OpenHarmony Musl 线程直接调用原厂 GPU 符号会读错内存布局并立刻崩溃。

### `PaeoniaOS/core/hybris-bridge` 的实现

- 在 **路线 A（纯开源）** 或本地无原厂 GPU 库时，路由器选用 [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) 提供的开源 Mesa 3D 驱动，ARM64 覆盖 `Turnip`、`Freedreno FD5xx`、`PowerVR`（`pvr` + Zink）、`PanVK` 与 `Venus`，x86_64/PC 覆盖 `RADV`、`ANV`、`Iris` 与 `llvmpipe`。
- 在 **路线 B（本地 BYOF）** 且只读 `/vendor` 存在原厂 GPU 驱动时，调用经静态 ARM64 GPU 跨 ABI 桥接层（`TPIDR_EL0` 双 TLS 切换）进程内直通。
- 桥接入口位于只读 `.text` 段并带 ARMv9 `bti c` 着陆指令，目标函数指针表放在 `.data.rel.ro`，满足零 `TEXTREL` 与 ARMv9 PAC/BTI 防护。每次跨越调用边界时，桥接桩保存当前线程的 Musl `TPIDR_EL0`，切换至按需初始化的配对 Bionic TCB，执行底层 GPU 符号，返回前恢复 Musl `TPIDR_EL0`。
- Mesa 与桥接后端均通过 Linux 原生 `DMA-BUF` 句柄和 `sync_file` 栅栏直接交给 `composer_vdi` 与 `buffer_vdi`（DRM/KMS 原子送显），不产生帧缓冲拷贝。

## 隔离态 `Bionic Sidecar` 与跨命名空间 IPC

<ArchitectureDiagram diagram="sidecar-ipc" />

非 GPU 厂商硬件栈（VPU 编解码、NPU 推理、多摄 ISP、音频 DSP、蜂窝 RIL）依赖 Android Bionic 运行环境，与 OpenHarmony Musl 根目录保持命名空间隔离。

- `PaeoniaOS/core/sidecar-runtime` 启动最小化 Bionic 挂载与链接命名空间，保持 `/vendor` 和 `/odm` 为 `MS_RDONLY`，基带与校准分区保持 `ro,norecovery`。
- OpenHarmony HDI/VDI 前端与 Sidecar 后端通过 `SOCK_SEQPACKET` Unix 域套接字通信（保留消息边界），用 `SO_PEERCRED` 校验对端身份，经 `SCM_RIGHTS` 零拷贝传递视频、相机和音频的 `DMA-BUF` 描述符。
- 各子系统位于独立的 IPC 或 VDI 接口后方，可按模块逐项替换为开源实现。以小米 `XRING O1` 为例，配套 `K/U/F` 仓已发布内核模块（`xiaomi-xring-o1-kernel-modules`，`GPL-2.0-only`）、跨 OS 用户态驱动（`xiaomi-xring-o1-user-drivers`：`open-batterysecret`、`vpu-stateless`、`npu-nnrt`、`npu-timvx-aot`、`camera-cdi` 与 IPC 隔离的 `modem-gpl2`）、固件校验器（`xiaomi-xring-o1-firmware`）与纯文本设备树（`xiaomi-dijun-devicetree`）。

## Android 容器运行时两阶段路线（`PaeoniaOS/core/android-container`）

| 阶段 | 运行时路线 | 架构与合规边界 |
| :--- | :--- | :--- |
| 阶段一（近期） | 兼容供体 Android 容器运行时（`container-legacy`，仅限 `hmos-donor` 供体顶层） | 零拷贝 `XComponent` 视口合成、`FUSE_PASSTHROUGH` 存储、`cgroup.freeze` 熄屏冻结；零 Root、无隐匿对抗补丁，保持 `SELinux Enforcing=1`。 |
| 阶段二（远期开源） | `Waydroid 1.6.3` / `Lepton` / `Redroid`（预留 `container-oss` 接口槽） | 面向 `ohos-oss` 与去供体路线，沿用同一视口/存储/冻结边界，配套 MIT 许可 `hapsigner-rs` 签名工具。 |
