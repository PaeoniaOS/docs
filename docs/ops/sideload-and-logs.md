# App Sideloading & Diagnostic Log Capture

OpenHarmony `hdc` app sideloading, local debug self-signing, and diagnostic log collection (`hilog`, `dmesg`, `faultlogger`). Sideload only open-source apps, your own builds, or packages you are legally authorized to install; PaeoniaOS does not link to or support piracy sites, signature-bypass patches, or unauthorized commercial packages.

## Verify `hdc` Connectivity

Confirm the host `hdc` daemon detects the target over USB (or Ethernet on laptops and SBCs):

```bash
hdc list targets
hdc shell "uname -a; getenforce"
```

If `hdc list targets` returns empty:

- Switch to a data-capable USB cable plugged directly into a rear motherboard port.
- Restart the host daemon: `hdc kill && hdc start && hdc list targets`.
- On Linux hosts, check `udev` rules for non-root access to the device's USB VID/PID.

## Local Self-Signing and `hdc` Sideload

Standard OpenHarmony signature verification rejects unsigned `.hap` and `.hsp` bundles. For your own open-source builds:

1. Generate a local development keystore (`.p12`), CSR, and debug signing profile (`.p7b`) for your test device UDID using OpenHarmony DevEco Studio or `hap-sign-tool`. Keep keystores and passwords outside Git repositories.
2. Sign the package locally (supply keystore passwords interactively or via local environment variables, never hardcoded in scripts or Issues):
   ```bash
   java -jar hap-sign-tool.jar sign-app \
     -keyAlias "your-debug-key" \
     -signAlg "SHA256withECDSA" \
     -mode "localSign" \
     -appCertFile "local-dev-cert.cer" \
     -profileFile "local-dev-profile.p7b" \
     -inFile "entry-default-unsigned.hap" \
     -keystoreFile "local-dev.p12" \
     -outFile "entry-default-signed.hap"
   ```
3. Install over `hdc`:
   ```bash
   hdc install -r entry-default-signed.hap
   ```

Common install failures:

- `error: failed to install bundle`: Check signature validity, target API level compatibility, and free space on `/data` (`hdc shell df -h /data`).
- `signature verification failed`: Verify the `.p7b` profile matches your bundle name, signing certificate, and test device UDID.
- `parse bundle failed`: Check `module.json5` metadata and confirm the `.hap` was not corrupted in transit.

## Diagnostic Log Capture (`hilog`, `dmesg`, `faultlogger`)

Capture bounded read-only logs right after reproducing the bug and redirect them to a local directory instead of pasting from terminal scrollback:

```bash
mkdir -p ./paeonia-diag && cd ./paeonia-diag

# System and kernel snapshot (read-only)
hdc shell "uname -a; cat /proc/cmdline; getenforce; df -h" > sysinfo.txt

# Kernel ring buffer (driver probe, DRM/KMS, USB, SELinux AVCs)
hdc shell "dmesg" > dmesg.txt

# OpenHarmony HiLog stream (press Ctrl+C after reproducing)
hdc hilog > hilog.txt

# Recent crash / watchdog dumps (pull only matching files)
hdc shell "ls -lt /data/log/faultlog/faultlogger/ | head -n 30" > faultlog_list.txt
# hdc file recv /data/log/faultlog/faultlogger/<crash-file-name> .
```

When reporting intermittent crashes or display glitches, include the device codename, kernel release (`uname -r`), exact reproduction steps, cold-boot vs resume context, and the timestamp window in `hilog.txt` and `dmesg.txt`.

For early-boot hangs before `hdc` comes up, use `rec_log_export` in [`PaeoniaOS/recovery`](/tools/recovery) or the `misc+0x1000` / USB ACM logs documented in [Device Porting Guide (Stage 0)](/guide/porting-guide).

## Pre-Submission Privacy Redaction Checklist

Scrub every item below before uploading logs to GitHub Issues, Discussions, or public chats:

- [ ] Replace USB, fastboot, and `ro.serialno` device serial numbers with `<SERIAL>`.
- [ ] Strip cellular and hardware identifiers (`IMEI`, `IMSI`, `ICCID`, `MEID`, `UDID`) with `<IMEI>` / `<UDID>`.
- [ ] Remove Wi-Fi SSIDs, PSKs, hotspot credentials, and private auth tokens.
- [ ] Replace real MAC addresses with `02:00:00:00:00:00` and non-loopback IPv4/IPv6 addresses with `<IP>`.
- [ ] Strip host usernames (`/home/<user>/`, `/Users/<user>/`), email addresses, and phone numbers.
- [ ] Never upload `.p12`, `.pem`, `.key`, `.cer`, `ghp_*` tokens, or signing profile secrets.
- [ ] Remove GPS coordinates, SMS/call/contact entries, and screenshots showing personal accounts or notifications.

Repository hygiene rules are listed in [Compliance & BYOF Policy](/legal/compliance).
