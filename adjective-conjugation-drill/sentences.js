// ============================================================================
// I- / NA-ADJECTIVE SENTENCE LIST
// Vocabulary comes from nihonggo-tutor/Word Bank (adjectives, nouns, verbs).
//
// Sentences are basic (one clause). Only te-form sentences join two parts,
// because joining is what the te-form is for.
//
// One line per sentence:
//   en   – the English prompt
//   ja   – the answer in romaji, POLITE form. Extra syntax:
//            {ane|oneesan}  either choice is accepted (first one is shown)
//            (watashi no)   optional word(s)
//          Use an array for completely different accepted answers.
//          The plain form is worked out from it (desu → da / dropped,
//          deshita → datta). Other negative endings (ku arimasen,
//          ja arimasen, dewa nai…) are accepted automatically.
//   jp   – the polite answer in Japanese script, shown after answering
//   fu   – furigana for jp: each kanji word and its reading, in order
//          ("毎日=まいにち 行=い"). Run python3 furigana.py to fill it in.
//   pl / plj – only for sentences ending in a verb: the plain-form answer
//          in romaji and Japanese (e.g. kaimashita → katta)
//   f    – the form practised (key of FORMS below)
//   a    – the adjective practised (key in ADJS below). In a te-form
//          sentence this is the adjective put into te-form.
//   a2   – other adjective(s) in the sentence (te-form sentences)
//   note – optional tip shown after answering
//   gloss – optional hover overrides for this sentence ({ word: "romaji" })
//
// A sentence is drilled when its form is selected and all of its adjectives
// are selected. A leading "watashi wa" / "boku wa" is always accepted.
// ============================================================================

const FORMS = {
  pres:    "Present — is …",
  neg:     "Negative — is not …",
  past:    "Past — was …",
  pastneg: "Past negative — was not …",
  attr:    "Before a noun — a … thing",
  te_join:   "Te-form · connecting two descriptions — A is …, and B is …",
  te_reason: "Te-form · reason or cause — …, so …",
  te_state:  "Te-form · state or condition — the same thing is … and …",
};
const BASIC_FORMS = ["pres", "neg", "past", "pastneg", "attr"];

// Adjectives grouped by how they conjugate. The key is what sentences use in
// a / a2; the part before any "(…)" is the dictionary form.
const ADJS = {
  i: { title: "i-adjectives", label: "i-adjective", items: {
    atarashii: "新しい · new", furui: "古い · old (thing)",
    "atsui (weather)": "暑い · hot (weather)", samui: "寒い · cold (weather)",
    "atsui (thing)": "熱い · hot (thing)", isogashii: "忙しい · busy",
    ookii: "大きい · big", chiisai: "小さい · small",
    omoshiroi: "面白い · interesting, funny", tsumaranai: "つまらない · boring",
    yasashii: "やさしい · easy; kind", muzukashii: "難しい · difficult",
    kowai: "怖い · scary", tanoshii: "楽しい · fun",
    yasui: "安い · cheap", takai: "高い · expensive",
    "hayai (early)": "早い · early", nagai: "長い · long",
    mijikai: "短い · short (length)", "hayai (fast)": "速い · fast",
    "se ga takai": "背が高い · tall", "se ga hikui": "背が低い · short (stature)",
    kawaii: "かわいい · cute", oishii: "おいしい · delicious",
  }},
  ii: { title: "ii-adjectives (irregular: ii → yo-)", label: "i-adjective, irregular like ii", items: {
    ii: "いい · good", kakkoii: "かっこいい · good-looking, cool",
    "atama ga ii": "頭がいい · smart",
  }},
  na: { title: "na-adjectives", label: "na-adjective", items: {
    suki: "好き · to like", kirai: "嫌い · to dislike",
    daisuki: "大好き · to love", daikirai: "大嫌い · to hate",
    kirei: "きれい · beautiful, clean", genki: "元気 · healthy, energetic",
    shizuka: "静か · quiet", nigiyaka: "にぎやか · lively",
    hima: "暇 · free (not busy)", taihen: "大変 · tough",
    shinsetsu: "親切 · kind", benri: "便利 · convenient",
    jouzu: "上手 · good at", heta: "下手 · bad at",
    yuumei: "有名 · famous",
  }},
};

// How each form is made, shown after answering.
const RULES = {
  i: {
    pres: "i-adjective present: dictionary form + desu (plain: no da).",
    neg: "i-adjective negative: drop the final i, add kunai (+ desu).",
    past: "i-adjective past: drop the final i, add katta (+ desu). Never i-deshita.",
    pastneg: "i-adjective past negative: drop the final i, add kunakatta (+ desu).",
    attr: "i-adjective before a noun: just put it in front, no na.",
    te: "i-adjective te-form: drop the final i, add kute. Only the last part shows tense and politeness.",
  },
  ii: {
    pres: "ii stays ii in the present.",
    neg: "ii is irregular: every form except the present uses yo-. Negative: yokunai.",
    past: "ii is irregular: past is yokatta, not ikatta.",
    pastneg: "ii is irregular: past negative is yokunakatta.",
    attr: "ii goes straight in front of the noun, like any i-adjective.",
    te: "ii is irregular: te-form is yokute. Only the last part shows tense and politeness.",
  },
  na: {
    pres: "na-adjective present: adjective + desu (plain: da).",
    neg: "na-adjective negative: add janai (+ desu). The adjective itself doesn't change.",
    past: "na-adjective past: add deshita (plain: datta).",
    pastneg: "na-adjective past negative: add janakatta (+ desu).",
    attr: "na-adjective before a noun: add na.",
    te: "na-adjective te-form: add de. Only the last part shows tense and politeness.",
  },
};

// What each te-form use means, shown after answering (next to the rule above).
const TE_USES = {
  te_join: "Connecting: the te-form joins two separate descriptions, often of two different things (A wa …kute/de, B wa …).",
  te_reason: "Reason: the te-form part is the cause, the second part the result. The result is usually a feeling, an ability (can / can't) or something that happened, not a request or a plan.",
  te_state: "State: both descriptions are about the same thing, so it is only mentioned once.",
};

// Extra tips for particular adjectives.
const ADJ_NOTES = {
  kirei: "kirei ends in -ei but is a na-adjective: kirei janai, kirei deshita, kirei na, kirei de.",
  kirai: "kirai ends in -i but is a na-adjective: kirai janai, kirai deshita, kirai na. The thing disliked takes ga.",
  daikirai: "daikirai ends in -i but is a na-adjective. The thing hated takes ga.",
  suki: "The thing liked takes ga, not o.",
  daisuki: "The thing loved takes ga, not o.",
  jouzu: "The skill takes ga: X ga jouzu desu.",
  heta: "The skill takes ga: X ga heta desu.",
  "se ga takai": "Only takai changes; se ga stays as it is.",
  "se ga hikui": "Only hikui changes; se ga stays as it is.",
  "atama ga ii": "Only ii changes (to yo-); atama ga stays as it is.",
  kakkoii: "kakkoii conjugates like ii: kakkoyokunai, kakkoyokatta, kakkoyokute.",
};

// ============================================================================
// HOVER GLOSSARY: English word or phrase → romaji, shown when hovering a word
// in the prompt. The longest phrase wins, case is ignored. Adjectives give
// the dictionary form only, so the type and the ending aren't given away.
// A sentence can override an entry with its own gloss: { word: "romaji" },
// or use null to show no tooltip for that word.
// ============================================================================
const GLOSS = {
  // people & animals
  "friend": "tomodachi", "mother": "haha / okaasan", "father": "chichi / otousan",
  "older sister": "ane / oneesan", "older brother": "ani / oniisan",
  "younger sister": "imouto", "younger brother": "otouto",
  "younger brother's": "otouto no", "grandmother": "obaasan", "grandfather": "ojiisan",
  "teacher": "sensei", "doctor": "isha", "nurse": "kangoshi(-san)", "student": "gakusei",
  "child": "kodomo", "children": "kodomo", "man": "otoko no hito", "person": "hito",
  "people": "hito", "someone": "hito", "host family": "hoomusutei no kazoku",
  "dog": "inu", "cat": "neko", "cats": "neko",
  // places
  "temple": "otera", "hotel": "hoteru", "house": "ie / uchi", "park": "kouen",
  "room": "heya", "supermarket": "suupaa", "library": "toshokan", "town": "machi",
  "cafe": "kafe", "restaurant": "resutoran", "hospital": "byouin", "sea": "umi",
  "cafeteria": "shokudou", "department store": "depaato", "bus stop": "basutei",
  "convenience store": "konbini", "place": "tokoro", "bookstore": "hon'ya",
  "japan": "nihon", "canada": "kanada",
  // things
  "bag": "kaban", "bicycle": "jitensha", "umbrella": "kasa", "textbook": "kyoukasho",
  "shoes": "kutsu", "computer": "pasokon", "camera": "kamera", "t-shirt": "tiishatsu",
  "book": "hon", "magazine": "zasshi", "jeans": "jiinzu", "watch": "tokei",
  "souvenir": "omiyage", "cap": "boushi", "hair": "kami", "paper": "repooto",
  "desk": "tsukue", "photo": "shashin", "smartphone": "sumaho", "car": "kuruma",
  "bus": "basu", "train": "densha", "bath": "ofuro",
  // food & drink
  "coffee": "koohii", "tea": "ocha", "vegetables": "yasai", "breakfast": "asagohan",
  "fish": "sakana", "tomatoes": "tomato", "meat": "niku", "food": "tabemono",
  "drink": "nomimono", "ice cream": "aisukuriimu", "flowers": "hana",
  // activities & other nouns
  "job": "shigoto", "work": "shigoto", "movie": "eiga", "class": "kurasu",
  "history": "rekishi", "tennis": "tenisu", "test": "tesuto", "homework": "shukudai",
  "japanese": "nihongo", "kanji": "kanji", "economics": "keizai", "trip": "ryokou",
  "party": "paatii", "weather": "tenki", "music": "ongaku", "karaoke": "karaoke",
  "games": "geemu", "song": "uta", "singing": "uta", "rain": "ame", "snow": "yuki",
  "cooking": "ryouri", "english": "eigo", "driving": "unten", "sports": "supootsu",
  "summer": "natsu", "winter": "fuyu", "tv": "terebi",
  // time
  "today": "kyou", "yesterday": "kinou", "yesterday's": "kinou no",
  "tomorrow's": "ashita no", "last week": "senshuu", "this week": "konshuu",
  "last weekend": "senshuumatsu", "weekend": "shuumatsu", "this morning": "kesa",
  "this morning's": "kesa no", "morning": "asa", "night": "yoru", "every day": "mainichi",
  "often": "yoku", "when": "toki",
  // other words
  "this": "kono", "that": "ano / sono", "my": "watashi no", "too": "mo",
  // verbs (dictionary form)
  "bought": "kau", "watched": "miru", "watch tv": "terebi ~ miru",
  "ate": "taberu", "read": "yomu", "wrote": "kaku", "go": "iku", "went": "iku",
  "plays": "suru", "took": "toru", "have": "~ ga iru / aru",
  "understand": "wakaru", "buy": "kau", "go out": "dekakeru", "do my homework": "shukudai ~ suru",
  "fell asleep": "neru", "sleep": "neru", "slept": "neru", "use": "tsukau", "eat": "taberu",
  "there are": "~ ga iru", "there is no": "~ ga nai", "wear": "haku", "got tired": "tsukareru",
  "a lot of": "takusan", "many": "takusan", "staff": "hito", "sister's": "no",
  "dinner": "bangohan", "school": "gakkou", "food": "tabemono",
  // adjectives (dictionary form only)
  "new": "atarashii", "old": "furui", "hot": "atsui", "cold": "samui", "busy": "isogashii",
  "big": "ookii", "small": "chiisai", "interesting": "omoshiroi", "boring": "tsumaranai",
  "bored": "tsumaranai", "kind": "yasashii / shinsetsu", "easy": "yasashii",
  "difficult": "muzukashii", "good-looking": "kakkoii", "cool": "kakkoii",
  "scary": "kowai", "fun": "tanoshii", "cheap": "yasui", "expensive": "takai",
  "good": "ii", "early": "hayai", "long": "nagai", "short": "mijikai", "fast": "hayai",
  "tall": "se ga takai", "smart": "atama ga ii", "cute": "kawaii", "delicious": "oishii",
  "like": "suki", "liked": "suki", "favorite": "suki / daisuki", "dislike": "kirai",
  "dislikes": "kirai", "disliked": "kirai", "love": "daisuki", "loves": "daisuki",
  "loved": "daisuki", "hate": "daikirai", "hates": "daikirai", "hated": "daikirai",
  "clean": "kirei", "beautiful": "kirei", "healthy": "genki", "energetic": "genki",
  "well": "genki", "quiet": "shizuka", "lively": "nigiyaka", "free": "hima",
  "tough": "taihen", "convenient": "benri", "good at": "jouzu", "bad at": "heta",
  "poor at": "heta", "famous": "yuumei",
};

const SHORT_STATURE = { short: "se ga hikui" };

const SENTENCES = [
  // ---- atarashii -----------------------------------------------------------
  { en: "My bag is new.", ja: "(watashi no) kaban wa atarashii desu", jp: "私のかばんは新しいです。", fu: "私=わたし 新=あたら", f: "pres", a: "atarashii" },
  { en: "This bicycle is not new.", ja: "kono jitensha wa atarashikunai desu", jp: "この自転車は新しくないです。", fu: "自転車=じてんしゃ 新=あたら", f: "neg", a: "atarashii" },
  { en: "I bought a new umbrella.", ja: "atarashii kasa o kaimashita", jp: "新しいかさを買いました。", fu: "新=あたら 買=か", f: "attr", a: "atarashii",
    pl: "atarashii kasa o katta", plj: "新しいかさを買った。" },
  { en: "The textbook was not new.", ja: "kyoukasho wa atarashikunakatta desu", jp: "教科書は新しくなかったです。", fu: "教科書=きょうかしょ 新=あたら", f: "pastneg", a: "atarashii" },
  { en: "My shoes are new and expensive.", ja: "(watashi no) kutsu wa atarashikute, takai desu", jp: "私のくつは新しくて、高いです。", fu: "私=わたし 新=あたら 高=たか", f: "te_state", a: "atarashii", a2: ["takai"] },

  // ---- furui ---------------------------------------------------------------
  { en: "That temple is old.", ja: "{ano|sono} otera wa furui desu", jp: "あのお寺は古いです。", fu: "寺=てら 古=ふる", f: "pres", a: "furui" },
  { en: "My computer is not old.", ja: "(watashi no) pasokon wa furukunai desu", jp: "私のパソコンは古くないです。", fu: "私=わたし 古=ふる", f: "neg", a: "furui" },
  { en: "The hotel was old.", ja: "hoteru wa furukatta desu", jp: "ホテルは古かったです。", fu: "古=ふる", f: "past", a: "furui" },
  { en: "This is an old camera.", ja: "kore wa furui kamera desu", jp: "これは古いカメラです。", fu: "古=ふる", f: "attr", a: "furui" },
  { en: "This house is old and small.", ja: "kono {ie|uchi} wa furukute, chiisai desu", jp: "この家は古くて、小さいです。", fu: "家=うち 古=ふる 小=ちい", f: "te_state", a: "furui", a2: ["chiisai"] },

  // ---- atsui (weather) -----------------------------------------------------
  { en: "Today is hot.", ja: "kyou wa atsui desu", jp: "今日は暑いです。", fu: "今日=きょう 暑=あつ", f: "pres", a: "atsui (weather)" },
  { en: "Yesterday was hot.", ja: "kinou wa atsukatta desu", jp: "昨日は暑かったです。", fu: "昨日=きのう 暑=あつ", f: "past", a: "atsui (weather)" },
  { en: "Last week was not hot.", ja: "senshuu wa atsukunakatta desu", jp: "先週は暑くなかったです。", fu: "先週=せんしゅう 暑=あつ", f: "pastneg", a: "atsui (weather)" },
  { en: "It is a hot summer.", ja: "atsui natsu desu", jp: "暑い夏です。", fu: "暑=あつ 夏=なつ", f: "attr", a: "atsui (weather)" },
  { en: "Summer in Japan is hot and long.", ja: "nihon no natsu wa atsukute, nagai desu", jp: "日本の夏は暑くて、長いです。", fu: "日本=にほん 夏=なつ 暑=あつ 長=なが", f: "te_state", a: "atsui (weather)", a2: ["nagai"] },

  // ---- samui ---------------------------------------------------------------
  { en: "It is cold this morning.", ja: "kesa wa samui desu", jp: "今朝は寒いです。", fu: "今朝=けさ 寒=さむ", f: "pres", a: "samui" },
  { en: "Today is not cold.", ja: "kyou wa samukunai desu", jp: "今日は寒くないです。", fu: "今日=きょう 寒=さむ", f: "neg", a: "samui" },
  { en: "The winter in Canada was cold.", ja: "kanada no fuyu wa samukatta desu", jp: "カナダの冬は寒かったです。", fu: "冬=ふゆ 寒=さむ", f: "past", a: "samui" },
  { en: "It is a cold morning.", ja: "samui asa desu", jp: "寒い朝です。", fu: "寒=さむ 朝=あさ", f: "attr", a: "samui" },
  { en: "Yesterday was cold and boring.", ja: "kinou wa samukute, tsumaranakatta desu", jp: "昨日は寒くて、つまらなかったです。", fu: "昨日=きのう 寒=さむ", f: "te_state", a: "samui", a2: ["tsumaranai"] },

  // ---- atsui (thing) -------------------------------------------------------
  { en: "This coffee is hot.", ja: "kono koohii wa atsui desu", jp: "このコーヒーは熱いです。", fu: "熱=あつ", f: "pres", a: "atsui (thing)" },
  { en: "The tea is not hot.", ja: "ocha wa atsukunai desu", jp: "お茶は熱くないです。", fu: "茶=ちゃ 熱=あつ", f: "neg", a: "atsui (thing)" },
  { en: "The bath was not hot.", ja: "ofuro wa atsukunakatta desu", jp: "お風呂は熱くなかったです。", fu: "風呂=ふろ 熱=あつ", f: "pastneg", a: "atsui (thing)" },
  { en: "I drink hot tea.", ja: "atsui ocha o nomimasu", jp: "熱いお茶を飲みます。", fu: "熱=あつ 茶=ちゃ 飲=の", f: "attr", a: "atsui (thing)",
    pl: "atsui ocha o nomu", plj: "熱いお茶を飲む。", gloss: { "drink": "nomu" } },
  { en: "This coffee is hot and delicious.", ja: "kono koohii wa atsukute, oishii desu", jp: "このコーヒーは熱くて、おいしいです。", fu: "熱=あつ", f: "te_state", a: "atsui (thing)", a2: ["oishii"] },

  // ---- isogashii -----------------------------------------------------------
  { en: "I am busy today.", ja: "kyou wa isogashii desu", jp: "今日は忙しいです。", fu: "今日=きょう 忙=いそが", f: "pres", a: "isogashii" },
  { en: "My father is not busy.", ja: "{chichi|otousan} wa isogashikunai desu", jp: "父は忙しくないです。", fu: "父=ちち 忙=いそが", f: "neg", a: "isogashii" },
  { en: "Last week was busy.", ja: "senshuu wa isogashikatta desu", jp: "先週は忙しかったです。", fu: "先週=せんしゅう 忙=いそが", f: "past", a: "isogashii" },
  { en: "My mother is a busy nurse.", ja: "{haha|okaasan} wa isogashii kangoshi desu", jp: "母は忙しい看護師です。", fu: "母=はは 忙=いそが 看護師=かんごし", f: "attr", a: "isogashii" },
  { en: "My job is busy and tough.", ja: "(watashi no) shigoto wa isogashikute, taihen desu", jp: "仕事は忙しくて、大変です。", fu: "仕事=しごと 忙=いそが 大変=たいへん", f: "te_state", a: "isogashii", a2: ["taihen"] },

  // ---- ookii ---------------------------------------------------------------
  { en: "That park is big.", ja: "{ano|sono} kouen wa ookii desu", jp: "あの公園は大きいです。", fu: "公園=こうえん 大=おお", f: "pres", a: "ookii" },
  { en: "My room is not big.", ja: "(watashi no) heya wa ookikunai desu", jp: "私の部屋は大きくないです。", fu: "私=わたし 部屋=へや 大=おお", f: "neg", a: "ookii" },
  { en: "The supermarket was big.", ja: "suupaa wa ookikatta desu", jp: "スーパーは大きかったです。", fu: "大=おお", f: "past", a: "ookii" },
  { en: "I have a big dog.", ja: "ookii inu ga imasu", jp: "大きい犬がいます。", fu: "大=おお 犬=いぬ", f: "attr", a: "ookii",
    pl: "ookii inu ga iru", plj: "大きい犬がいる。", note: "Animals and people use iru (imasu), not aru." },
  { en: "This bag is big and convenient.", ja: "kono kaban wa ookikute, benri desu", jp: "このかばんは大きくて、便利です。", fu: "大=おお 便利=べんり", f: "te_state", a: "ookii", a2: ["benri"] },

  // ---- chiisai -------------------------------------------------------------
  { en: "This T-shirt is small.", ja: "kono tiishatsu wa chiisai desu", jp: "このTシャツは小さいです。", fu: "小=ちい", f: "pres", a: "chiisai" },
  { en: "The library is not small.", ja: "toshokan wa chiisakunai desu", jp: "図書館は小さくないです。", fu: "図書館=としょかん 小=ちい", f: "neg", a: "chiisai" },
  { en: "The room was not small.", ja: "heya wa chiisakunakatta desu", jp: "部屋は小さくなかったです。", fu: "部屋=へや 小=ちい", f: "pastneg", a: "chiisai" },
  { en: "This is a small town.", ja: "koko wa chiisai machi desu", jp: "ここは小さい町です。", fu: "小=ちい 町=まち", f: "attr", a: "chiisai",
    note: "For a place, koko wa (here is) sounds more natural than kore wa." },
  { en: "This cafe is small and quiet.", ja: "kono kafe wa chiisakute, shizuka desu", jp: "このカフェは小さくて、静かです。", fu: "小=ちい 静=しず", f: "te_state", a: "chiisai", a2: ["shizuka"] },

  // ---- omoshiroi -----------------------------------------------------------
  { en: "This book is interesting.", ja: "kono hon wa omoshiroi desu", jp: "この本は面白いです。", fu: "本=ほん 面白=おもしろ", f: "pres", a: "omoshiroi" },
  { en: "That movie is not interesting.", ja: "{sono|ano} eiga wa omoshirokunai desu", jp: "その映画は面白くないです。", fu: "映画=えいが 面白=おもしろ", f: "neg", a: "omoshiroi" },
  { en: "The class was interesting.", ja: "kurasu wa omoshirokatta desu", jp: "クラスは面白かったです。", fu: "面白=おもしろ", f: "past", a: "omoshiroi" },
  { en: "My teacher is an interesting person.", ja: "(watashi no) sensei wa omoshiroi hito desu", jp: "私の先生は面白い人です。", fu: "私=わたし 先生=せんせい 面白=おもしろ 人=ひと", f: "attr", a: "omoshiroi" },
  { en: "The history class is interesting and easy.", ja: "rekishi no kurasu wa omoshirokute, yasashii desu", jp: "歴史のクラスは面白くて、やさしいです。", fu: "歴史=れきし 面白=おもしろ", f: "te_state", a: "omoshiroi", a2: ["yasashii"] },

  // ---- tsumaranai ----------------------------------------------------------
  { en: "This magazine is boring.", ja: "kono zasshi wa tsumaranai desu", jp: "この雑誌はつまらないです。", fu: "雑誌=ざっし", f: "pres", a: "tsumaranai" },
  { en: "Tennis is not boring.", ja: "tenisu wa tsumaranakunai desu", jp: "テニスはつまらなくないです。", fu: "", f: "neg", a: "tsumaranai",
    note: "tsumaranai already ends in -nai, but it is one i-adjective: drop the final i → tsumaranakunai." },
  { en: "Yesterday's movie was boring.", ja: "kinou no eiga wa tsumaranakatta desu", jp: "昨日の映画はつまらなかったです。", fu: "昨日=きのう 映画=えいが", f: "past", a: "tsumaranai" },
  { en: "It was a boring weekend.", ja: "tsumaranai shuumatsu deshita", jp: "つまらない週末でした。", fu: "週末=しゅうまつ", f: "attr", a: "tsumaranai",
    note: "The adjective stays in dictionary form before the noun; the past tense goes on deshita at the end." },
  { en: "The test was boring and long.", ja: "tesuto wa tsumaranakute, nagakatta desu", jp: "テストはつまらなくて、長かったです。", fu: "長=なが", f: "te_state", a: "tsumaranai", a2: ["nagai"] },

  // ---- yasashii ------------------------------------------------------------
  { en: "My older sister is kind.", ja: "{ane|oneesan} wa yasashii desu", jp: "姉はやさしいです。", fu: "姉=あね", f: "pres", a: "yasashii", gloss: { kind: "yasashii" } },
  { en: "This test is not easy.", ja: "kono tesuto wa yasashikunai desu", jp: "このテストはやさしくないです。", fu: "", f: "neg", a: "yasashii" },
  { en: "The homework was easy.", ja: "shukudai wa yasashikatta desu", jp: "宿題はやさしかったです。", fu: "宿題=しゅくだい", f: "past", a: "yasashii" },
  { en: "My grandmother is a kind person.", ja: "{obaasan|sobo} wa yasashii hito desu", jp: "おばあさんはやさしい人です。", fu: "人=ひと", f: "attr", a: "yasashii", gloss: { kind: "yasashii" } },
  { en: "My teacher is kind and interesting.", ja: "(watashi no) sensei wa yasashikute, omoshiroi desu", jp: "私の先生はやさしくて、面白いです。", fu: "私=わたし 先生=せんせい 面白=おもしろ", f: "te_state", a: "yasashii", a2: ["omoshiroi"], gloss: { kind: "yasashii" } },

  // ---- muzukashii ----------------------------------------------------------
  { en: "Japanese is difficult.", ja: "nihongo wa muzukashii desu", jp: "日本語は難しいです。", fu: "日本語=にほんご 難=むずか", f: "pres", a: "muzukashii" },
  { en: "Kanji is not difficult.", ja: "kanji wa muzukashikunai desu", jp: "漢字は難しくないです。", fu: "漢字=かんじ 難=むずか", f: "neg", a: "muzukashii" },
  { en: "Yesterday's test was not difficult.", ja: "kinou no tesuto wa muzukashikunakatta desu", jp: "昨日のテストは難しくなかったです。", fu: "昨日=きのう 難=むずか", f: "pastneg", a: "muzukashii" },
  { en: "This is a difficult book.", ja: "kore wa muzukashii hon desu", jp: "これは難しい本です。", fu: "難=むずか 本=ほん", f: "attr", a: "muzukashii" },
  { en: "Economics is difficult and boring.", ja: "keizai wa muzukashikute, tsumaranai desu", jp: "経済は難しくて、つまらないです。", fu: "経済=けいざい 難=むずか", f: "te_state", a: "muzukashii", a2: ["tsumaranai"] },

  // ---- kowai ---------------------------------------------------------------
  { en: "That dog is scary.", ja: "{ano|sono} inu wa kowai desu", jp: "あの犬は怖いです。", fu: "犬=いぬ 怖=こわ", f: "pres", a: "kowai" },
  { en: "My teacher is not scary.", ja: "(watashi no) sensei wa kowakunai desu", jp: "私の先生は怖くないです。", fu: "私=わたし 先生=せんせい 怖=こわ", f: "neg", a: "kowai" },
  { en: "The movie was scary.", ja: "eiga wa kowakatta desu", jp: "映画は怖かったです。", fu: "映画=えいが 怖=こわ", f: "past", a: "kowai" },
  { en: "I watched a scary movie.", ja: "kowai eiga o mimashita", jp: "怖い映画を見ました。", fu: "怖=こわ 映画=えいが 見=み", f: "attr", a: "kowai",
    pl: "kowai eiga o mita", plj: "怖い映画を見た。", gloss: { "watched": "miru" } },
  { en: "The hospital at night is scary and quiet.", ja: "yoru no byouin wa kowakute, shizuka desu", jp: "夜の病院は怖くて、静かです。", fu: "夜=よる 病院=びょういん 怖=こわ 静=しず", f: "te_state", a: "kowai", a2: ["shizuka"] },

  // ---- tanoshii ------------------------------------------------------------
  { en: "Japanese class is fun.", ja: "nihongo no kurasu wa tanoshii desu", jp: "日本語のクラスは楽しいです。", fu: "日本語=にほんご 楽=たの", f: "pres", a: "tanoshii" },
  { en: "Homework is not fun.", ja: "shukudai wa tanoshikunai desu", jp: "宿題は楽しくないです。", fu: "宿題=しゅくだい 楽=たの", f: "neg", a: "tanoshii" },
  { en: "The trip was fun.", ja: "ryokou wa tanoshikatta desu", jp: "旅行は楽しかったです。", fu: "旅行=りょこう 楽=たの", f: "past", a: "tanoshii" },
  { en: "It was a fun party.", ja: "tanoshii paatii deshita", jp: "楽しいパーティーでした。", fu: "楽=たの", f: "attr", a: "tanoshii" },
  { en: "The party was fun and lively.", ja: "paatii wa tanoshikute, nigiyaka deshita", jp: "パーティーは楽しくて、にぎやかでした。", fu: "楽=たの", f: "te_state", a: "tanoshii", a2: ["nigiyaka"] },

  // ---- yasui ---------------------------------------------------------------
  { en: "This umbrella is cheap.", ja: "kono kasa wa yasui desu", jp: "このかさは安いです。", fu: "安=やす", f: "pres", a: "yasui" },
  { en: "That hotel is not cheap.", ja: "{ano|sono} hoteru wa yasukunai desu", jp: "あのホテルは安くないです。", fu: "安=やす", f: "neg", a: "yasui" },
  { en: "The jeans were cheap.", ja: "jiinzu wa yasukatta desu", jp: "ジーンズは安かったです。", fu: "安=やす", f: "past", a: "yasui" },
  { en: "I bought a cheap watch.", ja: "yasui tokei o kaimashita", jp: "安い時計を買いました。", fu: "安=やす 時計=とけい 買=か", f: "attr", a: "yasui",
    pl: "yasui tokei o katta", plj: "安い時計を買った。" },
  { en: "This restaurant is cheap and delicious.", ja: "kono resutoran wa yasukute, oishii desu", jp: "このレストランは安くて、おいしいです。", fu: "安=やす", f: "te_state", a: "yasui", a2: ["oishii"] },

  // ---- takai ---------------------------------------------------------------
  { en: "This camera is expensive.", ja: "kono kamera wa takai desu", jp: "このカメラは高いです。", fu: "高=たか", f: "pres", a: "takai" },
  { en: "Vegetables are not expensive.", ja: "yasai wa takakunai desu", jp: "野菜は高くないです。", fu: "野菜=やさい 高=たか", f: "neg", a: "takai" },
  { en: "The souvenir was not expensive.", ja: "omiyage wa takakunakatta desu", jp: "お土産は高くなかったです。", fu: "土産=みやげ 高=たか", f: "pastneg", a: "takai" },
  { en: "This is an expensive restaurant.", ja: "koko wa takai resutoran desu", jp: "ここは高いレストランです。", fu: "高=たか", f: "attr", a: "takai",
    note: "For a place, koko wa (here is) sounds more natural than kore wa." },
  { en: "The hotel was expensive and old.", ja: "hoteru wa takakute, furukatta desu", jp: "ホテルは高くて、古かったです。", fu: "高=たか 古=ふる", f: "te_state", a: "takai", a2: ["furui"] },

  // ---- ii ------------------------------------------------------------------
  { en: "The weather is good today.", ja: "kyou wa tenki ga ii desu", jp: "今日は天気がいいです。", fu: "今日=きょう 天気=てんき", f: "pres", a: "ii" },
  { en: "This camera is not good.", ja: "kono kamera wa yokunai desu", jp: "このカメラはよくないです。", fu: "", f: "neg", a: "ii" },
  { en: "Yesterday's weather was good.", ja: "kinou wa tenki ga yokatta desu", jp: "昨日は天気がよかったです。", fu: "昨日=きのう 天気=てんき", f: "past", a: "ii" },
  { en: "The test was not good.", ja: "tesuto wa yokunakatta desu", jp: "テストはよくなかったです。", fu: "", f: "pastneg", a: "ii" },
  { en: "My friend is a good person.", ja: "tomodachi wa ii hito desu", jp: "友達はいい人です。", fu: "友達=ともだち 人=ひと", f: "attr", a: "ii" },
  { en: "This hotel is good and cheap.", ja: "kono hoteru wa yokute, yasui desu", jp: "このホテルはよくて、安いです。", fu: "安=やす", f: "te_state", a: "ii", a2: ["yasui"] },

  // ---- hayai (early) -------------------------------------------------------
  { en: "Tomorrow's test is early.", ja: "ashita no tesuto wa hayai desu", jp: "明日のテストは早いです。", fu: "明日=あした 早=はや", f: "pres", a: "hayai (early)" },
  { en: "The party is not early.", ja: "paatii wa hayakunai desu", jp: "パーティーは早くないです。", fu: "早=はや", f: "neg", a: "hayai (early)" },
  { en: "This morning's bus was early.", ja: "kesa no basu wa hayakatta desu", jp: "今朝のバスは早かったです。", fu: "今朝=けさ 早=はや", f: "past", a: "hayai (early)" },
  { en: "I ate an early breakfast.", ja: "hayai asagohan o tabemashita", jp: "早い朝ご飯を食べました。", fu: "早=はや 朝=あさ 飯=はん 食=た", f: "attr", a: "hayai (early)",
    pl: "hayai asagohan o tabeta", plj: "早い朝ご飯を食べた。" },
  { en: "The class is early and long.", ja: "kurasu wa hayakute, nagai desu", jp: "クラスは早くて、長いです。", fu: "早=はや 長=なが", f: "te_state", a: "hayai (early)", a2: ["nagai"] },

  // ---- nagai ---------------------------------------------------------------
  { en: "This movie is long.", ja: "kono eiga wa nagai desu", jp: "この映画は長いです。", fu: "映画=えいが 長=なが", f: "pres", a: "nagai" },
  { en: "My hair is not long.", ja: "(watashi no) kami wa nagakunai desu", jp: "私の髪は長くないです。", fu: "私=わたし 髪=かみ 長=なが", f: "neg", a: "nagai" },
  { en: "The trip was long.", ja: "ryokou wa nagakatta desu", jp: "旅行は長かったです。", fu: "旅行=りょこう 長=なが", f: "past", a: "nagai" },
  { en: "I read a long book.", ja: "nagai hon o yomimashita", jp: "長い本を読みました。", fu: "長=なが 本=ほん 読=よ", f: "attr", a: "nagai",
    pl: "nagai hon o yonda", plj: "長い本を読んだ。" },
  { en: "The class was long and boring.", ja: "kurasu wa nagakute, tsumaranakatta desu", jp: "クラスは長くて、つまらなかったです。", fu: "長=なが", f: "te_state", a: "nagai", a2: ["tsumaranai"] },

  // ---- mijikai -------------------------------------------------------------
  { en: "My younger brother's hair is short.", ja: "otouto no kami wa mijikai desu", jp: "弟の髪は短いです。", fu: "弟=おとうと 髪=かみ 短=みじか", f: "pres", a: "mijikai" },
  { en: "This paper is not short.", ja: "kono repooto wa mijikakunai desu", jp: "このレポートは短くないです。", fu: "短=みじか", f: "neg", a: "mijikai" },
  { en: "The weekend was short.", ja: "shuumatsu wa mijikakatta desu", jp: "週末は短かったです。", fu: "週末=しゅうまつ 短=みじか", f: "past", a: "mijikai" },
  { en: "I wrote a short paper.", ja: "mijikai repooto o kakimashita", jp: "短いレポートを書きました。", fu: "短=みじか 書=か", f: "attr", a: "mijikai",
    pl: "mijikai repooto o kaita", plj: "短いレポートを書いた。" },
  { en: "The movie was short and interesting.", ja: "eiga wa mijikakute, omoshirokatta desu", jp: "映画は短くて、面白かったです。", fu: "映画=えいが 短=みじか 面白=おもしろ", f: "te_state", a: "mijikai", a2: ["omoshiroi"] },

  // ---- hayai (fast) --------------------------------------------------------
  { en: "That car is fast.", ja: "{ano|sono} kuruma wa hayai desu", jp: "あの車は速いです。", fu: "車=くるま 速=はや", f: "pres", a: "hayai (fast)" },
  { en: "My computer is not fast.", ja: "(watashi no) pasokon wa hayakunai desu", jp: "私のパソコンは速くないです。", fu: "私=わたし 速=はや", f: "neg", a: "hayai (fast)" },
  { en: "The train was fast.", ja: "densha wa hayakatta desu", jp: "電車は速かったです。", fu: "電車=でんしゃ 速=はや", f: "past", a: "hayai (fast)" },
  { en: "I have a fast bicycle.", ja: "hayai jitensha ga arimasu", jp: "速い自転車があります。", fu: "速=はや 自転車=じてんしゃ", f: "attr", a: "hayai (fast)",
    pl: "hayai jitensha ga aru", plj: "速い自転車がある。", note: "Things use aru (arimasu), not iru." },
  { en: "This train is fast and convenient.", ja: "kono densha wa hayakute, benri desu", jp: "この電車は速くて、便利です。", fu: "電車=でんしゃ 速=はや 便利=べんり", f: "te_state", a: "hayai (fast)", a2: ["benri"] },

  // ---- se ga takai ---------------------------------------------------------
  { en: "My friend is tall.", ja: "tomodachi wa se ga takai desu", jp: "友達は背が高いです。", fu: "友達=ともだち 背=せ 高=たか", f: "pres", a: "se ga takai" },
  { en: "My younger sister is not tall.", ja: "imouto wa se ga takakunai desu", jp: "妹は背が高くないです。", fu: "妹=いもうと 背=せ 高=たか", f: "neg", a: "se ga takai" },
  { en: "My grandfather was tall.", ja: "{ojiisan|sofu} wa se ga takakatta desu", jp: "おじいさんは背が高かったです。", fu: "背=せ 高=たか", f: "past", a: "se ga takai" },
  { en: "That tall person is my teacher.", ja: "{ano|sono} se ga takai hito wa (watashi no) sensei desu", jp: "あの背が高い人は私の先生です。", fu: "背=せ 高=たか 人=ひと 私=わたし 先生=せんせい", f: "attr", a: "se ga takai",
    note: "Before a noun, se ga takai keeps ga: se ga takai hito (se no takai hito is also used)." },
  { en: "My older brother is tall and good-looking.", ja: "{ani|oniisan} wa se ga takakute, kakkoii desu", jp: "兄は背が高くて、かっこいいです。", fu: "兄=あに 背=せ 高=たか", f: "te_state", a: "se ga takai", a2: ["kakkoii"] },

  // ---- se ga hikui ---------------------------------------------------------
  { en: "My mother is short.", ja: "{haha|okaasan} wa se ga hikui desu", jp: "母は背が低いです。", fu: "母=はは 背=せ 低=ひく", f: "pres", a: "se ga hikui", gloss: SHORT_STATURE },
  { en: "My younger brother is not short.", ja: "otouto wa se ga hikukunai desu", jp: "弟は背が低くないです。", fu: "弟=おとうと 背=せ 低=ひく", f: "neg", a: "se ga hikui", gloss: SHORT_STATURE },
  { en: "My grandmother was short.", ja: "{obaasan|sobo} wa se ga hikukatta desu", jp: "おばあさんは背が低かったです。", fu: "背=せ 低=ひく", f: "past", a: "se ga hikui", gloss: SHORT_STATURE },
  { en: "That short person is a doctor.", ja: "{ano|sono} se ga hikui hito wa isha desu", jp: "あの背が低い人は医者です。", fu: "背=せ 低=ひく 人=ひと 医者=いしゃ", f: "attr", a: "se ga hikui", gloss: SHORT_STATURE },
  { en: "My younger sister is short and cute.", ja: "imouto wa se ga hikukute, kawaii desu", jp: "妹は背が低くて、かわいいです。", fu: "妹=いもうと 背=せ 低=ひく", f: "te_state", a: "se ga hikui", a2: ["kawaii"], gloss: SHORT_STATURE },

  // ---- atama ga ii ---------------------------------------------------------
  { en: "My younger brother is smart.", ja: "otouto wa atama ga ii desu", jp: "弟は頭がいいです。", fu: "弟=おとうと 頭=あたま", f: "pres", a: "atama ga ii" },
  { en: "That dog is not smart.", ja: "{ano|sono} inu wa atama ga yokunai desu", jp: "あの犬は頭がよくないです。", fu: "犬=いぬ 頭=あたま", f: "neg", a: "atama ga ii" },
  { en: "My grandfather was smart.", ja: "{ojiisan|sofu} wa atama ga yokatta desu", jp: "おじいさんは頭がよかったです。", fu: "頭=あたま", f: "past", a: "atama ga ii" },
  { en: "My friend is a smart student.", ja: "tomodachi wa atama ga ii gakusei desu", jp: "友達は頭がいい学生です。", fu: "友達=ともだち 頭=あたま 学生=がくせい", f: "attr", a: "atama ga ii" },
  { en: "My older sister is smart and kind.", ja: ["{ane|oneesan} wa atama ga yokute, yasashii desu", "{ane|oneesan} wa atama ga yokute, shinsetsu desu"], jp: "姉は頭がよくて、やさしいです。", fu: "姉=あね 頭=あたま", f: "te_state", a: "atama ga ii", a2: ["yasashii"] },

  // ---- kakkoii -------------------------------------------------------------
  { en: "My older brother is good-looking.", ja: "{ani|oniisan} wa kakkoii desu", jp: "兄はかっこいいです。", fu: "兄=あに", f: "pres", a: "kakkoii" },
  { en: "That car is not cool.", ja: "{ano|sono} kuruma wa kakkoyokunai desu", jp: "あの車はかっこよくないです。", fu: "車=くるま", f: "neg", a: "kakkoii" },
  { en: "The shoes were cool.", ja: "kutsu wa kakkoyokatta desu", jp: "くつはかっこよかったです。", fu: "", f: "past", a: "kakkoii" },
  { en: "This is a cool camera.", ja: "kore wa kakkoii kamera desu", jp: "これはかっこいいカメラです。", fu: "", f: "attr", a: "kakkoii" },
  { en: "That man is good-looking and kind.", ja: ["{ano|sono} otoko no hito wa kakkoyokute, yasashii desu", "{ano|sono} otoko no hito wa kakkoyokute, shinsetsu desu"], jp: "あの男の人はかっこよくて、やさしいです。", fu: "男=おとこ 人=ひと", f: "te_state", a: "kakkoii", a2: ["yasashii"] },

  // ---- kawaii --------------------------------------------------------------
  { en: "This cat is cute.", ja: "kono neko wa kawaii desu", jp: "この猫はかわいいです。", fu: "猫=ねこ", f: "pres", a: "kawaii" },
  { en: "That cap is not cute.", ja: "{ano|sono} boushi wa kawaikunai desu", jp: "あのぼうしはかわいくないです。", fu: "", f: "neg", a: "kawaii" },
  { en: "The child was cute.", ja: "kodomo wa kawaikatta desu", jp: "子供はかわいかったです。", fu: "子供=こども", f: "past", a: "kawaii" },
  { en: "I bought a cute T-shirt.", ja: "kawaii tiishatsu o kaimashita", jp: "かわいいTシャツを買いました。", fu: "買=か", f: "attr", a: "kawaii",
    pl: "kawaii tiishatsu o katta", plj: "かわいいTシャツを買った。" },
  { en: "That child is cute and energetic.", ja: "{ano|sono} kodomo wa kawaikute, genki desu", jp: "あの子供はかわいくて、元気です。", fu: "子供=こども 元気=げんき", f: "te_state", a: "kawaii", a2: ["genki"] },

  // ---- suki ----------------------------------------------------------------
  { en: "I like cats.", ja: "neko ga suki desu", jp: "私は猫が好きです。", fu: "私=わたし 猫=ねこ 好=す", f: "pres", a: "suki" },
  { en: "My younger brother does not like vegetables.", ja: "otouto wa yasai ga suki janai desu", jp: "弟は野菜が好きじゃないです。", fu: "弟=おとうと 野菜=やさい 好=す", f: "neg", a: "suki" },
  { en: "My father liked music.", ja: "{chichi|otousan} wa ongaku ga suki deshita", jp: "父は音楽が好きでした。", fu: "父=ちち 音楽=おんがく 好=す", f: "past", a: "suki" },
  { en: "Coffee is my favorite drink.", ja: "koohii wa (watashi no) {suki|daisuki} na nomimono desu", jp: "コーヒーは私の好きな飲み物です。", fu: "私=わたし 好=す 飲=の 物=もの", f: "attr", a: "suki" },
  { en: "I like music, so I often go to karaoke.", ja: "ongaku ga suki de, yoku karaoke {ni|e} ikimasu", jp: "私は音楽が好きで、よくカラオケに行きます。", fu: "私=わたし 音楽=おんがく 好=す 行=い", f: "te_reason", a: "suki",
    pl: "ongaku ga suki de, yoku karaoke {ni|e} iku", plj: "私は音楽が好きで、よくカラオケに行く。" },

  // ---- kirai ---------------------------------------------------------------
  { en: "My older sister dislikes dogs.", ja: "{ane|oneesan} wa inu ga kirai desu", jp: "姉は犬が嫌いです。", fu: "姉=あね 犬=いぬ 嫌=きら", f: "pres", a: "kirai" },
  { en: "I don't dislike fish.", ja: "sakana ga kirai janai desu", jp: "私は魚が嫌いじゃないです。", fu: "私=わたし 魚=さかな 嫌=きら", f: "neg", a: "kirai" },
  { en: "My younger sister disliked tomatoes.", ja: "imouto wa tomato ga kirai deshita", jp: "妹はトマトが嫌いでした。", fu: "妹=いもうと 嫌=きら", f: "past", a: "kirai" },
  { en: "Meat is a food I dislike.", ja: "niku wa (watashi no) kirai na tabemono desu", jp: "肉は私の嫌いな食べ物です。", fu: "肉=にく 私=わたし 嫌=きら 食=た 物=もの", f: "attr", a: "kirai" },
  { en: "I dislike tests, and I dislike homework too.", ja: "tesuto ga kirai de, shukudai mo kirai desu", jp: "私はテストが嫌いで、宿題も嫌いです。", fu: "私=わたし 嫌=きら 宿題=しゅくだい 嫌=きら", f: "te_join", a: "kirai" },

  // ---- daisuki -------------------------------------------------------------
  { en: "My younger sister loves ice cream.", ja: "imouto wa aisukuriimu ga daisuki desu", jp: "妹はアイスクリームが大好きです。", fu: "妹=いもうと 大好=だいす", f: "pres", a: "daisuki" },
  { en: "I don't love coffee.", ja: "koohii ga daisuki janai desu", jp: "私はコーヒーが大好きじゃないです。", fu: "私=わたし 大好=だいす", f: "neg", a: "daisuki" },
  { en: "My grandmother loved flowers.", ja: "{obaasan|sobo} wa hana ga daisuki deshita", jp: "おばあさんは花が大好きでした。", fu: "花=はな 大好=だいす", f: "past", a: "daisuki" },
  { en: "This is my favorite song.", ja: "kore wa (watashi no) {daisuki|suki} na uta desu", jp: "これは私の大好きな歌です。", fu: "私=わたし 大好=だいす 歌=うた", f: "attr", a: "daisuki" },
  { en: "My younger brother loves games, so he plays every day.", ja: "otouto wa geemu ga daisuki de, mainichi shimasu", jp: "弟はゲームが大好きで、毎日します。", fu: "弟=おとうと 大好=だいす 毎日=まいにち", f: "te_reason", a: "daisuki",
    pl: "otouto wa geemu ga daisuki de, mainichi suru", plj: "弟はゲームが大好きで、毎日する。" },

  // ---- daikirai ------------------------------------------------------------
  { en: "My younger brother hates homework.", ja: "otouto wa shukudai ga daikirai desu", jp: "弟は宿題が大嫌いです。", fu: "弟=おとうと 宿題=しゅくだい 大嫌=だいきら", f: "pres", a: "daikirai" },
  { en: "I don't hate winter.", ja: "fuyu ga daikirai janai desu", jp: "私は冬が大嫌いじゃないです。", fu: "私=わたし 冬=ふゆ 大嫌=だいきら", f: "neg", a: "daikirai" },
  { en: "My older brother hated vegetables.", ja: "{ani|oniisan} wa yasai ga daikirai deshita", jp: "兄は野菜が大嫌いでした。", fu: "兄=あに 野菜=やさい 大嫌=だいきら", f: "past", a: "daikirai" },
  { en: "This is a song I hate.", ja: "kore wa (watashi no) daikirai na uta desu", jp: "これは私の大嫌いな歌です。", fu: "私=わたし 大嫌=だいきら 歌=うた", f: "attr", a: "daikirai" },
  { en: "I hate rain, and I hate snow too.", ja: "ame ga daikirai de, yuki mo daikirai desu", jp: "私は雨が大嫌いで、雪も大嫌いです。", fu: "私=わたし 雨=あめ 大嫌=だいきら 雪=ゆき 大嫌=だいきら", f: "te_join", a: "daikirai" },

  // ---- kirei ---------------------------------------------------------------
  { en: "This room is clean.", ja: "kono heya wa kirei desu", jp: "この部屋はきれいです。", fu: "部屋=へや", f: "pres", a: "kirei" },
  { en: "My desk is not clean.", ja: "(watashi no) tsukue wa kirei janai desu", jp: "私の机はきれいじゃないです。", fu: "私=わたし 机=つくえ", f: "neg", a: "kirei" },
  { en: "The sea was beautiful.", ja: "umi wa kirei deshita", jp: "海はきれいでした。", fu: "海=うみ", f: "past", a: "kirei" },
  { en: "The hotel room was not clean.", ja: "hoteru no heya wa kirei janakatta desu", jp: "ホテルの部屋はきれいじゃなかったです。", fu: "部屋=へや", f: "pastneg", a: "kirei" },
  { en: "I took a beautiful photo.", ja: "kirei na shashin o torimashita", jp: "きれいな写真を撮りました。", fu: "写真=しゃしん 撮=と", f: "attr", a: "kirei",
    pl: "kirei na shashin o totta", plj: "きれいな写真を撮った。" },
  { en: "This hotel is clean and convenient.", ja: "kono hoteru wa kirei de, benri desu", jp: "このホテルはきれいで、便利です。", fu: "便利=べんり", f: "te_state", a: "kirei", a2: ["benri"] },

  // ---- genki ---------------------------------------------------------------
  { en: "My grandfather is healthy.", ja: "{ojiisan|sofu} wa genki desu", jp: "おじいさんは元気です。", fu: "元気=げんき", f: "pres", a: "genki" },
  { en: "My dog is not energetic today.", ja: "(watashi no) inu wa kyou genki janai desu", jp: "私の犬は今日元気じゃないです。", fu: "私=わたし 犬=いぬ 今日=きょう 元気=げんき", f: "neg", a: "genki" },
  { en: "The children were energetic.", ja: "kodomo wa genki deshita", jp: "子供は元気でした。", fu: "子供=こども 元気=げんき", f: "past", a: "genki" },
  { en: "I wasn't well yesterday.", ja: "kinou wa genki janakatta desu", jp: "昨日は元気じゃなかったです。", fu: "昨日=きのう 元気=げんき", f: "pastneg", a: "genki" },
  { en: "That is an energetic dog.", ja: "{are|sore} wa genki na inu desu", jp: "あれは元気な犬です。", fu: "元気=げんき 犬=いぬ", f: "attr", a: "genki", gloss: { that: "are / sore" } },
  { en: "My grandmother is healthy and kind.", ja: ["{obaasan|sobo} wa genki de, yasashii desu", "{obaasan|sobo} wa genki de, shinsetsu desu"], jp: "おばあさんは元気で、やさしいです。", fu: "元気=げんき", f: "te_state", a: "genki", a2: ["yasashii"] },

  // ---- shizuka -------------------------------------------------------------
  { en: "The library is quiet.", ja: "toshokan wa shizuka desu", jp: "図書館は静かです。", fu: "図書館=としょかん 静=しず", f: "pres", a: "shizuka" },
  { en: "This cafe is not quiet.", ja: "kono kafe wa shizuka janai desu", jp: "このカフェは静かじゃないです。", fu: "静=しず", f: "neg", a: "shizuka" },
  { en: "The town was not quiet.", ja: "machi wa shizuka janakatta desu", jp: "町は静かじゃなかったです。", fu: "町=まち 静=しず", f: "pastneg", a: "shizuka" },
  { en: "It's a quiet room.", ja: "shizuka na heya desu", jp: "静かな部屋です。", fu: "静=しず 部屋=へや", f: "attr", a: "shizuka" },
  { en: "This park is quiet and beautiful.", ja: "kono kouen wa shizuka de, kirei desu", jp: "この公園は静かで、きれいです。", fu: "公園=こうえん 静=しず", f: "te_state", a: "shizuka", a2: ["kirei"] },

  // ---- nigiyaka ------------------------------------------------------------
  { en: "This town is lively.", ja: "kono machi wa nigiyaka desu", jp: "この町はにぎやかです。", fu: "町=まち", f: "pres", a: "nigiyaka" },
  { en: "The cafeteria is not lively today.", ja: "kyou (wa) shokudou wa nigiyaka janai desu", jp: "今日、食堂はにぎやかじゃないです。", fu: "今日=きょう 食堂=しょくどう", f: "neg", a: "nigiyaka" },
  { en: "The party was lively.", ja: "paatii wa nigiyaka deshita", jp: "パーティーはにぎやかでした。", fu: "", f: "past", a: "nigiyaka" },
  { en: "I went to a lively restaurant.", ja: "nigiyaka na resutoran {ni|e} ikimashita", jp: "にぎやかなレストランに行きました。", fu: "行=い", f: "attr", a: "nigiyaka",
    pl: "nigiyaka na resutoran {ni|e} itta", plj: "にぎやかなレストランに行った。" },
  { en: "The department store is lively and big.", ja: "depaato wa nigiyaka de, ookii desu", jp: "デパートはにぎやかで、大きいです。", fu: "大=おお", f: "te_state", a: "nigiyaka", a2: ["ookii"] },

  // ---- hima ----------------------------------------------------------------
  { en: "I am free today.", ja: "kyou wa hima desu", jp: "今日は暇です。", fu: "今日=きょう 暇=ひま", f: "pres", a: "hima" },
  { en: "My older sister is not free this week.", ja: "{ane|oneesan} wa konshuu hima janai desu", jp: "姉は今週暇じゃないです。", fu: "姉=あね 今週=こんしゅう 暇=ひま", f: "neg", a: "hima" },
  { en: "I was free yesterday.", ja: "kinou wa hima deshita", jp: "昨日は暇でした。", fu: "昨日=きのう 暇=ひま", f: "past", a: "hima" },
  { en: "I was not free last weekend.", ja: "senshuumatsu wa hima janakatta desu", jp: "先週末は暇じゃなかったです。", fu: "先週末=せんしゅうまつ 暇=ひま", f: "pastneg", a: "hima" },
  { en: "When I'm free, I watch TV.", ja: "hima na toki, terebi o mimasu", jp: "暇な時、テレビを見ます。", fu: "暇=ひま 時=とき 見=み", f: "attr", a: "hima",
    pl: "hima na toki, terebi o miru", plj: "暇な時、テレビを見る。", note: "toki (time, when) is a noun, so a na-adjective takes na before it." },
  { en: "I'm free today, so I'm bored.", ja: "kyou wa hima de, tsumaranai desu", jp: "今日は暇で、つまらないです。", fu: "今日=きょう 暇=ひま", f: "te_reason", a: "hima", a2: ["tsumaranai"] },

  // ---- taihen --------------------------------------------------------------
  { en: "Homework is tough.", ja: "shukudai wa taihen desu", jp: "宿題は大変です。", fu: "宿題=しゅくだい 大変=たいへん", f: "pres", a: "taihen" },
  { en: "Japanese class is not tough.", ja: "nihongo no kurasu wa taihen janai desu", jp: "日本語のクラスは大変じゃないです。", fu: "日本語=にほんご 大変=たいへん", f: "neg", a: "taihen" },
  { en: "The test was tough.", ja: "tesuto wa taihen deshita", jp: "テストは大変でした。", fu: "大変=たいへん", f: "past", a: "taihen" },
  { en: "It was a tough weekend.", ja: "taihen na shuumatsu deshita", jp: "大変な週末でした。", fu: "大変=たいへん 週末=しゅうまつ", f: "attr", a: "taihen" },
  { en: "Work is tough and busy.", ja: "shigoto wa taihen de, isogashii desu", jp: "仕事は大変で、忙しいです。", fu: "仕事=しごと 大変=たいへん 忙=いそが", f: "te_state", a: "taihen", a2: ["isogashii"] },

  // ---- shinsetsu -----------------------------------------------------------
  { en: "The nurse is kind.", ja: "kangoshi(san) wa shinsetsu desu", jp: "看護師さんは親切です。", fu: "看護師=かんごし 親切=しんせつ", f: "pres", a: "shinsetsu", gloss: { kind: "shinsetsu" } },
  { en: "That doctor is not kind.", ja: "{ano|sono} isha wa shinsetsu janai desu", jp: "あの医者は親切じゃないです。", fu: "医者=いしゃ 親切=しんせつ", f: "neg", a: "shinsetsu", gloss: { kind: "shinsetsu" } },
  { en: "The people at the hotel were kind.", ja: "hoteru no hito wa shinsetsu deshita", jp: "ホテルの人は親切でした。", fu: "人=ひと 親切=しんせつ", f: "past", a: "shinsetsu", gloss: { kind: "shinsetsu" } },
  { en: "That person is a kind teacher.", ja: "{ano|sono} hito wa shinsetsu na sensei desu", jp: "あの人は親切な先生です。", fu: "人=ひと 親切=しんせつ 先生=せんせい", f: "attr", a: "shinsetsu", gloss: { kind: "shinsetsu" } },
  { en: "My host family was kind and fun.", ja: "hoomusutei no kazoku wa shinsetsu de, tanoshikatta desu", jp: "ホームステイの家族は親切で、楽しかったです。", fu: "家族=かぞく 親切=しんせつ 楽=たの", f: "te_state", a: "shinsetsu", a2: ["tanoshii"], gloss: { kind: "shinsetsu" } },

  // ---- benri ---------------------------------------------------------------
  { en: "My smartphone is convenient.", ja: "(watashi no) sumaho wa benri desu", jp: "私のスマホは便利です。", fu: "私=わたし 便利=べんり", f: "pres", a: "benri" },
  { en: "This bus stop is not convenient.", ja: "kono basutei wa benri janai desu", jp: "このバス停は便利じゃないです。", fu: "停=てい 便利=べんり", f: "neg", a: "benri" },
  { en: "That hotel was not convenient.", ja: "{ano|sono} hoteru wa benri janakatta desu", jp: "あのホテルは便利じゃなかったです。", fu: "便利=べんり", f: "pastneg", a: "benri" },
  { en: "A convenience store is a convenient place.", ja: "konbini wa benri na tokoro desu", jp: "コンビニは便利な所です。", fu: "便利=べんり 所=ところ", f: "attr", a: "benri" },
  { en: "A bicycle is convenient and cheap.", ja: "jitensha wa benri de, yasui desu", jp: "自転車は便利で、安いです。", fu: "自転車=じてんしゃ 便利=べんり 安=やす", f: "te_state", a: "benri", a2: ["yasui"] },

  // ---- jouzu ---------------------------------------------------------------
  { en: "My mother is good at cooking.", ja: "{haha|okaasan} wa ryouri ga jouzu desu", jp: "母は料理が上手です。", fu: "母=はは 料理=りょうり 上手=じょうず", f: "pres", a: "jouzu" },
  { en: "I am not good at Japanese.", ja: "nihongo ga jouzu janai desu", jp: "私は日本語が上手じゃないです。", fu: "私=わたし 日本語=にほんご 上手=じょうず", f: "neg", a: "jouzu" },
  { en: "My grandfather was good at singing.", ja: "{ojiisan|sofu} wa uta ga jouzu deshita", jp: "おじいさんは歌が上手でした。", fu: "歌=うた 上手=じょうず", f: "past", a: "jouzu" },
  { en: "My older brother is someone who is good at tennis.", ja: "{ani|oniisan} wa tenisu ga jouzu na hito desu", jp: "兄はテニスが上手な人です。", fu: "兄=あに 上手=じょうず 人=ひと", f: "attr", a: "jouzu" },
  { en: "My older sister is good at English, and she is smart.", ja: "{ane|oneesan} wa {eigo|eego} ga jouzu de, atama ga ii desu", jp: "姉は英語が上手で、頭がいいです。", fu: "姉=あね 英語=えいご 上手=じょうず 頭=あたま", f: "te_state", a: "jouzu", a2: ["atama ga ii"] },

  // ---- heta ----------------------------------------------------------------
  { en: "I am bad at singing.", ja: "uta ga heta desu", jp: "私は歌が下手です。", fu: "私=わたし 歌=うた 下手=へた", f: "pres", a: "heta" },
  { en: "My father is not bad at driving.", ja: "{chichi|otousan} wa unten ga heta janai desu", jp: "父は運転が下手じゃないです。", fu: "父=ちち 運転=うんてん 下手=へた", f: "neg", a: "heta" },
  { en: "I was poor at kanji.", ja: "kanji ga heta deshita", jp: "私は漢字が下手でした。", fu: "私=わたし 漢字=かんじ 下手=へた", f: "past", a: "heta" },
  { en: "My father is someone who is bad at cooking.", ja: "{chichi|otousan} wa ryouri ga heta na hito desu", jp: "父は料理が下手な人です。", fu: "父=ちち 料理=りょうり 下手=へた 人=ひと", f: "attr", a: "heta" },
  { en: "I am bad at sports, and I am bad at games too.", ja: "supootsu ga heta de, geemu mo heta desu", jp: "私はスポーツが下手で、ゲームも下手です。", fu: "私=わたし 下手=へた 下手=へた", f: "te_join", a: "heta" },

  // ---- yuumei --------------------------------------------------------------
  { en: "This temple is famous.", ja: "kono otera wa yuumei desu", jp: "このお寺は有名です。", fu: "寺=てら 有名=ゆうめい", f: "pres", a: "yuumei" },
  { en: "That restaurant is not famous.", ja: "{ano|sono} resutoran wa yuumei janai desu", jp: "あのレストランは有名じゃないです。", fu: "有名=ゆうめい", f: "neg", a: "yuumei" },
  { en: "That bookstore was famous.", ja: "{ano|sono} hon'ya wa yuumei deshita", jp: "あの本屋は有名でした。", fu: "本屋=ほんや 有名=ゆうめい", f: "past", a: "yuumei" },
  { en: "I read a famous book.", ja: "yuumei na hon o yomimashita", jp: "有名な本を読みました。", fu: "有名=ゆうめい 本=ほん 読=よ", f: "attr", a: "yuumei",
    pl: "yuumei na hon o yonda", plj: "有名な本を読んだ。" },
  { en: "This cafe is famous and expensive.", ja: "kono kafe wa yuumei de, takai desu", jp: "このカフェは有名で、高いです。", fu: "有名=ゆうめい 高=たか", f: "te_state", a: "yuumei", a2: ["takai"] },

  // ======== TE-FORM: connecting two descriptions (different things) ========
  { en: "My older brother is tall, and my younger brother is short.", ja: "{ani|oniisan} wa se ga takakute, otouto wa se ga hikui desu", jp: "兄は背が高くて、弟は背が低いです。", fu: "兄=あに 背=せ 高=たか 弟=おとうと 背=せ 低=ひく", f: "te_join", a: "se ga takai", a2: ["se ga hikui"], gloss: SHORT_STATURE },
  { en: "Summer is hot, and winter is cold.", ja: "natsu wa atsukute, fuyu wa samui desu", jp: "夏は暑くて、冬は寒いです。", fu: "夏=なつ 暑=あつ 冬=ふゆ 寒=さむ", f: "te_join", a: "atsui (weather)", a2: ["samui"] },
  { en: "This bag is cheap, and that bag is expensive.", ja: "kono kaban wa yasukute, {ano|sono} kaban wa takai desu", jp: "このかばんは安くて、あのかばんは高いです。", fu: "安=やす 高=たか", f: "te_join", a: "yasui", a2: ["takai"] },
  { en: "Japanese is difficult, and English is easy.", ja: "nihongo wa muzukashikute, {eigo|eego} wa yasashii desu", jp: "日本語は難しくて、英語はやさしいです。", fu: "日本語=にほんご 難=むずか 英語=えいご", f: "te_join", a: "muzukashii", a2: ["yasashii"] },
  { en: "My father is busy, and my mother is free.", ja: "{chichi|otousan} wa isogashikute, {haha|okaasan} wa hima desu", jp: "父は忙しくて、母は暇です。", fu: "父=ちち 忙=いそが 母=はは 暇=ひま", f: "te_join", a: "isogashii", a2: ["hima"] },
  { en: "My room is new, and my older sister's room is old.", ja: "(watashi no) heya wa atarashikute, {ane|oneesan} no heya wa furui desu", jp: "私の部屋は新しくて、姉の部屋は古いです。", fu: "私=わたし 部屋=へや 新=あたら 姉=あね 部屋=へや 古=ふる", f: "te_join", a: "atarashii", a2: ["furui"] },
  { en: "The movie was interesting, and the food was delicious.", ja: "eiga wa omoshirokute, tabemono wa oishikatta desu", jp: "映画は面白くて、食べ物はおいしかったです。", fu: "映画=えいが 面白=おもしろ 食=た 物=もの", f: "te_join", a: "omoshiroi", a2: ["oishii"] },
  { en: "The hotel was good, and the restaurant was cheap.", ja: "hoteru wa yokute, resutoran wa yasukatta desu", jp: "ホテルはよくて、レストランは安かったです。", fu: "安=やす", f: "te_join", a: "ii", a2: ["yasui"] },
  { en: "The cat is cute, and the dog is scary.", ja: "neko wa kawaikute, inu wa kowai desu", jp: "猫はかわいくて、犬は怖いです。", fu: "猫=ねこ 犬=いぬ 怖=こわ", f: "te_join", a: "kawaii", a2: ["kowai"] },
  { en: "The train is fast, and the bus is convenient.", ja: "densha wa hayakute, basu wa benri desu", jp: "電車は速くて、バスは便利です。", fu: "電車=でんしゃ 速=はや 便利=べんり", f: "te_join", a: "hayai (fast)", a2: ["benri"] },
  { en: "The library is quiet, and the cafe is lively.", ja: "toshokan wa shizuka de, kafe wa nigiyaka desu", jp: "図書館は静かで、カフェはにぎやかです。", fu: "図書館=としょかん 静=しず", f: "te_join", a: "shizuka", a2: ["nigiyaka"] },
  { en: "My older sister is good at English, and my older brother is good at Japanese.", ja: "{ane|oneesan} wa {eigo|eego} ga jouzu de, {ani|oniisan} wa nihongo ga jouzu desu", jp: "姉は英語が上手で、兄は日本語が上手です。", fu: "姉=あね 英語=えいご 上手=じょうず 兄=あに 日本語=にほんご 上手=じょうず", f: "te_join", a: "jouzu" },
  { en: "I like dogs, and my younger sister likes cats.", ja: "watashi wa inu ga suki de, imouto wa neko ga suki desu", jp: "私は犬が好きで、妹は猫が好きです。", fu: "私=わたし 犬=いぬ 好=す 妹=いもうと 猫=ねこ 好=す", f: "te_join", a: "suki" },
  { en: "My grandfather is healthy, and my grandmother is kind.", ja: ["{ojiisan|sofu} wa genki de, {obaasan|sobo} wa yasashii desu", "{ojiisan|sofu} wa genki de, {obaasan|sobo} wa shinsetsu desu"], jp: "おじいさんは元気で、おばあさんはやさしいです。", fu: "元気=げんき", f: "te_join", a: "genki", a2: ["yasashii"] },
  { en: "This hotel is famous, and that hotel is cheap.", ja: "kono hoteru wa yuumei de, {ano|sono} hoteru wa yasui desu", jp: "このホテルは有名で、あのホテルは安いです。", fu: "有名=ゆうめい 安=やす", f: "te_join", a: "yuumei", a2: ["yasui"] },
  { en: "The room was clean, and the hotel staff were kind.", ja: "heya wa kirei de, hoteru no hito wa shinsetsu deshita", jp: "部屋はきれいで、ホテルの人は親切でした。", fu: "部屋=へや 人=ひと 親切=しんせつ", f: "te_join", a: "kirei", a2: ["shinsetsu"], gloss: { kind: "shinsetsu" } },
  { en: "Work is tough, and school is fun.", ja: "shigoto wa taihen de, gakkou wa tanoshii desu", jp: "仕事は大変で、学校は楽しいです。", fu: "仕事=しごと 大変=たいへん 学校=がっこう 楽=たの", f: "te_join", a: "taihen", a2: ["tanoshii"] },
  { en: "My older brother is bad at cooking, and my older sister is good at cooking.", ja: "{ani|oniisan} wa ryouri ga heta de, {ane|oneesan} wa ryouri ga jouzu desu", jp: "兄は料理が下手で、姉は料理が上手です。", fu: "兄=あに 料理=りょうり 下手=へた 姉=あね 料理=りょうり 上手=じょうず", f: "te_join", a: "heta", a2: ["jouzu"] },

  // ======== TE-FORM: reason or cause (…, so …) ==============================
  { en: "This book is difficult, so I don't understand it.", ja: "kono hon wa muzukashikute, wakarimasen", jp: "この本は難しくて、わかりません。", fu: "本=ほん 難=むずか", f: "te_reason", a: "muzukashii",
    pl: "kono hon wa muzukashikute, wakaranai", plj: "この本は難しくて、わからない。" },
  { en: "This bag was expensive, so I didn't buy it.", ja: "kono kaban wa takakute, kaimasen deshita", jp: "このかばんは高くて、買いませんでした。", fu: "高=たか 買=か", f: "te_reason", a: "takai",
    pl: "kono kaban wa takakute, kawanakatta", plj: "このかばんは高くて、買わなかった。",
    note: "The te-form part has no tense of its own: the past is shown only by kaimasen deshita at the end." },
  { en: "The coffee was hot, so I couldn't drink it.", ja: "koohii {ga|wa} atsukute, nomemasen deshita", jp: "コーヒーが熱くて、飲めませんでした。", fu: "熱=あつ 飲=の", f: "te_reason", a: "atsui (thing)",
    pl: "koohii {ga|wa} atsukute, nomenakatta", plj: "コーヒーが熱くて、飲めなかった。", gloss: { drink: "nomu → nomeru (can drink)" } },
  { en: "It was cold today, so I didn't go out.", ja: "kyou wa samukute, dekakemasen deshita", jp: "今日は寒くて、出かけませんでした。", fu: "今日=きょう 寒=さむ 出=で", f: "te_reason", a: "samui",
    pl: "kyou wa samukute, dekakenakatta", plj: "今日は寒くて、出かけなかった。" },
  { en: "I was busy yesterday, so I didn't do my homework.", ja: "kinou wa isogashikute, shukudai o shimasen deshita", jp: "昨日は忙しくて、宿題をしませんでした。", fu: "昨日=きのう 忙=いそが 宿題=しゅくだい", f: "te_reason", a: "isogashii",
    pl: "kinou wa isogashikute, shukudai o shinakatta", plj: "昨日は忙しくて、宿題をしなかった。" },
  { en: "The movie was boring, so I fell asleep.", ja: "eiga {ga|wa} tsumaranakute, nemashita", jp: "映画がつまらなくて、寝ました。", fu: "映画=えいが 寝=ね", f: "te_reason", a: "tsumaranai",
    pl: "eiga {ga|wa} tsumaranakute, neta", plj: "映画がつまらなくて、寝た。" },
  { en: "The trip was fun, so I took a lot of photos.", ja: "ryokou {ga|wa} tanoshikute, takusan shashin o torimashita", jp: "旅行が楽しくて、たくさん写真を撮りました。", fu: "旅行=りょこう 楽=たの 写真=しゃしん 撮=と", f: "te_reason", a: "tanoshii",
    pl: "ryokou {ga|wa} tanoshikute, takusan shashin o totta", plj: "旅行が楽しくて、たくさん写真を撮った。" },
  { en: "This restaurant is cheap, so I often go there.", ja: "kono resutoran wa yasukute, yoku ikimasu", jp: "このレストランは安くて、よく行きます。", fu: "安=やす 行=い", f: "te_reason", a: "yasui",
    pl: "kono resutoran wa yasukute, yoku iku", plj: "このレストランは安くて、よく行く。" },
  { en: "The weather was good, so the sea was beautiful.", ja: "tenki {ga|wa} yokute, umi {ga|wa} kirei deshita", jp: "天気がよくて、海がきれいでした。", fu: "天気=てんき 海=うみ", f: "te_reason", a: "ii", a2: ["kirei"] },
  { en: "The movie was scary, so I couldn't sleep.", ja: ["eiga {ga|wa} kowakute, nemuremasen deshita", "eiga {ga|wa} kowakute, neraremasen deshita"], jp: "映画が怖くて、眠れませんでした。", fu: "映画=えいが 怖=こわ 眠=ねむ", f: "te_reason", a: "kowai",
    pl: ["eiga {ga|wa} kowakute, nemurenakatta", "eiga {ga|wa} kowakute, nerarenakatta"], plj: "映画が怖くて、眠れなかった。", gloss: { sleep: "neru → nerareru / nemureru (can sleep)" } },
  { en: "The room is small, so there is no desk.", ja: "heya {ga|wa} chiisakute, tsukue ga arimasen", jp: "部屋が小さくて、机がありません。", fu: "部屋=へや 小=ちい 机=つくえ", f: "te_reason", a: "chiisai",
    pl: "heya {ga|wa} chiisakute, tsukue ga nai", plj: "部屋が小さくて、机がない。" },
  { en: "The movie was long, so I got tired.", ja: "eiga {ga|wa} nagakute, tsukaremashita", jp: "映画が長くて、疲れました。", fu: "映画=えいが 長=なが 疲=つか", f: "te_reason", a: "nagai",
    pl: "eiga {ga|wa} nagakute, tsukareta", plj: "映画が長くて、疲れた。" },
  { en: "These shoes are cool, so I wear them every day.", ja: "kono kutsu wa kakkoyokute, mainichi hakimasu", jp: "このくつはかっこよくて、毎日はきます。", fu: "毎日=まいにち", f: "te_reason", a: "kakkoii",
    pl: "kono kutsu wa kakkoyokute, mainichi haku", plj: "このくつはかっこよくて、毎日はく。", gloss: { these: "kono" } },
  { en: "This room is quiet, so I can sleep well.", ja: ["kono heya wa shizuka de, yoku neraremasu", "kono heya wa shizuka de, yoku nemuremasu"], jp: "この部屋は静かで、よく寝られます。", fu: "部屋=へや 静=しず 寝=ね", f: "te_reason", a: "shizuka",
    pl: ["kono heya wa shizuka de, yoku nerareru", "kono heya wa shizuka de, yoku nemureru"], plj: "この部屋は静かで、よく寝られる。", gloss: { sleep: "neru → nerareru / nemureru (can sleep)", well: "yoku" } },
  { en: "This smartphone is convenient, so I use it every day.", ja: "kono sumaho wa benri de, mainichi tsukaimasu", jp: "このスマホは便利で、毎日使います。", fu: "便利=べんり 毎日=まいにち 使=つか", f: "te_reason", a: "benri",
    pl: "kono sumaho wa benri de, mainichi tsukau", plj: "このスマホは便利で、毎日使う。" },
  { en: "Work was tough, so I got tired.", ja: "shigoto {ga|wa} taihen de, tsukaremashita", jp: "仕事が大変で、疲れました。", fu: "仕事=しごと 大変=たいへん 疲=つか", f: "te_reason", a: "taihen",
    pl: "shigoto {ga|wa} taihen de, tsukareta", plj: "仕事が大変で、疲れた。" },
  { en: "My mother is good at cooking, so dinner is delicious.", ja: "{haha|okaasan} wa ryouri ga jouzu de, bangohan {ga|wa} oishii desu", jp: "母は料理が上手で、晩ご飯がおいしいです。", fu: "母=はは 料理=りょうり 上手=じょうず 晩=ばん 飯=はん", f: "te_reason", a: "jouzu", a2: ["oishii"] },
  { en: "I'm bad at singing, so I dislike karaoke.", ja: "uta ga heta de, karaoke ga kirai desu", jp: "私は歌が下手で、カラオケが嫌いです。", fu: "私=わたし 歌=うた 下手=へた 嫌=きら", f: "te_reason", a: "heta", a2: ["kirai"] },
  { en: "I dislike vegetables, so I don't eat them.", ja: "yasai ga kirai de, tabemasen", jp: "私は野菜が嫌いで、食べません。", fu: "私=わたし 野菜=やさい 嫌=きら 食=た", f: "te_reason", a: "kirai",
    pl: "yasai ga kirai de, tabenai", plj: "私は野菜が嫌いで、食べない。" },
  { en: "The town was lively, so it was fun.", ja: "machi {ga|wa} nigiyaka de, tanoshikatta desu", jp: "町がにぎやかで、楽しかったです。", fu: "町=まち 楽=たの", f: "te_reason", a: "nigiyaka", a2: ["tanoshii"] },
  { en: "This temple is famous, so there are many people.", ja: "kono otera wa yuumei de, hito ga takusan imasu", jp: "このお寺は有名で、人がたくさんいます。", fu: "寺=てら 有名=ゆうめい 人=ひと", f: "te_reason", a: "yuumei",
    pl: "kono otera wa yuumei de, hito ga takusan iru", plj: "このお寺は有名で、人がたくさんいる。" },
  { en: "The hotel was clean, so I slept well.", ja: "hoteru {ga|wa} kirei de, yoku nemashita", jp: "ホテルがきれいで、よく寝ました。", fu: "寝=ね", f: "te_reason", a: "kirei",
    pl: "hoteru {ga|wa} kirei de, yoku neta", plj: "ホテルがきれいで、よく寝た。", gloss: { well: "yoku" } },
  { en: "My grandmother is healthy, so she goes to the park every day.", ja: "{obaasan|sobo} wa genki de, mainichi kouen {ni|e} ikimasu", jp: "おばあさんは元気で、毎日公園に行きます。", fu: "元気=げんき 毎日=まいにち 公園=こうえん 行=い", f: "te_reason", a: "genki",
    pl: "{obaasan|sobo} wa genki de, mainichi kouen {ni|e} iku", plj: "おばあさんは元気で、毎日公園に行く。" },
];
