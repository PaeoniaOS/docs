[English](README.md) | **简体中文**

# UniOHOS/docs

**UniOHOS** 中英双语 VitePress 静态文档站源码仓库，线上发布地址：https://uniohos.github.io/docs/ 。文档正文采用 [`CC-BY-4.0`](LICENSE) 许可（`scripts/check_hygiene.py` 与主题辅助脚本采用 `Apache-2.0`）。

## 文档站结构

- **入门与移植（`docs/zh/guide/`）**：快速开始与双组织 14 仓总览、`super` 动态分区编排、Stage 0 至 Stage 4 设备移植指南、方式 A 与方式 B（BYOF）工作流以及单文件热挂载调试。
- **系统架构（`docs/zh/architecture/`）**：双组织分层边界、两级 `switch_root` 与分层 EROFS/F2FS 存储、ARM64 `TPIDR_EL0` GPU 桥接与隔离态 Bionic Sidecar、Day-0 `SELinux Enforcing=1` 与低功耗模型、跨芯片恢复与插件隔离（内置明暗自适应矢量 SVG 架构图）。
- **设备矩阵（`docs/zh/devices/`）**：客观工程阶段矩阵、机型详细硬件档案（小米 15S Pro `dijun` 与开源配套轨链接、华为擎云 L420x `qingyun-l420x`）以及 `device.yaml` 清单规范（同步发布 `docs/public/schemas/device.schema.json`）。
- **工具与恢复（`docs/zh/tools/`）**：`UniOHOS/core` 核心运行态、`UniOHOS/builder`、9 个 `UniOHOS/gki-sdk` 离线工具、`UniOHOS/recovery`、`UniOHOS/uniodeck` 与 `UniOHOS/plugin` 实测命令参考。
- **合规与社区（`docs/zh/legal/`、`docs/zh/community/`）**：开源合规与 BYOF 政策、DCO 1.1 贡献与团队治理、常见问题排障参考以及开源致谢清单。

## 本地预览与构建

```bash
npm install
npm run docs:dev     # 启动本地双语预览服务
npm run docs:build   # 构建静态站点至 docs/.vitepress/dist（同步校验死链与组件）
python3 scripts/check_hygiene.py
```

- **开源合规与贡献**：仅接收纯文本源码与配置（不含任何闭源固件或编译二进制），提交须附带 DCO 1.1 签名（`git commit -s`），详见 [`LEGAL.zh-CN.md`](https://github.com/UniOHOS/.github/blob/main/LEGAL.zh-CN.md) 与 [`CONTRIBUTING.zh-CN.md`](https://github.com/UniOHOS/.github/blob/main/CONTRIBUTING.zh-CN.md)。
- **非官方声明**：本项目为独立开源社区维护，与各芯片及终端厂商无隶属或背书关系，文中品牌名称仅用于硬件兼容说明。
