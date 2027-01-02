---
title: 用户态 .para 参数与供体配置适配
description: 跨机型 HarmonyOS 7.0 用户态 .para 加载优先级、设备身份与系统设置、屏幕几何换算、非原生 GPU 后端停用、供体特性开关裁剪与 ueventd 跨分区约束规范。
---

# 用户态 `.para` 参数与供体配置适配

本页定义内核引导完成并移交第二阶段 `init` 后，HarmonyOS 7.0 用户态 `.para` 参数与供体配置的跨机型适配规范。覆盖范围包括 `.para` 跨分区加载优先级、设备身份与系统设置、屏幕几何换算、非原生 GPU 渲染后端停用、供体特性开关裁剪，以及 `ueventd` 与跨分区配置冲突。文中各键位行为与约束均基于实机启动日志与系统字节码分析确认，每节末尾附对应设备端校验命令。底层内核驱动与子系统 HAL 绑定见 [跨机型子系统移植入口](/zh/porting/subsystems)。

## 1. `.para` 加载机制与先写优先（错误码 `107`）

### 分区加载顺序与 `LOAD_PARAM_ONLY_ADD` 行为

与 Android `build.prop` 常见的后加载覆盖语义不同，HarmonyOS 第二阶段 `init` 在加载用户态参数文件时以**先写入优先**为主导机制。将覆写项放入 `/vendor/etc/param/` 或以 `zz_*.para` 命名，可能被先加载的分区或文件抢占，导致参数保持原值且不触发启动中止。

第二阶段启动期间，`init` 调用 `InitLoadParamFiles()` 按固定分区顺序加载参数：

1. `/system/etc/param/ohos_const/*.para`（`LOAD_PARAM_NORMAL`，最高优先级并锁定核心只读常量）
2. `/sys_prod/variant/...`（`LOAD_PARAM_ONLY_ADD`）
3. `/chip_prod/etc/param/*.para`（`LOAD_PARAM_ONLY_ADD`）
4. `/sys_prod/etc/param/*.para`（`LOAD_PARAM_ONLY_ADD`）
5. `/chipset/etc/param/*.para`（`/chipset` 软链指向 `/vendor`，`LOAD_PARAM_ONLY_ADD`）
6. `/system/etc/param/*.para`（最低优先级兜底默认值）

<div class="paeonia-diagram-wrap">
  <img src="/porting/userspace-para-priority-zh-light.svg" alt=".para 跨分区加载优先级、LC_ALL=C 字节序与 parameter_contexts 权限门禁" class="vp-diagram-light" />
  <img src="/porting/userspace-para-priority-zh-dark.svg" alt=".para 跨分区加载优先级、LC_ALL=C 字节序与 parameter_contexts 权限门禁" class="vp-diagram-dark" />
</div>

两项核心加载约束如下：

- **`LOAD_PARAM_ONLY_ADD` 遵循先写优先**：键一旦由靠前的分区或文件写入参数工作区，后续同名键写入将返回 `PARAM_CODE_READ_ONLY`（错误码 `107`）并被静默跳过。
- **同目录严格按 `LC_ALL=C` ASCII 字节序加载**：在 `/sys_prod/etc/param/` 下，加载顺序依次为 `00_*.para` -> `about_device_*.para` -> `hw_defaults.para` -> `zz_*.para`。写入 `zz_*.para` 的同名键会被排在前面的 `hw_defaults.para` 抢占；若需覆写供体默认值，应将定义提升至更高优先级分区，或在同目录使用 `00_*.para`、`about_device_*.para` 等靠前文件名。

### 变体目录回落（`const.cust.devmodel`）

当启动早期未显式设置 `const.cust.devmodel` 时，`baselayer.cfg` 中的 `${const.cust.devmodel:-factory}` 展开并回落至 `hw_oem/factory`。跨机型移植通常建议保持回落至 `factory`，以隔离供体固件中针对特定区域、运营商或卫星通信的变体配置。若 `const.cust.devmodel` 未指向对应子目录，修改供体特定机型 `variant/` 目录下的 `.para` 文件不会生效。

### 自定义前缀与 `parameter_contexts` 访问控制

新增自定义前缀参数（例如 `ro.boot.hwproductname`）时，`init` 可在启动阶段将其写入参数内存，但若未配置权限映射，应用进程或 Shell 执行 `param get` 会返回 `errNum=106` 或触发 SELinux AVC 拒绝。须在 `parameter_contexts` 中将该前缀映射为公共可读安全上下文：

```text
# 将自定义产品名参数映射至公共可读上下文
ro.boot.hwproductname    u:object_r:devinfo_public_param:s0
```

### 验证命令

```bash
# 1. 检查是否存在被高优先级分区抢占的参数（PARAM error:107）
dmesg | grep "PARAM error:107"

# 2. 确认当前变体回落值及自定义前缀键可读状态
param get const.cust.devmodel
param get ro.boot.hwproductname
```

## 2. 设备身份、「关于本机」与第三方硬件检测

### 「设置 -> 关于本机」处理器信息读取机制

内核全部 CPU 核心正常上线且 `/proc/cpuinfo` 输出完整时，**设置 -> 关于本机**仍可能不显示处理器条目。对 `Settings.hap` 字节码的分析表明，系统设置界面**不读取 `/proc/cpuinfo` 或 `sysfs`**，其显示逻辑完全由 `.para` 属性控制：

- **显隐控制**：`AboutDeviceUtils.isShowProcessor()` 与设置搜索索引 `SearchCheckUtil.isShowProcessorSearch()` 仅读取 `const.settings.processor_info_show`。该键缺省值为 `"false"`，须显式设为 `"true"` 才渲染处理器条目与搜索结果。
- **显示文案**：`AboutDeviceUtils.getDeviceCPU()` 仅读取 `const.settings.processor_info_display`。若需按 `@ohos.deviceInfo.chipType` 区分多种芯片型号，可额外配置 `const.settings.processor_info_display_bychiptype`，格式为 `chipType1:名称1;chipType2:名称2`。

<div class="paeonia-diagram-wrap">
  <img src="/porting/userspace-device-info-paths-zh-light.svg" alt="设置关于本机与第三方硬件信息应用双路径取数对比" class="vp-diagram-light" />
  <img src="/porting/userspace-device-info-paths-zh-dark.svg" alt="设置关于本机与第三方硬件信息应用双路径取数对比" class="vp-diagram-dark" />
</div>

### 设备身份覆写与占位值清理

核查 `/system/etc/param/ohos.para` 中是否存在残留的 `default`、`bootloader` 或 `firstapiversion=1` 占位值，随后在优先加载的 `.para` 文件（如 `00_about_device.para` 或 `about_device_<代号>.para`）中声明完整设备身份属性：

```ini
# 设备身份与「设置 -> 关于本机」处理器条目
const.product.manufacturer=<厂商>
const.product.brand=<品牌>
const.product.name=<对外机型名>
const.product.model=<设备型号>
const.software.model=<设备型号>
const.build.product=<代号>
const.product.hardwareversion=<SoC 型号>
const.product.hardwareprofile=phone
const.product.bootloader.version=<SoC-BL 版本标识>
const.product.firstapiversion=26
const.chip.name=<SoC 型号>
ro.boot.hwproductname=<代号>

# 控制「关于本机」处理器条目显示与名称
const.settings.processor_info_show=true
const.settings.processor_info_display=<SoC 型号>
```

::: warning 隐私约束与参考模板说明
- **禁止在 `.para` 中静态硬编码硬件序列号**：`ohos.boot.sn` 须在早期启动阶段从内核 `/proc/bootconfig` 或内核命令行动态透传。
- 公开配置参考见 [`about_device_dijun.para`][dijun-para]（位于 `PaeoniaOS-Devices/xiaomi-xring-o1-bsp`）。该文件默认上游供体已启用 `const.settings.processor_info_show=true`；在其他供体或硬件平台复用时，须显式补齐该键值。
:::

### 第三方硬件信息应用（实时频率与 SoC 识别）

第三方硬件信息应用采用独立的内核与属性读取路径：

- **型号与平台识别**：综合读取 `/proc/cpuinfo`、`/sys/devices/soc0/` 及上述设备身份 `.para` 属性。
- **实时核频与负载**：直接读取 `/sys/devices/system/cpu/cpu*/cpufreq/{scaling_cur_freq,cpuinfo_min_freq,cpuinfo_max_freq}` 与 `/proc/stat`。

若「关于本机」正常显示处理器名称，但第三方应用显示的实时频率为空或 `0 MHz`，按以下两步排查：

1. 确认内核 `cpufreq` 驱动已注册 `policy*` 节点。
2. 在 SELinux Enforcing 模式下检查 `dmesg`，确认 `normal_hap` 域读取 `sysfs` 频率节点时未触发 AVC 拒绝。

### 验证命令

```bash
# 核对「关于本机」处理器显隐与显示名称参数
param get const.settings.processor_info_show
param get const.settings.processor_info_display

# 核对内核实时核频节点及 SELinux 拒绝日志
cat /sys/devices/system/cpu/cpufreq/policy*/scaling_cur_freq
dmesg | grep -E "avc:.*(cpufreq|normal_hap)"
```

## 3. 屏幕几何、圆角、挖孔、旋转与音量条对齐

### 物理像素 `px` 至虚拟像素 `vp` 的换算

SystemUI 与窗口管理中的圆角半径及物理按键偏移参数均采用**虚拟像素（`vp`）**作为单位，而非面板原始物理像素（`px`）。直接填入物理像素值会导致圆角裁切异常、状态栏内缩或侧边音量条超出可视边界。

按显示密度倍率 `vpr = dpi / 160` 执行换算：

```text
vp = 物理像素 px / (dpi / 160)
```

以 `1440p` 面板、`640 dpi`（`vpr = 4.0`）、物理圆角半径 `140 px` 为例：

```text
1440p / 640 dpi -> 140 px / 4.0 = 35 vp
```

据此将 `const.product.device_radius` 与 `const.product.real_device_radius` 均设为 `35`。侧边音量条垂直对齐参数 `const.systemui.volume_key_top_padding`（由 `volumepanelcomponent.hsp` 读取）同样采用 `vp` 单位，须按目标机型的物理音量键距屏幕顶部的像素距离换算，否则音量弹窗会相对实体按键上下偏移。

<div class="paeonia-diagram-wrap">
  <img src="/porting/userspace-display-geometry-zh-light.svg" alt="屏幕几何 dpi 与 vp 换算、挖孔路径、圆角与侧边音量条对齐示意" class="vp-diagram-light" />
  <img src="/porting/userspace-display-geometry-zh-dark.svg" alt="屏幕几何 dpi 与 vp 换算、挖孔路径、圆角与侧边音量条对齐示意" class="vp-diagram-dark" />
</div>

### `display_manager_config.xml` 与 `.para` 协同配置

编辑 `/sys_prod/etc/window/resources/display_manager_config.xml`，按目标面板物理参数逐项对齐：

- `<dpi>`：与 `vpr` 计算一致的屏幕 DPI。
- `<defaultDisplayCutoutPath>`：前置摄像头挖孔或刘海区域的 SVG 轮廓路径。
- `<curvedScreenBoundary>`：直屏设备设为 `0 0 0 0`。
- `<isWaterfallAreaCompressionEnableWhenHorizontal>`：直屏设备设为 `false`。

同步配置对应的 `.para` 参数：

```ini
persist.systemui.hole_count=1
const.window.screen_shape=0
const.window.is_waterfall_display=false
const.product.device_radius=35
const.product.real_device_radius=35
const.systemui.volume_key_top_padding=<按本机换算的 vp 值>

# 值类型约束：须为数字字符串 "1"，填入布尔值 "true" 无效
const.window.device.compatible_landscape=1

# 保持启用：直屏设备亦须置 1（控制 SceneBoard 过渡动画曲线）
const.sceneboard.curve=1
```

配置本节参数时须遵守以下三项约束：

- **跨形态旋转参数互补性**：平板与手机跨形态移植时，`display_manager_config.xml` 中的 `rotationOffset` 与 `hw_defaults.para` 中的 `phyrotation.offset` 呈互补关系。同时叠加配置两者会导致显示方向偏转 90 度。
- **`compatible_landscape` 值类型约束**：`const.window.device.compatible_landscape` 仅识别数字字符串 `"1"`，而非 `"true"`；写入布尔字符串将导致横屏兼容配置静默失效。
- **禁止关闭 `const.sceneboard.curve=1`**：该参数控制 SceneBoard 过渡动画曲线（`@ohos.curves`），并非曲面屏硬件开关。直屏设备须保持为 `1`；直屏与曲屏属性应通过 `curvedScreenBoundary`、`const.window.screen_shape=0` 与 `const.window.is_waterfall_display=false` 区分。

### 验证命令

```bash
param get const.product.device_radius
param get const.systemui.volume_key_top_padding
param get const.window.device.compatible_landscape
param get const.sceneboard.curve
```

## 4. 非原生 GPU 渲染后端停用与外接扩展显示边界

### 停用专有 GPU 渲染与模糊加速管线

供体镜像默认启用针对特定原厂 GPU 设计的渲染后端与硬件模糊管线（Maleoon、HPAE、HVE、HPS 及硬件圆角合成层 RCD）。在非原生 GPU 平台（包括开源 Mesa 驱动 `PanVK`/`Turnip`/`Freedreno`/`Zink`，或通用 Mali/Adreno 驱动）上保留上述开关，会导致黑屏、花屏或 `render_service` 持续输出错误日志。

在高优先级 `.para` 文件中显式停用以下专有后端与模糊管线：

```ini
# 停用专有 GPU 渲染后端（非原生 GPU / Mesa 平台必选）
persist.ddgr.maleoon.backend.enable=0
persist.ddgr.maleoon.backend.allProduct=0

# 停用硬件专有模糊与离线合成加速管线
debug.graphic.hpae.blur.enabled=0
persist.sys.graphic.hve.blur.enabled=0
persist.sys.graphic.HpsBlurEnable=0
persist.sys.graphic.hpsEffectEnabled=0
rosen.graphic.hpae.blur.aae.enabled=0
rosen.hpaeoffline.enabled=0

# 合成器无硬件圆角合成层时停用 RCD
persist.rosen.screenroundcornerrcd.enabled=0
```

### 外接扩展显示（DP Alt）与单屏模式锁定

::: danger 手机供体镜像禁止启用 `const.window.support_window_pcmode_switch=true`
手机端供体镜像不包含二合一桌面模式切换库（`libscb_mode_change_napi.z.so`）。将 `const.window.support_window_pcmode_switch` 设为 `true` 会导致 SceneBoard 进入残缺的桌面模式状态，表现为锁屏时钟左偏、息屏显示（AOD）逆时针旋转 90 度、PIN 锁屏键盘底部被裁切，并触发持续的模式切换错误日志。
:::

目标硬件支持 USB-C DP Alt 外接显示时，应在手机镜像中锁定默认单屏形态，仅启用外接扩展显示开关：

```ini
# 锁定手机默认单屏形态，防止进入残缺二合一模式
const.window.support_window_pcmode_switch=false
persist.sceneboard.ispcmode=false
const.multiwindow.freezoom.enable=false
const.desktop.is_support_scale_with_dpi=false

# 仅启用手机外接扩展显示
persist.display.expand.enabled=1
const.settings.support_expand=true
```

### 验证命令

```bash
param get | grep -E "maleoon|hpae|hve|HpsBlur|hpsEffect|screenroundcornerrcd|pcmode|expand"
```

## 5. 供体硬件特性开关裁剪与契约约束

### 按目标硬件裁剪供体特性开关

保留目标机型不存在的供体硬件特性开关，会在系统设置中暴露无效入口，并引发对应守护进程持续轮询缺失的设备节点。应按目标板级实际硬件关闭无对应外设的功能开关：

```ini
# 无手写笔硬件
const.hiwrite.enable_stylus_settings=false

# 无眼动注视调光传感器
const.display.support_attention_display_brightness=false
const.display.attention_display_brightness_default_enable=false

# 无 2 亿像素相机模组
const.camera.high_res_200m=false
const.photo.editor.high_res_200m.enable=false

# 无星闪硬件
const.nearlink.enable=false

# 无对应专用 NPU 加速运行时（保留原厂 "deivce" 拼写）
const.ai.nnrt_deivce=none

# 无硬件 CodeProtect v2 解密环境时关闭
const.codeProtect2_0.support=false
persist.code_protect.version=0
```

注意 `persist.code_protect.version=0` 具有持久化特性：`persist.*` 参数写入后会持久化保存至 `/data`。在保留既有 `/data` 分区覆盖刷机或增量升级时，仅修改只读镜像中的 `.para` 无法覆盖已落盘的旧值，须配合 `init` 触发器（如 `on post-fs-data`）执行幂等复位。

### 原厂错拼二进制契约键（禁止更正拼写）

以下三个参数键名在系统原生 `.so` 动态库或 HAP 字节码中以拼写错误形式硬编码。**禁止修改其拼写**；更正键名会导致二进制消费端匹配失败（命中率为 `0`），使对应的启用或停用配置全部失效：

- **`cosnt.bluetooth.hd_call.enable`**：`libbt_bluetooth.z.so` 实际查询键前缀为 `cosnt.`。
- **`const.ai.nnrt_deivce`**：系统 HAP 与 AI 服务实际查询字段为 `deivce`。
- **`const.multimedia.audio.support_hadware_audio_haptic_sync`**：`libaudio_haptic.z.so` 实际查询字段为 `hadware`。

### 兼容性锚点保护约束

以下参数直接参与应用生态与安全框架的运行时校验。除非已明确确认全部下游消费方与校验影响，否则禁止为统一命名而擅自修改：

| 参数键 | 保留原因 |
| :--- | :--- |
| `const.security.device_security_level` | 参与设备安全等级与鉴权链路判定 |
| `const.app_eco.hmos_intf_hash` | 参与应用生态与接口哈希校验 |
| 基础兼容版本锚点 | 修改易导致框架兼容性校验失败 |

### 验证命令

```bash
param get const.ai.nnrt_deivce
param get cosnt.bluetooth.hd_call.enable
param get persist.code_protect.version
```

## 6. 调试通道、`ueventd` 权限与跨分区冲突

以下四类跨分区配置冲突不直接属于单一内核驱动或 HAL 故障，但在分区叠加时具有较强隐蔽性：

| 故障现象 | 根因定位 | 恢复与处理 |
| :--- | :--- | :--- |
| `hdc list targets` 为空 | 变体设置 `user_hdc.disable=true` | 阶段 1-2 覆写为 `false` |
| 第三方应用图片加载失败 | `/vendor` 将 `/dev/ashmem` 设 `0664` | 恢复权限为 `0666 0 0` |
| `/vendor` 参数覆写无效 | `/sys_prod` 同名键抢占（`107`） | 移至更高优先级分区或前缀 |
| 存储空间统计翻倍 | 标准 F2FS 缺 `main_blkaddr` | 见 [Builder 工具链][t-bld] |

### 1. User 变体禁用 USB HDC

使用 `user` 构建变体引导至桌面后，若主机端执行 `hdc list targets` 无设备输出，应优先核查 `/system/variant/{phone,tablet}/{base,china}/etc/param/hw_defaults.para`。供体 `user` 变体通常包含以下限制：

```ini
const.usb.port.user_hdc.disable=true
```

在 Stage 1-2 调试阶段，须通过更高优先级 `.para` 将该键覆写为 `false`，避免系统禁用 USB 调试通道。

### 2. `ueventd` 跨分区覆盖导致 `/dev/ashmem` 权限回退

与 `.para` 的先写优先规则相反，`ueventd.config` 在跨分区加载时遵循**后加载覆盖先加载**语义。若 `/vendor/etc/ueventd.config` 将 `/dev/ashmem` 权限定义为带特定属组的 `0664`，将覆盖 `/system/etc/ueventd.config` 中原有的 `0666 0 0` 配置。

该冲突不会阻断系统启动，系统内置应用多可正常运行，但第三方应用会持续输出 `PixelMap: set ashmem name failed`，导致图片与头像资源大面积加载失败。排查时应执行 `ls -l /dev/ashmem`，确认节点权限保持 `crw-rw-rw-`（`0666`）。

### 3. `/sys_prod` 遮蔽 `/vendor` 参数示例（蓝牙 A2DP 卸载）

结合第 1 节的加载优先级机制，跨分区静默遮蔽的典型案例如下：`/sys_prod/etc/param/hw_defaults.para` 已声明 `const.bluetooth.a2dp_offload.supported=true`。若仅在 `/vendor/etc/param/` 中将其改写为 `false`，由于 `/sys_prod` 先于 `/vendor` 加载，内核日志仅记录 `PARAM error:107`，蓝牙协议栈运行时读取到的值仍为 `true`。当 `/vendor` 下的 `.para` 修改未生效时，应优先检索 `/sys_prod/etc/param/` 与 `/chip_prod/etc/param/` 是否存在同名键定义。

### 4. 标准 Linux F2FS 存储空间统计异常

标准上游 Linux F2FS 内核不提供 HarmonyOS `storage_daemon` 依赖的 `/sys/fs/hmfs/userdata/main_blkaddr` sysfs 节点，可能导致守护进程报错或系统设置将已用存储容量统计为实际值的两倍。完整内核与用户态修复设计及回归测试见 [Builder 工具链与 fs-tools][t-bld] 及 [`STORAGE-2X-DESIGN.zh-CN.md`][storage-2x]。

### 验证命令

```bash
# 1. 检查 USB HDC 是否被 user 变体禁用
param get const.usb.port.user_hdc.disable

# 2. 确认 /dev/ashmem 权限为 crw-rw-rw-（0666），而非 0664
ls -l /dev/ashmem

# 3. 排查跨分区抢占与 F2FS HMFS 节点状态
dmesg | grep "PARAM error:107"
ls -l /sys/fs/hmfs/userdata/main_blkaddr
```

- **下一章**：继续阅读 [Ch.07：SELinux 首启 Enforcing 与安全合规闭环](/zh/porting/selinux-and-security)，为新增板级 `.para` 补齐 `parameter_contexts` 并锁定 Day-0 `Enforcing=1`。

[dijun-para]: https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp/blob/main/common/peripherals/battery-hdi/configs/about_device_dijun.para
[t-bld]: /zh/tools/builder
[storage-2x]: https://github.com/PaeoniaOS/builder/blob/main/fs-tools/STORAGE-2X-DESIGN.zh-CN.md
