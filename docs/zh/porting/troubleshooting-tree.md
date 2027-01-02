---
title: "App.B：启动与运行期故障诊断树"
description: 跨章节排障总枢纽：覆盖五步最小取证纪律、按物理启动时间线划分的 6 组故障定位表（刷写槽位至 SELinux Enforcing=1）以及完整 NR-01 至 NR-10 双向索引速查表。
---

# App.B：启动与运行期故障诊断树

本附录作为全手册第 00 至 09 章与 [负结果台账][nr] 的总排障枢纽，按物理启动时间线将“现象 -> 判据命令 -> 根因机理 -> 处置与回链”串成确定性决策树，避免在未锁清前序阶段时盲目修改高层代码。

::: info 附录适用范围与排障铁律
- **时间线覆盖**：阶段 1（刷写与槽位）至阶段 6（Sidecar 与 Day-0 SELinux `Enforcing=1`）。
- **取证优先原则**：严禁凭经验猜测直接改码；先执行最早失败关口的最小探针，同一问题连续两次定位失败立即停手复读源码契约。
:::

## 1. 五步最小取证纪律

在改动任何源码、`.para` 键值、策略规则或分区镜像前，必须严格遵循五步最小取证纪律：

1. **锁定启动时间戳**：同步记录宿主机时间与设备端内核单调时间戳，防止上一次启动残留日志污染本次分析。
2. **分清离线哈希与实机窗口**：先在宿主机核验镜像 SHA-256、`gki-sdk` 离线门禁与 EROFS `xattr`，再判定是否为设备运行期故障。
3. **先观测后改码**：在修改任何配置前完整保存 `fastboot getvar`、`pstore`/`ramoops`、USB ACM、`dmesg` 或 `hilog` 原始输出。
4. **一次只改一个可证伪变量**：每轮刷写仅变更单一内核参数、`.ko`、`.para` 或 CIL 规则，确保因果链路清晰可证伪。
5. **保持探针命令可重复**：记录完整命令行与退出码，确保其他移植者与评审者可稳定复现故障与修复效果。

<div class="paeonia-diagram-wrap">
  <img src="/porting/appb-boot-diagnostic-tree-zh-light.svg" alt="自顶向下六阶段启动与运行期故障判定决策树：覆盖 Fastboot 槽位、内核与早期 .ko、Stage-1 无串口日志、super 挂载首启、显示与图形栈、Sidecar 与 Day-0 SELinux Enforcing=1" class="vp-diagram-light" />
  <img src="/porting/appb-boot-diagnostic-tree-zh-dark.svg" alt="自顶向下六阶段启动与运行期故障判定决策树：覆盖 Fastboot 槽位、内核与早期 .ko、Stage-1 无串口日志、super 挂载首启、显示与图形栈、Sidecar 与 Day-0 SELinux Enforcing=1" class="vp-diagram-dark" />
</div>

## 2. 阶段 1 与阶段 2：刷写槽位、内核与早期 `.ko`

### 阶段 1：刷写、槽位与 Bootloader

| 故障现象 | 日志或命令特征 | 根因机理 | 处理与章节回链 |
| :--- | :--- | :--- | :--- |
| 刷完仍回旧槽 | `current-slot` 未生效 | 跳过 `NR-10` 重启屏障 | 先小分区后 `super`（[Ch.08][ch08]、[`NR-10`][nr]） |
| 镜像刷入错槽 | 启动日志仍是旧内核 | 目标槽 `_a`/`_b` 错配 | 双次核验 `getvar product`（[Ch.00][ch00]） |
| `.bat` 中途报错 | `'...' is not recognized` | 含 UTF-8 或 `chcp 65001` | 纯 7-bit ASCII `CRLF`（[Ch.08][ch08]、[`NR-07`][nr]） |
| 回读哈希不符 | 镜像末尾多出脏字节 | 整分区回读含尾部残留 | 按头大小精确截断（[Ch.00][ch00]） |

### 阶段 2：内核与早期 `.ko` 加载

| 故障现象 | 日志或命令特征 | 根因机理 | 处理与章节回链 |
| :--- | :--- | :--- | :--- |
| `.ko` 报 `-ENOEXEC` | GOT `311`/`312` 或 `!=0x680` | 越界重定位或结构体失配 | 跑 `gki-kcfi-ko-gate`（[Ch.01][ch01]、[`NR-06`][nr]） |
| 早期看门狗复位 | `insmod` 遇 `EEXIST` 中止 | 漏载看门狗 `.ko` 触发复位 | 置 `EEXIST` 非致命（[Ch.01][ch01]、[`NR-06`][nr]） |
| 模块符号拒载 | `disagrees about version` | KMI `__versions` CRC 漂移 | 经 `gki-abi-gate` 对齐（[Ch.01][ch01]） |
| 找不到根分区 | `/dev/block/by-name` 为空 | UFS 主控未内建进内核 | 将 UFS 主控改为 `=y` 内建（[Ch.01][ch01]） |

## 3. 阶段 3 与阶段 4：Stage-1 无串口观测、`super` 与首启

### 阶段 3：Stage-1 PID1 与无串口观测

| 故障现象 | 日志或命令特征 | 根因机理 | 处理与章节回链 |
| :--- | :--- | :--- | :--- |
| 服务全员 `EACCES` | `/dev` 权限 `0700` | PID1 受限 `umask` | 强制 `0755`（[Ch.02][ch02]、[`NR-05`][nr]） |
| PID1 挂载崩退 | `CHECKCALL` `EBUSY` | 照搬 AOSP 断言 | 兼容预挂载（[Ch.02][ch02]、[`NR-05`][nr]） |
| 内存盘解包失败 | `cpio: bad name` | cpio 头字段损坏 | 用 `fs-tools` 重打（[Ch.02][ch02]） |
| 引导参数缺失 | 开关未进 cmdline | 缺 `bootconfig` | 核验 `vendor_boot`（[Ch.02][ch02]） |

### 阶段 4：`super` 挂载与首启服务链

| 故障现象 | 日志或命令特征 | 根因机理 | 处理与章节回链 |
| :--- | :--- | :--- | :--- |
| `init` 提前退出 | `init` `exit 127`（`0x7f`） | SELinux 适配器加载失败 | 排查 `libload_policy.z.so`（[Ch.07][ch07]） |
| 首启服务拉起失败 | EROFS 根目录 `unlabeled` | EROFS 丢失 `xattr` `X1..X4` | 复跑 Ch.03 `xattr` 门禁（[Ch.03][ch03]） |
| `hilog` 无输出 | socket 连接被拒或缺失 | `hilog` 命名或权限失配 | 查 `/dev/unix/socket`（[Ch.02][ch02]、[Ch.03][ch03]） |
| `SceneBoard` 卡住 | 日志见 `HUKS` 报错 | 误将 `.para`/显示问题归因 | 先查 `.para` 与 DRM（[Ch.06][ch06]、[Ch.07][ch07]） |

## 4. 阶段 5 与阶段 6：显示图形栈、Sidecar 与 SELinux `Enforcing`

### 阶段 5：显示黑屏与图形栈崩溃

| 故障现象 | 日志或命令特征 | 根因机理 | 处理与章节回链 |
| :--- | :--- | :--- | :--- |
| 切换阶段黑屏 | `dmesg` 见 `dpu_lastclose` | 末个 DRM FD 关闭触发关屏 | 切换期间保持哑缓冲保活（[Ch.04][ch04]） |
| CRTC 亮但无画面 | `ACTIVE` CRTC 缺 `PRIMARY` | 未挂接主图层 Plane | 在 Display VDI 绑定主层（[Ch.04][ch04]） |
| 图形进程 `SIGSEGV` | 崩于 `mrs tpidr_el0` 附近 | musl 直调 Bionic 图形库 | 改走 Mesa 或双 TLS 桥接（[Ch.04][ch04]、[`NR-01`][nr]） |
| 桌面极度卡顿 | 实走 `llvmpipe` 软件渲染 | 软件回退误判为硬件加速 | 跑真实 ICD/Vulkan 探针（[Ch.04][ch04]） |

### 阶段 6：Sidecar 隔离与 SELinux `Enforcing`

| 故障现象 | 日志或命令特征 | 根因机理 | 处理与章节回链 |
| :--- | :--- | :--- | :--- |
| 仅 `Enforcing` 失效 | Permissive 正常，`E=1` 静默 | 缺 CIL 域或最小 `allow` | 审 AVC 补最小权限规则（[Ch.07][ch07]） |
| 静默失败无 AVC | 功能失效却零拒绝日志 | `dontaudit` 掩盖拒绝事件 | 执行 `nodontaudit` 审计（[Ch.07][ch07]） |
| `.para` 写入被拒 | 属性设置报 `avc: denied` | 缺失 `parameter_contexts` | 补齐板级属性域标注（[Ch.06][ch06]、[Ch.07][ch07]） |
| `/data` 访问被拒 | `ls -Z /data/...` `unlabeled` | 缺失 `restorecon` `xattr` | 补齐 `/data` 标签闭环（[Ch.07][ch07]） |
| `HUKS` 返回不可用 | 报硬件安全能力缺失 | 原厂 TEE 不可达 `Fail-Closed` | 属预期诚实行为，禁伪造（[Ch.05][ch05]、[Ch.07][ch07]） |

## 5. 完整 `NR-01` 至 `NR-10` 双向索引速查

下表将权威 [负结果台账][nr] 全部 10 条已证伪路径与教程章节建立完整双向索引：

| 编号 | 已排除工程死路 | 对应教程章节 | 台账实链 |
| :--- | :--- | :--- | :--- |
| `NR-01` | OHOS musl 直调 glibc/Bionic | [Ch.04][ch04]、[Ch.05][ch05] | [`NR-01`][nr] |
| `NR-02` | `GPL-2.0-only` 混入 `Apache-2.0` | [Ch.01][ch01]、[Ch.08][ch08]、[Ch.09][ch09] | [`NR-02`][nr] |
| `NR-03` | 默认 GCC `-Werror` 跑 C11 清理器 | [Ch.08][ch08]、[Ch.09][ch09] | [`NR-03`][nr] |
| `NR-04` | 公开文档写私有仓可点击超链接 | [Ch.09][ch09]、[App.A][appa] | [`NR-04`][nr] |
| `NR-05` | AOSP `CHECKCALL(mount)` / `/dev` `0700` | [Ch.02][ch02]、[Ch.05][ch05] | [`NR-05`][nr] |
| `NR-06` | `EEXIST` 中止或 `.ko` 含 ARM64 GOT | [Ch.01][ch01] | [`NR-06`][nr] |
| `NR-07` | 独立 `.bat` 含 UTF-8 或 `chcp 65001` | [Ch.08][ch08] | [`NR-07`][nr] |
| `NR-08` | 将规划器或宿主源码池误作整机 ROM | [Ch.00][ch00]、[Ch.09][ch09] | [`NR-08`][nr] |
| `NR-09` | 公仓提交闭源二进制或旧 `github.io` 链 | [Ch.00][ch00]、[Ch.08][ch08]、[Ch.09][ch09] | [`NR-09`][nr] |
| `NR-10` | 先刷 `super` 或跳过重启屏障 | [Ch.00][ch00]、[Ch.08][ch08] | [`NR-10`][nr] |

### 关联导航

- **跨芯片速查矩阵**：配合查阅 [App.A：跨芯片平台差异速查矩阵][appa]，厘清跨芯片共享不变层与板级差异边界。
- **手册总览与台账**：返回 [移植手册总览](/zh/porting/)、[Ch.09 毕业准入][ch09] 或 [负结果台账][nr]。

[ch00]: /zh/porting/recon-and-baseline
[ch01]: /zh/porting/kernel-and-abi
[ch02]: /zh/porting/early-bringup-stage1
[ch03]: /zh/porting/storage-and-first-boot
[ch04]: /zh/porting/display-and-graphics
[ch05]: /zh/porting/sidecar-and-hals
[ch06]: /zh/porting/userspace-params
[ch07]: /zh/porting/selinux-and-security
[ch08]: /zh/porting/recovery-and-release
[ch09]: /zh/porting/testing-and-graduation
[appa]: /zh/porting/silicon-delta-matrix
[nr]: /zh/reference/negative-results
