# Ops & Support: Flashing & Anti-Brick Guide

Welcome to the **PaeoniaOS Ops & Support** hub. This section collects practical, open-source-only flashing safeguards, sideloading workflows, log capture commands, and public known issues so you can troubleshoot safely without risking your device.

| Topic | Route | What You Will Find |
| :--- | :--- | :--- |
| **Flashing & Anti-Brick Guide** | This page (`/ops/`) | Small-partitions-first order, `set_active` flush requirement, Windows `.bat` ASCII pitfalls, and Recovery entry points |
| **App Sideloading & Diagnostic Logs** | [`/ops/sideload-and-logs`](/ops/sideload-and-logs) | `hdc` sideload & generic self-signing flow, `hilog`/`dmesg`/`faultlogger` capture, and redaction checklist |
| **Public Known Issues & FAQ** | [`/ops/known-issues`](/ops/known-issues) | Milestone-scoped known boundaries, quick troubleshooting matrix, and links to [`/community/faq`](/community/faq) |

---

## 1. General Safe Flashing Rules (A/B Dynamic Partitions)

All instructions apply strictly to **devices legally owned and unlocked by you**. Never attempt to flash images onto a mismatched codename, and never re-lock the bootloader (`flash_all_lock`) while running custom or unsigned slot images.

### Step 1: Double-Check Target Product Before Writing Anything

```bash
fastboot getvar product
fastboot getvar product
fastboot getvar current-slot
```

Confirm both `getvar product` calls return the exact expected codename (for example `dijun`). Keep a known-good backup of stock `boot`, `init_boot`, `vendor_boot`, `dtbo`, `vbmeta`, and `super` outside Git before starting.

### Step 2: Flash Small Physical Partitions First, `super` Last

Streaming a multi-gigabyte sparse `super` image first can leave slot headers inconsistent if USB drops mid-transfer or small boot partitions fail validation. Follow this order on the **target inactive slot** (example assumes `_b`, keeping stock `_a` untouched for rollback):

```bash
# 1. Small physical boot-chain partitions first
fastboot flash boot_b boot.img
fastboot flash init_boot_b init_boot.img
fastboot flash vendor_boot_b vendor_boot.img
fastboot flash dtbo_b dtbo.img
fastboot flash recovery_b recovery.img      # Skip if device has no dedicated recovery partition
fastboot --disable-verity --disable-verification flash vbmeta_b vbmeta.img

# 2. Large dynamic super image last
fastboot flash super super.img
```

### Step 3: Always Flush & Reboot Bootloader After `set_active`

::: danger Mandatory Reboot-Bootloader Barrier
On modern UFS / UEFI fastboot implementations, calling `fastboot set_active` or writing `super` and immediately running `fastboot reboot` can race buffered writes or stale bootloader slot state. **Always force a bootloader restart to flush writes and re-verify `product` before booting:**
:::

```bash
fastboot reboot bootloader
# Wait for fastboot to reconnect, then verify twice again:
fastboot getvar product
fastboot getvar product
fastboot set_active b
fastboot reboot bootloader
fastboot getvar current-slot
fastboot reboot
```

### Partitions to Leave Untouched

- **Critical Calibration & Modem Partitions (`ro,norecovery`)**: `persist`, `modem_*`, `nvram`, `nvdata`, `nvcfg`, `protect1`, `protect2`. Never erase, format, or flash community files into these partitions.
- **Low-Level Bootchain & Partition Table**: `xloader_*`, `bl2_*`, `uefi_*`, `tee_*`, and GPT table. Leaving them stock preserves fastboot recovery.

---

## 2. Windows Batch Script (`.bat`) Pitfalls & Pure ASCII Rule

If you write or run helper `.bat` flashing scripts on Windows, avoid the native `cmd.exe` UTF-8 pointer bug:

- **Do NOT put UTF-8 Chinese text plus `chcp 65001` inside `.bat` files.** Windows `cmd.exe` advances batch script byte offsets by UTF-16 character counts under code page `65001`, corrupting subsequent lines with `'...' is not recognized as an internal or external command`.
- **Do NOT escape parentheses inside quoted `set /p "..."` prompts.** Quotes already disable command parsing; `^(` prints literally.
- **Safe Baseline**: Keep distributed `.bat` files **100% pure 7-bit ASCII with `CRLF` line endings and zero BOM**, and place Chinese instructions inside a sibling `.md` README (or use a UTF-8 BOM PowerShell `.ps1` script tested on real Windows).
- **USB & Path Hygiene**: Avoid spaces or non-ASCII characters in the folder containing `fastboot.exe` and `.img` files; prefer rear motherboard USB ports and data-capable cables.

---

## 3. Recovery Entry Points & Rollback Paths

When a target slot fails to boot to desktop or `hdc`:

1. **Force Bootloader (Fastboot)**: Hold the hardware bootloader key combination (commonly `Power + Volume Down` on phones) until the Fastboot screen appears, then verify slot state with `fastboot getvar current-slot`.
2. **Switch Back to Stock Slot**: If your stock slot (e.g., `_a`) and its boot dependencies remain intact, run:
   ```bash
   fastboot set_active a
   fastboot reboot bootloader
   fastboot reboot
   ```
3. **Enter Graphical Recovery (`PaeoniaOS/recovery`)**: Where deployed on a dedicated `recovery` partition (or `vendor_boot` recovery), hold `Power + Volume Up` or run `fastboot reboot recovery`. Use **HDC Sideload**, **Fastbootd**, and **Log Export** to capture logs before wiping anything. See [PaeoniaOS Graphical Recovery](/tools/recovery).
4. **Still Stuck?** Capture a concise description of your exact flashing step, slot state, and redacted logs using [App Sideloading & Diagnostic Logs](/ops/sideload-and-logs), then open an issue in [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues).
