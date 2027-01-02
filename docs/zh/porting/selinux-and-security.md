---
title: "Ch.07：SELinux 首启 Enforcing 与安全合规闭环"
description: Stage 4A 规范：涵盖两阶段 Permissive 至 Day-0 Enforcing=1 演进、libload_policy.z.so 切态、nodontaudit 隐式拒绝审计、secilc35 禁 -N 与零 neverallow 门禁、parameter_contexts 与 /data xattr 闭环及 HAP v3.2 xpm 与 HUKS TEE Fail-Closed 边界。
---

# Ch.07：SELinux 首启 Enforcing 与安全合规闭环

本章定义 Stage 4A 工程规范：彻底终结长期停留在 `Permissive` 模式的半成品移植，实现 **Day-0 `Enforcing=1`**、零 `neverallow`、`parameter_contexts` 与 `/data` `xattr` 全闭环、HAP v3.2 4K 页对齐代码签名校验及诚实的 `Fail-Closed` 硬件安全边界。

## 1. 元数据与阶段规格

::: info Stage 4A 规格声明
- **适用阶段**：`Stage 4A`（Day-0 SELinux `Enforcing=1`、代码签名校验与 `Fail-Closed` 硬件安全闭环）。
- **适用对象**：全部由 Stage 3 进入 Stage 4 准入阶段的类型 1 Android GKI 6.x 跨内核移植机型与类型 2 原生覆盖机型。
- **前置条件**：完成 [Ch.00](/zh/porting/recon-and-baseline) 至 [Ch.06](/zh/porting/userspace-params)，含 Ch.01 `ohos-kernel-drivers`（`xpm-codesign`/`code-decrypt`）、Ch.03 EROFS `xattr` 门禁 `X1..X4` 与 Ch.06 板级 `.para` 键定义。
- **必交付产物**：严格编译通过的 CIL 策略（`secilc35` 禁 `-N`、零 `neverallow`）、完整 `parameter_contexts`、干净 `/data` `xattr` 标签、`nodontaudit` 审计记录、首启 `Enforcing=1` 冷启、4 KiB 对齐 HAP v3.2 验签与 `HUKS`/TEE `Fail-Closed` 实证。
- **客观验收命令**：不带 `-N` 的 `secilc35` 退出码 `0`、`paeonia-builder validate-device` 核验 `selinux.zero_neverallow == true`、`hdc shell getenforce` 精确输出 `Enforcing`、`dmesg`/`hilog` 零新增阻塞 `avc: denied`、`ls -Z /data/...` 关键目录零 `unlabeled`。
:::

## 2. 架构机理与双主题原理图

### 两阶段 `Permissive -> Day-0 Enforcing=1` 推进法

严禁把 SELinux 留到全部子系统完工的最后一天才开启，也严禁在早期通过追加宽泛的 `allow * *:* *` 规则蒙混过关。PaeoniaOS 采用两阶段收敛法（锚定 [安全模型、SELinux 与待机](/zh/reference/concepts/security-and-power)）：

1. **阶段一（Bring-up 采样期，仅限受控研发镜像）**：在策略域骨架尚未就绪前临时采集 AVC 拒绝日志并按最小权限收敛规则。策略补域必须严格区分三要素：**类型与属性定义（type/attribute）**、**切域与目标客体 `allow`**、**PID1 初始域切换**。两项底层机制必须牢记：HarmonyOS `init` 的 `Enforcing` 切换位于共享库 `libload_policy.z.so` 而非 `/system/bin/init` 主二进制内；部分 GKI 内核不认旧式 `selinux=0` 启动参数，须以策略编译与内核 `lsm=` 机制统一管理。
2. **阶段二（Day-0 `Enforcing=1` 封锁期，Stage 4 准入硬闸）**：正式锁定 `Enforcing=1` 前必须执行一次 **`nodontaudit` 隐式拒绝审计**，排查被 `dontaudit` 规则静默掩盖的功能退化；随后在 `Enforcing=1` 下完成冷启至桌面与核心外设全量验收。

### 策略编译与标签三大不可妥协硬门禁

- **硬门禁 1：严格 `secilc35` 编译（严禁 `-N`）**：禁止传入 `-N` 或任何跳过 `neverallow` 检查的参数。`device.yaml` 强制 `selinux.zero_neverallow: true` 常量（见 [跨仓契约第 1 节](/zh/reference/contracts)），由 `paeonia-builder validate-device` 与 CI 自动拦截。
- **硬门禁 2：`parameter_contexts` 完整性**：在 [Ch.06](/zh/porting/userspace-params) 新增或覆写的板级 `.para` 键必须在 `parameter_contexts` 中显式标注最小权限域；缺失标签会导致 `Permissive` 正常、切入 `Enforcing=1` 后服务读写属性被静默拒绝。
- **硬门禁 3：文件系统 `xattr` 全闭环（EROFS + `/data`）**：不仅只读 EROFS 系统镜像须过 [Ch.03](/zh/porting/storage-and-first-boot) 的 `xattr` 门禁 `X1..X4`，可写 `/data` 分区在首启创建目录与 `restorecon` 阶段也必须保证 `security.selinux` 标签闭环，严禁出现 `unlabeled` 客体。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch07-selinux-enforcing-pipeline-zh-light.svg" alt="SELinux 两阶段推进与 Day-0 Enforcing=1 闭环管线：CIL 策略经禁 -N 的 secilc35、parameter_contexts 与 EROFS 及 /data xattr 闭环、libload_policy.z.so 加载与 nodontaudit 审计" class="vp-diagram-light" />
  <img src="/porting/ch07-selinux-enforcing-pipeline-zh-dark.svg" alt="SELinux 两阶段推进与 Day-0 Enforcing=1 闭环管线：CIL 策略经禁 -N 的 secilc35、parameter_contexts 与 EROFS 及 /data xattr 闭环、libload_policy.z.so 加载与 nodontaudit 审计" class="vp-diagram-dark" />
</div>

### 代码签名（HAP v3.2 / `xpm`）与 TEE / `HUKS` `Fail-Closed` 诚实边界

应用安装执行验签与硬件安全密钥存储属于物理分离的两条链路，排错与实现中严禁混淆：

- **左轨：HAP v3.2 代码签名与 4K 页对齐（`bms` + `xpm-codesign`）**：自编或重签系统/测试 HAP 必须满足 HAP v3.2 签名结构与 **4 KiB 页对齐**，并与 `bms`（包管理服务）及 [Ch.01](/zh/porting/kernel-and-abi) [`PaeoniaOS/ohos-kernel-drivers`][ohos-drv] 的 `xpm-codesign` / `code-decrypt` 校验链路对齐。HAP 验签走 `bms`/`xpm`，绝不经过 `HUKS`。
- **右轨：TEE / `HUKS` `Fail-Closed` 铁律**：当硬件可信执行环境（如原厂 iTrustee）在非原生芯片上物理不可用或不互通时，**能力查询期**与**执行期**双端必须明确返回不可用错误码（`Fail-Closed`），严禁静默降级为明文存储或向调用方谎称具备硬件级安全背书。
- **官方公开分支安全底线**：官方分支完整保留 ARM64 `KCFI`、`PAC/BTI` 与 `PAN`，严禁合入内核提权框架、挂载隐藏或 EL2 虚拟化绕过补丁。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch07-codesign-tee-boundary-zh-light.svg" alt="代码签名（4K 对齐 HAP v3.2 经 bms 与 xpm-codesign 校验）与硬件 TEE/HUKS Fail-Closed 边界物理分离对照图" class="vp-diagram-light" />
  <img src="/porting/ch07-codesign-tee-boundary-zh-dark.svg" alt="代码签名（4K 对齐 HAP v3.2 经 bms 与 xpm-codesign 校验）与硬件 TEE/HUKS Fail-Closed 边界物理分离对照图" class="vp-diagram-dark" />
</div>

## 3. 输入与输出契约

| 产物或节点 | 方向 | 精确路径或工具 | 契约约束 |
| :--- | :--- | :--- | :--- |
| CIL 策略源码 | 输入 | `<soc>-bsp` SELinux `.cil` | 类型、`allow`、PID1 分离 |
| 策略编译器 | 工具（宿主） | `secilc35`（禁 `-N`） | 退出 `0`，零 `neverallow` |
| 参数上下文 | 输入 | `parameter_contexts` | 覆盖 Ch.06 新增板级 `.para` |
| 策略加载库 | 运行时 | `libload_policy.z.so` | 执行 HMOS Enforcing 切换 |
| 代码签名节点 | 运行时 | `/dev/xpm`、`/dev/code_sign` | HAP v3.2 + 4 KiB 页对齐 |
| 设备清单锁 | 输入 | `profiles/<dev>/device.yaml` | `selinux.zero_neverallow: true` |

## 4. 可复现实施步骤

### 步骤 1：禁 `-N` 严格编译 CIL 并执行 `nodontaudit` 审计

在宿主机运行严格 CIL 编译，收敛尾声执行一次 `nodontaudit` 构建暴露被掩盖的拒绝项，并核验 `device.yaml`：

```bash
# 1. 严格生产策略编译（严禁传入 -N）
secilc35 -M true -G -c 30 -o policy.31 plat_sepolicy.cil board_delta.cil

# 2. 切入 Stage 4A 前的一次性 nodontaudit 审计构建
secilc35 -M true -G -D -c 30 -o policy.nodontaudit.31 plat_sepolicy.cil board_delta.cil

# 3. 核验 device.yaml 中 selinux.zero_neverallow 保持为 true
paeonia-builder validate-device profiles/<vendor>/<codename>/device.yaml
```

### 步骤 2：闭合 `parameter_contexts` 与 `/data` `xattr` 标签

1. 对照 [Ch.06](/zh/porting/userspace-params) 引入的全部板级 `.para` 前缀，逐条补齐 `parameter_contexts` 最小权限域绑定。
2. 确认只读 EROFS 已通过 `X1..X4`（[Ch.03](/zh/porting/storage-and-first-boot)），并在设备首启与 `restorecon` 后清零 `/data` 关键目录中的 `unlabeled` 对象。

### 步骤 3：核验 4 KiB 对齐 HAP v3.2 与 `HUKS` `Fail-Closed`

1. 按 HAP v3.2 与 4 KiB 页对齐签名测试 HAP，在 `Enforcing=1` 下通过 `hdc install` 安装运行，验证 `bms` 与 `xpm-codesign` 链路通畅。
2. 在缺少互通硬件 TEE 的非原生芯片上，分别调用 `HUKS` 与生物识别能力查询及执行接口，确认双端返回明确 `Fail-Closed` 错误码。

## 5. 客观验收与反伪通过标准

执行宿主策略门禁与设备干净冷启后的 `Enforcing=1` 实证检查：

```bash
# 1. 宿主严格编译与清单门禁
secilc35 -M true -G -c 30 -o /dev/null plat_sepolicy.cil board_delta.cil
paeonia-builder validate-device profiles/<vendor>/<codename>/device.yaml

# 2. 设备侧核验 Day-0 Enforcing=1、零阻塞 AVC 与 /data xattr
hdc shell getenforce
hdc shell 'dmesg | grep "avc:  denied" | head -n 40'
hdc shell 'ls -Z /data /data/service/el1 /data/app | grep unlabeled || echo ZERO_UNLABELED'
```

Stage 4A 验收必须同时满足四项客观判据：

1. 不带 `-N` 的 `secilc35` 退出码 `0` 且 `neverallow` 零违规，`validate-device` 核验 `selinux.zero_neverallow == true`。
2. 无人干预冷启至桌面后，`hdc shell getenforce` 直接输出 `Enforcing`（非开机后手动切换）。
3. 完成一次 `nodontaudit` 排查后，冷启至桌面及启用外设场景在 `dmesg` / `hilog` 中零新增阻塞性 `avc: denied`。
4. 关键 `/data` 子树 `ls -Z` 零 `unlabeled`，4K 对齐 HAP v3.2 经 `bms`/`xpm` 正常安装运行，无硬件 TEE 时 `HUKS` 双端 `Fail-Closed`。

::: warning 严禁视为 Stage 4A 通过的伪验证情形
- 以 `Permissive` 启动，或进桌面后手动执行 `setenforce 1` 截图，不得视作 Day-0 `Enforcing=1` 通过。
- 靠 `secilc35 -N` 跳过检查、删除上游 `neverallow` 断言或加宽泛 `allow *` 放行，直接拒收。
- 未执行至少一次 `nodontaudit` 审计便放任静默功能退化，不得签收 Stage 4A。
:::

## 6. 高频故障与负结果映射

| 故障现象 | 日志或命令特征 | 根因定位 | 恢复与处理 |
| :--- | :--- | :--- | :--- |
| `init` 启动即退出 | `init` 报 `exit 127` | SELinux 适配器 `_exit(0x7f)` | 查策略、`X1..X4` 与 PID1 切域 |
| `.para` 静默失效 | Permissive 正常切 `E=1` 失败 | 缺少 `parameter_contexts` | 补最小权限参数上下文 |
| 功能无声退化 | 无 `avc:` 却读写失败 | `dontaudit` 掩盖了真实拒绝 | 跑 `nodontaudit` 构建审计 |
| `/data` 目录拒访 | 客体标签呈 `unlabeled` | `/data` 丢失 `xattr` 标签 | 补 `restorecon` 与首启规则 |
| CI 拦截策略提交 | `zero_neverallow` 失败 | 传入 `-N` 或触碰 `neverallow` | 去 `-N` 并查 [负结果台账][nr] |

## 7. 跨芯片差异与开源合规边界

### 跨芯片平台 Stage 4A 安全与 TEE 差异

| 芯片平台 | SELinux 与策略要点 | 代码签名与 TEE 边界 |
| :--- | :--- | :--- |
| XRING O1 | Day-0 `Enforcing=1`，零 `neverallow` | `xpm-codesign` 生效；`HUKS` `Fail-Closed` |
| 高通 Snapdragon | 高通 vendor CIL 增量与 `.para` | 4K HAP v3.2 走 `bms`/`xpm`；QTEE `Fail-Closed` |
| 联发科 Dimensity | MTK `vendor_dlkm` 与 `/data` xattr | 区分 `xpm` 与缺失的原生 TEE |
| 华为麒麟 HiSilicon | 对齐原生 HMOS 策略骨架 | 硬件一致时复用原生 TEE 通道 |

### 合规边界与下一章

- **洁净安全与零闭源边界（`NR-02`、`NR-09`）**：`<vendor>-<soc>-bsp` 内的 `.cil` 增量与 `parameter_contexts` 为纯文本 `Apache-2.0`；内核态 `xpm-codesign` 与 `code-decrypt` 物理隔离于 `GPL-2.0-only` 的 [`PaeoniaOS/ohos-kernel-drivers`][ohos-drv]；官方公开分支严拒任何内核提权或 EL2 绕过补丁。
- **下一章**：继续阅读 [Ch.08：图形 Recovery、双槽防砖与发布打包](/zh/porting/recovery-and-release)，完成可自救恢复环境、A/B 回滚与双档发布闭环。

[ohos-drv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[nr]: /zh/reference/negative-results
