# Flashing & Anti-Brick Guide

Operational runbooks for flashing unlocked hardware, sideloading apps, collecting redacted logs, and tracking public known issues.

| Page | Route | Coverage |
| :--- | :--- | :--- |
| Flashing & Anti-Brick Guide | This page (`/ops/`) | Partition flash order, `set_active` reboot barrier, Windows `.bat` ASCII rules, and Recovery rollback |
| App Sideloading & Diagnostic Logs | [`/ops/sideload-and-logs`](/ops/sideload-and-logs) | `hdc` sideload, local self-signing, `hilog`/`dmesg`/`faultlogger` capture, and redaction checklist |
| Public Known Issues & FAQ | [`/ops/known-issues`](/ops/known-issues) | Per-device public status, bring-up limitations, and links to [`/community/faq`](/community/faq) |

## A/B Dynamic Partition Flashing

These steps apply only to devices you legally own and have unlocked. Never flash images built for a different codename, and never re-lock the bootloader (`flash_all_lock`) while running custom or unsigned slot images.

### Verify Product Codename Twice

```bash
fastboot getvar product
fastboot getvar product
fastboot getvar current-slot
```

Confirm both `getvar product` calls return the exact target codename (for example `dijun`). Keep a known-good backup of stock `boot`, `init_boot`, `vendor_boot`, `dtbo`, `vbmeta`, and `super` outside Git before writing anything.

### Flash Small Partitions Before `super`

Writing a multi-gigabyte sparse `super` image first risks inconsistent slot metadata if USB disconnects mid-transfer or a small boot partition fails verification. Flash to the inactive slot (below assumes `_b`, leaving stock `_a` intact for rollback):

```bash
# 1. Small physical boot-chain partitions first
fastboot flash boot_b boot.img
fastboot flash init_boot_b init_boot.img
fastboot flash vendor_boot_b vendor_boot.img
fastboot flash dtbo_b dtbo.img
fastboot flash recovery_b recovery.img      # Skip if the device has no dedicated recovery partition
fastboot --disable-verity --disable-verification flash vbmeta_b vbmeta.img

# 2. Large dynamic super partition last
fastboot flash super super.img
```

### Flush Writes and Reboot Bootloader Around `set_active`

::: danger Reboot-Bootloader Barrier Required
On UFS / UEFI fastboot implementations, running `fastboot reboot` directly after writing `super` or calling `fastboot set_active` can race buffered writes or stale bootloader slot state. Always reboot to bootloader to flush writes and re-verify `product` before booting the OS.
:::

```bash
fastboot reboot bootloader
# Wait for fastboot to reconnect, then verify product twice again:
fastboot getvar product
fastboot getvar product
fastboot set_active b
fastboot reboot bootloader
fastboot getvar current-slot
fastboot reboot
```

### Partitions to Leave Untouched

- Do not erase, format, or flash calibration and modem partitions (`ro,norecovery`): `persist`, `modem_*`, `nvram`, `nvdata`, `nvcfg`, `protect1`, `protect2`.
- Leave low-level bootchain partitions (`xloader_*`, `bl2_*`, `uefi_*`, `tee_*`) and the GPT partition table at stock so fastboot recovery remains reachable.

## Windows `.bat` Script Rules

When writing or running Windows batch helpers for flashing, account for `cmd.exe` parsing quirks:

- Never mix UTF-8 Chinese text with `chcp 65001` inside a `.bat` file. Under code page `65001`, `cmd.exe` advances script offsets by UTF-16 character count instead of UTF-8 bytes, truncating later lines into `'...' is not recognized`.
- Never escape parentheses inside double-quoted `set /p "..."` strings; quotes already disable operator parsing and `^(` prints verbatim.
- Keep standalone `.bat` files strictly 7-bit ASCII with `CRLF` line endings and no BOM. Put localized instructions in a sibling Markdown file, or use a UTF-8 BOM PowerShell `.ps1` script tested on Windows.
- Keep `fastboot.exe` and `.img` files in a path without spaces or non-ASCII characters, and use a rear motherboard USB port with a data-rated cable.

## Recovery and Slot Rollback

If the target slot fails to reach desktop or `hdc`:

1. Hold the hardware bootloader key combo (typically `Power + Volume Down` on phones) until Fastboot appears, then check `fastboot getvar current-slot`.
2. Switch back to the untouched stock slot (for example `_a`):
   ```bash
   fastboot set_active a
   fastboot reboot bootloader
   fastboot reboot
   ```
3. Where `PaeoniaOS/recovery` is flashed to `recovery` (or merged into `vendor_boot`), hold `Power + Volume Up` or run `fastboot reboot recovery`. Use **HDC Sideload**, **Fastbootd**, and **Log Export (`rec_log_export`)** to capture evidence before wiping `/data`; see [PaeoniaOS Graphical Recovery](/tools/recovery).
4. If the failure persists, capture and redact logs following [App Sideloading & Diagnostic Logs](/ops/sideload-and-logs), then open an issue in [`PaeoniaOS/.github/issues`](https://github.com/PaeoniaOS/.github/issues) with your exact flashing steps and slot state.
