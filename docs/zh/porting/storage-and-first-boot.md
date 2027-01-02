---
title: "Ch.03：存储、super 打包、供体装配与首启桌面"
description: Stage 2A 规范：涵盖动态 super 与 dm-linear 布局、单配置多核 EROFS 打包与 xattr X1..X4 闭环、本地 BYOF 供体裁剪、首启至 SceneBoard 服务链排查及 MS_BIND 热挂载内环。
---

# Ch.03：存储、`super` 打包、供体装配与首启桌面

本章定义 Stage 2A 工程规范：将本地合法供体或纯开源 OpenHarmony 根文件系统打包为可挂载动态 `super` 镜像，完成扩展属性（`xattr`）`X1..X4` 闭环校验，沿真实服务依赖链拉起桌面（`SceneBoard`），并在打通调试通道后立刻切入 `MS_BIND` 热挂载高速内环。文中工具与存储边界均锚定 [`PaeoniaOS/builder`][builder]、[存储布局与 super 分区](/zh/guide/storage-and-partitions)、[MS_BIND 热挂载调试](/zh/guide/hotbind-iteration) 与 [负结果台账](/zh/reference/negative-results)。

## 1. 元数据与阶段规格

::: info Stage 2A 规格声明
- **适用阶段**：`Stage 2A`（EROFS 打包、`super` 动态分区编排、本地 BYOF 裁剪、首启桌面与 `MS_BIND` 内环）。
- **适用对象**：全部采用动态 `super` 或只读 EROFS 系统分区的类型 1 Android GKI 6.x 机型与类型 2 覆盖机型。
- **前置条件**：完成 [Ch.00：路线选型与防砖基线](/zh/porting/recon-and-baseline)、[Ch.01：内核与 KMI 锁死](/zh/porting/kernel-and-abi) 及 [Ch.02：无串口观测与 Stage-1 早期引导](/zh/porting/early-bringup-stage1)。
- **必交付产物**：通过 `xattr` `X1..X4` 闭环的 EROFS 分区镜像、经 `lpdump` 校验的 `super.img`、裁剪后的本地根文件系统清单、首启在线的 `SceneBoard` 桌面及通过验真的 `MS_BIND` 单文件热替换记录。
- **客观验收命令**：`fsck.erofs` 与 `dump.erofs` 确认 `security.selinux` 完整、`lpdump` 核验组容量未越界、`hdc shell hidumper -s 401`、`param get bootevent.boot.completed`、`ps -ef` 确认核心服务在线，且 `MS_BIND` 单文件热替换重启服务生效。
:::

## 2. 架构机理与双主题原理图

### 动态分区 `super`、`dm-linear`、单配置 EROFS 与 `xattr` 闭环（`X1..X4`）

路线 B 本地 BYOF 装配必须在 Git 仓库之外的宿主机目录 `$PAEONIA_WORK_DIR` 完成，确保公开仓库恒为 0 字节闭源二进制（`NR-09`）。构建与挂载动态 `super` 必须严守四条存储不变量：

1. **物理容量与逻辑组上限双重核验**：`lpmake` 同时受限于 `super` 总物理字节数与槽位逻辑组（`group`）容量上限。应将体积最大且最常调整的 `system` 置于逻辑组**尾部**，减少扩容重排对 `vendor`、`sys_prod`、`chip_prod`、`odm` 的偏移影响；`super` 之外的大体量可选容器镜像禁止抢占其他系统小分区，应放置于 `/data` 按需循环挂载。
2. **单配置多核 EROFS 压缩规范**：全部只读逻辑分区统一采用单配置多核压缩（`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`），暂存落盘 NVMe 严禁写 `/tmp` 或 `/dev/shm`。兼容性敏感场景禁止盲开 `-Ededupe`，小块高频元数据可按需调优压缩簇。EROFS 超级块特性位不直接等价于数据块已实际压缩，必须通过 `dump.erofs` 按区段布局实测核验。
3. **强制 `xattr` 闭环门禁（`X1..X4`）**：宿主机普通权限 `tar` 解包或常规拷贝会静默丢失 `security.selinux` 扩展属性，导致 `/bin/init` 拉起后即遭遇批量 SELinux `EACCES` 拒绝。必须逐级通过四步闭环：
   - **`X1`（提取保真）**：本地提取供体时完整保留 `security.selinux` 与能力属性，或为提取目录配套精确的 `file_contexts` 与 `fs_config`。
   - **`X2`（打包注入）**：向 `mkfs.erofs` 显式传入 `--file-contexts` 与 `--fs-config-file`，在生成镜像时为全部 inode 绑定确定性标签。
   - **`X3`（镜像回读）**：离线运行 `fsck.erofs --extract=no` 与 `dump.erofs` 抽检 `/bin/init`、`/system/bin/*`、`/vendor/lib64/*` 与 `/etc/*`，确认 `security.selinux` 非空。
   - **`X4`（上机核验）**：设备首启后在只读挂载视图下运行 `ls -Z`，确认运行态上下文与预期一致且无 `unlabeled`。
4. **原生 F2FS `/data` 与 HMFS ioctl / `fscrypt` 一致性**：`userdata`（`/data`）保留原生 F2FS 并衔接内核 HMFS ioctl 兼容层（[Ch.01](/zh/porting/kernel-and-abi)），首次挂载必须核验 `fscrypt` 策略版本与加密元信息一致。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch03-super-erofs-xattr-zh-light.svg" alt="本地 BYOF 装配、单配置 EROFS 与 xattr X1..X4 闭环、lpmake super 排布、dm-linear 挂载与 MS_BIND 热覆盖架构图" class="vp-diagram-light" />
  <img src="/porting/ch03-super-erofs-xattr-zh-dark.svg" alt="本地 BYOF 装配、单配置 EROFS 与 xattr X1..X4 闭环、lpmake super 排布、dm-linear 挂载与 MS_BIND 热覆盖架构图" class="vp-diagram-dark" />
</div>

### 供体裁剪与首启核心服务依赖链

未裁剪的供体分区往往包含冗余预装应用与非目标芯片专属闭源库，既侵占 `super` 空间又会在首启期制造大量无效崩溃。打包前必须在本地裁剪不可用预装与异构芯片专有库，随后严格沿物理启动依赖阶梯自底向上排查，避免盯错下游连带报错：

1. **`/bin/init` 与 SELinux 适配器**：OpenHarmony `init` 报 `exit 127`（`0x7f`）的常见根因是 SELinux 适配器在切域或策略加载失败时主动调用 `_exit(0x7f)`，而非二进制文件缺失或 `execve` 返回 `ENOENT`。
2. **`samgr` 与 `hilog`（`hilogd`）**：`hilog` 服务端 socket 由 `init` 预创建。若日志链路静默，必须分别核验四项指标：目录权限（`/dev/unix/socket` 必须为 `0755`，`NR-05`）、属主、服务端 `bind()` 返回码，以及服务端与客户端 socket 命名是否完全一致。
3. **`storage_daemon` 与 `fscrypt`**：负责 `/data` 挂载及用户级加密目录（`el1`/`el2`）解锁，是包管理与账号数据库落盘的前提。
4. **`bms`（Bundle Manager Service）与代码签名边界**：排查应用安装失败或 `fs-verity`/代码签名拦截时，必须严格区分 `/dev/xpm`、`/dev/code_sign` 验签链路与 `HUKS`。**HAP 验签不走 `HUKS`**，严禁将无关的 `HUKS` 报错日志误判为 `bms` 异常或桌面卡点根因。
5. **`accountmgr`（User 100）-> `foundation` -> `SceneBoard`**：由 `accountmgr` 完成 User `100` 创建与数据库初始化，随后 `foundation` 拉起 `SceneBoard` 呈现桌面。

崩溃取证须遵守精确读取顺序：`faultloggerd` 生成的 `cppcrash` JSON 中，有效调用栈位于文件**开头**，末尾摘要仅罗列打开的 fd 表；排查重启窗口时应结合持久化 `hilog` 与启动三段时间差联合定界。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch03-firstboot-service-chain-zh-light.svg" alt="首启服务依赖链与节点分诊图：init 至 samgr/hilog、fscrypt、bms/xpm、accountmgr User 100 与 SceneBoard" class="vp-diagram-light" />
  <img src="/porting/ch03-firstboot-service-chain-zh-dark.svg" alt="首启服务依赖链与节点分诊图：init 至 samgr/hilog、fscrypt、bms/xpm、accountmgr User 100 与 SceneBoard" class="vp-diagram-dark" />
</div>

### 首启后立刻切入 `MS_BIND` 热挂载高速内环

单次改动一个动态库或 `.para` 就重打并刷写数 GB 的 `super.img` 会把单轮联调拖长至十余分钟并加剧闪存磨损。首启一旦打通 `hdc` 或 USB 调试通道，必须立即切入 [`PaeoniaOS/builder`][builder] 提供的 [`hotbind_test_harness.sh`][hotbind-doc]：将新版 `.so`、`.cfg` 或 `.para` 推送到 `/data/local/...`，在 `PID1` 挂载命名空间内通过 `MS_BIND` 热覆盖只读 EROFS 目标路径并仅重启所属服务，将单轮验证压缩至 `2-5` 分钟。`MS_BIND` 仅驻留内存，里程碑收口前必须将已验证改动合封回 EROFS 并执行干净冷启复验。

## 3. 输入与输出契约

| 产物或节点 | 方向 | 精确路径或工具 | 契约约束 |
| :--- | :--- | :--- | :--- |
| 本地供体暂存 | 输入（宿主） | `$PAEONIA_WORK_DIR/rootfs/` | 严格仓外（`NR-09`） |
| EROFS 分区镜像 | 输出（宿主） | `$PAEONIA_WORK_DIR/out/*.erofs` | `X1..X4` `xattr` 完整 |
| 动态 `super` 镜像 | 输出（宿主） | `$PAEONIA_WORK_DIR/out/super.img` | `system` 置逻辑组尾 |
| 线性映射设备 | 运行时 | `/dev/block/mapper/*_b` | `dm-linear` 只读挂载 |
| 用户数据分区 | 运行时 | `/data`（原生 F2FS） | HMFS ioctl + `fscrypt` |
| 崩溃日志目录 | 输出（设备） | `/data/log/faultlog/faultlogger/` | 读 `cppcrash` 开头栈 |
| 热挂载调试脚本 | 工具（宿主） | `harness/hotbind_test_harness.sh` | 内存覆盖 + SHA-256 |

## 4. 可复现实施步骤

### 步骤 1：本地裁剪根树并执行 `X1..X4` 闭环 EROFS 打包

将供体或路线 A 根文件系统暂存于 NVMe 上的仓外目录 `$PAEONIA_WORK_DIR`，先裁剪不可用预装与非目标芯片专有库，再按统一 16 核 EROFS 配置打包并执行 `X3` 离线回读校验：

```bash
# 打包 system_b（其余 vendor_b / sys_prod_b / chip_prod_b / odm_b 采用相同参数）
mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id \
  -zlz4hc,level=12:zstd,level=9 -Eztailpacking \
  --file-contexts="$PAEONIA_WORK_DIR/meta/file_contexts" \
  --fs-config-file="$PAEONIA_WORK_DIR/meta/system_fs_config.txt" \
  "$PAEONIA_WORK_DIR/out/system_b.img" \
  "$PAEONIA_WORK_DIR/rootfs/system"

# X3 离线核验：镜像完整性、真实压缩区段布局与 security.selinux 扩展属性
fsck.erofs --extract=no "$PAEONIA_WORK_DIR/out/system_b.img"
dump.erofs --path=/bin/init "$PAEONIA_WORK_DIR/out/system_b.img"
```

确认 `dump.erofs` 输出有效 `security.selinux` 标签与真实压缩块布局（不可仅凭超级块特性位推断已压缩）。

### 步骤 2：用 `lpmake` 合成 `super.img` 并按 `NR-10` 屏障刷入

先经 `lpdump` 导出原厂 `super` 物理大小与逻辑组上限，在 `lpmake` 中将 `system_b` 置于逻辑组尾部：

```bash
lpdump "$PAEONIA_WORK_DIR/stock/super.img" > "$PAEONIA_WORK_DIR/meta/stock-lpdump.txt"

# 将最大且常调的 system_b 放至逻辑组尾部以降低重排代价
lpmake --metadata-size 65536 --super-name super --metadata-slots 3 \
  --device "super:$SUPER_BYTES" \
  --group "hmos_dynamic_partitions_b:$GROUP_CAP_BYTES" \
  --partition "vendor_b:readonly:$VENDOR_BYTES:hmos_dynamic_partitions_b" \
  --image "vendor_b=$PAEONIA_WORK_DIR/out/vendor_b.img" \
  --partition "sys_prod_b:readonly:$SYS_PROD_BYTES:hmos_dynamic_partitions_b" \
  --image "sys_prod_b=$PAEONIA_WORK_DIR/out/sys_prod_b.img" \
  --partition "chip_prod_b:readonly:$CHIP_PROD_BYTES:hmos_dynamic_partitions_b" \
  --image "chip_prod_b=$PAEONIA_WORK_DIR/out/chip_prod_b.img" \
  --partition "system_b:readonly:$SYSTEM_BYTES:hmos_dynamic_partitions_b" \
  --image "system_b=$PAEONIA_WORK_DIR/out/system_b.img" \
  --sparse --output "$PAEONIA_WORK_DIR/out/super.img"

lpdump "$PAEONIA_WORK_DIR/out/super.img"
```

刷机必须先刷目标槽小分区、最后刷 `super`，并执行 `fastboot reboot bootloader` 与连续两次 `fastboot getvar product` 核验后再切槽（见 [通用刷机与防砖指南](/zh/ops/) 与 `NR-10`）。

### 步骤 3：沿依赖链验收首启并切入 `MS_BIND` 热挂载

首启上线后先完成 `X4` 运行态标签核验与核心服务阶梯检查，随后即刻切入 `MS_BIND` 热挂载内环：

```bash
# X4 设备侧标签检查与核心服务依赖链核验
hdc shell ls -Z /bin/init /vendor/lib64
hdc shell hidumper -s 401
hdc shell param get bootevent.boot.completed
hdc shell ps -ef | grep -E 'samgr|hilogd|storage_daemon|bundle|accountmgr|foundation|sceneboard'

# 切入 MS_BIND 热挂载内环，单文件迭代无需重打 super.img
sh harness/hotbind_test_harness.sh --apply \
  --local "$PAEONIA_WORK_DIR/out/libtarget.z.so" \
  --target /vendor/lib64/libtarget.z.so \
  --service foundation --keep-screen
```

## 5. 客观验收与反伪通过标准

执行宿主机打包门禁与设备侧服务及热挂载校验：

```bash
# 1. 宿主侧 EROFS xattr 与 super 容量校验
fsck.erofs --extract=no "$PAEONIA_WORK_DIR/out/system_b.img"
dump.erofs --path=/bin/init "$PAEONIA_WORK_DIR/out/system_b.img" | grep -E 'selinux|Compressed'
lpdump "$PAEONIA_WORK_DIR/out/super.img"

# 2. 设备侧首启服务与 MS_BIND 核验
hdc shell hidumper -s 401
hdc shell param get bootevent.boot.completed
hdc shell ps -ef | grep -E 'samgr|hilogd|bms|accountmgr|foundation|sceneboard'
sh harness/hotbind_test_harness.sh --status \
  --target /vendor/lib64/libtarget.z.so --keep-screen
```

Stage 2A 通过必须同时满足四项客观判据：

1. `fsck.erofs --extract=no` 返回 `0`，`dump.erofs` 实证 `security.selinux` 完整（`X3`），且设备上 `ls -Z` 标签一致（`X4`）。
2. `lpdump` 确认全部分区总和及逻辑组占用均严格处于 `super` 物理上限与 LP 组上限之内。
3. `hdc shell hidumper -s 401`、`bootevent.boot.completed` 与 `ps -ef` 证明 `samgr`、`hilogd`、`storage_daemon`、`bms`、`accountmgr`（User 100）、`foundation` 与 `SceneBoard` 均在线。
4. `hotbind_test_harness.sh --apply` 与 `--status` 校验 SHA-256 一致且目标服务重启生效。

::: warning 严禁视为 Stage 2A 通过的伪验证情形
- 仅凭 `mkfs.erofs` 返回 `0` 或超级块特性位、未用 `dump.erofs` 核实区段压缩与 `security.selinux` 属性的，一律不算通过。
- 仅截读 `cppcrash` 末尾 fd 表而未核查文件开头调用栈的，不得作为服务崩溃定因依据。
- 仅在内存态 `MS_BIND` 热挂载下调通、未合封回 EROFS 并完成冷启复验的，不得标记 Stage 2A 收口。
:::

## 6. 高频故障与负结果映射

| 故障现象 | 日志或命令特征 | 根因定位 | 恢复与处理 |
| :--- | :--- | :--- | :--- |
| 首启批量 `EACCES` | `ls -Z` 现 `unlabeled` / `avc` | 非特权解包丢失 `security.selinux` | 执行 `X1..X4` 显式注入 |
| `init` 报 `exit 127` | 退出码 `127`（`0x7f`） | SELinux 适配器主动 `_exit(0x7f)` | 查策略切域与 [`NR-05`][nr] |
| 桌面或应用安装卡死 | `code_sign` 失败且伴 `HUKS` 报错 | 误判 `HUKS`（HAP 验签不走它） | 核查 `/dev/xpm` 与签名链 |
| `lpmake` 报空间不足 | `not enough space in group` | 逻辑组上限小于物理 `super` | 查 `lpdump` 并把 `system` 放尾 |
| 刷完仍进旧系统槽 | 改动未生效或回退旧镜像 | 刷写顺序颠倒或跳过重启屏障 | 小分区先刷、`super` 后刷（[`NR-10`][nr]） |

## 7. 跨芯片差异与开源合规边界

### 跨芯片平台 Stage 2A 存储与首启差异

| 芯片平台 | `super` 与存储特征 | 首启与供体裁剪重点 |
| :--- | :--- | :--- |
| XRING O1 | A/B 动态 `super` + 原生 F2FS | 裁剪异构闭源库并核验 HMFS ioctl |
| 高通 Snapdragon | A/B 动态 `super` + 高通 F2FS | 保留 `odm` 与校准分区 `ro,norecovery` |
| 联发科 Dimensity/TV | A/B 动态 `super` / TV EROFS | 对齐逻辑组上限与 MTK `vbmeta` 链 |
| 华为麒麟 HiSilicon | 原生 HMOS 分区拓扑 | 复用原生 `fscrypt`/HMFS，仅裁覆盖层 |

### 合规边界与下一章

- **公开仓零闭源红线（`NR-09`）**：供体解包树、`file_contexts` 导出、`.erofs` 与 `super.img` 必须全部留在仓外 `$PAEONIA_WORK_DIR`，严禁入库。
- **许可证隔离（`NR-02`）**：打包与热挂载脚本（`Apache-2.0`）归口 [`PaeoniaOS/builder`][builder] 与 `<vendor>-<soc>-bsp`，严禁与 `GPL-2.0-only` 内核源码混编。
- **下一章**：进入 [Ch.04：显示 VDI 与图形栈](/zh/porting/display-and-graphics)，实现 DRM/KMS 原子送显并部署开源 `Mesa + ANGLE` 主推图形栈。

[builder]: https://github.com/PaeoniaOS/builder
[hotbind-doc]: /zh/guide/hotbind-iteration
[nr]: /zh/reference/negative-results
