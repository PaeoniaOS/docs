---
title: 安全模型、SELinux 与低功耗待机架构
description: GKI 内核 KCFI/GOT 不变量、两阶段 SELinux 强控演进、硬件 Fail-Closed 边界与事件驱动深睡功耗契约。
---

# 安全模型、SELinux 与低功耗待机架构

本页定义全平台统一的内核安全防护不变量、SELinux 强控推进规范、硬件 `Fail-Closed` 边界与事件驱动待机功耗准则。输入为内核/模块产物、增量 `.cil` 策略与运行时电源事件；输出为可验证的 `Enforcing=1` 与低空载功耗状态。官方公开分支不包含内核 Root 框架、挂载隐藏或 EL2 绕过补丁。

## 源码与符号锚点

| 职责 | 仓与源码路径 | 核心符号 |
| :--- | :--- | :--- |
| `.ko` KCFI/GOT | `gki-sdk`: `gki_porting_sdk/tools/` `kcfi-ko-gate.py` | `gki-kcfi-ko-gate` |
| KMI CRC 门禁 | `gki-sdk`: `gki_porting_sdk/tools/` `abi-gate.py` | `gki-abi-gate` |
| 基带只读保护 | `core`: `sidecar-runtime/include/` `dijun_sidecar_mounts.h` | `dijun_is_ufs_baseband_part()` |
| 设备 cgroup | `core`: `sidecar-runtime/include/` `dijun_bpf_devcg.h` | BPF 设备白名单 |
| USB 事件循环 | `core`: `early-bringup/usb-udc-guard/src/` `dijun_usb_udc_guard.c` | `NETLINK_KOBJECT_UEVENT` |

## 内核防护不变量

| 安全不变量 | 约束环节 | 验证方式 |
| :--- | :--- | :--- |
| ARM64 `KCFI` + `PAC/BTI` + `PAN` | 内核配置与模块编译 | `gki-kcfi-ko-gate`（`host-verified`） |
| 树外 `.ko` 零 GOT（`311`/`312`） | 模块链接与离线检查 | `gki-kcfi-ko-gate --dir <dir>` |
| `this_module` 精确尺寸一致 | 内核 ABI 对齐 | `gki-kcfi-ko-gate --expect-this-module-size` |
| 零 Root 与隐藏补丁 | 公开仓审阅与卫生门禁 | 纯源码合规检查 |
| 尊重原厂 EL2 虚拟化层 | 机型档案声明 | EL2 被占时将 `/dev/kvm` 标为 `unsupported` |

## 两阶段 SELinux 强控演进

| 阶段 | 策略模式 | 不变量与目标 |
| :--- | :--- | :--- |
| 阶段一（Stage 0-3 移植） | `Permissive`（`Enforcing=0`） | 采集全量 AVC、清理 `dontaudit` 盲区，保持 `neverallow == 0` |
| 阶段二（Stage 4 必达） | Day-0 `Enforcing=1`（`t=0.0s`） | 核验 `/data` 扩展属性、`neverallow == 0`、可行动 AVC 归零 |

单机的 SELinux 实测进度（例如 `dijun` Day-0 `Enforcing=1` 强控状态）记录在 [设备支持](/zh/devices/) 各机型页中。

## 硬件 `Fail-Closed` 边界

鉴权与硬件密钥链路在底层异常时必须直接拒放，禁止回落软件模拟通过：

- **生物识别（`UserAuth` / 指纹 / 人脸）**：传感器或 TEE 通路异常时直接返回失败。
- **密钥库（`HUKS`）与 NFC/eSE**：TEE 或安全芯片校验失败时直接上抛错误，不做软件降级。

## 事件驱动待机与低功耗规则

- 平台守护进程必须阻塞在 `epoll`、`netlink` 或 `uevent` 上，禁止高频周期轮询。
- 息屏时通过 `cgroup.freeze` 冻结空闲容器；深睡按平台选用 `mem` 或 `s2idle`，空载后台守护 CPU 占比目标 `< 1%`。
- OLED 机型无人值守测试须保持 `BRI=0` 并断电防烧屏；长稳拷机建议开启温控限流或旁路供电。

## 故障隔离表

| 故障现象 | 首要排查点 | 恢复动作 |
| :--- | :--- | :--- |
| `.ko` 加载报 `KCFI` 校验错 | `gki-kcfi-ko-gate` JSON 报告 | 对齐 Clang/LTO 编译参数并清零 GOT 重定位 |
| 切 `Enforcing=1` 后服务异常 | `dmesg \| grep avc:` 与 `hilog` | 补最小 `.cil` 规则并复验 `neverallow == 0` |
| 切强控后 `/data` 拒绝访问 | `ls -Z /data` | 修正 `el1`/`bundle` 安全上下文后冷启 |
| 息屏深睡功耗偏高 | `top` 与 `wakeup_sources` | 将轮询守护改为 `epoll`/`uevent` 事件驱动 |
