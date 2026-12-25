/* Grown-ups' corner: settings, progress, how to teach with it. */
ROUTES.parents = () => {
  Voice.load(); const hiV = Voice.find("hi"), enV = Voice.find("en"), seg = (k, opts) => `<div class="seg" data-k="${k}">${opts.map(([v, t]) => `<button data-v='${JSON.stringify(v)}' aria-pressed="${state[k] === v}">${t}</button>`).join("")}</div>`;
  const mins = Object.entries(state.days).slice(-7).map(([d, m]) => `<li>${new Date(d.replace(/-/g, "/")).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}: ${Math.max(1, Math.round(m))} min</li>`).join("");
  const hard = TOPICS.filter(inLang).flatMap(t => Object.entries(state.quiz[sideKey(t.id)] || {}).filter(([, v]) => v[1] > v[0]).map(([i]) => t.items.find(x => x.id === i))).filter(Boolean).slice(0, 14);
  app.innerHTML = `<div class="pwrap"><main class="parents"><header class="bar"><button class="round" id="back" aria-label="Home">${ICON.home}</button><h1>For grown-ups</h1></header>
  ${hiV ? "" : `<p class="warn"><b>No Hindi voice found on this device.</b> Hindi words will be silent until you add one. iPhone or iPad: Settings, Accessibility, Spoken Content, Voices, Hindi. Android: Settings, search “text-to-speech”, install Hindi voice data. Mac: System Settings, Accessibility, Spoken Content. Then reopen the app.</p>`}
  <div class="set"><label for="nm">Her name, for greetings and praise</label><input id="nm" maxlength="20" autocomplete="off" value="${esc(state.name)}" placeholder="Type her name"></div>
  <div class="set"><span>Language she is learning in</span>${seg("lang", [["en", "English"], ["hi", "हिन्दी"]])}</div>
  <div class="set"><span>Small letters on ABC cards</span>${seg("small", [[false, "Hide"], [true, "Show"]])}</div>
  <div class="set"><span>Speaking speed</span>${seg("rate", [[.65, "Slow"], [.8, "Normal"], [.95, "Fast"]])}</div>
  <div class="set"><span>Mithu gets sleepy after</span>${seg("timer", [[10, "10 min"], [20, "20 min"], [30, "30 min"], [0, "Never"]])}</div>
  <div class="set"><span>Sound effects</span>${seg("sfx", [[true, "On"], [false, "Off"]])}</div>
  <div class="set"><span>Voices: ${esc(enV?.name || "device default")}${hiV ? ", " + esc(hiV.name) : ""}</span><div class="seg"><button id="tst">Test voices</button></div></div>
  <div class="set"><span>Your own voice: ${myClips() ? myClips() + " recorded in " + (state.lang === "hi" ? "Hindi" : "English") : "nothing recorded yet in " + (state.lang === "hi" ? "Hindi" : "English")}</span><div class="seg"><button id="rec">Record your voice</button></div></div>
  <h2>What she has seen in ${state.lang === "hi" ? "Hindi" : "English"}</h2><div class="prog">${TOPICS.filter(inLang).map(t => { const n = Object.keys(state.seen[sideKey(t.id)] || {}).length; return `<span>${t.en}</span><div><i style="width:${n / t.items.length * 100}%"></i></div><span>${n}/${t.items.length}</span>`; }).join("")}</div>
  ${hard.length ? `<h2>Worth practising</h2><p>She missed these more often than she found them: ${hard.map(x => x.glyph ? esc(x.glyph) : label(x)).join(", ")}.</p>` : ""}
  ${mins ? `<h2>Time played</h2><ul>${mins}</ul>` : ""}
  <h2>How to use it with her</h2><ul>
  <li><b>Sit with her.</b> Ask “what's that?” before Mithu says it. Your talk teaches more than the screen does.</li>
  <li><b>Start with “Today with Mithu”.</b> It is a short path: move, one letter, writing, counting, a game. Then let her choose.</li>
  <li><b>One language at a time.</b> The English side and the Hindi side are separate and never mix. Press and hold English / हिन्दी on the home screen to switch. Progress and recordings are kept apart for each side.</li>
  <li><b>Adding Hindi later.</b> Start with a topic she already names easily in English, such as fruits, and play only that topic on the Hindi side for a few days.</li>
  <li><b>Stop while it is still fun.</b> One or two short sessions a day is plenty at this age.</li>
  <li><b>Take it off the screen.</b> Saw a mango? Cut one. Traced अ? Draw it in atta. Counted five? Bring five spoons.</li>
  <li><b>Praise the trying.</b> “You kept going!” works better than “you're so clever”.</li>
  <li><b>Repeat happily.</b> Asking for the same card ten times is how she learns.</li>
  <li><b>Hindi writing.</b> The app checks that she fills the letter, not the stroke order. Show her the order with your own finger first.</li></ul>
  <h2>Put it on a phone, iPad or Mac</h2><ul><li>iPhone and iPad: open in Safari, tap Share, then Add to Home Screen.</li><li>Android: open in Chrome, menu, then Install app.</li><li>Mac: Safari, File menu, Add to Dock. Chrome: the install icon in the address bar.</li><li>To keep her inside the app: Guided Access on iPhone and iPad, App pinning on Android.</li><li>No sound effects on an iPhone? Turn off silent mode.</li></ul>
  <h2>Privacy</h2><p>No ads, accounts or tracking. Her name, stickers, progress and your voice recordings stay on this device, so each phone keeps its own. The lettering is loaded from Google Fonts the first time you open the app.</p>
  <p style="margin-top:26px"><button class="link" id="rs">Clear her name and progress (keeps recordings)</button></p></main></div>`;
  $("#back").onclick = () => go("#/"); $("#nm").oninput = e => { state.name = e.target.value.trim(); save(); };
  $$(".seg[data-k] button").forEach(b => b.onclick = () => { const k = b.parentNode.dataset.k; if (k === "lang") { setLang(JSON.parse(b.dataset.v)); return render(); } state[k] = JSON.parse(b.dataset.v); save(); $$("button", b.parentNode).forEach(x => x.setAttribute("aria-pressed", x === b)); });
  $("#tst").onclick = () => Voice.say([["en", `Hello${state.name ? ", " + state.name : ""}! A for apple.`], ["hi", "नमस्ते! क से कबूतर।"]]);
  $("#rec").onclick = () => go("#/record");
  $("#rs").onclick = () => { if (confirm("Clear her name, stickers and progress on this device?")) { state = FRESH(); save(); render(); } };
};
