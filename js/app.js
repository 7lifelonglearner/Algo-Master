// Algo Master — coquille de l'application, navigation et comportements globaux.
import { store } from './store.js';
import { html, raw, icon, esc, modal, toast } from './ui/dom.js';
import { brandSVG, gemSVG } from './ui/gems.js';
import { topGrade, award } from './progress.js';
import { runProgram } from './lang/interpreter.js';
import { errorHtml } from './ui/runner.js';

const VIEWS = {
  parcours: () => import('./views/home.js'),
  grade: () => import('./views/grade.js'),
  niveau: () => import('./views/level.js'),
  exercice: () => import('./views/exercise.js'),
  evaluation: () => import('./views/evaluation.js'),
  epreuve: () => import('./views/exam.js'),
  defis: () => import('./views/defis.js'),
  defi: () => import('./views/exercise.js'),
  atelier: () => import('./views/atelier.js'),
  vitrine: () => import('./views/vitrine.js'),
  badges: () => import('./views/badges.js'),
  profil: () => import('./views/profil.js'),
  aide: () => import('./views/aide.js'),
  certificat: () => import('./views/certificat.js'),
};

const NAV = [
  { id: 'parcours', label: 'Parcours', icon: 'parcours' },
  { id: 'defis', label: 'Défis', icon: 'defis' },
  { id: 'atelier', label: 'Atelier', icon: 'atelier' },
  { id: 'vitrine', label: 'Vitrine', icon: 'vitrine' },
  { id: 'badges', label: 'Badges', icon: 'badges' },
  { id: 'aide', label: 'Aide-mémoire', icon: 'aide' },
];
const TABS = ['parcours', 'defis', 'atelier', 'vitrine', 'profil'];
const SECTION_OF = { grade: 'parcours', niveau: 'parcours', exercice: 'parcours', evaluation: 'parcours', epreuve: 'parcours', certificat: 'badges', defi: 'defis' };

// ───────── Thème ─────────
export function applyTheme() {
  const s = store.p.settings;
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const t = s.theme || (prefersDark ? 'ardoise' : 'cahier');
  document.documentElement.dataset.theme = t;
  document.documentElement.style.setProperty('--code-size', (s.codeSize || 15) + 'px');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = t === 'ardoise' ? '#1c2637' : '#ffffff';
}

function meChip() {
  const p = store.p;
  const g = topGrade();
  return html`<a class="me" href="#/profil" title="Mon profil">${raw(g ? gemSVG(g.id) : gemSVG('novice', { locked: true }))}<span><b>${p.name || 'Invité'}</b><small>${g ? g.name : 'Sans grade'} · ${p.xp.toLocaleString('fr-FR')} XP</small></span></a>`;
}

function renderShell() {
  const app = document.getElementById('app');
  const theme = document.documentElement.dataset.theme;
  app.innerHTML = html`
    <div class="shell">
      <aside class="rail" aria-label="Navigation principale">
        <a class="brand" href="#/parcours">${raw(brandSVG())}<div><b>Algo Master</b><span>De Novice à Diamant</span></div></a>
        <nav class="nav">${NAV.map((n) => html`<a href="#/${n.id}" data-nav="${n.id}">${icon(n.icon)}${n.label}</a>`)}</nav>
        <div class="rail-foot">
          <div class="theme-toggle" role="group" aria-label="Thème">
            <button type="button" data-theme-set="cahier" aria-pressed="${theme === 'cahier'}">Cahier</button>
            <button type="button" data-theme-set="ardoise" aria-pressed="${theme === 'ardoise'}">Ardoise</button>
          </div>
          <div data-me>${meChip()}</div>
        </div>
      </aside>
      <header class="topbar">
        <a class="brand" href="#/parcours">${raw(brandSVG())}<div><b>Algo Master</b></div></a>
        <div data-me>${meChip()}</div>
      </header>
      <main class="main" id="main" tabindex="-1"></main>
      <nav class="tabbar" aria-label="Navigation">${TABS.map((id) => {
        const n = NAV.find((x) => x.id === id) || { id: 'profil', label: 'Profil', icon: 'profil' };
        return html`<a href="#/${n.id}" data-nav="${n.id}">${icon(n.icon)}${n.label}</a>`;
      })}</nav>
    </div>`.s;
  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-theme-set]');
    if (!b) return;
    store.p.settings.theme = b.dataset.themeSet;
    store.save();
    applyTheme();
    app.querySelectorAll('[data-theme-set]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.themeSet === b.dataset.themeSet)));
  });
}

export function refreshChrome() {
  document.querySelectorAll('[data-me]').forEach((el) => { el.innerHTML = meChip().s; });
}

// ───────── Routage ─────────
let cleanup = null;
let renderToken = 0;

export function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, query] = h.split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  const params = new URLSearchParams(query || '');
  return { view: parts[0] || 'parcours', args: parts.slice(1), params };
}

async function route() {
  const { view, args, params } = parseHash();
  const token = ++renderToken;
  const loader = VIEWS[view] || VIEWS.parcours;
  const main = document.getElementById('main');
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  const section = SECTION_OF[view] || view;
  document.querySelectorAll('[data-nav]').forEach((a) => {
    if (a.dataset.nav === section) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  let mod;
  try {
    mod = await loader();
  } catch (e) {
    console.error(e);
    main.innerHTML = `<div class="page"><h1>Oups</h1><p>Cette page n’a pas pu se charger. Vérifie ta connexion puis réessaie.</p></div>`;
    return;
  }
  if (token !== renderToken) return;
  main.innerHTML = '';
  window.scrollTo(0, 0);
  try {
    cleanup = (await mod.default(main, { view, args, params })) || null;
  } catch (e) {
    console.error(e);
    main.innerHTML = `<div class="page"><h1>Une erreur s’est produite</h1><p class="muted">${esc(e.message)}</p><p><a class="btn" href="#/parcours">Retour au parcours</a></p></div>`;
  }
  refreshChrome();
  const h1 = main.querySelector('h1');
  document.title = h1 ? `${h1.textContent.trim()} · Algo Master` : 'Algo Master';
  if (!main.contains(document.activeElement)) main.focus({ preventScroll: true });
}

export function go(hash) {
  if (location.hash === hash) route(); else location.hash = hash;
}

// ───────── Exemples exécutables des leçons ─────────
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cb]');
  if (!b) return;
  const block = b.closest('.code-block');
  const code = block.querySelector('.cb-src').value;
  if (b.dataset.cb === 'open') {
    sessionStorage.setItem('atelier:open', code);
    go('#/atelier/nouveau');
    return;
  }
  const inEl = block.querySelector('.cb-in');
  const out = block.querySelector('.cb-out');
  const r = runProgram(code, { input: inEl ? inEl.value : '', seed: (Math.random() * 1e9) | 0 });
  out.classList.remove('err');
  if (r.ok) {
    const lines = r.lines.map((l) => (l.prompt && inEl ? `${l.t}` : l.t));
    out.textContent = lines.join('\n') || '(rien n’est affiché)';
    if (inEl) out.textContent += `\n\n— valeurs saisies : ${inEl.value.split('\n').join(', ')}`;
    award('premier-programme');
  } else if (r.error.message.includes('plus de données')) {
    out.textContent = 'Ce programme attend des valeurs au clavier : ouvre-le dans l’atelier pour les saisir toi-même.';
  } else {
    out.innerHTML = errorHtml(r.error);
  }
});

// ───────── Accueil d'un nouveau profil ─────────
function onboarding() {
  if (store.p.name || sessionStorage.getItem('onboard:skip')) return;
  const m = modal(html`
    <div style="display:flex;gap:16px;align-items:center;margin-bottom:8px"><div style="width:56px">${raw(gemSVG('diamant'))}</div><h2 style="margin:0">Bienvenue dans Algo Master</h2></div>
    <p class="muted">Tu vas apprendre l’algorithmique pas à pas, du grade Novice jusqu’au grade Diamant. Chaque niveau se termine par une évaluation, chaque grade par une épreuve qui te donne son badge.</p>
    <form data-f>
      <div class="field"><label for="ob-name">Ton prénom et ton nom</label><input id="ob-name" class="input" maxlength="60" autocomplete="name" placeholder="Il apparaîtra sur tes certificats"></div>
      <p class="small faint">Ta progression est enregistrée sur cet appareil. Tu pourras l’exporter depuis ton profil pour la reprendre ailleurs.</p>
      <div class="btn-row"><button type="button" class="btn ghost" data-close>Plus tard</button><button class="btn primary" type="submit">Commencer</button></div>
    </form>`, { onClose: () => sessionStorage.setItem('onboard:skip', '1') });
  m.el.querySelector('[data-f]').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = m.el.querySelector('#ob-name').value.trim();
    if (v) { store.p.name = v; store.save(); refreshChrome(); toast(`Bienvenue, ${v} !`, 'Ton parcours commence au grade Novice.'); }
    m.close();
  });
}

// ───────── Démarrage ─────────
applyTheme();
renderShell();
window.addEventListener('hashchange', route);
store.on(refreshChrome);
if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
route().then(onboarding);

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
