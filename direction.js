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
//   Direction.hintSuffix()           Voice.hintSuffix, or "" when reversed (no 🎤)
//   Direction.matchWord(given, ens)  vocab: given fits one of the glosses in ens
//                                    ("big; large", "to see / watch" …)
//   Direction.matchSentence(given, en)  sentences: same words as en
//   Direction.selfGrade(state, headEl)  after an unmatched answer was scored
//                                    wrong: ask the learner; ✓ turns it right
//                                    (state.correct, last history entry, #score)
//   Direction.onChange(fn)           run fn when the switch changes
// The switch goes after the setup screen's first <p class="sub">. Give that
// paragraph a data-reverse="…" text to show instead when reversed.

(function () {
  const KEY = "drill-direction:" + location.pathname.replace(/[^/]*$/, "");
  let reverse = false;
  try { reverse = localStorage.getItem(KEY) === "ro-en"; } catch (_) {}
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
    .dir-reverse .mic-btn { display: none; }
    .feedback.check { background: var(--line); color: var(--ink); }
    .grade-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
    .grade-row button {
      font: inherit; font-size: 14px; padding: 7px 14px; border-radius: 8px; cursor: pointer;
      background: var(--card); color: var(--ink); border: 1px solid var(--line);
    }
    .grade-row button:hover { border-color: var(--ink); }
    .feedback .yours { display: block; font-size: 14px; margin-top: 4px; }
  `;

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
    apply();
  }

  window.Direction = {
    get reverse() { return reverse; },
    hintSuffix: () => reverse || !window.Voice ? "" : Voice.hintSuffix,
    matchWord, matchSentence, normEn, selfGrade,
    onChange(fn) { listeners.push(fn); },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
