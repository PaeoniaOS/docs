# UnioDeck Device Testing & Forensics Workbench (`UniOHOS/uniodeck` v2.0.0)

<p style="display:flex;align-items:center;gap:14px;margin:12px 0 18px;">
  <img src="/icons/uniodeck-brand.svg" width="56" height="56" alt="UnioDeck v2.0.0 Superellipse Brand Emblem" />
  <span><strong>Latest Release: <a href="https://github.com/UniOHOS/uniodeck/releases/tag/v2.0.0" target="_blank" rel="noopener">v2.0.0 (Source-Only)</a></strong><br />Next-gen native three-pane workbench, 67 optical-bound UI symbols, persistent streaming 65k log engine, read-only FaultLogger/Pstore forensics, L1/L3 hardware verification, 13-tool MCP, and HistFix-4 full-stack hardening.</span>
</p>

[`UniOHOS/uniodeck`](https://github.com/UniOHOS/uniodeck) (`Apache-2.0` core platform; vendored `third_party/monocypher` under `CC0-1.0 / BSD-2-Clause` and `third_party/nanopb` under `zlib`) is UniOHOS's pure-source, cross-platform host workbench for real-device testing, live screen mirroring and input, persistent streaming log and fault forensics, and lease-gated automation across **Fastboot**, **Stage-1 early serial**, **Recovery**, and **running HarmonyOS / OpenHarmony** targets.

## 1. Six-Layer Unidirectional Architecture (v2.0.0)

<div class="uniohos-diagram-wrap">

![UnioDeck Six-Layer Unidirectional Architecture and Dual-Mode Control Plane](/diagrams/uniodeck-workbench.svg)

</div>

<p class="uniohos-diagram-caption"><a href="/docs/diagrams/uniodeck-workbench.svg" target="_blank" rel="noopener">View full-size SVG diagram</a></p>

UnioDeck enforces strict unidirectional dependencies governed by a single local control-plane daemon (`uniodeckd` bound strictly to `127.0.0.1` with separate 256-bit `human_token` and `agent_token` secrets):

1. **`protocol/`**: Fixed 16-byte stream-multiplexing header, Protobuf (`nanopb` / `prost`) control channel (`Ch0`), zero-copy binary media/input/telemetry/log channels (`Ch1..Ch6`, including structured 12-byte-subheader `CH_LOGS`), and 33 cross-language golden test vectors (`protocol/vectors/*.bin`).
2. **`device-agent/`**: Pure-C11 OpenHarmony `aarch64` musl PIE (`uniodeck-agent`) with vendored `Monocypher` (`Noise_IK` transport encryption) and `nanopb`, persistent `hilog`/`kmsg` log streaming with process-group reaping (`log_stream.c/.h`), USB-to-Wi-Fi hot-failover, and source-level Privacy Blanker.
3. **`crates/`**: Single-owner Rust workspace (`uniodeckd`, **13-variant lifecycle FSM (including `Unknown`)**, persistent `65,536`-entry / `64 MiB` structured log ring engine with lock-free newest-event HTTP pagination (`before_seq` / `next_before_seq`) and `1 MiB` bounded regex, strictly read-only FaultLogger and Pstore forensics, 60s compressed GOP ring buffer + zero-reencode MP4 remuxer, SQLite WAL cross-version baseline comparison, L1 physical display health probe, L3 host USB optical loopback, **HistFix-4** full-stack runtime hardening, `uniodeck-mcp` server, and 13-command `uniodeck` CLI).
4. **`adapters/` & `crates/uniodeck-hil/`**: Pluggable adapter boundary (`adapters/generic-ohos` open baseline separated cleanly from optional device-specific adapters) paired with hardware-in-the-loop trait definitions under `crates/uniodeck-hil/`. Core layers contain zero device-specific identifiers.
5. **`integrations/`**: Self-contained workspace MCP plugin (`integrations/antigravity-plugin`: **`v2.0.0` ships all 13 coarse-grained non-eager MCP tools** including `physical_snapshot`, upgraded from 12 tools in `v0.2.0`; zero Antigravity Sidecar coupling; also hosts the superellipse vector brand master `assets/logo.svg` rendered deterministically into 4 zero-metadata PNG icons via `tools/render_brand.py`) and Python/YAML regression SDK (`integrations/python-sdk`).
6. **`ui-web/` & `desktop-tauri/`**: UnioDeck 2.0 **native three-pane workbench** (`@uniodeck/ui`) delivered identically inside the native Tauri v2 desktop app (`uniodeck-desktop`) and browser UI (`uniodeck ui`): left sidebar workspace navigation (`Mirror` / `Console & Faults` / `Forensics` / `Lab`, `1`-`4` shortcuts), central dual-screen or log/faults stage, auxiliary telemetry & `QuickLogView`, clamped `MiniPipDock` picture-in-picture, bounded `50,000`-row virtualized `LogConsole`, separated decode/draw FPS telemetry, polymorphic `<VideoSurface>` (WebCodecs / WebGL2 YUV / MSE fMP4 / MJPEG), accessible modal focus & reboot confirmation, and **67** optical-bound SVG UI symbols (`ui-web/src/components/icons.ts`).

## 2. Dual-Mode Profiles, Streaming Forensics & Safe Leasing

The active profile is exposed by `/api/v1/health`:

| Profile | Entry Points | Lease & Live-Device Boundaries |
| :--- | :--- | :--- |
| **`offline-simulation-v2`** | `uniodeckd --offline-workbench` (`--sim-device demo`), `uniodeck-desktop --offline` | Used automatically for deterministic tests and isolated workbench runs; `live_read` stays `false`, wildcard `"*"` device enumeration and physical probing are disabled, and callers must pass explicit `caller_session_id` (`namespace:session`). Rejects bare no-flag daemon starts or attaching external lease registries. |
| **`live-dev-v2`** | `uniodeckd --live-dev`, `uniodeck daemon start --live-dev`, `uniodeck-desktop` (default), or `uniodeck-mcp` hold-lock autostart | Monitors an external lease ledger file strictly read-only (`--registry-path`, `O_RDONLY \| O_NOFOLLOW`) and probes `/proc/locks` flock state before gating commands via atomic `LeaseGate`. Returns `403 ERR_EXTERNAL_FLOCK_CONFLICT` if another lock holder is active, exposes `live_read=true`, and automatically supports idle shutdown (`--idle-exit-secs`). |

- **Human Operator Observer Safety**: When launching `uniodeck-desktop` under `live-dev-v2` while an external lease ledger indicates `held_by_other` and `gate_state != HUMAN_OWNED`, controls stay read-only until the operator explicitly clicks **Take Over**; browser UI links (`uniodeck ui`) pass `#token` fragments confined to `human_token` scope and cleared immediately via `history.replaceState`.
- **65k Streaming Logs, Read-Only FaultLogger/Pstore & HistFix-4 Hardening**: Combines persistent C11 `hilog`/`kmsg` streaming into a `65,536`-entry (`64 MiB`) ring buffer (with `(boot_epoch, stream_epoch, event_seq)` merging and `log_gap` repair), strictly read-only FaultLogger (`/data/log/faultlog/faultlogger`, `256 KiB` cap + PII redaction) and Pstore (`/sys/fs/pstore/` ramoops, `128 KiB` cap + PII redaction + automatic archival into 60s forensic bundles), 60s zero-reencode GOP buffering, receipt-time media/log `capture_window` binding and explicit `partial` forensic status, fair bounded transport writes, L1 physical display health probes, L3 host USB optical loopback verification, 17-field SHA-256 baseline comparisons, and `INCONCLUSIVE` guards when hardware evidence is incomplete.
- **Daemon CLI Lifecycle**: `uniodeck daemon` implements `status | start | selftest` only (there is no `stop` subcommand); send `SIGTERM` (or `Ctrl-C`) to `uniodeckd` for graceful shutdown and automatic `daemon.json` cleanup.

## 3. Pure-Source Build, Web UI & Offline Workbench Quick Start

Build the shared `@uniodeck/ui` Web UI bundle (`ui-web/dist/index.html`) **before** starting `uniodeckd --offline-workbench` so the daemon mounts the v2.0.0 three-pane browser workbench cleanly at `/` on first launch:

```bash
git clone https://github.com/UniOHOS/uniodeck.git
cd uniodeck

# Prerequisites on Ubuntu 24.04:
# sudo apt-get install -y --no-install-recommends protobuf-compiler clang ffmpeg

# 1. Install Web UI dependencies, run checks, and build ui-web/dist/index.html FIRST
pnpm install --frozen-lockfile
pnpm --filter @uniodeck/ui typecheck
pnpm --filter @uniodeck/ui test
pnpm --filter @uniodeck/ui build

# 2. Rust control-plane workspace check & deterministic offline tests (matches PR CI)
cargo check --workspace
cargo test --workspace

# 3. Pure-C11 device-agent host build & tests (including log_stream)
make -C device-agent host
make -C device-agent test

# 4. Launch the offline simulation workbench AFTER @uniodeck/ui is built
#    (keep state/tmp on local disk/NVMe, never /tmp or /dev/shm)
export UNIODECK_STATE_DIR="$HOME/.local/state/uniodeck-demo"
export UNIODECK_TMP_DIR="$UNIODECK_STATE_DIR/tmp"
mkdir -p "$UNIODECK_STATE_DIR" "$UNIODECK_TMP_DIR"
env -u UNIODECK_REGISTRY_PATH cargo run --release -p uniodeck-daemon -- \
  --offline-workbench --sim-device demo &
DAEMON_PID=$!

# Query status & print the browser workbench URL (uniodeck daemon supports: status | start | selftest)
./target/release/uniodeck daemon status
./target/release/uniodeck --caller-session-id demo:quickstart ui

# Graceful stop via SIGTERM (no 'uniodeck daemon stop' subcommand; uniodeckd cleans up daemon.json)
kill "$DAEMON_PID"
wait "$DAEMON_PID" 2>/dev/null || true
```

See [Quickstart & Repository Map](/guide/getting-started) for dual-org context and [Architecture Overview](/architecture/overview) for how `UniOHOS/uniodeck` complements target-side `UniOHOS/core`, `UniOHOS/recovery`, and `UniOHOS-Devices/*`.
