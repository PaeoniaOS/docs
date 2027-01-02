---
title: 常见问题、已知限制与排障
description: 全站唯一的公开已知限制、刷机排障、早期启动、GKI ABI、图形桥接与许可边界权威问答页。
---

# 常见问题、已知限制与排障

本页作为 PaeoniaOS 权威症状排障与技术问答入口。当前公开仓库、工具链与主力机型能力缺口速览见 [公开已知限制摘要](/zh/ops/known-issues)，已证伪禁用路径见 [负结果台账](/zh/reference/negative-results)，项目定位与零闭源边界见 [开源合规与 BYOF 政策](/zh/legal/compliance)。

## 主力机型已知限制

### 小米 15S Pro（`xiaomi/dijun`）

| 子系统 | 状态 | 摘要 |
| :--- | :--- | :--- |
| Type-C `DP-1` | `wip` | 修复已合入上游，待实机复测（[注 1](#dijun-notes)） |
| GNSS 冷启定位 | `wip` | 冷启白名单自启同步收尾中 |
| 传感器中枢 | `wip` | 光感与方向在线，SCP 目录恢复中 |
| 红外（`ir-spi`） | `wip` | 内核节点就绪，冷启自启收敛中 |
| 硬件 KVM | `unsupported` | 原厂 `xhee` 独占 EL2，无 `/dev/kvm` |

<a id="dijun-notes"></a>

- **说明**：完整硬件矩阵与校验命令见 [小米 15S Pro（`dijun`）](/zh/devices/xiaomi-dijun)；`drm_dp_dpcd_read_link_status` 修复已合入 [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`][kmods]。

### 华为擎云 L420x（`huawei/qingyun-l420x`）

| 子系统 | 状态 | 摘要 |
| :--- | :--- | :--- |
| 原生桌面 | `blocked` | 阻塞于 RenderService `SA10` 可见性 |
| GPU / HVGR | `planned` | 仅 CPU 渲染与 DRM/KMS 实时帧 |
| 输入与无线 | `planned` | 网口 SSH 为主，键鼠与 Wi-Fi 待适配 |

完整 Stage 1 说明见 [华为擎云 L420x](/zh/devices/huawei-qingyun-l420x)。其余社区与孵化机型（`jinghu`、`snowcastle`、`r11s`、`violin`、`tschick` 等）状态见 [设备支持总览](/zh/devices/)。

## 克隆、刷写与宿主机工具

::: details 执行 `git clone https://github.com/PaeoniaOS` 报 repository not found？
`https://github.com/PaeoniaOS` 是 GitHub 组织主页，不是单个仓库。请克隆 [`PaeoniaOS/PaeoniaOS.git`](https://github.com/PaeoniaOS/PaeoniaOS.git) 并运行 `./paeonia init --device <vendor>/<codename> --dry-run`，或按 [快速开始与工作区](/zh/guide/getting-started) 克隆具体子仓。
:::

::: details 刷机提示成功，但启动槽位不对或开机失败？
先刷备用槽小体积启动分区、最后刷 `super`，随后立即执行 `fastboot reboot bootloader` 冲刷 UFS 写缓存并连续两次复验 `getvar product`，再执行 `set_active` 与 `reboot`。详见 [通用刷机与防砖指南](/zh/ops/)。
:::

::: details Windows 运行 `.bat` 报 `'...' is not recognized`？
Windows `cmd.exe` 在 `chcp 65001` 下解析 UTF-8 中文会发生字节偏移错位。对外分发的独立 `.bat` 须严格采用纯 7-bit ASCII、`CRLF` 换行、无 BOM；中文说明放 Markdown 或带 UTF-8 BOM 的 PowerShell 脚本。
:::

::: details 开机后 `hdc list targets` 为空？
更换数据线并直连主板后置 USB 口，执行 `hdc kill && hdc start && hdc list targets`。若在 `switch_root` 前卡死，按 [应用侧载与诊断日志](/zh/ops/sideload-and-logs) 经 `misc+0x1000`、USB ACM 或 `rec_log_export` 抓取早期日志。
:::

::: details 哪里可以下载预编译 ROM 或闭源固件包？
PaeoniaOS 不提供任何闭源固件或商业 ROM 下载，公开仓与 Releases 闭源托管恒为 0 字节。详见 [CI 自编译与本地构建](/zh/guide/ci-and-building) 与 [开源合规与 BYOF 政策](/zh/legal/compliance)。
:::

## 早期启动与第一阶段 PID1

::: details 非 root OpenHarmony 服务连接 Unix Socket 报 `EACCES`？
受限 `umask` 可能令 `/dev` 或 `/dev/unix/socket` 落为 `0700`。在 `switch_root` 前显式 `chmod 0755 /dev`（对应 `PaeoniaOS/core` 的 `stage1_prepare_early_devfs()`）。
:::

::: details Stage 0 或 Stage 1 固定时长后自动硬重启？
加载原厂 `.ko` 闭包时遇 `EEXIST` 须按非致命处理并继续循环，避免硬件看门狗驱动（如 `snps,dw-wdt`）漏载导致超时复位。
:::

::: details 第一阶段 init 挂载 `/dev`、`/proc`、`/sys` 报 `EBUSY` 退出？
不要保留原厂 AOSP 对已挂载伪文件系统的 `CHECKCALL(mount(...))`；先检测挂载状态，或直接 `switch_root /usr /bin/init --second-stage` 移交。
:::

## 内核 ABI、图形桥接与许可边界

::: details 自编 GKI 6.x 内核无法加载原厂 `.ko` 模块？
GKI 6.6 / 6.18 强检 `EXTENDED_MODVERSIONS` CRC、`.gnu.linkonce.this_module` 精确尺寸与 `KCFI` 下零 ARM64 GOT（`311`/`312`）重定位。刷机前运行 [GKI 6.x 内核验证工具包](/zh/tools/gki-sdk) 的 `gki-abi-gate`、`gki-kcfi-ko-gate` 与 `gki-btf-diff`。
:::

::: details Musl 线程直接调用厂商 GPU 动态库为何立即崩溃？
ARM64 Bionic GPU 驱动内联 `mrs xN, tpidr_el0` 按 Bionic TCB 偏移访存。Stage 2 先用开源 Mesa，Stage 3 通过 [图形桥接与 Bionic Sidecar](/zh/reference/concepts/graphics-and-sidecar) 的 `TPIDR_EL0` 双 TLS 桥接调用。
:::

::: details `dijun` 已实测 Day-0 `SELinux Enforcing=1`，为何仍标 Stage 3？
`dijun` 已提前完成冷启 Day-0 `Enforcing=1`（`neverallow == 0`），因部分非安全外设尾项（`DP-1`、SCP 传感器目录、GNSS/红外自启）仍在收口，整机阶段暂保持 Stage 3。
:::

::: details 如何在保持宿主纯 `Apache-2.0` 的同时调用 `GPL-2.0-or-later` 插件？
以独立子进程经 CLI/IPC 调用或在构建时省略该插件；若在 `Apache-2.0` 进程内 `dlopen` 载入 `GPL-2.0-or-later` 动态库，组合运行时须遵循 `GPL-3.0-or-later`。详见 [可选扩展插件](/zh/tools/plugins)。
:::

::: details PaeoniaOS 是新操作系统吗？如何反馈 Bug 或安全漏洞？
不是，PaeoniaOS 是开源硬件移植项目，组织名中的 `OS` 仅标明操作系统底层移植定位。技术讨论前往 [GitHub Discussions](https://github.com/PaeoniaOS/PaeoniaOS/discussions) 或 QQ 群 `913205784`；脱敏 Bug 报至 [Issues](https://github.com/PaeoniaOS/.github/issues)，安全与版权问题走 [私密安全通告](https://github.com/PaeoniaOS/.github/security/advisories/new)。
:::

[kmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules
