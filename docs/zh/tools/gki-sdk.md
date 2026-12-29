# GKI 6.x 内核验证工具包（`PaeoniaOS/gki-sdk`）

[`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk)（`MIT`，纯 Python `>= 3.9`，零第三方依赖）在主机端离线校验 Android GKI 6.6 / 6.18 内核 ABI、KMI 符号覆盖、KCFI/GOT 模块结构、BTF 结构体布局、模块依赖闭包与设备树叠加层，适用于 `PaeoniaOS-Devices/*-kernel` 构建产物及 [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) 树外 `.ko` 模块。

<img class="vp-diagram-light" src="/diagrams/byof-build-flow-zh-light.svg" alt="PaeoniaOS GKI 离线校验与构建流程图（浅色）" />
<img class="vp-diagram-dark" src="/diagrams/byof-build-flow-zh-dark.svg" alt="PaeoniaOS GKI 离线校验与构建流程图（深色）" />

## 安装

```bash
git clone https://github.com/PaeoniaOS/gki-sdk.git
cd gki-sdk
pip install -e .
```

## 工具清单（9 个 CLI 命令 + `_elfmod.py`）

| CLI 命令 | 源码模块（`gki_porting_sdk/tools/`） | 功能 |
| :--- | :--- | :--- |
| `gki-abi-gate` | `abi-gate.py` | 校验厂商 `.ko` 模块树与自编 `vmlinux.symvers` 的符号 CRC 零漂移（支持 `__versions` 与 Linux 6.18+ `EXTENDED_MODVERSIONS`）。 |
| `gki-kcfi-ko-gate` | `kcfi-ko-gate.py` | 检查 ARM64 `.ko` 结构约束：零 GOT（`311/312`）重定位、`.gnu.linkonce.this_module` 精确尺寸，并支持核验 `__kcfi_typeid_*`。 |
| `gki-kmi-check` | `kmi-check.py` | 核对 GKI KMI 符号列表（`abi_gki_aarch64*`）在自编内核中的覆盖率。 |
| `gki-btf-diff` | `btf-diff.py` | 对比原厂 `Image` 与自编 `vmlinux` 的 `.BTF` 结构体布局及函数原型差异。 |
| `gki-module-inventory` | `module-inventory.py` | 计算厂商 `.ko` 依赖 DAG、拓扑加载波次与指定模块的最小依赖闭包。 |
| `gki-export-mod-symvers` | `export-mod-symvers.py` | 不依赖 `modpost`，直接从 `.ko` 目录提取标准 `Module.symvers` 表。 |
| `gki-fdtdiff` | `fdtdiff.py` | 对比 `.dtb` 与 `.dtbo` 叠加层的节点、属性及 `__fixups__` 结构差异。 |
| `gki-mkdtboimg` | `mkdtboimg.py` | 按逐字节精确格式封装 Android `dt_table_header` 结构的 `dtbo.img`。 |
| `gki-dtbo-extract` | `dtbo-extract.py` | 查看并解包 `dtbo.img` 中的独立 `.dtbo` 条目（含 `id`、`rev`、flags）。 |
| `KoElf`（Python API） | `_elfmod.py` | 供上述工具共用的纯 Python ELF64 `.ko` 解析器。 |

## 命令示例

::: code-group

```bash [ABI 与 KCFI 门禁]
# 校验 vendor_boot 与 vendor_dlkm 的 .ko 零符号 CRC 漂移
gki-abi-gate \
  --our-symvers out/vmlinux.symvers \
  --moddir vendor_boot=work/vendor_boot_mods \
  --moddir vendor_dlkm=work/vendor_dlkm_mods \
  --json out/abi-gate.json \
  --out out/abi-gate.md

# 校验树外 .ko（零 GOT 311/312、精确 this_module 尺寸）
gki-kcfi-ko-gate \
  --dir out/kmod \
  --expect-this-module-size 0x680 \
  --vmlinux out/vmlinux \
  --json out/kcfi-gate.json
```

```bash [BTF、KMI 与模块依赖闭包]
# 对比原厂 Image 与自编 vmlinux 的 BTF 结构体布局
gki-btf-diff --a work/Image.stock --b out/vmlinux

# 核查 GKI KMI 符号覆盖率
gki-kmi-check \
  --stock-symvers work/stock.symvers \
  --vmlinux out/vmlinux \
  --our-symvers out/vmlinux.symvers

# 直接从 .ko 目录提取标准 Module.symvers
gki-export-mod-symvers \
  --moddir vendor_boot=work/vendor_boot_mods \
  --out out/vendor-modules.symvers

# 计算早期引导必需模块的依赖闭包
gki-module-inventory \
  --kernel-symvers out/Module.symvers \
  --tree vendor_boot:work/vendor_boot_mods \
  --closure xring_wdt.ko,xring_ufs.ko \
  --closure-out out/early-closure.md
```

```bash [设备树与 DTBO 工具]
# 查看或解包原厂 dtbo.img
gki-dtbo-extract --img work/dtbo.img --info
gki-dtbo-extract --img work/dtbo.img --out work/dtbo_extracted

# 对比原厂与重编 .dtbo 叠加层差异
gki-fdtdiff work/stock.dtbo out/rebuilt.dtbo --overlay --json out/fdt-diff.json

# 打包逐字节精确的 dtbo.img（冒号后用逗号分隔 key=value 覆盖参数）
gki-mkdtboimg --out out/dtbo.img --entry out/board.dtbo:id=0x090f0000,rev=0
```

:::

## 自测

```bash
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```
