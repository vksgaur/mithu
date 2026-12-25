/* All learning content. To add a word: copy a row -> it("picture","English","हिन्दी") */
const it = (e, en, hi, x = {}) => ({ e, en, hi, ...x });

const LETTERS = [
  ["Apple","🍎"], ["Ball","⚽"], ["Cat","🐱"], ["Dog","🐶"], ["Elephant","🐘"], ["Fish","🐟"], ["Goat","🐐"], ["Hen","🐔"], ["Ice cream","🍦"],
  ["Jug","svg:jug"], ["Kite","🪁"], ["Lion","🦁"], ["Monkey","🐵"], ["Nose","👃"], ["Orange","🍊"], ["Parrot","🦜"], ["Queen","👸"], ["Rabbit","🐰"],
  ["Sheep","🐑"], ["Tiger","🐯"], ["Umbrella","☂️"], ["Van","🚐"], ["Watch","⌚"], ["X-ray","🩻"], ["Yak","svg:yak"], ["Zebra","🦓"],
].map(([word, e]) => ({ id: word[0], glyph: word[0], small: word[0].toLowerCase(), word, e, kind: "en" }));

const hl = (glyph, word, e) => ({ id: glyph, glyph, word, e, kind: "hi" });
const SWAR = [
  hl("अ","अनार","svg:pomegranate"), hl("आ","आम","🥭"), hl("इ","इमली","svg:tamarind"), hl("ई","ईंट","🧱"),
  hl("उ","उल्लू","🦉"), hl("ऊ","ऊँट","🐪"), hl("ऋ","ऋषि","🧔"), hl("ए","एक","1️⃣"), hl("ऐ","ऐनक","👓"),
  hl("ओ","ओस","💧"), hl("औ","औरत","👩"), hl("अं","अंगूर","🍇"), hl("अः","",""),
];
const VYANJAN = [
  hl("क","कबूतर","🕊️"), hl("ख","खरगोश","🐰"), hl("ग","गाय","🐄"), hl("घ","घर","🏠"), hl("ङ","",""),
  hl("च","चम्मच","🥄"), hl("छ","छाता","☂️"), hl("ज","जहाज़","🚢"), hl("झ","झंडा","🚩"), hl("ञ","",""),
  hl("ट","टमाटर","🍅"), hl("ठ","ठेला","🛒"), hl("ड","डिब्बा","📦"), hl("ढ","ढोल","🥁"), hl("ण","",""),
  hl("त","तितली","🦋"), hl("थ","थैला","🛍️"), hl("द","दरवाज़ा","🚪"), hl("ध","धनुष","🏹"), hl("न","नाव","⛵"),
  hl("प","पतंग","🪁"), hl("फ","फूल","🌸"), hl("ब","बकरी","🐐"), hl("भ","भालू","🐻"), hl("म","मछली","🐟"),
  hl("य","योग","🧘"), hl("र","रेल","🚂"), hl("ल","लोमड़ी","🦊"), hl("व","वन","🌳"),
  hl("श","शेर","🦁"), hl("ष","षट्कोण","svg:hexagon"), hl("स","सेब","🍎"), hl("ह","हाथी","🐘"),
  hl("क्ष","क्षत्रिय","⚔️"), hl("त्र","त्रिशूल","🔱"), hl("ज्ञ","ज्ञानी","👨‍🏫"),
];

const NUM_EN = "One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen Twenty".split(" ");
const NUM_HI = "एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस".split(" ");
const COUNT_PICS = ["🍎","🐥","⭐","🚗","🌼","🐟","🍓","🎈","🐞","🍌"];
const NUMBERS = NUM_EN.map((en, i) => ({ id: String(i + 1), n: i + 1, glyph: String(i + 1), en, hi: NUM_HI[i], e: COUNT_PICS[i % 10], kind: "num" }));

const col = (hex, en, hi, things) => ({ id: en, hex, en, hi, things, kind: "color" });
const COLORS = [
  col("#e8262d","Red","लाल","🍎🍓🌹"), col("#ffd21f","Yellow","पीला","🍌🌻🐥"), col("#1f6fe5","Blue","नीला","🐳👖🫐"),
  col("#25a244","Green","हरा","🍃🐸🥒"), col("#ff8a1f","Orange","नारंगी","🍊🥕🦊"), col("#ff7eb6","Pink","गुलाबी","🌸🐷🎀"),
  col("#8b3fd9","Purple","बैंगनी","🍇🍆☂️"), col("#8a5230","Brown","भूरा","🐻🍫🪵"), col("#26222e","Black","काला","🕷️🎩🐈‍⬛"), col("#ffffff","White","सफ़ेद","🥛🐑☁️"),
];

const withId = list => list.map(x => ({ id: x.en, kind: "pic", ...x }));
const TOPICS = [
  { id:"num", en:"Numbers", hi:"गिनती", icon:"🔢", glyph:"123", color:"#e5386d", items:NUMBERS, game:true,
    tip:"Touch and count real things together: stairs, rotis, spoons." },
  { id:"abc", en:"ABC", hi:"ए बी सी", glyph:"ABC", color:"#1f6fe5", items:LETTERS, game:true,
    tip:"Say the sound as well as the name: “B says b-b-ball”." },
  { id:"swar", en:"Hindi vowels", hi:"स्वर", glyph:"अआइ", color:"#c2410c", items:SWAR, game:true,
    tip:"Draw the letter with a finger in atta, sand or on her palm." },
  { id:"vyan", en:"Hindi letters", hi:"व्यंजन", glyph:"कखग", color:"#7c3aed", items:VYANJAN, game:true,
    tip:"Think of a family name or a food that starts with this sound." },
  { id:"col", en:"Colours", hi:"रंग", icon:"🎨", color:"#0e7f8c", items:COLORS, game:true,
    tip:"Ask: can you see this colour in the room?" },
  { id:"shp", en:"Shapes", hi:"आकार", icon:"svg:triangle", color:"#4338ca", game:true, items:withId([
    it("svg:circle","Circle","गोल"), it("svg:square","Square","वर्ग"), it("svg:triangle","Triangle","त्रिकोण"), it("svg:rectangle","Rectangle","आयत"),
    it("svg:star","Star","तारा"), it("svg:heart","Heart","दिल"), it("svg:oval","Oval","अंडाकार"), it("svg:diamond","Diamond","हीरा"), it("svg:crescent","Crescent","अर्धचंद्र") ]),
    tip:"Hunt for this shape at home: plates, windows, samosas." },
  { id:"fru", en:"Fruits", hi:"फल", icon:"🍎", color:"#c81e4a", game:true, items:withId([
    it("🍎","Apple","सेब"), it("🍌","Banana","केला"), it("🥭","Mango","आम"), it("🍊","Orange","संतरा"), it("🍇","Grapes","अंगूर"),
    it("🍉","Watermelon","तरबूज"), it("🍓","Strawberry","स्ट्रॉबेरी"), it("🍍","Pineapple","अनानास"), it("svg:pomegranate","Pomegranate","अनार"), it("svg:papaya","Papaya","पपीता"),
    it("svg:guava","Guava","अमरूद"), it("🍐","Pear","नाशपाती"), it("🥥","Coconut","नारियल"), it("🍒","Cherry","चेरी"), it("🍋","Lemon","नींबू"), it("🥝","Kiwi","कीवी"), it("🍑","Peach","आड़ू") ]),
    tip:"Ask: is it sweet or sour? What colour is it inside?" },
  { id:"veg", en:"Vegetables", hi:"सब्ज़ियाँ", icon:"🥕", color:"#2f7d32", game:true, items:withId([
    it("🥕","Carrot","गाजर"), it("🥔","Potato","आलू"), it("🍅","Tomato","टमाटर"), it("🧅","Onion","प्याज़"), it("🍆","Brinjal","बैंगन"),
    it("svg:okra","Lady finger","भिंडी"), it("svg:cauliflower","Cauliflower","फूलगोभी"), it("svg:pumpkin","Pumpkin","कद्दू"), it("🌽","Corn","भुट्टा"), it("🥒","Cucumber","खीरा"),
    it("🫑","Capsicum","शिमला मिर्च"), it("🌶️","Chilli","मिर्च"), it("🥦","Broccoli","ब्रोकली"), it("🧄","Garlic","लहसुन"), it("🍄","Mushroom","मशरूम"), it("🍠","Sweet potato","शकरकंद"), it("🥬","Leafy greens","हरी पत्तेदार सब्ज़ी") ]),
    tip:"Let her wash or sort the real vegetables with you." },
  { id:"pet", en:"Pets & farm", hi:"पालतू जानवर", icon:"🐶", color:"#b45309", game:true, items:withId([
    it("🐶","Dog","कुत्ता",{s:"Woof! Woof!"}), it("🐱","Cat","बिल्ली",{s:"Meow! Meow!"}), it("🐄","Cow","गाय",{s:"Moo! Moo!"}), it("🐐","Goat","बकरी",{s:"Meh! Meh!"}),
    it("🐎","Horse","घोड़ा",{s:"Neigh! Neigh!"}), it("🐑","Sheep","भेड़",{s:"Baa! Baa!"}), it("🐰","Rabbit","खरगोश"), it("🐃","Buffalo","भैंस"), it("🫏","Donkey","गधा",{s:"Hee haw! Hee haw!"}),
    it("🐷","Pig","सूअर",{s:"Oink! Oink!"}), it("🐹","Hamster","हैम्स्टर",{s:"Squeak! Squeak!"}), it("🐢","Turtle","कछुआ"), it("🐠","Fish","मछली") ]),
    tip:"Make the animal's sound together, then walk like it." },
  { id:"wil", en:"Wild animals", hi:"जंगली जानवर", icon:"🦁", color:"#9a3412", game:true, items:withId([
    it("🦁","Lion","शेर",{s:"Roar!"}), it("🐯","Tiger","बाघ",{s:"Grrr! Roar!"}), it("🐘","Elephant","हाथी",{s:"Toot! Toot!"}), it("🐒","Monkey","बंदर",{s:"Ooh ooh! Aah aah!"}), it("🐻","Bear","भालू",{s:"Growl!"}),
    it("🦒","Giraffe","जिराफ़"), it("🦓","Zebra","ज़ेबरा"), it("🦊","Fox","लोमड़ी"), it("🐺","Wolf","भेड़िया",{s:"Aa-ooo!"}), it("🦌","Deer","हिरण"), it("🐍","Snake","साँप",{s:"Hiss! Hiss!"}),
    it("🐊","Crocodile","मगरमच्छ"), it("🦏","Rhino","गैंडा"), it("🦛","Hippo","दरियाई घोड़ा"), it("🐪","Camel","ऊँट"), it("🐼","Panda","पांडा"), it("🐆","Leopard","तेंदुआ"), it("🦘","Kangaroo","कंगारू") ]),
    tip:"Ask: is it big or small? Fast or slow?" },
  { id:"bir", en:"Birds & insects", hi:"पक्षी और कीड़े", icon:"🦚", color:"#0f766e", game:true, items:withId([
    it("🦚","Peacock","मोर"), it("🦜","Parrot","तोता"), it("🐦","Bird","चिड़िया",{s:"Tweet! Tweet!"}), it("🐦‍⬛","Crow","कौआ",{s:"Caw! Caw!"}), it("🦉","Owl","उल्लू",{s:"Hoo! Hoo!"}), it("🦆","Duck","बत्तख",{s:"Quack! Quack!"}),
    it("🐔","Hen","मुर्गी",{s:"Cluck! Cluck!"}), it("🦅","Eagle","चील"), it("🦢","Swan","हंस"), it("🦋","Butterfly","तितली"), it("🐝","Bee","मधुमक्खी",{s:"Buzz! Buzz!"}), it("🐜","Ant","चींटी"), it("🐞","Ladybird","लेडीबर्ड"), it("🕷️","Spider","मकड़ी"), it("🐌","Snail","घोंघा") ]),
    tip:"Look out of the window: which birds can you spot?" },
  { id:"bod", en:"My body", hi:"मेरा शरीर", icon:"👀", color:"#be185d", game:true, items:withId([
    it("👀","Eyes","आँखें"), it("👂","Ear","कान"), it("👃","Nose","नाक"), it("👄","Mouth","मुँह"), it("🦷","Tooth","दाँत"), it("👅","Tongue","जीभ"), it("✋","Hand","हाथ"), it("👍","Thumb","अँगूठा"), it("💪","Arm","बाँह"), it("🦵","Leg","टाँग"), it("🦶","Foot","पैर") ]),
    tip:"Play “touch your nose, touch your ear” together." },
  { id:"fam", en:"Family", hi:"परिवार", icon:"👵", color:"#a21caf", game:true, items:withId([
    it("👩","Mother","माँ"), it("👨","Father","पापा"), it("👧","Sister","बहन"), it("👦","Brother","भाई"), it("👵","Grandmother","दादी और नानी"), it("👴","Grandfather","दादा और नाना"), it("👶","Baby","छोटा बच्चा") ]),
    tip:"Open the photo album and name everyone." },
  { id:"veh", en:"Vehicles", hi:"गाड़ियाँ", icon:"🚌", color:"#0369a1", game:true, items:withId([
    it("🚗","Car","कार",{s:"Beep! Beep!"}), it("🚌","Bus","बस"), it("🛺","Auto rickshaw","ऑटो रिक्शा"), it("🚲","Bicycle","साइकिल",{s:"Tring! Tring!"}), it("🛵","Scooter","स्कूटर"), it("🚂","Train","रेलगाड़ी",{s:"Choo! Choo!"}), it("✈️","Aeroplane","हवाई जहाज़"),
    it("🚁","Helicopter","हेलीकॉप्टर"), it("🚢","Ship","जहाज़"), it("🚚","Truck","ट्रक"), it("🚜","Tractor","ट्रैक्टर"), it("🚑","Ambulance","एम्बुलेंस",{s:"Nee naw! Nee naw!"}), it("🚒","Fire engine","दमकल"), it("🚀","Rocket","रॉकेट",{s:"Three, two, one, whoosh!"}) ]),
    tip:"Next time you go out, count the autos you see." },
  { id:"wea", en:"Weather & sky", hi:"मौसम", icon:"🌦️", color:"#2563a8", game:true, items:withId([
    it("☀️","Sun","सूरज"), it("🌙","Moon","चाँद"), it("⭐","Star","तारा"), it("☁️","Cloud","बादल"), it("🌧️","Rain","बारिश"), it("🌈","Rainbow","इंद्रधनुष"), it("⚡","Lightning","बिजली"), it("❄️","Snow","बर्फ़"), it("🌬️","Wind","हवा") ]),
    tip:"Ask every morning: what is the weather like today?" },
  { id:"fee", en:"Feelings", hi:"भावनाएँ", icon:"😊", color:"#a16207", game:true, items:withId([
    it("😊","Happy","खुश"), it("😢","Sad","दुखी"), it("😠","Angry","गुस्सा"), it("😨","Scared","डर"), it("😲","Surprised","हैरान"), it("😴","Sleepy","नींद"), it("🤒","Unwell","बीमार"), it("🥰","Loved","प्यार") ]),
    tip:"Make the face together. Ask: when do you feel like this?" },
  { id:"hab", en:"Good habits", hi:"अच्छी आदतें", icon:"🪥", color:"#15803d", game:true, items:withId([
    it("🪥","Brush your teeth","दाँत साफ़ करो"), it("🛁","Take a bath","नहाओ"), it("🧼","Wash your hands","हाथ धोओ"), it("🥗","Eat healthy food","अच्छा खाना खाओ"), it("💧","Drink water","पानी पियो"), it("🙏","Say namaste","नमस्ते करो"), it("🧸","Tidy your toys","खिलौने समेटो"), it("🗑️","Use the dustbin","कूड़ा कूड़ेदान में डालो"), it("🤝","Share with friends","मिल-बाँटकर खेलो"), it("🛏️","Sleep on time","समय पर सो जाओ") ]),
    tip:"Pick one habit and do it right after playing." },
  { id:"day", en:"Days", hi:"दिन", icon:"📅", color:"#6d28d9", game:false, items:[
    ["Monday","सोमवार"],["Tuesday","मंगलवार"],["Wednesday","बुधवार"],["Thursday","गुरुवार"],["Friday","शुक्रवार"],["Saturday","शनिवार"],["Sunday","रविवार"]].map(([en,hi],i)=>({ id:en, en, hi, kind:"day", n:i, e:"🌕🔴🟢🟡💗🔵🌞".match(/./gu)[i] })),
    tip:"Ask: what day is it today? What do we do on this day?" },
  { id:"opp", en:"Opposites", hi:"उल्टा-पुल्टा", icon:"↕️", color:"#b91c5c", game:false, items:[
    ["Big","बड़ा","🐘","Small","छोटा","🐜"],["Hot","गरम","🔥","Cold","ठंडा","🧊"],["Happy","खुश","😊","Sad","दुखी","😢"],["Day","दिन","🌞","Night","रात","🌙"],["Fast","तेज़","🐆","Slow","धीमा","🐌"],["Up","ऊपर","⬆️","Down","नीचे","⬇️"],["Heavy","भारी","🏋️","Light","हल्का","🪶"],["Wet","गीला","🌧️","Dry","सूखा","🏜️"],["Loud","ज़ोर से","📢","Quiet","चुप","🤫"]
    ].map(a=>({ id:a[0], kind:"pair", a:it(a[2],a[0],a[1]), b:it(a[5],a[3],a[4]), en:`${a[0]} and ${a[3]}`, hi:`${a[1]} और ${a[4]}` })),
    tip:"Act them out: a big jump, a small jump." },
];
const SOUNDS_HI = { Dog: "भौं! भौं!", Cat: "म्याऊँ! म्याऊँ!", Cow: "म्बाँ! म्बाँ!", Goat: "में! में!", Horse: "हिनहिन! हिनहिन!", Sheep: "बें! बें!", Donkey: "ढेंचू! ढेंचू!", Pig: "घुर्र! घुर्र!", Hamster: "चूँ! चूँ!",
  Lion: "गुर्र! गुर्र!", Tiger: "गुर्र! गुर्र!", Elephant: "पूँ! पूँ!", Monkey: "खों! खों!", Bear: "गुर्र!", Wolf: "आऊऊ!", Snake: "फुस्स! फुस्स!", Bird: "चीं! चीं!", Crow: "काँव! काँव!", Owl: "हू! हू!", Duck: "क्वैक! क्वैक!", Hen: "कुक! कुक!", Bee: "भिन! भिन!",
  Car: "पों! पों!", Bicycle: "ट्रिन! ट्रिन!", Train: "छुक! छुक!", Ambulance: "पीं पों! पीं पों!", Rocket: "तीन, दो, एक, ज़ूम!" };
const TIPS_HI = {
  num: "सच की चीज़ें छूकर गिनो: सीढ़ियाँ, रोटियाँ, चम्मच।", swar: "आटे, रेत या हथेली पर उँगली से अक्षर बनाओ।", vyan: "इस आवाज़ से शुरू होने वाला घर का कोई नाम या खाना सोचो।", col: "पूछो: क्या यह रंग कमरे में दिख रहा है?",
  shp: "यह आकार घर में ढूँढो: थाली, खिड़की, समोसा।", fru: "पूछो: यह मीठा है या खट्टा? अंदर से किस रंग का है?", veg: "असली सब्ज़ियाँ साथ में धोओ या छाँटो।", pet: "जानवर की आवाज़ साथ में निकालो, फिर उसकी तरह चलो।",
  wil: "पूछो: यह बड़ा है या छोटा? तेज़ है या धीमा?", bir: "खिड़की से बाहर देखो: कौन से पक्षी दिखे?", bod: "“नाक छुओ, कान छुओ” साथ में खेलो।", fam: "फ़ोटो एलबम खोलो और सबके नाम बताओ।",
  veh: "अगली बार बाहर जाओ तो ऑटो गिनो।", wea: "रोज़ सुबह पूछो: आज मौसम कैसा है?", fee: "वैसा चेहरा साथ में बनाओ। पूछो: ऐसा कब लगता है?", hab: "एक आदत चुनो और खेल के तुरंत बाद करो।",
  day: "पूछो: आज कौन सा दिन है? इस दिन हम क्या करते हैं?", opp: "करके दिखाओ: एक बड़ी छलाँग, एक छोटी छलाँग।",
};
TOPICS.forEach(t => { t.tipHi = TIPS_HI[t.id]; t.items.forEach(x => { if (x.s) x.sh = SOUNDS_HI[x.en]; }); });
const topic = id => TOPICS.find(t => t.id === id);

/* Whole-body movement and hunt-around-the-house cards */
const MOVES = [
  ["🐸","Jump like a frog","मेंढक की तरह कूदो",5],["🐘","Walk like an elephant","हाथी की तरह चलो",8],["🦩","Stand on one leg","एक पैर पर खड़े रहो",5],
  ["🦋","Fly like a butterfly","तितली की तरह उड़ो",8],["🐍","Wriggle like a snake","साँप की तरह रेंगो",6],["👏","Clap your hands","ताली बजाओ",10],
  ["🙌","Reach up to the sky","हाथ ऊपर उठाओ",5],["🌀","Turn round and round","गोल-गोल घूमो",3],["🐰","Hop like a rabbit","खरगोश की तरह फुदको",6],
  ["👃","Touch your nose","अपनी नाक छुओ",3],["💃","Dance","नाचो",10],["🚂","March like a train","रेलगाड़ी की तरह चलो",10],["🐻","Walk on hands and feet like a bear","भालू की तरह चलो",6],["🦶","Walk on your tiptoes","पंजों पर चलो",8],
].map(m=>({e:m[0],en:m[1],hi:m[2],n:m[3]}));
const HUNTS = [
  ["🔴","Find something red","कुछ लाल ढूँढो"],["🟡","Find something yellow","कुछ पीला ढूँढो"],["🟢","Find something green","कुछ हरा ढूँढो"],["⚽","Find something round","कुछ गोल ढूँढो"],
  ["🧸","Find something soft","कुछ मुलायम ढूँढो"],["🥄","Bring three spoons","तीन चम्मच लाओ"],["📚","Bring a book","एक किताब लाओ"],["🧦","Find two socks that match","एक जैसे दो मोज़े ढूँढो"],["🤗","Give someone a hug","किसी को गले लगाओ"],
].map(m=>({e:m[0],en:m[1],hi:m[2]}));

/* Stroke paths in a 100x100 box, in writing order and direction */
const STROKES = {
  A:["M50 10 L20 90","M50 10 L80 90","M31 60 L69 60"], B:["M28 10 V90","M28 10 H50 A19 19 0 0 1 50 48 H28","M28 48 H54 A21 21 0 0 1 54 90 H28"],
  C:["M78 25 A36 40 0 1 0 78 75"], D:["M28 10 V90","M28 10 H42 A38 40 0 0 1 42 90 H28"], E:["M30 10 V90","M30 10 H74","M30 50 H66","M30 90 H74"],
  F:["M30 10 V90","M30 10 H74","M30 50 H66"], G:["M78 25 A36 40 0 1 0 86 52","M86 52 H56"], H:["M25 10 V90","M75 10 V90","M25 50 H75"],
  I:["M50 10 V90","M32 10 H68","M32 90 H68"], J:["M64 10 V68 A21 22 0 0 1 22 68"], K:["M28 10 V90","M74 10 L28 52","M42 40 L76 90"], L:["M32 10 V90 H74"],
  M:["M20 10 V90","M20 10 L50 62 L80 10","M80 10 V90"], N:["M24 10 V90","M24 10 L76 90","M76 10 V90"], O:["M50 10 A36 40 0 1 0 50 90 A36 40 0 1 0 50 10"],
  P:["M30 10 V90","M30 10 H52 A21 21 0 0 1 52 52 H30"], Q:["M50 10 A36 40 0 1 0 50 90 A36 40 0 1 0 50 10","M58 66 L84 92"], R:["M30 10 V90","M30 10 H52 A21 21 0 0 1 52 52 H30","M46 52 L76 90"],
  S:["M74 24 C66 6 28 6 28 30 C28 52 76 46 76 70 C76 94 32 96 24 76"], T:["M50 10 V90","M20 10 H80"], U:["M24 10 V60 A26 30 0 0 0 76 60 V10"], V:["M20 10 L50 90 L80 10"],
  W:["M12 10 L31 90 L50 30 L69 90 L88 10"], X:["M22 10 L78 90","M78 10 L22 90"], Y:["M22 10 L50 50","M78 10 L50 50","M50 50 V90"], Z:["M22 10 H78 L22 90 H78"],
  1:["M36 26 L52 10 V90"], 2:["M26 30 C26 4 74 4 74 32 C74 52 40 70 24 90 H78"], 3:["M26 20 C40 4 72 6 72 28 C72 46 52 48 44 48 C60 48 78 52 78 70 C78 94 38 96 24 78"],
  4:["M58 10 L20 62 H82","M62 40 V90"], 5:["M32 10 L28 46 C44 34 76 40 76 64 C76 92 38 96 24 78","M32 10 H72"], 6:["M66 10 C40 22 26 46 26 66 A24 24 0 1 0 74 66 A24 24 0 0 0 28 58"],
  7:["M22 10 H78 L42 90"], 8:["M72 26 C66 4 28 6 28 28 C28 50 76 46 76 70 C76 96 24 96 24 70 C24 48 72 50 72 26"], 9:["M74 34 A24 24 0 1 0 74 35 L68 90"], 0:["M50 10 A28 40 0 1 0 50 90 A28 40 0 1 0 50 10"],
};
const LINES = [
  {id:"stand",en:"Standing line",hi:"खड़ी रेखा",p:["M50 10 V90"],from:"🐵",to:"🍌"},{id:"sleep",en:"Sleeping line",hi:"लेटी रेखा",p:["M10 50 H90"],from:"🚗",to:"🏠"},
  {id:"slant",en:"Slanting line",hi:"तिरछी रेखा",p:["M80 12 L20 88"],from:"🐿️",to:"🌰"},{id:"cup",en:"Curve",hi:"घुमावदार रेखा",p:["M12 26 C12 104 88 104 88 26"],from:"🐟",to:"🐚"},
  {id:"hill",en:"Hill",hi:"पहाड़ी",p:["M10 78 C20 -6 80 -6 90 78"],from:"🐰",to:"🥕"},{id:"zig",en:"Zigzag",hi:"टेढ़ी-मेढ़ी रेखा",p:["M10 74 L30 24 L50 74 L70 24 L90 74"],from:"🐸",to:"🪷"},
  {id:"wave",en:"Wave",hi:"लहर",p:["M8 50 C20 4 34 4 50 50 C66 96 80 96 92 50"],from:"⛵",to:"🏝️"},{id:"circ",en:"Circle",hi:"गोला",p:["M50 12 A38 38 0 1 0 50 88 A38 38 0 1 0 50 12"],from:"🐝",to:""},
  {id:"spir",en:"Spiral",hi:"घुमाव",p:["M50 50 C56 38 70 50 60 62 C46 76 24 62 30 42 C38 18 74 18 82 44 C90 74 60 94 34 86"],from:"🐌",to:"🌿"},
].map(l=>({...l,kind:"line"}));

const DOTS = [
  {e:"⭐",en:"Star",hi:"तारा",p:[[50,8],[62,38],[94,40],[68,60],[78,92],[50,73],[22,92],[32,60],[6,40],[38,38]]},
  {e:"🏠",en:"House",hi:"घर",p:[[20,90],[20,45],[50,12],[80,45],[80,90]]},
  {e:"🪁",en:"Kite",hi:"पतंग",p:[[50,8],[80,42],[50,90],[20,42]]},
  {e:"⛵",en:"Boat",hi:"नाव",p:[[10,62],[48,62],[48,10],[80,54],[90,62],[74,88],[26,88]]},
  {e:"🐟",en:"Fish",hi:"मछली",p:[[8,50],[30,24],[60,30],[90,14],[84,50],[90,86],[60,70],[30,76]]},
  {e:"❤️",en:"Heart",hi:"दिल",p:[[50,28],[70,10],[92,26],[84,56],[50,90],[16,56],[8,26],[30,10]]},
];
const TUNES = [
  {e:"⭐",name:"Twinkle Twinkle",n:"0 0 4 4 5 5 4 3 3 2 2 1 1 0"},{e:"🐑",name:"Mary's Lamb",n:"2 1 0 1 2 2 2 1 1 1 2 4 4"},{e:"🔔",name:"Jingle Bells",n:"2 2 2 2 2 2 2 4 0 1 2"},{e:"😴",name:"Brother John",n:"0 1 2 0 0 1 2 0 2 3 4 2 3 4"},
].map(t=>({...t,n:t.n.split(" ").map(Number)}));
const STICKERS = "🦄 🐼 🦋 🌈 🧁 🐬 🚀 🌻 🐙 🍭 🦖 👑 🐨 🎠 🍩 🐳 🌟 🦊 🎡 🐧 🍓 🦔 🎁 🐣 🏰 🐝 🍦 🦚 🎸 🐢 🌺 🚂 🦩 🍉 🎨 🐘 🛸 🪁 🦜 🌙 🐞 🎂 🧸 🐿️ 🍄 🦢 🎈 💎".split(" ");
