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
//   note – optional tip shown after answering
//
// A leading "watashi wa" / "boku wa" is always accepted, so it is left out.
// ============================================================================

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

const SENTENCES = [
  // ---- ni ------------------------------------------------------------------
  { en: "I go to school every day.", ja: "mainichi gakkou {ni|e} ikimasu", tags: ["ni", "e"] },
  { en: "I get up at seven o'clock.", ja: "{shichiji|nanaji} ni okimasu", tags: ["ni"],
    note: "Clock times take ni. Time words like mainichi, ashita, kyou do not." },
  { en: "I go to bed at eleven o'clock.", ja: "juuichiji ni nemasu", tags: ["ni"] },
  { en: "I will meet a friend on Saturday.", ja: "doyoubi ni tomodachi ni aimasu", tags: ["ni"],
    note: "au takes ni for the person you meet." },
  { en: "My mother lives in Japan.", ja: "{haha|okaasan} wa nihon ni sunde imasu", tags: ["ni"],
    note: "sumu uses ni, usually as sunde imasu." },
  { en: "I will call my older sister tonight.", ja: "konban {ane|oneesan} ni denwa shimasu", tags: ["ni"] },
  { en: "I got on the bus.", ja: "basu ni norimashita", tags: ["ni"],
    note: "noru (get on) takes ni; oriru (get off) takes o." },
  { en: "Please sit on the chair.", ja: "isu ni suwatte kudasai", tags: ["ni"] },
  { en: "I entered the library.", ja: "toshokan ni hairimashita", tags: ["ni"] },
  { en: "I take a bath every night.", ja: "maiban ofuro ni hairimasu", tags: ["ni"] },
  { en: "The teacher teaches English to the students.", ja: "sensei wa gakusei ni {eego|eigo} o oshiemasu", tags: ["ni", "o"] },
  { en: "I borrowed a book from my friend.", ja: "tomodachi {ni|kara} hon o karimashita", tags: ["ni", "kara", "o"],
    note: "With kariru, the lender can take ni or kara." },
  { en: "There is a cat in the park.", ja: "kouen ni neko ga imasu", tags: ["ni"],
    note: "Living things use imasu; objects use arimasu." },
  { en: "There is a bank in this town.", ja: "kono machi ni ginkou ga arimasu", tags: ["ni"] },
  { en: "I returned the book to my friend.", ja: "tomodachi ni hon o kaeshimashita", tags: ["ni", "o"] },

  // ---- e -------------------------------------------------------------------
  { en: "I will go to Japan next year.", ja: "rainen nihon {e|ni} ikimasu", tags: ["e"] },
  { en: "My friend came to my house.", ja: "tomodachi ga {uchi|ie} {e|ni} kimashita", tags: ["e"] },
  { en: "I go home at six o'clock.", ja: "rokuji ni uchi {e|ni} kaerimasu", tags: ["e", "ni"] },
  { en: "Let's go to the cafe.", ja: "kafe {e|ni} ikimashou", tags: ["e"] },
  { en: "I will go to Korea next month.", ja: "raigetsu kankoku {e|ni} ikimasu", tags: ["e"] },

  // ---- de ------------------------------------------------------------------
  { en: "I study at the library.", ja: "toshokan de benkyou shimasu", tags: ["de"],
    note: "de marks where an action happens; ni marks where something exists." },
  { en: "I eat lunch at the cafeteria.", ja: "shokudou de hirugohan o tabemasu", tags: ["de", "o"] },
  { en: "I go to school by bicycle.", ja: "jitensha de gakkou {e|ni} ikimasu", tags: ["de", "e"] },
  { en: "I go to the company by train.", ja: "densha de kaisha {ni|e} ikimasu", tags: ["de"] },
  { en: "I eat with chopsticks.", ja: "hashi de tabemasu", tags: ["de"] },
  { en: "I spoke in Japanese.", ja: "nihongo de hanashimashita", tags: ["de"] },
  { en: "I bought a T-shirt at the department store.", ja: "depaato de tiishatsu o kaimashita", tags: ["de", "o"] },
  { en: "I took pictures at the temple.", ja: "otera de shashin o torimashita", tags: ["de", "o"] },
  { en: "In summer, I swim in the sea.", ja: "natsu {wa|ni} umi de oyogimasu", tags: ["de"] },
  { en: "My father works at a hospital.", ja: "{chichi|otousan} wa byouin de hataraite imasu", tags: ["de"] },
  { en: "I watched a movie on TV.", ja: "terebi de eiga o mimashita", tags: ["de", "o"] },
  { en: "I sing at karaoke with friends.", ja: "tomodachi to karaoke de uta o utaimasu", tags: ["de", "to", "o"] },

  // ---- kara ----------------------------------------------------------------
  { en: "I came from Canada.", ja: "kanada kara kimashita", tags: ["kara"] },
  { en: "I came from the library.", ja: "toshokan kara kimashita", tags: ["kara"] },
  { en: "I will work from Monday.", ja: "getsuyoubi kara hatarakimasu", tags: ["kara"] },
  { en: "Class is from nine o'clock.", ja: "kurasu wa kuji kara desu", tags: ["kara"],
    note: "Nine o'clock is kuji, not kyuuji." },
  { en: "Because it is cold, I won't go out.", ja: "samui {desu kara|kara} dekakemasen", tags: ["kara"],
    note: "kara after a reason means \"because\". The reason comes first." },
  { en: "Because I am busy, I won't watch TV.", ja: "isogashii {desu kara|kara} terebi o mimasen", tags: ["kara", "o"] },

  // ---- made ----------------------------------------------------------------
  { en: "I study until ten o'clock.", ja: "juuji made benkyou shimasu", tags: ["made"] },
  { en: "I will wait until tomorrow.", ja: "ashita made machimasu", tags: ["made"] },
  { en: "I work from Monday to Friday.", ja: "getsuyoubi kara kin'youbi made hatarakimasu", tags: ["kara", "made"] },
  { en: "Class is from one o'clock to two-thirty.", ja: "kurasu wa ichiji kara nijihan made desu", tags: ["kara", "made"] },
  { en: "I went as far as the park by bicycle.", ja: ["jitensha de kouen made ikimashita", "kouen made jitensha de ikimashita"], tags: ["made", "de"] },

  // ---- no ------------------------------------------------------------------
  { en: "This is my book.", ja: "kore wa watashi no hon desu", tags: ["no"] },
  { en: "My friend's dog is cute.", ja: "tomodachi no inu wa kawaii desu", tags: ["no"] },
  { en: "Whose umbrella is that?", ja: "sore wa dare no kasa desu ka", tags: ["no"] },
  { en: "I forgot my teacher's name.", ja: "sensei no namae o wasuremashita", tags: ["no", "o"] },
  { en: "I used my younger brother's computer.", ja: "otouto no pasokon o tsukaimashita", tags: ["no", "o"] },
  { en: "I read a Japanese newspaper.", ja: "nihongo no shinbun o yomimasu", tags: ["no", "o"],
    note: "A newspaper in Japanese = nihongo no shinbun." },

  // ---- to ------------------------------------------------------------------
  { en: "I watched a movie with a friend.", ja: "tomodachi to eiga o mimashita", tags: ["to", "o"] },
  { en: "My older sister married a doctor.", ja: "{ane|oneesan} wa isha to kekkon shimashita", tags: ["to"],
    note: "kekkon suru takes to." },
  { en: "I bought bread and fruit.", ja: "pan to kudamono o kaimashita", tags: ["to", "o"],
    note: "to lists every item; ya gives examples from a longer list." },
  { en: "I talked with my mother on the phone.", ja: "{haha|okaasan} to denwa de hanashimashita", tags: ["to", "de"] },
  { en: "I play tennis with my younger brother.", ja: "otouto to tenisu o shimasu", tags: ["to", "o"] },

  // ---- ya ------------------------------------------------------------------
  { en: "I bought vegetables, meat and so on at the supermarket.", ja: "suupaa de yasai ya niku o kaimashita", tags: ["ya", "de"] },
  { en: "There are books, notebooks and so on on the desk.", ja: "tsukue no ue ni hon ya nooto ga arimasu", tags: ["ya", "ue"] },
  { en: "I like tennis, surfing and things like that.", ja: "tenisu ya saafin ga suki desu", tags: ["ya"] },
  { en: "I drank coffee, tea and so on at the cafe.", ja: "kafe de koohii ya ocha o nomimashita", tags: ["ya", "de"] },

  // ---- mo ------------------------------------------------------------------
  { en: "I also drink coffee.", ja: "koohii mo nomimasu", tags: ["mo"],
    note: "mo replaces o, wa and ga." },
  { en: "My younger sister is also a student.", ja: "imouto mo gakusei desu", tags: ["mo"] },
  { en: "I also read magazines.", ja: "zasshi mo yomimasu", tags: ["mo"] },
  { en: "I went to the post office too.", ja: "yuubinkyoku {ni|e} mo ikimashita", tags: ["mo"],
    note: "mo goes after ni / e / de, it does not replace them." },
  { en: "I didn't eat anything.", ja: "nanimo tabemasen deshita", tags: ["mo"] },
  { en: "I also study at the cafe.", ja: "kafe de mo benkyou shimasu", tags: ["mo", "de"] },

  // ---- o -------------------------------------------------------------------
  { en: "I drink green tea every day.", ja: "mainichi ocha o nomimasu", tags: ["o"] },
  { en: "I listen to music.", ja: "ongaku o kikimasu", tags: ["o"] },
  { en: "I will wait for my friend.", ja: "tomodachi o machimasu", tags: ["o"] },
  { en: "I got off the bus.", ja: "basu o orimashita", tags: ["o"] },
  { en: "Please open the window.", ja: "mado o akete kudasai", tags: ["o"] },
  { en: "I turned off the air conditioner.", ja: "eakon o keshimashita", tags: ["o"] },
  { en: "I cleaned my room.", ja: "heya o souji shimashita", tags: ["o"] },
  { en: "I wash the car on Sundays.", ja: "nichiyoubi ni kuruma o araimasu", tags: ["o", "ni"] },
  { en: "I will be absent from school tomorrow.", ja: "ashita gakkou o yasumimasu", tags: ["o"],
    note: "yasumu (be absent from) takes o." },
  { en: "I take a shower in the morning.", ja: "asa shawaa o abimasu", tags: ["o"] },

  // ---- location words ------------------------------------------------------
  { en: "The cat is under the desk.", ja: "neko {wa|ga} tsukue no shita ni imasu", tags: ["shita", "no", "ni"],
    note: "Pattern: thing wa  place no  location-word ni  arimasu / imasu." },
  { en: "The bank is next to the post office.", ja: "ginkou wa yuubinkyoku no tonari ni arimasu", tags: ["tonari", "no"] },
  { en: "The bookstore is between the cafe and the bank.", ja: "hon'ya wa kafe to ginkou no aida ni arimasu", tags: ["aida", "to"],
    note: "A to B no aida = between A and B." },
  { en: "The bus stop is in front of the school.", ja: "basu tei wa gakkou no mae ni arimasu", tags: ["mae"] },
  { en: "There is a park behind the hospital.", ja: "byouin no ushiro ni kouen ga arimasu", tags: ["ushiro"] },
  { en: "The wallet is in the bag.", ja: "saifu wa kaban no naka ni arimasu", tags: ["naka"] },
  { en: "The hat is on the chair.", ja: "booshi wa isu no ue ni arimasu", tags: ["ue"] },
  { en: "The restroom is to the left of the cafeteria.", ja: "toire wa shokudou no hidari ni arimasu", tags: ["hidari"] },
  { en: "The convenience store is to the right of the hotel.", ja: "konbini wa hoteru no migi ni arimasu", tags: ["migi"] },
  { en: "Is there a supermarket near here?", ja: "{kono|koko no} chikaku ni suupaa ga arimasu ka", tags: ["chikaku"] },
  { en: "I live near the university.", ja: "daigaku no chikaku ni sunde imasu", tags: ["chikaku"] },
  { en: "The dog is playing outside.", ja: "inu wa soto de asonde imasu", tags: ["soto", "de"] },
  { en: "Let's eat outside.", ja: "soto de tabemashou", tags: ["soto", "de"] },
  { en: "The temple is over there.", ja: "otera wa mukou ni arimasu", tags: ["mukou"] },
  { en: "There is a flower in the window.", ja: "mado ni hana ga arimasu", tags: ["ni"] },
  { en: "My younger sister is sitting next to my mother.", ja: "imouto wa {haha|okaasan} no tonari ni suwatte imasu", tags: ["tonari"] },

  // ---- time expressions ----------------------------------------------------
  { en: "I take a shower before I go to bed.", ja: "neru mae ni shawaa o abimasu", tags: ["maeni"],
    note: "Dictionary form + mae ni, even when the sentence is past." },
  { en: "I read the textbook before class.", ja: "kurasu no mae ni kyoukasho o yomimasu", tags: ["maeni", "no"],
    note: "Noun + no mae ni." },
  { en: "Before going to Japan, I study Japanese.", ja: "nihon {ni|e} iku mae ni nihongo o benkyou shimasu", tags: ["maeni"] },
  { en: "After class, I go to the library.", ja: "kurasu no ato de toshokan {ni|e} ikimasu", tags: ["atode", "no"] },
  { en: "After work, I drink sake with friends.", ja: "shigoto no ato de tomodachi to osake o nomimasu", tags: ["atode", "to"] },
  { en: "After eating dinner, I go out.", ja: "bangohan o tabeta ato de dekakemasu", tags: ["atode"],
    note: "Past (ta) form + ato de." },
  { en: "Please return the book by Friday.", ja: "kin'youbi made ni hon o kaeshite kudasai", tags: ["madeni"],
    note: "made = until (continuing), made ni = by (deadline)." },
  { en: "I will do my homework by tomorrow.", ja: "ashita made ni shukudai o shimasu", tags: ["madeni"] },
  { en: "Please come by three o'clock.", ja: "sanji made ni kite kudasai", tags: ["madeni"] },
];
