/* Every activity. No losing, no timers: a wrong tap gets a soft sound, two wrong taps get a hint. */
const PLAY = {};
ROUTES.play = (id, params) => PLAY[id] ? PLAY[id](params) : go("#/");
const wait = ms => new Promise(r => setTimeout(r, ms));
async function sayThen(parts, f, min = 900) { let dead = false; onLeave(() => dead = true); await Promise.all([Voice.say(parts), wait(min)]); if (!dead) f(); }
const gscreen = (id, params, extra = {}) => { const g = game(id); return screen({ cls: "g-" + id, color: g.color, title: label(g), back: params.plan !== undefined ? "#/plan" : "#/", ...extra }); };
const usable = () => TOPICS.filter(t => t.game && !(state.lang === "en" && ["swar", "vyan"].includes(t.id)) && !(state.lang === "hi" && t.id === "abc"));
const PICT = () => ["fru", "veg", "pet", "wil", "bir", "veh"].map(topic);
const level = (k, lo, hi) => clamp(state.level[k] ?? lo, lo, hi);
const levelUp = (k, clean, lo, hi) => { state.level[k] = clamp((state.level[k] ?? lo) + (clean ? .5 : -.5), lo, hi); save(); };

/* n rounds with progress dots; play(area, i, next) draws one round */
function rounds(id, params, n, play) {
  let i = 0, again = () => {}; const st = gscreen(id, params, { repeat: () => again() });
  st.innerHTML = `<div class="dotsbar">${n > 1 ? "<i></i>".repeat(n) : ""}</div><div class="stage area"></div>`; st.style.justifyContent = "flex-start";
  const area = $(".area"), run = () => { area.innerHTML = ""; again = play(area, i, next) || again; again(); };
  function next() { $$(".dotsbar i")[i]?.classList.add("on"); i++; i < n ? run() : finish(params); }
  area.style.width = "100%"; run();
}
/* tap-the-right-one, shared by several games */
function choose(area, choices, isRight, { onRight, onWrong, html }) {
  let miss = 0, over = false; const box = el(`<div class="opts n${choices.length}"></div>`);
  choices.forEach(x => {
    const b = el(`<button class="opt">${html(x)}</button>`); b.setAttribute("aria-label", x.en || x.glyph || "Choice");
    b.onclick = () => { if (over || b.classList.contains("no")) return;
      if (isRight(x)) { over = true; b.classList.remove("hint"); b.classList.add("yes"); sfx.good(); onRight(x, miss === 0); }
      else { miss++; b.classList.add("no"); sfx.soft(); onWrong?.(x); if (miss >= 2 || choices.length === 2) [...box.children][choices.findIndex(isRight)].classList.add("hint"); } };
    box.append(b);
  });
  area.append(box);
}
const pickerScreen = (id, params, opts, base) => {
  const st = gscreen(id, params, { repeat: () => say("Choose one!", "कोई एक चुनो!") });
  const g = el(`<div class="picker"></div>`); if (opts.length > 6) { g.className = "tiles"; g.style.cssText = "width:100%;max-width:980px;overflow-y:auto;padding:4px 2px 20px"; }
  opts.forEach(o => { const b = opts.length > 6 ? el(`<button class="tile" style="--c:${o.color}"><span class="ti">${o.glyph ? `<span class="tg">${o.glyph}</span>` : pic(o.icon)}</span><span class="tn">${label(o)}</span></button>`) : el(`<button>${o.glyph ? `<span>${o.glyph}</span>` : pic(o.icon)}<small>${label(o)}</small></button>`); b.onclick = () => { sfx.tap(); go(base + o.id); }; g.append(b); });
  st.append(g); say("Choose one!", "कोई एक चुनो!");
};

/* ---------- Find it ---------- */
PLAY.find = params => {
  if (!params.topic && params.plan === undefined) return pickerScreen("find", params, usable(), "#/play/find?topic=");
  const T = topic(params.topic) || pick([...PICT(), topic("col"), topic("shp")]), used = [];
  rounds("find", params, 5, (area, i, next) => {
    const n = Math.floor(level("find." + T.id, 2, 4)), pool = (T.id === "num" ? T.items.slice(0, n > 3 ? 20 : 10) : T.items).filter(x => x.word !== "");
    const fresh = shuffle(pool.filter(x => !used.includes(x))), missed = x => { const q = state.quiz[T.id]?.[x.id]; return q ? q[1] - q[0] : 0; };
    const target = fresh.sort((a, b) => missed(b) - missed(a))[rnd(3)] || pick(pool); used.push(target);
    const opts = shuffle([target, ...shuffle(pool.filter(x => x !== target)).slice(0, n - 1)]);
    const ask = () => Voice.say(target.kind === "en" ? [["en", "Show me the letter"], ["en", target.glyph + "."]] : target.kind === "hi" ? [["hi", "ढूँढो"], ["hi", target.glyph]] : both(`Show me, ${target.en}`, `ढूँढो, ${target.hi}`));
    const p = el(`<button class="prompt" aria-label="Say it again">${MITHU}</button>`); p.onclick = ask; area.append(p);
    choose(area, opts, x => x === target, { html: face, onWrong: x => Voice.say([...nameParts(x)]).then(() => {}),
      onRight: (x, clean) => { markQuiz(T.id, x.id, clean); levelUp("find." + T.id, clean, 2, 4); sayThen([...introParts(x)], next); } });
    return ask;
  });
};

/* ---------- Trace ---------- */
const TSETS = [{ id: "lines", glyph: "〰︎", en: "Lines", hi: "रेखाएँ" }, { id: "num", glyph: "123", en: "Numbers", hi: "अंक" }, { id: "abc", glyph: "ABC", en: "Letters", hi: "ए बी सी" }, { id: "swar", glyph: "अ आ", en: "Hindi vowels", hi: "स्वर" }, { id: "vyan", glyph: "क ख", en: "Hindi letters", hi: "व्यंजन" }];
PLAY.trace = params => {
  if (!params.set) return pickerScreen("trace", params, TSETS, "#/play/trace?set=");
  let list = params.set === "lines" ? LINES : params.set === "num" ? NUMBERS.slice(0, 9) : topic(params.set).items;
  if (params.only) list = list.filter(x => x.id === params.only);
  let start = params.from ? Math.max(0, list.findIndex(x => x.id === params.from)) : params.only ? 0 : (state.level["trace." + params.set] || 0) % list.length;
  const n = Math.min(params.only ? 1 : 4, list.length);
  rounds("trace", params, n, (area, i, next) => {
    const x = list[(start + i) % list.length], box = el(`<div class="tracebox"></div>`), w = el(`<div class="tword"></div>`);
    if (x.kind === "line") w.innerHTML = label(x); area.append(box, w);
    const talk = () => x.kind === "line" ? say(x.en, x.hi) : Voice.say(nameParts(x));
    const done = () => {
      if (!params.only) { state.level["trace." + params.set] = (start + i + 1) % list.length; save(); } markSeen("trace", x.id); sfx.good(); confetti(16);
      if (x.kind !== "line") w.innerHTML = x.kind === "num" ? `<span>${label(x)}</span>` : `${pic(x.e)}<span ${x.kind === "hi" ? 'lang="hi"' : ""}>${x.word}</span>`;
      sayThen(x.kind === "line" ? praiseParts() : introParts(x), next, 1500);
    };
    x.kind === "hi" ? traceGlyph(box, x.glyph, done) : traceStrokes(box, x.kind === "line" ? x.p : STROKES[x.glyph], done, x);
    return talk;
  });
};
/* English letters, digits, lines: follow each stroke in the right order and direction */
function traceStrokes(box, paths, done, x) {
  box.innerHTML = `<svg class="tr" viewBox="-6 -6 112 112">${paths.map(d => `<path d="${d}" fill="none" stroke="#e6dff3" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}${paths.map(d => `<path class="ink" d="${d}" fill="none" stroke="#f0437a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" visibility="hidden"/>`).join("")}<path class="dash" fill="none" stroke="#2b1b4d" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/><path class="arrow" d="M-3 -4 L4 0 L-3 4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const svg = $("svg", box), inks = $$(".ink", svg), dash = $(".dash", svg), arrow = $(".arrow", svg);
  const guide = document.createElementNS("http://www.w3.org/2000/svg", "circle"); guide.setAttribute("r", 7.5); guide.setAttribute("class", "guide"); guide.setAttribute("fill", "#14804a"); guide.setAttribute("stroke", "#ffc933"); guide.setAttribute("stroke-width", 3); svg.insertBefore(guide, arrow);
  const put = (e, p) => { if (!e) return; const n = el(`<span class="end">${pic(e)}</span>`); n.style.left = (p.x + 6) / 1.12 + "%"; n.style.top = (p.y + 6) / 1.12 + "%"; box.append(n); return n; };
  let s = 0, pos = 0, len, pts, last = null, demo = true, fromEl;
  const place = d => { const L = inks[s], a = L.getPointAtLength(d), b = L.getPointAtLength(Math.min(len, d + 2)), c = L.getPointAtLength(Math.max(0, d - 2)); const q = d + 1 > len ? [c, a] : [a, b]; guide.setAttribute("cx", a.x); guide.setAttribute("cy", a.y); arrow.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${Math.atan2(q[1].y - q[0].y, q[1].x - q[0].x) * 57.3})`); if (fromEl) { fromEl.style.left = (a.x + 6) / 1.12 + "%"; fromEl.style.top = (a.y + 6) / 1.12 + "%"; } };
  const begin = () => { const L = inks[s]; len = L.getTotalLength(); pos = 0; pts = Array.from({ length: Math.ceil(len) + 1 }, (_, i) => L.getPointAtLength(Math.min(i, len))); L.style.strokeDasharray = `0 ${len + 99}`; dash.setAttribute("d", paths[s]); place(0); };
  if (x.kind === "line") { begin(); put(x.to, inks[0].getPointAtLength(1e4)); fromEl = put(x.from, pts[0]); } begin();
  /* show the stroke once, until she touches */
  let t0 = performance.now() + 500, raf; const show = t => { if (!demo) return; const k = (t - t0) / Math.max(900, len * 13); if (k >= 1.15) { demo = false; return place(0); } place(clamp(k, 0, 1) * len); raf = requestAnimationFrame(show); }; raf = requestAnimationFrame(show); onLeave(() => { demo = false; cancelAnimationFrame(raf); });
  const at = e => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 112 - 6, y: (e.clientY - r.top) / r.height * 112 - 6 }; };
  const step = p => { if (s >= paths.length) return; let best = -1; for (let j = pos; j <= Math.min(pts.length - 1, pos + 13); j++) if (Math.hypot(pts[j].x - p.x, pts[j].y - p.y) < 13) best = j;
    if (best > pos) { pos = best; inks[s].setAttribute("visibility", "visible"); inks[s].style.strokeDasharray = `${pos} ${len + 99}`; place(Math.min(pos, len)); }
    if (pos >= pts.length - 5) { inks[s].style.strokeDasharray = "none"; s++; last = null; if (s < paths.length) { sfx.tick(s + 2); begin(); } else { guide.remove(); arrow.remove(); dash.remove(); done(); } } };
  let down = false;
  box.onpointerdown = e => { if (demo) { demo = false; place(0); } down = true; try { box.setPointerCapture(e.pointerId); } catch {} last = at(e); step(last); };
  box.onpointermove = e => { if (!down) return; const p = at(e); if (last) { const n = Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / 4); for (let i = 1; i < n && last; i++) step({ x: last.x + (p.x - last.x) * i / n, y: last.y + (p.y - last.y) * i / n }); } step(p); last = p; };
  box.onpointerup = box.onpointercancel = () => { down = false; last = null; };
}
/* Hindi letters: colour inside the big letter with a finger */
async function traceGlyph(box, glyph, done) {
  const N = 600, mk = () => Object.assign(document.createElement("canvas"), { width: N, height: N }), cv = mk(), mask = mk(), ink = mk(), tmp = mk(); box.append(cv);
  try { await Promise.race([document.fonts.load('700 100px "Baloo 2"', glyph), wait(1500)]); } catch {}
  const g = mask.getContext("2d", { willReadFrequently: true }), font = z => `700 ${z}px "Baloo 2","Kohinoor Devanagari",sans-serif`; g.font = font(300);
  const m = g.measureText(glyph), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, z = 300 * Math.min(500 / w, 480 / h), k = z / 300;
  g.font = font(z); g.fillStyle = "#e0d7f0"; g.fillText(glyph, (N - w * k) / 2 + m.actualBoundingBoxLeft * k, (N - h * k) / 2 + m.actualBoundingBoxAscent * k);
  const data = g.getImageData(0, 0, N, N).data, pts = []; for (let y = 6; y < N; y += 12) for (let x = 6; x < N; x += 12) if (data[(y * N + x) * 4 + 3] > 128) pts.push([x, y]);
  const total = pts.length || 1; let left = pts, last = null, over = false; const R = 40, i = ink.getContext("2d"), t = tmp.getContext("2d"), c = cv.getContext("2d");
  i.strokeStyle = "#f0437a"; i.lineWidth = R * 2; i.lineCap = "round";
  const draw = () => { t.globalCompositeOperation = "source-over"; t.clearRect(0, 0, N, N); t.drawImage(ink, 0, 0); t.globalCompositeOperation = "destination-in"; t.drawImage(mask, 0, 0); c.clearRect(0, 0, N, N); c.drawImage(mask, 0, 0); c.drawImage(tmp, 0, 0); }; draw();
  const to = p => { const a = last || p; i.beginPath(); i.moveTo(a.x, a.y); i.lineTo(p.x + .01, p.y); i.stroke(); const L2 = (p.x - a.x) ** 2 + (p.y - a.y) ** 2 || 1;
    left = left.filter(([x, y]) => { const u = clamp(((x - a.x) * (p.x - a.x) + (y - a.y) * (p.y - a.y)) / L2, 0, 1); return Math.hypot(x - a.x - u * (p.x - a.x), y - a.y - u * (p.y - a.y)) > R; }); last = p; draw();
    if (!over && left.length / total < .1) { over = true; i.fillStyle = "#f0437a"; i.fillRect(0, 0, N, N); draw(); done(); } };
  const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * N, y: (e.clientY - r.top) / r.height * N }; }; let down = false;
  box.onpointerdown = e => { down = true; last = null; try { box.setPointerCapture(e.pointerId); } catch {} to(at(e)); }; box.onpointermove = e => down && to(at(e)); box.onpointerup = box.onpointercancel = () => { down = false; last = null; };
}

/* ---------- Balloons ---------- */
PLAY.pop = params => {
  const T = pick([topic("num"), topic("col"), ...(state.lang === "hi" ? [] : [topic("abc")]), ...(state.lang === "en" ? [] : [topic("swar")])]);
  const pool = T.id === "num" ? T.items.slice(0, 9) : T.id === "col" ? T.items.slice(0, 7) : T.items.filter(x => x.word), target = pick(pool), few = shuffle(pool.filter(x => x !== target)).slice(0, 4);
  const ask = () => Voice.say([...both("Pop", "फोड़ो"), ...nameParts(target)]), st = gscreen("pop", params, { repeat: ask }), need = 5; let got = 0;
  st.innerHTML = `<div class="dotsbar">${"<i></i>".repeat(need)}</div><div class="prompt">${MITHU}<span style="font-size:52px;background:var(--card);border-radius:20px;padding:4px 22px">${face(target)}</span></div><div class="stage" style="width:100%"><div class="sky"></div></div>`; ask();
  const sky = $(".sky"), bs = []; let since = 9, over = false, prev = performance.now(), raf, sinceT = 0;
  const spawn = () => { const x = sinceT >= 2 || Math.random() < .42 ? target : pick(few); sinceT = x === target ? 0 : sinceT + 1;
    const b = el(`<button class="bal" style="--b:${x.hex || pick(["#e5386d", "#6d28d9", "#c2410c", "#1f6fe5", "#15803d"])}"><b>${x.kind === "color" ? "" : x.glyph}</b></button>`); b.setAttribute("aria-label", x.en || x.glyph); sky.append(b);
    const lanes = Math.max(2, Math.floor(sky.clientWidth / (b.offsetWidth + 14))), busy = bs.filter(o => o.y > sky.clientHeight - b.offsetHeight * 1.2).map(o => o.lane), free = [...Array(lanes).keys()].filter(l => !busy.includes(l)); if (!free.length) return b.remove();
    const o = { b, x, lane: pick(free), y: sky.clientHeight + 10, v: sky.clientHeight / (9000 + rnd(2500)), ph: rnd(6) }; o.left = (sky.clientWidth / lanes) * (o.lane + .5) - b.offsetWidth / 2; b.style.transform = `translate(${o.left}px,${o.y}px)`; bs.push(o);
    b.addEventListener("pointerdown", () => { if (over || o.dead) return; if (x === target) { o.dead = true; b.classList.add("gone"); sfx.pop(); setTimeout(() => b.remove(), 230); $$(".dotsbar i")[got++].classList.add("on"); if (got === need) { over = true; later(() => finish(params), 700); } else Voice.say(nameParts(x)); } else { sfx.soft(); b.classList.remove("wob"); void b.offsetWidth; b.classList.add("wob"); Voice.say(nameParts(x)); } }); };
  const loop = t => { const d = Math.min(50, t - prev); prev = t; since += d / 1000; if (since > 1.25 && !over) { since = 0; spawn(); }
    for (let i = bs.length - 1; i >= 0; i--) { const o = bs[i]; o.y -= o.v * d; if (o.dead || o.y < -240) { if (!o.dead) o.b.remove(); bs.splice(i, 1); } else o.b.style.transform = `translate(${o.left + Math.sin(t / 900 + o.ph) * 5}px,${o.y}px)`; } raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop); onLeave(() => cancelAnimationFrame(raf));
};

/* ---------- Feed Mithu: count out loud while dragging ---------- */
PLAY.feed = params => rounds("feed", params, params.count ? 1 : 3, (area, i, next) => {
  const hiN = Math.floor(level("feed", 3, 10)), n = +params.count || Math.max(1, Math.min(hiN, 1 + i + rnd(hiN))), f = pick([["🌶️", "chillies", "chilli", "मिर्च"], ["🍓", "strawberries", "strawberry", "स्ट्रॉबेरी"], ["🌽", "corn cobs", "corn cob", "भुट्टे"], ["🍒", "cherries", "cherry", "चेरी"]]);
  area.innerHTML = `<div class="feed"><div class="bignum">${n}</div><div class="mouth">${MITHU}</div></div><div class="tray">${Array.from({ length: n + (n < 9 ? 1 : 0) }, () => `<span class="drag">${pic(f[0])}</span>`).join("")}</div>`;
  let c = 0; const mouth = $(".mouth", area), ask = () => say(`Give Mithu ${NUM_EN[n - 1].toLowerCase()} ${n === 1 ? f[2] : f[1]}`, `मिट्ठू को ${NUM_HI[n - 1]} ${f[3]} खिलाओ`);
  $$(".drag", area).forEach(d => draggable(d, { targets: () => [mouth], drop: () => { if (c >= n) return false; c++; d.classList.add("placed"); mouth.classList.remove("eat"); void mouth.offsetWidth; mouth.classList.add("eat"); sfx.tick(c); const k = NUMBERS[c - 1];
    if (c === n) { levelUp("feed", true, 3, 10); sayThen([...both(k.en, k.hi), ...both("Yummy! Thank you!", "वाह! धन्यवाद!")], next, 1200); } else Voice.say(both(k.en, k.hi)); return true; } }));
  return ask;
});

/* ---------- Shadows ---------- */
PLAY.shadow = params => rounds("shadow", params, 3, (area, i, next) => {
  const n = i + 2 > 3 ? 3 : i + 2, xs = shuffle(pick(PICT()).items.filter(x => !["🍊", "🍑", "🍐"].includes(x.e))).slice(0, n); let c = 0;
  area.innerHTML = `<div class="shad" style="--n:${n}">${shuffle(xs).map(x => `<div class="slot sh" data-id="${esc(x.id)}">${pic(x.e)}</div>`).join("")}</div><div class="tray">${shuffle(xs).map(x => `<span class="drag" data-id="${esc(x.id)}">${pic(x.e)}</span>`).join("")}</div>`;
  $$(".drag", area).forEach(d => draggable(d, { targets: () => $$(".slot:not(.filled)", area), drop: s => { const x = xs.find(q => q.id === d.dataset.id); if (s.dataset.id !== x.id) { sfx.soft(); return false; } d.classList.add("placed"); s.classList.add("filled"); sfx.good(); ++c === n ? sayThen(nameParts(x), next) : Voice.say(nameParts(x)); return true; } }));
  return () => say("Whose shadow is this? Drag and match!", "यह किसकी परछाईं है? मिलाओ!");
});

/* ---------- Sort ---------- */
PLAY.sort = params => {
  const [A, B] = pick([["fru", "veg"], ["pet", "wil"], ["veh", "bir"], ["fru", "pet"]]).map(topic), a = shuffle(A.items).slice(0, 3), queue = shuffle([...a, ...shuffle(B.items.filter(x => !a.some(q => q.en === x.en))).slice(0, 3)]), st = gscreen("sort", params, { repeat: () => ask() });
  st.innerHTML = `<div class="dotsbar">${"<i></i>".repeat(6)}</div><div class="tray one" style="background:none"></div><div class="baskets">${[A, B].map(t => `<div class="basket" data-t="${t.id}">${pic(t.icon)}<span>${label(t)}</span><div class="in"></div></div>`).join("")}</div>`;
  let k = 0; const ask = () => queue[k] && Voice.say(k ? nameParts(queue[k]) : [...both("Put each one in the right basket.", "सही टोकरी में डालो।"), ...nameParts(queue[0])]);
  const show = () => { const x = queue[k], tray = $(".one"); tray.innerHTML = ""; const d = el(`<span class="drag" style="font-size:1.35em">${pic(x.e)}</span>`); tray.append(d); let miss = 0;
    const right = $(`[data-t="${A.items.includes(x) ? A.id : B.id}"]`); draggable(d, { targets: () => $$(".basket"), drop: t => { if (t !== right) { sfx.soft(); if (++miss > 1) right.classList.add("hot"); return false; } sfx.good(); d.remove(); $$(".basket").forEach(q => q.classList.remove("hot")); $(".in", t).append(el(pic(x.e))); $$(".dotsbar i")[k].classList.add("on"); k++; k < 6 ? later(() => { show(); ask(); }, 450) : later(() => finish(params), 900); return true; } }); };
  show(); ask();
};

/* ---------- Pairs ---------- */
PLAY.memory = params => rounds("memory", params, 3, (area, i, next) => {
  const p = [2, 3, 4][i], xs = shuffle(pick(PICT()).items).slice(0, p), cols = [2, 3, 4][i], tall = innerHeight > innerWidth, n = p === 2 ? 2 : tall ? 2 : cols, m = p * 2 / n; let open = [], found = 0;
  const bd = el(`<div class="board" style="--n:${n};--m:${m}"></div>`);
  shuffle([...xs, ...xs]).forEach(x => { const b = el(`<button class="flip" aria-label="Card">${pic(x.e)}</button>`); b.onclick = () => { if (open.length === 2 || b.classList.contains("up")) return; b.classList.add("up"); sfx.tap(); open.push([b, x]);
    if (open.length === 2) { const [q, r] = open; if (q[1] === r[1]) { q[0].classList.add("ok"); b.classList.add("ok"); sfx.good(); open = []; if (++found === p) return sayThen(nameParts(x), next); } else later(() => { q[0].classList.remove("up"); b.classList.remove("up"); open = []; }, 1300); } Voice.say(nameParts(x)); }; bd.append(b); });
  area.append(bd); return () => say("Find two that are the same!", "एक जैसे दो ढूँढो!");
});

/* ---------- Puzzle ---------- */
PLAY.puzzle = params => { const xs = shuffle([...topic("pet").items, ...topic("wil").items, ...topic("veh").items]); rounds("puzzle", params, 2, (area, i, next) => {
  const x = xs[i], bg = pick(["#bfe6ff", "#ffe08a", "#ffc6dc", "#c9f0b8"]), part = (k, g = "") => `<div class="jig4 ${g}" style="--bg:${bg};left:${k % 2 ? "calc(var(--s)/-2)" : 0};top:${k > 1 ? "calc(var(--s)/-2)" : 0}">${pic(x.e)}</div>`; let c = 0;
  area.innerHTML = `<div class="jigs">${[0, 1, 2, 3].map(k => `<div class="cellq" data-k="${k}">${part(k, "ghost")}</div>`).join("")}</div><div class="pieces">${shuffle([0, 1, 2, 3]).map(k => `<div class="piece drag" data-k="${k}">${part(k)}</div>`).join("")}</div>`;
  $$(".piece", area).forEach(d => draggable(d, { targets: () => $$(".cellq:not(.full)", area), drop: t => { if (t.dataset.k !== d.dataset.k) { sfx.soft(); return false; } d.classList.add("placed"); t.classList.add("full"); t.style.border = 0; $(".jig4", t).classList.remove("ghost"); sfx.tick(c + 2); if (++c === 4) { sfx.good(); $(".jigs", area).classList.add("jig"); sayThen(introParts(x), next, 1400); } return true; } }));
  return () => say("Put the picture together!", "चित्र जोड़ो!");
}); };

/* ---------- What's next / Odd one out ---------- */
PLAY.pattern = params => rounds("pattern", params, 4, (area, i, next) => {
  const u = shuffle(["🔴", "🔵", "⭐", "🍎", "🍌", "🐸", "🌼", "🚗", "💜", "🐥"]).slice(0, 3), base = i < 2 ? [0, 1] : pick([[0, 0, 1], [0, 1, 1], [0, 1, 2]]), reps = base.length === 2 ? 3 : 2, seq = Array.from({ length: base.length * reps }, (_, k) => u[base[k % base.length]]), ans = seq.pop();
  const tr = el(`<div class="train">${seq.map(e => pic(e)).join("")}<span class="q">?</span></div>`); area.append(tr);
  choose(area, shuffle(base.includes(2) ? u : u.slice(0, 2)), x => x === ans, { html: e => pic(e), onRight: () => { $(".q", tr).innerHTML = pic(ans); sayThen(praiseParts(), next); } });
  return () => say("What comes next?", "आगे क्या आएगा?");
});
PLAY.odd = params => rounds("odd", params, 4, (area, i, next) => {
  const [A, B] = shuffle(PICT()), same = shuffle(A.items), out = i < 2 ? { ...same[1] } : pick(B.items.filter(b => !A.items.some(a => a.en === b.en))), rest = i < 2 ? [1, 2, 3].map(() => ({ ...same[0] })) : same.slice(0, 3);
  choose(area, shuffle([out, ...rest]), x => x === out, { html: face, onWrong: x => Voice.say(nameParts(x)), onRight: x => sayThen(nameParts(x), next) });
  return () => say("Which one is different?", "कौन सा अलग है?");
});

/* ---------- Join the dots ---------- */
PLAY.dots = params => { const xs = shuffle(DOTS); rounds("dots", params, 2, (area, i, next) => {
  const x = xs[i], P = x.p; let k = 0, down = false; const box = el(`<div class="tracebox"><svg class="tr dotsv" viewBox="0 0 100 100"><path class="ln" fill="#ffc93300" stroke="#f0437a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>${P.map((p, j) => `<g><circle cx="${p[0]}" cy="${p[1]}" r="6.2" fill="#0369a1"/><text x="${p[0]}" y="${p[1]}" fill="#fff">${j + 1}</text></g>`).join("")}</svg></div>`); area.append(box);
  const svg = $("svg", box), ln = $(".ln", svg), gs = $$("g", svg), cs = $$("circle", svg), glow = () => cs.forEach((c, j) => { c.setAttribute("fill", j < k ? "#34b858" : j === k ? "#ffc933" : "#0369a1"); c.setAttribute("r", j === k ? 7.8 : 6.2); $("text", gs[j]).setAttribute("fill", j === k ? "#2b1b4d" : "#fff"); }); glow();
  const hit = e => { if (k >= P.length) return; const r = svg.getBoundingClientRect(), X = (e.clientX - r.left) / r.width * 100, Y = (e.clientY - r.top) / r.height * 100; if (Math.hypot(X - P[k][0], Y - P[k][1]) > 11) return; const q = NUMBERS[k]; k++; ln.setAttribute("d", "M" + P.slice(0, k).map(p => p.join(" ")).join("L") + (k === P.length ? "Z" : "")); sfx.tick(k); glow();
    if (k === P.length) { ln.setAttribute("fill", "#ffc933"); gs.forEach(g => g.remove()); const n = el(`<span class="end" style="left:50%;top:55%;font-size:34cqw">${pic(x.e)}</span>`); box.append(n); sfx.good(); sayThen(both(x.en, x.hi), next, 1700); } else Voice.say(both(q.en, q.hi)); };
  box.onpointerdown = e => { down = true; hit(e); }; box.onpointermove = e => down && hit(e); box.onpointerup = box.onpointercancel = box.onpointerleave = () => down = false;
  return () => say("Join the dots! Start at one.", "बिंदु जोड़ो! एक से शुरू करो।");
}); };

/* ---------- Paint ---------- */
PLAY.paint = params => {
  const cols = COLORS.slice(0, 9), stamps = ["🌸", "⭐", "🦋", "❤️"], st = gscreen("paint", params, { repeat: () => say("Paint anything you like!", "जो मन करे, वो बनाओ!") }); let cur = cols[0], stamp = null;
  st.innerHTML = `<div class="sketch"><canvas></canvas></div><div class="pal">${cols.map(c => `<button data-c="${c.id}" style="--k:${c.hex}" aria-label="${c.en}"></button>`).join("")}${stamps.map(s => `<button data-s="${s}" aria-label="Stamp">${s}</button>`).join("")}<button id="clr" aria-label="Clear">${ICON.bin}</button><button id="fin" style="--k:#14804a" aria-label="Finished">${ICON.tick}</button></div>`;
  const cv = $("canvas", st), c = cv.getContext("2d"), live = new Map(); let D = 1;
  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; D = Math.min(2, devicePixelRatio || 1); if (!w || (cv.width === Math.round(w * D) && cv.height === Math.round(h * D))) return; const old = document.createElement("canvas"); old.width = cv.width; old.height = cv.height; old.getContext("2d").drawImage(cv, 0, 0); cv.width = Math.round(w * D); cv.height = Math.round(h * D); c.drawImage(old, 0, 0); c.lineCap = c.lineJoin = "round"; };
  cv.width = cv.height = 1; fit(); const ro = new ResizeObserver(fit); ro.observe(cv); onLeave(() => ro.disconnect());
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * D, (e.clientY - r.top) * D]; }, line = (a, b) => { c.strokeStyle = cur.hex; c.lineWidth = 20 * D; c.beginPath(); c.moveTo(...a); c.lineTo(b[0] + .01, b[1]); c.stroke(); };
  cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch {} const p = at(e); if (stamp) { sfx.pop(); c.font = `${74 * D}px "Apple Color Emoji","Noto Color Emoji",sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; return c.fillText(stamp, ...p); } live.set(e.pointerId, p); line(p, p); };
  cv.onpointermove = e => { const a = live.get(e.pointerId); if (!a) return; const p = at(e); line(a, p); live.set(e.pointerId, p); }; cv.onpointerup = cv.onpointercancel = e => live.delete(e.pointerId);
  const mark = b => { $$(".pal button").forEach(x => x.classList.toggle("on", x === b)); }; mark($(".pal button"));
  $$(".pal [data-c]").forEach(b => b.onclick = () => { stamp = null; cur = cols.find(x => x.id === b.dataset.c); mark(b); sfx.tap(); say(cur.en, cur.hi); }); $$(".pal [data-s]").forEach(b => b.onclick = () => { stamp = b.dataset.s; mark(b); sfx.pop(); });
  $("#clr").onclick = () => { c.clearRect(0, 0, cv.width, cv.height); sfx.soft(); }; $("#fin").onclick = () => finish(params); say("Paint anything you like!", "जो मन करे, वो बनाओ!");
};

/* ---------- Piano ---------- */
PLAY.piano = params => {
  const K = ["#e8262d", "#ff8a1f", "#e0ae00", "#25a244", "#13a5b5", "#1f6fe5", "#8b3fd9", "#ff5c93"], st = gscreen("piano", params, { repeat: () => say("Follow the light!", "चमकती पट्टी दबाओ!") }); let tune = null, k = 0;
  st.innerHTML = `<div class="pal">${TUNES.map((t, i) => `<button data-i="${i}" aria-label="${t.name}" style="width:68px;height:68px;font-size:38px">${t.e}</button>`).join("")}</div><div class="keys">${K.map((c, i) => `<button style="--k:${c};--i:${i}" aria-label="Note ${i + 1}">${"●"}</button>`).join("")}</div>`;
  const ks = $$(".keys button"), lit = () => ks.forEach((b, i) => { b.classList.remove("lit"); if (tune && tune.n[k] === i) { void b.offsetWidth; b.classList.add("lit"); } });
  ks.forEach((b, i) => { b.addEventListener("pointerdown", () => { wake(); sfx.key(i); b.classList.add("down"); if (tune && tune.n[k] === i) { k++; lit(); if (k === tune.n.length) { tune = null; later(() => finish(params), 900); } } }); ["pointerup", "pointerleave", "pointercancel"].forEach(n => b.addEventListener(n, () => b.classList.remove("down"))); });
  $$(".pal button").forEach(b => b.onclick = () => { tune = TUNES[b.dataset.i]; k = 0; $$(".pal button").forEach(x => x.classList.toggle("on", x === b)); lit(); say("Follow the light!", "चमकती पट्टी दबाओ!"); }); say("Play some music!", "संगीत बजाओ!");
};

/* ---------- Move: off the sofa ---------- */
PLAY.move = params => { const n = +params.n || 4, ms = shuffle(MOVES), h = pick(HUNTS); rounds("move", params, n, (area, i, next) => {
  const hunt = i === n - 1, x = hunt ? h : ms[i]; area.innerHTML = `<div class="moveIcon">${pic(x.e)}</div><div class="moveT">${label(x)}</div><div class="row" style="min-height:130px"><button class="big" aria-label="${hunt ? "Found it" : "Start"}">${hunt ? ICON.tick : ICON.next}</button></div>`;
  const b = $(".big", area); b.onclick = async () => { sfx.good(); if (hunt) { b.disabled = true; return sayThen(praiseParts(), next, 1300); }
    const row = $(".row", area); let dead = false; onLeave(() => dead = true); for (let c = 1; c <= x.n; c++) { row.innerHTML = `<div class="bignum" style="font-size:120px">${c}</div>`; sfx.tick(c); await Promise.all([Voice.say(state.lang === "hi" ? [["hi", NUM_HI[c - 1]]] : [["en", NUM_EN[c - 1]]]), wait(1150)]); if (dead) return; } sayThen(praiseParts(), next, 1200); };
  return () => say(x.en, x.hi);
}); };
