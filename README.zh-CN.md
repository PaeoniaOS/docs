[English](README.md) | **简体中文**

# PaeoniaOS/docs

[![CI 状态](https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml) [![最新版本](https://img.shields.io/github/v/release/PaeoniaOS/docs?include_prereleases&label=%E7%89%88%E6%9C%AC)](https://github.com/PaeoniaOS/docs/releases) [![开源许可证：CC-BY-4.0](https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF%E8%AF%81-CC--BY--4.0-23644C)](LICENSE) [![官方文档站](https://img.shields.io/badge/%E6%96%87%E6%A1%A3-PaeoniaOS_%E4%B8%AD%E6%96%87%E9%97%A8%E6%88%B7-D62846)](https://paeoniaos.com/zh/)

> **官方文档专题**：[PaeoniaOS 官方双语文档站（`https://paeoniaos.com/zh/`）](https://paeoniaos.com/zh/)  
> **项目定位与合规说明**：**把鸿蒙带到更多设备。** PaeoniaOS **并非独立操作系统**，而是将 HarmonyOS 与 OpenHarmony 移植到非原生硬件的开源项目（提供硬件适配层、内核校验、图形恢复与测试工具）。当前处于早期迭代阶段，公开仓库不托管闭源固件或商业预编译镜像；完整合规与非官方关联说明见 [`LEGAL.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.zh-CN.md)。

**把鸿蒙带到更多设备。** **PaeoniaOS**（将 HarmonyOS 与 OpenHarmony 移植到非原生硬件的开源项目，并非独立操作系统）中英双语 VitePress 静态文档站源码仓库，包含 **32 组 1:1 对等双语专题页**、4 套国色朱绯 / 曜石黑品牌矢量与分享卡片资产（`og-card.png`）、根路径独立域名 `CNAME`（`paeoniaos.com`）、`docs/public/robots.txt`、原生 `sitemap.xml`、逐页 `canonical` / `og:url` / 动态双语 SEO 元信息、顶栏 `v0.2.0` 版本与更新导航菜单、AI 索引文件 `docs/public/llms.txt` 与 `docs/public/schemas/device.schema.json`。

---

## 1. 仓库结构与文档板块

| 模块 / 目录 | 覆盖规模 | 核心内容摘要 |
| :--- | :--- | :--- |
| **入门与构建（`docs/guide/`、`docs/zh/guide/`）** | 6 组双语指南 | 快速开始与全生态 19 仓归仓表（含防误克隆组织主页提示与 `ecosystem-map.svg`）、**CI 自编译与本地构建**、`super` 动态分区编排、Stage 0-4 指南、方式 A/B BYOF 工作流与热挂载调试。 |
| **排障与实操（`docs/ops/`、`docs/zh/ops/`）** | 3 组实操文档 | 通用刷机与防砖排障、`hdc` 应用侧载与 `hilog`/`dmesg`/`faultlogger` 采集及隐私脱敏检查单、公开版已知问题与 FAQ。 |
| **系统架构（`docs/architecture/`、`docs/zh/architecture/`）** | 6 组架构文档 | 双组织边界、`switch_root` 与统一 16 核单档 EROFS、`TPIDR_EL0` GPU 桥接与 Sidecar、SELinux（通用 Stage 3 vs `dijun` Day-0 `Enforcing=1`）、20 模块恢复隔离与 **芯片级开源 K/U/F 三轨体系**。 |
| **设备支持矩阵（`docs/devices/`、`docs/zh/devices/`）** | 5 组双语参考 | Stage 0-4 客观矩阵、`Xiaomi 15S Pro（dijun）`、**`华为 MatePad Air 2024（BKY-W20N）`** 筹备专题、`华为擎云 L420x` 硬件档案及 `device.yaml` 清单规范。 |
| **工具与恢复（`docs/tools/`、`docs/zh/tools/`）** | 5 组双语手册 | `core`、`builder`、9 个 `gki-sdk` 工具、20 模块 `recovery`（嵌入 `recovery-architecture.svg`）与 `plugin`。 |
| **合规与社区（`docs/legal/`、`docs/community/`）** | 6 组专题 + 双语首页 | 开源合规与 BYOF 政策、**`v0.1.0 -> v0.2.0` 更新日志**、**优先级与依赖顺序路线图**、DCO 1.1 贡献流程、FAQ 与致谢清单（含自愿赞赏说明）。 |
| **公共静态资源（`docs/public/`）** | 视觉与索引资产 | `CNAME`（`paeoniaos.com`）、`robots.txt`、`logo.svg`、`paeonia-icon.svg`、`paeonia-lockup-light.svg`、`paeonia-lockup-dark.svg`、`favicon.png`、`paeonia-icon-512.png`、`og-card.svg` + `og-card.png`（`1200x630`）、2 套矢量架构图、6 套 SVG 图标、`llms.txt` 与 `schemas/device.schema.json`。 |

---

## 2. 硬性合规边界与链接门禁

- **严格 1:1 中英页面对等**：`docs/` 下全部英文文档与 `docs/zh/` 下中文文档一一对应（`32 == 32`），在 `npm run docs:build` 构建期强校验零死链。
- **零闭源资产与零日历工期**：仓库仅收录纯 UTF-8 Markdown、Vue/TS 主题、纯 SVG 1.1 矢量与程序渲染的 `docs/public/og-card.png`（`1200x630`）；`roadmap.md` 严格按优先级与依赖顺序队列编排，零日历工期估算。

---

## 3. 快速上手（本地预览与构建）

```bash
npm install
npm run docs:dev                  # 启动本地双语预览服务
npm run docs:build                # 全量构建站点、生成 sitemap.xml、CNAME 与 robots.txt 并校验零死链
python3 scripts/check_hygiene.py  # 校验零私钥/隐私、零禁止二进制与 DCO 1.1
```

---

## 4. 相关仓库

- **线上文档官网**：[`https://paeoniaos.com/zh/`](https://paeoniaos.com/zh/)（[`llms.txt`](https://paeoniaos.com/llms.txt) | [`sitemap.xml`](https://paeoniaos.com/sitemap.xml) | [`robots.txt`](https://paeoniaos.com/robots.txt)）
- **双组织治理与 19 仓拓扑图**：[`PaeoniaOS/.github`](https://github.com/PaeoniaOS/.github) 与 [`PaeoniaOS-Devices/.github`](https://github.com/PaeoniaOS-Devices/.github)
- **核心适配与工具链仓库**：[`PaeoniaOS/core`](https://github.com/PaeoniaOS/core)、[`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder)、[`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk)、[`PaeoniaOS/devices`](https://github.com/PaeoniaOS/devices)、[`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery)、[`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin)

---

## 5. 开源许可证与合规

- 文档正文遵循 [`CC-BY-4.0`](LICENSE) 开源许可；`scripts/check_hygiene.py` 与 VitePress 主题脚本/组件遵循 [`Apache-2.0`](LICENSE-APACHE)。
- **开源合规与贡献**：仅接收纯文本源码与配置（不含任何闭源固件或编译二进制），提交须附带 DCO 1.1 签名（`git commit -s`），详见 [`LEGAL.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.zh-CN.md) 与 [`CONTRIBUTING.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/CONTRIBUTING.zh-CN.md)。
- **项目定位与非官方声明**：PaeoniaOS 并非独立操作系统，而是将 HarmonyOS 与 OpenHarmony 移植到非原生硬件的独立开源项目，与各芯片及终端厂商无隶属或背书关系，文中品牌名称仅用于硬件兼容说明。
