---
title: "Ch.04：显示 VDI 与图形栈（开源 Mesa + ANGLE 主推与 Hybris 兜底）"
description: Stage 2B 规范：涵盖 DRM/KMS 原子 composer_vdi 与 buffer_vdi 四大硬件不变量、以 PaeoniaOS/mesa-ohos 开源 Mesa（PanVK/Turnip）+ ANGLE-on-Vulkan + AFBC 为主推图形栈、OpenCL 独立隔离及 hybris-bridge 双 TLS 兜底。
---

# Ch.04：显示 VDI 与图形栈（开源 Mesa + ANGLE 主推与 Hybris 兜底）

本章定义 Stage 2B 工程规范：以基于标准 Linux DRM/KMS 原子提交的 `composer_vdi` 与 DMA-BUF `buffer_vdi` 替换供体专有显示通道，并正式确立**开源图形栈 `Mesa (PanVK/Turnip) + ANGLE-on-Vulkan + AFBC` 为主推路径**，直接锚定已上线的 [`PaeoniaOS/mesa-ohos`][mesa-ohos]。仅在目标 GPU 尚无可用开源 Mesa 驱动时才启用 [`PaeoniaOS/core`][core-repo] 的 `hybris-bridge` 双 TLS 兜底，同时保持 OpenCL 计算栈独立隔离。

## 1. 元数据与阶段规格

::: info Stage 2B 规格声明
- **适用阶段**：`Stage 2B`（DRM/KMS 原子显示 VDI、开源 Mesa + ANGLE 主推图形栈与 `hybris-bridge` 兜底）。
- **适用对象**：全部需适配 DRM/KMS 送显与 GPU 硬件加速的类型 1 Android GKI 6.x 机型及类型 2 覆盖机型。
- **前置条件**：完成 [Ch.00](/zh/porting/recon-and-baseline) 至 [Ch.03](/zh/porting/storage-and-first-boot)，备妥 [`template-bsp`][tpl-bsp] `display-vdi-stub` 与 [`PaeoniaOS/mesa-ohos`][mesa-ohos]。
- **必交付产物**：原子 KMS `composer_vdi` 与 DMA-BUF `buffer_vdi`、通过校验的 `mesa-ohos` 交叉文件/补丁/ICD 部署（或有据可查的 `hybris-bridge` 兜底）、独立隔离的 OpenCL 边界及在线 `RenderService` `RSTree`。
- **客观验收命令**：`verify_mesa_ohos.py --root .`（`0` 错误）、`make -C common test`（`display-vdi-stub`）、`hdc shell hidumper -s 10 -a RSTree` 含正常 Surface、`/proc/<pid>/fd` 证实 `composer_host` 持有 `/dev/dri/card0`，且活跃硬件 ICD 核验非软件回退。
:::

## 2. 架构机理与双主题原理图

### DRM/KMS 原子 `composer_vdi` 与 `buffer_vdi` 四大底层不变量

供体自带显示 VDI 绑定原厂专有显示通道，不识别标准 Linux `/dev/dri/card0`。非原生硬件必须按 `template-bsp` 中 [`board_display_stub.h`][vdi-stub] 契约实现基于 Atomic KMS 的 `composer_vdi` 与基于 DMA-BUF/`gralloc` 语义的 `buffer_vdi`，并严守以下四大硬件不变量：

1. **`dpu_lastclose` 黑屏陷阱**：部分芯片显示驱动在 `/dev/dri/card0` 最后一个文件描述符关闭时触发 `lastclose` 强制关屏断电。诊断探针与服务重启衔接禁止随意反复开关 `card0`，必须维持稳定的文件描述符持有生命周期。
2. **`DRM_MASTER` 独占权与 `ACTIVE` CRTC 无 PRIMARY 平面**：同一时刻仅 `composer_host` 可持 `DRM_MASTER` 发起原子提交（`paeonia_vdi_acquire_master()`）。开启 `DRM_CLIENT_CAP_ATOMIC` 与 `DRM_CLIENT_CAP_UNIVERSAL_PLANES` 后可见平面列表会变化，VDI 必须立即重新枚举 Plane ID。处于 `ACTIVE` 状态的 CRTC 不保证已绑定 `PRIMARY` 平面，必须显式探测并绑定兼容 `PRIMARY` 平面后再提交。
3. **OLED 背光安全、LTPO/HGM、1Hz GRAM AOD 与外接 `DP-1`**：落实零亮度保护（`paeonia_vdi_set_brightness()`）、对接 LTPO/HGM 动态刷新率与 VSync 节拍、隔离硬件 1Hz GRAM AOD 状态切换，并在外接 `DP-1` 多屏输出时执行色域与旋转矩形裁剪守卫。
4. **VDI 错误记忆化与 `/proc/<pid>/fd` 真相核验**：禁止用粘滞静态标志永久缓存 `init()` 早期失败并吞掉 `GETCONNECTOR` 错误码，防止时序竞态被误判为硬件损坏。证实 `/dev/dri/card0` 的真实持有者必须检查持有进程的 `/proc/<pid>/fd` 与 `/proc/<pid>/stat`，不可依赖部分驱动不及时更新的 `dri/0/clients`。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch04-display-vdi-kms-pipeline-zh-light.svg" alt="DRM/KMS 显示 VDI 管线：RenderService 经 composer_vdi 与 buffer_vdi DMA-BUF 栅栏到 Atomic KMS 与 DPU 面板及四大不变量" class="vp-diagram-light" />
  <img src="/porting/ch04-display-vdi-kms-pipeline-zh-dark.svg" alt="DRM/KMS 显示 VDI 管线：RenderService 经 composer_vdi 与 buffer_vdi DMA-BUF 栅栏到 Atomic KMS 与 DPU 面板及四大不变量" class="vp-diagram-dark" />
</div>

### GPU 图形栈双路线选型：开源 Mesa + ANGLE 主推，Hybris 退居兜底

PaeoniaOS 明确确立**开源 `Mesa + ANGLE-on-Vulkan + AFBC` 图形栈**为全部受支持 GPU 的主推架构，源码与配方直指已上线的 [`PaeoniaOS/mesa-ohos`][mesa-ohos]（`MIT` + `BSD-3-Clause` + `GPL-2.0 WITH Linux-syscall-note`）：

- **主推路径（[`PaeoniaOS/mesa-ohos`][mesa-ohos]：Mesa + ANGLE-on-Vulkan + AFBC）**：
  - **渲染链路**：`RenderService` 与 OHOS 应用（EGL / OpenGL ES / Vulkan）-> `ANGLE`（`libEGL_angle.so` / `libGLESv2_angle.so`，内置原生 OHOS WSI、56 字节线格式与 64 字节 SDK `OHBufferHandle` 编组、可选 4K AFBC 头对齐 `afbc_header_align_B`、`'DJMD'` 失败关闭修饰符守卫及单 FD `fdConsumed` 同步栅栏所有权，详见 [`wsi-ohos/CONTRACT.md`][wsi-contract]）-> 开源 Mesa Vulkan ICD（Arm Mali/Immortalis 走 `PanVK`，高通 Adreno 走 `Turnip`，虚拟化走 `Venus`）-> 内核 DRM 或 `kbase` 驱动。
  - **主推依据**：彻底消除 Bionic `libGLES_mali.so` 跨 C 库 `TPIDR_EL0` 跳板（`NR-01`）与闭源驱动升级断链，支持透明源码级调试 AFBC、合成与着色器缺陷，并直接兑现路线 A 纯开源目标。
  - **OpenCL 计算栈独立隔离**：OpenCL 计算库必须保持在主图形渲染路径之外独立隔离，防止闭源计算组件耦合进 EGL/Vulkan/WSI 稳定性或污染许可边界。
- **兜底路径（[`PaeoniaOS/core`][core-repo] `hybris-bridge` 双 TLS 跳板）**：
  - **启用前提**：仅当目标 GPU 尚无可用开源 Mesa Vulkan/GLES 驱动时启用。
  - **工作原理（`NR-01`）**：ARM64 Bionic 闭源 GPU 驱动直接内联 `mrs xN, tpidr_el0` 并访问固定 Bionic TCB 偏移（`+0x18`/`+0x20`/`+0x28`），在 OHOS musl 线程直调必触发 `SIGSEGV`。[`hybris-bridge`][hybris-dir] 经 PAC/BTI 兼容的 `bti c` 跳板（`dijun_bionic_tcb_t`）在跨界调用前后安全切换与恢复 `TPIDR_EL0`（详见 [图形桥接与 Bionic Sidecar](/zh/reference/concepts/graphics-and-sidecar)）。

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch04-mesa-angle-vs-hybris-zh-light.svg" alt="开源主推路径（Mesa PanVK/Turnip + ANGLE-on-Vulkan + AFBC）与兜底路径（hybris-bridge 双 TLS 跳板）及 OpenCL 独立隔离对比图" class="vp-diagram-light" />
  <img src="/porting/ch04-mesa-angle-vs-hybris-zh-dark.svg" alt="开源主推路径（Mesa PanVK/Turnip + ANGLE-on-Vulkan + AFBC）与兜底路径（hybris-bridge 双 TLS 跳板）及 OpenCL 独立隔离对比图" class="vp-diagram-dark" />
</div>

## 3. 输入与输出契约

| 产物或节点 | 方向 | 精确路径或工具 | 契约约束 |
| :--- | :--- | :--- | :--- |
| 显示 VDI 桩契约 | 输入（仓库） | `common/display-vdi-stub/`（[模板][tpl-bsp]） | `DRM_MASTER` 与亮度保护 |
| DRM 主显示节点 | 运行时 | `/dev/dri/card0` | 查 `/proc/<pid>/fd` 核验 |
| OHOS WSI 契约 | 规范（仓库） | `wsi-ohos/CONTRACT.md`（[mesa][mesa-ohos]） | 56/64B 句柄、AFBC、栅栏 |
| 补丁序列清单 | 输入（仓库） | `panvk/patches/series` 与 `angle-*` | 离线演练通过、零绝对路径 |
| 交叉文件生成器 | 工具（宿主） | `scripts/render_cross_file.py` | 去硬编码 Meson `.ini` |
| Vulkan/EGL ICD | 输出（设备） | `icd/{panfrost,freedreno}_icd*.json` | 禁静默回退软件渲染 |
| 双 TLS 兜底桥 | 兜底（仓库） | `hybris-bridge/`（[core][core-repo]） | `bti c` `dijun_bionic_tcb_t` |

## 4. 可复现实施步骤

### 步骤 1：校验 `display-vdi-stub` 并在实机核验 `/dev/dri/card0` 归属

1. 在 `<vendor>-<soc>-bsp` 中运行 [`board_display_stub.h`][vdi-stub] 的宿主 C11 契约单测，随后按目标板卡接入 Atomic KMS 提交、Plane 重新枚举、OLED 零亮度保护与 `DP-1` 裁剪守卫。
2. 在设备端严格通过 `/proc/<pid>/fd` 与 `/proc/<pid>/stat` 核实 `card0` 持有进程（对 `dpu_lastclose` 敏感面板禁止临时开关 `card0`）：
   ```bash
   # 运行 template-bsp 的 display-vdi-stub 宿主 C11 单测
   make -C common CC=gcc AR=ar \
     CFLAGS="-std=c11 -O2 -g -Wall -Wextra -Werror -Wpedantic" test

   # 设备侧核查 /dev/dri/card0 真实持有进程（不盲信 dri/0/clients）
   hdc shell 'for p in /proc/[0-9]*; do ls -l "$p/fd" 2>/dev/null | grep -q /dev/dri/card0 && echo "$p $(cat $p/comm)"; done'
   ```

### 步骤 2：校验 `PaeoniaOS/mesa-ohos` 配方、补丁并生成交叉文件（主推路径）

在 [`PaeoniaOS/mesa-ohos`][mesa-ohos] 中运行离线门禁，演练校验 PanVK 与 ANGLE 补丁序列并渲染去硬编码的 Meson 交叉编译文件：

```bash
# 1. 运行仓库离线完整门禁（Schema / SPDX / ICD JSON / 配方 / 补丁）
python3 -O -B scripts/verify_mesa_ohos.py --root .

# 2. 演练校验 PanVK 与 ANGLE-on-PanVK 补丁序列（可加 --target-dir 执行 git apply --check）
python3 -O -B scripts/apply_patches.py --series panvk/patches/series --dry-run
python3 -O -B scripts/apply_patches.py --series panvk/angle-on-panvk/patches/series --dry-run

# 3. 生成参数化 Meson 交叉文件（严禁残留宿主机个人路径）
python3 -O -B scripts/render_cross_file.py \
  --template scripts/cross/aarch64-linux-ohos-ndk.ini \
  --set OHOS_NDK_ROOT=/opt/ohos-ndk \
  --set LLVM_BIN=/opt/ohos-ndk/llvm/bin \
  --set OHOS_SYSROOT=/opt/ohos-ndk/sysroot \
  --set MESA_SRC=/opt/src/mesa \
  --set BUILD_DIR=/opt/build/mesa \
  --set WORKSPACE_MAP_ROOT=/opt \
  --output /opt/build/cross-ohos.ini
```

将编译出的 `libEGL_angle.so`、`libGLESv2_angle.so`、Mesa Vulkan ICD 动态库及对应 `icd/*.json` 通过 [Ch.03](/zh/porting/storage-and-first-boot) 的 `MS_BIND` 内环热部署验收，并确保 OpenCL 计算库保持独立隔离。

### 步骤 3：仅在无开源驱动时启用 `hybris-bridge` 兜底

若目标 GPU 尚无任何可用开源 Mesa Vulkan/GLES 驱动，则经 [`dijun_gpu_router.h`][gpu-router] 与 `hybris-bridge`（`dijun_bionic_tcb_t` 双 TLS 跳板）挂载位于仓外 `$PAEONIA_WORK_DIR` 的本地供体 GPU 驱动（`NR-01`、`NR-09`），并在板级配置中写明开源驱动阻塞原因。

## 5. 客观验收与反伪通过标准

执行宿主契约门禁与设备侧渲染实证检查：

```bash
# 1. 宿主侧离线门禁（mesa-ohos + template-bsp display-vdi-stub）
python3 -O -B scripts/verify_mesa_ohos.py --root .
make -C common test

# 2. 设备侧 RenderService 渲染树、帧率与硬件 ICD 来源核验
hdc shell hidumper -s 10 -a RSTree
hdc shell hidumper -s 10 -a fps
hdc shell 'cat /proc/$(pidof render_service)/maps | grep -E "vulkan|panfrost|freedreno|angle|llvmpipe|swiftshader"'
```

Stage 2B 通过必须同时满足四项客观判据：

1. `verify_mesa_ohos.py --root .` 与 `make -C common test` 退出码均为 `0` 且 `0` 失败。
2. `hdc shell hidumper -s 10 -a RSTree` 输出完整活跃 `SurfaceNode` / `SurfaceDrawable` 树，且屏幕正常亮屏送显无黑屏卡滞。
3. `/proc/<pid>/fd` 证实 `composer_host` 持续稳定持有 `/dev/dri/card0`，无 `dpu_lastclose` 断电复位。
4. `render_service` 进程映射与图形一致性用例证实当前加载的是预期开源硬件 ICD（`PanVK`/`Turnip` + `ANGLE` + AFBC，或登记的兜底驱动）且帧率稳定，严禁静默回退至 `SwiftShader` 或 `llvmpipe`。

::: warning 严禁视为 Stage 2B 通过的伪验证情形
- 仅通过宿主离线 `verify_mesa_ohos.py` 或 `display-vdi-stub` 单测、缺少实机 `RSTree` 与硬件渲染实证的，不得视作 Stage 2B 通过（`NR-08`）。
- 仅凭屏幕点亮、未核查实际加载 ICD 而由软件渲染器（`SwiftShader` 或 `llvmpipe`）兜底出图的，不得视作 GPU 硬件加速完成。
- 仅读取 `dri/0/clients` 而未核查 `/proc/<pid>/fd` 的，不得作为 `DRM_MASTER` 持有证明。
:::

## 6. 高频故障与负结果映射

| 故障现象 | 日志或命令特征 | 根因定位 | 恢复与处理 |
| :--- | :--- | :--- | :--- |
| GPU 初始化即 `SIGSEGV` | `mrs xN, tpidr_el0` 崩溃 | 未解耦 Bionic 驱动直连 musl | 切 [mesa-ohos][mesa-ohos] 或 [`NR-01`][nr] |
| 探针退出后黑屏 | 诊断工具退出瞬间断电 | 末个 `card0` FD 触发 `lastclose` | 由 `composer_host` 稳持 FD |
| 原子提交报 `-EINVAL` | `drmModeAtomicCommit` 失败 | 开启 `ATOMIC` 后未重枚举 Plane | 重枚举并显式绑定 PRIMARY |
| 显示长期假性报错 | 竞态恢复后仍持续失败 | 静态标志缓存吞掉 `GETCONNECTOR` | 取消错误记忆化并打出 errno |
| Mesa 补丁或交叉失败 | 绝对路径或补丁应用报错 | 残留本机路径或序列漂移 | 用 `render_cross_file.py` 演练 |

## 7. 跨芯片差异与开源合规边界

### 跨芯片平台 Stage 2B 显示与 GPU 适配差异

| 芯片平台 | 主推开源 GPU 轨 | 显示 VDI 与硬件要点 |
| :--- | :--- | :--- |
| XRING O1（Mali/Imm.） | `PanVK` + `ANGLE` + 4K AFBC | `kbase` UAPI、`dpu_lastclose`、1Hz AOD、`DP-1` |
| 高通 Snapdragon | `Turnip` / `Freedreno` + `ANGLE` | DRM `msm` / `kgsl` 桥接、高通 Plane 拓扑 |
| 联发科 Dimensity/TV | `PanVK` / `Panfrost` + `ANGLE` | MTK DRM 原子提交与 LTPO/HGM 刷新率接口 |
| 华为麒麟 HiSilicon | 原生 HMOS 或最小 KMS | 核对内核一致后优先复用原生显示与图形路径 |

### 合规边界与下一章

- **多许可与零闭源边界（`NR-02`、`NR-09`）**：[`PaeoniaOS/mesa-ohos`][mesa-ohos] 仅托管纯文本 UTF-8 配方、补丁与 ICD JSON（`MIT` + `BSD-3-Clause` + `GPL-2.0 WITH Linux-syscall-note`）；`<vendor>-<soc>-bsp` 与 [`PaeoniaOS/core`][core-repo] 严守 `Apache-2.0`；OpenCL 计算保持独立隔离；公开仓库 0 字节闭源二进制。
- **下一章**：继续推进 Stage 3（`Ch.05` 规划路由 `/zh/porting/sidecar-and-hals`，将于后续站点上线），或先行查阅已上线的 [Ch.06：用户态 `.para` 与供体配置适配](/zh/porting/userspace-params) 及 [图形桥接与 Bionic Sidecar](/zh/reference/concepts/graphics-and-sidecar)。

[mesa-ohos]: https://github.com/PaeoniaOS/mesa-ohos
[wsi-contract]: https://github.com/PaeoniaOS/mesa-ohos/blob/main/wsi-ohos/CONTRACT.md
[core-repo]: https://github.com/PaeoniaOS/core
[hybris-dir]: https://github.com/PaeoniaOS/core/tree/main/hybris-bridge
[gpu-router]: https://github.com/PaeoniaOS/core/blob/main/hybris-bridge/include/dijun_gpu_router.h
[tpl-bsp]: https://github.com/PaeoniaOS-Devices/template-bsp
[vdi-stub]: https://github.com/PaeoniaOS-Devices/template-bsp/blob/main/common/display-vdi-stub/board_display_stub.h
[nr]: /zh/reference/negative-results
