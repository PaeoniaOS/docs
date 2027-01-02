---
title: "Ch.01: Kernel Porting, GKI/KMI Lock & OHOS Kernel Subsystems"
description: Stage 1A specification for Android GKI 6.x KMI zero-drift constraints, gki-sdk offline binary gates, PaeoniaOS/ohos-kernel-drivers subsystem wiring, and Kbuild safety guardrails.
---

# Ch.01: Kernel Porting, GKI/KMI Lock & OHOS Kernel Subsystems

This chapter defines Stage 1A for cross-kernel hardware ports. It specifies how to preserve Android GKI 6.x KMI binary compatibility with untouched stock `vendor_dlkm` modules, integrate chip-agnostic OpenHarmony/HarmonyOS kernel subsystems from [`PaeoniaOS/ohos-kernel-drivers`][ohos-drv], and enforce Kbuild and concurrency safety before booting Stage-1 userspace. Native HarmonyOS lightweight overlays (Type 2 in [Ch.00](/porting/recon-and-baseline)) MAY skip full GKI reconstruction and adopt only required compatibility modules such as `ion-compat/`.

## 1. Metadata & Stage Specification

::: info Stage 1A Specification
- **Engineering Stage**: `Stage 1A` (kernel ABI lock, OHOS kernel subsystems, and out-of-tree module gates).
- **Applicable Targets**: Type 1 Android GKI 6.x cross-kernel ports (mandatory full path); Type 2 native HarmonyOS overlays (selective `ion-compat` or minimal glue only).
- **Prerequisites**: [Ch.00: Route Selection & Anti-Brick Baseline](/porting/recon-and-baseline), instantiated `<vendor>-<soc>-kernel` (`GPL-2.0-only`), and [Cross-Repo ABI Contracts](/reference/contracts).
- **Required Deliverables**: KMI-aligned kernel `Image`, verified out-of-tree `.ko` modules, LTS Kconfig fragment merge set, and passing [`PaeoniaOS/gki-sdk`][gki-sdk] gate logs.
- **Objective Acceptance**: Zero failures across `gki-abi-gate`, `gki-kmi-check`, `gki-kcfi-ko-gate`, `gki-btf-diff`, `gki-module-inventory`, host C UAPI tests (`Normal` + `ASan/UBSan`), and live `dmesg` zero CRC mismatch.
:::

## 2. Architecture, Mechanism & Diagrams

### GKI 6.x KMI Zero-Drift Constraint

Android GKI 6.x retail hardware relies on dozens to hundreds of stock closed `.ko` modules inside `vendor_dlkm` and `vendor_boot` covering display DPU, UFS host controllers, wireless stacks, thermal controllers, and hardware watchdogs. If a self-built kernel alters exported symbol CRCs (`__versions` / `__version_ext_*`) or core structure layouts, the kernel module loader rejects stock modules with `-ENOEXEC` or `-EINVAL`, preventing storage, display, or watchdog initialization.

Anchored to [Cross-Repo ABI Contracts Section 5](/reference/contracts), every GKI 6.x kernel and out-of-tree module build MUST enforce four binary invariants offline via [`PaeoniaOS/gki-sdk`][gki-sdk]:

1. **Zero KMI symbol CRC drift**: `gendwarfksyms` / `modversions` digests across `__versions` and `__version_ext_*` MUST match the stock GKI baseline (`gki-abi-gate`, `gki-kmi-check`).
2. **Exact `.this_module` size**: On Linux 6.18 GKI kernels, `.gnu.linkonce.this_module` MUST equal exactly `0x680` bytes (`gki-kcfi-ko-gate`).
3. **Zero ARM64 GOT relocations and weak undefined symbols**: Out-of-tree ARM64 `.ko` files MUST contain zero GOT relocations (`307..314`, including `311`/`312`) and zero `STB_WEAK + SHN_UNDEF` symbols (`gki-kcfi-ko-gate`, `NR-06`).
4. **KCFI / PAC / BTI and BTF structural parity**: Indirect call type hashes and core struct BTF layouts MUST align with the target kernel (`gki-btf-diff`, `gki-module-inventory`).

Seemingly minor Kconfig edits — such as toggling `CONFIG_CGROUP_PIDS` or kernel debugging options — silently mutate `task_struct`, `mm_struct`, or `cgroup` layouts and invalidate hundreds of stock module CRCs. Compiling a bootable `Image` NEVER proves module compatibility; offline `gki-sdk` verification MUST run before flashing.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch01-gki-kmi-boundary-light.svg" alt="GKI 6.x KMI zero-drift symbol wall separating self-built core kernel, untouched vendor_dlkm modules, and out-of-tree OHOS drivers" class="vp-diagram-light" />
  <img src="/porting/ch01-gki-kmi-boundary-dark.svg" alt="GKI 6.x KMI zero-drift symbol wall separating self-built core kernel, untouched vendor_dlkm modules, and out-of-tree OHOS drivers" class="vp-diagram-dark" />
</div>

### Cross-Silicon OHOS/HMOS Kernel Subsystems (`ohos-kernel-drivers`)

To avoid breaking vendor module ABI or duplicating drivers per chip, porters SHOULD prefer out-of-tree `.ko` modules plus minimal in-tree export hooks from [`PaeoniaOS/ohos-kernel-drivers`][ohos-drv] (`GPL-2.0-only`). Userspace services (`Apache-2.0`) interact with these subsystems exclusively across standard Linux UAPI (`Linux-syscall-note`):

- **`accesstokenid/`**: Builds `ohos_access_tokenid.ko`, implementing the `/dev/access_token_id` red-black tree permission token store and pluggable `ohos_access_tokenid_task_ops` callbacks.
- **`hmos-ipc/`**: Provides verified HMOS Binder extension UAPI (`hmos_binder_ext.h`, `hmos_ipc_uapi.h`), typed CFI table contract (`hmos_ipc_api_v2.h`), and `/dev/binder_info` helper definitions (strictly verified UAPI only; unverified ioctls are omitted).
- **`ashmem/`**: Supplies GKI 6.x `ashmem_uapi.h`, portable validation helpers, and opt-in `ashmem_post_mmap_set_name.patch` (`CONFIG_OHOS_ASHMEM_POST_MMAP_SET_NAME`) for Linux 6.18+ Rust ashmem.
- **`ion-compat/`**: Builds `ion_compat.ko`, bridging legacy `/dev/ion` allocations onto Linux DMA-BUF heaps for display or media stacks on kernels without `CONFIG_ION`.
- **`code-decrypt/`**: Builds `hmos_code_decrypt.ko`, providing a 4 KiB page-boundary XTS transparent `mmap` decryptor paired with the minimal in-tree `hmos_code_decrypt_hook.patch` VFS/mm hook.
- **`xpm-codesign/`**: Builds `ohos_xpm_codesign.ko`, exposing `/dev/xpm` and `/dev/code_sign` policy hooks with DER X.509 and PKCS#7 parsers.
- **`configs/{5.10,6.6,6.12,6.18}/`**: Provides 17 `merge_config.sh` fragments (`ohos-common.config`, `hmos-ipc.config`, `hmos-xpm.config`, `hmfs-compat.config`, and `6.18/container-compat.config`) covering F2FS/HMFS compatibility switches and the 15-class HMOS SELinux kernel policy baseline.

<div class="paeonia-diagram-wrap">
  <img src="/porting/ch01-ohos-kernel-subsystems-light.svg" alt="Call path from OpenHarmony userspace services across the Linux UAPI firewall to the six ohos-kernel-drivers kernel modules and LTS config fragments" class="vp-diagram-light" />
  <img src="/porting/ch01-ohos-kernel-subsystems-dark.svg" alt="Call path from OpenHarmony userspace services across the Linux UAPI firewall to the six ohos-kernel-drivers kernel modules and LTS config fragments" class="vp-diagram-dark" />
</div>

### Kbuild & Concurrency Safety Guardrails

Out-of-tree kernel modules under `<vendor>-<soc>-kernel` and `ohos-kernel-drivers` MUST enforce four Kbuild and kernel API rules:

1. **No composite self-reference**: A composite module `<mod>.o` MUST NOT list `<mod>.o` inside its own `<mod>-y` object list, which causes recursive Kbuild link failures.
2. **RCU grace-period discipline**: After unlinking a node from an RCU-protected list (`hlist_del_rcu`), drivers MUST NOT reuse the `hnode` link field before `synchronize_rcu()` or `call_rcu()` completes.
3. **Absolute path for `scripts/config --file`**: Always pass an absolute path to `scripts/config --file` so out-of-tree `O=` builds do not write `.config` into an unexpected working directory.
4. **Explicit kernel version guards**: Guard upstream API shifts with `LINUX_VERSION_CODE`, including `< 6.6` (`inode_get_ctime` vs `inode->i_ctime`), `< 6.11` (`const struct ctl_table *` in `proc_handler`), and `< 6.13` (`MODULE_IMPORT_NS(DMA_BUF)` string vs identifier syntax).

## 3. Inputs & Outputs Contract

| Artifact / Node | Direction | Exact Path or Tool | Contract Rule |
| :--- | :--- | :--- | :--- |
| Stock GKI reference | Input (RO) | Stock `vmlinux` / `vendor_dlkm/` | KMI CRC & BTF baseline |
| LTS config fragments | Input | `ohos-kernel-drivers/configs/` | 17 files (`5.10`..`6.18`) |
| Board kernel fragment | Input | `configs/6.18/soc-hmos-fragment.config` | Checked vs `gki-sdk` |
| Shared OHOS modules | Output | `ohos_access_tokenid.ko` et al. | `GPL-2.0-only`, 0 GOT |
| Board probe module | Output | `kmod/board_bringup_probe.ko` | Dual `Kbuild`/host test |
| Kernel UAPI nodes | Runtime | `/dev/{access_token_id,xpm,code_sign}` | `Linux-syscall-note` |

## 4. Reproducible Procedure

### Step 1: Merge Versioned LTS Kconfig Fragments Safely

Clone [`PaeoniaOS/ohos-kernel-drivers`][ohos-drv] and [`PaeoniaOS/gki-sdk`][gki-sdk] alongside the target `<vendor>-<soc>-kernel` tree. Merge the matching LTS fragments using `scripts/kconfig/merge_config.sh`, and pass absolute paths when adjusting options:

```bash
# Run from the prepared Linux kernel source tree (example: 6.18 LTS)
scripts/kconfig/merge_config.sh -m -O "$KOUT" \
  arch/arm64/configs/gki_defconfig \
  "$OHOS_DRV_DIR/configs/6.18/ohos-common.config" \
  "$OHOS_DRV_DIR/configs/6.18/hmos-ipc.config" \
  "$OHOS_DRV_DIR/configs/6.18/hmos-xpm.config" \
  "$OHOS_DRV_DIR/configs/6.18/hmfs-compat.config" \
  "$SOC_KERNEL_DIR/configs/6.18/soc-hmos-fragment.config"

# Always pass an absolute path to scripts/config --file
scripts/config --file "$KOUT/.config" --disable MODULE_FORCE_LOAD
```

### Step 2: Apply Minimal In-Tree Hooks & Build Out-of-Tree Modules

Apply only the minimal required in-tree patches (such as `code-decrypt/hmos_code_decrypt_hook.patch` or opt-in `ashmem/ashmem_post_mmap_set_name.patch`), build `Image` using the target Clang/LLD GKI toolchain, then compile out-of-tree modules against `$KOUT`:

```bash
# Build target GKI kernel Image and Module.symvers with full host concurrency
make -j"$(nproc)" O="$KOUT" ARCH=arm64 LLVM=1 LLVM_IAS=1 Image modules

# Build shared out-of-tree modules against the exact prepared KOUT tree
for mod_dir in accesstokenid ion-compat xpm-codesign code-decrypt; do
  make -j"$(nproc)" -C "$KOUT" M="$OHOS_DRV_DIR/$mod_dir" ARCH=arm64 LLVM=1 LLVM_IAS=1 modules
done
```

### Step 3: Run Offline `gki-sdk` Binary & KMI Gates

Before packaging `boot.img` or `vendor_boot.img`, run the complete [`PaeoniaOS/gki-sdk`][gki-sdk] offline verification chain against the stock baseline and every built `.ko`:

```bash
gki-abi-gate --baseline "$STOCK_SYMVERS" --candidate "$KOUT/Module.symvers"
gki-kmi-check --whitelist "$SOC_KERNEL_DIR/configs/6.18/ksym-whitelist.example" \
  --symvers "$KOUT/Module.symvers"
gki-kcfi-ko-gate --expect-this-module-size 0x680 "$OHOS_DRV_DIR"/*/*.ko "$STOCK_DLKM_DIR"/*.ko
gki-btf-diff --baseline "$STOCK_VMLINUX" --candidate "$KOUT/vmlinux"
gki-module-inventory --modules-dir "$STAGED_MODULES_DIR" --check-acyclic
```

## 5. Objective Verification & Acceptance

Run host UAPI tests (both Normal and ASan/UBSan builds), standalone header syntax checks, and post-boot kernel log verification:

```bash
# 1. Host C UAPI tests (Normal + ASan/UBSan) in PaeoniaOS/ohos-kernel-drivers
gcc -Wall -Wextra -Werror -std=gnu11 -O2 -I. tests/test_uapi_host.c -o "$BUILD_DIR/test_uapi_host"
"$BUILD_DIR/test_uapi_host"
gcc -Wall -Wextra -Werror -std=gnu11 -O1 -g -fsanitize=address,undefined -I. \
  tests/test_uapi_host.c -o "$BUILD_DIR/test_uapi_asan"
"$BUILD_DIR/test_uapi_asan"

# 2. Repository integrity, Kbuild & standalone header -fsyntax-only suite
PYTHONDONTWRITEBYTECODE=1 python3 -O -B -m unittest discover -s tests -p "test_*.py" -v

# 3. On-device post-boot verification (zero CRC mismatch & zero unexpected taint)
dmesg | grep -iE "disagrees about version|symbol.*mismatch|ENOEXEC|taint" || true
cat /proc/sys/kernel/tainted
```

::: warning Superficial Checks That MUST NOT Count as Stage 1A Acceptance
- Matching `uname -r` strings or successfully compiling `Image` alone MUST NOT be treated as KMI compatibility; symbol CRCs, `.this_module` size, ARM64 GOT relocations, and BTF MUST pass `gki-sdk` with exit code `0`.
- Enabling `CONFIG_SCSI_UFSHCD=y` built-in MUST NOT be assumed to replace SoC-specific UFS host controller `.ko` modules; verify the target UFS host driver remains packaged in `vendor_boot`.
:::

## 6. Failure Modes & Negative Results

| Symptom | Log Signature | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| `.ko` fails to load | `-ENOEXEC` or reloc error | ARM64 GOT `311`/`312` or `0x680` | Gate via `gki-kcfi-ko-gate` ([`NR-06`][nr]) |
| Mass `vendor_dlkm` fail | `disagrees about version` | Kconfig mutated struct CRC | Audit diff via `gki-abi-gate` |
| Hygiene CI rejects PR | `GPL-2.0` in `*-bsp` repo | Kernel code in `Apache-2.0` | Isolate in `*-kernel` ([`NR-02`][nr]) |
| UFS root missing | No `/dev/block/sda*` found | SoC UFS host `.ko` omitted | Keep host `.ko` in `vendor_boot` |
| Kbuild recursive loop | Circular dep on `<mod>.o` | `<mod>.o` listed in `<mod>-y` | Rename main TU object file |

## 7. Silicon Delta & Compliance Boundary

### Per-Silicon Kernel & KMI Delta

| Silicon Family | Kernel Track | Key Stage 1A Adaptation |
| :--- | :--- | :--- |
| XRING O1 | GKI 6.18 (`.this_module=0x680`) | Strict KMI lock, `ohos-kernel-drivers`, HMFS |
| Qualcomm | GKI 6.x (SM8xxx / SDM) | KMI CRC lock, QCOM UFS/PCIe `.ko` retention |
| MediaTek | GKI 6.x (Dimensity / TV) | Watchdog/UFS `.ko`, DTBO overlays, KMI lock |
| HiSilicon Kirin | Native HMOS kernel | Skip full GKI rebuild; selective `ion-compat` |

### Compliance & Next Step

- **License firewall (`NR-02`)**: All kernel trees, patches, `.config` fragments, and `.ko` sources MUST stay in `GPL-2.0-only` repositories (`PaeoniaOS/ohos-kernel-drivers`, `PaeoniaOS-Devices/<vendor>-<soc>-kernel`). Never link or copy kernel code into `Apache-2.0` BSP repositories.
- **Verification boundary (`NR-08`)**: `PaeoniaOS/ohos-kernel-drivers` CI validates host C UAPI, header syntax, and repository integrity, whereas target-board kernel builds and KMI verification MUST run locally against the target kernel tree with [`PaeoniaOS/gki-sdk`][gki-sdk].
- **Next Chapter**: Proceed to [Ch.02: UART-Less Observability & Stage-1 Early Bring-Up](/porting/early-bringup-stage1).

[ohos-drv]: https://github.com/PaeoniaOS/ohos-kernel-drivers
[gki-sdk]: https://github.com/PaeoniaOS/gki-sdk
[nr]: /reference/negative-results
