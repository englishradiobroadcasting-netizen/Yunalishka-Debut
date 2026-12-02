/* =========================================================
   Yunalishla's 18th Debut Invitation - script.js
   (names, date, RSVP and map links live in config.js)
   1) draws the flowers   2) opens the envelope
   3) fills lists / RSVP / map   4) countdown + music
   ========================================================= */

const K = Math.min(window.innerWidth, 480) / 390;          // scale flowers to screen size
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
const $ = id => document.getElementById(id);

/* =========================================================
   1. FLOWER LIBRARY  (layered, shaded petals - drawn in code)
   ========================================================= */
const PALETTES = [
  { base: '#b8476f', mid: '#ee93b2', tip: '#ffe4ec' },   // classic pink
  { base: '#9c2f5b', mid: '#d9628b', tip: '#f7aec6' },   // deep rose
  { base: '#e29bb0', mid: '#fbcfdc', tip: '#fff7fa' },   // blush
  { base: '#dd8a8f', mid: '#f8bdb3', tip: '#fff0ea' }    // peach pink
];

function petalPath(w, l) {
  return `M0,0 C${-w * .9},${-l * .12} ${-w * 1.18},${-l * .74} ${-w * .42},${-l * .97} Q0,${-l * 1.07} ${w * .42},${-l * .97} C${w * 1.18},${-l * .74} ${w * .9},${-l * .12} 0,0 Z`;
}

function roseSymbol(id, pi, seed) {
  const r = rng(seed);
  const layers = [
    { n: 5, sc: 1.00, off: 0,  dark: 0 },
    { n: 5, sc: .80,  off: 36, dark: 0 },
    { n: 4, sc: .62,  off: 12, dark: 1 },
    { n: 4, sc: .46,  off: 50, dark: 1 },
    { n: 3, sc: .30,  off: 20, dark: 1 }
  ];
  let s = '';
  layers.forEach(ly => {
    for (let i = 0; i < ly.n; i++) {
      const ang = ly.off + i * 360 / ly.n + (r() - .5) * 16;
      const sc = ly.sc * (.92 + r() * .16);
      const w = 27 * sc, l = 46 * sc;
      const d = petalPath(w, l);
      const fill = ly.dark ? `url(#gd${pi})` : `url(#gp${pi})`;
      s += `<g transform="translate(1.6 2.4) rotate(${ang})"><path d="${d}" fill="rgba(70,10,40,.24)"/></g>`;
      s += `<g transform="rotate(${ang})"><path d="${d}" fill="${fill}" stroke="rgba(110,25,60,.3)" stroke-width=".6"/>` +
           `<path d="M${-w * .55},${-l * .93} Q0,${-l * 1.09} ${w * .55},${-l * .93}" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="1.3" stroke-linecap="round"/></g>`;
    }
  });
  s += `<circle r="6" fill="url(#gd${pi})"/><path d="M0,0 m-1.5,0 a1.5,1.5 0 1 1 1.5,1.5 a3,3 0 1 1 -3.5,-3.5" fill="none" stroke="rgba(90,15,45,.6)" stroke-width="1"/>`;
  return `<symbol id="${id}" viewBox="-50 -50 100 100">${s}</symbol>`;
}

function blossomSymbol() {
  const r = rng(9);
  const petal = 'M0,0 C-17,-8 -23,-30 -9,-45 L0,-38 L9,-45 C23,-30 17,-8 0,0 Z';
  let s = '';
  for (let i = 0; i < 5; i++) {
    const a = i * 72;
    s += `<g transform="translate(1.2 1.8) rotate(${a})"><path d="${petal}" fill="rgba(80,15,45,.2)"/></g>`;
    s += `<g transform="rotate(${a})"><path d="${petal}" fill="url(#gBl)" stroke="rgba(200,100,140,.45)" stroke-width=".7"/>` +
         `<path d="M0,-4 L0,-30 M0,-6 L-6,-24 M0,-6 L6,-24" stroke="rgba(214,90,135,.35)" stroke-width=".8" fill="none"/></g>`;
  }
  for (let i = 0; i < 10; i++) {
    const a = r() * Math.PI * 2, len = 9 + r() * 7;
    const x = Math.cos(a) * len, y = Math.sin(a) * len;
    s += `<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="#d96d97" stroke-width=".9"/><circle cx="${x}" cy="${y}" r="1.7" fill="#e8b650"/>`;
  }
  s += '<circle r="3" fill="#c9507c"/>';
  return `<symbol id="bl" viewBox="-50 -50 100 100">${s}</symbol>`;
}

function leafSymbol(id, g) {
  let veins = '';
  for (let i = 0; i < 5; i++) {
    const y = 34 - i * 14;
    veins += `<path d="M0,${y} L-${16 - i * 2},${y - 12} M0,${y} L${16 - i * 2},${y - 12}" stroke="rgba(30,70,40,.35)" stroke-width=".9" fill="none"/>`;
  }
  return `<symbol id="${id}" viewBox="-50 -50 100 100">
    <path d="M0,49 C-30,32 -33,-20 0,-49 C33,-20 30,32 0,49 Z" fill="url(#${g})" stroke="rgba(40,85,52,.5)" stroke-width=".8"/>
    <path d="M0,48 L0,-42" stroke="rgba(30,70,40,.55)" stroke-width="1.2"/>${veins}
    <path d="M-26,18 C-30,-8 -16,-34 0,-46" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.4"/></symbol>`;
}

function longLeafSymbol(id, g, stroke) {
  let veins = '';
  for (let i = 0; i < 9; i++) {
    const y = -12 - i * 9.5, d = 7 - i * .55;
    veins += `<path d="M0.4,${y} L${-d},${y - 9} M0.4,${y} L${d},${y - 9}" stroke="rgba(255,255,255,.38)" stroke-width=".6" fill="none"/>`;
  }
  return `<symbol id="${id}" viewBox="-20 -100 40 100">
    <path d="M0,0 C-10,-20 -9,-68 1,-100 C11,-64 11,-20 0,0 Z" fill="url(#${g})" stroke="${stroke}" stroke-width=".9"/>
    <path d="M0,-1 C0,-40 1,-70 1,-96" stroke="rgba(255,255,255,.55)" stroke-width="1" fill="none"/>${veins}</symbol>`;
}

function sprigSymbol() {
  const r = rng(21);
  let s = '';
  for (let i = 0; i < 6; i++) {
    const ex = (r() - .5) * 70, ey = -20 - r() * 28;
    s += `<path d="M0,46 Q${ex * .3},${ey * .3} ${ex},${ey}" stroke="#7fa57a" stroke-width="1.2" fill="none"/>`;
    for (let k = 0; k < 5; k++) {
      const t = .45 + k * .14;
      const px = ex * t + (r() - .5) * 8, py = 46 + (ey - 46) * t + (r() - .5) * 6;
      s += `<circle cx="${px}" cy="${py}" r="${2 + r() * 2.2}" fill="${r() > .5 ? '#fff' : '#fde6ee'}" stroke="#eab3c7" stroke-width=".5"/>`;
    }
  }
  return `<symbol id="sp" viewBox="-50 -50 100 100">${s}</symbol>`;
}

function budSymbol() {
  return `<symbol id="bud" viewBox="-50 -50 100 100">
    <path d="M0,45 L0,5" stroke="#6f9a6a" stroke-width="3"/>
    <g transform="translate(1.5 2)"><path d="${petalPath(14, 40)}" fill="rgba(70,10,40,.22)" transform="rotate(-9) translate(0 8)"/></g>
    <path d="${petalPath(15, 40)}" fill="url(#gd0)" stroke="rgba(110,25,60,.3)" stroke-width=".6" transform="rotate(-9) translate(0 8)"/>
    <path d="${petalPath(15, 38)}" fill="url(#gp0)" stroke="rgba(110,25,60,.3)" stroke-width=".6" transform="rotate(10) translate(0 8)"/>
    <path d="M0,10 C-14,6 -16,-2 -10,-8 C-6,-2 -2,4 0,10 Z M0,10 C14,6 16,-2 10,-8 C6,-2 2,4 0,10 Z" fill="#6f9a6a" stroke="#4f7a52" stroke-width=".6"/></symbol>`;
}

/* ---------- baroque gold ornaments (corner scroll + top crest) ---------- */
function goldStroke(d, w) {
  return `<path d="${d}" stroke="#5e430f" stroke-width="${w + 2.2}"/><path d="${d}" stroke="url(#gGold)" stroke-width="${w}"/>`;
}
function cornerSymbol() {
  const g = 'url(#gGold)';
  return `<symbol id="gcorner" viewBox="0 0 100 100"><g fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${goldStroke('M8,10 C30,3 54,6 66,18 C75,28 66,41 55,37 C47,34 48,25 55,26', 3.6)}
    ${goldStroke('M10,8 C3,30 6,54 18,66 C28,75 41,66 37,55 C34,47 25,48 26,55', 3.6)}
    ${goldStroke('M20,20 C34,24 44,34 46,48', 2.4)}
    <path d="M17,17 C36,18 50,31 52,52 C36,48 20,35 17,17 Z" fill="${g}" stroke="#5e430f" stroke-width=".9"/>
    <path d="M19,19 C32,26 42,36 48,48" stroke="rgba(255,248,210,.8)" stroke-width="1"/>
    <circle cx="55.5" cy="26" r="3.4" fill="${g}" stroke="#5e430f" stroke-width=".8"/>
    <circle cx="26" cy="55.5" r="3.4" fill="${g}" stroke="#5e430f" stroke-width=".8"/>
    <circle cx="12" cy="12" r="7.2" fill="${g}" stroke="#5e430f" stroke-width=".9"/>
    <circle cx="12" cy="12" r="3.4" fill="#ffe3ec" stroke="#8a6a1f" stroke-width=".7"/>
  </g></symbol>`;
}
function crestSymbol() {
  const g = 'url(#gGold)';
  return `<symbol id="gcrest" viewBox="-50 -30 100 60"><g fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${goldStroke('M5,3 C18,7 32,3 38,-8 C42,-15 36,-21 31,-17 C27,-14 30,-9 34,-11', 3.2)}
    ${goldStroke('M-5,3 C-18,7 -32,3 -38,-8 C-42,-15 -36,-21 -31,-17 C-27,-14 -30,-9 -34,-11', 3.2)}
    <path d="M0,8 C7,14 7,23 0,29 C-7,23 -7,14 0,8 Z" fill="${g}" stroke="#5e430f" stroke-width=".8"/>
    <path d="M0,-25 C10,-15 10,-2 0,7 C-10,-2 -10,-15 0,-25 Z" fill="${g}" stroke="#5e430f" stroke-width=".9"/>
    <path d="M0,-21 C4,-14 4,-6 0,0" stroke="rgba(255,248,210,.85)" stroke-width="1"/>
    <circle cx="0" cy="-9" r="3.8" fill="#ffe3ec" stroke="#8a6a1f" stroke-width=".8"/>
    <circle cx="34" cy="-11" r="2.4" fill="${g}" stroke="#5e430f" stroke-width=".7"/>
    <circle cx="-34" cy="-11" r="2.4" fill="${g}" stroke="#5e430f" stroke-width=".7"/>
  </g></symbol>`;
}

function buildDefs() {
  let g = '';
  PALETTES.forEach((p, i) => {
    g += `<linearGradient id="gp${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p.base}"/><stop offset=".5" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.tip}"/></linearGradient>`;
    g += `<linearGradient id="gd${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p.base}"/><stop offset=".55" stop-color="${p.base}"/><stop offset="1" stop-color="${p.mid}"/></linearGradient>`;
  });
  g += `<radialGradient id="gBl" cx="50%" cy="100%" r="100%"><stop offset="0" stop-color="#e0668f"/><stop offset=".35" stop-color="#f9c3d5"/><stop offset="1" stop-color="#ffffff"/></radialGradient>`;
  g += `<linearGradient id="gLf1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#355f40"/><stop offset="1" stop-color="#86b47f"/></linearGradient>`;
  g += `<linearGradient id="gLf2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4b7a55"/><stop offset="1" stop-color="#a9cf9f"/></linearGradient>`;

  g += `<linearGradient id="gLl1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2f5a3a"/><stop offset=".6" stop-color="#5f9560"/><stop offset="1" stop-color="#a8d19c"/></linearGradient>`;
  g += `<linearGradient id="gLl2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8a6a1f"/><stop offset=".45" stop-color="#e2bd5c"/><stop offset="1" stop-color="#fff0b3"/></linearGradient>`;

  g += `<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6a1f"/><stop offset=".16" stop-color="#e9c96a"/><stop offset=".3" stop-color="#fff3bf"/><stop offset=".48" stop-color="#c9a24d"/><stop offset=".66" stop-color="#f3d98a"/><stop offset=".84" stop-color="#9a7424"/><stop offset="1" stop-color="#e6c566"/></linearGradient>`;

  let sy = '';
  for (let i = 0; i < 8; i++) sy += roseSymbol('r' + i, i % 4, 100 + i * 37);
  sy += longLeafSymbol('ll1', 'gLl1', '#c9a24d') + longLeafSymbol('ll2', 'gLl2', '#8a6a1f') + blossomSymbol() + leafSymbol('lf', 'gLf1') + leafSymbol('lf2', 'gLf2') + sprigSymbol() + budSymbol() + cornerSymbol() + crestSymbol();
  $('defs').innerHTML = `<defs>${g}${sy}</defs>`;
}
buildDefs();

/* ---------- border of flowers along an edge ---------- */
function garland(id, o) {
  const el = $(id);
  if (!el) return;
  const { rows = 2, count = 9, min = 46, max = 78, edge = 'bottom', seed = 1 } = o;
  const r = rng(seed);
  let leaves = '', filler = '', roses = '';

  for (let row = 0; row < rows; row++) {
    for (let i = 0; i < count; i++) {
      const x = Math.max(-2, Math.min(102, ((i + (r() - .5) * .9) / (count - 1)) * 100));
      const s = (min + r() * (max - min)) * K;
      const dist = row * s * .42 + r() * 12;
      const place = edge === 'mid'
        ? `top:calc(50% - ${s / 2}px + ${(r() - .5) * 14}px)`
        : `${edge}:${-s * .38 + dist}px`;
      const left = `left:calc(${x}% - ${s / 2}px)`;
      const box = sz => `${place};${left};width:${sz}px;height:${sz}px`;

      for (let l = 0; l < 3; l++) {                                   // leaves behind
        const ls = s * (.7 + r() * .35);
        const rot = (l - 1) * (50 + r() * 40) + (r() - .5) * 50;
        const dx = (l - 1) * s * .42;
        leaves += `<svg class="fl" viewBox="0 0 100 100" style="${box(ls)};transform:translate(${dx}px,${-s * .1}px) rotate(${rot}deg)"><use href="#${r() > .5 ? 'lf' : 'lf2'}"/></svg>`;
      }
      const p = r();                                                  // filler flowers
      if (p < .35) filler += `<svg class="fl" viewBox="0 0 100 100" style="${box(s * .9)};transform:translate(${(r() - .5) * s}px,${(r() - .5) * s * .4}px) rotate(${(r() - .5) * 60}deg)"><use href="#sp"/></svg>`;
      else if (p < .65) filler += `<svg class="fl" viewBox="0 0 100 100" style="${box(s * .6)};transform:translate(${(r() - .5) * s * 1.1}px,${(r() - .5) * s * .5}px) rotate(${r() * 360}deg)"><use href="#bl"/></svg>`;
      else if (p < .78) filler += `<svg class="fl" viewBox="0 0 100 100" style="${box(s * .8)};transform:translate(${(r() - .5) * s}px,0) rotate(${(r() - .5) * 120}deg)"><use href="#bud"/></svg>`;

      roses += `<svg class="fl" viewBox="0 0 100 100" style="${box(s)};transform:rotate(${r() * 360}deg)"><use href="#r${Math.floor(r() * 8)}"/></svg>`;
    }
  }
  el.innerHTML = leaves + filler + roses;
}

/* ---------- hanging wisteria ---------- */
function vines(id, o) {
  const el = $(id);
  if (!el) return;
  const { count = 8, minH = 110, maxH = 200, seed = 5 } = o;
  const r = rng(seed);
  const cols = ['#ffffff', '#fff1f6', '#fde2ec', '#f9cddd', '#f3bfd3', '#eeb0c9'];
  let html = '';
  for (let i = 0; i < count; i++) {
    const h = (minH + r() * (maxH - minH)) * K, w = 50 * K;
    const n = Math.round(h / (13 * K));
    let s = `<line x1="${w / 2}" y1="0" x2="${w / 2}" y2="${h}" stroke="#7fa57a" stroke-width="1.6" opacity=".7"/>`;
    for (let k = 0; k < n; k++) {
      const t = k / n, y = 8 * K + k * (h - 12 * K) / n;
      const spread = (1 - t) * 17 * K + 3 * K, rad = (6.5 - t * 3.6) * K;
      for (let b = 0; b < 3; b++) {
        const cx = w / 2 + (r() - .5) * 2 * spread, cy = y + (r() - .5) * 8 * K;
        s += `<ellipse cx="${cx}" cy="${cy}" rx="${rad}" ry="${rad * 1.25}" transform="rotate(${(r() - .5) * 50} ${cx} ${cy})" fill="${cols[Math.floor(r() * cols.length)]}" stroke="#e7a9bf" stroke-opacity=".55" stroke-width=".7"/>`;
      }
    }
    const left = ((i + .3 + r() * .5) / count) * 100;
    html += `<svg class="vine" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="left:calc(${left}% - ${w / 2}px);animation-duration:${5 + r() * 3.5}s;animation-delay:${-r() * 6}s">${s}</svg>`;
  }
  el.innerHTML = html;
}

/* ---------- flower cluster at the corners of each card ---------- */
function cornerSVG(k) {
  const a = 'r' + (k % 8), b = 'r' + ((k + 3) % 8), c = 'r' + ((k + 5) % 8);
  return `<svg viewBox="0 0 100 100">
    <use href="#lf"  x="40" y="-6" width="40" height="40" transform="rotate(75 60 14)"/>
    <use href="#lf2" x="-8" y="40" width="40" height="40" transform="rotate(-15 12 60)"/>
    <use href="#lf"  x="38" y="34" width="36" height="36" transform="rotate(35 56 52)"/>
    <use href="#sp"  x="24" y="-18" width="44" height="44" transform="rotate(35 46 4)"/>
    <use href="#${a}" x="2"  y="2"  width="54" height="54"/>
    <use href="#${b}" x="50" y="8"  width="32" height="32"/>
    <use href="#${c}" x="8"  y="52" width="30" height="30"/>
    <use href="#bl"  x="44" y="42" width="24" height="24"/>
    <use href="#bud" x="68" y="-2" width="26" height="26" transform="rotate(50 81 11)"/>
  </svg>`;
}
function addCorners() {
  document.querySelectorAll('.card').forEach((card, ci) => {
    ['tl', 'tr', 'bl', 'br'].forEach((pos, i) => {
      const d = document.createElement('div');
      d.className = 'corner ' + pos;
      d.innerHTML = cornerSVG(ci * 2 + i);
      card.appendChild(d);
    });
  });
}

/* ---------- small flower dividers between sections ---------- */
function addDividers() {
  document.querySelectorAll('.divider').forEach((d, i) => {
    d.innerHTML = `<svg viewBox="0 0 100 100">
      <use href="#lf"  x="2"  y="30" width="40" height="40" transform="rotate(-70 22 50)"/>
      <use href="#lf2" x="58" y="30" width="40" height="40" transform="rotate(70 78 50)"/>
      <use href="#bl"  x="2"  y="46" width="26" height="26"/>
      <use href="#bl"  x="72" y="46" width="26" height="26"/>
      <use href="#r${(i * 2) % 8}" x="28" y="22" width="46" height="46"/>
    </svg>`;
  });
}

/* ---------- flower border running down both sides of the page ---------- */
let sideH = 0;
function sideBorders() {
  const page = $('page');
  if (page.hidden) return;
  const h = page.scrollHeight;
  if (Math.abs(h - sideH) < 20) return;
  sideH = h;
  ['sideL', 'sideR'].forEach((id, side) => {
    const r = rng(300 + side * 17);
    let s = '', n = 0;
    for (let y = 150 * K; y < h - 120; y += (46 + r() * 22) * K) {
      const size = (30 + r() * 16) * K;
      const left = -size * (.5 + r() * .12);
      const pos = `top:${y}px;${side ? 'right' : 'left'}:${left}px;width:${size}px;height:${size}px`;
      const mirror = side ? -1 : 1;
      s += `<svg class="fl" viewBox="0 0 100 100" style="${pos};transform:rotate(${mirror * (35 + r() * 50)}deg)"><use href="#${r() > .5 ? 'lf' : 'lf2'}"/></svg>`;
      n++;
      if (n % 3 === 0) s += `<svg class="fl" viewBox="0 0 100 100" style="top:${y + 8}px;${side ? 'right' : 'left'}:${left - 2}px;width:${size * 1.05}px;height:${size * 1.05}px;transform:rotate(${r() * 360}deg)"><use href="#r${Math.floor(r() * 8)}"/></svg>`;
      else if (n % 3 === 1) s += `<svg class="fl" viewBox="0 0 100 100" style="top:${y + 14}px;${side ? 'right' : 'left'}:${left + size * .25}px;width:${size * .62}px;height:${size * .62}px;transform:rotate(${r() * 360}deg)"><use href="#bl"/></svg>`;
    }
    $(id).innerHTML = s;
  });
}


/* =========================================================
   ORNATE GOLD FRAMES (baroque scrolls)  +  GARDEN FOLIAGE & WISTERIA
   applied to the list boxes and the oval portrait
   ========================================================= */
const GS = Math.min(1.15, Math.max(.8, K));
const FM = 14;                                   // margin around a frame inside its svg

/* ---- the frame itself: gold band, fine line, pearls, scroll corners, crests ---- */
function frameSVG(w, h, oval) {
  const M = FM, W = w + 2 * M, H = h + 2 * M, R = 20;
  const shape = (ins, a) => oval
    ? `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${w / 2 - ins}" ry="${h / 2 - ins}" fill="none" ${a}/>`
    : `<rect x="${M + ins}" y="${M + ins}" width="${w - 2 * ins}" height="${h - 2 * ins}" rx="${Math.max(2, R - ins)}" fill="none" ${a}/>`;
  const G = 'url(#gGold)';
  let s = `<svg class="gframe" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="left:${-M}px;top:${-M}px" aria-hidden="true">`;
  s += shape(-8, 'stroke="#6d4f12" stroke-width="3.6"') + shape(-8, `stroke="${G}" stroke-width="1.9"`);               // thin outer line
  s += shape(0, 'stroke="#5e430f" stroke-width="11.5"') + shape(0, `stroke="${G}" stroke-width="8.5"`);               // main band
  s += shape(1.8, 'stroke="rgba(255,251,222,.85)" stroke-width="1.3"');                                              // shine
  s += shape(9, 'stroke="#6d4f12" stroke-width="3"') + shape(9, `stroke="${G}" stroke-width="1.6"`);                  // inner line
  s += shape(15, 'stroke="#6d4f12" stroke-width="5.4" stroke-linecap="round" stroke-dasharray="0 8"')                 // pearls
     + shape(15, 'stroke="#fff4cc" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="0 8"');

  const cw = Math.round((oval ? 120 : 86) * GS);
  const crest = (cx, cy, rot, k) => `<g transform="translate(${cx} ${cy}) rotate(${rot})"><use href="#gcrest" x="${-cw * k / 2}" y="${-cw * k * .3}" width="${cw * k}" height="${cw * k * .6}"/></g>`;

  if (!oval) {
    const cs = Math.round(80 * GS);
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([fx, fy]) => {
      s += `<g transform="translate(${fx ? W : 0} ${fy ? H : 0}) scale(${fx ? -1 : 1} ${fy ? -1 : 1})"><use href="#gcorner" x="${M - 12}" y="${M - 12}" width="${cs}" height="${cs}"/></g>`;
    });
    s += crest(W / 2, M - 2, 0, 1) + crest(W / 2, H - M + 2, 180, 1);
    const n = Math.max(1, Math.round(h / 520));
    for (let i = 0; i < n; i++) {
      const y = M + h * (i + .5) / n;
      s += crest(M - 2, y, -90, .8) + crest(W - M + 2, y, 90, .8);
    }
  } else {
    s += crest(W / 2, M - 3, 0, 1) + crest(W / 2, H - M + 3, 180, .72)
       + crest(M - 3, H / 2, -90, .6) + crest(W - M + 3, H / 2, 90, .6);
  }
  return s + '</svg>';
}

/* ---- foliage: green leaves, blossoms, roses and sprigs growing from the frame ---- */
function leafAt(x, y, ang, size, id) {                 // base of the leaf sits on (x, y), tip points toward `ang`
  const a = ang * Math.PI / 180;
  const cx = x + Math.sin(a) * size * .42, cy = y - Math.cos(a) * size * .42;
  return `<svg class="fl" viewBox="0 0 100 100" style="left:${(cx - size / 2).toFixed(1)}px;top:${(cy - size / 2).toFixed(1)}px;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;transform:rotate(${ang.toFixed(1)}deg)"><use href="#${id}"/></svg>`;
}
function bloomAt(x, y, size, id, rot) {
  return `<svg class="fl" viewBox="0 0 100 100" style="left:${(x - size / 2).toFixed(1)}px;top:${(y - size / 2).toFixed(1)}px;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;transform:rotate(${rot.toFixed(1)}deg)"><use href="#${id}"/></svg>`;
}
function foliageRun(pts, r) {
  let leaves = '', flowers = '';
  pts.forEach((p, i) => {
    const side = i % 2 ? 1 : -1, x = p.x + (r() - .5) * 8, y = p.y + (r() - .5) * 8;
    leaves += leafAt(x, y, p.out + side * (46 + r() * 36), (34 + r() * 22) * GS, r() > .45 ? 'lf' : 'lf2');
    leaves += leafAt(x, y, p.out - side * (44 + r() * 36), (28 + r() * 18) * GS, r() > .5 ? 'lf' : 'lf2');
    if (i % 5 === 3) flowers += bloomAt(x, y, (26 + r() * 10) * GS, 'r' + Math.floor(r() * 8), r() * 360);
    else if (i % 3 === 0) flowers += bloomAt(x, y, (18 + r() * 9) * GS, 'bl', r() * 360);
    else if (i % 4 === 1) flowers += leafAt(x, y, p.out + (r() - .5) * 70, (34 + r() * 10) * GS, 'sp');
    else if (i % 7 === 2) flowers += leafAt(x, y, p.out + (r() - .5) * 60, (28 + r() * 8) * GS, 'bud');
  });
  return leaves + flowers;
}

/* ---- wisteria hanging down from the top of the frame ---- */
const WCOLS = ['#ffffff', '#ffffff', '#fff7fa', '#fde2ec', '#f9cddd', '#eadcf3'];
function wisteria(x, y, h, r) {
  const w = 38 * GS, n = Math.max(4, Math.round(h / (11 * GS)));
  let s = `<line x1="${w / 2}" y1="0" x2="${w / 2}" y2="${h * .92}" stroke="#6f9a6a" stroke-width="1.5" opacity=".8"/>`;
  for (let k = 0; k < n; k++) {
    const t = k / n, yy = 6 + k * (h - 10) / n;
    const spread = (1 - t) * 11 * GS + 2.5, rad = (5.4 - t * 3.1) * GS;
    for (let b = 0; b < 3; b++) {
      const cx = w / 2 + (r() - .5) * 2 * spread, cy = yy + (r() - .5) * 7;
      s += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rad.toFixed(1)}" ry="${(rad * 1.25).toFixed(1)}" transform="rotate(${((r() - .5) * 50).toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="${WCOLS[Math.floor(r() * WCOLS.length)]}" stroke="#e2a9c1" stroke-opacity=".55" stroke-width=".7"/>`;
    }
  }
  return `<svg class="vine" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="left:${(x - w / 2).toFixed(1)}px;top:${y.toFixed(1)}px;animation-duration:${5 + r() * 3.5}s;animation-delay:${-r() * 6}s">${s}</svg>`;
}

function cardDecor(w, h, r) {
  const step = 34 * GS, pad = 56, pts = [];
  for (let x = pad; x <= w - pad; x += step) pts.push({ x, y: 0, out: 0 }, { x, y: h, out: 180 });
  for (let y = pad; y <= h - pad; y += step) pts.push({ x: 0, y, out: 270 }, { x: w, y, out: 90 });
  let s = frameSVG(w, h, false) + foliageRun(pts, r);
  for (let x = 46; x <= w - 46; x += (40 + r() * 16) * GS) s += wisteria(x, -12 + r() * 8, (54 + r() * 30) * GS, r);
  return s;
}
function ovalDecor(w, h, r) {
  const cx = w / 2, cy = h / 2, rx = w / 2, ry = h / 2;
  const per = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const n = Math.round(per / (34 * GS)), pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t);
    const nx = c / rx, ny = sn / ry;
    pts.push({ x: cx + rx * c, y: cy + ry * sn, out: (Math.atan2(nx, -ny) * 180 / Math.PI + 360) % 360 });
  }
  let s = frameSVG(w, h, true) + foliageRun(pts, r);
  for (let x = cx - rx * .62; x <= cx + rx * .62; x += (34 + r() * 12) * GS) {
    const dx = (x - cx) / rx, top = cy - ry * Math.sqrt(1 - dx * dx);
    s += wisteria(x, top - 26, (52 + r() * 34) * GS, r);
  }
  return s;
}
function goldFrames() {
  document.querySelectorAll('.list-section .card, .arch').forEach((el, i) => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || (el._gw && Math.abs(el._gw - w) < 6 && Math.abs(el._gh - h) < 6)) return;
    el._gw = w; el._gh = h;
    let box = el.querySelector(':scope > .gold-leaves');
    if (!box) { box = document.createElement('div'); box.className = 'gold-leaves'; box.setAttribute('aria-hidden', 'true'); el.appendChild(box); }
    const r = rng(900 + i * 13);
    box.innerHTML = el.classList.contains('arch') ? ovalDecor(w, h, r) : cardDecor(w, h, r);
  });
}

/* ---------- falling petals (18 of them) ---------- */
function petals() {
  const r = rng(77);
  let html = '';
  for (let i = 0; i < 18; i++) {
    html += `<span class="petal" style="left:${r() * 100}%;transform:scale(${.7 + r() * .9});animation-duration:${7 + r() * 7}s;animation-delay:${-r() * 12}s"></span>`;
  }
  $('petals').innerHTML = html;
}

/* =========================================================
   build the decorations
   ========================================================= */
vines('vinesCover', { count: 13, minH: 100, maxH: 210, seed: 11 });
vines('vinesInv',   { count: 9, minH: 110, maxH: 190, seed: 23 });
garland('garlandCoverTop',    { edge: 'top',    rows: 3, count: 11, min: 48, max: 84, seed: 3 });
garland('garlandCoverBottom', { edge: 'bottom', rows: 4, count: 11, min: 60, max: 100, seed: 8 });
garland('garlandHero',        { edge: 'top',    rows: 2, count: 8, min: 46, max: 74, seed: 14 });
garland('garlandInvBottom',   { edge: 'bottom', rows: 3, count: 9, min: 56, max: 92, seed: 31 });
/* flower borders down both sides of the cover */
function coverSides() {
  const h = window.innerHeight;
  ['coverSideL', 'coverSideR'].forEach((id, side) => {
    const r = rng(500 + side * 29);
    let s = '', n = 0;
    for (let y = 90 * K; y < h - 60; y += (34 + r() * 18) * K) {
      const size = (36 + r() * 22) * K;
      const left = -size * (.35 + r() * .15);
      const edge = side ? 'right' : 'left';
      const mirror = side ? -1 : 1;
      s += `<svg class="fl" viewBox="0 0 100 100" style="top:${y}px;${edge}:${left}px;width:${size}px;height:${size}px;transform:rotate(${mirror * (35 + r() * 60)}deg)"><use href="#${r() > .5 ? 'lf' : 'lf2'}"/></svg>`;
      s += `<svg class="fl" viewBox="0 0 100 100" style="top:${y + 6}px;${edge}:${left - 2}px;width:${size * 1.05}px;height:${size * 1.05}px;transform:rotate(${r() * 360}deg)"><use href="#r${Math.floor(r() * 8)}"/></svg>`;
      if (++n % 2 === 0) s += `<svg class="fl" viewBox="0 0 100 100" style="top:${y + 20}px;${edge}:${left + size * .55}px;width:${size * .6}px;height:${size * .6}px;transform:rotate(${r() * 360}deg)"><use href="#bl"/></svg>`;
    }
    $(id).innerHTML = s;
  });
}
coverSides();
addDividers();
addCorners();
petals();

/* =========================================================
   2. FILL THE LISTS, RSVP, MAP FROM config.js
   ========================================================= */
function fillList(id, names) {
  $(id).innerHTML = names.map((n, i) => `<li class="reveal" style="transition-delay:${(i % 6) * 60}ms"></li>`).join('');
  [...$(id).children].forEach((li, i) => { li.textContent = names[i]; });
}
fillList('roseList', CONFIG.roses);
fillList('giftList', CONFIG.gifts);
fillList('candleList', CONFIG.candles);
fillList('billList', CONFIG.bills);

$('rsvpNote').textContent = CONFIG.rsvpNote;
if (CONFIG.rsvpFormUrl) {
  const f = document.createElement('iframe');
  f.src = CONFIG.rsvpFormUrl; f.loading = 'lazy'; f.title = 'RSVP form'; f.textContent = 'Loading…';
  $('rsvpBox').appendChild(f);
} else {
  $('rsvpBox').innerHTML = '<p class="soon">The RSVP form will be available soon.</p>';
}

if (CONFIG.mapEmbedUrl) {
  const f = document.createElement('iframe');
  f.src = CONFIG.mapEmbedUrl; f.loading = 'lazy'; f.title = 'Map to the venue'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  $('mapWrap').appendChild(f);
  $('mapWrap').hidden = false;
  $('mapSoon').hidden = true;
}
if (CONFIG.directionsUrl) {
  $('directionsBtn').href = CONFIG.directionsUrl;
  $('directionsBtn').hidden = false;
  $('mapSoon').hidden = !!CONFIG.mapEmbedUrl;
}

/* personal greeting:  yoursite.com/?to=Tita%20Maria  ->  "Dear Tita Maria," */
const guest = new URLSearchParams(location.search).get('to');
if (guest) $('coverGuest').textContent = 'Dear ' + guest.slice(0, 40) + ',';

/* =========================================================
   3. OPEN THE INVITATION
   ========================================================= */
const music = $('bg-music'), musicBtn = $('music-toggle');
let opened = false;

$('envelope').addEventListener('click', () => {
  if (opened) return;
  opened = true;
  $('envelope').classList.add('open');
  document.querySelector('.tap').style.visibility = 'hidden';

  // music starts on this tap (browsers only allow sound after a tap)
  if (CONFIG.musicFile) {
    music.src = CONFIG.musicFile;
    music.volume = .5;
    music.play().then(() => musicBtn.classList.add('playing'))
                .catch(() => musicBtn.classList.add('paused'));
  }

  setTimeout(() => { $('page').hidden = false; sideBorders(); goldFrames(); observe(); }, 1500);
  setTimeout(() => $('cover-screen').classList.add('hidden'), 2300);
  setTimeout(() => {
    $('cover-screen').hidden = true;
    document.body.classList.remove('locked');
    document.body.classList.add('opened');
    window.scrollTo(0, 0);
  }, 3400);
});

music.addEventListener('error', () => { musicBtn.style.display = 'none'; });
musicBtn.addEventListener('click', () => {
  if (music.paused) { music.play(); musicBtn.classList.add('playing'); musicBtn.classList.remove('paused'); }
  else { music.pause(); musicBtn.classList.remove('playing'); musicBtn.classList.add('paused'); }
});

/* ---------- fade-in while scrolling ---------- */
function observe() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  items.forEach(e => io.observe(e));
}

/* keep the side flowers matched to the page height */
if ('ResizeObserver' in window) new ResizeObserver(() => { sideBorders(); goldFrames(); }).observe($('page'));
window.addEventListener('load', () => { sideBorders(); goldFrames(); });

/* =========================================================
   4. COUNTDOWN
   ========================================================= */
const target = new Date(CONFIG.partyDate).getTime();
function tick() {
  let diff = Math.max(0, target - Date.now());
  const d = Math.floor(diff / 864e5);  diff -= d * 864e5;
  const h = Math.floor(diff / 36e5);   diff -= h * 36e5;
  const m = Math.floor(diff / 6e4);    diff -= m * 6e4;
  const s = Math.floor(diff / 1e3);
  $('cd-days').textContent = d;
  $('cd-hours').textContent = h;
  $('cd-mins').textContent = m;
  $('cd-secs').textContent = s;
}
tick();
setInterval(tick, 1000);
