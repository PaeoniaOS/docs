# 设备移植指南（Stage 0 至 Stage 4）

本指南系统梳理将 **OpenHarmony / HarmonyOS** 移植到现代 ARM64 A/B 动态分区（`super`）设备（以及非 A/B 笔记本/单板机）的完整工程流程，与 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md) 定义的客观工程阶段保持一致。

::: info 前提条件与工程建议
- **前置步骤（存储与分区编排）**：动手改写镜像前先完成 `super` 与物理分区规划，详见 [存储布局与 `super` 分区编排](/zh/guide/storage-and-partitions)。
- **前提条件（关键基带与校准分区只读保护）**：在含基带、NV、校准或持久化分区的设备上，进入用户态前须确认 `persist`、`modem_*`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2` 严格按 `ro,norecovery` 只读挂载。
- **建议（OLED 屏幕防烧屏保护）**：OLED 屏幕在无人值守息屏测试期间，建议确保背光归零（`BRI=0`）并正常关闭面板供电。
- **建议（温控与充电保护）**：长时间自动化稳定性测试期间，建议启用温控限流或 `80%` 旁路供电（若硬件支持）。
:::

---

## Stage 0：早期调试与极早期引导链（无串口取证与 PID1）

<StageBadge type="stage-0" />

现代量产手机通常不外露物理 UART 串口焊盘。Stage 0 的核心目标是建立「即使系统卡死或内核 panic 也能完整取回日志」的观测通道，并验证可靠回退路径。

1. **离线备份原厂启动分区**：先在 Git 仓库外的本地目录完整备份当前槽位的 `boot`、`init_boot`、`vendor_boot`、`dtbo` 与 `vbmeta`。
2. **基于 `PaeoniaOS/core/early-bringup` 定制带仪表的 `init_boot`**：
   - **`misc` 持久化环形日志区**：将极早期 `/dev/kmsg` 与 PID1 各阶段检查点写入 `misc+0x1000` 保留偏移；哪怕发生硬重启或看门狗复位，切回原系统或通过 fastboot 读回 `misc` 即可精确定位崩溃前最后执行点。
   - **早期 ConfigFS `USB ACM` 虚拟串口**：通过 `usb-udc-guard` 在进入用户态前拉起 USB ConfigFS，暴露 `/dev/ttyACM0`（可与 `hdc` 共存），无需拆机焊线即可实时抓日志与交互排障。
   - **PC / 单板机形态**：具备网口或实体串口的设备（如华为擎云 L420x）可直接采用以太网串口或 UART 控制台作为 Stage 0 通道。

::: warning 自建第一阶段 PID1 最容易踩的 3 个系统性坑
1. **`/dev` 目录权限被 `umask` 建成 `0700`**：早期 `mkdir("/dev")` 后必须显式执行 `chmod 0755 /dev`（以及 `/dev/unix/socket`），否则所有非 root 的 OpenHarmony 服务连接 Unix Socket 会静默报错 `EACCES`。
2. **看门狗模块加载被 `EEXIST` 中断**：加载厂商 `.ko` 依赖闭包时，遇到 `EEXIST`（模块已内建或已加载）必须视为非致命并继续加载后续模块，确保硬件看门狗驱动按时就位，否则设备会在固定运行时间后被硬件强制复位。
3. **避免与 Android first-stage 重复挂载冲突**：切勿保留 AOSP 原生 `first_stage_init` 对已挂载的 `/dev`、`/proc`、`/sys` 执行 `CHECKCALL(mount(...))`，否则遇到 `EBUSY` 会立刻致命退出。
:::

**Stage 0 验收判据**：稳定捕获内核与 PID1 早期日志，且验证可一键回退原厂系统。

---

## Stage 1：基础启动（GKI 6.x ABI 对齐与两级 `switch_root`）

<StageBadge type="stage-1" />

1. **锁死 GKI 6.x 内核与原厂 `.ko` 兼容性（`PaeoniaOS/gki-sdk`）**：
   - 现代 Linux 6.6 / 6.18 GKI 内核强制校验 `EXTENDED_MODVERSIONS` 符号 CRC、`KCFI` 以及 ARM64 模块结构约束（`.gnu.linkonce.this_module` 精确尺寸且零 GOT `311/312` 重定位）。
   - 每次编译内核或自定义树外 `.ko` 模块后，刷机前先在主机端运行离线门禁（完整参数见 [GKI 6.x 内核验证工具包](/zh/tools/gki-sdk)）：
     ```bash
     # 校验 vendor_boot / vendor_dlkm 全部 .ko 与自编内核符号 CRC 零漂移
     gki-abi-gate        --our-symvers out/vmlinux.symvers        --moddir vendor_boot=work/vendor_boot_mods        --moddir vendor_dlkm=work/vendor_dlkm_mods

     # 校验自定义树外 .ko 零 ARM64 GOT (311/312) 重定位且 this_module 尺寸一致
     gki-kcfi-ko-gate --dir out/kmod --expect-this-module-size 0x680

     # 对比原厂 Image 与自编 vmlinux 的 BTF 结构体布局和函数原型
     gki-btf-diff --a work/Image.stock --b out/vmlinux
     ```
2. **打通 OpenHarmony 两级启动链**：
   - **第一阶段（`init_early` / `stage1-init`）**：挂载 `/proc`、`/sys`、`/dev`，解析 `super` LP 元数据创建 `dm-linear` 块设备，按 `gki-module-inventory` 计算的拓扑顺序加载早期 `.ko` 闭包，将 OpenHarmony 根文件系统挂载到 `/usr`（标准 `switch_root` 跳板点），并处理 `fstab.required`。
   - **切根进入第二阶段**：执行 `switch_root /usr /bin/init --second-stage`，切入 OpenHarmony Musl 用户态，挂载 `/system`、`/vendor`、`/sys_prod`、`/chip_prod` 与 `/data`，拉起 `samgr`、`hilogd`、`hdf_devmgr` 与 `hdcd`。
   - **核查初始化脚本**：审查 `init.cfg` 与 `fstab` 配置，防止遗留的恢复或清理触发器误删、卸载自建 `system` 或 `userdata`。

**Stage 1 验收判据**：USB `hdc shell`（或以太网 `hdc`）稳定登录、`hilog` 正常可读、GKI ABI 门禁通过、基带与校准分区确认 `ro,norecovery`。

---

## Stage 2：图形与交互（DRM/KMS VDI、输入与开源 Mesa）

<StageBadge type="stage-2" />

1. **实现显示硬件抽象层（`composer_vdi` 与 `buffer_vdi`）**：
   - **`composer_vdi`**：基于标准 Linux **DRM/KMS Atomic Modesetting**（`/dev/dri/card0`）枚举 Connector、CRTC 与 DPU 硬件平面，将合成图层映射至硬件平面并接通 `vsync` 与 `present_fence` 同步。
   - **`buffer_vdi`**：基于 Linux **`DMA-BUF` Heaps**（`/dev/dma_heap/system` 或芯片专属 heap）完成显存分配、行步长对齐与像素格式映射（`RGBA8888`、`RGBX8888`、`NV12`、`P010`），并处理好跨进程共享 `DMA-BUF` 描述符权限。
2. **先用开源 Mesa 图形栈打通桌面渲染**：
   - 建议先绕开闭源 GPU 驱动的复杂度，用开源 Mesa（或 PC 早期阶段的 `llvmpipe`）验证完整送显与合成链路：
     - **Arm Mali / Immortalis 平台**：Mesa `PanVK` / `Panfrost`。
     - **高通骁龙平台（Adreno）**：Mesa `Turnip`（Vulkan）+ `Zink`。
     - **x86_64 / PC 平台**：Mesa `RADV` / `ANV` / `Iris` / `llvmpipe`。
3. **接入触控或键鼠输入（`evdev`）**：
   - 检查 `/dev/input/event*` 节点上报的 `ABS_MT_POSITION_{X,Y}` 坐标范围（或笔记本键盘/触控板事件），配置准确 DPI 并对接 `multimodalinput`。
4. **用单文件热挂载缩短调试周期**：
   - 调试单个 VDI 动态库或守护进程时，不必反复重打数 GB 的 `super` 镜像；使用 [`hotbind_test_harness.sh`](/zh/guide/hotbind-iteration) 执行单文件 `MS_BIND` 热替换，验证通过后再合流打包。

**Stage 2 验收判据**：原生 DRM/KMS 正常亮屏输出、触控或键鼠输入响应准确、基础网络连通、开源 Mesa 或软件渲染稳定工作。

---

## Stage 3：硬件完整适配（隔离 Sidecar、双 TLS GPU 桥接与机型清单）

<StageBadge type="stage-3" />

1. **隔离态 `Bionic Sidecar`（`PaeoniaOS/core/sidecar-runtime`）**：
   - 不把 Android Bionic 动态库混入 OpenHarmony Musl 根目录，而是在独立的挂载与链接命名空间中只读挂载 `/vendor`（`MS_RDONLY`）并保护关键基带/校准分区（`ro,norecovery`）。
   - 两侧通过带消息边界校验的 **`SOCK_SEQPACKET`** Unix 域套接字、**`SO_PEERCRED`** 身份鉴权与 **`SCM_RIGHTS`** 零拷贝 `DMA-BUF` 文件描述符传递协作：
     - **视频硬编解码（VPU）**：零拷贝传递 `DMA-BUF` 接入 OpenHarmony Codec HDI（`AVC`/`HEVC`/`VP9`/`AV1`）。
     - **相机 ISP 与 NPU**：承载多摄 ISP 守护进程与 NPU RPC 桥接。
     - **音频与蜂窝通信（RIL）**：桥接扬声器/听筒/蓝牙/USB DAC 音频服务与 `HRil` 调制解调器适配层。
   - 每个子系统都被隔离在清晰的 IPC/VDI 边界之后，任意硬件一旦出现成熟开源驱动，即可独立替换而无需牵动其他子系统。
2. **`TPIDR_EL0` 双 TLS 进程内 GPU 桥接（`PaeoniaOS/core/hybris-bridge`）**：
   - ARM64 闭源 GPU 驱动大量内联 `mrs xN, tpidr_el0` 按 Bionic 线程控制块（TCB）固定槽位读写 TLS，在 Musl 线程直接调用会立即崩溃。
   - `hybris-bridge` 通过静态生成的 ARM64 `bti c` 跳板（跳转表位于 `.data.rel.ro`，零 `TEXTREL`，兼容 ARMv9 PAC/BTI）原子切换与恢复 `TPIDR_EL0`，实现进程内零拷贝 EGL/GLES/Vulkan 渲染；本机无闭源 GPU 库时自动回退至 Stage 2 开源 Mesa。
3. **登记机型声明式清单并执行离线校验**：
   - 在 `PaeoniaOS/devices` 编写 `devices/<厂商>/<代号>/`（`device.yaml`、`capabilities.json`、`tier0-preload.txt` 与双语 README），对照 [设备清单规范](/zh/devices/manifest-schema) 并以真实机型清单路径执行校验（例如 `dijun`）：
     ```bash
     paeonia-builder validate-device devices/xiaomi/dijun/device.yaml
     paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
     ```
   - 同芯片的新机型直接复用既有 `PaeoniaOS-Devices/<厂商>-<芯片>-{bsp,kernel}` 仓库，通过 `profiles/<厂商>/<代号>/`（或可选 `device_overlay_repo`）和独立 `dtbo_target` 区分板级差异。

**Stage 3 验收判据**：核心硬件子系统可用、`device.yaml` 通过 Schema 校验且 Git 历史零闭源二进制。

---

## Stage 4：日常可用（`SELinux Enforcing`、低功耗待机与稳定性收口）

<StageBadge type="stage-4" />

1. **`SELinux Enforcing=1` 落地流程**：
   - 所有增量 `.cil` 策略迭代始终保持 `neverallow == 0`。
   - 在 Stage 3 阶段以 `Permissive（Enforcing=0）` 完整采集并收敛全量 AVC 拒绝项、核验 `/data` 目录安全上下文，随后切入 Day-0 `Enforcing=1`（`t=0.0s` 起即强控；已在小米 15S Pro `dijun` 实机验证冷启运行态可行动 AVC 为 0）。
2. **低功耗深睡、存储优化与 UnioDeck 自动化回归**：
   - 将自定义守护进程的轮询改为 `epoll` / `netlink` / `uevent` 事件驱动，息屏态对后台容器执行 `cgroup.freeze`，将深睡（`mem` 或 `s2idle`）后台守护 CPU 占比压低至 `< 1%`。
   - 结合 `PaeoniaOS/builder/fs-tools` 对 `tier0-preload.txt` 中的高频核心库做 `64KB` 对齐（激活 ARM64 `PTE_CONT` TLB 合并），并在 [`PaeoniaOS/uniodeck`](/zh/tools/uniodeck) 上完成多轮冷启与基线回归验收。

**Stage 4 验收判据**：`getenforce == Enforcing`、`neverallow == 0`、深睡待机功耗达标且连续冷启回归全绿。
