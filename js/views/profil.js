import { html, raw, icon, toast, confirmBox, download, pickFile, fmtDate, modal } from '../ui/dom.js';
import { store } from '../store.js';
import { GRADES, CHALLENGES } from '../data/index.js';
import { gemSVG } from '../ui/gems.js';
import { topGrade, obtainedCount } from '../progress.js';
import { applyTheme, refreshChrome } from '../app.js';

export default function profil(main) {
  const render = () => {
    const p = store.p;
    const g = topGrade();
    const ex = Object.values(p.ex).filter((e) => e.done).length;
    const ch = Object.values(p.ch).filter((e) => e.done).length;
    main.innerHTML = html`<div class="page">
      <header class="grade-hero">${raw(g ? gemSVG(g.id) : gemSVG('novice', { locked: true }))}<div>
        <h1>${p.name || 'Mon profil'}</h1>
        <p>${g ? `Grade ${g.name}` : 'Pas encore de grade'} · ${p.xp.toLocaleString('fr-FR')} XP · inscrit le ${fmtDate(p.created)}</p></div></header>

      <div class="grid-2">
        <section class="panel panel-pad">
          <h2 style="font-size:1.25rem">Identité</h2>
          <form data-name-form class="field"><label for="pn">Prénom et nom (pour les certificats)</label>
            <div class="row"><input id="pn" class="input" value="${p.name}" maxlength="60" autocomplete="name"><button class="btn primary">Enregistrer</button></div></form>
          <dl class="kv">
            <dt>Grades obtenus</dt><dd>${obtainedCount()} sur ${GRADES.length}</dd>
            <dt>Exercices réussis</dt><dd>${ex}</dd>
            <dt>Défis réussis</dt><dd>${ch} sur ${CHALLENGES.length}</dd>
            <dt>Meilleure série</dt><dd>${p.streak.best || 0} jour${(p.streak.best || 0) > 1 ? 's' : ''}</dd>
            <dt>Algorithmes dans l’atelier</dt><dd>${p.files.length}</dd>
          </dl>
        </section>

        <section class="panel panel-pad">
          <h2 style="font-size:1.25rem">Réglages</h2>
          <div class="field"><label>Thème</label>
            <div class="theme-toggle" role="group" style="max-width:260px">
              <button type="button" data-th="" aria-pressed="${!p.settings.theme}">Auto</button>
              <button type="button" data-th="cahier" aria-pressed="${p.settings.theme === 'cahier'}">${icon('sun')} Cahier</button>
              <button type="button" data-th="ardoise" aria-pressed="${p.settings.theme === 'ardoise'}">${icon('moon')} Ardoise</button>
            </div></div>
          <div class="field"><label for="cs">Taille du code : <span data-cs-v>${p.settings.codeSize}</span> px</label><input id="cs" type="range" min="12" max="22" value="${p.settings.codeSize}" style="accent-color:var(--encre)"></div>
          <label class="row small"><input type="checkbox" data-arrow ${p.settings.arrow !== false ? 'checked' : ''}> Transformer <code>&lt;-</code> en <code>←</code> pendant la frappe</label>
        </section>
      </div>

      <section class="panel panel-pad" style="margin-top:16px">
        <h2 style="font-size:1.25rem">Sauvegarde</h2>
        <p class="muted">Ta progression est enregistrée dans ce navigateur, sur cet appareil. Pour continuer sur un autre appareil (du PC au téléphone par exemple), exporte-la puis importe le fichier là-bas.</p>
        ${store.memoryOnly ? html`<div class="notice ko" style="margin-bottom:12px">${icon('warn')}<p>Le navigateur refuse l’enregistrement (navigation privée ?). Exporte ta progression avant de fermer la page.</p></div>` : ''}
        <div class="btn-row"><button class="btn" data-export>${icon('download')} Exporter ma progression</button><button class="btn" data-import>${icon('upload')} Importer une sauvegarde</button></div>
      </section>

      <section class="panel panel-pad" style="margin-top:16px">
        <h2 style="font-size:1.25rem">Profils sur cet appareil</h2>
        <p class="muted">Pratique pour un ordinateur partagé (salle informatique, famille) : chacun garde sa progression.</p>
        <div class="list">${store.all.map((x) => html`<div class="item"><span class="num">${(x.name || '?').slice(0, 1).toUpperCase()}</span><div><h3>${x.name || 'Invité'}${x.id === p.id ? ' (actuel)' : ''}</h3><p>${x.xp.toLocaleString('fr-FR')} XP</p></div>
          <div class="btn-row">${x.id === p.id ? '' : html`<button class="btn sm" data-switch="${x.id}">Utiliser</button>`}<button class="btn sm ghost danger" data-del="${x.id}" aria-label="Supprimer ce profil">${icon('trash')}</button></div></div>`)}</div>
        <p style="margin-top:12px"><button class="btn sm" data-new>${icon('plus')} Nouveau profil</button></p>
      </section>

      <section class="panel panel-pad" style="margin-top:16px">
        <h2 style="font-size:1.25rem">Installer l’application</h2>
        <p class="muted">Algo Master s’installe comme une application et fonctionne ensuite <b>sans connexion</b>.</p>
        <ul class="prose" style="font-size:1rem">
          <li><b>Android</b> (Chrome) : menu ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».</li>
          <li><b>iPhone</b> (Safari) : bouton Partager puis « Sur l’écran d’accueil ».</li>
          <li><b>PC</b> (Chrome ou Edge) : icône d’installation à droite de la barre d’adresse.</li>
        </ul>
        <p class="small"><a href="#/aide">Aide-mémoire du langage</a></p>
      </section>
    </div>`.s;
  };
  render();

  main.addEventListener('submit', (e) => {
    if (!e.target.matches('[data-name-form]')) return;
    e.preventDefault();
    store.p.name = main.querySelector('#pn').value.trim();
    store.save();
    toast('Nom enregistré');
    render();
  });
  main.addEventListener('click', async (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    const p = store.p;
    if (t.dataset.th !== undefined) { p.settings.theme = t.dataset.th || null; store.save(); applyTheme(); render(); }
    if (t.matches('[data-export]')) download(`algo-master-${(p.name || 'profil').replace(/\s+/g, '-').toLowerCase()}-${store.today()}.json`, store.exportJSON(), 'application/json');
    if (t.matches('[data-import]')) {
      const f = await pickFile('.json');
      if (!f) return;
      try { const np = store.importJSON(f.text); toast('Sauvegarde importée', np.name || ''); applyTheme(); render(); refreshChrome(); }
      catch (err) { toast('Import impossible', err.message); }
    }
    if (t.dataset.switch) { store.switchTo(t.dataset.switch); applyTheme(); render(); }
    if (t.dataset.del) {
      const x = store.all.find((y) => y.id === t.dataset.del);
      if (await confirmBox(`Supprimer le profil « ${x.name || 'Invité'} » ?`, 'Toute sa progression sera effacée de cet appareil. Pense à l’exporter avant.', 'Supprimer', true)) { store.remove(x.id); applyTheme(); render(); }
    }
    if (t.matches('[data-new]')) {
      const m = modal(html`<h2>Nouveau profil</h2><form data-np><div class="field"><label for="npn">Prénom et nom</label><input id="npn" class="input" maxlength="60" required></div><div class="btn-row"><button type="button" class="btn" data-close>Annuler</button><button class="btn primary">Créer</button></div></form>`);
      m.el.querySelector('[data-np]').addEventListener('submit', (ev) => {
        ev.preventDefault();
        store.create(m.el.querySelector('#npn').value.trim());
        m.close();
        applyTheme();
        render();
      });
    }
  });
  main.addEventListener('input', (e) => {
    if (e.target.id === 'cs') {
      store.p.settings.codeSize = Number(e.target.value);
      main.querySelector('[data-cs-v]').textContent = e.target.value;
      store.saveQuiet();
      applyTheme();
    }
    if (e.target.matches('[data-arrow]')) { store.p.settings.arrow = e.target.checked; store.saveQuiet(); }
  });
}
