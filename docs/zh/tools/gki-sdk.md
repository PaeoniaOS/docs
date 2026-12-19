# GKI 6.x 内核验证工具包（`PaeoniaOS/gki-sdk`）

[`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk)（`MIT`，纯 Python `>= 3.9`，**零第三方依赖**）用于在主机端纯离线校验 Android GKI 6.6 / 6.18 内核 ABI、KMI 符号覆盖、KCFI/GOT 模块结构、BTF 结构体布局、模块依赖闭包与设备树叠加层，提前在刷机前拦截启动崩溃。

## 1. 安装方式

```bash
git clone https://github.com/PaeoniaOS/gki-sdk.git
cd gki-sdk
pip install -e .
```

## 2. 工具清单（9 个 CLI 命令 + `_elfmod.py` 基础库）

| CLI 命令 | 源码模块（`gki_porting_sdk/tools/`） | 核心功能 |
| :--- | :--- | :--- |
| `gki-abi-gate` | `abi-gate.py` | 校验厂商 `.ko` 模块树与自编 `vmlinux.symvers` 的符号 CRC 零漂移（兼容 `__versions` 与 Linux 6.18+ `EXTENDED_MODVERSIONS`）。 |
| `gki-kcfi-ko-gate` | `kcfi-ko-gate.py` | 校验 ARM64 `.ko` 结构约束：零 GOT（`311/312`）重定位、`.gnu.linkonce.this_module` 精确尺寸，并支持交叉核验 `__kcfi_typeid_*`。 |
| `gki-kmi-check` | `kmi-check.py` | 审计 GKI KMI 符号白名单（`abi_gki_aarch64*`）在自编内核中的覆盖情况。 |
| `gki-btf-diff` | `btf-diff.py` | 对比原厂 `Image` 与自编 `vmlinux` 的 `.BTF` 结构体布局与函数原型差异。 |
| `gki-module-inventory` | `module-inventory.py` | 计算厂商 `.ko` 依赖 DAG、拓扑加载波次与指定模块的最小依赖闭包。 |
| `gki-export-mod-symvers` | `export-mod-symvers.py` | 无需 `modpost` 直接从 `.ko` 目录提取标准 `Module.symvers` 导出表。 |
| `gki-fdtdiff` | `fdtdiff.py` | `.dtb` 与 `.dtbo` 叠加层的结构化节点、属性与 `__fixups__` 对比引擎。 |
| `gki-mkdtboimg` | `mkdtboimg.py` | 逐字节精确封装 Android `dt_table_header` 格式 `dtbo.img`。 |
| `gki-dtbo-extract` | `dtbo-extract.py` | 查看并解包 `dtbo.img` 中的独立 `.dtbo` 条目（含 `id`、`rev`、flags）。 |
| `KoElf`（Python API） | `_elfmod.py` | 供全套工具复用的纯 Python ELF64 `.ko` 解析器。 |

## 3. 实测可用命令示例

::: code-group

```bash [ABI 与 KCFI 门禁]
# 1. 校验 vendor_boot 与 vendor_dlkm 全部 .ko 零符号 CRC 漂移
gki-abi-gate   --our-symvers out/vmlinux.symvers   --moddir vendor_boot=work/vendor_boot_mods   --moddir vendor_dlkm=work/vendor_dlkm_mods   --json out/abi-gate.json   --out out/abi-gate.md

# 2. 校验自定义树外 .ko（零 GOT 311/312、精确 this_module 尺寸）
gki-kcfi-ko-gate   --dir out/kmod   --expect-this-module-size 0x680   --vmlinux out/vmlinux   --json out/kcfi-gate.json
```

```bash [BTF、KMI 与模块依赖闭包]
# 对比原厂 Image 与自编 vmlinux 的 BTF 结构体布局
gki-btf-diff --a work/Image.stock --b out/vmlinux

# 核查 GKI KMI 符号覆盖率
gki-kmi-check   --stock-symvers work/stock.symvers   --vmlinux out/vmlinux   --our-symvers out/vmlinux.symvers

# 无需 modpost 直接从 .ko 目录提取标准 Module.symvers
gki-export-mod-symvers   --moddir vendor_boot=work/vendor_boot_mods   --out out/vendor-modules.symvers

# 计算早期必需模块的依赖闭包
gki-module-inventory   --kernel-symvers out/Module.symvers   --tree vendor_boot:work/vendor_boot_mods   --closure xring_wdt.ko,xring_ufs.ko   --closure-out out/early-closure.md
```

```bash [设备树与 DTBO 工具]
# 查看或解包原厂 dtbo.img
gki-dtbo-extract --img work/dtbo.img --info
gki-dtbo-extract --img work/dtbo.img --out work/dtbo_extracted

# 对比原厂与重编 .dtbo 叠加层结构差异
gki-fdtdiff work/stock.dtbo out/rebuilt.dtbo --overlay --json out/fdt-diff.json

# 打包逐字节对齐的 dtbo.img（冒号后的 key=value 覆盖参数使用逗号分隔）
gki-mkdtboimg --out out/dtbo.img --entry out/board.dtbo:id=0x090f0000,rev=0
```

:::

## 4. 运行自测

```bash
python3 -m unittest discover -s tests -v
python3 scripts/check_hygiene.py
```
