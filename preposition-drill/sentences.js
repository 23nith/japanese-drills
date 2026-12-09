// ============================================================================
// PREPOSITION / PARTICLE SENTENCE LIST
// Vocabulary comes from nihonggo-tutor/Word Bank (verbs, nouns, prepositions).
//
// One line per sentence:
//   en   – the English prompt
//   ja   – the answer in romaji, polite (-masu) form. Extra syntax:
//            {ni|e}      either choice is accepted (first one is shown)
//            (mainichi)  optional word(s)
//          Use an array for completely different accepted answers.
//   jp   – the answer in Japanese script (the first choice of ja, with its
//          optional words), shown after answering and as the prompt in
//          Romaji → English with Kanji + kana
//   fu   – furigana for jp: each kanji word and its reading, in order
//          ("毎日=まいにち 行=い"). Run python3 furigana.py to fill it in.
//   tags – which preposition(s) the sentence practises (keys of TAGS below)
//   v    – the verb(s) used (keys of VERBS below; one string or an array)
//   n    – the nouns used (keys of NOUNS below). Time words (mainichi, ashita,
//          clock times…) and pronouns (kore, watashi…) are not listed.
//   note – optional tip shown after answering
//
// A sentence is drilled only when one of its tags AND all of its verbs and
// nouns are selected.
// A leading "watashi wa" / "boku wa" is always accepted, so it is left out.
// ============================================================================

const VERBS = {
  "U-verbs": {
    iku: "to go", kaeru: "to return", kiku: "to listen", nomu: "to drink",
    hanasu: "to speak", yomu: "to read", au: "to meet", aru: "there is (thing)",
    kau: "to buy", toru: "to take (a picture)", matsu: "to wait", oyogu: "to swim",
    noru: "to ride", asobu: "to play", kaesu: "to return (a thing)", kesu: "to turn off",
    suwaru: "to sit", tatsu: "to stand", kaku: "to write", tsukau: "to use", hairu: "to enter", yasumu: "to be absent",
    utau: "to sing", sumu: "to live", hataraku: "to work", arau: "to wash",
  },
  "Ru-verbs": {
    okiru: "to get up", taberu: "to eat", neru: "to sleep", miru: "to see / watch",
    iru: "there is (person)", dekakeru: "to go out", akeru: "to open", oshieru: "to teach",
    wasureru: "to forget", oriru: "to get off", kariru: "to borrow",
    abiru: "to take (a shower)",
  },
  "Irregular & desu": {
    kuru: "to come", suru: "to do", "benkyou suru": "to study", "denwa suru": "to call",
    "kekkon suru": "to get married", "souji suru": "to clean", desu: "is / am / are",
  },
};

const NOUNS = {
  "Places": {
    gakkou: "school", daigaku: "university", toshokan: "library", kouen: "park",
    machi: "town", ginkou: "bank", yuubinkyoku: "post office", uchi: "home",
    heya: "room", kafe: "cafe", shokudou: "cafeteria", depaato: "department store",
    suupaa: "supermarket", konbini: "convenience store", "hon'ya": "bookstore",
    hoteru: "hotel", byouin: "hospital", kaisha: "company", otera: "temple",
    umi: "sea", "basu tei": "bus stop", toire: "restroom", karaoke: "karaoke",
  },
  "Countries & languages": {
    nihon: "Japan", kankoku: "Korea", kanada: "Canada", nihongo: "Japanese", eego: "English",
  },
  "People & animals": {
    tomodachi: "friend", haha: "mother", chichi: "father", ane: "older sister",
    imouto: "younger sister", otouto: "younger brother", sensei: "teacher",
    gakusei: "student", isha: "doctor", kodomo: "child", neko: "cat", inu: "dog",
  },
  "Things": {
    hon: "book", nooto: "notebook", kyoukasho: "textbook", shinbun: "newspaper",
    zasshi: "magazine", kasa: "umbrella", saifu: "wallet", kaban: "bag",
    booshi: "hat", tiishatsu: "T-shirt", pasokon: "computer", terebi: "TV",
    isu: "chair", tsukue: "desk", mado: "window", eakon: "air conditioner",
    hashi: "chopsticks", shashin: "photo", hana: "flower", ofuro: "bath",
    shawaa: "shower", denwa: "telephone",
    pen: "pen", tokee: "clock / watch", kamera: "camera", kutsu: "shoes",
    sumaho: "smartphone", okane: "money", omiyage: "souvenir",
  },
  "Transport": {
    basu: "bus", densha: "train", jitensha: "bicycle", kuruma: "car",
  },
  "Food & drink": {
    hirugohan: "lunch", bangohan: "dinner", pan: "bread", kudamono: "fruit",
    yasai: "vegetables", niku: "meat", koohii: "coffee", ocha: "green tea", osake: "sake",
  },
  "Activities & other": {
    eiga: "movie", ongaku: "music", uta: "song", tenisu: "tennis", saafin: "surfing",
    kurasu: "class", shigoto: "work", shukudai: "homework", namae: "name", tesuto: "test", repooto: "paper (report)",
  },
};

const TAGS = {
  particles: {
    title: "Particles",
    items: {
      ni:   "ni — to, at, in, on",
      e:    "e — to, toward",
      de:   "de — at, by, with",
      kara: "kara — from, because",
      made: "made — until, up to",
      no:   "no — of, 's",
      to:   "to — with, and",
      ya:   "ya — and (such as)",
      mo:   "mo — also, too",
      o:    "o — object marker",
    },
  },
  location: {
    title: "Location words",
    items: {
      migi:    "migi — right",
      hidari:  "hidari — left",
      mae:     "mae — in front of",
      ushiro:  "ushiro — behind",
      naka:    "naka — inside",
      soto:    "soto — outside",
      ue:      "ue — on, above",
      shita:   "shita — under",
      chikaku: "chikaku — near",
      tonari:  "tonari — next to",
      aida:    "aida — between",
      mukou:   "mukou — over there",
    },
  },
  time: {
    title: "Time expressions",
    items: {
      maeni:  "mae ni — before",
      atode:  "ato de — after",
      madeni: "made ni — by (a time)",
    },
  },
};

// ============================================================================
// HOVER GLOSSARY: English word or phrase → romaji, shown when hovering a word
// in the prompt. The longest phrase wins ("go home" before "go"), case is
// ignored. Verbs give the dictionary form so the conjugation isn't given away;
// "~" marks where a particle goes. Prepositions and location words are left
// out on purpose: they are what is being practised.
// A sentence can override an entry with its own  gloss: { word: "romaji" },
// or use null to show no tooltip for that word or phrase.
// ============================================================================
const GLOSS = {
  // places
  "school": "gakkou", "university": "daigaku", "library": "toshokan", "park": "kouen",
  "town": "machi", "bank": "ginkou", "post office": "yuubinkyoku", "home": "uchi",
  "house": "uchi / ie", "room": "heya", "cafe": "kafe", "cafeteria": "shokudou",
  "department store": "depaato", "supermarket": "suupaa", "convenience store": "konbini",
  "bookstore": "hon'ya", "hotel": "hoteru", "hospital": "byouin", "company": "kaisha",
  "temple": "otera", "sea": "umi", "bus stop": "basu tei", "restroom": "toire",
  "karaoke": "karaoke",
  // countries & languages
  "japan": "nihon", "korea": "kankoku", "canada": "kanada",
  "japanese": "nihongo", "english": "eego / eigo",
  // people & animals
  "friend": "tomodachi", "friends": "tomodachi", "mother": "haha / okaasan",
  "father": "chichi / otousan", "older sister": "ane / oneesan",
  "younger sister": "imouto", "younger brother": "otouto", "teacher": "sensei",
  "student": "gakusei", "students": "gakusei", "doctor": "isha", "cat": "neko", "dog": "inu",
  // things
  "book": "hon", "books": "hon", "notebooks": "nooto", "textbook": "kyoukasho",
  "newspaper": "shinbun", "magazines": "zasshi", "umbrella": "kasa", "wallet": "saifu",
  "bag": "kaban", "hat": "booshi", "t-shirt": "tiishatsu", "computer": "pasokon",
  "tv": "terebi", "chair": "isu", "desk": "tsukue", "window": "mado",
  "air conditioner": "eakon", "chopsticks": "hashi", "pictures": "shashin",
  "flower": "hana", "phone": "denwa",
  "pen": "pen", "clock": "tokee", "camera": "kamera", "shoes": "kutsu",
  "smartphone": "sumaho", "money": "okane", "souvenirs": "omiyage",
  "children": "kodomo", "test": "tesuto", "paper": "repooto",
  "you": "anata", "me": "watashi", "who": "dare",
  // transport
  "bus": "basu", "train": "densha", "bicycle": "jitensha", "car": "kuruma",
  // food & drink
  "lunch": "hirugohan", "dinner": "bangohan", "bread": "pan", "fruit": "kudamono",
  "vegetables": "yasai", "meat": "niku", "coffee": "koohii", "green tea": "ocha",
  "tea": "ocha", "sake": "osake",
  // activities & other nouns
  "movie": "eiga", "music": "ongaku", "tennis": "tenisu", "surfing": "saafin",
  "class": "kurasu", "homework": "shukudai", "name": "namae",
  // time
  "every day": "mainichi", "every night": "maiban", "tonight": "konban",
  "tomorrow": "ashita", "next year": "rainen", "next month": "raigetsu",
  "summer": "natsu", "morning": "asa", "saturday": "doyoubi", "sundays": "nichiyoubi",
  "monday": "getsuyoubi", "friday": "kin'youbi",
  "one o'clock": "ichiji", "three o'clock": "sanji", "six o'clock": "rokuji",
  "seven o'clock": "shichiji", "nine o'clock": "kuji", "ten o'clock": "juuji",
  "eleven o'clock": "juuichiji", "two-thirty": "nijihan",
  // other words
  "this": "kore", "this town": "kono machi", "that": "sore", "here": "koko",
  "whose": "dare (who)", "anything": "nani (what)", "cold": "samui", "busy": "isogashii",
  "cute": "kawaii", "like": "suki (desu)", "please": "~te kudasai", "let's": "~mashou",
  "there is": "aru (things) / iru (people, animals)", "is there": "aru (things) / iru (people, animals)",
  "there are": "aru (things) / iru (people, animals)",
  // verbs (dictionary form)
  "go": "iku", "going": "iku", "went": "iku", "go home": "kaeru", "go out": "dekakeru",
  "get up": "okiru", "go to bed": "neru", "meet": "au", "live": "sumu", "lives": "sumu",
  "call": "denwa suru", "got on": "noru", "got off": "oriru", "sit": "suwaru",
  "sitting": "suwaru", "entered": "hairu", "take a bath": "ofuro ~ hairu",
  "take a shower": "shawaa ~ abiru", "took pictures": "shashin ~ toru",
  "teaches": "oshieru", "borrowed": "kariru", "returned": "kaesu", "return": "kaesu",
  "came": "kuru", "come": "kuru", "study": "benkyou suru", "eat": "taberu",
  "eating": "taberu", "spoke": "hanasu", "talked": "hanasu", "bought": "kau",
  "swim": "oyogu", "work": "hataraku", "works": "hataraku", "watched": "miru",
  "sing": "utau", "forgot": "wasureru", "used": "tsukau", "read": "yomu",
  "married": "kekkon suru", "play tennis": "tenisu ~ suru", "playing": "asobu",
  "drink": "nomu", "drank": "nomu", "listen": "kiku", "wait": "matsu", "open": "akeru",
  "turned off": "kesu", "turn off": "kesu", "standing": "tatsu", "write": "kaku",
  "waiting": "matsu", "sleeping": "neru", "play": "asobu", "swimming": "oyogu",
  "doing": "suru", "comes": "kuru", "going out": "dekakeru", "clean": "souji suru",
  "took a picture": "shashin ~ toru", "took a shower": "shawaa ~ abiru", "return home": "kaeru", "buy": "kau", "watch": "miru", "cleaned": "souji suru", "wash": "arau",
  "be absent": "yasumu", "do": "suru", "didn't eat": "taberu",
};

const SENTENCES = [
  // ---- ni ------------------------------------------------------------------
  { en: "I go to school every day.", ja: "mainichi gakkou {ni|e} ikimasu", jp: "毎日学校に行きます。", fu: "毎日=まいにち 学校=がっこう 行=い", tags: ["ni", "e"], v: "iku", n: ["gakkou"] },
  { en: "I get up at seven o'clock.", ja: "{shichiji|nanaji} ni okimasu", jp: "七時に起きます。", fu: "七時=しちじ 起=お", tags: ["ni"], v: "okiru", n: [],
    note: "Clock times take ni. Time words like mainichi, ashita, kyou do not." },
  { en: "I go to bed at eleven o'clock.", ja: "juuichiji ni nemasu", jp: "十一時に寝ます。", fu: "十一時=じゅういちじ 寝=ね", tags: ["ni"], v: "neru", n: [] },
  { en: "I will meet a friend on Saturday.", ja: "doyoubi ni tomodachi ni aimasu", jp: "土曜日に友達に会います。", fu: "土曜日=どようび 友達=ともだち 会=あ", tags: ["ni"], v: "au", n: ["tomodachi"],
    note: "au takes ni for the person you meet." },
  { en: "My mother lives in Japan.", ja: "{haha|okaasan} wa nihon ni sunde imasu", jp: "母は日本に住んでいます。", fu: "母=はは 日本=にほん 住=す", tags: ["ni"], v: "sumu", n: ["haha","nihon"],
    note: "sumu uses ni, usually as sunde imasu." },
  { en: "I will call my older sister tonight.", ja: "konban {ane|oneesan} ni denwa shimasu", jp: "今晩姉に電話します。", fu: "今晩=こんばん 姉=あね 電話=でんわ", tags: ["ni"], v: "denwa suru", n: ["ane"] },
  { en: "I got on the bus.", ja: "basu ni norimashita", jp: "バスに乗りました。", fu: "乗=の", tags: ["ni"], v: "noru", n: ["basu"],
    note: "noru (get on) takes ni; oriru (get off) takes o." },
  { en: "Please sit on the chair.", ja: "isu ni suwatte kudasai", jp: "いすに座ってください。", fu: "座=すわ", tags: ["ni"], v: "suwaru", n: ["isu"] },
  { en: "I entered the library.", ja: "toshokan ni hairimashita", jp: "図書館に入りました。", fu: "図書館=としょかん 入=はい", tags: ["ni"], v: "hairu", n: ["toshokan"] },
  { en: "I take a bath every night.", ja: "maiban ofuro ni hairimasu", jp: "毎晩お風呂に入ります。", fu: "毎晩=まいばん 風呂=ふろ 入=はい", tags: ["ni"], v: "hairu", n: ["ofuro"] },
  { en: "The teacher teaches English to the students.", ja: "sensei wa gakusei ni {eego|eigo} o oshiemasu", jp: "先生は学生に英語を教えます。", fu: "先生=せんせい 学生=がくせい 英語=えいご 教=おし", tags: ["ni", "o"], v: "oshieru", n: ["sensei","gakusei","eego"] },
  { en: "I borrowed a book from my friend.", ja: "tomodachi {ni|kara} hon o karimashita", jp: "友達に本を借りました。", fu: "友達=ともだち 本=ほん 借=か", tags: ["ni", "kara", "o"], v: "kariru", n: ["tomodachi","hon"],
    note: "With kariru, the lender can take ni or kara." },
  { en: "There is a cat in the park.", ja: "kouen ni neko ga imasu", jp: "公園に猫がいます。", fu: "公園=こうえん 猫=ねこ", tags: ["ni"], v: "iru", n: ["kouen","neko"],
    note: "Living things use imasu; objects use arimasu." },
  { en: "There is a bank in this town.", ja: "kono machi ni ginkou ga arimasu", jp: "この町に銀行があります。", fu: "町=まち 銀行=ぎんこう", tags: ["ni"], v: "aru", n: ["machi","ginkou"] },
  { en: "I returned the book to my friend.", ja: "tomodachi ni hon o kaeshimashita", jp: "友達に本を返しました。", fu: "友達=ともだち 本=ほん 返=かえ", tags: ["ni", "o"], v: "kaesu", n: ["tomodachi","hon"] },

  // ---- e -------------------------------------------------------------------
  { en: "I will go to Japan next year.", ja: "rainen nihon {e|ni} ikimasu", jp: "来年日本へ行きます。", fu: "来年=らいねん 日本=にほん 行=い", tags: ["e"], v: "iku", n: ["nihon"] },
  { en: "My friend came to my house.", ja: "tomodachi ga {uchi|ie} {e|ni} kimashita", jp: "友達が家へ来ました。", fu: "友達=ともだち 家=うち 来=き", tags: ["e"], v: "kuru", n: ["tomodachi","uchi"] },
  { en: "I go home at six o'clock.", ja: "rokuji ni uchi {e|ni} kaerimasu", jp: "六時に家へ帰ります。", fu: "六時=ろくじ 家=うち 帰=かえ", tags: ["e", "ni"], v: "kaeru", n: ["uchi"] },
  { en: "Let's go to the cafe.", ja: "kafe {e|ni} ikimashou", jp: "カフェへ行きましょう。", fu: "行=い", tags: ["e"], v: "iku", n: ["kafe"] },
  { en: "I will go to Korea next month.", ja: "raigetsu kankoku {e|ni} ikimasu", jp: "来月韓国へ行きます。", fu: "来月=らいげつ 韓国=かんこく 行=い", tags: ["e"], v: "iku", n: ["kankoku"] },

  // ---- de ------------------------------------------------------------------
  { en: "I study at the library.", ja: "toshokan de benkyou shimasu", jp: "図書館で勉強します。", fu: "図書館=としょかん 勉強=べんきょう", tags: ["de"], v: "benkyou suru", n: ["toshokan"],
    note: "de marks where an action happens; ni marks where something exists." },
  { en: "I eat lunch at the cafeteria.", ja: "shokudou de hirugohan o tabemasu", jp: "食堂で昼ご飯を食べます。", fu: "食堂=しょくどう 昼=ひる 飯=はん 食=た", tags: ["de", "o"], v: "taberu", n: ["shokudou","hirugohan"] },
  { en: "I go to school by bicycle.", ja: "jitensha de gakkou {e|ni} ikimasu", jp: "自転車で学校へ行きます。", fu: "自転車=じてんしゃ 学校=がっこう 行=い", tags: ["de", "e"], v: "iku", n: ["jitensha","gakkou"] },
  { en: "I go to the company by train.", ja: "densha de kaisha {ni|e} ikimasu", jp: "電車で会社に行きます。", fu: "電車=でんしゃ 会社=かいしゃ 行=い", tags: ["de"], v: "iku", n: ["densha","kaisha"] },
  { en: "I eat with chopsticks.", ja: "hashi de tabemasu", jp: "はしで食べます。", fu: "食=た", tags: ["de"], v: "taberu", n: ["hashi"] },
  { en: "I spoke in Japanese.", ja: "nihongo de hanashimashita", jp: "日本語で話しました。", fu: "日本語=にほんご 話=はな", tags: ["de"], v: "hanasu", n: ["nihongo"] },
  { en: "I bought a T-shirt at the department store.", ja: "depaato de tiishatsu o kaimashita", jp: "デパートでTシャツを買いました。", fu: "買=か", tags: ["de", "o"], v: "kau", n: ["depaato","tiishatsu"] },
  { en: "I took pictures at the temple.", ja: "otera de shashin o torimashita", jp: "お寺で写真を撮りました。", fu: "寺=てら 写真=しゃしん 撮=と", tags: ["de", "o"], v: "toru", n: ["otera","shashin"] },
  { en: "In summer, I swim in the sea.", ja: "natsu {wa|ni} umi de oyogimasu", jp: "夏は海で泳ぎます。", fu: "夏=なつ 海=うみ 泳=およ", tags: ["de"], v: "oyogu", n: ["umi"] },
  { en: "My father works at a hospital.", ja: "{chichi|otousan} wa byouin de hataraite imasu", jp: "父は病院で働いています。", fu: "父=ちち 病院=びょういん 働=はたら", tags: ["de"], v: "hataraku", n: ["chichi","byouin"] },
  { en: "I watched a movie on TV.", ja: "terebi de eiga o mimashita", jp: "テレビで映画を見ました。", fu: "映画=えいが 見=み", tags: ["de", "o"], v: "miru", n: ["terebi","eiga"] },
  { en: "I sing at karaoke with friends.", ja: "tomodachi to karaoke de uta o utaimasu", jp: "友達とカラオケで歌を歌います。", fu: "友達=ともだち 歌=うた 歌=うた", tags: ["de", "to", "o"], v: "utau", n: ["tomodachi","karaoke","uta"] },

  // ---- kara ----------------------------------------------------------------
  { en: "I came from Canada.", ja: "kanada kara kimashita", jp: "カナダから来ました。", fu: "来=き", tags: ["kara"], v: "kuru", n: ["kanada"] },
  { en: "I came from the library.", ja: "toshokan kara kimashita", jp: "図書館から来ました。", fu: "図書館=としょかん 来=き", tags: ["kara"], v: "kuru", n: ["toshokan"] },
  { en: "I will work from Monday.", ja: "getsuyoubi kara hatarakimasu", jp: "月曜日から働きます。", fu: "月曜日=げつようび 働=はたら", tags: ["kara"], v: "hataraku", n: [] },
  { en: "Class is from nine o'clock.", ja: "kurasu wa kuji kara desu", jp: "クラスは九時からです。", fu: "九時=くじ", tags: ["kara"], v: "desu", n: ["kurasu"],
    note: "Nine o'clock is kuji, not kyuuji." },
  { en: "Because it is cold, I won't go out.", ja: "samui {desu kara|kara} dekakemasen", jp: "寒いですから、出かけません。", fu: "寒=さむ 出=で", tags: ["kara"], v: "dekakeru", n: [],
    note: "kara after a reason means \"because\". The reason comes first." },
  { en: "Because I am busy, I won't watch TV.", ja: "isogashii {desu kara|kara} terebi o mimasen", jp: "忙しいですから、テレビを見ません。", fu: "忙=いそが 見=み", tags: ["kara", "o"], v: "miru", n: ["terebi"] },

  // ---- made ----------------------------------------------------------------
  { en: "I study until ten o'clock.", ja: "juuji made benkyou shimasu", jp: "十時まで勉強します。", fu: "十時=じゅうじ 勉強=べんきょう", tags: ["made"], v: "benkyou suru", n: [] },
  { en: "I will wait until tomorrow.", ja: "ashita made machimasu", jp: "明日まで待ちます。", fu: "明日=あした 待=ま", tags: ["made"], v: "matsu", n: [] },
  { en: "I work from Monday to Friday.", ja: "getsuyoubi kara kin'youbi made hatarakimasu", jp: "月曜日から金曜日まで働きます。", fu: "月曜日=げつようび 金曜日=きんようび 働=はたら", tags: ["kara", "made"], v: "hataraku", n: [] },
  { en: "Class is from one o'clock to two-thirty.", ja: "kurasu wa ichiji kara nijihan made desu", jp: "クラスは一時から二時半までです。", fu: "一時=いちじ 二時半=にじはん", tags: ["kara", "made"], v: "desu", n: ["kurasu"] },
  { en: "I went as far as the park by bicycle.", ja: ["jitensha de kouen made ikimashita", "kouen made jitensha de ikimashita"], jp: "自転車で公園まで行きました。", fu: "自転車=じてんしゃ 公園=こうえん 行=い", tags: ["made", "de"], v: "iku", n: ["jitensha","kouen"] },

  // ---- no ------------------------------------------------------------------
  { en: "This is my book.", ja: "kore wa watashi no hon desu", jp: "これは私の本です。", fu: "私=わたし 本=ほん", tags: ["no"], v: "desu", n: ["hon"] },
  { en: "My friend's dog is cute.", ja: "tomodachi no inu wa kawaii desu", jp: "友達の犬はかわいいです。", fu: "友達=ともだち 犬=いぬ", tags: ["no"], v: "desu", n: ["tomodachi","inu"] },
  { en: "Whose umbrella is that?", ja: "sore wa dare no kasa desu ka", jp: "それはだれのかさですか？", fu: "", tags: ["no"], v: "desu", n: ["kasa"] },
  { en: "I forgot my teacher's name.", ja: "sensei no namae o wasuremashita", jp: "先生の名前を忘れました。", fu: "先生=せんせい 名前=なまえ 忘=わす", tags: ["no", "o"], v: "wasureru", n: ["sensei","namae"] },
  { en: "I used my younger brother's computer.", ja: "otouto no pasokon o tsukaimashita", jp: "弟のパソコンを使いました。", fu: "弟=おとうと 使=つか", tags: ["no", "o"], v: "tsukau", n: ["otouto","pasokon"] },
  { en: "I read a Japanese newspaper.", ja: "nihongo no shinbun o yomimasu", jp: "日本語の新聞を読みます。", fu: "日本語=にほんご 新聞=しんぶん 読=よ", tags: ["no", "o"], v: "yomu", n: ["nihongo","shinbun"],
    note: "A newspaper in Japanese = nihongo no shinbun." },

  // ---- to ------------------------------------------------------------------
  { en: "I watched a movie with a friend.", ja: "tomodachi to eiga o mimashita", jp: "友達と映画を見ました。", fu: "友達=ともだち 映画=えいが 見=み", tags: ["to", "o"], v: "miru", n: ["tomodachi","eiga"] },
  { en: "My older sister married a doctor.", ja: "{ane|oneesan} wa isha to kekkon shimashita", jp: "姉は医者と結婚しました。", fu: "姉=あね 医者=いしゃ 結婚=けっこん", tags: ["to"], v: "kekkon suru", n: ["ane","isha"],
    note: "kekkon suru takes to." },
  { en: "I bought bread and fruit.", ja: "pan to kudamono o kaimashita", jp: "パンと果物を買いました。", fu: "果物=くだもの 買=か", tags: ["to", "o"], v: "kau", n: ["pan","kudamono"],
    note: "to lists every item; ya gives examples from a longer list." },
  { en: "I talked with my mother on the phone.", ja: "{haha|okaasan} to denwa de hanashimashita", jp: "母と電話で話しました。", fu: "母=はは 電話=でんわ 話=はな", tags: ["to", "de"], v: "hanasu", n: ["haha","denwa"] },
  { en: "I play tennis with my younger brother.", ja: "otouto to tenisu o shimasu", jp: "弟とテニスをします。", fu: "弟=おとうと", tags: ["to", "o"], v: "suru", n: ["otouto","tenisu"] },

  // ---- ya ------------------------------------------------------------------
  { en: "I bought vegetables, meat and so on at the supermarket.", ja: "suupaa de yasai ya niku o kaimashita", jp: "スーパーで野菜や肉を買いました。", fu: "野菜=やさい 肉=にく 買=か", tags: ["ya", "de"], v: "kau", n: ["suupaa","yasai","niku"] },
  { en: "There are books, notebooks and so on on the desk.", ja: "tsukue no ue ni hon ya nooto ga arimasu", jp: "机の上に本やノートがあります。", fu: "机=つくえ 上=うえ 本=ほん", tags: ["ya", "ue"], v: "aru", n: ["tsukue","hon","nooto"] },
  { en: "I like tennis, surfing and things like that.", ja: "tenisu ya saafin ga suki desu", jp: "テニスやサーフィンが好きです。", fu: "好=す", tags: ["ya"], v: "desu", n: ["tenisu","saafin"], gloss: { "things like that": null } },
  { en: "I drank coffee, tea and so on at the cafe.", ja: "kafe de koohii ya ocha o nomimashita", jp: "カフェでコーヒーやお茶を飲みました。", fu: "茶=ちゃ 飲=の", tags: ["ya", "de"], v: "nomu", n: ["kafe","koohii","ocha"] },

  // ---- mo ------------------------------------------------------------------
  { en: "I also drink coffee.", ja: "koohii mo nomimasu", jp: "コーヒーも飲みます。", fu: "飲=の", tags: ["mo"], v: "nomu", n: ["koohii"],
    note: "mo replaces o, wa and ga." },
  { en: "My younger sister is also a student.", ja: "imouto mo gakusei desu", jp: "妹も学生です。", fu: "妹=いもうと 学生=がくせい", tags: ["mo"], v: "desu", n: ["imouto","gakusei"] },
  { en: "I also read magazines.", ja: "zasshi mo yomimasu", jp: "雑誌も読みます。", fu: "雑誌=ざっし 読=よ", tags: ["mo"], v: "yomu", n: ["zasshi"] },
  { en: "I went to the post office too.", ja: "yuubinkyoku {ni|e} mo ikimashita", jp: "郵便局にも行きました。", fu: "郵便局=ゆうびんきょく 行=い", tags: ["mo"], v: "iku", n: ["yuubinkyoku"],
    note: "mo goes after ni / e / de, it does not replace them." },
  { en: "I didn't eat anything.", ja: "nanimo tabemasen deshita", jp: "何も食べませんでした。", fu: "何=なに 食=た", tags: ["mo"], v: "taberu", n: [] },
  { en: "I also study at the cafe.", ja: "kafe de mo benkyou shimasu", jp: "カフェでも勉強します。", fu: "勉強=べんきょう", tags: ["mo", "de"], v: "benkyou suru", n: ["kafe"] },

  // ---- o -------------------------------------------------------------------
  { en: "I drink green tea every day.", ja: "mainichi ocha o nomimasu", jp: "毎日お茶を飲みます。", fu: "毎日=まいにち 茶=ちゃ 飲=の", tags: ["o"], v: "nomu", n: ["ocha"] },
  { en: "I listen to music.", ja: "ongaku o kikimasu", jp: "音楽を聞きます。", fu: "音楽=おんがく 聞=き", tags: ["o"], v: "kiku", n: ["ongaku"] },
  { en: "I will wait for my friend.", ja: "tomodachi o machimasu", jp: "友達を待ちます。", fu: "友達=ともだち 待=ま", tags: ["o"], v: "matsu", n: ["tomodachi"] },
  { en: "I got off the bus.", ja: "basu o orimashita", jp: "バスを降りました。", fu: "降=お", tags: ["o"], v: "oriru", n: ["basu"] },
  { en: "Please open the window.", ja: "mado o akete kudasai", jp: "窓を開けてください。", fu: "窓=まど 開=あ", tags: ["o"], v: "akeru", n: ["mado"] },
  { en: "I turned off the air conditioner.", ja: "eakon o keshimashita", jp: "エアコンを消しました。", fu: "消=け", tags: ["o"], v: "kesu", n: ["eakon"] },
  { en: "I cleaned my room.", ja: "heya o souji shimashita", jp: "部屋を掃除しました。", fu: "部屋=へや 掃除=そうじ", tags: ["o"], v: "souji suru", n: ["heya"] },
  { en: "I wash the car on Sundays.", ja: "nichiyoubi ni kuruma o araimasu", jp: "日曜日に車を洗います。", fu: "日曜日=にちようび 車=くるま 洗=あら", tags: ["o", "ni"], v: "arau", n: ["kuruma"] },
  { en: "I will be absent from school tomorrow.", ja: "ashita gakkou o yasumimasu", jp: "明日学校を休みます。", fu: "明日=あした 学校=がっこう 休=やす", tags: ["o"], v: "yasumu", n: ["gakkou"],
    note: "yasumu (be absent from) takes o." },
  { en: "I take a shower in the morning.", ja: "asa shawaa o abimasu", jp: "朝シャワーを浴びます。", fu: "朝=あさ 浴=あ", tags: ["o"], v: "abiru", n: ["shawaa"] },

  // ---- location words ------------------------------------------------------
  { en: "The cat is under the desk.", ja: "neko {wa|ga} tsukue no shita ni imasu", jp: "猫は机の下にいます。", fu: "猫=ねこ 机=つくえ 下=した", tags: ["shita", "no", "ni"], v: "iru", n: ["neko","tsukue"],
    note: "Pattern: thing wa  place no  location-word ni  arimasu / imasu." },
  { en: "The bank is next to the post office.", ja: "ginkou wa yuubinkyoku no tonari ni arimasu", jp: "銀行は郵便局の隣にあります。", fu: "銀行=ぎんこう 郵便局=ゆうびんきょく 隣=となり", tags: ["tonari", "no"], v: "aru", n: ["ginkou","yuubinkyoku"] },
  { en: "The bookstore is between the cafe and the bank.", ja: "hon'ya wa kafe to ginkou no aida ni arimasu", jp: "本屋はカフェと銀行の間にあります。", fu: "本屋=ほんや 銀行=ぎんこう 間=あいだ", tags: ["aida", "to"], v: "aru", n: ["hon'ya","kafe","ginkou"],
    note: "A to B no aida = between A and B." },
  { en: "The bus stop is in front of the school.", ja: "basu tei wa gakkou no mae ni arimasu", jp: "バス停は学校の前にあります。", fu: "停=てい 学校=がっこう 前=まえ", tags: ["mae"], v: "aru", n: ["basu tei","gakkou"] },
  { en: "There is a park behind the hospital.", ja: "byouin no ushiro ni kouen ga arimasu", jp: "病院の後ろに公園があります。", fu: "病院=びょういん 後=うし 公園=こうえん", tags: ["ushiro"], v: "aru", n: ["byouin","kouen"] },
  { en: "The wallet is in the bag.", ja: "saifu wa kaban no naka ni arimasu", jp: "財布はかばんの中にあります。", fu: "財布=さいふ 中=なか", tags: ["naka"], v: "aru", n: ["saifu","kaban"] },
  { en: "The hat is on the chair.", ja: "booshi wa isu no ue ni arimasu", jp: "帽子はいすの上にあります。", fu: "帽子=ぼうし 上=うえ", tags: ["ue"], v: "aru", n: ["booshi","isu"] },
  { en: "The restroom is to the left of the cafeteria.", ja: "toire wa shokudou no hidari ni arimasu", jp: "トイレは食堂の左にあります。", fu: "食堂=しょくどう 左=ひだり", tags: ["hidari"], v: "aru", n: ["toire","shokudou"] },
  { en: "The convenience store is to the right of the hotel.", ja: "konbini wa hoteru no migi ni arimasu", jp: "コンビニはホテルの右にあります。", fu: "右=みぎ", tags: ["migi"], v: "aru", n: ["konbini","hoteru"] },
  { en: "Is there a supermarket near here?", ja: "{kono|koko no} chikaku ni suupaa ga arimasu ka", jp: "この近くにスーパーがありますか？", fu: "近=ちか", tags: ["chikaku"], v: "aru", n: ["suupaa"] },
  { en: "I live near the university.", ja: "daigaku no chikaku ni sunde imasu", jp: "大学の近くに住んでいます。", fu: "大学=だいがく 近=ちか 住=す", tags: ["chikaku"], v: "sumu", n: ["daigaku"] },
  { en: "The dog is playing outside.", ja: "inu wa soto de asonde imasu", jp: "犬は外で遊んでいます。", fu: "犬=いぬ 外=そと 遊=あそ", tags: ["soto", "de"], v: "asobu", n: ["inu"] },
  { en: "Let's eat outside.", ja: "soto de tabemashou", jp: "外で食べましょう。", fu: "外=そと 食=た", tags: ["soto", "de"], v: "taberu", n: [] },
  { en: "The temple is over there.", ja: "otera wa mukou ni arimasu", jp: "お寺は向こうにあります。", fu: "寺=てら 向=む", tags: ["mukou"], v: "aru", n: ["otera"] },
  { en: "There is a flower in the window.", ja: "mado ni hana ga arimasu", jp: "窓に花があります。", fu: "窓=まど 花=はな", tags: ["ni"], v: "aru", n: ["mado","hana"] },
  { en: "My younger sister is sitting next to my mother.", ja: "imouto wa {haha|okaasan} no tonari ni suwatte imasu", jp: "妹は母の隣に座っています。", fu: "妹=いもうと 母=はは 隣=となり 座=すわ", tags: ["tonari"], v: "suwaru", n: ["imouto","haha"] },

  // migi
  { en: "The library is to the right of the bank.", ja: "toshokan wa ginkou no migi ni arimasu", jp: "図書館は銀行の右にあります。", fu: "図書館=としょかん 銀行=ぎんこう 右=みぎ", tags: ["migi"], v: "aru", n: ["toshokan","ginkou"] },
  { en: "Please sit on the right.", ja: "migi ni suwatte kudasai", jp: "右に座ってください。", fu: "右=みぎ 座=すわ", tags: ["migi", "ni"], v: "suwaru", n: [] },
  { en: "My father is on my mother's right.", ja: "{chichi|otousan} wa {haha|okaasan} no migi ni imasu", jp: "父は母の右にいます。", fu: "父=ちち 母=はは 右=みぎ", tags: ["migi"], v: "iru", n: ["chichi","haha"] },
  { en: "The pen is to the right of the notebook.", ja: "pen wa nooto no migi ni arimasu", jp: "ペンはノートの右にあります。", fu: "右=みぎ", tags: ["migi"], v: "aru", n: ["pen","nooto"] },
  // hidari
  { en: "The bank is to the left of the post office.", ja: "ginkou wa yuubinkyoku no hidari ni arimasu", jp: "銀行は郵便局の左にあります。", fu: "銀行=ぎんこう 郵便局=ゆうびんきょく 左=ひだり", tags: ["hidari"], v: "aru", n: ["ginkou","yuubinkyoku"] },
  { en: "My younger brother is sitting on my left.", ja: "otouto wa watashi no hidari ni suwatte imasu", jp: "弟は私の左に座っています。", fu: "弟=おとうと 私=わたし 左=ひだり 座=すわ", tags: ["hidari"], v: "suwaru", n: ["otouto"] },
  { en: "The cat is to the left of the dog.", ja: "neko {wa|ga} inu no hidari ni imasu", jp: "猫は犬の左にいます。", fu: "猫=ねこ 犬=いぬ 左=ひだり", tags: ["hidari"], v: "iru", n: ["neko","inu"] },
  { en: "The clock is to the left of the window.", ja: "tokee wa mado no hidari ni arimasu", jp: "時計は窓の左にあります。", fu: "時計=とけい 窓=まど 左=ひだり", tags: ["hidari"], v: "aru", n: ["tokee","mado"] },
  // mae
  { en: "I will wait in front of the library.", ja: "toshokan no mae de machimasu", jp: "図書館の前で待ちます。", fu: "図書館=としょかん 前=まえ 待=ま", tags: ["mae", "de"], v: "matsu", n: ["toshokan"],
    note: "An action in front of something takes de, not ni." },
  { en: "Let's meet in front of the cafe.", ja: "kafe no mae de aimashou", jp: "カフェの前で会いましょう。", fu: "前=まえ 会=あ", tags: ["mae", "de"], v: "au", n: ["kafe"] },
  { en: "There is a car in front of the house.", ja: "{uchi|ie} no mae ni kuruma ga arimasu", jp: "家の前に車があります。", fu: "家=うち 前=まえ 車=くるま", tags: ["mae"], v: "aru", n: ["uchi","kuruma"] },
  { en: "My friend is standing in front of the school.", ja: "tomodachi wa gakkou no mae ni tatte imasu", jp: "友達は学校の前に立っています。", fu: "友達=ともだち 学校=がっこう 前=まえ 立=た", tags: ["mae"], v: "tatsu", n: ["tomodachi","gakkou"] },
  // ushiro
  { en: "The cat is behind the chair.", ja: "neko {wa|ga} isu no ushiro ni imasu", jp: "猫はいすの後ろにいます。", fu: "猫=ねこ 後=うし", tags: ["ushiro"], v: "iru", n: ["neko","isu"] },
  { en: "Who is behind you?", ja: "anata no ushiro ni dare ga imasu ka", jp: "あなたの後ろにだれがいますか？", fu: "後=うし", tags: ["ushiro"], v: "iru", n: [] },
  { en: "There is a convenience store behind the hotel.", ja: "hoteru no ushiro ni konbini ga arimasu", jp: "ホテルの後ろにコンビニがあります。", fu: "後=うし", tags: ["ushiro"], v: "aru", n: ["hoteru","konbini"] },
  { en: "My younger sister is sitting behind me.", ja: "imouto wa watashi no ushiro ni suwatte imasu", jp: "妹は私の後ろに座っています。", fu: "妹=いもうと 私=わたし 後=うし 座=すわ", tags: ["ushiro"], v: "suwaru", n: ["imouto"] },
  // naka
  { en: "There is money in the wallet.", ja: "saifu no naka ni okane ga arimasu", jp: "財布の中にお金があります。", fu: "財布=さいふ 中=なか 金=かね", tags: ["naka"], v: "aru", n: ["saifu","okane"] },
  { en: "The children are playing in the house.", ja: "kodomo wa {uchi|ie} no naka de asonde imasu", jp: "子供は家の中で遊んでいます。", fu: "子供=こども 家=うち 中=なか 遊=あそ", tags: ["naka", "de"], v: "asobu", n: ["kodomo","uchi"] },
  { en: "There is a smartphone in the bag.", ja: "kaban no naka ni sumaho ga arimasu", jp: "かばんの中にスマホがあります。", fu: "中=なか", tags: ["naka"], v: "aru", n: ["kaban","sumaho"] },
  { en: "Let's eat inside the cafe.", ja: "kafe no naka de tabemashou", jp: "カフェの中で食べましょう。", fu: "中=なか 食=た", tags: ["naka", "de"], v: "taberu", n: ["kafe"] },
  // soto
  { en: "My friend is waiting outside.", ja: "tomodachi wa soto de matte imasu", jp: "友達は外で待っています。", fu: "友達=ともだち 外=そと 待=ま", tags: ["soto", "de"], v: "matsu", n: ["tomodachi"] },
  { en: "Let's play outside.", ja: "soto de asobimashou", jp: "外で遊びましょう。", fu: "外=そと 遊=あそ", tags: ["soto", "de"], v: "asobu", n: [] },
  { en: "I took a picture outside the temple.", ja: "otera no soto de shashin o torimashita", jp: "お寺の外で写真を撮りました。", fu: "寺=てら 外=そと 写真=しゃしん 撮=と", tags: ["soto", "de"], v: "toru", n: ["otera","shashin"] },
  // ue
  { en: "The cat is on the desk.", ja: "neko {wa|ga} tsukue no ue ni imasu", jp: "猫は机の上にいます。", fu: "猫=ねこ 机=つくえ 上=うえ", tags: ["ue"], v: "iru", n: ["neko","tsukue"] },
  { en: "There is a newspaper on the chair.", ja: "isu no ue ni shinbun ga arimasu", jp: "いすの上に新聞があります。", fu: "上=うえ 新聞=しんぶん", tags: ["ue"], v: "aru", n: ["isu","shinbun"] },
  { en: "The camera is on the TV.", ja: "kamera wa terebi no ue ni arimasu", jp: "カメラはテレビの上にあります。", fu: "上=うえ", tags: ["ue"], v: "aru", n: ["kamera","terebi"] },
  // shita
  { en: "The shoes are under the chair.", ja: "kutsu wa isu no shita ni arimasu", jp: "靴はいすの下にあります。", fu: "靴=くつ 下=した", tags: ["shita"], v: "aru", n: ["kutsu","isu"] },
  { en: "There is a bag under the desk.", ja: "tsukue no shita ni kaban ga arimasu", jp: "机の下にかばんがあります。", fu: "机=つくえ 下=した", tags: ["shita"], v: "aru", n: ["tsukue","kaban"] },
  { en: "The book is under the newspaper.", ja: "hon wa shinbun no shita ni arimasu", jp: "本は新聞の下にあります。", fu: "本=ほん 新聞=しんぶん 下=した", tags: ["shita"], v: "aru", n: ["hon","shinbun"] },
  { en: "The cat is sleeping under the chair.", ja: "neko {wa|ga} isu no shita de nete imasu", jp: "猫はいすの下で寝ています。", fu: "猫=ねこ 下=した 寝=ね", tags: ["shita", "de"], v: "neru", n: ["neko","isu"],
    note: "Sleeping is an action, so the place takes de." },
  // chikaku
  { en: "There is a hospital near my house.", ja: "{uchi|ie} no chikaku ni byouin ga arimasu", jp: "家の近くに病院があります。", fu: "家=うち 近=ちか 病院=びょういん", tags: ["chikaku"], v: "aru", n: ["uchi","byouin"] },
  { en: "My friend lives near the park.", ja: "tomodachi wa kouen no chikaku ni sunde imasu", jp: "友達は公園の近くに住んでいます。", fu: "友達=ともだち 公園=こうえん 近=ちか 住=す", tags: ["chikaku"], v: "sumu", n: ["tomodachi","kouen"] },
  { en: "Let's eat lunch near the school.", ja: "gakkou no chikaku de hirugohan o tabemashou", jp: "学校の近くで昼ご飯を食べましょう。", fu: "学校=がっこう 近=ちか 昼=ひる 飯=はん 食=た", tags: ["chikaku", "de"], v: "taberu", n: ["gakkou","hirugohan"] },
  // tonari
  { en: "Please sit next to me.", ja: "watashi no tonari ni suwatte kudasai", jp: "私の隣に座ってください。", fu: "私=わたし 隣=となり 座=すわ", tags: ["tonari"], v: "suwaru", n: [] },
  { en: "The cafe is next to the bookstore.", ja: "kafe wa hon'ya no tonari ni arimasu", jp: "カフェは本屋の隣にあります。", fu: "本屋=ほんや 隣=となり", tags: ["tonari"], v: "aru", n: ["kafe","hon'ya"] },
  { en: "I live next to the supermarket.", ja: "suupaa no tonari ni sunde imasu", jp: "スーパーの隣に住んでいます。", fu: "隣=となり 住=す", tags: ["tonari"], v: "sumu", n: ["suupaa"] },
  // aida
  { en: "The post office is between the bank and the hotel.", ja: "yuubinkyoku wa ginkou to hoteru no aida ni arimasu", jp: "郵便局は銀行とホテルの間にあります。", fu: "郵便局=ゆうびんきょく 銀行=ぎんこう 間=あいだ", tags: ["aida", "to"], v: "aru", n: ["yuubinkyoku","ginkou","hoteru"] },
  { en: "The cat is between the chair and the desk.", ja: "neko {wa|ga} isu to tsukue no aida ni imasu", jp: "猫はいすと机の間にいます。", fu: "猫=ねこ 机=つくえ 間=あいだ", tags: ["aida", "to"], v: "iru", n: ["neko","isu","tsukue"] },
  { en: "I am sitting between my mother and my father.", ja: "{haha|okaasan} to {chichi|otousan} no aida ni suwatte imasu", jp: "母と父の間に座っています。", fu: "母=はは 父=ちち 間=あいだ 座=すわ", tags: ["aida", "to"], v: "suwaru", n: ["haha","chichi"] },
  { en: "The park is between the school and the library.", ja: "kouen wa gakkou to toshokan no aida ni arimasu", jp: "公園は学校と図書館の間にあります。", fu: "公園=こうえん 学校=がっこう 図書館=としょかん 間=あいだ", tags: ["aida", "to"], v: "aru", n: ["kouen","gakkou","toshokan"] },
  // mukou
  { en: "There is a temple on the other side of the park.", ja: "kouen no mukou ni otera ga arimasu", jp: "公園の向こうにお寺があります。", fu: "公園=こうえん 向=む 寺=てら", tags: ["mukou"], v: "aru", n: ["kouen","otera"],
    note: "X no mukou = beyond X / on the other side of X." },
  { en: "The supermarket is on the other side of the bank.", ja: "suupaa wa ginkou no mukou ni arimasu", jp: "スーパーは銀行の向こうにあります。", fu: "銀行=ぎんこう 向=む", tags: ["mukou"], v: "aru", n: ["suupaa","ginkou"] },
  { en: "My friend lives across the sea.", ja: "tomodachi wa umi no mukou ni sunde imasu", jp: "友達は海の向こうに住んでいます。", fu: "友達=ともだち 海=うみ 向=む 住=す", tags: ["mukou"], v: "sumu", n: ["tomodachi","umi"] },
  { en: "There is a hotel over there.", ja: "mukou ni hoteru ga arimasu", jp: "向こうにホテルがあります。", fu: "向=む", tags: ["mukou"], v: "aru", n: ["hoteru"] },

  // ---- time expressions ----------------------------------------------------
  { en: "I take a shower before I go to bed.", ja: "neru mae ni shawaa o abimasu", jp: "寝る前にシャワーを浴びます。", fu: "寝=ね 前=まえ 浴=あ", tags: ["maeni"], v: ["neru","abiru"], n: ["shawaa"],
    note: "Dictionary form + mae ni, even when the sentence is past." },
  { en: "I read the textbook before class.", ja: "kurasu no mae ni kyoukasho o yomimasu", jp: "クラスの前に教科書を読みます。", fu: "前=まえ 教科書=きょうかしょ 読=よ", tags: ["maeni", "no"], v: "yomu", n: ["kurasu","kyoukasho"],
    note: "Noun + no mae ni." },
  { en: "Before going to Japan, I study Japanese.", ja: "nihon {ni|e} iku mae ni nihongo o benkyou shimasu", jp: "日本に行く前に日本語を勉強します。", fu: "日本=にほん 行=い 前=まえ 日本語=にほんご 勉強=べんきょう", tags: ["maeni"], v: ["benkyou suru","iku"], n: ["nihon","nihongo"] },
  { en: "After class, I go to the library.", ja: "kurasu no ato de toshokan {ni|e} ikimasu", jp: "クラスの後で図書館に行きます。", fu: "後=あと 図書館=としょかん 行=い", tags: ["atode", "no"], v: "iku", n: ["kurasu","toshokan"] },
  { en: "After work, I drink sake with friends.", ja: "shigoto no ato de tomodachi to osake o nomimasu", jp: "仕事の後で友達とお酒を飲みます。", fu: "仕事=しごと 後=あと 友達=ともだち 酒=さけ 飲=の", tags: ["atode", "to"], v: "nomu", n: ["shigoto","tomodachi","osake"], gloss: { work: "shigoto" } },
  { en: "After eating dinner, I go out.", ja: "bangohan o tabeta ato de dekakemasu", jp: "晩ご飯を食べた後で出かけます。", fu: "晩=ばん 飯=はん 食=た 後=あと 出=で", tags: ["atode"], v: ["taberu","dekakeru"], n: ["bangohan"],
    note: "Past (ta) form + ato de." },
  { en: "Please return the book by Friday.", ja: "kin'youbi made ni hon o kaeshite kudasai", jp: "金曜日までに本を返してください。", fu: "金曜日=きんようび 本=ほん 返=かえ", tags: ["madeni"], v: "kaesu", n: ["hon"],
    note: "made = until (continuing), made ni = by (deadline)." },
  { en: "I will do my homework by tomorrow.", ja: "ashita made ni shukudai o shimasu", jp: "明日までに宿題をします。", fu: "明日=あした 宿題=しゅくだい", tags: ["madeni"], v: "suru", n: ["shukudai"] },
  { en: "Please come by three o'clock.", ja: "sanji made ni kite kudasai", jp: "三時までに来てください。", fu: "三時=さんじ 来=き", tags: ["madeni"], v: "kuru", n: [] },
  // more mae ni / ato de / made ni
  { en: "Before the test, I study.", ja: "tesuto no mae ni benkyou shimasu", jp: "テストの前に勉強します。", fu: "前=まえ 勉強=べんきょう", tags: ["maeni", "no"], v: "benkyou suru", n: ["tesuto"] },
  { en: "I clean my room before my friend comes.", ja: "tomodachi ga kuru mae ni heya o souji shimasu", jp: "友達が来る前に部屋を掃除します。", fu: "友達=ともだち 来=く 前=まえ 部屋=へや 掃除=そうじ", tags: ["maeni"], v: ["kuru","souji suru"], n: ["tomodachi","heya"] },
  { en: "Before going out, I turn off the air conditioner.", ja: "dekakeru mae ni eakon o keshimasu", jp: "出かける前にエアコンを消します。", fu: "出=で 前=まえ 消=け", tags: ["maeni"], v: ["dekakeru","kesu"], n: ["eakon"] },
  { en: "After the movie, let's eat dinner.", ja: "eiga no ato de bangohan o tabemashou", jp: "映画の後で晩ご飯を食べましょう。", fu: "映画=えいが 後=あと 晩=ばん 飯=はん 食=た", tags: ["atode", "no"], v: "taberu", n: ["eiga","bangohan"] },
  { en: "After doing my homework, I watch TV.", ja: "shukudai o shita ato de terebi o mimasu", jp: "宿題をした後でテレビを見ます。", fu: "宿題=しゅくだい 後=あと 見=み", tags: ["atode"], v: ["suru","miru"], n: ["shukudai","terebi"] },
  { en: "After swimming, I took a shower.", ja: "oyoida ato de shawaa o abimashita", jp: "泳いだ後でシャワーを浴びました。", fu: "泳=およ 後=あと 浴=あ", tags: ["atode"], v: ["oyogu","abiru"], n: ["shawaa"],
    note: "oyogu → oyoida (past)." },
  { en: "I will return home by ten o'clock.", ja: "juuji made ni uchi {ni|e} kaerimasu", jp: "十時までに家に帰ります。", fu: "十時=じゅうじ 家=うち 帰=かえ", tags: ["madeni"], v: "kaeru", n: ["uchi"] },
  { en: "Please write the paper by Monday.", ja: "getsuyoubi made ni repooto o kaite kudasai", jp: "月曜日までにレポートを書いてください。", fu: "月曜日=げつようび 書=か", tags: ["madeni"], v: "kaku", n: ["repooto"] },
  { en: "I will buy souvenirs by Saturday.", ja: "doyoubi made ni omiyage o kaimasu", jp: "土曜日までにお土産を買います。", fu: "土曜日=どようび 土産=みやげ 買=か", tags: ["madeni"], v: "kau", n: ["omiyage"] },
];
