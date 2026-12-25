/* Hand-drawn pictures: Mithu the parrot, plus foods that have no emoji. */
const MITHU = `<svg class="mithu" viewBox="0 0 200 244" aria-hidden="true">
<g class="m-body">
<path d="M66 150 L34 232 Q50 246 64 234 L98 176Z" fill="#14804a"/><path d="M80 160 L58 236 Q72 244 80 234 L104 180Z" fill="#1c9c56"/>
<ellipse cx="98" cy="142" rx="45" ry="58" transform="rotate(10 98 142)" fill="#34b858"/>
<ellipse cx="116" cy="148" rx="25" ry="42" transform="rotate(8 116 148)" fill="#a5e66b"/>
<path d="M98 34 Q92 12 106 8 Q106 22 112 30 Q114 14 126 14 Q120 26 122 36Z" fill="#1c9c56"/>
<circle cx="112" cy="72" r="41" fill="#34b858"/>
<path d="M76 97 Q112 126 149 95" fill="none" stroke="#2b1b4d" stroke-width="5" stroke-linecap="round"/>
<path d="M75 103 Q112 134 150 101" fill="none" stroke="#ff5c93" stroke-width="8" stroke-linecap="round"/>
<path class="m-jaw" d="M141 82 Q156 86 157 100 Q142 103 136 90Z" fill="#a81f1f"/>
<path d="M143 54 Q184 54 172 100 Q162 84 140 85Z" fill="#ee3a32"/><path d="M150 60 Q166 61 168 74" fill="none" stroke="#ff8f7d" stroke-width="4" stroke-linecap="round"/>
<g class="m-eye"><circle cx="122" cy="64" r="13" fill="#fff"/><circle cx="126" cy="65" r="7.5" fill="#2b1b4d"/><circle cx="129" cy="61" r="2.6" fill="#fff"/></g>
<circle cx="122" cy="87" r="6" fill="#ff8fb3" opacity=".7"/>
<path class="m-wing" d="M72 112 Q42 160 82 194 Q116 162 100 116Q86 102 72 112Z" fill="#14804a"/>
<path d="M98 198 v16 m-9 0 h19 M120 196 v18 m-9 0 h19" stroke="#ff9f1c" stroke-width="7" stroke-linecap="round" fill="none"/>
</g></svg>`;

const S = inner => `<svg viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
const ART = {
  pomegranate: S(`<path d="M42 20 L38 6 L47 12 L52 4 L57 12 L66 6 L61 20Z" fill="#c21d3e"/><circle cx="51" cy="55" r="38" fill="#e0294f"/><path d="M50 34 Q78 36 76 62 Q62 80 42 72 Q30 48 50 34Z" fill="#ffe3c2"/><g fill="#b3123a"><circle cx="50" cy="46" r="6"/><circle cx="63" cy="48" r="6"/><circle cx="46" cy="59" r="6"/><circle cx="58" cy="61" r="6"/><circle cx="69" cy="60" r="5"/><circle cx="53" cy="72" r="5"/></g>`),
  tamarind: S(`<path d="M22 14 Q12 30 24 40 Q14 54 30 62 Q28 80 48 80 Q58 96 72 84 Q90 84 84 68 Q70 72 66 62 Q52 62 52 48 Q40 44 44 30 Q42 12 22 14Z" fill="#9a5a2c"/><path d="M27 22 Q24 32 33 40 Q30 52 42 58 Q46 72 60 74" fill="none" stroke="#c98a52" stroke-width="5" stroke-linecap="round"/><path d="M24 15 L16 5" stroke="#5c3a1c" stroke-width="5" stroke-linecap="round"/>`),
  papaya: S(`<path d="M50 6 Q66 10 72 38 Q86 70 68 88 Q50 100 32 88 Q14 70 28 38 Q34 10 50 6Z" fill="#f0a229"/><path d="M50 14 Q62 18 66 42 Q78 68 63 82 Q50 91 37 82 Q22 68 34 42 Q38 18 50 14Z" fill="#ff7a45"/><path d="M50 36 Q62 50 60 68 Q50 82 40 68 Q38 50 50 36Z" fill="#ffc08a"/><g fill="#2f2a33"><circle cx="50" cy="48" r="4"/><circle cx="45" cy="57" r="4"/><circle cx="55" cy="58" r="4"/><circle cx="49" cy="67" r="4"/></g>`),
  guava: S(`<path d="M50 16 Q74 18 82 46 Q88 84 50 90 Q12 84 18 46 Q26 18 50 16Z" fill="#8fcf4d"/><path d="M50 26 Q68 28 73 50 Q76 78 50 81 Q24 78 27 50 Q32 28 50 26Z" fill="#fff1dc"/><circle cx="50" cy="55" r="17" fill="#ff8f9c"/><g fill="#fff6d8"><circle cx="44" cy="49" r="3"/><circle cx="55" cy="47" r="3"/><circle cx="59" cy="57" r="3"/><circle cx="50" cy="60" r="3"/><circle cx="42" cy="60" r="3"/></g><path d="M50 17 Q50 8 58 4" stroke="#6b4a26" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M56 12 Q72 0 82 12 Q70 20 56 12Z" fill="#3c9a45"/>`),
  pumpkin: S(`<path d="M46 26 Q44 12 56 6 L62 12 Q54 16 56 26Z" fill="#4e8a3a"/><ellipse cx="26" cy="58" rx="20" ry="30" fill="#e8780f"/><ellipse cx="74" cy="58" rx="20" ry="30" fill="#e8780f"/><ellipse cx="38" cy="58" rx="18" ry="33" fill="#f88f1f"/><ellipse cx="62" cy="58" rx="18" ry="33" fill="#f88f1f"/><ellipse cx="50" cy="58" rx="13" ry="34" fill="#ffa63d"/>`),
  okra: S(`<g transform="rotate(38 50 50)"><path d="M38 26 H62 Q62 66 50 98 Q38 66 38 26Z" fill="#5cb04a"/><path d="M46 28 Q46 64 50 92 M55 28 Q56 60 51 90" stroke="#3a8a38" stroke-width="3" fill="none"/><path d="M34 28 Q34 14 45 14 L46 2 H54 L55 14 Q66 14 66 28Z" fill="#3a8a38"/></g>`),
  cauliflower: S(`<path d="M50 92 Q8 90 8 46 Q24 44 34 62 L66 62 Q76 44 92 46 Q92 90 50 92Z" fill="#4fae4c"/><g fill="#fff6df" stroke="#eadbb5" stroke-width="2"><circle cx="28" cy="44" r="15"/><circle cx="72" cy="44" r="15"/><circle cx="40" cy="28" r="16"/><circle cx="61" cy="28" r="16"/><circle cx="50" cy="46" r="18"/><circle cx="37" cy="58" r="12"/><circle cx="63" cy="58" r="12"/></g><path d="M50 92 Q26 84 20 60 M50 92 Q74 84 80 60 M50 92 V70" stroke="#2f8a3c" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  jug: S(`<path d="M70 34 Q96 32 92 56 Q88 74 70 72" fill="none" stroke="#1f6fe5" stroke-width="9" stroke-linecap="round"/><path d="M24 16 L12 10 Q14 26 27 32 Q16 48 18 68 Q20 92 48 92 Q76 92 78 68 Q80 48 68 32 L70 14Z" fill="#4a94f7"/><path d="M20 56 Q48 64 78 56 Q82 91 48 92 Q16 90 20 56Z" fill="#1f6fe5"/><path d="M30 42 Q26 54 28 68" fill="none" stroke="#cfe4ff" stroke-width="6" stroke-linecap="round"/>`),
  yak: S(`<path d="M30 30 Q8 30 8 8 Q20 18 36 20Z M70 30 Q92 30 92 8 Q80 18 64 20Z" fill="#efe2c4" stroke="#b39a6b" stroke-width="2"/><path d="M22 36 Q8 34 6 44 Q14 52 26 46Z M78 36 Q92 34 94 44 Q86 52 74 46Z" fill="#5a3a24"/><path d="M50 14 Q80 14 80 46 L86 74 L76 70 L74 86 L64 78 L58 94 L50 84 L42 94 L36 78 L26 86 L24 70 L14 74 L20 46 Q20 14 50 14Z" fill="#6b452b"/><path d="M50 36 Q68 38 66 60 Q66 80 50 80 Q34 80 34 60 Q32 38 50 36Z" fill="#8a5c3b"/><ellipse cx="50" cy="69" rx="16" ry="12" fill="#e8c9a6"/><circle cx="44" cy="68" r="2.8" fill="#4a2e1c"/><circle cx="56" cy="68" r="2.8" fill="#4a2e1c"/><path d="M44 75 Q50 79 56 75" fill="none" stroke="#4a2e1c" stroke-width="2.4" stroke-linecap="round"/><circle cx="39" cy="50" r="5" fill="#fff"/><circle cx="61" cy="50" r="5" fill="#fff"/><circle cx="40" cy="51" r="3" fill="#2b1b4d"/><circle cx="60" cy="51" r="3" fill="#2b1b4d"/><path d="M34 20 Q40 42 46 26 Q50 44 55 26 Q60 42 66 20 Q50 10 34 20Z" fill="#4a2e1c"/>`),
  circle: S(`<circle cx="50" cy="50" r="42" fill="#ff5c5c"/>`),
  square: S(`<rect x="11" y="11" width="78" height="78" rx="4" fill="#2f7df6"/>`),
  triangle: S(`<path d="M50 9 L93 87 H7Z" fill="#ffb400" stroke="#ffb400" stroke-width="5" stroke-linejoin="round"/>`),
  rectangle: S(`<rect x="5" y="24" width="90" height="52" rx="4" fill="#22a861"/>`),
  star: S(`<path d="M50 5 L63 36 L96 39 L71 61 L79 94 L50 76 L21 94 L29 61 L4 39 L37 36Z" fill="#ffc21a"/>`),
  heart: S(`<path d="M50 90 C-8 50 14 8 40 14 Q48 17 50 27 Q52 17 60 14 C86 8 108 50 50 90Z" fill="#f0437a"/>`),
  oval: S(`<ellipse cx="50" cy="50" rx="44" ry="29" fill="#9155e8"/>`),
  diamond: S(`<path d="M50 5 L84 50 L50 95 L16 50Z" fill="#13b5c4"/>`),
  hexagon: S(`<path d="M27 11 H73 L96 50 L73 89 H27 L4 50Z" fill="#f47b20"/>`),
  crescent: S(`<path d="M64 8 A44 44 0 1 0 92 66 A36 36 0 1 1 64 8Z" fill="#6a78f0"/>`),
};
