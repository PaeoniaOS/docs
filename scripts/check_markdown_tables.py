#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# SPDX-License-Identifier: Apache-2.0
"""Offline Markdown table layout, syntax, symmetry, and public-link hygiene gate."""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

PRIVATE_LINK_RE = re.compile(
    r"\]\(https?://github\.com/PaeoniaOS(?:-Devices)?/[^)\s]*(?:-overlay|-firmware|-private|-dev|qualcomm-common|qualcomm-sm\d+|qualcomm-sdm\d+|mediatek-mt\d+|apple-a9-)[^)\s]*\)",
    re.I,
)
TEAM_MENTION_RE = re.compile(r"@[A-Za-z0-9_-]+/team-[A-Za-z0-9_-]+")
MIDDLE_DOT_RE = re.compile(r"[\u00b7\u30fb]")
FORBIDDEN_STORE_RE = re.compile(
    r"paeonia" + r"-store|github\.com/PaeoniaOS/unio" + r"deck",
    re.I,
)


def vis_len(text: str) -> int:
    return sum(2 if ord(ch) > 127 else 1 for ch in text)


def split_cells(row: str) -> list[str]:
    s = row.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|") and not s.endswith(r"\|"):
        s = s[:-1]
    return re.split(r"(?<!\\)\|", s)


def scan_file(rel: str, text: str) -> tuple[list[dict], list[str]]:
    lines = text.splitlines()
    tables: list[dict] = []
    hygiene_errors: list[str] = []

    if PRIVATE_LINK_RE.search(text):
        hygiene_errors.append(f"private_clickable_link:{rel}")
    if TEAM_MENTION_RE.search(text):
        hygiene_errors.append(f"org_team_mention:{rel}")
    if MIDDLE_DOT_RE.search(text):
        hygiene_errors.append(f"middle_dot_char:{rel}")
    if FORBIDDEN_STORE_RE.search(text):
        hygiene_errors.append(f"forbidden_private_slug:{rel}")

    in_code = False
    code_fence = ""
    i = 0
    while i < len(lines):
        line = lines[i]
        m_fence = re.match(r"^\s*(`{3,}|~{3,})", line)
        if m_fence:
            f = m_fence.group(1)
            if not in_code:
                in_code = True
                code_fence = f[0] * len(f)
            elif line.strip().startswith(code_fence[0] * len(code_fence)):
                in_code = False
                code_fence = ""
            i += 1
            continue
        if in_code:
            i += 1
            continue

        if (
            i + 1 < len(lines)
            and "|" in line
            and re.match(r"^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$", lines[i + 1])
        ):
            start = i + 1
            if i > 0:
                prev = lines[i - 1].strip()
                if prev and not prev.startswith(("#", ">", "-", "<")) and "|" not in prev:
                    hygiene_errors.append(f"missing_blank_line_before_table:{rel}:L{start}")

            tbl_lines = [lines[i], lines[i + 1]]
            j = i + 2
            while j < len(lines) and "|" in lines[j] and lines[j].strip() != "":
                if re.match(r"^\s*(`{3,}|~{3,})", lines[j]):
                    break
                tbl_lines.append(lines[j])
                j += 1

            header_cells = split_cells(tbl_lines[0])
            sep_cells = split_cells(tbl_lines[1])
            col_count = len(header_cells)
            max_vis_row = max(vis_len(r) for r in tbl_lines)
            max_vis_cell = 0
            max_inline_code = 0
            max_url_len = 0
            has_html = False
            col_mismatch: list[tuple[int, int]] = []
            bad_pipes: list[tuple[int, str]] = []

            for idx, row in enumerate(tbl_lines):
                if idx == 1:
                    continue
                cells = split_cells(row)
                if len(cells) != col_count:
                    col_mismatch.append((start + idx, len(cells)))
                for cell in cells:
                    c = cell.strip()
                    vl = vis_len(c)
                    if vl > max_vis_cell:
                        max_vis_cell = vl
                    for cm in re.finditer(r"`([^`]+)`", c):
                        ct = cm.group(1)
                        if len(ct) > max_inline_code:
                            max_inline_code = len(ct)
                        if "|" in ct and r"\|" not in ct:
                            bad_pipes.append((start + idx, ct[:40]))
                    for um in re.finditer(r"https?://\S+", c):
                        if len(um.group(0)) > max_url_len:
                            max_url_len = len(um.group(0))
                    if re.search(r"<(br|code|a|img|div|span|table|ul|li|details)\b", c, re.I):
                        has_html = True

            issues: list[str] = []
            severity = "OK"
            if len(sep_cells) != col_count or col_mismatch:
                issues.append(f"col_mismatch:{col_mismatch[:3]}")
                severity = "P0-syntax"
            if bad_pipes:
                issues.append(f"unescaped_pipe_in_code:{bad_pipes[:3]}")
                severity = "P0-syntax"
            if col_count >= 7:
                issues.append(f"too_many_cols:{col_count}")
                if severity == "OK":
                    severity = "P1-overflow"
            elif col_count >= 5:
                issues.append(f"wide_cols:{col_count}")
                if severity == "OK":
                    severity = "P2-wide"
            if max_inline_code >= 50:
                issues.append(f"long_inline_code:{max_inline_code}")
                if severity in ("OK", "P2-wide"):
                    severity = "P1-overflow"
            if max_url_len >= 65:
                issues.append(f"long_url:{max_url_len}")
                if severity == "OK":
                    severity = "P2-wide"
            if max_vis_row >= 200 or max_vis_cell >= 120:
                issues.append(f"wide_row_or_cell:{max_vis_row}/{max_vis_cell}")
                if severity in ("OK", "P2-wide"):
                    severity = "P1-overflow"
            elif max_vis_row >= 140 or max_vis_cell >= 85:
                issues.append(f"medium_wide:{max_vis_row}/{max_vis_cell}")
                if severity == "OK":
                    severity = "P2-wide"
            if has_html:
                issues.append("html_in_cell")

            tables.append({
                "file": rel,
                "start_line": start,
                "end_line": j,
                "cols": col_count,
                "rows": len(tbl_lines) - 2,
                "max_vis_row": max_vis_row,
                "max_vis_cell": max_vis_cell,
                "max_inline_code": max_inline_code,
                "severity": severity,
                "issues": issues,
            })
            i = j
            continue
        i += 1

    return tables, hygiene_errors


def check_bilingual_symmetry(root: Path) -> list[str]:
    docs_dir = root / "docs"
    zh_dir = docs_dir / "zh"
    if not (docs_dir.is_dir() and zh_dir.is_dir()):
        return []
    en_pages = {
        p.relative_to(docs_dir).as_posix()
        for p in docs_dir.rglob("*.md")
        if "zh" not in p.relative_to(docs_dir).parts
        and ".vitepress" not in p.parts
        and "node_modules" not in p.parts
    }
    zh_pages = {
        p.relative_to(zh_dir).as_posix()
        for p in zh_dir.rglob("*.md")
        if ".vitepress" not in p.parts and "node_modules" not in p.parts
    }
    errs: list[str] = []
    for only_en in sorted(en_pages - zh_pages):
        errs.append(f"missing_zh_mirror:{only_en}")
    for only_zh in sorted(zh_pages - en_pages):
        errs.append(f"missing_en_mirror:{only_zh}")
    return errs


def main() -> int:
    default_root = Path(__file__).resolve().parents[1]
    ap = argparse.ArgumentParser(description="Audit Markdown tables, syntax, and bilingual symmetry.")
    ap.add_argument("--root", default=str(default_root), help="Repository root to scan")
    ap.add_argument("--json", dest="as_json", action="store_true", help="Emit JSON summary")
    ap.add_argument("--strict-p2", action="store_true", help="Fail on P2-wide tables as well")
    args = ap.parse_args()

    root = Path(args.root).resolve()
    all_tables: list[dict] = []
    hygiene_errors: list[str] = []

    for mf in sorted(root.rglob("*.md")):
        if any(part in (".git", "node_modules", ".vitepress", "dist", "build") for part in mf.parts):
            continue
        rel = mf.relative_to(root).as_posix()
        tbls, errs = scan_file(rel, mf.read_text(encoding="utf-8", errors="replace"))
        all_tables.extend(tbls)
        hygiene_errors.extend(errs)

    sym_errors = check_bilingual_symmetry(root)
    hygiene_errors.extend(sym_errors)

    counts = Counter(t["severity"] for t in all_tables)
    p0 = counts.get("P0-syntax", 0)
    p1 = counts.get("P1-overflow", 0)
    p2 = counts.get("P2-wide", 0)
    ok = counts.get("OK", 0)
    total = len(all_tables)

    summary = {
        "root": str(root),
        "total_tables": total,
        "ok": ok,
        "p2_wide": p2,
        "p1_overflow": p1,
        "p0_syntax": p0,
        "healthy_ratio": round((ok / total) * 100.0, 2) if total else 100.0,
        "hygiene_errors": hygiene_errors,
        "non_ok_tables": [t for t in all_tables if t["severity"] != "OK"],
    }

    if args.as_json:
        print(json.dumps(summary, ensure_ascii=False, indent=2))
    else:
        print(
            f"tables={total} ok={ok} p2={p2} p1={p1} p0={p0} "
            f"healthy_pct={summary['healthy_ratio']}% hygiene_errors={len(hygiene_errors)}"
        )
        for t in summary["non_ok_tables"]:
            print(f"  [{t['severity']}] {t['file']}:L{t['start_line']}-{t['end_line']} {t['issues']}")
        for err in hygiene_errors:
            print(f"  [HYGIENE] {err}", file=sys.stderr)

    failed = p0 > 0 or p1 > 0 or len(hygiene_errors) > 0 or (args.strict_p2 and p2 > 0)
    if failed:
        return 1
    if not args.as_json:
        print("PAEONIA_MARKDOWN_TABLE_GATE=PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
