import { html, raw, icon, esc } from '../ui/dom.js';
import { GRADES, GRADE_BY_ID } from '../data/index.js';
import { store } from '../store.js';
import { workspace } from '../ui/workspace.js';
import { examOpen, gradeObtained, gradeOpen, obtainGrade } from '../progress.js';
import { gemSVG, GRADE_COLORS } from '../ui/gems.js';
import { refreshChrome } from '../app.js';

export function ceremony(g, { placement = false, extra = [] } = {}) {
  const next = GRADES[GRADES.indexOf(g) + 1];
  const el = document.createElement('div');
  el.className = 'ceremony';
  el.style.setProperty('--c', GRADE_COLORS[g.id]);
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<div class="rays"></div><div style="position:relative">
    ${gemSVG(g.id, { title: g.name })}
    <h2>Grade ${esc(g.name)} obtenu</h2>
    <p>${placement && extra.length > 1 ? `Test de placement réussi : tu obtiens d’un coup ${extra.length} grades, jusqu’au grade ${esc(g.name)}.` : `Tu as réussi l’épreuve. Le ${esc(g.mineral.toLowerCase())} est à toi, et ton certificat est prêt.`}</p>
    <div class="btn-row">
      <a class="btn" href="#/certificat/${g.id}" data-x>${icon('print').s} Mon certificat</a>
      ${next && next.levels.length ? `<a class="btn primary" href="#/grade/${next.id}" data-x>Découvrir le grade ${esc(next.name)}</a>` : `<a class="btn primary" href="#/badges" data-x>Voir mes badges</a>`}
    </div></div>`;
  document.body.appendChild(el);
  const close = () => el.remove();
  el.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) close(); });
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  setTimeout(() => el.querySelector('.btn.primary')?.focus(), 1200);
}

export default function exam(main, { args, params }) {
  const g = GRADE_BY_ID.get(args[0]);
  if (!g || !g.exam.problems.length) { location.hash = '#/parcours'; return; }
  const placement = params.get('placement') === '1' && !gradeOpen(g) && !gradeObtained(g);
  const allowed = examOpen(g) || gradeObtained(g) || placement;
  const c = GRADE_COLORS[g.id];
  let ws = null;

  if (!allowed) {
    main.innerHTML = html`<div class="page" style="--c:${c}">
      <nav class="crumbs"><a href="#/parcours">Parcours</a><span aria-hidden="true">›</span><a href="#/grade/${g.id}">${g.name}</a><span aria-hidden="true">›</span><span>Épreuve</span></nav>
      <h1>Épreuve du grade ${g.name}</h1>
      <div class="notice warn">${icon('lock')}<div><p>L’épreuve s’ouvre quand tous les niveaux du grade sont validés.</p>
      ${!gradeOpen(g) ? html`<p>Tu penses avoir déjà le niveau ? <a href="#/epreuve/${g.id}?placement=1">Passe le test de placement</a>.</p>` : ''}</div></div>
      <p style="margin-top:16px"><a class="btn" href="#/grade/${g.id}">Retour au grade</a></p></div>`.s;
    return;
  }

  const done = (ex) => !!store.p.ex[ex.id]?.done;

  function intro() {
    if (ws) { ws.destroy(); ws = null; }
    const n = g.exam.problems.filter(done).length;
    main.innerHTML = html`<div class="page" style="--c:${c}">
      <nav class="crumbs"><a href="#/parcours">Parcours</a><span aria-hidden="true">›</span><a href="#/grade/${g.id}">${g.name}</a><span aria-hidden="true">›</span><span>Épreuve</span></nav>
      <header class="grade-hero">${raw(gemSVG(g.id, { locked: !gradeObtained(g), title: g.name }))}<div>
        <h1>Épreuve du grade ${g.name}</h1>
        <p>${placement ? 'Test de placement : réussis cette épreuve pour obtenir ce grade et tous les précédents d’un coup.' : g.exam.intro}</p></div></header>
      <div class="notice" style="margin-bottom:22px">${icon('info')}<div><p><b>Règles de l’épreuve.</b> Trois problèmes corsés, corrigés par des tests cachés et aléatoires. Aucun indice. La solution ne s’affiche qu’une fois le problème réussi. Tu as autant d’essais que tu veux, et ta progression est gardée si tu t’arrêtes.</p></div></div>
      <div class="list">${g.exam.problems.map((p, k) => html`<a class="item ${done(p) ? 'done' : ''}" href="#/epreuve/${g.id}/${k + 1}${placement ? '?placement=1' : ''}">
        <span class="num">${done(p) ? icon('check') : k + 1}</span><div><h3>${p.title}</h3><p>${done(p) ? 'Résolu' : 'À résoudre'}</p></div>
        <span class="btn sm">${done(p) ? 'Revoir' : 'Résoudre'}</span></a>`)}</div>
      <p class="muted" style="margin-top:14px">${n} problème${n > 1 ? 's' : ''} résolu${n > 1 ? 's' : ''} sur ${g.exam.problems.length}.</p>
    </div>`.s;
  }

  function problem(k) {
    const p = g.exam.problems[k];
    if (!p) return intro();
    const tabs = g.exam.problems.map((q, j) => html`<a class="chip" aria-pressed="${j === k}" href="#/epreuve/${g.id}/${j + 1}${placement ? '?placement=1' : ''}">${done(q) ? icon('check') : ''}Problème ${j + 1}</a>`);
    const header = html`<nav class="crumbs no-print"><a href="#/grade/${g.id}">${g.name}</a><span aria-hidden="true">›</span><a href="#/epreuve/${g.id}${placement ? '?placement=1' : ''}">Épreuve</a></nav>
      <div class="row wrap no-print" style="margin-bottom:14px">${tabs}</div>
      <div class="ex-head"><h1>${p.title}</h1>${done(p) ? html`<span class="tag ok">${icon('check')} Résolu</span>` : html`<span class="tag warn">Épreuve${placement ? ' · placement' : ''}</span>`}</div>`.s;
    const nextUnsolved = g.exam.problems.findIndex((q, j) => j !== k && !done(q));
    const nextHtml = nextUnsolved >= 0 ? html`<p style="margin-top:16px"><a class="btn primary" href="#/epreuve/${g.id}/${nextUnsolved + 1}${placement ? '?placement=1' : ''}">Problème ${nextUnsolved + 1}</a></p>`.s : '';
    ws = workspace(main, {
      ex: p, kind: 'exam', strict: true, header, nextHtml,
      onSolved: () => {
        if (g.exam.problems.every(done) && !gradeObtained(g)) {
          const got = obtainGrade(g, { placement });
          refreshChrome();
          ceremony(g, { placement, extra: got });
        }
      },
    });
  }

  const k = args[1] ? Number(args[1]) - 1 : -1;
  if (k >= 0) problem(k); else intro();
  return () => { if (ws) ws.destroy(); };
}
