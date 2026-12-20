# UnioDeck Device Testing & Forensics Workbench (`PaeoniaOS/uniodeck`)

[`PaeoniaOS/uniodeck`](https://github.com/PaeoniaOS/uniodeck) (`Apache-2.0` core platform; vendored `third_party/monocypher` under `CC0-1.0 / BSD-2-Clause` and `third_party/nanopb` under `zlib`) is the cross-platform host workbench under PaeoniaOS for real-device testing, live screen mirroring and input, multi-source log redaction and forensics, and lease-gated automation across Fastboot, Stage-1 serial, Recovery, and running HarmonyOS / OpenHarmony porting targets.

## 1. Six-Layer Unidirectional Architecture

<div class="paeonia-diagram-wrap">

![UnioDeck Six-Layer Unidirectional Architecture and Dual-Mode Control Plane](/diagrams/uniodeck-workbench.svg)

</div>

<p class="paeonia-diagram-caption"><a href="/docs/diagrams/uniodeck-workbench.svg" target="_blank" rel="noopener">View full-size SVG diagram</a></p>

UnioDeck enforces strict unidirectional dependencies governed by a single local control-plane daemon (`uniodeckd` bound strictly to `127.0.0.1` with separate 256-bit `human_token` and `agent_token` secrets):

1. **`protocol/`**: Fixed 16-byte stream-multiplexing header, Protobuf (`nanopb` / `prost`) control channel (`Ch0`), zero-copy binary media/input/log channels (`Ch1..Ch6`), and 33 cross-language golden test vectors (`protocol/vectors/*.bin`).
2. **`device-agent/`**: Pure-C11 OpenHarmony `aarch64` musl PIE (`uniodeck-agent`) with vendored `Monocypher` (`Noise_IK` transport encryption) and `nanopb`, supporting USB-to-Wi-Fi hot-failover and source-level Privacy Blanker.
3. **`crates/`**: Single-owner Rust workspace (`uniodeckd`, **13-variant lifecycle FSM (including `Unknown`)**, 60s compressed GOP ring buffer + zero-reencode MP4 remuxer, SQLite WAL cross-version baseline comparison, L1 physical display health probe & L3 host optical loopback, `uniodeck-mcp` server, and `uniodeck` CLI).
4. **`adapters/` & `crates/uniodeck-hil/`**: Pluggable adapter boundary (`adapters/generic-ohos` open baseline separated from optional device-specific adapters) paired with hardware-in-the-loop trait definitions under `crates/uniodeck-hil/`. Core layers contain zero device-specific identifiers.
5. **`integrations/`**: Standalone IDE MCP plugin (`integrations/antigravity-plugin`: **`UnioDeck v2.0.0` exposes 13 coarse-grained non-eager MCP tools and 13 CLI commands**, adding `physical_snapshot`, L1 physical display health probe, and L3 host optical loopback; zero Antigravity Sidecar coupling) and Python/YAML regression SDK (`integrations/python-sdk`).
6. **`ui-web/` & `desktop-tauri/`**: Shared TypeScript Web UI with polymorphic `<VideoSurface>` (WebCodecs / MSE fMP4 / WebGL2 YUV / MJPEG), delivered identically inside the native Tauri v2 desktop app (`uniodeck-desktop`) and browser UI (`uniodeck ui`).

## 2. Dual-Mode Profiles & Safe Multi-Agent Leasing

The active profile is exposed by `/api/v1/health`:

| Profile | Entry Points | Lease & Live-Device Boundaries |
| :--- | :--- | :--- |
| **`offline-simulation-v2`** | `uniodeckd --offline-workbench` (`--sim-device demo`), `uniodeck-desktop --offline` | Used automatically for deterministic tests and isolated workbench runs; `live_read` stays `false`, wildcard `"*"` device enumeration and physical probing are disabled, and callers must pass explicit `caller_session_id` (`namespace:session`). Rejects bare no-flag daemon starts or attaching external lease registries. |
| **`live-dev-v2`** | `uniodeckd --live-dev`, `uniodeck daemon start --live-dev`, `uniodeck-desktop` (default), or `uniodeck-mcp` lease-gated on-demand autostart | Monitors an external lease ledger file strictly read-only (`--registry-path`, `O_RDONLY \| O_NOFOLLOW`) and probes `/proc/locks` flock state before gating commands via atomic `LeaseGate`. Returns `403 ERR_EXTERNAL_FLOCK_CONFLICT` if another lock holder is active, exposes `live_read=true`, and automatically supports idle shutdown (`--idle-exit-secs`). |

- **Human Operator Observer Safety**: When launching `uniodeck-desktop` under `live-dev-v2` while an external lease ledger indicates `held_by_other` and `gate_state != HUMAN_OWNED`, controls stay read-only until the operator explicitly clicks **Take Over**; browser UI links (`uniodeck ui`) pass `#token` fragments confined to `human_token` scope.
- **Forensic Ring & Baseline Diffs**: Combines 60s compressed GOP buffering, redacted multi-source diagnostic bundles (65k streaming `hilog` / `kmsg`, read-only `FaultLogger` / `Pstore` forensics, and host logs), zero-blind-spot 17-field SHA-256 baseline comparisons, L1 physical display health probes, L3 host optical loopback verification, and `INCONCLUSIVE` guards when hardware evidence is incomplete.

## 3. Pure-Source Build, Web UI & Offline Workbench Quick Start

Build the shared Web UI bundle (`dist/index.html`) **before** starting `uniodeckd --offline-workbench` so the daemon mounts the browser workbench on first launch:

```bash
git clone https://github.com/PaeoniaOS/uniodeck.git
cd uniodeck

# Prerequisites on Ubuntu 24.04:
# sudo apt-get install -y --no-install-recommends protobuf-compiler clang ffmpeg

# 1. Install Web UI dependencies, run checks, and build dist/index.html first
pnpm install --frozen-lockfile
pnpm --filter @uniodeck/ui typecheck
pnpm --filter @uniodeck/ui test
pnpm --filter @uniodeck/ui build

# 2. Rust control-plane workspace check & unit tests (daemon, transport, media, core, MCP, adversarial tests)
cargo check --workspace
cargo test --workspace

# 3. Pure-C11 device-agent host build
make -C device-agent host

# 4. Launch the offline simulation workbench after dist/index.html is built
cargo run -p uniodeck-daemon -- --offline-workbench --sim-device demo &
DAEMON_PID=$!

# 5. Print the browser URL with an explicit caller identity, then stop with SIGTERM when done
cargo run -p uniodeck-cli -- --caller-session-id demo:quickstart ui
# kill "$DAEMON_PID"
```

See [Quickstart & Repository Map](/guide/getting-started) for dual-org context and [Architecture Overview](/architecture/overview) for how `PaeoniaOS/uniodeck` complements target-side `PaeoniaOS/core`, `PaeoniaOS/recovery`, and `PaeoniaOS-Devices/*`.
