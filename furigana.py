#!/usr/bin/env python3
"""Fill in the furigana (fu:) of the sentence drills.

Every sentence in a drill's sentences.js has jp, the Japanese, and ja, the
romaji. This script lines the two up to work out how each kanji word is read
and writes it next to jp, e.g.

    jp: "毎日学校に行きます。", fu: "毎日=まいにち 学校=がっこう 行=い",

The pairs are in order; the drill page searches for each kanji word in turn,
so the same pairs also fit the plain-form sentence the page works out.

    python3 furigana.py            fill in missing fu: and report problems
    python3 furigana.py --redo     work out every fu: again
    python3 furigana.py --list     also print every kanji word and reading

A sentence it can't line up (the romaji says something the Japanese doesn't,
a reading it can't tell apart) is reported and left without fu: — write that
fu: by hand. Readings the romaji spells loosely (booshi for ぼうし) go in
FIXED below.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).parent
DRILLS = ["adjective-conjugation-drill", "adverb-drill", "preposition-drill",
          "te-form-compound-sentence-drill"]

# Readings the romaji can't give right (the drills write ee / oo for the long
# vowels えい / おう).
FIXED = {
    "帽子": "ぼうし",
    "時": "とき",
    "停": "てい",
}
# e-row kana + え is read えい (sensee → せんせい) except in these words.
KEEP_EE = {"姉"}

KANJI = re.compile(r"[㐀-鿿々〆ヶ]+")

# --- romaji → hiragana -------------------------------------------------------
SYL = {
    "a": "あ", "i": "い", "u": "う", "e": "え", "o": "お",
    "ka": "か", "ki": "き", "ku": "く", "ke": "け", "ko": "こ",
    "ga": "が", "gi": "ぎ", "gu": "ぐ", "ge": "げ", "go": "ご",
    "sa": "さ", "shi": "し", "si": "し", "su": "す", "se": "せ", "so": "そ",
    "za": "ざ", "ji": "じ", "zi": "じ", "zu": "ず", "ze": "ぜ", "zo": "ぞ",
    "ta": "た", "chi": "ち", "ti": "ち", "tsu": "つ", "tu": "つ", "te": "て", "to": "と",
    "da": "だ", "di": "ぢ", "du": "づ", "de": "で", "do": "ど",
    "na": "な", "ni": "に", "nu": "ぬ", "ne": "ね", "no": "の",
    "ha": "は", "hi": "ひ", "fu": "ふ", "hu": "ふ", "he": "へ", "ho": "ほ",
    "ba": "ば", "bi": "び", "bu": "ぶ", "be": "べ", "bo": "ぼ",
    "pa": "ぱ", "pi": "ぴ", "pu": "ぷ", "pe": "ぺ", "po": "ぽ",
    "ma": "ま", "mi": "み", "mu": "む", "me": "め", "mo": "も",
    "ya": "や", "yu": "ゆ", "yo": "よ",
    "ra": "ら", "ri": "り", "ru": "る", "re": "れ", "ro": "ろ",
    "wa": "わ", "wo": "を",
    "fa": "ふぁ", "fi": "ふぃ", "fe": "ふぇ", "fo": "ふぉ",
}
for c, k in [("k", "き"), ("g", "ぎ"), ("n", "に"), ("h", "ひ"), ("b", "び"),
             ("p", "ぴ"), ("m", "み"), ("r", "り")]:
    for v, s in [("a", "ゃ"), ("u", "ゅ"), ("o", "ょ")]:
        SYL[c + "y" + v] = k + s
for c, k in [("sh", "し"), ("ch", "ち"), ("j", "じ")]:
    for v, s in [("a", "ゃ"), ("u", "ゅ"), ("o", "ょ"), ("e", "ぇ")]:
        SYL[c + v] = k + s


def romaji_word(w):
    out, i = "", 0
    while i < len(w):
        if w[i] == "'":
            i += 1
            continue
        if w[i] == "n" and (i + 1 == len(w) or w[i + 1] not in "aiueoy"):
            out += "ん"
            i += 1
            continue
        if i + 1 < len(w) and w[i] == w[i + 1] and w[i] not in "aiueon":
            out += "っ"
            i += 1
            continue
        if w.startswith("tch", i):
            out += "っ"
            i += 1
            continue
        for n in (3, 2, 1):
            if w[i:i + n] in SYL:
                out += SYL[w[i:i + n]]
                i += n
                break
        else:
            return None
    return out


def romaji_kana(s):
    words = re.sub(r"[.,!?]", " ", s.lower()).split()
    kana = [romaji_word(w) for w in words]
    return None if None in kana else "".join(kana)


# --- lining up ---------------------------------------------------------------
def kata_to_hira(c):
    return chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c


ALT = {"は": "はわ", "へ": "へえ", "を": "をお", "ー": "あいうえお", "づ": "づず"}


def tokens(jp):
    """The Japanese as a list of ('kanji', word) / ('any',) / ('lit', chars)."""
    out = []
    for m in re.finditer(r"([㐀-鿿々〆ヶ]+)|([A-Za-zＡ-Ｚａ-ｚ゠-ヿ]+)|(.)", jp):
        if m.group(1):
            out.append(("kanji", m.group(1)))
        elif m.group(2):
            out.append(("any",))
        else:
            c = kata_to_hira(m.group(3))
            if c in "。、？！ 　「」":
                continue
            out.append(("lit", ALT.get(c, c)))
    return out


def solutions(toks, kana, limit=2):
    """Every way the tokens can spell kana (up to limit): lists of readings."""
    found = []
    sys.setrecursionlimit(10000)

    def go(t, k, acc):
        if len(found) >= limit:
            return
        if t == len(toks):
            if k == len(kana):
                found.append(list(acc))
            return
        tok = toks[t]
        if tok[0] == "lit":
            if k < len(kana) and kana[k] in tok[1]:
                go(t + 1, k + 1, acc)
            return
        for end in range(k + 1, len(kana) + 1):
            if tok[0] == "kanji":
                acc.append((tok[1], kana[k:end]))
            go(t + 1, end, acc)
            if tok[0] == "kanji":
                acc.pop()

    go(0, 0, [])
    return found


def fix_reading(word, r):
    if word in FIXED:
        return FIXED[word]
    if word not in KEEP_EE:
        r = re.sub(r"([えけげせぜてでねへべぺめれ])え", r"\1い", r)
    return r


def expand(pattern):
    m = re.search(r"\{([^{}]*)\}|\(([^()]*)\)", pattern)
    if not m:
        return [re.sub(r"\s+", " ", pattern).strip()]
    choices = m.group(1).split("|") if m.group(1) is not None else [m.group(2), ""]
    return [x for c in choices
            for x in expand(pattern[:m.start()] + c + pattern[m.end():])]


def candidates(jp, romajis):
    """Every way of reading jp's kanji words that fits one of the romajis."""
    toks = tokens(jp)
    if not any(t[0] == "kanji" for t in toks):
        return [[]]
    if re.match(r"(私|ぼく)は", jp):    # the drills leave out a leading watashi wa
        romajis = romajis + ["watashi wa " + r for r in romajis]
    out = []
    for ro in romajis:
        kana = romaji_kana(ro)
        if kana is None:
            continue
        for sol in solutions(toks, kana, limit=8):
            sol = [(w, fix_reading(w, r)) for w, r in sol]
            if sol not in out:
                out.append(sol)
    return out


def oddness(sol):
    """How unlikely the readings look: 1-3 kana a kanji is usual."""
    return sum(max(0, len(r) - 3 * len(w)) + max(0, len(w) - len(r)) for w, r in sol)


def choose(cands, freq):
    """The likeliest reading: readings seen in other sentences, then usual lengths."""
    def score(sol):
        return sum(freq.get(p, 0) for p in sol) - 5 * oddness(sol)
    ranked = sorted(cands, key=score, reverse=True)
    tie = len(ranked) > 1 and score(ranked[0]) == score(ranked[1])
    return ranked[0], tie


# --- the sentence files ------------------------------------------------------
STR = r'"(?:[^"\\]|\\.)*"'


def field(block, name):
    m = re.search(rf"\b{name}: ({STR}|\[(?:\s*{STR}\s*,?)*\s*\])", block)
    if not m:
        return None
    v = m.group(1)
    return re.findall(STR, v) if v.startswith("[") else [v]


def unq(s):
    return s[1:-1].replace('\\"', '"')


def split_known(pairs, known):
    """Split a run of kanji words (毎日学校) into the words it is made of."""
    out = []
    for w, r in pairs:
        out.extend(split_run(w, r, known) or [(w, r)])
    return out


def split_run(w, r, known):
    """w read r as two or more words: each one seen on its own elsewhere with
    that reading, or (at most one) a word of 2+ kanji not seen alone."""
    best = None

    def go(i, k, acc, unknown):
        nonlocal best
        if i == len(w):
            if k == len(r) and len(acc) > 1 and (best is None or unknown < best[1]):
                best = (list(acc), unknown)
            return
        for j in range(i + 1, len(w) + 1):
            piece = w[i:j]
            if piece == w:
                continue
            read = known.get(piece)
            if read is not None and r.startswith(read, k):
                go(j, k + len(read), acc + [(piece, read)], unknown)
            elif j - i >= 2 and unknown == 0:
                # the rest of the reading up to where a known word starts
                for e in range(k + 1, len(r) + 1):
                    go(j, e, acc + [(piece, r[k:e])], 1)

    go(0, 0, [], 0)
    return best[0] if best else None


def covers(text, pairs):
    """Every kanji word of text is read by pairs, found in order."""
    pos, got = 0, []
    for w, _ in pairs:
        i = text.find(w, pos)
        if i < 0:
            continue
        got.append((i, i + len(w)))
        pos = i + len(w)
    for m in KANJI.finditer(text):
        if not any(a <= m.start() and m.end() <= b for a, b in got):
            # a run read in pieces is covered when its pieces touch
            spans = [(a, b) for a, b in got if m.start() <= a and b <= m.end()]
            spans.sort()
            if not spans or spans[0][0] != m.start() or spans[-1][1] != m.end() or \
               any(spans[i][1] != spans[i + 1][0] for i in range(len(spans) - 1)):
                return False
    return True


def main():
    redo = "--redo" in sys.argv
    listing = "--list" in sys.argv
    problems, all_pairs = [], {}
    work = []   # (path, text, [(block start, block end, jp, pairs or None)])
    for d in DRILLS:
        path = ROOT / d / "sentences.js"
        text = path.read_text(encoding="utf-8")
        start = text.index("const SENTENCES")
        starts = [m.start() for m in re.finditer(r"^  \{ en:", text[start:], re.M)]
        end_list = text.index("\n];", start)
        items = []
        for n, s in enumerate(starts):
            a = start + s
            b = start + starts[n + 1] if n + 1 < len(starts) else end_list
            block = text[a:b]
            jp = field(block, "jp")
            if not jp:
                problems.append(f"{d}: no jp: in {block.splitlines()[0][:70]}")
                continue
            jp = unq(jp[0])
            fu = field(block, "fu")
            if fu and not redo:
                pairs = [tuple(p.split("=", 1)) for p in unq(fu[0]).split()]
                items.append((a, b, jp, pairs, False))
                continue
            romajis = [x for v in field(block, "ja") for x in expand(unq(v))]
            cands = candidates(jp, romajis)
            if not cands:
                problems.append(f"{d}: {jp}  ({romajis[0]}): the romaji doesn't fit the Japanese")
            items.append((a, b, jp, cands, True))
        work.append((d, path, text, items))

    # How often each reading comes up, to pick between candidates.
    freq = {}
    for _, _, _, items in work:
        for *_, got, new in items:
            sols = got if new else [got]
            for sol in sols:
                for p in sol:
                    freq[p] = freq.get(p, 0) + 1 / len(sols)
    for _, _, _, items in work:
        for n, (a, b, jp, got, new) in enumerate(items):
            if new and got:
                pairs, tie = choose(got, freq)
                if tie:
                    problems.append(f"{jp}: can't tell which reading; picked " +
                                    " ".join(f"{w}={r}" for w, r in pairs))
                items[n] = (a, b, jp, pairs, new)
            elif new:
                items[n] = (a, b, jp, None, new)

    # Words seen on their own, for splitting runs like 毎日学校.
    known = {}
    for _, _, _, items in work:
        for *_, pairs, _ in items:
            for w, r in pairs or []:
                if freq.get((w, r), 0) >= 1:
                    known.setdefault(w, r)

    for d, path, text, items in work:
        out, last = [], 0
        for a, b, jp, pairs, new in items:
            if pairs is None:
                continue
            pairs = split_known(pairs, known)
            block = text[a:b]
            for plj in field(block, "plj") or []:
                if not covers(unq(plj), pairs):
                    problems.append(f"{d}: {unq(plj)}: plj has kanji that jp: doesn't")
            for w, r in pairs:
                all_pairs.setdefault((w, r), []).append(jp)
            if not new:
                continue
            fu = " ".join(f"{w}={r}" for w, r in pairs)
            block = re.sub(rf" fu: {STR},", "", block)
            m = re.search(rf"\bjp: {STR}", block)
            if block[m.end()] == ",":
                block = block[:m.end() + 1] + f' fu: "{fu}",' + block[m.end() + 1:]
            else:
                block = block[:m.end()] + f', fu: "{fu}"' + block[m.end():]
            out.append(text[last:a])
            out.append(block)
            last = b
        out.append(text[last:])
        new_text = "".join(out)
        if new_text != text:
            path.write_text(new_text, encoding="utf-8")

    by_word = {}
    for (w, r), jps in all_pairs.items():
        by_word.setdefault(w, []).append((r, len(jps), jps[0]))
    notes = []
    for w, rs in sorted(by_word.items()):
        if len(rs) > 1:   # often right (後ろ うし / 後で あと), but worth a look
            notes.append(f"{w} is read more than one way: " +
                         ", ".join(f"{r} ×{n} ({ex})" for r, n, ex in rs))
    if listing:
        for w, rs in sorted(by_word.items(), key=lambda x: -sum(n for _, n, _ in x[1])):
            print(w, " ".join(f"{r}×{n}" for r, n, _ in rs))
    for p in notes:
        print("·", p)
    for p in problems:
        print("!", p)
    print(f"{len(problems)} problem(s).")


if __name__ == "__main__":
    main()
