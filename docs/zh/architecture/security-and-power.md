# 安全模型、SELinux 与低功耗待机架构

内核安全基线、强制访问控制与待机功耗从早期点亮阶段即同步验证，不在桌面可用后再补做。

## 内核防护与零 Root / 隐藏补丁边界

- 官方分支保留 ARM64 `KCFI`、`PAC/BTI` 与 `PAN` 防护；所有开源树外 `.ko` 模块在刷机前须过 `gki-kcfi-ko-gate` 离线检查，保证零 GOT（`311/312`）重定位且 `.gnu.linkonce.this_module` 尺寸一致。
- 公开的 `PaeoniaOS` 与 `PaeoniaOS-Devices` 仓不包含内核 Root 框架、挂载隐藏或认证伪造补丁。
- 在原厂 Hypervisor 独占 EL2 的量产机型上（如小米 `XRING O1` 的 `xhee`），设备矩阵中将 `/dev/kvm` 标为 `Unsupported`，不做绕过。

## 两阶段 `SELinux` 强控

为避免直接切强控被 `dontaudit` 掩盖拒绝记录，SELinux 切换按两阶段推进：

| 阶段 | 策略状态 | 目标 |
| :--- | :--- | :--- |
| Phase 1（Stage 0-3 移植期） | `Permissive（Enforcing=0）` + 全量 AVC 采集 | 每次增量 `.cil` 改动保持 `neverallow == 0`；清理 `dontaudit` 盲区，收齐各子系统的内核 AVC 与 `hilog` 审计日志。 |
| Phase 2（Stage 4 必达，已在 `dijun` 实机验证） | Day-0 `Enforcing=1`（`t=0.0s` 起生效） | 冷启 `t=0.0s` 起锁定 `Enforcing=1`，核验 `/data` 扩展属性上下文（`el1`/`bundle`），达成 `neverallow == 0` 且运行时可行动 AVC 归零（已在小米 15S Pro `dijun` 多轮实机冷启通过）。 |

::: info 通用阶段规则与小米 15S Pro（`dijun`）现状
按 [设备移植指南](/zh/guide/porting-guide)，新机型在 Stage 0-3 允许暂用 `Permissive` 收敛 AVC，到 Stage 4 必须开启 `SELinux Enforcing=1`。小米 15S Pro（`dijun`）因部分非安全外设尾项（如完整 SCP 子传感器目录恢复）仍在收口，整机阶段仍标为 `Stage 3`，但其 SELinux 已在实机完成 Phase 2（冷启 `t=0.0s` Day-0 `Enforcing=1`、`neverallow == 0`、运行时可行动 AVC 为 0）。
:::

## 硬件 `Fail-Closed` 路径

涉及鉴权与硬件密钥的接口在底层异常时直接拒放，不做软件降级：

- 生物识别（`UserAuth` / 超声波指纹）在传感器或 TEE 通路不可用时直接返回失败，不生成模拟通过令牌。
- 密钥管理（`HUKS`）与 NFC/eSE 在 TEE 或安全芯片校验失败时直接上抛错误，不回落软件凭据。

## 事件驱动功耗与深睡待机

- 平台守护进程（`perf_daemon`、`usb-udc-guard`）基于 `epoll` / `netlink` / `uevent` 驱动，避免周期轮询，按需响应内核 uevent、亮灭屏和 `l3_devfreq` / 温控状态变化。
- 休眠走平台原生路径（`XRING O1` 等移动 SoC 使用 `mem` 深睡与 `syscore_ops`，支持 `s2idle` 的平台按硬件选用），配合熄屏 `cgroup.freeze` 冻结空闲容器，后台守护合并空载 CPU 目标 `< 1%`。
- 无人值守息屏测试 OLED 机型时须确保 `BRI=0` 且面板断电防烧屏；长时间拷机或回归测试建议开启温控限流或 `80%` 旁路供电（硬件支持时）。
