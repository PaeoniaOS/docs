---
title: 芯片级纯开源 K/U/F 替代轨
description: 跨操作系统中立的内核（K）、用户态（U）与零闭源固件校验工具（F）三轨替代体系，保持严格许可隔离。
---

# 芯片级纯开源 K/U/F 替代轨

在路线 B（本地 BYOF）只读复用原机分区的同时，PaeoniaOS 按职责与开源协议拆分 **K 轨（内核）**、**U 轨（用户态驱动）** 与 **F 轨（零闭源固件工具）**，逐步以跨 OS 中立的开源源码替换闭源组件。输入为硬件 UAPI 与标准协议契约；输出为按协议隔离、可供下游 BSP/内核消费的纯源码包。带签名或加密的平台固件（TEE TA、基带、无线等）在设备端保持只读，永不修改或分发。

## 三轨拓扑与许可隔离

参考芯片实现作为双组织外的 6 座个人伴生仓公开维护：

| 轨道 | 公开仓库 | 许可证 | 覆盖范围 |
| :--- | :--- | :--- | :--- |
| 内核态（`K`） | [`xiaomi-xring-o1-kernel-modules`][kmods] | `GPL-2.0-only` | Linux 6.18 模块、LTS 补丁、KUnit |
| 用户态（`U`） | [`xiaomi-xring-o1-user-drivers`][umods] | `Apache-2.0` / `MIT` | VPU、NPU、电池、相机 CDI（[注](#u-note)） |
| 固件工具（`F`） | [`xiaomi-xring-o1-firmware`][fmods] | `Apache-2.0 OR MIT` | 零闭源安全校验器（`F-1`/`F-2`/`F-3`） |
| 设备树 | [`xiaomi-dijun-devicetree`][dt] | `GPL-2.0-only` | 纯文本 `base.dts`、`dtbo/*.dts`、`.symvers` |
| 无线研究 | [`mt6639-wifi7-dijun`][mt6639] | `GPL-3.0` | Wi-Fi 7 与 LE Audio 独立研究 |
| 策略代理 | [`OmniSU`][omnisu] | `GPL-2.0` + `Apache-2.0` | `kmod/` 与用户态隔离代理 |

<a id="u-note"></a>

- **IPC 许可边界**：U 轨中的 `modem-gpl2/`（`OpenMIPC`、`OpenThinMD`、`OpenSpeechCCCI`）采用 `GPL-2.0-only` 并以独立进程仅经 IPC 通信，`Apache-2.0` 代码禁止包含其头文件或与其链接。

## 各轨职责与边界

### K 轨：纯源码内核驱动与离线门禁

- 设备树统一归口至设备树仓；K 轨仅保留纯 C 内核模块、零 KMI 漂移 LTS 补丁与离线校验门禁（宿主清理器套件、原生 KUnit、`_Static_assert` ABI 断言及 `PaeoniaOS/gki-sdk` 检查）。

### U 轨：跨 OS 用户态驱动

| 子目录 | 许可证 | 职责边界 |
| :--- | :--- | :--- |
| `open-batterysecret/` | `Apache-2.0` | 事件驱动 USB-PD PPS 守护（`poll`，零原厂密钥） |
| `vpu-stateless/` | `Apache-2.0 OR MIT` | 无状态 VCMD 编解码库与码率控制 |
| `npu-nnrt/` | `Apache-2.0 OR MIT` | LP64 NPU UAPI、fail-closed 校验器与 NNRT HDI |
| `npu-timvx-aot/` | `Apache-2.0 OR MIT` | 离线 AOT 编译沙箱（`Landlock` + `seccomp`） |
| `camera-cdi/` | `Apache-2.0 OR MIT` | 独立 RAW10/14-bit 相机探索工具 |
| `modem-gpl2/` | `GPL-2.0-only` | 独立进程 IPC 隔离基带守护 |

### F 轨：零闭源固件安全校验器

仓内零原厂二进制与 DSP 指令转储，仅提供 fail-closed 线格式校验器与安全覆盖层生成器：

- **`F-1`（`cirrus-csdsp/`）**：纯 C11 功放与线性马达固件信封解析及安全上限校验。
- **`F-2`（`vdsp-xrp/`）**：VDSP 插件的 ELF/MMIO/IOVA 禁区静态拦截与 3D LUT 工具。
- **`F-3`（`isp-overlay/`）**：带校验和的 ISP 色彩查找表/色调曲线校验器与 `.resource_table` 静态审计器。

## 宿主机离线快测

在公共父目录下用子 Shell 分别验证（快速宿主门禁无需外部 OHOS SDK）：

```bash
git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules.git
(cd xiaomi-xring-o1-kernel-modules && python3 -B scripts/run_l1_l2_l3_gates.py --l1-only --out-dir .build_tmp/gate-out)

git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers.git
(cd xiaomi-xring-o1-user-drivers && python3 scripts/check_repo_hygiene.py --root . && make host test-obs test-npu test-timvx-aot)

git clone https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware.git
(cd xiaomi-xring-o1-firmware && make hygiene-selftest && make host test)
```

配置本地 OpenHarmony sysroot 与 LLVM builtins 后，可额外运行 `make verify` 交叉审计 `aarch64-linux-ohos` PIE 产物。

## 故障隔离表

| 故障现象 | 首要排查点 | 恢复动作 |
| :--- | :--- | :--- |
| K 轨 KMI 符号漂移 | `gki-abi-gate` 输出 | 对照目标 `.symvers` 调整 LTS 补丁 |
| U 轨许可门禁报错 | `check_repo_hygiene.py` | 清除 `Apache-2.0` 目标对 `modem-gpl2/` 的头文件引用 |
| F 轨拒绝生成覆盖层 | 校验器退出码与日志 | 修正越界增益、LUT 或 MMIO 区间（fail-closed） |

[kmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-kernel-modules
[umods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-user-drivers
[fmods]: https://github.com/Hi-Jiajun/xiaomi-xring-o1-firmware
[dt]: https://github.com/Hi-Jiajun/xiaomi-dijun-devicetree
[mt6639]: https://github.com/Hi-Jiajun/mt6639-wifi7-dijun
[omnisu]: https://github.com/Hi-Jiajun/OmniSU
