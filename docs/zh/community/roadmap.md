# 公开工程路线图

工程任务严格按优先级与前后置技术依赖排序，不做日历工期估算；所有任务均须在主机或实机通过防回归测试与仓库卫生门禁后合入。

## 核心运行时、共享驱动与构建工具（`PaeoniaOS`）

| 优先级 | 工程任务 | 前置依赖 | 归口仓库与验收门禁 |
| :---: | :--- | :--- | :--- |
| **P0** | 清除 `PaeoniaOS/core` 剩余板级默认值（`usb-udc-guard` UDC 路径参数化、`hybris-bridge` GPU 库探测通用化、`control-center` 中 `smart_chg` 等节点由 `capabilities.json` 驱动）。 | 无 | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) + [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices)（`make -C device-parts/bootanimation/native-player test-cpu`、`check_hygiene.py`） |
| **P1** | 在 `open-base-info`、`ohos-plan` 与 `PaeoniaOS/PaeoniaOS` 清单基础上落地 **路线 A（纯开源）**（`paeonia-ohos-open-base-<arch>.erofs`，兼容旧名 `uniohos-open-base-<arch>.erofs`）自动构建配方与 CI 校验。 | 目标架构（`arm64` / `x86_64`）Core P0 参数化完成 | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) + [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core)（`unittest` + `fsck.erofs` SHA-256 校验） |
| **P1** | 将 **路线 B（本地 BYOF）** `byof-plan` 从 `--dry-run` 离线规划推进至本地可复现 EROFS/`super` 合成执行器，内建 `ro,norecovery` 断言。 | 统一 16 核单档 EROFS 打包器（`fs-tools`）+ `gki-sdk` 离线门禁 | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) + [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk)（`R1 == R2` 可复现打包校验） |
| **P1** | 收敛跨芯片共享的 OpenHarmony Linux 内核驱动（`PaeoniaOS/ohos-kernel-drivers`）与 Mesa WSI 补丁及 ICD 模板（`PaeoniaOS/mesa-ohos`）。 | 目标芯片内核与 DRM/KMS 基线 | [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers)、[`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos)（`reusable-hygiene-gate.yml` + 编译检查） |

## 多芯片 `2+2` 设备扩展（`PaeoniaOS-Devices`）

现役 `2+2` 工作区覆盖 9 个芯片系与 13 台确认在研机型（含跨代共享 `qualcomm-common`）。

| 优先级 | 工程任务 | 依赖链 | 目标仓库 |
| :---: | :--- | :--- | :--- |
| **P0** | 推进 **华为擎云 L420x（`qingyun-l420x` / `Kirin 9000C`）** 从 Stage 1（原厂 UOS `5.10.97` 未改内核、CPU/DRM 实时帧、网口 SSH/SCP 为主、`/dev/sdd7` 数据盘）进入 Stage 2：解除 RenderService `SA10` 可见性阻断以点亮原生 OpenHarmony 首帧，补齐键盘/触控板输入 HAL、Wi-Fi/音频并登记至 `PaeoniaOS/devices`（`GPU/HVGR` 未开始，GPL-3.0 HDI VDI 保持排除）。 | 解除 `SA10` 可见性阻断 -> Core P0 参数化 | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp)、[`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel)、[`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) |
| **P1** | 收口 **小米 15S Pro（`dijun`）** 剩余 `Stage 3` 外设尾项（Type-C `DP-1` `6.18.67-4k` 链路状态复测、GNSS 白名单自启、完整 SCP 子传感器目录、`ir-spi` 自启），并完成深睡待机（`< 1% CPU`）回归以达成 Stage 4。 | 既有 Day-0 `SELinux Enforcing=1` 基线 | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) |
| **P1** | 在 **小米平板 7 Ultra（`jinghu` / `XRING O1`）** 已验证 Slot-A 离电启动、`3200x2136@120Hz` SceneBoard 桌面、`120Hz` THP 触控、`hdcd` 与持久化 `o80_data_a` 的基础上继续完善外设，并同步推进同芯 `violin`（`2+2` 就绪），共用 `xiaomi-xring-o1-{bsp,kernel}` 且零复制 `common/`。 | Core P0 + `dijun` Stage 3 收口 | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp)、[`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) |
| **P1 -> P2** | 收口 **华为 MatePad Air 2024 柔光版（`bky-w20n` / `Kirin T90`）** Stage 3 尾项（`6.18.67-lts` 物理 `sdd87` 专项验证、`5.10.43 #22 R3` 相机 `0x1005 bit 17`、原生 V2.5 `ThermalHdi` 7 条后置 `getattr` AVC、`4.2` `SELinux Enforcing=1` 冲突）；并推进 **`snowcastle`**（Stage 1-2）、**`r11s`**（主线 Linux + `edk2-msm` UEFI + Freedreno `FD5xx`）、共享 `qualcomm-common` 的高通机型及 Intake Issue 新芯片族。 | Stage 0/1/3 启动证据 + Intake 审核 | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp)、[`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel)、[`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices)、[`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) |

## 路线 A（纯开源）、开源 Mesa 与芯片 `K/U/F` 替代

| 优先级 | 演进方向 | 依赖与客观判据 |
| :---: | :--- | :--- |
| **P0 -> P1** | 加固 `PaeoniaOS/mesa-ohos` 与 `PaeoniaOS/core/hybris-bridge` 中的 `PanVK` / `Turnip` / `Freedreno` / `PowerVR` / `Venus` / `RADV` / `ANV` 零拷贝路径，使 Stage 2 在零闭源 GPU 库下稳定进桌面。 | DRM/KMS 原子提交 + `mesa-ohos` WSI 对齐 |
| **P1 -> P2** | 在 `xiaomi-xring-o1-bsp` 中扩大 U 轨（`vpu-stateless`、`npu-nnrt`、`npu-timvx-aot`、`open-batterysecret`）与 F 轨（`cirrus-csdsp`、`vdsp-xrp`、`isp-overlay`）对闭源 Sidecar 适配器的替换比例。 | 上游 K/U/F 离线门禁通过 |
| **P2** | 维持 `6.18.32-4k` / `6.18.67-4k LTS` 零 KMI 漂移，同时通过 `audit_k7_readiness.py` 与 `gki-btf-diff` 离线跟踪 Linux 7.x `K7` 符号与结构体变更。 | `PaeoniaOS/gki-sdk` 离线 ABI 门禁 |
| **P1 -> P2** | 将预留的 `container-oss` 槽位对接 `Waydroid 1.6.3` / `Lepton` / `Redroid` 与 MIT `hapsigner-rs`；以下 3 项判据满足至少 2 项（`>= 2/3`）时，主力研发转向纯开源 `ohos-oss`：① 开源兼容层稳定运行核心日常应用；② 开源 `window_scene_board` 与系统应用套件具备社区可持续维护能力；③ 本地 BYOF 路线因上游限制难以为继，或开源栈在日常体验上达到可用水平（见 [路线 A 与路线 B（本地 BYOF）工作流](/zh/guide/byof-workflow)）。 | 客观 `>= 2/3` 触发条件核验 |

## `Good First Contributions`（无需稀缺样机）

以下任务可在普通 Linux `x86_64` 或 `arm64` 主机直接开发与验证：

| 方向 | 切入点 | 目标仓库 | 本地检查命令 |
| :--- | :--- | :--- | :--- |
| GKI 离线门禁 | 补充 ELF64 边界单测，或扩充纯 Python BTF / DTBO 诊断输出。 | `PaeoniaOS/gki-sdk` | `python3 -m unittest discover -s tests -v` |
| 清单与 Schema | 改进 `paeonia-builder` 校验报错，或补充非 A/B 笔记本与单板机测试夹具。 | `PaeoniaOS/builder` | `python3 -m unittest discover -s tests -v` |
| 图形恢复界面 | 优化 LVGL v9.2 布局与双语文本，或在 `tests/test_recovery_core.c` 补充断言。 | `PaeoniaOS/recovery` | `make CC=clang verify` |
| 可选扩展插件 | 为通用后端（`SINK=generic`）补充宿主 Sanitizer 用例或新插件脚手架。 | `PaeoniaOS/plugin` | `make hygiene && make all && make test` |
| 双语文档站 | 精简中英技术表述、补充排障 FAQ 条目或更新架构图。 | `PaeoniaOS/docs` | `npm install && npm run docs:build && python3 scripts/check_hygiene.py` |
