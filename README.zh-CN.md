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
  <a href="https://paeoniaos.com/zh/porting/">移植设备</a> |
  <a href="https://paeoniaos.com/zh/devices/">设备支持</a> |
  <a href="https://paeoniaos.com/zh/reference/">技术参考</a>
</p>

> [!NOTE]
> PaeoniaOS **并非独立操作系统**或发行版。本仓库仅收录双语 Markdown 文档与 VitePress 主题源码（零闭源固件或商业镜像）。架构 SVG（`PaeoniaOS/.github`）、`devices.json`（`PaeoniaOS/devices`）与 `device.schema.json`（`PaeoniaOS/builder`）均由 `npm run sync:ssot` 在构建期单源同步。详见 [`PaeoniaOS/.github/LEGAL.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/LEGAL.zh-CN.md)。

## 四轨文档路由结构

| 路由域 | 目录 | 涵盖内容 |
| :--- | :--- | :--- |
| `/zh/guide/` 与 `/zh/ops/` | `docs/{,zh/}{guide,ops}/` | 上手、路线 A/B、存储、刷机、统一 FAQ |
| `/zh/porting/` | `docs/{,zh/}porting/` | 准入、Stage 0-4、`device.yaml`、子系统 |
| `/zh/devices/` | `docs/{,zh/}devices/` | SSOT 同步设备总览与主力实机页 |
| `/zh/reference/` | `docs/{,zh/}{reference,tools,community,legal}/` | 反查枢纽、原理、工具、52 条上游参考 |
| `/public/` | `docs/public/` | `CNAME`、`robots.txt`、品牌图标；架构图与 Schema 构建期同步 |

历史兼容路由（`/architecture/*`、`/community/faq`、`/guide/porting-guide`、`/devices/manifest-schema`）继续保留零 404 导流页；`/ops/known-issues` 已升级为与 FAQ 互补的公开已知限制摘要页。

## 本地预览与检查

```bash
npm install
npm test                                            # 运行 SSOT 同步与 llms 产物自动化单测
npm run sync:ssot                                   # 同步架构图、devices.json 与 device.schema.json
npm run docs:dev                                    # 启动本地双语预览服务
npm run docs:build                                  # 同步 SSOT + 构建静态站点并生成 llms*.txt 与 .md
node scripts/verify_llms_artifacts.mjs              # 校验 llms*.txt、.md 镜像、零残余 Vue 标签与零 404
python3 scripts/check_markdown_tables.py --strict-p2 # 校验 <=4 列表格与中英页面对称
python3 -O -B scripts/check_doc_style.py              # 校验官方语体、移植章 H2 对齐、零间隔号与 NR-04
PYTHONDONTWRITEBYTECODE=1 python3 -O -B ../.github/scripts/hygiene_gate.py --root . --profile docs # 组织统一卫生与 DCO 1.1 门禁
```

> **CI 校验边界**：公开 GitHub Actions 仅校验 DCO 1.1、卫生门禁、Markdown 表格与双语对称（`--strict-p2`）、文档语体与 `NR-04` 门禁（`check_doc_style.py`）、自动化单测（`npm test`）、构建期 SSOT 同步、VitePress 零死链构建、`CNAME`/`robots.txt` 以及生成的 `llms*.txt` / `.md` 产物；**不**校验外部第三方链接可达性、真实浏览器渲染效果或设备固件构建。

## 参考资料与致谢

- [VitePress](https://vitepress.dev/)（`MIT`）、[OpenHarmony](https://www.openharmony.cn/)（`Apache-2.0`）、[Linux Kernel 文档](https://docs.kernel.org/)（`GPL-2.0-only`）、[AOSP](https://source.android.com/)（`Apache-2.0`）、[SPDX](https://spdx.org/licenses/)
- 完整 52 条上游参考资料目录：[paeoniaos.com/zh/community/references](https://paeoniaos.com/zh/community/references)

## 许可证与贡献

- 文档正文：[`CC-BY-4.0`](LICENSE)；脚本与主题代码：[`Apache-2.0`](LICENSE-APACHE)。
- 官方教程撰写、语体与 SVG 规范见 [`CONTRIBUTING-DOCS.md`](CONTRIBUTING-DOCS.md)。
- 提交须带 DCO 1.1（`git commit -s`），详见 [`PaeoniaOS/.github/CONTRIBUTING.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/CONTRIBUTING.zh-CN.md)。独立开源项目，与任何硬件厂商无隶属关系。
