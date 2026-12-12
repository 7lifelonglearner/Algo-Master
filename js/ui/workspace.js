// Espace de travail d'un exercice : énoncé à gauche, éditeur et panneaux à droite.
import { html, raw, icon, esc, confirmBox, debounce } from './dom.js';
import { Editor } from './editor.js';
import { Runner, errorHtml } from './runner.js';
import { md, codeBlock } from './md.js';
import { runCheck } from './check.js';
import { buildTests, expectedFor } from '../lang/checker.js';
import { toPython } from '../lang/python.js';
import { store } from '../store.js';
import { recordAttempt, saveCode, solved, award } from '../progress.js';

export const BLANK = `Algorithme MonAlgorithme
Variables

Début

Fin`;

export function examplesHtml(ex) {
  const shown = buildTests(ex, 1).filter((t) => !t.hidden && !t.random).slice(0, 3);
  if (!shown.length) return '';
  const rows = shown.map((t, i) => {
    let out;
    try { out = (t.out !== undefined ? String(t.out).split('\n') : expectedFor(ex, t.in)).join('\n'); } catch { out = '…'; }
    return `<div class="example"><div><b>${shown.length > 1 ? `Exemple ${i + 1} · ` : ''}Entrée</b><pre>${t.in.trim() ? esc(t.in) : '<span class="faint">(aucune)</span>'}</pre></div><div><b>Sortie attendue</b><pre>${esc(out)}</pre></div></div>`;
  });
  return `<div class="examples">${rows.join('')}</div>`;
}

function resultsHtml(r, strict) {
  if (r.status === 'error') return `<div class="verdict ko">${icon('x').s}<div><b>Ton algorithme contient une erreur d’écriture</b><span>Corrige-la avant la vérification.</span></div></div>${errorHtml(r.error)}`;
  const ok = r.status === 'ok';
  let h = `<div class="verdict ${ok ? 'ok' : 'ko'}">${icon(ok ? 'check' : 'x').s}<div><b>${ok ? 'Tous les tests sont réussis' : `${r.passed} test${r.passed > 1 ? 's' : ''} réussi${r.passed > 1 ? 's' : ''} sur ${r.total}`}</b><span>${ok ? 'Bravo, ton algorithme est juste.' : 'Regarde le premier test en échec pour comprendre la différence.'}</span></div></div><div class="results">`;
  let openedFail = false;
  for (const t of r.results) {
    const label = `Test ${t.n}${t.random ? ' (aléatoire)' : t.hidden ? ' (caché)' : ''}`;
    const open = !t.pass && !openedFail;
    if (!t.pass) openedFail = true;
    h += `<details class="res ${t.pass ? 'pass' : 'fail'}" ${open ? 'open' : ''}><summary>${icon(t.pass ? 'check' : 'x').s}${label} · ${t.pass ? 'réussi' : 'échoué'}</summary>`;
    if (t.input !== undefined) {
      h += `<div class="res-body"><div><b>Entrée</b><pre>${t.input.trim() ? esc(t.input) : '(aucune)'}</pre></div><div><b>Attendu</b><pre>${esc(t.expected.join('\n'))}</pre></div><div><b>Obtenu</b><pre>${esc(t.got.join('\n')) || '<span class="faint">(rien)</span>'}</pre></div>`;
      if (t.error) h += `<div class="diff">${errorHtml(t.error)}</div>`;
      else if (t.diff) {
        const d = t.diff;
        let msg;
        if (d.message) msg = esc(d.message);
        else if (d.got === null) msg = `Il manque la ligne ${d.line} : on attendait « ${esc(d.expected)} ».`;
        else if (d.expected === null) msg = `Ligne ${d.line} en trop : « ${esc(d.got)} ».`;
        else msg = `Ligne ${d.line} : attendu « ${esc(d.expected)} », obtenu « ${esc(d.got)} ».`;
        h += `<div class="diff">${msg}</div>`;
      }
      h += '</div>';
    } else if (!t.pass) {
      h += `<div class="res-body"><div class="diff" style="grid-column:1/-1">${t.error ? errorHtml({ ...t.error, hint: strict ? '' : t.error.hint }) : 'Ce test caché échoue. Pense aux cas limites : valeurs nulles, négatives, très grandes, égales…'}</div></div>`;
    }
    h += '</details>';
  }
  return h + '</div>';
}

export function workspace(main, opts) {
  const { ex, kind, strict = false, header = '', nextHtml = '', onSolved, embed = false, checkLimit = 0 } = opts;
  const bucket = kind === 'challenge' ? store.p.ch : store.p.ex;
  const fresh = !!opts.fresh;
  const info = fresh ? { done: false, attempts: 0, hints: 0 } : bucket[ex.id] || { done: false, attempts: 0, hints: 0 };
  let isDone = !!info.done;
  let checks = 0;
  const startCode = (fresh ? opts.code : info.code) || ex.starter || BLANK;

  main.innerHTML = html`<div class="${embed ? '' : 'work'}" data-view="enonce" ${embed ? 'style="display:grid;gap:14px"' : ''}>
    ${embed ? '' : html`<div class="seg no-print" role="tablist"><button role="tab" data-seg="enonce" aria-selected="true">Énoncé</button><button role="tab" data-seg="code" aria-selected="false">Code</button></div>`}
    <section class="work-left" ${embed ? 'style="border:0;padding:0;background:none"' : ''}>
      ${raw(header)}
      <div class="prose">${raw(md(ex.statement))}</div>
      ${raw(examplesHtml(ex))}
      <div data-help></div>
      <div data-success></div>
    </section>
    <section class="work-right" ${embed ? 'style="height:560px;border:1px solid var(--line);border-radius:14px;overflow:hidden"' : ''}>
      <div class="toolbar no-print" data-toolbar></div>
      <div data-editor style="min-height:0;display:flex;flex-direction:column"></div>
      <div class="splitter" data-split role="separator" aria-orientation="horizontal" aria-label="Redimensionner"></div>
      <div class="bottom">
        <div class="tabs" role="tablist">
          <button role="tab" data-tab="console" aria-selected="true">Console</button>
          <button role="tab" data-tab="tests" aria-selected="false">Tests</button>
          <button role="tab" data-tab="vars" aria-selected="false">Variables</button>
          <button role="tab" data-tab="trace" aria-selected="false">Trace</button>
          ${strict ? '' : html`<button role="tab" data-tab="py" aria-selected="false">Python</button>`}
        </div>
        <div class="tab-panel" data-panel="console"></div>
        <div class="tab-panel" data-panel="tests" hidden><div class="vars"><p class="muted small">Clique sur « Vérifier » pour lancer les tests de correction (visibles, cachés et aléatoires).</p></div></div>
        <div class="tab-panel" data-panel="vars" hidden></div>
        <div class="tab-panel" data-panel="trace" hidden></div>
        <div class="tab-panel" data-panel="py" hidden></div>
      </div>
    </section>
  </div>`.s;

  const root = main.firstElementChild;
  const $ = (s) => root.querySelector(s);
  const tabsEl = $('.tabs');
  const showTab = (name) => {
    tabsEl.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    root.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== name; });
    if (name === 'py') renderPy();
  };
  tabsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) showTab(b.dataset.tab); });
  root.querySelectorAll('[data-seg]').forEach((b) => b.addEventListener('click', () => {
    root.dataset.view = b.dataset.seg;
    root.querySelectorAll('[data-seg]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
  }));

  const autosave = debounce((v) => { if (!fresh && kind !== 'custom') saveCode(ex.id, kind, v); else if (opts.onCode) opts.onCode(v); }, 600);
  const editor = new Editor($('[data-editor]'), {
    value: startCode,
    autoArrow: store.p.settings.arrow !== false,
    onChange: (v) => autosave(v),
    onRun: () => runner.start(),
    onSave: () => saveCode(ex.id, kind, editor.value),
  });

  const runner = new Runner({
    editor,
    out: $('[data-panel="console"]'),
    vars: $('[data-panel="vars"]'),
    trace: $('[data-panel="trace"]'),
    onState: (s) => renderToolbar(s),
    onAchievement: (a) => { if (a === 'run') award('premier-programme'); if (a === 'debogueur') award('debogueur'); },
  });

  function renderPy() {
    const p = $('[data-panel="py"]');
    try {
      p.innerHTML = `<pre class="py">${esc(toPython(editor.value))}</pre>`;
      award('bilingue');
    } catch (e) {
      p.innerHTML = `<div class="vars"><p class="muted small">La traduction en Python apparaît quand ton algorithme est bien écrit.</p></div>${e.line ? errorHtml(e) : ''}`;
    }
  }

  const tb = $('[data-toolbar]');
  function renderToolbar(state = runner.state) {
    const paused = state === 'paused';
    const busy = state === 'running' || state === 'input';
    tb.innerHTML = html`
      ${paused ? html`<button class="btn sm primary" data-a="step" title="Exécuter la ligne suivante">${icon('step')} Pas suivant</button>
        <button class="btn sm" data-a="over" title="Exécuter la ligne sans entrer dans les fonctions">${icon('over')} Sauter</button>
        <button class="btn sm" data-a="cont">${icon('cont')} Continuer</button>
        <button class="btn sm ghost" data-a="stop">${icon('stop')} Arrêter</button>`
        : busy ? html`<button class="btn sm" data-a="stop">${icon('stop')} Arrêter</button>`
        : html`<button class="btn sm" data-a="run" title="Ctrl + Entrée">${icon('play')} Exécuter</button>
        <button class="btn sm" data-a="step" title="Exécuter ligne par ligne">${icon('step')} Pas à pas</button>`}
      <button class="btn sm ${isDone ? '' : 'go'}" data-a="check" ${busy ? 'disabled' : ''}>${icon('check')} Vérifier</button>
      <span class="spacer"></span>
      <button class="btn sm ghost icon" data-a="indent" title="Indenter automatiquement (Ctrl + Maj + I)" aria-label="Indenter">${icon('indent')}</button>
      <button class="btn sm ghost icon" data-a="reset" title="Repartir du début" aria-label="Réinitialiser">${icon('reset')}</button>
      ${embed ? '' : html`<button class="btn sm ghost icon" data-a="atelier" title="Ouvrir dans l’atelier" aria-label="Ouvrir dans l’atelier">${icon('atelier')}</button>`}`.s;
  }
  renderToolbar('idle');

  tb.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    switch (b.dataset.a) {
      case 'run': showTab('console'); runner.start(); break;
      case 'step': if (runner.state !== 'paused') showTab('vars'); runner.step(); break;
      case 'over': runner.stepOver(); break;
      case 'cont': runner.cont(); break;
      case 'stop': runner.stop(); break;
      case 'check': await check(b); break;
      case 'indent': editor.format(); break;
      case 'reset':
        if (await confirmBox('Repartir du début ?', 'Ton code actuel sera remplacé par le modèle de départ.', 'Repartir du début')) {
          editor.value = ex.starter || BLANK;
          if (!fresh && kind !== 'custom') saveCode(ex.id, kind, editor.value);
        }
        break;
      case 'atelier':
        sessionStorage.setItem('atelier:open', editor.value);
        sessionStorage.setItem('atelier:name', ex.title);
        location.hash = '#/atelier/nouveau';
        break;
    }
  });

  // Séparateur redimensionnable
  const split = $('[data-split]');
  const right = $('.work-right');
  split.addEventListener('pointerdown', (e) => {
    split.setPointerCapture(e.pointerId);
    const rect = right.getBoundingClientRect();
    const move = (ev) => {
      const h = Math.min(rect.height - 120, Math.max(100, rect.bottom - ev.clientY));
      right.style.setProperty('--panel-h', h + 'px');
    };
    const up = () => { split.removeEventListener('pointermove', move); split.removeEventListener('pointerup', up); };
    split.addEventListener('pointermove', move);
    split.addEventListener('pointerup', up);
  });

  // Indices et solution
  const help = $('[data-help]');
  function renderHelp() {
    if (opts.noHelp) { help.innerHTML = ''; return; }
    const e = (!fresh && bucket[ex.id]) || info;
    const shownHints = Math.min(e.hints || 0, ex.hints.length);
    const attempts = e.attempts || 0;
    const canSee = isDone || (!strict && attempts >= 3);
    let h = '';
    if (!strict && ex.hints.length) {
      h += `<h3 style="margin-top:22px">Indices</h3><div class="hints">`;
      for (let i = 0; i < shownHints; i++) h += `<div class="hint-card"><b>Indice ${i + 1}.</b> ${md(ex.hints[i]).replace(/^<p>|<\/p>$/g, '')}</div>`;
      h += '</div>';
      if (shownHints < ex.hints.length) h += `<button class="btn sm" data-hint>${icon('bulb').s} Voir l’indice ${shownHints + 1}</button>`;
    }
    if (!isDone) {
      if (canSee) h += `<p style="margin-top:14px"><button class="btn sm ghost" data-sol>${icon('eye').s} Voir la solution</button></p>`;
      else if (!strict) h += `<p class="small faint" style="margin-top:14px">La solution se débloque après 3 vérifications, ou dès que tu réussis.</p>`;
      else h += `<p class="small faint" style="margin-top:14px">Épreuve : pas d’indice, et la solution n’apparaît qu’une fois le problème réussi.</p>`;
    }
    help.innerHTML = h;
  }
  help.addEventListener('click', async (e) => {
    if (e.target.closest('[data-hint]')) {
      const b = bucket[ex.id] || (bucket[ex.id] = { done: false, attempts: 0, hints: 0 });
      b.hints = (b.hints || 0) + 1;
      store.saveQuiet();
      renderHelp();
    }
    if (e.target.closest('[data-sol]')) {
      if (await confirmBox('Voir la solution ?', 'Tu apprendras davantage en cherchant encore un peu. Si tu regardes la solution, essaie ensuite de la réécrire de mémoire.', 'Voir la solution')) showSolution(false);
    }
  });
  renderHelp();

  const successEl = $('[data-success]');
  function showSolution(won, xp = 0) {
    successEl.innerHTML = `${won ? `<div class="notice ok" style="margin-top:22px">${icon('check').s}<div><p><b>Exercice réussi${xp ? ` · +${xp} XP` : ''}.</b> Compare ta solution avec celle du correcteur : il y a souvent plusieurs bonnes réponses.</p></div></div>` : ''}
      <h3 style="margin-top:22px">Solution du correcteur</h3>
      ${codeBlock(ex.sol, { run: false })}
      ${ex.explain ? `<div class="prose">${md(ex.explain)}</div>` : ''}
      ${won ? nextHtml : ''}`;
  }
  if (isDone) showSolution(false);

  async function check(btn) {
    if (checkLimit && checks >= checkLimit) return;
    runner.stop(true);
    const code = editor.value;
    if (!fresh && kind !== 'custom') recordAttempt(ex.id, kind, code);
    checks++;
    btn.disabled = true;
    btn.innerHTML = 'Correction…';
    showTab('tests');
    const panel = $('[data-panel="tests"]');
    panel.innerHTML = '<div class="vars"><p class="muted">Correction en cours…</p></div>';
    let r;
    try {
      r = await runCheck(ex, code, { strict, custom: kind === 'custom' });
    } catch (err) {
      panel.innerHTML = `<div class="errbox"><b>${esc(err.message)}</b></div>`;
      renderToolbar();
      return;
    }
    panel.innerHTML = resultsHtml(r, strict);
    editor.setMarks(r.status === 'error' && r.error.line ? { err: r.error.line } : {});
    if (r.status === 'ok') {
      const first = !isDone;
      isDone = true;
      const s = kind === 'custom' || fresh ? { xp: 0 } : solved(ex.id, kind);
      if (!opts.noHelp) showSolution(true, s.xp);
      if (!embed && window.matchMedia('(max-width: 960px)').matches) {
        root.dataset.view = 'enonce';
        root.querySelectorAll('[data-seg]').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.seg === 'enonce')));
        successEl.scrollIntoView({ behavior: 'smooth' });
      } else successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      onSolved && onSolved({ first, ...s, r });
    } else {
      if (opts.onFail) opts.onFail(r, checks);
    }
    renderHelp();
    renderToolbar();
    if (checkLimit && checks >= checkLimit && r.status !== 'ok') tb.querySelector('[data-a="check"]')?.setAttribute('disabled', '');
  }

  return {
    editor,
    runner,
    root,
    destroy() { runner.stop(true); if (!fresh && kind !== 'custom') saveCode(ex.id, kind, editor.value); },
    get checks() { return checks; },
  };
}
