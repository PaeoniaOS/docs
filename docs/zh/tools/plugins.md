---
title: 可选扩展插件（PaeoniaOS/plugin）
description: PaeoniaOS/plugin 按目录隔离多协议插件（含 cb1-hdr）的构建模式、宿主清理器测试与提交流程。
---

# 可选扩展插件（`PaeoniaOS/plugin`）

[`PaeoniaOS/plugin`][plug] 按独立目录（`plugins/<id>/`）隔离强著佐权或混合协议插件，保持 `PaeoniaOS/core` 与 `*-bsp` 源码纯 `Apache-2.0`。许可隔离边界见 [恢复环境与插件隔离](/zh/reference/concepts/recovery-and-plugins)。

## 现有插件：`cb1-hdr`（`GPL-2.0-or-later`）

基于 [`CroqueMr/libreelec-CB1`][cb1]，ABI 兼容垫片位于 `compat/`（`LGPL-2.1-or-later`）。

| 构建模式 | 编译范围 |
| :--- | :--- |
| `SINK=generic` | 零芯片依赖的 FEL/RPU 解析与 ESSL 3.10 着色器生成 |
| `SINK=xring-o1`（默认） | 附加 `xring_hdr_sink.c`（DSI-1 峰值 HDR + DP-1 CTA-861） |

## 构建与验证

```bash
git clone https://github.com/PaeoniaOS/plugin.git && cd plugin
make hygiene && make all && make test && make test-sanitizers
make -C plugins/cb1-hdr SINK=generic all test
```

## 贡献新插件

1. 在 `plugins/<plugin-id>/` 下提供 `plugin.json`、`LICENSE`、`NOTICE`、双语 README、`Makefile` 与宿主 `tests/`。
2. 在 [`registry/plugins.json`][reg] 注册条目。
3. 跑通 `make hygiene && make all && make test` 并以 DCO 1.1（`git commit -s`）提交 PR。

[plug]: https://github.com/PaeoniaOS/plugin
[cb1]: https://github.com/CroqueMr/libreelec-CB1
[reg]: https://github.com/PaeoniaOS/plugin/blob/main/registry/plugins.json
