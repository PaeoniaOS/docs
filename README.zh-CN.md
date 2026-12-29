[English](README.md) | **简体中文**

<p align="center">
  <img src="https://raw.githubusercontent.com/PaeoniaOS/.github/main/brand/paeonia-icon.svg" width="68" height="68" alt="PaeoniaOS 标志" />
</p>

<h1 align="center">PaeoniaOS/docs</h1>

<p align="center">
  PaeoniaOS 中英双语 VitePress 官方文档站源码仓（托管于 paeoniaos.com）
</p>

<p align="center">
  <a href="https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml"><img alt="Pages CI" src="https://github.com/PaeoniaOS/docs/actions/workflows/deploy-pages.yml/badge.svg" /></a>
  <a href="LICENSE"><img alt="许可证：CC-BY-4.0" src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF%E8%AF%81-CC--BY--4.0-23644C" /></a>
  <a href="https://paeoniaos.com/zh/"><img alt="线上站点" src="https://img.shields.io/badge/%E7%BA%BF%E4%B8%8A-paeoniaos.com-D62846" /></a>
</p>

<p align="center">
  <a href="https://paeoniaos.com/zh/">简体中文文档站</a> |
  <a href="https://paeoniaos.com/">English Portal</a> |
  <a href="https://paeoniaos.com/zh/guide/getting-started">快速开始</a> |
  <a href="https://paeoniaos.com/zh/devices/">设备矩阵</a> |
  <a href="https://github.com/PaeoniaOS/PaeoniaOS">旗舰主仓</a>
</p>

> [!NOTE]
> PaeoniaOS **并非独立操作系统**或发行版，不开发新操作系统。本仓库仅收录双语 Markdown 文档、VitePress 主题源码、SVG 1.1 矢量图与 `device.schema.json`，不托管任何闭源固件或商业镜像，详见 [`LEGAL.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.zh-CN.md)。

## 双组织 16 座公开仓与 6 座个人伴生仓生态全景

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/public/diagrams/ecosystem-map-zh-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/public/diagrams/ecosystem-map-zh-light.svg" />
    <img src="docs/public/diagrams/ecosystem-map-zh-light.svg" alt="PaeoniaOS 双组织 22 仓生态全景图" width="100%" />
  </picture>
</p>

## 目录结构

| 模块 / 目录 | 规模 | 涵盖内容 |
| :--- | :--- | :--- |
| `docs/guide/`、`docs/zh/guide/` | 6 组 | 快速开始、CI 与本地构建、`super` 分区、Stage 0-4 移植、路线 A/B BYOF 与 `MS_BIND` 热挂载调试工具。 |
| `docs/ops/`、`docs/zh/ops/` | 3 组 | 刷机与防砖指南、`hdc` 侧载与脱敏日志采集、公开已知问题。 |
| `docs/architecture/`、`docs/zh/architecture/` | 6 组 | 双组织边界、启动与存储、GPU 跨 ABI 桥接层与 Sidecar、SELinux、图形恢复与插件隔离、芯片级开源 K/U/F 轨。 |
| `docs/devices/`、`docs/zh/devices/` | 5 组 | Stage 0-4 机型矩阵、小米 15S Pro（`dijun`）、华为 MatePad Air 2024 柔光版、华为擎云 L420x 与 `device.yaml` 规范。 |
| `docs/tools/`、`docs/zh/tools/` | 5 组 | `core`、`builder`、9 个 `gki-sdk` 工具、图形恢复环境（PaeoniaOS Recovery）与 `plugin`。 |
| `docs/legal/`、`docs/community/`、首页 | 8 组 | 双语首页、合规政策、更新日志、工程路线图、参与贡献、FAQ、致谢与上游参考资料。 |
| `docs/public/` | 静态资产 | `CNAME`（`paeoniaos.com`）、`robots.txt`、品牌标识、5 套明暗双主题 SVG 图、12 枚线性图标、`llms.txt` 与 `device.schema.json`。 |

## 本地预览与检查

`docs/` 下每篇英文页在 `docs/zh/` 均有 1:1 对应中文页（`33 == 33`），`npm run docs:build` 会自动校验站内零死链：

```bash
npm install
npm run docs:dev                  # 启动本地双语预览服务
npm run docs:build                # 构建静态站点、生成 sitemap.xml 并校验死链
python3 scripts/check_hygiene.py  # 校验零私钥、零禁止二进制与 DCO 1.1
```

## 参考资料与致谢

- [VitePress](https://vitepress.dev/)（`MIT`）静态文档站构建框架
- [OpenHarmony 官网](https://www.openharmony.cn/)（`Apache-2.0`）与 [Linux Kernel 官方文档](https://docs.kernel.org/)（`GPL-2.0-only`）
- [Android Open Source Project (AOSP)](https://source.android.com/)（`Apache-2.0`）与 [SPDX License List](https://spdx.org/licenses/)
- 完整 52 条分类上游参考资料目录：[paeoniaos.com/zh/community/references](https://paeoniaos.com/zh/community/references)

## 许可证与贡献

- 文档正文遵循 [`CC-BY-4.0`](LICENSE)；`scripts/check_hygiene.py` 与 VitePress 主题脚本/组件遵循 [`Apache-2.0`](LICENSE-APACHE)。
- 提交须附带 DCO 1.1 签名（`git commit -s`），详见 [`CONTRIBUTING.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/CONTRIBUTING.zh-CN.md)。独立开源项目，与任何硬件厂商无隶属关系。
