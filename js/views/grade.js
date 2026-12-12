import { html, raw, icon, plural, fmtDate } from '../ui/dom.js';
import { store } from '../store.js';
import { GRADES, GRADE_BY_ID, SHOWCASES } from '../data/index.js';
import { gemSVG, GRADE_COLORS } from '../ui/gems.js';
import { md } from '../ui/md.js';
import { gradeObtained, gradeOpen, levelDone, levelOpen, examOpen, exercisesDone, levelPassed } from '../progress.js';

export default function grade(main, { args }) {
  const g = GRADE_BY_ID.get(args[0]) || GRADES[0];
  const i = GRADES.indexOf(g);
  const obtained = gradeObtained(g);
  const open = gradeOpen(g);
  const ex = store.p.exams[g.id];
  const show = SHOWCASES.find((s) => s.id === g.inspiration);
  const prev = GRADES[i - 1];

  main.innerHTML = html`<div class="page" style="--c:${GRADE_COLORS[g.id]}">
    <nav class="crumbs" aria-label="Fil d’Ariane"><a href="#/parcours">Parcours</a><span aria-hidden="true">›</span><span>Grade ${g.name}</span></nav>
    <header class="grade-hero">
      ${raw(gemSVG(g.id, { locked: !open && !obtained, title: g.name }))}
      <div>
        <h1>Grade ${g.name}</h1>
        <p class="muted small" style="margin-bottom:8px">Grade ${g.n} sur ${GRADES.length} · ${g.mineral}</p>
        <p>${g.motto}</p>
      </div>
    </header>

    ${obtained ? html`<div class="notice ok" style="margin-bottom:24px">${icon('check')}<div><p><b>Grade obtenu${ex && ex.date ? ` le ${fmtDate(ex.date)}` : ''}${ex && ex.placement ? ' (test de placement)' : ''}.</b> Ton certificat est prêt.</p><p><a class="btn sm" href="#/certificat/${g.id}">${icon('print')} Voir le certificat</a></p></div></div>` : ''}
    ${!open && !obtained && g.levels.length ? html`<div class="notice warn" style="margin-bottom:24px">${icon('lock')}<div>
      <p><b>Ce grade s’ouvre quand tu obtiens le grade ${prev.name}.</b></p>
      <p>Tu as déjà le niveau ? Passe directement l’épreuve de ce grade : si tu la réussis, tu obtiens aussi tous les grades précédents.</p>
      <p><a class="btn sm" href="#/epreuve/${g.id}?placement=1">${icon('bolt')} Test de placement</a></p></div></div>` : ''}
    ${!g.levels.length ? html`<div class="notice">${icon('info')}<p>Le contenu de ce grade arrive bientôt.</p></div>` : ''}

    ${show ? html`<a class="item" href="#/vitrine/${show.id}" style="border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin-bottom:28px;background:var(--surface)">
      <span class="num" style="border-color:var(--c);color:var(--c)">${icon('vitrine')}</span>
      <div><h3>Ce que ce grade te permet de construire : ${show.title}</h3><p>${show.summary}</p></div>
      <span class="btn sm ghost">Voir</span></a>` : ''}

    ${g.levels.length ? html`<h2>Les niveaux</h2>
    <div class="list">
      ${g.levels.map((l, k) => {
        const done = levelDone(g, l);
        const lo = levelOpen(g, l);
        const n = exercisesDone(l);
        const ev = store.p.evals[l.id];
        let tag;
        if (done) tag = html`<span class="tag ok">${icon('check')} Validé${ev && ev.best ? ` · ${ev.best} %` : ''}</span>`;
        else if (lo) tag = html`<span class="tag">${n} / ${l.exercises.length} exercices</span>`;
        else tag = html`<span class="tag lock">${icon('lock')} Fermé</span>`;
        return html`<a class="item ${done ? 'done' : lo ? '' : 'locked'}" href="#/niveau/${l.id}">
          <span class="num">${done ? icon('check') : k + 1}</span>
          <div><h3>${l.title}</h3><p>${l.summary}</p></div>${tag}</a>`;
      })}
      <a class="item ${obtained ? 'done' : examOpen(g) ? '' : 'locked'}" href="#/epreuve/${g.id}">
        <span class="num" style="border-radius:8px;transform:rotate(45deg)"><span style="transform:rotate(-45deg)">${obtained ? icon('check') : icon('target')}</span></span>
        <div><h3>Épreuve du grade ${g.name}</h3><p>${plural(g.exam.problems.length, 'problème corsé', 'problèmes corsés')}, corrigés par des tests cachés. La réussite donne le grade et son badge.</p></div>
        ${obtained ? html`<span class="tag ok">${icon('check')} Réussie</span>` : examOpen(g) ? html`<span class="tag warn">Ouverte</span>` : html`<span class="tag lock">${icon('lock')} Fermée</span>`}
      </a>
    </div>` : ''}
  </div>`.s;
}

export { md };
