---
title: Optional Plugins (PaeoniaOS/plugin)
description: Build modes, host sanitizer verification, and contribution guide for per-directory isolated multi-license plugins such as cb1-hdr.
---

# Optional Plugins (`PaeoniaOS/plugin`)

[`PaeoniaOS/plugin`][plug] isolates optional copyleft or mixed-license hardware plugins per directory (`plugins/<id>/`) so `PaeoniaOS/core` and `*-bsp` stay `Apache-2.0`. License isolation mechanics live in [Recovery & Plugin Isolation](/reference/concepts/recovery-and-plugins).

## Available Plugin: `cb1-hdr` (`GPL-2.0-or-later`)

Derived from [`CroqueMr/libreelec-CB1`][cb1] with `LGPL-2.1-or-later` `compat/` shims.

| Build Mode | Scope |
| :--- | :--- |
| `SINK=generic` | Zero-SoC-dependency core FEL/RPU parser & ESSL 3.10 shader gen |
| `SINK=xring-o1` (default) | Adds `xring_hdr_sink.c` (DSI-1 Peak HDR + DP-1 CTA-861 tunnel) |

## Build & Verify

```bash
git clone https://github.com/PaeoniaOS/plugin.git && cd plugin
make hygiene && make all && make test && make test-sanitizers
make -C plugins/cb1-hdr SINK=generic all test
```

## Adding a Plugin

1. Create `plugins/<plugin-id>/` with `plugin.json`, `LICENSE`, `NOTICE`, bilingual READMEs, `Makefile`, and host `tests/`.
2. Register the plugin in [`registry/plugins.json`][reg].
3. Pass `make hygiene && make all && make test` and open a DCO 1.1 (`git commit -s`) PR.

[plug]: https://github.com/PaeoniaOS/plugin
[cb1]: https://github.com/CroqueMr/libreelec-CB1
[reg]: https://github.com/PaeoniaOS/plugin/blob/main/registry/plugins.json
