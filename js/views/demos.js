// Démonstrations interactives de la vitrine : canvas, sans dépendance.
// Chaque démo : (racine, { thumb }) → fonction de nettoyage.
// En mode vignette (thumb), une seule image fixe est dessinée, sans commandes.

const P = {
  bg: '#0d1424', land: '#152039', grid: '#18233f', grid2: '#22305a',
  ink: '#e8ecf5', ink2: '#aab4cc', ink3: '#6c7a99',
  blue: '#7b93ff', blue2: '#4a64e0', red: '#ff6b5b', green: '#52d18e', gold: '#f2b84b', cyan: '#4cc3ec', wood: '#b88a5e',
};
const FONT = (s, w = 700) => `${w} ${s}px Atkinson, system-ui, sans-serif`;
const MONO = (s, w = 500) => `${w} ${s}px RedHatMono, ui-monospace, monospace`;
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const fr = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
const nf = (x) => Math.round(x).toLocaleString('fr-FR');

function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ───────── Outils communs ───────── */

function makeStage(root, aspect, draw, thumb) {
  const host = thumb ? root : document.createElement('div');
  if (!thumb) { host.className = 'stage'; root.appendChild(host); }
  const cv = document.createElement('canvas');
  host.appendChild(cv);
  const ctx = cv.getContext('2d');
  const s = { cv, ctx, host, w: 0, h: 0, dpr: 1 };
  let lastW = 0;
  const measure = () => {
    const w = Math.round(host.clientWidth);
    if (!w || w === lastW) return false;
    lastW = w;
    const h = thumb ? Math.round(host.clientHeight || w * 0.625) : Math.round(w * (typeof aspect === 'function' ? aspect(w) : aspect));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.height = h + 'px';
    s.w = w; s.h = h; s.dpr = dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  };
  // Mesure immédiate, sans dessin : la démo dessine elle-même sa première image.
  measure();
  const ro = new ResizeObserver(() => { if (measure()) draw(); });
  ro.observe(host);
  s.destroy = () => ro.disconnect();
  return s;
}

function loop(fn) {
  let id = 0, last = 0, on = false;
  const tick = (t) => {
    if (!on) return;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60;
    last = t;
    if (fn(dt) === false) { on = false; return; }
    id = requestAnimationFrame(tick);
  };
  return {
    start() { if (on) return; on = true; last = 0; id = requestAnimationFrame(tick); },
    stop() { on = false; cancelAnimationFrame(id); },
    get on() { return on; },
  };
}

function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids) if (k != null) e.append(k);
  return e;
}
function bar(stage) { const b = el('div', { class: 'stage-bar' }); stage.host.appendChild(b); return b; }
function range(label, min, max, step, val, fmt, on) {
  const out = el('output', {}, fmt(val));
  const input = el('input', { type: 'range', min, max, step, value: val, 'aria-label': label });
  input.addEventListener('input', () => { out.textContent = fmt(+input.value); on(+input.value); });
  return { el: el('label', {}, el('span', {}, label), input, out), set(v) { input.value = v; out.textContent = fmt(v); } };
}
function check(label, val, on) {
  const input = el('input', { type: 'checkbox' });
  input.checked = val;
  input.addEventListener('change', () => on(input.checked));
  return el('label', { class: 'check' }, input, el('span', {}, label));
}
function button(label, on, cls = 'btn sm') { return el('button', { type: 'button', class: cls, onclick: on }, label); }
function readout(root) { const d = el('div', { class: 'demo-read', 'aria-live': 'polite' }); root.appendChild(d); return d; }
function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function setRead(r, rows) { r.innerHTML = rows.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join(''); }

/* ───────── 1. Trajectoire (Novice) ───────── */

function trajectoire(root, { thumb }) {
  const W = 100, H = 50, G = 9.81, K = 0.012;
  let angle = 45, v = 24, air = false, target = 62, tries = 0;
  let traces = [], cur = null, msg = null;
  const rnd = mulberry(Date.now());

  function simulate(a, v0, withAir) {
    const r = (a * Math.PI) / 180, dt = 0.004;
    let x = 0, y = 0, vx = v0 * Math.cos(r), vy = v0 * Math.sin(r), t = 0, hmax = 0;
    const pts = [[0, 0]];
    for (;;) {
      const sp = Math.hypot(vx, vy);
      const nx = x + vx * dt, ny = y + vy * dt;
      vx += (withAir ? -K * sp * vx : 0) * dt;
      vy += (-G - (withAir ? K * sp * vy : 0)) * dt;
      t += dt;
      if (ny < 0) { const f = y / (y - ny); x += (nx - x) * f; pts.push([x, 0]); t -= dt * (1 - f); break; }
      x = nx; y = ny; hmax = Math.max(hmax, y); pts.push([x, y]);
      if (t > 40) break;
    }
    return { pts, range: x, hmax, time: t, dt, air: withAir };
  }

  function draw() {
    const { ctx, w, h } = st;
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
    const ml = thumb ? 10 : 44, mb = thumb ? 12 : 30, mt = thumb ? 10 : 18, mr = thumb ? 10 : 18;
    const sc = Math.min((w - ml - mr) / W, (h - mb - mt) / H);
    const X = (x) => ml + x * sc, Y = (y) => h - mb - y * sc;
    ctx.lineWidth = 1; ctx.strokeStyle = P.grid;
    for (let gx = 0; gx <= W; gx += 10) line(ctx, X(gx), Y(0), X(gx), Y(H));
    for (let gy = 0; gy <= H; gy += 10) line(ctx, X(0), Y(gy), X(W), Y(gy));
    if (!thumb) {
      ctx.fillStyle = P.ink3; ctx.font = FONT(11); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (let gx = 0; gx <= W; gx += 20) ctx.fillText(gx + ' m', X(gx), Y(0) + 8);
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (let gy = 10; gy <= H; gy += 10) ctx.fillText(gy + ' m', X(0) - 8, Y(gy));
    }
    ctx.strokeStyle = P.ink2; ctx.lineWidth = 2; line(ctx, X(0), Y(0), X(W), Y(0));
    // cible
    ctx.fillStyle = 'rgba(255,107,91,.22)'; ctx.fillRect(X(target - 1.5), Y(0) - 5, 3 * sc, 5);
    ctx.strokeStyle = P.ink2; ctx.lineWidth = 1.5; line(ctx, X(target), Y(0), X(target), Y(7));
    ctx.fillStyle = P.red; ctx.beginPath(); ctx.moveTo(X(target), Y(7)); ctx.lineTo(X(target) + 4 * sc, Y(6.2)); ctx.lineTo(X(target), Y(5.4)); ctx.fill();
    // trajectoires précédentes
    const path = (pts, n, color, lw) => { ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i < n; i += 3) { const [x, y] = pts[i]; i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } const [lx, ly] = pts[n - 1]; ctx.lineTo(X(lx), Y(ly)); ctx.stroke(); };
    traces.forEach((tr, k) => { ctx.globalAlpha = 0.25 + (0.5 * (k + 1)) / traces.length; path(tr.pts, tr.pts.length, tr.hit ? P.green : P.ink3, 1.5); });
    ctx.globalAlpha = 1;
    if (cur) {
      path(cur.pts, cur.i + 1, P.gold, 2.5);
      const [x, y] = cur.pts[cur.i];
      ctx.fillStyle = P.gold; ctx.beginPath(); ctx.arc(X(x), Y(y), 5, 0, 7); ctx.fill();
    }
    // canon
    ctx.save(); ctx.translate(X(0), Y(0)); ctx.rotate((-angle * Math.PI) / 180);
    ctx.fillStyle = P.ink2; ctx.beginPath(); ctx.roundRect(-3, -4.5, 26, 9, 4); ctx.fill(); ctx.restore();
    ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(X(0), Y(0), 6, 0, 7); ctx.fill();
  }

  function report(sim) {
    const d = sim.range - target;
    const hit = Math.abs(d) <= 1.5;
    msg = hit ? 'Dans la cible !' : d < 0 ? `Trop court de ${fr(-d)} m` : `Trop long de ${fr(d)} m`;
    setRead(rd, [['Portée', fr(sim.range) + ' m'], ['Hauteur maximale', fr(sim.hmax) + ' m'], ['Durée du vol', fr(sim.time) + ' s'], ['Essais', String(tries)], ['Résultat', msg]]);
    return hit;
  }

  const st = makeStage(root, (w) => (w < 560 ? 0.62 : 0.5), draw, thumb);
  if (thumb) {
    traces = [26, 45, 64].map((a) => ({ pts: simulate(a, 25, false).pts, hit: a === 45 }));
    target = 63.7;
    draw();
    return () => st.destroy();
  }
  const anim = loop((dt) => {
    cur.t += dt * 1.6;
    cur.i = Math.min(cur.pts.length - 1, Math.floor(cur.t / cur.dt));
    draw();
    if (cur.i >= cur.pts.length - 1) {
      const hit = report(cur);
      traces.push({ pts: cur.pts, hit });
      if (traces.length > 6) traces.shift();
      cur = null; draw();
      return false;
    }
  });
  function launch() {
    if (anim.on) return;
    tries++;
    cur = { ...simulate(angle, v, air), i: 0, t: 0 };
    if (reduced()) { cur.i = cur.pts.length - 1; cur.t = 1e9; }
    anim.start();
  }
  const b = bar(st);
  b.append(
    range('Angle', 5, 85, 1, angle, (x) => x + '°', (x) => { angle = x; if (!anim.on) draw(); }).el,
    range('Vitesse', 5, 30, 0.5, v, (x) => fr(x) + ' m/s', (x) => { v = x; }).el,
    check('Frottement de l’air', air, (x) => { air = x; }),
    button('Lancer', launch, 'btn sm primary'),
    button('Nouvelle cible', () => { target = Math.round(25 + rnd() * 60); traces = []; tries = 0; setRead(rd, [['Cible', target + ' m'], ['Essais', '0']]); draw(); }),
  );
  const rd = readout(root);
  setRead(rd, [['Cible', target + ' m'], ['Conseil', 'Règle l’angle et la vitesse, puis lance.']]);
  draw();
  return () => { anim.stop(); st.destroy(); };
}

/* ───────── 2. Mandelbrot (Apprenti) ───────── */

function makePalette() {
  const stops = [[0, '#0b1230'], [0.16, '#2a46c8'], [0.36, '#8fb0ff'], [0.5, '#fff3d6'], [0.64, '#f2b84b'], [0.82, '#8a3c12'], [1, '#0b1230']];
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const lut = new Uint8Array(1024 * 3);
  for (let i = 0; i < 1024; i++) {
    const t = i / 1024;
    let k = 0;
    while (stops[k + 1][0] < t) k++;
    const [t0, c0] = stops[k], [t1, c1] = stops[k + 1];
    const f = (t - t0) / (t1 - t0), a = hex(c0), b = hex(c1);
    for (let j = 0; j < 3; j++) lut[i * 3 + j] = Math.round(a[j] + (b[j] - a[j]) * f);
  }
  return lut;
}

function mandelbrot(root, { thumb }) {
  const LUT = makePalette();
  const home = { cx: -0.62, cy: 0, span: 3.2 };
  let { cx, cy, span } = home;
  let maxIt = thumb ? 80 : 200;
  let off = null, octx = null, img = null, row = 0, raf = 0;

  function restart() {
    if (!st) return;
    const q = thumb ? 1 : Math.min(1.5, st.dpr);
    const W = Math.max(1, Math.round(st.w * q)), H = Math.max(1, Math.round(st.h * q));
    off = document.createElement('canvas'); off.width = W; off.height = H;
    octx = off.getContext('2d');
    img = octx.createImageData(W, H);
    row = 0;
    cancelAnimationFrame(raf);
    if (thumb) { renderRows(1e9); paint(); return; }
    const tick = () => { renderRows(11); paint(); if (row < img.height) raf = requestAnimationFrame(tick); else info(); };
    raf = requestAnimationFrame(tick);
  }
  function renderRows(budget) {
    const t0 = performance.now();
    const { width: W, height: H, data } = img;
    const scale = span / W;
    const r0 = row;
    while (row < H && performance.now() - t0 < budget) {
      const y0 = cy + (row - H / 2) * scale;
      let o = row * W * 4;
      for (let col = 0; col < W; col++) {
        const x0 = cx + (col - W / 2) * scale;
        let x = 0, y = 0, x2 = 0, y2 = 0, k = 0;
        while (x2 + y2 <= 256 && k < maxIt) { y = 2 * x * y + y0; x = x2 - y2 + x0; x2 = x * x; y2 = y * y; k++; }
        if (k >= maxIt) { data[o] = 6; data[o + 1] = 9; data[o + 2] = 22; }
        else {
          const mu = k + 1 - Math.log2(Math.log(x2 + y2) / 2 / Math.LN2);
          const i = (Math.floor(Math.sqrt(Math.max(0, mu)) * 95) % 1024) * 3;
          data[o] = LUT[i]; data[o + 1] = LUT[i + 1]; data[o + 2] = LUT[i + 2];
        }
        data[o + 3] = 255;
        o += 4;
      }
      row++;
    }
    if (row > r0) octx.putImageData(img, 0, 0, 0, r0, W, row - r0);
  }
  function paint() {
    const { ctx, w, h } = st;
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
    if (off) { ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, w, h); }
    if (!thumb && img && row < img.height) {
      const y = (row / img.height) * h;
      ctx.strokeStyle = 'rgba(242,184,75,.7)'; ctx.lineWidth = 1; line(ctx, 0, y, w, y);
    }
  }
  function info() {
    if (thumb) return;
    setRead(rd, [['Zoom', '×' + nf(home.span / span)], ['Itérations maximales', String(maxIt)], ['Centre', `${cx.toFixed(6)} ${cy >= 0 ? '+' : '−'} ${Math.abs(cy).toFixed(6)} i`], ['Points calculés', nf(img.width * img.height)]]);
  }

  const st = makeStage(root, (w) => (w < 560 ? 0.8 : 0.6), () => restart(), thumb);
  restart();
  if (thumb) return () => st.destroy();

  const zoomAt = (e, f) => {
    const r = st.cv.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    cx += (px - 0.5) * span; cy += (py - 0.5) * span * (st.h / st.w);
    span *= f; restart();
  };
  st.cv.style.cursor = 'zoom-in';
  st.cv.addEventListener('click', (e) => zoomAt(e, e.shiftKey ? 3 : 1 / 3));
  st.cv.addEventListener('contextmenu', (e) => { e.preventDefault(); zoomAt(e, 3); });
  const b = bar(st);
  const it = range('Itérations', 50, 1500, 10, maxIt, String, (x) => { maxIt = x; restart(); });
  b.append(it.el, button('Dézoomer', () => { span = Math.min(home.span, span * 3); restart(); }), button('Revenir au départ', () => { ({ cx, cy, span } = home); restart(); }));
  const rd = readout(root);
  return () => { cancelAnimationFrame(raf); st.destroy(); };
}

/* ───────── 3. Automates cellulaires (Bronze) ───────── */

const RULE_TEXT = {
  30: 'Règle 30 : malgré une règle de huit lignes, le motif est imprévisible. Elle a servi de générateur de hasard.',
  90: 'Règle 90 : chaque case devient le « ou exclusif » de ses deux voisines. On obtient le triangle de Sierpiński, une fractale.',
  110: 'Règle 110 : des structures se déplacent et se percutent. On a prouvé que cette règle peut, en principe, faire n’importe quel calcul.',
  184: 'Règle 184 : chaque case bleue est une voiture qui avance d’une case si la place devant elle est libre. Les bandes obliques qui remontent vers la gauche sont des bouchons.',
};

function automate(root, { thumb }) {
  const COLS = thumb ? 121 : 181;
  let rule = 30, mode = 'une', density = 0.4, cells, rows = [], maxRows = 60;
  const rnd = mulberry(thumb ? 7 : Date.now());

  function seed() {
    cells = new Uint8Array(COLS);
    if (mode === 'une') cells[COLS >> 1] = 1;
    else for (let i = 0; i < COLS; i++) cells[i] = rnd() < density ? 1 : 0;
    rows = [cells];
  }
  function step() {
    const n = new Uint8Array(COLS);
    for (let i = 0; i < COLS; i++) {
      const l = cells[(i - 1 + COLS) % COLS], c = cells[i], r = cells[(i + 1) % COLS];
      n[i] = (rule >> (l * 4 + c * 2 + r)) & 1;
    }
    cells = n;
    rows.push(n);
    while (rows.length > maxRows) rows.shift();
  }
  function draw() {
    const { ctx, w, h } = st;
    const cs = w / COLS;
    maxRows = Math.max(1, Math.floor(h / cs));
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = rule === 184 ? P.cyan : P.blue;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r], y = r * cs;
      for (let i = 0; i < COLS; i++) if (row[i]) ctx.fillRect(i * cs, y, cs + 0.4, cs + 0.4);
    }
  }

  const st = makeStage(root, (w) => (w < 560 ? 0.9 : 0.5), () => draw(), thumb);
  seed();
  if (thumb) { maxRows = Math.floor(st.h / (st.w / COLS)); while (rows.length < maxRows) step(); draw(); return () => st.destroy(); }

  let acc = 0;
  const anim = loop((dt) => { acc += dt * 40; while (acc >= 1) { step(); acc--; } draw(); });

  // Table de la règle : 8 motifs, cliquables.
  const table = el('div', { class: 'rule-table', role: 'group', 'aria-label': 'Table de la règle' });
  const cellsBtn = [];
  for (let p = 7; p >= 0; p--) {
    const bits = [(p >> 2) & 1, (p >> 1) & 1, p & 1];
    const bt = el('button', { type: 'button', class: 'rule-cell', title: `Motif ${bits.join('')}` },
      el('span', { class: 'rule-in' }, ...bits.map((x) => el('i', { class: x ? 'on' : '' }))),
      el('span', { class: 'rule-out' }, el('i', {})));
    bt.addEventListener('click', () => { setRule(rule ^ (1 << p)); });
    cellsBtn.push([p, bt]);
    table.append(bt);
  }
  const num = el('input', { type: 'number', min: 0, max: 255, value: rule, class: 'input', style: 'width:84px', 'aria-label': 'Numéro de la règle' });
  num.addEventListener('change', () => setRule(Math.max(0, Math.min(255, Math.round(+num.value || 0)))));
  const presets = [30, 90, 110, 184].map((r) => {
    const c = el('button', { type: 'button', class: 'chip', 'aria-pressed': String(r === rule) }, String(r));
    c.addEventListener('click', () => { if (r === 184) { mode = 'hasard'; syncMode(); } setRule(r); seed(); draw(); });
    return [r, c];
  });
  const modeBtns = [['une', 'Une case'], ['hasard', 'Au hasard']].map(([m, t]) => {
    const c = el('button', { type: 'button', class: 'chip', 'aria-pressed': String(m === mode) }, t);
    c.addEventListener('click', () => { mode = m; syncMode(); seed(); draw(); });
    return [m, c];
  });
  const dens = range('Densité', 0.05, 0.95, 0.05, density, (x) => Math.round(x * 100) + ' %', (x) => { density = x; seed(); draw(); });
  function syncMode() { modeBtns.forEach(([m, c]) => c.setAttribute('aria-pressed', String(m === mode))); dens.el.hidden = mode !== 'hasard'; }
  const play = button('Pause', () => { if (anim.on) { anim.stop(); play.textContent = 'Lecture'; } else { anim.start(); play.textContent = 'Pause'; } });
  function setRule(r) {
    rule = r; num.value = r;
    cellsBtn.forEach(([p, bt]) => bt.classList.toggle('on', ((rule >> p) & 1) === 1));
    presets.forEach(([x, c]) => c.setAttribute('aria-pressed', String(x === r)));
    note.textContent = RULE_TEXT[r] || `Règle ${r} : en binaire ${r.toString(2).padStart(8, '0')}. Chaque chiffre donne la couleur produite par l’un des huit motifs ci-dessus.`;
  }
  const b = bar(st);
  b.append(el('label', {}, el('span', {}, 'Règle'), num), ...presets.map((x) => x[1]), el('span', { class: 'sep' }), ...modeBtns.map((x) => x[1]), dens.el, play, button('Recommencer', () => { seed(); draw(); }));
  const note = el('p', { class: 'demo-note' });
  root.prepend(el('div', { class: 'rule-wrap' }, el('p', { class: 'small muted' }, 'La règle : pour chacun des 8 motifs de trois cases, la couleur de la case du milieu à la génération suivante. Clique sur un motif pour changer sa réponse.'), table));
  root.append(note);
  syncMode(); setRule(rule);
  if (!reduced()) anim.start(); else { while (rows.length < maxRows) step(); draw(); play.textContent = 'Lecture'; }
  return () => { anim.stop(); st.destroy(); };
}

/* ───────── 4. Arbre fractal (Argent) ───────── */

function arbre(root, { thumb }) {
  let depth = 10, spread = 24, ratio = 0.72, wind = false, irregular = false, t = 0;
  const hash = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

  function draw() {
    const { ctx, w, h } = st;
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h, 10, w / 2, h, h * 0.9);
    g.addColorStop(0, 'rgba(82,209,142,.10)'); g.addColorStop(1, 'rgba(82,209,142,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const geo = (1 - Math.pow(ratio, depth)) / (1 - ratio);
    const len = Math.min(h * 0.3, (h * 0.86) / geo);
    const segs = Array.from({ length: depth + 1 }, () => []);
    const rad = (spread * Math.PI) / 180;
    const go = (x, y, l, a, d, id) => {
      const sway = wind ? Math.sin(t * 1.5 + (depth - d) * 0.55) * 0.035 * (depth - d + 1) : 0;
      const an = a + sway;
      const x2 = x + l * Math.sin(an), y2 = y - l * Math.cos(an);
      segs[d].push(x, y, x2, y2);
      if (d > 1) {
        const j1 = irregular ? (hash(id) - 0.5) * 0.6 : 0, j2 = irregular ? (hash(id + 0.5) - 0.5) * 0.6 : 0;
        const r1 = irregular ? ratio * (0.82 + hash(id * 1.7) * 0.3) : ratio, r2 = irregular ? ratio * (0.82 + hash(id * 2.3) * 0.3) : ratio;
        go(x2, y2, l * r1, an - rad + j1, d - 1, id * 2);
        go(x2, y2, l * r2, an + rad + j2, d - 1, id * 2 + 1);
      }
    };
    go(w / 2, h - 8, len, 0, depth, 1);
    ctx.lineCap = 'round';
    for (let d = depth; d >= 1; d--) {
      const s = segs[d];
      const leaf = d <= Math.max(1, Math.min(2, depth - 2));
      ctx.strokeStyle = leaf ? (d === 1 ? '#7be3a8' : P.green) : P.wood;
      ctx.lineWidth = Math.max(0.7, (d / depth) * Math.max(3, len / 9));
      ctx.globalAlpha = leaf ? 0.9 : 1;
      ctx.beginPath();
      for (let i = 0; i < s.length; i += 4) { ctx.moveTo(s[i], s[i + 1]); ctx.lineTo(s[i + 2], s[i + 3]); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function info() {
    const n = 2 ** depth - 1;
    setRead(rd, [['Branches dessinées', nf(n)], ['Appels de la procédure', nf(n)], ['Dont appels récursifs', nf(n - 1)], ['Lignes de code', '10']]);
  }

  const st = makeStage(root, (w) => (w < 560 ? 0.95 : 0.6), () => draw(), thumb);
  draw();
  if (thumb) return () => st.destroy();
  const anim = loop((dt) => { t += dt; draw(); });
  const b = bar(st);
  b.append(
    range('Profondeur', 1, 13, 1, depth, String, (x) => { depth = x; info(); draw(); }).el,
    range('Angle', 5, 60, 1, spread, (x) => x + '°', (x) => { spread = x; draw(); }).el,
    range('Rapport', 0.55, 0.8, 0.01, ratio, (x) => fr(x, 2), (x) => { ratio = x; draw(); }).el,
    check('Irrégulier', irregular, (x) => { irregular = x; draw(); }),
    check('Vent', wind, (x) => { wind = x; if (x && !reduced()) anim.start(); else { anim.stop(); draw(); } }),
  );
  const rd = readout(root);
  info();
  return () => { anim.stop(); st.destroy(); };
}

/* ───────── 5. Course des tris (Or) ───────── */

function* bubbleSort(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let sw = false;
    for (let j = 0; j < i; j++) { yield [j, j + 1]; if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; sw = true; } }
    if (!sw) return;
  }
}
function* insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    let j = i;
    while (j > 0) { yield [j - 1, j]; if (a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; j--; } else break; }
  }
}
function* mergeSort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return;
  const m = (lo + hi) >> 1;
  yield* mergeSort(a, lo, m);
  yield* mergeSort(a, m + 1, hi);
  const L = a.slice(lo, m + 1), R = a.slice(m + 1, hi + 1);
  let i = 0, j = 0, k = lo;
  while (i < L.length && j < R.length) { yield [k, m + 1 + j]; a[k++] = L[i] <= R[j] ? L[i++] : R[j++]; }
  while (i < L.length) a[k++] = L[i++];
  while (j < R.length) a[k++] = R[j++];
}
function* quickSort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return;
  const p = a[(lo + hi) >> 1];
  let i = lo, j = hi;
  while (i <= j) {
    for (;;) { yield [i, -1]; if (a[i] < p) i++; else break; }
    for (;;) { yield [j, -1]; if (a[j] > p) j--; else break; }
    if (i <= j) { [a[i], a[j]] = [a[j], a[i]]; i++; j--; }
  }
  yield* quickSort(a, lo, j);
  yield* quickSort(a, i, hi);
}
const SORTS = [['Tri à bulles', bubbleSort], ['Tri par insertion', insertionSort], ['Tri fusion', mergeSort], ['Tri rapide', quickSort]];
const PLACES_TXT = ['1er', '2e', '3e', '4e'];

function tris(root, { thumb }) {
  let n = thumb ? 36 : 80, speed = 3, lanes = [], finished = 0;
  const rnd = mulberry(thumb ? 3 : Date.now());
  function shuffle() {
    const base = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
    finished = 0;
    lanes = SORTS.map(([name, f]) => { const arr = base.slice(); return { name, arr, gen: f(arr), comps: 0, done: false, place: -1, hi: [-1, -1] }; });
  }
  function advance(k) {
    for (const L of lanes) {
      if (L.done) continue;
      for (let s = 0; s < k; s++) {
        const r = L.gen.next();
        if (r.done) { L.done = true; L.hi = [-1, -1]; L.place = finished++; break; }
        L.hi = r.value; L.comps++;
      }
    }
  }
  function draw() {
    const { ctx, w, h } = st;
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
    const lh = h / lanes.length, pad = thumb ? 6 : 12, head = thumb ? 0 : 22;
    lanes.forEach((L, k) => {
      const y0 = k * lh;
      if (k) { ctx.strokeStyle = P.grid2; ctx.lineWidth = 1; line(ctx, 0, y0, w, y0); }
      if (!thumb) {
        ctx.font = FONT(13); ctx.textBaseline = 'top'; ctx.textAlign = 'left'; ctx.fillStyle = P.ink;
        ctx.fillText(L.name, pad, y0 + 7);
        ctx.textAlign = 'right'; ctx.font = MONO(12); ctx.fillStyle = L.done ? P.green : P.ink2;
        ctx.fillText(`${nf(L.comps)} comparaisons${L.done ? ` · ${PLACES_TXT[L.place]}` : ''}`, w - pad, y0 + 8);
      }
      const bw = (w - 2 * pad) / n, top = y0 + head + 6, bh = lh - head - 12;
      for (let i = 0; i < n; i++) {
        const v = L.arr[i];
        ctx.fillStyle = L.done ? P.green : i === L.hi[0] || i === L.hi[1] ? P.red : P.blue2;
        const hh = (v / n) * bh;
        ctx.fillRect(pad + i * bw + (bw > 3 ? 0.5 : 0), top + bh - hh, Math.max(1, bw - (bw > 3 ? 1 : 0)), hh);
      }
    });
  }
  function info() {
    const lg = Math.log2(n);
    const rows = lanes.map((L) => [L.name, `${nf(L.comps)}${L.done ? '' : '…'}`]);
    rows.push(['Repères pour n = ' + n, `n²/2 ≈ ${nf((n * n) / 2)}, n·log₂ n ≈ ${nf(n * lg)}`]);
    setRead(rd, rows);
  }

  const st = makeStage(root, (w) => (w < 560 ? 1.15 : 0.62), () => draw(), thumb);
  shuffle();
  if (thumb) { advance(260); draw(); return () => st.destroy(); }
  const anim = loop(() => {
    advance(2 ** (speed - 1));
    draw(); info();
    if (finished === lanes.length) { go.textContent = 'Lancer la course'; return false; }
  });
  const go = button('Lancer la course', () => {
    if (finished === lanes.length) { shuffle(); }
    if (anim.on) { anim.stop(); go.textContent = 'Reprendre'; } else { anim.start(); go.textContent = 'Pause'; }
  }, 'btn sm primary');
  const b = bar(st);
  b.append(
    range('Valeurs', 10, 300, 10, n, String, (x) => { n = x; anim.stop(); go.textContent = 'Lancer la course'; shuffle(); draw(); info(); }).el,
    range('Vitesse', 1, 10, 1, speed, (x) => '×' + 2 ** (x - 1), (x) => { speed = x; }).el,
    go,
    button('Mélanger', () => { anim.stop(); go.textContent = 'Lancer la course'; shuffle(); draw(); info(); }),
  );
  const rd = readout(root);
  info(); draw();
  return () => { anim.stop(); st.destroy(); };
}

/* ───────── 6. Pont en treillis (Platine) ───────── */

export function gaussSolve(A) {
  const m = A.length;
  for (let k = 0; k < m; k++) {
    let p = k;
    for (let i = k + 1; i < m; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
    if (p !== k) [A[k], A[p]] = [A[p], A[k]];
    const piv = A[k][k];
    if (Math.abs(piv) < 1e-12) throw new Error('Système singulier');
    for (let i = k + 1; i < m; i++) {
      const f = A[i][k] / piv;
      if (!f) continue;
      const Ai = A[i], Ak = A[k];
      for (let j = k; j <= m; j++) Ai[j] -= f * Ak[j];
    }
  }
  const x = new Float64Array(m);
  for (let i = m - 1; i >= 0; i--) {
    let s = A[i][m];
    for (let j = i + 1; j < m; j++) s -= A[i][j] * x[j];
    x[i] = s / A[i][i];
  }
  return x;
}

export function bridgeModel() {
  const NP = 6, PANEL = 6, HT = 6;
  const nodes = [];
  for (let i = 0; i <= NP; i++) nodes.push({ x: i * PANEL, y: 0, name: 'B' + i });
  for (let i = 1; i < NP; i++) nodes.push({ x: i * PANEL, y: HT, name: 'T' + i });
  const T = (i) => NP + i;
  const bars = [];
  const add = (a, b, kind) => bars.push({ a, b, kind });
  for (let i = 0; i < NP; i++) add(i, i + 1, 'Membrure inférieure');
  for (let i = 1; i < NP - 1; i++) add(T(i), T(i + 1), 'Membrure supérieure');
  add(0, T(1), 'Diagonale d’extrémité'); add(NP, T(NP - 1), 'Diagonale d’extrémité');
  for (let i = 1; i < NP; i++) add(i, T(i), 'Montant');
  add(T(1), 2, 'Diagonale'); add(T(2), 3, 'Diagonale'); add(T(4), 3, 'Diagonale'); add(T(5), 4, 'Diagonale');
  const EA = 2.52e6; // kN : acier, E = 210 GPa, A = 120 cm²
  for (const b of bars) {
    const A = nodes[b.a], B = nodes[b.b];
    b.L = Math.hypot(B.x - A.x, B.y - A.y); b.c = (B.x - A.x) / b.L; b.s = (B.y - A.y) / b.L;
  }
  const fixed = new Set([0, 1, 2 * NP + 1]);
  function solve(P, pos, dead = 40) {
    const n2 = nodes.length * 2;
    const F = new Float64Array(n2);
    for (let i = 1; i < NP; i++) F[2 * i + 1] -= dead;
    if (pos >= 0 && pos <= NP * PANEL) {
      const i = Math.min(NP - 1, Math.floor(pos / PANEL)), f = (pos - i * PANEL) / PANEL;
      F[2 * i + 1] -= (1 - f) * P; F[2 * (i + 1) + 1] -= f * P;
    }
    const K = Array.from({ length: n2 }, () => new Float64Array(n2));
    for (const b of bars) {
      const k = EA / b.L, c = b.c, s = b.s;
      const ke = [[c * c, c * s, -c * c, -c * s], [c * s, s * s, -c * s, -s * s], [-c * c, -c * s, c * c, c * s], [-c * s, -s * s, c * s, s * s]];
      const idx = [2 * b.a, 2 * b.a + 1, 2 * b.b, 2 * b.b + 1];
      for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) K[idx[r]][idx[q]] += k * ke[r][q];
    }
    const free = [];
    for (let d = 0; d < n2; d++) if (!fixed.has(d)) free.push(d);
    const t0 = performance.now();
    const A = free.map((r) => { const row = new Float64Array(free.length + 1); free.forEach((q, j) => { row[j] = K[r][q]; }); row[free.length] = F[r]; return row; });
    const x = gaussSolve(A);
    const ms = performance.now() - t0;
    const u = new Float64Array(n2);
    free.forEach((d, j) => { u[d] = x[j]; });
    const N = bars.map((b) => (EA / b.L) * (b.c * (u[2 * b.b] - u[2 * b.a]) + b.s * (u[2 * b.b + 1] - u[2 * b.a + 1])));
    return { u, N, eq: free.length, ms };
  }
  return { nodes, bars, solve, NP, PANEL, HT, SPAN: NP * PANEL };
}

function treillis(root, { thumb }) {
  const M = bridgeModel();
  let load = 300, pos = 14, amp = true, hover = -1, res = null, geom = null;

  function compute() { res = M.solve(load, pos); }
  function draw() {
    const { ctx, w, h } = st;
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
    const x0 = -4, x1 = M.SPAN + 4, y0 = -3.6, y1 = M.HT + 3.4;
    const sc = Math.min((w - 20) / (x1 - x0), (h - 20) / (y1 - y0));
    const ox = (w - (x1 - x0) * sc) / 2 - x0 * sc, oy = h - (h - (y1 - y0) * sc) / 2 + y0 * sc;
    const X = (x) => ox + x * sc, Y = (y) => oy - y * sc;
    // quadrillage de plan
    ctx.lineWidth = 1;
    for (let gx = Math.ceil(x0); gx <= x1; gx++) { ctx.strokeStyle = gx % 6 === 0 ? P.grid2 : P.grid; line(ctx, X(gx), Y(y0), X(gx), Y(y1)); }
    for (let gy = Math.ceil(y0); gy <= y1; gy++) { ctx.strokeStyle = gy % 6 === 0 ? P.grid2 : P.grid; line(ctx, X(x0), Y(gy), X(x1), Y(gy)); }
    // rivière et culées
    ctx.fillStyle = 'rgba(74,100,224,.22)'; ctx.fillRect(X(0.6), Y(-2.6), (M.SPAN - 1.2) * sc, 1.4 * sc);
    ctx.fillStyle = '#1d2a4c';
    ctx.beginPath(); ctx.moveTo(X(x0), Y(-0.5)); ctx.lineTo(X(0.7), Y(-0.5)); ctx.lineTo(X(1.6), Y(-4)); ctx.lineTo(X(x0), Y(-4)); ctx.fill();
    ctx.beginPath(); ctx.moveTo(X(x1), Y(-0.5)); ctx.lineTo(X(M.SPAN - 0.7), Y(-0.5)); ctx.lineTo(X(M.SPAN - 1.6), Y(-4)); ctx.lineTo(X(x1), Y(-4)); ctx.fill();
    // déformée
    let umax = 0;
    for (let i = 0; i < M.nodes.length; i++) umax = Math.max(umax, Math.hypot(res.u[2 * i], res.u[2 * i + 1]));
    const k = amp && umax > 0 ? (0.16 * M.HT) / umax : 1;
    const pt = M.nodes.map((nd, i) => [X(nd.x + res.u[2 * i] * k), Y(nd.y + res.u[2 * i + 1] * k)]);
    geom = { pt, X, Y, sc, k };
    if (amp && !thumb) {
      ctx.setLineDash([4, 4]); ctx.strokeStyle = P.ink3; ctx.lineWidth = 1;
      for (const b of M.bars) { const A = M.nodes[b.a], B = M.nodes[b.b]; line(ctx, X(A.x), Y(A.y), X(B.x), Y(B.y)); }
      ctx.setLineDash([]);
    }
    // camion
    if (pos >= -6 && pos <= M.SPAN + 6) {
      const yAt = (x) => {
        if (x <= 0 || x >= M.SPAN) return Y(0);
        const i = Math.min(M.NP - 1, Math.floor(x / M.PANEL)), f = (x - i * M.PANEL) / M.PANEL;
        return pt[i][1] * (1 - f) + pt[i + 1][1] * f;
      };
      const yb = yAt(pos), tl = 8, th = 2.6;
      ctx.fillStyle = P.gold;
      ctx.beginPath(); ctx.roundRect(X(pos - tl / 2), yb - (th + 0.9) * sc, (tl - 2.2) * sc, th * sc, 2); ctx.fill();
      ctx.fillStyle = '#d99a2b';
      ctx.beginPath(); ctx.roundRect(X(pos + tl / 2 - 2), yb - (th + 0.5) * sc, 2 * sc, (th - 0.4) * sc, 3); ctx.fill();
      ctx.fillStyle = P.ink;
      for (const wx of [pos - 3, pos - 1.8, pos + 3]) { ctx.beginPath(); ctx.arc(X(wx), yb - 0.45 * sc, Math.max(2, 0.45 * sc), 0, 7); ctx.fill(); }
      if (!thumb && load > 0 && pos >= 0 && pos <= M.SPAN) {
        const ax = X(pos), ay = yb - (th + 1.4) * sc;
        ctx.strokeStyle = P.gold; ctx.fillStyle = P.gold; ctx.lineWidth = 2;
        line(ctx, ax, ay - 26, ax, ay);
        ctx.beginPath(); ctx.moveTo(ax, ay + 2); ctx.lineTo(ax - 5, ay - 6); ctx.lineTo(ax + 5, ay - 6); ctx.fill();
        ctx.font = FONT(12); ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(load + ' kN', ax, ay - 29);
      }
    }
    const nmax = Math.max(1, ...res.N.map(Math.abs));
    ctx.lineCap = 'round';
    M.bars.forEach((b, i) => {
      const N = res.N[i], f = Math.abs(N) / nmax;
      ctx.strokeStyle = Math.abs(N) < 0.5 ? P.ink3 : N > 0 ? P.blue : P.red;
      ctx.lineWidth = (thumb ? 1.2 : 1.6) + f * (thumb ? 4 : 7);
      if (i === hover) { ctx.save(); ctx.shadowColor = P.gold; ctx.shadowBlur = 12; }
      line(ctx, pt[b.a][0], pt[b.a][1], pt[b.b][0], pt[b.b][1]);
      if (i === hover) ctx.restore();
    });
    ctx.fillStyle = P.ink;
    for (const [x, y] of pt) { ctx.beginPath(); ctx.arc(x, y, thumb ? 2 : 3, 0, 7); ctx.fill(); }
    // appuis
    const sup = (i, roller) => {
      const [x, y] = pt[i], s = Math.max(6, sc * 0.8);
      ctx.fillStyle = P.ink2;
      ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x - s, y + s * 1.3); ctx.lineTo(x + s, y + s * 1.3); ctx.fill();
      if (roller) { ctx.beginPath(); ctx.arc(x - s / 2, y + s * 1.3 + 3, 2.6, 0, 7); ctx.arc(x + s / 2, y + s * 1.3 + 3, 2.6, 0, 7); ctx.fill(); }
    };
    sup(0, false); sup(M.NP, true);
    if (!thumb && hover >= 0) {
      const b = M.bars[hover], [ax, ay] = pt[b.a], [bx, by] = pt[b.b];
      const N = res.N[hover];
      const txt = `${nf(Math.abs(N))} kN`;
      ctx.font = FONT(12); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(txt).width + 14, mx = (ax + bx) / 2, my = (ay + by) / 2 - 16;
      ctx.fillStyle = 'rgba(13,20,36,.9)'; ctx.beginPath(); ctx.roundRect(mx - tw / 2, my - 11, tw, 22, 6); ctx.fill();
      ctx.fillStyle = N >= 0 ? P.blue : P.red; ctx.fillText(txt, mx, my);
    }
  }
  function info() {
    let it = 0, ic = 0;
    res.N.forEach((N, i) => { if (N > res.N[it]) it = i; if (N < res.N[ic]) ic = i; });
    let dmax = 0;
    for (let i = 0; i <= M.NP; i++) dmax = Math.max(dmax, -res.u[2 * i + 1]);
    const nm = (i) => `${M.bars[i].kind} ${M.nodes[M.bars[i].a].name}–${M.nodes[M.bars[i].b].name}`;
    const rows = [
      ['Traction maximale', `${nf(res.N[it])} kN (${nm(it)})`],
      ['Compression maximale', `${nf(-res.N[ic])} kN (${nm(ic)})`],
      ['Flèche maximale', `${fr(dmax * 1000)} mm`],
      ['Système résolu', `${res.eq} équations en ${res.ms < 0.1 ? 'moins de 0,1' : fr(res.ms, 1)} ms`],
    ];
    if (hover >= 0) rows.push(['Barre survolée', `${nm(hover)} : ${nf(Math.abs(res.N[hover]))} kN en ${res.N[hover] >= 0 ? 'traction' : 'compression'}`]);
    setRead(rd, rows);
  }

  compute();
  const st = makeStage(root, (w) => (w < 560 ? 0.62 : 0.4), () => draw(), thumb);
  draw();
  if (thumb) return () => st.destroy();
  const posR = range('Position du camion', 0, 36, 0.5, pos, (x) => fr(x) + ' m', (x) => { pos = x; compute(); draw(); info(); });
  let dir = 1;
  const anim = loop((dt) => {
    pos += dir * dt * 5;
    if (pos > M.SPAN + 6) { pos = -6; }
    compute(); draw(); info();
    posR.set(Math.max(0, Math.min(36, Math.round(pos * 2) / 2)));
  });
  const goBtn = button('Faire traverser le camion', () => {
    if (anim.on) { anim.stop(); goBtn.textContent = 'Faire traverser le camion'; } else { if (pos >= M.SPAN) pos = -6; anim.start(); goBtn.textContent = 'Arrêter'; }
  }, 'btn sm primary');
  const b = bar(st);
  b.append(
    range('Charge', 0, 600, 10, load, (x) => x + ' kN', (x) => { load = x; compute(); draw(); info(); }).el,
    posR.el, goBtn,
    check('Exagérer la déformée', amp, (x) => { amp = x; draw(); }),
  );
  const pick = (e) => {
    if (!geom) return;
    const r = st.cv.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    let best = -1, bd = 12;
    M.bars.forEach((bb, i) => {
      const [ax, ay] = geom.pt[bb.a], [bx, by] = geom.pt[bb.b];
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
      const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2));
      const d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
      if (d < bd) { bd = d; best = i; }
    });
    if (best !== hover) { hover = best; draw(); info(); }
  };
  st.cv.addEventListener('pointermove', pick);
  st.cv.addEventListener('pointerdown', pick);
  st.cv.addEventListener('pointerleave', () => { if (hover >= 0) { hover = -1; draw(); info(); } });
  const rd = readout(root);
  root.append(el('p', { class: 'demo-note' }, el('span', { class: 'key blue' }), ' traction  ', el('span', { class: 'key red' }), ' compression. L’épaisseur d’une barre est proportionnelle à son effort. Le poids propre du tablier (40 kN par nœud) est toujours appliqué.'));
  info();
  return () => { anim.stop(); st.destroy(); };
}

/* ───────── 7. GPS de Dakar (Expert) ───────── */

const DKR_NODES = [
  ['Almadies', 0.05, 0.33], ['Ngor', 0.13, 0.19], ['Yoff', 0.33, 0.16], ['Ouakam', 0.17, 0.43], ['Mermoz', 0.26, 0.55],
  ['Fann', 0.27, 0.71], ['Point E', 0.34, 0.62], ['Plateau', 0.40, 0.93], ['Médina', 0.40, 0.79], ['Colobane', 0.48, 0.73],
  ['Liberté', 0.43, 0.49], ['Grand Yoff', 0.47, 0.36], ['Parcelles', 0.52, 0.19], ['Patte d’Oie', 0.57, 0.31], ['HLM', 0.53, 0.60],
  ['Hann', 0.63, 0.66], ['Guédiawaye', 0.69, 0.17], ['Pikine', 0.72, 0.44], ['Thiaroye', 0.82, 0.53], ['Keur Massar', 0.87, 0.30], ['Rufisque', 0.96, 0.65],
];
const DKR_ROADS = [
  // [a, b, minutes, type] — temps fictifs, plan schématique
  [7, 5, 9, 'corniche'], [5, 3, 10, 'corniche'], [3, 0, 7, 'corniche'], [0, 1, 5, 'route'], [1, 2, 8, 'route'],
  [3, 2, 10, 'route'], [3, 4, 6, 'route'], [4, 6, 5, 'route'], [6, 5, 4, 'route'], [7, 8, 6, 'route'], [8, 5, 6, 'route'],
  [8, 6, 6, 'route'], [8, 9, 5, 'route'], [9, 14, 6, 'route'], [14, 10, 6, 'route'], [14, 15, 7, 'route'], [12, 16, 10, 'route'],
  [2, 11, 9, 'route'], [2, 12, 9, 'route'], [11, 12, 8, 'route'], [11, 14, 8, 'route'], [13, 12, 5, 'route'], [16, 17, 9, 'route'],
  [16, 19, 11, 'route'], [18, 19, 9, 'route'], [19, 20, 16, 'route'],
  [6, 10, 6, 'vdn'], [4, 10, 7, 'vdn'], [10, 11, 6, 'vdn'], [11, 13, 5, 'vdn'], [13, 16, 10, 'vdn'], [13, 17, 9, 'vdn'],
  [9, 15, 9, 'autoroute'], [15, 17, 8, 'autoroute'], [17, 18, 7, 'autoroute'], [18, 20, 13, 'autoroute'],
];
const DKR_LAND = [[0.02, 0.32], [0.08, 0.18], [0.2, 0.12], [0.4, 0.1], [0.6, 0.11], [0.78, 0.1], [0.92, 0.16], [1.02, 0.22], [1.02, 0.78], [0.88, 0.74], [0.74, 0.74], [0.62, 0.75], [0.52, 0.8], [0.46, 0.98], [0.37, 0.99], [0.33, 0.86], [0.25, 0.78], [0.19, 0.62], [0.11, 0.5], [0.03, 0.41]];

function gps(root, { thumb }) {
  const n = DKR_NODES.length;
  let start = 3, goal = 20, jam = false, showTimes = true, pickNext = 'goal';
  let S = null;
  const adj = Array.from({ length: n }, () => []);
  DKR_ROADS.forEach((r, i) => { adj[r[0]].push([r[1], i]); adj[r[1]].push([r[0], i]); });
  const wt = (i) => DKR_ROADS[i][2] * (jam && DKR_ROADS[i][3] === 'vdn' ? 3.5 : 1);

  function init() { const dist = new Array(n).fill(Infinity); dist[start] = 0; S = { dist, prev: new Array(n).fill(-1), via: new Array(n).fill(-1), fixed: new Uint8Array(n), cur: -1, relaxed: [], done: false, nfixed: 0, path: null }; }
  function step() {
    if (!S || S.done) return;
    let u = -1;
    for (let i = 0; i < n; i++) if (!S.fixed[i] && S.dist[i] < Infinity && (u < 0 || S.dist[i] < S.dist[u])) u = i;
    if (u < 0) { S.done = true; return; }
    S.fixed[u] = 1; S.cur = u; S.nfixed++; S.relaxed = [];
    if (u === goal) {
      S.done = true;
      const path = [goal], edges = [];
      for (let v = goal; S.prev[v] >= 0; v = S.prev[v]) { path.unshift(S.prev[v]); edges.push(S.via[v]); }
      S.path = { nodes: path, edges: new Set(edges) };
      return;
    }
    for (const [v, ei] of adj[u]) {
      if (S.fixed[v]) continue;
      const nd = S.dist[u] + wt(ei);
      if (nd < S.dist[v]) { S.dist[v] = nd; S.prev[v] = u; S.via[v] = ei; S.relaxed.push(ei); }
    }
  }
  let geo = null;
  function draw() {
    const { ctx, w, h } = st;
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
    const m = thumb ? 8 : 20, sx = (w - 2 * m - (thumb ? 0 : 70)) / 1.02, sy = (h - 2 * m) / 0.9;
    const X = (x) => m + x * sx, Y = (y) => m + (y - 0.1) * sy;
    geo = { X, Y };
    // mer : hachures légères
    ctx.strokeStyle = 'rgba(74,100,224,.10)'; ctx.lineWidth = 1;
    for (let k = -h; k < w; k += 14) line(ctx, k, h, k + h, 0);
    ctx.fillStyle = P.land; ctx.strokeStyle = P.grid2; ctx.lineWidth = 1.5;
    ctx.beginPath(); DKR_LAND.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.closePath(); ctx.fill(); ctx.stroke();
    // routes
    ctx.lineCap = 'round';
    DKR_ROADS.forEach((r, i) => {
      const [a, b, , type] = r;
      const A = DKR_NODES[a], B = DKR_NODES[b];
      const jammed = jam && type === 'vdn';
      ctx.strokeStyle = jammed ? 'rgba(255,107,91,.75)' : type === 'autoroute' ? '#3a4f86' : type === 'vdn' ? '#34467a' : '#2a3a66';
      ctx.lineWidth = thumb ? 1.6 : type === 'autoroute' ? 5 : type === 'vdn' ? 4 : 3;
      line(ctx, X(A[1]), Y(A[2]), X(B[1]), Y(B[2]));
    });
    if (S) {
      ctx.strokeStyle = P.gold; ctx.lineWidth = 3;
      for (const ei of S.relaxed) { const [a, b] = DKR_ROADS[ei]; line(ctx, X(DKR_NODES[a][1]), Y(DKR_NODES[a][2]), X(DKR_NODES[b][1]), Y(DKR_NODES[b][2])); }
      if (S.path) {
        ctx.save(); ctx.shadowColor = P.cyan; ctx.shadowBlur = 10; ctx.strokeStyle = P.cyan; ctx.lineWidth = thumb ? 3.5 : 6;
        ctx.beginPath();
        S.path.nodes.forEach((v, i) => (i ? ctx.lineTo(X(DKR_NODES[v][1]), Y(DKR_NODES[v][2])) : ctx.moveTo(X(DKR_NODES[v][1]), Y(DKR_NODES[v][2]))));
        ctx.stroke(); ctx.restore();
      }
    }
    if (showTimes && !thumb) {
      ctx.font = MONO(10.5); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      DKR_ROADS.forEach((r, i) => {
        const A = DKR_NODES[r[0]], B = DKR_NODES[r[1]];
        const mx = X((A[1] + B[1]) / 2), my = Y((A[2] + B[2]) / 2);
        const t = String(Math.round(wt(i)));
        ctx.fillStyle = P.land; ctx.fillRect(mx - 9, my - 7, 18, 14);
        ctx.fillStyle = jam && r[3] === 'vdn' ? P.red : P.ink3; ctx.fillText(t, mx, my);
      });
    }
    // quartiers
    DKR_NODES.forEach(([name, x, y], i) => {
      const cx = X(x), cy = Y(y);
      const fixed = S && S.fixed[i], seen = S && S.dist[i] < Infinity;
      if (S && S.cur === i && !S.done) { ctx.fillStyle = 'rgba(242,184,75,.25)'; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.arc(cx, cy, thumb ? 3 : 6, 0, 7);
      ctx.fillStyle = fixed ? P.blue : seen ? P.bg : P.ink3; ctx.fill();
      if (seen && !fixed) { ctx.strokeStyle = P.blue; ctx.lineWidth = 2; ctx.stroke(); }
      if (i === start || i === goal) { ctx.strokeStyle = i === start ? P.green : P.red; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, thumb ? 6 : 10, 0, 7); ctx.stroke(); }
      if (!thumb) {
        ctx.font = FONT(11.5); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        const lx = cx + 12, ly = cy - 1;
        ctx.lineWidth = 3; ctx.strokeStyle = P.land; ctx.strokeText(name, lx, ly);
        ctx.fillStyle = i === start ? P.green : i === goal ? P.red : P.ink2; ctx.fillText(name, lx, ly);
        if (seen) {
          ctx.font = MONO(10.5, 700); const t = Math.round(S.dist[i]) + ' min';
          ctx.strokeText(t, lx, ly + 13); ctx.fillStyle = fixed ? P.blue : P.ink3; ctx.fillText(t, lx, ly + 13);
        }
      }
    });
  }
  function info() {
    if (thumb) return;
    const rows = [['Départ', DKR_NODES[start][0]], ['Arrivée', DKR_NODES[goal][0]]];
    if (S && S.path) {
      rows.push(['Itinéraire', S.path.nodes.map((v) => DKR_NODES[v][0]).join(' → ')]);
      rows.push(['Durée', Math.round(S.dist[goal]) + ' min']);
      rows.push(['Quartiers fixés', `${S.nfixed} sur ${n} avant d’atteindre l’arrivée`]);
    } else if (S) rows.push(['Quartiers fixés', `${S.nfixed} sur ${n}`]);
    else rows.push(['Sur la carte', `le prochain clic choisit ${pickNext === 'start' ? 'le départ' : 'l’arrivée'}`]);
    setRead(rd, rows);
  }

  const st = makeStage(root, (w) => (w < 560 ? 0.95 : 0.52), () => draw(), thumb);
  if (thumb) { init(); while (!S.done) step(); S.relaxed = []; draw(); return () => st.destroy(); }
  const anim = loop((() => { let acc = 0; return (dt) => { acc += dt; if (acc < 0.32) return; acc = 0; step(); draw(); info(); if (S.done) { S.relaxed = []; draw(); return false; } }; })());
  function reset() { anim.stop(); S = null; selA.value = start; selB.value = goal; draw(); info(); }
  function run() { anim.stop(); init(); if (reduced()) { while (!S.done) step(); S.relaxed = []; draw(); info(); return; } draw(); anim.start(); }
  const opts = () => DKR_NODES.map(([nm], i) => el('option', { value: i }, nm));
  const selA = el('select', { class: 'select', 'aria-label': 'Départ' }, ...opts());
  const selB = el('select', { class: 'select', 'aria-label': 'Arrivée' }, ...opts());
  selA.value = start; selB.value = goal;
  selA.addEventListener('change', () => { start = +selA.value; reset(); });
  selB.addEventListener('change', () => { goal = +selB.value; reset(); });
  const b = bar(st);
  b.append(
    el('label', {}, el('span', {}, 'Départ'), selA), el('label', {}, el('span', {}, 'Arrivée'), selB),
    button('Trouver l’itinéraire', run, 'btn sm primary'),
    button('Pas à pas', () => { anim.stop(); if (!S || S.done) init(); step(); if (S.done) S.relaxed = []; draw(); info(); }),
    check('Embouteillage sur la VDN', jam, (x) => { jam = x; if (S) run(); else draw(); }),
    check('Temps de trajet', showTimes, (x) => { showTimes = x; draw(); }),
  );
  st.cv.addEventListener('pointerdown', (e) => {
    if (!geo) return;
    const r = st.cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    let best = -1, bd = 22;
    DKR_NODES.forEach(([, x, y], i) => { const d = Math.hypot(geo.X(x) - px, geo.Y(y) - py); if (d < bd) { bd = d; best = i; } });
    if (best < 0) return;
    if (pickNext === 'start') { if (best !== goal) start = best; pickNext = 'goal'; } else { if (best !== start) goal = best; pickNext = 'start'; }
    reset();
  });
  const rd = readout(root);
  root.append(el('p', { class: 'demo-note' }, 'Plan schématique : les positions et les temps de trajet sont simplifiés pour l’exemple.'));
  info(); draw();
  return () => { anim.stop(); st.destroy(); };
}

/* ───────── 8. A* et labyrinthes (Diamant) ───────── */

function astar(root, { thumb }) {
  const C = 41, R = 23, n = C * R;
  let walls = new Uint8Array(n), S = [3, 11], G = [37, 11], algo = 'astar', view = null, cmp = null;
  let rnd = mulberry(thumb ? 11 : Date.now());

  function search(useH) {
    const s = S[1] * C + S[0], t = G[1] * C + G[0];
    const g = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), closed = new Uint8Array(n);
    const hk = (i) => Math.abs((i % C) - G[0]) + Math.abs(((i / C) | 0) - G[1]);
    const HF = [], HH = [], HI = [];
    const less = (a, b) => HF[a] < HF[b] || (HF[a] === HF[b] && HH[a] < HH[b]);
    const sw = (a, b) => { [HF[a], HF[b]] = [HF[b], HF[a]]; [HH[a], HH[b]] = [HH[b], HH[a]]; [HI[a], HI[b]] = [HI[b], HI[a]]; };
    const push = (f, h2, i) => { HF.push(f); HH.push(h2); HI.push(i); let k = HF.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (less(k, p)) { sw(k, p); k = p; } else break; } };
    const pop = () => { const i = HI[0]; const L = HF.length - 1; sw(0, L); HF.pop(); HH.pop(); HI.pop(); let k = 0; for (;;) { const a = 2 * k + 1, b = a + 1; let m = k; if (a < HF.length && less(a, m)) m = a; if (b < HF.length && less(b, m)) m = b; if (m === k) break; sw(k, m); k = m; } return i; };
    g[s] = 0; push(useH ? hk(s) : 0, useH ? hk(s) : 0, s);
    const order = [];
    let found = false;
    while (HF.length) {
      const u = pop();
      if (closed[u]) continue;
      closed[u] = 1; order.push(u);
      if (u === t) { found = true; break; }
      const x = u % C, y = (u / C) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue;
        const v = ny * C + nx;
        if (walls[v] || closed[v]) continue;
        const ng = g[u] + 1;
        if (ng < g[v]) { g[v] = ng; prev[v] = u; push(ng + (useH ? hk(v) : 0), useH ? hk(v) : 0, v); }
      }
    }
    const path = [];
    if (found) for (let v = t; v >= 0; v = prev[v]) path.unshift(v);
    return { order, path, found };
  }
  function maze() {
    walls.fill(1);
    const carve = (x, y) => { walls[y * C + x] = 0; };
    const stack = [[1, 1]]; carve(1, 1);
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const nb = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([dx, dy]) => [x + dx, y + dy, x + dx / 2, y + dy / 2]).filter(([nx, ny]) => nx > 0 && ny > 0 && nx < C - 1 && ny < R - 1 && walls[ny * C + nx]);
      if (!nb.length) { stack.pop(); continue; }
      const [nx, ny, mx, my] = nb[Math.floor(rnd() * nb.length)];
      carve(mx, my); carve(nx, ny); stack.push([nx, ny]);
    }
    for (let k = 0; k < 70; k++) { const x = 1 + Math.floor(rnd() * (C - 2)), y = 1 + Math.floor(rnd() * (R - 2)); if ((x + y) % 2 === 1) walls[y * C + x] = 0; }
    S = [1, 1]; G = [C - 2, R - 2];
  }
  function draw() {
    const { ctx, w, h } = st;
    const cs = Math.min(w / C, h / R), ox = (w - cs * C) / 2, oy = (h - cs * R) / 2;
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
    if (view) {
      const k = view.shown, tot = view.res.order.length || 1;
      for (let j = 0; j < k; j++) {
        const i = view.res.order[j], f = j / tot;
        ctx.fillStyle = `rgba(${Math.round(42 + 81 * f)},${Math.round(70 + 77 * f)},${Math.round(200 + 55 * f)},${0.35 + 0.35 * f})`;
        ctx.fillRect(ox + (i % C) * cs, oy + ((i / C) | 0) * cs, cs + 0.5, cs + 0.5);
      }
    }
    ctx.fillStyle = '#3a4a78';
    for (let i = 0; i < n; i++) if (walls[i]) ctx.fillRect(ox + (i % C) * cs, oy + ((i / C) | 0) * cs, cs + 0.4, cs + 0.4);
    if (!thumb) {
      ctx.strokeStyle = 'rgba(255,255,255,.035)'; ctx.lineWidth = 1;
      for (let x = 0; x <= C; x++) line(ctx, ox + x * cs, oy, ox + x * cs, oy + R * cs);
      for (let y = 0; y <= R; y++) line(ctx, ox, oy + y * cs, ox + C * cs, oy + y * cs);
    }
    if (view && view.shown >= view.res.order.length && view.res.path.length) {
      ctx.strokeStyle = P.gold; ctx.lineWidth = Math.max(2, cs * 0.35); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      view.res.path.forEach((i, k) => { const x = ox + ((i % C) + 0.5) * cs, y = oy + (((i / C) | 0) + 0.5) * cs; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
    }
    const mark = ([x, y], color, letter) => {
      const cx = ox + (x + 0.5) * cs, cy = oy + (y + 0.5) * cs;
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, cs * 0.62, 0, 7); ctx.fill();
      if (!thumb) { ctx.fillStyle = P.bg; ctx.font = FONT(Math.max(9, cs * 0.7)); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, cx, cy + 0.5); }
    };
    mark(S, P.green, 'D'); mark(G, P.red, 'A');
    st.geo = { cs, ox, oy };
  }
  const name = (a) => (a === 'astar' ? 'A*' : 'Dijkstra');
  function info() {
    if (thumb) return;
    const rows = [];
    if (cmp) {
      for (const a of ['dijkstra', 'astar']) rows.push([name(a), cmp[a].found ? `${nf(cmp[a].order.length)} cases explorées, chemin de ${cmp[a].path.length - 1} pas` : 'aucun chemin']);
      if (cmp.astar.found) rows.push(['Économie', `A* a exploré ${Math.round(100 - (100 * cmp.astar.order.length) / Math.max(1, cmp.dijkstra.order.length))} % de cases en moins`]);
    } else if (view && view.shown >= view.res.order.length) rows.push([name(view.algo), view.res.found ? `${nf(view.res.order.length)} cases explorées, chemin de ${view.res.path.length - 1} pas` : 'aucun chemin : l’arrivée est enfermée']);
    else rows.push(['Conseil', 'Glisse sur la grille pour poser ou effacer des murs. Déplace D et A.']);
    setRead(rd, rows);
  }

  const st = makeStage(root, (w) => (R / C) * (w < 560 ? 1.15 : 1), () => draw(), thumb);
  if (thumb) { maze(); view = { res: search(true), shown: Infinity, algo: 'astar' }; view.shown = view.res.order.length; draw(); return () => st.destroy(); }
  const anim = loop(() => {
    view.shown = Math.min(view.res.order.length, view.shown + Math.max(2, Math.ceil(view.res.order.length / 100)));
    draw();
    if (view.shown >= view.res.order.length) { info(); return false; }
  });
  function run(animate) {
    anim.stop(); cmp = null;
    view = { res: search(algo === 'astar'), shown: 0, algo };
    if (!animate || reduced()) { view.shown = view.res.order.length; draw(); info(); } else anim.start();
  }
  function edited() { cmp = null; if (view && view.shown >= view.res.order.length) run(false); else { view = null; anim.stop(); draw(); info(); } }
  let drag = null;
  const cellAt = (e) => {
    const r = st.cv.getBoundingClientRect(), g = st.geo;
    const x = Math.floor((e.clientX - r.left - g.ox) / g.cs), y = Math.floor((e.clientY - r.top - g.oy) / g.cs);
    return x >= 0 && y >= 0 && x < C && y < R ? [x, y] : null;
  };
  st.cv.style.touchAction = 'none';
  st.cv.addEventListener('pointerdown', (e) => {
    const c = cellAt(e); if (!c) return;
    st.cv.setPointerCapture(e.pointerId);
    if (c[0] === S[0] && c[1] === S[1]) drag = 'S';
    else if (c[0] === G[0] && c[1] === G[1]) drag = 'G';
    else { drag = walls[c[1] * C + c[0]] ? 'erase' : 'paint'; walls[c[1] * C + c[0]] = drag === 'paint' ? 1 : 0; edited(); }
  });
  st.cv.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const c = cellAt(e); if (!c) return;
    const i = c[1] * C + c[0];
    if (drag === 'S' || drag === 'G') {
      if (walls[i]) return;
      const o = drag === 'S' ? G : S;
      if (c[0] === o[0] && c[1] === o[1]) return;
      if (drag === 'S') S = c; else G = c;
      edited();
    } else if (!(c[0] === S[0] && c[1] === S[1]) && !(c[0] === G[0] && c[1] === G[1])) {
      const v = drag === 'paint' ? 1 : 0;
      if (walls[i] !== v) { walls[i] = v; edited(); }
    }
  });
  const end = () => { drag = null; };
  st.cv.addEventListener('pointerup', end);
  st.cv.addEventListener('pointercancel', end);
  const algoBtns = [['astar', 'A*'], ['dijkstra', 'Dijkstra']].map(([a, t]) => {
    const c = el('button', { type: 'button', class: 'chip', 'aria-pressed': String(a === algo) }, t);
    c.addEventListener('click', () => { algo = a; algoBtns.forEach(([x, cc]) => cc.setAttribute('aria-pressed', String(x === algo))); run(true); });
    return [a, c];
  });
  const b = bar(st);
  b.append(
    ...algoBtns.map((x) => x[1]),
    button('Lancer la recherche', () => run(true), 'btn sm primary'),
    button('Comparer les deux', () => { anim.stop(); cmp = { astar: search(true), dijkstra: search(false) }; view = { res: cmp[algo], shown: cmp[algo].order.length, algo }; draw(); info(); }),
    button('Labyrinthe', () => { maze(); view = null; cmp = null; anim.stop(); draw(); info(); }),
    button('Effacer les murs', () => { walls.fill(0); view = null; cmp = null; anim.stop(); draw(); info(); }),
  );
  const rd = readout(root);
  // Quelques murs de départ pour que la différence se voie tout de suite.
  for (let y = 4; y < R - 4; y++) walls[y * C + 20] = 1;
  for (let x = 12; x <= 20; x++) walls[4 * C + x] = 1;
  for (let x = 12; x <= 20; x++) walls[(R - 5) * C + x] = 1;
  draw(); info();
  return () => { anim.stop(); st.destroy(); };
}

export const DEMOS = { trajectoire, mandelbrot, automate, arbre, tris, treillis, gps, astar };
