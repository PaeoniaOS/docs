# 核心架构白皮书

`UniOHOS` 采用模块化、跨芯片的分层系统架构，使 OpenHarmony 用户态能够平滑运行于各类 ARM64 与 x86_64 硬件平台，同时保证严格的许可证隔离、零闭源二进制托管，以及「本地合规复用闭源固件」与「独立开发纯开源驱动」两条路线的自由切换。

---

## 1. 整体分层与双组织边界

```text
+-----------------------------------------------------------------------+
|  OpenHarmony / UniOHOS 用户态（Musl libc、ArkUI、samgr、HDF/HDI）      |
+-----------------------------------------------------------------------+
|  UniOHOS/core（跨芯片通用核心运行态 — Apache-2.0）                     |
|  [early-bringup] [sidecar-runtime] [hybris-bridge] [anco-engine]      |
|  [device-parts]  +  UniOHOS/plugin（可选多协议独立插件集合）          |
+-----------------------------------+-----------------------------------+
|  UniOHOS-Devices/<厂商>-<芯片>-bsp（特定芯片硬件适配层 — Apache-2.0）  |
|  [display-vdi] [vpu/npu/camera/ril/audio/peripherals/power/security]  |
+===================================+===================================+
|             Linux 内核 UAPI（Linux-syscall-note 系统调用边界）          |
+===================================+===================================+
|  UniOHOS-Devices/<厂商>-<芯片>-kernel（GPL-2.0-only）                 |
|  [纯文本 DTS/DTBO] [GKI 6.x 内核补丁栈] [自定义树外 .ko 模块源码]     |
+-----------------------------------------------------------------------+
```

- **许可证与职责物理分离**：用户态运行环境与硬件适配层（`Apache-2.0` / `MIT`）仅通过标准系统调用、`ioctl`、DRM/KMS、`DMA-BUF` 与 sysfs/procfs 与 Linux 内核（`GPL-2.0-only`）交互；带著佐权或混合协议的可选插件（如 `GPL-2.0-or-later` 的 `cb1-hdr`）归口在 `UniOHOS/plugin` 按独立动态库单纯聚合。
- **同芯片多机型零分支复用**：同一芯片族共享 `common/` 下的硬件适配代码，不同设备的板级差异（屏幕几何、扬声器通道、有无基带、传感器配置）收敛在轻量 `profiles/<厂商>/<代号>/` 与独立设备树目标中，彻底避免多机型分支分叉。

---

## 2. 启动链、动态分区与分层存储架构

1. **两级 `init_boot` -> `switch_root` 启动链**：
   - 第一阶段 PID1（`early-bringup`）初始化伪文件系统，拉起无串口早期观测通道（`misc` 持久化环形日志区 + ConfigFS `USB ACM`），解析 AOSP `super` LP 元数据生成 `dm-linear` 逻辑块设备，加载必需的早期 `.ko` 驱动闭包，将 OpenHarmony 根文件系统挂载到 `/usr`，最终执行 `switch_root` 移交至 `/bin/init --second-stage`。
2. **只读分层存储与文件系统兼容**：
   - 只读系统分区采用 **EROFS**（`LZ4` / `LZ4HC`）。高频核心库清单（`tier0-preload.txt`）可通过 `UniOHOS/builder/fs-tools` 按 `64KB` 物理边界对齐，激活 ARM64 MMU `PTE_CONT` 连续页表项（1 条 TLB 覆盖 16 个 4KB 页），降低冷启动指令 TLB 缺失率。
   - `/data` 保持设备原生 **F2FS**，通过内核轻量 `HMFS` `ioctl` 兼容层（`0xf5xx`）无缝对接 OpenHarmony 存储接口，无需引入闭源文件驱动或破坏式格式化。

---

## 3. 双引擎图形与进程内 `TPIDR_EL0` GPU 桥接架构

在 ARM64 平台上桥接图形驱动面临核心 C 库 ABI 冲突：OpenHarmony 用户态基于 **Musl libc**，而移动端闭源 GPU 驱动基于 **Bionic libc**，且大量内联 `mrs xN, tpidr_el0` 按 Bionic 线程控制块（TCB）固定槽位读写 TLS。

```text
OpenHarmony 渲染线程（Musl TPIDR_EL0）
   │  发起 EGL / GLES / Vulkan 调用
   ▼
[双引擎图形路由器（UniOHOS/core/hybris-bridge）]
   ├── 无闭源 GPU 库 / 方式 A 纯开源 ──► 开源 Mesa（PanVK / Turnip）
   └── 本地存在闭源 GPU 库（方式 B） ──► 静态 ARM64 `bti c` 汇编跳板
                                          1. 保存当前 Musl TPIDR_EL0
                                          2. 原子切换至配对 Bionic TCB
                                          3. 调用底层驱动（零拷贝 DMA-BUF + sync_file）
                                          4. 恢复 Musl TPIDR_EL0 并返回
```

- **零 `TEXTREL` 与 ARMv9 硬件防护兼容**：汇编跳板全部位于只读 `.text` 段且带 `bti c` 着陆指令，跳转指针表存放于 `.data.rel.ro`，完整兼容 ARMv9 BTI/PAC 安全特性。
- **全链路零拷贝**：显示合成（`composer_vdi` DRM/KMS Atomic）与 GPU 渲染全程通过 `DMA-BUF` 句柄与 `sync_file` 同步栅栏在进程内直通，零帧缓冲拷贝。
- **开源图形栈无缝回退**：运行方式 A 纯开源系统、或本机未配置闭源 GPU 库时，路由器自动切换至开源 Mesa（`PanVK` / `Turnip`）。

---

## 4. 隔离态 `Bionic Sidecar` 与类型化跨命名空间 IPC

除 GPU 外的其他厂商硬件栈（VPU 硬编解码、NPU 推理、多摄 ISP、音频 DSP 与蜂窝 RIL）强依赖 Android Bionic 动态库生态，不应混入 OpenHarmony Musl 根目录：

- **独立挂载与链接命名空间**：`UniOHOS/core/sidecar-runtime` 拉起极简隔离命名空间，严格保持 `/vendor` 及基带/校准/持久化分区为 `MS_RDONLY`（`ro,norecovery`）只读挂载。
- **类型化 IPC 与零拷贝文件描述符传递**：宿主机 OpenHarmony HDI/VDI 前端与 Sidecar 后端通过 `SOCK_SEQPACKET` Unix 域套接字通信，强制执行 `SO_PEERCRED` 调用方身份校验，并通过 `SCM_RIGHTS` 零拷贝传递视频/相机/音频 `DMA-BUF` 缓冲句柄。
- **渐进式开源替换能力**：由于各硬件子系统均被清晰隔离在 IPC / VDI 接口之后，任意子系统均可随开源驱动成熟而独立替换为原生开源实现，互不牵连。

---

## 5. 安全模型、容器运行态与内核 ABI 约束

1. **双段式 `SELinux Enforcing` 与 `Fail-Closed` 语义**：
   - 所有增量 `.cil` 策略严格保持 `neverallow == 0`；启动阶段 `enforcing-boot-guard` 完成关键目录上下文校验（按需就地修复缺失标签的 `el1/bundle` 扩展属性，不破坏 `/data`）后，在 `BOOT_DONE` 原子切入 `Enforcing=1`。
   - 生物识别与硬件密钥库严格遵守 `Fail-Closed` 语义：底层硬件安全校验不可用时安全拒绝，绝不伪造通过令牌。
2. **`AnCo` 容器运行态**：
   - `UniOHOS/core/anco-engine` 通过 OpenHarmony `XComponent` 视口合成与零拷贝 `FUSE_PASSTHROUGH` 存储集成 `AnCo` 容器环境，并在熄屏态经 `cgroup.freeze` 冻结后台容器以压降待机功耗。
3. **事件驱动功耗控制与自定义树外内核模块**：
   - 所有系统后台守护进程统一采用 `epoll` / `netlink` / `uevent` 事件驱动架构，消除无意义的定时轮询唤醒。
   - 可选的 `GPL-2.0-only` 自定义树外 `.ko` 内核扩展模块（如渲染调度加速或内核 IPC 事件通知）严格遵循由 `UniOHOS/gki-sdk` 离线校验的 GKI 6.x ABI 约束：符号 CRC 零漂移（`EXTENDED_MODVERSIONS`）、`.gnu.linkonce.this_module` 尺寸精确一致，以及零 ARM64 `GOT (311/312)` 重定位。
