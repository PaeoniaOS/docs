#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# SPDX-License-Identifier: Apache-2.0
"""Offline documentation style, normative tone, porting symmetry, and NR-04 gate.

Enforces:
  1. Zero Unicode middle-dot characters (U+00B7 / U+30FB) across docs/ (including
     docs/zh/), CONTRIBUTING-DOCS.md, and README*.md.
  2. Zero banned colloquial or AI filler phrases in docs/porting/ and
     docs/zh/porting/ (excluding explicitly declared SSOT-generated pages).
  3. 1:1 file-set and H2 heading-count alignment between docs/porting/ and
     docs/zh/porting/ (excluding explicitly declared SSOT-generated pages).
  4. Zero clickable private repository URLs (NR-04) across Markdown docs.
"""

from __future__ import annotations

import argparse
import json
import os
import posixpath
import re
import sys
from pathlib import Path
from typing import Any
from urllib.parse import unquote

# Explicit SSOT build-time generated porting pages (synced via docs-sources.json).
GENERATED_PORTING_EXEMPT: frozenset[str] = frozenset({"stages.md"})

MIDDLE_DOT_RE = re.compile(r"[\u00b7\u30fb]")
FENCE_OPEN_RE = re.compile(r"^[ \t]{0,3}(`{3,}|~{3,})")
H2_HEADING_RE = re.compile(r"^##[ \t]+\S")
INLINE_CODE_RE = re.compile(r"(`+)([^`]*?)\1")

_RESTRICTED_PRIVATE_SLUGS: frozenset[str] = frozenset({
    "qualcomm-common",
    "porters-hub",
    ".github-private",
    "paeonia-installer",
    "paeonia-native-metal",
    "paeonia-darwin",
    "paeonia" + "-store",
    "unio" + "deck",
})
_PRIVATE_SUFFIX_RE = re.compile(r"(?:-overlay|-firmware|-dev|-private)$", re.I)
_PRIVATE_PREFIX_RE = re.compile(
    r"^(?:qualcomm-sm\d+|qualcomm-sdm\d+|mediatek-mt\d+|apple-a9-)",
    re.I,
)
_CANDIDATE_GITHUB_URL_RE = re.compile(
    r"(?:https?:|git:)?//(?:www\.)?(?:github\.com\.?|raw\.githubusercontent\.com\.?|"
    r"api\.github\.com\.?|codeload\.github\.com\.?)/[^\s<>()\"'`\]]+|"
    r"git@github\.com:[A-Za-z0-9._/%-]+",
    re.I,
)

ZH_BANNED_STYLE_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("很多人", re.compile(r"很多人")),
    ("不少新手", re.compile(r"不少新手")),
    ("新手小白", re.compile(r"新手小白")),
    ("一文看懂", re.compile(r"一文看懂")),
    ("一文带你", re.compile(r"一文带你")),
    ("手把手教你", re.compile(r"手把手教你")),
    ("保姆级", re.compile(r"保姆级")),
    ("其实很简单", re.compile(r"其实很简单")),
    ("踩坑无数", re.compile(r"踩坑无数")),
    ("踩了无数坑", re.compile(r"踩了无数坑")),
    ("避坑指南", re.compile(r"避坑指南")),
    ("综上所述", re.compile(r"综上所述")),
    ("总而言之", re.compile(r"总而言之")),
    ("众所周知", re.compile(r"众所周知")),
    ("值得注意的是", re.compile(r"值得注意的是")),
    ("不可否认的是", re.compile(r"不可否认的是")),
    ("毋庸置疑", re.compile(r"毋庸置疑")),
    ("显而易见的是", re.compile(r"显而易见的是")),
    ("让我们一起来看看", re.compile(r"让我们一起来看看")),
    ("接下来我们来看看", re.compile(r"接下来我们来看看")),
    ("话不多说", re.compile(r"话不多说")),
    ("不仅如此，更重要的是", re.compile(r"不仅如此[，,]?\s*更重要的是")),
    ("随着...不断发展", re.compile(r"随着[^，。；\n]{1,20}不断发展")),
)

EN_BANNED_STYLE_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("Many people think", re.compile(r"\bmany\s+people\s+(?:think|believe|assume)\b", re.I)),
    ("Many beginners", re.compile(r"\bmany\s+beginners?\b", re.I)),
    ("In conclusion", re.compile(r"\bin\s+conclusion\b", re.I)),
    ("To sum up", re.compile(r"\bto\s+sum\s+up\b", re.I)),
    ("It is worth noting", re.compile(r"\bit(?:'s|\s+is)\s+worth\s+noting\b", re.I)),
    ("Let's dive in", re.compile(r"\blet(?:'s|\s+us)\s+dive\s+in\b", re.I)),
    ("Let's take a look", re.compile(r"\blet(?:'s|\s+us)\s+take\s+a\s+look\b", re.I)),
    ("As we all know", re.compile(r"\bas\s+we\s+all\s+know\b", re.I)),
    ("Needless to say", re.compile(r"\bneedless\s+to\s+say\b", re.I)),
    ("It goes without saying", re.compile(r"\bit\s+goes\s+without\s+saying\b", re.I)),
    ("Without further ado", re.compile(r"\bwithout\s+further\s+ado\b", re.I)),
    ("In this article", re.compile(r"\bin\s+this\s+(?:article|blog\s+post)\b", re.I)),
    ("Simply put", re.compile(r"\bsimply\s+put\b", re.I)),
    ("Actually quite simple", re.compile(r"\bactually\s+(?:quite|very)\s+simple\b", re.I)),
    ("Countless pitfalls", re.compile(r"\bcountless\s+pitfalls\b", re.I)),
    ("With the rapid development of", re.compile(r"\bwith\s+the\s+rapid\s+development\s+of\b", re.I)),
)

EXCLUDED_DIR_NAMES = frozenset({".git", "node_modules", ".vitepress", "dist", "build", "__pycache__"})


def _is_close_fence(line: str, fence_char: str, fence_len: int) -> bool:
    stripped = line.lstrip(" \t")
    if len(line) - len(stripped) > 3:
        return False
    tail = stripped.rstrip(" \t\r\n")
    return len(tail) >= fence_len and set(tail) == {fence_char}


def iter_non_fenced_lines(text: str) -> list[tuple[int, str]]:
    """Return 1-indexed (line_no, line) pairs outside CommonMark fenced code blocks."""
    out: list[tuple[int, str]] = []
    in_code = False
    fence_char = ""
    fence_len = 0
    for idx, line in enumerate(text.replace("\r\n", "\n").replace("\r", "\n").split("\n"), start=1):
        if not in_code:
            m = FENCE_OPEN_RE.match(line)
            if m:
                token = m.group(1)
                if token[0] == "~" or "`" not in line[m.end():]:
                    in_code = True
                    fence_char = token[0]
                    fence_len = len(token)
                    continue
            out.append((idx, line))
        elif _is_close_fence(line, fence_char, fence_len):
            in_code = False
            fence_char = ""
            fence_len = 0
    return out


def strip_inline_code(line: str) -> str:
    """Replace inline code spans with spaces while preserving surrounding text."""
    return INLINE_CODE_RE.sub(" ", line)


def _decode_twice(raw: str) -> str:
    once = unquote(raw)
    return unquote(once)


def _normalize_repo_segment(raw_repo: str) -> str:
    seg = raw_repo.strip().rstrip(".,;:!?)]}>")
    while seg.lower().endswith(".git"):
        seg = seg[:-4]
    return seg.rstrip("/")


def is_private_repo_slug(org: str, repo: str) -> bool:
    """Return True if (org, repo) targets a known PaeoniaOS private repository."""
    if org.lower() not in ("paeoniaos", "paeoniaos-devices"):
        return False
    clean_repo = _normalize_repo_segment(repo)
    if not clean_repo:
        return False
    low = clean_repo.lower()
    if low in _RESTRICTED_PRIVATE_SLUGS:
        return True
    if _PRIVATE_SUFFIX_RE.search(low) or _PRIVATE_PREFIX_RE.search(low):
        return True
    return False


def find_nr04_private_urls(line: str) -> list[str]:
    """Extract any clickable private PaeoniaOS GitHub URLs present on a single line."""
    hits: list[str] = []
    for match in _CANDIDATE_GITHUB_URL_RE.finditer(line):
        raw_url = match.group(0).rstrip(".,;:!?)]}>")
        decoded = _decode_twice(raw_url)
        if decoded.lower().startswith("git@github.com:"):
            path_part = decoded.split(":", 1)[1]
        else:
            no_scheme = re.sub(r"^(?:https?:|git:)?//", "", decoded, flags=re.I)
            slash_idx = no_scheme.find("/")
            if slash_idx < 0:
                continue
            host = no_scheme[:slash_idx].lower().rstrip(".")
            path_part = no_scheme[slash_idx + 1:]
            if host == "api.github.com":
                if not path_part.lower().startswith("repos/"):
                    continue
                path_part = path_part[len("repos/"):]
        norm_path = posixpath.normpath("/" + re.sub(r"/+", "/", path_part)).lstrip("/")
        parts = [p for p in norm_path.split("/") if p]
        if len(parts) < 2:
            continue
        org, repo = parts[0], parts[1]
        if is_private_repo_slug(org, repo):
            hits.append(raw_url)
    return hits


def load_generated_porting_exempt(root: Path) -> frozenset[str]:
    """Return explicitly exempted SSOT-generated porting filenames."""
    exempt = set(GENERATED_PORTING_EXEMPT)
    manifest_path = root / "docs-sources.json"
    if manifest_path.is_file() and not manifest_path.is_symlink():
        try:
            data = json.loads(manifest_path.read_text(encoding="utf-8"))
        except (OSError, UnicodeDecodeError, json.JSONDecodeError):
            data = None
        if isinstance(data, dict) and isinstance(data.get("entries"), list):
            for entry in data["entries"]:
                if not isinstance(entry, dict):
                    continue
                target = entry.get("target")
                if not isinstance(target, str):
                    continue
                for prefix in ("docs/porting/", "docs/zh/porting/"):
                    if target.startswith(prefix):
                        exempt.add(target[len(prefix):])
    return frozenset(exempt)


def _has_symlink_component(root: Path, target: Path) -> bool:
    rel = target.relative_to(root)
    cur = root
    for part in rel.parts:
        cur = cur / part
        if cur.is_symlink():
            return True
    return False


def _collect_md_files(root: Path, base: Path, errs: list[str]) -> list[Path]:
    found: list[Path] = []
    if not base.exists() and not base.is_symlink():
        return found
    if _has_symlink_component(root, base):
        errs.append(f"symlink_rejected:{base.relative_to(root).as_posix()}")
        return found
    for dp, dn, fn in os.walk(str(base)):
        dn[:] = sorted(d for d in dn if d not in EXCLUDED_DIR_NAMES)
        for dname in list(dn):
            dfull = Path(dp) / dname
            if dfull.is_symlink():
                errs.append(f"symlink_rejected:{dfull.relative_to(root).as_posix()}")
                dn.remove(dname)
        for name in sorted(fn):
            if not name.endswith(".md"):
                continue
            full = Path(dp) / name
            if full.is_symlink():
                errs.append(f"symlink_rejected:{full.relative_to(root).as_posix()}")
                continue
            found.append(full)
    return found


def _scan_middle_dots_and_nr04(root: Path, files: list[Path], errs: list[str]) -> None:
    for mf in files:
        rel = mf.relative_to(root).as_posix()
        text = mf.read_text(encoding="utf-8", errors="replace")
        for idx, line in enumerate(text.replace("\r\n", "\n").replace("\r", "\n").split("\n"), start=1):
            if MIDDLE_DOT_RE.search(line):
                errs.append(f"middle_dot_char:{rel}:L{idx}")
            for bad_url in find_nr04_private_urls(line):
                errs.append(f"private_repo_url_nr04:{rel}:L{idx}:{bad_url}")


def _scan_porting_style_and_h2(
    root: Path,
    exempt: frozenset[str],
    errs: list[str],
) -> tuple[int, list[str]]:
    en_dir = root / "docs" / "porting"
    zh_dir = root / "docs" / "zh" / "porting"
    en_files = _collect_md_files(root, en_dir, errs)
    zh_files = _collect_md_files(root, zh_dir, errs)

    en_map = {p.relative_to(en_dir).as_posix(): p for p in en_files}
    zh_map = {p.relative_to(zh_dir).as_posix(): p for p in zh_files}

    exempt_seen = sorted((set(en_map) | set(zh_map)) & set(exempt))
    for gen_rel in exempt_seen:
        if gen_rel in en_map and gen_rel not in zh_map:
            errs.append(f"missing_zh_generated_porting:docs/zh/porting/{gen_rel}")
        elif gen_rel in zh_map and gen_rel not in en_map:
            errs.append(f"missing_en_generated_porting:docs/porting/{gen_rel}")

    en_tracked = {k: v for k, v in en_map.items() if k not in exempt}
    zh_tracked = {k: v for k, v in zh_map.items() if k not in exempt}

    for only_en in sorted(set(en_tracked) - set(zh_tracked)):
        errs.append(f"missing_zh_porting:docs/zh/porting/{only_en}")
    for only_zh in sorted(set(zh_tracked) - set(en_tracked)):
        errs.append(f"missing_en_porting:docs/porting/{only_zh}")

    h2_counts_en: dict[str, int] = {}
    h2_counts_zh: dict[str, int] = {}

    for rel_key, mf in sorted(en_tracked.items()):
        rel = mf.relative_to(root).as_posix()
        text = mf.read_text(encoding="utf-8", errors="replace")
        h2_count = 0
        for idx, line in iter_non_fenced_lines(text):
            if H2_HEADING_RE.match(line):
                h2_count += 1
            prose = strip_inline_code(line)
            for label, rx in EN_BANNED_STYLE_PATTERNS:
                if rx.search(prose):
                    errs.append(f"forbidden_en_style_phrase:{rel}:L{idx}:{label}")
        h2_counts_en[rel_key] = h2_count

    for rel_key, mf in sorted(zh_tracked.items()):
        rel = mf.relative_to(root).as_posix()
        text = mf.read_text(encoding="utf-8", errors="replace")
        h2_count = 0
        for idx, line in iter_non_fenced_lines(text):
            if H2_HEADING_RE.match(line):
                h2_count += 1
            prose = strip_inline_code(line)
            for label, rx in ZH_BANNED_STYLE_PATTERNS:
                if rx.search(prose):
                    errs.append(f"forbidden_zh_style_phrase:{rel}:L{idx}:{label}")
        h2_counts_zh[rel_key] = h2_count

    paired = sorted(set(en_tracked) & set(zh_tracked))
    for rel_key in paired:
        en_n = h2_counts_en[rel_key]
        zh_n = h2_counts_zh[rel_key]
        if en_n != zh_n:
            errs.append(f"porting_h2_count_mismatch:{rel_key}:en={en_n},zh={zh_n}")

    return len(paired), exempt_seen


def run_gate(root: Path) -> dict[str, Any]:
    """Run all documentation style, symmetry, and NR-04 checks under root."""
    resolved = root.resolve()
    errs: list[str] = []
    exempt = load_generated_porting_exempt(resolved)

    scan_files = _collect_md_files(resolved, resolved / "docs", errs)
    for top_name in ("CONTRIBUTING-DOCS.md", "README.md", "README.zh-CN.md"):
        top_path = resolved / top_name
        if top_path.is_symlink():
            errs.append(f"symlink_rejected:{top_name}")
        elif top_path.is_file():
            scan_files.append(top_path)

    _scan_middle_dots_and_nr04(resolved, scan_files, errs)
    paired_porting, exempt_seen = _scan_porting_style_and_h2(resolved, exempt, errs)

    return {
        "ok": len(errs) == 0,
        "root": str(resolved),
        "scanned_markdown_files": len(scan_files),
        "paired_porting_pages": paired_porting,
        "exempt_generated_porting": exempt_seen,
        "declared_generated_exempt": sorted(exempt),
        "failures": errs,
    }


def main(argv: list[str] | None = None) -> int:
    default_root = Path(__file__).resolve().parents[1]
    ap = argparse.ArgumentParser(description="PaeoniaOS documentation style, symmetry, and NR-04 gate.")
    ap.add_argument("--root", default=str(default_root), help="Repository root to scan")
    ap.add_argument("--json", dest="as_json", action="store_true", help="Emit JSON report")
    args = ap.parse_args(argv)

    report = run_gate(Path(args.root))
    if args.as_json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return 0 if report["ok"] else 1

    print(
        f"doc_style: files={report['scanned_markdown_files']} "
        f"porting_pairs={report['paired_porting_pages']} "
        f"exempt_generated={','.join(report['exempt_generated_porting']) or 'none'} "
        f"failures={len(report['failures'])}"
    )
    if not report["ok"]:
        for item in report["failures"][:40]:
            print(f"  [STYLE] {item}", file=sys.stderr)
        return 1
    print("PAEONIA_DOC_STYLE_GATE=PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
