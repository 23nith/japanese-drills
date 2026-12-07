// voice.js: answer a drill by speaking Japanese.
//
// The browser's speech recognizer (Chrome, Edge, Safari; not Firefox) hears
// ja-JP and returns kanji + kana, e.g. "食べませんでした". kuromoji.js reads
// each word's kana, and kanaToRomaji() spells that in the same Hepburn romaji
// the drills use: "tabemasen deshita". The drill then checks it exactly as if
// it had been typed.
//
// kuromoji's dictionary (~18 MB) loads from a CDN the first time the mic is
// used; the browser caches it after that.
//
// In a drill (uses its #answer, #hint, #feedback and goAction()):
//   Voice.attach({
//     accepted: () => [...romaji answers for the current prompt],
//     norm:     s => comparable form of s (the drill's own normalizer),
//     accepts:  s => true if the drill would mark s correct (optional),
//     awaitingNext: () => state.awaitingNext,
//     goAction,
//   });
//   Voice.hintSuffix   text to add after "Press Enter to check."
//
// When a drill is switched to Romaji → English (direction.js), the 🎤 listens
// for English instead and puts what it heard straight into the answer box.

(function () {
  const KUROMOJI_JS = "https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/build/kuromoji.js";
  const KUROMOJI_DICT = "https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/dict/";

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  // --- kuromoji, loaded once on first use --------------------------------
  // kuromoji builds each dictionary URL with path.join, which squashes
  // "https://cdn…" to "https:/cdn…". On an https page (GitHub Pages) the
  // browser reads that as a path on the page's own site, so every file 404s.
  // Put the second slash back before the request goes out.
  const open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    if (typeof url === "string") url = url.replace(/^(https?):\/(?!\/)/, "$1://");
    return open.call(this, method, url, ...rest);
  };

  const LOAD_FAILED = "Could not load the Japanese dictionary. Check your connection and tap 🎤 to try again.";
  let tokenizerPromise = null;
  let tokenizerReady = false;
  function getTokenizer() {
    if (!tokenizerPromise) {
      tokenizerPromise = new Promise((resolve, reject) => {
        // kuromoji can fail without calling back (a 404 over HTTP/2 has an
        // empty status text, which it takes for success), so don't wait forever.
        const timer = setTimeout(() => reject(new Error(LOAD_FAILED)), 120000);
        const build = () => {
          window.kuromoji.builder({ dicPath: KUROMOJI_DICT }).build((err, t) => {
            clearTimeout(timer);
            if (err) reject(new Error(LOAD_FAILED)); else { tokenizerReady = true; resolve(t); }
          });
        };
        if (window.kuromoji) return build();
        const s = document.createElement("script");
        s.src = KUROMOJI_JS;
        s.onload = build;
        s.onerror = () => { clearTimeout(timer); reject(new Error(LOAD_FAILED)); };
        document.head.appendChild(s);
      }).catch(err => { tokenizerPromise = null; throw err; });
    }
    return tokenizerPromise;
  }

  // --- katakana → Hepburn romaji -----------------------------------------
  const DIGRAPHS = {
    キャ:"kya",キュ:"kyu",キョ:"kyo",ギャ:"gya",ギュ:"gyu",ギョ:"gyo",
    シャ:"sha",シュ:"shu",ショ:"sho",シェ:"she",ジャ:"ja",ジュ:"ju",ジョ:"jo",ジェ:"je",
    チャ:"cha",チュ:"chu",チョ:"cho",チェ:"che",ヂャ:"ja",ヂュ:"ju",ヂョ:"jo",
    ニャ:"nya",ニュ:"nyu",ニョ:"nyo",ヒャ:"hya",ヒュ:"hyu",ヒョ:"hyo",
    ビャ:"bya",ビュ:"byu",ビョ:"byo",ピャ:"pya",ピュ:"pyu",ピョ:"pyo",
    ミャ:"mya",ミュ:"myu",ミョ:"myo",リャ:"rya",リュ:"ryu",リョ:"ryo",
    ファ:"fa",フィ:"fi",フェ:"fe",フォ:"fo",ティ:"ti",ディ:"di",トゥ:"tu",ドゥ:"du",
    ウィ:"wi",ウェ:"we",ウォ:"wo",ヴァ:"va",ヴィ:"vi",ヴェ:"ve",ヴォ:"vo",
  };
  const MONO = {
    ア:"a",イ:"i",ウ:"u",エ:"e",オ:"o",カ:"ka",キ:"ki",ク:"ku",ケ:"ke",コ:"ko",
    ガ:"ga",ギ:"gi",グ:"gu",ゲ:"ge",ゴ:"go",サ:"sa",シ:"shi",ス:"su",セ:"se",ソ:"so",
    ザ:"za",ジ:"ji",ズ:"zu",ゼ:"ze",ゾ:"zo",タ:"ta",チ:"chi",ツ:"tsu",テ:"te",ト:"to",
    ダ:"da",ヂ:"ji",ヅ:"zu",デ:"de",ド:"do",ナ:"na",ニ:"ni",ヌ:"nu",ネ:"ne",ノ:"no",
    ハ:"ha",ヒ:"hi",フ:"fu",ヘ:"he",ホ:"ho",バ:"ba",ビ:"bi",ブ:"bu",ベ:"be",ボ:"bo",
    パ:"pa",ピ:"pi",プ:"pu",ペ:"pe",ポ:"po",マ:"ma",ミ:"mi",ム:"mu",メ:"me",モ:"mo",
    ヤ:"ya",ユ:"yu",ヨ:"yo",ラ:"ra",リ:"ri",ル:"ru",レ:"re",ロ:"ro",
    ワ:"wa",ヰ:"i",ヱ:"e",ヲ:"o",ン:"n",ヴ:"vu",
    ァ:"a",ィ:"i",ゥ:"u",ェ:"e",ォ:"o",ャ:"ya",ュ:"yu",ョ:"yo",ヮ:"wa",
  };

  function toKatakana(s) {
    return s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
  }

  function kanaToRomaji(kana) {
    const k = toKatakana(kana);
    let out = "";
    let geminate = false;
    for (let i = 0; i < k.length; i++) {
      const c = k[i];
      if (c === " ") { if (out && !out.endsWith(" ")) out += " "; continue; }
      if (c === "ッ") { geminate = true; continue; }
      if (c === "ー") { const m = out.match(/[aeiou]$/); if (m) out += m[0]; continue; }
      let r = DIGRAPHS[c + (k[i + 1] || "")];
      if (r) i++; else r = MONO[c];
      if (r === undefined) { geminate = false; continue; } // punctuation, symbols, latin
      if (geminate) { out += r[0]; geminate = false; }  // ッチ → "cchi"; normalize() makes it "tchi"
      out += r;
    }
    return out;
  }

  // Particles are read ハ/ヘ/ヲ but said wa/e/o.
  const PARTICLE_SOUND = { は: "ワ", へ: "エ", を: "オ" };

  function tokenKana(t, i, tokens) {
    if (t.pos === "助詞" && PARTICLE_SOUND[t.surface_form]) return PARTICLE_SOUND[t.surface_form];
    let r = t.reading && t.reading !== "*" ? t.reading : t.surface_form;
    // kuromoji reads 来られる / 来させる as the rare godan verb 来る (きたる);
    // in a drill it is always 来る (くる), so read 来ら/来さ as こら/こさ.
    if (t.surface_form[0] === "来" && t.conjugated_type.startsWith("五段") && r.startsWith("キタ")) {
      r = "コ" + r.slice(2);
    }
    // 雨/雪が降る is ふる (fall), not おりる (get off).
    if (t.surface_form[0] === "降" && r[0] === "オ" &&
        /^[雨雪]$/.test((tokens[i - 2] || {}).surface_form) && /^[がもは]$/.test((tokens[i - 1] || {}).surface_form)) {
      r = "フ" + r.slice(1);
    }
    // 日本 is usually にほん; kuromoji prefers にっぽん.
    if (t.surface_form.startsWith("日本") && r.startsWith("ニッポン")) r = "ニホン" + r.slice(4);
    // Latin letters (Lサイズ, CD): say their Japanese names.
    if (/^[A-Za-zＡ-Ｚａ-ｚ]+$/.test(t.surface_form)) {
      r = [...t.surface_form.normalize("NFKC").toUpperCase()].map(c => LETTERS[c.charCodeAt(0) - 65]).join("");
    }
    return r;
  }
  const LETTERS = ("エー ビー シー ディー イー エフ ジー エイチ アイ ジェー ケー エル エム " +
    "エヌ オー ピー キュー アール エス ティー ユー ブイ ダブリュー エックス ワイ ゼット").split(" ");

  // Where a new romaji word starts, roughly as the drills space them:
  // "toshokan de benkyou shimasu", "tabete imasu", "kirei desu".
  const WORD_POS = new Set(["名詞", "動詞", "形容詞", "副詞", "連体詞", "接続詞", "感動詞", "接頭詞"]);
  const SPACED_PARTICLES = new Set(["格助詞", "係助詞", "副助詞", "並立助詞", "終助詞", "連体化"]);
  function startsWord(t, prev) {
    if (!prev) return false;
    const isParticle = p => p.pos === "助詞" && SPACED_PARTICLES.has(p.pos_detail_1);
    if (isParticle(t) || isParticle(prev)) return true;
    if (t.pos === "助動詞") return t.basic_form === "です" || t.basic_form === "だ";
    if (t.pos_detail_1 === "接尾") return false;
    if (t.pos === "動詞" && t.pos_detail_1 === "非自立") return prev.surface_form === "て" || prev.surface_form === "で";
    return WORD_POS.has(t.pos) && t.pos_detail_1 !== "非自立";
  }

  // Join the kana first, so a small ッ at the end of one token (行っ|て)
  // still doubles the next consonant.
  async function toRomaji(text) {
    const tokenizer = await getTokenizer();
    const tokens = tokenizer.tokenize(text);
    const kana = tokens.map((t, i) => (startsWord(t, tokens[i - 1]) ? " " : "") + tokenKana(t, i, tokens)).join("");
    return kanaToRomaji(kana).trim();
  }

  // Split what was heard into the words of an accepted answer, in the order
  // they were said, so word-order checks work: heard "ashitatoshokandebenkyoushimasu"
  // with answer "toshokan de ashita benkyou shimasu" → "ashita toshokan de benkyou shimasu".
  // Returns null if the sounds don't make up exactly that answer's words.
  function segment(romaji, answer, norm) {
    const target = romaji.split(/\s+/).map(norm).join("");   // word by word, as the drills do
    const words = answer.trim().split(/\s+/).map(w => [w, norm(w)]).filter(([, n]) => n);
    const used = new Array(words.length).fill(false);
    const order = [];
    let steps = 0;
    (function walk(pos) {
      if (++steps > 20000) return false;
      if (pos === target.length) return order.length === words.length;
      for (let i = 0; i < words.length; i++) {
        if (used[i] || !target.startsWith(words[i][1], pos)) continue;
        used[i] = true; order.push(words[i][0]);
        if (walk(pos + words[i][1].length)) return true;
        used[i] = false; order.pop();
      }
      return false;
    })(0) || (order.length = 0);
    return order.length ? order.join(" ") : null;
  }

  // The answer box text for one thing heard: spaced like an accepted answer
  // if the words fit one (with or without a leading watashi wa / boku wa).
  function shape(romaji, accepted, norm) {
    for (const a of accepted) {
      const s = segment(romaji, a, norm);
      if (s) return s;
    }
    const m = romaji.match(/^(watashi|boku) wa /);
    if (m) {
      for (const a of accepted) {
        const s = segment(romaji.slice(m[0].length), a, norm);
        if (s) return m[0] + s;
      }
    }
    return romaji;
  }

  // --- listening ----------------------------------------------------------
  let active = null;

  // Drilling Romaji → English? (see direction.js)
  const english = () => !!(window.Direction && window.Direction.reverse);

  function recognizeOnce(lang) {
    return new Promise((resolve, reject) => {
      const rec = new Recognition();
      rec.lang = lang;
      rec.interimResults = false;
      rec.continuous = false;
      rec.maxAlternatives = 5;
      let alts = null;
      let failed = null;
      rec.onresult = e => {
        alts = Array.from(e.results[0]).map(a => a.transcript.trim()).filter(Boolean);
      };
      rec.onerror = e => {
        if (e.error === "no-speech" || e.error === "aborted") return; // ends with nothing heard
        failed = new Error(
          e.error === "not-allowed" || e.error === "service-not-allowed"
            ? "Microphone access was blocked. Allow it in your browser's site settings."
            : "Speech recognition failed (" + e.error + ").");
      };
      rec.onend = () => { active = null; failed ? reject(failed) : resolve(alts); };
      active = rec;
      rec.start();
    });
  }

  // Listen once. → { heard, romaji: [one per alternative] } or null
  async function listen(onState = () => {}) {
    if (english()) {                                   // no dictionary needed
      onState("listening");
      const alts = await recognizeOnce("en-US");
      return alts && alts.length ? { heard: alts, romaji: alts } : null;
    }
    const tok = getTokenizer();   // downloads while you speak
    tok.catch(() => {});
    onState("listening");
    const alts = await recognizeOnce("ja-JP");
    if (!alts || !alts.length) return null;
    if (!tokenizerReady) { onState("loading"); await tok; }
    onState("thinking");
    return { heard: alts, romaji: await Promise.all(alts.map(toRomaji)) };
  }

  // --- drill wiring -------------------------------------------------------
  const CSS = `
    .voice-row { display: flex; gap: 8px; }
    .voice-row input { flex: 1; min-width: 0; }
    .mic-btn {
      flex: none; width: 52px; font-size: 22px; cursor: pointer;
      background: var(--card, #fff); border: 1px solid var(--line, #ddd); border-radius: 10px;
    }
    .mic-btn:hover { border-color: var(--ink, #222); }
    .mic-btn.listening { background: var(--accent, #b4432f); border-color: var(--accent, #b4432f); animation: mic-pulse 1s infinite; }
    .mic-btn.busy { opacity: .6; cursor: progress; }
    @keyframes mic-pulse { 50% { box-shadow: 0 0 0 6px rgba(180,67,47,.2); } }
    .feedback .heard { display: block; font-size: 14px; opacity: .85; margin-top: 6px; }
  `;
  const STATE_HINT = {
    listening: "Listening… speak now (tap 🎤 again to stop).",
    loading: "Loading the Japanese dictionary (first time only, ~18 MB)…",
    thinking: "Reading what you said…",
  };

  function attach({ accepted, norm, accepts, awaitingNext, goAction }) {
    if (!Recognition) return;
    const $ = id => document.getElementById(id);
    const input = $("answer");
    accepts = accepts || (t => accepted().some(a => norm(a) === norm(t)));

    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    const row = document.createElement("div");
    row.className = "voice-row";
    input.before(row);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mic-btn";
    const setTitle = () => { btn.title = `Say the answer in ${english() ? "English" : "Japanese"}`; };
    setTitle();
    btn.addEventListener("pointerenter", setTitle);
    btn.textContent = "🎤";
    row.append(input, btn);

    // Keep focus in the answer box (phone keyboard), and keep Enter on the
    // button from also reaching the drill's own Enter handler.
    btn.addEventListener("pointerdown", e => e.preventDefault());
    btn.addEventListener("keydown", e => { if (e.key === "Enter") e.stopPropagation(); });

    const setState = s => {
      btn.classList.toggle("listening", s === "listening");
      btn.classList.toggle("busy", s === "loading" || s === "thinking");
      if (STATE_HINT[s]) $("hint").textContent = STATE_HINT[s];
    };

    btn.onclick = async () => {
      if (active) { active.stop(); return; }           // second tap: stop early
      if (btn.classList.contains("busy")) return;
      if (awaitingNext()) goAction();                   // tap after feedback = next prompt
      const key = JSON.stringify(accepted());
      try {
        const result = await listen(setState);
        setState("idle");
        if (awaitingNext() || JSON.stringify(accepted()) !== key) return; // moved on meanwhile
        if (!result) { $("hint").textContent = "Didn't catch that. Tap 🎤 to try again."; return; }
        // Up to 5 guesses: use the first the drill accepts, else the top one.
        let texts, i = 0;
        if (english()) texts = result.romaji;           // the top guess, as heard
        else {
          const answers = accepted();
          texts = result.romaji.map(r => shape(r, answers, norm));
          i = Math.max(0, texts.findIndex(accepts));
        }
        input.value = texts[i];
        goAction();
        const note = document.createElement("span");
        note.className = "heard";
        note.textContent = `🎤 Heard: ${result.heard[i]}`;
        $("feedback").appendChild(note);
      } catch (err) {
        setState("idle");
        $("hint").textContent = err.message;
      }
    };
  }

  window.Voice = {
    supported: !!Recognition,
    hintSuffix: Recognition ? " Or tap 🎤 and say it in Japanese." : "",
    hintSuffixEnglish: Recognition ? " Or tap 🎤 and say it in English." : "",
    attach, toRomaji, kanaToRomaji, segment, shape,
  };
})();
