# 通用刷机与防砖指南

本节整理已解锁设备的安全刷机顺序、应用侧载与日志脱敏步骤，以及各机型公开已知问题。

| 页面 | 路径 | 涵盖内容 |
| :--- | :--- | :--- |
| 通用刷机与防砖指南 | 当前页面（`/zh/ops/`） | 分区刷写顺序、`set_active` 重启刷盘屏障、Windows `.bat` 纯 ASCII 规则与 Recovery 回退 |
| 应用侧载与诊断日志采集 | [`/zh/ops/sideload-and-logs`](/zh/ops/sideload-and-logs) | `hdc` 侧载、本地自签名、`hilog`/`dmesg`/`faultlogger` 抓取与脱敏检查单 |
| 公开版已知问题与 FAQ | [`/zh/ops/known-issues`](/zh/ops/known-issues) | 机型公开状态、当前已知限制以及 [`/zh/community/faq`](/zh/community/faq) 入口 |

## A/B 动态分区刷写顺序

以下操作仅适用于你本人合法持有且已解锁的自有设备。严禁跨机型代号刷入镜像，也严禁在运行自建或未官方签名槽位时执行回锁（`flash_all_lock`）。

### 刷写前连续两次核验机型代号

```bash
fastboot getvar product
fastboot getvar product
fastboot getvar current-slot
```

确认两次 `getvar product` 均返回目标机型代号（如 `dijun`）。动手前在 Git 目录之外留存原厂 `boot`、`init_boot`、`vendor_boot`、`dtbo`、`vbmeta` 与 `super` 备份。

### 先刷物理小分区，最后刷 `super`

若先刷数 GB 的 `super` 镜像，中途 USB 断连或小分区校验失败会导致槽位元数据不一致。建议始终向备用槽刷写（以下以 `_b` 为例，保留原厂 `_a` 槽供回退）：

```bash
# 1. 先刷体积较小的物理启动链分区
fastboot flash boot_b boot.img
fastboot flash init_boot_b init_boot.img
fastboot flash vendor_boot_b vendor_boot.img
fastboot flash dtbo_b dtbo.img
fastboot flash recovery_b recovery.img      # 无独立 recovery 分区的机型跳过此行
fastboot --disable-verity --disable-verification flash vbmeta_b vbmeta.img

# 2. 最后刷大体积动态 super 分区
fastboot flash super super.img
```

### `set_active` 前后强制 `reboot bootloader` 刷盘

::: danger 必须经过 Bootloader 重启屏障
现代 UFS / UEFI Fastboot 实现上，刷完 `super` 或执行 `fastboot set_active` 后直接 `fastboot reboot` 可能遭遇写缓存尚未刷入存储或槽位状态陈旧。切槽前后必须重启一次 Bootloader 并复验 `product` 再开机。
:::

```bash
fastboot reboot bootloader
# 等待 fastboot 重新连接后连续两次复验机型：
fastboot getvar product
fastboot getvar product
fastboot set_active b
fastboot reboot bootloader
fastboot getvar current-slot
fastboot reboot
```

### 严禁改写的分区

- 不要擦除、格式化或写入校准与基带分区（`ro,norecovery`）：`persist`、`modem_*`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2`。
- 保持底层引导链（`xloader_*`、`bl2_*`、`uefi_*`、`tee_*`）与 GPT 分区表原厂不动，以保住 Fastboot 救砖入口。

## Windows `.bat` 批处理注意事项

在 Windows 下编写或运行刷机辅助 `.bat` 脚本时，须避开 `cmd.exe` 解析缺陷：

- 禁止在 `.bat` 中混写 UTF-8 中文并配 `chcp 65001`。`cmd.exe` 在 `CP65001` 下按 UTF-16 字符数而非 UTF-8 字节数推进文件指针，会截断后续命令并报 `'...' is not recognized`。
- 禁止在双引号包裹的 `set /p "..."` 中使用 `^(` 等转义符，引号内会原样打印字面量。
- 对外分发的独立 `.bat` 保持 100% 纯 7-bit ASCII、`CRLF` 换行、无 BOM；中文说明放在同目录 Markdown 文档中，若确需中文交互则改用带 UTF-8 BOM 并经 Windows 实测的 PowerShell `.ps1` 脚本。
- 存放 `fastboot.exe` 与 `.img` 的目录不要含空格或中文路径，尽量直连主板后置 USB 口并使用可靠数据线。

## 恢复入口与槽位回退

若目标槽位无法进桌面或无 `hdc` 响应：

1. 长按硬件组合键（手机常见为「电源键 + 音量下」）强制进入 Fastboot，运行 `fastboot getvar current-slot` 确认当前槽位。
2. 切回未动过的原厂槽位（如 `_a`）：
   ```bash
   fastboot set_active a
   fastboot reboot bootloader
   fastboot reboot
   ```
3. 已将 `PaeoniaOS/recovery` 刷入独立 `recovery` 分区（或合入 `vendor_boot`）的机型，可按「电源键 + 音量上」或执行 `fastboot reboot recovery` 进入图形恢复界面，先通过 **HDC Sideload**、**Fastbootd** 与 **日志导出（`rec_log_export`）** 留存现场再决定是否清空 `/data`；详见 [PaeoniaOS 跨芯片图形恢复](/zh/tools/recovery)。
4. 仍未恢复时，按 [应用侧载与诊断日志采集](/zh/ops/sideload-and-logs) 抓取并脱敏日志，附具体刷机步骤与槽位状态提交至 [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues)。
