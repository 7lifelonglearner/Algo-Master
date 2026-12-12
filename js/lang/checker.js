// Correcteur automatique : compare la sortie d'un algorithme à celle de la solution de référence.
// Tolérant sur la casse, les accents, les espaces et les arrondis (1e-6). Les messages de saisie
// (« Entrez un nombre : ») placés juste avant un Lire sont ignorés si nécessaire.

import { parse, norm, AlgoError } from './parser.js';
import { runProgram } from './interpreter.js';

export const DEFAULT_LIMIT = 2_000_000;

export function mulberry(seed) {
  let a = seed >>> 0;
  const f = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // Aides pour les générateurs de tests
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.list = (n, lo, hi) => Array.from({ length: n }, () => f.int(lo, hi));
  f.shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  f.word = (lo = 3, hi = 8, alpha = 'abcdefghijklmnopqrstuvwxyz') => Array.from({ length: f.int(lo, hi) }, () => alpha[Math.floor(f() * alpha.length)]).join('');
  return f;
}

const cleanLine = (s) => norm(s).replace(/\s+/g, ' ').trim();

function tokensEqual(a, b) {
  if (a === b) return true;
  const x = Number(a.replace(',', '.'));
  const y = Number(b.replace(',', '.'));
  if (a !== '' && b !== '' && !Number.isNaN(x) && !Number.isNaN(y)) return Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(y));
  return false;
}

export function linesEqual(a, b) {
  const ca = cleanLine(a), cb = cleanLine(b);
  if (ca === cb) return true;
  const ta = ca.split(' '), tb = cb.split(' ');
  if (ta.length !== tb.length) return false;
  for (let i = 0; i < ta.length; i++) if (!tokensEqual(ta[i], tb[i])) return false;
  return true;
}

function trimTail(arr) {
  const a = arr.slice();
  while (a.length && cleanLine(a[a.length - 1]) === '') a.pop();
  return a;
}

// Renvoie { pass, firstDiff:{line, expected, got} }
export function compareOutputs(gotLines, expected) {
  const exp = trimTail(expected);
  const all = trimTail(gotLines.map((l) => l.t));
  const noPrompt = trimTail(gotLines.filter((l) => !l.prompt).map((l) => l.t));
  const cmp = (got) => {
    const n = Math.max(got.length, exp.length);
    for (let i = 0; i < n; i++) {
      if (i >= got.length) return { line: i + 1, expected: exp[i], got: null };
      if (i >= exp.length) return { line: i + 1, expected: null, got: got[i] };
      if (!linesEqual(got[i], exp[i])) return { line: i + 1, expected: exp[i], got: got[i] };
    }
    return null;
  };
  const d1 = cmp(all);
  if (!d1) return { pass: true };
  const d2 = cmp(noPrompt);
  if (!d2) return { pass: true };
  return { pass: false, firstDiff: noPrompt.length < all.length ? d2 : d1 };
}

const expectedCache = new Map();

export function expectedFor(ex, input) {
  const key = ex.id + '\u0000' + input;
  if (expectedCache.has(key)) return expectedCache.get(key);
  const r = runProgram(ex.sol, { input, stepLimit: 50_000_000, seed: 7, maxDepth: 20000 });
  if (!r.ok) {
    const e = new Error(`Solution de référence en erreur (${ex.id}) : L${r.error.line} ${r.error.message}`);
    e.refError = true;
    throw e;
  }
  const out = r.lines.map((l) => l.t);
  if (expectedCache.size > 3000) expectedCache.clear();
  expectedCache.set(key, out);
  return out;
}

export function buildTests(ex, seed = Date.now()) {
  const tests = (ex.tests || []).map((t, i) => {
    const o = typeof t === 'string' ? { in: t } : { ...t };
    o.hidden = o.hidden ?? i >= (ex.shown ?? 2);
    return o;
  });
  if (ex.gen) {
    const rnd = mulberry(seed);
    const n = ex.random ?? 3;
    for (let i = 0; i < n; i++) tests.push({ in: String(ex.gen(rnd, i)), hidden: true, random: true });
  }
  if (!tests.length) tests.push({ in: '', hidden: false });
  return tests;
}

// Corrige un programme. Renvoie { status:'ok'|'fail'|'error', results, error }
export function checkSolution(src, ex, { seed, strict } = {}) {
  let prog;
  try {
    prog = parse(src);
  } catch (e) {
    if (e instanceof AlgoError) return { status: 'error', error: serializeError(e), results: [] };
    throw e;
  }
  const tests = buildTests(ex, seed);
  const results = [];
  let passed = 0;
  for (let i = 0; i < tests.length; i++) {
    const t = tests[i];
    const expected = t.out !== undefined ? String(t.out).split('\n') : expectedFor(ex, t.in);
    const r = runProgram(prog, { input: t.in, stepLimit: ex.limit ?? DEFAULT_LIMIT, seed: 7, maxDepth: ex.maxDepth ?? 10000 });
    const res = { n: i + 1, hidden: !!t.hidden, random: !!t.random, input: t.in, expected, got: r.lines.map((l) => l.t), steps: r.steps };
    if (!r.ok) {
      res.pass = false;
      res.error = serializeError(r.error);
    } else if (ex.validate) {
      const got = r.lines.filter((l) => !l.prompt).map((l) => l.t);
      const v = ex.validate(t.in, got);
      res.pass = v === true;
      if (!res.pass) res.diff = { line: 0, expected: null, got: null, message: typeof v === 'string' ? v : 'La sortie ne respecte pas les règles du problème.' };
    } else {
      const c = compareOutputs(r.lines, expected);
      res.pass = c.pass;
      res.diff = c.firstDiff || null;
    }
    if (res.pass) passed++;
    if (strict && res.hidden) { delete res.input; delete res.expected; delete res.got; delete res.diff; }
    results.push(res);
  }
  return { status: passed === tests.length ? 'ok' : 'fail', passed, total: tests.length, results };
}

export function serializeError(e) {
  return { message: e.message, line: e.line || 0, hint: e.hint || '', kind: e.kind || 'execution' };
}

// Pour les questions « Que va afficher cet algorithme ? »
export function predictOutput(src, input = '') {
  const r = runProgram(src, { input, seed: 7 });
  if (!r.ok) throw new Error('Programme de question en erreur : ' + r.error.message);
  return r.lines.map((l) => l.t).join('\n');
}

export function sameAnswer(user, expected) {
  const a = trimTail(String(user).replace(/\r/g, '').split('\n'));
  const b = trimTail(String(expected).split('\n'));
  if (a.length !== b.length) {
    // tolère une réponse donnée sur une seule ligne séparée par des espaces
    const ja = a.join(' '), jb = b.join(' ');
    return linesEqual(ja, jb);
  }
  return a.every((l, i) => linesEqual(l, b[i]));
}
