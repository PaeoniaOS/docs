---
title: Builder 工具链与 fs-tools
description: paeonia-builder（兼容别名 uniohos-builder）安装步骤、CLI 参数表、fs-tools 目录映射与宿主机单测。
---

# Builder 工具链与 `fs-tools`（`PaeoniaOS/builder`）

[`PaeoniaOS/builder`][builder]（`Apache-2.0`，命令 `paeonia-builder`，兼容别名 `uniohos-builder`）负责 `device.yaml` 校验、路线 A/B 离线干跑规划以及 `fs-tools/` 与 `harness/` 工具。双路线边界见 [路线 A 与路线 B](/zh/guide/byof-workflow)。

## 在虚拟环境中安装

```bash
git clone https://github.com/PaeoniaOS/builder.git && cd builder
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
```

## 子命令参考

> [!NOTE]
> `ohos-plan` 与 `byof-plan` 为**离线干跑清单规划器**，仅打印结构化规划文本/JSON，不执行固件拆包或镜像构建。

| 子命令 | 必填参数 | 可选参数 |
| :--- | :--- | :--- |
| `validate-device` | `<device_yaml>` | `--schema <路径>`、`--json` |
| `open-base-info` | *（无）* | `--arch arm64\|x86_64`、`--json` |
| `ohos-plan` | *（无）* | `--device <yaml>`、`--arch`、`--dry-run`、`--json` |
| `byof-plan` | `--device <yaml>` | `--schema <路径>`、`--dry-run`、`--json` |

```bash
paeonia-builder validate-device examples/dijun-reference.yaml --json
paeonia-builder open-base-info --arch arm64
paeonia-builder ohos-plan --arch arm64 --dry-run --json
paeonia-builder byof-plan --device examples/dijun-reference.yaml --dry-run
```

## `fs-tools/` 与 `harness/` 目录

| 路径 | 职责 |
| :--- | :--- |
| `fs-tools/tools/` | 16 核单档 EROFS 打包器与 `dijun_fs_v2_tool.c` |
| `fs-tools/tools/hmfs_ioctl_compat.h` | 用户态 F2FS `HMFS` `ioctl` 兼容头文件 |
| `fs-tools/configs/` | EROFS 分级规则与压缩提示模板 |
| `harness/hotbind_test_harness.sh` | 单文件 [MS_BIND 热挂载](/zh/guide/hotbind-iteration) 工具 |

统一 16 核 EROFS 命令行见 [存储布局与 `super` 分区](/zh/guide/storage-and-partitions)。

## 宿主机单测

```bash
python3 -m unittest discover -s tests -v
../.github/scripts/hygiene_gate.py --root . --profile default
```

[builder]: https://github.com/PaeoniaOS/builder
