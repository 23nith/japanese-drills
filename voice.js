// voice.js: speak an answer in Japanese and get it back as romaji.
//
// The browser's speech recognizer (Chrome, Edge, Safari; not Firefox) hears
// ja-JP and returns kanji + kana, e.g. "食べませんでした". kuromoji.js reads
// each word's kana, and toRomaji() spells that in the same Hepburn romaji the
// drills use, so "食べませんでした" → "tabemasendeshita" and the drill's own
// normalize() can compare it with the answer.
//
// kuromoji's dictionary (~18 MB) loads from a CDN the first time the mic is
// used; the browser caches it after that.
//
// Usage:
//   Voice.supported                      true if this browser can listen
//   Voice.listen({ onState, pick })      → Promise<{ heard, romaji } | null>
//     onState(s): "loading" | "listening" | "thinking" | "idle"
//     pick(romajiList) → index of the alternative to use (default 0)
//   Voice.toRomaji("食べた")             → Promise<"tabeta">

(function () {
  const KUROMOJI_JS = "https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/build/kuromoji.js";
  const KUROMOJI_DICT = "https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/dict/";

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  // --- kuromoji, loaded once on first use --------------------------------
  let tokenizerPromise = null;
  let tokenizerReady = false;
  function getTokenizer() {
    if (!tokenizerPromise) {
      tokenizerPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = KUROMOJI_JS;
        s.onload = () => {
          window.kuromoji.builder({ dicPath: KUROMOJI_DICT }).build((err, t) => {
            if (err) reject(err); else { tokenizerReady = true; resolve(t); }
          });
        };
        s.onerror = () => reject(new Error("Could not load the Japanese dictionary."));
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

  function tokenKana(t) {
    if (t.pos === "助詞" && PARTICLE_SOUND[t.surface_form]) return PARTICLE_SOUND[t.surface_form];
    let r = t.reading && t.reading !== "*" ? t.reading : t.surface_form;
    // kuromoji reads 来られる / 来させる as the rare godan verb 来る (きたる);
    // in a drill it is always 来る (くる), so read 来ら/来さ as こら/こさ.
    if (t.surface_form[0] === "来" && t.conjugated_type.startsWith("五段") && r.startsWith("キタ")) {
      r = "コ" + r.slice(2);
    }
    return r;
  }

  // Join the kana first, so a small ッ at the end of one word (行っ|て)
  // still doubles the next consonant.
  async function toRomaji(text) {
    const tokenizer = await getTokenizer();
    return kanaToRomaji(tokenizer.tokenize(text).map(tokenKana).join(""));
  }

  // --- listening ----------------------------------------------------------
  let active = null;

  function recognizeOnce() {
    return new Promise((resolve, reject) => {
      const rec = new Recognition();
      rec.lang = "ja-JP";
      rec.interimResults = false;
      rec.continuous = false;
      rec.maxAlternatives = 5;
      let alts = null;
      rec.onresult = e => {
        alts = Array.from(e.results[0]).map(a => a.transcript.trim()).filter(Boolean);
      };
      rec.onerror = e => {
        if (e.error === "no-speech" || e.error === "aborted") return; // handled by onend
        reject(new Error(
          e.error === "not-allowed" || e.error === "service-not-allowed"
            ? "Microphone access was blocked. Allow it in your browser's site settings."
            : "Speech recognition failed (" + e.error + ")."));
      };
      rec.onend = () => { active = null; resolve(alts); };
      active = rec;
      rec.start();
    });
  }

  async function listen({ onState = () => {}, pick = () => 0 } = {}) {
    if (!Recognition) throw new Error("This browser can't do speech recognition. Try Chrome or Safari.");
    if (active) { active.stop(); return null; } // second tap stops listening early

    // Start loading the dictionary now; it downloads while you speak.
    const tok = getTokenizer();
    tok.catch(() => {});
    try {
      onState("listening");
      const alts = await recognizeOnce();
      if (!alts || !alts.length) return null;
      if (!tokenizerReady) { onState("loading"); await tok; }
      onState("thinking");
      const romaji = await Promise.all(alts.map(toRomaji));
      const i = Math.max(0, Math.min(romaji.length - 1, pick(romaji) | 0));
      return { heard: alts[i], romaji: romaji[i] };
    } finally {
      onState("idle");
    }
  }

  window.Voice = { supported: !!Recognition, listen, toRomaji, kanaToRomaji };
})();
