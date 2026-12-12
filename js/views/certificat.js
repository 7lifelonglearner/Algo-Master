import { html, raw, icon, fmtDate } from '../ui/dom.js';
import { store } from '../store.js';
import { GRADES, GRADE_BY_ID } from '../data/index.js';
import { gemSVG, GRADE_COLORS } from '../ui/gems.js';
import { gradeObtained } from '../progress.js';

function code(s) {
  let h = 2166136261;
  for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(36).toUpperCase().padStart(7, '0').slice(0, 7);
}

const SKILLS = {
  novice: 'variables, saisie, affichage et calculs',
  apprenti: 'conditions et boucles',
  bronze: 'tableaux : parcours, recherche et transformations',
  argent: 'fonctions, procédures, chaînes de caractères et récursivité',
  or: 'complexité, algorithmes de tri et recherche dichotomique',
  platine: 'matrices, enregistrements, piles, files et retour sur trace',
  expert: 'graphes, plus courts chemins, algorithmes gloutons et programmation dynamique',
  diamant: 'union-find, arbres couvrants, A*, algorithmes sur les textes et géométrie algorithmique',
};

export default function certificat(main, { args }) {
  const g = GRADE_BY_ID.get(args[0]) || GRADES[0];
  const p = store.p;
  if (!gradeObtained(g)) {
    main.innerHTML = html`<div class="page"><h1>Certificat du grade ${g.name}</h1><div class="notice warn">${icon('lock')}<p>Ce certificat apparaît quand tu as réussi l’épreuve du grade ${g.name}.</p></div><p style="margin-top:14px"><a class="btn" href="#/grade/${g.id}">Voir le grade</a></p></div>`.s;
    return;
  }
  const e = p.exams[g.id];
  const id = `AM-${g.n}-${code(p.id + g.id + (e.date || ''))}`;
  main.innerHTML = html`<div class="page">
    <div class="row wrap no-print" style="justify-content:space-between;margin-bottom:18px">
      <nav class="crumbs" style="margin:0"><a href="#/badges">Badges</a><span aria-hidden="true">›</span><span>Certificat</span></nav>
      <div class="btn-row">${!p.name ? html`<a class="btn" href="#/profil">Ajouter mon nom</a>` : ''}<button class="btn primary" data-print>${icon('print')} Imprimer ou enregistrer en PDF</button></div>
    </div>
    <article class="certificate" style="--c:${GRADE_COLORS[g.id]}">
      <div class="cert-brand">Algo Master</div>
      <div>
        <p style="margin:0;letter-spacing:.02em">Certificat de grade</p>
        <h1>Grade ${g.name}</h1>
        ${raw(gemSVG(g.id, { title: g.name }))}
        <p style="margin:0">est décerné à</p>
        <div class="cert-name">${p.name || 'Apprenant anonyme'}</div>
        <p style="max-width:52ch;margin:.8em auto 0">pour avoir réussi l’épreuve du grade ${g.name} : ${SKILLS[g.id] || ''}.</p>
      </div>
      <div class="cert-foot"><span>Le ${fmtDate(e.date || Date.now())}${e.placement ? ' · test de placement' : ''}</span><span>Grade ${g.n} sur ${GRADES.length}</span><span>N° ${id}</span></div>
    </article>
  </div>`.s;
  main.querySelector('[data-print]').addEventListener('click', () => window.print());
}
