# 可选扩展插件（`PaeoniaOS/plugin`）

[`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) 用于集中承载采用强著佐权或混合上游协议（如 `GPL-2.0-or-later`）的可选独立插件，使 `PaeoniaOS/core` 与 `PaeoniaOS-Devices/*-bsp` 在源码态始终保持纯 `Apache-2.0`。

## 1. 仓库级聚合与运行态许可区分

使用或分发插件时，需清晰区分仓库静态存放与运行时加载两层边界：

1. **仓库级单纯聚合（Mere Aggregation，`GPLv2 Section 2`）**：
   - 顶层脚手架（`Makefile`、`scripts/`、`registry/plugins.json`）采用 `Apache-2.0`。
   - 各插件独立存放在 `plugins/<id>/` 下，自带独立 `LICENSE`、`NOTICE`、`plugin.json` 与测试套件，不静态链接进 `PaeoniaOS/core` 或 `*-bsp`。
2. **运行态组合**：
   - **进程内动态加载（`dlopen`）**：若将 `GPL-2.0-or-later` 动态库载入 `Apache-2.0` 宿主进程，组合后的运行态整体按 **`GPL-3.0-or-later`** 兼容条款运行（依赖 `or later` 条款，`Apache-2.0` 与 `GPL-3.0` 兼容）。
   - **独立进程调用（CLI / IPC）**：若宿主进程必须保持纯 `Apache-2.0`，须通过独立命令行/IPC 进程调用插件，或直接不启用该可选插件。

## 2. 现有插件：`cb1-hdr`（`GPL-2.0-or-later`）

[`plugins/cb1-hdr`](https://github.com/PaeoniaOS/plugin/tree/main/plugins/cb1-hdr) 是基于 [`CroqueMr/libreelec-CB1`](https://github.com/CroqueMr/libreelec-CB1)（`ea305d1`，CB1 1.1）实现的自包含 C11 动态 HDR 重建、RPU 码流解析与 OpenGL ES 3.10 着色器生成插件，兼容垫片位于 `compat/`（`LGPL-2.1-or-later`）。

### 可插拔输出后端（`SINK=generic | xring-o1`）

- **`SINK=generic`（全芯片通用模式）**：仅编译 `third_party/libreelec-cb1/`、`compat/` 与 `src/core/`（ETSI GS CCM 001 V1.1.1 Poly/MMR/NLQ 12-bit FEL 重建、Profile 5/7/8.1/8.4、CMv2.9/CMv4.0、原生 `NAL_UNSPEC62` RPU 解析与 PTS 同步、ESSL 3.10 着色器生成），零芯片依赖。
- **`SINK=xring-o1`（默认，含玄戒 O1 参考后端）**：附加 `src/sinks/xring-o1/xring_hdr_sink.c`，支持 DSI-1 峰值 HDR（`P010`/`AB30`）与 Type-C DP-1 Alt-Mode 12-bit 隧道封装及 CTA-861 元数据（配合 `xiaomi-xring-o1-bsp` 部署为 `/vendor/lib64/libuniohos_cb1_hdr.so`）。

### 构建与验证命令

```bash
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin

# 运行卫生门禁、全量构建以及 Normal + ASan/UBSan/LSan + TSan 测试
make hygiene
make all
make test
make test-sanitizers

# 仅以跨芯片通用模式构建并测试 cb1-hdr
make -C plugins/cb1-hdr SINK=generic all test
```

## 3. 贡献新插件

1. 在 `plugins/<plugin-id>/` 下提供独立的 `plugin.json`、`LICENSE`、`NOTICE`、`README.md`、`README.zh-CN.md`、`Makefile` 以及主机可运行 `tests/`。
2. 在 [`registry/plugins.json`](https://github.com/PaeoniaOS/plugin/blob/main/registry/plugins.json) 登记条目（亦支持通过 `external_repo` 索引外部独立仓库）。
3. 确保 `make hygiene && make all && make test` 全绿，并通过 `git commit -s` 附带 DCO 1.1 签名提交 PR。
