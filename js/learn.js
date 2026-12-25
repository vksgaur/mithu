/* Home, today's path, learning cards, sticker book. */
const GAMES = [
  { id:"trace", en:"Trace", hi:"लिखो", icon:"✏️", color:"#c2410c" }, { id:"find", en:"Find it", hi:"ढूँढो", icon:"🔍", color:"#1f6fe5" },
  { id:"pop", en:"Balloons", hi:"गुब्बारे", icon:"🎈", color:"#0e7f8c" }, { id:"feed", en:"Feed Mithu", hi:"मिट्ठू को खिलाओ", icon:"🌶️", color:"#1d6fb8" },
  { id:"move", en:"Move", hi:"उछलो-कूदो", icon:"🐸", color:"#be185d" }, { id:"shadow", en:"Shadows", hi:"परछाईं", icon:"🐘", color:"#6d28d9", dark:true },
  { id:"paint", en:"Paint", hi:"रंग भरो", icon:"🖍️", color:"#a21caf" }, { id:"sort", en:"Sort", hi:"छाँटो", icon:"🧺", color:"#b45309" },
  { id:"memory", en:"Pairs", hi:"जोड़ी बनाओ", icon:"🃏", color:"#4338ca" }, { id:"puzzle", en:"Puzzle", hi:"पहेली", icon:"🧩", color:"#2f7d32" },
  { id:"dots", en:"Join the dots", hi:"बिंदु जोड़ो", icon:"⭐", color:"#0369a1" }, { id:"pattern", en:"What's next?", hi:"आगे क्या?", icon:"🚂", color:"#9a3412" },
  { id:"odd", en:"Odd one out", hi:"अलग कौन?", icon:"🤔", color:"#0f766e" }, { id:"piano", en:"Piano", hi:"पियानो", icon:"🎹", color:"#c81e4a" },
];
const game = id => GAMES.find(g => g.id === id);
let tab = "learn";

ROUTES[""] = () => {
  app.className = "home";
  const hour = new Date().getHours(), hi = hour < 12 ? ["Good morning", "सुप्रभात"] : hour < 17 ? ["Hello", "नमस्ते"] : ["Good evening", "शुभ संध्या"];
  app.innerHTML = `<div class="top"><button class="langsw" id="lang" aria-label="Grown-ups: press and hold to switch between English and Hindi"><span class="${state.lang === "en" ? "on" : ""}">English</span><span lang="hi" class="${state.lang === "hi" ? "on" : ""}">हिन्दी</span></button>
    <button class="round gate" id="gate" aria-label="Grown-ups: press and hold">${ICON.gear}</button></div>
    <header class="hero"><button class="mbtn" id="mithu" aria-label="Mithu the parrot">${MITHU}</button>
    <button class="today" id="today"><span class="tl"><b>${label({ en: "Today with Mithu", hi: "आज का सफ़र" })}</b><span class="stops">${planSteps().map((s, i) => `<i class="${i < state.plan.step ? "done" : ""}">${s.icon}</i>`).join("")}</span></span><span class="go">${ICON.next}</span></button></header>
    <main class="tiles" id="tiles"></main>
    <nav class="tabs">${[["learn", "📚", "Learn", "सीखो"], ["play", "🎲", "Play", "खेलो"], ["book", "🌟", "Stickers", "स्टिकर"]].map(t => `<button data-t="${t[0]}">${pic(t[1])}<span>${label({ en: t[2], hi: t[3] })}</span></button>`).join("")}</nav>`;
  $("#mithu").onclick = () => { sfx.good(); const n = state.name ? ", " + state.name : ""; say(hi[0] + n + "!", hi[1] + n + "!"); };
  $("#today").onclick = () => { sfx.tap(); go("#/plan"); };
  holdButton($("#gate"), () => go("#/parents"));
  holdButton($("#lang"), () => { setLang(state.lang === "hi" ? "en" : "hi"); render(); say("Hello! Let's speak English!", "नमस्ते! चलो, हिंदी में बोलें!"); if (Voice.list.length && !Voice.find(state.lang)) toast("No Hindi voice on this device. See the grown-ups' corner."); });
  $("#lang").addEventListener("click", () => toast("Grown-ups: press and hold to switch"));
  $("#gate").addEventListener("click", () => toast("Grown-ups: press and hold"));
  const show = () => {
    $$(".tabs button").forEach(b => b.setAttribute("aria-current", b.dataset.t === tab));
    const box = $("#tiles"); box.className = "tiles " + tab; box.innerHTML = "";
    if (tab === "book") return stickerBook(box);
    (tab === "learn" ? TOPICS.filter(inLang) : GAMES).forEach(t => {
      const b = el(`<button class="tile" style="--c:${t.color}"><span class="ti ${t.dark ? "shade" : ""}">${t.glyph ? `<span class="tg">${t.glyph}</span>` : pic(t.icon)}</span><span class="tn">${label(t)}</span></button>`);
      b.onclick = () => { sfx.tap(); go(`#/${tab}/${t.id}`); }; box.append(b);
    });
  };
  $$(".tabs button").forEach(b => b.onclick = () => { sfx.tap(); tab = b.dataset.t; show(); const s = { learn: ["Let's learn", "चलो सीखें"], play: ["Let's play", "चलो खेलें"], book: ["Your stickers", "तुम्हारे स्टिकर"] }[tab]; say(...s); });
  show();
};
function toast(t) { $(".toast")?.remove(); const n = el(`<div class="toast" role="status">${esc(t)}</div>`); document.body.append(n); setTimeout(() => n.remove(), 2200); }

function stickerBook(box) {
  STICKERS.forEach(s => {
    const got = state.stickers.includes(s), b = el(`<button class="stk ${got ? "got" : ""}" aria-label="${got ? "Sticker" : "Empty space"}">${got ? pic(s) : ""}</button>`);
    if (got) b.onclick = () => { sfx.pop(); b.classList.remove("jig"); void b.offsetWidth; b.classList.add("jig"); }; box.append(b);
  });
  if (!state.stickers.length) box.prepend(el(`<p class="empty">${label({ en: "Finish a game to win a sticker!", hi: "खेल पूरा करो, स्टिकर पाओ!" })}</p>`));
}

/* ---------- a short guided path: body, letter, writing, counting, Hindi, game ---------- */
function planSteps() {
  const n = state.plan.n, L = LETTERS[n % 26], hiAll = [...SWAR, ...VYANJAN].filter(x => x.word), H = hiAll[n % hiAll.length], ht = SWAR.includes(H) ? "swar" : "vyan", num = (n % 5) + 1 + (Math.floor(n / 5) % 2) * 5;
  const hi = state.lang === "hi", set = hi ? ht : "abc", only = encodeURIComponent(hi ? H.id : L.id), glyph = (hi ? H : L).glyph, g = ["find", "shadow", "memory", "sort", "puzzle", "pop", "pattern", "dots", "odd"][n % 9];
  const steps = [
    { icon: "🐸", to: "#/play/move?n=2", en: "Move", hi: "उछलो-कूदो" }, { icon: glyph, to: `#/learn/${set}?only=${only}`, en: "New letter", hi: "नया अक्षर" }, { icon: "✏️", to: `#/play/trace?set=${set}&only=${only}`, en: "Write it", hi: "लिखो" },
    { icon: String(num), to: `#/play/feed?count=${num}`, en: "Count", hi: "गिनो" }, { icon: game(g).icon, to: `#/play/${g}?`, en: game(g).en, hi: game(g).hi },
  ];
  return steps.map((s, i) => ({ ...s, to: s.to + (s.to.endsWith("?") ? "" : "&") + "plan=" + i }));
}
ROUTES.plan = () => {
  const steps = planSteps(), k = Math.min(state.plan.step, steps.length - 1), st = screen({ cls: "plan", color: "#14804a", title: label({ en: "Today with Mithu", hi: "आज का सफ़र" }), repeat: () => talk() });
  const talk = () => say(k ? "Next stop!" : "Let's go! Tap the big circle.", k ? "अब अगला!" : "चलो! बड़े गोले को छुओ।");
  st.innerHTML = `<ol class="path">${steps.map((s, i) => `<li class="${i < k ? "done" : i === k ? "now" : ""}"><button ${i > k ? "disabled" : ""}>${i === k ? MITHU : ""}<span class="st">${i < k ? ICON.tick : s.icon}</span></button><small>${label(s)}</small></li>`).join("")}</ol>`;
  $$(".path button").forEach((b, i) => b.onclick = () => { sfx.tap(); go(steps[i].to); }); talk();
};
function planAdvance(i) {
  if (+i !== state.plan.step) return go("#/plan");
  state.plan.step++;
  if (state.plan.step >= planSteps().length) { state.plan = { n: state.plan.n + 1, step: 0, last: today() }; save(); return reward("#/plan"); }
  save(); go("#/plan");
}

/* Called by every activity when it is complete. */
function finish(params = {}) {
  if (params.plan !== undefined) { sfx.win(); confetti(30); Voice.say(praiseParts()); return later(() => planAdvance(params.plan), 2300); }
  reward(location.hash);
}
function reward(again) {
  cleanups.forEach(f => f()); cleanups = [];
  const left = STICKERS.filter(s => !state.stickers.includes(s)), s = left.length ? pick(left) : pick(STICKERS);
  if (left.length) { state.stickers.push(s); save(); }
  app.className = "screen reward"; app.style.setProperty("--c", "#e5386d");
  app.innerHTML = `<section class="stage"><div class="won">${pic(s)}</div>${MITHU}<div class="row"><button class="big alt" id="ag" aria-label="Play again">${ICON.again}</button><button class="big" id="hm" aria-label="Home">${ICON.home}</button></div></section>`;
  sfx.win(); confetti(); Voice.say([...praiseParts(), ...both("A new sticker for you!", "यह रहा तुम्हारा स्टिकर!")]);
  $("#ag").onclick = () => { sfx.tap(); go(again); }; $("#hm").onclick = () => { sfx.tap(); go("#/"); };
}

/* ---------- learning cards ---------- */
ROUTES.learn = (id, params) => {
  const T = topic(id); if (!T || !inLang(T)) return go("#/");
  const items = params.only ? T.items.filter(x => x.id === params.only) : T.items; let i = 0, grid = false;
  const st = screen({ cls: "learn", color: T.color, title: label(T), back: params.plan !== undefined ? "#/plan" : "#/", repeat: () => speak() });
  const speak = () => Voice.say(introParts(items[i]));
  const card = () => {
    const x = items[i]; markSeen(id, x.id); st.className = "stage cards";
    st.innerHTML = `<div class="cardrow"><button class="round nav" id="pv" aria-label="Previous">${ICON.prev}</button><div class="card" id="card"></div><button class="round nav" id="nx" aria-label="Next">${ICON.next}</button></div>
      <p class="tip"><b>${label({ en: "Do together", hi: "साथ में करो" })}</b> ${label({ en: T.tip, hi: T.tipHi })}</p>
      <div class="row foot">${params.only ? `<button class="big" id="ok" aria-label="Done">${ICON.tick}</button>` : `<button class="round" id="gr" aria-label="See all">${ICON.grid}</button>${T.game ? `<button class="round" id="fi" aria-label="Find game">${ICON.find}</button>` : ""}${["num", "abc", "swar", "vyan"].includes(id) ? `<button class="round" id="wr" aria-label="Write it">${ICON.pen}</button>` : ""}`}</div>`;
    const c = $("#card"); c.classList.toggle("numcard", x.kind === "num"); c.innerHTML = cardFace(x); wireCard(c, x, speak);
    $("#pv").style.visibility = i ? "" : "hidden"; if (params.only) $("#nx").style.visibility = "hidden";
    $("#pv").onclick = () => { sfx.tap(); i--; card(); };
    $("#nx").onclick = () => { sfx.tap(); if (i < items.length - 1) { i++; card(); } else finish(params); };
    if ($("#ok")) $("#ok").onclick = () => finish(params);
    if ($("#gr")) $("#gr").onclick = () => { sfx.tap(); showGrid(); };
    if ($("#fi")) $("#fi").onclick = () => { sfx.tap(); go("#/play/find?topic=" + id); };
    if ($("#wr")) $("#wr").onclick = () => { sfx.tap(); go(`#/play/trace?set=${id}&from=${encodeURIComponent(x.id)}`); };
    let sx = null; c.onpointerdown = e => sx = e.clientX; c.onpointerup = e => { const d = e.clientX - sx; if (sx !== null && Math.abs(d) > 70) { const b = d < 0 ? $("#nx") : $("#pv"); if (b.style.visibility !== "hidden") b.click(); } sx = null; };
    speak();
  };
  const showGrid = () => {
    Voice.stop(); st.className = "stage"; st.innerHTML = `<div class="grid"></div>`;
    items.forEach((x, k) => { const b = el(`<button class="cell">${x.kind === "pair" ? pic(x.a.e) + pic(x.b.e) : face(x)}</button>`); b.setAttribute("aria-label", x.en || x.glyph); b.onclick = () => { sfx.tap(); i = k; card(); }; $(".grid").append(b); });
  };
  card();
};
function cardFace(x) {
  if (x.kind === "en") return `<div class="gl"><b>${x.glyph}</b>${state.small ? `<b class="sm">${x.small}</b>` : ""}</div>${pic(x.e)}<h2>${x.word}</h2>`;
  if (x.kind === "hi") return `<div class="gl hi" lang="hi"><b>${x.glyph}</b></div>${pic(x.e)}${x.word ? `<h2 lang="hi">${x.word}</h2>` : ""}`;
  if (x.kind === "num") return `<div class="nhead"><div class="gl"><b>${x.glyph}</b></div><h2>${label(x)}</h2></div><div class="count ${x.n > 10 ? "many" : ""}" style="--n:${x.n};--r5:${Math.ceil(x.n / 5)};--r10:${Math.ceil(x.n / 10)}"><div class="ten">${Array.from({ length: x.n }, () => `<button aria-label="Count">${pic(x.e)}</button>`).join("")}</div></div>`;
  if (x.kind === "color") return `<div class="paintdrop" style="background:${x.hex}"></div><div class="things">${[...new Intl.Segmenter().segment(x.things)].map(s => pic(s.segment)).join("")}</div><h2>${label(x)}</h2>`;
  if (x.kind === "pair") return `<div class="pair">${[x.a, x.b].map(p => `<button class="${p.en}">${pic(p.e)}<h2>${label(p)}</h2></button>`).join("")}</div>`;
  if (x.kind === "day") return `<div class="week">${topic("day").items.map(d => `<i class="${d === x ? "on" : ""}">${pic(d.e)}</i>`).join("")}</div>${pic(x.e, "huge")}<h2>${label(x)}</h2>`;
  return `${pic(x.e, "huge")}<h2>${label(x)}</h2>`;
}
function wireCard(c, x, speak) {
  if (x.kind === "num") { let n = 0; $$(".count button", c).forEach(b => b.onclick = e => { e.stopPropagation(); if (b.classList.contains("on")) return; b.classList.add("on"); const k = NUMBERS[n++]; sfx.tick(n); Voice.say(n === x.n ? [...both(k.en, k.hi), ...praiseParts()] : both(k.en, k.hi)); }); }
  if (x.kind === "pair") return $$(".pair button", c).forEach((b, i) => b.onclick = () => { sfx.tap(); const p = i ? x.b : x.a; say(p.en, p.hi); });
  c.onclick = () => { sfx.tap(); c.classList.remove("jig"); void c.offsetWidth; c.classList.add("jig"); speak(); };
}
