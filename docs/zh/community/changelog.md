# 版本演进与更新日志（`v0.1.0 -> v0.2.0` 及 `2026-12` 对齐）

客观汇总 PaeoniaOS 全生态纯源码 Release 里程碑、芯片级开源 `K/U/F` 建仓进展、关键实机安全突破与双组织自动化治理上线记录。

## 1. 全生态仓库发布基线总览（`v0.2.0` 与 `v0.1.0`）

当前生态含 **`16+1` 座已导出公开仓**（`16` 座已导出仓 + `1` 座无线伴生仓 `Hi-Jiajun/mt6639-wifi7-dijun`；另含 `2` 座海思 Charlotte Stage 1 实码仓 `hisilicon-charlotte-{bsp,kernel}`，GitHub 总览合计 19 座公开仓）。具体基线：11 座仓库发布 `v0.2.0` 纯源码 Release，另包含 3 座芯片开源 `K/U/F` 仓库（`v0.1.0`）、双组织治理仓（`v0.1.0`）、海思 Charlotte Stage 1 实码仓（`main`）与 `MT6639` 仓库（`v0.3.1-pre`）。原主机工作台仓（`uniodeck`）已转为私有维护，不再列为公开仓库。

| 公开仓库 | 发布版本 | 许可证 | `v0.1.0 -> v0.2.0` 核心演进内容 |
| :--- | :---: | :--- | :--- |
| [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `v0.2.0`（含发布后 `main` 增补） | `CC-BY-4.0` + `Apache-2.0` | `v0.2.0` 标签发布 25 组中英双语专题；**`v0.2.0` 发布后 `main` 文档更新**维护 32 组现役专题（下线原公开 `uniodeck` 页面并新增 2026-12-22 排障/CI/机型专题）、4 套品牌矢量与分享卡片资产（`og-card.png`）、`sitemap.xml`、`llms.txt`、`LICENSE-APACHE` 与顶栏 `v0.2.0` 版本与更新导航菜单。 |
| [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `v0.2.0`（含 `2026-12` `main`） | `Apache-2.0` | 包含 5 个跨芯片子系统（`early-bringup`、`sidecar-runtime`、`hybris-bridge`、`android-container`、`device-parts`），升级 **`paeonia-bootanim`**（方案 C 纯几何牡丹 + SIL OFL 1.1 `Noto Sans Medium` SDF 重烘焙、`10-bit Display-P3`、可选 1:1 `UOB1`、单目标 `bootanimation`）。 |
| [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `v0.2.0`（含 `2026-12` `main`） | `Apache-2.0` | 包名升级 `paeonia-builder`（保留 `uniohos-builder` 兼容别名）：提供方式 A/B CLI、统一 16 核单档 EROFS 参数（`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`，禁 `-Ededupe`）与 `hotbind_test_harness.sh`。 |
| [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `v0.2.0`（含 `2026-12` `main`） | `MIT` | 包名升级 `paeonia-gki-sdk`：纯 Python 零第三方依赖工具箱（`9` 个 CLI 命令 + `_elfmod.py`），覆盖 `EXTENDED_MODVERSIONS`、ARM64 GOT/KCFI 门禁、BTF 对比与 DTBO 工具。 |
| [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `v0.2.0` | `Apache-2.0` | 设备注册索引收录 `小米 15S Pro（dijun）`（`Alpha 1`、`Linux 6.18.67-4k LTS`、Day-0 `SELinux Enforcing=1`、`two_stage_boot_done: true`、`DP-1 部分正常`）。 |
| [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `v0.2.0` -> `main`（20 模块） | `Apache-2.0` + `MIT` | **`v0.2.0` 交付 19 个纯 C11 核心模块**，新增 `rec_charger` 与 `rec_log_export`；**当前 `main` 扩至 20 个模块**，新增 `paeonia_vec_raster.c`、R-B1 120fps 纯平牡丹入场与 **34 屏界面重构，通过 WCAG 2.1 AA 对比度校验**。 |
| [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | `v0.2.0` | 多协议独立授权 | 单纯聚合扩展插件宿主仓，涵盖统一 `/vendor/lib64/libuniohos_cb1_hdr.so` 且同时支持 `SINK=generic` 与 `SINK=xring-o1` 的 `cb1-hdr`（`GPL-2.0-or-later`）。 |
| [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) | `v0.2.0` | `Apache-2.0` | 玄戒 `XRING O1` 12 子系统共享 HAL 适配、`recovery-platform/`（10 个宿主联测硬件绑定源文件，目录共 25 文件，含 Stage-1 路由器）、双槽 UEFI 刷写屏障与 `dijun` Day-0 `Enforcing=1` 配置。 |
| [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | `v0.2.0`（含 `2026-12` `main`） | `GPL-2.0-only` | **Linux `6.18.67-4k` LTS**（`KMI_GENERATION=6`、`O1_Xhee2KVM`、`xpm173` Step 2 生产信任根、纯内存 `rust_binder.ko`、`CONFIG_SND_VERBOSE_PROCFS`，兼容原厂 `6.18.32`）、USB/DP `dtbo` 叠加层、`HMFS ioctl` 兼容补丁及树外 `.ko` 源码。 |
| [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `v0.2.0` | `GPL-2.0-only` | 5 分支权威纯文本设备树仓库（`base.dts` + 8 份 `dtbo/*.dts`）、`dt-bindings/xring/`、原厂 `hyperos-4-6.18`（`6.18.32`）与 `custom-6.18`（`6.18.67-4k` LTS）。 |
| [`Hi-Jiajun/OmniSU`](https://github.com/Hi-Jiajun/OmniSU) | `v0.2.0` | `GPL-2.0-only` + `Apache-2.0` | **`OmniSU`**（已迁至个人单仓 `Hi-Jiajun/OmniSU`，旧 `Hi-Jiajun/unisu` 已归档）：物理隔离的内核策略门禁（`kmod/`）与四维运行时权限代理（`userspace/` / `manager-app/`）。 |
| [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `v0.1.0` | `GPL-2.0-only` | 芯片开源 **K 轨**首次公开建仓：整理并发布 `xring-modules/`、15 份 SHA-256 溯源找回模块、`6.18.32-4k` 与 `6.18.67-4k` LTS 补丁栈（含 `dp_link_status_618` 修复）与 KUnit + L1-L3 离线门禁。 |
| [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `v0.1.0` | `Apache-2.0` / `Apache-2.0 OR MIT`（`modem-gpl2/` 独立 `GPL-2.0-only`） | 芯片开源 **U 轨**首次公开建仓：上线 `open-batterysecret`、`vpu-stateless`、`npu-nnrt`、`npu-timvx-aot`、`camera-cdi` 与独立进程 IPC 隔离的 `modem-gpl2/`。 |
| [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `v0.1.0` | `Apache-2.0 OR MIT` | 芯片开源 **F 轨**首次公开建仓：落地绝对零原厂二进制的 `F-1`（`cirrus-csdsp`）、`F-2`（`vdsp-xrp`）与 `F-3`（`isp-overlay`）硬件安全校验器与协议文档。 |
| [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `v0.3.1-pre` | `GPL-3.0` | `MT6639` Wi-Fi 7 / 6GHz EHT 热点与 LE Audio 研究（覆盖 `dijun`、`violin`、`jinghu`），并完成中英双语根 README 拆分规范化。 |
| [`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github) 与 [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github) | `v0.1.0` *（预发布）* | `MIT` | 双组织治理规范、19 仓公开拓扑图、可复用卫生/PR 协助/Stale 工作流，以及现役已发布仓的 4 徽章双语根 README 规范化升级。 |
| `hisilicon-charlotte-{bsp,kernel}` | `Stage 1`（`main`） | `Apache-2.0` / `GPL-2.0-only` | 笔记本形态 **华为擎云 L420x（`qingyun-l420x`）** 已发布 Stage 1 源码：原厂 UOS `5.10.97-arm64-desktop-full` 未改内核（空补丁序列）+ 可选 `ion_compat.c`，`drm-query`/DRM splash/CPU 软件桌面已出实时帧，网口 SSH/SCP 为主且数据盘复用 `/dev/sdd7`；原生 OpenHarmony 桌面阻塞于 `SA10` 可见性，`GPU/HVGR` 未开始，GPL-3.0 衍生 HDI VDI 已按许可隔离排除。 |

## 2. 重点工程突破（`v0.1.0 -> v0.2.0`）

- **小米 15S Pro（`dijun`）实机达成 Day-0 `SELinux Enforcing=1`**：已验证冷启 `t=0.0s` `Enforcing=1`（`neverallow == 0`），详见 [安全模型、SELinux 与低功耗](/zh/architecture/security-and-power)。
- **Recovery 拆分 20 模块演进**：完成跨芯片纯 C11 核心与硬件适配层彻底拆分，`v0.2.0` 包含 `19` 个模块（新增 `rec_charger` 与 `rec_log_export` 并演进 `rec_boot_ctrl`），**当前 `main` 扩至 `20` 模块**，新增 `paeonia_vec_raster.c`、R-B1 120fps 纯平牡丹入场与 **34 屏界面重构，通过 WCAG 2.1 AA 对比度校验**。
- **PaeoniaOS 品牌迁移、`paeonia-bootanim`、`OmniSU` 与统一 EROFS 单档**：完成双组织迁名、方案 C 纯平牡丹开机动画、`OmniSU`（原 `Hi-Jiajun/unisu`，现已迁至 [`Hi-Jiajun/OmniSU`](https://github.com/Hi-Jiajun/OmniSU) 并归档旧仓）与统一 16 核单档 EROFS（`--MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`）。原公开主机工作台仓 `uniodeck` 现已转为私有维护。
- **双组织自动化治理基线落地（按现役公开仓统计）**：已向 **13** 座现役公开双组织仓（此前亦覆盖已转私有的 `uniodeck`）部署 `.github/CODEOWNERS`，向核心与 XRING O1 双组织仓部署完整组织自动化基线（每周分组打包 `github-actions` Dependabot、Node 24 Action 主版本基线、零检出双语 `PR Assistant` 与 60 天/14 天 `Stale` 生命周期工作流；2 座海思 Charlotte 仓后续补齐），并向 **17** 座现役已发布仓完成 4 徽章双语根 README 升级，协同 2 座海思 Charlotte Stage 1 实码仓与 6 座独立工作流个人伴生仓演进。
- **2026-12-22 独立域名与排障栏目升级（`PaeoniaOS/docs`）**：GitHub Pages 根路径切换至独立域名 **`https://paeoniaos.com/`**（`docs/public/CNAME`、`sitemap.xml`、逐页 `canonical` 与 `og:url`，去除 `/docs/` 前缀）；首页精简补齐 3 机型进度速览表与防误克隆组织主页提示卡；上线顶栏一级 **「排障与实操」**（`/zh/ops/`、`/zh/ops/sideload-and-logs`、`/zh/ops/known-issues`）、**「CI 自编译与本地构建」**（`/zh/guide/ci-and-building`）与 **「华为 MatePad Air 2024（BKY-W20N）」** 筹备专题（`/zh/devices/huawei-bky-w20n`），全站扩至 **`32` 组双语专题（`64` 条中英路由）**，并增补低调合规的自愿开源赞赏说明。
