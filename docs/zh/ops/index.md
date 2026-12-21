# 排障与实操：通用刷机与防砖指南

欢迎来到 **PaeoniaOS 排障与实操** 专栏。这里汇总纯粹开源通用的刷机保护步骤、应用侧载与诊断日志采集规范，以及公开版已知问题清单，帮助你在不冒变砖风险的前提下安全排查问题。

| 专题页面 | 访问路径 | 核心内容 |
| :--- | :--- | :--- |
| **通用刷机与防砖排障** | 当前页面（`/zh/ops/`） | 先小分区后 `super`、`set_active` 切槽后重启刷盘、Windows `.bat` 纯 ASCII 坑与 Recovery 恢复入口 |
| **应用侧载与诊断日志采集** | [`/zh/ops/sideload-and-logs`](/zh/ops/sideload-and-logs) | `hdc` 侧载与通用自签名流程、`hilog`/`dmesg`/`faultlogger` 抓取及隐私脱敏检查单 |
| **公开版已知问题与 FAQ** | [`/zh/ops/known-issues`](/zh/ops/known-issues) | 按公开里程碑口径梳理的已知边界与高频排障，并与 [`/zh/community/faq`](/zh/community/faq) 双向衔接 |

---

## 1. 通用安全刷机规范（A/B 动态分区）

以下流程仅适用于**你本人合法持有且已解锁的自有设备**。严禁向不匹配的机型代号刷入镜像，也严禁在运行自建或未官方签名槽位时执行回锁命令（`flash_all_lock`）。

### 第 1 步：刷写前连续两次核验机型代号

```bash
fastboot getvar product
fastboot getvar product
fastboot getvar current-slot
```

确认两次 `getvar product` 均返回目标机型代号（例如 `dijun`）。动手前请务必在 Git 目录外保留一份原厂 `boot`、`init_boot`、`vendor_boot`、`dtbo`、`vbmeta` 与 `super` 的完好备份。

### 第 2 步：先刷体积较小的物理分区，最后刷 `super`

若先传输数 GB 的 `super` 镜像，一旦中途 USB 断连或小分区校验失败，容易导致槽位状态不一致。建议始终先向**目标备用槽位**刷写（以下以 `_b` 槽为例，保留原厂 `_a` 槽供回退）：

```bash
# 1. 先刷体积较小的物理启动链分区
fastboot flash boot_b boot.img
fastboot flash init_boot_b init_boot.img
fastboot flash vendor_boot_b vendor_boot.img
fastboot flash dtbo_b dtbo.img
fastboot flash recovery_b recovery.img      # 无独立 recovery 分区的机型请跳过
fastboot --disable-verity --disable-verification flash vbmeta_b vbmeta.img

# 2. 最后刷入大体积动态 super 分区
fastboot flash super super.img
```

### 第 3 步：`set_active` 切槽后必须执行 `reboot bootloader`

::: danger 强制重启 Bootloader 冲刷写缓存屏障
在现代 UFS / UEFI Fastboot 实现上，刷入 `super` 或执行 `fastboot set_active` 后若直接 `fastboot reboot`，可能遭遇缓存尚未完全落盘或槽位状态未刷新。**切槽后必须强制重启一次 Bootloader 并再次复验机型代号：**
:::

```bash
fastboot reboot bootloader
# 等待重新连接 fastboot 后再次连续两次核验：
fastboot getvar product
fastboot getvar product
fastboot set_active b
fastboot reboot bootloader
fastboot getvar current-slot
fastboot reboot
```

### 严禁误改的分区

- **关键基带与校准分区（`ro,norecovery`）**：`persist`、`modem_*`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2`。切勿擦除、格式化或写入第三方文件。
- **底层引导链与分区表**：`xloader_*`、`bl2_*`、`uefi_*`、`tee_*` 与 GPT 分区表。保持原厂不动即可保住 Fastboot 救砖入口。

---

## 2. Windows 批处理脚本（`.bat`）常见坑与纯 ASCII 原则

在 Windows 上编写或运行刷机辅助 `.bat` 脚本时，请避开 `cmd.exe` 原生 UTF-8 文件指针错位漏洞：

- **禁止在 `.bat` 内写 UTF-8 中文并配 `chcp 65001`**。Windows `cmd.exe` 在 `CP65001` 下会按 UTF-16 字符数而非 UTF-8 字节数推进文件指针，导致后续命令被截断并报 `'...' is not recognized`。
- **禁止在引号内 `set /p "..."` 里使用 `^(` 等转义符**。双引号内会原样打印 `^(` 字面量。
- **正确做法**：分发的独立 `.bat` 必须保持 **100% 纯 7-bit ASCII、严格 `CRLF` 换行、无 BOM**；完整中文提示统一放在同目录 `.md` 文档中（若确需中文交互界面，请改用带 UTF-8 BOM 并经 Windows 实测的 PowerShell 脚本）。
- **路径与线材卫生**：存放 `fastboot.exe` 与镜像的目录避免含空格或中文字符；尽量直连主板后置 USB 接口并使用可靠数据线。

---

## 3. Recovery 恢复入口与回退路径

当目标槽位无法正常进桌面或 `hdc` 无响应时：

1. **强制进入 Fastboot（Bootloader）**：按住硬件组合键（手机常见为「电源键 + 音量下」）直至进入 Fastboot 界面，运行 `fastboot getvar current-slot` 确认当前槽位。
2. **切回完好的原厂槽位**：若原厂槽位（如 `_a`）及其依赖分区完好，执行：
   ```bash
   fastboot set_active a
   fastboot reboot bootloader
   fastboot reboot
   ```
3. **进入图形恢复模式（`PaeoniaOS/recovery`）**：已部署独立 `recovery` 分区（或合入 `vendor_boot`）的设备，可按「电源键 + 音量上」或执行 `fastboot reboot recovery` 进入恢复界面，优先使用 **HDC Sideload**、**Fastbootd** 与 **日志导出（`rec_log_export`）** 留存现场后再决定是否重置。详见 [PaeoniaOS 跨芯片图形恢复](/zh/tools/recovery)。
4. **仍无法解决？** 按 [应用侧载与诊断日志采集](/zh/ops/sideload-and-logs) 收集并完成隐私脱敏后，在 [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) 提交说明（含刷机步骤、槽位状态与日志）。
