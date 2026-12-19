# 双引擎图形桥接与隔离态 Bionic Sidecar

在 ARM64 移动硬件上，HarmonyOS 与 OpenHarmony 用户态链接 **Musl libc**，而来自原厂 BSP 的 GPU 驱动与其他硬件 HAL 动态库依赖 **Bionic libc**。PaeoniaOS 针对这两类负载采用清晰的差异化方案：对延迟敏感的图形调用走**进程内双 TLS 零拷贝桥接**，对非 GPU 硬件子系统走**独立命名空间 Bionic Sidecar**。

## 1. 双引擎图形路由与进程内 `TPIDR_EL0` GPU 桥接

<ArchitectureDiagram diagram="gpu-bridge" />

### ARM64 下的 Musl 与 Bionic TLS 冲突根因

ARM64 Bionic GPU 驱动（EGL / GLES / Vulkan）会在热点代码中大量内联 `mrs xN, tpidr_el0` 指令，直接按 Bionic 线程控制块（TCB）固定偏移读写线程局部存储。若从 OpenHarmony Musl 线程直接调用这些符号，会立即读到错误的内存布局并崩溃。

### `PaeoniaOS/core/hybris-bridge` 的解决机制

1. **双引擎自动路由**：
   - 在 **方式 A**（纯开源 OpenHarmony）或本地未配置闭源 GPU 库时，路由器自动启用开源 **Mesa 3D** 图形栈（Arm Mali/Immortalis 走 `PanVK` / `Panfrost`，高通 Adreno 走 `Turnip` / `Zink`，PC/x86_64 走 `RADV` / `ANV` / `Iris` / `llvmpipe`）。
   - 在 **方式 B** 且本地只读 `/vendor` 存在 GPU 驱动时，通过静态 ARM64 双 TLS 跳板完成进程内直通调用。
2. **静态 ARM64 `bti c` 汇编跳板（零 `TEXTREL`）**：
   - 跳板入口代码全部位于只读 `.text` 段并附带 ARMv9 `bti c` 着陆指令，目标函数指针表存放于 `.data.rel.ro`，确保**零 `TEXTREL`** 且完整兼容 ARMv9 **PAC / BTI** 硬件防护。
   - 每次跨越 ABI 边界时，跳板保存当前线程的 Musl `TPIDR_EL0`，切换至按需惰性初始化的配对 Bionic TCB，进程内执行底层 GPU 符号，返回前再原子恢复 Musl `TPIDR_EL0`。
3. **零拷贝显示合成（`composer_vdi` 与 `buffer_vdi`）**：
   - 无论走开源 Mesa 还是双 TLS 桥接，渲染缓冲区均以原生 Linux **`DMA-BUF`** 句柄与 **`sync_file`** 同步栅栏直接交给 DRM/KMS 原子送显层 `composer_vdi`，全程无帧缓冲内存拷贝。

## 2. 隔离态 `Bionic Sidecar` 与类型化跨命名空间 IPC

<ArchitectureDiagram diagram="sidecar-ipc" />

除 GPU 外的厂商硬件栈（VPU 视频硬编解码、NPU 推理、多摄 ISP、音频 DSP 与蜂窝 RIL）遵循 Android Bionic 运行态约定，必须与 OpenHarmony Musl 根目录彻底隔离：

- **独立挂载与链接命名空间（`PaeoniaOS/core/sidecar-runtime`）**：
  - 拉起独立的最小化 Bionic 挂载与链接命名空间，保持 `/vendor` 与 `/odm` 严格为 **`MS_RDONLY`**，并锁定基带与校准分区为 **`ro,norecovery`**。
- **类型化 IPC 与零拷贝文件描述符传递**：
  - OpenHarmony HDI/VDI 前端与 Sidecar 后端通过保留消息边界的 **`SOCK_SEQPACKET`** Unix 域套接字通信，采用 **`SO_PEERCRED`** 校验调用方身份，并通过 **`SCM_RIGHTS`** 零拷贝传递视频、相机与音频 `DMA-BUF` 文件描述符。
- **芯片级 `K/U/F` 开源替代路线**：
  - 得益于清晰的 IPC / VDI 分层契约，各硬件子系统可逐步平滑替换为原生开源实现。以小米 `XRING O1` 为例，独立配套的 `K/U/F` 仓库组已开源 `xiaomi-xring-o1-kernel-modules`（`GPL-2.0-only`）、操作系统中立用户态驱动 `xiaomi-xring-o1-user-drivers`（`open-batterysecret`、`vpu-stateless`、`npu-nnrt`、`npu-timvx-aot`、`camera-cdi` 与 IPC 隔离的 `modem-gpl2`）、纯开源固件工具 `xiaomi-xring-o1-firmware` 以及纯文本设备树 `xiaomi-dijun-devicetree`。

## 3. 安卓方案（安卓容器方案）原生融合路线（`PaeoniaOS/core/android-container`）

针对需要与 OpenHarmony 原生共存运行的 Android 应用容器工作负载：

- **零拷贝视口融合合成**：直接将容器窗口零拷贝接入 OpenHarmony **`XComponent`** 视口，并配套横屏触控坐标映射，避免传统虚拟机割裂感。
- **原生存储与隔离控制**：借助内核 **`FUSE_PASSTHROUGH`** 保持共享目录原生 I/O 吞吐，并保持容器运行态与 GMS/microG 覆层的严格只读边界。
- **待机与安全合规**：息屏时经 **`cgroup.freeze`** 冻结空闲后台容器以控制功耗，坚持 `SELinux Enforcing=1`，绝不携带 Root 或绕过安全校验的补丁。
