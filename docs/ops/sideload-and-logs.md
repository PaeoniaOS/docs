# App Sideloading & Diagnostic Log Capture

This guide covers standard OpenHarmony `hdc` app sideloading, generic self-signing concepts (strictly for your own open-source or authorized apps), and clean diagnostic log collection with privacy redaction before sharing logs in Issues or Discussions.

::: info Scope & Integrity Boundary
Use sideloading strictly for **open-source applications, your own builds, or packages you are legally authorized to install**. PaeoniaOS does not link to, endorse, or assist with third-party piracy sites, signature-bypass patches, or unauthorized commercial packages.
:::

---

## 1. Verify `hdc` Connectivity

Confirm the OpenHarmony host daemon detects your target device over USB (or Ethernet debug transport on laptops/SBCs):

```bash
hdc list targets
# Verify basic shell responsiveness
hdc shell "uname -a; getenforce"
```

If `hdc list targets` returns empty:

- Check your USB cable (data-capable, not charge-only) and plug directly into a rear host port.
- Restart the host server: `hdc kill && hdc start && hdc list targets`.
- On Linux, verify `udev` rules allow non-root access to the device's USB VID/PID.

---

## 2. Generic `hdc` Sideload & Self-Signing Flow

Unsigned `.hap` / `.hsp` bundles are rejected by standard OpenHarmony signature verification. When testing your own open-source app builds:

1. **Generate Your Own Local Keystore & Certificate (Never Commit Keys)**:
   - Use the official OpenHarmony **DevEco Studio** or command-line `hap-sign-tool` to create a local development keystore (`.p12`), CSR, and debug signing profile (`.p7b`) for your own test device UDID/certificate.
   - Store keystores and passwords strictly outside Git repositories.
2. **Sign Your Built Package Locally**:
   ```bash
   java -jar hap-sign-tool.jar sign-app      -keyAlias "your-debug-key"      -signAlg "SHA256withECDSA"      -mode "localSign"      -appCertFile "local-dev-cert.cer"      -profileFile "local-dev-profile.p7b"      -inFile "entry-default-unsigned.hap"      -keystoreFile "local-dev.p12"      -outFile "entry-default-signed.hap"
   ```
   *(Enter keystore passwords interactively or via local environment prompts; never paste them into scripts or Issues.)*
3. **Install via `hdc`**:
   ```bash
   hdc install -r entry-default-signed.hap
   ```
4. **Common Install Errors**:
   - `error: failed to install bundle`: Check signature validity, target API version compatibility, and free space on `/data` (`hdc shell df -h /data`).
   - `signature verification failed`: Confirm the `.p7b` profile matches your build's bundle name, signing certificate, and device identifier.
   - `parse bundle failed`: Rebuild with matching `module.json5` metadata and confirm the `.hap` file was transferred intact.

---

## 3. Standard Diagnostic Log Capture (`hilog`, `dmesg`, `faultlogger`)

Collect focused, bounded logs right after reproducing the issue (redirect large logs to a local disk folder rather than terminal paste):

```bash
mkdir -p ./paeonia-diag && cd ./paeonia-diag

# 1. Basic system & kernel snapshot (non-destructive, read-only)
hdc shell "uname -a; cat /proc/cmdline; getenforce; df -h" > sysinfo.txt

# 2. Kernel ring buffer (driver probe, DRM/KMS, USB, SELinux AVCs)
hdc shell "dmesg" > dmesg.txt

# 3. OpenHarmony HiLog snapshot (press Ctrl+C after reproducing if streaming)
hdc hilog > hilog.txt

# 4. List recent crash / watchdog dumps in faultlogger (copy only relevant files)
hdc shell "ls -lt /data/log/faultlog/faultlogger/ | head -n 30" > faultlog_list.txt
# Pull one specific crash log once identified:
# hdc file recv /data/log/faultlog/faultlogger/<crash-file-name> .
```

::: tip Reproduce Cleanly
For intermittent crashes or display glitches, note: (1) device codename and kernel version (`uname -r`), (2) exact reproduction steps, (3) whether the issue happens on cold boot or resume, and (4) the timestamp window matching `hilog.txt` and `dmesg.txt`.
:::

For early-boot hangs before `hdc` starts, check [`PaeoniaOS/recovery`](/tools/recovery) (`rec_log_export`) or persistent `misc+0x1000` / USB ACM logs described in [Device Porting Guide (Stage 0)](/guide/porting-guide).

---

## 4. Mandatory Pre-Submission Privacy Redaction Checklist

Before attaching any log to GitHub Issues, Discussions, or public chats, inspect and scrub **every** item below:

- [ ] **Device Serial Numbers**: Replace real USB/fastboot/ro.serialno values with `<SERIAL>`.
- [ ] **IMEI / IMSI / ICCID / MEID / UDID**: Remove cellular and hardware identifiers (`<IMEI>`, `<UDID>`).
- [ ] **Wi-Fi SSID & PSK / Passwords**: Scrub network names, passphrases, hotspot credentials, and private tokens.
- [ ] **MAC Addresses & Public/WAN IPv4/IPv6**: Replace real MACs with `02:00:00:00:00:00` and non-loopback IPs with `<IP>`.
- [ ] **Personal Paths, Emails & Phone Numbers**: Strip local host usernames (`/home/<user>/`, `/Users/<user>/`), emails, and phone numbers.
- [ ] **Signing Keys & API Tokens**: Never upload `.p12`, `.pem`, `.key`, `.cer`, `ghp_*`, or debug profile secrets.
- [ ] **Location & Personal Content**: Scrub GPS coordinates, SMS/call logs, contact data, and screenshots containing personal notifications or accounts.

See [Compliance & BYOF Policy](/legal/compliance) for public repository hygiene standards.
