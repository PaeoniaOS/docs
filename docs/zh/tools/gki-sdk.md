---
title: GKI 6.x 内核验证工具包
description: 零第三方依赖纯 Python 工具包，离线校验 Linux GKI 6.x ABI、KMI、KCFI/GOT、BTF、模块闭包与 DTBO 叠加层。
---

# GKI 6.x 内核验证工具包（`PaeoniaOS/gki-sdk`）

[`PaeoniaOS/gki-sdk`][gki]（`MIT`，Python `>= 3.9`，零第三方依赖）在宿主机离线校验 Linux GKI 6.6 / 6.18 ABI、KMI 覆盖率、KCFI/GOT 结构、BTF 布局、模块闭包与 DTBO 叠加层。

## 安装

```bash
git clone https://github.com/PaeoniaOS/gki-sdk.git && cd gki-sdk
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
```

## 工具清单（9 个 CLI + `_elfmod.py`）

| CLI 命令 | 模块（`tools/`） | 功能 |
| :--- | :--- | :--- |
| `gki-abi-gate` | `abi-gate.py` | 校验 `.ko` 零 CRC 漂移（`EXTENDED_MODVERSIONS`） |
| `gki-kcfi-ko-gate` | `kcfi-ko-gate.py` | 核验零 GOT（`311`/`312`）与 `this_module` 尺寸 |
| `gki-kmi-check` | `kmi-check.py` | 核查 `abi_gki_aarch64*` KMI 覆盖率 |
| `gki-btf-diff` | `btf-diff.py` | 对比 `.BTF` 结构体与函数原型布局 |
| `gki-module-inventory` | `module-inventory.py` | 计算 `.ko` 依赖 DAG 与最小加载闭包 |
| `gki-export-mod-symvers` | `export-mod-symvers.py` | 免 `modpost` 提取 `Module.symvers` |
| `gki-fdtdiff` | `fdtdiff.py` | 对比 `.dtb`/`.dtbo` 节点与 `__fixups__` |
| `gki-mkdtboimg` | `mkdtboimg.py` | 逐字节打包 Android `dtbo.img` |
| `gki-dtbo-extract` | `dtbo-extract.py` | 查看并解包 `dtbo.img` 条目 |
| `KoElf`（API） | `_elfmod.py` | 共享纯 Python ELF64 `.ko` 解析器 |

## 命令示例

运行前请将 `OUT_DIR`（自编内核/模块目录）与 `WORK_DIR`（原厂提取目录）设为本机实际路径：

::: code-group

```bash [ABI 与 KCFI]
gki-abi-gate --our-symvers "$OUT_DIR/vmlinux.symvers" \
  --moddir vendor_boot="$WORK_DIR/vendor_boot_mods" \
  --moddir vendor_dlkm="$WORK_DIR/vendor_dlkm_mods"
gki-kcfi-ko-gate --dir "$OUT_DIR/kmod" --expect-this-module-size 0x680
```

```bash [BTF、KMI 与闭包]
gki-btf-diff --a "$WORK_DIR/Image.stock" --b "$OUT_DIR/vmlinux"
gki-kmi-check --stock-symvers "$WORK_DIR/stock.symvers" \
  --vmlinux "$OUT_DIR/vmlinux" --our-symvers "$OUT_DIR/vmlinux.symvers"
gki-module-inventory --kernel-symvers "$OUT_DIR/Module.symvers" \
  --tree vendor_boot:"$WORK_DIR/vendor_boot_mods"
```

```bash [DTBO 工具]
gki-dtbo-extract --img "$WORK_DIR/dtbo.img" --info
gki-fdtdiff "$WORK_DIR/stock.dtbo" "$OUT_DIR/rebuilt.dtbo" --overlay
gki-mkdtboimg --out "$OUT_DIR/dtbo.img" --entry "$OUT_DIR/board.dtbo:id=0x090f0000,rev=0"
```

:::

## 自测

```bash
python3 -m unittest discover -s tests -v
../.github/scripts/hygiene_gate.py --root . --profile default
```

[gki]: https://github.com/PaeoniaOS/gki-sdk
