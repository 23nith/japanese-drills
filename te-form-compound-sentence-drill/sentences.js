// ============================================================================
// TE-FORM COMPOUND SENTENCE LIST
// Vocabulary comes from nihonggo-tutor/Word Bank (verbs, adjectives, nouns).
//
// One line per sentence:
//   en   – the English prompt
//   ja   – the answer in romaji, polite form. Extra syntax:
//            {ni|e}      either choice is accepted (first one is shown)
//            (ni)        optional word(s)
//          Use an array for completely different accepted answers.
//   jp   – the answer in Japanese script (the first choice of ja, with its
//          optional words), shown after answering and as the prompt in
//          Romaji → English with Kanji + kana
//   fu   – furigana for jp: each kanji word and its reading, in order
//          ("毎日=まいにち 行=い"). Run python3 furigana.py to fill it in.
//   p    – the pattern practised (key of PATTERNS below)
//   te   – the words put into te-form, in order (verbs, adjectives or nouns).
//          Their te-form type (tte, nde, kute, de…) is worked out from the
//          group they are listed under in VERBS / ADJS / NOUNS.
//   v    – other verbs in the sentence (usually the last one)
//   a    – other adjectives in the sentence
//   n    – the nouns used. Time words (kinou, mainichi…) and pronouns are
//          not listed.
//   note – optional tip shown after answering
//
// A sentence is drilled when its pattern is selected, every te-form type in
// it is selected, and all of its verbs, adjectives and nouns are selected.
// A leading "watashi wa" / "boku wa" is always accepted, so it is left out.
// ============================================================================

const PATTERNS = {
  seq:    "Sequence — do A, (then) B",
  tekara: "te kara — after doing A, B",
  manner: "Manner — do B by / while doing A",
  adj:    "Describing — X is A and B",
  reason: "Cause — A, so B",
};

// Verbs are grouped by how their te-form is made.
const VERBS = {
  tte: { title: "u · tsu · ru → tte", items: {
    au: "to meet", kau: "to buy", arau: "to wash", tsukau: "to use", utau: "to sing",
    tetsudau: "to help", iu: "to say", matsu: "to wait", motsu: "to carry, hold",
    tatsu: "to stand up", toru: "to take (a picture)", noru: "to ride, get on",
    kaeru: "to go home, return", hairu: "to enter", suwaru: "to sit down",
    tsukuru: "to make", kaburu: "to put on (a hat)", furu: "(rain / snow) falls",
    "osoku naru": "to be late",
  }},
  nde: { title: "mu · bu · nu → nde", items: {
    nomu: "to drink", yomu: "to read", yasumu: "to rest, be absent", sumu: "to live",
    asobu: "to play",
  }},
  ite: { title: "ku → ite", items: {
    kiku: "to listen", kaku: "to write", hataraku: "to work", haku: "to put on (below the waist)",
  }},
  ide: { title: "gu → ide", items: {
    oyogu: "to swim", isogu: "to hurry",
  }},
  shite: { title: "su → shite", items: {
    hanasu: "to talk", kaesu: "to return (a thing)", kesu: "to turn off",
  }},
  itte: { title: "iku → itte (exception)", items: {
    iku: "to go",
  }},
  te: { title: "Ru-verbs → te", items: {
    okiru: "to get up", taberu: "to eat", neru: "to sleep", miru: "to watch, see",
    dekakeru: "to go out", akeru: "to open", shimeru: "to close", oshieru: "to teach",
    wasureru: "to forget, leave behind", oriru: "to get off", kariru: "to borrow",
    abiru: "to take (a shower)", tsukeru: "to turn on", kiru: "to put on (above the waist)",
    kakeru: "to put on (glasses)", suteru: "to throw away", hajimeru: "to begin",
  }},
  irr: { title: "Irregular: suru → shite, kuru → kite", items: {
    kuru: "to come", suru: "to do", "benkyou suru": "to study", "denwa suru": "to call",
    "souji suru": "to clean", "sentaku suru": "to do laundry", "ryouri suru": "to cook",
    "unten suru": "to drive", "kekkon suru": "to get married",
  }},
};

const ADJS = {
  kute: { title: "i-adjectives → kute (ii → yokute)", items: {
    atarashii: "new", furui: "old", atsui: "hot", samui: "cold", isogashii: "busy",
    ookii: "big", chiisai: "small", omoshiroi: "interesting", tsumaranai: "boring",
    yasashii: "easy, kind", muzukashii: "difficult", kakkoii: "good-looking",
    tanoshii: "fun", yasui: "cheap", takai: "expensive", ii: "good", nagai: "long",
    hayai: "fast", kawaii: "cute", oishii: "delicious", "se ga takai": "tall",
    "atama ga ii": "smart",
  }},
  de: { title: "na-adjectives → de", items: {
    kirei: "beautiful, clean", genki: "healthy", shizuka: "quiet", nigiyaka: "lively",
    hima: "free (not busy)", shinsetsu: "kind", benri: "convenient", yuumei: "famous",
    taihen: "tough",
  }},
};

const NOUNS = {
  "Places": {
    gakkou: "school", toshokan: "library", kafe: "cafe", uchi: "home", heya: "room",
    kouen: "park", kaisha: "company", depaato: "department store", otera: "temple",
    suupaa: "supermarket", hoteru: "hotel", ginkou: "bank", yuubinkyoku: "post office",
    machi: "town", umi: "sea", karaoke: "karaoke", nihon: "Japan",
  },
  "People & animals": {
    tomodachi: "friend", kazoku: "family", haha: "mother", chichi: "father",
    ane: "older sister", otouto: "younger brother", obaasan: "grandmother",
    sensei: "teacher", isha: "doctor", kodomo: "child", nihonjin: "Japanese person",
    daigakusei: "university student", inu: "dog", neko: "cat",
  },
  "Things": {
    hon: "book", zasshi: "magazine", shinbun: "newspaper", kyoukasho: "textbook",
    pen: "pen", kasa: "umbrella", kaban: "bag", booshi: "hat", tiishatsu: "T-shirt",
    jiinzu: "jeans", megane: "glasses", pasokon: "computer", sumaho: "smartphone",
    kamera: "camera", terebi: "TV", mado: "window", eakon: "air conditioner",
    hashi: "chopsticks", shashin: "photo", omiyage: "souvenir", shawaa: "shower",
    ofuro: "bath",
  },
  "Transport": {
    basu: "bus", densha: "train", jitensha: "bicycle", kuruma: "car",
  },
  "Food & drink": {
    asagohan: "breakfast", hirugohan: "lunch", bangohan: "dinner", pan: "bread",
    niku: "meat", yasai: "vegetables", koohii: "coffee", aisukuriimu: "ice cream",
  },
  "Weather": {
    ame: "rain", yuki: "snow", hare: "sunny weather", tenki: "weather",
    "tenki yohou": "weather forecast",
  },
  "Activities & other": {
    eiga: "movie", ongaku: "music", uta: "song", tenisu: "tennis", kurasu: "class",
    shigoto: "work", shukudai: "homework", tesuto: "test", repooto: "paper (report)",
    kaimono: "shopping", namae: "name", nihongo: "Japanese", eego: "English",
  },
};

// Te-form types, in display order. "de" covers na-adjectives and nouns.
const TE_TYPES = {
  tte: "u · tsu · ru → tte", nde: "mu · bu · nu → nde", ite: "ku → ite",
  ide: "gu → ide", shite: "su → shite", itte: "iku → itte", te: "ru-verb → te",
  irr: "suru / kuru → shite / kite", kute: "i-adj → kute", de: "na-adj / noun → de",
};

// ============================================================================
// HOVER GLOSSARY: English word or phrase → romaji, shown when hovering a word
// in the prompt. The longest phrase wins, case is ignored. Verbs and
// adjectives give the dictionary form so the te-form isn't given away; "~"
// marks where a particle goes.
// A sentence can override an entry with its own  gloss: { word: "romaji" },
// or use null to show no tooltip for that word or phrase.
// ============================================================================
const GLOSS = {
  // places
  "school": "gakkou", "library": "toshokan", "cafe": "kafe", "home": "uchi",
  "room": "heya", "park": "kouen", "company": "kaisha", "department store": "depaato",
  "temple": "otera", "supermarket": "suupaa", "hotel": "hoteru", "bank": "ginkou",
  "post office": "yuubinkyoku", "town": "machi", "sea": "umi", "karaoke": "karaoke",
  "japan": "nihon",
  // people & animals
  "friend": "tomodachi", "family": "kazoku", "mother": "haha / okaasan",
  "father": "chichi / otousan", "older sister": "ane / oneesan",
  "younger brother": "otouto", "grandmother": "obaasan", "teacher": "sensei",
  "doctor": "isha", "child": "kodomo", "university student": "daigakusei",
  "dog": "inu", "cat": "neko",
  // things
  "book": "hon", "magazine": "zasshi", "magazines": "zasshi", "newspaper": "shinbun",
  "textbook": "kyoukasho", "pen": "pen", "umbrella": "kasa", "bag": "kaban",
  "hat": "booshi", "t-shirt": "tiishatsu", "jeans": "jiinzu", "glasses": "megane",
  "computer": "pasokon", "smartphone": "sumaho", "camera": "kamera", "tv": "terebi",
  "window": "mado", "air conditioner": "eakon", "chopsticks": "hashi",
  "pictures": "shashin", "souvenirs": "omiyage", "souvenir": "omiyage",
  "shower": "shawaa", "bath": "ofuro",
  // transport
  "bus": "basu", "train": "densha", "bicycle": "jitensha", "car": "kuruma",
  // food & drink
  "breakfast": "asagohan", "lunch": "hirugohan", "dinner": "bangohan", "bread": "pan",
  "meat": "niku", "vegetables": "yasai", "coffee": "koohii", "ice cream": "aisukuriimu",
  // weather
  "weather forecast": "tenki yohou", "weather": "tenki", "rainy": "ame",
  "sunny": "hare",
  // activities & other nouns
  "movie": "eiga", "music": "ongaku", "songs": "uta", "song": "uta", "tennis": "tenisu",
  "class": "kurasu", "work": "shigoto", "homework": "shukudai", "test": "tesuto",
  "paper": "repooto", "shopping": "kaimono", "name": "namae", "japanese": "nihongo",
  "english": "eego / eigo",
  // time
  "yesterday": "kinou", "today": "kyou", "every night": "maiban", "next year": "rainen",
  "saturday": "doyoubi", "sunday": "nichiyoubi", "six": "roku(ji)", "seven": "shichi(ji)",
  "eleven": "juuichi(ji)",
  // other words
  "this": "kono", "that": "ano / sono", "my": "watashi no", "please": "~te kudasai",
  "let's": "~mashou",
  // verbs (dictionary form)
  "get up": "okiru", "got up": "okiru", "eat": "taberu", "ate": "taberu", "eating": "taberu",
  "go": "iku", "went": "iku", "going": "iku", "go to school": "gakkou ~ iku",
  "studied": "benkyou suru", "studying": "benkyou suru", "drank": "nomu", "drinking": "nomu",
  "met": "au", "watched": "miru", "watch": "miru", "bought": "kau", "buy": "kau",
  "buying": "kau", "read": "yomu", "reading": "yomu", "took a shower": "shawaa ~ abiru",
  "taking a shower": "shawaa ~ abiru", "go to bed": "neru", "went to bed": "neru",
  "go to sleep": "neru", "fell asleep": "neru", "take a bath": "ofuro ~ hairu",
  "took a bath": "ofuro ~ hairu", "went home": "kaeru", "go home": "kaeru",
  "went back": "kaeru", "did": "suru", "do": "suru", "doing": "suru", "washed": "arau",
  "made": "tsukuru", "listened": "kiku", "listening": "kiku", "wrote": "kaku",
  "write": "kaku", "sat down": "suwaru", "sit down": "suwaru", "sit": "suwaru",
  "swam": "oyogu", "swimming": "oyogu", "talked": "hanasu", "talking": "hanasu",
  "returned": "kaesu", "borrowed": "kariru", "borrow": "kariru", "turned off": "kesu",
  "turning off": "kesu", "closed": "shimeru", "turned on": "tsukeru", "opened": "akeru",
  "open": "akeru", "cleaned": "souji suru", "cleaning": "souji suru", "clean": "souji suru",
  "came": "kuru", "coming": "kuru", "do the laundry": "sentaku suru",
  "cook": "ryouri suru", "sang": "utau", "played": "asobu", "went out": "dekakeru",
  "go out": "dekakeru", "got off": "oriru", "getting off": "oriru", "waited": "matsu",
  "waiting": "matsu", "wait": "matsu", "helped": "tetsudau", "rested": "yasumu",
  "took the day off": "yasumu", "work at": "hataraku", "stood up": "tatsu",
  "stood": "tatsu", "said": "iu", "play tennis": "tenisu ~ suru",
  "took pictures": "shashin ~ toru", "taught": "oshieru", "left": "wasureru",
  "forgot": "wasureru", "get married": "kekkon suru", "live": "sumu", "called": "denwa suru",
  "threw away": "suteru", "start": "hajimeru", "started": "hajimeru",
  "went shopping": "kaimono ~ iku", "ride": "noru", "hurried": "isogu", "hurry": "isogu",
  "took an umbrella": "kasa ~ motsu", "take the bus": "basu ~ noru",
  "put on": "kiru / haku / kaburu / kakeru", "drove": "unten suru", "used": "tsukau",
  "use": "tsukau", "rained": "ame ~ furu", "snowed": "yuki ~ furu",
  "late": "osoku naru", "was late": "osoku naru",
  // adjectives (dictionary form)
  "big": "ookii", "small": "chiisai", "cute": "kawaii", "quiet": "shizuka (na)",
  "lively": "nigiyaka (na)", "fun": "tanoshii", "kind": "shinsetsu (na) / yasashii",
  "interesting": "omoshiroi", "tall": "se ga takai", "smart": "atama ga ii",
  "cheap": "yasui", "delicious": "oishii", "new": "atarashii", "convenient": "benri (na)",
  "old": "furui", "boring": "tsumaranai", "cold": "samui", "hot": "atsui",
  "long": "nagai", "good-looking": "kakkoii", "good": "ii", "nice": "ii",
  "difficult": "muzukashii", "famous": "yuumei (na)", "expensive": "takai",
  "healthy": "genki (na)", "fast": "hayai", "easy": "yasashii",
  "beautiful": "kirei (na)", "free": "hima (na)", "bored": "tsumaranai",
  "tough": "taihen (na)", "busy": "isogashii",
};

const SENTENCES = [
  // ---- sequence: A te, B ---------------------------------------------------
  { en: "I get up at seven, eat breakfast, and go to school.", ja: "{shichiji|nanaji} ni okite, asagohan o tabete, gakkou {ni|e} ikimasu", jp: "七時に起きて、朝ご飯を食べて、学校に行きます。", fu: "七時=しちじ 起=お 朝=あさ 飯=はん 食=た 学校=がっこう 行=い", p: "seq", te: ["okiru","taberu"], v: "iku", n: ["asagohan","gakkou"],
    note: "Only the last verb shows tense and politeness; every earlier verb is in te-form." },
  { en: "Yesterday I went to the library and studied.", ja: "kinou toshokan {ni|e} itte, benkyou shimashita", jp: "昨日図書館に行って、勉強しました。", fu: "昨日=きのう 図書館=としょかん 行=い 勉強=べんきょう", p: "seq", te: ["iku"], v: "benkyou suru", n: ["toshokan"],
    note: "iku is the one exception among ku-verbs: itte, not iite." },
  { en: "I went to a cafe and drank coffee.", ja: "kafe {ni|e} itte, koohii o nomimashita", jp: "カフェに行って、コーヒーを飲みました。", fu: "行=い 飲=の", p: "seq", te: ["iku"], v: "nomu", n: ["kafe","koohii"] },
  { en: "I met a friend and watched a movie.", ja: "tomodachi ni atte, eiga o mimashita", jp: "友達に会って、映画を見ました。", fu: "友達=ともだち 会=あ 映画=えいが 見=み", p: "seq", te: ["au"], v: "miru", n: ["tomodachi","eiga"] },
  { en: "I bought a book and read it at home.", ja: "hon o katte, {uchi|ie} de yomimashita", jp: "本を買って、家で読みました。", fu: "本=ほん 買=か 家=うち 読=よ", p: "seq", te: ["kau"], v: "yomu", n: ["hon","uchi"] },
  { en: "I took a shower and went to bed.", ja: "shawaa o abite, nemashita", jp: "シャワーを浴びて、寝ました。", fu: "浴=あ 寝=ね", p: "seq", te: ["abiru"], v: "neru", n: ["shawaa"] },
  { en: "Every night I take a bath and go to sleep.", ja: "maiban ofuro ni haitte, nemasu", jp: "毎晩お風呂に入って、寝ます。", fu: "毎晩=まいばん 風呂=ふろ 入=はい 寝=ね", p: "seq", te: ["hairu"], v: "neru", n: ["ofuro"],
    note: "hairu looks like a ru-verb but is a u-verb: haitte." },
  { en: "I went home and did my homework.", ja: "({uchi|ie} {ni|e}) kaette, shukudai o shimashita", jp: "家に帰って、宿題をしました。", fu: "家=うち 帰=かえ 宿題=しゅくだい", p: "seq", te: ["kaeru"], v: "suru", n: ["shukudai"],
    note: "kaeru is a u-verb in disguise: kaette, not kaete." },
  { en: "I washed the vegetables and ate them.", ja: "yasai o aratte, tabemashita", jp: "野菜を洗って、食べました。", fu: "野菜=やさい 洗=あら 食=た", p: "seq", te: ["arau"], v: "taberu", n: ["yasai"] },
  { en: "I made dinner and ate it with my family.", ja: "bangohan o tsukutte, kazoku to tabemashita", jp: "晩ご飯を作って、家族と食べました。", fu: "晩=ばん 飯=はん 作=つく 家族=かぞく 食=た", p: "seq", te: ["tsukuru"], v: "taberu", n: ["bangohan","kazoku"] },
  { en: "I listened to music and then read a book.", ja: "ongaku o kiite, hon o yomimashita", jp: "音楽を聞いて、本を読みました。", fu: "音楽=おんがく 聞=き 本=ほん 読=よ", p: "seq", te: ["kiku"], v: "yomu", n: ["ongaku","hon"] },
  { en: "I wrote my name and sat down.", ja: "namae o kaite, suwarimashita", jp: "名前を書いて、座りました。", fu: "名前=なまえ 書=か 座=すわ", p: "seq", te: ["kaku"], v: "suwaru", n: ["namae"] },
  { en: "I swam in the sea and took a shower.", ja: "umi de oyoide, shawaa o abimashita", jp: "海で泳いで、シャワーを浴びました。", fu: "海=うみ 泳=およ 浴=あ", p: "seq", te: ["oyogu"], v: "abiru", n: ["umi","shawaa"] },
  { en: "I talked with my friend and went home.", ja: "tomodachi to hanashite, ({uchi|ie} {ni|e}) kaerimashita", jp: "友達と話して、家に帰りました。", fu: "友達=ともだち 話=はな 家=うち 帰=かえ", p: "seq", te: ["hanasu"], v: "kaeru", n: ["tomodachi"] },
  { en: "I returned the book and borrowed a magazine.", ja: "hon o kaeshite, zasshi o karimashita", jp: "本を返して、雑誌を借りました。", fu: "本=ほん 返=かえ 雑誌=ざっし 借=か", p: "seq", te: ["kaesu"], v: "kariru", n: ["hon","zasshi"] },
  { en: "I turned off the TV and went to bed.", ja: "terebi o keshite, nemashita", jp: "テレビを消して、寝ました。", fu: "消=け 寝=ね", p: "seq", te: ["kesu"], v: "neru", n: ["terebi"] },
  { en: "I closed the window and turned on the air conditioner.", ja: "mado o shimete, eakon o tsukemashita", jp: "窓を閉めて、エアコンをつけました。", fu: "窓=まど 閉=し", p: "seq", te: ["shimeru"], v: "tsukeru", n: ["mado","eakon"] },
  { en: "I opened the window and cleaned my room.", ja: "mado o akete, heya o souji shimashita", jp: "窓を開けて、部屋を掃除しました。", fu: "窓=まど 開=あ 部屋=へや 掃除=そうじ", p: "seq", te: ["akeru"], v: "souji suru", n: ["mado","heya"] },
  { en: "I came to Japan and studied Japanese.", ja: "nihon {ni|e} kite, nihongo o benkyou shimashita", jp: "日本に来て、日本語を勉強しました。", fu: "日本=にほん 来=き 日本語=にほんご 勉強=べんきょう", p: "seq", te: ["kuru"], v: "benkyou suru", n: ["nihon","nihongo"],
    note: "kuru → kite." },
  { en: "On Saturday I do the laundry, clean, and cook.", ja: "doyoubi (ni) sentaku shite, souji shite, ryouri shimasu", jp: "土曜日に洗濯して、掃除して、料理します。", fu: "土曜日=どようび 洗濯=せんたく 掃除=そうじ 料理=りょうり", p: "seq", te: ["sentaku suru","souji suru"], v: "ryouri suru", n: [],
    note: "Any noun + suru verb: suru → shite." },
  { en: "I went to karaoke and sang songs.", ja: "karaoke {ni|e} itte, uta o utaimashita", jp: "カラオケに行って、歌を歌いました。", fu: "行=い 歌=うた 歌=うた", p: "seq", te: ["iku"], v: "utau", n: ["karaoke","uta"] },
  { en: "I played with the dog in the park and went home.", ja: "kouen de inu to asonde, ({uchi|ie} {ni|e}) kaerimashita", jp: "公園で犬と遊んで、家に帰りました。", fu: "公園=こうえん 犬=いぬ 遊=あそ 家=うち 帰=かえ", p: "seq", te: ["asobu"], v: "kaeru", n: ["kouen","inu"] },
  { en: "On Sunday I washed the car and went out.", ja: "nichiyoubi (ni) kuruma o aratte, dekakemashita", jp: "日曜日に車を洗って、出かけました。", fu: "日曜日=にちようび 車=くるま 洗=あら 出=で", p: "seq", te: ["arau"], v: "dekakeru", n: ["kuruma"] },
  { en: "I got off the train and waited for the bus.", ja: "densha o orite, basu o machimashita", jp: "電車を降りて、バスを待ちました。", fu: "電車=でんしゃ 降=お 待=ま", p: "seq", te: ["oriru"], v: "matsu", n: ["densha","basu"],
    note: "oriru takes o for what you get off." },
  { en: "I read the newspaper, drank coffee, and went to the company.", ja: "shinbun o yonde, koohii o nonde, kaisha {ni|e} ikimashita", jp: "新聞を読んで、コーヒーを飲んで、会社に行きました。", fu: "新聞=しんぶん 読=よ 飲=の 会社=かいしゃ 行=い", p: "seq", te: ["yomu","nomu"], v: "iku", n: ["shinbun","koohii","kaisha"] },
  { en: "I helped my mother and then rested.", ja: "{haha|okaasan} o tetsudatte, yasumimashita", jp: "母を手伝って、休みました。", fu: "母=はは 手伝=てつだ 休=やす", p: "seq", te: ["tetsudau"], v: "yasumu", n: ["haha"] },
  { en: "I took the day off work and went to the sea.", ja: "shigoto o yasunde, umi {ni|e} ikimashita", jp: "仕事を休んで、海に行きました。", fu: "仕事=しごと 休=やす 海=うみ 行=い", p: "seq", te: ["yasumu"], v: "iku", n: ["shigoto","umi"] },
  { en: "I work at a company and go home at seven.", ja: "kaisha de hataraite, {shichiji|nanaji} ni kaerimasu", jp: "会社で働いて、七時に帰ります。", fu: "会社=かいしゃ 働=はたら 七時=しちじ 帰=かえ", p: "seq", te: ["hataraku"], v: "kaeru", n: ["kaisha"] },
  { en: "I stood up and said my name.", ja: "tatte, namae o iimashita", jp: "立って、名前を言いました。", fu: "立=た 名前=なまえ 言=い", p: "seq", te: ["tatsu"], v: "iu", n: ["namae"] },
  { en: "I'll go to the department store and buy souvenirs.", ja: "depaato {ni|e} itte, omiyage o kaimasu", jp: "デパートに行って、お土産を買います。", fu: "行=い 土産=みやげ 買=か", p: "seq", te: ["iku"], v: "kau", n: ["depaato","omiyage"] },
  { en: "Please sit down and write your name.", ja: "suwatte, namae o kaite kudasai", jp: "座って、名前を書いてください。", fu: "座=すわ 名前=なまえ 書=か", p: "seq", te: ["suwaru"], v: "kaku", n: ["namae"],
    note: "A request ends in te kudasai; the earlier verbs stay in plain te-form." },
  { en: "Please open the textbook and read it.", ja: "kyoukasho o akete, yonde kudasai", jp: "教科書を開けて、読んでください。", fu: "教科書=きょうかしょ 開=あ 読=よ", p: "seq", te: ["akeru"], v: "yomu", n: ["kyoukasho"] },
  { en: "Let's go to the park and play tennis.", ja: "kouen {ni|e} itte, tenisu o shimashou", jp: "公園に行って、テニスをしましょう。", fu: "公園=こうえん 行=い", p: "seq", te: ["iku"], v: "suru", n: ["kouen","tenisu"] },
  { en: "Let's eat dinner and watch a movie.", ja: "bangohan o tabete, eiga o mimashou", jp: "晩ご飯を食べて、映画を見ましょう。", fu: "晩=ばん 飯=はん 食=た 映画=えいが 見=み", p: "seq", te: ["taberu"], v: "miru", n: ["bangohan","eiga"] },
  { en: "I took pictures at the temple and bought souvenirs.", ja: "otera de shashin o totte, omiyage o kaimashita", jp: "お寺で写真を撮って、お土産を買いました。", fu: "寺=てら 写真=しゃしん 撮=と 土産=みやげ 買=か", p: "seq", te: ["toru"], v: "kau", n: ["otera","shashin","omiyage"] },
  { en: "I taught my younger brother English and went to bed.", ja: "otouto ni {eego|eigo} o oshiete, nemashita", jp: "弟に英語を教えて、寝ました。", fu: "弟=おとうと 英語=えいご 教=おし 寝=ね", p: "seq", te: ["oshieru"], v: "neru", n: ["otouto","eego"] },
  { en: "I left my umbrella at school and went home.", ja: "gakkou ni kasa o wasurete, ({uchi|ie} {ni|e}) kaerimashita", jp: "学校にかさを忘れて、家に帰りました。", fu: "学校=がっこう 忘=わす 家=うち 帰=かえ", p: "seq", te: ["wasureru"], v: "kaeru", n: ["gakkou","kasa"] },
  { en: "Next year I will get married and live in Japan.", ja: "rainen kekkon shite, nihon ni sumimasu", jp: "来年結婚して、日本に住みます。", fu: "来年=らいねん 結婚=けっこん 日本=にほん 住=す", p: "seq", te: ["kekkon suru"], v: "sumu", n: ["nihon"] },
  { en: "I go to the supermarket and buy bread and meat.", ja: "suupaa {ni|e} itte, pan to niku o kaimasu", jp: "スーパーに行って、パンと肉を買います。", fu: "行=い 肉=にく 買=か", p: "seq", te: ["iku"], v: "kau", n: ["suupaa","pan","niku"] },
  { en: "I'll borrow a pen and write.", ja: "pen o karite, kakimasu", jp: "ペンを借りて、書きます。", fu: "借=か 書=か", p: "seq", te: ["kariru"], v: "kaku", n: ["pen"] },
  { en: "I threw away the old magazines and cleaned my room.", ja: "furui zasshi o sutete, heya o souji shimashita", jp: "古い雑誌を捨てて、部屋を掃除しました。", fu: "古=ふる 雑誌=ざっし 捨=す 部屋=へや 掃除=そうじ", p: "seq", te: ["suteru"], v: "souji suru", a: "furui", n: ["zasshi","heya"] },
  { en: "I called my mother and went to bed.", ja: "{haha|okaasan} ni denwa shite, nemashita", jp: "母に電話して、寝ました。", fu: "母=はは 電話=でんわ 寝=ね", p: "seq", te: ["denwa suru"], v: "neru", n: ["haha"] },
  { en: "I watched TV and then took a bath.", ja: "terebi o mite, ofuro ni hairimashita", jp: "テレビを見て、お風呂に入りました。", fu: "見=み 風呂=ふろ 入=はい", p: "seq", te: ["miru"], v: "hairu", n: ["terebi","ofuro"] },
  { en: "I went to bed at eleven and got up at six.", ja: "juuichiji ni nete, rokuji ni okimashita", jp: "十一時に寝て、六時に起きました。", fu: "十一時=じゅういちじ 寝=ね 六時=ろくじ 起=お", p: "seq", te: ["neru"], v: "okiru", n: [] },

  // ---- te kara: after doing A, B -------------------------------------------
  { en: "After eating dinner, I watch TV.", ja: "bangohan o tabete kara, terebi o mimasu", jp: "晩ご飯を食べてから、テレビを見ます。", fu: "晩=ばん 飯=はん 食=た 見=み", p: "tekara", te: ["taberu"], v: "miru", n: ["bangohan","terebi"],
    note: "te kara = after doing. It stresses that A is finished before B starts." },
  { en: "After taking a shower, I go to bed.", ja: "shawaa o abite kara, nemasu", jp: "シャワーを浴びてから、寝ます。", fu: "浴=あ 寝=ね", p: "tekara", te: ["abiru"], v: "neru", n: ["shawaa"] },
  { en: "I'll go out after I do my homework.", ja: "shukudai o shite kara, dekakemasu", jp: "宿題をしてから、出かけます。", fu: "宿題=しゅくだい 出=で", p: "tekara", te: ["suru"], v: "dekakeru", n: ["shukudai"],
    note: "Japanese puts the earlier action first, even when English puts it last." },
  { en: "After coming to Japan, I started studying Japanese.", ja: "nihon {ni|e} kite kara, nihongo no benkyou o hajimemashita", jp: "日本に来てから、日本語の勉強を始めました。", fu: "日本=にほん 来=き 日本語=にほんご 勉強=べんきょう 始=はじ", p: "tekara", te: ["kuru"], v: "hajimeru", n: ["nihon","nihongo"],
    note: "nihongo no benkyou o hajimeru = begin the study of Japanese." },
  { en: "After cleaning my room, I went shopping.", ja: "heya o souji shite kara, kaimono ni ikimashita", jp: "部屋を掃除してから、買い物に行きました。", fu: "部屋=へや 掃除=そうじ 買=か 物=もの 行=い", p: "tekara", te: ["souji suru"], v: "iku", n: ["heya","kaimono"],
    note: "kaimono ni iku = go shopping (purpose + ni)." },
  { en: "After reading the textbook, I wrote the paper.", ja: "kyoukasho o yonde kara, repooto o kakimashita", jp: "教科書を読んでから、レポートを書きました。", fu: "教科書=きょうかしょ 読=よ 書=か", p: "tekara", te: ["yomu"], v: "kaku", n: ["kyoukasho","repooto"] },
  { en: "After swimming, I ate ice cream.", ja: "oyoide kara, aisukuriimu o tabemashita", jp: "泳いでから、アイスクリームを食べました。", fu: "泳=およ 食=た", p: "tekara", te: ["oyogu"], v: "taberu", n: ["aisukuriimu"] },
  { en: "After waiting for my friend, I went into the cafe.", ja: "tomodachi o matte kara, kafe ni hairimashita", jp: "友達を待ってから、カフェに入りました。", fu: "友達=ともだち 待=ま 入=はい", p: "tekara", te: ["matsu"], v: "hairu", n: ["tomodachi","kafe"] },
  { en: "The child played in the park and then went home.", ja: "kodomo wa kouen de asonde kara, ({uchi|ie} {ni|e}) kaerimashita", jp: "子供は公園で遊んでから、家に帰りました。", fu: "子供=こども 公園=こうえん 遊=あそ 家=うち 帰=かえ", p: "tekara", te: ["asobu"], v: "kaeru", n: ["kodomo","kouen"] },
  { en: "Please start after you write your name.", ja: "namae o kaite kara, hajimete kudasai", jp: "名前を書いてから、始めてください。", fu: "名前=なまえ 書=か 始=はじ", p: "tekara", te: ["kaku"], v: "hajimeru", n: ["namae"] },
  { en: "After listening to the weather forecast, I went out.", ja: "tenki yohou o kiite kara, dekakemashita", jp: "天気予報を聞いてから、出かけました。", fu: "天気=てんき 予報=よほう 聞=き 出=で", p: "tekara", te: ["kiku"], v: "dekakeru", n: ["tenki yohou"] },
  { en: "After I take a bath, I'll do my homework.", ja: "ofuro ni haitte kara, shukudai o shimasu", jp: "お風呂に入ってから、宿題をします。", fu: "風呂=ふろ 入=はい 宿題=しゅくだい", p: "tekara", te: ["hairu"], v: "suru", n: ["ofuro","shukudai"] },
  { en: "After talking with the teacher, I went home.", ja: "sensei to hanashite kara, ({uchi|ie} {ni|e}) kaerimashita", jp: "先生と話してから、家に帰りました。", fu: "先生=せんせい 話=はな 家=うち 帰=かえ", p: "tekara", te: ["hanasu"], v: "kaeru", n: ["sensei"] },
  { en: "After turning off the air conditioner, I went out.", ja: "eakon o keshite kara, dekakemashita", jp: "エアコンを消してから、出かけました。", fu: "消=け 出=で", p: "tekara", te: ["kesu"], v: "dekakeru", n: ["eakon"] },
  { en: "After getting off the bus, I called my mother.", ja: "basu o orite kara, {haha|okaasan} ni denwa shimashita", jp: "バスを降りてから、母に電話しました。", fu: "降=お 母=はは 電話=でんわ", p: "tekara", te: ["oriru"], v: "denwa suru", n: ["basu","haha"] },
  { en: "After buying souvenirs, I went back to the hotel.", ja: "omiyage o katte kara, hoteru {ni|e} kaerimashita", jp: "お土産を買ってから、ホテルに帰りました。", fu: "土産=みやげ 買=か 帰=かえ", p: "tekara", te: ["kau"], v: "kaeru", n: ["omiyage","hoteru"] },
  { en: "After drinking coffee, I'll start work.", ja: "koohii o nonde kara, shigoto o hajimemasu", jp: "コーヒーを飲んでから、仕事を始めます。", fu: "飲=の 仕事=しごと 始=はじ", p: "tekara", te: ["nomu"], v: "hajimeru", n: ["koohii","shigoto"] },
  { en: "After going to the bank, I went to the post office.", ja: "ginkou {ni|e} itte kara, yuubinkyoku {ni|e} ikimashita", jp: "銀行に行ってから、郵便局に行きました。", fu: "銀行=ぎんこう 行=い 郵便局=ゆうびんきょく 行=い", p: "tekara", te: ["iku"], v: "iku", n: ["ginkou","yuubinkyoku"] },

  // ---- manner: how B is done -----------------------------------------------
  { en: "I ride my bicycle to school.", ja: "jitensha ni notte, gakkou {ni|e} ikimasu", jp: "自転車に乗って、学校に行きます。", fu: "自転車=じてんしゃ 乗=の 学校=がっこう 行=い", p: "manner", te: ["noru"], v: "iku", n: ["jitensha","gakkou"],
    note: "The te-form clause can say how you do the next action: riding a bicycle, I go." },
  { en: "I hurried to school.", ja: "isoide gakkou {ni|e} ikimashita", jp: "急いで学校に行きました。", fu: "急=いそ 学校=がっこう 行=い", p: "manner", te: ["isogu"], v: "iku", n: ["gakkou"],
    note: "isoide = in a hurry." },
  { en: "I took an umbrella and went out.", ja: "kasa o motte, dekakemashita", jp: "かさを持って、出かけました。", fu: "持=も 出=で", p: "manner", te: ["motsu"], v: "dekakeru", n: ["kasa"],
    note: "kasa o motte = carrying an umbrella." },
  { en: "I'll take the bus to town.", ja: "basu ni notte, machi {ni|e} ikimasu", jp: "バスに乗って、町に行きます。", fu: "乗=の 町=まち 行=い", p: "manner", te: ["noru"], v: "iku", n: ["basu","machi"] },
  { en: "Please sit and wait.", ja: "suwatte, matte kudasai", jp: "座って、待ってください。", fu: "座=すわ 待=ま", p: "manner", te: ["suwaru"], v: "matsu", n: [] },
  { en: "I put on a hat and went to the sea.", ja: "booshi o kabutte, umi {ni|e} ikimashita", jp: "帽子をかぶって、海に行きました。", fu: "帽子=ぼうし 海=うみ 行=い", p: "manner", te: ["kaburu"], v: "iku", n: ["booshi","umi"] },
  { en: "I drove the car to the sea.", ja: "kuruma o unten shite, umi {ni|e} ikimashita", jp: "車を運転して、海に行きました。", fu: "車=くるま 運転=うんてん 海=うみ 行=い", p: "manner", te: ["unten suru"], v: "iku", n: ["kuruma","umi"] },
  { en: "Let's hurry home.", ja: "isoide kaerimashou", jp: "急いで帰りましょう。", fu: "急=いそ 帰=かえ", p: "manner", te: ["isogu"], v: "kaeru", n: [] },
  { en: "I put on a T-shirt and jeans and went out.", ja: "tiishatsu o kite, {jiinzu|jinzu} o haite, dekakemashita", jp: "Tシャツを着て、ジーンズをはいて、出かけました。", fu: "着=き 出=で", p: "manner", te: ["kiru","haku"], v: "dekakeru", n: ["tiishatsu","jiinzu"],
    note: "kiru (above the waist) is a ru-verb: kite. haku (below the waist) → haite." },
  { en: "I put on my glasses and read the newspaper.", ja: "megane o kakete, shinbun o yomimashita", jp: "めがねをかけて、新聞を読みました。", fu: "新聞=しんぶん 読=よ", p: "manner", te: ["kakeru"], v: "yomu", n: ["megane","shinbun"] },
  { en: "I stood and sang a song.", ja: "tatte, uta o utaimashita", jp: "立って、歌を歌いました。", fu: "立=た 歌=うた 歌=うた", p: "manner", te: ["tatsu"], v: "utau", n: ["uta"] },
  { en: "I used a computer and wrote the paper.", ja: "pasokon o tsukatte, repooto o kakimashita", jp: "パソコンを使って、レポートを書きました。", fu: "使=つか 書=か", p: "manner", te: ["tsukau"], v: "kaku", n: ["pasokon","repooto"] },
  { en: "I eat with chopsticks.", ja: "hashi o tsukatte, tabemasu", jp: "はしを使って、食べます。", fu: "使=つか 食=た", p: "manner", te: ["tsukau"], v: "taberu", n: ["hashi"],
    note: "hashi o tsukatte = using chopsticks. hashi de tabemasu also works, but this drill is te-form." },

  // ---- describing: X is A and B --------------------------------------------
  { en: "This room is big and clean.", ja: "kono heya wa ookikute, kirei desu", jp: "この部屋は大きくて、きれいです。", fu: "部屋=へや 大=おお", p: "adj", te: ["ookii"], a: "kirei", n: ["heya"],
    note: "i-adjective: drop the final i and add kute." },
  { en: "My bag is small and cute.", ja: "(watashi no) kaban wa chiisakute, kawaii desu", jp: "私のかばんは小さくて、かわいいです。", fu: "私=わたし 小=ちい", p: "adj", te: ["chiisai"], a: "kawaii", n: ["kaban"] },
  { en: "The library is quiet and clean.", ja: "toshokan wa shizuka de, kirei desu", jp: "図書館は静かで、きれいです。", fu: "図書館=としょかん 静=しず", p: "adj", te: ["shizuka"], a: "kirei", n: ["toshokan"],
    note: "na-adjective: just add de." },
  { en: "This town is lively and fun.", ja: "kono machi wa nigiyaka de, tanoshii desu", jp: "この町はにぎやかで、楽しいです。", fu: "町=まち 楽=たの", p: "adj", te: ["nigiyaka"], a: "tanoshii", n: ["machi"] },
  { en: "The teacher is kind and interesting.", ja: "sensei wa shinsetsu de, omoshiroi desu", jp: "先生は親切で、おもしろいです。", fu: "先生=せんせい 親切=しんせつ", p: "adj", te: ["shinsetsu"], a: "omoshiroi", n: ["sensei"] },
  { en: "My older sister is tall and smart.", ja: "{ane|oneesan} wa se ga takakute, atama ga ii desu", jp: "姉は背が高くて、頭がいいです。", fu: "姉=あね 背=せ 高=たか 頭=あたま", p: "adj", te: ["se ga takai"], a: "atama ga ii", n: ["ane"] },
  { en: "This bread is cheap and delicious.", ja: "kono pan wa yasukute, oishii desu", jp: "このパンは安くて、おいしいです。", fu: "安=やす", p: "adj", te: ["yasui"], a: "oishii", n: ["pan"] },
  { en: "That hotel is new and convenient.", ja: "{ano|sono} hoteru wa atarashikute, benri desu", jp: "あのホテルは新しくて、便利です。", fu: "新=あたら 便利=べんり", p: "adj", te: ["atarashii"], a: "benri", n: ["hoteru"] },
  { en: "This textbook is old and boring.", ja: "kono kyoukasho wa furukute, tsumaranai desu", jp: "この教科書は古くて、つまらないです。", fu: "教科書=きょうかしょ 古=ふる", p: "adj", te: ["furui"], a: "tsumaranai", n: ["kyoukasho"] },
  { en: "My mother is a teacher, and my father is a doctor.", ja: "{haha|okaasan} wa sensei de, {chichi|otousan} wa isha desu", jp: "母は先生で、父は医者です。", fu: "母=はは 先生=せんせい 父=ちち 医者=いしゃ", p: "adj", te: ["sensei"], n: ["haha","sensei","chichi","isha"],
    note: "Noun + desu joins with de." },
  { en: "My friend is Japanese and a university student.", ja: "tomodachi wa nihonjin de, daigakusei desu", jp: "友達は日本人で、大学生です。", fu: "友達=ともだち 日本人=にほんじん 大学生=だいがくせい", p: "adj", te: ["nihonjin"], n: ["tomodachi","nihonjin","daigakusei"] },
  { en: "Today it is rainy and cold.", ja: "kyou wa ame de, samui desu", jp: "今日は雨で、寒いです。", fu: "今日=きょう 雨=あめ 寒=さむ", p: "adj", te: ["ame"], a: "samui", n: ["ame"] },
  { en: "Yesterday it was sunny and hot.", ja: "kinou wa hare de, atsukatta desu", jp: "昨日は晴れで、暑かったです。", fu: "昨日=きのう 晴=は 暑=あつ", p: "adj", te: ["hare"], a: "atsui", n: ["hare"],
    note: "Only the last part shows the past tense: atsukatta desu." },
  { en: "This movie is long and boring.", ja: "kono eiga wa nagakute, tsumaranai desu", jp: "この映画は長くて、つまらないです。", fu: "映画=えいが 長=なが", p: "adj", te: ["nagai"], a: "tsumaranai", n: ["eiga"] },
  { en: "My cat is cute and smart.", ja: "(watashi no) neko wa kawaikute, atama ga ii desu", jp: "私の猫はかわいくて、頭がいいです。", fu: "私=わたし 猫=ねこ 頭=あたま", p: "adj", te: ["kawaii"], a: "atama ga ii", n: ["neko"] },
  { en: "My younger brother is good-looking and kind.", ja: "otouto wa kakkoyokute, {shinsetsu|yasashii} desu", jp: "弟はかっこよくて、親切です。", fu: "弟=おとうと 親切=しんせつ", p: "adj", te: ["kakkoii"], a: "shinsetsu", n: ["otouto"],
    note: "kakkoii conjugates like ii: kakkoyokute." },
  { en: "This camera is good and cheap.", ja: "kono kamera wa yokute, yasui desu", jp: "このカメラはよくて、安いです。", fu: "安=やす", p: "adj", te: ["ii"], a: "yasui", n: ["kamera"],
    note: "ii → yokute (irregular)." },
  { en: "The test was difficult and long.", ja: "tesuto wa muzukashikute, nagakatta desu", jp: "テストは難しくて、長かったです。", fu: "難=むずか 長=なが", p: "adj", te: ["muzukashii"], a: "nagai", n: ["tesuto"] },
  { en: "This cafe is famous and expensive.", ja: "kono kafe wa yuumei de, takai desu", jp: "このカフェは有名で、高いです。", fu: "有名=ゆうめい 高=たか", p: "adj", te: ["yuumei"], a: "takai", n: ["kafe"] },
  { en: "My grandmother is healthy and kind.", ja: "obaasan wa genki de, {shinsetsu|yasashii} desu", jp: "おばあさんは元気で、親切です。", fu: "元気=げんき 親切=しんせつ", p: "adj", te: ["genki"], a: "shinsetsu", n: ["obaasan"] },
  { en: "This smartphone is new and fast.", ja: "kono sumaho wa atarashikute, hayai desu", jp: "このスマホは新しくて、速いです。", fu: "新=あたら 速=はや", p: "adj", te: ["atarashii"], a: "hayai", n: ["sumaho"] },
  { en: "The class is easy and fun.", ja: "kurasu wa yasashikute, tanoshii desu", jp: "クラスはやさしくて、楽しいです。", fu: "楽=たの", p: "adj", te: ["yasashii"], a: "tanoshii", n: ["kurasu"] },
  { en: "The sea was beautiful and quiet.", ja: "umi wa kirei de, shizuka deshita", jp: "海はきれいで、静かでした。", fu: "海=うみ 静=しず", p: "adj", te: ["kirei"], a: "shizuka", n: ["umi"],
    note: "na-adjective past: shizuka deshita." },

  // ---- cause: A, so B ------------------------------------------------------
  { en: "The movie was boring, so I fell asleep.", ja: "eiga {ga|wa} tsumaranakute, nemashita", jp: "映画がつまらなくて、寝ました。", fu: "映画=えいが 寝=ね", p: "reason", te: ["tsumaranai"], v: "neru", n: ["eiga"],
    note: "Te-form can give a cause. The result is usually a feeling or something that just happened, not a request or a plan." },
  { en: "I forgot my homework and had a tough time.", ja: "shukudai o wasurete, taihen deshita", jp: "宿題を忘れて、大変でした。", fu: "宿題=しゅくだい 忘=わす 大変=たいへん", p: "reason", te: ["wasureru"], a: "taihen", n: ["shukudai"] },
  { en: "It rained, so it was cold.", ja: "ame ga futte, samukatta desu", jp: "雨が降って、寒かったです。", fu: "雨=あめ 降=ふ 寒=さむ", p: "reason", te: ["furu"], a: "samui", n: ["ame"],
    note: "furu → futte." },
  { en: "It snowed, and the town was beautiful.", ja: "yuki ga futte, machi {ga|wa} kirei deshita", jp: "雪が降って、町がきれいでした。", fu: "雪=ゆき 降=ふ 町=まち", p: "reason", te: ["furu"], a: "kirei", n: ["yuki","machi"] },
  { en: "I was late for school and had a tough time.", ja: "gakkou ni osoku natte, taihen deshita", jp: "学校に遅くなって、大変でした。", fu: "学校=がっこう 遅=おそ 大変=たいへん", p: "reason", te: ["osoku naru"], a: "taihen", n: ["gakkou"],
    note: "naru → natte." },
  { en: "The test was difficult, so it was tough.", ja: "tesuto {ga|wa} muzukashikute, taihen deshita", jp: "テストが難しくて、大変でした。", fu: "難=むずか 大変=たいへん", p: "reason", te: ["muzukashii"], a: "taihen", n: ["tesuto"] },
  { en: "I'm free, so I'm bored.", ja: "hima de, tsumaranai desu", jp: "暇で、つまらないです。", fu: "暇=ひま", p: "reason", te: ["hima"], a: "tsumaranai", n: [] },
  { en: "The weather was nice, so the sea was beautiful.", ja: "tenki {ga|wa} yokute, umi {ga|wa} kirei deshita", jp: "天気がよくて、海がきれいでした。", fu: "天気=てんき 海=うみ", p: "reason", te: ["ii"], a: "kirei", n: ["tenki","umi"] },
  { en: "I was busy, so I didn't eat lunch.", ja: "isogashikute, hirugohan o tabemasen deshita", jp: "忙しくて、昼ご飯を食べませんでした。", fu: "忙=いそが 昼=ひる 飯=はん 食=た", p: "reason", te: ["isogashii"], v: "taberu", n: ["hirugohan"] },
];
