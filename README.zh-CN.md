[English](README.md) | **简体中文**

# PaeoniaOS/docs

[![CI 状态](https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml) [![最新版本](https://img.shields.io/github/v/release/PaeoniaOS/docs?include_prereleases&label=%E7%89%88%E6%9C%AC)](https://github.com/PaeoniaOS/docs/releases) [![开源许可证：CC-BY-4.0](https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF%E8%AF%81-CC--BY--4.0-23644C)](LICENSE) [![官方文档站](https://img.shields.io/badge/%E6%96%87%E6%A1%A3-PaeoniaOS_%E4%B8%AD%E6%96%87%E9%97%A8%E6%88%B7-D62846)](https://paeoniaos.com/zh/)

[paeoniaos.com](https://paeoniaos.com/zh/) 双语 VitePress 文档站源码仓，包含 32 组中英对等页面，以及 `CNAME`、`robots.txt`、`sitemap.xml`、`llms.txt`、`schemas/device.schema.json` 与品牌矢量/分享卡片资产。

PaeoniaOS 是将 HarmonyOS 与 OpenHarmony 移植到非原生硬件的开源项目，并非独立操作系统。本仓仅收录文本源码、文档与矢量资源，不托管闭源固件或商业镜像；完整法律与非官方声明见 [`LEGAL.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.zh-CN.md)。

## 目录结构

| 模块 / 目录 | 规模 | 涵盖内容 |
| :--- | :--- | :--- |
| `docs/guide/`、`docs/zh/guide/` | 6 组 | 快速开始与 22 仓映射表（`ecosystem-map.svg`）、CI 与本地编译、`super` 动态分区、Stage 0-4 移植、方式 A/B BYOF 与热挂载调试。 |
| `docs/ops/`、`docs/zh/ops/` | 3 组 | 刷机与防砖规则、`hdc` 侧载与 `hilog`/`dmesg`/`faultlogger` 抓取脱敏、公开版已知问题。 |
| `docs/architecture/`、`docs/zh/architecture/` | 6 组 | 双组织边界、`switch_root` 与 16 核单档 EROFS、`TPIDR_EL0` GPU 桥接与 Sidecar、SELinux（Stage 3 与 `dijun` Day-0 `Enforcing=1`）、20 模块恢复隔离与芯片级开源 K/U/F 三轨。 |
| `docs/devices/`、`docs/zh/devices/` | 5 组 | Stage 0-4 机型矩阵、Xiaomi 15S Pro（`dijun`）、华为 MatePad Air 2024 柔光版（`BKY-W20N`）、华为擎云 L420x 与 `device.yaml` 规范。 |
| `docs/tools/`、`docs/zh/tools/` | 5 组 | `core`、`builder`、9 个 `gki-sdk` 命令、20 模块 `recovery`（`recovery-architecture.svg`）与 `plugin`。 |
| `docs/legal/`、`docs/community/`、首页 | 7 组 | 双语首页、合规与 BYOF 政策、更新日志、按优先级/依赖排序的路线图（无日历工期）、DCO 1.1 贡献流程、FAQ 与致谢。 |
| `docs/public/` | 静态资产 | `CNAME`（`paeoniaos.com`）、`robots.txt`、品牌 SVG、`favicon.png`、`paeonia-icon-512.png`、`og-card.{svg,png}`（`1200x630`）、2 张架构 SVG、6 枚图标、`llms.txt` 与 `schemas/device.schema.json`。 |

## 本地预览与检查

`docs/` 下每篇英文页在 `docs/zh/` 均有严格 1:1 对应的中文页（`32 == 32`），`npm run docs:build` 会校验站内零死链。仓库仅收录纯 UTF-8 Markdown、Vue/TS 主题源码、SVG 1.1 矢量及 `docs/public/` 下渲染生成的站点配图。

```bash
npm install
npm run docs:dev                  # 启动本地双语预览服务
npm run docs:build                # 构建静态站点、生成 sitemap.xml / CNAME / robots.txt 并校验死链
python3 scripts/check_hygiene.py  # 校验零私钥/隐私、零禁止二进制与 DCO 1.1
```

## 相关仓库

当前活跃公开生态包含 22 座公开仓（另在 `PaeoniaOS-Devices` 按 `2+2` 体系托管 47 座私有孵化/固件仓，覆盖 9 个芯片系与 13 台确认在研机型）：

- 线上文档站：[paeoniaos.com/zh/](https://paeoniaos.com/zh/)（[`llms.txt`](https://paeoniaos.com/llms.txt) | [`sitemap.xml`](https://paeoniaos.com/sitemap.xml) | [`robots.txt`](https://paeoniaos.com/robots.txt)）
- `PaeoniaOS`（11 座公开仓）：[`PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS)（含 `./paeonia` 与 `manifests/`）、[`.github`](https://github.com/PaeoniaOS/.github)、[`docs`](https://github.com/PaeoniaOS/docs)、[`core`](https://github.com/PaeoniaOS/core)、[`builder`](https://github.com/PaeoniaOS/builder)、[`gki-sdk`](https://github.com/PaeoniaOS/gki-sdk)、[`recovery`](https://github.com/PaeoniaOS/recovery)、[`ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers)、[`mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos)、[`devices`](https://github.com/PaeoniaOS/devices)、[`plugin`](https://github.com/PaeoniaOS/plugin)
- `PaeoniaOS-Devices`（5 座公开仓）：[`.github`](https://github.com/PaeoniaOS-Devices/.github)、`xiaomi-xring-o1-{bsp,kernel}`、`hisilicon-charlotte-{bsp,kernel}`
- `Hi-Jiajun`（6 座开源 K/U/F 与伴生仓）：完整归仓表见 [快速开始与仓库总览](https://paeoniaos.com/zh/guide/getting-started)

## 许可证与贡献

文档正文采用 [`CC-BY-4.0`](LICENSE)；`scripts/check_hygiene.py` 与 VitePress 主题脚本/组件采用 [`Apache-2.0`](LICENSE-APACHE)。

提交须携带 DCO 1.1 签名（`git commit -s`）。`PaeoniaOS` 公开仓默认 `.github/CODEOWNERS` 为 `* @Hi-Jiajun`（`team-core-maintainers` 保留 `maintain` 协作权限，需审阅时手动 `@`）。详见 [`CONTRIBUTING.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/CONTRIBUTING.zh-CN.md) 与 [`LEGAL.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.zh-CN.md)。
