**English** | [简体中文](README.zh-CN.md)

# UniOHOS/docs

Bilingual (**English + Simplified Chinese**) VitePress documentation portal for **UniOHOS**, published at https://uniohos.github.io/docs/ under [`CC-BY-4.0`](LICENSE) (`scripts/check_hygiene.py` and VitePress theme helpers are licensed under `Apache-2.0`).

## Portal Structure

- **Guide (`docs/guide/`, `docs/zh/guide/`)**: Quickstart & 14-repo map, `super` dynamic partition orchestration, Stage 0 to Stage 4 porting guide, Approach A vs Approach B (BYOF) workflow, and single-file hotbind testing.
- **Architecture (`docs/architecture/`, `docs/zh/architecture/`)**: Dual-organization layers, two-stage `switch_root` & tiered EROFS/F2FS storage, ARM64 `TPIDR_EL0` GPU bridge & isolated Bionic Sidecar, SELinux Day-0 `Enforcing=1` & standby model, and Recovery/Plugin isolation with inline theme-adaptive SVG diagrams.
- **Devices (`docs/devices/`, `docs/zh/devices/`)**: Objective engineering support matrix, detailed device datasheets (`Xiaomi 15S Pro / dijun` with open-source `XRING O1` companion links and `Huawei Qingyun L420x / qingyun-l420x`), and `device.yaml` schema reference (published at `docs/public/schemas/device.schema.json`).
- **Tools & Recovery (`docs/tools/`, `docs/zh/tools/`)**: CLI and module references for `UniOHOS/core`, `UniOHOS/builder`, all 9 `UniOHOS/gki-sdk` commands, `UniOHOS/recovery`, `UniOHOS/uniodeck`, and `UniOHOS/plugin`.
- **Compliance & Community (`docs/legal/`, `docs/community/`)**: Open-source compliance & BYOF policy, DCO 1.1 & team governance, troubleshooting FAQ, and upstream acknowledgements.

## Local Preview & Build

```bash
npm install
npm run docs:dev     # Start local bilingual preview server
npm run docs:build   # Build static site into docs/.vitepress/dist (verifies links & Vue SFCs)
python3 scripts/check_hygiene.py
```

- **Compliance & Contributing**: Source and configuration only (zero proprietary binaries); commits require DCO 1.1 sign-off (`git commit -s`). See [`LEGAL.md`](https://github.com/UniOHOS/.github/blob/main/LEGAL.md) and [`CONTRIBUTING.md`](https://github.com/UniOHOS/.github/blob/main/CONTRIBUTING.md).
- **Non-Affiliation**: Independent open-source community, not affiliated with any silicon or device vendor; brand names are used solely for hardware compatibility identification.
