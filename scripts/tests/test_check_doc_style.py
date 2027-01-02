#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# SPDX-License-Identifier: Apache-2.0
"""Unit, boundary, and negative tests for scripts/check_doc_style.py (PEP 420, python3 -O -B)."""

from __future__ import annotations

import io
import json
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path

from scripts import check_doc_style

REPO_ROOT = Path(__file__).resolve().parents[2]


def _write_text(base: Path, rel: str, content: str) -> Path:
    target = base / rel
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")
    return target


def _seed_clean_repo(root: Path) -> None:
    _write_text(
        root,
        "CONTRIBUTING-DOCS.md",
        "# Docs Spec\n\n"
        "Banned examples documented here: `很多人`, `一文看懂`, `Many people think`, `In conclusion`.\n"
        "Private repos MUST use inline code only: `PaeoniaOS-Devices/qualcomm-common`.\n",
    )
    _write_text(
        root,
        "docs/porting/index.md",
        "# Port a Device\n\n"
        "## Overview\n\nNormative guidance with `PaeoniaOS-Devices/qualcomm-common`.\n\n"
        "```bash\n## bash comment inside fence\n# Many people think this is code\n```\n\n"
        "## Roadmap\n\nSee [Core](https://github.com/PaeoniaOS/core).\n",
    )
    _write_text(
        root,
        "docs/zh/porting/index.md",
        "# 移植新设备\n\n"
        "## 概览\n\n规范说明与 `PaeoniaOS-Devices/qualcomm-common`。\n\n"
        "```bash\n## 代码块内的注释\n# 很多人 综上所述 不会误报\n```\n\n"
        "## 路线图\n\n参考 [Core](https://github.com/PaeoniaOS/core)。\n",
    )


class TestCheckDocStyle(unittest.TestCase):
    def test_real_repository_passes(self) -> None:
        report = check_doc_style.run_gate(REPO_ROOT)
        self.assertTrue(report["ok"], f"Real repo failures: {report['failures']}")
        self.assertGreaterEqual(report["paired_porting_pages"], 4)
        self.assertIn("stages.md", report["declared_generated_exempt"])
        self.assertIn("sync-guide.md", report["declared_generated_exempt"])

    def test_clean_synthetic_repo_and_cli_json(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _seed_clean_repo(root)
            buf = io.StringIO()
            with redirect_stdout(buf):
                rc = check_doc_style.main(["--root", str(root), "--json"])
            self.assertEqual(rc, 0)
            payload = json.loads(buf.getvalue())
            self.assertTrue(payload["ok"])
            self.assertEqual(payload["paired_porting_pages"], 1)
            self.assertEqual(payload["failures"], [])

    def test_boundary_ssot_generated_stages_exempt(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _seed_clean_repo(root)
            # Generated stages.md with different H2 counts is explicitly exempted
            _write_text(root, "docs/porting/stages.md", "# Stages\n\n## A\n\n## B\n")
            _write_text(root, "docs/zh/porting/stages.md", "# 阶段\n\n## 甲\n")
            report = check_doc_style.run_gate(root)
            self.assertTrue(report["ok"], f"Unexpected failures: {report['failures']}")
            self.assertEqual(report["exempt_generated_porting"], ["stages.md"])

    def test_negative_middle_dots_in_zh_and_contributing(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _seed_clean_repo(root)
            _write_text(root, "docs/zh/guide/sample.md", "# 示例\n\n禁止出现A\u00b7B间隔号。\n")
            _write_text(root, "CONTRIBUTING-DOCS.md", "# Spec\n\nBad katakana dot\u30fbhere.\n")
            report = check_doc_style.run_gate(root)
            self.assertFalse(report["ok"])
            self.assertTrue(any("middle_dot_char:docs/zh/guide/sample.md:L3" in f for f in report["failures"]))
            self.assertTrue(any("middle_dot_char:CONTRIBUTING-DOCS.md:L3" in f for f in report["failures"]))

    def test_negative_zh_colloquial_and_ai_phrases_in_porting(self) -> None:
        banned_samples = [
            "很多人以为可以直接刷入。",
            "不少新手会在这里出错。",
            "这是一篇一文看懂的博客。",
            "整个流程其实很简单。",
            "开发阶段踩坑无数。",
            "综上所述，配置完成。",
            "总而言之，这样更好。",
            "众所周知，内核很复杂。",
            "值得注意的是，权限可能变化。",
            "让我们一起来看看下面的代码。",
            "随着鸿蒙生态的不断发展，移植越来越重要。",
        ]
        for idx, sentence in enumerate(banned_samples):
            with tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                _seed_clean_repo(root)
                _write_text(root, "docs/porting/ch.md", "# Chapter\n\n## Scope\n\nNormative body.\n")
                _write_text(root, "docs/zh/porting/ch.md", f"# 章节\n\n## 范围\n\n{sentence}\n")
                report = check_doc_style.run_gate(root)
                self.assertFalse(report["ok"], f"Case {idx} should fail: {sentence}")
                self.assertTrue(
                    any("forbidden_zh_style_phrase:docs/zh/porting/ch.md:" in f for f in report["failures"]),
                    f"Missing ZH style error for {sentence}: {report['failures']}",
                )

    def test_negative_en_colloquial_and_ai_phrases_in_porting(self) -> None:
        banned_samples = [
            "Many people think this step is optional.",
            "In conclusion, the kernel boots cleanly.",
            "It is worth noting that permissions differ.",
            "Let's dive in and inspect the config.",
            "As we all know, ABI checks matter.",
            "Simply put, run this command.",
        ]
        for idx, sentence in enumerate(banned_samples):
            with tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                _seed_clean_repo(root)
                _write_text(root, "docs/porting/ch.md", f"# Chapter\n\n## Scope\n\n{sentence}\n")
                _write_text(root, "docs/zh/porting/ch.md", "# 章节\n\n## 范围\n\n客观技术规范正文。\n")
                report = check_doc_style.run_gate(root)
                self.assertFalse(report["ok"], f"Case {idx} should fail: {sentence}")
                self.assertTrue(
                    any("forbidden_en_style_phrase:docs/porting/ch.md:" in f for f in report["failures"]),
                    f"Missing EN style error for {sentence}: {report['failures']}",
                )

    def test_negative_porting_file_set_and_h2_symmetry(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _seed_clean_repo(root)
            _write_text(root, "docs/porting/only-en.md", "# Only EN\n\n## A\n")
            _write_text(root, "docs/zh/porting/only-zh.md", "# 仅中文\n\n## 甲\n")
            _write_text(root, "docs/porting/h2-diff.md", "# Diff\n\n## One\n\n## Two\n")
            _write_text(root, "docs/zh/porting/h2-diff.md", "# 差异\n\n## 一\n")
            report = check_doc_style.run_gate(root)
            self.assertFalse(report["ok"])
            self.assertIn("missing_zh_porting:docs/zh/porting/only-en.md", report["failures"])
            self.assertIn("missing_en_porting:docs/porting/only-zh.md", report["failures"])
            self.assertIn("porting_h2_count_mismatch:h2-diff.md:en=2,zh=1", report["failures"])

    def test_negative_nr04_private_clickable_urls(self) -> None:
        restricted_store = "paeonia" + "-store"
        private_urls = [
            "https://github.com/PaeoniaOS-Devices/xiaomi-dijun-overlay",
            "https://github.com/PaeoniaOS-Devices/xiaomi-dijun-firmware.git",
            "https://github.com/PaeoniaOS-Devices/qualcomm-common",
            "https://github.com/PaeoniaOS-Devices/qualcomm-sm8550-bsp",
            "https://github.com/PaeoniaOS/porters-hub",
            "https://github.com/PaeoniaOS/.github-private",
            f"https://github.com/PaeoniaOS/{restricted_store}",
            "https://github.com/PaeoniaOS-Devices/xiaomi-dijun%2doverlay",
            "https://raw.githubusercontent.com/PaeoniaOS-Devices/xiaomi-dijun-dev/main/README.md",
            "git@github.com:PaeoniaOS-Devices/xiaomi-dijun-private.git",
        ]
        for url in private_urls:
            with tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                _seed_clean_repo(root)
                _write_text(root, "docs/porting/index.md", f"# Port\n\n## A\n\nSee [repo]({url}).\n\n## B\n")
                report = check_doc_style.run_gate(root)
                self.assertFalse(report["ok"], f"Private URL must fail NR-04: {url}")
                self.assertTrue(
                    any("private_repo_url_nr04:docs/porting/index.md:" in f for f in report["failures"]),
                    f"Missing NR-04 error for {url}: {report['failures']}",
                )

        # Private URL inside a fenced code block must also fail NR-04
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _seed_clean_repo(root)
            _write_text(
                root,
                "docs/porting/index.md",
                "# Port\n\n## A\n\n```bash\ngit clone https://github.com/PaeoniaOS-Devices/xiaomi-dijun-overlay.git\n```\n\n## B\n",
            )
            report = check_doc_style.run_gate(root)
            self.assertFalse(report["ok"])
            self.assertTrue(any("private_repo_url_nr04:docs/porting/index.md:L6:" in f for f in report["failures"]))

    def test_negative_symlink_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _seed_clean_repo(root)
            outside = _write_text(root.parent, "outside_doc_style_test.md", "# Outside\n")
            try:
                (root / "docs" / "porting" / "evil-link.md").symlink_to(outside)
                report = check_doc_style.run_gate(root)
                self.assertFalse(report["ok"])
                self.assertTrue(
                    any("symlink_rejected:docs/porting/evil-link.md" in f for f in report["failures"]),
                    f"Expected symlink_rejected, got {report['failures']}",
                )
            finally:
                outside.unlink(missing_ok=True)


if __name__ == "__main__":
    unittest.main()
