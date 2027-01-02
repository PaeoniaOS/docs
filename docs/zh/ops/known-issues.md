---
title: 公开已知限制摘要
description: 汇总 PaeoniaOS 公开工具链、复用池、主力机型与运行期现存限制，与 FAQ 排障和负结果台账职责互补。
---

# 公开已知限制摘要

本页汇总 PaeoniaOS 公开仓库、主力实机与跨机型运行期当前的已知限制与能力边界，与症状排障问答和已证伪路径台账分工互补，不重复堆砌排障步骤。

## 文档职责边界

| 页面 | 核心职责 | 更新触发条件 |
| :--- | :--- | :--- |
| 公开已知限制摘要（当前页） | 当前工具、平台与机型能力缺口 | 里程碑收口或新增限制 |
| [常见问题与排障][faq] | 刷机、启动与 ABI 症状问答 | 高频用户或移植者排障 |
| [负结果台账][nr] | 已证伪禁用路径（`NR-XX`） | 路径证伪或新增 CI 门禁 |

## 公开仓库与工具链能力边界

公开仓严守零闭源二进制约束（`NR-09`）。执行命令前必须先核对复用池与规划器的真实状态标记（`NR-08`）：

| 组件 | 状态标记 | 当前公开边界 |
| :--- | :--- | :--- |
| `PaeoniaOS/ohos-kernel-drivers` | `[SCAFFOLD_ONLY]` | 仅 RFC 文档与骨架，尚无内核源码 |
| `PaeoniaOS/mesa-ohos` | `[SCAFFOLD_ONLY]` | 仅 RFC 文档与骨架，尚无 Mesa 源码 |
| `builder` `ohos-plan`/`byof-plan` | `[PLAN_ONLY]` | 仅离线校验规划，不拆包或打包镜像 |
| 公开 Git 与 GitHub Releases | `零闭源` | 不托管原厂固件与商业系统镜像 |

## 主力机型已知限制

权威设备状态由 `PaeoniaOS/devices` 单源驱动（见 [设备支持总览](/zh/devices/)）。当前主力公开机型现存限制如下：

| 机型 | 阶段 | 当前已知限制 |
| :--- | :--- | :--- |
| [小米 15S Pro（`dijun`）][dev-dj] | `Stage 3` | `DP-1` 待复测；GNSS/红外/SCP；无 KVM |
| [华为擎云 L420x][dev-l4] | `Stage 1` | 桌面受阻于 `SA10`；GPU 与无线待适配 |

- `xiaomi/dijun` 零售版固件由 `xhee` 独占 EL2，因此 `/dev/kvm` 硬件虚拟化永久不支持；冷启 Day-0 `SELinux Enforcing=1` 已验证，其余非安全外设尾项处于收口阶段。
- `huawei/qingyun-l420x` 当前已验证网口 SSH 下的 CPU 渲染与 DRM/KMS 实时帧，HVGR GPU 加速与无线输入外设尚未完成适配。

## 跨机型运行期与宿主机操作约束

- **硬件 TEE / HUKS `Fail-Closed` 边界**：目标硬件无法访问厂商安全世界密钥或 TEE 服务时，密钥库与生物识别接口必须在能力查询与执行期双端显式拒绝（`Fail-Closed`），禁止伪装硬件可信态。
- **标准上游 Linux F2FS 存储统计异常**：未补齐 `/sys/fs/hmfs/userdata/main_blkaddr` 节点时，HarmonyOS `storage_daemon` 会报错或将已用容量统计为实际值的约两倍；处理方案见 [用户态 `.para` 配置](/zh/porting/userspace-params) 与 [Builder 工具链](/zh/tools/builder)。
- **刷写顺序与宿主脚本约束**：先刷 `super` 或在 `set_active` 前跳过 `fastboot reboot bootloader` 刷盘屏障会导致槽位错位（`NR-10`，见 [通用刷机与防砖指南](/zh/ops/)）；对外独立 Windows `.bat` 必须为纯 7-bit ASCII 与 `CRLF` 换行（`NR-07`）。

## 提交新增限制与诊断证据

向 [`PaeoniaOS/.github/issues`][issues] 提交新限制前，须按以下步骤准备证据：

1. 先检索 [常见问题与排障][faq] 与 [负结果台账][nr]，确认该现象不属于已记录问题。
2. 按 [应用侧载与诊断日志](/zh/ops/sideload-and-logs) 采集并脱敏 `dmesg`、`hilog`、`fastboot getvar product` 与当前槽位状态。
3. 附上目标机型代号、公开仓提交 SHA 与可复现命令，严禁携带闭源二进制或设备 PII。

[faq]: /zh/guide/faq
[nr]: /zh/reference/negative-results
[dev-dj]: /zh/devices/xiaomi-dijun
[dev-l4]: /zh/devices/huawei-qingyun-l420x
[issues]: https://github.com/PaeoniaOS/.github/issues
