# 设备移植指南

本指南系统梳理将 UniOHOS / OpenHarmony 移植到现代 ARM64 A/B 动态分区（`super`）设备的完整工程思路与实现要点，覆盖分区重编排、无串口早期取证、GKI 内核 ABI 对齐、两级 `switch_root`、显示与图形栈、隔离态硬件桥接以及 `SELinux Enforcing` 落地。

---

## 前置步骤：存储布局与 `super` 动态分区重编排思路

在动手改写启动镜像前，必须先理清目标设备的分区结构，并规划好 OpenHarmony 用户态镜像的安放方式。

### 1. 物理引导分区与 `super` 动态分区的关系

现代 Android GKI 6.x A/B 设备的存储布局分为两层：
- **物理 A/B 引导分区**：`boot_{a,b}`（GKI 内核 `Image`）、`init_boot_{a,b}`（通用 ramdisk 与第一阶段 PID1 `/init`）、`vendor_boot_{a,b}`（厂商 ramdisk、早期 `.ko` 模块与 `fstab`）、`dtbo_{a,b}`（板级设备树叠加层），以及 `misc`（启动控制块 / 早期日志暂存区）和 `userdata`（`/data`）。
- **`super` 动态逻辑分区（AOSP `liblp` / Linux `dm-linear`）**：一大块物理分区（常见 `8-16 GiB`），内部由 LP 元数据头切分为 `system`、`vendor`、`product`、`odm`、`system_ext` 等逻辑子分区，启动时由内核 `device-mapper`（`dm-linear`）动态映射为 `/dev/block/mapper/<名称>`。

### 2. `super` 内部逻辑分区的来源组合与编排思路

无论你走 **方式 A（开源 `OpenHarmony` 开发基座）** 还是 **方式 B（在本人电脑结合自有设备本地合成）**，底层的分区编排原理完全一致，全部基于开源 AOSP 标准工具（`lpdump` / `lpunpack` / `lpmake`）与 `mkfs.erofs` 完成（社区绝不托管或分发任何商业系统镜像包）：

1. **先盘点原机 `super` 容量与分组结构**：
   ```bash
   lpdump super.img   # 查看 super 总容量、对齐块大小与 slot_a / slot_b 逻辑组上限
   ```
2. **槽位与空间规划**：
   - **双槽安全回退布局（开发前期推荐）**：保留 `super` 中 `_a` 槽所有原厂逻辑分区（`*_a`）原样不动（出问题一条 `fastboot set_active a` 秒回原系统），利用剩余空间在 `_b` 槽逻辑组内按需排布 OpenHarmony 逻辑分区（`*_b`）。
   - **单目标满容量重排布局**：当目标系统与厂商只读镜像超过 `super` 一半容量时，在电脑离线完整备份原厂 `super.img` 的前提下，通过 `lpmake` 调整逻辑组上限并缩减无用槽位分区以腾出充足空间。
   - **外置镜像减负思路**：体积较大的可选运行态镜像（如 `AnCo`）无需塞进 `super`，可作为只读 `.erofs` 文件存放在 `/data` 下通过 loop 设备按需挂载。
3. **`super` 内部各逻辑分区的底包/原包来源与调整清单**：

| `super` 逻辑分区（目标槽位） | 基础来源 | 编排组合与具体调整要点 |
| :--- | :--- | :--- |
| `system`（`system_b`） | **OpenHarmony / 目标系统根文件系统**（方式 A 来自开源 OpenHarmony 构建产物；方式 B 来自用户本地自有系统镜像；**不含**原机 Android `system`） | 作为 `switch_root` 后的主根与 `/system`。合入跨芯片通用运行态（`UniOHOS/core` 下的 `sidecar-runtime`、`hybris-bridge`、`device-parts`）与增量 `.cil` SELinux 策略后，用 `mkfs.erofs` 重打为只读镜像（可选对高频库做 `64KB` 对齐）。 |
| `vendor`（`vendor_b`） | **目标设备原厂底包的 `vendor` 分区**（方式 A 纯开源场景可用开源 OpenHarmony `vendor` 构建产物替代） | 方式 B 下直接以原机底包 `vendor` 为基础（保留芯片固件、原厂 HAL 动态库与校准配置，供隔离态 `Bionic Sidecar` 与图形桥接只读使用），同时注入或绑定芯片专属硬件适配层（`composer_vdi`、`buffer_vdi`、音频/相机/通信/电源 VDI）及 OpenHarmony `init` 适配配置，保持只读 EROFS。 |
| `sys_prod`（`sys_prod_b`） | **OpenHarmony 系统产品配置层** | 清理与目标硬件冲突的原机型触发器或策略，按目标设备的分辨率、DPI、显示、电源及外设能力校准系统属性配置。 |
| `chip_prod`（`chip_prod_b`） | **芯片与板级产品配置层**（对应 `UniOHOS-Devices/<厂商>-<芯片>-bsp` 的 `common/` 与 `profiles/<厂商>/<代号>/`） | 存放芯片专属 `HDF`/`HDI` 配置、音频路由拓扑、温控充电参数与板级屏幕/传感器/基带配置，使 `system` 与具体硬件彻底解耦。 |
| `odm`（`odm_b`） | **目标设备原厂底包的 `odm` 分区**（按需保留） | 若原机 `odm` 中存放了该机型独有的相机校准文件、音频功放配置、NFC/传感器配置或硬件固件，**须保留只读挂载**（独立保留 `odm_b` 逻辑分区或映射给 Sidecar 只读访问）；若不含必要硬件固件则可精简或省略。 |
| `product` / `system_ext` | **目标设备原厂 Android 上层扩展分区** | OpenHarmony 启动链**不需要**这两个 Android 分区。在目标槽位（如 `_b` 槽）的 LP 分组中可直接移除或缩为零字节，为 OpenHarmony 分区释放 `super` 空间（若做双槽回退，仍保持 `_a` 槽原样不动）。 |
| `vendor_dlkm` / `odm_dlkm` / `system_dlkm` | **目标设备原厂底包的 GKI 内核模块分区** | 现代 GKI 设备会把 Wi-Fi、充电、音频与外设等可加载 `.ko` 驱动拆分在这些逻辑分区中。需按需保留只读挂载（或将必需的 `.ko` 驱动合入 `vendor_boot` / `vendor`），确保开机时所有硬件驱动正常加载。 |

4. **文件系统选型与内核对齐**：
   - **只读系统分区（`system` / `vendor` / `sys_prod` / `chip_prod` / `odm`）**：统一推荐 **EROFS**（`LZ4` / `LZ4HC`，可选针对高频核心库做 `64KB` 物理边界对齐）；烧写前务必确认目标内核已开启 `CONFIG_EROFS_FS` 及对应压缩算法。
   - **可写数据分区（`/data`）**：直接沿用设备原生 **F2FS**，在内核补丁中补充轻量 `HMFS` 兼容 `ioctl`（`0xf5xx`）即可避免破坏式文件系统转换。

### 3. `super` 以外其他物理分区的调整清单

| 物理分区 | 是否需要调整 | 具体调整内容与安全边界 |
| :--- | :--- | :--- |
| `boot_{a,b}` | **需要调整（目标槽位替换）** | 刷入对齐原机 GKI ABI 的定制 Linux 内核 `Image`（包含所需 EROFS 压缩算法、`HMFS ioctl` 兼容层、SELinux 与设备补丁）；刷机前须先用 `UniOHOS/gki-sdk`（`gki-abi-gate`、`gki-btf-diff`）离线过门禁。 |
| `init_boot_{a,b}` | **必须调整（目标槽位替换）** | 将原厂 Android 第一阶段 `ramdisk` 替换为 OpenHarmony / `UniOHOS/core/early-bringup` 第一阶段 PID1：接入 `misc` 早期日志与 ConfigFS `USB ACM`、解析 `super` LP 元数据挂载 `dm-linear` 块设备、加载早期 `.ko` 驱动闭包、修正 `/dev` 权限（`0755`）、挂载 `/usr` 跳板并执行 `switch_root /usr /bin/init --second-stage`。 |
| `vendor_boot_{a,b}` | **需要调整（基于原厂底包解包重打）** | 以**目标设备原厂底包 `vendor_boot`** 为基底：保留原机早期必需 `.ko` 驱动与固件、按需加入自定义树外 `.ko` 内核扩展模块（须经 `gki-kcfi-ko-gate` 校验）、修改第一阶段 `fstab` / `fstab.required` 以匹配新编排的 `super` 逻辑分区（并锁定基带/校准分区为 `ro,norecovery`），按需调整 `bootconfig` / 内核启动命令行。 |
| `recovery_{a,b}`（可选） | **按需调整** | 独立恢复模式与离线升级分区（部分无独立 `recovery` 分区的机型则集成在 `vendor_boot` 的 recovery ramdisk 中）。可按需部署开源触屏恢复/OTA 环境（如 `UniOHOS/core/device-parts/recovery-updater`，支持 `fastbootd` 与 RSA-4096 验签），并确认不含误清空 `system`/`userdata` 的 OEM 脚本。 |
| `dtbo_{a,b}` | **按需调整** | 当需要修改屏幕时序、外接 DP、触控、电池/快充节点、保留内存或外设配置时，从纯文本 `.dts` 重编板级设备树叠加层；若原厂 `dtbo` 节点已完全满足驱动需要，初期可直接沿用原厂 `dtbo`。 |
| `vbmeta` / `vbmeta_system` / `vbmeta_vendor` | **需要调整校验标志** | 因目标槽位改动了 `boot` / `init_boot` / `vendor_boot` / `super` 等镜像，在已解锁 Bootloader 下须刷入关闭校验标志（`--disable-verity --disable-verification`）的 `vbmeta`（或使用自签 AVB 密钥重签），否则启动时会被 AVB 拦截。 |
| `userdata`（`/data`） | **按需备份与初始化** | 保持原生 **F2FS**。首次切换至 OpenHarmony 用户态前务必先完整备份个人数据，按需初始化，或在保留既有数据时做好目录隔离与 SELinux 扩展属性修复。 |
| `misc` | **仅低风险保留偏移复用** | 保留标准 BCB 启动控制块区域不动；Stage 0 排障期可选将极早期日志写入保留偏移（如 `misc+0x1000`），实现无串口取证。 |
| `persist`、`modem_*`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2` | **严禁改写（保持原样）** | 关键基带、EFS 与硬件校准分区，严禁刷写或格式化；在 `fstab` 与 Sidecar 中均须严格设为 `ro,norecovery` 只读挂载。 |
| `xloader_*`、`bl2_*`、`uefi_*`、`tee_*`、GPT 分区表 | **无需修改（建议保持原厂）** | 设备底层引导链与分区表。OpenHarmony 移植无需改动这些分区，建议保持原样以保留 `fastboot` 回退与救砖通道。 |

---

## Stage 0：早期调试与极早期引导链（无串口取证与 PID1）

现代量产设备通常不外露物理 UART 串口焊盘，Stage 0 的核心目标是建立「即使系统卡死或重启也能拿到日志」的观测通道。

1. **备份原厂启动分区**：先完整备份当前槽位的 `boot`、`init_boot`、`vendor_boot`、`dtbo` 与 `vbmeta`。
2. **基于 `UniOHOS/core/early-bringup` 定制带仪表的 `init_boot`**：
   - **`misc` 持久化环形日志区**：将极早期 `/dev/kmsg` 与 PID1 各阶段检查点写入 `misc+0x1000` 保留偏移；哪怕发生硬重启或内核 panic，回退原系统或进 fastboot 读回 `misc` 即可精确定位崩溃前最后一行执行点。
   - **早期 ConfigFS `USB ACM` 虚拟串口**：通过 `usb-udc-guard` 在进入用户态前拉起 USB ConfigFS，暴露 `/dev/ttyACM0` 串口（可与 `hdc` 共存），无需拆机焊线即可实时抓日志与交互调试。
3. **自建第一阶段 PID1 最容易踩的 3 个系统性坑**：
   - **`/dev` 目录权限被 `umask` 建成 `0700`**：早期 `mkdir("/dev")` 后必须显式 `chmod 0755 /dev`（及 Unix Socket 目录），否则所有非 root 鸿蒙服务连不上 Socket 会静默失败。
   - **看门狗内核模块加载顺序**：加载厂商 `.ko` 驱动闭包时遇到 `EEXIST`（模块已存在）不可直接中断后续加载，必须保证硬件看门狗驱动按时就位，否则设备会在固定运行时间后被硬件看门狗强行复位。
   - **避免混用 Android first-stage 重复挂载检查**：Android 原生 `first_stage_init` 对 `/dev`、`/proc`、`/sys` 遇到 `EBUSY` 会直接 `LOG(FATAL)` 致命退出，定制引导链时需避免重复挂载冲突。

---

## Stage 1：基础启动（GKI 6.x ABI 对齐与两级 `switch_root`）

1. **锁死 GKI 6.x 内核与原厂 `.ko` 兼容性（`UniOHOS/gki-sdk`）**：
   - 现代 GKI 6.6 / 6.18 内核启用了 `EXTENDED_MODVERSIONS` 符号 CRC 校验、`KCFI` 与严格的 ARM64 模块加载校验（`.gnu.linkonce.this_module` 精确尺寸且禁止 `GOT 311/312` 重定位）。
   - 每次编完内核或自定义树外 `.ko` 模块后，刷机前先在电脑本地离线过门禁：
     ```bash
     gki-abi-gate --symvers vendor-modules.symvers --vmlinux-symvers vmlinux.symvers
     gki-kcfi-ko-gate --ko-dir out/kmod
     gki-btf-diff --stock Image.stock --custom vmlinux
     ```
2. **理清 OpenHarmony 两级启动链**：
   - **第一阶段（`init_early` / 定制 `stage1-init`）**：挂载 `/proc`、`/sys`、`/dev`，解析 `super` 元数据创建 `dm-linear` 块设备，加载早期必需 `.ko` 模块，将 OpenHarmony 根文件系统挂载到 `/usr`（OpenHarmony 标准 `switch_root` 跳板点），并按 `fstab.required` 挂载标记为 `required` 的关键分区。
   - **切根进入第二阶段**：执行 `switch_root /usr /bin/init --second-stage`，切入 OpenHarmony Musl 用户态，挂载 `/system`、`/vendor`、`/sys_prod`、`/chip_prod` 与 `/data`，拉起 `samgr`、`hilogd`、`hdf_devmgr` 与 `hdcd`。
   - **排查破坏性初始化脚本**：检查 `init.cfg` 与 `fstab` 白名单，防止 OEM 遗留的恢复/清理任务在启动阶段误删或卸载自建 `system` 分区。
3. **阶段目标**：USB `hdc shell` 稳定登录、`hilog` 正常可读、关键基带与校准分区处于 `ro,norecovery` 只读保护状态。

---

## Stage 2：图形与交互（DRM/KMS VDI、触控与开源 Mesa）

1. **实现显示硬件抽象层（`composer_vdi` 与 `buffer_vdi`）**：
   - **`composer_vdi`**：基于标准 Linux **DRM/KMS Atomic Modesetting**（`/dev/dri/card0`）枚举 Connector/CRTC/Plane 能力，将合成图层映射至硬件 DPU 平面，并接通 `vsync` 与 `present_fence` 同步机制。
   - **`buffer_vdi`**：基于 Linux **`DMA-BUF` Heaps**（`/dev/dma_heap/system` 或芯片专属 heap）完成显存分配、行步长对齐与像素格式映射（`RGBA8888`、`RGBX8888`、`NV12`/`P010`），并注意跨进程共享 `DMA-BUF` 文件描述符时的权限设置。
2. **先用开源 Mesa 图形栈打通桌面渲染**：
   - 建议先绕开闭源 GPU 驱动复杂性，用开源 Mesa 验证完整显示与合成管线：
     - **高通骁龙平台（Adreno）**：启用上游开源 Mesa `Turnip`（Vulkan）+ `Zink`。
     - **Arm Mali / Immortalis 平台**：启用上游开源 Mesa `PanVK` / `Panfrost`。
3. **接入触控与按键输入（`evdev`）**：
   - 检查 `/dev/input/event*` 节点上报的 `ABS_MT_POSITION_{X,Y}` 坐标范围是否与屏幕物理分辨率匹配，配置正确的 DPI 并对接 `multimodalinput`。
4. **内环单文件热调效率技巧**：
   - 调试单个 VDI 库或守护进程时，不要每次改一行代码都重打几十 GB 的 `super` 镜像；可使用 `UniOHOS/builder/harness/hotbind_test_harness.sh` 做单文件 `MS_BIND` 热挂载验证，稳定后再合流打包。

---

## Stage 3：硬件完整适配（隔离 Sidecar、双 TLS GPU 桥接与全子系统）

1. **隔离态 `Bionic Sidecar` 适配思路（`UniOHOS/core/sidecar-runtime`）**：
   - 不把 Android Bionic 动态库直接混入 OpenHarmony Musl 根目录，而是在独立的 mount 与 linker 命名空间中只读挂载 `/vendor` 来承载原厂 HAL 服务。
   - 两侧通过带类型校验的 **`SOCK_SEQPACKET`** Unix 套接字、**`SO_PEERCRED`** 身份鉴权与 **`SCM_RIGHTS`** 零拷贝 `DMA-BUF` 文件描述符传递实现跨运行态通信：
     - **视频硬编解码（VPU）**：零拷贝传递 `DMA-BUF` 接入 OpenHarmony Codec HDI（支持 `AVC`/`HEVC`/`VP9`/`AV1`）。
     - **相机 ISP 与 NPU**：承载多摄 ISP 守护进程与 NPU 算子 RPC 桥接。
     - **音频与蜂窝通信（RIL）**：桥接扬声器/蓝牙/USB DAC 音频服务与 `HRil` 调制解调器适配层。
   - **纯开源替代路线**：因为每个子系统都以清晰 IPC / VDI 边界解耦，只要某硬件具备成熟开源驱动，即可独立替换对应 Sidecar 服务而无需改动其他子系统。
2. **`TPIDR_EL0` 双 TLS 进程内 GPU 桥接（`UniOHOS/core/hybris-bridge`）**：
   - 现代 ARM64 闭源 GPU 驱动大量内联 `mrs xN, tpidr_el0` 按 Bionic 线程控制块（TCB）固定偏移读写 TLS，在 Musl 线程直接调用会立即崩溃。
   - `hybris-bridge` 通过静态生成的 ARM64 `bti c` 跳板（指针表位于 `.data.rel.ro`，零 `TEXTREL`，兼容 PAC/BTI），在进入/退出 GPU 符号瞬间原子切换当前线程 `TPIDR_EL0`，实现进程内零拷贝 EGL/GLES/Vulkan 渲染；当本机未提供闭源 GPU 库时自动回退至 Stage 2 开源 Mesa。
3. **机型档案登记与本地合成校验**：
   - 在 `UniOHOS/devices` 编写 `devices/<厂商>/<代号>/{device.yaml, capabilities.json, tier0-preload.txt}`，通过 `uniohos-builder validate-device` 与 `byof-plan --device` 校验。
   - 同款芯片的新机型共享既有 `UniOHOS-Devices/<厂商>-<芯片>-{bsp,kernel}` 仓库，仅通过 `profiles/<厂商>/<代号>/`（或可选 `device_overlay_repo`）与 `dtbo_target` 区分板级差异。

---

## Stage 4：日常可用（`SELinux Enforcing`、低功耗与稳定性收口）

1. **双段式 `SELinux Enforcing=1` 落地流程**：
   - 在策略补丁（`.cil`）迭代阶段严格保持 `neverallow == 0`；
   - 早期启动阶段记录并收敛 AVC 拒绝项，通过启动探针就地修复 `/data/app/el1/bundle` 缺失的安全上下文扩展属性（无需格式化 `/data`），在 `BOOT_DONE` 后由 `enforcing-boot-guard` 原子切换至 `Enforcing=1`。
2. **低功耗休眠与性能调优**：
   - 消除所有自定义守护进程中的定时轮询，统一改为 `epoll` / `netlink` / `uevent` 事件驱动，熄屏态对后台容器执行 `cgroup.freeze`，压低 `s2idle` 唤醒开销；
   - 结合 `UniOHOS/builder/fs-tools` 对高频系统库做 `64KB` 对齐（激活 ARM64 `PTE_CONT` TLB 合并），最后完成连续冷启与全子系统回归验证。
