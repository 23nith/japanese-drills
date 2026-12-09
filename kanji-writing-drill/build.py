#!/usr/bin/env python3
"""Rebuild the kanji writing drill's word list from the vocab drills.

Run it after changing the noun, verb or adjective vocab drill:

    python3 kanji-writing-drill/build.py

It reads the words and sets from the three vocab drills, the per-box readings
from readings.txt, and the stroke shapes from KanjiVG, and writes words.js and
strokes.js next to this file. Stroke files are downloaded once from KanjiVG on
GitHub and kept in .kanjivg-cache/ (not committed).

It stops with a message, and writes nothing, if a word with kanji has no line in
readings.txt, if a line does not spell its word, or if a character has no
KanjiVG data.
"""
import json
import re
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CACHE = HERE / ".kanjivg-cache"
KANJIVG_URL = "https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/{:05x}.svg"

CATEGORIES = [
    ("noun", "Nouns", "noun-vocab-drill/drill.html"),
    ("verb", "Verbs", "verb-vocab-drill/drill.html"),
    ("adjective", "Adjectives", "adjective-vocab-drill/drill.html"),
]


def is_kanji(c):
    return "一" <= c <= "鿿" or c == "々"


def is_kana(c):
    return "぀" <= c <= "ヿ"


def needs_strokes(c):
    """Characters written in a box. Anything else (the T in Tシャツ) is printed."""
    return is_kanji(c) or is_kana(c)


def js_string(s, field):
    m = re.search(field + r':\s*"((?:[^"\\]|\\.)*)"', s)
    return m.group(1) if m else None


def read_vocab(path):
    src = (ROOT / path).read_text(encoding="utf-8")
    items = {}
    for line in src.splitlines():
        line = line.strip()
        if not line.startswith("{ id:"):
            continue
        item_id = js_string(line, "id")
        items[item_id] = {
            "en": js_string(line, "en"),
            "kana": js_string(line, "kana"),
            "kanji": js_string(line, "kanji") or "",
        }
    block = re.search(r"const SETS = \{(.*?)\n\};", src, re.S)
    if not block:
        sys.exit(f"{path}: could not find its SETS")
    sets = []
    for m in re.finditer(r"^\s*(\d+):\s*\{(.*)\},?\s*$", block.group(1), re.M):
        body = m.group(2)
        ids = re.findall(r'"([^"]+)"', re.search(r"ids:\s*\[(.*?)\]", body).group(1))
        sets.append({
            "num": int(m.group(1)),
            "group": js_string(body, "group"),
            "title": js_string(body, "title"),
            "ids": ids,
        })
    return items, sets


def read_readings():
    pieces, aliases = {}, {}
    for n, raw in enumerate((HERE / "readings.txt").read_text(encoding="utf-8").splitlines(), 1):
        line = raw.split("#", 1)[0].strip()
        if not line:
            continue
        if " = " in line:
            entry, rest = line.split(" = ", 1)
            aliases[entry.strip()] = [v.strip() for v in rest.split("|")]
            continue
        word, *tokens = line.split()
        parts = []
        for t in tokens:
            text, _, reading = t.partition(":")
            parts.append([text, reading])
        if "".join(p[0] for p in parts) != word:
            sys.exit(f"readings.txt line {n}: the pieces do not spell {word}")
        for text, reading in parts:
            if reading and not all(is_kanji(c) for c in text):
                sys.exit(f"readings.txt line {n}: {text}:{reading} has a reading but is not all kanji")
            if not reading and any(is_kanji(c) for c in text):
                sys.exit(f"readings.txt line {n}: kanji {text} in {word} has no reading")
        pieces[word] = parts
    return pieces, aliases


def kana_of(parts):
    return "".join(reading or text for text, reading in parts)


def strokes_for(c):
    CACHE.mkdir(exist_ok=True)
    f = CACHE / f"{ord(c):05x}.svg"
    if not f.exists():
        try:
            with urllib.request.urlopen(KANJIVG_URL.format(ord(c)), timeout=20) as r:
                f.write_bytes(r.read())
        except Exception as e:  # noqa: BLE001 - report and stop below
            return None, str(e)
    svg = f.read_text(encoding="utf-8")
    found = re.findall(r'<path id="kvg:[0-9a-f]+-s(\d+)"[^>]*?\sd="([^"]+)"', svg)
    if not found:
        return None, "no strokes in file"
    return [d for _, d in sorted(found, key=lambda x: int(x[0]))], None


def main():
    pieces, aliases = read_readings()
    used = set()
    problems = []
    categories, words = [], {}

    for key, label, path in CATEGORIES:
        items, sets = read_vocab(path)
        categories.append({"key": key, "label": label, "sets": [
            {**s, "ids": [f"{key}:{i}" for i in s["ids"]]} for s in sets]})
        for set_ in sets:
            for item_id in set_["ids"]:
                it = items.get(item_id)
                if not it:
                    problems.append(f"{path}: set {set_['num']} lists {item_id}, which has no entry")
                    continue
                kanji, kana = it["kanji"], it["kana"].replace("（", "").replace("）", "")
                if not kanji:
                    variants = [[[kana, ""]]]
                else:
                    names = aliases.get(kanji, [kanji])
                    variants = []
                    for name in names:
                        if name not in pieces:
                            problems.append(f"readings.txt: no line for {name} ({key} {item_id})")
                            continue
                        used.add(name)
                        variants.append(pieces[name])
                        # Entries with alternatives (雨／雪が降る) have no single kana to check.
                        if name == kanji and kana_of(pieces[name]) != kana:
                            problems.append(
                                f"readings.txt: {name} reads {kana_of(pieces[name])}, "
                                f"but the {key} drill has {kana}")
                    used.update(names)
                words[f"{key}:{item_id}"] = {
                    "en": it["en"],
                    "kanaOnly": not kanji,
                    "variants": variants,
                }

    for word in pieces:
        if word not in used:
            print(f"note: readings.txt has {word}, which no vocab drill uses", file=sys.stderr)

    chars = sorted({c for w in words.values() for v in w["variants"] for t, _ in v for c in t
                    if needs_strokes(c)})
    strokes = {}
    for c in chars:
        s, err = strokes_for(c)
        if s is None:
            problems.append(f"KanjiVG: no stroke data for {c} (U+{ord(c):04X}): {err}")
        else:
            strokes[c] = s

    if problems:
        print("Nothing written. Fix these first:", file=sys.stderr)
        for p in problems:
            print("  " + p, file=sys.stderr)
        sys.exit(1)

    head = "// Generated by build.py from the noun, verb and adjective vocab drills. Do not edit.\n"
    (HERE / "words.js").write_text(
        head
        + "// WORDS: variants lists ways to write the word (one, or e.g. 雨が降る and 雪が降る);\n"
        + "// each is a list of [text, reading] pieces, reading \"\" for kana.\n"
        + "const CATEGORIES = " + json.dumps(categories, ensure_ascii=False) + ";\n"
        + "const WORDS = " + json.dumps(words, ensure_ascii=False, indent=0) + ";\n",
        encoding="utf-8")
    (HERE / "strokes.js").write_text(
        head
        + "// Stroke data from KanjiVG (https://kanjivg.tagaini.net), CC BY-SA 3.0, by Ulrich Apel.\n"
        + "// Paths use KanjiVG's 109 x 109 grid, one entry per stroke, in stroke order.\n"
        + "const STROKES = " + json.dumps(strokes, ensure_ascii=False, indent=0) + ";\n",
        encoding="utf-8")
    n_kana = sum(w["kanaOnly"] for w in words.values())
    print(f"{len(words)} words ({n_kana} with no kanji), {len(strokes)} characters. "
          f"Wrote words.js and strokes.js.")


if __name__ == "__main__":
    main()
