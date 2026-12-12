import { html, raw, icon, esc, modal, toast, confirmBox, download, pickFile, debounce, fmtDate } from '../ui/dom.js';
import { Editor } from '../ui/editor.js';
import { Runner, traceHtml, errorHtml } from '../ui/runner.js';
import { highlightLines, TEMPLATE } from '../ui/highlight.js';
import { toPython } from '../lang/python.js';
import { store } from '../store.js';
import { award, topGrade } from '../progress.js';

const MODELES = [
  { n: 'Algorithme vide', c: 'Algorithme MonAlgorithme\nVariables\n   \nDébut\n   \nFin' },
  { n: 'Bonjour', c: TEMPLATE },
  { n: 'Somme et moyenne d’un tableau', c: `Algorithme Moyenne
Constantes
   N = 5
Variables
   T : tableau[1..N] de réel
   i : entier
   somme : réel
Début
   Pour i de 1 à N Faire
      Écrire("Valeur ", i, " :")
      Lire(T[i])
   FinPour
   somme ← 0
   Pour i de 1 à N Faire
      somme ← somme + T[i]
   FinPour
   Écrire("Somme : ", somme)
   Écrire("Moyenne : ", somme / N)
Fin` },
  { n: 'Fonction récursive (factorielle)', c: `Algorithme Factorielle

Fonction Fact(n : entier) : entier
Début
   Si n <= 1 Alors
      Retourner 1
   FinSi
   Retourner n * Fact(n - 1)
FinFonction

Variables
   n : entier
Début
   Lire(n)
   Écrire(n, "! = ", Fact(n))
Fin` },
  { n: 'Tri à bulles', c: `Algorithme TriBulles
Constantes
   N = 8
Variables
   T : tableau[1..N] de entier
   i, j, temp : entier
Début
   Pour i de 1 à N Faire
      T[i] ← Aléa(1, 99)
   FinPour
   Écrire("Avant : ", T)
   Pour i de N à 2 pas -1 Faire
      Pour j de 1 à i - 1 Faire
         Si T[j] > T[j + 1] Alors
            temp ← T[j]
            T[j] ← T[j + 1]
            T[j + 1] ← temp
         FinSi
      FinPour
   FinPour
   Écrire("Après : ", T)
Fin` },
  { n: 'Recherche dichotomique', c: `Algorithme Dichotomie
Constantes
   N = 10
Variables
   T : tableau[1..N] de entier
   i, x, debut, fin, milieu : entier
   trouve : booléen
Début
   Pour i de 1 à N Faire
      T[i] ← i * 7
   FinPour
   Écrire("Quel nombre chercher ?")
   Lire(x)
   debut ← 1
   fin ← N
   trouve ← Faux
   TantQue debut <= fin ET NON trouve Faire
      milieu ← (debut + fin) div 2
      Si T[milieu] = x Alors
         trouve ← Vrai
      SinonSi T[milieu] < x Alors
         debut ← milieu + 1
      Sinon
         fin ← milieu - 1
      FinSi
   FinTantQue
   Si trouve Alors
      Écrire(x, " est à la position ", milieu)
   Sinon
      Écrire(x, " n’est pas dans le tableau")
   FinSi
Fin` },
];

const newId = () => 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

async function encodeShare(text) {
  try {
    const cs = new CompressionStream('deflate-raw');
    const buf = await new Response(new Blob([text]).stream().pipeThrough(cs)).arrayBuffer();
    let s = '';
    new Uint8Array(buf).forEach((b) => { s += String.fromCharCode(b); });
    return 'z' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return 'u' + btoa(unescape(encodeURIComponent(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
}

async function decodeShare(s) {
  const b64 = s.slice(1).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
  if (s[0] === 'u') return decodeURIComponent(escape(bin));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const ds = new DecompressionStream('deflate-raw');
  return await new Response(new Blob([bytes]).stream().pipeThrough(ds)).text();
}

export default async function atelier(main, { args, params }) {
  const p = store.p;
  const files = p.files;
  let file;

  if (args[0] === 'nouveau') {
    const code = sessionStorage.getItem('atelier:open');
    const name = sessionStorage.getItem('atelier:name');
    sessionStorage.removeItem('atelier:open');
    sessionStorage.removeItem('atelier:name');
    file = { id: newId(), name: name || 'Nouvel algorithme', code: code || TEMPLATE, updated: Date.now() };
    files.unshift(file);
    store.saveQuiet();
    history.replaceState(null, '', `#/atelier/${file.id}`);
  } else if (args[0] === 'partage' && params.get('c')) {
    try {
      const code = await decodeShare(params.get('c'));
      file = { id: newId(), name: params.get('n') || 'Algorithme partagé', code, updated: Date.now() };
      files.unshift(file);
      store.saveQuiet();
      history.replaceState(null, '', `#/atelier/${file.id}`);
      toast('Algorithme partagé ouvert', 'Il est enregistré dans ton atelier.');
    } catch {
      toast('Lien de partage illisible', 'Le lien est peut-être incomplet.');
    }
  } else if (args[0]) file = files.find((f) => f.id === args[0]);
  if (!file) file = files[0];
  if (!file) {
    file = { id: newId(), name: 'Mon premier algorithme', code: TEMPLATE, updated: Date.now() };
    files.push(file);
    store.saveQuiet();
  }
  if (files.length >= 10) award('bibliotheque');

  main.innerHTML = html`<div class="atelier">
    <aside class="files no-print" aria-label="Mes algorithmes">
      <div class="files-head"><h2>Mes algorithmes</h2><button class="btn sm ghost icon" data-f="new" title="Nouvel algorithme" aria-label="Nouvel algorithme">${icon('plus')}</button></div>
      <ul data-list></ul>
      <div style="padding:10px;border-top:1px solid var(--line);display:grid;gap:6px">
        <button class="btn sm" data-f="modeles">${icon('file')} Partir d’un modèle</button>
        <button class="btn sm ghost" data-f="import">${icon('upload')} Importer un fichier</button>
      </div>
    </aside>
    <section class="work-right">
      <div class="toolbar no-print" data-toolbar>
        <button class="btn sm ghost icon" data-f="files" title="Mes algorithmes" aria-label="Mes algorithmes" style="display:none">${icon('folder')}</button>
        <input class="name-input" data-name aria-label="Nom de l’algorithme" maxlength="60">
        <span data-run class="btn-row"></span>
        <span class="spacer"></span>
        <button class="btn sm ghost icon" data-f="indent" title="Indenter automatiquement" aria-label="Indenter">${icon('indent')}</button>
        <button class="btn sm ghost icon" data-f="print" title="Imprimer" aria-label="Imprimer">${icon('print')}</button>
        <button class="btn sm ghost icon" data-f="share" title="Partager par lien" aria-label="Partager">${icon('share')}</button>
        <button class="btn sm ghost icon" data-f="export" title="Télécharger le fichier .algo" aria-label="Télécharger">${icon('download')}</button>
        <button class="btn sm ghost icon danger" data-f="delete" title="Supprimer" aria-label="Supprimer">${icon('trash')}</button>
      </div>
      <div data-editor style="min-height:0;display:flex;flex-direction:column"></div>
      <div class="splitter" data-split role="separator" aria-label="Redimensionner"></div>
      <div class="bottom">
        <div class="tabs" role="tablist">
          <button role="tab" data-tab="console" aria-selected="true">Console</button>
          <button role="tab" data-tab="inputs" aria-selected="false">Entrées</button>
          <button role="tab" data-tab="vars" aria-selected="false">Variables</button>
          <button role="tab" data-tab="trace" aria-selected="false">Trace</button>
          <button role="tab" data-tab="py" aria-selected="false">Python</button>
        </div>
        <div class="tab-panel" data-panel="console"></div>
        <div class="tab-panel" data-panel="inputs" hidden>
          <div class="inputs-box">
            <label class="row small" style="gap:8px"><input type="checkbox" data-use-inputs> <b>Utiliser ces valeurs au lieu de la saisie au clavier</b></label>
            <textarea class="input" data-inputs spellcheck="false" placeholder="Une valeur par ligne, lue dans l’ordre par les instructions Lire"></textarea>
            <p class="small faint" style="margin:0">Pratique pour tester plusieurs fois avec les mêmes données.</p>
          </div>
        </div>
        <div class="tab-panel" data-panel="vars" hidden></div>
        <div class="tab-panel" data-panel="trace" hidden></div>
        <div class="tab-panel" data-panel="py" hidden></div>
      </div>
    </section>
  </div>
  <div class="print-only" data-print></div>`.s;

  const root = main.firstElementChild;
  const $ = (s) => main.querySelector(s);
  const listEl = $('[data-list]');
  const nameEl = $('[data-name]');
  const inputsEl = $('[data-inputs]');
  const useInputs = $('[data-use-inputs]');

  const renderList = () => {
    listEl.innerHTML = files.map((f) => html`<li><button data-open="${f.id}" aria-current="${f.id === file.id}"><b>${f.name}</b><small>Modifié le ${fmtDate(f.updated)}</small></button></li>`.s).join('');
  };
  renderList();
  nameEl.value = file.name;
  inputsEl.value = file.input || '';
  useInputs.checked = !!file.useInput;

  const persist = debounce(() => { file.updated = Date.now(); store.saveQuiet(); }, 500);
  const editor = new Editor($('[data-editor]'), {
    value: file.code,
    autoArrow: p.settings.arrow !== false,
    onChange: (v) => { file.code = v; persist(); if (!$('[data-panel="py"]').hidden) renderPy(); },
    onRun: () => run(),
    onSave: () => { file.code = editor.value; file.updated = Date.now(); store.saveQuiet(); toast('Enregistré'); },
  });

  const runner = new Runner({
    editor,
    out: $('[data-panel="console"]'),
    vars: $('[data-panel="vars"]'),
    trace: $('[data-panel="trace"]'),
    onState: (s) => renderRun(s),
    onAchievement: (a) => { if (a === 'run') { award('premier-programme'); p.stats.runs++; store.saveQuiet(); } if (a === 'debogueur') award('debogueur'); },
  });
  runner.clearOut('Écris ton algorithme puis clique sur « Exécuter » (Ctrl + Entrée). « Pas à pas » exécute une ligne à la fois et montre les variables.');

  const fixedInput = () => (useInputs.checked ? inputsEl.value : null);
  function run() { showTab('console'); runner.fixedInput = fixedInput(); runner.start({ input: runner.fixedInput }); }

  function renderRun(state = runner.state) {
    const el = $('[data-run]');
    const paused = state === 'paused';
    const busy = state === 'running' || state === 'input';
    el.innerHTML = (paused ? html`<button class="btn sm primary" data-r="step">${icon('step')} Pas suivant</button><button class="btn sm" data-r="over" title="Sans entrer dans les fonctions">${icon('over')} Sauter</button><button class="btn sm" data-r="cont">${icon('cont')} Continuer</button>
      <label class="small row" style="gap:6px" title="Avance automatique"><input type="checkbox" data-auto ${runner.auto ? 'checked' : ''}> Auto <input type="range" min="0" max="4" value="${runner.speed}" data-speed style="width:80px" aria-label="Vitesse"></label>
      <button class="btn sm ghost" data-r="stop">${icon('stop')} Arrêter</button>`
      : busy ? html`<button class="btn sm" data-r="stop">${icon('stop')} Arrêter</button>`
      : html`<button class="btn sm primary" data-r="run" title="Ctrl + Entrée">${icon('play')} Exécuter</button><button class="btn sm" data-r="step">${icon('step')} Pas à pas</button>`).s;
  }
  renderRun('idle');

  $('[data-run]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-r]');
    if (!b) return;
    if (b.dataset.r === 'run') run();
    if (b.dataset.r === 'step') { if (runner.state !== 'paused') showTab('vars'); runner.fixedInput = fixedInput(); runner.step(); }
    if (b.dataset.r === 'over') runner.stepOver();
    if (b.dataset.r === 'cont') runner.cont();
    if (b.dataset.r === 'stop') runner.stop();
  });
  $('[data-run]').addEventListener('change', (e) => {
    if (e.target.matches('[data-auto]')) runner.setAuto(e.target.checked, Number($('[data-speed]').value));
    if (e.target.matches('[data-speed]')) runner.speed = Number(e.target.value);
  });

  const tabsEl = $('.tabs');
  function showTab(name) {
    tabsEl.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    main.querySelectorAll('[data-panel]').forEach((x) => { x.hidden = x.dataset.panel !== name; });
    if (name === 'py') renderPy();
  }
  tabsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) showTab(b.dataset.tab); });

  function renderPy() {
    const el = $('[data-panel="py"]');
    try {
      const py = toPython(editor.value);
      el.innerHTML = `<div class="toolbar" style="border:0;padding:6px 10px"><span class="small muted">Traduction automatique en Python 3</span><span class="spacer"></span><button class="btn sm" data-copy-py>${icon('copy').s} Copier</button></div><pre class="py">${esc(py)}</pre>`;
      el.querySelector('[data-copy-py]').addEventListener('click', () => navigator.clipboard?.writeText(py).then(() => toast('Code Python copié')));
      award('bilingue');
    } catch (e) {
      el.innerHTML = `<div class="vars"><p class="muted small">La traduction apparaît dès que ton algorithme est correctement écrit.</p></div>${e.line ? errorHtml(e) : ''}`;
    }
  }

  inputsEl.addEventListener('input', () => { file.input = inputsEl.value; persist(); });
  useInputs.addEventListener('change', () => { file.useInput = useInputs.checked; persist(); });
  nameEl.addEventListener('input', () => { file.name = nameEl.value.trim() || 'Sans nom'; persist(); renderList(); });

  listEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) { root.classList.remove('show-files'); location.hash = `#/atelier/${b.dataset.open}`; }
  });

  // Séparateur
  const split = $('[data-split]');
  const right = $('.work-right');
  split.addEventListener('pointerdown', (e) => {
    split.setPointerCapture(e.pointerId);
    const rect = right.getBoundingClientRect();
    const move = (ev) => right.style.setProperty('--panel-h', Math.min(rect.height - 120, Math.max(100, rect.bottom - ev.clientY)) + 'px');
    const up = () => { split.removeEventListener('pointermove', move); split.removeEventListener('pointerup', up); };
    split.addEventListener('pointermove', move);
    split.addEventListener('pointerup', up);
  });

  if (window.matchMedia('(max-width: 960px)').matches) $('[data-f="files"]').style.display = '';

  main.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-f]');
    if (!b) return;
    switch (b.dataset.f) {
      case 'files': root.classList.toggle('show-files'); break;
      case 'new': {
        const f = { id: newId(), name: 'Nouvel algorithme', code: MODELES[0].c, updated: Date.now() };
        files.unshift(f);
        store.saveQuiet();
        location.hash = `#/atelier/${f.id}`;
        break;
      }
      case 'modeles': {
        const m = modal(html`<h2>Partir d’un modèle</h2><div class="list">${MODELES.map((x, i) => html`<button class="item" style="width:100%;text-align:left;border:0;background:none;cursor:pointer" data-m="${i}"><span class="num">${icon('file')}</span><div><h3>${x.n}</h3></div><span></span></button>`)}</div><div class="btn-row"><button class="btn" data-close>Fermer</button></div>`);
        m.el.addEventListener('click', (ev) => {
          const mb = ev.target.closest('[data-m]');
          if (!mb) return;
          const x = MODELES[Number(mb.dataset.m)];
          const f = { id: newId(), name: x.n, code: x.c, updated: Date.now() };
          files.unshift(f);
          store.saveQuiet();
          m.close();
          location.hash = `#/atelier/${f.id}`;
        });
        break;
      }
      case 'import': {
        const r = await pickFile();
        if (!r) return;
        const f = { id: newId(), name: r.name.replace(/\.(algo|txt)$/i, ''), code: r.text.replace(/\r/g, ''), updated: Date.now() };
        files.unshift(f);
        store.saveQuiet();
        location.hash = `#/atelier/${f.id}`;
        break;
      }
      case 'indent': editor.format(); break;
      case 'export': download(`${file.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'algorithme'}.algo`, editor.value); break;
      case 'delete':
        if (await confirmBox(`Supprimer « ${file.name} » ?`, 'Cet algorithme sera définitivement effacé de cet appareil.', 'Supprimer', true)) {
          files.splice(files.indexOf(file), 1);
          store.saveQuiet();
          location.hash = files[0] ? `#/atelier/${files[0].id}` : '#/atelier';
        }
        break;
      case 'share': {
        const code = await encodeShare(editor.value);
        const url = `${location.origin}${location.pathname}#/atelier/partage?c=${code}&n=${encodeURIComponent(file.name)}`;
        const m = modal(html`<h2>Partager cet algorithme</h2>
          <p class="muted">Toute personne qui ouvre ce lien retrouve ton algorithme dans son atelier. Rien n’est envoyé sur un serveur : le code est contenu dans le lien.</p>
          <textarea class="input" readonly rows="4" style="font-family:var(--font-code);font-size:.8rem">${url}</textarea>
          <div class="btn-row"><button class="btn" data-close>Fermer</button><button class="btn primary" data-copy>${icon('copy')} Copier le lien</button></div>`);
        m.el.querySelector('[data-copy]').addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(url); toast('Lien copié'); } catch { m.el.querySelector('textarea').select(); }
        });
        if (navigator.share && window.matchMedia('(pointer: coarse)').matches) navigator.share({ title: file.name, url }).catch(() => {});
        break;
      }
      case 'print': {
        const m = modal(html`<h2>Imprimer</h2>
          <p class="muted">Une page propre avec ton nom, la date et les lignes numérotées. Sur téléphone, choisis « Enregistrer en PDF ».</p>
          <label class="row small" style="margin:8px 0"><input type="checkbox" data-po checked> Inclure le résultat de la dernière exécution</label>
          <label class="row small" style="margin:8px 0"><input type="checkbox" data-pt> Inclure le tableau de trace</label>
          <div class="btn-row"><button class="btn" data-close>Annuler</button><button class="btn primary" data-go>${icon('print')} Imprimer</button></div>`);
        m.el.querySelector('[data-go]').addEventListener('click', () => {
          printSheet({ out: m.el.querySelector('[data-po]').checked, trace: m.el.querySelector('[data-pt]').checked });
          m.close();
        });
        break;
      }
    }
  });

  function printSheet({ out, trace }) {
    const lines = highlightLines(editor.value);
    const g = topGrade();
    const outText = runner.con ? [...runner.con.childNodes].filter((n) => !n.classList || !n.classList.contains('o-sys')).map((n) => n.textContent).join('\n').trim() : '';
    $('[data-print]').innerHTML = `<div class="print-sheet">
      <header><div><h1>${esc(file.name)}</h1><div class="small">Algorithme écrit en pseudo-code · Algo Master</div></div>
      <div class="meta">${esc(p.name || '')}${g ? ` · grade ${esc(g.name)}` : ''}<br>${fmtDate(Date.now())}</div></header>
      <table class="print-code">${lines.map((l, i) => `<tr><td class="n">${i + 1}</td><td>${l || ' '}</td></tr>`).join('')}</table>
      ${out && outText ? `<h2>Résultat de l’exécution</h2><pre class="out">${esc(outText)}</pre>` : ''}
      ${trace && runner.it ? `<h2>Tableau de trace</h2>${traceHtml(runner.it.trace, 300)}` : ''}
    </div>`;
    p.stats.prints++;
    award('imprimeur');
    store.saveQuiet();
    document.body.classList.add('print-mode');
    const done = () => { document.body.classList.remove('print-mode'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(() => { window.print(); setTimeout(done, 1500); }, 50);
  }

  return () => { runner.stop(true); file.code = editor.value; store.saveQuiet(); };
}
