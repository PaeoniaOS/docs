# 启动链、动态分区与分层存储架构

在现代 Android GKI 6.x A/B 硬件上稳定运行 OpenHarmony，关键在于不动底层 Bootloader 的前提下，将原厂启动链与 `super` 动态分区顺滑衔接至 OpenHarmony 的两级 `switch_root` 启动流程。

## 1. 两级 `init_boot` 至 `switch_root` 启动链

<ArchitectureDiagram diagram="boot-pipeline" />

### 第一阶段 PID1（`UniOHOS/core/early-bringup`）

`init_boot_{a,b}` 承载第一阶段 ramdisk 与模块化 PID1 路由器（`stage1-init`）：

1. **伪文件系统初始化与目录权限修正**：挂载 `/proc`、`/sys` 与 `/dev`，显式执行 `chmod 0755 /dev`（及 Unix Socket 目录），避免非 root 服务在后续阶段遭遇 `EACCES`。
2. **无串口早期观测通道与三路启动路由**：
   - 在 `misc` 分区保留偏移（例如 `misc+0x1000`，不动标准 BCB 区域）初始化持久化环形日志区，即使遇到内核 panic 或看门狗硬复位也能完整保留启动检查点，并明确路由正常 OpenHarmony（`switch_root`）、图形恢复（`UniOHOS/recovery`）与关机充电（`rec_charger`）。
   - 提前拉起 `usb-udc-guard` 暴露 ConfigFS `USB ACM`（`/dev/ttyACM0`）与 `hdc`，无需拆机飞线即可实时抓取串口日志；[`UniOHOS/uniodeck`](/zh/tools/uniodeck) 可通过单一宿主机守护进程贯通早期启动、恢复模式与运行态观测通道。
3. **解析 `super` 动态分区（`liblp` / `dm-linear`）**：
   - 解析物理 `super` 分区上的 AOSP LP 元数据头，为目标槽位动态建立 `/dev/block/mapper/*` 块设备（`system_b`、`vendor_b`、`sys_prod_b`、`chip_prod_b`、`odm_b`、`*_dlkm_b`）。通过 `fastboot` 刷新双槽镜像时，须先刷较小物理分区并执行 `fastboot reboot-bootloader`（跨越 UEFI 保护边界并核验 `getvar product`），再刷入大体积 `super` 镜像。
4. **加载早期内核模块闭包**：
   - 按拓扑依赖顺序加载 `vendor_boot` 中的早期 `.ko` 驱动，遇到 `EEXIST` 视为非致命并继续执行，确保存储与硬件看门狗驱动按时就位。
5. **挂载跳板点并执行 `switch_root`**：
   - 将 OpenHarmony 根文件系统挂载到标准跳板点 `/usr`，解析 `fstab.required`，核验关键基带/校准分区处于 `ro,norecovery` 只读保护状态，然后执行：
     ```text
     switch_root /usr /bin/init --second-stage
     ```

### 第二阶段 OpenHarmony Init

`/bin/init --second-stage` 接管 Musl 用户态 PID1 后，依次挂载 `/system`、`/vendor`、`/sys_prod`、`/chip_prod` 与 `/data`，拉起 `samgr`、`hilogd`、`hdf_devmgr` 与 `hdcd`，并启动显示合成与隔离态 Sidecar 服务。

## 2. 分层只读 EROFS 与 `64KB` `PTE_CONT` 对齐

只读系统分区（`system`、`vendor`、`sys_prod`、`chip_prod`、`odm`）统一采用 **EROFS**（`LZ4`、`LZ4HC` 或 `ZSTD`）：

- **Tier-0 高频核心库（`tier0-preload.txt`）**：冷启高频动态库（如 `librender_service.z.so`、`libace_compatible.z.so`、`libipc_single.z.so` 及显示 VDI）可由 `UniOHOS/builder/fs-tools/tools/erofs_v2_64k_packer.py` 打包为免压 `FLAT_PLAIN` 并对齐到 `64KB` 物理边界（`16 x 4KB` 块）。
- **ARM64 `PTE_CONT` 连续页表合并**：在支持 large folio 的 4KB 页 ARM64 内核上，`64KB` 对齐的代码段可触发 `PTE_CONT` 连续 TLB 合并（1 条 TLB 覆盖 16 个 4KB 页），降低冷启动指令 TLB 缺失率。
- **离线确定性验证**：`fs-tools` 使用未修改的原版 `fsck.erofs --extract` 执行逐字节 SHA-256 往返核验，并验证双遍构建完全一致（`R1 == R2`）。

## 3. 原生 F2FS `/data` 与轻量 `HMFS ioctl` 兼容层

UniOHOS 不要求将 `/data` 破坏性格式化为闭源文件格式，而是保持设备原生 Linux **F2FS**，并在 `GPL-2.0-only` 内核补丁栈（`patches/20-hmos/`）中补充轻量 `HMFS ioctl` 兼容层（`0xf5xx`，对应 `UniOHOS/builder/fs-tools/tools/hmfs_ioctl_compat.h`），完整保留开源 F2FS 工具链、`fscrypt` 与恢复环境兼容性。
