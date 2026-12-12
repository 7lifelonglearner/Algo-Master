import { html, raw, icon, stars } from '../ui/dom.js';
import { store } from '../store.js';
import { LEVELS } from '../data/index.js';
import { GRADE_COLORS } from '../ui/gems.js';
import { md } from '../ui/md.js';
import { levelOpen, levelDone, exDone, evalOpen, exercisesDone, gradeObtained } from '../progress.js';

export default function level(main, { args }) {
  const l = LEVELS.get(args[0]);
  if (!l) { location.hash = '#/parcours'; return; }
  const g = l.grade;
  const open = levelOpen(g, l);
  const done = levelDone(g, l);
  const read = !!store.p.lessons[l.id];
  const ev = store.p.evals[l.id];
  const k = g.levels.indexOf(l);
  const next = g.levels[k + 1];
  const nDone = exercisesDone(l);
  const evOpen = evalOpen(g, l);

  main.innerHTML = html`<div class="page" style="--c:${GRADE_COLORS[g.id]}">
    <nav class="crumbs" aria-label="Fil d’Ariane"><a href="#/parcours">Parcours</a><span aria-hidden="true">›</span><a href="#/grade/${g.id}">Grade ${g.name}</a><span aria-hidden="true">›</span><span>Niveau ${l.n}</span></nav>
    <header style="margin-bottom:22px">
      <p class="muted small" style="margin:0 0 4px">Grade ${g.name} · niveau ${l.n} sur ${g.levels.length}</p>
      <h1>${l.title}</h1>
      <p class="muted" style="max-width:62ch;margin:0">${l.summary}</p>
    </header>
    ${!open ? html`<div class="notice warn" style="margin-bottom:20px">${icon('lock')}<p>Ce niveau s’ouvre quand tu as validé le niveau précédent. Tu peux lire la leçon dès maintenant, mais les exercices et l’évaluation restent fermés.</p></div>` : ''}

    <div style="display:grid;grid-template-columns:minmax(0,1fr);gap:30px">
      <article class="lesson">
        <div class="lesson-sheet prose">${raw(md(l.lesson))}</div>
        <div class="btn-row no-print" style="margin-top:14px">
          ${read ? html`<span class="tag ok">${icon('check')} Leçon lue</span>` : html`<button class="btn primary" data-read>${icon('check')} J’ai lu la leçon</button>`}
          <button class="btn ghost" data-print>${icon('print')} Imprimer la leçon</button>
        </div>
      </article>

      <section id="exercices" aria-labelledby="h-ex">
        <div class="row wrap" style="justify-content:space-between;align-items:baseline">
          <h2 id="h-ex" style="margin:0 0 10px">Exercices</h2>
          <span class="muted small">${nDone} réussi${nDone > 1 ? 's' : ''} sur ${l.exercises.length}</span>
        </div>
        <div class="list">
          ${l.exercises.map((e, i) => {
            const d = exDone(e.id) || gradeObtained(g);
            const tries = store.p.ex[e.id]?.attempts || 0;
            return html`<a class="item ${d ? 'done' : open ? '' : 'locked'}" href="${open ? `#/exercice/${e.id}` : '#/niveau/' + l.id}" ${open ? '' : 'aria-disabled="true"'}>
              <span class="num">${d ? icon('check') : i + 1}</span>
              <div><h3>${e.title}</h3><p>${d ? 'Réussi' : tries ? `${tries} essai${tries > 1 ? 's' : ''}` : 'À faire'}</p></div>
              ${stars(e.diff)}</a>`;
          })}
          <a class="item ${done ? 'done' : evOpen ? '' : 'locked'}" href="${evOpen ? `#/evaluation/${l.id}` : '#/niveau/' + l.id}">
            <span class="num" style="border-color:var(--c)">${done ? icon('check') : icon('target')}</span>
            <div><h3>Évaluation du niveau</h3><p>${evOpen ? `${l.quiz.length} questions et un exercice de code. 80 % pour valider le niveau.` : 'S’ouvre quand tous les exercices sont réussis.'}</p></div>
            ${ev ? html`<span class="tag ${ev.passed ? 'ok' : 'ko'}">Meilleur score : ${ev.best} %</span>` : evOpen ? html`<span class="tag warn">Ouverte</span>` : html`<span class="tag lock">${icon('lock')}</span>`}
          </a>
        </div>
        ${done && next ? html`<p style="margin-top:18px"><a class="btn primary" href="#/niveau/${next.id}">Niveau suivant : ${next.title}</a></p>` : ''}
        ${done && !next ? html`<p style="margin-top:18px"><a class="btn primary" href="#/epreuve/${g.id}">${icon('target')} Affronter l’épreuve du grade ${g.name}</a></p>` : ''}
      </section>
    </div>
  </div>`.s;

  main.querySelector('[data-read]')?.addEventListener('click', () => {
    store.p.lessons[l.id] = Date.now();
    store.save();
    level(main, { args });
    main.querySelector('#exercices').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  main.querySelector('[data-print]').addEventListener('click', () => window.print());
}
