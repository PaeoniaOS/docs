# 芯片级纯开源 K / U / F 替代三轨体系

虽然 **方式 B（本地 BYOF）** 允许设备持有人在本地只读复用自有已解锁设备的固件分区快速跑通硬件，但 PaeoniaOS 的长期芯片工程体系同步推进「**将内核模块、用户态驱动与底层明文固件工具逐层替换为界面清晰、跨操作系统中立的纯开源实现**」，按职责与开源协议严格拆分为 **K 轨（内核）**、**U 轨（用户态驱动）** 与 **F 轨（固件工具与安全校验）**。

以 **小米玄戒 `XRING O1`（`dijun` / `violin`）** 为旗舰参考平台，维护者 `@Hi-Jiajun` 通过独立公开的 `v0.1.0` / `v0.2.0` 伴生仓库交付完整三轨基础设施，仓内绝对零原厂闭源二进制并守住严格的许可证物理边界。

## 1. 三轨替代架构与五仓分层边界

| 轨道 / 层级 | 公开仓库 | 开源许可证 | 覆盖范围与清晰物理边界 |
| :--- | :--- | :--- | :--- |
| **K 轨（内核模块）** | [`Hi-Jiajun/xiaomi-xring-o1-kernel-modules`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules) | `GPL-2.0-only` | 跨操作系统中立的 Linux 6.18 纯源码驱动骨架、15 份附完整 SHA-256 溯源的同源分支找回模块（已剔除超大原厂 UFS 固件数组）、零 KMI 漂移 `6.18.32-4k` 与 `6.18.67-4k` LTS 补丁栈与四层离线门禁（四模内存安全，含 `dp_link_status_618`、`r8r8_lane_e`、`wave_h1b_hw_native` 三组宿主测试，原生 KUnit、`_Static_assert` ABI 断言与 4 核 SMP QEMU）。 |
| **U 轨（用户态驱动）** | [`Hi-Jiajun/xiaomi-xring-o1-user-drivers`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers) | `Apache-2.0` / `Apache-2.0 OR MIT`（`modem-gpl2/` 独立 `GPL-2.0-only`） | 跨 OS 中立用户态驱动与守护进程（`open-batterysecret`、`vpu-stateless`、`npu-nnrt`、`npu-timvx-aot`、`camera-cdi`）及严格仅通过 IPC/Socket 交互的独立进程目录 `modem-gpl2/`（`OpenMIPC`、`OpenThinMD`、`OpenSpeechCCCI`、`xring-wfc-xcap-ctl`）；仓内零原厂 `.so` 且原厂 HMAC/种子密钥为 0 字节。 |
| **F 轨（开源固件工具）** | [`Hi-Jiajun/xiaomi-xring-o1-firmware`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware) | `Apache-2.0 OR MIT` | 纯源码底层固件安全校验器、线缆格式解析器与协处理器覆盖框架（`F-1` `cirrus-csdsp`、`F-2` `vdsp-xrp`、`F-3` `isp-overlay`）。**绝对零原厂固件二进制**、零 DSP 指令转储，并对 Tier 4-5 带签名/加密固件执行零算力物理隔离。 |
| **基础设备树（`DT`）** | [`Hi-Jiajun/xiaomi-dijun-devicetree`](https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree) | `GPL-2.0-only`（工具 `MIT`） | 纯文本 Linux 设备树（`base.dts` + 8 份 `dtbo/*.dts`）、`dt-bindings/xring/`、KMI `.symvers` 与 5 条版本分支的唯一归口仓库（K 轨仓库绝不重复拷贝设备树）。 |
| **PaeoniaOS 芯片消费端** | [`PaeoniaOS-Devices/xiaomi-xring-o1-bsp`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-bsp) 与 [`xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | `Apache-2.0`（`bsp`）/ `GPL-2.0-only`（`kernel`） | 经由 OpenHarmony VDI/HDI 与 Sidecar IPC 契约消费中立的 `K/U/F` 成果（如 `common/npu-bridge/`、`common/vpu-bridge/`、`common/audio-bt-dac/`、`common/camera-daemon/`，开源 NPU 后端对应 U 轨 [`npu-nnrt/`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers/tree/main/npu-nnrt) 与 [`npu-timvx-aot/`](https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers/tree/main/npu-timvx-aot)），并承担鸿蒙专属内核叠加层与配置。 |

::: tip 无线芯片研究伴生仓（`Hi-Jiajun/mt6639-wifi7-dijun`）
覆盖 `dijun`、`violin` 与 `jinghu` 的 `MT6639` Wi-Fi 7 / 6GHz `320MHz` EHT 热点与 LE Audio 无线研究源码独立归口于 [`Hi-Jiajun/mt6639-wifi7-dijun`](https://github.com/Hi-Jiajun/mt6639-wifi7-dijun)（`GPL-3.0`），确保 `PaeoniaOS-Devices/xiaomi-xring-o1-bsp` 与 `core` 保持纯 `Apache-2.0` 协议纯净，仅通过清晰用户态 HAL 边界对接。
:::

## 2. K 轨：纯源码内核驱动与四层 KUnit / ABI 离线门禁

`Hi-Jiajun/xiaomi-xring-o1-kernel-modules` 将纯源码芯片内核驱动与特定操作系统用户态及设备树清晰拆离：

- **零设备树重复**：设备树统一留在 `Hi-Jiajun/xiaomi-dijun-devicetree`；K 轨专注 `xring-modules/`、`xiaomi-modules/`、`graphics/dpu_hw/`、`platform/O1/`、`xring-uapi/` C 源码驱动与 15 份 SHA-256 核验同源找回模块。
- **零 KMI 漂移 `6.18.32-4k` 与 `6.18.67-4k` LTS 补丁栈**：涵盖 BBML2/BBML3 硅片勘误白名单、`rodata=noalias` 块映射、容器 KABI 兼容栈、`O1_Xhee2KVM`、纯内存 `rust_binder.ko`、`CONFIG_SND_VERBOSE_PROCFS` 与 `mt6639-r2/` 网络命名空间与卸载补丁。
- **四层纯离线验证（`L1-L3` + KUnit）**：
  - **L1 宿主机并发与内存安全**：覆盖 Normal、`ASan+UBSan+LSan`、`TSan` 与 `-D_FORTIFY_SOURCE=3`，并附原生 Linux KUnit 测试套件（`tests/kunit/xring_o1_kunit_suite.c`）。
  - **L2 编译期 ABI 断言**：`_Static_assert` 结构体布局检查，搭配 `PaeoniaOS/gki-sdk`（`gki-abi-gate`、`gki-kcfi-ko-gate`）联合拦截内核接口漂移。
  - **L3 黄金向量与 SMP QEMU 压测**：支持黄金协议向量回放、4 核 SMP QEMU `6.18.32-4k` 压测，以及面向 Linux 7.x 演进的 `scripts/audit_k7_readiness.py` 就绪度审计。

## 3. U 轨：跨 OS 中立用户态驱动与 `modem-gpl2/` 进程隔离

`Hi-Jiajun/xiaomi-xring-o1-user-drivers` 同时面向主线 Linux（`glibc` / `musl`）与 OpenHarmony / HarmonyOS（`aarch64-linux-ohos` musl PIE），坚持**零原厂密钥字节与零闭源库**：

| 子目录模块 | 开源协议 | 技术架构与安全隔离边界 |
| :--- | :--- | :--- |
| **`open-batterysecret/`（`U-1`）** | `Apache-2.0` | 纯 C11 事件驱动快充认证与 USB-PD PPS 护栏守护（`NETLINK_KOBJECT_UEVENT` + `poll(-1)` 零轮询，零原厂 HMAC 密钥入仓）。 |
| **`vpu-stateless/`（`U-3a/U-3b`）** | `Apache-2.0 OR MIT` | 独立开源 `libxring_vpu_vcmd` 与 `xring-vpu-vcmd-ctl`：VCMD v1.5.0 编解码器、双层 `vc9000d_pp0` 32 寄存器编码、`VC8000E` BT.709/BT.2020 VUI、定点 HRD/VBV 开源码控（`xring_vpu_rc`）与 Fail-Closed `hw_build_id` 毒化拦截。 |
| **`npu-nnrt/`（`U-3b`）** | `Apache-2.0 OR MIT` | VIP9000 NanoQI MP6（`10 MiB` VIP-SRAM、`252 KiB` OCM）`hpc` LP64 UAPI、Fail-Closed `VPMN` 校验/合成器（`XCRC` 防篡改）、零拷贝 DMA-BUF 队列与空闲下电，以及鸿蒙 `NNRT HDI v2.1` C 适配（`203+9` 算子）。 |
| **`npu-timvx-aot/`（`U-3b`）** | `Apache-2.0 OR MIT` | 双 ABI 零 `ioctl` 离线 AOT 编译沙箱（外层 musl 启动器集成 `Landlock LSM` + 97 指令叠加 `seccomp-BPF` + 原子 `.sha256` sidecar 守护内层 Bionic `xring-timvx-aotc`）与 C++14 TIM-VX 适配（`ImportDmaBufTensor()`）。 |
| **`camera-cdi/`（`U-4b`）** | `Apache-2.0 OR MIT` | 独立 `libxrisp_cdi` / `xrisp-raw-ctl` RAW10/14-bit 探索支线（`TOPIC_PPM` RPC），不替换日用原厂拍照链路。 |
| **`modem-gpl2/`（`U-4a/U-4c`）** | **`GPL-2.0-only`** | **严格进程级 IPC 隔离**：独立可执行的 `OpenMIPC`、`OpenThinMD`、`OpenSpeechCCCI` 与 `xring-wfc-xcap-ctl`，仅通过 Unix Socket / IPC 通信；`Apache-2.0` 目标代码严禁包含其头文件或与其链接。 |

所有 `Apache-2.0` 与 `GPL-2.0-only` 构建产物均强制通过双遍确定性构建（`Clean R1 == R2`）、`TEXTREL=0`、`FULL RELRO`、`BIND_NOW`、`BTI+PAC`、`fchmod=0`、`chmod=0` 与 `scripts/check_repo_hygiene.py` 门禁。

## 4. F 轨：绝对零原厂二进制的开源固件工具链（`F-1` / `F-2` / `F-3`）

`Hi-Jiajun/xiaomi-xring-o1-firmware`（`Apache-2.0 OR MIT`）执行全生态最严苛的 **零原厂固件二进制铁律**：即便不带签名的 Tier 1/3 明文固件、DSP 指令数组或商业调音/LUT 数组也严禁入仓。量产主力机完整只读保留原厂底座，F 轨以纯源码校验器与安全覆盖层配合三级验证协议体系演进：

1. **`F-1`（`cirrus-csdsp/` — 音频功放与触觉马达安全护栏）**：
   - 纯 C11 零 `libm` 库 `libxring_csdsp` 与 `xring-csdsp-ctl`，支持 `WMFW` v1/v2/v3 与 `WMDR` v1/v2 逐字节校验解析。
   - 硬编码 Fail-Closed 安全阈值：**`VBST <= 64%`**（`<= 7040 mV`）升压天花板、`<= 0.0 dB` 增益上限、扬声器热保护/RMS/直流阻抗窗口，以及 `CS40L26A` LRA 振幅、占空比、F0 谐振频窗与零直流偏移门禁。
2. **`F-2`（`vdsp-xrp/` — 视觉 DSP 与 NPU RPMSG 协议栈）**：
   - 提供 `libxring_vdsp_xrp`、`xring-vdsp-ctl` 与独立插件模板（`op_id >= 0x80000000` 避免与原厂命名空间冲突），覆盖 8x8 Tile `64x64x64` Square 3D LUT / `.cube` 互转。
   - 强制 Fail-Closed ELF32/ELF64 `W^X`/MMIO/IOVA 禁区拦截（封锁 `0xE9000000..0xE9FFFFFF` 及原厂 SRAM/SROM/COMM/MDR/DTS 保留区）、`"XVDP"` CRC-32 清单、严格 `[0.0, 1.0]` 有限值 3D LUT 校验，以及 16 字节 VirtIO-RPMSG 与 `"XRPM"` 64 槽滑动窗口防重放封装。
3. **`F-3`（`isp-overlay/` — 用户态影像叠加与隔离 Cortex-R82 研究层）**：
   - 提供 `libxring_isp_ovl` 与 `xring-isp-ovl-ctl`，支持 CRC-32 + SHA-256 双完整性 `"XISO"` v1（`384 B`）叠加包生成与 `V1_7::SetColorCube` `786,432 B` RGB24 导出。
   - 强制有限光学参数边界、3x3 CCM 行和 `[0.25, 2.00]` 与行列式 `[0.10, 4.00]`、单调 `[0, 1]` 1D 色调曲线、RFC 3629 UTF-8 水印防注入（拦截 C0/C1/BiDi 字符），并配备隔离双核 Cortex-R82 `ELFCLASS64` / `248 B` `.resource_table` 静态安全审计器（严格 `< 0x85C00000` `rproc-boot-da`、`W^X`、拦截 `XRING_CONT`）。
4. **Tier 4-5 物理死墙（零投入红线）**：
   - 凡涉及硬件验签或加密的平台固件（`XRING_CONT`、加密 MiTEE `.ta`、生产态 `npu.img`、T800 基带、MT6639 无线、UWB、NFC 与触控固件）永久保持只读与零修改。

## 5. 宿主机离线验证命令

请在同一公共父目录下分别使用独立子 Shell `(cd ...)` 执行各仓命令，避免连续 `cd` 造成仓库嵌套克隆。

### 5.1 宿主机基础快测（零外部 OHOS SDK）

```bash
# K 轨：软链接核验、卫生/DCO 门禁与 CI 离线模式（--l1-only：覆盖 L1 宿主安全/单元测试 + L2 静态结构断言 + L3 离线黄金回放，无需完整内核源码树）
git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules.git
(cd xiaomi-xring-o1-kernel-modules && python3 -B scripts/run_l1_l2_l3_gates.py --l1-only --out-dir .build_tmp/gate-out)

# U 轨：仓库卫生检查与宿主机基础快测（无需外部 OHOS SDK）
git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers.git
(cd xiaomi-xring-o1-user-drivers && python3 scripts/check_repo_hygiene.py --root . && make host test-obs test-npu test-timvx-aot)

# F 轨：卫生自测与宿主机基础单元测试（无需外部 OHOS SDK）
git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware.git
(cd xiaomi-xring-o1-firmware && make hygiene-selftest && make host test)
```

### 5.2 完整跨架构 `make verify`（须本地提供 OHOS sysroot 与 LLVM builtins）

完整 `make verify` 流程除宿主机单测外还会交叉构建并审计 `aarch64-linux-ohos` musl PIE 产物，运行前须在本地配置 OpenHarmony sysroot 与 LLVM builtins：

```bash
# U 轨：open-batterysecret 的 6 模式宿主 L1 验证及 L2/L3 验证
(cd xiaomi-xring-o1-user-drivers && make verify)

# F 轨：F-1 + F-2 + F-3 完整跨架构 L1-L3 安全校验与确定性 Fuzz 门禁
(cd xiaomi-xring-o1-firmware && make verify)
```
