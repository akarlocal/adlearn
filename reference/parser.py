#!/usr/bin/env python3
"""ADLearn v1.0 reference parser. Zero dependencies.

Parses ADLearn text (with or without a fenced code block, with @subject or the
@pelajaran alias) into a dict. Raise AdlearnError on invalid documents so
apps can show a precise message.

Usage: python3 parser.py FILE
"""
from __future__ import annotations
import json
import re
import sys

HEADER = "@adlearn 1.0"
META_RE = re.compile(r"^@(subject|pelajaran)\s+(.+)$")


class AdlearnError(ValueError):
    pass


def strip_fences(text: str) -> str:
    lines = [ln.rstrip() for ln in text.strip().splitlines()]
    if lines and lines[0].startswith("```"):
        lines = lines[1:]
    if lines and lines[-1].startswith("```"):
        lines = lines[:-1]
    return "\n".join(lines)


def parse(text: str) -> dict:
    doc = {"format": "ADLEARN", "version": "1.0", "subject": "", "chapters": []}
    lines = strip_fences(text).splitlines()
    if not lines or lines[0].strip() != HEADER:
        raise AdlearnError(
            'Not an ADLEARN document. First line must be "@adlearn 1.0".'
        )
    m = META_RE.match(lines[1].strip()) if len(lines) > 1 else None
    if not m:
        raise AdlearnError(
            'Second line must be "@subject <name>" (or the "@pelajaran" alias).'
        )
    doc["subject"] = m.group(2).strip()

    chapter = None
    for raw in lines[2:]:
        ln = raw.strip()
        if not ln:
            continue
        if ln.startswith("##"):
            raise AdlearnError(
                f'Heading "{ln[:40]}..." uses more than one hash; exactly one "#" is allowed.'
            )
        if ln.startswith("# "):
            chapter = {"title": ln[2:].strip(), "summary": "", "points": []}
            doc["chapters"].append(chapter)
        elif ln.startswith("- ") and chapter is not None:
            chapter["points"].append(ln[2:].strip())
        elif chapter is not None and not chapter["summary"]:
            chapter["summary"] = ln
        elif chapter is not None:
            # Tolerate paragraphs that were hard-wrapped: append to summary.
            chapter["summary"] += " " + ln
        else:
            raise AdlearnError(f"Unexpected line before the first chapter: {ln[:40]!r}")

    if not doc["chapters"]:
        raise AdlearnError("No chapters found: expected at least one '# ' heading.")
    for c in doc["chapters"]:
        if not c["summary"]:
            raise AdlearnError(f'Chapter "{c["title"]}" has no summary paragraph.')
    return doc


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(2)
    print(json.dumps(parse(open(sys.argv[1], encoding="utf-8").read()), indent=2, ensure_ascii=False))
