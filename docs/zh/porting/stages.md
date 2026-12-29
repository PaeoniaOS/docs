---
title: Stage 0 至 Stage 4 移植流程
description: 跨机型可复用的五阶段开荒实操手册，覆盖 Stage 0 早期日志、GKI ABI 校验、DRM/KMS 送显、Sidecar 硬件适配与 SELinux Enforcing 收口。
---

# Stage 0 至 Stage 4 移植流程

修改镜像前，先完成 [存储布局与 `super` 分区](/zh/guide/storage-and-partitions) 规划，确认基带与校准分区（`persist`、`modem_*`、`nvram`、`nvdata`、`nvcfg`、`protect1`、`protect2`）启用 `ro,norecovery` 只读保护。OLED 设备无人值守测试期间须确保 `BRI=0`。

## Stage 0：早期日志与可回退通道

1. **在 Git 目录之外离线备份原厂启动分区**（`boot`、`init_boot`、`vendor_boot`、`dtbo`、`vbmeta`）。
2. **打通崩溃可回溯日志**：
   - 无外露 UART 焊盘的手机/平板：使用 `PaeoniaOS/core/early-bringup` 定制 `init_boot`，向 `misc+0x1000` 写入检查点，并由 `usb-udc-guard` 拉起 ConfigFS `USB ACM`（`/dev/ttyACM0`）与 `hdc`。
   - 带网口或实体串口的笔记本/单板机：直接使用网口 SSH/SCP 或串口控制台。
3. **避开第一阶段 PID1 三个高频坑**：
   - `switch_root` 前显式 `chmod 0755 /dev`，防止非 root 服务连 Socket 报 `EACCES`。
   - 加载早期 `.ko` 闭包时遇 `EEXIST` 按非致命处理，保证硬件看门狗按时加载。
   - 删除与自定义 PID1 冲突的 AOSP `CHECKCALL(mount(...))`，避免 `EBUSY` 退出。
- **验收门禁**：稳定捕获内核与 PID1 早期日志，且确认可正常回退原厂系统。

## Stage 1：基础启动与 GKI ABI 对齐

1. **刷机前离线核验 GKI 6.x 内核 ABI**（工作目录：已激活安装 `PaeoniaOS/gki-sdk` 的 Python `venv`；先设置环境变量 `OUT_DIR` 与 `WORK_DIR` 指向本地构建目录和提取的原厂模块目录）：

```bash
gki-abi-gate --our-symvers "$OUT_DIR/vmlinux.symvers" \
  --moddir vendor_boot="$WORK_DIR/vendor_boot_mods" \
  --moddir vendor_dlkm="$WORK_DIR/vendor_dlkm_mods"
gki-kcfi-ko-gate --dir "$OUT_DIR/kmod" --expect-this-module-size 0x680
gki-btf-diff --a "$WORK_DIR/Image.stock" --b "$OUT_DIR/vmlinux"
```

- **预期结果**：三条命令均返回 `0`，零符号 CRC 漂移且零 ARM64 GOT（`311`/`312`）重定位。
2. **打通两阶段 `switch_root`**：
   - 第一阶段 PID1 解析 `super` LP 元数据创建 `dm-linear` 块设备，按拓扑顺序加载早期 `.ko` 闭包，将 OpenHarmony 根文件系统挂载至 `/usr`，应用 `fstab.required` 后执行 `switch_root /usr /bin/init --second-stage`。
   - 审查 `init.cfg` 与 `fstab`，清理会误删或卸载 `system`/`userdata` 的原厂触发器。
- **验收门禁**：`hdc shell` 或 SSH 稳定登录、`hilog` 可读、关键基带校准分区确认 `ro,norecovery`。

## Stage 2：图形送显、输入与开源 Mesa

1. 基于标准 Linux DRM/KMS 原子送显（`/dev/dri/card0`）实现 `composer_vdi`，基于 `DMA-BUF` Heaps（`/dev/dma_heap/system`）实现 `buffer_vdi`。
2. 优先用开源 Mesa（或软件 `llvmpipe`）跑通渲染：Mali/Immortalis 用 `PanVK`/`Panfrost`，Adreno 用 `Turnip`/`Freedreno`，PowerVR 用 `pvr` + `Zink`，x86_64/VirtIO 用 `RADV`/`ANV`/`Venus`。注：`PaeoniaOS/mesa-ohos` 当前为 RFC 目录骨架，配方合入前直接基于上游 Mesa 构建。
3. 核对 `/dev/input/event*` 坐标范围与物理 DPI，对接 `multimodalinput`。
4. 调试单个 VDI 库时使用 [MS_BIND 热挂载调试](/zh/guide/hotbind-iteration) 替代反复重打 `super`。
- **验收门禁**：原生 DRM/KMS 正常送显、触控或键鼠输入准确、基础网络连通、开源 Mesa 或 CPU 渲染稳定。

## Stage 3：硬件适配与机型清单

1. 通过 `PaeoniaOS/core/sidecar-runtime` 将非 GPU 原厂 Bionic HAL（VPU、NPU、ISP、音频、RIL）隔离在独立命名空间，保持 `/vendor` 为 `MS_RDONLY`，经 `SOCK_SEQPACKET` + `SO_PEERCRED` + `SCM_RIGHTS` 传递 `DMA-BUF`。
2. 路线 B 存在本地原厂 GPU 库时启用 `PaeoniaOS/core/hybris-bridge`（`TPIDR_EL0` 双 TLS 桥接，零 `TEXTREL`、`bti c`），保留 Stage 2 开源 Mesa 作为自动回退。
3. 按 [设备清单规范](/zh/porting/manifest-schema) 在 `PaeoniaOS/devices` 编写 `devices/<vendor>/<codename>/` 并离线校验（工作目录：`PaeoniaOS/devices`，已安装 `builder` 至 `venv`）：

```bash
paeonia-builder validate-device "devices/$VENDOR/$CODENAME/device.yaml"
paeonia-builder byof-plan --device "devices/$VENDOR/$CODENAME/device.yaml" --dry-run
```

- **预期结果**：输出 `VALIDATE_DEVICE=PASS` 与 `BYOF_PLAN=READY`（纯离线规划输出）。
- **验收门禁**：核心外设可用、清单通过 Schema 校验、公开导出零闭源二进制。

## Stage 4：SELinux 强控与低功耗收口

1. Stage 0-3 在 `Permissive` 下收齐 AVC 拒绝并确保每条增量 `.cil` 保持 `neverallow == 0`；核对 `/data` 安全上下文后切入 Day-0 `SELinux Enforcing=1`。
2. 将平台守护进程改为 `epoll`/`netlink`/`uevent` 事件驱动（零轮询），息屏时用 `cgroup.freeze` 冻结空闲容器，深睡后台 CPU 压至 `< 1%`。
3. 跑通 16 核 EROFS 双遍一致校验（`R1 == R2`）与连续冷启回归。
- **验收门禁**：`getenforce == Enforcing`、`neverallow == 0`、深睡 CPU `< 1%`、连续冷启通过。

## 故障隔离速查

| 故障现象 | 首要排查点 | 恢复动作 |
| :--- | :--- | :--- |
| `switch_root` 前卡死 | `misc+0x1000` / USB ACM 日志 | 核对 `dm-linear` 映射与 `fstab` |
| 固定时长硬重启 | 早期 `.ko` 加载日志 | 遇 `EEXIST` 继续，确保加载看门狗 |
| 非 root 服务 `EACCES` | `ls -ld /dev` | 在 PID1 强制 `chmod 0755 /dev` |
| `.ko` 加载被拒 | `gki-abi-gate` 与 `gki-kcfi-ko-gate` | 对齐 KMI CRC 并清零 GOT 重定位 |
| Musl 调 GPU 崩溃 | 崩溃栈 / `hilog` | 切回 Mesa 或启用 `hybris-bridge` |

**下一步**：按 [设备清单规范](/zh/porting/manifest-schema) 登记机型，或查阅 [子系统移植入口](/zh/porting/subsystems)。
