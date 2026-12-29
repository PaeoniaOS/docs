---
title: 图形桥接与 Bionic Sidecar 架构
description: ARM64 TPIDR_EL0 双 TLS 跨 ABI GPU 桥接层、Mesa 3D 回退路由、24 字节 DJSC SOCK_SEQPACKET Sidecar IPC 协议与容器边界。
---

# 图形桥接与 Bionic Sidecar 架构

本页定义 OpenHarmony Musl 用户态如何在不破坏 ABI 与根文件系统隔离的前提下，调用 ARM64 Bionic GPU 驱动与非 GPU Android HAL。输入为标准 OpenHarmony EGL/Vulkan/HDI 请求；输出为零拷贝 `DMA-BUF` / `sync_file` 句柄或类型化 IPC 响应。本层不托管原厂库，本地缺失原厂 GPU 库时自动回退开源 Mesa 3D。

<img class="vp-diagram-light" src="/diagrams/core-runtime-stack-zh-light.svg" alt="PaeoniaOS 核心运行时全景图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/core-runtime-stack-zh-dark.svg" alt="PaeoniaOS 核心运行时全景图（深色）" />

## 源码与符号锚点

| 职责 | 源码路径（`PaeoniaOS/core`） | 核心符号 |
| :--- | :--- | :--- |
| 双 TLS 控制块 | `hybris-bridge/include/` `dijun_tcb.h` | `dijun_bionic_tcb_t` |
| `bti c` 汇编桩 | `hybris-bridge/src/loader/` `dijun_tcb_trampoline_aarch64.S` | `g_dijun_bionic_targets` |
| GPU 路由器 | `hybris-bridge/include/` `dijun_gpu_router.h` | `dijun_gpu_engine_t` |
| OHOS WSI | `hybris-bridge/include/` `dijun_ohos_wsi_bridge.h` | `dijun_ohos_surface_ops_t` |
| Sidecar 协议 | `sidecar-runtime/include/` `dijun_sidecar_protocol.h` | `struct dijun_sc_hdr` |
| 挂载隔离 | `sidecar-runtime/include/` `dijun_sidecar_mounts.h` | `dijun_is_ufs_baseband_part()` |

## GPU 跨 ABI 桥接层（`TPIDR_EL0` 双 TLS 切换）

<ArchitectureDiagram diagram="gpu-bridge" />

ARM64 Bionic GPU 驱动在热路径内联 `mrs xN, tpidr_el0` 并按 Bionic TCB 固定槽位寻址（如 `+0x18`、`+0x20` OpenGL 槽位）。在 Musl 线程中直接调用会破坏 TLS 并立即崩溃。

- **路线 A / 自动回退**：直连开源 Mesa 3D（`PanVK`、`Turnip`、`Freedreno`、`PowerVR`、`Venus`、`RADV`、`ANV`、`llvmpipe`）。
- **路线 B（本地存在原厂 GPU 库）**：经只读 `.text` 段静态 ARM64 `bti c` 跳板与 `.data.rel.ro` 目标表直通（`TEXTREL = 0`、兼容 PAC/BTI）。每次跨边界保存 Musl `TPIDR_EL0`，切换至按需分配的 `dijun_bionic_tcb_t`，调用返回后恢复 Musl `TPIDR_EL0`（支持嵌套深度 `DIJUN_TCB_MAX_DEPTH = 64`）。

### `dijun_bionic_tcb_t` 关键字节偏移

| 偏移 | 字段 | 作用 |
| :--- | :--- | :--- |
| `+0x000..+0x07F` | `slots[16]` | Bionic 固定槽位（`+0x18` GL、`+0x20` GL API、`+0x28` 栈金丝雀） |
| `+0x080`、`+0x088` | `musl_tp`、`bionic_tp` | 配对线程指针锚点 |
| `+0x090`、`+0x098` | `magic`、`depth` | `0x44494A554E544342`（`"DIJUNTCB"`）与嵌套深度计数 |
| `+0x0A0..+0x49F` | `ret_lr[64]`、`ret_tp[64]` | 可重入返回地址与 TP 栈 |
| `+0x4A0..+0x51F` | `mod_tls[16]` | 各模块 `R_AARCH64_TLSDESC` TLS 槽位 |

Mesa 与桥接后端均直接经 `DMA-BUF` 与 `sync_file` 栅栏交付给 DRM/KMS `composer_vdi` / `buffer_vdi`，全程零帧缓冲拷贝。

## 隔离态 Bionic Sidecar 与 `DJSC` 线协议

<ArchitectureDiagram diagram="sidecar-ipc" />

非 GPU 厂商 HAL（VPU、NPU、ISP、音频 DSP、RIL、Keystore）运行在独立挂载与链接命名空间（`sidecar-runtime`）中，`/vendor` 与 `/odm` 保持 `MS_RDONLY`，基带与校准分区强制 `ro,norecovery`。

两端通过 `SOCK_SEQPACKET` Unix 套接字通信（`SO_PEERCRED` 鉴权 + `SCM_RIGHTS` 单帧最多 `DIJUN_SC_MAX_FDS = 16` 个 FD），帧头为严格打包的 **24 字节** 小端结构（`struct dijun_sc_hdr`）：

| 偏移 | 字段 | 类型 | 契约说明 |
| :--- | :--- | :--- | :--- |
| `0x00..0x03` | `magic` | `uint32_t` | `0x444A5343`（`"DJSC"`） |
| `0x04..0x05` | `version` | `uint16_t` | `0x0001` |
| `0x06`、`0x07` | `subsys`、`msg_type` | `uint8_t` x2 | `CORE`..`CAM`（`0..6`）；`REQ`/`RESP`/`ASYNC`/`CANCEL`/`PING` |
| `0x08..0x0B` | `opcode`、`fd_count` | `uint16_t` x2 | 操作码与精确 `SCM_RIGHTS` FD 数量（`0..16`） |
| `0x0C..0x0F` | `req_id` | `uint32_t` | 客户端单调请求序号（异步事件为 `0`） |
| `0x10..0x13` | `payload_len` | `uint32_t` | 载荷字节数（`<= 65536`） |
| `0x14..0x17` | `status` | `int32_t` | 请求/成功为 `0`，失败为负 POSIX errno |

## Android 容器运行时边界

| 阶段 | 运行时槽位 | 边界约束 |
| :--- | :--- | :--- |
| 阶段一（供体顶层） | `container-legacy` | 零拷贝 `XComponent`、`FUSE_PASSTHROUGH`、`cgroup.freeze`、零 Root |
| 阶段二（纯开源顶层） | `container-oss` | 预留对接 Waydroid / Lepton / Redroid 与 MIT `hapsigner-rs` |

## 故障隔离表

| 故障现象 | 首要排查点 | 恢复动作 |
| :--- | :--- | :--- |
| GPU 初始化立即段错误 | 崩溃栈（`tpidr_el0` / `bti`） | 检查 `dijun_tcb_ensure_current()` 或强制回退开源 Mesa |
| Sidecar 连接 `EACCES` | `ls -ld /dev/unix/socket` | 核对 PID1 `chmod 0755` 与 `SO_PEERCRED` UID/SELinux 标签 |
| Sidecar IPC 报 `EBADMSG` | `dijun_sc_hdr.magic` 与 `fd_count` | 对齐 24 字节紧凑帧头并确保 `fd_count <= 16` |
| 画面花屏或黑屏 | `dijun_fmt_ohos_to_drm_fourcc()` | 核对 `DMA-BUF` 步长对齐与 `sync_file` 栅栏同步 |
