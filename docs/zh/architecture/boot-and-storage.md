# 启动链、动态分区、只读 EROFS 与 F2FS 存储架构

在 Android GKI 6.x A/B 硬件上，PaeoniaOS 不修改原厂底层 Bootloader，而是将 `super` 动态分区衔接到 OpenHarmony 的两级 `switch_root` 启动链。

## 两级 `init_boot` 至 `switch_root` 启动链

<ArchitectureDiagram diagram="boot-pipeline" />

### 第一阶段 PID1（`PaeoniaOS/core/early-bringup`）

`init_boot_{a,b}` 携带第一阶段 ramdisk 与模块化 PID1 路由器（`stage1-init`），按序执行五步：

1. 挂载 `/proc`、`/sys` 和 `/dev`，并执行 `chmod 0755 /dev`（含 Unix Socket 目录），防止非 root 服务遭遇 `EACCES`。
2. 在 `misc` 保留偏移（`misc+0x1000`，不动标准 BCB）初始化持久化环形日志区，在内核 panic 或看门狗复位后保留 `/dev/kmsg` 与 PID1 检查点，并负责在正常启动（`switch_root`）、图形恢复环境（PaeoniaOS Recovery）与关机充电（`rec_charger`）之间分流。同时启动 `usb-udc-guard`（USB 复合通道监控）暴露 ConfigFS `USB ACM`（`/dev/ttyACM0`）和 `hdc`，免拆机飞线即可在早期启动、恢复和系统运行时抓取日志。
3. 解析物理 `super` 分区的 AOSP LP 元数据头，为当前槽位创建 `/dev/block/mapper/*` `dm-linear` 块设备（`system_b`、`vendor_b`、`sys_prod_b`、`chip_prod_b`、`odm_b`、`*_dlkm_b`）。通过 `fastboot` 刷机时，先连续两次核对 `getvar product == <codename>`，先刷小物理分区、最后刷 `super`，刷完立刻执行 `fastboot reboot-bootloader` 将 UFS 写缓存刷入存储，再次双次复核 `getvar product` 后再执行 `set_active` 与 `reboot`。
4. 按拓扑依赖顺序加载 `vendor_boot` 中的早期 `.ko` 模块，遇 `EEXIST` 按非致命处理，确保存储与看门狗驱动就绪。
5. 将 OpenHarmony 根文件系统挂载到标准切换目录 `/usr`，应用 `fstab.required`，核验基带和校准分区启用 `ro,norecovery` 只读挂载保护后切换根：
   ```text
   switch_root /usr /bin/init --second-stage
   ```

### 第二阶段 OpenHarmony Init

`/bin/init --second-stage` 接管 Musl 用户态 PID1，挂载 `/system`、`/vendor`、`/sys_prod`、`/chip_prod` 与 `/data`，拉起 `samgr`、`hilogd`、`hdf_devmgr` 和 `hdcd`，随后启动显示与隔离态 Sidecar 服务。

## 统一 16 核单档只读 EROFS 规范（2026-12-19）

只读分区（`system`、`vendor`、`sys_prod`、`chip_prod`、`odm`）统一采用单一打包参数，已废除快/精双档、旧别名及 `-Ededupe`：

```bash
mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking <out.img> <src_dir>
```

- `system_b` 上限为 `4.0 GiB`（`4,294,967,296 B`）；`super` 剩余空间下限为 `2200.0 MiB`（`MIN_SUPER_HEADROOM_MIB = 2200.0`）。
- 依据内核 `contpte.c:459` 验证结果，移除了 `--uncompressed-alignblks=16` 填充，同时保留 `>= 64 KiB` 热代码段免压。
- 镜像构建写入 NVMe 临时目录（不写 `/tmp` 或 `/dev/shm`），每次打包均须通过双遍一致校验（`R1 == R2`）和 `fsck.erofs` 检查。

## 原生 F2FS `/data` 与内核兼容层

PaeoniaOS 保留设备原生 Linux F2FS `/data` 分区，不要求格式化为闭源文件格式。在 `GPL-2.0-only` 内核侧，`patches/20-hmos/` 提供轻量 `HMFS ioctl` 兼容补丁（`0xf5xx`，对应 `PaeoniaOS/builder/fs-tools/tools/hmfs_ioctl_compat.h`），[`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) 提供公共鸿蒙内核子系统（`accesstokenid`、`ashmem`、`ion-compat`）与多 LTS Kconfig 片段，原生 F2FS 工具、`fscrypt` 与恢复环境兼容性不受影响。
