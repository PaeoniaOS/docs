# 设备移植指南（Stage 0 至 Stage 4）

面向现代 ARM64 A/B 动态分区（`super`）设备以及非 A/B 笔记本/单板机移植 **OpenHarmony / HarmonyOS** 的分阶段工程手册，阶段定义与 [`DEVICE-GUIDELINES.zh-CN.md`](https://github.com/PaeoniaOS/.github/blob/main/DEVICE-GUIDELINES.zh-CN.md) 一致。

::: info 前置条件
- 动手改写镜像前先规划 `super` 逻辑分区与物理启动分区，见 [存储布局与 `super` 分区编排](/zh/guide/storage-and-partitions)。
- 进入用户态前确认 `persist`、`modem_*`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2`（若存在）已启用 `ro,norecovery` 只读挂载保护。
- OLED 屏幕在无人值守息屏测试时确保 `BRI=0` 并关闭面板供电；长时间自动化回归建议开启温控限流或 `80%` 旁路供电（若硬件支持）。
:::

## 工作区初始化与 `2+2` 仓库分层

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/porting-2plus2-zh-light.svg" alt="PaeoniaOS 2+2 移植架构与工作区同步流程" class="vp-diagram-light" />
  <img src="/diagrams/porting-2plus2-zh-dark.svg" alt="PaeoniaOS 2+2 移植架构与工作区同步流程" class="vp-diagram-dark" />
</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/porting-2plus2-zh-light.svg" target="_blank" rel="noopener">查看浅色原图 SVG</a> | <a href="/diagrams/porting-2plus2-zh-dark.svg" target="_blank" rel="noopener">查看深色原图 SVG</a></p>

从 [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) 拉取单机工作区（或用 Google `repo` 同步全部公开仓）：

```bash
git clone https://github.com/PaeoniaOS/PaeoniaOS.git && cd PaeoniaOS
./paeonia init --device <vendor>/<codename> --dry-run
```

```bash
repo init -u https://github.com/PaeoniaOS/PaeoniaOS.git -b main -m manifests/default.xml
repo sync -j$(nproc)
```

`PaeoniaOS-Devices` 按 `2+2` 分层组织当前 9 个芯片系、13 台确认在研机型（与 `PaeoniaOS`、`PaeoniaOS-Devices`、`Hi-Jiajun` 共 22 座活跃公开仓配套）：芯片级共享 `<vendor>-<soc>-bsp`（`Apache-2.0`）与 `<vendor>-<soc>-kernel`（`GPL-2.0-only`），单机配套 `<brand>-<codename>-overlay`（`Apache-2.0`）与永久私有的 `<brand>-<codename>-firmware`。高通机型（`SM8850`、`SM8550`、`SM8250`、`SDM660`）另共享 `PaeoniaOS-Devices/qualcomm-common`。

## Stage 0：早期调试与第一阶段 PID1

<StageBadge type="stage-0" />

量产手机通常不外露 UART 焊盘。Stage 0 在启动用户态前先打通崩溃可回溯日志通道并确认回退路径。

1. 在 Git 仓库外的本地目录离线备份当前槽位的 `boot`、`init_boot`、`vendor_boot`、`dtbo` 与 `vbmeta`。
2. 基于 `PaeoniaOS/core/early-bringup` 定制带仪表的 `init_boot`：
   - 将早期 `/dev/kmsg` 与 PID1 检查点写入 `misc+0x1000` 持久化环形日志区；即使发生硬重启或看门狗复位，切回原厂系统或 fastboot 仍能读出最后检查点。
   - 在 PID1 早期通过 USB 复合通道监控（`usb-udc-guard`）拉起 ConfigFS `USB ACM`（`/dev/ttyACM0`，可与 `hdc` 共存），无需拆机焊线即可实时看日志。
   - 带网口或实体串口的笔记本/单板机（如华为擎云 L420x）直接使用网口 SSH/SCP 或 UART 作为 Stage 0/1 调试通道。

::: warning 自建第一阶段 PID1 常见 3 个坑
1. `/dev` 权限受 `umask` 变成 `0700`：早期 `mkdir("/dev")` 后必须显式 `chmod 0755 /dev`（及 `/dev/unix/socket`），否则非 root 的 OpenHarmony 服务连 Unix Socket 会静默报 `EACCES`。
2. 看门狗驱动加载被 `EEXIST` 打断：加载原厂 `.ko` 依赖闭包时，遇到 `EEXIST`（已内建或已加载）须视为非致命继续往下加载，确保硬件看门狗驱动按时就位，避免固定时长后硬复位。
3. 与 Android `first_stage_init` 重复挂载冲突：不要保留 AOSP 对已挂载 `/dev`、`/proc`、`/sys` 的 `CHECKCALL(mount(...))`，遇到 `EBUSY` 会直接致命退出。
:::

Stage 0 验收判据：稳定捕获内核与 PID1 早期日志，且确认可正常回退原厂系统。

## Stage 1：基础启动（GKI 6.x ABI 对齐与两级 `switch_root`）

<StageBadge type="stage-1" />

1. 用 `PaeoniaOS/gki-sdk` 校验 GKI 6.x 内核与原厂 `.ko` 兼容性。Linux 6.6 / 6.18 GKI 强制校验 `EXTENDED_MODVERSIONS` 符号 CRC、`KCFI`、`.gnu.linkonce.this_module` 精确尺寸且零 ARM64 GOT（`311/312`）重定位。每次刷写内核或树外 `.ko` 前先跑主机端离线门禁（完整参数见 [GKI 6.x 内核验证工具包](/zh/tools/gki-sdk)）：
   ```bash
   # 校验 vendor_boot / vendor_dlkm 全部 .ko 与自编内核符号 CRC 零漂移
   gki-abi-gate --our-symvers out/vmlinux.symvers --moddir vendor_boot=work/vendor_boot_mods --moddir vendor_dlkm=work/vendor_dlkm_mods

   # 校验树外 .ko 零 ARM64 GOT（311/312）重定位且 this_module 尺寸一致
   gki-kcfi-ko-gate --dir out/kmod --expect-this-module-size 0x680

   # 对比原厂 Image 与自编 vmlinux 的 BTF 结构体布局和函数原型
   gki-btf-diff --a work/Image.stock --b out/vmlinux
   ```
2. 直接从 [`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) 集成共享 OHOS 内核驱动（`accesstokenid`、`ashmem`、`ion-compat`）与 `5.10`/`6.6`/`6.12`/`6.18` Kconfig 片段，不在各芯片仓重复维护分叉副本。
3. 打通 OpenHarmony 两级启动链：
   - 第一阶段（`init_early` / `stage1-init`）挂载 `/proc`、`/sys`、`/dev`，解析 `super` LP 元数据创建 `dm-linear` 块设备，按 `gki-module-inventory` 拓扑顺序加载早期 `.ko` 闭包，将 OpenHarmony 根文件系统挂载到 `/usr` 并处理 `fstab.required`。
   - 执行 `switch_root /usr /bin/init --second-stage` 切入 OpenHarmony Musl 用户态，挂载 `/system`、`/vendor`、`/sys_prod`、`/chip_prod` 与 `/data`，拉起 `samgr`、`hilogd`、`hdf_devmgr` 与 `hdcd`。
   - 审查 `init.cfg` 与 `fstab`，防止遗留恢复或清理触发器误删、卸载 `system` 或 `userdata`。

Stage 1 验收判据：USB `hdc shell`（或以太网 `hdc`）稳定登录、`hilog` 可读、GKI ABI 门禁通过、关键基带与校准分区确认 `ro,norecovery`。

## Stage 2：图形送显（DRM/KMS VDI、输入与开源 Mesa）

<StageBadge type="stage-2" />

1. 基于标准 Linux **DRM/KMS Atomic Modesetting**（`/dev/dri/card0`）实现 `composer_vdi`，完成 Connector、CRTC 与 DPU 平面枚举、图层映射以及 `vsync` / `present_fence` 同步；基于 **`DMA-BUF` Heaps**（`/dev/dma_heap/system` 或芯片 heap）实现 `buffer_vdi`，处理步长对齐、像素格式映射（`RGBA8888`、`RGBX8888`、`NV12`、`P010`）和跨进程 FD 权限。
2. 先借助 [`PaeoniaOS/mesa-ohos`](https://github.com/PaeoniaOS/mesa-ohos)（`wsi-ohos/` 与 Vulkan ICD 模板）用开源 Mesa 跑通渲染，避开闭源 GPU 驱动排错变量：
   - Arm Mali / Immortalis：Mesa `PanVK` / `Panfrost`。
   - 高通 Adreno：Mesa `Turnip`（Vulkan）+ `Zink` 或 `Freedreno`（`FD5xx`）。
   - Imagination PowerVR（如 Apple A9）：实验性 Mesa `pvr` + `Zink`。
   - x86_64 / PC / VirtIO：Mesa `RADV`、`ANV`、`Iris`、`Venus` 或软件 `llvmpipe`。
3. 检查 `/dev/input/event*` 上报的 `ABS_MT_POSITION_{X,Y}` 坐标范围（或笔记本键鼠事件），配置物理 DPI 并对接 `multimodalinput`。真机参考：`xiaomi/jinghu`（小米平板 7 Ultra）已在 Slot-A 离电点亮 `3200x2136@120Hz` SceneBoard 桌面与 `120Hz` Goodix GT7997F THP 触控，`hdcd` 正常在线。
4. 调试单个 VDI 动态库或守护进程时，使用 `MS_BIND` 热挂载调试工具（[`hotbind_test_harness.sh`](/zh/guide/hotbind-iteration)）直接热替换，验证通过后再合入 `super`。

Stage 2 验收判据：原生 DRM/KMS 正常送显、触控或键鼠输入准确、基础网络连通、开源 Mesa 或软件渲染稳定运行。

## Stage 3：硬件适配（隔离 Sidecar、双 TLS GPU 与机型清单）

<StageBadge type="stage-3" />

1. 通过隔离态 `Bionic Sidecar`（`PaeoniaOS/core/sidecar-runtime`）承载原厂 Android 库，不把 Bionic 动态库混入 OpenHarmony Musl 根目录。独立命名空间内只读挂载 `/vendor`（`MS_RDONLY`）并保持基带/校准分区 `ro,norecovery`，经 `SOCK_SEQPACKET` Unix 套接字、`SO_PEERCRED` 鉴权与 `SCM_RIGHTS` 零拷贝 `DMA-BUF` 传递桥接硬件：
   - VPU 硬编解码（`AVC`/`HEVC`/`VP9`/`AV1`）对接 OpenHarmony Codec HDI。
   - 多摄 ISP 守护进程、帧/元数据通道与 NPU RPC 桥接。
   - 音频路由（扬声器/听筒/蓝牙/USB DAC）与 `HRil` 调制解调器适配层。
   - 每个子系统隔离在独立 IPC/VDI 边界后，后续有开源驱动时可逐项替换。
2. 本地存在闭源 GPU 驱动库时通过 `PaeoniaOS/core/hybris-bridge` 加载。ARM64 闭源 GPU 驱动会内联 `mrs xN, tpidr_el0` 按 Bionic TCB 偏移读写 TLS；`hybris-bridge` 通过 GPU 跨 ABI 桥接层（`TPIDR_EL0` 双 TLS 切换，静态 ARM64 `bti c` 入口置于 `.text` + `.data.rel.ro`，零 `TEXTREL`，兼容 PAC/BTI）在入口切至配对 Bionic TCB、返回时恢复 Musl `TPIDR_EL0`，无闭源 GPU 库时自动回退至 Stage 2 开源 Mesa。
3. 在 `PaeoniaOS/devices` 编写 `devices/<vendor>/<codename>/`（`device.yaml`、`capabilities.json`、`tier0-preload.txt` 与双语 README），对照 [设备清单规范](/zh/devices/manifest-schema) 执行离线校验：
   ```bash
   paeonia-builder validate-device devices/xiaomi/dijun/device.yaml
   paeonia-builder byof-plan --device devices/xiaomi/dijun/device.yaml --dry-run
   ```
   同芯片机型共享 `PaeoniaOS-Devices/<vendor>-<soc>-{bsp,kernel}`（高通芯片另共享 `qualcomm-common`），通过 `profiles/<vendor>/<codename>/` 或 `<brand>-<codename>-overlay` 与独立 `dtbo_target` 区分板级差异；例如 `xiaomi/jinghu`、`xiaomi/violin` 共享 `xiaomi-xring-o1-{bsp,kernel}`，`huawei/bky-w20n`（华为 MatePad Air 2024 柔光版）共享 `hisilicon-charlotte-{bsp,kernel}`。

Stage 3 验收判据：核心硬件子系统可用、`device.yaml` 通过 Schema 校验，且公开毕业前导出零二进制干净 Git 历史并通过公开 CI。

## Stage 4：日常可用收口（`SELinux Enforcing` 与低功耗）

<StageBadge type="stage-4" />

1. 所有增量 `.cil` 策略保持 `neverallow == 0`。Stage 3 在 `Permissive`（`Enforcing=0`）下收齐并消解 AVC 拒绝项、核对 `/data` 安全上下文，随后切入 Day-0 `Enforcing=1`（`t=0.0s` 起强控，已在小米 15S Pro `dijun` 实机验证冷启运行时可行动 AVC 为 0）。
2. 将自定义守护进程轮询改为 `epoll` / `netlink` / `uevent` 事件驱动，息屏时对后台容器执行 `cgroup.freeze`，将深睡（`mem` 或 `s2idle`）后台守护 CPU 占比压至 `< 1%`。
3. 在统一 16 核单档 EROFS 配置下通过 `PaeoniaOS/builder/fs-tools` 保留 `>= 64 KiB` 热代码免压（无空洞填充），并完成多轮冷启与子系统回归验证。

Stage 4 验收判据：`getenforce == Enforcing`、`neverallow == 0`、深睡待机功耗达标且连续冷启回归通过。
