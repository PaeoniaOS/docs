[English](README.md) | **简体中文**

# UniOHOS/docs

**UniOHOS** 中英双语 VitePress 静态文档站源码仓库，线上发布地址：https://uniohos.github.io/docs/ 。文档采用 [`CC-BY-4.0`](LICENSE) 许可（`scripts/check_hygiene.py` 采用 `Apache-2.0`）。

## 本地预览与构建

```bash
npm install
npm run docs:dev     # 启动本地双语预览服务
npm run docs:build   # 构建静态站点至 docs/.vitepress/dist
python3 scripts/check_hygiene.py
```

- **开源合规与贡献**：仅接收纯文本源码与配置（不含任何闭源固件或编译二进制），提交须附带 DCO 1.1 签名（`git commit -s`），详见 [`LEGAL.zh-CN.md`](https://github.com/UniOHOS/.github/blob/main/LEGAL.zh-CN.md) 与 [`CONTRIBUTING.zh-CN.md`](https://github.com/UniOHOS/.github/blob/main/CONTRIBUTING.zh-CN.md)。
- **非官方声明**：本项目为独立开源社区维护，与各芯片及终端厂商无隶属或背书关系，文中品牌名称仅用于硬件兼容说明。
