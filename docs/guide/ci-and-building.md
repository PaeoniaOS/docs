# CI Builds & Local Compilation

This page clarifies what **PaeoniaOS** builds autonomously in public GitHub Actions CI versus what happens strictly on a device owner's local workstation (Approach B BYOF), keeping all public repositories free of proprietary vendor binaries.

## 1. Two Build Domains at a Glance

| Build Domain | Where It Runs | Inputs Allowed | Outputs & Hosting |
| :--- | :--- | :--- | :--- |
| **Pure Open-Source Repository CI** | GitHub Actions (`ubuntu-latest` / Ubuntu 24.04) | Public UTF-8 source code, open headers, pure-text `.dts` overlays, and synthetic test fixtures | Verified host tests, sanitizer passes (`ASan`/`UBSan`/`TSan`), static docs site (`paeoniaos.com`), and source-provenance open artifacts |
| **Local BYOF Synthesis (Approach B)** | Device owner's own Linux workstation (outside Git) | Open-source PaeoniaOS repos **plus** local read-only partitions dumped from the user's own unlocked device | Local test images flashed only by the device owner; **never uploaded** to GitHub or community mirrors |

## 2. Autonomous CI Workflows Across Core Repositories

Every published repository validates pull requests automatically using open toolchains (`clang`, `python3`, `dtc`, `node`):

| Repository | CI Workflow Highlights | Key Local Equivalent |
| :--- | :--- | :--- |
| [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `hygiene-pr.yml` + `deploy-pages.yml`: Hygiene/DCO gate, VitePress dead-link check, `dist/CNAME` (`paeoniaos.com`) & `dist/robots.txt` check, GitHub Pages deploy | `npm install && npm run docs:build && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | Hygiene/DCO gate + native `bootanimation` CPU self-test | `python3 scripts/check_hygiene.py && make -C device-parts/bootanimation/native-player test-cpu` |
| [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | Hygiene/DCO gate + 3-mode host verification (`Normal`, `ASan+UBSan+LSan`, `TSan`) with `-D_FORTIFY_SOURCE=3` | `make CC=clang verify` |
| [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | Entrypoint checks (`paeonia-builder` / `uniohos-builder`), manifest schema tests, hygiene gate | `python3 -m unittest discover -s tests -v && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | Pure-Python unit tests (zero third-party dependencies) & hygiene gate | `python3 -m unittest discover -s tests -v && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | Hygiene gate + `SINK=generic` and `SINK=xring-o1` builds & host sanitizer tests | `make hygiene && make all && make test` |
| [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | DeviceTree overlay compilation (`dtc`), `dtbo.img` pack check, and public-readiness audit | `make overlays && make dtboimg-hmos && make verify` |

## 3. Reproducible Local BYOF Boundary

If you are building locally for your own unlocked hardware (Approach B):

1. Keep all dumped device partitions (`vendor_a`, `odm_a`, `vendor_boot_a`, `dtbo_a`) in a private directory outside every Git checkout (`PAEONIA_WORK_DIR`).
2. Run offline verification gates **before** flashing:
   - `paeonia-builder validate-device devices/<vendor>/<codename>/device.yaml`
   - `paeonia-builder byof-plan --device devices/<vendor>/<codename>/device.yaml --dry-run`
   - `gki-abi-gate` and `gki-kcfi-ko-gate` from [`PaeoniaOS/gki-sdk`](/tools/gki-sdk)
3. Pack read-only logical images using the unified 16-worker EROFS profile (`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`, without `-Ededupe`), checking `R1 == R2` reproducibility and `fsck.erofs`.
4. Follow the [Flashing & Anti-Brick Guide](/ops/) strictly when deploying to the target inactive slot.

::: info Zero Proprietary Binary Distribution
Neither `PaeoniaOS` nor `PaeoniaOS-Devices` distributes closed-source firmware blobs, commercial system images, or prebuilt ROM packages via Git or GitHub Releases. See [Compliance & BYOF Policy](/legal/compliance) for full rules.
:::
