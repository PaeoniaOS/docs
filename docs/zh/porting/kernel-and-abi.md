---
title: "Ch.01：内核移植、GKI/KMI 锁死与 OHOS 内核子系统"
description: Stage 1A 规范：阐明 Android GKI 6.x KMI 零漂移硬约束、gki-sdk 离线二进制门禁、PaeoniaOS/ohos-kernel-drivers 六大驱动接入及 Kbuild 并发护栏。
---

# Ch.01：内核移植、GKI/KMI 锁死与 OHOS 内核子系统

本章定义跨内核硬件移植的 Stage 1A 底层基石规范，涵盖 Android GKI 6.x KMI 零漂移物理约束、[`PaeoniaOS/ohos-kernel-drivers`][ohos-drv] 跨芯片驱动子系统接入、多 LTS Kconfig 片段合并与 Kbuild 安全护栏。属于 [Ch.00](/zh/porting/recon-and-baseline) 类型 2 的原生 HarmonyOS 轻量覆盖机型，可选跳过完整 GKI 内核重建，仅按需引入 `ion-compat/` 或最小内核补丁。

## 1. 元数据与阶段规格

::: info Stage 1A 规格声明
- **适用阶段**：`Stage 1A`（内核 ABI 锁死、OHOS 内核子系统接入与树外模块门禁）。
- **适用对象**：类型 1 非华为 Android GKI 6.x 跨内核移植（强制全路径）；类型 2 原生 HMOS 轻量覆盖机型（按需引入 `ion-compat` 或最小补丁）。
- **前置条件**：完成 [Ch.00：路线选型与防砖基线](/zh/porting/recon-and-baseline)、实例化 `<vendor>-<soc>-kernel`（`GPL-2.0-only`）并核对 [跨仓 ABI 契约](/zh/reference/contracts)。
- **必交付产物**：通过 KMI 锁定的内核 `Image`、验证通过的树外 `.ko` 模块、LTS Kconfig 合并清单及 [`PaeoniaOS/gki-sdk`][gki-sdk] 门禁日志。
- **客观验收命令**：`gki-abi-gate`、`gki-kmi-check`、`gki-kcfi-ko-gate`、`gki-btf-diff`、`gki-module-inventory`、宿主 C UAPI（Normal + ASan/UBSan）与实机 `dmesg` 零 CRC 失配。
:::

## 2. 架构机理与双主题原理图

### GKI 6.x KMI 零漂移物理约束

Android GKI 6.x 零售设备在 `vendor_dlkm` 与 `vendor_boot` 中携带数十至数百个原厂闭源 `.ko` 模块，覆盖显示 DPU、UFS 主控、无线通信、热控与硬件看门狗。若自编内核导致导出符号 CRC（`__versions` / `__version_ext_*`）漂移或核心结构体布局变化，内核模块加载器将以 `-ENOEXEC` 或 `-EINVAL` 拒绝加载原厂驱动，直接引发存储不可见、黑屏或看门狗复位。

锚定 [跨仓 ABI 契约第 5 节](/zh/reference/contracts)，所有 GKI 6.x 内核与树外模块构建必须在宿主机经 [`PaeoniaOS/gki-sdk`][gki-sdk] 强制拦截四条二进制铁律：

1. **符号 CRC 零漂移**：`gendwarfksyms` / `modversions` 生成的 `__versions` 与 `__version_ext_*` 校验值必须与原厂 GKI 基线完全一致（`gki-abi-gate`、`gki-kmi-check`）。
2. **`.this_module` 精确尺寸**：Linux 6.18 GKI 下 `.gnu.linkonce.this_module` 必须严格等于 `0x680` 字节（`gki-kcfi-ko-gate`）。
3. **零 ARM64 GOT 重定位与弱未定义符号**：树外 ARM64 `.ko` 禁止含 GOT 重定位（类型 `307..314`，含 `311`/`312`）与 `STB_WEAK + SHN_UNDEF` 符号（`gki-kcfi-ko-gate`、`NR-06`）。
4. **KCFI / PAC / BTI 与 BTF 结构对齐**：间接调用类型哈希与核心结构体 BTF 布局必须与目标内核匹配（`gki-btf-diff`、`gki-module-inventory`）。

表面无害的 Kconfig 开关（如改变 `task_struct`、`mm_struct` 或 `cgroup` 布局的 `CONFIG_CGROUP_PIDS` 与调试选项）会静默破坏数百个原厂 `.ko` 的符号 CRC。禁止仅凭「能编出 `Image`」判定兼容，必须先通过离线 `gki-sdk` 门禁。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch01-gki-kmi-boundary-zh-light.svg" alt="GKI 6.x KMI 零漂移符号墙：隔离自编核心内核、原厂闭源 vendor_dlkm 与树外 OHOS 驱动模块" class="vp-diagram-light" />
  <img src="/porting/ch01-gki-kmi-boundary-zh-dark.svg" alt="GKI 6.x KMI 零漂移符号墙：隔离自编核心内核、原厂闭源 vendor_dlkm 与树外 OHOS 驱动模块" class="vp-diagram-dark" />
</div>

### 跨芯片 OHOS/HMOS 内核子系统接入（`ohos-kernel-drivers`）

为避免侵入破坏原厂闭源驱动 ABI 或按芯片重复拷贝驱动源码，移植者应当优先复用 [`PaeoniaOS/ohos-kernel-drivers`][ohos-drv]（`GPL-2.0-only`）中的树外 `.ko` 与最小主树导出钩子。用户态服务（`Apache-2.0`）仅经标准 Linux UAPI（`Linux-syscall-note`）跨界调用：

- **`accesstokenid/`**：编译 `ohos_access_tokenid.ko`，实现 `/dev/access_token_id` 红黑树权限令牌存储与可插拔 `ohos_access_tokenid_task_ops` 回调。
- **`hmos-ipc/`**：提供已实证的 HMOS Binder 扩展 UAPI（`hmos_binder_ext.h`、`hmos_ipc_uapi.h`）、带类型 CFI 回调表契约（`hmos_ipc_api_v2.h`）及 `/dev/binder_info` 辅助接口（严格仅保留实证 UAPI，不杜撰未验证 ioctl）。
- **`ashmem/`**：提供 GKI 6.x `ashmem_uapi.h`、便携校验辅函数，以及面向 Linux 6.18+ Rust ashmem 的可选补丁 `ashmem_post_mmap_set_name.patch`（`CONFIG_OHOS_ASHMEM_POST_MMAP_SET_NAME`）。
- **`ion-compat/`**：编译 `ion_compat.ko`，在缺失 `CONFIG_ION` 的内核上为遗留显示与媒体栈提供 `/dev/ion` 至 Linux DMA-BUF 堆的兼容桥接。
- **`code-decrypt/`**：编译 `hmos_code_decrypt.ko`，实现 4 KiB 页边界 XTS 透明 `mmap` 代码解密框架，配合最小主树 VFS/mm 钩子 `hmos_code_decrypt_hook.patch` 挂接。
- **`xpm-codesign/`**：编译 `ohos_xpm_codesign.ko`，提供 `/dev/xpm` 与 `/dev/code_sign` 策略钩子及 DER X.509 / PKCS#7 解析器。
- **`configs/{5.10,6.6,6.12,6.18}/`**：提供 17 份供 `merge_config.sh` 使用的分 LTS 片段（`ohos-common.config`、`hmos-ipc.config`、`hmos-xpm.config`、`hmfs-compat.config` 与 `6.18/container-compat.config`），涵盖 HMFS/F2FS 兼容开关与 15 类 HMOS SELinux 策略支撑。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch01-ohos-kernel-subsystems-zh-light.svg" alt="OHOS 用户态核心服务经 Linux UAPI 许可防火墙进入 ohos-kernel-drivers 六大驱动与 LTS 配置片段的调用路径" class="vp-diagram-light" />
  <img src="/porting/ch01-ohos-kernel-subsystems-zh-dark.svg" alt="OHOS 用户态核心服务经 Linux UAPI 许可防火墙进入 ohos-kernel-drivers 六大驱动与 LTS 配置片段的调用路径" class="vp-diagram-dark" />
</div>

### Kbuild 编译与并发内存安全护栏

`<vendor>-<soc>-kernel` 与 `ohos-kernel-drivers` 下的树外驱动必须严守四条编译与并发护栏：

1. **禁止复合模块自引用**：复合模块 `<mod>.o` 禁止将自身 `<mod>.o` 列入 `<mod>-y`，否则触发 Kbuild 递归链接失败。
2. **严守 RCU 宽限期**：使用 `hlist_del_rcu` 摘除节点后，在 `synchronize_rcu()` 或 `call_rcu()` 宽限期满前禁止复用 `hnode` 链域。
3. **`scripts/config --file` 传绝对路径**：调用 `scripts/config --file` 时必须传绝对路径，避免 `O=` 树外构建时写偏 `.config`。
4. **显式版本宏守卫**：跨 LTS 版本的内核 API 差异必须用 `LINUX_VERSION_CODE` 显式隔离，包括 `< 6.6`（`inode_get_ctime` 与 `inode->i_ctime`）、`< 6.11`（`proc_handler` 的 `const struct ctl_table *`）及 `< 6.13`（`MODULE_IMPORT_NS(DMA_BUF)` 字符串化语法）。

## 3. 输入与输出契约

| 产物或节点 | 方向 | 精确路径或工具 | 契约约束 |
| :--- | :--- | :--- | :--- |
| 原厂 GKI 基线 | 输入（只读） | 原厂 `vmlinux` / `vendor_dlkm/` | KMI CRC 与 BTF 基线 |
| LTS 配置片段 | 输入 | `ohos-kernel-drivers/configs/` | 17 份片段（`5.10`..`6.18`） |
| 板级内核片段 | 输入 | `configs/6.18/soc-hmos-fragment.config` | 必过 `gki-sdk` 校验 |
| 共享 OHOS 模块 | 输出 | `ohos_access_tokenid.ko` 等 | `GPL-2.0-only`、零 GOT |
| 板级探针模块 | 输出 | `kmod/board_bringup_probe.ko` | 双模 `Kbuild` 与宿主单测 |
| 内核 UAPI 节点 | 运行时 | `/dev/{access_token_id,xpm,code_sign}` | `Linux-syscall-note` |

## 4. 可复现实施步骤

### 步骤 1：安全合并分版本 LTS Kconfig 片段

在工作区并行备齐目标 `<vendor>-<soc>-kernel`、[`PaeoniaOS/ohos-kernel-drivers`][ohos-drv] 与 [`PaeoniaOS/gki-sdk`][gki-sdk]，通过 `scripts/kconfig/merge_config.sh` 合并对应 LTS 片段，并用绝对路径微调：

```bash
# 在已准备好的 Linux 内核源码根目录执行（以 6.18 LTS 为例）
scripts/kconfig/merge_config.sh -m -O "$KOUT" \
  arch/arm64/configs/gki_defconfig \
  "$OHOS_DRV_DIR/configs/6.18/ohos-common.config" \
  "$OHOS_DRV_DIR/configs/6.18/hmos-ipc.config" \
  "$OHOS_DRV_DIR/configs/6.18/hmos-xpm.config" \
  "$OHOS_DRV_DIR/configs/6.18/hmfs-compat.config" \
  "$SOC_KERNEL_DIR/configs/6.18/soc-hmos-fragment.config"

# scripts/config --file 必须传入绝对路径
scripts/config --file "$KOUT/.config" --disable MODULE_FORCE_LOAD
```

### 步骤 2：打入最小主树钩子并编译树外模块

按需打入最小主树补丁（如 `code-decrypt/hmos_code_decrypt_hook.patch` 或可选 `ashmem/ashmem_post_mmap_set_name.patch`），用目标 Clang/LLD GKI 工具链编出 `Image` 与 `Module.symvers`，随后基于同一 `$KOUT` 编出树外 `.ko`：

```bash
# 满核编译 GKI 内核 Image 与 Module.symvers
make -j"$(nproc)" O="$KOUT" ARCH=arm64 LLVM=1 LLVM_IAS=1 Image modules

# 基于同一 $KOUT 编译跨芯片共享树外模块
for mod_dir in accesstokenid ion-compat xpm-codesign code-decrypt; do
  make -j"$(nproc)" -C "$KOUT" M="$OHOS_DRV_DIR/$mod_dir" ARCH=arm64 LLVM=1 LLVM_IAS=1 modules
done
```

### 步骤 3：执行离线 `gki-sdk` 二进制与 KMI 全套门禁

打包 `boot.img` 或 `vendor_boot.img` 前，必须以原厂基线对照全部自编产物跑通 [`PaeoniaOS/gki-sdk`][gki-sdk] 五项门禁：

```bash
gki-abi-gate --baseline "$STOCK_SYMVERS" --candidate "$KOUT/Module.symvers"
gki-kmi-check --whitelist "$SOC_KERNEL_DIR/configs/6.18/ksym-whitelist.example" \
  --symvers "$KOUT/Module.symvers"
gki-kcfi-ko-gate --expect-this-module-size 0x680 "$OHOS_DRV_DIR"/*/*.ko "$STOCK_DLKM_DIR"/*.ko
gki-btf-diff --baseline "$STOCK_VMLINUX" --candidate "$KOUT/vmlinux"
gki-module-inventory --modules-dir "$STAGED_MODULES_DIR" --check-acyclic
```

## 5. 客观验收与反伪通过标准

依次执行宿主 C UAPI 测试（含 Normal 与 ASan/UBSan）、独立头 `-fsyntax-only` 完整性测试，并在实机核验启动内核日志：

```bash
# 1. 在 PaeoniaOS/ohos-kernel-drivers 运行宿主 C UAPI 测试（Normal + ASan/UBSan）
gcc -Wall -Wextra -Werror -std=gnu11 -O2 -I. tests/test_uapi_host.c -o "$BUILD_DIR/test_uapi_host"
"$BUILD_DIR/test_uapi_host"
gcc -Wall -Wextra -Werror -std=gnu11 -O1 -g -fsanitize=address,undefined -I. \
  tests/test_uapi_host.c -o "$BUILD_DIR/test_uapi_asan"
"$BUILD_DIR/test_uapi_asan"

# 2. 运行仓库完整性、Kbuild 守卫与独立头 -fsyntax-only 套件
PYTHONDONTWRITEBYTECODE=1 python3 -O -B -m unittest discover -s tests -p "test_*.py" -v

# 3. 实机启动后核验 dmesg 零 symbol CRC 失配与零非预期 taint
dmesg | grep -iE "disagrees about version|symbol.*mismatch|ENOEXEC|taint" || true
cat /proc/sys/kernel/tainted
```

::: warning 严禁视为 Stage 1A 通过的伪验证情形
- 仅凭 `uname -r` 版本字符串一致或 `Image` 编译通过，一律不得视作模块 ABI 兼容；必须全量通过 `gki-sdk` CRC、`.this_module`、ARM64 GOT 与 BTF 校验（退出码 `0`）。
- 将通用 `CONFIG_SCSI_UFSHCD=y` 编入内核不等于内建了 SoC 专属 UFS 主控驱动；必须核实芯片专属 UFS 主控 `.ko` 仍随 `vendor_boot` 加载。
:::

## 6. 高频故障与负结果映射

| 故障现象 | 日志或命令特征 | 根因定位 | 恢复与处理 |
| :--- | :--- | :--- | :--- |
| `.ko` 加载被拒 | `-ENOEXEC` 或重定位报错 | 含 GOT `311`/`312` 或非 `0x680` | 过 `gki-kcfi-ko-gate`（[`NR-06`][nr]） |
| 原厂模块大面积失败 | `disagrees about version` | Kconfig 改动致符号 CRC 漂移 | 用 `gki-abi-gate` 定位差异项 |
| 卫生门禁拦截 PR | `*-bsp` 现 `GPL-2.0` 源码 | 内核文件混入 `Apache-2.0` 仓 | 隔离至 `*-kernel`（[`NR-02`][nr]） |
| 找不到 UFS 块设备 | 无 `/dev/block/sda*` | 漏打 SoC 专属 UFS 主控 `.ko` | 保留主控 `.ko` 于 `vendor_boot` |
| Kbuild 递归报错 | `<mod>.o` 循环依赖 | `<mod>.o` 自引用入 `<mod>-y` | 重命名主编译单元对象名 |

## 7. 跨芯片差异与开源合规边界

### 跨芯片平台 Stage 1A 内核差异

| 芯片平台 | 内核路线 | Stage 1A 核心适配点 |
| :--- | :--- | :--- |
| XRING O1 | GKI 6.18（`.this_module=0x680`） | 严格 KMI 锁死、`ohos-kernel-drivers`、HMFS |
| 高通 Snapdragon | GKI 6.x（SM8xxx / SDM） | KMI CRC 锁死、保留高通 UFS/PCIe `.ko` |
| 联发科 Dimensity/TV | GKI 6.x（Dimensity / TV） | 看门狗与 UFS `.ko`、DTBO 覆盖、KMI 锁死 |
| 华为麒麟 HiSilicon | 原生 HMOS 内核 | 可跳过完整 GKI 重建、按需引入 `ion-compat` |

### 合规边界与下一章

- **许可证防火墙（`NR-02`）**：全部内核树、补丁、`.config` 片段与 `.ko` 源码必须归口 `GPL-2.0-only` 仓（`PaeoniaOS/ohos-kernel-drivers`、`PaeoniaOS-Devices/<vendor>-<soc>-kernel`），严禁拷贝或静态链接进 `Apache-2.0` 用户态 BSP 仓。
- **门禁边界透明（`NR-08`）**：`PaeoniaOS/ohos-kernel-drivers` 的 CI 负责宿主 C UAPI、独立头语法与仓库完整性验真；目标板整核编译与 KMI 锁定必须在本地结合 [`PaeoniaOS/gki-sdk`][gki-sdk] 完成。
- **下一章**：进入 [Ch.02：无串口可观测性与 Stage-1 早期引导](/zh/porting/early-bringup-stage1)。

[ohos-drv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[gki-sdk]: https://github.com/PaeoniaOS/gki-sdk
[nr]: /zh/reference/negative-results
