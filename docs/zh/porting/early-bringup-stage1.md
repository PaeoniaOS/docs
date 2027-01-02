---
title: "Ch.02：无串口可观测性与 Stage-1 早期引导"
description: Stage 1B 规范：涵盖无物理 UART 的三级早期观测网、init_boot 与 vendor_boot v4 打包陷阱、Stage-1 PID1 路由及四大致命交棒陷阱。
---

# Ch.02：无串口可观测性与 Stage-1 早期引导

本章定义 Stage 1B 工程规范，解决无物理焊接串口条件下的早期黑屏排错，以及如何从原厂 Bootloader 将 PID1 安全移交至 HarmonyOS `/bin/init --second-stage`。文中全部结构体与路由符号均锚定 [`PaeoniaOS/core`][core-repo]、[`template-bsp`][tpl-bsp]、[`template-kernel`][tpl-kern] 与 [跨仓 ABI 契约](/zh/reference/contracts)。

## 1. 元数据与阶段规格

::: info Stage 1B 规格声明
- **适用阶段**：`Stage 1B`（无物理 UART 早期观测网、`init_boot`/`vendor_boot` v4 打包与 Stage-1 PID1 交棒）。
- **适用对象**：全部采用 Stage-1 PID1 路由（`stage1_router.h`）的 ARM64 A/B 动态分区机型。
- **前置条件**：完成 [Ch.00：路线选型与防砖基线](/zh/porting/recon-and-baseline)、[Ch.01：内核与 KMI 锁死](/zh/porting/kernel-and-abi)，且已备妥校验通过的 `boot.img` 与早期 `.ko`。
- **必交付产物**：DTBO `ramoops` 覆盖文件、通过单测的 `stage1_board_hook` 配置、重打包的 `init_boot`/`vendor_boot` v4 镜像及 USB ACM 里程碑日志。
- **客观验收命令**：`make -C common test`（`0` 失败）、USB ACM 收到 Stage-1 里程碑回显、`/dev` 与 `/dev/unix/socket` 权限为 `0755`、`dm-linear` 映射完成且稳定运行超看门狗周期。
:::

## 2. 架构机理与双主题原理图

### 无物理 UART 的三级早期观测网

零售手机与平板通常无法无损引出物理 UART 焊点。Stage-1 早期引导必须遵守一条核心铁律：**观测通道挂载必须严格早于块设备可用性检查**，确保即使存储或 `dm-linear` 卡死也能输出定位证据。

1. **一级：离线持久面包屑（`misc+0x1000`）**：采用 64 字节小端 `djbc_block_t` 控制块（见 [跨仓 ABI 契约第 3 节](/zh/reference/contracts)），与 AOSP `BCB`（`0x0000..0x07FF`）及原厂 `BCAB`（`0x0800..0x0FFF`）物理隔离，附 IEEE 802.3 CRC32 校验，并经 `djbc_consume_oneshot()` 清零加 `fsync()` 防止后续崩溃陷入无限重启恢复循环。该记录在掉电与硬复位后依然保留。
2. **二级：掉电与复位后内存储存（`pstore` / `ramoops`）**：通过 DTBO 声明经板级验证的未占用物理 DRAM 保留区（参考 `template-kernel` 中的 [`example-device.dtsi.example`][dtsi-ex]，配置 `record-size`、`console-size` 与 `pmsg-size`）。可在热重启或看门狗硬复位后留存内核崩溃栈与控制台尾段，切回原厂槽或 Recovery 后于 `/sys/fs/pstore/` 回读。
3. **三级：早期 USB 交互串口（ConfigFS USB ACM）**：Stage-1 PID1 在块设备检查前挂载 `configfs`（`CONFIG_USB_CONFIGFS_ACM=y`）拉起 `ttyACM0`。为防止未插线时卡死启动，`usb-udc-guard` 执行有界 UDC 等待护栏（等待 UDC 预算 `28 s`，硬上限 `29.5 s`，超时自动放行）。禁止对 `/dev/kmsg` 使用内核不支持的阻塞读取原语，且日志落盘与串口输出须分离验证。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch02-nouart-observability-zh-light.svg" alt="无物理 UART 三级早期观测网（misc 面包屑、pstore/ramoops、ConfigFS USB ACM）与卡死阶段定位矩阵" class="vp-diagram-light" />
  <img src="/porting/ch02-nouart-observability-zh-dark.svg" alt="无物理 UART 三级早期观测网（misc 面包屑、pstore/ramoops、ConfigFS USB ACM）与卡死阶段定位矩阵" class="vp-diagram-dark" />
</div>

### `init_boot` 与 `vendor_boot` v4 分工及打包陷阱

现代 Android GKI 6.x 设备将第一阶段 ramdisk 拆分为两个物理分区：通用 Stage-1 PID1 位于 `init_boot`，原厂早期 `.ko`、`dtb` 与 `bootconfig` 位于 `vendor_boot` v4（ramdisk table 位于 `dtb` 之后，原厂镜像末尾可能附带 AVB `vbmeta+footer`）。重打包必须严防三类二进制陷阱：

- **`bootconfig` 作用域铁律**：仅 `kernel.*` 前缀键值会并入 `/proc/cmdline`，`androidboot.*` 仅留在 `/proc/bootconfig`。部分原厂内核拒绝 `selinux=0`，早期排障须核实生效的 `lsm=` 或策略加载阶段，不可假设 `selinux=0` 自动放行。
- **`newc(cpio)` 归档头不变量**：修改条目必须同步重算 110 字节 ASCII 头中的 `c_namesize` 与 4 字节对齐，否则内核解包报 `bad name at <offset>`。原厂 ramdisk 中的目录条目可能不带结尾斜杠（`/`），解包逻辑必须按 `S_IFDIR` 判别目录。
- **`mkbootimg` 比对纪律**：`mkbootimg` 不会自动压缩或补齐 ramdisk；比对原厂与重打包产物时必须按解包后的条目清单、权限与软链逐项核对，而非直接对比原始字节流。

### Stage-1 PID1 路由（`stage1_router.h`）与四大致命陷阱

`PaeoniaOS/core` 中的 [`stage1_router.h`][s1-router] 在 `t=0.5s` 执行确定性路由裁定（`HOLD` / `STOCK_A` / `HMOS` / `RECOVERY` / `CHARGER`），并在 `/proc/cmdline` 与 `/proc/bootconfig` 报告的 `_a`/`_b` 槽冲突时进入 `STAGE1_ROUTE_FAIL_CLOSED_HOLD` 保护态。所有 Stage-1 实现必须规避以下四大高频致命陷阱：

1. **陷阱 1：`umask(0077)` 导致 `/dev` 与 `/dev/unix/socket` 权限为 `0700`（`NR-05`）**：直接导致 `samgr`、`hilog` 等全部非 root OHOS 服务报 `EACCES`。必须通过 `stage1_prepare_early_devfs()` 显式对 `/dev`、`/dev/unix/socket`、`/dev/dri` 与 `/dev/input` 执行 `chmod 0755`。
2. **陷阱 2：`CHECKCALL(mount)` 重复挂载与 `switch_root` 自删（`NR-05`）**：沿用 AOSP 风格对已挂载的 `/proc`、`/sys`、`/dev` 断言 `mount` 会因 `EBUSY` 崩溃；执行 `switch_root` 前若根文件系统并非 `tmpfs` 或未判断挂载点边界，`FreeOldRoot` 会误删自身根树。
3. **陷阱 3：早期 `.ko` 遇 `EEXIST` 中止触发硬件看门狗复位（`NR-06`）**：若加载循环遇到已内建或已加载模块返回 `EEXIST` 就退出，后续 `dw_wdt` 等看门狗喂狗模块将被漏载，系统在数百秒后被强制整机复位。必须经 `stage1_load_early_modules()` 将 `EEXIST` 视作非致命并走完完整依赖拓扑。
4. **陷阱 4：固件查找上下文切换与 `argv` 数量偏移**：`switch_root /usr /bin/init --second-stage` 之后，内核 `request_firmware()` 将在新根挂载视图下查找固件；同时内核会把未识别的 cmdline 项传为 `/init` 的 `argv[1]`（`argc >= 2`），PID1 路由解析禁止假设 `argc == 1`。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch02-stage1-boot-timeline-zh-light.svg" alt="Stage-1 早期引导全时序图：涵盖 Bootloader、devfs 0755、非致命 EEXIST .ko 拓扑、USB ACM 窗口与 switch_root" class="vp-diagram-light" />
  <img src="/porting/ch02-stage1-boot-timeline-zh-dark.svg" alt="Stage-1 早期引导全时序图：涵盖 Bootloader、devfs 0755、非致命 EEXIST .ko 拓扑、USB ACM 窗口与 switch_root" class="vp-diagram-dark" />
</div>

## 3. 输入与输出契约

| 产物或节点 | 方向 | 精确路径或偏移 | 契约约束 |
| :--- | :--- | :--- | :--- |
| 一次性引导控制块 | 读写 | `misc+0x1000..0x103F` | `djbc_block_t`、IEEE CRC32 |
| `pstore` 崩溃环 | 读取（次启） | `/sys/fs/pstore/console-ramoops*` | DTBO `reserved-memory` |
| 早期 USB 串口 | 输出（实时） | 宿主 `/dev/ttyACM0`（`configfs`） | `28 s` 等待 / `29.5 s` 硬顶 |
| 板级 Stage-1 钩子 | 输入（仓库） | `common/stage1-hook/`（[模板][tpl-bsp]） | `umask`、`ro,norecovery`、WDT |
| Stage-1 引导镜像 | 输出（宿主） | `init_boot_b.img`、`vendor_boot_b.img` | 必带显式 `_b` 槽后缀 |
| 二阶段交棒入口 | 运行时 | `switch_root /usr /bin/init` | 传入 `--second-stage` |

## 4. 可复现实施步骤

### 步骤 1：配置 DTBO `ramoops` 与板级 Stage-1 钩子

1. 在 `<vendor>-<soc>-kernel` 中复制 [`overlays/example-device.dtsi.example`][dtsi-ex] 为 `overlays/<vendor>-<codename>.dtsi`，将 `reg = <...>` 替换为板级核准的闲置物理 DRAM 区间并将 `status` 改为 `"okay"`，经 [`PaeoniaOS/gki-sdk`][gki-sdk] 编译与比对：
   ```bash
   dtc -@ -I dts -O dtb -o "$BUILD_DIR/board-overlay.dtbo" "overlays/<vendor>-<codename>.dtsi"
   gki-mkdtboimg create "$BUILD_DIR/dtbo.img" "$BUILD_DIR/board-overlay.dtbo"
   gki-fdtdiff "$STOCK_DTBO" "$BUILD_DIR/dtbo.img"
   ```
2. 在 `<vendor>-<soc>-bsp` 中按 [`stage1_board_hook.h`][s1-hook] 契约更新 `common/stage1-hook/stage1_board_hook.c`，填齐安全 `early_umask`、`wdt_keepalive_sec`（`1..120 s`）及受保护的 `ro,norecovery` 分区表。

### 步骤 2：安全解包与重打包 `init_boot` / `vendor_boot` v4

在仓外 `$PAEONIA_WORK_DIR` 中解包原厂 `vendor_boot` v4，以 `S_IFDIR` 语义核验目录项并重建标准 `newc` 归档，确保保留 `dtb` 与 `bootconfig`：

```bash
# 在仓外 $PAEONIA_WORK_DIR 解包原厂 vendor_boot v4
unpack_bootimg --boot_img "$PAEONIA_WORK_DIR/stock/vendor_boot_a.img" \
  --out "$PAEONIA_WORK_DIR/unpack/vendor_boot"

# 按确定性排序重建 4 字节对齐 newc(cpio) 归档（禁止手工篡改原始归档头）
(cd "$PAEONIA_WORK_DIR/stage1_rootfs" && find . | LC_ALL=C sort | cpio -o -H newc) \
  | lz4 -l -12 > "$PAEONIA_WORK_DIR/out/init_boot_ramdisk.lz4"
```

刷机前逐项比对原厂与重打包 ramdisk 解析后的条目列表、权限位与符号链接。

### 步骤 3：显式槽位刷写非活动槽并捕获早期日志

向非活动 `_b` 槽刷写小分区时必须显式附加槽位后缀（尤其在 `fastbootd` 下遗漏后缀会误刷当前活动槽），随后按 `NR-10` 重启至 Bootloader 并立即在主机挂接 USB ACM 监听：

```bash
# 必须显式指定目标槽位后缀（_b）
fastboot flash boot_b "$PAEONIA_WORK_DIR/out/boot.img"
fastboot flash init_boot_b "$PAEONIA_WORK_DIR/out/init_boot.img"
fastboot flash vendor_boot_b "$PAEONIA_WORK_DIR/out/vendor_boot.img"
fastboot flash dtbo_b "$PAEONIA_WORK_DIR/out/dtbo.img"
fastboot --disable-verity --disable-verification flash vbmeta_b "$PAEONIA_WORK_DIR/out/vbmeta.img"

fastboot reboot bootloader
fastboot getvar product
fastboot getvar product
fastboot set_active b
fastboot reboot bootloader
fastboot reboot
```

在 Linux 主机端实时采集 Stage-1 USB ACM 日志并落盘至 NVMe：

```bash
# 监听 /dev/ttyACM0 并将 Stage-1 里程碑日志落盘
stty -F /dev/ttyACM0 115200 raw -echo
cat /dev/ttyACM0 | tee "$PAEONIA_WORK_DIR/logs/stage1-acm.log"
```

若设备在 USB ACM 枚举前卡死，切回原厂 `_a` 槽读取二级 `/sys/fs/pstore/console-ramoops*` 与一级 `misc+0x1000` 面包屑，即可精确锁定失败阶段。

## 5. 客观验收与反伪通过标准

执行宿主契约单测并在目标设备核验全部 Stage-1 运行期不变量：

```bash
# 1. 运行 template-bsp 的 stage1_board_hook 宿主 C11 单测（umask / 保护区 / WDT / 面包屑）
make -C common CC=gcc AR=ar \
  CFLAGS="-std=c11 -O2 -g -Wall -Wextra -Werror -Wpedantic" test

# 2. 在设备端或 USB ACM 控制台核验权限、映射与连续运行时长
stat -c '%a %n' /dev /dev/unix/socket /dev/dri /dev/input
dmsetup ls 2>/dev/null || ls -l /dev/block/mapper/
cat /proc/uptime
```

Stage 1B 通过必须同时满足四项客观判据：

1. `make -C common test` 退出码为 `0` 且 `0` 失败。
2. 主机 USB ACM 在 `28 s` / `29.5 s` UDC 预算内收到完整 Stage-1 里程碑回显（`devfs`、`early_modules`、`dm-linear`、`switch_root`）。
3. `/dev`、`/dev/unix/socket`、`/dev/dri` 与 `/dev/input` 权限严格等于 `755`。
4. `dm-linear` 完成 `super` 映射并移交 `/bin/init`，连续运行时间超过板级硬件看门狗周期且无异常复位。

::: warning 严禁视为 Stage 1B 通过的伪验证情形
- 短暂进入 `/bin/init` 后被硬件看门狗定时复位一律不算通过，必须连续稳定运行超过完整看门狗周期。
- 仅在易失内存看到临时打印、未实测验证一级（`misc+0x1000`）或二级（`pstore`）复位后回读能力的，不得视作无串口观测就绪。
:::

## 6. 高频故障与负结果映射

| 故障现象 | 日志或命令特征 | 根因定位 | 恢复与处理 |
| :--- | :--- | :--- | :--- |
| 非 root 服务 `EACCES` | `samgr`/`hilog` `Permission denied` | `umask(0077)` 致 `/dev` `0700` | 强制 `0755`（[`NR-05`][nr]） |
| 运行数分钟后硬复位 | 无崩溃日志突然重启 | `.ko` 遇 `EEXIST` 中止漏载 WDT | 放行 `EEXIST`（[`NR-06`][nr]） |
| 刷机后改动未生效 | `fastbootd` 刷后仍旧镜像 | `vendor_boot`/`init_boot` 忘带槽 | 显式传 `vendor_boot_b` |
| 内核解包 ramdisk 失败 | `bad name at <offset>` | 手改 `newc` 未重算 `c_namesize` | 改用 `cpio -H newc` 重建 |
| Stage-1 挂载即崩溃 | `CHECKCALL(mount)` 报 `EBUSY` | 沿用 AOSP 重复挂载断言 | 改用 `stage1_prepare_early_devfs` |

## 7. 跨芯片差异与开源合规边界

### 跨芯片平台 Stage 1B 早期引导差异

| 芯片平台 | 引导镜像分工 | Stage 1B 核心护栏 |
| :--- | :--- | :--- |
| XRING O1 | `boot` + `init_boot` + `vendor_boot` v4 | `dw_wdt` 喂狗模块、避开 `xhee` 的 `ramoops` 区间 |
| 高通 Snapdragon | `boot` + `init_boot` + `vendor_boot` v4 | 高通 UDC 设备名、ABL `bootconfig` 透传 |
| 联发科 Dimensity/TV | `boot` + `init_boot` + `vendor_boot` v4 | MTK 看门狗保活、`vbmeta` 链式校验标志 |
| 华为麒麟 HiSilicon | 原生 HMOS 引导布局 | 保持原厂 Stage-1 或仅挂最小覆盖层钩子 |

### 合规边界与下一章

- **公开仓零闭源红线（`NR-09`）**：解包后的原厂 `vendor_boot` 目录、闭源 `.ko` 与采集日志必须严格保留在仓外 `$PAEONIA_WORK_DIR`，严禁提交至 Git。
- **许可证物理隔离（`NR-02`）**：`stage1-hook`（`Apache-2.0`）归口 `<vendor>-<soc>-bsp`，DTBO `.dtsi` 覆盖文件（`GPL-2.0-only`）归口 `<vendor>-<soc>-kernel`。
- **下一章**：继续推进 Stage 2A（`Ch.03` 规划路由 `/zh/porting/storage-and-first-boot`，将于手册下一站上线；期间可先参阅 [存储布局与 super 分区](/zh/guide/storage-and-partitions) 与 [MS_BIND 热挂载调试](/zh/guide/hotbind-iteration)）。

[core-repo]: https://github.com/PaeoniaOS/core
[tpl-bsp]: https://github.com/PaeoniaOS-Devices/template-bsp
[tpl-kern]: https://github.com/PaeoniaOS-Devices/template-kernel
[gki-sdk]: https://github.com/PaeoniaOS/gki-sdk
[dtsi-ex]: https://github.com/PaeoniaOS-Devices/template-kernel/blob/main/overlays/example-device.dtsi.example
[s1-router]: https://github.com/PaeoniaOS/core/blob/main/early-bringup/stage1-init/src/stage1_router.h
[s1-hook]: https://github.com/PaeoniaOS-Devices/template-bsp/blob/main/common/stage1-hook/stage1_board_hook.h
[nr]: /zh/reference/negative-results
