# CI 自编译与本地构建

公开仓库的 GitHub Actions CI 只编译和测试纯开源代码；**路线 B（本地 BYOF）** 合成仅在设备持有人本机的 Git 目录外执行，公开仓不托管任何闭源二进制。

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/byof-build-flow-zh-light.svg" alt="PaeoniaOS 双轨构建与离线校验流程" class="vp-diagram-light" />
  <img src="/diagrams/byof-build-flow-zh-dark.svg" alt="PaeoniaOS 双轨构建与离线校验流程" class="vp-diagram-dark" />
</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/byof-build-flow-zh-light.svg" target="_blank" rel="noopener">查看浅色原图 SVG</a> | <a href="/diagrams/byof-build-flow-zh-dark.svg" target="_blank" rel="noopener">查看深色原图 SVG</a></p>

## 两类构建域边界

| 构建域 | 执行位置 | 允许的输入 | 产出与托管规则 |
| :--- | :--- | :--- | :--- |
| 纯开源仓库 CI | GitHub Actions（`ubuntu-latest` / Ubuntu 24.04） | 公开 UTF-8 源码、开源头文件、纯文本 `.dts` 叠加层与合成测试夹具 | 宿主机单测、`ASan`/`UBSan`/`TSan` 检查、静态文档站（`paeoniaos.com`）与纯源码产物 |
| 路线 B（本地 BYOF）合成 | 设备持有人本机 Linux 工作站（Git 目录之外） | PaeoniaOS 开源仓库 + 本人已解锁设备的本地只读分区备份 | 仅限本机自测刷写；不得上传至 GitHub 或任何公共镜像 |

## 公开仓库 CI 流水线

所有公开仓库在 PR 和推送时都会运行开源工具链（`clang`、`python3`、`dtc`、`node`）及 `PaeoniaOS/.github/.github/workflows/reusable-hygiene-gate.yml@main`（DCO 1.1、零二进制检查与可见性保险丝）。`ohos-kernel-drivers`、`mesa-ohos`、`devices` 及已毕业的 `PaeoniaOS-Devices` 公开仓均强制接入该卫生门禁。

| 仓库 | CI 检查内容 | 本地等价命令 |
| :--- | :--- | :--- |
| [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) | `ci.yml`：卫生与 DCO 门禁、清单与 CLI 单测、`./paeonia` 冒烟检查 | `python3 -B -m unittest discover -s tests -v && ./paeonia init --device xiaomi/dijun --dry-run` |
| [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `hygiene-pr.yml` + `deploy-pages.yml`：卫生与 DCO 门禁、VitePress 死链检查、`dist/CNAME`（`paeoniaos.com`）与 `dist/robots.txt` 检查及 Pages 发布 | `npm install && npm run docs:build && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | 卫生与 DCO 门禁 + 原生 `bootanimation` CPU 自测 | `python3 scripts/check_hygiene.py && make -C device-parts/bootanimation/native-player test-cpu` |
| [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | 卫生与 DCO 门禁 + 三模式宿主验证（`Normal`、`ASan+UBSan+LSan`、`TSan`，开启 `-D_FORTIFY_SOURCE=3`） | `make CC=clang verify` |
| [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | 命令行入口检查（`paeonia-builder` / `uniohos-builder`）、Schema 单测与卫生门禁 | `python3 -m unittest discover -s tests -v && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | 纯 Python 零依赖单元测试与卫生门禁 | `python3 -m unittest discover -s tests -v && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | 卫生门禁 + `SINK=generic` 与 `SINK=xring-o1` 构建及宿主 Sanitizer 测试 | `make hygiene && make all && make test` |
| [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | 设备树叠加层编译（`dtc`）、`dtbo.img` 打包检查与公开就绪审计 | `make overlays && make dtboimg-hmos && make verify` |

## 本地 BYOF 构建步骤

在个人电脑上为本人已解锁设备执行 **路线 B（本地 BYOF）** 本地合成时：

1. 将设备只读分区（`vendor_a`、`odm_a`、`vendor_boot_a`、`dtbo_a`）保存在所有 Git 仓库之外的私有目录（`PAEONIA_WORK_DIR`）。
2. 刷机前跑通离线校验门禁：
   - `paeonia-builder validate-device devices/<vendor>/<codename>/device.yaml`
   - `paeonia-builder byof-plan --device devices/<vendor>/<codename>/device.yaml --dry-run`
   - [`PaeoniaOS/gki-sdk`](/zh/tools/gki-sdk) 中的 `gki-abi-gate` 与 `gki-kcfi-ko-gate`
3. 使用统一 16 核单档 EROFS 参数打包只读逻辑分区（`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`，不启用 `-Ededupe`），并执行 `R1 == R2` 确定性比对与 `fsck.erofs` 检查。
4. 按 [通用刷机与防砖排障](/zh/ops/) 写入非活动目标槽位。

::: info 零闭源包分发声明
`PaeoniaOS` 与 `PaeoniaOS-Devices` 不会通过 Git 仓库或 GitHub Releases 分发闭源固件、商业系统镜像或预编译 ROM 包，详见 [开源合规与 BYOF 政策](/zh/legal/compliance)。
:::
