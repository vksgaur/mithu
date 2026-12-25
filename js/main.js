document.addEventListener("contextmenu", e => { if (!e.target.closest("input")) e.preventDefault(); });
document.addEventListener("gesturestart", e => e.preventDefault());
document.addEventListener("visibilitychange", () => { if (document.hidden) { Voice.stop(); save(); } });
render();
/* offline: keep the app and its lettering on the device */
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.search.includes("sw"))) {
  navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then(async () => {
    await document.fonts.ready; const c = await caches.open("mithu-fonts");
    for (const r of performance.getEntriesByType("resource")) if (/fonts\.(googleapis|gstatic)\.com/.test(r.name) && !(await c.match(r.name))) fetch(r.name, { mode: "cors" }).then(x => x.ok && c.put(r.name, x)).catch(() => {});
  }).catch(() => {});
}
