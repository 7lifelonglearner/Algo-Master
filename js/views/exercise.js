import { html, raw, icon, stars } from '../ui/dom.js';
import { EXERCISES, THEMES, CHALLENGES } from '../data/index.js';
import { store } from '../store.js';
import { workspace } from '../ui/workspace.js';
import { levelOpen, gradeObtained, exDone } from '../progress.js';
import { GRADE_COLORS } from '../ui/gems.js';

export default function exercise(main, { view, args }) {
  const entry = EXERCISES.get(args[0]);
  if (!entry || (view === 'defi') !== (entry.kind === 'challenge') || entry.kind === 'exam') {
    main.innerHTML = '<div class="page"><h1>Exercice introuvable</h1><p><a class="btn" href="#/parcours">Retour au parcours</a></p></div>';
    return;
  }
  const { ex, kind } = entry;
  let header, nextHtml = '';

  if (kind === 'challenge') {
    const theme = THEMES.find((t) => t.id === ex.theme);
    const i = CHALLENGES.indexOf(ex);
    const nxt = CHALLENGES.slice(i + 1).find((c) => !store.p.ch[c.id]?.done) || CHALLENGES.find((c) => !store.p.ch[c.id]?.done && c !== ex);
    header = html`<nav class="crumbs no-print"><a href="#/defis">Défis</a><span aria-hidden="true">›</span><span>${theme ? theme.name : 'Défi'}</span></nav>
      <div class="ex-head"><h1>${ex.title}</h1><div class="row wrap">${stars(ex.diff, 5)}${theme ? html`<span class="tag">${theme.name}</span>` : ''}${store.p.ch[ex.id]?.done ? html`<span class="tag ok">${icon('check')} Réussi</span>` : ''}${store.p.daily[store.today()] === ex.id ? html`<span class="tag warn">Défi du jour</span>` : ''}</div></div>`.s;
    nextHtml = html`<div class="btn-row" style="margin-top:16px">${nxt ? html`<a class="btn primary" href="#/defi/${nxt.id}">Défi suivant : ${nxt.title}</a>` : ''}<a class="btn" href="#/defis">Tous les défis</a></div>`.s;
  } else {
    const { grade: g, level: l } = entry;
    if (!levelOpen(g, l) && !gradeObtained(g)) { location.hash = `#/niveau/${l.id}`; return; }
    if (!store.p.lessons[l.id]) { store.p.lessons[l.id] = Date.now(); store.saveQuiet(); }
    const k = l.exercises.indexOf(ex);
    const nxt = l.exercises[k + 1];
    const allDone = () => l.exercises.every((e) => e === ex || exDone(e.id));
    header = html`<nav class="crumbs no-print"><a href="#/parcours">Parcours</a><span aria-hidden="true">›</span><a href="#/grade/${g.id}">${g.name}</a><span aria-hidden="true">›</span><a href="#/niveau/${l.id}">${l.title}</a></nav>
      <div class="ex-head" style="--c:${GRADE_COLORS[g.id]}"><p class="muted small" style="margin:0 0 4px">Exercice ${k + 1} sur ${l.exercises.length}</p><h1>${ex.title}</h1><div class="row wrap">${stars(ex.diff)}${store.p.ex[ex.id]?.done ? html`<span class="tag ok">${icon('check')} Réussi</span>` : ''}</div></div>`.s;
    nextHtml = html`<div class="btn-row" style="margin-top:16px">${nxt ? html`<a class="btn primary" href="#/exercice/${nxt.id}">Exercice suivant</a>` : allDone() ? html`<a class="btn primary" href="#/evaluation/${l.id}">${icon('target')} Passer l’évaluation du niveau</a>` : ''}<a class="btn" href="#/niveau/${l.id}">Retour au niveau</a></div>`.s;
  }

  const ws = workspace(main, { ex, kind: kind === 'challenge' ? 'challenge' : 'level', header, nextHtml });
  return () => ws.destroy();
}
export { raw };
