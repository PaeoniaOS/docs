---
title: GKI 6.x Verification SDK (PaeoniaOS/gki-sdk)
description: Pure-Python zero-dependency CLI tools for offline Linux GKI 6.x ABI, KMI, KCFI/GOT, BTF, module closure, and DTBO verification.
---

# GKI 6.x Verification SDK (`PaeoniaOS/gki-sdk`)

[`PaeoniaOS/gki-sdk`][gki] (`MIT`, Python `>= 3.9`, zero third-party dependencies) verifies Linux GKI 6.6 / 6.18 ABI, KMI symbol coverage, KCFI/GOT invariants, BTF layouts, module dependency closures, and DTBO overlays offline on the host.

## Install

```bash
git clone https://github.com/PaeoniaOS/gki-sdk.git && cd gki-sdk
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
```

## CLI Tool Catalog (9 Commands + `_elfmod.py`)

| CLI Command | Module (`tools/`) | Purpose |
| :--- | :--- | :--- |
| `gki-abi-gate` | `abi-gate.py` | Verify zero `.ko` CRC drift (`EXTENDED_MODVERSIONS`) |
| `gki-kcfi-ko-gate` | `kcfi-ko-gate.py` | Enforce zero GOT (`311`/`312`) & `this_module` size |
| `gki-kmi-check` | `kmi-check.py` | Check `abi_gki_aarch64*` KMI coverage |
| `gki-btf-diff` | `btf-diff.py` | Diff `.BTF` struct & prototype layouts |
| `gki-module-inventory` | `module-inventory.py` | Compute `.ko` DAG & minimal load closure |
| `gki-export-mod-symvers` | `export-mod-symvers.py` | Extract `Module.symvers` without `modpost` |
| `gki-fdtdiff` | `fdtdiff.py` | Diff `.dtb`/`.dtbo` nodes & `__fixups__` |
| `gki-mkdtboimg` | `mkdtboimg.py` | Pack byte-exact Android `dtbo.img` |
| `gki-dtbo-extract` | `dtbo-extract.py` | Inspect and unpack `dtbo.img` entries |
| `KoElf` (API) | `_elfmod.py` | Shared pure-Python ELF64 `.ko` parser |

## Usage Examples

Set `OUT_DIR` (built kernel/module outputs) and `WORK_DIR` (extracted stock artifacts) before running:

::: code-group

```bash [ABI & KCFI]
gki-abi-gate --our-symvers "$OUT_DIR/vmlinux.symvers" \
  --moddir vendor_boot="$WORK_DIR/vendor_boot_mods" \
  --moddir vendor_dlkm="$WORK_DIR/vendor_dlkm_mods"
gki-kcfi-ko-gate --dir "$OUT_DIR/kmod" --expect-this-module-size 0x680
```

```bash [BTF, KMI & Closure]
gki-btf-diff --a "$WORK_DIR/Image.stock" --b "$OUT_DIR/vmlinux"
gki-kmi-check --stock-symvers "$WORK_DIR/stock.symvers" \
  --vmlinux "$OUT_DIR/vmlinux" --our-symvers "$OUT_DIR/vmlinux.symvers"
gki-module-inventory --kernel-symvers "$OUT_DIR/Module.symvers" \
  --tree vendor_boot:"$WORK_DIR/vendor_boot_mods"
```

```bash [DTBO Tools]
gki-dtbo-extract --img "$WORK_DIR/dtbo.img" --info
gki-fdtdiff "$WORK_DIR/stock.dtbo" "$OUT_DIR/rebuilt.dtbo" --overlay
gki-mkdtboimg --out "$OUT_DIR/dtbo.img" --entry "$OUT_DIR/board.dtbo:id=0x090f0000,rev=0"
```

:::

## Self-Test

```bash
python3 -m unittest discover -s tests -v
../.github/scripts/hygiene_gate.py --root . --profile default
```

[gki]: https://github.com/PaeoniaOS/gki-sdk
