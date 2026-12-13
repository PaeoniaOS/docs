# 安全模型、SELinux 与低功耗待机架构

UniOHOS 将内核安全基线、强制访问控制与休眠功耗控制视为核心架构属性，而非后期补丁。

## 1. 内核内存防护与零 Root / 隐藏补丁原则

- **保留硬件与内核防护特性**：官方分支完整保留 ARM64 `KCFI`、`PAC/BTI` 与 `PAN` 内存防护；所有开源树外 `.ko` 模块在刷机前均经 `gki-kcfi-ko-gate` 离线校验零 GOT（`311/312`）重定位与一致的 `.gnu.linkonce.this_module` 尺寸。
- **零 Root 与零隐藏反检测补丁**：公开的 `UniOHOS` 与 `UniOHOS-Devices` 分支不集成内核 Root 框架、挂载隐藏或商业认证伪造补丁。
- **如实标注 EL2 虚拟化边界**：在原厂 EL2 Hypervisor 独占 EL2 的量产机型上（例如小米 `XRING O1` 的 `xhee`），`/dev/kvm` 硬件虚拟化在设备矩阵中如实标注为 `硬件受限（Unsupported）`。

## 2. 两阶段 `SELinux` 强控落地路线

在多子系统复杂移植中直接贸然切换强控容易被隐蔽 `dontaudit` 掩盖故障，UniOHOS 遵循清晰的两阶段演进流程：

| 阶段 | 策略状态 | 核心工程目标 |
| :--- | :--- | :--- |
| **Phase 1（Stage 0 至 Stage 3 硬件适配期）** | `Permissive=0` + 全量 AVC 采集 | 每次增量 `.cil` 策略修改保持 `neverallow == 0`；消除 `dontaudit` 盲区，采集并收敛所有子系统的内核 AVC 与 `hilog` 审计账本。 |
| **Phase 2（日常强控 — 已在 `dijun` 实机验证）** | **Day-0 `Enforcing=1`**（冷启 `t=0.0s` 起强控） | 从冷启极早期（`t=0.0s`）启用 `Enforcing=1`，核验 `/data` 扩展属性上下文（`el1`/`bundle`），达成 `neverallow == 0` 且冷启运行态可行动 AVC 归零（已在小米 15S Pro `dijun` 多轮实机冷启通过，并可通过 [`UniOHOS/uniodeck`](/zh/tools/uniodeck) 做跨版本审计与脱敏取证）。 |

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
