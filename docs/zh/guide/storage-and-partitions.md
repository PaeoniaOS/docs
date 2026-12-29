# 存储布局与 `super` 动态分区编排

修改 ARM64 A/B 设备的任何启动镜像前，先厘清物理引导分区和 `super` 动态逻辑分区的边界，确保回退通道完好且基带校准分区保持只读。

## 物理引导分区与 `super` 动态分区

现代 Android GKI 6.x A/B 设备将存储分成物理引导分区与 `super` 动态容器两层：

- 物理 A/B 引导分区：
  - `boot_{a,b}`：GKI Linux 内核 `Image`。
  - `init_boot_{a,b}`：通用第一阶段 ramdisk 与 PID1 `/init`。
  - `vendor_boot_{a,b}`：厂商 ramdisk、早期 `.ko` 内核模块、`bootconfig` 与第一阶段 `fstab`。
  - `dtbo_{a,b}`：板级设备树叠加层表。
  - `recovery_{a,b}`（可选）：独立恢复模式分区（未单设分区的机型通常合入 `vendor_boot`）。
  - `vbmeta*`、`misc`（启动控制块 / 早期日志暂存区）以及 `userdata`（`/data`）。
- `super` 动态逻辑分区（AOSP `liblp` / Linux `dm-linear`）：
  - 一块连续物理分区（常见 `8-16 GiB`），内部由 LP 元数据头切分为 `system`、`vendor`、`product`、`odm`、`system_ext`、`*_dlkm` 等逻辑子分区，启动时由内核 `device-mapper`（`dm-linear`）映射至 `/dev/block/mapper/<名称>`。

## 盘点原机 `super` 容量与槽位规划

先用开源 AOSP 工具（`lpdump` / `lpunpack` / `lpmake`）盘点原机 `super` 结构：

```bash
lpdump super.img   # 查看 super 总容量、对齐块大小以及 slot_a / slot_b 逻辑组上限
```

按设备可用容量决定槽位布局：

1. 双槽回退布局（早期开荒推荐）：保持 `super` 内 `_a` 槽全部原厂逻辑分区（`*_a`）不动，利用剩余容量在 `_b` 槽逻辑组排布 OpenHarmony 逻辑分区（`*_b`）。只要原厂槽位及其启动依赖完好，可执行 `fastboot set_active a` 切回原厂启动（回退结果以实际启动成功为准，不保证用户数据恢复）。
2. 单目标满容量重排布局：当目标系统与厂商只读镜像总大小超过 `super` 一半容量时，先在宿主机完整离线备份原厂 `super.img`，再用 `lpmake` 调整逻辑组上限回收空间。
3. 外置 loop 辅助镜像：体积较大的可选运行态镜像（如安卓容器镜像）无需挤占 `super`，可作为只读 `.erofs` 文件存放在 `/data` 下按需 loop 挂载。

## `super` 内部逻辑分区编排

方式 A（纯开源 `OpenHarmony` 构建）与方式 B（本地自有固件 BYOF 合成）沿用同一套逻辑分区职责划分：

| `super` 逻辑分区（目标槽位） | 基础来源 | 编排组合与调整要点 |
| :--- | :--- | :--- |
| `system`（`system_b`） | OpenHarmony / 目标系统根文件系统（方式 A 来自开源 OpenHarmony 构建产物；方式 B 来自本地自有系统镜像；不含原机 Android `system`） | `switch_root` 后的主根与 `/system`。合入跨芯片 `PaeoniaOS/core` 运行态（`sidecar-runtime`、`hybris-bridge`、`device-parts`）与增量 `.cil` SELinux 策略后，用统一 16 核单档 `mkfs.erofs`（`64 KiB` 簇、`>= 64 KiB` 热代码免压）重打为只读镜像。 |
| `vendor`（`vendor_b`） | 目标设备原厂底包的 `vendor` 分区（方式 A 可用开源 OpenHarmony `vendor` 替代） | 方式 B 以原机 `vendor` 为基础（保留固件、原厂 HAL 库与校准配置，供隔离态 `Bionic Sidecar` 与图形桥接只读访问），同时注入或绑定芯片硬件适配层（`composer_vdi`、`buffer_vdi`、音频/相机/通信/电源 VDI）及 OpenHarmony `init` 配置，保持只读 EROFS。 |
| `sys_prod`（`sys_prod_b`） | OpenHarmony 系统产品配置层 | 清理与目标硬件冲突的原机型触发器或策略，按目标设备分辨率、DPI、显示、电源及外设能力调整系统属性。 |
| `chip_prod`（`chip_prod_b`） | 芯片与板级产品配置层（`PaeoniaOS-Devices/<vendor>-<soc>-bsp/common/` + `profiles/<vendor>/<codename>/` 或 `<brand>-<codename>-overlay`） | 存放芯片 `HDF`/`HDI` 配置、音频路由拓扑、温控充电参数与板级屏幕/传感器/基带配置，使 `system` 与具体机型解耦。 |
| `odm`（`odm_b`） | 目标设备原厂底包的 `odm` 分区（按需保留） | 原机 `odm` 若含该机型独有的相机校准、功放配置、NFC/传感器配置或硬件固件，需保留只读挂载（保留 `odm_b` 或映射给 Sidecar 只读访问）；否则可精简或省略。 |
| `product` / `system_ext` | 目标设备原厂 Android 上层扩展分区 | OpenHarmony 用户态不需要这两个分区。目标槽位（如 `_b`）LP 分组中可直接移除或缩为零字节释放空间（双槽回退时保持 `_a` 槽不动）。 |
| `vendor_dlkm` / `odm_dlkm` / `system_dlkm` | 目标设备原厂底包的 GKI 内核模块分区 | 存放 Wi-Fi、充电、音频及外设等可加载 `.ko` 驱动。保持只读挂载（或将必需 `.ko` 归入 `vendor_boot` / `vendor`），保证开机加载。 |

## `super` 以外的物理分区

| 物理分区 | 是否需要调整 | 调整内容与安全边界 |
| :--- | :--- | :--- |
| `boot_{a,b}` | 需要调整（目标槽位替换） | 刷入对齐原机 GKI ABI 的 Linux 内核 `Image`（开启所需 EROFS 算法、`HMFS ioctl` 兼容层、SELinux 与设备补丁）；刷机前先过 `PaeoniaOS/gki-sdk` 离线校验。 |
| `init_boot_{a,b}` | 必须调整（目标槽位替换） | 用 OpenHarmony / `PaeoniaOS/core/early-bringup` 第一阶段 PID1 替换原厂 Android ramdisk：接入 `misc` 早期日志与 ConfigFS `USB ACM`、解析 `super` LP 元数据创建 `dm-linear`、加载早期 `.ko` 驱动闭包、修正 `/dev` 权限（`0755`）、挂载 `/usr` 并执行 `switch_root /usr /bin/init --second-stage`。 |
| `vendor_boot_{a,b}` | 需要调整（基于原厂底包重打） | 以目标设备原厂 `vendor_boot` 为基底：保留早期必需 `.ko` 与固件、按需加入树外 `.ko` 模块（过 `gki-kcfi-ko-gate`）、更新第一阶段 `fstab` / `fstab.required` 匹配新 `super` 布局（锁定基带/校准分区为 `ro,norecovery`），按需调整 `bootconfig` / 内核命令行。 |
| `recovery_{a,b}`（可选） | 按需调整 | 独立恢复模式分区。可部署 [`PaeoniaOS/recovery`](/zh/tools/recovery)（配芯片侧 `recovery-platform/`）提供 `HDC Sideload` 与 `Fastbootd`，并确认不含误清空 `system`/`userdata` 的 OEM 脚本。 |
| `dtbo_{a,b}` | 按需调整 | 需要改屏参时序、外接 DP、触控、USB 外设角色、充电节点或保留内存时从纯文本 `.dts` 重编；初期若原厂节点已匹配可直接沿用。 |
| `vbmeta*` | 需要调整校验标志 | 目标槽位改动启动与系统分区后，在已解锁 Bootloader 下刷入带 `--disable-verity --disable-verification` 的 `vbmeta`（或用自签 AVB 密钥重签）。仅限本人合法持有且已解锁的设备，禁用于绕过锁定或未授权修改。 |
| `userdata`（`/data`） | 按需备份与初始化 | 保持原生 **F2FS**。首次进入 OpenHarmony 前完整备份个人数据，按需初始化或做好目录隔离与 SELinux 扩展属性修复。 |
| `misc` | 仅保留偏移复用 | 保留标准 BCB 区域不动；Stage 0 可将极早期日志写入保留偏移（如 `misc+0x1000`）。 |
| `persist`、`modem_*`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2` | 保持只读 | 关键基带、EFS 与硬件校准分区，严禁刷写或格式化；在 `fstab` 与 Sidecar 中均须设为 `ro,norecovery`。 |
| `xloader_*`、`bl2_*`、`uefi_*`、`tee_*`、GPT 分区表 | 保持原厂 | 底层引导链与分区表无需改动，保持原厂以保留 `fastboot` 回退通道。刷写构建产物时先连续两次校验 `fastboot getvar product == <codename>`，再先刷小物理分区（`boot`、`init_boot`、`vendor_boot`、`dtbo`、`recovery`、`vbmeta`），最后刷 `super`，刷完 `super` 后立刻执行 `fastboot reboot-bootloader` 冲刷 UFS 写缓存，再连续两次复验 `getvar product` 后执行 `set_active` 与 `reboot`。 |

## 文件系统选型与 16 核 EROFS 参数

- 只读逻辑分区（`system` / `vendor` / `sys_prod` / `chip_prod` / `odm`）：采用 2026-12-19 统一 16 核单档 **EROFS** 参数（`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`，不启用 `-Ededupe`），通过双遍确定性校验（`R1 == R2`）与全量 `fsck.erofs`。容量红线：`system_b <= 4.0 GiB`（`4,294,967,296 B`），`MIN_SUPER_HEADROOM_MIB = 2200.0`。
- 可写 `/data` 分区：保留原生无压缩 **F2FS**，在内核补丁栈中补轻量 `HMFS` 兼容 `ioctl`（`0xf5xx`），不做破坏式格式化转换。

::: tip 下一步
分区布局确定后，进入 [设备移植指南（Stage 0-4）](/zh/guide/porting-guide)。
:::
