// Éditeur de code léger : zone de texte transparente au-dessus d'un calque coloré.
// Indentation automatique, flèche ← automatique, points d'arrêt, barre de symboles pour mobile.
import { highlightLines, indentLevels, reindent, SNIPPETS } from './highlight.js';

const UNIT = '   ';

const KEYS = [
  { t: '←', ins: '← ' }, { t: '( )', ins: '(▮)' }, { t: '[ ]', ins: '[▮]' }, { t: '" "', ins: '"▮"' },
  { t: '≤', ins: '<= ' }, { t: '≥', ins: '>= ' }, { t: '≠', ins: '<> ' }, { t: '⇥', act: 'tab' },
  { t: 'Si', snip: 'si', w: 1 }, { t: 'Pour', snip: 'pour', w: 1 }, { t: 'TantQue', snip: 'tantque', w: 1 },
  { t: 'Écrire', snip: 'ecrire', w: 1 }, { t: 'Lire', snip: 'lire', w: 1 }, { t: 'Indenter', act: 'indent', w: 1 },
];

export class Editor {
  constructor(host, opts = {}) {
    this.opts = opts;
    this.breakpoints = new Set();
    this.cur = null;
    this.err = null;
    host.innerHTML = `<div class="editor">
      <div class="ed-scroll"><div class="ed-inner">
        <div class="ed-gutter" aria-hidden="true"></div>
        <div class="ed-code"><pre class="ed-hl" aria-hidden="true"></pre>
        <textarea class="ed-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"
          aria-label="${opts.label || 'Code de l’algorithme'}"></textarea></div>
      </div></div>
      ${opts.readOnly || opts.keys === false ? '' : `<div class="ed-keys no-print" role="toolbar" aria-label="Symboles">${KEYS.map((k, i) => `<button type="button" data-k="${i}" class="${k.w ? 'w' : ''}">${k.t}</button>`).join('')}</div>`}
    </div>`;
    this.root = host.firstElementChild;
    this.scroll = this.root.querySelector('.ed-scroll');
    this.gutter = this.root.querySelector('.ed-gutter');
    this.hl = this.root.querySelector('.ed-hl');
    this.ta = this.root.querySelector('.ed-ta');
    if (opts.readOnly) this.ta.readOnly = true;
    this.ta.value = opts.value || '';
    this.render();
    this.ta.addEventListener('input', (e) => this.onInput(e));
    this.ta.addEventListener('keydown', (e) => this.onKey(e));
    this.gutter.addEventListener('click', (e) => {
      const d = e.target.closest('div[data-n]');
      if (!d || this.opts.readOnly) return;
      const n = Number(d.dataset.n);
      if (this.breakpoints.has(n)) this.breakpoints.delete(n); else this.breakpoints.add(n);
      this.renderMarks();
      this.opts.onBreakpoints && this.opts.onBreakpoints(this.breakpoints);
    });
    const keys = this.root.querySelector('.ed-keys');
    if (keys) {
      keys.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
      keys.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-k]');
        if (!b) return;
        const k = KEYS[Number(b.dataset.k)];
        if (k.ins) this.insert(k.ins);
        else if (k.snip) this.insert(SNIPPETS[k.snip].code);
        else if (k.act === 'tab') this.indentSelection(false);
        else if (k.act === 'indent') this.format();
      });
    }
  }

  get value() { return this.ta.value; }
  set value(v) {
    this.ta.value = v;
    this.render();
  }

  focus() { this.ta.focus({ preventScroll: true }); }

  onInput(e) {
    const ta = this.ta;
    if (this.opts.autoArrow !== false && e.inputType === 'insertText' && e.data === '-') {
      const p = ta.selectionStart;
      if (p >= 2 && ta.value.slice(p - 2, p) === '<-' && !this.inStringOrComment(p)) {
        ta.setSelectionRange(p - 2, p);
        this.replaceSel('←');
      }
    }
    this.render();
    this.opts.onChange && this.opts.onChange(this.ta.value);
  }

  inStringOrComment(p) {
    const lineStart = this.ta.value.lastIndexOf('\n', p - 1) + 1;
    const before = this.ta.value.slice(lineStart, p);
    if (before.includes('//')) return true;
    return (before.split('"').length - 1) % 2 === 1;
  }

  replaceSel(text) {
    const ta = this.ta;
    ta.focus({ preventScroll: true });
    let ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch { ok = false; }
    if (!ok) {
      const s = ta.selectionStart, e = ta.selectionEnd;
      ta.setRangeText(text, s, e, 'end');
    }
  }

  insert(text) {
    const ta = this.ta;
    const v = ta.value;
    const s = ta.selectionStart;
    const lineStart = v.lastIndexOf('\n', s - 1) + 1;
    const indent = (v.slice(lineStart, s).match(/^\s*/) || [''])[0];
    let t = text.replace(/\n/g, '\n' + indent);
    const mark = t.indexOf('▮');
    t = t.replace('▮', '');
    this.replaceSel(t);
    if (mark >= 0) {
      const pos = s + mark;
      ta.setSelectionRange(pos, pos);
    }
    this.render();
    this.opts.onChange && this.opts.onChange(ta.value);
  }

  lineRange(s, e) {
    const v = this.ta.value;
    const a = v.lastIndexOf('\n', s - 1) + 1;
    let b = v.indexOf('\n', e - (e > s && v[e - 1] === '\n' ? 1 : 0));
    if (b < 0) b = v.length;
    return [a, b];
  }

  indentSelection(out) {
    const ta = this.ta;
    const s = ta.selectionStart, e = ta.selectionEnd;
    const v = ta.value;
    if (s === e && !out) { this.replaceSel(UNIT); this.render(); return; }
    const [a, b] = this.lineRange(s, e);
    const block = v.slice(a, b);
    const lines = block.split('\n');
    const changed = lines.map((l) => (out ? l.replace(/^( {1,3}|\t)/, '') : UNIT + l)).join('\n');
    ta.setSelectionRange(a, b);
    this.replaceSel(changed);
    ta.setSelectionRange(a, a + changed.length);
    this.render();
    this.opts.onChange && this.opts.onChange(ta.value);
  }

  onKey(e) {
    const ta = this.ta;
    if (this.opts.readOnly) return;
    if (e.key === 'Escape') { this.tabFree = true; return; }
    if (e.key === 'Tab' && !this.tabFree) {
      e.preventDefault();
      this.indentSelection(e.shiftKey);
      return;
    }
    if (e.key !== 'Tab') this.tabFree = false;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); this.opts.onRun && this.opts.onRun(); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) { e.preventDefault(); this.opts.onSave && this.opts.onSave(); return; }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'i' || e.key === 'I' || e.key === 'f' || e.key === 'F')) { e.preventDefault(); this.format(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key === '/') { e.preventDefault(); this.toggleComment(); return; }
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing) {
      e.preventDefault();
      const v = ta.value;
      const s = ta.selectionStart;
      const lineStart = v.lastIndexOf('\n', s - 1) + 1;
      let lineEnd = v.indexOf('\n', s);
      if (lineEnd < 0) lineEnd = v.length;
      const linesUpTo = v.slice(0, lineEnd).split('\n');
      const { levels } = indentLevels(linesUpTo);
      const curLine = v.slice(lineStart, lineEnd);
      const want = levels[levels.length - 1];
      const curIndent = (curLine.match(/^\s*/) || [''])[0];
      const trimmed = curLine.trim().toLowerCase();
      // Recaler la ligne courante si c'est une fin de bloc (FinSi, Sinon, Jusqu'à…)
      let shift = 0;
      if (want !== null && /^(fin|sinon|jusqu|d[ée]but|variables?|constantes?|types?)/.test(trimmed.normalize('NFD').replace(/[̀-ͯ]/g, '')) && curIndent.length !== want * UNIT.length) {
        const ni = UNIT.repeat(want);
        ta.setSelectionRange(lineStart, lineStart + curIndent.length);
        this.replaceSel(ni);
        shift = ni.length - curIndent.length;
        ta.setSelectionRange(s + shift, s + shift);
      }
      const v2 = ta.value;
      const pos = s + shift;
      const { next } = indentLevels(v2.slice(0, pos).split('\n').slice(0, -1).concat([v2.slice(v2.lastIndexOf('\n', pos - 1) + 1, pos)]));
      this.replaceSel('\n' + UNIT.repeat(Math.max(0, next)));
      this.render();
      this.opts.onChange && this.opts.onChange(ta.value);
    }
  }

  toggleComment() {
    const ta = this.ta;
    const [a, b] = this.lineRange(ta.selectionStart, ta.selectionEnd);
    const lines = ta.value.slice(a, b).split('\n');
    const all = lines.every((l) => /^\s*\/\//.test(l) || !l.trim());
    const t = lines.map((l) => (all ? l.replace(/^(\s*)\/\/ ?/, '$1') : l.replace(/^(\s*)/, '$1// '))).join('\n');
    ta.setSelectionRange(a, b);
    this.replaceSel(t);
    this.render();
    this.opts.onChange && this.opts.onChange(ta.value);
  }

  format() {
    const ta = this.ta;
    const v = reindent(ta.value);
    if (v === ta.value) return;
    const pos = ta.selectionStart;
    ta.setSelectionRange(0, ta.value.length);
    this.replaceSel(v);
    ta.setSelectionRange(Math.min(pos, v.length), Math.min(pos, v.length));
    this.render();
    this.opts.onChange && this.opts.onChange(ta.value);
  }

  render() {
    const lines = highlightLines(this.ta.value);
    this.nLines = lines.length;
    this.hl.innerHTML = lines.map((h, i) => `<span class="ln" data-n="${i + 1}">${h || ' '}</span>`).join('\n') + '\n';
    let g = '';
    for (let i = 1; i <= lines.length; i++) g += `<div data-n="${i}">${i}</div>`;
    this.gutter.innerHTML = g;
    this.renderMarks();
  }

  renderMarks() {
    for (const d of this.gutter.children) {
      const n = Number(d.dataset.n);
      d.classList.toggle('bp', this.breakpoints.has(n));
      d.classList.toggle('cur', n === this.cur);
      d.classList.toggle('err', n === this.err);
    }
    for (const s of this.hl.children) {
      const n = Number(s.dataset.n);
      s.classList.toggle('cur', n === this.cur);
      s.classList.toggle('err', n === this.err);
    }
  }

  setMarks({ cur = null, err = null } = {}) {
    this.cur = cur;
    this.err = err;
    this.renderMarks();
    const n = cur || err;
    if (n) this.scrollToLine(n);
  }

  scrollToLine(n) {
    const lh = parseFloat(getComputedStyle(this.hl).lineHeight) || 24;
    const y = 12 + (n - 1) * lh;
    const sc = this.scroll;
    if (y < sc.scrollTop + lh || y > sc.scrollTop + sc.clientHeight - 2 * lh) sc.scrollTop = Math.max(0, y - sc.clientHeight / 3);
  }

  goToLine(n) {
    const lines = this.ta.value.split('\n');
    let p = 0;
    for (let i = 0; i < n - 1 && i < lines.length; i++) p += lines[i].length + 1;
    this.ta.focus({ preventScroll: true });
    this.ta.setSelectionRange(p, p + (lines[n - 1] || '').length);
    this.scrollToLine(n);
  }
}
