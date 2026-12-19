# UnioDeck 真机测试与脱敏取证平台（`PaeoniaOS/uniodeck`）

[`PaeoniaOS/uniodeck`](https://github.com/PaeoniaOS/uniodeck)（核心平台采用 `Apache-2.0`；嵌入组件 `third_party/monocypher` 为 `CC0-1.0 / BSD-2-Clause`、`third_party/nanopb` 为 `zlib`）是面向 OpenHarmony / HarmonyOS 设备移植与驱动调试的主机侧测试与调试平台，覆盖跨阶段设备连接、实时投屏操控、多源日志脱敏取证与租约门控自动化测试。

## 1. 六层单向依赖架构

<div class="paeonia-diagram-wrap">

![UnioDeck 六层单向架构与双模控制面示意图](/diagrams/uniodeck-workbench.svg)

</div>

<p class="paeonia-diagram-caption"><a href="/docs/diagrams/uniodeck-workbench.svg" target="_blank" rel="noopener">查看原图 SVG</a></p>

UnioDeck 通过单机控制面守护进程（`uniodeckd`，仅监听 `127.0.0.1` 并隔离签发双角色 256-bit `human_token` 与 `agent_token`）严格维护六层单向依赖：

1. **`protocol/`**：固定 16 字节多路复用包头、Protobuf（`nanopb` / `prost`）控制通道（`Ch0`）、零拷贝媒体/输入/日志通道（`Ch1..Ch6`）与 33 组跨语言黄金向量测试集（`protocol/vectors/*.bin`）。
2. **`device-agent/`**：纯 C11 OpenHarmony `aarch64` musl PIE 代理（`uniodeck-agent`），集成 `Monocypher`（`Noise_IK` 信道加密）与 `nanopb`，支持 USB 转加密 Wi-Fi 热切与设备源端隐私遮蔽（Privacy Blanker）。
3. **`crates/`**：单所有权 Rust Workspace（`uniodeckd`、**13 变体生命周期状态机，含 `Unknown` 状态**、60 秒压缩 GOP 环形缓冲与零转码 MP4 封装、SQLite WAL 跨版本基线对比、L1 物理屏健康探针与 L3 宿主机光学回环、`uniodeck-mcp` 服务端与 `uniodeck` CLI）。
4. **`adapters/` 与 `crates/uniodeck-hil/`**：插件化设备适配边界（`adapters/generic-ohos` 通用开源基线与可选外挂设备适配器解耦），并清晰区分位于 `crates/uniodeck-hil/` 的硬件在环（HIL）Trait 定义层；核心层零特定机型硬编码。
5. **`integrations/`**：自包含工作区 MCP 插件（`integrations/antigravity-plugin`：**`UnioDeck v2.0.0` 提供 13 个粗粒度非 eager MCP 工具与 13 个 CLI 命令**，覆盖 `physical_snapshot`、L1 物理屏健康探针与 L3 宿主机光学回环；零 Antigravity Sidecar 依赖）与 Python/YAML 自动化回归 SDK（`integrations/python-sdk`）。
6. **`ui-web/` 与 `desktop-tauri/`**：共享同一 TypeScript 前端与多态 `<VideoSurface>`（WebCodecs / MSE fMP4 / WebGL2 YUV / MJPEG），同等交付为原生 Tauri v2 桌面端（`uniodeck-desktop`）与浏览器工作台（`uniodeck ui`）。

## 2. 双模运行档案与多代理租约门控

通过 `/api/v1/health` 的 `profile` 字段区分当前运行档案：

| 运行档案 | 启动入口 | 租约与实机安全边界 |
| :--- | :--- | :--- |
| **`offline-simulation-v2`** | `uniodeckd --offline-workbench`（`--sim-device demo`）、`uniodeck-desktop --offline` | 用于离线单测与隔离仿真；`live_read` 严格为 `false`，禁用 `"*"` 枚举与物理设备探测，要求显式传 `caller_session_id`（`命名空间:会话`），且拒绝无参裸启或误挂外部台账路径。 |
| **`live-dev-v2`** | `uniodeckd --live-dev`、`uniodeck daemon start --live-dev`、`uniodeck-desktop`（默认）或 `uniodeck-mcp` 持锁按需自启 | 以只读方式（`--registry-path`、`O_RDONLY \| O_NOFOLLOW`，绝不改写外部台账）监听外部租约台账，并只读探查 `/proc/locks` 建议锁状态，经原子 `LeaseGate` 门控放行；若发现外部持锁冲突即返回 `403 ERR_EXTERNAL_FLOCK_CONFLICT`，支持 `live_read=true` 与空闲自动退出（`--idle-exit-secs`）。 |

- **人工操作只读保护**：当外部台账处于 `held_by_other` 且 `gate_state != HUMAN_OWNED` 时，`uniodeck-desktop` 默认处于只读旁观状态，须点击「人工接管」后方允许人工发送控制指令；`uniodeck ui` 在 URL `#token` 片段传递严格受限于 `human_token` 作用域的本地令牌。
- **取证录制与防误报基线**：支持 60 秒零转码 GOP 环形录像、多源敏感日志脱敏打包（65k 流式 `hilog`/`kmsg`、只读 `FaultLogger`/`Pstore` 与主机日志）、17 字段 SHA-256 基线承诺、L1 物理屏健康探针、L3 宿主机光学回环，以及实机证据不足时的严格 `INCONCLUSIVE` 判定。

## 3. 纯源码编译、前端构建与离线工作台快速上手

启动 `uniodeckd --offline-workbench` 之前，须**先安装依赖并构建 Web 前端产物（`dist/index.html`）**，确保守护进程首次启动即可挂载浏览器工作台：

```bash
git clone https://github.com/PaeoniaOS/uniodeck.git
cd uniodeck

# Ubuntu 24.04 构建前置依赖：
# sudo apt-get install -y --no-install-recommends protobuf-compiler clang ffmpeg

# 1. 先安装前端依赖、执行校验并构建 dist/index.html
pnpm install --frozen-lockfile
pnpm --filter @uniodeck/ui typecheck
pnpm --filter @uniodeck/ui test
pnpm --filter @uniodeck/ui build

# 2. Rust 控制面工作区编译与全量单测
cargo check --workspace
cargo test --workspace

# 3. 纯 C11 device-agent 主机侧编译
make -C device-agent host

# 4. 在 dist/index.html 构建完成后于后台启动离线仿真工作台
cargo run -p uniodeck-daemon -- --offline-workbench --sim-device demo &
DAEMON_PID=$!

# 5. 显式传入调用方身份获取浏览器 URL，用完发送 SIGTERM 停止
cargo run -p uniodeck-cli -- --caller-session-id demo:quickstart ui
# kill "$DAEMON_PID"
```

参阅 [快速开始与仓库总览](/zh/guide/getting-started) 查看 20 仓拓扑图，或在 [系统架构总览](/zh/architecture/overview) 了解 `PaeoniaOS/uniodeck` 如何配合 `PaeoniaOS/core`、`PaeoniaOS/recovery` 与 `PaeoniaOS-Devices/*` 完成联调与回归验证。
