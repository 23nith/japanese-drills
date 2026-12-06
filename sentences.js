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
    suwaru: "to sit", tsukau: "to use", hairu: "to enter", yasumu: "to be absent",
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
    gakusei: "student", isha: "doctor", neko: "cat", inu: "dog",
  },
  "Things": {
    hon: "book", nooto: "notebook", kyoukasho: "textbook", shinbun: "newspaper",
    zasshi: "magazine", kasa: "umbrella", saifu: "wallet", kaban: "bag",
    booshi: "hat", tiishatsu: "T-shirt", pasokon: "computer", terebi: "TV",
    isu: "chair", tsukue: "desk", mado: "window", eakon: "air conditioner",
    hashi: "chopsticks", shashin: "photo", hana: "flower", ofuro: "bath",
    shawaa: "shower", denwa: "telephone",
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
    kurasu: "class", shigoto: "work", shukudai: "homework", namae: "name",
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
  "turned off": "kesu", "watch": "miru", "cleaned": "souji suru", "wash": "arau",
  "be absent": "yasumu", "do": "suru", "didn't eat": "taberu",
};

const SENTENCES = [
  // ---- ni ------------------------------------------------------------------
  { en: "I go to school every day.", ja: "mainichi gakkou {ni|e} ikimasu", tags: ["ni", "e"], v: "iku", n: ["gakkou"] },
  { en: "I get up at seven o'clock.", ja: "{shichiji|nanaji} ni okimasu", tags: ["ni"], v: "okiru", n: [],
    note: "Clock times take ni. Time words like mainichi, ashita, kyou do not." },
  { en: "I go to bed at eleven o'clock.", ja: "juuichiji ni nemasu", tags: ["ni"], v: "neru", n: [] },
  { en: "I will meet a friend on Saturday.", ja: "doyoubi ni tomodachi ni aimasu", tags: ["ni"], v: "au", n: ["tomodachi"],
    note: "au takes ni for the person you meet." },
  { en: "My mother lives in Japan.", ja: "{haha|okaasan} wa nihon ni sunde imasu", tags: ["ni"], v: "sumu", n: ["haha","nihon"],
    note: "sumu uses ni, usually as sunde imasu." },
  { en: "I will call my older sister tonight.", ja: "konban {ane|oneesan} ni denwa shimasu", tags: ["ni"], v: "denwa suru", n: ["ane"] },
  { en: "I got on the bus.", ja: "basu ni norimashita", tags: ["ni"], v: "noru", n: ["basu"],
    note: "noru (get on) takes ni; oriru (get off) takes o." },
  { en: "Please sit on the chair.", ja: "isu ni suwatte kudasai", tags: ["ni"], v: "suwaru", n: ["isu"] },
  { en: "I entered the library.", ja: "toshokan ni hairimashita", tags: ["ni"], v: "hairu", n: ["toshokan"] },
  { en: "I take a bath every night.", ja: "maiban ofuro ni hairimasu", tags: ["ni"], v: "hairu", n: ["ofuro"] },
  { en: "The teacher teaches English to the students.", ja: "sensei wa gakusei ni {eego|eigo} o oshiemasu", tags: ["ni", "o"], v: "oshieru", n: ["sensei","gakusei","eego"] },
  { en: "I borrowed a book from my friend.", ja: "tomodachi {ni|kara} hon o karimashita", tags: ["ni", "kara", "o"], v: "kariru", n: ["tomodachi","hon"],
    note: "With kariru, the lender can take ni or kara." },
  { en: "There is a cat in the park.", ja: "kouen ni neko ga imasu", tags: ["ni"], v: "iru", n: ["kouen","neko"],
    note: "Living things use imasu; objects use arimasu." },
  { en: "There is a bank in this town.", ja: "kono machi ni ginkou ga arimasu", tags: ["ni"], v: "aru", n: ["machi","ginkou"] },
  { en: "I returned the book to my friend.", ja: "tomodachi ni hon o kaeshimashita", tags: ["ni", "o"], v: "kaesu", n: ["tomodachi","hon"] },

  // ---- e -------------------------------------------------------------------
  { en: "I will go to Japan next year.", ja: "rainen nihon {e|ni} ikimasu", tags: ["e"], v: "iku", n: ["nihon"] },
  { en: "My friend came to my house.", ja: "tomodachi ga {uchi|ie} {e|ni} kimashita", tags: ["e"], v: "kuru", n: ["tomodachi","uchi"] },
  { en: "I go home at six o'clock.", ja: "rokuji ni uchi {e|ni} kaerimasu", tags: ["e", "ni"], v: "kaeru", n: ["uchi"] },
  { en: "Let's go to the cafe.", ja: "kafe {e|ni} ikimashou", tags: ["e"], v: "iku", n: ["kafe"] },
  { en: "I will go to Korea next month.", ja: "raigetsu kankoku {e|ni} ikimasu", tags: ["e"], v: "iku", n: ["kankoku"] },

  // ---- de ------------------------------------------------------------------
  { en: "I study at the library.", ja: "toshokan de benkyou shimasu", tags: ["de"], v: "benkyou suru", n: ["toshokan"],
    note: "de marks where an action happens; ni marks where something exists." },
  { en: "I eat lunch at the cafeteria.", ja: "shokudou de hirugohan o tabemasu", tags: ["de", "o"], v: "taberu", n: ["shokudou","hirugohan"] },
  { en: "I go to school by bicycle.", ja: "jitensha de gakkou {e|ni} ikimasu", tags: ["de", "e"], v: "iku", n: ["jitensha","gakkou"] },
  { en: "I go to the company by train.", ja: "densha de kaisha {ni|e} ikimasu", tags: ["de"], v: "iku", n: ["densha","kaisha"] },
  { en: "I eat with chopsticks.", ja: "hashi de tabemasu", tags: ["de"], v: "taberu", n: ["hashi"] },
  { en: "I spoke in Japanese.", ja: "nihongo de hanashimashita", tags: ["de"], v: "hanasu", n: ["nihongo"] },
  { en: "I bought a T-shirt at the department store.", ja: "depaato de tiishatsu o kaimashita", tags: ["de", "o"], v: "kau", n: ["depaato","tiishatsu"] },
  { en: "I took pictures at the temple.", ja: "otera de shashin o torimashita", tags: ["de", "o"], v: "toru", n: ["otera","shashin"] },
  { en: "In summer, I swim in the sea.", ja: "natsu {wa|ni} umi de oyogimasu", tags: ["de"], v: "oyogu", n: ["umi"] },
  { en: "My father works at a hospital.", ja: "{chichi|otousan} wa byouin de hataraite imasu", tags: ["de"], v: "hataraku", n: ["chichi","byouin"] },
  { en: "I watched a movie on TV.", ja: "terebi de eiga o mimashita", tags: ["de", "o"], v: "miru", n: ["terebi","eiga"] },
  { en: "I sing at karaoke with friends.", ja: "tomodachi to karaoke de uta o utaimasu", tags: ["de", "to", "o"], v: "utau", n: ["tomodachi","karaoke","uta"] },

  // ---- kara ----------------------------------------------------------------
  { en: "I came from Canada.", ja: "kanada kara kimashita", tags: ["kara"], v: "kuru", n: ["kanada"] },
  { en: "I came from the library.", ja: "toshokan kara kimashita", tags: ["kara"], v: "kuru", n: ["toshokan"] },
  { en: "I will work from Monday.", ja: "getsuyoubi kara hatarakimasu", tags: ["kara"], v: "hataraku", n: [] },
  { en: "Class is from nine o'clock.", ja: "kurasu wa kuji kara desu", tags: ["kara"], v: "desu", n: ["kurasu"],
    note: "Nine o'clock is kuji, not kyuuji." },
  { en: "Because it is cold, I won't go out.", ja: "samui {desu kara|kara} dekakemasen", tags: ["kara"], v: "dekakeru", n: [],
    note: "kara after a reason means \"because\". The reason comes first." },
  { en: "Because I am busy, I won't watch TV.", ja: "isogashii {desu kara|kara} terebi o mimasen", tags: ["kara", "o"], v: "miru", n: ["terebi"] },

  // ---- made ----------------------------------------------------------------
  { en: "I study until ten o'clock.", ja: "juuji made benkyou shimasu", tags: ["made"], v: "benkyou suru", n: [] },
  { en: "I will wait until tomorrow.", ja: "ashita made machimasu", tags: ["made"], v: "matsu", n: [] },
  { en: "I work from Monday to Friday.", ja: "getsuyoubi kara kin'youbi made hatarakimasu", tags: ["kara", "made"], v: "hataraku", n: [] },
  { en: "Class is from one o'clock to two-thirty.", ja: "kurasu wa ichiji kara nijihan made desu", tags: ["kara", "made"], v: "desu", n: ["kurasu"] },
  { en: "I went as far as the park by bicycle.", ja: ["jitensha de kouen made ikimashita", "kouen made jitensha de ikimashita"], tags: ["made", "de"], v: "iku", n: ["jitensha","kouen"] },

  // ---- no ------------------------------------------------------------------
  { en: "This is my book.", ja: "kore wa watashi no hon desu", tags: ["no"], v: "desu", n: ["hon"] },
  { en: "My friend's dog is cute.", ja: "tomodachi no inu wa kawaii desu", tags: ["no"], v: "desu", n: ["tomodachi","inu"] },
  { en: "Whose umbrella is that?", ja: "sore wa dare no kasa desu ka", tags: ["no"], v: "desu", n: ["kasa"] },
  { en: "I forgot my teacher's name.", ja: "sensei no namae o wasuremashita", tags: ["no", "o"], v: "wasureru", n: ["sensei","namae"] },
  { en: "I used my younger brother's computer.", ja: "otouto no pasokon o tsukaimashita", tags: ["no", "o"], v: "tsukau", n: ["otouto","pasokon"] },
  { en: "I read a Japanese newspaper.", ja: "nihongo no shinbun o yomimasu", tags: ["no", "o"], v: "yomu", n: ["nihongo","shinbun"],
    note: "A newspaper in Japanese = nihongo no shinbun." },

  // ---- to ------------------------------------------------------------------
  { en: "I watched a movie with a friend.", ja: "tomodachi to eiga o mimashita", tags: ["to", "o"], v: "miru", n: ["tomodachi","eiga"] },
  { en: "My older sister married a doctor.", ja: "{ane|oneesan} wa isha to kekkon shimashita", tags: ["to"], v: "kekkon suru", n: ["ane","isha"],
    note: "kekkon suru takes to." },
  { en: "I bought bread and fruit.", ja: "pan to kudamono o kaimashita", tags: ["to", "o"], v: "kau", n: ["pan","kudamono"],
    note: "to lists every item; ya gives examples from a longer list." },
  { en: "I talked with my mother on the phone.", ja: "{haha|okaasan} to denwa de hanashimashita", tags: ["to", "de"], v: "hanasu", n: ["haha","denwa"] },
  { en: "I play tennis with my younger brother.", ja: "otouto to tenisu o shimasu", tags: ["to", "o"], v: "suru", n: ["otouto","tenisu"] },

  // ---- ya ------------------------------------------------------------------
  { en: "I bought vegetables, meat and so on at the supermarket.", ja: "suupaa de yasai ya niku o kaimashita", tags: ["ya", "de"], v: "kau", n: ["suupaa","yasai","niku"] },
  { en: "There are books, notebooks and so on on the desk.", ja: "tsukue no ue ni hon ya nooto ga arimasu", tags: ["ya", "ue"], v: "aru", n: ["tsukue","hon","nooto"] },
  { en: "I like tennis, surfing and things like that.", ja: "tenisu ya saafin ga suki desu", tags: ["ya"], v: "desu", n: ["tenisu","saafin"], gloss: { "things like that": null } },
  { en: "I drank coffee, tea and so on at the cafe.", ja: "kafe de koohii ya ocha o nomimashita", tags: ["ya", "de"], v: "nomu", n: ["kafe","koohii","ocha"] },

  // ---- mo ------------------------------------------------------------------
  { en: "I also drink coffee.", ja: "koohii mo nomimasu", tags: ["mo"], v: "nomu", n: ["koohii"],
    note: "mo replaces o, wa and ga." },
  { en: "My younger sister is also a student.", ja: "imouto mo gakusei desu", tags: ["mo"], v: "desu", n: ["imouto","gakusei"] },
  { en: "I also read magazines.", ja: "zasshi mo yomimasu", tags: ["mo"], v: "yomu", n: ["zasshi"] },
  { en: "I went to the post office too.", ja: "yuubinkyoku {ni|e} mo ikimashita", tags: ["mo"], v: "iku", n: ["yuubinkyoku"],
    note: "mo goes after ni / e / de, it does not replace them." },
  { en: "I didn't eat anything.", ja: "nanimo tabemasen deshita", tags: ["mo"], v: "taberu", n: [] },
  { en: "I also study at the cafe.", ja: "kafe de mo benkyou shimasu", tags: ["mo", "de"], v: "benkyou suru", n: ["kafe"] },

  // ---- o -------------------------------------------------------------------
  { en: "I drink green tea every day.", ja: "mainichi ocha o nomimasu", tags: ["o"], v: "nomu", n: ["ocha"] },
  { en: "I listen to music.", ja: "ongaku o kikimasu", tags: ["o"], v: "kiku", n: ["ongaku"] },
  { en: "I will wait for my friend.", ja: "tomodachi o machimasu", tags: ["o"], v: "matsu", n: ["tomodachi"] },
  { en: "I got off the bus.", ja: "basu o orimashita", tags: ["o"], v: "oriru", n: ["basu"] },
  { en: "Please open the window.", ja: "mado o akete kudasai", tags: ["o"], v: "akeru", n: ["mado"] },
  { en: "I turned off the air conditioner.", ja: "eakon o keshimashita", tags: ["o"], v: "kesu", n: ["eakon"] },
  { en: "I cleaned my room.", ja: "heya o souji shimashita", tags: ["o"], v: "souji suru", n: ["heya"] },
  { en: "I wash the car on Sundays.", ja: "nichiyoubi ni kuruma o araimasu", tags: ["o", "ni"], v: "arau", n: ["kuruma"] },
  { en: "I will be absent from school tomorrow.", ja: "ashita gakkou o yasumimasu", tags: ["o"], v: "yasumu", n: ["gakkou"],
    note: "yasumu (be absent from) takes o." },
  { en: "I take a shower in the morning.", ja: "asa shawaa o abimasu", tags: ["o"], v: "abiru", n: ["shawaa"] },

  // ---- location words ------------------------------------------------------
  { en: "The cat is under the desk.", ja: "neko {wa|ga} tsukue no shita ni imasu", tags: ["shita", "no", "ni"], v: "iru", n: ["neko","tsukue"],
    note: "Pattern: thing wa  place no  location-word ni  arimasu / imasu." },
  { en: "The bank is next to the post office.", ja: "ginkou wa yuubinkyoku no tonari ni arimasu", tags: ["tonari", "no"], v: "aru", n: ["ginkou","yuubinkyoku"] },
  { en: "The bookstore is between the cafe and the bank.", ja: "hon'ya wa kafe to ginkou no aida ni arimasu", tags: ["aida", "to"], v: "aru", n: ["hon'ya","kafe","ginkou"],
    note: "A to B no aida = between A and B." },
  { en: "The bus stop is in front of the school.", ja: "basu tei wa gakkou no mae ni arimasu", tags: ["mae"], v: "aru", n: ["basu tei","gakkou"] },
  { en: "There is a park behind the hospital.", ja: "byouin no ushiro ni kouen ga arimasu", tags: ["ushiro"], v: "aru", n: ["byouin","kouen"] },
  { en: "The wallet is in the bag.", ja: "saifu wa kaban no naka ni arimasu", tags: ["naka"], v: "aru", n: ["saifu","kaban"] },
  { en: "The hat is on the chair.", ja: "booshi wa isu no ue ni arimasu", tags: ["ue"], v: "aru", n: ["booshi","isu"] },
  { en: "The restroom is to the left of the cafeteria.", ja: "toire wa shokudou no hidari ni arimasu", tags: ["hidari"], v: "aru", n: ["toire","shokudou"] },
  { en: "The convenience store is to the right of the hotel.", ja: "konbini wa hoteru no migi ni arimasu", tags: ["migi"], v: "aru", n: ["konbini","hoteru"] },
  { en: "Is there a supermarket near here?", ja: "{kono|koko no} chikaku ni suupaa ga arimasu ka", tags: ["chikaku"], v: "aru", n: ["suupaa"] },
  { en: "I live near the university.", ja: "daigaku no chikaku ni sunde imasu", tags: ["chikaku"], v: "sumu", n: ["daigaku"] },
  { en: "The dog is playing outside.", ja: "inu wa soto de asonde imasu", tags: ["soto", "de"], v: "asobu", n: ["inu"] },
  { en: "Let's eat outside.", ja: "soto de tabemashou", tags: ["soto", "de"], v: "taberu", n: [] },
  { en: "The temple is over there.", ja: "otera wa mukou ni arimasu", tags: ["mukou"], v: "aru", n: ["otera"] },
  { en: "There is a flower in the window.", ja: "mado ni hana ga arimasu", tags: ["ni"], v: "aru", n: ["mado","hana"] },
  { en: "My younger sister is sitting next to my mother.", ja: "imouto wa {haha|okaasan} no tonari ni suwatte imasu", tags: ["tonari"], v: "suwaru", n: ["imouto","haha"] },

  // ---- time expressions ----------------------------------------------------
  { en: "I take a shower before I go to bed.", ja: "neru mae ni shawaa o abimasu", tags: ["maeni"], v: ["neru","abiru"], n: ["shawaa"],
    note: "Dictionary form + mae ni, even when the sentence is past." },
  { en: "I read the textbook before class.", ja: "kurasu no mae ni kyoukasho o yomimasu", tags: ["maeni", "no"], v: "yomu", n: ["kurasu","kyoukasho"],
    note: "Noun + no mae ni." },
  { en: "Before going to Japan, I study Japanese.", ja: "nihon {ni|e} iku mae ni nihongo o benkyou shimasu", tags: ["maeni"], v: ["benkyou suru","iku"], n: ["nihon","nihongo"] },
  { en: "After class, I go to the library.", ja: "kurasu no ato de toshokan {ni|e} ikimasu", tags: ["atode", "no"], v: "iku", n: ["kurasu","toshokan"] },
  { en: "After work, I drink sake with friends.", ja: "shigoto no ato de tomodachi to osake o nomimasu", tags: ["atode", "to"], v: "nomu", n: ["shigoto","tomodachi","osake"], gloss: { work: "shigoto" } },
  { en: "After eating dinner, I go out.", ja: "bangohan o tabeta ato de dekakemasu", tags: ["atode"], v: ["taberu","dekakeru"], n: ["bangohan"],
    note: "Past (ta) form + ato de." },
  { en: "Please return the book by Friday.", ja: "kin'youbi made ni hon o kaeshite kudasai", tags: ["madeni"], v: "kaesu", n: ["hon"],
    note: "made = until (continuing), made ni = by (deadline)." },
  { en: "I will do my homework by tomorrow.", ja: "ashita made ni shukudai o shimasu", tags: ["madeni"], v: "suru", n: ["shukudai"] },
  { en: "Please come by three o'clock.", ja: "sanji made ni kite kudasai", tags: ["madeni"], v: "kuru", n: [] },
];
