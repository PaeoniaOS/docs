# UnioDeck 真机测试与脱敏取证平台（`UniOHOS/uniodeck` v2.0.0）

<p style="display:flex;align-items:center;gap:14px;margin:12px 0 18px;">
  <img src="/icons/uniodeck-brand.svg" width="56" height="56" alt="UnioDeck v2.0.0 超椭圆品牌徽标" />
  <span><strong>最新发布：<a href="https://github.com/UniOHOS/uniodeck/releases/tag/v2.0.0" target="_blank" rel="noopener">v2.0.0（纯源码发布）</a></strong><br />新一代原生三段式工作台、67 枚光学对齐 UI 图标、常驻流式 65k 日志引擎与 FaultLogger/Pstore 只读取证、L1/L3 硬件校验、13 工具 MCP 与 HistFix-4 全栈运行时加固。</span>
</p>

[`UniOHOS/uniodeck`](https://github.com/UniOHOS/uniodeck)（核心平台采用 `Apache-2.0`；嵌入组件 `third_party/monocypher` 为 `CC0-1.0 / BSD-2-Clause`、`third_party/nanopb` 为 `zlib`）是面向 OpenHarmony / HarmonyOS 设备移植与驱动调试的纯源码全生命周期主机侧平台，统一覆盖 **Fastboot**、**Stage-1 早期串口**、**Recovery** 与 **运行态系统**的跨阶段设备连接、实时投屏操控、常驻流式日志与故障只读取证以及租约门控自动化测试。

## 1. 六层单向依赖架构（v2.0.0）

<div class="uniohos-diagram-wrap">

![UnioDeck 六层单向架构与双模控制面示意图](/diagrams/uniodeck-workbench.svg)

</div>

<p class="uniohos-diagram-caption"><a href="/docs/diagrams/uniodeck-workbench.svg" target="_blank" rel="noopener">查看原图 SVG</a></p>

UnioDeck 通过单机控制面守护进程（`uniodeckd`，仅监听 `127.0.0.1` 并严格隔离 256-bit `human_token` 与 `agent_token`）严格维护六层单向依赖：

1. **`protocol/`**：固定 16 字节多路复用包头、Protobuf（`nanopb` / `prost`）控制通道（`Ch0`）、零拷贝媒体/输入/遥测/日志通道（`Ch1..Ch6`，含 12 字节小端子头结构化 `CH_LOGS`）与 33 组跨语言黄金向量测试集（`protocol/vectors/*.bin`）。
2. **`device-agent/`**：纯 C11 OpenHarmony `aarch64` musl PIE 代理（`uniodeck-agent`），集成 `Monocypher`（`Noise_IK` 信道加密）与 `nanopb`，新增常驻 `hilog`/`kmsg` 流式日志采集与进程组回收（`log_stream.c/.h`），支持 USB 转加密 Wi-Fi 热切与设备源端隐私遮蔽（Privacy Blanker）。
3. **`crates/`**：单所有权 Rust Workspace（`uniodeckd`、**13 变体生命周期状态机（含 `Unknown` 状态）**、每设备 `65,536` 条 / `64 MiB` 结构化流式日志引擎及无锁最新事件 HTTP 分页 `before_seq` / `next_before_seq` 与 `1 MiB` 有界正则、严格只读 FaultLogger 与 Pstore 故障取证、60 秒压缩 GOP 环形缓冲与零转码 MP4 封装、SQLite WAL 跨版本基线对比、L1 物理屏健康探针、L3 宿主机 USB 光学回环、**HistFix-4** 全栈运行时加固、`uniodeck-mcp` 服务端与 13 子命令 `uniodeck` CLI）。
4. **`adapters/` 与 `crates/uniodeck-hil/`**：插件化设备适配边界（`adapters/generic-ohos` 通用开源基线与可选外挂设备适配器解耦），并清晰区分位于 `crates/uniodeck-hil/` 的硬件在环（HIL）Trait 定义层；核心层零特定机型硬编码。
5. **`integrations/`**：自包含工作区 MCP 插件（`integrations/antigravity-plugin`：**`v2.0.0` 正式交付全部 13 个粗粒度非 eager MCP 工具**，含 `physical_snapshot`，由 `v0.2.0` 的 12 工具演进升级；零 Antigravity Sidecar 依赖；同时承载超椭圆品牌矢量母版 `assets/logo.svg` 并由 `tools/render_brand.py` 确定性渲染 4 枚零元数据 PNG 应用图标）与 Python/YAML 自动化回归 SDK（`integrations/python-sdk`）。
6. **`ui-web/` 与 `desktop-tauri/`**：UnioDeck 2.0 **新一代原生三段式工作台**（`@uniodeck/ui`），同等交付为原生 Tauri v2 桌面端（`uniodeck-desktop`）与浏览器工作台（`uniodeck ui`）：左侧边栏工作区导航（`投屏` / `控制台与故障` / `取证` / `实验回归`，`1`-`4` 快捷键）、居中主舞台、右侧遥测与 `QuickLogView`、限位拖拽 `MiniPipDock` 画中画、`50,000` 行有界虚拟滚动 `LogConsole`、解码与绘制分离帧率遥测、多态 `<VideoSurface>`（WebCodecs / WebGL2 YUV / MSE fMP4 / MJPEG）、可访问焦点管理与重启二次确认，以及 `ui-web/src/components/icons.ts` 中 **67** 枚光学对齐 SVG UI 图标。

## 2. 双模运行档案、流式取证与多代理租约门控

通过 `/api/v1/health` 的 `profile` 字段区分当前运行档案：

| 运行档案 | 启动入口 | 租约与实机安全边界 |
| :--- | :--- | :--- |
| **`offline-simulation-v2`** | `uniodeckd --offline-workbench`（`--sim-device demo`）、`uniodeck-desktop --offline` | 用于离线单测与隔离仿真；`live_read` 严格为 `false`，禁用 `"*"` 枚举与物理设备探测，要求显式传 `caller_session_id`（`命名空间:会话`），且拒绝无参裸启或误挂外部台账路径。 |
| **`live-dev-v2`** | `uniodeckd --live-dev`、`uniodeck daemon start --live-dev`、`uniodeck-desktop`（默认）或 `uniodeck-mcp` 持锁按需自启 | 以只读方式（`--registry-path`、`O_RDONLY \| O_NOFOLLOW`，绝不改写外部台账）监听外部租约台账，并只读探查 `/proc/locks` 协同锁状态，经原子 `LeaseGate` 门控放行；若发现外部持锁冲突即返回 `403 ERR_EXTERNAL_FLOCK_CONFLICT`，支持 `live_read=true` 与空闲自动退出（`--idle-exit-secs`）。 |

- **人工操作只读保护**：当外部台账处于 `held_by_other` 且 `gate_state != HUMAN_OWNED` 时，`uniodeck-desktop` 默认处于只读旁观状态，须点击「人工接管」后方允许人工发送控制指令；`uniodeck ui` 在 URL `#token` 片段传递严格受限于 `human_token` 作用域的本地令牌并由前端经 `history.replaceState` 立即清除。
- **65k 流式日志、FaultLogger / Pstore 只读取证与 HistFix-4 加固**：将设备侧 C11 `hilog`/`kmsg` 常驻流式写入 `65,536` 条（`64 MiB`）单调环（支持 `(boot_epoch, stream_epoch, event_seq)` 合并与 `log_gap` 修复），配套严格只读的 FaultLogger（`/data/log/faultlog/faultlogger`，单文件 `256 KiB` 截断 + PII 脱敏）与 Pstore（`/sys/fs/pstore/` ramoops，单文件 `128 KiB` 截断 + PII 脱敏并自动归档至 60 秒取证包）、60 秒零转码 GOP 环形录像、接收时刻媒体与日志 `capture_window` 绑定与显式 `partial` 取证完整性标记、公平有界传输写入、L1 物理屏健康探针、L3 宿主机 USB 光学回环、17 字段 SHA-256 基线承诺以及实机证据不足时的严格 `INCONCLUSIVE` 判定。
- **守护进程 CLI 生命周期**：`uniodeck daemon` 仅支持 `status | start | selftest`（无 `stop` 子命令）；优雅停止请直接向 `uniodeckd` 发送 `SIGTERM`（或 `Ctrl-C`），由守护进程自行清理 `daemon.json`。

## 3. 纯源码编译、前端构建与离线工作台快速上手

启动 `uniodeckd --offline-workbench` 之前，须**先安装依赖并构建 `@uniodeck/ui` Web 前端产物（`ui-web/dist/index.html`）**，确保守护进程首次启动即可在 `/` 根路径完整挂载 v2.0.0 三段式浏览器工作台：

```bash
git clone https://github.com/UniOHOS/uniodeck.git
cd uniodeck

# Ubuntu 24.04 构建前置依赖：
# sudo apt-get install -y --no-install-recommends protobuf-compiler clang ffmpeg

# 1. 先安装前端依赖、执行校验并构建 ui-web/dist/index.html
pnpm install --frozen-lockfile
pnpm --filter @uniodeck/ui typecheck
pnpm --filter @uniodeck/ui test
pnpm --filter @uniodeck/ui build

# 2. Rust 控制面工作区编译与确定性离线全量单测（对齐 PR CI）
cargo check --workspace
cargo test --workspace

# 3. 纯 C11 device-agent 主机侧编译与测试（含 log_stream）
make -C device-agent host
make -C device-agent test

# 4. 在 @uniodeck/ui 构建完成后启动离线仿真工作台
#    （状态与临时目录一律置于本地磁盘/NVMe，严禁使用 /tmp 或 /dev/shm）
export UNIODECK_STATE_DIR="$HOME/.local/state/uniodeck-demo"
export UNIODECK_TMP_DIR="$UNIODECK_STATE_DIR/tmp"
mkdir -p "$UNIODECK_STATE_DIR" "$UNIODECK_TMP_DIR"
env -u UNIODECK_REGISTRY_PATH cargo run --release -p uniodeck-daemon -- \
  --offline-workbench --sim-device demo &
DAEMON_PID=$!

# 查询状态并打印浏览器工作台链接（uniodeck daemon 仅支持 status | start | selftest）
./target/release/uniodeck daemon status
./target/release/uniodeck --caller-session-id demo:quickstart ui

# 向 uniodeckd 发送 SIGTERM 优雅退出并自动清理 daemon.json（无 stop 子命令）
kill "$DAEMON_PID"
wait "$DAEMON_PID" 2>/dev/null || true
```

参阅 [快速开始与仓库总览](/zh/guide/getting-started) 查看双组织生态全景，或在 [系统架构总览](/zh/architecture/overview) 了解 `UniOHOS/uniodeck` 如何配合 `UniOHOS/core`、`UniOHOS/recovery` 与 `UniOHOS-Devices/*` 闭环联调。
