// Règles de progression : déverrouillage, XP, séries, succès.
import { store } from './store.js';
import { GRADES, CHALLENGES, EXERCISES, SHOWCASES } from './data/index.js';
import { toast } from './ui/dom.js';
import { medalSVG, gemSVG } from './ui/gems.js';

export const XP = { exercise: 10, firstTry: 5, eval: 40, exam: 150, challenge: 12, daily: 25 };

export const ACHIEVEMENTS = [
  { id: 'premier-programme', t: 'Premier programme', d: 'Exécuter un algorithme pour la première fois.', g: 'play', c: '#2a46c8' },
  { id: 'premier-exercice', t: 'Premier exercice', d: 'Réussir un premier exercice du parcours.', g: 'check', c: '#157a4e' },
  { id: 'du-premier-coup', t: 'Du premier coup', d: 'Réussir un exercice dès le premier essai.', g: 'target', c: '#a8650b' },
  { id: 'perseverance', t: 'Persévérance', d: 'Réussir un exercice après au moins 5 essais.', g: 'mountain', c: '#6d5a3a' },
  { id: 'autonome', t: 'Autonome', d: 'Réussir 10 exercices sans ouvrir d’indice.', g: 'key', c: '#0b7a78' },
  { id: 'serie-3', t: 'Trois jours d’affilée', d: 'Progresser 3 jours de suite.', g: 'flame', c: '#d9682b' },
  { id: 'serie-7', t: 'Une semaine entière', d: 'Progresser 7 jours de suite.', g: 'flame', c: '#c4372b' },
  { id: 'serie-30', t: 'Un mois sans lâcher', d: 'Progresser 30 jours de suite.', g: 'flame', c: '#8e1b3b' },
  { id: 'debogueur', t: 'Détective', d: 'Suivre un algorithme pas à pas.', g: 'bug', c: '#7b3aa0' },
  { id: 'imprimeur', t: 'Sur papier', d: 'Imprimer un algorithme depuis l’atelier.', g: 'print', c: '#48557a' },
  { id: 'bilingue', t: 'Bilingue', d: 'Voir la traduction Python d’un algorithme.', g: 'python', c: '#3a6ea5' },
  { id: 'sans-faute', t: 'Sans faute', d: 'Obtenir 100 % à une évaluation.', g: 'star', c: '#cf9a12' },
  { id: 'oiseau-de-nuit', t: 'Oiseau de nuit', d: 'Réussir un exercice entre minuit et 5 h.', g: 'moon', c: '#2b2f5e' },
  { id: 'defi-1', t: 'Premier défi', d: 'Réussir un défi du terrain d’entraînement.', g: 'bolt', c: '#2a46c8' },
  { id: 'defi-10', t: 'Dix défis', d: 'Réussir 10 défis.', g: 'bolt', c: '#1d339c' },
  { id: 'defi-25', t: 'Vingt-cinq défis', d: 'Réussir 25 défis.', g: 'bolt', c: '#7b3aa0' },
  { id: 'defi-50', t: 'Cinquante défis', d: 'Réussir 50 défis.', g: 'bolt', c: '#bd2449' },
  { id: 'rendez-vous', t: 'Rendez-vous quotidien', d: 'Réussir un défi du jour.', g: 'calendar', c: '#157a4e' },
  { id: 'habitue', t: 'Habitué', d: 'Réussir 7 défis du jour.', g: 'calendar', c: '#0b5a3a' },
  { id: 'explorateur', t: 'Explorateur', d: 'Ouvrir toutes les vitrines d’inspiration.', g: 'eye', c: '#3cb9e6' },
  { id: 'saut-de-grade', t: 'Saut de grade', d: 'Obtenir un grade grâce au test de placement.', g: 'bolt', c: '#cf9a12' },
  { id: 'maitre-des-tris', t: 'Maître des tris', d: 'Réussir 5 exercices de tri.', g: 'bars', c: '#ad6b35' },
  { id: 'recursif', t: 'Récursif', d: 'Réussir 5 exercices de récursivité.', g: 'loop', c: '#2b9a74' },
  { id: 'cartographe', t: 'Cartographe', d: 'Réussir 5 exercices sur les graphes.', g: 'graph', c: '#bd2449' },
  { id: 'centurion', t: 'Centurion', d: 'Réussir 100 exercices et défis au total.', g: 'scroll', c: '#17223d' },
  { id: 'bibliotheque', t: 'Bibliothèque', d: 'Garder 10 algorithmes dans l’atelier.', g: 'scroll', c: '#a3305a' },
];
const ACH = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));

export function award(id) {
  const p = store.p;
  if (p.badges[id] || !ACH.has(id)) return false;
  p.badges[id] = Date.now();
  const a = ACH.get(id);
  toast(`Succès débloqué : ${a.t}`, a.d, medalSVG(a.g, a.c));
  store.save();
  return true;
}

// ───────── États ─────────
export const gradeIndex = (gid) => GRADES.findIndex((g) => g.id === gid);
export function gradeObtained(g) { return !!(store.p.exams[g.id] && store.p.exams[g.id].passed); }
export function gradeOpen(g) {
  const i = GRADES.indexOf(g);
  return i === 0 || gradeObtained(GRADES[i - 1]);
}
export function currentGrade() {
  for (const g of GRADES) if (!gradeObtained(g)) return g;
  return GRADES[GRADES.length - 1];
}
export function obtainedCount() { return GRADES.filter(gradeObtained).length; }
export function topGrade() {
  let t = null;
  for (const g of GRADES) if (gradeObtained(g)) t = g;
  return t;
}

export function exDone(id) { const e = store.p.ex[id]; return !!(e && e.done); }
export function levelPassed(lvl) { const e = store.p.evals[lvl.id]; return !!(e && e.passed); }
export function levelDone(g, lvl) { return levelPassed(lvl) || gradeObtained(g); }
export function levelOpen(g, lvl) {
  if (!gradeOpen(g) && !gradeObtained(g)) return false;
  const i = g.levels.indexOf(lvl);
  return i === 0 || levelDone(g, g.levels[i - 1]);
}
export function exercisesDone(lvl) { return lvl.exercises.filter((e) => exDone(e.id)).length; }
export function evalOpen(g, lvl) { return levelOpen(g, lvl) && (exercisesDone(lvl) === lvl.exercises.length || levelPassed(lvl) || gradeObtained(g)); }
export function examOpen(g) { return gradeOpen(g) && g.levels.every((l) => levelDone(g, l)); }

export function gradeProgress(g) {
  let total = 0, done = 0;
  for (const l of g.levels) {
    total += l.exercises.length + 2;
    if (store.p.lessons[l.id] || gradeObtained(g)) done++;
    done += gradeObtained(g) ? l.exercises.length : exercisesDone(l);
    if (levelDone(g, l)) done++;
  }
  total += 1;
  if (gradeObtained(g)) done = total;
  return { done, total, pct: Math.round((100 * done) / total) };
}

export function nextAction() {
  const g = currentGrade();
  if (gradeObtained(g)) return { kind: 'fini', grade: g, title: 'Tu as atteint le sommet', text: 'Tous les grades sont à toi. Le terrain d’entraînement t’attend.', href: '#/defis', label: 'Aller aux défis' };
  for (const l of g.levels) {
    if (levelDone(g, l)) continue;
    if (!store.p.lessons[l.id]) return { kind: 'lecon', grade: g, level: l, title: l.title, text: `Leçon · ${g.name}, niveau ${g.levels.indexOf(l) + 1}`, href: `#/niveau/${l.id}`, label: 'Lire la leçon' };
    const ex = l.exercises.find((e) => !exDone(e.id));
    if (ex) return { kind: 'exercice', grade: g, level: l, title: ex.title, text: `Exercice ${l.exercises.indexOf(ex) + 1} sur ${l.exercises.length} · ${l.title}`, href: `#/exercice/${ex.id}`, label: 'Continuer' };
    return { kind: 'evaluation', grade: g, level: l, title: `Évaluation : ${l.title}`, text: 'Valide ce niveau pour ouvrir le suivant (80 % requis).', href: `#/evaluation/${l.id}`, label: 'Passer l’évaluation' };
  }
  return { kind: 'epreuve', grade: g, title: `Épreuve du grade ${g.name}`, text: 'Trois problèmes corsés. Réussis-les pour obtenir le grade et son badge.', href: `#/epreuve/${g.id}`, label: 'Affronter l’épreuve' };
}

// ───────── Événements ─────────
function afterProgress() {
  const p = store.p;
  if (store.touchStreak()) {
    const s = p.streak.count;
    if (s >= 3) award('serie-3');
    if (s >= 7) award('serie-7');
    if (s >= 30) award('serie-30');
  }
  const solved = Object.values(p.ex).filter((e) => e.done).length + Object.values(p.ch).filter((e) => e.done).length;
  if (solved >= 100) award('centurion');
  const h = new Date().getHours();
  if (h < 5) award('oiseau-de-nuit');
}

function countTag(tag) {
  let n = 0;
  for (const [id, info] of Object.entries(store.p.ex)) if (info.done && EXERCISES.get(id)?.ex.tags?.includes(tag)) n++;
  for (const [id, info] of Object.entries(store.p.ch)) if (info.done && EXERCISES.get(id)?.ex.tags?.includes(tag)) n++;
  return n;
}

export function recordAttempt(id, kind, code) {
  const bucket = kind === 'challenge' ? store.p.ch : store.p.ex;
  const e = bucket[id] || (bucket[id] = { done: false, attempts: 0, hints: 0 });
  e.attempts++;
  e.code = code;
  store.p.stats.checks++;
  store.saveQuiet();
  return e;
}

export function saveCode(id, kind, code) {
  const bucket = kind === 'challenge' ? store.p.ch : store.p.ex;
  const e = bucket[id] || (bucket[id] = { done: false, attempts: 0, hints: 0 });
  e.code = code;
  store.saveQuiet();
}

export function solved(id, kind) {
  const p = store.p;
  const bucket = kind === 'challenge' ? p.ch : p.ex;
  const e = bucket[id];
  const info = EXERCISES.get(id);
  if (!e || e.done) return { first: false, xp: 0 };
  e.done = true;
  e.solvedAt = Date.now();
  let xp = 0;
  const diff = info?.ex.diff || 1;
  if (kind === 'challenge') {
    xp = XP.challenge * diff;
    const n = Object.values(p.ch).filter((x) => x.done).length;
    if (n >= 1) award('defi-1');
    if (n >= 10) award('defi-10');
    if (n >= 25) award('defi-25');
    if (n >= 50) award('defi-50');
    if (p.daily[store.today()] === id) {
      xp += XP.daily;
      p.daily.count = (p.daily.count || 0) + 1;
      award('rendez-vous');
      if (p.daily.count >= 7) award('habitue');
    }
  } else if (kind === 'exam') {
    xp = 0;
  } else {
    xp = XP.exercise * diff + (e.attempts <= 1 ? XP.firstTry : 0);
    award('premier-exercice');
  }
  if (e.attempts <= 1) award('du-premier-coup');
  if (e.attempts >= 5) award('perseverance');
  const noHint = Object.values(p.ex).filter((x) => x.done && !x.hints).length;
  if (noHint >= 10) award('autonome');
  if (countTag('tri') >= 5) award('maitre-des-tris');
  if (countTag('recursion') >= 5) award('recursif');
  if (countTag('graphe') >= 5) award('cartographe');
  p.xp += xp;
  afterProgress();
  store.save();
  return { first: true, xp };
}

export function passEval(lvl, score, total) {
  const p = store.p;
  const pct = Math.round((100 * score) / total);
  const prev = p.evals[lvl.id] || { best: 0, passed: false, tries: 0 };
  prev.tries++;
  prev.best = Math.max(prev.best, pct);
  let xp = 0;
  const passedNow = pct >= 80;
  if (passedNow && !prev.passed) { xp = XP.eval + Math.round((pct - 80) / 2); prev.passed = true; prev.date = Date.now(); }
  p.evals[lvl.id] = prev;
  if (pct === 100) award('sans-faute');
  p.xp += xp;
  if (passedNow) afterProgress();
  store.save();
  return { pct, passed: passedNow, xp };
}

export function obtainGrade(g, { placement = false } = {}) {
  const p = store.p;
  const i = GRADES.indexOf(g);
  const newly = [];
  for (let k = 0; k <= i; k++) {
    const gg = GRADES[k];
    if (!gradeObtained(gg)) {
      p.exams[gg.id] = { passed: true, date: Date.now(), placement: k < i || placement };
      newly.push(gg);
    }
  }
  if (placement && newly.length) { p.placement[g.id] = Date.now(); award('saut-de-grade'); }
  p.xp += XP.exam * Math.max(1, newly.length);
  afterProgress();
  store.save();
  return newly;
}

export function markSeen(kind, id) {
  const p = store.p;
  p.seen[kind] = p.seen[kind] || {};
  if (!p.seen[kind][id]) {
    p.seen[kind][id] = Date.now();
    if (kind === 'vitrine' && SHOWCASES.every((s) => p.seen.vitrine[s.id])) award('explorateur');
    store.saveQuiet();
  }
}

export function dailyChallenge() {
  const t = store.today();
  let h = 0;
  for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const pool = CHALLENGES.filter((c) => (c.diff || 1) <= 4);
  return pool[h % pool.length];
}

export function gemFor(g, opts) { return gemSVG(g.id, { title: `Grade ${g.name}`, ...opts }); }
