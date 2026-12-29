# 芯片级纯开源 K / U / F 替代三轨体系

**路线 B（本地 BYOF）** 通过只读复用已解锁设备自带的固件分区跑通硬件；同时，PaeoniaOS 按职责与开源协议拆分 **K 轨（内核）**、**U 轨（用户态驱动）** 与 **F 轨（固件工具与安全校验）**，将闭源内核模块、用户态 HAL 和明文固件工具逐层替换为跨操作系统中立的开源实现。

以小米玄戒 `XRING O1`（`dijun` / `violin`）为参考平台，`@Hi-Jiajun` 在 6 座公开伴生仓（K/U/F 三轨、设备树、`mt6639-wifi7-dijun` 与 `OmniSU`）交付对应源码，仓内不含原厂二进制并按协议分仓隔离。

## 三轨结构与仓库边界

| 轨道 / 层级 | 公开仓库 | 开源许可证 | 覆盖范围与边界 |
| :--- | :--- | :--- | :--- |
| K 轨（内核模块） | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | 跨 OS 中立的 Linux 6.18 纯源码驱动、15 份附 SHA-256 溯源的同源分支找回模块（已剔除超大原厂 UFS 固件数组）、零 KMI 漂移 `6.18.32-4k` 与 `6.18.67-4k` LTS 补丁栈，以及四层离线门禁（四模内存安全，含 `dp_link_status_618`、`r8r8_lane_e`、`wave_h1b_hw_native` 宿主测试，原生 KUnit、`_Static_assert` ABI 断言与 4 核 SMP QEMU）。 |
| U 轨（用户态驱动） | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `Apache-2.0 OR MIT`（`modem-gpl2/` 独立 `GPL-2.0-only`） | 跨 OS 用户态驱动与守护进程（`open-batterysecret`、`vpu-stateless`、`npu-nnrt`、`npu-timvx-aot`、`camera-cdi`）及仅通过 IPC/Socket 交互的独立进程目录 `modem-gpl2/`（`OpenMIPC`、`OpenThinMD`、`OpenSpeechCCCI`、`xring-wfc-xcap-ctl`）；零原厂 `.so`，原厂 HMAC/种子密钥为 0 字节。 |
| F 轨（开源固件工具） | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | 纯源码底层固件安全校验器、线格式解析器与协处理器覆盖框架（`F-1` `cirrus-csdsp`、`F-2` `vdsp-xrp`、`F-3` `isp-overlay`）。零原厂固件二进制、零 DSP 指令转储，对 Tier 4-5 签名/加密固件不做逆向修改。 |
| 基础设备树（`DT`） | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only`（工具 `MIT`） | 纯文本 Linux 设备树（`base.dts` + 8 份 `dtbo/*.dts`）、`dt-bindings/xring/`、KMI `.symvers` 与 5 条分支的唯一归口仓（K 轨仓不重复存放设备树）。 |
| PaeoniaOS 消费端 | [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp)、[`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel)、[`PaeoniaOS/ohos-kernel-drivers`](https://github.com/PaeoniaOS/ohos-kernel-drivers) | `Apache-2.0`（`bsp`）/ `GPL-2.0-only`（`kernel`、`ohos-kernel-drivers`） | 经 OpenHarmony VDI/HDI 与 Sidecar IPC 消费中立 `K/U/F` 组件（`common/npu-bridge/`、`common/vpu-bridge/`、`common/audio-bt-dac/`、`common/camera-daemon/`，开源 NPU 后端对应 U 轨 [`npu-nnrt/`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers/tree/main/npu-nnrt) 与 [`npu-timvx-aot/`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers/tree/main/npu-timvx-aot)），并配合公共鸿蒙内核驱动（`accesstokenid`、`ashmem`、`ion-compat`、多 LTS Kconfig）与系统内核叠加层。 |

::: tip 无线芯片研究伴生仓（`Hi-Jiajun/mt6639-wifi7-dijun`）
面向 `dijun`、`violin` 和 `jinghu` 的 `MT6639` Wi-Fi 7 / 6GHz `320MHz` EHT 热点与 LE Audio 研究代码独立放在 [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun)（`GPL-3.0`），避免 `PaeoniaOS-Devices/xiaomi-xring-o1-bsp` 与 `core` 混入强著佐权协议，用户态经独立 HAL 边界调用。
:::

## K 轨：纯源码内核驱动与四层 KUnit / ABI 离线门禁

`Hi-Jiajun/xiaomi-xring-o1-kernel-modules` 将芯片 C 驱动与系统用户态、设备树分离维护：

- 设备树统一留在 `Hi-Jiajun/xiaomi-dijun-devicetree`；K 轨只保留 `xring-modules/`、`xiaomi-modules/`、`graphics/dpu_hw/`、`platform/O1/`、`xring-uapi/` C 源码驱动与 15 份 SHA-256 核验同源找回模块。
- 零 KMI 漂移的 `6.18.32-4k` 与 `6.18.67-4k` LTS 补丁栈包含 BBML2/BBML3 硅片勘误白名单、`rodata=noalias` 块映射、容器 KABI 兼容栈、`O1_Xhee2KVM`、纯内存 `rust_binder.ko`、`CONFIG_SND_VERBOSE_PROCFS` 以及 `mt6639-r2/` 共存/网络命名空间/卸载修复。
- 离线门禁分四层（`L1-L3` + KUnit）：
  - L1 宿主机套件覆盖 Normal、`ASan+UBSan+LSan`、`TSan` 与 `-D_FORTIFY_SOURCE=3`，配套原生 Linux KUnit（`tests/kunit/xring_o1_kunit_suite.c`）。
  - L2 通过 `_Static_assert` 核验结构体布局，并配合 `PaeoniaOS/gki-sdk`（`gki-abi-gate`、`gki-kcfi-ko-gate`）拦截 ABI 漂移。
  - L3 执行黄金协议向量回放、4 核 SMP QEMU `6.18.32-4k` 压测，以及面向 Linux 7.x 的 `scripts/audit_k7_readiness.py` 检查。

## U 轨：跨 OS 用户态驱动与 `modem-gpl2/` 进程隔离

`Hi-Jiajun/xiaomi-xring-o1-user-drivers` 同时面向主线 Linux（`glibc` / `musl`）与 OpenHarmony / HarmonyOS（`aarch64-linux-ohos` musl PIE），零原厂密钥字节、零闭源库：

| 子目录模块 | 开源协议 | 设计与安全边界 |
| :--- | :--- | :--- |
| `open-batterysecret/`（`U-1`） | `Apache-2.0` | 纯 C11 事件驱动快充认证与 USB-PD PPS 守护（`NETLINK_KOBJECT_UEVENT` + `poll(-1)` 零轮询，零原厂 HMAC 密钥入仓）。 |
| `vpu-stateless/`（`U-3a/U-3b`） | `Apache-2.0 OR MIT` | `libxring_vpu_vcmd` 与 `xring-vpu-vcmd-ctl`：VCMD v1.5.0 编解码器、双层 `vc9000d_pp0` 32 寄存器编码、`VC8000E` BT.709/BT.2020 VUI、定点 HRD/VBV 码控（`xring_vpu_rc`）及 Fail-Closed `hw_build_id` 毒化拦截。 |
| `npu-nnrt/`（`U-3b`） | `Apache-2.0 OR MIT` | VIP9000 NanoQI MP6（`10 MiB` VIP-SRAM、`252 KiB` OCM）`hpc` LP64 UAPI、Fail-Closed `VPMN` 校验/合成器（`XCRC` 防篡改）、零拷贝 DMA-BUF 队列与空闲下电，以及鸿蒙 `NNRT HDI v2.1` C 适配（`203+9` 算子）。 |
| `npu-timvx-aot/`（`U-3b`） | `Apache-2.0 OR MIT` | 双 ABI 零 `ioctl` 离线 AOT 编译沙箱（外层 musl 启动器集成 `Landlock LSM` + 97 指令叠加 `seccomp-BPF` + 原子 `.sha256` sidecar 包裹内层 Bionic `xring-timvx-aotc`）与 C++14 TIM-VX 适配（`ImportDmaBufTensor()`）。 |
| `camera-cdi/`（`U-4b`） | `Apache-2.0 OR MIT` | 独立 `libxrisp_cdi` / `xrisp-raw-ctl` RAW10/14-bit 探索工具（`TOPIC_PPM` RPC），不替换日用原厂拍照链路。 |
| `modem-gpl2/`（`U-4a/U-4c`） | `GPL-2.0-only` | 进程级 IPC 隔离：独立可执行的 `OpenMIPC`、`OpenThinMD`、`OpenSpeechCCCI` 与 `xring-wfc-xcap-ctl`，仅通过 Unix Socket / IPC 通信；`Apache-2.0` 目标代码不得包含其头文件或与其链接。 |

全部 `Apache-2.0` 与 `GPL-2.0-only` 目标强制通过双遍确定性构建（`Clean R1 == R2`）、`TEXTREL=0`、`FULL RELRO`、`BIND_NOW`、`BTI+PAC`、`fchmod=0`、`chmod=0` 及 `scripts/check_repo_hygiene.py` 头文件防泄漏检查。

## F 轨：零原厂二进制的开源固件工具（`F-1` / `F-2` / `F-3`）

`Hi-Jiajun/xiaomi-xring-o1-firmware`（`Apache-2.0 OR MIT`）仓内不存放任何原厂二进制，包括无签名的 Tier 1/3 明文固件、DSP 指令数组与调音/LUT 数组。设备保留只读原厂固件，F 轨提供 fail-closed 校验器与安全覆盖层生成器：

- `F-1`（`cirrus-csdsp/`）：纯 C11 零 `libm` 的 `libxring_csdsp` 和 `xring-csdsp-ctl`，解析 `WMFW` v1/v2/v3 与 `WMDR` v1/v2 线格式；内置 fail-closed 限制，包括 `VBST <= 64%`（`<= 7040 mV`）升压上限、`<= 0.0 dB` 主增益与 EQ 上限、扬声器热保护/RMS/直流阻抗窗口，以及 `CS40L26A` LRA 振幅、占空比、F0 谐振频窗与直流偏移检查。
- `F-2`（`vdsp-xrp/`）：`libxring_vdsp_xrp`、`xring-vdsp-ctl` 与独立插件模板（`op_id >= 0x80000000` 避开原厂命名空间），支持 8x8 Tile `64x64x64` Square 3D LUT / `.cube` 互转；执行 ELF32/ELF64 `W^X`/MMIO/IOVA 禁区拦截（封锁 `0xE9000000..0xE9FFFFFF` 及原厂 SRAM/SROM/COMM/MDR/DTS 保留区）、`"XVDP"` CRC-32 清单、`[0.0, 1.0]` 有限值 LUT 校验，以及 16 字节 VirtIO-RPMSG 与 `"XRPM"` 64 槽滑动窗口防重放封装。
- `F-3`（`isp-overlay/`）：`libxring_isp_ovl` 和 `xring-isp-ovl-ctl`，生成带 CRC-32 + SHA-256 校验的 `"XISO"` v1（`384 B`）叠加包与 `V1_7::SetColorCube` `786,432 B` RGB24 查找表；校验有限光学参数边界、3x3 CCM 行和 `[0.25, 2.00]` 与行列式 `[0.10, 4.00]`、单调 `[0, 1]` 1D 色调曲线、RFC 3629 UTF-8 水印过滤（拦截 C0/C1/BiDi 字符），并附带隔离 Cortex-R82 `ELFCLASS64` / `248 B` `.resource_table` 静态审计器（`< 0x85C00000` `rproc-boot-da`、`W^X`、拦截 `XRING_CONT`）。
- Tier 4-5 带签名或加密的平台固件（`XRING_CONT`、加密 MiTEE `.ta`、生产态 `npu.img`、T800 基带、MT6639 无线、UWB、NFC 与触控固件）在设备端保持只读、不作修改。

## 宿主机离线验证命令

请在同一公共父目录下用子 Shell `(cd ...)` 分别运行，避免仓库嵌套克隆。

### 宿主机快测（无需外部 OHOS SDK）

```bash
# K 轨：软链接核验、卫生/DCO 门禁与 CI 离线模式（--l1-only：L1 宿主安全/单元测试 + L2 静态断言 + L3 离线黄金回放，无需内核源码树）
git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules.git
(cd xiaomi-xring-o1-kernel-modules && python3 -B scripts/run_l1_l2_l3_gates.py --l1-only --out-dir .build_tmp/gate-out)

# U 轨：仓库卫生检查与宿主机快测（无需外部 OHOS SDK）
git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers.git
(cd xiaomi-xring-o1-user-drivers && python3 scripts/check_repo_hygiene.py --root . && make host test-obs test-npu test-timvx-aot)

# F 轨：卫生自测与宿主机单元测试（无需外部 OHOS SDK）
git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware.git
(cd xiaomi-xring-o1-firmware && make hygiene-selftest && make host test)
```

### 完整跨架构 `make verify`（需本地 OHOS sysroot 与 LLVM builtins）

完整 `make verify` 会额外交叉编译并审计 `aarch64-linux-ohos` musl PIE 产物，需先配置本地 OpenHarmony sysroot 与 LLVM builtins：

```bash
# U 轨：open-batterysecret 的 6 模式宿主 L1 验证及 L2/L3 验证
(cd xiaomi-xring-o1-user-drivers && make verify)

# F 轨：F-1 + F-2 + F-3 完整跨架构 L1-L3 安全校验与确定性 Fuzz 门禁
(cd xiaomi-xring-o1-firmware && make verify)
```
