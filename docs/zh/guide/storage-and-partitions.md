# 存储布局与 `super` 动态分区编排

在动手修改 ARM64 A/B 设备的任何启动镜像前，必须先理清物理引导分区与 `super` 动态逻辑分区的关系。清晰的存储规划不仅决定系统能否顺利切根启动，也决定了出问题时能否秒级回退原系统，并守住关键校准分区的只读保护。

## 1. 物理引导分区与 `super` 动态分区的关系

现代 Android GKI 6.x A/B 设备的存储通常分为两层：

- **物理 A/B 引导分区**：
  - `boot_{a,b}`：GKI Linux 内核 `Image`。
  - `init_boot_{a,b}`：通用第一阶段 ramdisk 与 PID1 `/init`。
  - `vendor_boot_{a,b}`：厂商 ramdisk、早期 `.ko` 内核模块、`bootconfig` 与第一阶段 `fstab`。
  - `dtbo_{a,b}`：板级设备树叠加层表。
  - `recovery_{a,b}`（可选）：独立恢复模式分区（无独立分区的机型通常合入 `vendor_boot`）。
  - `vbmeta*`、`misc`（启动控制块 / 早期日志暂存区）以及 `userdata`（`/data`）。
- **`super` 动态逻辑分区（AOSP `liblp` / Linux `dm-linear`）**：
  - 一大块连续物理分区（常见 `8-16 GiB`），内部由 LP 元数据头切分为 `system`、`vendor`、`product`、`odm`、`system_ext`、`*_dlkm` 等逻辑子分区，启动时由内核 `device-mapper`（`dm-linear`）动态映射至 `/dev/block/mapper/<名称>`。

## 2. 盘点原机 `super` 容量与槽位规划

先使用开源标准 AOSP 工具（`lpdump` / `lpunpack` / `lpmake`）盘点原机 `super` 结构：

```bash
lpdump super.img   # 查看 super 总容量、对齐块大小以及 slot_a / slot_b 逻辑组上限
```

结合设备剩余空间选择对应方案：

1. **双槽安全回退布局（开发前期推荐）**：
   - 保持 `super` 中 `_a` 槽所有原厂逻辑分区（`*_a`）原样不动；当原厂槽位及其启动依赖完好且仍可启动时，可执行 `fastboot set_active a` 将其设为下一次启动目标（回退结果以实际成功启动为准，不包含用户数据恢复保证）。
   - 利用剩余空间在 `_b` 槽逻辑组内排布 OpenHarmony 逻辑分区（`*_b`）。
2. **单目标满容量重排布局**：
   - 当目标系统与厂商只读镜像总大小超过 `super` 一半容量时，务必先在电脑离线完整备份原厂 `super.img`，再通过 `lpmake` 调整逻辑组上限并回收无用槽位空间。
3. **外置 loop 辅助镜像减负**：
   - 体积较大的可选运行态镜像（例如安卓方案镜像，即安卓容器方案）无需挤占 `super`，可作为只读 `.erofs` 文件存放在 `/data` 下按需 loop 挂载。

## 3. `super` 内部逻辑分区的来源与调整清单

无论走方式 A（开源 `OpenHarmony` 构建产物）还是方式 B（本地自有固件 BYOF 合成），`super` 内部逻辑分区的职责划分保持一致：

| `super` 逻辑分区（目标槽位） | 基础来源 | 编排组合与具体调整要点 |
| :--- | :--- | :--- |
| `system`（`system_b`） | **OpenHarmony / 目标系统根文件系统**（方式 A 来自开源 OpenHarmony 构建产物；方式 B 来自用户本地自有系统镜像；**不含**原机 Android `system`） | 作为 `switch_root` 后的主根与 `/system`。合入跨芯片通用运行态（`PaeoniaOS/core` 下的 `sidecar-runtime`、`hybris-bridge`、`device-parts`）与增量 `.cil` SELinux 策略后，用统一 16 核单档 `mkfs.erofs`（`64 KiB` 簇、`>= 64 KiB` 热代码免压）重打为只读镜像。 |
| `vendor`（`vendor_b`） | **目标设备原厂底包的 `vendor` 分区**（方式 A 纯开源场景可用开源 OpenHarmony `vendor` 构建产物替代） | 方式 B 下以原机 `vendor` 为基础（保留芯片固件、原厂 HAL 动态库与校准配置，供隔离态 `Bionic Sidecar` 与图形桥接只读使用），同时注入或绑定芯片专属硬件适配层（`composer_vdi`、`buffer_vdi`、音频/相机/通信/电源 VDI）及 OpenHarmony `init` 适配配置，保持只读 EROFS。 |
| `sys_prod`（`sys_prod_b`） | **OpenHarmony 系统产品配置层** | 清理与目标硬件冲突的原机型触发器或策略，按目标设备的分辨率、DPI、显示、电源及外设能力校准系统属性配置。 |
| `chip_prod`（`chip_prod_b`） | **芯片与板级产品配置层**（对应 `PaeoniaOS-Devices/<厂商>-<芯片>-bsp` 的 `common/` 与 `profiles/<厂商>/<代号>/`） | 存放芯片专属 `HDF`/`HDI` 配置、音频路由拓扑、温控充电参数与板级屏幕/传感器/基带配置，使 `system` 与具体硬件解耦。 |
| `odm`（`odm_b`） | **目标设备原厂底包的 `odm` 分区**（按需保留） | 若原机 `odm` 存放了该机型独有的相机校准文件、音频功放配置、NFC/传感器配置或硬件固件，须保留只读挂载（独立保留 `odm_b` 逻辑分区或映射给 Sidecar 只读访问）；否则可精简或省略。 |
| `product` / `system_ext` | **目标设备原厂 Android 上层扩展分区** | OpenHarmony 启动链**不需要**这两个分区。在目标槽位（如 `_b` 槽）的 LP 分组中可直接移除或缩为零字节释放空间（做双槽回退时保持 `_a` 槽不动）。 |
| `vendor_dlkm` / `odm_dlkm` / `system_dlkm` | **目标设备原厂底包的 GKI 内核模块分区** | 现代 GKI 设备将 Wi-Fi、充电、音频与外设等可加载 `.ko` 驱动拆分在这些逻辑分区中。需保留只读挂载（或按需将必需 `.ko` 归入 `vendor_boot` / `vendor`），确保开机时所有硬件驱动正常加载。 |

## 4. `super` 以外其他物理分区的调整清单

| 物理分区 | 是否需要调整 | 具体调整内容与安全边界 |
| :--- | :--- | :--- |
| `boot_{a,b}` | **需要调整（目标槽位替换）** | 刷入对齐原机 GKI ABI 的定制 Linux 内核 `Image`（开启所需 EROFS 算法、`HMFS ioctl` 兼容层、SELinux 与设备补丁）；刷机前先通过 `PaeoniaOS/gki-sdk` 离线校验。 |
| `init_boot_{a,b}` | **必须调整（目标槽位替换）** | 将原厂 Android 第一阶段 `ramdisk` 替换为 OpenHarmony / `PaeoniaOS/core/early-bringup` 第一阶段 PID1：接入 `misc` 早期日志与 ConfigFS `USB ACM`、解析 `super` LP 元数据挂载 `dm-linear`、加载早期 `.ko` 驱动闭包、修正 `/dev` 权限（`0755`）、挂载 `/usr` 跳板并执行 `switch_root /usr /bin/init --second-stage`。 |
| `vendor_boot_{a,b}` | **需要调整（基于原厂底包重打）** | 以目标设备原厂 `vendor_boot` 为基底：保留原机早期必需 `.ko` 驱动与固件、按需加入自定义树外 `.ko` 扩展模块（过 `gki-kcfi-ko-gate`）、修改第一阶段 `fstab` / `fstab.required` 以匹配新编排的 `super` 分区（并锁定基带/校准分区为 `ro,norecovery`），按需调整 `bootconfig` / 内核命令行。 |
| `recovery_{a,b}`（可选） | **按需调整** | 独立恢复模式分区。可按需部署 [`PaeoniaOS/recovery`](/zh/tools/recovery)（搭配芯片侧 `recovery-platform/`），支持 `HDC Sideload` 与 `Fastbootd`，并确认不含误清空 `system`/`userdata` 的 OEM 脚本。 |
| `dtbo_{a,b}` | **按需调整** | 需要修改屏幕时序、外接 DP、触控、USB 外设角色、电池/快充节点或保留内存时，从纯文本 `.dts` 重编叠加层；若原厂节点已满足要求，初期可直接沿用原厂 `dtbo`。 |
| `vbmeta*` | **需要调整校验标志** | 目标槽位改动了启动与系统分区后，在已解锁 Bootloader 下须刷入关闭校验标志（`--disable-verity --disable-verification`）的 `vbmeta`（或使用自签 AVB 密钥重签）。仅限用户合法持有且已解锁的自有设备，禁止用于绕过锁定或未经授权的设备修改。 |
| `userdata`（`/data`） | **按需备份与初始化** | 保持原生 **F2FS**。首次切换至 OpenHarmony 用户态前务必先完整备份个人数据，按需初始化，或做好目录隔离与 SELinux 扩展属性修复。 |
| `misc` | **仅保留偏移复用** | 保留标准 BCB 区域不动；Stage 0 排障期可将极早期日志写入保留偏移（如 `misc+0x1000`）实现无串口取证。 |
| `persist`、`modem_*`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2` | **前提条件：严格只读保护** | 关键基带、EFS 与硬件校准分区，严禁刷写或格式化；在 `fstab` 与 Sidecar 中均须严格设为 `ro,norecovery` 只读挂载。 |
| `xloader_*`、`bl2_*`、`uefi_*`、`tee_*`、GPT 分区表 | **无需修改（建议保持原厂）** | 设备底层引导链与分区表。OpenHarmony 移植无需改动这些分区，建议保持原样以保留 `fastboot` 回退通道。升级系统刷写时，务必先连续两次校验 `getvar product == <codename>`，再先刷入体积较小的物理分区（`boot`、`init_boot`、`vendor_boot`、`dtbo`、`recovery`、`vbmeta`），最后刷入 `super`，刷完 `super` 后立刻强制执行 `fastboot reboot-bootloader` 冲刷 UFS 写缓存同步落盘，并再次连续两次复验 `getvar product` 后再执行 `set_active` 与 `reboot`。 |

## 5. 文件系统选型与统一 16 核单档 EROFS 规范

- **只读系统分区（`system` / `vendor` / `sys_prod` / `chip_prod` / `odm`）**：统一采用 2026-12-19 拍板的 16 核单档 **EROFS** 参数（`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`，不启用 `-Ededupe`），并通过双遍确定性校验（`R1 == R2`）与全量 `fsck.erofs` 门禁。容量红线：`system_b <= 4.0 GiB`（`4,294,967,296 B`），`super` 剩余空间预警线 `MIN_SUPER_HEADROOM_MIB = 2200.0`。
- **可写数据分区（`/data`）**：直接沿用设备原生无压缩 **F2FS**，在内核补丁栈中补充轻量 `HMFS` 兼容 `ioctl`（`0xf5xx`），避免破坏式文件系统转换。

::: tip 下一步
完成分区布局规划后，前往 [设备移植指南（Stage 0-4）](/zh/guide/porting-guide) 按阶段推进早期日志、GKI 对齐、显示渲染与硬件适配。
:::
