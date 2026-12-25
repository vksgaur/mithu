# Mithu: learn and play

A talking parrot teaches a 3 to 5 year old numbers, ABC, Hindi letters, colours, shapes, fruits, vegetables, animals and more, with 14 hands-on activities. It has a separate English side and Hindi side that never mix.

- Plain HTML, CSS and JavaScript. No build step, no accounts, no ads, no tracking.
- Progress is saved only on the device being used.
- Works offline after the first visit and can be installed to the home screen.

**Run it on this computer:** `python3 -m http.server 8420`, then open http://localhost:8420

**Add words:** edit `js/data.js`. Each row is `it("picture", "English", "हिन्दी")`.

**After any change:** raise the number in `CACHE` at the top of `sw.js`. Phones pick up the update the next time or two they open the app.
