---
title: 负结果台账（已排除工程路径）
description: 记录 PaeoniaOS 公开可核验的已证伪假设、失败路径与禁用方案，避免贡献者与 AI 代理重复踩坑。
---

# 负结果台账（已排除工程路径）

本台账汇总 `PaeoniaOS` 公开仓库与 CI 门禁中已实测证伪或明确排除的工程路径。在提出架构重构、编译参数调整或跨 ABI 捷径前，请先核对下表。

## 总览对照表

| 编号 | 已排除路径 | 实测失效模式 | 正确替代方案 |
| :--- | :--- | :--- | :--- |
| `NR-01` | 未解耦 glibc/Bionic 直连 OHOS musl | `TPIDR_EL0` 崩溃与 ABI 冲突 | `TPIDR_EL0` 桥接 / Sidecar / Mesa |
| `NR-02` | `GPL-2.0-only` 混入 `Apache-2.0` 仓 | 许可冲突与合规门禁拦截 | 物理分仓与独立插件隔离 |
| `NR-03` | 默认 GCC `-Werror` 跑 C11 清理器 | 告警口径与 TSan 偏离基线 | 使用 `make CC=clang verify` |
| `NR-04` | 公开文档放私有仓可点击超链 | 外网 404 且触发卫生门禁失败 | 私有仓名一律仅用行内代码 |
| `NR-05` | PID1 沿用 AOSP `CHECKCALL(mount)` | `EBUSY` 崩溃或 `/dev` 权限 `0700` | `stage1_prepare_early_devfs` |
| `NR-06` | `.ko` 遇 `EEXIST` 终止或含 GOT | 看门狗重启或内核 `-ENOEXEC` | 放行 `EEXIST`；`gki-kcfi-ko-gate` |
| `NR-07` | 独立 `.bat` 含 UTF-8 或 `chcp 65001` | `cmd.exe` 字节偏移错乱中断 | 纯 7-bit ASCII 与 `CRLF` 无 BOM |
| `NR-08` | 误把规划器或宿主池当整机镜像 | 仅输出演练计划或宿主验真 | 核对 `[PLAN_ONLY]` 与 CI 边界 |
| `NR-09` | 公开仓提交闭源固件或旧 `github.io` 链 | CI 拦截且污染 Git 提交历史 | 仓外本地 BYOF；用 `paeoniaos.com` |
| `NR-10` | 先刷 `super` 或跳过重启引导屏障 | 槽位元数据错位启动旧槽 | 先刷小分区再 `reboot bootloader` |

## 详细证伪条目

### `NR-01`：未解耦 TLS 的 glibc 或 Bionic 二进制直连 OHOS musl

- **已排除路径**：在 OpenHarmony musl 线程上直接调用 ARM64 Bionic GPU 驱动，或直接运行未解耦的 glibc 动态二进制。
- **失效根因**：ARM64 Bionic 库内联读取 `mrs xN, tpidr_el0` 并按固定偏移（`+0x18`、`+0x20`、`+0x28`）访问 TCB，直接破坏 musl TLS 引发立即 `SIGSEGV`；glibc 二进制在动态链接器与符号版本上与 musl 冲突。
- **正确替代**：GPU 路径改走 `hybris-bridge`（`dijun_bionic_tcb_t` 双 TLS 跳板）或路线 A 开源 Mesa；非 GPU 硬件抽象层全部隔离进 `sidecar-runtime`，经 `SOCK_SEQPACKET`（`DJSC`）通信。

### `NR-02`：将 `GPL-2.0-only` 内核或工具源码混入 `Apache-2.0` 仓库

- **已排除路径**：把 Linux 内核驱动、`f2fs-tools` 或 `GPL-2.0-or-later` 插件源码直接拷贝或静态链接进 `PaeoniaOS/core`、`PaeoniaOS/recovery` 或 `PaeoniaOS-Devices/*-bsp`。
- **失效根因**：`Apache-2.0` 与 `GPL-2.0-only` 无法在同一静态二进制中兼容分发，且触发组织合规与 SPDX 审计拦截。
- **正确替代**：内核源码归口 `GPL-2.0-only` 仓（`ohos-kernel-drivers`、`*-kernel`），`f2fs-tools` 经 `scripts/fetch_f2fs_tools.sh` 在仓外按需拉取，可选插件按目录隔离于 `PaeoniaOS/plugin/plugins/<id>/`。

### `NR-03`：未传 `CC=clang` 时以默认 GCC `-Werror` 跑 C11 清理器验证

- **已排除路径**：未指定 `CC=clang` 与匹配清理器参数，直接以默认 GCC 搭配 `-Werror` 编译 `PaeoniaOS/recovery` 或主机 Sanitizer 目标。
- **失效根因**：GCC 的移植告警口径、`_FORTIFY_SOURCE=3` 检查与 TSan/ASan 运行时行为偏离 Ubuntu 24.04 Clang CI 基线，导致误报或编译中断。
- **正确替代**：按 [图形恢复环境](/zh/tools/recovery) 与 [参与贡献](/zh/community/contributing) 统一执行 `make CC=clang verify`，本地匹配 `-O2 -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=3`。

### `NR-04`：在公开文档或 README 中写入私有仓可点击超链接

- **已排除路径**：在公开 Markdown 中将 `*-overlay`、`*-firmware`、`*-dev`、`*-private` 或 `qualcomm-common` 写成可点击的 `https://github.com/...` 链接。
- **失效根因**：无组织私有权限的外部读者点击必遇 GitHub 404，同时被 `reusable-hygiene-gate.yml` 与 `check_markdown_tables.py` 拦截。
- **正确替代**：全部私有仓库标识符统一以行内代码展示（如 `` `PaeoniaOS-Devices/qualcomm-common` ``）。

### `NR-05`：Stage-1 PID1 沿用 AOSP `CHECKCALL(mount)` 或依赖默认 `umask`

- **已排除路径**：在 Stage-1 PID1 中保留对 `/dev`、`/proc`、`/sys` 的重复 `mount` 断言，或省略对 `/dev` 权限的显式修正。
- **失效根因**：重复挂载已挂载伪文件系统返回 `EBUSY` 导致退出；严格 `umask` 会使 `/dev` 与 `/dev/unix/socket` 保持 `0700`，致使非 root OHOS 服务报 `EACCES`。
- **正确替代**：调用 `stage1_prepare_early_devfs()` 显式 `chmod 0755 /dev`，并通过 `switch_root /usr /bin/init --second-stage` 移交二阶段初始化。

### `NR-06`：早期 `.ko` 加载遇 `EEXIST` 报错退出或忽略 ARM64 GOT 检查

- **已排除路径**：把模块加载返回的 `EEXIST` 当作致命错误中止流程，或未经 GOT/尺寸校验直接刷入 GKI 6.x 树外模块。
- **失效根因**：中断加载会漏载硬件看门狗驱动触发定时重启；ARM64 内核加载器会直接以 `-ENOEXEC` 拒绝包含 GOT 重定位（`311`/`312`）或 `.this_module` 尺寸不符的 `.ko`。
- **正确替代**：在 `stage1_load_early_modules()` 中放行 `EEXIST`，并统一用 `gki-abi-gate` 与 `gki-kcfi-ko-gate` 离线拦截。

### `NR-07`：在对外分发的独立 Windows `.bat` 中使用 UTF-8 或 `chcp 65001`

- **已排除路径**：在独立 `.bat` 刷机脚本中混写中文、UTF-8 BOM 或 `chcp 65001`。
- **失效根因**：`cmd.exe` 在 `chcp 65001` 下计算字节偏移出错，导致标签跳转或提示语句中途报语法错误；`PaeoniaOS/.github` 统一门禁 `hygiene_gate.py` 也会直接拦截非 ASCII 或 LF 换行 `.bat`。
- **正确替代**：独立 `.bat` 严守纯 7-bit ASCII、无 BOM、`CRLF` 换行；中文指引写入 Markdown 或带 UTF-8 BOM 的 PowerShell 脚本。

### `NR-08`：将离线演练规划器或宿主验真源码池误作整机刷写构建器

- **已排除路径**：期待 `paeonia-builder {ohos-plan,byof-plan}` 直接拆包固件或输出可刷写 `.img`，或误以为 `PaeoniaOS/ohos-kernel-drivers` 与 `PaeoniaOS/mesa-ohos` 的 CI 已涵盖完整目标板内核与 Mesa 产物编译。
- **失效根因**：`ohos-plan` 与 `byof-plan` 仍为 `[PLAN_ONLY]` 离线演练规划器。两座共享复用池现已合入真实源码与离线门禁（`ohos-kernel-drivers` 含 6 个驱动目录、17 份 LTS `.config` 片段与宿主 C UAPI 测试；`mesa-ohos` 含 `wsi-ohos/`、`panvk/`、`angle-on-panvk/`、`icd/` 与参数化 Meson 配方），但目标板整核或完整 Mesa 编译仍需外部上游源码树与目标工具链。
- **正确替代**：执行命令前先核对仓库 `AGENTS.md`、工作流 `# CI Scope` 边界、`/zh/llms.txt` 与 [CI 自编译与本地构建](/zh/guide/ci-and-building) 中的真实范围声明。

### `NR-09`：向公开仓提交闭源二进制或旧 GitHub Pages 子路径链接

- **已排除路径**：将原厂 `.so`/`.ko`/`.img`/`.fw` 放入公开仓库，或在文档中保留旧 `github.io` 子路径文档地址。
- **失效根因**：闭源产物会永久污染 Git 历史并被 `reusable-hygiene-gate.yml` 拦截；旧子路径文档域名触发规范域名门禁失败。
- **正确替代**：路线 B 本地 BYOF 备份严格存于仓外 `PAEONIA_WORK_DIR`，全部文档链接统一指向 `https://paeoniaos.com/`。

### `NR-10`：刷机时先刷 `super` 或跳过 `fastboot reboot bootloader` 屏障

- **已排除路径**：先刷入大体积 `super` 分区，或在 `set_active` 前跳过重启至 Bootloader 刷盘的步骤。
- **失效根因**：UFS 写入缓存与槽位元数据可能不同步，导致设备重启后仍落回旧槽位。
- **正确替代**：先刷小分区、最后刷 `super`，再执行 `fastboot reboot bootloader` 并连续两次确认 `fastboot getvar product` 后再切换槽位（见 [通用刷机与防砖指南](/zh/ops/)）。

## Notes

- 本页所有条目均仅基于公开仓库源码、公开 CI 门禁与已公开硬件约束，不含任何私有或内部未公开信息。
- 若某项限制经公开提交解决并完成验证，请将其移出台账并在 [更新日志](/zh/community/changelog) 附上验证锚点。
