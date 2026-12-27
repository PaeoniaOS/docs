# 公开版已知问题与排障 FAQ

本页按公开里程碑口径记录各适配机型的已知边界与高频实操排障步骤。关于项目定位、内核 ABI、双 TLS 图形桥接与开源协议等架构级问答，请配合查阅 [**常见问题与排障参考**](/zh/community/faq)。

::: tip 两个页面的互补分工
- **刷机实操、侧载日志与各机型公开已知边界**：当前页面（[`/zh/ops/known-issues`](/zh/ops/known-issues)）。
- **项目定位、GKI 内核 ABI、GPU 桥接与许可问答**：[`/zh/community/faq`](/zh/community/faq)。
:::

---

## 1. 公开里程碑已知边界总览

### 小米 15S Pro（`dijun` / 玄戒 `XRING O1`，`Stage 3 / Alpha 1`）

| 子系统 | 状态 | 现状说明与后续计划 |
| :--- | :--- | :--- |
| **Type-C `DP-1` 外接显示** | `部分正常` | `Linux 6.18.67-4k` 存在 `drm_dp_dpcd_read_link_status` 回归；补丁已合入 `Hi-Jiajun/xiaomi-xring-o1-kernel-modules`，待下轮联测复核。 |
| **GNSS 冷启定位白名单** | `部分正常` | 原生定位桥接与星历通道在线，冷启定位设置白名单同步收尾中。 |
| **SensorHub 子传感器** | `部分正常` | 基础环境光与方向回退可用，完整 SCP 子传感器目录恢复中。 |
| **红外发射（`ir-spi`）** | `部分正常` | 内核节点已就绪，冷启用户态服务自启收敛中。 |
| **硬件虚拟化（`/dev/kvm`）** | `硬件受限` | 量产 `XRING O1` 原厂 EL2 虚拟化层（`xhee`）独占 EL2，Linux 运行在 EL1，无 `/dev/kvm`。 |

完整硬件状态矩阵见 [小米 15S Pro（`dijun`）](/zh/devices/xiaomi-dijun)。

### 华为 MatePad Air 2024（`BKY-W20N` / `hisilicon,charlotte`，筹备专题）

- 当前公开页面仅说明**公开安全架构定位与多仓收敛方向**。
- 正式机型清单、刷机引导与外设验证矩阵尚未公开发布。
- 详见 [华为 MatePad Air 2024（`BKY-W20N`）](/zh/devices/huawei-bky-w20n)。

### 华为擎云 L420x（`qingyun-l420x` / 海思麒麟 `Kirin 9000C`，`Stage 1 基础可启动`）

- 直接运行原厂未修改 UOS `5.10.97-arm64-desktop-full` 内核（补丁序列有意为空 + 可选 `ion_compat.c`），以网口 SSH/SCP 为主要调试通道（`HDC` 主机侧会话可能陈旧需重连），OpenHarmony 数据盘复用 `/dev/sdd7`（保留原厂 UOS 根、`/data`、GPT 与 ESP 不动）。
- `drm-query`、DRM 启动画面与 CPU 软件桌面已在内置屏幕输出实时帧；**原生 OpenHarmony 桌面阻塞于 `SA10` 可见性**（RenderService 已注册 SA10，但 Foundation 仍报 `GetSaWrap SA:10 not start`），**`GPU/HVGR` 未开始**，且 **GPL-3.0 衍生 HDI VDI 已按许可隔离排除**。
- 内置键盘/触控板、Wi-Fi/蓝牙、音频、USB/外接显示、摄像头/生物识别与 ACPI 电源管理仍处计划阶段。
- 详见 [华为擎云 L420x（PC）](/zh/devices/huawei-qingyun-l420x)。

---

## 2. 高频实操排障 FAQ

::: details 执行 `git clone https://github.com/PaeoniaOS` 报 repository not found？
`https://github.com/PaeoniaOS` 是 GitHub **组织主页**，不是单个 Git 仓库。请克隆具体子仓库，例如 `git clone https://github.com/PaeoniaOS/docs.git` 或 `git clone https://github.com/PaeoniaOS/core.git`。全生态 19 仓清单见 [快速开始与仓库总览](/zh/guide/getting-started)。
:::

::: details 刷机提示成功，但开机槽位不对或启动失败？
请确认严格遵循**先刷体积较小的目标槽物理分区、最后刷 `super`**，随后执行 `fastboot reboot bootloader` 冲刷 UFS 写缓存并连续两次复验 `getvar product`，再执行 `set_active` 与 `reboot`。详见 [通用刷机与防砖排障](/zh/ops/)。
:::

::: details Windows 运行辅助 `.bat` 报 `'...' is not recognized`？
Windows `cmd.exe` 在 `chcp 65001` 下解析含 UTF-8 中文的 `.bat` 文件会发生指针错位。请保持 `.bat` 严格为纯 7-bit ASCII 与 `CRLF` 换行（无 BOM、无 `chcp 65001`），中文引导改写到 Markdown 文档。详见 [通用刷机与防砖排障](/zh/ops/)。
:::

::: details 开机后 `hdc list targets` 为空怎么办？
先排查数据线与主板后置 USB 口，再执行 `hdc kill && hdc start && hdc list targets`。若是刚刷写的新镜像，请先通过早期日志确认 `init_boot` 是否已执行到 `switch_root`（见 [应用侧载与诊断日志采集](/zh/ops/sideload-and-logs) 与 [PID1 常见坑](/zh/community/faq)）。
:::

::: details 哪里可以下载预编译 ROM 或闭源固件包？
PaeoniaOS 不提供任何闭源固件包或商业 ROM 下载。所有公开 Git 仓库与 GitHub Releases 均坚持零闭源二进制托管；关于纯开源 CI 自动编译与本地 BYOF 合成边界，请查阅 [CI 自编译与本地构建](/zh/guide/ci-and-building) 与 [开源合规与 BYOF 政策](/zh/legal/compliance)。
:::

::: details 如何安全提交带日志的 Bug 反馈？
请先按 [应用侧载与诊断日志采集](/zh/ops/sideload-and-logs) 抓取 `sysinfo.txt`、`dmesg.txt`、`hilog.txt` 及相关 `faultlogger` 文件并逐项完成**隐私脱敏检查单**，再提交至 [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues)。
:::
