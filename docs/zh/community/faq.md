# 常见问题与排障参考

ARM64 早期启动、GKI 内核 ABI、图形桥接与开源合规的常见排障问题。

::: tip 查找刷机防砖、侧载抓日志或机型已知问题？
前往 **排障与实操**：[通用刷机与防砖排障](/zh/ops/)、[应用侧载与诊断日志采集](/zh/ops/sideload-and-logs) 以及 [公开版已知问题与 FAQ](/zh/ops/known-issues)。
:::

## 项目定位与命名

::: details PaeoniaOS 是一个新的操作系统吗？为什么组织名带有 OS？
不是。PaeoniaOS 不开发新操作系统，也不发布独立发行版，仅提供面向非原生硬件运行 HarmonyOS 与 OpenHarmony 的内核补丁、BSP 适配层、图形恢复模式与校验工具。项目品牌名为 **Paeonia**（牡丹属拉丁学名）；GitHub 组织名使用 `PaeoniaOS` 用于标明其操作系统底层移植定位（内核、驱动、引导与系统集成），与通用词 `Paeonia` 区分，并与 `PaeoniaOS-Devices` 对称命名。
:::

## 启动链与早期调试

::: details 自定义第一阶段 PID1 启动后，为什么非 root 的 OpenHarmony 服务连不上 Unix Socket？
如果在受限 `umask` 下创建 `/dev`（或 `/dev/unix/socket`），`/dev` 权限可能落为 `0700`（仅 root 可进入），导致非 root 服务连接 Socket 时返回 `EACCES`。在 `switch_root` 前显式执行 `chmod 0755 /dev`。
:::

::: details 为什么设备在 Stage 0 或 Stage 1 会在固定开机时长后自动硬重启？
第一阶段 PID1 加载厂商 `.ko` 驱动闭包时，遇到 `EEXIST`（模块已内建或已加载）须视为非致命并继续执行。若遇 `EEXIST` 中止循环，硬件看门狗驱动（`snps,dw-wdt`、`xring,adsp-wdt` 等）未能加载，芯片会在超时后被硬件看门狗复位。
:::

::: details 为什么第一阶段 init 在挂载 /dev、/proc 或 /sys 时报 EBUSY 退出？
不要让原厂 AOSP `first_stage_init` 的 `CHECKCALL(mount(...))` 在自定义 PID1 已挂载的伪文件系统上重复执行；先检查挂载状态，或直接通过 `switch_root /usr /bin/init --second-stage` 移交至 OpenHarmony。
:::

## 内核 ABI 与硬件边界

::: details 为什么原厂 vendor .ko 模块在自编 Linux 6.18 内核上加载失败？
GKI 6.6 / 6.18 内核强制检查 `EXTENDED_MODVERSIONS` 符号 CRC、`.gnu.linkonce.this_module` 精确尺寸，以及 `KCFI` 下的零 ARM64 GOT（`311/312`）重定位。刷机前先运行 [`PaeoniaOS/gki-sdk`](/zh/tools/gki-sdk) 的 `gki-abi-gate`、`gki-kcfi-ko-gate` 与 `gki-btf-diff` 离线定位差异。
:::

::: details 为什么在 OpenHarmony Musl 线程里直接调用厂商 GPU 动态库会崩溃？
ARM64 Android GPU 驱动会内联 `mrs xN, tpidr_el0` 按 Bionic TCB 偏移访问 TLS，与 Musl libc 布局冲突。Stage 2 先用开源 Mesa（`PaeoniaOS/mesa-ohos`：`PanVK`、`Turnip`、`Freedreno`、`PowerVR`、`Venus`）点亮显示，Stage 3 再启用 [`PaeoniaOS/core/hybris-bridge`](/zh/architecture/graphics-and-sidecar) 的静态 `bti c` GPU 跨 ABI 桥接层（`TPIDR_EL0` 双 TLS 切换）。
:::

::: details 为什么通用移植规则允许 Stage 3 处于 Permissive，而小米 15S Pro（dijun）在 Stage 3 就已验证 Day-0 SELinux Enforcing=1？
`dijun` 因少数非安全类外设尾项仍标示为 `Stage 3`，但其冷启 Day-0 `SELinux Enforcing=1`（`t=0.0s`，`neverallow == 0`）已在真机验证。通用 Stage 0-3 与 Stage 4 阶段规则见 [安全模型、SELinux 与低功耗](/zh/architecture/security-and-power)。
:::

::: details 为什么小米 15S Pro（dijun）无法使用 /dev/kvm 硬件虚拟化？
量产小米 `XRING O1` 硬件上，原厂 EL2 虚拟化监控程序（`xhee`）独占 EL2，Linux 内核运行在 EL1，因此不具备 `/dev/kvm`。该硬件边界在设备矩阵中标示为 `Unsupported`。
:::

## 许可边界、BYOF 与社区协作

::: details 可以把本地合成的路线 B（本地 BYOF）镜像或提取的 vendor 闭源固件上传到 GitHub Releases 或 PR 吗？
不可以。`PaeoniaOS` 与 `PaeoniaOS-Devices` 全部 Git 仓库与 GitHub Releases 均不托管闭源二进制。公开分享仅提交开源代码、构建脚本、补丁与 `device.yaml` 清单，**路线 B（本地 BYOF）** 本地合成仅在设备持有人本机执行。
:::

::: details 如果我想使用 GPL-2.0-or-later 插件的能力，同时让宿主进程保持纯 Apache-2.0，应该怎么做？
将该插件以独立子进程方式通过 CLI 或 IPC 调用（或不启用该可选插件）。若在 `Apache-2.0` 进程内通过 `dlopen` 载入 `cb1-hdr` 等 `GPL-2.0-or-later` 动态库，运行时整体须遵循 `GPL-3.0-or-later` 兼容条款。
:::

::: details 在哪里进行技术讨论，或私密反馈安全漏洞与版权问题？
技术讨论请使用 [`PaeoniaOS/PaeoniaOS/discussions`](https://github.com/PaeoniaOS/PaeoniaOS/discussions) 或 QQ 群 `913205784`。安全漏洞或知识产权/商标反馈请在受影响仓库使用 GitHub Private Vulnerability Reporting（`Security -> Advisories -> Report a vulnerability`），或提交至 [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new)。
:::
