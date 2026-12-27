# 公开工程路线图（优先级与依赖顺序队列）

PaeoniaOS 的工程演进严格遵循 **优先级队列** 与 **前后置技术依赖顺序**，不做任何日历式工期估算；所有任务均须在主机或实机通过防回归测试与仓库卫生门禁后方可合入。

## 队列一：跨芯片核心参数化与 Builder 自动化（`PaeoniaOS/core` -> `builder`）

| 优先级 | 工程任务 | 前置依赖 | 归口仓库与验收门禁 |
| :---: | :--- | :--- | :--- |
| **P0** | 清除 `PaeoniaOS/core` 剩余板级参考默认值（`usb-udc-guard` 默认 UDC 路径参数化、`hybris-bridge` 图形库探测通用化、`control-center` 中 `smart_chg` 等节点完全由 `capabilities.json` 驱动）。 | 无（可按模块拆小 PR 并行推进） | [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) + [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices)（`test-cpu`、`check_hygiene.py`） |
| **P1** | 在 `open-base-info` 与 `ohos-plan` 规格基础上落地 **方式 A**（`paeonia-ohos-open-base-<arch>.erofs`，兼容旧名 `uniohos-open-base-<arch>.erofs`）纯开源基座自动构建配方与 CI 验证流水线。 | 目标架构（`arm64` / `x86_64`）Core P0 参数化完成 | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) + [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core)（`unittest` + `fsck.erofs` SHA-256 校验） |
| **P1** | 将 **方式 B** `byof-plan` 从离线规划（`--dry-run`）演进至本地可复现 EROFS/super 自动拼装流程，内建关键分区 `ro,norecovery` 强断言。 | 统一 16 核单档 EROFS 打包器（`fs-tools`）+ `gki-sdk` 离线门禁 | [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) + [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk)（`R1 == R2` 双遍可复现校验） |

## 队列二：新芯片接入与多设备形态扩展（`PaeoniaOS-Devices`）

| 优先级 | 工程任务 | 前后置依赖链 | 归口仓库与验收门禁 |
| :---: | :--- | :--- | :--- |
| **P0** | 推动 **华为擎云 L420x（`qingyun-l420x` / 海思麒麟 `Kirin 9000C`）** 从 Stage 1（原厂 UOS `5.10.97` 未改内核、CPU/DRM 实时帧、SSH/SCP 为主、`/dev/sdd7` 数据盘）迈向 **Stage 2**（解决 RenderService `SA10` 可见性阻断以点亮原生 OpenHarmony 首帧、内置键盘与触控板输入 HAL、Wi-Fi/音频及 `PaeoniaOS/devices` 清单登记；`GPU/HVGR` 当前未开始）。 | 解除 RenderService `SA10` 可见性阻断 -> Core P0 参数化 | [`hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp)、[`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel)、[`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) |
| **P1** | 收口 **小米 15S Pro（`dijun`）** 剩余 `Stage 3` 外设尾项（Type-C `DP-1` `6.18.67-4k` 链路状态复测、GNSS 定位白名单自启、完整 SCP 子传感器目录、SPI 红外自启）并完成低功耗深睡（`< 1% CPU`）回归以达成 **Stage 4**。 | 既有 Day-0 `SELinux Enforcing=1` 基线 | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) |
| **P2** | 在同芯片 `XRING O1` 平板设备上复用 `xiaomi-xring-o1-{bsp,kernel}`（通过 `profiles/xiaomi/<代号>/` 与独立 `dtbo_target` 隔离差异，零复制 `common/`）。 | Core P0 + `dijun` Stage 3 收口 | [`xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp)、[`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) |
| **P2** | 接纳新芯片族（**高通 Snapdragon**、**联发科 Dimensity**、**瑞芯微 Rockchip** 与 **`x86_64` PC**）贡献者通过 Intake Issue 申请 `PaeoniaOS-Devices/<厂商>-<芯片>-{bsp,kernel}` 双仓。 | Stage 0/1 实机启动日志 + 准入审核 | [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues)、[`PaeoniaOS-Devices`](https://github.com/PaeoniaOS-Devices) |

## 队列三：方式 A 纯开源基座、开源 Mesa 与芯片 `K/U/F` 替代深化

1. **开源 Mesa 与 DRM/KMS 对等路径（`P0 -> P1`）**：强化 `PaeoniaOS/core/hybris-bridge` 中的 `PanVK` / `Turnip` / `RADV` / `ANV` 零拷贝渲染链路，确保方式 A 在零闭源 GPU 库下同等稳定进桌面。
2. **芯片 `K/U/F` 纯开源驱动渐进接入（`P1 -> P2`）**：在 `PaeoniaOS-Devices/xiaomi-xring-o1-bsp` 内逐步扩大中立 U 轨（`vpu-stateless`、`npu-nnrt`、`npu-timvx-aot`、`open-batterysecret`）与 F 轨（`cirrus-csdsp`、`vdsp-xrp`、`isp-overlay`）对 Sidecar 闭源适配器的替换比例。
3. **Linux 7.x `K7` 内核演进准备（`P2`）**：在守住 `6.18.32-4k / 6.18.67-4k LTS` 零 KMI 漂移的同时，持续使用 `audit_k7_readiness.py` 与 `gki-btf-diff` 追踪上游符号与结构体迁移。
4. **阶段二纯开源安卓容器与重仓切换判据（`P1 -> P2`）**：在预留 `container-oss` 接口槽对接 `Waydroid 1.6.3 / Lepton / Redroid` 与 MIT `hapsigner-rs`；当以下 3 项客观判据满足至少 2 项（`>= 2/3`）时，重仓切向纯开源 `ohos-oss`：① 开源兼容层覆盖主流日常生态应用（能稳定运行核心日常应用）；② 开源 `window_scene_board` 与系统应用套件具备社区可持续维护能力；③ 本地合成路线因上游限制不再可持续（或开源方案已全面追平消费级体验）（详见 [方式 A 与方式 B（BYOF）工作流](/zh/guide/byof-workflow)）。

## 队列四：适合外部社区贡献者的 `Good First Contributions`

外部开发者无需拥有稀缺的特定品牌样机，即可在普通 Linux `x86_64` 或 `arm64` 开发机上直接开发、测试并提交 PR：

| 方向领域 | 适合上手的贡献切入点 | 目标仓库 | 本地一键自测命令 |
| :--- | :--- | :--- | :--- |
| **GKI 内核离线校验** | 补充 ELF64 边界用例，或扩充纯 Python BTF / DTBO 结构对比诊断输出。 | `PaeoniaOS/gki-sdk` | `python3 -m unittest discover -s tests -v` |
| **设备清单与构建 CLI** | 增强 `paeonia-builder` 校验报错提示，或补充非 A/B 笔记本/单板机 Schema 测试夹具。 | `PaeoniaOS/builder` | `python3 -m unittest discover -s tests -v` |
| **跨芯片图形恢复界面** | 完善 LVGL v9.2 排版与双语界面，或在 `tests/test_recovery_core.c` 增加边界单元测试。 | `PaeoniaOS/recovery` | `make CC=clang verify` |
| **可选多协议扩展插件** | 为通用芯片输出后端（`SINK=generic`）补充宿主 Sanitizer 向量或新插件脚手架。 | `PaeoniaOS/plugin` | `make hygiene && make all && make test` |
| **双语文档与架构图** | 润色英文/中文移植指南、补充排障 FAQ 条目或更新技术架构示意。 | `PaeoniaOS/docs` | `npm install && npm run docs:build && python3 scripts/check_hygiene.py`（首次克隆须先运行 `npm install`） |
