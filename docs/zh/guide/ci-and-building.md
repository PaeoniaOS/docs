---
title: CI 自编译与本地构建
description: 公开仓 GitHub Actions 纯开源 CI 校验边界与设备持有人本机路线 B 本地 BYOF 合成边界。
---

# CI 自编译与本地构建

公开仓 GitHub Actions 仅编译和测试纯开源源码；路线 B（本地 BYOF）合成严格在设备持有人本机的 Git 目录之外执行（详见 [开源合规与 BYOF 政策](/zh/legal/compliance)）。

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/byof-build-flow-zh-light.svg" alt="PaeoniaOS 双轨构建与离线校验流程" class="vp-diagram-light" />
  <img src="/diagrams/byof-build-flow-zh-dark.svg" alt="PaeoniaOS 双轨构建与离线校验流程" class="vp-diagram-dark" />
</div>

## 两类构建域边界

| 构建域 | 执行位置 | 允许输入 | 产物边界 |
| :--- | :--- | :--- | :--- |
| 公开仓 CI | GitHub Actions（`ubuntu-24.04`） | UTF-8 源码、`.dts`、合成夹具 | 单测/清理器日志、`paeoniaos.com` |
| 本地 BYOF | 机主 Linux 主机（Git 之外） | 开源仓 + 本机只读分区备份 | 仅限本机自测，禁止上传 |

## 公开仓 CI 真实覆盖边界

所有公开仓均接入 `reusable-hygiene-gate.yml`（DCO 1.1、零二进制与可见性校验）。完整本地等价验收命令见 [技术参考反查枢纽](/zh/reference/)：

| 仓库 | CI 实测内容 | 证据级别 |
| :--- | :--- | :--- |
| [`PaeoniaOS/PaeoniaOS`][hub] | 清单/CLI 单测 + 卫生门禁 | `host-verified` |
| [`PaeoniaOS/docs`][docs] | VitePress 构建、`llms*.txt`、表格与卫生 | `host-verified` |
| [`PaeoniaOS/core`][core] | `bootanimation` CPU 单测 + 卫生 | `host-verified` |
| [`PaeoniaOS/recovery`][rec] | `clang` 三模式清理器 + 卫生 | `host-verified` |
| [`PaeoniaOS/builder`][builder] | Schema/CLI 单测 + 卫生门禁 | `host-verified` |
| [`PaeoniaOS/gki-sdk`][gki] | 全 9 工具合成夹具单测 + 卫生 | `host-verified` |
| [`PaeoniaOS/plugin`][plug] | `generic`/`xring-o1` 构建 + 清理器 | `host-verified` |
| [`xiaomi-xring-o1-kernel`][x-kern] | `dtc` 叠加层、`dtbo.img` 与 KMI | `host-verified` |
| [`ohos-kernel-drivers`][kdrv]、[`mesa-ohos`][mesa] | 仅文档与卫生校验（`RFC 骨架`） | `planned` |

## 本地路线 B 合成检查单

1. 将只读分区备份（`vendor_a`、`odm_a`、`vendor_boot_a`、`dtbo_a`）存放在 Git 目录外的 `PAEONIA_WORK_DIR`。
2. 跑通离线清单与 GKI 门禁（`validate-device`、`byof-plan --dry-run`、`gki-abi-gate`、`gki-kcfi-ko-gate`）。
3. 按 [存储布局与 `super` 分区](/zh/guide/storage-and-partitions) 的 16 核单档 EROFS 参数打包，并通过双遍一致比对与 `fsck.erofs`。
4. 按 [通用刷机与防砖指南](/zh/ops/) 写入非活动目标槽位。

[hub]: https://github.com/PaeoniaOS/PaeoniaOS
[docs]: https://github.com/PaeoniaOS/docs
[core]: https://github.com/PaeoniaOS/core
[rec]: https://github.com/PaeoniaOS/recovery
[builder]: https://github.com/PaeoniaOS/builder
[gki]: https://github.com/PaeoniaOS/gki-sdk
[plug]: https://github.com/PaeoniaOS/plugin
[x-kern]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel
[kdrv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[mesa]: https://github.com/PaeoniaOS/mesa-ohos
