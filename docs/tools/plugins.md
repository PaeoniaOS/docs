# Optional Plugins (`PaeoniaOS/plugin`)

[`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) collects optional standalone plugins whose upstream licenses (such as `GPL-2.0-or-later`) differ from the pure `Apache-2.0` license of `PaeoniaOS/core` and `PaeoniaOS-Devices/*-bsp`.

## Repository Aggregation vs Runtime Licensing

License rules apply separately to static repository storage and runtime combination:

### Repository-Level Mere Aggregation (`GPLv2 Section 2`)

Top-level scaffolding (`Makefile`, `scripts/`, `registry/plugins.json`) is `Apache-2.0`. Each plugin lives in its own `plugins/<id>/` directory with separate `LICENSE`, `NOTICE`, `plugin.json`, and tests, and is never statically linked into `PaeoniaOS/core` or `*-bsp`.

### Runtime Combination

| Integration Mode | Effective License Requirement |
| :--- | :--- |
| In-process (`dlopen`) | Loading a `GPL-2.0-or-later` shared library into an `Apache-2.0` host process places the combined runtime under `GPL-3.0-or-later` compatibility (via the "or later" clause, as `Apache-2.0` is compatible with `GPL-3.0`). |
| Out-of-process (CLI / IPC) | Keeps the host process `Apache-2.0` by running the plugin in a separate process over CLI or IPC, or omitting the plugin. |

## Included Plugin: `cb1-hdr` (`GPL-2.0-or-later`)

[`plugins/cb1-hdr`](https://github.com/PaeoniaOS/plugin/tree/main/plugins/cb1-hdr) is a self-contained C11 dynamic HDR reconstruction library, RPU bitstream parser, and OpenGL ES 3.10 GLSL generator based on [`CroqueMr/libreelec-CB1`](https://github.com/CroqueMr/libreelec-CB1) (`ea305d1`, CB1 1.1) with `LGPL-2.1-or-later` ABI shims in `compat/`.

### Sink Modes (`SINK=generic | xring-o1`)

| Mode | Built Sources & Scope |
| :--- | :--- |
| `SINK=generic` | Compiles `third_party/libreelec-cb1/`, `compat/`, and `src/core/` (ETSI GS CCM 001 V1.1.1 Poly/MMR/NLQ 12-bit FEL reconstruction, Profile 5/7/8.1/8.4, CMv2.9/CMv4.0, native `NAL_UNSPEC62` RPU parser & PTS sync, and ESSL 3.10 shader generator) with zero SoC dependencies. |
| `SINK=xring-o1` (default) | Adds `src/sinks/xring-o1/xring_hdr_sink.c` for DSI-1 Peak HDR (`P010`/`AB30`) and Type-C DP-1 Alt-Mode 12-bit tunnel + CTA-861 metadata packing (deployed as `/vendor/lib64/libuniohos_cb1_hdr.so` with `xiaomi-xring-o1-bsp`). |

### Build & Tests

```bash
git clone https://github.com/PaeoniaOS/plugin.git
cd plugin

# Hygiene gate, full build, and Normal + ASan/UBSan/LSan + TSan suites
make hygiene
make all
make test
make test-sanitizers

# Build and test cb1-hdr in generic (SoC-agnostic) mode only
make -C plugins/cb1-hdr SINK=generic all test
```

## Contributing a Plugin

1. Add `plugins/<plugin-id>/` with `plugin.json`, `LICENSE`, `NOTICE`, `README.md`, `README.zh-CN.md`, `Makefile`, and host-runnable `tests/`.
2. Register the plugin in [`registry/plugins.json`](https://github.com/PaeoniaOS/plugin/blob/main/registry/plugins.json) (external repositories are supported via `external_repo`).
3. Pass `make hygiene && make all && make test` and sign off commits with `git commit -s` (DCO 1.1).
