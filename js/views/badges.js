import { html, raw, fmtDate } from '../ui/dom.js';
import { store } from '../store.js';
import { GRADES } from '../data/index.js';
import { gemSVG, medalSVG } from '../ui/gems.js';
import { ACHIEVEMENTS, gradeObtained } from '../progress.js';

export default function badges(main) {
  const p = store.p;
  const got = ACHIEVEMENTS.filter((a) => p.badges[a.id]).length;
  main.innerHTML = html`<div class="page">
    <h1>Badges</h1>
    <p class="muted">Les minéraux récompensent les grades obtenus. Les médailles récompensent ta façon de travailler.</p>
    <h2 style="margin-top:26px">Grades</h2>
    <div class="gems-row">${GRADES.map((g) => {
      const ok = gradeObtained(g);
      const e = p.exams[g.id];
      return html`<a class="gem-slot" href="${ok ? `#/certificat/${g.id}` : `#/grade/${g.id}`}" style="text-decoration:none;color:inherit">${raw(gemSVG(g.id, { locked: !ok, title: g.name }))}<b>${g.name}</b><small>${ok ? (e && e.date ? fmtDate(e.date) : 'obtenu') : g.mineral}</small></a>`;
    })}</div>
    <div class="row wrap" style="justify-content:space-between;align-items:baseline"><h2 style="margin:0 0 10px">Médailles</h2><span class="muted small">${got} sur ${ACHIEVEMENTS.length}</span></div>
    <div class="ach-grid">${ACHIEVEMENTS.map((a) => {
      const d = p.badges[a.id];
      return html`<div class="ach ${d ? '' : 'off'}">${raw(medalSVG(a.g, a.c))}<div><b>${a.t}</b><span>${a.d}${d ? ` · ${fmtDate(d)}` : ''}</span></div></div>`;
    })}</div>
  </div>`.s;
}
