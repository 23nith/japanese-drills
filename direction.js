// direction.js: the "English → Romaji / Romaji → English" switch shared by the
// drills.
//
// English → Romaji is the normal drill. Romaji → English shows the Japanese
// (in romaji) and you type what it means. English answers are checked
// loosely (case, punctuation, a/an/the, "to" before a verb, contractions and
// anything in brackets are ignored). When your words don't match the model
// answer, you see it side by side with yours and mark it yourself: ✓ (Y) if
// yours means the same, ✗ (N) if not.
//
// In a drill (after the page's markup, before the drill's own script):
//   Direction.reverse                true when drilling Romaji → English
//   Direction.hintSuffix()           Voice.hintSuffix (Japanese or English 🎤)
//   Direction.matchWord(given, ens)  vocab: given fits one of the glosses in ens
//                                    ("big; large", "to see / watch" …)
//   Direction.matchSentence(given, en)  sentences: same words as en
//   Direction.selfGrade(state, headEl)  after an unmatched answer was scored
//                                    wrong: ask the learner; ✓ turns it right
//                                    (state.correct, last history entry, #score)
//   Direction.onChange(fn)           run fn when the switch changes
// The switch goes after the setup screen's first <p class="sub">. Give that
// paragraph a data-reverse="…" text to show instead when reversed.
//
// Sentence drills with Japanese script (jp, and fu for the furigana) also get
// a "Romaji / Kanji + kana" switch for Romaji → English, and a furigana one:
//   Direction.offerKanji()           call once, before the page has loaded
//   Direction.onScriptChange(fn)     run fn when either is switched (the switch
//                                    is also shown in the drill, above the prompt)
//   Direction.kanji                  true when the prompt is kanji + kana
//   Direction.writeJapanese(el, jp, fu, mark)
//                                    put jp in el, with furigana if switched on;
//                                    mark: kana to highlight (first match)
// fu lists each kanji word and its reading in order: "毎日=まいにち 行=い"
// (furigana.py works them out). They are found in jp one after another, so
// the same fu fits the plain-form sentence a drill works out from jp.

(function () {
  const KEY = "drill-direction:" + location.pathname.replace(/[^/]*$/, "");
  let reverse = false;
  try { reverse = localStorage.getItem(KEY) === "ro-en"; } catch (_) {}
  const SCRIPT_KEY = KEY.replace("drill-direction:", "drill-script:");
  const FURI_KEY = KEY.replace("drill-direction:", "drill-furigana:");
  let kanjiOffered = false, kanji = false, furigana = false;
  try {
    kanji = localStorage.getItem(SCRIPT_KEY) === "kanji";
    furigana = localStorage.getItem(FURI_KEY) === "on";
  } catch (_) {}
  const listeners = [];

  const CSS = `
    .dir-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: -8px 0 22px; }
    .dir-row .dir-title { font-size: 13px; font-weight: 600; color: var(--accent); }
    .dir-seg { display: inline-flex; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
    .dir-seg label { padding: 7px 14px; cursor: pointer; font-size: 14px; border-right: 1px solid var(--line); }
    .dir-seg label:last-child { border-right: none; }
    .dir-seg input { display: none; }
    .dir-seg label:has(input:checked) { background: var(--accent); color: #fff; }
    html[data-theme=dark] .dir-seg label:has(input:checked) { background: #c4523d; }
    .feedback.check { background: var(--line); color: var(--ink); }
    .grade-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
    .grade-row button {
      font: inherit; font-size: 14px; padding: 7px 14px; border-radius: 8px; cursor: pointer;
      background: var(--card); color: var(--ink); border: 1px solid var(--line);
    }
    .grade-row button:hover { border-color: var(--ink); }
    .feedback .yours { display: block; font-size: 14px; margin-top: 4px; }
    .script-row { margin-top: -12px; }
    .script-row.in-drill { margin: 0 0 12px; justify-content: flex-end; }
    .script-row.in-drill .dir-seg label { padding: 4px 10px; font-size: 13px; }
    html:not(.dir-reverse) .script-row { display: none; }
    .script-row .furi-seg.hidden { display: none; }
    .jp-text { line-height: 1.9; }
    .jp-text ruby rt { font-size: 0.5em; font-weight: 400; opacity: 0.75; }
  `;

  // --- Japanese script and furigana -----------------------------------------
  // 来 is read き, く or こ depending on the ending after it.
  function comeReading(next) {
    return "なよいらさ".includes(next || "") ? "こ" : "るれ".includes(next || "") ? "く" : "き";
  }

  function writeJapanese(el, jp, fu, mark) {
    el.textContent = "";
    el.classList.add("jp-text");
    let marked = !mark;
    const text = t => {
      const i = marked ? -1 : t.indexOf(mark);
      if (i < 0) { if (t) el.append(t); return; }
      marked = true;
      const m = document.createElement("mark");
      m.className = "adv";
      m.textContent = mark;
      el.append(t.slice(0, i), m, t.slice(i + mark.length));
    };
    const pairs = furigana && fu ? fu.split(/\s+/).filter(Boolean).map(p => p.split("=")) : [];
    let pos = 0;
    for (const [word, reading] of pairs) {
      const i = jp.indexOf(word, pos);
      if (i < 0 || !reading) continue;
      text(jp.slice(pos, i));
      const ruby = document.createElement("ruby");
      const rt = document.createElement("rt");
      rt.textContent = word === "来" && /^[きくこ]$/.test(reading) ? comeReading(jp[i + 1]) : reading;
      ruby.append(word, rt);
      el.append(ruby);
      pos = i + word.length;
    }
    text(jp.slice(pos));
  }

  function segment(name, options, current, onPick) {
    const seg = document.createElement("div");
    seg.className = "dir-seg";
    for (const [value, label] of options) {
      const l = document.createElement("label");
      const r = document.createElement("input");
      r.type = "radio";
      r.name = name;
      r.value = value;
      r.checked = value === current;
      r.onchange = () => onPick(value);
      l.append(r, " " + label);
      seg.appendChild(l);
    }
    return seg;
  }

  // The switch is on the setup screen and again, smaller, above the prompt
  // in the drill; both copies stay in step.
  const scriptListeners = [];
  function syncScript() {
    for (const r of document.querySelectorAll(".script-row input")) {
      r.checked = r.name.startsWith("drill-script") ? (r.value === "kanji") === kanji
        : (r.value === "on") === furigana;
    }
    for (const f of document.querySelectorAll(".script-row .furi-seg")) f.classList.toggle("hidden", !kanji);
  }
  function pickScript(changes) {
    if ("kanji" in changes) {
      kanji = changes.kanji;
      try { localStorage.setItem(SCRIPT_KEY, kanji ? "kanji" : "romaji"); } catch (_) {}
    }
    if ("furigana" in changes) {
      furigana = changes.furigana;
      try { localStorage.setItem(FURI_KEY, furigana ? "on" : "off"); } catch (_) {}
    }
    syncScript();
    listeners.forEach(fn => fn(reverse));
    scriptListeners.forEach(fn => fn());
  }

  function scriptRow(id, title) {
    const row = document.createElement("div");
    row.className = "dir-row script-row";
    if (title) {
      const t = document.createElement("span");
      t.className = "dir-title";
      t.textContent = title;
      row.append(t);
    }
    const script = segment("drill-script-" + id, [["romaji", "Romaji"], ["kanji", "Kanji + kana"]],
      kanji ? "kanji" : "romaji", v => pickScript({ kanji: v === "kanji" }));
    const furi = segment("drill-furigana-" + id, [["off", "No furigana"], ["on", "Furigana"]],
      furigana ? "on" : "off", v => pickScript({ furigana: v === "on" }));
    furi.classList.add("furi-seg");
    furi.classList.toggle("hidden", !kanji);
    row.append(script, furi);
    return row;
  }

  function mountScript(after) {
    after.after(scriptRow("setup", "Show Japanese as"));
    // In the drill: just above the prompt. Clicking it gives the focus back
    // to the answer box.
    const prompt = document.querySelector("#screen-drill #english");
    if (!prompt) return;
    const row = scriptRow("drill");
    row.classList.add("in-drill");
    row.addEventListener("change", () => {
      const a = document.getElementById("answer");
      if (a) a.focus();
    });
    const label = prompt.previousElementSibling;
    (label && label.classList.contains("label") ? label : prompt).before(row);
  }

  // --- English matching ----------------------------------------------------
  function normEn(s) {
    return s.toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/\([^)]*\)|（[^）]*）/g, " ")
      .replace(/\bcan't\b|\bcannot\b/g, "can not")
      .replace(/\bwon't\b/g, "will not")
      .replace(/\bshan't\b/g, "shall not")
      .replace(/\bain't\b/g, "is not")
      .replace(/n't\b/g, " not")
      .replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ll\b/g, " will")
      .replace(/'ve\b/g, " have").replace(/'d\b/g, " would")
      .replace(/\b(it|that|what|there|here|he|she|who|where|this|let)'s\b/g,
        (_, w) => w === "let" ? "let us" : w + " is")
      .replace(/'/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\b(a|an|the)\b/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  const dropTo = s => s.replace(/^to /, "");

  // Every accepted form of a gloss like "to go back; to return (home)".
  function glossForms(en) {
    const base = en.replace(/\([^)]*\)|（[^）]*）/g, " ");
    const out = new Set([dropTo(normEn(base))]);
    for (const part of base.split(/[;,/]/)) out.add(dropTo(normEn(part)));
    out.delete("");
    return out;
  }

  // Vocab: every part of what was typed ("big, large") fits one of the glosses.
  function matchWord(given, ens) {
    const forms = new Set();
    for (const en of [].concat(ens)) for (const f of glossForms(en)) forms.add(f);
    const whole = dropTo(normEn(given));
    if (forms.has(whole)) return true;
    const parts = given.replace(/\([^)]*\)/g, " ").split(/[;,/]/)
      .map(p => dropTo(normEn(p))).filter(Boolean);
    return parts.length > 0 && parts.every(p => forms.has(p));
  }

  function matchSentence(given, en) {
    return [].concat(en).some(e => normEn(e) === normEn(given));
  }

  // --- self-grading ----------------------------------------------------------
  let pending = null;   // { resolve } while waiting for ✓ / ✗

  function selfGrade(state, head) {
    const $ = id => document.getElementById(id);
    const fb = $("feedback"), go = $("go-btn"), hint = $("hint");
    const entry = state.history[state.history.length - 1];
    const afterHint = hint.textContent;
    fb.classList.remove("bad");
    fb.classList.add("check");
    if (head) head.textContent = "🤔 Compare with: ";
    if (entry && entry.given) {
      const yours = document.createElement("span");
      yours.className = "yours";
      yours.textContent = "You wrote: " + entry.given;
      (head && head.nextSibling ? head.nextSibling : head || fb).after(yours);
    }

    const row = document.createElement("div");
    row.className = "grade-row";
    const yes = document.createElement("button");
    yes.type = "button";
    yes.textContent = "✓ Mine means the same (Y)";
    const no = document.createElement("button");
    no.type = "button";
    no.textContent = "✗ I got it wrong (N)";
    for (const b of [yes, no]) b.addEventListener("pointerdown", e => e.preventDefault());
    row.append(yes, no);
    fb.appendChild(row);

    go.disabled = true;
    hint.textContent = "Does your answer mean the same? Press Y or N.";

    const resolve = ok => {
      if (!pending) return;
      pending = null;
      row.remove();
      fb.classList.remove("check");
      fb.classList.add(ok ? "ok" : "bad");
      if (head) head.textContent = ok ? "✅ Counted as correct. Model answer: " : "❌ Correct answer: ";
      if (ok) {
        state.correct++;
        if (entry) entry.ok = true;
        $("score").textContent = `${state.correct} / ${state.total}`;
      }
      go.disabled = false;
      hint.textContent = afterHint;
      $("answer").focus();
    };
    yes.onclick = () => resolve(true);
    no.onclick = () => resolve(false);
    pending = { resolve };
  }

  // While waiting, Enter does nothing (so it isn't skipped by accident) and
  // Y / N answer the question.
  document.addEventListener("keydown", e => {
    if (!pending) return;
    const k = e.key.toLowerCase();
    if (k === "enter") { e.preventDefault(); e.stopImmediatePropagation(); }
    else if (k === "y") { e.preventDefault(); pending.resolve(true); }
    else if (k === "n") { e.preventDefault(); pending.resolve(false); }
  }, true);
  // Ending the session while waiting leaves the answer marked wrong.
  document.addEventListener("click", e => {
    if (pending && e.target.closest && e.target.closest("#end-btn")) pending.resolve(false);
  }, true);

  // --- the switch ------------------------------------------------------------
  function apply() {
    document.documentElement.classList.toggle("dir-reverse", reverse);
    const sub = document.querySelector("#screen-pick p.sub");
    if (sub && sub.dataset.reverse) {
      if (sub.dataset.forward == null) sub.dataset.forward = sub.innerHTML;
      sub.innerHTML = reverse ? sub.dataset.reverse : sub.dataset.forward;
    }
    listeners.forEach(fn => fn(reverse));
  }

  function mount() {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    const sub = document.querySelector("#screen-pick p.sub");
    if (!sub) return;
    const row = document.createElement("div");
    row.className = "dir-row";
    const title = document.createElement("span");
    title.className = "dir-title";
    title.textContent = "Direction";
    const seg = document.createElement("div");
    seg.className = "dir-seg";
    for (const [value, text] of [["en-ro", "English → Romaji"], ["ro-en", "Romaji → English"]]) {
      const label = document.createElement("label");
      const r = document.createElement("input");
      r.type = "radio";
      r.name = "drill-direction";
      r.value = value;
      r.checked = (value === "ro-en") === reverse;
      r.onchange = () => {
        reverse = value === "ro-en";
        try { localStorage.setItem(KEY, value); } catch (_) {}
        apply();
      };
      label.append(r, " " + text);
      seg.appendChild(label);
    }
    row.append(title, seg);
    sub.after(row);
    if (kanjiOffered) mountScript(row);
    apply();
  }

  window.Direction = {
    get reverse() { return reverse; },
    hintSuffix: () => !window.Voice ? "" : reverse ? Voice.hintSuffixEnglish : Voice.hintSuffix,
    get kanji() { return reverse && kanjiOffered && kanji; },
    offerKanji() { kanjiOffered = true; },
    onScriptChange(fn) { scriptListeners.push(fn); },
    writeJapanese,
    matchWord, matchSentence, normEn, selfGrade,
    onChange(fn) { listeners.push(fn); },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
