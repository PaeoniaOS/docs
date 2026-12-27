# CI 自编译与本地构建

本页清晰区分 **PaeoniaOS** 公开仓库的 GitHub Actions 自主 CI 构建与仅在设备持有人本人电脑上执行的本地合成流程（方式 B BYOF），确保全部公开仓库严格保持零闭源二进制托管。

## 1. 两类构建域边界一览

| 构建域 | 执行位置 | 允许的输入 | 产出与托管规则 |
| :--- | :--- | :--- | :--- |
| **纯开源仓库 CI** | GitHub Actions（`ubuntu-latest` / Ubuntu 24.04） | 公开 UTF-8 源码、开源头文件、纯文本 `.dts` 叠加层与合成测试夹具 | 宿主机单测、`ASan`/`UBSan`/`TSan` 检查、静态文档站（`paeoniaos.com`）与可溯源纯源码产物 |
| **本地 BYOF 合成（方式 B）** | 设备持有人自己的 Linux 工作站（Git 目录之外） | PaeoniaOS 开源仓库 **加** 从本人已解锁设备只读备份的本地分区 | 仅限本机自测刷写；**严禁上传** 至 GitHub 或任何公共镜像站 |

## 2. 核心仓库自主 CI 流水线

每个公开仓库均使用开源工具链（`clang`、`python3`、`dtc`、`node`）在 PR 与推送时自动校验：

| 仓库 | CI 工作流覆盖内容 | 本地等价复现命令 |
| :--- | :--- | :--- |
| [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `hygiene-pr.yml` + `deploy-pages.yml`：卫生与 DCO 门禁、VitePress 死链校验、`dist/CNAME`（`paeoniaos.com`）与 `dist/robots.txt` 校验及 Pages 发布 | `npm install && npm run docs:build && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | 卫生与 DCO 门禁 + 原生 `bootanimation` CPU 自测 | `python3 scripts/check_hygiene.py && make -C device-parts/bootanimation/native-player test-cpu` |
| [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | 卫生与 DCO 门禁 + 三模式宿主验证（`Normal`、`ASan+UBSan+LSan`、`TSan`，启用 `-D_FORTIFY_SOURCE=3`） | `make CC=clang verify` |
| [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | 命令行入口校验（`paeonia-builder` / `uniohos-builder`）、Schema 单测与卫生门禁 | `python3 -m unittest discover -s tests -v && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | 纯 Python 零依赖单元测试与卫生门禁 | `python3 -m unittest discover -s tests -v && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | 卫生门禁 + `SINK=generic` 与 `SINK=xring-o1` 构建及宿主 Sanitizer 测试 | `make hygiene && make all && make test` |
| [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | 设备树叠加层编译（`dtc`）、`dtbo.img` 打包校验与公开就绪审计 | `make overlays && make dtboimg-hmos && make verify` |

## 3. 本地 BYOF 合成边界与推荐步骤

如果你需要在本人电脑上针对自有已解锁设备完成本地合成（方式 B）：

1. 将设备只读分区（`vendor_a`、`odm_a`、`vendor_boot_a`、`dtbo_a`）保存在所有 Git 仓库之外的私有目录（`PAEONIA_WORK_DIR`）。
2. 刷机前务必先跑通离线门禁：
   - `paeonia-builder validate-device devices/<厂商>/<代号>/device.yaml`
   - `paeonia-builder byof-plan --device devices/<厂商>/<代号>/device.yaml --dry-run`
   - [`PaeoniaOS/gki-sdk`](/zh/tools/gki-sdk) 中的 `gki-abi-gate` 与 `gki-kcfi-ko-gate`
3. 使用统一 16 核单档 EROFS 参数打包只读逻辑分区（`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`，不启用 `-Ededupe`），并执行 `R1 == R2` 可复现比对与 `fsck.erofs` 校验。
4. 严格按 [通用刷机与防砖排障](/zh/ops/) 流程写入目标备用槽位。

::: info 零闭源包分发声明
`PaeoniaOS` 与 `PaeoniaOS-Devices` 均不会通过 Git 仓库或 GitHub Releases 分发闭源固件、商业系统镜像或预编译 ROM 包。完整合规边界见 [开源合规与 BYOF 政策](/zh/legal/compliance)。
:::
