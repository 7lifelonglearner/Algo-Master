// Exécution dans l'interface : console interactive, pas à pas, variables, tableau de trace.
import { Interpreter } from '../lang/interpreter.js';
import { AlgoError } from '../lang/parser.js';
import { esc } from './dom.js';

const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

export function errorHtml(err, { prefix = '' } = {}) {
  const where = err.line ? `Ligne ${err.line}` : '';
  const kind = err.kind === 'syntaxe' ? 'Erreur d’écriture' : err.kind === 'interne' ? 'Erreur interne' : 'Erreur pendant l’exécution';
  return `<div class="errbox" role="alert">
    <div class="where">${prefix}${kind}${where ? ' · ' + where : ''}</div>
    <b>${esc(err.message)}</b>
    ${err.hint ? `<div class="hint">${esc(err.hint)}</div>` : ''}
  </div>`;
}

export class Runner {
  constructor({ editor, out, vars, trace, onState, onAchievement }) {
    this.editor = editor;
    this.outEl = out;
    this.varsEl = vars;
    this.traceEl = trace;
    this.onState = onState || (() => {});
    this.onAchievement = onAchievement || (() => {});
    this.state = 'idle';
    this.it = null;
    this.prevSnap = new Map();
    this.speed = 0;
    this.clearOut('Clique sur « Exécuter » (ou Ctrl + Entrée) pour lancer ton algorithme.');
  }

  setState(s) {
    this.state = s;
    this.onState(s, this);
  }

  clearOut(placeholder) {
    this.outEl.innerHTML = `<div class="console" aria-live="polite">${placeholder ? `<span class="placeholder">${esc(placeholder)}</span>` : ''}</div>`;
    this.con = this.outEl.firstElementChild;
    this.lineEl = null;
  }

  write(text, nl) {
    if (!this.lineEl) {
      this.lineEl = document.createElement('div');
      this.con.appendChild(this.lineEl);
    }
    this.lineEl.appendChild(document.createTextNode(text));
    if (nl) {
      if (!this.lineEl.textContent) this.lineEl.innerHTML = '&nbsp;';
      this.lineEl = null;
    }
    this.outCount = (this.outCount || 0) + 1;
    if (this.outCount % 50 === 0) this.outEl.scrollTop = this.outEl.scrollHeight;
  }

  sys(html, cls = 'o-sys') {
    const d = document.createElement('div');
    d.className = cls;
    d.innerHTML = html;
    this.con.appendChild(d);
    this.lineEl = null;
    this.outEl.scrollTop = this.outEl.scrollHeight;
    return d;
  }

  start({ step = false, input = null } = {}) {
    this.stop(true);
    this.clearOut();
    this.editor.setMarks({});
    this.prevSnap = new Map();
    this.outCount = 0;
    this.t0 = performance.now();
    try {
      this.it = new Interpreter(this.editor.value, {
        stepMode: step,
        trace: true,
        input,
        breakpoints: this.editor.breakpoints.size ? this.editor.breakpoints : null,
        onOut: (t, nl) => this.write(t, nl),
        seed: (Math.random() * 2 ** 31) | 0,
      });
      this.gen = this.it.run();
    } catch (e) {
      this.showError(e);
      return;
    }
    this.stopped = false;
    if (step) this.onAchievement('debogueur');
    this.pump(step ? 'step' : 'run');
  }

  async pump(mode) {
    this.mode = mode;
    this.setState('running');
    const it = this.it;
    let last = performance.now();
    for (;;) {
      if (this.stopped || it !== this.it) return;
      let r;
      try {
        const v = this.pending;
        this.pending = undefined;
        r = this.gen.next(v);
      } catch (e) {
        if (e && e.stopped) return;
        this.showError(e);
        return;
      }
      if (r.done) { this.finish(); return; }
      const ev = r.value;
      if (ev.type === 'input') { this.askInput(ev.desc); return; }
      if (ev.type === 'step') {
        if (ev.bp && this.mode !== 'stepping-through') { this.pause(ev.line, true); return; }
        if (this.mode === 'step') { this.pause(ev.line); return; }
        if (this.mode === 'over' && it.depth <= this.overDepth) { this.pause(ev.line); return; }
      }
      if (performance.now() - last > 24) {
        await frame();
        last = performance.now();
      }
    }
  }

  pause(line, bp = false) {
    this.editor.setMarks({ cur: line });
    this.renderVars();
    this.renderTrace();
    this.setState('paused');
    if (bp) this.sys(`Pause au point d’arrêt, ligne ${line}.`);
    if (this.auto) this.scheduleAuto();
  }

  step() {
    if (!this.it || this.state === 'idle' || this.state === 'done' || this.state === 'error') { this.start({ step: true, input: this.fixedInput }); return; }
    if (this.state !== 'paused') return;
    this.it.stepMode = true;
    this.pump('step');
  }

  stepOver() {
    if (!this.it || this.state !== 'paused') { this.step(); return; }
    this.it.stepMode = true;
    this.overDepth = this.it.depth;
    this.pump('over');
  }

  cont() {
    if (this.state !== 'paused') return;
    this.it.stepMode = false;
    this.editor.setMarks({});
    this.pump('run');
  }

  setAuto(on, speed) {
    this.auto = on;
    this.speed = speed ?? this.speed;
    clearTimeout(this.autoT);
    if (on) {
      if (this.state === 'paused') this.scheduleAuto();
      else if (this.state !== 'running' && this.state !== 'input') this.step();
    }
  }

  scheduleAuto() {
    clearTimeout(this.autoT);
    const delay = [900, 500, 250, 100, 30][this.speed] ?? 300;
    this.autoT = setTimeout(() => { if (this.auto && this.state === 'paused') this.step(); }, delay);
  }

  askInput(desc) {
    this.setState('input');
    this.renderVars();
    this.editor.setMarks({ cur: this.it.line });
    const box = document.createElement('form');
    box.className = 'cin';
    box.innerHTML = `<label class="sr-only" for="cin-field">Valeur pour ${esc(desc)}</label><input id="cin-field" autocomplete="off" enterkeyhint="send" placeholder="Saisis ${esc(desc)} puis Entrée"><button class="btn sm primary" type="submit">Valider</button>`;
    this.con.appendChild(box);
    const field = box.querySelector('input');
    setTimeout(() => field.focus({ preventScroll: false }), 20);
    this.outEl.scrollTop = this.outEl.scrollHeight;
    box.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = field.value;
      box.remove();
      const echo = document.createElement('div');
      echo.className = 'o-in';
      echo.textContent = v === '' ? '⏎' : v;
      if (this.lineEl) { this.lineEl.appendChild(echo); echo.style.display = 'inline'; echo.style.marginLeft = '6px'; this.lineEl = null; }
      else this.con.appendChild(echo);
      this.pending = v;
      this.editor.setMarks({});
      this.pump(this.mode === 'step' ? 'step' : this.mode);
    });
  }

  finish() {
    this.editor.setMarks({});
    const dt = (performance.now() - this.t0) / 1000;
    const it = this.it;
    this.sys(`Terminé · ${it.steps.toLocaleString('fr-FR')} étape${it.steps > 1 ? 's' : ''}${dt > 0.05 ? ` · ${dt.toFixed(2).replace('.', ',')} s` : ''}`);
    this.renderVars();
    this.renderTrace();
    this.setState('done');
    this.auto = false;
    this.onAchievement('run');
  }

  showError(e) {
    if (!(e instanceof AlgoError)) {
      console.error(e);
      e = new AlgoError('Erreur interne de l’interpréteur : ' + (e && e.message), this.it ? this.it.line : 0, 'Signale ce problème avec ton code.', 'interne');
    }
    this.con.insertAdjacentHTML('beforeend', errorHtml(e));
    this.lineEl = null;
    this.outEl.scrollTop = this.outEl.scrollHeight;
    if (e.line) this.editor.setMarks({ err: e.line });
    if (this.it) { this.renderVars(); this.renderTrace(); }
    this.setState('error');
    this.auto = false;
    this.lastError = e;
  }

  stop(silent) {
    this.stopped = true;
    this.auto = false;
    clearTimeout(this.autoT);
    if (this.gen) { try { this.gen.return(); } catch { /* rien */ } }
    this.gen = null;
    if (!silent && (this.state === 'running' || this.state === 'paused' || this.state === 'input')) {
      this.sys('Exécution arrêtée.');
      this.editor.setMarks({});
      this.setState('idle');
    }
  }

  // ───────── Variables ─────────
  renderVars() {
    if (!this.varsEl) return;
    if (!this.it || !this.it.main) { this.varsEl.innerHTML = '<div class="vars"><p class="muted small">Les variables apparaîtront ici pendant l’exécution pas à pas.</p></div>'; return; }
    const frames = this.it.snapshot();
    const snap = new Map();
    let h = '<div class="vars">';
    frames.forEach((f, fi) => {
      const current = fi === frames.length - 1;
      h += `<section><h4>${fi === 0 ? 'Algorithme' : (current ? 'Appel en cours : ' : 'Appel : ') + esc(f.name)}${f.call ? ` <span class="faint">(appelé ligne ${f.call})</span>` : ''}</h4><table>`;
      if (!f.vars.length) h += '<tr><td colspan="3" class="faint">aucune variable</td></tr>';
      for (const v of f.vars) {
        const key = fi + ':' + v.name;
        const txt = valText(v.val);
        snap.set(key, txt);
        const changed = this.prevSnap.has(key) && this.prevSnap.get(key) !== txt;
        h += `<tr class="${changed ? 'changed' : ''}"><td>${esc(v.name)}</td><td class="t">${v.konst ? 'constante' : esc(v.type)}${v.ref ? ` → ${esc(v.ref)}` : ''}</td><td class="v">${valHtml(v.val)}</td></tr>`;
      }
      h += '</table></section>';
    });
    h += '</div>';
    this.varsEl.innerHTML = h;
    this.prevSnap = snap;
  }

  renderTrace() {
    if (!this.traceEl) return;
    this.traceEl.innerHTML = traceHtml(this.it ? this.it.trace : []);
  }
}

function valText(v) {
  if (v.kind === 'array') return v.cells.join(',');
  if (v.kind === 'record') return v.fields.map((f) => f.text).join(',');
  return v.text;
}

function valHtml(v) {
  if (v.kind === 'unset') return `<span class="faint">${esc(v.text)}</span>`;
  if (v.kind === 'scalar') return esc(v.text);
  if (v.kind === 'record') return v.fields.map((f) => `<span class="faint">${esc(f.name)}</span> ${esc(f.text)}`).join(' · ');
  if (v.kind === 'array') {
    if (v.dims.length === 2) {
      const [d1, d2] = v.dims;
      let h = '<table class="matrix"><tr><th></th>';
      for (let j = 0; j < Math.min(d2.n, 20); j++) h += `<th>${d2.lo + j}</th>`;
      h += '</tr>';
      for (let i = 0; i < Math.min(d1.n, 20); i++) {
        h += `<tr><th>${d1.lo + i}</th>`;
        for (let j = 0; j < Math.min(d2.n, 20); j++) {
          const c = v.cells[i * d2.n + j];
          h += `<td>${c === undefined ? '…' : esc(c)}</td>`;
        }
        h += '</tr>';
      }
      return h + '</table>';
    }
    const lo = v.dims[0].lo;
    return `<div class="cells">${v.cells.slice(0, 120).map((c, i) => `<span><small>${lo + i}</small>${esc(c)}</span>`).join('')}${v.cells.length > 120 || v.more ? '<span>…</span>' : ''}</div>`;
  }
  return '';
}

export function traceHtml(trace, max = 400) {
  if (!trace || !trace.length) return '<div class="vars"><p class="muted small">Le tableau de trace se remplit à chaque affectation : il montre l’évolution des variables, comme sur papier.</p></div>';
  const cols = [];
  for (const t of trace) {
    const base = t.name;
    if (!cols.includes(base)) cols.push(base);
    if (cols.length >= 14) break;
  }
  const start = Math.max(0, trace.length - max);
  const cur = {};
  for (let k = 0; k < start; k++) if (cols.includes(trace[k].name)) cur[trace[k].name] = trace[k].v;
  let h = `<div class="trace-wrap"><table class="trace"><thead><tr><th>Ligne</th>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>`;
  if (start > 0) h += `<tr><td colspan="${cols.length + 1}" class="ln">… ${start} lignes plus anciennes masquées</td></tr>`;
  for (let k = start; k < trace.length; k++) {
    const t = trace[k];
    if (!cols.includes(t.name)) continue;
    cur[t.name] = t.v;
    h += `<tr><td class="ln">${t.line}</td>${cols.map((c) => (c === t.name ? `<td class="new">${esc(t.v)}</td>` : `<td class="old">${cur[c] !== undefined ? esc(cur[c]) : ''}</td>`)).join('')}</tr>`;
  }
  return h + '</tbody></table></div>';
}
