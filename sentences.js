// ============================================================================
// ADVERB SENTENCE LIST
// Vocabulary comes only from nihonggo-tutor/Word Bank (adverbs, nouns, verbs,
// adjectives, particles, pronouns). Every sentence practises one adverb.
//
// One line per sentence:
//   en   – the English prompt
//   ja   – the answer in romaji, POLITE form. Extra syntax:
//            {ni|e}      either choice is accepted (first one is shown)
//            (watashi no) optional word(s)
//          Use an array for completely different accepted answers.
//          Two sentences are separated by ". " (e.g. sorekara / dakara).
//   jp   – the polite answer in Japanese script (adverbs always in kana)
//   adv  – the adverb practised (key of ADVERBS below)
//   adv2 – other adverb(s) that also appear (shown in hints only)
//   v    – verb(s) the sentence conjugates (keys of VERBS below). The plain
//          form is worked out from them: tabemashita → tabeta, ikimasen → ikanai,
//          ikimashou → ikou, matte kudasai → matte, … and desu → da / dropped.
//   pl / plj – plain answer in romaji / Japanese, only where the automatic
//          one would be wrong (mostly questions).
//   note – optional tip shown after answering
//   gloss – optional hover overrides for this sentence ({ word: "romaji" })
//
// A leading "watashi wa" / "boku wa" is always accepted, so it is left out.
// ============================================================================

// Adverbs grouped by what they do. kana is how it appears in jp sentences;
// alt lists other spellings accepted in "fill in the adverb" mode.
const ADVERBS = {
  freq: { title: "How often", label: "frequency adverb", items: {
    itsumo:   { kana: "いつも",   en: "always" },
    yoku:     { kana: "よく",     en: "often" },
    taitei:   { kana: "たいてい", en: "usually" },
    tokidoki: { kana: "ときどき", en: "sometimes" },
  }},
  degree: { title: "How much", label: "degree / amount adverb", items: {
    totemo:  { kana: "とても",   en: "very" },
    sugoku:  { kana: "すごく",   en: "extremely; super" },
    chotto:  { kana: "ちょっと", en: "a little" },
    takusan: { kana: "たくさん", en: "a lot; many" },
    gurai:   { kana: "ぐらい",   en: "about (amount)", alt: ["kurai", "くらい"] },
  }},
  neg: { title: "Used with a negative", label: "adverb that needs a negative", items: {
    amari:     { kana: "あまり",   en: "not much; not very" },
    zenzen:    { kana: "ぜんぜん", en: "not at all" },
    nanimo:    { kana: "なにも",   en: "not … anything" },
    "betsu ni": { kana: "べつに",   en: "not … particularly" },
    mada:      { kana: "まだ",     en: "not … yet" },
  }},
  manner: { title: "How & when", label: "manner / time adverb", items: {
    yukkuri: { kana: "ゆっくり", en: "slowly; leisurely" },
    sugu:    { kana: "すぐ",     en: "right away" },
    osoku:   { kana: "おそく",   en: "late" },
    "ato de": { kana: "あとで",   en: "later" },
  }},
  who: { title: "With whom", label: "who-with adverb", items: {
    "issho ni":  { kana: "いっしょに", en: "together" },
    "hitori de": { kana: "ひとりで",   en: "alone" },
    "minna de":  { kana: "みんなで",   en: "all together" },
  }},
  link: { title: "Linking sentences", label: "linking adverb (starts the 2nd sentence)", items: {
    sorekara: { kana: "それから", en: "and then" },
    dakara:   { kana: "だから",   en: "so; therefore" },
    demo:     { kana: "でも",     en: "but" },
  }},
  sent: { title: "Whole sentence & questions", label: "sentence / question adverb", items: {
    mochiron:  { kana: "もちろん",   en: "of course" },
    yokattara: { kana: "よかったら", en: "if you like" },
    doushite:  { kana: "どうして",   en: "why" },
    dou:       { kana: "どう",       en: "how" },
  }},
};

// What each group is about, shown after answering.
const RULES = {
  freq: "Frequency adverbs usually come near the start: after the topic (X wa) or before the object. They don't change the verb.",
  degree: "Degree adverbs go right before the adjective or verb they strengthen or soften. Amounts (takusan) can go before or after 'noun o'.",
  neg: "These adverbs need a NEGATIVE ending: -masen, -nai, -kunai, janai. With a positive ending they sound wrong.",
  manner: "Manner and time adverbs usually go right before the verb (or before 'object o verb').",
  who: "'with whom' words end in a particle: issho ni, hitori de, minna de. 'X to issho ni' = together with X.",
  link: "A linking word starts the second sentence and connects it to the first. Both sentences end normally.",
  sent: "Sentence adverbs set the tone of the whole sentence; they usually come first.",
};

// Extra tips for particular adverbs, shown after answering.
const ADV_NOTES = {
  amari: "amari + negative = not much / not very. amari takai desu ✗ → amari takakunai desu ✓",
  zenzen: "zenzen + negative = not at all. zenzen wakarimasu ✗ → zenzen wakarimasen ✓",
  nanimo: "nanimo + negative = nothing. The particle o drops: nanimo tabemasen (not nanimo o).",
  "betsu ni": "betsu ni + negative = not particularly. Often paired with nanimo: betsu ni nanimo shimasen.",
  mada: "mada + -te imasen = haven't … yet: mada tabete imasen. Not mada tabemasen deshita (that means 'didn't eat').",
  yoku: "yoku = often. It is also the adverb form of ii, so in other sentences it can mean 'well'.",
  totemo: "totemo goes with positive words. For 'not very', use amari + negative instead.",
  sugoku: "sugoku is stronger and more casual than totemo.",
  chotto: "chotto also softens requests: chotto matte kudasai.",
  takusan: "takusan can go before the verb (kudamono o takusan tabemashita) or before the noun with no (takusan no kudamono).",
  gurai: "gurai (or kurai) goes after an amount or length of time: ichijikan gurai. For a clock time use goro: ichiji goro.",
  osoku: "osoku is the adverb form of osoi (late). osoku made = until late.",
  "ato de": "ato de = later. Don't confuse with the particle no ato de (after …).",
  "issho ni": "issho ni = together. With a person: tomodachi to issho ni.",
  "hitori de": "hitori de = alone, by yourself. hitori (no de) = one person.",
  "minna de": "minna de = all together as a group (everyone does it at once).",
  sorekara: "sorekara = and then: the next thing in time order.",
  dakara: "dakara = so / therefore: the second sentence is the result of the first.",
  demo: "demo = but, at the start of a sentence. Inside one sentence use ~ga: …desu ga, …",
  yokattara: "yokattara = if you like. Follow it with an invitation (-masen ka / -mashou) or a request (-te kudasai).",
  doushite: "doushite = why. A plain-form question usually ends in no: doushite konakatta no?",
  dou: "dou = how. dou desu ka = how is it? / how about …? dou deshita ka = how was it?",
  mochiron: "mochiron = of course. It usually starts the answer.",
};

// Verbs that sentences conjugate. Romaji key → [class, dictionary form in
// Japanese script]. class: u (u-verb), ru (ru-verb), suru, kuru.
// The part before any "(…)" is the dictionary form.
const VERBS = {
  iku: ["u", "行く"], kaeru: ["u", "帰る"], kiku: ["u", "聞く"], nomu: ["u", "飲む"],
  hanasu: ["u", "話す"], yomu: ["u", "読む"], aru: ["u", "ある"], kau: ["u", "買う"],
  kaku: ["u", "書く"], toru: ["u", "撮る"], matsu: ["u", "待つ"], wakaru: ["u", "わかる"],
  oyogu: ["u", "泳ぐ"], yaru: ["u", "やる"], kaesu: ["u", "返す"], tsukau: ["u", "使う"],
  tetsudau: ["u", "手伝う"], hairu: ["u", "入る"], yasumu: ["u", "休む"], utau: ["u", "歌う"],
  hataraku: ["u", "働く"], "iru (need)": ["u", "いる"], suu: ["u", "すう"], tsukuru: ["u", "作る"],
  furu: ["u", "降る"],
  okiru: ["ru", "起きる"], taberu: ["ru", "食べる"], neru: ["ru", "寝る"], miru: ["ru", "見る"],
  iru: ["ru", "いる"], dekakeru: ["ru", "出かける"], wasureru: ["ru", "忘れる"], abiru: ["ru", "あびる"],
  suru: ["suru", "する"], kuru: ["kuru", "来る"],
};

// i-adjectives (dictionary form), so plain sentences drop desu after them.
const I_ADJS = ["atarashii", "furui", "atsui", "samui", "isogashii", "ookii", "chiisai",
  "omoshiroi", "tsumaranai", "yasashii", "muzukashii", "kakkoii", "kowai", "tanoshii",
  "yasui", "takai", "ii", "hayai", "nagai", "mijikai", "hikui", "kawaii", "oishii"];

// ============================================================================
// HOVER GLOSSARY: English word or phrase → romaji, shown when hovering a word
// in the prompt. The longest phrase wins, case is ignored. Adverbs are left
// out on purpose: they are what you are practising.
// ============================================================================
const GLOSS = {
  // people & animals
  "friend": "tomodachi", "my friend": "tomodachi", "mother": "haha / okaasan", "my mother": "haha / okaasan",
  "father": "chichi / otousan", "my father": "chichi / otousan",
  "older sister": "ane / oneesan", "older brother": "ani / oniisan",
  "younger sister": "imouto", "younger brother": "otouto",
  "grandmother": "obaasan", "grandfather": "ojiisan", "teacher": "sensei",
  "family": "kazoku", "dog": "inu", "dogs": "inu", "cat": "neko", "cats": "neko",
  "people": "hito", "you": "anata",
  // places
  "library": "toshokan", "cafe": "kafe", "school": "gakkou", "home": "uchi", "park": "kouen",
  "temple": "otera", "hospital": "byouin", "bookstore": "hon'ya", "supermarket": "suupaa",
  "bank": "ginkou", "sea": "umi", "hotel": "hoteru", "restaurant": "resutoran", "room": "heya",
  "party": "paatii", "karaoke": "karaoke", "company": "kaisha",
  // things
  "coffee": "koohii", "sake": "osake", "water": "mizu", "bread": "pan", "fruit": "kudamono",
  "vegetables": "yasai", "ice cream": "aisukuriimu", "tonkatsu": "tonkatsu",
  "breakfast": "asagohan", "lunch": "hirugohan", "dinner": "bangohan",
  "book": "hon", "books": "hon", "newspaper": "shinbun", "tv": "terebi", "music": "ongaku",
  "games": "geemu", "movie": "eiga", "movies": "eiga", "photo": "shashin", "photos": "shashin",
  "smartphone": "sumaho", "glasses": "megane", "bag": "kaban", "t-shirt": "tiishatsu",
  "pen": "pen", "homework": "shukudai", "test": "tesuto", "kanji": "kanji",
  "japanese": "nihongo", "japanese class": "nihongo no kurasu", "money": "okane",
  "tennis": "tenisu", "sports": "supootsu", "songs": "uta", "barbecue": "baabekyuu",
  "trip": "ryokou", "car": "kuruma", "bus": "basu", "shower": "shawaa", "bath": "ofuro",
  "weather": "tenki", "rain": "ame", "rained": "ame ga furu", "raining": "ame ga furu",
  "snows": "yuki ga furu", "work": "shigoto",
  // time
  "morning": "asa", "this morning": "kesa", "today": "kyou", "yesterday": "kinou",
  "tomorrow": "ashita", "weekend": "shuumatsu", "weekends": "shuumatsu",
  "summer": "natsu", "winter": "fuyu", "night": "yoru", "saturday": "doyoubi",
  "sundays": "nichiyoubi", "last week": "senshuu", "one hour": "ichijikan", "two hours": "nijikan",
  "until": "made",
  // verbs (dictionary form)
  "drink": "nomu", "drank": "nomu", "eat": "taberu", "eats": "taberu", "ate": "taberu",
  "go": "iku", "goes": "iku", "went": "iku", "come": "kuru", "came": "kuru",
  "comes home": "kaeru", "came home": "kaeru", "went home": "kaeru",
  "read": "yomu", "reads": "yomu", "watch": "miru", "watched": "miru",
  "listen to": "kiku", "study": "benkyou suru", "studied": "benkyou suru",
  "get up": "okiru", "got up": "okiru", "sleep": "neru", "slept": "neru",
  "go to sleep": "neru", "goes to sleep": "neru", "went to bed": "neru",
  "rest": "yasumu", "wait": "matsu", "waited": "matsu", "buy": "kau", "bought": "kau",
  "take": "toru", "took": "toru", "cook": "ryouri suru", "cooked": "ryouri suru",
  "call": "denwa suru", "calls": "denwa suru", "sing": "utau", "sang": "utau",
  "help": "tetsudau", "live": "sumu → sunde iru", "wears": "kakeru (glasses)",
  "forgets": "wasureru", "understand": "wakaru", "swam": "oyogu", "use": "tsukau",
  "return": "kaesu", "write": "kaku", "smoke": "tabako o suu", "need": "iru",
  "know": "shiru → shitte iru", "works": "hataraku", "play": "suru", "plays": "suru",
  "go out": "dekakeru", "do": "suru", "did": "suru", "doing": "suru", "cleaned": "souji suru",
  "makes": "tsukuru", "speak": "hanasu", "do laundry": "sentaku suru",
  "took a bath": "ofuro ni hairu", "take a shower": "shawaa o abiru", "took a shower": "shawaa o abiru",
  "have": "aru", "has": "motsu → motte iru", "there is": "aru", "there are": "iru / aru",
  "had a barbecue": "baabekyuu o suru", "drives": "kuruma de iku",
  // adjectives (dictionary form)
  "interesting": "omoshiroi", "difficult": "muzukashii", "hot": "atsui", "cute": "kawaii",
  "expensive": "takai", "cheap": "yasui", "busy": "isogashii", "quiet": "shizuka",
  "lively": "nigiyaka", "beautiful": "kirei", "clean": "kirei", "delicious": "oishii",
  "scary": "kowai", "energetic": "genki", "good": "ii", "good at": "jouzu", "fun": "tanoshii",
  "famous": "yuumei", "tall": "se ga takai", "short": "se ga hikui", "like": "suki",
  "love": "daisuki", "cold": "samui", "early": "hayai → hayaku",
  // for mada (haven't … yet): past participles, -te form shown
  "eaten": "taberu → tabete", "done": "suru → shite", "gotten up": "okiru → okite",
  "married": "kekkon suru → kekkon shite",
  "taken a shower": "shawaa o abiru → abite", "souvenir": "omiyage", "souvenirs": "omiyage",
  // phrases where "like" / "you" must NOT be glossed
  "if you like": null, "would you like to": null,
};

// Shared tip for invitation sentences, where both -masen ka and -mashou ka are accepted.
const INVITE_NOTE = "Both work: -masen ka (\"won't you…?\") is a polite invitation that leaves the other person free to say no; " +
  "-mashou ka (\"shall we…?\") is a suggestion to do it together. Plain: -nai? (ikanai?) and volitional + ka (ikou ka?). " +
  "Not -masu ka: ikimasu ka only asks whether someone is going.";

const SENTENCES = [
  // ======== HOW OFTEN ======================================================
  // itsumo · always
  { en: "I always drink coffee in the morning.", ja: "itsumo asa koohii o nomimasu", jp: "いつも朝コーヒーを飲みます。", adv: "itsumo", v: "nomu" },
  { en: "My father always comes home late.", ja: "{chichi|otousan} wa itsumo osoku kaerimasu", jp: "父はいつもおそく帰ります。", adv: "itsumo", adv2: ["osoku"], v: "kaeru", gloss: { late: null } },
  { en: "My younger sister is always energetic.", ja: "imouto wa itsumo genki desu", jp: "妹はいつも元気です。", adv: "itsumo" },
  { en: "I always study at the library.", ja: "itsumo toshokan de benkyou shimasu", jp: "いつも図書館で勉強します。", adv: "itsumo", v: "suru" },
  { en: "The teacher always wears glasses.", ja: "sensei wa itsumo megane o kakete imasu", jp: "先生はいつもめがねをかけています。", adv: "itsumo", v: "iru" },
  { en: "My family always eats dinner together.", ja: "(watashi no) kazoku wa itsumo issho ni bangohan o tabemasu", jp: "家族はいつもいっしょに晩ご飯を食べます。", adv: "itsumo", adv2: ["issho ni"], v: "taberu", gloss: { together: null } },
  { en: "The library is always quiet.", ja: "toshokan wa itsumo shizuka desu", jp: "図書館はいつも静かです。", adv: "itsumo" },

  // yoku · often
  { en: "I often go to the cafe.", ja: "yoku kafe {ni|e} ikimasu", jp: "よくカフェに行きます。", adv: "yoku", v: "iku" },
  { en: "My older brother often plays games.", ja: ["{ani|oniisan} wa yoku geemu o shimasu", "{ani|oniisan} wa yoku geemu o yarimasu"], jp: "兄はよくゲームをします。", adv: "yoku", v: ["suru", "yaru"] },
  { en: "I often listen to music.", ja: "yoku ongaku o kikimasu", jp: "よく音楽を聞きます。", adv: "yoku", v: "kiku" },
  { en: "It often rains in summer.", ja: "natsu wa yoku ame ga furimasu", jp: "夏はよく雨が降ります。", adv: "yoku", v: "furu", gloss: { rains: "ame ga furu" } },
  { en: "My friend often calls me.", ja: "tomodachi wa yoku (watashi ni) denwa shimasu", jp: "友達はよく私に電話します。", adv: "yoku", v: "suru", gloss: { me: "watashi" } },
  { en: "I often take photos with my smartphone.", ja: "yoku sumaho de shashin o torimasu", jp: "よくスマホで写真を撮ります。", adv: "yoku", v: "toru" },
  { en: "My grandmother often makes tonkatsu.", ja: "obaasan wa yoku tonkatsu o tsukurimasu", jp: "おばあさんはよくとんかつを作ります。", adv: "yoku", v: "tsukuru" },

  // taitei · usually
  { en: "I usually get up early.", ja: "taitei hayaku okimasu", jp: "たいてい早く起きます。", adv: "taitei", v: "okiru",
    note: "hayaku (early) is the adverb form of hayai: drop i, add ku." },
  { en: "On weekends I usually stay home.", ja: "shuumatsu wa taitei uchi ni imasu", jp: "週末はたいていうちにいます。", adv: "taitei", v: "iru", gloss: { stay: "iru" } },
  { en: "For breakfast I usually eat bread.", ja: "asagohan {wa|ni} taitei pan o tabemasu", jp: "朝ご飯はたいていパンを食べます。", adv: "taitei", v: "taberu" },
  { en: "My father usually goes to work by car.", ja: "{chichi|otousan} wa taitei kuruma de {kaisha|shigoto} {ni|e} ikimasu", jp: "父はたいてい車で会社に行きます。", adv: "taitei", v: "iku", gloss: { work: "kaisha / shigoto", "by car": "kuruma de" } },
  { en: "I usually take a shower at night.", ja: "taitei yoru shawaa o abimasu", jp: "たいてい夜シャワーをあびます。", adv: "taitei", v: "abiru" },
  { en: "On Sundays I usually do laundry.", ja: "nichiyoubi wa taitei sentaku shimasu", jp: "日曜日はたいていせんたくします。", adv: "taitei", v: "suru" },

  // tokidoki · sometimes
  { en: "I sometimes go to karaoke.", ja: "tokidoki karaoke {ni|e} ikimasu", jp: "ときどきカラオケに行きます。", adv: "tokidoki", v: "iku" },
  { en: "I sometimes drink sake.", ja: "tokidoki osake o nomimasu", jp: "ときどきお酒を飲みます。", adv: "tokidoki", v: "nomu" },
  { en: "My younger brother sometimes forgets his homework.", ja: "otouto wa tokidoki shukudai o wasuremasu", jp: "弟はときどき宿題を忘れます。", adv: "tokidoki", v: "wasureru", gloss: { his: null } },
  { en: "It sometimes snows in winter.", ja: "fuyu wa tokidoki yuki ga furimasu", jp: "冬はときどき雪が降ります。", adv: "tokidoki", v: "furu" },
  { en: "I sometimes cook.", ja: "tokidoki ryouri shimasu", jp: "ときどき料理します。", adv: "tokidoki", v: "suru" },
  { en: "The teacher is sometimes scary.", ja: "sensei wa tokidoki kowai desu", jp: "先生はときどき怖いです。", adv: "tokidoki" },
  { en: "I sometimes help my mother.", ja: "tokidoki {haha|okaasan} o tetsudaimasu", jp: "ときどき母を手伝います。", adv: "tokidoki", v: "tetsudau" },

  // ======== HOW MUCH =======================================================
  // totemo · very
  { en: "This book is very interesting.", ja: "kono hon wa totemo omoshiroi desu", jp: "この本はとても面白いです。", adv: "totemo", gloss: { this: "kono" } },
  { en: "The weather was very good yesterday.", ja: "kinou wa tenki ga totemo yokatta desu", jp: "昨日は天気がとてもよかったです。", adv: "totemo" },
  { en: "My older sister is very good at Japanese.", ja: "{ane|oneesan} wa nihongo ga totemo jouzu desu", jp: "姉は日本語がとても上手です。", adv: "totemo" },
  { en: "The cafe was very lively.", ja: "kafe wa totemo nigiyaka deshita", jp: "カフェはとてもにぎやかでした。", adv: "totemo" },
  { en: "This bag is very expensive.", ja: "kono kaban wa totemo takai desu", jp: "このかばんはとても高いです。", adv: "totemo", gloss: { this: "kono" } },
  { en: "This park is very beautiful.", ja: "kono kouen wa totemo kirei desu", jp: "この公園はとてもきれいです。", adv: "totemo", gloss: { this: "kono" } },

  // sugoku · extremely
  { en: "Today is extremely hot.", ja: "kyou wa sugoku atsui desu", jp: "今日はすごく暑いです。", adv: "sugoku" },
  { en: "That movie was extremely scary.", ja: "{ano|sono} eiga wa sugoku kowakatta desu", jp: "あの映画はすごく怖かったです。", adv: "sugoku", gloss: { that: "ano / sono" } },
  { en: "My dog is extremely cute.", ja: "(watashi no) inu wa sugoku kawaii desu", jp: "私の犬はすごくかわいいです。", adv: "sugoku" },
  { en: "I was extremely busy last week.", ja: "senshuu wa sugoku isogashikatta desu", jp: "先週はすごく忙しかったです。", adv: "sugoku" },
  { en: "This ice cream is extremely delicious.", ja: "kono aisukuriimu wa sugoku oishii desu", jp: "このアイスクリームはすごくおいしいです。", adv: "sugoku", gloss: { this: "kono" } },
  { en: "The test was extremely difficult.", ja: "tesuto wa sugoku muzukashikatta desu", jp: "テストはすごく難しかったです。", adv: "sugoku" },

  // chotto · a little
  { en: "I'm a little busy today.", ja: "kyou wa chotto isogashii desu", jp: "今日はちょっと忙しいです。", adv: "chotto" },
  { en: "Please wait a little.", ja: "chotto matte kudasai", jp: "ちょっと待ってください。", adv: "chotto", v: "matsu" },
  { en: "I understand Japanese a little.", ja: "nihongo ga chotto wakarimasu", jp: "日本語がちょっとわかります。", adv: "chotto", v: "wakaru",
    note: "wakaru takes ga: nihongo ga wakarimasu." },
  { en: "This coffee is a little hot.", ja: "kono koohii wa chotto atsui desu", jp: "このコーヒーはちょっと熱いです。", adv: "chotto", gloss: { this: "kono" } },
  { en: "I'll rest a little.", ja: "chotto yasumimasu", jp: "ちょっと休みます。", adv: "chotto", v: "yasumu" },
  { en: "This T-shirt is a little expensive.", ja: "kono {tiishatsu|tishatsu} wa chotto takai desu", jp: "このTシャツはちょっと高いです。", adv: "chotto", gloss: { this: "kono" } },

  // takusan · a lot
  { en: "I ate a lot of fruit.", ja: "kudamono o takusan tabemashita", jp: "果物をたくさん食べました。", adv: "takusan", v: "taberu" },
  { en: "There are many people in the park.", ja: "kouen ni hito ga takusan imasu", jp: "公園に人がたくさんいます。", adv: "takusan", v: "iru",
    note: "People and animals use imasu (iru); things use arimasu (aru)." },
  { en: "I have a lot of homework today.", ja: "kyou wa shukudai ga takusan arimasu", jp: "今日は宿題がたくさんあります。", adv: "takusan", v: "aru" },
  { en: "I took a lot of photos.", ja: "shashin o takusan torimashita", jp: "写真をたくさん撮りました。", adv: "takusan", v: "toru" },
  { en: "My friend has a lot of books.", ja: "tomodachi wa hon o takusan motte imasu", jp: "友達は本をたくさん持っています。", adv: "takusan", v: "iru" },
  { en: "I drank a lot of water.", ja: "mizu o takusan nomimashita", jp: "水をたくさん飲みました。", adv: "takusan", v: "nomu" },

  // gurai · about (amount)
  { en: "I studied for about one hour.", ja: "ichijikan gurai benkyou shimashita", jp: "一時間ぐらい勉強しました。", adv: "gurai", v: "suru" },
  { en: "I waited for about two hours.", ja: "nijikan gurai machimashita", jp: "二時間ぐらい待ちました。", adv: "gurai", v: "matsu" },
  { en: "I swam for about one hour.", ja: "ichijikan gurai oyogimashita", jp: "一時間ぐらい泳ぎました。", adv: "gurai", v: "oyogu" },
  { en: "My younger brother played games for about two hours.", ja: ["otouto wa nijikan gurai geemu o shimashita", "otouto wa nijikan gurai geemu o yarimashita"], jp: "弟は二時間ぐらいゲームをしました。", adv: "gurai", v: ["suru", "yaru"], gloss: { played: "suru" } },

  // ======== WITH A NEGATIVE ================================================
  // amari · not much / not very
  { en: "I don't watch TV much.", ja: "amari terebi o mimasen", jp: "あまりテレビを見ません。", adv: "amari", v: "miru" },
  { en: "This movie wasn't very interesting.", ja: "kono eiga wa amari omoshirokunakatta desu", jp: "この映画はあまり面白くなかったです。", adv: "amari", gloss: { this: "kono" } },
  { en: "I don't drink sake much.", ja: "osake {wa|o} amari nomimasen", jp: "お酒はあまり飲みません。", adv: "amari", v: "nomu" },
  { en: "Japanese isn't very difficult.", ja: "nihongo wa amari muzukashikunai desu", jp: "日本語はあまり難しくないです。", adv: "amari" },
  { en: "My father doesn't cook much.", ja: "{chichi|otousan} wa amari ryouri shimasen", jp: "父はあまり料理しません。", adv: "amari", v: "suru" },
  { en: "The hotel wasn't very clean.", ja: "hoteru wa amari kirei janakatta desu", jp: "ホテルはあまりきれいじゃなかったです。", adv: "amari" },
  { en: "I don't go to the bank much.", ja: "amari ginkou {ni|e} ikimasen", jp: "あまり銀行に行きません。", adv: "amari", v: "iku" },

  // zenzen · not at all
  { en: "I don't understand kanji at all.", ja: "kanji ga zenzen wakarimasen", jp: "漢字がぜんぜんわかりません。", adv: "zenzen", v: "wakaru" },
  { en: "I didn't sleep at all yesterday.", ja: "kinou wa zenzen nemasen deshita", jp: "昨日はぜんぜん寝ませんでした。", adv: "zenzen", v: "neru" },
  { en: "This test was not difficult at all.", ja: "kono tesuto wa zenzen muzukashikunakatta desu", jp: "このテストはぜんぜん難しくなかったです。", adv: "zenzen", gloss: { this: "kono" } },
  { en: "My older brother doesn't study at all.", ja: "{ani|oniisan} wa zenzen benkyou shimasen", jp: "兄はぜんぜん勉強しません。", adv: "zenzen", v: "suru" },
  { en: "I don't smoke at all.", ja: "zenzen tabako o suimasen", jp: "ぜんぜんたばこをすいません。", adv: "zenzen", v: "suu" },
  { en: "It's not cold at all today.", ja: "kyou wa zenzen samukunai desu", jp: "今日はぜんぜん寒くないです。", adv: "zenzen" },
  { en: "The library is not quiet at all.", ja: "toshokan wa zenzen shizuka janai desu", jp: "図書館はぜんぜん静かじゃないです。", adv: "zenzen" },

  // nanimo · not … anything
  { en: "I didn't eat anything this morning.", ja: "kesa wa nanimo tabemasen deshita", jp: "今朝はなにも食べませんでした。", adv: "nanimo", v: "taberu" },
  { en: "I didn't buy anything.", ja: "nanimo kaimasen deshita", jp: "なにも買いませんでした。", adv: "nanimo", v: "kau" },
  { en: "I don't need anything.", ja: "nanimo irimasen", jp: "なにもいりません。", adv: "nanimo", v: "iru (need)" },
  { en: "There is nothing in the bag.", ja: "kaban no naka ni (wa) nanimo arimasen", jp: "かばんの中になにもありません。", adv: "nanimo", v: "aru", gloss: { "in the": "no naka ni" } },
  { en: "I didn't do anything on the weekend.", ja: "shuumatsu wa nanimo shimasen deshita", jp: "週末はなにもしませんでした。", adv: "nanimo", v: "suru" },
  { en: "I didn't drink anything.", ja: "nanimo nomimasen deshita", jp: "なにも飲みませんでした。", adv: "nanimo", v: "nomu" },

  // betsu ni · not … particularly
  { en: "I'm not doing anything in particular tomorrow.", ja: "ashita wa betsu ni (nanimo) shimasen", jp: "明日はべつになにもしません。", adv: "betsu ni", adv2: ["nanimo"], v: "suru" },
  { en: "I don't particularly like sports.", ja: "supootsu {wa|ga} betsu ni suki janai desu", jp: "スポーツはべつに好きじゃないです。", adv: "betsu ni" },
  { en: "I don't particularly need anything.", ja: "betsu ni (nanimo) irimasen", jp: "べつになにもいりません。", adv: "betsu ni", adv2: ["nanimo"], v: "iru (need)" },
  { en: "I'm not particularly busy.", ja: "betsu ni isogashikunai desu", jp: "べつに忙しくないです。", adv: "betsu ni" },
  { en: "This restaurant isn't particularly famous.", ja: "kono resutoran wa betsu ni yuumei janai desu", jp: "このレストランはべつに有名じゃないです。", adv: "betsu ni", gloss: { this: "kono" } },

  // mada · not … yet  (mada + -te imasen)
  { en: "I haven't eaten lunch yet.", ja: "mada hirugohan o tabete imasen", jp: "まだ昼ご飯を食べていません。", adv: "mada", v: "iru" },
  { en: "I haven't done my homework yet.", ja: "mada shukudai o shite imasen", jp: "まだ宿題をしていません。", adv: "mada", v: "iru", gloss: { my: null } },
  { en: "My younger brother hasn't gotten up yet.", ja: "otouto wa mada okite imasen", jp: "弟はまだ起きていません。", adv: "mada", v: "iru" },
  { en: "I haven't bought souvenirs yet.", ja: "mada omiyage o katte imasen", jp: "まだおみやげを買っていません。", adv: "mada", v: "iru" },
  { en: "The bus hasn't come yet.", ja: "basu {wa|ga} mada kite imasen", jp: "バスはまだ来ていません。", adv: "mada", v: "iru" },
  { en: "I haven't read this book yet.", ja: "kono hon {wa|o} mada yonde imasen", jp: "この本はまだ読んでいません。", adv: "mada", v: "iru", gloss: { this: "kono" } },
  { en: "My older sister isn't married yet.", ja: "{ane|oneesan} wa mada kekkon shite imasen", jp: "姉はまだけっこんしていません。", adv: "mada", v: "iru",
    note: "Being married is a state, so it uses -te imasu: kekkon shite imasu (is married), kekkon shite imasen (isn't married)." },
  { en: "I haven't taken a shower yet.", ja: "mada shawaa o abite imasen", jp: "まだシャワーをあびていません。", adv: "mada", v: "iru" },

  // ======== HOW & WHEN =====================================================
  // yukkuri · slowly; leisurely
  { en: "Please speak slowly.", ja: "yukkuri hanashite kudasai", jp: "ゆっくり話してください。", adv: "yukkuri", v: "hanasu" },
  { en: "I took a leisurely bath.", ja: "yukkuri ofuro ni hairimashita", jp: "ゆっくりおふろに入りました。", adv: "yukkuri", v: "hairu" },
  { en: "On weekends I rest leisurely.", ja: "shuumatsu wa yukkuri yasumimasu", jp: "週末はゆっくり休みます。", adv: "yukkuri", v: "yasumu" },
  { en: "Please eat slowly.", ja: "yukkuri tabete kudasai", jp: "ゆっくり食べてください。", adv: "yukkuri", v: "taberu" },
  { en: "My grandfather reads the newspaper slowly.", ja: "ojiisan wa yukkuri shinbun o yomimasu", jp: "おじいさんはゆっくり新聞を読みます。", adv: "yukkuri", v: "yomu" },
  { en: "Please write slowly.", ja: "yukkuri kaite kudasai", jp: "ゆっくり書いてください。", adv: "yukkuri", v: "kaku" },

  // sugu · right away
  { en: "I'll come right away.", ja: "sugu kimasu", jp: "すぐ来ます。", adv: "sugu", v: "kuru" },
  { en: "I went home right away.", ja: "sugu uchi {ni|e} kaerimashita", jp: "すぐうちに帰りました。", adv: "sugu", v: "kaeru" },
  { en: "Please return the book right away.", ja: "sugu hon o kaeshite kudasai", jp: "すぐ本を返してください。", adv: "sugu", v: "kaesu" },
  { en: "My younger brother goes to sleep right away.", ja: "otouto wa sugu nemasu", jp: "弟はすぐ寝ます。", adv: "sugu", v: "neru" },
  { en: "I did my homework right away.", ja: "sugu shukudai o shimashita", jp: "すぐ宿題をしました。", adv: "sugu", v: "suru", gloss: { my: null } },
  { en: "The bus came right away.", ja: "basu {wa|ga} sugu kimashita", jp: "バスはすぐ来ました。", adv: "sugu", v: "kuru" },

  // osoku · late
  { en: "I got up late this morning.", ja: "kesa (wa) osoku okimashita", jp: "今朝おそく起きました。", adv: "osoku", v: "okiru" },
  { en: "I went to bed late yesterday.", ja: "kinou (wa) osoku nemashita", jp: "昨日おそく寝ました。", adv: "osoku", v: "neru" },
  { en: "My father works until late.", ja: "{chichi|otousan} wa osoku made hatarakimasu", jp: "父はおそくまで働きます。", adv: "osoku", v: "hataraku" },
  { en: "My older sister came home late.", ja: "{ane|oneesan} wa osoku kaerimashita", jp: "姉はおそく帰りました。", adv: "osoku", v: "kaeru" },
  { en: "I ate dinner late.", ja: "osoku bangohan o tabemashita", jp: "おそく晩ご飯を食べました。", adv: "osoku", v: "taberu" },

  // ato de · later
  { en: "I'll call you later.", ja: "(anata ni) ato de denwa shimasu", jp: "あとで電話します。", adv: "ato de", v: "suru",
    note: "Japanese usually leaves out 'you' (anata) when it is clear." },
  { en: "I'll do the homework later.", ja: "shukudai {wa|o} ato de shimasu", jp: "宿題はあとでします。", adv: "ato de", v: "suru" },
  { en: "Let's eat later.", ja: "ato de tabemashou", jp: "あとで食べましょう。", adv: "ato de", v: "taberu" },
  { en: "I'll read the newspaper later.", ja: "shinbun {wa|o} ato de yomimasu", jp: "新聞はあとで読みます。", adv: "ato de", v: "yomu" },
  { en: "Please come later.", ja: "ato de kite kudasai", jp: "あとで来てください。", adv: "ato de", v: "kuru" },

  // ======== WITH WHOM ======================================================
  // issho ni · together
  { en: "Let's go together.", ja: "issho ni ikimashou", jp: "いっしょに行きましょう。", adv: "issho ni", v: "iku" },
  { en: "I studied together with my friend.", ja: "tomodachi to issho ni benkyou shimashita", jp: "友達といっしょに勉強しました。", adv: "issho ni", v: "suru" },
  { en: "Would you like to eat lunch together?", ja: ["issho ni hirugohan o tabemasen ka", "issho ni hirugohan o tabemashou ka"], jp: "いっしょに昼ご飯を食べませんか？", adv: "issho ni", v: "taberu", note: INVITE_NOTE },
  { en: "I went to the temple together with my mother.", ja: "{haha|okaasan} to issho ni otera {ni|e} ikimashita", jp: "母といっしょにお寺に行きました。", adv: "issho ni", v: "iku" },
  { en: "Let's sing together.", ja: "issho ni utaimashou", jp: "いっしょに歌いましょう。", adv: "issho ni", v: "utau" },
  { en: "I play tennis together with my older brother.", ja: ["{ani|oniisan} to issho ni tenisu o shimasu", "{ani|oniisan} to issho ni tenisu o yarimasu"], jp: "兄といっしょにテニスをします。", adv: "issho ni", v: ["suru", "yaru"] },

  // hitori de · alone
  { en: "I live alone.", ja: "hitori de sunde imasu", jp: "ひとりで住んでいます。", adv: "hitori de", v: "iru" },
  { en: "I watched a movie alone.", ja: "hitori de eiga o mimashita", jp: "ひとりで映画を見ました。", adv: "hitori de", v: "miru" },
  { en: "My younger sister went to the hospital alone.", ja: "imouto wa hitori de byouin {ni|e} ikimashita", jp: "妹はひとりで病院に行きました。", adv: "hitori de", v: "iku" },
  { en: "I ate lunch alone.", ja: "hitori de hirugohan o tabemashita", jp: "ひとりで昼ご飯を食べました。", adv: "hitori de", v: "taberu" },
  { en: "I cleaned the room alone.", ja: "hitori de heya o souji shimashita", jp: "ひとりで部屋をそうじしました。", adv: "hitori de", v: "suru" },

  // minna de · all together
  { en: "Let's all take a photo together.", ja: "minna de shashin o torimashou", jp: "みんなで写真を撮りましょう。", adv: "minna de", v: "toru" },
  { en: "We all had a barbecue together.", ja: "minna de baabekyuu o shimashita", jp: "みんなでバーベキューをしました。", adv: "minna de", v: "suru", gloss: { we: null } },
  { en: "We all sang songs together.", ja: "minna de uta o utaimashita", jp: "みんなで歌を歌いました。", adv: "minna de", v: "utau", gloss: { we: null } },
  { en: "Let's all go to the sea together.", ja: "minna de umi {ni|e} ikimashou", jp: "みんなで海に行きましょう。", adv: "minna de", v: "iku" },
  { en: "We all ate dinner together.", ja: "minna de bangohan o tabemashita", jp: "みんなで晩ご飯を食べました。", adv: "minna de", v: "taberu", gloss: { we: null } },

  // ======== LINKING SENTENCES ==============================================
  // sorekara · and then
  { en: "I ate breakfast. And then I went to school.", ja: "asagohan o tabemashita. sorekara gakkou {ni|e} ikimashita", jp: "朝ご飯を食べました。それから学校に行きました。", adv: "sorekara", v: ["taberu", "iku"] },
  { en: "I did my homework. And then I watched TV.", ja: "shukudai o shimashita. sorekara terebi o mimashita", jp: "宿題をしました。それからテレビを見ました。", adv: "sorekara", v: ["suru", "miru"], gloss: { my: null } },
  { en: "I took a shower. And then I went to sleep.", ja: "shawaa o abimashita. sorekara nemashita", jp: "シャワーをあびました。それから寝ました。", adv: "sorekara", v: ["abiru", "neru"], gloss: { "went to sleep": "neru" } },
  { en: "I went to the bookstore. And then I went to the cafe.", ja: "hon'ya {ni|e} ikimashita. sorekara kafe {ni|e} ikimashita", jp: "本屋に行きました。それからカフェに行きました。", adv: "sorekara", v: "iku" },
  { en: "I bought vegetables at the supermarket. And then I cooked.", ja: "suupaa de yasai o kaimashita. sorekara ryouri shimashita", jp: "スーパーで野菜を買いました。それから料理しました。", adv: "sorekara", v: ["kau", "suru"] },

  // dakara · so
  { en: "It's raining. So I won't go out.", ja: "ame ga futte imasu. dakara dekakemasen", jp: "雨が降っています。だから出かけません。", adv: "dakara", v: ["iru", "dekakeru"] },
  { en: "There's a test tomorrow. So I'll study.", ja: "ashita tesuto ga arimasu. dakara benkyou shimasu", jp: "明日テストがあります。だから勉強します。", adv: "dakara", v: ["aru", "suru"], gloss: { "there's": "aru" } },
  { en: "I'm busy today. So I won't go to the party.", ja: "kyou wa isogashii desu. dakara paatii {ni|e} ikimasen", jp: "今日は忙しいです。だからパーティーに行きません。", adv: "dakara", v: "iku" },
  { en: "This bag was cheap. So I bought it.", ja: "kono kaban wa yasukatta desu. dakara kaimashita", jp: "このかばんは安かったです。だから買いました。", adv: "dakara", v: "kau", gloss: { this: "kono", it: null } },
  { en: "I don't have money. So I won't buy anything.", ja: "okane ga arimasen. dakara nanimo kaimasen", jp: "お金がありません。だからなにも買いません。", adv: "dakara", adv2: ["nanimo"], v: ["aru", "kau"] },

  // demo · but
  { en: "Japanese is difficult. But it's fun.", ja: "nihongo wa muzukashii desu. demo tanoshii desu", jp: "日本語は難しいです。でも楽しいです。", adv: "demo" },
  { en: "I went to the bookstore. But I didn't buy anything.", ja: "hon'ya {ni|e} ikimashita. demo nanimo kaimasen deshita", jp: "本屋に行きました。でもなにも買いませんでした。", adv: "demo", adv2: ["nanimo"], v: ["iku", "kau"] },
  { en: "I studied a lot. But the test was difficult.", ja: "takusan benkyou shimashita. demo tesuto wa muzukashikatta desu", jp: "たくさん勉強しました。でもテストは難しかったです。", adv: "demo", adv2: ["takusan"], v: "suru" },
  { en: "It rained. But it was fun.", ja: "ame ga furimashita. demo tanoshikatta desu", jp: "雨が降りました。でも楽しかったです。", adv: "demo", v: "furu", gloss: { it: null } },
  { en: "My older brother is tall. But my younger brother is short.", ja: "{ani|oniisan} wa se ga takai desu. demo otouto wa se ga hikui desu", jp: "兄は背が高いです。でも弟は背が低いです。", adv: "demo" },

  // ======== WHOLE SENTENCE & QUESTIONS =====================================
  // mochiron · of course
  { en: "Of course I'll go.", ja: "mochiron ikimasu", jp: "もちろん行きます。", adv: "mochiron", v: "iku" },
  { en: "Of course I love dogs.", ja: "mochiron inu ga daisuki desu", jp: "もちろん犬が大好きです。", adv: "mochiron" },
  { en: "Of course I did my homework.", ja: "mochiron shukudai o shimashita", jp: "もちろん宿題をしました。", adv: "mochiron", v: "suru", gloss: { my: null } },
  { en: "Of course I know.", ja: "mochiron shitte imasu", jp: "もちろん知っています。", adv: "mochiron", v: "iru",
    note: "'I know' is shitte imasu; 'I don't know' is shirimasen (not shitte imasen)." },
  { en: "Of course I'll help.", ja: "mochiron tetsudaimasu", jp: "もちろん手伝います。", adv: "mochiron", v: "tetsudau" },

  // yokattara · if you like
  { en: "If you like, shall we go to the cafe together?", ja: ["yokattara issho ni kafe {ni|e} ikimasen ka", "yokattara issho ni kafe {ni|e} ikimashou ka"], jp: "よかったらいっしょにカフェに行きませんか？", adv: "yokattara", adv2: ["issho ni"], v: "iku", note: INVITE_NOTE },
  { en: "If you like, please use this pen.", ja: "yokattara kono pen o tsukatte kudasai", jp: "よかったらこのペンを使ってください。", adv: "yokattara", v: "tsukau", gloss: { this: "kono" } },
  { en: "If you like, please eat this.", ja: "yokattara kore o tabete kudasai", jp: "よかったらこれを食べてください。", adv: "yokattara", v: "taberu", gloss: { this: "kore" } },
  { en: "If you like, shall we watch a movie together on Saturday?", ja: ["yokattara doyoubi ni issho ni eiga o mimasen ka", "yokattara doyoubi ni issho ni eiga o mimashou ka"], jp: "よかったら土曜日にいっしょに映画を見ませんか？", adv: "yokattara", adv2: ["issho ni"], v: "miru", note: INVITE_NOTE },
  { en: "If you like, please come to the party.", ja: "yokattara paatii {ni|e} kite kudasai", jp: "よかったらパーティーに来てください。", adv: "yokattara", v: "kuru" },

  // doushite · why
  { en: "Why didn't you come yesterday?", ja: "doushite kinou kimasen deshita ka", jp: "どうして昨日来ませんでしたか？", adv: "doushite",
    pl: ["doushite kinou konakatta no", "doushite kinou konakatta"], plj: "どうして昨日来なかったの？" },
  { en: "Why do you study Japanese?", ja: "doushite nihongo o benkyou shimasu ka", jp: "どうして日本語を勉強しますか？", adv: "doushite",
    pl: ["doushite nihongo o benkyou suru no", "doushite nihongo o benkyou suru"], plj: "どうして日本語を勉強するの？" },
  { en: "Why did you buy this bag?", ja: "doushite kono kaban o kaimashita ka", jp: "どうしてこのかばんを買いましたか？", adv: "doushite", gloss: { this: "kono" },
    pl: ["doushite kono kaban o katta no", "doushite kono kaban o katta"], plj: "どうしてこのかばんを買ったの？" },
  { en: "Why don't you eat vegetables?", ja: "doushite yasai o tabemasen ka", jp: "どうして野菜を食べませんか？", adv: "doushite",
    pl: ["doushite yasai o tabenai no", "doushite yasai o tabenai"], plj: "どうして野菜を食べないの？" },
  { en: "Why did you get up early?", ja: "doushite hayaku okimashita ka", jp: "どうして早く起きましたか？", adv: "doushite",
    pl: ["doushite hayaku okita no", "doushite hayaku okita"], plj: "どうして早く起きたの？" },

  // dou · how
  { en: "How was the movie?", ja: "eiga wa dou deshita ka", jp: "映画はどうでしたか？", adv: "dou",
    pl: ["eiga wa dou datta", "eiga wa dou datta no", "eiga dou datta"], plj: "映画はどうだった？" },
  { en: "How is Japanese class?", ja: "nihongo no kurasu wa dou desu ka", jp: "日本語のクラスはどうですか？", adv: "dou",
    pl: ["nihongo no kurasu wa dou", "nihongo no kurasu dou"], plj: "日本語のクラスはどう？" },
  { en: "How was the trip?", ja: "ryokou wa dou deshita ka", jp: "旅行はどうでしたか？", adv: "dou",
    pl: ["ryokou wa dou datta", "ryokou wa dou datta no", "ryokou dou datta"], plj: "旅行はどうだった？" },
  { en: "How about coffee?", ja: "koohii wa dou desu ka", jp: "コーヒーはどうですか？", adv: "dou",
    pl: ["koohii wa dou", "koohii dou"], plj: "コーヒーはどう？" },
  { en: "How was the test?", ja: "tesuto wa dou deshita ka", jp: "テストはどうでしたか？", adv: "dou",
    pl: ["tesuto wa dou datta", "tesuto wa dou datta no", "tesuto dou datta"], plj: "テストはどうだった？" },
];
