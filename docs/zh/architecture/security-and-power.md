# 安全模型、SELinux 与低功耗待机架构

PaeoniaOS 在移植早期即把内核安全基线、强制访问控制与休眠功耗控制作为硬约束纳入设计与测试。

## 1. 内核内存防护与零 Root / 隐藏补丁原则

- **保留硬件与内核防护特性**：官方分支完整保留 ARM64 `KCFI`、`PAC/BTI` 与 `PAN` 内存防护；所有开源树外 `.ko` 模块在刷机前均经 `gki-kcfi-ko-gate` 离线校验零 GOT（`311/312`）重定位与一致的 `.gnu.linkonce.this_module` 尺寸。
- **零 Root 与零隐藏反检测补丁**：公开的 `PaeoniaOS` 与 `PaeoniaOS-Devices` 分支不集成内核 Root 框架、挂载隐藏或商业认证伪造补丁。
- **如实标注 EL2 虚拟化边界**：在原厂 EL2 Hypervisor 独占 EL2 的量产机型上（例如小米 `XRING O1` 的 `xhee`），`/dev/kvm` 硬件虚拟化在设备矩阵中如实标注为 `硬件受限（Unsupported）`。

## 2. 两阶段 `SELinux` 强控落地路线

在多子系统复杂移植中直接贸然切换强控容易被隐蔽 `dontaudit` 掩盖故障，PaeoniaOS 遵循清晰的两阶段演进流程：

| 阶段 | 策略状态 | 核心工程目标 |
| :--- | :--- | :--- |
| **Phase 1（通用 Stage 0 至 Stage 3 移植规则）** | `Permissive（Enforcing=0）` + 全量 AVC 采集 | 每次增量 `.cil` 策略修改保持 `neverallow == 0`；消除 `dontaudit` 盲区，采集并收敛所有子系统的内核 AVC 与 `hilog` 审计账本。 |
| **Phase 2（Stage 4 必达要求：已在 `dijun` 提前实机验证）** | **Day-0 `Enforcing=1`**（冷启 `t=0.0s` 起强控） | 从冷启极早期（`t=0.0s`）启用 `Enforcing=1`，核验 `/data` 扩展属性上下文（`el1`/`bundle`），达成 `neverallow == 0` 且冷启运行态可行动 AVC 归零（已在小米 15S Pro `dijun` 多轮实机冷启通过，并可通过 [`PaeoniaOS/uniodeck`](/zh/tools/uniodeck) 做跨版本审计与脱敏取证）。 |

::: info 通用工程阶段规则与小米 15S Pro（`dijun`）实机现状的区别
按 PaeoniaOS 通用移植阶段定义（见 [设备移植指南](/zh/guide/porting-guide)），新机型在 Stage 0 至 Stage 3 适配期允许暂以 **`Permissive`** 采集收敛 AVC，直到 **Stage 4** 才强制要求 **`SELinux Enforcing=1`**。而参考机型 **小米 15S Pro（`dijun`）** 因部分非安全类外设收尾项（如完整 SCP 子传感器目录恢复）尚未收口，整机客观阶段仍标注为 **`Stage 3`**，但其 SELinux 安全基线**已在真机提前完成 Phase 2 验收（冷启 `t=0.0s` 即为 Day-0 `Enforcing=1`、`neverallow == 0` 且运行态可行动 AVC 为 0）**。
:::

## 3. 硬件安全路径 `Fail-Closed` 语义

所有涉及身份鉴权与硬件密钥的接口严格执行 **`Fail-Closed`** 原则：

- **生物识别（`UserAuth` / 超声波指纹）**：底层传感器或 TEE 校验通路不可用时直接返回失败，绝不降级放行或伪造通过令牌。
- **密钥管理（`HUKS`）与 NFC/eSE**：硬件可信执行环境或安全芯片通道异常时如实上抛错误，不生成模拟凭据。

## 4. 事件驱动功耗治理与真深睡待机

- **事件驱动守护进程（`epoll` / `netlink` / `uevent`）**：平台守护进程（如 `perf_daemon`、`usb-udc-guard`）避免高频轮询，按需响应内核 uevent、亮灭屏事件与 `l3_devfreq`/温控状态切换。
- **真深睡待机（`mem` 或 `s2idle`）**：优先对接平台原生休眠路径（如 `XRING O1` 移动平台走 `mem` 深睡与 `syscore_ops`，PC 平台按硬件支持选用 `s2idle`），配合息屏 `cgroup.freeze` 冻结空闲容器，目标将后台守护合并 CPU 占用控制在 **`< 1%`**。
- **硬件寿命保护建议**：
  - **OLED 屏幕**：在无人值守自动化息屏测试期间，建议确保 `BRI=0` 与面板断电以防止烧屏。
  - **电池健康**：在长时间拷机或回归测试期间，建议启用温控限流或 `80%` 旁路供电（若硬件支持）。
