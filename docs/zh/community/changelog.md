# 版本演进与更新日志（`v0.1.0 -> v0.2.0` 及 `2026-12`）

当前活跃公开仓库共 22 座，分布在 `PaeoniaOS`（11 座）、`PaeoniaOS-Devices`（5 座）与 `Hi-Jiajun`（6 座），配套 `2+2` 设备工作区覆盖 9 个芯片系与 13 台确认在研机型。

## 公开仓库发布基线

| 仓库 | 版本 | 许可证 | 基线内容 |
| :--- | :---: | :--- | :--- |
| [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) | `main` | `Apache-2.0` | 工作区清单（`manifests/`）与 `./paeonia` CLI，同步核心、驱动与 `2+2` 设备仓。 |
| [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `v0.2.0` + `main` | `CC-BY-4.0` + `Apache-2.0` | [`paeoniaos.com`](https://paeoniaos.com/) 双语 VitePress 文档站，含 32 组中英专题（64 条路由）、`CNAME`、`robots.txt`、`sitemap.xml`、`llms.txt` 与 `og-card.png`。 |
| [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | `v0.2.0` + `main` | `Apache-2.0` | 5 个跨芯片子系统（`early-bringup`、`sidecar-runtime`、`hybris-bridge`、`android-container`、`device-parts`）与 `paeonia-bootanim`（纯平牡丹 + SIL OFL 1.1 `Noto Sans Medium` SDF、`10-bit Display-P3`、可选 `UOB1`）。 |
| [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | `v0.2.0` + `main` | `Apache-2.0` | `paeonia-builder`（兼容别名 `uniohos-builder`）：路线 A/B CLI、统一 16 核单档 EROFS 参数（`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`，禁 `-Ededupe`）与 `hotbind_test_harness.sh`。 |
| [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | `v0.2.0` + `main` | `MIT` | 零第三方依赖纯 Python GKI 6.x 工具箱（9 个 CLI 命令 + `_elfmod.py`），覆盖 `EXTENDED_MODVERSIONS`、ARM64 GOT/KCFI 门禁、BTF 对比、模块依赖图与 DTBO 工具。 |
| [`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices) | `v0.2.0` + `main` | `Apache-2.0` | 设备清单注册索引，记录在研机型硬件能力矩阵与 Stage 0-4 验证状态。 |
| [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | `v0.2.0` -> `main` | `Apache-2.0` + `MIT` | 从 `v0.2.0` 的 19 个纯 C11 核心模块（新增 `rec_charger` 与 `rec_log_export`）扩展至 `main` 的 20 个模块（新增 `paeonia_vec_raster.c`、R-B1 120fps 纯平牡丹入场与 34 屏 WCAG 2.1 AA 界面重构）。 |
| [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) | `main` | `GPL-2.0-only` | 跨芯片共享的 OpenHarmony Linux 内核驱动池。 |
| [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos) | `main` | `MIT` | Mesa 3D OpenHarmony WSI 补丁与 Vulkan/OpenGL ICD 模板，服务路线 A（纯开源）图形启动与开源回退。 |
| [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | `v0.2.0` | 多协议独立授权 | 按插件目录独立隔离（不与核心层静态链接）的插件仓，含 `cb1-hdr`（`GPL-2.0-or-later`，`/vendor/lib64/libuniohos_cb1_hdr.so`，支持 `SINK=generic` 与 `SINK=xring-o1`）。 |
| [`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github) 与 [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github) | `v0.1.0` | `MIT` | 双组织治理规范、可复用卫生/DCO/PR 助手/Stale 工作流与 Node 24 Action 基线。 |
| [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) | `v0.2.0` | `Apache-2.0` | `XRING O1` 12 子系统共享 HAL、`recovery-platform/`（10 个宿主联测绑定源文件，共 25 文件）、双槽 UEFI 刷写屏障与 `dijun` Day-0 `Enforcing=1` 配置。 |
| [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | `v0.2.0` + `main` | `GPL-2.0-only` | Linux `6.18.67-4k` LTS（`KMI_GENERATION=6`、`O1_Xhee2KVM`、`xpm173` Step 2 信任根、纯内存 `rust_binder.ko`、`CONFIG_SND_VERBOSE_PROCFS`，兼容原厂 `6.18.32`）、USB/DP `dtbo`、`HMFS ioctl` 兼容补丁及树外 `.ko` 源码。 |
| [`PaeoniaOS-Devices/hisilicon-charlotte-bsp`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-bsp) 与 [`hisilicon-charlotte-kernel`](https://github.com/PaeoniaOS-Devices/hisilicon-charlotte-kernel) | `Stage 1`（`main`） | `Apache-2.0` / `GPL-2.0-only` | 华为擎云 L420x（`qingyun-l420x`）Stage 1 源码：原厂 UOS `5.10.97-arm64-desktop-full` 未改内核 + 可选 `ion_compat.c`、`drm-query`/DRM splash/CPU 软件桌面实时帧、网口 SSH/SCP 为主与 `/dev/sdd7` 数据盘（原生桌面阻塞于 `SA10` 可见性，`GPU/HVGR` 未开始，GPL-3.0 HDI VDI 已按许可隔离排除）。 |
| [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `v0.2.0` | `GPL-2.0-only` | 5 分支纯文本设备树仓（`base.dts` + 8 份 `dtbo/*.dts`）、`dt-bindings/xring/`、`hyperos-4-6.18`（`6.18.32`）与 `custom-6.18`（`6.18.67-4k` LTS）。 |
| [`Hi-Jiajun/OmniSU`](https://github.com/Hi-Jiajun/OmniSU) | `v0.2.0` | `GPL-2.0-only` + `Apache-2.0` | 许可物理隔离的内核策略门禁（`kmod/`）与四维运行时权限代理（`userspace/` / `manager-app/`）。 |
| [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `v0.1.0` | `GPL-2.0-only` | K 轨：`xring-modules/`、15 份 SHA-256 溯源模块、`6.18.32-4k` / `6.18.67-4k` LTS 补丁（含 `dp_link_status_618`）与 KUnit / L1-L3 离线门禁。 |
| [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `v0.1.0` | `Apache-2.0` / `Apache-2.0 OR MIT`（`modem-gpl2/` `GPL-2.0-only`） | U 轨：`open-batterysecret`、`vpu-stateless`、`npu-nnrt`、`npu-timvx-aot`、`camera-cdi` 与独立进程 IPC 隔离的 `modem-gpl2/`。 |
| [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `v0.1.0` | `Apache-2.0 OR MIT` | F 轨：零原厂二进制的 `F-1`（`cirrus-csdsp`）、`F-2`（`vdsp-xrp`）与 `F-3`（`isp-overlay`）安全校验器与协议文档。 |
| [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun) | `v0.3.1-pre` | `GPL-3.0` | 跨机型 `MT6639` Wi-Fi 7 / 6GHz EHT 热点与 LE Audio 研究（`dijun`、`violin`、`jinghu`）。 |

## `2026-12` 架构与治理对齐

- 新增公开仓 `PaeoniaOS/PaeoniaOS`、`PaeoniaOS/ohos-kernel-drivers` 与 `PaeoniaOS/mesa-ohos`，`PaeoniaOS` 公开仓增至 11 座，全生态活跃公开仓合计 22 座。
- `PaeoniaOS-Devices` 统一按 `2+2` 架构组织（`<厂商>-<芯片>-{bsp,kernel}` 搭配 `<品牌>-<代号>-{overlay,firmware}` 及跨代共享 `qualcomm-common`），覆盖 9 个芯片系与 13 台确认在研机型。
- 双组织全部 16 座公开仓（`PaeoniaOS` 11 座、`PaeoniaOS-Devices` 5 座）完成 `.github/CODEOWNERS` 与共享卫生/DCO 门禁接入。`PaeoniaOS` 公开仓默认 `.github/CODEOWNERS` 为 `* @Hi-Jiajun`，`team-core-maintainers` 保留 `maintain` 协作权但不触发全仓 PR 自动邮件通知，需要审阅时直接 `@` 即可。

## 实机与文档站里程碑

- 小米 15S Pro（`dijun`，Stage 3）在 `Linux 6.18.67-4k LTS` 真机验证冷启 `t=0.0s` Day-0 `SELinux Enforcing=1`（`neverallow == 0`），详见 [安全模型、SELinux 与低功耗](/zh/architecture/security-and-power)。
- 小米平板 7 Ultra（`jinghu`，`XRING O1`）Slot-A 真机已验证离电启动、`3200x2136@120Hz` SceneBoard 桌面、`120Hz` THP 触控、`hdcd` 与持久化 `o80_data_a`；同芯机型 `violin` 完成 `2+2` 仓库就绪。
- `qingyun-l420x`（`Kirin 9000C`）发布 Stage 1 CPU/DRM 实时帧源码；`snowcastle` 进入 Stage 1-2；`r11s` 跑通主线 Linux、`edk2-msm` UEFI 与 Freedreno `FD5xx`；华为 MatePad Air 2024 柔光版（`bky-w20n`）在 `hisilicon,charlotte` 下开展 `2+2` 孵化。
- `PaeoniaOS/docs` 将 GitHub Pages 根域名切换至 [`https://paeoniaos.com/`](https://paeoniaos.com/)（含 `CNAME`、`robots.txt`、`sitemap.xml`、逐页 `canonical`/`og:url`，去除 `/docs/` 前缀），上线 [排障与实操](/zh/ops/)、[CI 自编译与本地构建](/zh/guide/ci-and-building) 与 [华为 MatePad Air 2024 柔光版（`BKY-W20N`）](/zh/devices/huawei-bky-w20n)，合计 32 组双语专题（64 条路由）。
