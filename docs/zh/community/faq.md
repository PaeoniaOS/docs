# 常见问题与排障参考

汇总 ARM64 早期启动、GKI 内核 ABI 对齐、图形桥接与开源合规实践中最高频的问题与排查判据。

::: tip 查找刷机防砖、侧载抓日志或机型已知问题？
请前往独立一级栏目 **排障与实操**：[通用刷机与防砖排障](/zh/ops/)、[应用侧载与诊断日志采集](/zh/ops/sideload-and-logs) 以及 [公开版已知问题与 FAQ](/zh/ops/known-issues)。
:::

## 项目定位与命名

::: details PaeoniaOS 是一个新的操作系统吗？为什么组织名带有 OS？
不是。PaeoniaOS 不开发新操作系统，也不发布独立 OS 发行版，只专注于提供内核补丁、BSP 硬件适配层、图形恢复模式与调试工具，帮助 HarmonyOS 与 OpenHarmony 在非原生硬件上运行。项目与品牌名本身为 **Paeonia**（取自牡丹属拉丁学名）；GitHub 组织名写作 `PaeoniaOS`，一是标明工作聚焦于操作系统底层移植领域（内核、驱动、引导与系统集成），二是在 GitHub 上与通用词汇 `Paeonia` 区分，并与设备仓组织 `PaeoniaOS-Devices` 保持对称命名。
:::

## 启动链与早期调试

::: details 自定义第一阶段 PID1 启动后，为什么非 root 的 OpenHarmony 服务连不上 Unix Socket？
如果在受限 `umask` 下执行 `mkdir("/dev")`（或创建 `/dev/unix/socket`），`/dev` 目录权限可能落成 `0700`（仅 root 可进入），导致所有非 root 系统服务连接 Socket 时静默返回 `EACCES`。请在执行 `switch_root` 前显式调用 `chmod 0755 /dev`。
:::

::: details 为什么设备在 Stage 0 或 Stage 1 阶段会在固定开机时长后自动硬重启？
第一阶段 PID1 加载厂商 `.ko` 驱动闭包时，遇到 `EEXIST`（模块已内建或已加载）必须视为非致命并继续执行。如果遇 `EEXIST` 直接中止加载循环，硬件看门狗驱动（如 `snps,dw-wdt`、`xring,adsp-wdt`）无法及时就位，芯片会在超时后被硬件看门狗强行复位。
:::

::: details 为什么第一阶段 init 在挂载 /dev、/proc 或 /sys 时报 EBUSY 并直接退出？
切勿让原厂 AOSP `first_stage_init` 的 `CHECKCALL(mount(...))` 逻辑在自定义 PID1 已经挂载好的伪文件系统上重复执行；请按挂载状态幂等检查，干净移交至 OpenHarmony 的 `switch_root /usr /bin/init --second-stage`。
:::

## 内核 ABI 与硬件边界

::: details 为什么原厂 vendor .ko 模块在自编 Linux 6.18 内核上加载失败？
现代 GKI 6.6 / 6.18 内核强制检查 `EXTENDED_MODVERSIONS` 符号 CRC、`.gnu.linkonce.this_module` 精确尺寸，以及 `KCFI` 下的零 ARM64 GOT（`311/312`）重定位。刷机前先运行 [`PaeoniaOS/gki-sdk`](/zh/tools/gki-sdk) 中的 `gki-abi-gate`、`gki-kcfi-ko-gate` 与 `gki-btf-diff` 即可离线精准定位。
:::

::: details 为什么在 OpenHarmony Musl 线程里直接调用厂商 GPU 动态库会立刻崩溃？
ARM64 Android GPU 驱动会在热点路径内联 `mrs xN, tpidr_el0` 按 Bionic 线程控制块（TCB）固定槽位读写 TLS，与 Musl libc 布局不兼容。建议在 Stage 2 先用开源 Mesa（`PanVK` / `Turnip`）打通显示，Stage 3 再启用 [`PaeoniaOS/core/hybris-bridge`](/zh/architecture/graphics-and-sidecar) 的静态 `bti c` 双 TLS 跳板。
:::

::: details 为什么通用移植规则允许 Stage 3 处于 Permissive，而小米 15S Pro（dijun）在 Stage 3 就已验证 Day-0 SELinux Enforcing=1？
`dijun` 因少数非安全类外设收尾项仍标示为 **`Stage 3`**，但其冷启 **Day-0 `SELinux Enforcing=1`**（`t=0.0s`，`neverallow == 0`）已在真机验证。通用 Stage 0-3 与 Stage 4 阶段规则详见 [安全模型、SELinux 与低功耗](/zh/architecture/security-and-power)。
:::

::: details 为什么小米 15S Pro（dijun）无法使用 /dev/kvm 硬件虚拟化？
在量产小米 `XRING O1` 硬件上，原厂 EL2 虚拟化监控程序（`xhee`）独占了 EL2 特权级，Linux 内核运行在 EL1，因此无法提供 `/dev/kvm`。该硬件边界在设备矩阵中如实标示为 `硬件受限（Unsupported）`。
:::

## 许可边界、BYOF 与社区协作

::: details 可以把本地合成的方式 B 镜像或提取的 vendor 闭源固件上传到 GitHub Releases 或 PR 吗？
不可以。`PaeoniaOS` 与 `PaeoniaOS-Devices` 的所有 Git 仓库与 GitHub Releases 均严格坚持零闭源二进制托管。公开分享请仅提交开源代码、构建脚本、内核补丁与 `device.yaml` 清单，方式 B 本地合成仅在设备持有人自己的电脑上执行。
:::

::: details 如果我想使用 GPL-2.0-or-later 插件的能力，同时让宿主进程保持纯 Apache-2.0，应该怎么做？
将该插件以独立子进程方式通过 CLI 或 IPC 调用（或直接省略该可选插件）。若在同一进程内通过 `dlopen` 载入 `cb1-hdr` 等 `GPL-2.0-or-later` 动态库，运行态整体须满足 `GPL-3.0-or-later` 兼容条款。
:::

::: details 如何私密反馈安全漏洞或知识产权/商标问题？
请在受影响仓库使用 **GitHub Private Vulnerability Reporting**（`Security -> Advisories -> Report a vulnerability`），或直接提交至 [`PaeoniaOS/.github/security/advisories/new`](https://github.com/PaeoniaOS/.github/security/advisories/new)。
:::
