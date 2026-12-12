import { html, raw, icon, esc } from '../ui/dom.js';
import { LEVELS } from '../data/index.js';
import { store } from '../store.js';
import { md, mdInline, codeBlock } from '../ui/md.js';
import { predictOutput, sameAnswer } from '../lang/checker.js';
import { workspace } from '../ui/workspace.js';
import { evalOpen, passEval } from '../progress.js';
import { GRADE_COLORS } from '../ui/gems.js';

export default function evaluation(main, { args }) {
  const l = LEVELS.get(args[0]);
  if (!l) { location.hash = '#/parcours'; return; }
  const g = l.grade;
  if (!evalOpen(g, l)) { location.hash = `#/niveau/${l.id}`; return; }

  const questions = [...l.quiz.map((q) => ({ ...q })), { type: 'code', ex: l.evalCode, points: 2 }];
  const total = questions.reduce((s, q) => s + (q.points || 1), 0);
  const res = questions.map(() => null);
  let i = -1;
  let ws = null;
  const letters = 'ABCDEFG';

  const shell = (inner) => html`<div class="page" style="--c:${GRADE_COLORS[g.id]}">
    <nav class="crumbs no-print"><a href="#/parcours">Parcours</a><span aria-hidden="true">›</span><a href="#/grade/${g.id}">${g.name}</a><span aria-hidden="true">›</span><a href="#/niveau/${l.id}">${l.title}</a><span aria-hidden="true">›</span><span>Évaluation</span></nav>
    <div class="quiz">${raw(inner)}</div></div>`.s;

  const progress = () => `<div class="q-progress" aria-hidden="true">${questions.map((q, k) => `<i class="${res[k] === null ? (k === i ? 'on' : '') : res[k] > 0 ? 'ok' : 'ko'}"></i>`).join('')}</div>`;

  function intro() {
    const best = store.p.evals[l.id];
    main.innerHTML = shell(html`
      <h1>Évaluation : ${l.title}</h1>
      <p class="muted">Cette évaluation vérifie que tu maîtrises le niveau avant de passer au suivant.</p>
      <ul class="prose">
        <li><b>${l.quiz.length} questions</b> (choix multiple ou « que va afficher cet algorithme ? »), 1 point chacune ;</li>
        <li><b>un exercice de code</b> qui compte double, avec 3 vérifications au maximum ;</li>
        <li>il faut <b>80 %</b> pour valider le niveau. Tu peux recommencer autant de fois que nécessaire.</li>
      </ul>
      ${best ? html`<p class="tag ${best.passed ? 'ok' : 'ko'}" style="display:inline-flex">Meilleur score : ${best.best} %</p>` : ''}
      <p style="margin-top:18px"><button class="btn primary" data-start>Commencer</button></p>`.s);
    main.querySelector('[data-start]').addEventListener('click', () => { i = 0; show(); });
  }

  function show() {
    if (ws) { ws.destroy(); ws = null; }
    if (i >= questions.length) return result();
    const q = questions[i];
    const head = `${progress()}<p class="muted small" style="margin:0 0 6px">Question ${i + 1} sur ${questions.length}${q.points === 2 ? ' · compte double' : ''}</p>`;
    if (q.type === 'qcm') {
      main.innerHTML = shell(`${head}<div class="prose" style="font-size:1.15rem">${md(q.q)}</div>
        <div class="choices" role="radiogroup">${q.choices.map((c, k) => `<button class="choice" role="radio" aria-pressed="false" data-c="${k}"><span class="letter">${letters[k]}</span><span>${mdInline(c)}</span></button>`).join('')}</div>
        <div data-fb></div><div class="btn-row"><button class="btn primary" data-ok disabled>Valider</button></div>`);
      let pick = -1;
      main.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
        if (res[i] !== null) return;
        pick = Number(b.dataset.c);
        main.querySelectorAll('[data-c]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        main.querySelector('[data-ok]').disabled = false;
      }));
      main.querySelector('[data-ok]').addEventListener('click', (e) => {
        if (res[i] === null) {
          const ok = pick === q.answer;
          res[i] = ok ? 1 : 0;
          main.querySelectorAll('[data-c]').forEach((x) => {
            const k = Number(x.dataset.c);
            if (k === q.answer) x.classList.add('right');
            else if (k === pick) x.classList.add('wrong');
          });
          feedback(ok, q.explain);
          e.target.textContent = i + 1 < questions.length ? 'Question suivante' : 'Voir le résultat';
        } else { i++; show(); }
      });
    } else if (q.type === 'predict') {
      const expected = predictOutput(q.code, q.input);
      main.innerHTML = shell(`${head}<div class="prose" style="font-size:1.15rem"><p>${mdInline(q.q)}</p></div>
        ${codeBlock(q.code, { run: false })}
        ${q.input ? `<p class="small muted">Valeurs saisies au clavier : <code>${esc(q.input.split('\n').join(', '))}</code></p>` : ''}
        <div class="field"><label for="pa">Ta réponse (une ligne par ligne affichée)</label><textarea id="pa" class="input predict-answer" spellcheck="false" autocapitalize="off"></textarea></div>
        <div data-fb></div><div class="btn-row"><button class="btn primary" data-ok>Valider</button></div>`);
      main.querySelector('[data-ok]').addEventListener('click', (e) => {
        if (res[i] === null) {
          const ans = main.querySelector('#pa').value;
          if (!ans.trim()) { main.querySelector('#pa').focus(); return; }
          const ok = sameAnswer(ans, expected);
          res[i] = ok ? 1 : 0;
          main.querySelector('#pa').readOnly = true;
          feedback(ok, `${ok ? '' : `La bonne réponse :\n\n\`\`\`text\n${expected}\n\`\`\`\n\n`}${q.explain}`);
          e.target.textContent = i + 1 < questions.length ? 'Question suivante' : 'Voir le résultat';
        } else { i++; show(); }
      });
    } else {
      main.innerHTML = `<div class="page" style="--c:${GRADE_COLORS[g.id]};max-width:1300px">${head}<div data-ws></div>
        <div class="btn-row" style="margin-top:16px"><button class="btn" data-skip>Passer cet exercice (0 point)</button><button class="btn primary" data-next hidden>Voir le résultat</button></div></div>`;
      const host = main.querySelector('[data-ws]');
      const header = html`<h1 style="font-size:1.7rem">${q.ex.title}</h1><p class="muted small">Exercice de code · 3 vérifications au maximum · compte double</p>`.s;
      ws = workspace(host, {
        ex: q.ex, kind: 'eval', fresh: true, noHelp: true, embed: true, header, checkLimit: 3,
        onSolved: () => { res[i] = 2; done(true); },
        onFail: (r, n) => { if (n >= 3) { res[i] = 0; done(false); } },
      });
      const done = (ok) => {
        main.querySelector('[data-skip]').hidden = true;
        const nb = main.querySelector('[data-next]');
        nb.hidden = false;
        nb.insertAdjacentHTML('beforebegin', `<span class="tag ${ok ? 'ok' : 'ko'}">${ok ? '+2 points' : '0 point : 3 vérifications utilisées'}</span>`);
      };
      main.querySelector('[data-skip]').addEventListener('click', () => { res[i] = 0; i++; show(); });
      main.querySelector('[data-next]').addEventListener('click', () => { i++; show(); });
    }
    main.querySelector('.quiz, .page')?.scrollIntoView({ block: 'start' });
  }

  function feedback(ok, explain) {
    main.querySelector('[data-fb]').innerHTML = `<div class="notice ${ok ? 'ok' : 'ko'}" style="margin-bottom:16px">${icon(ok ? 'check' : 'x').s}<div><p><b>${ok ? 'Bonne réponse.' : 'Ce n’est pas ça.'}</b></p>${explain ? md(explain) : ''}</div></div>`;
  }

  function result() {
    const score = res.reduce((s, v) => s + (v || 0), 0);
    const r = passEval(l, score, total);
    const k = g.levels.indexOf(l);
    const next = g.levels[k + 1];
    main.innerHTML = shell(`
      ${progress()}
      <p class="muted" style="margin:0">Résultat de l’évaluation</p>
      <div class="score-big" style="color:var(${r.passed ? '--vert' : '--rouge'})">${r.pct} %</div>
      <p style="font-size:1.15rem;margin-top:8px"><b>${score} point${score > 1 ? 's' : ''} sur ${total}.</b> ${r.passed ? `Niveau validé${r.xp ? ` · +${r.xp} XP` : ''}.` : 'Il faut 80 % pour valider le niveau.'}</p>
      ${r.passed ? '' : `<p class="muted">Relis la leçon, refais les exercices qui t’ont posé problème, puis recommence : les questions de code sont corrigées avec de nouveaux tests à chaque fois.</p>`}
      <div class="btn-row" style="margin-top:20px">
        ${r.passed ? (next ? `<a class="btn primary" href="#/niveau/${next.id}">Niveau suivant : ${esc(next.title)}</a>` : `<a class="btn primary" href="#/epreuve/${g.id}">${icon('target').s} Affronter l’épreuve du grade</a>`) : `<button class="btn primary" data-retry>Recommencer</button><a class="btn" href="#/niveau/${l.id}">Revoir la leçon</a>`}
        <a class="btn ghost" href="#/grade/${g.id}">Grade ${esc(g.name)}</a>
      </div>`);
    main.querySelector('[data-retry]')?.addEventListener('click', () => { res.fill(null); i = 0; show(); });
  }

  intro();
  return () => { if (ws) ws.destroy(); };
}
