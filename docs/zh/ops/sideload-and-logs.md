# 应用侧载与诊断日志采集

本页说明标准 OpenHarmony `hdc` 侧载、本地调试自签名流程，以及 `hilog`、`dmesg`、`faultlogger` 日志采集与脱敏步骤。侧载仅用于开源应用、自行编译的测试包或已获合法授权的软件包，PaeoniaOS 不提供也不指向第三方盗版站点、签名绕过补丁或未授权商业包。

## 检查 `hdc` 连接

确认宿主机 `hdc` 已识别目标设备（PC 或单板机可走以太网调试通道）：

```bash
hdc list targets
hdc shell "uname -a; getenforce"
```

若 `hdc list targets` 为空：

- 更换支持数据传输的 USB 线材并直连主板后置 USB 口。
- 重启宿主机守护进程：`hdc kill && hdc start && hdc list targets`。
- Linux 宿主机核查 `udev` 规则是否允许普通用户访问该设备的 USB VID/PID。

## 本地自签名与 `hdc` 侧载

标准 OpenHarmony 签名校验会拒绝未签名的 `.hap` / `.hsp` 包。调试自编译开源应用时：

1. 使用 OpenHarmony DevEco Studio 或命令行 `hap-sign-tool` 为测试设备 UDID 生成本地调试密钥库（`.p12`）、证书与调试 Profile（`.p7b`）。密钥库与口令保存在 Git 仓库之外。
2. 本地签名（口令通过交互输入或本地环境变量传入，切勿写进公开脚本或 Issue）：
   ```bash
   java -jar hap-sign-tool.jar sign-app \
     -keyAlias "your-debug-key" \
     -signAlg "SHA256withECDSA" \
     -mode "localSign" \
     -appCertFile "local-dev-cert.cer" \
     -profileFile "local-dev-profile.p7b" \
     -inFile "entry-default-unsigned.hap" \
     -keystoreFile "local-dev.p12" \
     -outFile "entry-default-signed.hap"
   ```
3. 执行 `hdc` 侧载安装：
   ```bash
   hdc install -r entry-default-signed.hap
   ```

常见安装报错：

- `error: failed to install bundle`：检查签名有效性、目标系统 API 版本兼容性以及 `/data` 剩余空间（`hdc shell df -h /data`）。
- `signature verification failed`：核对 `.p7b` Profile 中的包名、证书与测试设备 UDID 是否一致。
- `parse bundle failed`：检查 `module.json5` 字段并确认 `.hap` 传输完整未损坏。

## 诊断日志采集（`hilog`、`dmesg`、`faultlogger`）

复现故障后立刻只读采集日志并重定向到本地目录，避免终端回滚丢失：

```bash
mkdir -p ./paeonia-diag && cd ./paeonia-diag

# 基础系统与内核快照（只读）
hdc shell "uname -a; cat /proc/cmdline; getenforce; df -h" > sysinfo.txt

# 内核环形缓冲区（驱动探测、DRM/KMS、USB、SELinux AVC）
hdc shell "dmesg" > dmesg.txt

# OpenHarmony HiLog 流（复现后按 Ctrl+C 结束）
hdc hilog > hilog.txt

# 近期崩溃与看门狗转储列表（按需拉取相关文件）
hdc shell "ls -lt /data/log/faultlog/faultlogger/ | head -n 30" > faultlog_list.txt
# hdc file recv /data/log/faultlog/faultlogger/<crash-file-name> .
```

反馈偶发崩溃或显示异常时，请附带机型代号、内核版本（`uname -r`）、明确复现步骤、冷启/休眠唤醒场景，以及 `hilog.txt` 与 `dmesg.txt` 中的故障时间窗。

设备在拉起 `hdc` 之前卡死时，使用 [`PaeoniaOS/recovery`](/zh/tools/recovery) 中的 `rec_log_export`，或参考 [设备移植指南（Stage 0）](/zh/guide/porting-guide) 通过 `misc+0x1000` / USB ACM 通道采集早期日志。

## 提交前隐私脱敏检查单

将日志上传至 GitHub Issues、Discussions 或公开群聊前，逐项脱敏以下内容：

- [ ] 将真实 USB、fastboot 与 `ro.serialno` 序列号替换为 `<SERIAL>`。
- [ ] 清理蜂窝与硬件唯一标识（`IMEI`、`IMSI`、`ICCID`、`MEID`、`UDID`），替换为 `<IMEI>` / `<UDID>`。
- [ ] 删除 Wi-Fi SSID、PSK 密码、热点凭据及私有认证 Token。
- [ ] 将真实 MAC 地址替换为 `02:00:00:00:00:00`，非回环 IPv4/IPv6 地址替换为 `<IP>`。
- [ ] 去除宿主机用户名路径（`/home/<用户名>/`、`/Users/<用户名>/`）、电子邮箱与手机号。
- [ ] 绝不上传 `.p12`、`.pem`、`.key`、`.cer`、`ghp_*` 或调试 Profile 秘密信息。
- [ ] 清理 GPS 坐标、短信/通话/联系人记录以及含个人账号通知的截图。

公开仓卫生边界见 [开源合规与本地 BYOF 政策](/zh/legal/compliance)。
