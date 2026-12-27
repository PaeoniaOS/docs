# 核心运行态框架（`PaeoniaOS/core`）

[`PaeoniaOS/core`](https://github.com/PaeoniaOS/core)（`Apache-2.0`）集中承载 5 个面向 HarmonyOS / OpenHarmony 移植的跨芯片运行态适配子系统（PaeoniaOS 并非独立操作系统），确保共享 IPC 协议头、跳板池与早期引导基础设施在单一仓库内同步演进，不在具体设备仓库中重复拷贝（含 **`paeonia-bootanim`**：方案 C 纯几何牡丹 + SIL OFL 1.1 `Noto Sans Medium` SDF 重烘焙、`10-bit Display-P3` 协商、可选无损 1:1 `UOB1` 容器与单目标 `bootanimation` 启动器）。

## 1. 五大核心子系统

| 目录 | 核心职责 |
| :--- | :--- |
| [`early-bringup/`](https://github.com/PaeoniaOS/core/tree/main/early-bringup) | 模块化 Stage-0 / Stage-1 PID1 路由器（`stage1-init`）、`misc+0x1000` 持久化早期日志与 ConfigFS `USB ACM` / `hdc` 控制器守护（`usb-udc-guard`）。 |
| [`sidecar-runtime/`](https://github.com/PaeoniaOS/core/tree/main/sidecar-runtime) | 隔离态 Android Bionic 挂载与链接命名空间启动器、关键分区 `ro,norecovery` 挂载守卫、共享属性区与类型化 IPC 协议头（芯片专属音频/DSP 桥接位于 `PaeoniaOS-Devices/*-bsp`）。 |
| [`hybris-bridge/`](https://github.com/PaeoniaOS/core/tree/main/hybris-bridge) | ARM64 静态 `bti c` `TPIDR_EL0` 双 TLS 零拷贝 GPU 跳板池（`.data.rel.ro`、零 `TEXTREL`）、Musl<->Bionic ABI 垫片、WSI 桥接与开源 Mesa `PanVK`/`Turnip` 自动回退路由器。 |
| [`android-container/`](https://github.com/PaeoniaOS/core/tree/main/android-container) | 两阶段安卓容器引擎（`android-container/runtime`）：阶段一兼容原厂容器（`XComponent`、`FUSE_PASSTHROUGH`、`cgroup.freeze`、零 Root）；阶段二预留 `container-oss` 接口槽对接 `Waydroid 1.6.3` / `Lepton` / `Redroid` + MIT `hapsigner-rs`。 |
| [`device-parts/`](https://github.com/PaeoniaOS/core/tree/main/device-parts) | 设置页硬件控制扩展（由机型 `capabilities.json` 驱动的 `control-center` 与独立 `hap-signer`），以及原生 120Hz GLES3 实时 SDF 着色器 [`bootanimation/`](https://github.com/PaeoniaOS/core/tree/main/device-parts/bootanimation)。 |

## 2. 主机端验证命令

```bash
git clone https://github.com/PaeoniaOS/core.git
cd core

# 运行仓库卫生与 DCO 门禁
python3 scripts/check_hygiene.py

# 编译并运行原生 120Hz SDF 开机动画 CPU 自测
make -C device-parts/bootanimation/native-player test-cpu
```

## 3. 跨平台通用度与参考默认值说明

当前实机验证主要在 **小米 15S Pro（`dijun` / 小米玄戒 `XRING O1`）** 上完成：

- **可直接面向新芯片测试的通用模块**：`device-parts/bootanimation/`、`hap-signer/`、`hybris-bridge/` 中的 ARM64 `TPIDR_EL0` 跳板与 Bionic 加载核心、`sidecar-runtime/` 的命名空间与 IPC 骨架，以及安卓方案（安卓容器方案）宿主视口框架。
- **尚未完全参数化的参考默认值**：少量文件仍保留 `dijun_*` 符号前缀或参考路径默认值（例如 `usb-udc-guard` 中的默认 UDC 名称、`hybris-bridge` 中的 Arm Mali/G925 路径以及 `control-center` 中的 `smart_chg` sysfs 节点）。板级安卓方案（安卓容器方案）`.prop` 与 OEM TEE DRM 后端已剥离至 `PaeoniaOS-Devices/xiaomi-xring-o1-bsp`，其余默认值将在新芯片接入过程中通过 PR 逐步参数化。
