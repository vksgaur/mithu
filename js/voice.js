/* Family voice recordings. Saved only on this device; Mithu's voice fills in for anything not recorded. */
/* each word has an English clip and a separate Hindi clip; letters belong to one language already */
TOPICS.forEach(t => t.items.forEach(x => Object.defineProperty(x, "key", { enumerable: true, get: () => t.id + ":" + x.id + (["abc", "swar", "vyan"].includes(t.id) ? "" : "@" + state.lang) })));
const myClips = () => TOPICS.filter(inLang).reduce((n, t) => n + t.items.filter(x => Rec.have.has(x.key)).length, 0);

const Rec = {
  have: new Set(), db: null, cache: new Map(), src: null, RATE: 24000,
  open() {
    return this.ready ||= new Promise((ok, no) => {
      const q = indexedDB.open("mithu-voice", 1);
      q.onupgradeneeded = () => q.result.createObjectStore("clips");
      q.onsuccess = () => { this.db = q.result; const k = this.db.transaction("clips").objectStore("clips").getAllKeys(); k.onsuccess = () => { k.result.forEach(x => this.have.add(x)); ok(); }; k.onerror = no; };
      q.onerror = no;
    });
  },
  run(mode, f) { return this.open().then(() => new Promise((ok, no) => { const t = this.db.transaction("clips", mode), r = f(t.objectStore("clips")); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); })); },
  async put(key, pcm) { await this.run("readwrite", s => s.put(pcm, key)); this.have.add(key); this.cache.delete(key); },
  async del(key) { await this.run("readwrite", s => s.delete(key)); this.have.delete(key); this.cache.delete(key); },
  stop() { const s = this.src; this.src = null; try { s?.stop(); } catch {} },
  /* true when the clip was played (or interrupted), false when Mithu should speak instead */
  async play(key, wanted = () => true) {
    try {
      wake(); if (!ac) return false;
      if (ac.state !== "running") await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 400))]);
      if (ac.state !== "running") return false;
      let b = this.cache.get(key);
      if (!b) {
        const pcm = await this.run("readonly", s => s.get(key)); if (!pcm) return false;
        b = ac.createBuffer(1, pcm.length, this.RATE); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = pcm[i] / 32768;
        if (this.cache.size > 60) this.cache.clear(); this.cache.set(key, b);
      }
      if (!wanted()) return true;
      await new Promise(done => { const s = this.src = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.onended = done; document.body.classList.add("talking"); s.start(); setTimeout(done, b.duration * 1000 + 600); });
      return true;
    } catch { return false; }
  },
  /* cut the silence at both ends and even out the loudness; null when nothing was heard */
  async tidy(blob) {
    const raw = await ac.decodeAudioData(await blob.arrayBuffer()), off = new OfflineAudioContext(1, Math.ceil(raw.duration * this.RATE), this.RATE), s = off.createBufferSource();
    s.buffer = raw; s.connect(off.destination); s.start(); const x = (await off.startRendering()).getChannelData(0), W = 240, lv = [];
    for (let i = 0; i + W <= x.length; i += W) { let e = 0; for (let k = i; k < i + W; k++) e += x[k] * x[k]; lv.push(Math.sqrt(e / W)); }
    const top = lv.reduce((a, b) => Math.max(a, b), 0); if (top < .008) return null;
    const gate = Math.max(.004, top * .07), a = Math.max(0, lv.findIndex(v => v > gate) - 8) * W, z = Math.min(x.length, (lv.length - [...lv].reverse().findIndex(v => v > gate) + 15) * W), cut = x.subarray(a, z);
    let peak = 0; for (const v of cut) peak = Math.max(peak, Math.abs(v));
    const gain = Math.min(8, .9 / peak), out = new Int16Array(cut.length), F = 240;
    for (let i = 0; i < cut.length; i++) out[i] = Math.max(-1, Math.min(1, cut[i] * gain * Math.min(1, i / F, (cut.length - i) / F))) * 32767;
    return out;
  },
};
Rec.open().catch(() => {});
const session = type => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} };
session("playback"); /* newer iPhones: recordings and effects play even in silent mode */

/* ---------- recording screen for grown-ups ---------- */
ROUTES.record = tid => {
  const side = state.lang === "hi" ? "Hindi" : "English", asked = topic(tid), T = asked && inLang(asked) ? asked : topic(state.lang === "hi" ? "swar" : "abc"), items = T.items; let i = Math.max(0, items.findIndex(x => !Rec.have.has(x.key))), stream = null, mr = null, limit, busy = false, gone = false;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), installed = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  const words = x => introBase(x).filter(p => p[1] !== x.s && p[1] !== x.sh).map(p => p[1].replace(/^(\S+), for /, "$1 for ")).join(", ");
  app.innerHTML = `<div class="pwrap"><main class="parents record"><header class="bar"><button class="round" id="back" aria-label="Back">${ICON.prev}</button><h1>Record in ${side}</h1></header>
    ${ios && !installed ? `<p class="warn"><b>Add Mithu to the Home Screen first.</b> The installed app keeps its own recordings, and Safari can delete them if the page isn't opened for a week. Tap Share, then Add to Home Screen, and record there.</p>` : ""}
    <div class="set"><label for="tp">Topic</label><select id="tp">${TOPICS.filter(inLang).map(t => `<option value="${t.id}" ${t === T ? "selected" : ""}>${t.en}</option>`).join("")}</select></div>
    <section class="booth"><div class="bcard" id="bc"></div><p class="bsay" id="bs"></p><button class="mic" id="mic"><i></i><span></span></button><p class="bmsg" id="bm" role="status"></p>
    <div class="seg"><button id="pv">Previous</button><button id="ply">Play</button><button id="del">Delete</button><button id="nx">Next</button></div></section>
    <p id="cnt"></p><div class="chips"></div>
    <p>Recordings stay on this device. They are not uploaded, so record on each phone or iPad she uses. Anything you skip is spoken by Mithu. You are recording the ${side} side; to record the other language, switch the language in the grown-ups' corner first.</p></main></div>`;
  const msg = t => { if (!gone) $("#bm").textContent = t; };
  const mic = on => { const b = $("#mic"); if (!b) return; b.classList.toggle("live", on); $("span", b).textContent = on ? "Tap when finished" : Rec.have.has(items[i].key) ? "Record again" : "Tap and speak"; };
  const draw = () => {
    if (gone) return; const x = items[i], has = Rec.have.has(x.key);
    $("#bc").innerHTML = x.kind === "pair" ? pic(x.a.e) + pic(x.b.e) : (x.kind === "en" || x.kind === "hi" || x.kind === "num" ? face(x) : "") + (x.kind === "color" ? face(x) : pic(x.e));
    $("#bs").textContent = `Say: “${words(x)}”`; $("#ply").disabled = $("#del").disabled = !has; $("#pv").disabled = !i; $("#nx").disabled = i === items.length - 1; mic(false);
    $("#cnt").textContent = `${items.filter(q => Rec.have.has(q.key)).length} of ${items.length} recorded in ${T.en}`;
    $(".chips").innerHTML = items.map((q, k) => `<button data-k="${k}" class="${Rec.have.has(q.key) ? "has" : ""}" aria-current="${k === i}" aria-label="${esc(q.word || q.en || q.glyph)}${Rec.have.has(q.key) ? ", recorded" : ""}">${q.kind === "pair" ? pic(q.a.e) : face(q)}</button>`).join("");
    $$(".chips button").forEach(b => b.onclick = () => move(+b.dataset.k));
  };
  const move = k => { if (busy || mr) return; Voice.stop(); i = k; msg(""); draw(); };
  const start = async () => {
    busy = true; Voice.stop(); wake(); msg("Getting the microphone ready. Tap Allow if asked."); $("#mic").disabled = true;
    try {
      session("play-and-record"); stream ||= await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: true, autoGainControl: true, echoCancellation: false } });
      if (gone) return shut();
      const x = items[i], bits = []; mr = new MediaRecorder(stream); mr.ondataavailable = e => e.data.size && bits.push(e.data);
      mr.onstart = () => { mic(true); msg("Speak now"); limit = setTimeout(stop, 7000); };
      mr.onstop = async () => { clearTimeout(limit); const type = mr.mimeType; mr = null; if (gone) return; busy = true; mic(false); msg("Saving");
        try { const pcm = await Rec.tidy(new Blob(bits, { type })); if (!pcm) msg("That was too quiet to hear. Try again, closer to the phone."); else { await Rec.put(x.key, pcm); navigator.storage?.persist?.().catch(() => {}); draw(); msg("Saved. This is what she will hear."); session("playback"); Rec.play(x.key).then(() => document.body.classList.remove("talking")); } }
        catch { msg("That recording could not be saved. Please try again."); } busy = false; };
      mr.start();
    } catch (e) { mr = null; msg(e.name === "NotAllowedError" ? "The microphone is blocked. Allow it for this site in your browser or phone settings, then try again." : "No microphone could be used on this device."); }
    busy = false; if (!gone) $("#mic").disabled = false;
  };
  const stop = () => { if (mr?.state === "recording") mr.stop(); }, shut = () => { stream?.getTracks().forEach(t => t.stop()); stream = null; };
  onLeave(() => { gone = true; clearTimeout(limit); stop(); shut(); session("playback"); });
  $("#mic").onclick = () => mr ? stop() : busy || start();
  $("#ply").onclick = () => { if (!mr && !busy) Voice.say([["rec", items[i].key, []]]); };
  $("#del").onclick = async () => { if (mr || busy || !confirm("Delete this recording? Mithu will say it instead.")) return; Voice.stop(); await Rec.del(items[i].key); msg("Deleted."); draw(); };
  $("#pv").onclick = () => move(i - 1); $("#nx").onclick = () => move(i + 1); $("#back").onclick = () => go("#/parents"); $("#tp").onchange = e => go("#/record/" + e.target.value);
  draw(); Rec.open().then(() => { if (!gone && !mr && !busy) { const k = items.findIndex(x => !Rec.have.has(x.key)); i = k < 0 ? 0 : k; draw(); } }, () => msg("This browser is not letting the app save recordings. Private browsing can cause this."));
};
