# 公开版已知问题与排障 FAQ

本页记录各机型当前的已知限制与实操排障步骤；关于项目定位、GKI 内核 ABI、`TPIDR_EL0` 桥接与许可证问题，见 [常见问题与排障参考](/zh/community/faq)。

## 各机型已知限制

### 小米 15S Pro（`dijun` / 玄戒 `XRING O1`，Stage 3，Day-0 `SELinux Enforcing=1`）

| 子系统 | 状态 | 现状与后续计划 |
| :--- | :--- | :--- |
| Type-C `DP-1` 外接显示 | `部分正常` | `Linux 6.18.67-4k` 存在 `drm_dp_dpcd_read_link_status` 回归；补丁已合入 `Hi-Jiajun/xiaomi-xring-o1-kernel-modules`，待硬件复测。 |
| GNSS 冷启定位白名单 | `部分正常` | 原生定位桥接与星历通道在线，冷启定位设置白名单同步收尾中。 |
| SensorHub 子传感器 | `部分正常` | 基础环境光与方向回退可用，完整 SCP 子传感器目录恢复中。 |
| 红外发射（`ir-spi`） | `部分正常` | 内核节点已就绪，冷启用户态服务自启收敛中。 |
| 硬件虚拟化（`/dev/kvm`） | `硬件受限` | 量产 `XRING O1` 原厂 EL2 虚拟化层（`xhee`）独占 EL2，Linux 运行于 EL1，无 `/dev/kvm`。 |

完整硬件状态见 [小米 15S Pro（`dijun`）](/zh/devices/xiaomi-dijun)。

### 华为 MatePad Air 2024 柔光版（`bky-w20n` / `Kirin T90`，Stage 3）

| 子系统 | 状态 | 现状与后续计划 |
| :--- | :--- | :--- |
| 相机阶段 2（`5.10.43 #22 R3`） | `部分正常` | `0x1005 target_map bit 17 (0x20000)` 返回 `-E2BIG`。永久禁止直载 7.0 `isp_fw.elf`。 |
| `6.18.67-lts` 物理 `sdd87` | `NO-GO` | 维持 fail-closed，默认强制 `bky70.data=tmpfs`，待专项窗口刷验。 |
| 原生 V2.5 `ThermalHdi` | `部分正常` | 7 条后置 `getattr` AVC 待 V2.6 补齐。 |
| `4.2` 应用市场 `634001` | `限制` | 受 `4.2` 底座云端校验拒绝，该轨仅走离线侧载 HAP。 |
| `4.2` `SELinux Enforcing=1` | `待收敛` | 9 条上游 `neverallow` 冲突暂隔离于离线清单（`enforcing_42_delta.cil` 已离线预编译）。 |

完整硬件状态见 [华为 MatePad Air 2024 柔光版（`bky-w20n`）](/zh/devices/huawei-bky-w20n)。

### 华为擎云 L420x（`qingyun-l420x` / `Kirin 9000C`，Stage 1）

- 运行未修改的原厂 UOS `5.10.97-arm64-desktop-full` 内核（空补丁序列 + 可选 `ion_compat.c`），以网口 SSH/SCP 为主要调试通道（`HDC` 主机侧会话可能陈旧需重连），OpenHarmony 数据盘使用 `/dev/sdd7`，保留原厂 UOS 根、`/data`、GPT 与 ESP 不动。
- `drm-query`、DRM 启动画面与 CPU 软件桌面已在内置屏幕输出实时帧。原生 OpenHarmony 桌面阻塞在 `SA10` 可见性（RenderService 已注册 SA10，但 Foundation 仍报 `GetSaWrap SA:10 not start`），`GPU/HVGR` 尚未开始，且 GPL-3.0 衍生 HDI VDI 已按许可隔离排除。
- 内置键盘/触控板、Wi-Fi/蓝牙、音频、USB/外接显示、摄像头/生物识别与 ACPI 电源管理待适配；详见 [华为擎云 L420x（PC）](/zh/devices/huawei-qingyun-l420x)。

### 其他在研机型实况

| 机型 / 代号 | 芯片平台 | 当前进展与待适配项 |
| :--- | :--- | :--- |
| 小米平板 7 Ultra（`xiaomi/jinghu`） | `XRING O1`（私有孵化） | Slot-A 真机已实现离电启动、`3200x2136@120Hz` SceneBoard 桌面、`120Hz` Goodix GT7997F THP 触控、`hdcd` 与持久化 `o80_data_a`；Wi-Fi、音频与 `SELinux Enforcing` 待适配。 |
| iPhone 6s / 6s Plus（`apple/snowcastle`） | Apple A9 | Stage 1-2：16K 主线内核已点亮 OpenHarmony 桌面，并支持实验性 Mesa PowerVR Vulkan。 |
| OPPO R11s（`oppo/r11s`） | Qualcomm MSM | 主线 Linux + `edk2-msm` UEFI + Freedreno `FD5xx` 适配线。 |
| 小米平板 7S Pro 12.5（`xiaomi/violin`） | `XRING O1` | `2+2` 仓库结构已就绪，私有孵化推进中。 |

## 高频排障 FAQ

::: details 执行 `git clone https://github.com/PaeoniaOS` 报 repository not found？
`https://github.com/PaeoniaOS` 是 GitHub 组织页，不是单个 Git 仓库。克隆主仓请执行 `git clone https://github.com/PaeoniaOS/PaeoniaOS.git`，或按需克隆单个子仓（如 `PaeoniaOS/docs.git`、`PaeoniaOS/core.git`）。全生态 22 仓映射表见 [快速开始与仓库总览](/zh/guide/getting-started)。
:::

::: details 刷机提示成功，但开机槽位不对或启动失败？
核查是否按顺序先刷备用槽的物理小分区、最后刷 `super`，随后执行 `fastboot reboot bootloader` 冲刷 UFS 写缓存并连续两次复验 `getvar product`，再执行 `set_active` 与 `reboot`。详见 [通用刷机与防砖指南](/zh/ops/)。
:::

::: details Windows 运行辅助 `.bat` 报 `'...' is not recognized`？
Windows `cmd.exe` 在 `chcp 65001` 下解析含 UTF-8 中文的 `.bat` 会出现字节偏移错位。保持 `.bat` 严格为纯 7-bit ASCII 与 `CRLF` 换行（无 BOM、无 `chcp 65001`），中文引导改放 Markdown 文档。详见 [通用刷机与防砖指南](/zh/ops/)。
:::

::: details 开机后 `hdc list targets` 为空？
先检查数据线与主板后置 USB 口，再执行 `hdc kill && hdc start && hdc list targets`。若是刚刷入的新镜像，通过早期日志核实 `init_boot` 是否已执行到 `switch_root`（见 [应用侧载与诊断日志采集](/zh/ops/sideload-and-logs) 与 [常见问题](/zh/community/faq)）。
:::

::: details 哪里可以下载预编译 ROM 或闭源固件包？
PaeoniaOS 不提供任何闭源固件包或商业 ROM 下载，公开 Git 仓库与 GitHub Releases 均零闭源二进制托管。纯开源 CI 编译与本地 BYOF 合成边界见 [CI 自编译与本地构建](/zh/guide/ci-and-building) 与 [开源合规与本地 BYOF 政策](/zh/legal/compliance)。
:::

::: details 如何安全提交带日志的 Bug 反馈？
按 [应用侧载与诊断日志采集](/zh/ops/sideload-and-logs) 抓取 `sysinfo.txt`、`dmesg.txt`、`hilog.txt` 与对应 `faultlogger` 文件并完成隐私脱敏检查单，再提交至 [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues)。
:::
