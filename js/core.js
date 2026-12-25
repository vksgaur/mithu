/* State, voice, sounds, routing and small helpers shared by every screen. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const app = $("#app");

/* ---------- saved on this device only ---------- */
const KEY = "mithu.v1";
const FRESH = () => ({ name: "", lang: "en", rate: 0.8, sfx: true, small: false, timer: 20, stickers: [], seen: {}, quiz: {}, level: {}, plan: { n: 0, step: 0, last: "" }, days: {} });
let state = FRESH();
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
/* English and Hindi are two separate sides of the app; nothing ever shows or says both */
if (state.lang !== "hi") state.lang = "en";
state.plan.step = Math.min(state.plan.step, 4);
const setLang = l => { if (l === state.lang) return; (state.plans ||= {})[state.lang] = state.plan; state.plan = state.plans[l] || { n: 0, step: 0, last: "" }; state.lang = l; save(); };
const inLang = t => state.lang === "hi" ? t.id !== "abc" : !["swar", "vyan"].includes(t.id);
/* progress is kept apart, so "potato" and "आलू" are counted separately */
const sideKey = t => state.lang === "hi" && !["swar", "vyan"].includes(t) ? t + "@hi" : t;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const markSeen = (t, id) => { t = sideKey(t); (state.seen[t] ||= {})[id] = (state.seen[t][id] || 0) + 1; save(); };
const markQuiz = (t, id, ok) => { t = sideKey(t); const q = ((state.quiz[t] ||= {})[id] ||= [0, 0]); q[ok ? 0 : 1]++; save(); };

/* ---------- voice (the device's own English and Hindi voices) ---------- */
const Voice = {
  list: [], token: 0,
  load() { this.list = window.speechSynthesis ? speechSynthesis.getVoices() : []; },
  find(lang) {
    const norm = v => v.lang.replace("_", "-").toLowerCase(), order = lang === "hi" ? ["hi-in", "hi"] : ["en-in", "en-gb", "en-us", "en"];
    for (const o of order) {
      /* voices built into the device first: they work offline and keep her name private */
      const all = this.list.filter(v => norm(v).startsWith(o)), own = all.filter(v => v.localService), m = own.length ? own : all;
      if (m.length) return m.find(v => /enhanced|premium|google|natural/i.test(v.name)) || m.find(v => v.default) || m[0];
    }
  },
  stop() { this.token++; Rec.stop(); if (window.speechSynthesis) speechSynthesis.cancel(); document.body.classList.remove("talking"); },
  /* parts: [["en","Apple"],["hi","सेब"]] ; resolves when finished or interrupted */
  async say(parts) {
    this.stop(); const mine = this.token;
    if (!this.list.length) this.load();
    await new Promise(r => setTimeout(r, 40));
    /* ["rec", key, parts]: a family recording, with the parts Mithu says if it cannot be played */
    const queue = [...parts];
    while (queue.length) {
      let [lang, text, backup] = queue.shift();
      if (mine !== this.token || !text) continue;
      if (lang === "rec") { if (!(await Rec.play(text, () => mine === this.token))) queue.unshift(...backup); continue; }
      if (!window.speechSynthesis) continue;
      const v = this.find(lang);
      if (state.name && !v?.localService) text = text.replaceAll(", " + state.name, ""); /* never send her name to an online voice */
      if (lang === "hi" && this.list.length && !v) continue;
      await new Promise(done => {
        const u = this.current = new SpeechSynthesisUtterance(text);
        u.lang = lang === "hi" ? "hi-IN" : "en-IN"; if (v) u.voice = v;
        u.rate = state.rate; u.pitch = 1.1;
        const end = () => { clearTimeout(t); done(); }, t = setTimeout(end, 2500 + text.length * 160);
        u.onstart = () => mine === this.token && document.body.classList.add("talking"); u.onend = u.onerror = end;
        speechSynthesis.speak(u);
      });
    }
    if (mine === this.token) document.body.classList.remove("talking");
  },
};
if (window.speechSynthesis) { Voice.load(); speechSynthesis.addEventListener?.("voiceschanged", () => Voice.load()); }

/* picks the side she is learning in */
const both = (en, hi) => state.lang === "hi" ? [["hi", hi]] : [["en", en]];
const say = (en, hi) => Voice.say(both(en, hi));
/* the short name of an item, used when it is tapped or matched */
const nameParts = x => !["en", "hi", "num"].includes(x.kind) && Rec.have.has(x.key) ? [["rec", x.key, nameBase(x)]] : nameBase(x);
const nameBase = x => x.kind === "en" ? [["en", x.glyph + "."]] : x.kind === "hi" ? [["hi", x.glyph]] : both(x.en, x.hi);
/* the full introduction used on learning cards: the letter is spoken once only, "A for Apple" */
const introParts = x => Rec.have.has(x.key) ? [["rec", x.key, introBase(x)]] : introBase(x);
const introBase = x => x.kind === "en" ? [["en", `${x.glyph}, for ${x.word}`]]
  : x.kind === "hi" ? [["hi", x.word ? `${x.glyph} से ${x.word}` : x.glyph]]
  : x.s ? [...both(x.en, x.hi), ...both(x.s, x.sh)] : both(x.en, x.hi);
const PRAISE = [["Well done", "शाबाश"], ["Very good", "बहुत अच्छे"], ["Wonderful", "बहुत बढ़िया"], ["You did it", "वाह"]];
const praiseParts = () => { const [e, h] = pick(PRAISE), n = state.name ? ", " + state.name : ""; return both(e + n + "!", h + n + "!"); };

/* ---------- sound effects, made on the fly so there is nothing to download ---------- */
let ac;
const wake = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume(); } catch {} };
const note = (f, at = 0, len = .25, type = "triangle", vol = .22, slide) => {
  if (!state.sfx || !ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
};
const SCALE = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3];
const sfx = {
  tap: () => note(520, 0, .09, "sine", .15, 700), pop: () => note(700, 0, .12, "square", .08, 160),
  good: () => [523, 659, 784].forEach((f, i) => note(f, i * .09, .28)), soft: () => note(240, 0, .22, "sine", .16, 190),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * .12, .4)), tick: i => note(SCALE[i % 8] * 1.5, 0, .14, "sine", .14),
  key: i => note(SCALE[i], 0, .7, "triangle", .3),
};
document.addEventListener("pointerdown", wake, { capture: true });
document.addEventListener("pointerup", wake, { capture: true });

/* ---------- pictures ---------- */
const pic = (e, cls = "") => !e ? "" : e.startsWith("svg:") ? `<span class="pic ${cls}">${ART[e.slice(4)]}</span>` : `<span class="pic emo ${cls}">${e}</span>`;
const face = x => x.kind === "color" ? `<span class="pic blob" style="background:${x.hex}"></span>` : x.kind === "pic" || x.kind === "day" ? pic(x.e) : `<span class="glyph ${x.kind}">${x.glyph}</span>`;
const label = x => { const [e, h] = [esc(x.en || ""), esc(x.hi || "")]; return state.lang === "hi" ? `<span lang="hi">${h}</span>` : e; };

/* ---------- routing: #/learn/abc?plan=2 , so the phone's back button works ---------- */
const ROUTES = {}; let cleanups = [];
const onLeave = f => cleanups.push(f);
const later = (f, ms) => { const t = setTimeout(f, ms); onLeave(() => clearTimeout(t)); return t; };
const go = h => { if (location.hash === h) render(); else location.hash = h; };
function render() {
  cleanups.forEach(f => f()); cleanups = []; Voice.stop();
  const [path, q] = (location.hash.slice(1) || "/").split("?"), [, name = "", arg] = path.split("/");
  const params = Object.fromEntries(new URLSearchParams(q || ""));
  document.documentElement.lang = state.lang; document.body.classList.toggle("hindi", state.lang === "hi");
  app.className = ""; app.style.removeProperty("--c"); app.innerHTML = ""; window.scrollTo(0, 0);
  if (Break.due() && !["parents", "record"].includes(name)) return Break.show();
  (ROUTES[name] || ROUTES[""])(arg, params);
}
addEventListener("hashchange", render);

/* A screen with a home button, a title for grown-ups, a "say it again" button and a stage. */
function screen({ cls = "", color = "#1f6fe5", title = "", back = "#/", repeat }) {
  app.className = "screen " + cls; app.style.setProperty("--c", color);
  app.innerHTML = `<header class="bar"><button class="round" id="back" aria-label="Back">${ICON.home}</button><div class="title">${title}</div><button class="round" id="rep" aria-label="Say it again">${ICON.ear}</button></header><section class="stage"></section>`;
  $("#back").onclick = () => { sfx.tap(); go(back); };
  const r = $("#rep"); if (repeat) r.onclick = () => repeat(); else r.style.visibility = "hidden";
  return $(".stage");
}
const svgI = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  home: svgI(`<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" fill="currentColor"/>`), ear: svgI(`<path d="M4 9.5v5h3.5L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9q2 3 0 6M18.500 6.500q4 5.500 0 11"/>`),
  prev: svgI(`<path d="M15 5l-7 7 7 7"/>`), next: svgI(`<path d="M9 5l7 7-7 7"/>`), grid: svgI(`<path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z" fill="currentColor"/>`),
  find: svgI(`<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>`), pen: svgI(`<path d="M5 19l1-4L16 5l3 3L9 18z" fill="currentColor"/>`), gear: svgI(`<circle cx="9" cy="8" r="3.200"/><path d="M3 19c0-7 12-7 12 0"/><circle cx="17.500" cy="11" r="2.300"/><path d="M17 15.500c3 0 4.500 1.500 4.500 3.500"/>`),
  tick: svgI(`<path d="M5 13l5 5 9-11" stroke-width="3.500"/>`), again: svgI(`<path d="M19 12a7 7 0 1 1-2-5M17.500 3v4.500H13"/>`), bin: svgI(`<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>`), eye: svgI(`<path d="M2 12q10-13 20 0-10 13-20 0z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>`),
};

/* ---------- confetti ---------- */
function confetti(n = 46) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = el(`<div class="confetti" aria-hidden="true"></div>`), cs = ["#ff5c93", "#ffd21f", "#34b858", "#1f6fe5", "#ff8a1f", "#fff"];
  for (let i = 0; i < n; i++) box.append(el(`<i style="left:${rnd(100)}%;background:${pick(cs)};animation-delay:${Math.random() * .5}s;animation-duration:${1.6 + Math.random() * 1.4}s;--r:${rnd(900)}deg;--x:${rnd(160) - 80}px"></i>`));
  document.body.append(box); setTimeout(() => box.remove(), 3600);
}

/* ---------- forgiving drag: drops onto the nearest target within reach ---------- */
function draggable(node, { targets, drop, reach = 1 }) {
  let sx, sy, id = null;
  const near = () => {
    const a = node.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bd = 1e9;
    for (const t of targets()) { const b = t.getBoundingClientRect(), dx = Math.max(b.left - ax, 0, ax - b.right), dy = Math.max(b.top - ay, 0, ay - b.bottom), d = Math.hypot(dx, dy); const c = Math.hypot(ax - b.left - b.width / 2, ay - b.top - b.height / 2);
      if (d < 55 * reach && c < bd) { bd = c; best = t; } }
    return best;
  };
  const back = () => { node.classList.add("glide"); node.style.transform = ""; setTimeout(() => node.classList.remove("glide"), 320); };
  node.addEventListener("pointerdown", e => { if (id !== null || node.classList.contains("placed")) return; id = e.pointerId; try { node.setPointerCapture(id); } catch {} const m = new DOMMatrix(getComputedStyle(node).transform); sx = e.clientX - m.e; sy = e.clientY - m.f; node.classList.remove("glide"); node.style.transform = `translate(${m.e}px,${m.f}px)`; node.classList.add("held"); sfx.tap(); });
  node.addEventListener("pointermove", e => { if (e.pointerId !== id) return; node.style.transform = `translate(${e.clientX - sx}px,${e.clientY - sy}px) scale(1.12)`; const n = near(); targets().forEach(t => t.classList.toggle("hot", t === n)); });
  const up = e => { if (e.pointerId !== id) return; id = null; node.classList.remove("held"); const t = e.type === "pointerup" && near(); targets().forEach(x => x.classList.remove("hot")); if (!t || !drop(t, node)) back(); };
  node.addEventListener("pointerup", up); node.addEventListener("pointercancel", up);
}

/* ---------- gentle break after the time a parent chose; never interrupts mid-game ---------- */
const Break = {
  ms: 0, last: Date.now(),
  tick() { const n = Date.now(); if (!document.hidden && n - this.last < 5000) { this.ms += n - this.last; const d = today(); state.days[d] = (state.days[d] || 0) + (n - this.last) / 60000; } this.last = n; },
  due() { return state.timer > 0 && this.ms > state.timer * 60000; },
  show() {
    app.className = "screen sleepy"; app.style.setProperty("--c", "#2b2a72");
    app.innerHTML = `<section class="stage"><div class="moon"></div>${MITHU}<h1>${label({ en: "Mithu is sleepy!", hi: "मिट्ठू को नींद आ रही है!" })}</h1><p>${label(pick([{ en: "Look out of the window. What can you see?", hi: "खिड़की से बाहर देखो। क्या दिख रहा है?" }, { en: "Get a big drink of water!", hi: "थोड़ा पानी पी लो!" }, { en: "Go and find a toy to play with!", hi: "अपना कोई खिलौना ढूँढो और खेलो!" }, { en: "Do a big stretch, then draw on paper!", hi: "अँगड़ाई लो, फिर काग़ज़ पर चित्र बनाओ!" }]))}</p><button class="hold" id="wake"><span>Grown-ups: hold to play more</span></button></section>`;
    say("Mithu is sleepy. Bye bye! Let's play again later.", "मिट्ठू को नींद आ रही है। फिर मिलेंगे!");
    holdButton($("#wake"), () => { this.ms = 0; go("#/"); });
  },
};
setInterval(() => Break.tick(), 1000); setInterval(save, 15000);

function holdButton(b, done) {
  let t; const stop = () => { clearTimeout(t); b.classList.remove("holding"); };
  b.addEventListener("pointerdown", () => { b.classList.add("holding"); t = setTimeout(() => { stop(); sfx.good(); done(); }, 2000); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(n => b.addEventListener(n, stop));
  b.addEventListener("keydown", e => { if (e.key === "Enter" && !e.repeat) { b.classList.add("holding"); t = setTimeout(() => { stop(); done(); }, 2000); } }); b.addEventListener("keyup", stop);
}
