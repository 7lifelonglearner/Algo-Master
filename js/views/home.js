import { html, raw, icon, plural } from '../ui/dom.js';
import { store } from '../store.js';
import { GRADES } from '../data/index.js';
import { gemSVG, GRADE_COLORS } from '../ui/gems.js';
import { nextAction, gradeObtained, gradeOpen, levelDone, levelOpen, examOpen, gradeProgress, currentGrade, obtainedCount } from '../progress.js';

export default function home(main) {
  const p = store.p;
  const na = nextAction();
  const first = (p.name || '').split(' ')[0];
  const cur = currentGrade();
  const nBadges = Object.keys(p.badges).length + obtainedCount();
  const started = Object.keys(p.lessons).length > 0;

  main.innerHTML = html`<div class="page">
    <section class="welcome">
      <div>
        <h1>${first ? `Bonjour, ${first}` : 'De Novice à Diamant'}</h1>
        <p class="lead">${started ? 'Reprends là où tu t’es arrêté. Chaque niveau se termine par une évaluation, chaque grade par une épreuve qui donne son badge.' : 'Huit grades pour apprendre à penser comme un algorithme. Chaque niveau se termine par une évaluation, chaque grade par une épreuve qui te donne son badge.'}</p>
      </div>
      <div class="stats" aria-label="Statistiques">
        <div class="stat"><b>${p.xp.toLocaleString('fr-FR')}</b><span>points XP</span></div>
        <div class="stat"><b>${store.streakAlive()}</b><span>${store.streakAlive() > 1 ? 'jours de suite' : 'jour de suite'}</span></div>
        <div class="stat"><b>${nBadges}</b><span>${nBadges > 1 ? 'badges' : 'badge'}</span></div>
      </div>
    </section>

    <section class="resume" style="--c:${GRADE_COLORS[na.grade.id]}">
      ${raw(gemSVG(na.grade.id))}
      <div>
        <div class="kicker">${na.kind === 'lecon' && !started ? 'Ta première étape' : 'À suivre'} · grade ${na.grade.name}</div>
        <h2>${na.title}</h2>
        <p>${na.text}</p>
      </div>
      <a class="btn primary" href="${na.href}">${na.label}</a>
    </section>

    <div class="row wrap" style="justify-content:space-between;align-items:baseline;margin-bottom:6px">
      <h2 style="margin:0">Les huit grades</h2>
      <span class="muted small">Plus tu creuses, plus c’est précieux.</span>
    </div>
    <div class="mine">
      ${GRADES.map((g) => stratum(g, g === cur))}
    </div>
  </div>`.s;
}

function stratum(g, isCurrent) {
  const obtained = gradeObtained(g);
  const open = gradeOpen(g);
  const locked = !open && !obtained;
  const prog = gradeProgress(g);
  const c = GRADE_COLORS[g.id];
  const ready = g.levels.length > 0;
  let status;
  if (obtained) status = html`<span class="tag ok">${icon('check')} Grade obtenu</span>`;
  else if (!ready) status = html`<span class="tag lock">Bientôt disponible</span>`;
  else if (locked) status = html`<span class="tag lock">${icon('lock')} Réussis l’épreuve du grade précédent</span>`;
  else status = html`<span class="tag">${prog.pct} % parcouru</span>`;

  const levels = g.levels.map((l) => {
    const done = levelDone(g, l);
    const lo = levelOpen(g, l);
    const cls = done ? 'done' : lo ? 'current' : 'locked';
    return html`<a class="lvl ${cls}" href="#/niveau/${l.id}"><span class="dot">${done ? icon('check') : ''}</span>${l.title}</a>`;
  });
  const exam = g.exam.problems.length ? html`<a class="lvl exam ${obtained ? 'done' : examOpen(g) ? 'current' : 'locked'}" href="#/epreuve/${g.id}"><span class="dot">${obtained ? icon('check') : ''}</span>Épreuve du grade</a>` : '';

  return html`<section class="stratum ${locked ? 'locked' : ''}" style="--c:${c}" aria-labelledby="g-${g.id}">
    <div class="core">${raw(gemSVG(g.id, { locked: locked && !isCurrent, title: g.name }))}</div>
    <div>
      <div class="stratum-head">
        <h2 id="g-${g.id}"><a href="#/grade/${g.id}">${g.name}</a></h2>
        <span class="muted small">${g.mineral}${ready ? ` · ${plural(g.levels.length, 'niveau', 'niveaux')}` : ''}</span>
        ${status}
      </div>
      <p class="motto">${g.motto}</p>
      ${ready ? html`<div class="levels">${levels}${exam}</div>` : ''}
    </div>
  </section>`;
}
