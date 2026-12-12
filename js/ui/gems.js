// Emblèmes des grades : chaque grade a son minéral, serti dans un cadre métallique qui s'enrichit
// avec le rang (cercle → hexagone → bouclier → rosaces), puis des lauriers, des ailes et une couronne.
// Les médailles des succès sont de vraies médailles pendues à un ruban.

export const GRADE_COLORS = {
  novice: '#8a8476', apprenti: '#2b9a74', bronze: '#ad6b35', argent: '#98a3b0',
  or: '#cf9a12', platine: '#87adc0', expert: '#bd2449', diamant: '#3cb9e6',
};
const ORDER = ['novice', 'apprenti', 'bronze', 'argent', 'or', 'platine', 'expert', 'diamant'];
const NAMES = { novice: 'Novice', apprenti: 'Apprenti', bronze: 'Bronze', argent: 'Argent', or: 'Or', platine: 'Platine', expert: 'Expert', diamant: 'Diamant' };
// Métal du cadre : il monte en gamme avec le grade.
const FRAME = {
  novice: '#7d776c', apprenti: '#6f8a7c', bronze: '#b4753f', argent: '#aab3be',
  or: '#d9a51c', platine: '#9fbccb', expert: '#d6a73a', diamant: '#c9e6f5',
};

function hex2rgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function shade(h, amt) {
  const [r, g, b] = hex2rgb(h);
  const f = (c) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

let uid = 0;
const P = (pts) => pts.map((p) => p.map((v) => +v.toFixed(2)).join(',')).join(' ');
const poly = (pts, fill, extra = '') => `<polygon points="${P(pts)}" fill="${fill}" ${extra}/>`;

// ───────── Formes des cadres ─────────
function star(n, r1, r2, cx = 100, cy = 98, rot = -Math.PI / 2) {
  const pts = [];
  for (let k = 0; k < n * 2; k++) {
    const r = k % 2 ? r2 : r1;
    const a = rot + (k * Math.PI) / n;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}
function ngon(n, r, cx = 100, cy = 98, rot = -Math.PI / 2) {
  const pts = [];
  for (let k = 0; k < n; k++) { const a = rot + (2 * k * Math.PI) / n; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
}
function shapePath(tier, k) {
  const cx = 100, cy = 98;
  const toD = (pts) => 'M' + pts.map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L') + 'Z';
  switch (tier) {
    case 1: return `M${cx - 60 * k} ${cy}a${60 * k} ${60 * k} 0 1 0 ${120 * k} 0a${60 * k} ${60 * k} 0 1 0 ${-120 * k} 0Z`;
    case 2: return toD(ngon(6, 66 * k, cx, cy, 0));
    case 3: {
      const w = 56 * k, top = cy - 58 * k, mid = cy + 10 * k, bot = cy + 66 * k;
      return `M${cx - w} ${top}Q${cx} ${top - 12 * k} ${cx + w} ${top}L${cx + w} ${mid}Q${cx + w} ${bot - 22 * k} ${cx} ${bot}Q${cx - w} ${bot - 22 * k} ${cx - w} ${mid}Z`;
    }
    case 4: return toD(ngon(8, 66 * k, cx, cy, Math.PI / 8));
    case 5: return toD(star(8, 72 * k, 61 * k));
    case 6: return toD(star(10, 74 * k, 63 * k));
    case 7: return toD(star(12, 76 * k, 65 * k));
    default: return toD(star(16, 78 * k, 66 * k));
  }
}

// ───────── Ornements ─────────
function laurels(c, id) {
  let s = '';
  const leaf = 'M0 0Q6.5 -8 0 -18Q-6.5 -8 0 0Z';
  for (const side of [-1, 1]) {
    const pt = (deg) => { const f = (deg * Math.PI) / 180; return [100 + side * 78 * Math.sin(f), 100 + 78 * Math.cos(f)]; };
    const stem = [];
    for (let d = 22; d <= 118; d += 6) stem.push(pt(d));
    s += `<path d="M${stem.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}" stroke="${shade(c, -0.5)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    for (let d = 30; d <= 118; d += 13) {
      const f = (d * Math.PI) / 180;
      const [x, y] = pt(d);
      const al = Math.atan2(-78 * Math.sin(f), side * 78 * Math.cos(f));
      for (const off of [-0.6, 0.6]) {
        const deg = ((al + off) * 180) / Math.PI + 90;
        s += `<path d="${leaf}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)})" fill="url(#lf${id})" stroke="${shade(c, -0.55)}" stroke-width=".8"/>`;
      }
    }
    const [tx, ty] = pt(122);
    s += `<path d="${leaf}" transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${side * -40})" fill="url(#lf${id})" stroke="${shade(c, -0.55)}" stroke-width=".8"/>`;
  }
  return s;
}

function wings(c, n, id) {
  let s = '';
  for (const side of [-1, 1]) {
    for (let i = n - 1; i >= 0; i--) {
      const t = i / Math.max(1, n - 1);
      const len = 46 + 22 * (1 - t);
      const ang = (-28 + 64 * t) * (Math.PI / 180);
      const bx = 100 + side * 50, by = 86 + 18 * t;
      const tipx = bx + side * len * Math.cos(ang), tipy = by + len * Math.sin(ang) - 6;
      const w = 7.5;
      const ny = Math.cos(ang) * w;
      s += `<path d="M${bx.toFixed(1)} ${(by - w).toFixed(1)}Q${((bx + tipx) / 2).toFixed(1)} ${((by + tipy) / 2 - Math.abs(ny) - 4).toFixed(1)} ${tipx.toFixed(1)} ${tipy.toFixed(1)}Q${((bx + tipx) / 2).toFixed(1)} ${((by + tipy) / 2 + Math.abs(ny)).toFixed(1)} ${bx.toFixed(1)} ${(by + w).toFixed(1)}Z" fill="url(#wg${id})" stroke="${shade(c, -0.5)}" stroke-width=".9"/>`;
    }
  }
  return s;
}

function crown(c, id) {
  return `<path d="M70 40L74 10L87 24L100 2L113 24L126 10L130 40Z" fill="url(#mt${id})" stroke="${shade(c, -0.55)}" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="74" cy="10" r="3.6" fill="#fff" stroke="${shade(c, -0.5)}" stroke-width=".8"/><circle cx="100" cy="3" r="4.2" fill="#fff" stroke="${shade(c, -0.5)}" stroke-width=".8"/><circle cx="126" cy="10" r="3.6" fill="#fff" stroke="${shade(c, -0.5)}" stroke-width=".8"/>`;
}

function rays(fill, n = 16) {
  let s = '';
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const a2 = a + Math.PI / n / 2.2;
    s += `<polygon points="${P([[100, 98], [100 + 96 * Math.cos(a), 98 + 96 * Math.sin(a)], [100 + 96 * Math.cos(a2), 98 + 96 * Math.sin(a2)]])}" fill="${fill}"/>`;
  }
  return s;
}

function sparkle(x, y, r, o = 1) {
  const q = r * 0.12;
  return `<path d="M${x} ${y - r}C${x + q} ${y - q} ${x + q} ${y - q} ${x + r} ${y}C${x + q} ${y + q} ${x + q} ${y + q} ${x} ${y + r}C${x - q} ${y + q} ${x - q} ${y + q} ${x - r} ${y}C${x - q} ${y - q} ${x - q} ${y - q} ${x} ${y - r}Z" fill="#fff" opacity="${o}"/>`;
}

// ───────── Minéraux (dessinés dans une boîte 100×100) ─────────
function rock(c) {
  const out = [[18, 62], [24, 36], [44, 22], [70, 26], [84, 46], [80, 70], [58, 82], [32, 80]];
  const ctr = [48, 50];
  const tones = [0.3, 0.08, 0.45, -0.1, -0.3, -0.42, -0.2, 0.15];
  let s = '';
  for (let i = 0; i < out.length; i++) s += poly([ctr, out[i], out[(i + 1) % out.length]], shade(c, tones[i]));
  s += `<path d="M42 38 L50 48 L46 60 M62 44 L57 55" stroke="${shade(c, -0.6)}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".55"/>`;
  s += `<circle cx="34" cy="64" r="2" fill="${shade(c, 0.6)}" opacity=".7"/><circle cx="66" cy="34" r="1.5" fill="${shade(c, 0.7)}" opacity=".8"/>`;
  s += poly(out, 'none', `stroke="${shade(c, -0.55)}" stroke-width="2" stroke-linejoin="round"`);
  return s;
}
function cabochon(c, id) {
  return `<defs><radialGradient id="cb${id}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${shade(c, 0.65)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.65)}"/></radialGradient></defs>
  <ellipse cx="50" cy="50" rx="36" ry="30" fill="url(#cb${id})" stroke="${shade(c, -0.55)}" stroke-width="2"/>
  <path d="M28 42 Q36 26 54 25" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>
  <ellipse cx="63" cy="64" rx="11" ry="6" fill="${shade(c, 0.45)}" opacity=".35"/>`;
}
function ingot(c, x = 0, y = 0, sc = 1, mark = '', polish = 0) {
  const T = (p) => p.map(([a, b]) => [x + a * sc, y + b * sc]);
  let s = poly(T([[26, 44], [74, 44], [64, 28], [36, 28]]), shade(c, 0.45)) + poly(T([[12, 74], [88, 74], [74, 44], [26, 44]]), shade(c, -0.04 + polish * 0.05)) + poly(T([[88, 74], [74, 44], [64, 28], [78, 58]]), shade(c, -0.38)) + poly(T([[12, 74], [26, 44], [36, 28], [22, 58]]), shade(c, -0.18));
  s += poly(T([[30, 72], [42, 72], [52, 46], [40, 46]]), '#fff', `opacity="${0.18 + polish * 0.14}"`);
  if (mark) s += `<text x="${x + 50 * sc}" y="${y + 65 * sc}" text-anchor="middle" font-family="Bricolage, sans-serif" font-weight="800" font-size="${13 * sc}" fill="${shade(c, -0.5)}">${mark}</text>`;
  s += poly(T([[12, 74], [88, 74], [74, 44], [64, 28], [36, 28], [26, 44]]), 'none', `stroke="${shade(c, -0.6)}" stroke-width="1.8" stroke-linejoin="round"`);
  return s;
}
function crystal(c) {
  const a = [50, 10], b = [70, 26], cc = [70, 72], d = [50, 90], e = [30, 72], f = [30, 26];
  let s = poly([a, b, [50, 38], f], shade(c, 0.6));
  s += poly([f, [50, 38], [50, 86], e], shade(c, 0.12));
  s += poly([[50, 38], b, cc, [50, 86]], shade(c, -0.25));
  s += poly([e, [50, 86], d], shade(c, -0.05));
  s += poly([[50, 86], cc, d], shade(c, -0.48));
  s += '<path d="M37 32 L37 68" stroke="#fff" stroke-width="3.2" opacity=".45" stroke-linecap="round"/>';
  s += poly([a, b, cc, d, e, f], 'none', `stroke="${shade(c, -0.6)}" stroke-width="2" stroke-linejoin="round"`);
  return s;
}
function emeraldCut(c) {
  const oct = (r, ry) => { const k = 0.42; return [[50 - r * k, 50 - ry], [50 + r * k, 50 - ry], [50 + r, 50 - ry * k], [50 + r, 50 + ry * k], [50 + r * k, 50 + ry], [50 - r * k, 50 + ry], [50 - r, 50 + ry * k], [50 - r, 50 - ry * k]]; };
  const o1 = oct(40, 34), o2 = oct(29, 24), o3 = oct(18, 14);
  const tones = [0.4, 0.18, -0.2, -0.42, -0.3, -0.05, 0.22, 0.5];
  let s = '';
  for (let i = 0; i < 8; i++) s += poly([o1[i], o1[(i + 1) % 8], o2[(i + 1) % 8], o2[i]], shade(c, tones[i]));
  for (let i = 0; i < 8; i++) s += poly([o2[i], o2[(i + 1) % 8], o3[(i + 1) % 8], o3[i]], shade(c, tones[(i + 4) % 8] * 0.8));
  s += poly(o3, shade(c, 0.12));
  s += poly([[43, 39], [57, 39], [52, 46], [41, 46]], '#fff', 'opacity=".6"');
  s += poly(o1, 'none', `stroke="${shade(c, -0.65)}" stroke-width="2" stroke-linejoin="round"`);
  return s;
}
function brilliant(c, id) {
  const G = 44, T = 26;
  const iris = ['#ffffff', '#c9f2ff', '#9fe4ff', '#e4d6ff', '#ffe2f3', '#dbfff2'];
  let s = `<defs><linearGradient id="ir${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${shade(c, 0.65)}"/><stop offset=".65" stop-color="#ecdfff"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>`;
  s += poly([[8, G], [30, T], [20, G]], shade(c, 0.35));
  s += poly([[20, G], [30, T], [40, G]], iris[1]);
  s += poly([[40, G], [30, T], [50, T]], shade(c, 0.58));
  s += poly([[40, G], [50, T], [60, G]], iris[3]);
  s += poly([[60, G], [50, T], [70, T]], shade(c, 0.45));
  s += poly([[60, G], [70, T], [80, G]], iris[2]);
  s += poly([[80, G], [70, T], [92, G]], shade(c, 0.05));
  s += poly([[30, T], [70, T], [62, T - 8], [38, T - 8]], `url(#ir${id})`);
  const tip = [50, 92];
  const pav = [[8, G], [20, G], [35, G], [50, G], [65, G], [80, G], [92, G]];
  const pt = [-0.1, 0.32, -0.32, 0.5, -0.15, -0.48];
  for (let i = 0; i < 6; i++) s += poly([pav[i], pav[i + 1], tip], i === 1 || i === 3 ? iris[i % iris.length] : shade(c, pt[i]));
  s += `<path d="M8 ${G} L92 ${G}" stroke="${shade(c, -0.5)}" stroke-width="1.4"/>`;
  s += poly([[8, G], [38, T - 8], [62, T - 8], [92, G], tip], 'none', `stroke="${shade(c, -0.55)}" stroke-width="2" stroke-linejoin="round"`);
  return s;
}

function mineral(grade, c, id) {
  switch (grade) {
    case 'novice': return rock(c);
    case 'apprenti': return cabochon(c, id);
    case 'bronze': return ingot(c, 0, 0, 1, '', 0);
    case 'argent': return ingot(c, 0, 0, 1, 'Ag', 1);
    case 'or': return ingot(c, -4, 30, 0.6, '', 1) + ingot(c, 44, 30, 0.6, '', 1) + ingot(c, 20, 4, 0.6, 'Au', 2);
    case 'platine': return crystal(c);
    case 'expert': return emeraldCut(c);
    case 'diamant': return brilliant(c, id);
  }
  return '';
}

// ───────── Emblème complet ─────────
export function gemSVG(grade, { locked = false, title = '', ribbon = true } = {}) {
  const c = GRADE_COLORS[grade] || '#888';
  const m = FRAME[grade] || c;
  const tier = ORDER.indexOf(grade) + 1 || 1;
  const id = ++uid;
  const name = NAMES[grade] || grade;

  let s = `<defs>
    <linearGradient id="mt${id}" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="${shade(m, 0.7)}"/><stop offset=".3" stop-color="${shade(m, 0.15)}"/>
      <stop offset=".52" stop-color="${shade(m, -0.38)}"/><stop offset=".75" stop-color="${shade(m, 0.4)}"/><stop offset="1" stop-color="${shade(m, -0.3)}"/>
    </linearGradient>
    <radialGradient id="fd${id}" cx="50%" cy="36%" r="70%"><stop offset="0" stop-color="${shade(c, -0.15)}"/><stop offset=".6" stop-color="${shade(c, -0.55)}"/><stop offset="1" stop-color="${shade(c, -0.78)}"/></radialGradient>
    <radialGradient id="gl${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${shade(c, 0.4)}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
    <linearGradient id="lf${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(m, 0.55)}"/><stop offset="1" stop-color="${shade(m, -0.35)}"/></linearGradient>
    <linearGradient id="wg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(m, 0.75)}"/><stop offset=".5" stop-color="${shade(m, 0.1)}"/><stop offset="1" stop-color="${shade(m, -0.4)}"/></linearGradient>
    <linearGradient id="rb${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, -0.05)}"/><stop offset="1" stop-color="${shade(c, -0.5)}"/></linearGradient>
    <linearGradient id="sh${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="cp${id}"><path d="${shapePath(tier, 0.84)}"/></clipPath>
  </defs>`;

  if (tier >= 5) s += `<g opacity="${0.3 + tier * 0.05}">${rays(`url(#gl${id})`, 12 + tier * 2)}</g>`;
  s += `<circle cx="100" cy="98" r="${70 + tier * 2}" fill="url(#gl${id})" opacity="${0.25 + tier * 0.05}"/>`;
  if (tier >= 5) s += wings(m, tier - 2, id);
  else if (tier >= 3) s += laurels(m, id);
  if (tier >= 7) s += crown(m, id);
  s += `<path d="${shapePath(tier, 1.04)}" fill="${shade(m, -0.65)}" opacity=".55"/>`;
  s += `<path d="${shapePath(tier, 1)}" fill="url(#mt${id})" stroke="${shade(m, -0.6)}" stroke-width="1.6" stroke-linejoin="round"/>`;
  s += `<path d="${shapePath(tier, 0.9)}" fill="none" stroke="${shade(m, 0.65)}" stroke-width="1.2" opacity=".7"/>`;
  s += `<path d="${shapePath(tier, 0.84)}" fill="url(#fd${id})" stroke="${shade(m, -0.7)}" stroke-width="2"/>`;
  s += `<g clip-path="url(#cp${id})" opacity=".1">${rays('#fff', 10)}</g>`;
  const sc = grade === 'or' ? 0.84 : 0.78;
  s += `<g transform="translate(${100 - 50 * sc} ${94 - 50 * sc}) scale(${sc})">${mineral(grade, c, id)}</g>`;
  s += `<path d="${shapePath(tier, 0.84)}" fill="url(#sh${id})" opacity=".5" clip-path="url(#cp${id})"/>`;
  const pipY = ribbon ? 128 : 141;
  for (let k = 0; k < tier; k++) {
    const x = 100 + (k - (tier - 1) / 2) * 9;
    s += `<path d="M${x} ${pipY}l3.4 4.2-3.4 4.2-3.4-4.2z" fill="${shade(m, 0.75)}" stroke="${shade(m, -0.55)}" stroke-width=".7"/>`;
  }
  if (ribbon) {
    s += `<path d="M38 150 L28 158 L36 166 L28 174 L50 174 L50 158Z" fill="${shade(c, -0.6)}"/><path d="M162 150 L172 158 L164 166 L172 174 L150 174 L150 158Z" fill="${shade(c, -0.6)}"/>`;
    s += `<path d="M42 146 Q100 156 158 146 L158 168 Q100 178 42 168Z" fill="url(#rb${id})" stroke="${shade(c, -0.7)}" stroke-width="1.2"/>`;
    s += '<path d="M46 149 Q100 158.5 154 149" stroke="#fff" stroke-width="1" opacity=".35" fill="none"/>';
    s += `<text x="100" y="166" text-anchor="middle" font-family="Bricolage, Atkinson, sans-serif" font-weight="800" font-size="15" letter-spacing=".5" fill="#fff">${name}</text>`;
  }
  if (tier >= 4) s += sparkle(148, 56, 7, 0.95) + sparkle(54, 66, 4.5, 0.8);
  if (tier >= 6) s += sparkle(132, 120, 5, 0.85) + sparkle(70, 40, 3.5, 0.7);

  const lockLayer = locked ? '<g transform="translate(100 96)"><circle r="17" fill="rgba(23,34,61,.8)"/><rect x="-7" y="-2" width="14" height="11" rx="2" fill="#fff"/><path d="M-4.5 -2v-4a4.5 4.5 0 0 1 9 0v4" stroke="#fff" stroke-width="2.4" fill="none"/></g>' : '';
  const style = locked ? ' style="filter: grayscale(1) brightness(1.12) contrast(.7); opacity:.5"' : '';
  return `<svg class="gem" viewBox="0 0 200 200" role="img" aria-label="${title || 'Grade ' + name}${locked ? ' (verrouillé)' : ''}">${title ? `<title>${title}</title>` : ''}<g${style}>${s}</g>${lockLayer}</svg>`;
}

export function brandSVG() {
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <polygon points="50,92 8,40 26,16 74,16 92,40" fill="var(--encre)"/>
    <polygon points="26,16 38,40 50,16" fill="color-mix(in srgb, var(--encre) 70%, #fff)"/>
    <polygon points="50,16 62,40 74,16" fill="color-mix(in srgb, var(--encre) 55%, #fff)"/>
    <polygon points="8,40 38,40 50,92" fill="color-mix(in srgb, var(--encre) 80%, #000)"/>
    <polygon points="38,40 62,40 50,92" fill="color-mix(in srgb, var(--encre) 60%, #fff)"/>
    <polygon points="62,40 92,40 50,92" fill="color-mix(in srgb, var(--encre) 85%, #000)"/>
    <polygon points="38,40 50,16 62,40" fill="#fff" opacity=".85"/>
  </svg>`;
}

// ───────── Médailles des succès ─────────
const GLYPHS = {
  play: '<path d="M42 34v32l26-16z" fill="#fff"/>',
  check: '<path d="m34 51 11 11 22-24" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  target: '<circle cx="50" cy="50" r="17" stroke="#fff" stroke-width="5" fill="none"/><circle cx="50" cy="50" r="6" fill="#fff"/>',
  flame: '<path d="M50 72c10 0 16-6 16-15 0-8-6-13-9-19-1 5-4 8-7 9 0-7-3-13-9-17 1 7-7 14-7 25 0 10 7 17 16 17z" fill="#fff"/>',
  mountain: '<path d="m28 68 14-22 8 11 6-8 16 19z" fill="#fff"/>',
  bug: '<rect x="40" y="38" width="20" height="28" rx="10" fill="#fff"/><path d="M36 46h-6M36 56h-6M64 46h6M64 56h6M44 36l-4-6M56 36l4-6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  print: '<rect x="36" y="30" width="28" height="12" fill="#fff"/><rect x="28" y="42" width="44" height="18" rx="3" fill="#fff"/><rect x="36" y="54" width="28" height="16" fill="#fff" stroke="currentColor" stroke-width="2"/>',
  python: '<path d="M50 28c-10 0-10 4-10 8v5h10v2H35c-5 0-8 4-8 9s3 9 8 9h4v-6c0-4 3-6 6-6h10c4 0 6-3 6-6V36c0-4-3-8-11-8z" fill="#fff"/><path d="M50 72c10 0 10-4 10-8v-5H50v-2h15c5 0 8-4 8-9" stroke="#fff" stroke-width="4" fill="none"/>',
  star: '<path d="m50 28 6.5 13.5 15 2.2-10.8 10.5 2.5 14.8L50 62l-13.3 7 2.5-14.8L28.5 43.7l15-2.2z" fill="#fff"/>',
  moon: '<path d="M62 58a16 16 0 1 1-17-24 13 13 0 0 0 17 24z" fill="#fff"/>',
  bolt: '<path d="M54 26 34 54h14l-4 20 22-30H52z" fill="#fff"/>',
  eye: '<path d="M26 50s9-14 24-14 24 14 24 14-9 14-24 14-24-14-24-14z" fill="#fff"/><circle cx="50" cy="50" r="6" fill="currentColor"/>',
  loop: '<path d="M64 42a15 15 0 1 0 2 14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="m60 30 6 12-13 2" fill="#fff"/>',
  bars: '<rect x="30" y="54" width="8" height="14" fill="#fff"/><rect x="42" y="44" width="8" height="24" fill="#fff"/><rect x="54" y="36" width="8" height="32" fill="#fff"/><rect x="66" y="30" width="6" height="38" fill="#fff"/>',
  graph: '<path d="M34 36 66 38 50 66z" stroke="#fff" stroke-width="3.5" fill="none"/><circle cx="34" cy="36" r="6.5" fill="#fff"/><circle cx="66" cy="38" r="6.5" fill="#fff"/><circle cx="50" cy="66" r="6.5" fill="#fff"/>',
  calendar: '<rect x="30" y="32" width="40" height="36" rx="4" fill="#fff"/><path d="M30 42h40" stroke="currentColor" stroke-width="3"/><path d="M40 28v8M60 28v8" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="m40 54 7 6 13-12" stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
  scroll: '<rect x="32" y="28" width="36" height="44" rx="3" fill="#fff"/><path d="M38 40h24M38 48h24M38 56h16" stroke="currentColor" stroke-width="3"/>',
  key: '<circle cx="40" cy="44" r="10" stroke="#fff" stroke-width="5" fill="none"/><path d="M47 51 66 70M58 62l5-5M62 66l4-4" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
};

export function medalSVG(glyph, color) {
  const id = ++uid;
  const gold = '#d9a51c';
  const pts = [];
  for (let k = 0; k < 24; k++) { const r = k % 2 ? 31 : 34; const a = -Math.PI / 2 + (k * Math.PI) / 12; pts.push([50 + r * Math.cos(a), 64 + r * Math.sin(a)]); }
  return `<svg viewBox="0 0 100 100" aria-hidden="true" style="color:${shade(color, -0.45)}">
    <defs>
      <linearGradient id="mr${id}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${shade(gold, 0.7)}"/><stop offset=".35" stop-color="${shade(gold, 0.1)}"/><stop offset=".55" stop-color="${shade(gold, -0.35)}"/><stop offset=".8" stop-color="${shade(gold, 0.45)}"/><stop offset="1" stop-color="${shade(gold, -0.25)}"/></linearGradient>
      <radialGradient id="mc${id}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="${shade(color, 0.35)}"/><stop offset=".7" stop-color="${color}"/><stop offset="1" stop-color="${shade(color, -0.45)}"/></radialGradient>
      <linearGradient id="ms${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>
    <polygon points="26,0 46,0 58,36 40,40" fill="${shade(color, -0.3)}"/><polygon points="32,0 38,0 50,35 45,37" fill="#fff" opacity=".5"/>
    <polygon points="74,0 54,0 42,36 60,40" fill="${shade(color, -0.05)}"/><polygon points="68,0 62,0 50,35 55,37" fill="#fff" opacity=".5"/>
    <polygon points="${P(pts)}" fill="url(#mr${id})" stroke="${shade(gold, -0.55)}" stroke-width="1"/>
    <circle cx="50" cy="64" r="26" fill="${shade(gold, -0.5)}"/>
    <circle cx="50" cy="64" r="24.5" fill="url(#mc${id})"/>
    <circle cx="50" cy="64" r="21.5" fill="none" stroke="#fff" stroke-width=".8" opacity=".4"/>
    <g transform="translate(50 64) scale(.62) translate(-50 -50)">${GLYPHS[glyph] || ''}</g>
    <path d="M28 56 A24 24 0 0 1 64 43 L50 64 Z" fill="url(#ms${id})"/>
  </svg>`;
}
