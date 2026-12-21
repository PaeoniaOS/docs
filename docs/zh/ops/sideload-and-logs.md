# 应用侧载与诊断日志采集

本页汇总标准的 OpenHarmony `hdc` 应用侧载方法、通用自签名流程（仅限自有开源或获授权应用），以及规范抓取 `hilog`、`dmesg`、`faultlogger` 日志和提交前隐私脱敏检查单。

::: info 合规与使用边界
侧载功能仅用于安装**开源应用、你自行编译的测试包或已合法获授权的软件包**。PaeoniaOS 不提供也不指向任何第三方盗版站点、签名绕过补丁或未授权商业安装包。
:::

---

## 1. 检查 `hdc` 连接状态

确认宿主机 `hdc` 已识别目标设备（PC / 单板机可使用以太网调试通道）：

```bash
hdc list targets
# 验证基础 Shell 与 SELinux 状态
hdc shell "uname -a; getenforce"
```

如果 `hdc list targets` 返回为空：

- 确认使用支持数据传输的 USB 线材，并直连电脑主板后置 USB 口。
- 重启宿主机服务：`hdc kill && hdc start && hdc list targets`。
- Linux 宿主机请检查 `udev` 规则是否放行对应设备的 USB VID/PID 访问权限。

---

## 2. 通用 `hdc` 侧载与自签名流程

未签名的 `.hap` / `.hsp` 安装包会被标准 OpenHarmony 签名校验拒绝。调试你自己编译的开源应用时，请按官方通用自签名流程操作：

1. **在本地生成签名证书与密钥库（严禁提交进 Git）**：
   - 使用官方 OpenHarmony **DevEco Studio** 或命令行 `hap-sign-tool` 生成本地调试密钥库（`.p12`）、证书请求与对应测试设备标识的调试 Profile（`.p7b`）。
   - 密钥库与口令须严格保存在 Git 仓库之外的个人本地目录。
2. **本地签名打包**：
   ```bash
   java -jar hap-sign-tool.jar sign-app      -keyAlias "your-debug-key"      -signAlg "SHA256withECDSA"      -mode "localSign"      -appCertFile "local-dev-cert.cer"      -profileFile "local-dev-profile.p7b"      -inFile "entry-default-unsigned.hap"      -keystoreFile "local-dev.p12"      -outFile "entry-default-signed.hap"
   ```
   *（口令请通过交互输入或本地环境提供，切勿写死在公开脚本或 Issue 中。）*
3. **通过 `hdc` 侧载安装**：
   ```bash
   hdc install -r entry-default-signed.hap
   ```
4. **常见安装报错速查**：
   - `error: failed to install bundle`：核查签名有效性、目标系统 API 版本兼容性以及 `/data` 剩余空间（`hdc shell df -h /data`）。
   - `signature verification failed`：确认 `.p7b` Profile 中的包名、证书与测试设备标识一致。
   - `parse bundle failed`：检查 `module.json5` 字段并确认传输后的 `.hap` 文件完整未损坏。

---

## 3. 规范抓取诊断日志（`hilog`、`dmesg`、`faultlogger`）

复现问题后立即采集有边界的只读日志（重定向至本地目录保存，避免终端刷屏丢失）：

```bash
mkdir -p ./paeonia-diag && cd ./paeonia-diag

# 1. 基础系统与内核快照（纯只读）
hdc shell "uname -a; cat /proc/cmdline; getenforce; df -h" > sysinfo.txt

# 2. 内核日志缓冲区（驱动探测、DRM/KMS、USB 与 SELinux AVC）
hdc shell "dmesg" > dmesg.txt

# 3. OpenHarmony HiLog 日志（持续流式采集时复现完按 Ctrl+C 结束）
hdc hilog > hilog.txt

# 4. 列出近期 faultlogger 崩溃转储（仅按需拉取相关条目）
hdc shell "ls -lt /data/log/faultlog/faultlogger/ | head -n 30" > faultlog_list.txt
# 确认目标崩溃文件后单独拉取：
# hdc file recv /data/log/faultlog/faultlogger/<crash-file-name> .
```

::: tip 提高定位效率的反馈要素
提交日志时尽量附带：（1）机型代号与内核版本（`uname -r`）；（2）清晰复现步骤；（3）属于冷启必现还是休眠唤醒后偶现；（4）与 `hilog.txt`、`dmesg.txt` 对应的故障时间点。
:::

若设备在拉起 `hdc` 之前就卡住，请通过 [`PaeoniaOS/recovery`](/zh/tools/recovery)（`rec_log_export`）或 [设备移植指南（Stage 0）](/zh/guide/porting-guide) 中的 `misc+0x1000` / USB ACM 早期日志通道取证。

---

## 4. 提交前强制隐私脱敏检查单

在把任何日志发往 GitHub Issues、Discussions 或公开群聊前，请逐项核查并替换以下敏感信息：

- [ ] **设备序列号（Serial）**：将真实 USB / fastboot / `ro.serialno` 替换为 `<SERIAL>`。
- [ ] **IMEI / IMSI / ICCID / MEID / UDID**：清理蜂窝与硬件唯一标识符（`<IMEI>`、`<UDID>`）。
- [ ] **Wi-Fi SSID / 密码 / 口令**：抹除热点名称、Wi-Fi PSK 与各类认证凭据。
- [ ] **MAC 地址与公网 IPv4/IPv6**：真实 MAC 替换为 `02:00:00:00:00:00`，非回环 IP 替换为 `<IP>`。
- [ ] **个人路径、邮箱与手机号**：脱敏 `/home/<用户名>/`、`/Users/<用户名>/`、电子邮箱与手机号码。
- [ ] **签名私钥与 Token**：绝不上传 `.p12`、`.pem`、`.key`、`.cer`、`ghp_*` 或调试 Profile 秘密信息。
- [ ] **定位与个人界面内容**：清理 GPS 坐标、短信/通话/联系人内容以及含个人账号通知的截图。

公开仓库卫生红线详见 [开源合规与 BYOF 政策](/zh/legal/compliance)。
