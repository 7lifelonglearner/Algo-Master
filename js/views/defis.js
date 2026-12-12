import { html, raw, icon, stars, esc } from '../ui/dom.js';
import { store } from '../store.js';
import { CHALLENGES, THEMES, GRADES } from '../data/index.js';
import { dailyChallenge, exDone } from '../progress.js';

export default function defis(main, { params }) {
  const p = store.p;
  let theme = params.get('theme') || 'tous';
  let level = params.get('niveau') || 'tous';
  let status = params.get('statut') || 'tous';
  let q = '';
  const daily = dailyChallenge();
  if (daily && !p.daily[store.today()]) { p.daily[store.today()] = daily.id; store.saveQuiet(); }
  const doneCount = CHALLENGES.filter((c) => p.ch[c.id]?.done).length;
  const replay = [];
  for (const g of GRADES) for (const l of g.levels) for (const e of l.exercises) if (exDone(e.id)) replay.push({ e, g, l });

  main.innerHTML = html`<div class="page">
    <h1>Terrain d’entraînement</h1>
    <p class="muted" style="max-width:64ch">Des défis classés par thème et par difficulté, pour t’exercer sur l’algorithme de ton choix. Ils sont indépendants du parcours : prends ceux qui te tentent.</p>
    ${daily ? html`<section class="daily">
      <div><div class="kicker">Défi du jour · ${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
      <h2>${daily.title}</h2><p>${(THEMES.find((t) => t.id === daily.theme) || {}).name || ''} · ${p.ch[daily.id]?.done ? 'réussi aujourd’hui' : 'un bonus de 25 XP s’il est réussi aujourd’hui'}</p></div>
      <a class="btn primary" href="#/defi/${daily.id}">${p.ch[daily.id]?.done ? 'Revoir' : 'Relever le défi'}</a></section>` : ''}

    <div class="grid-2" style="margin-bottom:28px">
      <a class="item" href="#/atelier/nouveau" style="border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:var(--surface)"><span class="num">${icon('atelier')}</span><div><h3>Défi libre</h3><p>Écris l’algorithme de ton choix dans l’atelier, teste-le et imprime-le.</p></div><span></span></a>
      <div class="item" style="border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:var(--surface)"><span class="num">${icon('defis')}</span><div><h3>${doneCount} défi${doneCount > 1 ? 's' : ''} réussi${doneCount > 1 ? 's' : ''} sur ${CHALLENGES.length}</h3><div class="progress" style="margin-top:8px"><i style="width:${CHALLENGES.length ? (100 * doneCount) / CHALLENGES.length : 0}%"></i></div></div><span></span></div>
    </div>

    <div class="filters" role="group" aria-label="Thèmes">
      <button class="chip" data-theme="tous" aria-pressed="${theme === 'tous'}">Tous les thèmes</button>
      ${THEMES.map((t) => html`<button class="chip" data-theme="${t.id}" aria-pressed="${theme === t.id}">${t.name}</button>`)}
    </div>
    <div class="filters" style="margin-top:-10px">
      <select class="select" data-level style="width:auto" aria-label="Difficulté">
        <option value="tous">Toutes difficultés</option>
        ${[1, 2, 3, 4, 5].map((n) => html`<option value="${n}" ${String(n) === level ? 'selected' : ''}>${'★'.repeat(n)}${'☆'.repeat(5 - n)} ${['Débutant', 'Facile', 'Moyen', 'Difficile', 'Expert'][n - 1]}</option>`)}
      </select>
      <select class="select" data-status style="width:auto" aria-label="Statut">
        <option value="tous" ${status === 'tous' ? 'selected' : ''}>Tous</option>
        <option value="afaire" ${status === 'afaire' ? 'selected' : ''}>À faire</option>
        <option value="reussis" ${status === 'reussis' ? 'selected' : ''}>Réussis</option>
      </select>
      <input class="input" data-q type="search" placeholder="Chercher un défi" style="max-width:260px" aria-label="Chercher un défi">
    </div>
    <div class="challenge-list" data-list></div>

    ${replay.length ? html`<h2 style="margin-top:40px">Rejouer les exercices du parcours</h2>
      <p class="muted">Refaire un exercice réussi quelques jours plus tard est la meilleure façon de le retenir.</p>
      <div class="challenge-list">${replay.slice(-24).reverse().map(({ e, g, l }) => html`<a class="ch" href="#/exercice/${e.id}"><h3>${e.title}</h3><span class="check">${icon('check')}</span><p>${g.name} · ${l.title}</p></a>`)}</div>` : ''}
  </div>`.s;

  const listEl = main.querySelector('[data-list]');
  function render() {
    const words = q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const items = CHALLENGES.filter((c) => (theme === 'tous' || c.theme === theme)
      && (level === 'tous' || String(c.diff) === level)
      && (status === 'tous' || (status === 'reussis') === !!p.ch[c.id]?.done)
      && (!words || (c.title + ' ' + c.statement).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(words)));
    listEl.innerHTML = items.length ? items.map((c) => {
      const t = THEMES.find((x) => x.id === c.theme);
      return html`<a class="ch" href="#/defi/${c.id}"><h3>${c.title}</h3>${p.ch[c.id]?.done ? html`<span class="check" title="Réussi">${icon('check')}</span>` : html`${stars(c.diff, 5)}`}<p>${t ? t.name : ''}${c.grade ? ` · conseillé à partir du grade ${c.grade}` : ''}</p></a>`.s;
    }).join('') : `<p class="muted" style="padding:16px 4px">Aucun défi ne correspond à ces filtres.</p>`;
  }
  render();

  main.addEventListener('click', (e) => {
    const b = e.target.closest('[data-theme]');
    if (!b) return;
    theme = b.dataset.theme;
    main.querySelectorAll('[data-theme]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    render();
  });
  main.querySelector('[data-level]').addEventListener('change', (e) => { level = e.target.value; render(); });
  main.querySelector('[data-status]').addEventListener('change', (e) => { status = e.target.value; render(); });
  main.querySelector('[data-q]').addEventListener('input', (e) => { q = e.target.value; render(); });
}
export { raw, esc };
