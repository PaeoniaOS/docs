# CI Builds & Local Compilation

Public GitHub Actions CI only compiles and tests open-source repositories. Local BYOF synthesis (**Route B (Local BYOF)**) runs on the device owner's workstation outside Git so public repos hold 0 bytes of proprietary binaries.

<div class="paeonia-diagram-wrap">
  <img src="/diagrams/byof-build-flow-light.svg" alt="PaeoniaOS Dual-Route Build and Offline Verification Flow" class="vp-diagram-light" />
  <img src="/diagrams/byof-build-flow-dark.svg" alt="PaeoniaOS Dual-Route Build and Offline Verification Flow" class="vp-diagram-dark" />
</div>

<p class="paeonia-diagram-caption"><a href="/diagrams/byof-build-flow-light.svg" target="_blank" rel="noopener">Open Light SVG</a> | <a href="/diagrams/byof-build-flow-dark.svg" target="_blank" rel="noopener">Open Dark SVG</a></p>

## Build Domains

| Build Domain | Execution Host | Allowed Inputs | Outputs & Hosting |
| :--- | :--- | :--- | :--- |
| Pure open-source repository CI | GitHub Actions (`ubuntu-latest` / Ubuntu 24.04) | Public UTF-8 source, open headers, pure-text `.dts` overlays, synthetic test fixtures | Host unit tests, sanitizers (`ASan`/`UBSan`/`TSan`), static docs site (`paeoniaos.com`), source-provenance artifacts |
| Route B (Local BYOF) synthesis | Device owner's Linux workstation (outside Git) | Open-source PaeoniaOS repos plus local read-only partitions dumped from the owner's unlocked device | Local test images flashed only by the owner; never uploaded to GitHub or public mirrors |

## Public Repository CI Workflows

Every published repository validates pull requests with open toolchains (`clang`, `python3`, `dtc`, `node`) and `PaeoniaOS/.github/.github/workflows/reusable-hygiene-gate.yml@main` (DCO 1.1, zero-blob check, visibility fuse). Additional repositories (`ohos-kernel-drivers`, `mesa-ohos`, `devices`, and graduated `PaeoniaOS-Devices` repos) run the same hygiene gate on every push and PR.

| Repository | CI Checks | Local Equivalent |
| :--- | :--- | :--- |
| [`PaeoniaOS/PaeoniaOS`](https://github.com/PaeoniaOS/PaeoniaOS) | `ci.yml`: Hygiene/DCO gate, manifest & CLI unit tests, `./paeonia` smoke checks | `python3 -B -m unittest discover -s tests -v && ./paeonia init --device xiaomi/dijun --dry-run` |
| [`PaeoniaOS/docs`](https://github.com/PaeoniaOS/docs) | `hygiene-pr.yml` + `deploy-pages.yml`: Hygiene/DCO gate, VitePress dead-link check, `dist/CNAME` (`paeoniaos.com`) & `dist/robots.txt` check, Pages deploy | `npm install && npm run docs:build && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/core`](https://github.com/PaeoniaOS/core) | Hygiene/DCO gate + native `bootanimation` CPU self-test | `python3 scripts/check_hygiene.py && make -C device-parts/bootanimation/native-player test-cpu` |
| [`PaeoniaOS/recovery`](https://github.com/PaeoniaOS/recovery) | Hygiene/DCO gate + 3-mode host verification (`Normal`, `ASan+UBSan+LSan`, `TSan`) with `-D_FORTIFY_SOURCE=3` | `make CC=clang verify` |
| [`PaeoniaOS/builder`](https://github.com/PaeoniaOS/builder) | Entrypoint checks (`paeonia-builder` / `uniohos-builder`), manifest schema tests, hygiene gate | `python3 -m unittest discover -s tests -v && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/gki-sdk`](https://github.com/PaeoniaOS/gki-sdk) | Pure-Python unit tests (zero third-party dependencies) & hygiene gate | `python3 -m unittest discover -s tests -v && python3 scripts/check_hygiene.py` |
| [`PaeoniaOS/plugin`](https://github.com/PaeoniaOS/plugin) | Hygiene gate + `SINK=generic` and `SINK=xring-o1` builds & host sanitizer tests | `make hygiene && make all && make test` |
| [`PaeoniaOS-Devices/xiaomi-xring-o1-kernel`](https://github.com/PaeoniaOS-Devices/xiaomi-xring-o1-kernel) | DeviceTree overlay compilation (`dtc`), `dtbo.img` pack check, public-readiness audit | `make overlays && make dtboimg-hmos && make verify` |

## Local BYOF Build Steps

When assembling images locally for your own unlocked device (**Route B (Local BYOF)**):

1. Keep dumped device partitions (`vendor_a`, `odm_a`, `vendor_boot_a`, `dtbo_a`) in a private directory outside every Git checkout (`PAEONIA_WORK_DIR`).
2. Run offline verification gates before flashing:
   - `paeonia-builder validate-device devices/<vendor>/<codename>/device.yaml`
   - `paeonia-builder byof-plan --device devices/<vendor>/<codename>/device.yaml --dry-run`
   - `gki-abi-gate` and `gki-kcfi-ko-gate` from [`PaeoniaOS/gki-sdk`](/tools/gki-sdk)
3. Pack read-only logical images with the unified 16-worker EROFS profile (`mkfs.erofs --workers=16 -b4096 -C65536 --MZ=id -zlz4hc,level=12:zstd,level=9 -Eztailpacking`, without `-Ededupe`), then check `R1 == R2` determinism and `fsck.erofs`.
4. Flash to the inactive target slot following [Flashing & Anti-Brick Guide](/ops/).

::: info Zero Proprietary Binary Distribution
`PaeoniaOS` and `PaeoniaOS-Devices` do not distribute closed-source firmware blobs, commercial system images, or prebuilt ROM packages via Git or GitHub Releases. See [Compliance & BYOF Policy](/legal/compliance).
:::
