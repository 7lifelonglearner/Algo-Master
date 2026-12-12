import { html, raw, icon } from '../ui/dom.js';
import { store } from '../store.js';
import { SHOWCASES, GRADE_BY_ID, LEVELS } from '../data/index.js';
import { GRADE_COLORS, gemSVG } from '../ui/gems.js';
import { md, codeBlock } from '../ui/md.js';
import { gradeObtained, markSeen, levelOpen } from '../progress.js';
import { DEMOS } from './demos.js';

export default function vitrine(main, { args }) {
  const id = args[0];
  return id ? detail(main, id) : index(main);
}

function index(main) {
  main.innerHTML = html`<div class="page">
    <h1>Vitrine</h1>
    <p class="lead-p">Ce que l’algorithmique permet de construire. Chaque grade t’apporte les outils de l’une de ces réalisations. Elles sont toutes ouvertes dès maintenant : joue avec, puis va apprendre comment elles marchent.</p>
    <div class="show-grid">
      ${SHOWCASES.map((s) => {
        const g = GRADE_BY_ID.get(s.grade);
        const seen = !!(store.p.seen && store.p.seen.vitrine && store.p.seen.vitrine[s.id]);
        return html`<a class="show-card" href="#/vitrine/${s.id}" style="--c:${GRADE_COLORS[g.id]}">
          <div class="thumb" data-thumb="${s.id}" aria-hidden="true"></div>
          <div class="gline">${raw(gemSVG(g.id, { ribbon: false }))}<span>Grade ${g.name}</span>${seen ? html`<span class="tag">Déjà vue</span>` : ''}</div>
          <h3>${s.title}</h3>
          <p>${s.summary}</p>
        </a>`;
      })}
    </div>
  </div>`.s;
  const stops = [];
  main.querySelectorAll('[data-thumb]').forEach((el) => {
    const f = DEMOS[el.dataset.thumb];
    if (f) { try { stops.push(f(el, { thumb: true })); } catch (e) { console.error(e); } }
  });
  return () => stops.forEach((f) => f && f());
}

function detail(main, id) {
  const k = SHOWCASES.findIndex((s) => s.id === id);
  if (k < 0) { location.hash = '#/vitrine'; return; }
  const s = SHOWCASES[k];
  const g = GRADE_BY_ID.get(s.grade);
  const prev = SHOWCASES[k - 1], next = SHOWCASES[k + 1];
  const have = gradeObtained(g);
  const levels = s.learn.map((lid) => LEVELS.get(lid)).filter(Boolean);
  markSeen('vitrine', s.id);

  main.innerHTML = html`<div class="page show-page" style="--c:${GRADE_COLORS[g.id]}">
    <nav class="crumbs" aria-label="Fil d’Ariane"><a href="#/vitrine">Vitrine</a><span aria-hidden="true">›</span><span>${s.title}</span></nav>
    <header class="show-head">
      <div class="gem">${raw(gemSVG(g.id, { ribbon: false }))}</div>
      <div>
        <p class="muted small" style="margin:0 0 2px">Grade ${g.name} · ${have ? 'tu as les outils pour la refaire' : 'tu en auras les outils en obtenant ce grade'}</p>
        <h1>${s.title}</h1>
        <p class="show-sum">${s.summary}</p>
      </div>
    </header>
    <section class="demo" data-demo aria-label="Démonstration interactive"></section>
    <div class="show-cols">
      <article class="prose"><h2>L’histoire</h2>${raw(md(s.story))}</article>
      <article class="prose"><h2>Comment ça marche</h2>${raw(md(s.how))}</article>
    </div>
    <section class="show-code">
      <h2>L’idée, en pseudo-code</h2>
      <p class="muted">Une version courte, que tu peux exécuter ici ou ouvrir dans l’atelier pour la modifier.</p>
      ${raw(codeBlock(s.code, { input: s.input ? s.input.split(';').join('\n') : null }))}
    </section>
    <section class="show-learn">
      <h2>Pour y arriver</h2>
      <div class="list">
        ${levels.map((l) => {
          const open = levelOpen(l.grade, l);
          return html`<a class="item" href="${open ? `#/niveau/${l.id}` : `#/grade/${l.grade.id}`}">
            <span class="num" style="border-color:${GRADE_COLORS[l.grade.id]};color:${GRADE_COLORS[l.grade.id]}">${open ? l.n : raw(icon('lock'))}</span>
            <div><h3>${l.title}</h3><p>Grade ${l.grade.name}, niveau ${l.n}${open ? '' : ' (pas encore ouvert)'}</p></div>
            <span class="btn sm ghost">${open ? 'Ouvrir' : 'Voir le grade'}</span></a>`;
        })}
      </div>
    </section>
    <nav class="show-nav" aria-label="Autres réalisations">
      ${prev ? html`<a class="btn ghost" href="#/vitrine/${prev.id}">← ${prev.title}</a>` : html`<span></span>`}
      ${next ? html`<a class="btn ghost" href="#/vitrine/${next.id}">${next.title} →</a>` : html`<a class="btn ghost" href="#/vitrine">Toutes les réalisations</a>`}
    </nav>
  </div>`.s;

  let stop = null;
  const host = main.querySelector('[data-demo]');
  try { stop = DEMOS[s.id](host, { thumb: false }); } catch (e) { console.error(e); host.innerHTML = '<p class="muted">La démonstration n’a pas pu démarrer sur cet appareil.</p>'; }
  return () => stop && stop();
}
