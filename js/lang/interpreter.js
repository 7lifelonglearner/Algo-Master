// Algo Master — interpréteur pas à pas du pseudo-code.
// Générateur : peut s'arrêter à chaque instruction (mode pas à pas), à chaque Lire (saisie
// interactive) et rend la main régulièrement pour garder l'interface fluide.

import { AlgoError, norm, parse } from './parser.js';

const MAX_SAFE = Number.MAX_SAFE_INTEGER;

export class ArrayVal {
  constructor(dims, elem, interp) {
    this.dims = dims; // [{lo, hi, n}]
    this.elem = elem;
    let total = 1;
    for (const d of dims) total *= d.n;
    if (total > 2_000_000) throw new AlgoError(`Tableau trop grand (${total} cases).`, interp?.line || 0, 'Limite : 2 000 000 cases.', 'execution');
    this.data = new Array(total);
    if (elem.k !== 'b') for (let i = 0; i < total; i++) this.data[i] = defaultValue(elem, interp);
  }
  clone() {
    const c = Object.create(ArrayVal.prototype);
    c.dims = this.dims;
    c.elem = this.elem;
    c.data = this.elem.k === 'b' ? this.data.slice() : this.data.map((v) => (v && v.clone ? v.clone() : v));
    return c;
  }
}

export class RecVal {
  constructor(t, interp) {
    this.t = t;
    this.f = Object.create(null);
    for (const fd of t.fields) this.f[fd.key] = defaultValue(fd.type, interp);
  }
  clone() {
    const c = Object.create(RecVal.prototype);
    c.t = this.t;
    c.f = Object.create(null);
    for (const k in this.f) { const v = this.f[k]; c.f[k] = v && v.clone ? v.clone() : v; }
    return c;
  }
}

class LazyArr {
  constructor(tnode, fr, name) { this.tnode = tnode; this.fr = fr; this.name = name; }
}

function defaultValue(t, interp) {
  if (t.k === 'b') return undefined;
  if (t.k === 'a') return t.dims ? new ArrayVal(t.dims, t.elem, interp) : undefined;
  if (t.k === 'r') return new RecVal(t, interp);
  return undefined;
}

export function fmt(v) {
  if (typeof v === 'number') {
    if (Number.isInteger(v)) return Object.is(v, -0) ? '0' : String(v);
    if (v === Infinity) return 'Infini';
    if (v === -Infinity) return '-Infini';
    if (Number.isNaN(v)) return 'Indéfini';
    const s = String(parseFloat(v.toPrecision(12)));
    return s === '-0' ? '0' : s;
  }
  if (typeof v === 'boolean') return v ? 'Vrai' : 'Faux';
  if (typeof v === 'string') return v;
  if (v instanceof ArrayVal) {
    const show = (x) => (x === undefined ? '?' : typeof x === 'string' && v.elem.k === 'b' && v.elem.b === 'chaine' ? `"${x}"` : fmt(x));
    if (v.dims.length === 2) {
      const rows = [];
      for (let i = 0; i < v.dims[0].n; i++) rows.push('[' + v.data.slice(i * v.dims[1].n, (i + 1) * v.dims[1].n).map(show).join(', ') + ']');
      return '[' + rows.join(', ') + ']';
    }
    return '[' + v.data.map(show).join(', ') + ']';
  }
  if (v instanceof RecVal) return '{' + v.t.fields.map((f) => `${f.name}: ${v.f[f.key] === undefined ? '?' : fmt(v.f[f.key])}`).join(', ') + '}';
  return '?';
}

function typeName(v) {
  if (typeof v === 'number') return Number.isInteger(v) ? `le nombre entier ${fmt(v)}` : `le nombre réel ${fmt(v)}`;
  if (typeof v === 'string') return v.length === 1 ? `le caractère « ${v} »` : `le texte « ${v.length > 30 ? v.slice(0, 30) + '…' : v} »`;
  if (typeof v === 'boolean') return `le booléen ${fmt(v)}`;
  if (v instanceof ArrayVal) return 'un tableau';
  if (v instanceof RecVal) return 'un enregistrement';
  return 'une valeur indéfinie';
}

export function typeLabel(t) {
  if (!t) return '';
  if (t.k === 'b') return { entier: 'entier', reel: 'réel', chaine: 'chaîne', caractere: 'caractère', booleen: 'booléen' }[t.b];
  if (t.k === 'a') return t.dims ? `tableau[${t.dims.map((d) => `${d.lo}..${d.hi}`).join(', ')}] de ${typeLabel(t.elem)}` : `tableau de ${typeLabel(t.elem)}`;
  if (t.k === 'r') return t.name;
  return '';
}

// ───────── Fonctions prédéfinies ─────────
function rnd(interp) { return interp.rng(); }
const num = (I, v, f, i) => {
  if (typeof v !== 'number') I.fail(`${f} : le paramètre ${i + 1} doit être un nombre, pas ${typeName(v)}.`);
  return v;
};
const str = (I, v, f, i) => {
  if (typeof v !== 'string') I.fail(`${f} : le paramètre ${i + 1} doit être du texte, pas ${typeName(v)}.`);
  return v;
};
const int = (I, v, f, i) => {
  num(I, v, f, i);
  if (!Number.isInteger(v)) I.fail(`${f} : le paramètre ${i + 1} doit être un entier, pas ${fmt(v)}.`);
  return v;
};

function roundHalfAway(x, n = 0) {
  const s = Math.sign(x);
  const r = Number(Math.round(Number(Math.abs(x) + 'e' + n)) + 'e-' + n);
  return s * r || 0;
}

const B = {};
const def = (names, min, max, f, label) => {
  for (const n of names) B[n] = { min, max, f, label: label || names[0] };
};
def(['abs', 'valeurabsolue'], 1, 1, (I, [x]) => Math.abs(num(I, x, 'Abs', 0)), 'Abs');
def(['racine', 'racinecarree', 'rac', 'sqrt'], 1, 1, (I, [x]) => {
  num(I, x, 'Racine', 0);
  if (x < 0) I.fail(`Racine(${fmt(x)}) : on ne peut pas prendre la racine d’un nombre négatif.`);
  return Math.sqrt(x);
}, 'Racine');
def(['carre'], 1, 1, (I, [x]) => num(I, x, 'Carré', 0) ** 2, 'Carré');
def(['ent', 'partieentiere', 'plancher', 'floor'], 1, 1, (I, [x]) => Math.floor(num(I, x, 'Ent', 0)), 'Ent');
def(['tronquer', 'tronque', 'trunc'], 1, 1, (I, [x]) => Math.trunc(num(I, x, 'Tronquer', 0)), 'Tronquer');
def(['plafond', 'ceil'], 1, 1, (I, [x]) => Math.ceil(num(I, x, 'Plafond', 0)), 'Plafond');
def(['arrondi', 'arrondir', 'round'], 1, 2, (I, [x, n]) => {
  num(I, x, 'Arrondi', 0);
  if (n !== undefined) int(I, n, 'Arrondi', 1);
  return roundHalfAway(x, n || 0);
}, 'Arrondi');
def(['max', 'maximum'], 2, 99, (I, a) => {
  const t = typeof a[0];
  a.forEach((v, i) => { if (typeof v !== t || (t !== 'number' && t !== 'string')) I.fail('Max : tous les paramètres doivent être des nombres (ou tous du texte).'); });
  return a.reduce((m, v) => (v > m ? v : m));
}, 'Max');
def(['min', 'minimum'], 2, 99, (I, a) => {
  const t = typeof a[0];
  a.forEach((v) => { if (typeof v !== t || (t !== 'number' && t !== 'string')) I.fail('Min : tous les paramètres doivent être des nombres (ou tous du texte).'); });
  return a.reduce((m, v) => (v < m ? v : m));
}, 'Min');
def(['puissance', 'pow'], 2, 2, (I, [a, b]) => {
  const r = Math.pow(num(I, a, 'Puissance', 0), num(I, b, 'Puissance', 1));
  if (Number.isNaN(r)) I.fail(`Puissance(${fmt(a)}, ${fmt(b)}) n’est pas définie.`);
  return r;
}, 'Puissance');
def(['exp'], 1, 1, (I, [x]) => Math.exp(num(I, x, 'Exp', 0)), 'Exp');
def(['ln'], 1, 1, (I, [x]) => {
  if (num(I, x, 'Ln', 0) <= 0) I.fail(`Ln(${fmt(x)}) : le logarithme n’existe que pour un nombre strictement positif.`);
  return Math.log(x);
}, 'Ln');
def(['log', 'log10'], 1, 1, (I, [x]) => {
  if (num(I, x, 'Log', 0) <= 0) I.fail(`Log(${fmt(x)}) : le logarithme n’existe que pour un nombre strictement positif.`);
  return Math.log10(x);
}, 'Log');
def(['sin'], 1, 1, (I, [x]) => Math.sin(num(I, x, 'Sin', 0)), 'Sin');
def(['cos'], 1, 1, (I, [x]) => Math.cos(num(I, x, 'Cos', 0)), 'Cos');
def(['tan'], 1, 1, (I, [x]) => Math.tan(num(I, x, 'Tan', 0)), 'Tan');
def(['arctan', 'atan'], 1, 1, (I, [x]) => Math.atan(num(I, x, 'ArcTan', 0)), 'ArcTan');
def(['arcsin', 'asin'], 1, 1, (I, [x]) => Math.asin(num(I, x, 'ArcSin', 0)), 'ArcSin');
def(['arccos', 'acos'], 1, 1, (I, [x]) => Math.acos(num(I, x, 'ArcCos', 0)), 'ArcCos');
def(['pi'], 0, 0, () => Math.PI, 'Pi');
def(['alea', 'aleatoire', 'random'], 0, 2, (I, a) => {
  if (a.length === 0) return rnd(I);
  if (a.length === 1) { int(I, a[0], 'Aléa', 0); return Math.floor(rnd(I) * a[0]); }
  int(I, a[0], 'Aléa', 0); int(I, a[1], 'Aléa', 1);
  if (a[1] < a[0]) I.fail('Aléa(a, b) : a doit être inférieur ou égal à b.');
  return a[0] + Math.floor(rnd(I) * (a[1] - a[0] + 1));
}, 'Aléa');
def(['hasard'], 1, 1, (I, [n]) => { int(I, n, 'Hasard', 0); if (n < 1) I.fail('Hasard(n) : n doit être au moins 1.'); return 1 + Math.floor(rnd(I) * n); }, 'Hasard');
def(['longueur', 'long', 'len'], 1, 1, (I, [s]) => {
  if (s instanceof ArrayVal) I.fail('Longueur() s’utilise sur du texte. Pour un tableau, utilise Taille(T).');
  return str(I, s, 'Longueur', 0).length;
}, 'Longueur');
def(['taille'], 1, 2, (I, [t, d]) => {
  if (typeof t === 'string') return t.length;
  if (!(t instanceof ArrayVal)) I.fail('Taille(T) attend un tableau.');
  const k = d === undefined ? 1 : int(I, d, 'Taille', 1);
  if (k < 1 || k > t.dims.length) I.fail(`Taille : ce tableau a ${t.dims.length} dimension(s).`);
  return t.dims[k - 1].n;
}, 'Taille');
def(['souschaine', 'extraire', 'copie', 'sous'], 3, 3, (I, [s, d, l]) => {
  str(I, s, 'SousChaîne', 0); int(I, d, 'SousChaîne', 1); int(I, l, 'SousChaîne', 2);
  if (d < 1 || d > s.length + 1) I.fail(`SousChaîne : la position de départ ${d} est hors du texte (longueur ${s.length}).`);
  if (l < 0) I.fail('SousChaîne : la longueur ne peut pas être négative.');
  return s.substr(d - 1, l);
}, 'SousChaîne');
def(['gauche'], 2, 2, (I, [s, l]) => str(I, s, 'Gauche', 0).slice(0, Math.max(0, int(I, l, 'Gauche', 1))), 'Gauche');
def(['droite'], 2, 2, (I, [s, l]) => { str(I, s, 'Droite', 0); int(I, l, 'Droite', 1); return l <= 0 ? '' : s.slice(-l); }, 'Droite');
def(['majuscule', 'majuscules', 'maj'], 1, 1, (I, [s]) => str(I, s, 'Majuscule', 0).toUpperCase(), 'Majuscule');
def(['minuscule', 'minuscules', 'min_'], 1, 1, (I, [s]) => str(I, s, 'Minuscule', 0).toLowerCase(), 'Minuscule');
def(['position'], 2, 2, (I, [s, m]) => str(I, s, 'Position', 0).indexOf(str(I, m, 'Position', 1)) + 1, 'Position');
def(['pos'], 2, 2, (I, [m, s]) => str(I, s, 'Pos', 1).indexOf(str(I, m, 'Pos', 0)) + 1, 'Pos');
def(['car', 'chr', 'caractereducode'], 1, 1, (I, [n]) => {
  int(I, n, 'Car', 0);
  if (n < 0 || n > 0x10ffff) I.fail(`Car(${n}) : code invalide.`);
  return String.fromCharCode(n);
}, 'Car');
def(['code', 'ord', 'asc', 'codeascii'], 1, 1, (I, [c]) => {
  str(I, c, 'Code', 0);
  if (c.length === 0) I.fail('Code("") : le texte est vide.');
  return c.charCodeAt(0);
}, 'Code');
def(['versentier', 'conventier', 'chaineversentier', 'valentier'], 1, 1, (I, [s]) => {
  if (typeof s === 'number') return Math.trunc(s);
  str(I, s, 'VersEntier', 0);
  const t = s.trim();
  if (!/^[+-]?\d+$/.test(t)) I.fail(`VersEntier : « ${s} » n’est pas un nombre entier.`);
  return Number(t);
}, 'VersEntier');
def(['versreel', 'convreel', 'chaineversreel', 'valreel', 'val'], 1, 1, (I, [s]) => {
  if (typeof s === 'number') return s;
  str(I, s, 'VersRéel', 0);
  const v = Number(s.trim().replace(',', '.'));
  if (s.trim() === '' || Number.isNaN(v)) I.fail(`VersRéel : « ${s} » n’est pas un nombre.`);
  return v;
}, 'VersRéel');
def(['verschaine', 'convchaine', 'enchaine'], 1, 1, (I, [x]) => fmt(x), 'VersChaîne');
def(['estchiffre'], 1, 1, (I, [c]) => /^[0-9]$/.test(str(I, c, 'EstChiffre', 0)), 'EstChiffre');
def(['estlettre'], 1, 1, (I, [c]) => /^\p{L}$/u.test(str(I, c, 'EstLettre', 0)), 'EstLettre');
def(['concat', 'concatener'], 1, 99, (I, a) => a.map(fmt).join(''), 'Concat');

export const BUILTINS = B;
export const bkey = (k) => norm(k).replace(/_/g, '');
export const isBuiltin = (k) => !!B[bkey(k)];

// ───────── Interpréteur ─────────
const BASE = (b) => ({ k: 'b', b });
const T_CHAR = BASE('caractere');

class Frame {
  constructor(name, parent, fn = null) {
    this.name = name;
    this.vars = new Map();
    this.parent = parent;
    this.fn = fn;
  }
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  const d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

const STEP = { type: 'step', line: 0 };
const TICK = { type: 'tick' };

export class Interpreter {
  constructor(src, opts = {}) {
    this.prog = typeof src === 'string' ? parse(src) : src;
    this.opts = opts;
    this.stepLimit = opts.stepLimit ?? 5_000_000;
    this.maxDepth = opts.maxDepth ?? 1500;
    this.stepMode = !!opts.stepMode;
    this.traceOn = !!opts.trace;
    this.onOut = opts.onOut || null;
    this.rng = mulberry32(opts.seed ?? (Date.now() & 0xffffffff));
    this.inputLines = opts.input !== undefined && opts.input !== null ? String(opts.input).replace(/\r/g, '').split('\n') : null;
    if (this.inputLines && this.inputLines.length && this.inputLines[this.inputLines.length - 1] === '') this.inputLines.pop();
    this.inPos = 0;
    this.inBuf = null;
    this.lines = [];
    this.cur = '';
    this.outChars = 0;
    this.lastReadMark = 0;
    this.steps = 0;
    this.depth = 0;
    this.line = 0;
    this.stack = [];
    this.trace = [];
    this.funcs = new Map();
    this.types = new Map();
    this.breakpoints = opts.breakpoints || null;
    for (const f of this.prog.funcs) {
      if (this.funcs.has(f.key)) throw new AlgoError(`${f.isProc ? 'La procédure' : 'La fonction'} « ${f.name} » est définie deux fois.`, f.line);
      this.funcs.set(f.key, f);
    }
    for (const t of this.prog.types) this.types.set(t.key, t);
  }

  fail(msg, hint = '') {
    const e = new AlgoError(msg, this.line, hint, 'execution');
    e.stack2 = this.stack.map((s) => s.fn.name);
    throw e;
  }

  // ───────── Types et déclarations ─────────
  findType(key, fr) {
    let f = fr;
    while (f) {
      if (f.fn && f.fn.types) { const t = f.fn.types.find((x) => x.key === key); if (t) return t; }
      f = f.parent;
    }
    return this.types.get(key);
  }

  resolveType(tn, fr, name, allowLazy = false) {
    switch (tn.kind) {
      case 'base': return BASE(tn.base);
      case 'named': {
        if (tn._r) return tn._r;
        const td = this.findType(tn.key, fr);
        if (!td) this.fail(`Type inconnu « ${tn.name} ».`, 'Types possibles : entier, réel, chaîne, caractère, booléen, tableau, ou un type défini dans la section Types.');
        const r = this.resolveType(td.def, fr, td.name, allowLazy);
        if (r.k === 'r') tn._r = r;
        return r;
      }
      case 'record': {
        if (tn._r) return tn._r;
        const r = { k: 'r', name: tn.name, fields: [] };
        tn._r = r;
        for (const f of tn.fields) r.fields.push({ name: f.name, key: f.key, type: this.resolveType(f.type, fr, f.name) });
        return r;
      }
      case 'array': {
        const elem = this.resolveType(tn.elem, fr, name, allowLazy);
        if (!tn.dims) return { k: 'a', dims: null, elem };
        const dims = [];
        for (const d of tn.dims) {
          let lo, hi;
          try {
            lo = this.ev(d.lo, fr);
            hi = this.ev(d.hi, fr);
          } catch (e) {
            if (allowLazy && e.uninit) return { k: 'lazy' };
            throw e;
          }
          if (!Number.isInteger(lo) || !Number.isInteger(hi)) this.fail(`Les bornes du tableau ${name || ''} doivent être des entiers.`);
          if (hi < lo - 1) this.fail(`Tableau ${name || ''} : la borne de fin (${hi}) est plus petite que celle de début (${lo}).`, 'Si la taille dépend d’une saisie, lis d’abord la valeur, et vérifie qu’elle est au moins égale à 1.');
          dims.push({ lo, hi, n: hi - lo + 1 });
        }
        return { k: 'a', dims, elem };
      }
    }
  }

  declare(scope, fr, cfr = fr) {
    for (const c of scope.consts) {
      this.line = c.line;
      if (cfr.vars.has(c.key)) this.fail(`« ${c.name} » est déclaré deux fois.`);
      let v = this.ev(c.expr, cfr);
      let type;
      if (c.type) { type = this.resolveType(c.type, fr, c.name); v = this.coerce(type, v, c.name); }
      else type = typeof v === 'number' ? BASE(Number.isInteger(v) ? 'entier' : 'reel') : typeof v === 'boolean' ? BASE('booleen') : BASE(v.length === 1 ? 'caractere' : 'chaine');
      cfr.vars.set(c.key, { name: c.name, type, v, konst: true });
    }
    const order = [...scope.vars.filter((d) => d.type.kind === 'base'), ...scope.vars.filter((d) => d.type.kind !== 'base')];
    for (const d of order) {
      this.line = d.line;
      if (fr.vars.has(d.key) || (fr === this.main && this.G.vars.has(d.key))) {
        const prev = fr.vars.get(d.key) || this.G.vars.get(d.key);
        this.fail(`« ${d.name} » est déclaré deux fois.`, prev.name !== d.name ? `Les accents ne comptent pas dans les noms : « ${prev.name} » et « ${d.name} » sont le même nom. Choisis un autre nom.` : 'Chaque nom ne peut être déclaré qu’une seule fois.');
      }
      if (this.funcs.has(d.key) && fr === this.main) this.fail(`« ${d.name} » est déjà le nom d’une fonction ou procédure.`);
      const t = this.resolveType(d.type, fr, d.name, true);
      if (t.k === 'lazy') fr.vars.set(d.key, { name: d.name, type: null, v: new LazyArr(d.type, fr, d.name) });
      else fr.vars.set(d.key, { name: d.name, type: t, v: defaultValue(t, this) });
    }
  }

  materialize(c) {
    const lz = c.v;
    const t = this.resolveType(lz.tnode, lz.fr, c.name, true);
    if (t.k === 'lazy') {
      this.fail(`La taille du tableau « ${c.name} » dépend d’une variable qui n’a pas encore de valeur.`,
        'Lis (ou calcule) la taille avant d’utiliser le tableau, ou déclare une taille maximale, par exemple tableau[1..100].');
    }
    c.type = t;
    c.v = defaultValue(t, this);
    return c.v;
  }

  // ───────── Valeurs et emplacements ─────────
  cell(key, fr, node) {
    const c = fr.vars.get(key) || (fr.parent && fr.parent.vars.get(key));
    if (c) return c;
    const low = key.toLowerCase();
    if (low === 'pi' && !this.funcs.has(key)) return { name: 'PI', type: BASE('reel'), v: Math.PI, konst: true };
    if (low === 'infini') return { name: 'INFINI', type: BASE('reel'), v: Infinity, konst: true };
    this.line = node.line || this.line;
    if (this.funcs.has(key)) {
      const f = this.funcs.get(key);
      this.fail(`« ${node.name} » est ${f.isProc ? 'une procédure' : 'une fonction'}, pas une variable.`, f.isProc ? `Appelle-la seule sur une ligne : ${node.name}(…)` : `Appelle-la avec des parenthèses : ${node.name}(…)`);
    }
    if (fr !== this.main && this.main && this.main.vars.has(key)) {
      this.fail(`« ${node.name} » est une variable de l’algorithme principal : elle n’est pas visible dans ${fr.fn.isProc ? 'la procédure' : 'la fonction'} ${fr.name}.`,
        'Passe-la en paramètre, ou déclare une variable locale dans la section Variables de la fonction.');
    }
    const known = [...fr.vars.values(), ...(fr.parent ? fr.parent.vars.values() : [])].map((x) => x.name);
    const same = known.find((n) => norm(n) === norm(key));
    if (same) this.fail(`La variable « ${node.name} » n’est pas déclarée, mais « ${same} » l’est.`, `Attention aux majuscules : « ${same} » et « ${node.name} » sont deux noms différents. Écris « ${same} » partout.`);
    const near = known.filter((n) => levenshtein(norm(n), norm(key)) <= (key.length > 4 ? 2 : 1));
    let hint = `Déclare-la dans la section Variables, par exemple : ${node.name} : entier`;
    if (near.length) hint = `Voulais-tu écrire « ${near[0]} » ?\n` + hint;
    this.fail(`La variable « ${node.name} » n’est pas déclarée.`, hint);
  }

  cellVal(c, desc) {
    let v = c.ref ? this.locGet(c.ref) : c.v;
    if (v instanceof LazyArr) v = this.materialize(c);
    if (v === undefined) {
      const e = new AlgoError(`« ${desc || c.name} » n’a pas encore reçu de valeur.`, this.line,
        `Donne-lui une valeur avant de l’utiliser : avec « ← » ou avec Lire(${c.name}).`, 'execution');
      e.uninit = true;
      throw e;
    }
    return v;
  }

  cellType(c) {
    if (c.ref) return this.locType(c.ref);
    if (c.v instanceof LazyArr) this.materialize(c);
    return c.type;
  }

  locGet(loc) {
    switch (loc.k) {
      case 'cell': { const c = loc.c; if (c.ref) return this.locGet(c.ref); if (c.v instanceof LazyArr) return this.materialize(c); return c.v; }
      case 'elem': return loc.a.data[loc.off];
      case 'field': return loc.r.f[loc.key];
      case 'char': { const s = this.locGet(loc.parent); return s === undefined ? undefined : s[loc.i - 1]; }
    }
  }

  locType(loc) {
    switch (loc.k) {
      case 'cell': return this.cellType(loc.c);
      case 'elem': return loc.a.elem;
      case 'field': return loc.t;
      case 'char': return T_CHAR;
    }
  }

  locSet(loc, v) {
    switch (loc.k) {
      case 'cell': {
        const c = loc.c;
        if (c.konst) this.fail(`« ${c.name} » est une constante : sa valeur ne peut pas changer.`, 'Si elle doit changer, déclare-la dans Variables.');
        if (c.ref) return this.locSet(c.ref, v);
        if (c.v instanceof LazyArr) this.materialize(c);
        c.v = this.coerce(c.type, v, loc.desc || c.name);
        break;
      }
      case 'elem': loc.a.data[loc.off] = this.coerce(loc.a.elem, v, loc.desc); break;
      case 'field': loc.r.f[loc.key] = this.coerce(loc.t, v, loc.desc); break;
      case 'char': {
        const s = this.locGet(loc.parent);
        if (typeof v !== 'string' || v.length !== 1) this.fail(`${loc.desc} est un caractère : on ne peut pas y ranger ${typeName(v)}.`);
        this.locSet(loc.parent, s.slice(0, loc.i - 1) + v + s.slice(loc.i));
        break;
      }
    }
    if (this.traceOn) this.rec(loc.desc || (loc.c && loc.c.name), v);
  }

  rec(name, v) {
    if (this.trace.length < 20000) this.trace.push({ n: this.steps, line: this.line, name, v: fmt(v) });
  }

  coerce(t, v, desc) {
    if (v instanceof LazyArr) this.fail(`Le tableau « ${v.name} » n’a pas encore de taille.`);
    switch (t.k) {
      case 'b':
        switch (t.b) {
          case 'entier':
            if (typeof v !== 'number') this.fail(`« ${desc} » est de type entier : on ne peut pas y ranger ${typeName(v)}.`, typeof v === 'string' ? 'Pour convertir du texte en nombre : VersEntier(texte).' : '');
            if (!Number.isInteger(v)) {
              if (v === Infinity || v === -Infinity) return v;
              this.fail(`« ${desc} » est de type entier : on ne peut pas y ranger le nombre réel ${fmt(v)}.`, 'Déclare la variable en réel, ou garde la partie entière avec Ent(x), ou arrondis avec Arrondi(x).');
            }
            if (Math.abs(v) > MAX_SAFE) this.fail(`Dépassement de capacité : ${fmt(v)} est trop grand pour un entier exact.`, 'Les entiers sont exacts jusqu’à 9 007 199 254 740 991. Au-delà, le calcul n’est plus fiable.');
            return v;
          case 'reel':
            if (typeof v !== 'number') this.fail(`« ${desc} » est de type réel : on ne peut pas y ranger ${typeName(v)}.`, typeof v === 'string' ? 'Pour convertir du texte en nombre : VersRéel(texte).' : '');
            return v;
          case 'chaine':
            if (typeof v !== 'string') this.fail(`« ${desc} » est de type chaîne : on ne peut pas y ranger ${typeName(v)}.`, typeof v === 'number' ? 'Pour convertir un nombre en texte : VersChaîne(x).' : '');
            return v;
          case 'caractere':
            if (typeof v !== 'string' || v.length !== 1) this.fail(`« ${desc} » est de type caractère (un seul symbole) : on ne peut pas y ranger ${typeName(v)}.`);
            return v;
          case 'booleen':
            if (typeof v !== 'boolean') this.fail(`« ${desc} » est de type booléen : on ne peut y ranger que Vrai ou Faux, pas ${typeName(v)}.`);
            return v;
        }
        break;
      case 'a': {
        if (!(v instanceof ArrayVal)) this.fail(`« ${desc} » est un tableau : on ne peut pas y ranger ${typeName(v)}.`, 'Pour remplir un tableau, range les valeurs case par case : T[i] ← valeur.');
        if (t.dims && (t.dims.length !== v.dims.length || t.dims.some((d, i) => d.n !== v.dims[i].n))) this.fail(`« ${desc} » : les deux tableaux n’ont pas la même taille.`);
        return v.clone();
      }
      case 'r':
        if (!(v instanceof RecVal) || v.t.name !== t.name) this.fail(`« ${desc} » est de type ${t.name} : on ne peut pas y ranger ${typeName(v)}.`);
        return v.clone();
    }
    return v;
  }

  // Emplacement d'une variable, case de tableau, champ ou caractère. `pre` : indices déjà évalués.
  locate(e, fr, pre) {
    switch (e.type) {
      case 'Var': {
        const c = this.cell(e.key, fr, e);
        return { k: 'cell', c, desc: c.name };
      }
      case 'Index': {
        const baseLoc = this.locate(e.base, fr, pre);
        const idx = e.idx.map((x) => (pre && pre.has(x) ? pre.get(x) : this.ev(x, fr)));
        return this.indexLoc(baseLoc, idx, e);
      }
      case 'Field': return this.fieldLoc(this.locate(e.base, fr, pre), e);
      default:
        this.fail('Ici, il faut une variable (ou une case de tableau), pas une expression.');
    }
  }

  fieldLoc(baseLoc, e) {
    {
      {
        const r = this.locGet(baseLoc);
        if (!(r instanceof RecVal)) this.fail(`« ${baseLoc.desc} » n’est pas un enregistrement : on ne peut pas utiliser « .${e.name} ».`);
        const fd = r.t.fields.find((f) => f.key === e.key);
        if (!fd) this.fail(`Le type ${r.t.name} n’a pas de champ « ${e.name} ».`, `Champs disponibles : ${r.t.fields.map((f) => f.name).join(', ')}`);
        return { k: 'field', r, key: e.key, t: fd.type, desc: `${baseLoc.desc}.${fd.name}` };
      }
    }
  }

  indexLoc(baseLoc, idx, e) {
    const cont = this.locGet(baseLoc);
    if (typeof cont === 'string' || (cont === undefined && this.locType(baseLoc).k === 'b' && this.locType(baseLoc).b === 'chaine')) {
      if (cont === undefined) this.fail(`« ${baseLoc.desc} » n’a pas encore reçu de valeur.`);
      if (idx.length !== 1) this.fail('Un texte s’indice avec un seul nombre : ch[i].');
      const i = idx[0];
      if (!Number.isInteger(i)) this.fail(`La position dans un texte doit être un entier, pas ${fmt(i)}.`);
      if (i < 1 || i > cont.length) this.fail(`Position ${i} hors du texte « ${baseLoc.desc} » (longueur ${cont.length}).`, 'Les positions d’un texte vont de 1 à Longueur(texte).');
      return { k: 'char', parent: baseLoc, i, desc: `${baseLoc.desc}[${i}]` };
    }
    if (!(cont instanceof ArrayVal)) this.fail(`« ${baseLoc.desc} » n’est pas un tableau : on ne peut pas utiliser des crochets [ ].`);
    const d = cont.dims.length;
    if (idx.length < d) this.fail(`« ${baseLoc.desc} » a ${d} dimensions : il faut ${d} indices, par exemple ${baseLoc.desc}[i, j].`);
    const off = this.offset(cont, idx, baseLoc.desc);
    const here = idx.length === d ? idx : idx.slice(0, d);
    const loc = { k: 'elem', a: cont, off, desc: `${baseLoc.desc}[${here.join(', ')}]` };
    if (idx.length > d) return this.indexLoc(loc, idx.slice(d), e);
    return loc;
  }

  offset(a, idx, name) {
    let off = 0;
    for (let k = 0; k < a.dims.length; k++) {
      const i = idx[k];
      const dm = a.dims[k];
      if (!Number.isInteger(i)) this.fail(`L’indice d’un tableau doit être un entier, pas ${typeName(i)}.`, 'Si l’indice vient d’une division, utilise div au lieu de /.');
      if (i < dm.lo || i > dm.hi) {
        this.fail(`Indice ${i} hors limites : ${name} ${a.dims.length > 1 ? `(dimension ${k + 1}) ` : ''}va de ${dm.lo} à ${dm.hi}.`,
          'Vérifie les bornes de ta boucle : commence-t-elle et finit-elle aux bons indices ?');
      }
      off = off * dm.n + (i - dm.lo);
    }
    return off;
  }

  readIndex(cont, idx, e) {
    if (typeof cont === 'string') {
      if (idx.length !== 1) this.fail('Un texte s’indice avec un seul nombre : ch[i].');
      const i = idx[0];
      if (!Number.isInteger(i)) this.fail(`La position dans un texte doit être un entier, pas ${fmt(i)}.`);
      if (i < 1 || i > cont.length) this.fail(`Position ${i} hors du texte (longueur ${cont.length}).`, 'Les positions d’un texte vont de 1 à Longueur(texte).');
      return cont[i - 1];
    }
    const name = exprName(e.base);
    if (!(cont instanceof ArrayVal)) this.fail(`« ${name} » n’est pas un tableau : on ne peut pas utiliser des crochets [ ].`);
    const d = cont.dims.length;
    if (idx.length < d) this.fail(`« ${name} » a ${d} dimensions : il faut ${d} indices, par exemple ${name}[i, j].`);
    let v;
    if (d === 1) {
      const i = idx[0];
      const dm = cont.dims[0];
      if (Number.isInteger(i) && i >= dm.lo && i <= dm.hi) v = cont.data[i - dm.lo];
      else this.offset(cont, idx, name);
    } else v = cont.data[this.offset(cont, idx, name)];
    if (idx.length > d) return this.readIndex(v, idx.slice(d), { base: { type: 'Var', name: `${name}[…]` } });
    if (v === undefined) {
      const e2 = new AlgoError(`La case ${name}[${idx.slice(0, d).join(', ')}] n’a pas encore reçu de valeur.`, this.line, 'Remplis le tableau (ou cette case) avant de la lire.', 'execution');
      e2.uninit = true;
      throw e2;
    }
    return v;
  }

  readField(r, e) {
    if (!(r instanceof RecVal)) this.fail(`« ${exprName(e.base)} » n’est pas un enregistrement : on ne peut pas utiliser « .${e.name} ».`);
    const fd = r.t.fields.find((f) => f.key === e.key);
    if (!fd) this.fail(`Le type ${r.t.name} n’a pas de champ « ${e.name} ».`, `Champs disponibles : ${r.t.fields.map((f) => f.name).join(', ')}`);
    const v = r.f[e.key];
    if (v === undefined) this.fail(`Le champ ${exprName(e.base)}.${fd.name} n’a pas encore reçu de valeur.`);
    return v;
  }

  // ───────── Expressions ─────────
  ev(e, fr) {
    switch (e.type) {
      case 'Num': return e.v;
      case 'Str': return e.v;
      case 'Bool': return e.v;
      case 'Paren': return this.ev(e.e, fr);
      case 'Var': return this.cellVal(this.cell(e.key, fr, e), e.name);
      case 'Bin': {
        if (e.op === 'et') { const a = this.ev(e.l, fr); this.bool(a, 'ET'); if (!a) return false; const b = this.ev(e.r, fr); this.bool(b, 'ET'); return b; }
        if (e.op === 'ou') { const a = this.ev(e.l, fr); this.bool(a, 'OU'); if (a) return true; const b = this.ev(e.r, fr); this.bool(b, 'OU'); return b; }
        return this.bin(e.op, this.ev(e.l, fr), this.ev(e.r, fr));
      }
      case 'Un': return this.un(e.op, this.ev(e.e, fr));
      case 'Index': {
        const cont = this.ev(e.base, fr);
        if (e.idx.length === 1) return this.readIndex(cont, [this.ev(e.idx[0], fr)], e);
        return this.readIndex(cont, e.idx.map((x) => this.ev(x, fr)), e);
      }
      case 'Field': return this.readField(this.ev(e.base, fr), e);
      case 'Call':
        if (this.funcs.has(e.key)) this.fail(`On ne peut pas appeler ${e.name} dans une déclaration.`, 'Utilise une constante ou une valeur directe.');
        return this.builtin(e, e.args.map((a) => this.ev(a, fr)));
    }
    this.fail('Expression non reconnue.');
  }

  bool(v, what) {
    if (typeof v !== 'boolean') this.fail(`${what} attend des conditions (Vrai ou Faux), mais reçoit ${typeName(v)}.`, 'Chaque côté doit être une comparaison, par exemple (a > 0) ET (b > 0).');
  }

  bin(op, a, b) {
    const ta = typeof a, tb = typeof b;
    switch (op) {
      case '+':
        if (ta === 'number' && tb === 'number') return a + b;
        if ((ta === 'string' || tb === 'string') && (ta !== 'object' && tb !== 'object')) return fmt(a) + fmt(b);
        break;
      case '-': if (ta === 'number' && tb === 'number') return a - b; break;
      case '*': if (ta === 'number' && tb === 'number') return a * b; break;
      case '/':
        if (ta === 'number' && tb === 'number') {
          if (b === 0) this.fail('Division par zéro.', 'Vérifie que le diviseur ne vaut pas 0 avant de diviser (avec un Si).');
          return a / b;
        }
        break;
      case 'div': case 'mod':
        if (ta === 'number' && tb === 'number') {
          if (!Number.isInteger(a) || !Number.isInteger(b)) this.fail(`« ${op} » ne s’utilise qu’avec des entiers (ici ${fmt(a)} ${op} ${fmt(b)}).`, 'Pour une division avec virgule, utilise « / ».');
          if (b === 0) this.fail(`Division par zéro (${fmt(a)} ${op} 0).`);
          const r = op === 'div' ? Math.trunc(a / b) : a % b;
          return r === 0 ? 0 : r;
        }
        break;
      case '^':
        if (ta === 'number' && tb === 'number') {
          const r = Math.pow(a, b);
          if (Number.isNaN(r)) this.fail(`${fmt(a)} ^ ${fmt(b)} n’est pas défini.`);
          return r;
        }
        break;
      case '=': case '<>':
        if (ta === tb && ta !== 'object') return op === '=' ? a === b : a !== b;
        this.fail(`Comparaison impossible entre ${typeName(a)} et ${typeName(b)}.`, 'On ne compare que des valeurs du même genre : nombre avec nombre, texte avec texte.');
        break;
      case '<': case '>': case '<=': case '>=':
        if ((ta === 'number' && tb === 'number') || (ta === 'string' && tb === 'string')) {
          return op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b;
        }
        this.fail(`Comparaison « ${op} » impossible entre ${typeName(a)} et ${typeName(b)}.`);
        break;
    }
    this.fail(`Opération « ${op} » impossible entre ${typeName(a)} et ${typeName(b)}.`, ta === 'string' || tb === 'string' ? 'Pour transformer du texte en nombre : VersEntier(texte) ou VersRéel(texte).' : '');
  }

  un(op, v) {
    if (op === '-') { if (typeof v !== 'number') this.fail(`On ne peut pas mettre un signe « - » devant ${typeName(v)}.`); return -v; }
    if (op === 'non') { if (typeof v !== 'boolean') this.fail(`NON attend une condition (Vrai ou Faux), pas ${typeName(v)}.`); return !v; }
  }

  builtin(e, args) {
    const b = B[bkey(e.key)];
    if (!b) this.unknownFunc(e);
    if (args.length < b.min || args.length > b.max) {
      this.fail(`${b.label} attend ${b.min === b.max ? b.min : `${b.min} à ${b.max}`} paramètre(s), mais en reçoit ${args.length}.`);
    }
    return b.f(this, args);
  }

  unknownFunc(e) {
    const names = [...this.funcs.values()].map((f) => f.name).concat(Object.values(B).map((b) => b.label));
    const near = names.filter((n) => levenshtein(norm(n), norm(e.key)) <= 2);
    this.fail(`La fonction « ${e.name} » n’existe pas.`, near.length ? `Voulais-tu écrire « ${near[0]} » ?` : 'Vérifie son nom, ou écris-la avec Fonction … FinFonction.');
  }

  // ───────── Entrées / sorties ─────────
  emit(text, nl) {
    this.outChars += text.length;
    if (this.outChars > 1_500_000 || this.lines.length > 100_000) this.fail('Trop d’affichages : le programme écrit sans s’arrêter.', 'Vérifie qu’une boucle ne tourne pas à l’infini autour d’un Écrire.');
    if (nl) {
      this.lines.push({ t: this.cur + text, prompt: false });
      this.cur = '';
    } else this.cur += text;
    if (this.onOut) this.onOut(text, nl);
  }

  markPrompt() {
    if (this.cur !== '') {
      this.lines.push({ t: this.cur, prompt: true, inline: true });
      this.cur = '';
    } else if (this.lines.length > this.lastReadMark) {
      this.lines[this.lines.length - 1].prompt = true;
    }
    this.lastReadMark = this.lines.length;
  }

  *nextInput(kind, desc) {
    for (;;) {
      if (this.inBuf !== null) {
        if (kind === 'line') {
          const t = this.inBuf.replace(/^\s+/, '');
          this.inBuf = null;
          if (t !== '') return t;
          continue;
        }
        const m = /^\s*(\S+)/.exec(this.inBuf);
        if (m) {
          this.inBuf = this.inBuf.slice(m[0].length);
          if (/^\s*$/.test(this.inBuf)) this.inBuf = null;
          return m[1];
        }
        this.inBuf = null;
      }
      if (this.inputLines) {
        if (this.inPos >= this.inputLines.length) {
          this.fail(`Le programme veut lire « ${desc} », mais il n’y a plus de données à lire.`, 'Ton algorithme lit-il plus de valeurs que l’énoncé n’en donne ? Vérifie le nombre de Lire et les bornes de ta boucle.');
        }
        const l = this.inputLines[this.inPos++];
        if (kind === 'line') return l;
        this.inBuf = l;
        continue;
      }
      const l = yield { type: 'input', desc };
      if (l === null || l === undefined) { const st = new Error('stop'); st.stopped = true; throw st; }
      if (kind === 'line') return String(l);
      this.inBuf = String(l);
    }
  }

  parseInput(tok, t, desc) {
    if (t.k !== 'b') this.fail(`On ne peut pas lire « ${desc} » d’un seul coup.`, 'Lis les cases une par une dans une boucle : Pour i de 1 à n Faire Lire(T[i]) FinPour');
    switch (t.b) {
      case 'entier': {
        const s = tok.trim();
        const v = Number(s.replace(',', '.'));
        if (s === '' || !Number.isInteger(v)) this.fail(`Saisie invalide pour « ${desc} » : « ${tok} » n’est pas un nombre entier.`);
        return v;
      }
      case 'reel': {
        const s = tok.trim();
        const v = Number(s.replace(',', '.'));
        if (s === '' || Number.isNaN(v)) this.fail(`Saisie invalide pour « ${desc} » : « ${tok} » n’est pas un nombre.`);
        return v;
      }
      case 'chaine': return tok;
      case 'caractere': return tok;
      case 'booleen': {
        const s = norm(tok.trim());
        if (['vrai', 'v', '1', 'true', 'oui'].includes(s)) return true;
        if (['faux', 'f', '0', 'false', 'non'].includes(s)) return false;
        this.fail(`Saisie invalide pour « ${desc} » : « ${tok} » n’est pas Vrai ou Faux.`);
      }
    }
  }

  // ───────── Compilation en instructions ─────────
  // Chaque corps (algorithme principal, fonctions) devient une liste d'instructions simples.
  // La pile d'appels est gérée dans le tas : la récursivité n'est limitée que par maxDepth.

  cfail(line, msg, hint = '') {
    throw new AlgoError(msg, line, hint, 'execution');
  }

  compileAll() {
    const p = this.prog;
    if (p._code) { this.mainCode = p._code; return; }
    this.mainCode = this.compileBody(p, null);
    for (const f of p.funcs) f.code = this.compileBody(f, f);
    p._code = this.mainCode;
  }

  compileBody(scope, fn) {
    const ctx = { code: [], fn, tmp: 0, maxTmp: 0 };
    this.cStmts(scope.body, ctx);
    if (!fn) ctx.code.push({ op: 'halt', l: scope.endLine });
    else ctx.code.push({ op: fn.isProc ? 'retp' : 'endf', l: fn.endLine || fn.line });
    ctx.code.ntmp = ctx.maxTmp;
    return ctx.code;
  }

  cStmts(list, ctx) { for (const s of list) this.cStmt(s, ctx); }

  tmpSlot(ctx, n) {
    const t = ctx.tmp;
    ctx.tmp += n;
    if (ctx.tmp > ctx.maxTmp) ctx.maxTmp = ctx.tmp;
    return t;
  }

  cStmt(s, ctx) {
    const code = ctx.code;
    const E = (ins) => { code.push(ins); return code.length - 1; };
    const here = () => code.length;
    switch (s.type) {
      case 'Assign':
        E({ op: 'step', l: s.line });
        if (s.target.type === 'Var') { this.cExpr(s.expr, ctx); E({ op: 'setv', n: s.target, l: s.line }); }
        else { this.cLoc(s.target, ctx); this.cExpr(s.expr, ctx); E({ op: 'store', l: s.line }); }
        break;
      case 'Write':
        E({ op: 'step', l: s.line });
        for (const a of s.args) this.cExpr(a, ctx);
        E({ op: 'write', n: s.args.length, nl: s.nl, l: s.line });
        break;
      case 'Read':
        E({ op: 'step', l: s.line });
        E({ op: 'mark' });
        for (const t of s.targets) { this.cLoc(t, ctx); E({ op: 'read', l: s.line }); }
        break;
      case 'If': {
        E({ op: 'step', l: s.line });
        const ends = [];
        s.branches.forEach((b, k) => {
          if (k > 0) E({ op: 'step', l: b.line });
          this.cExpr(b.cond, ctx);
          const jf = E({ op: 'jf', w: k ? 'SinonSi' : 'Si', l: b.line });
          this.cStmts(b.body, ctx);
          ends.push(E({ op: 'jmp' }));
          code[jf].a = here();
        });
        if (s.elseBody) this.cStmts(s.elseBody, ctx);
        for (const j of ends) code[j].a = here();
        break;
      }
      case 'For': {
        E({ op: 'step', l: s.line });
        const t = this.tmpSlot(ctx, 2);
        const n = { key: s.key, name: s.name, line: s.line };
        this.cExpr(s.start, ctx);
        this.cExpr(s.end, ctx);
        if (s.step) this.cExpr(s.step, ctx); else E({ op: 'const', v: 1 });
        E({ op: 'forinit', n, t, l: s.line });
        const top = here();
        const test = E({ op: 'fortest', n, t, l: s.line });
        this.cStmts(s.body, ctx);
        E({ op: 'step', l: s.line });
        E({ op: 'forinc', n, t, l: s.line });
        E({ op: 'jmp', a: top });
        code[test].a = here();
        ctx.tmp -= 2;
        break;
      }
      case 'While': {
        E({ op: 'step', l: s.line });
        const top = here();
        this.cExpr(s.cond, ctx);
        const jf = E({ op: 'jf', w: 'TantQue', l: s.line });
        this.cStmts(s.body, ctx);
        E({ op: 'step', l: s.line });
        E({ op: 'jmp', a: top });
        code[jf].a = here();
        break;
      }
      case 'Repeat': {
        E({ op: 'step', l: s.line });
        const top = here();
        this.cStmts(s.body, ctx);
        E({ op: 'step', l: s.condLine });
        this.cExpr(s.cond, ctx);
        E({ op: 'jf', a: top, w: 'Jusqu’à', l: s.condLine });
        break;
      }
      case 'Switch': {
        E({ op: 'step', l: s.line });
        this.cExpr(s.expr, ctx);
        const t = this.tmpSlot(ctx, 1);
        E({ op: 'settmp', t });
        const ends = [];
        for (const cs of s.cases) {
          const hits = [];
          for (const lb of cs.labels) {
            E({ op: 'gettmp', t });
            if (lb.v) { this.cExpr(lb.v, ctx); E({ op: 'caseeq' }); }
            else { this.cExpr(lb.lo, ctx); this.cExpr(lb.hi, ctx); E({ op: 'caserange' }); }
            hits.push(E({ op: 'jt' }));
          }
          const skip = E({ op: 'jmp' });
          for (const h of hits) code[h].a = here();
          this.cStmts(cs.body, ctx);
          ends.push(E({ op: 'jmp' }));
          code[skip].a = here();
        }
        if (s.elseBody) this.cStmts(s.elseBody, ctx);
        for (const j of ends) code[j].a = here();
        ctx.tmp -= 1;
        break;
      }
      case 'Return': {
        const fn = ctx.fn;
        if (!fn) this.cfail(s.line, '« Retourner » ne s’utilise que dans une fonction.', 'Dans l’algorithme principal, affiche le résultat avec Écrire(...).');
        if (fn.isProc && s.expr) this.cfail(s.line, `« ${fn.name} » est une procédure : elle ne peut pas retourner de valeur.`, 'Transforme-la en Fonction, ou utilise un paramètre Var pour renvoyer le résultat.');
        if (!fn.isProc && !s.expr) this.cfail(s.line, `« Retourner » sans valeur dans la fonction ${fn.name}.`, 'Écris : Retourner résultat');
        E({ op: 'step', l: s.line });
        if (s.expr) this.cExpr(s.expr, ctx);
        E({ op: 'ret', l: s.line });
        break;
      }
      case 'CallStmt':
        E({ op: 'step', l: s.line });
        this.cCall(s, ctx, true);
        break;
    }
  }

  cExpr(e, ctx) {
    const code = ctx.code;
    const E = (ins) => { code.push(ins); return code.length - 1; };
    switch (e.type) {
      case 'Num': case 'Str': case 'Bool': E({ op: 'const', v: e.v }); break;
      case 'Paren': this.cExpr(e.e, ctx); break;
      case 'Var': E({ op: 'load', n: e, l: e.line }); break;
      case 'Bin':
        if (e.op === 'et' || e.op === 'ou') {
          const w = e.op === 'et' ? 'ET' : 'OU';
          this.cExpr(e.l, ctx);
          E({ op: 'bool', w, l: e.line });
          const j = E({ op: e.op === 'et' ? 'jfp' : 'jtp' });
          this.cExpr(e.r, ctx);
          E({ op: 'bool', w, l: e.line });
          code[j].a = code.length;
        } else {
          this.cExpr(e.l, ctx);
          this.cExpr(e.r, ctx);
          E({ op: 'bin', o: e.op, l: e.line });
        }
        break;
      case 'Un': this.cExpr(e.e, ctx); E({ op: 'un', o: e.op, l: e.line }); break;
      case 'Index':
        this.cExpr(e.base, ctx);
        for (const x of e.idx) this.cExpr(x, ctx);
        E({ op: 'idx', k: e.idx.length, n: e, l: e.line });
        break;
      case 'Field': this.cExpr(e.base, ctx); E({ op: 'fld', n: e, l: e.line }); break;
      case 'Call': this.cCall(e, ctx, false); break;
    }
  }

  cLoc(e, ctx) {
    const code = ctx.code;
    switch (e.type) {
      case 'Var': code.push({ op: 'lvar', n: e, l: e.line }); break;
      case 'Index':
        this.cLoc(e.base, ctx);
        for (const x of e.idx) this.cExpr(x, ctx);
        code.push({ op: 'lidx', k: e.idx.length, n: e, l: e.line });
        break;
      case 'Field': this.cLoc(e.base, ctx); code.push({ op: 'lfld', n: e, l: e.line }); break;
      default: this.cfail(e.line, 'Ici, il faut une variable (ou une case de tableau), pas une valeur calculée.');
    }
  }

  isArrayTypeNode(tn) {
    if (tn.kind === 'array') return true;
    if (tn.kind === 'named') { const td = this.types.get(tn.key); return !!(td && this.isArrayTypeNode(td.def)); }
    return false;
  }

  cCall(e, ctx, isStmt) {
    const code = ctx.code;
    const fn = this.funcs.get(e.key);
    if (fn) {
      const what = fn.isProc ? 'La procédure' : 'La fonction';
      if (isStmt && !fn.isProc) this.cfail(e.line, `« ${fn.name} » est une fonction : son résultat doit être utilisé.`, `Exemple : x ← ${fn.name}(…) ou Écrire(${fn.name}(…))`);
      if (!isStmt && fn.isProc) this.cfail(e.line, `« ${fn.name} » est une procédure : elle ne renvoie pas de valeur, on ne peut pas l’utiliser dans un calcul.`, 'Appelle-la seule sur sa ligne, ou transforme-la en Fonction.');
      if (e.args.length !== fn.params.length) {
        this.cfail(e.line, `${what} ${fn.name} attend ${fn.params.length} paramètre(s), mais en reçoit ${e.args.length}.`,
          `Forme attendue : ${fn.name}(${fn.params.map((p) => p.name).join(', ')})`);
      }
      const modes = fn.params.map((p, i) => {
        const ae = e.args[i];
        const lv = ae.type === 'Var' || ae.type === 'Index' || ae.type === 'Field';
        if (p.ref && !lv) this.cfail(e.line, `Le paramètre « ${p.name} » de ${fn.name} est un paramètre Var : il faut lui passer une variable, pas une valeur calculée.`);
        if ((p.ref || this.isArrayTypeNode(p.type)) && lv) { this.cLoc(ae, ctx); return 'loc'; }
        this.cExpr(ae, ctx);
        return 'val';
      });
      code.push({ op: 'call', f: fn, modes, stmt: isStmt, l: e.line });
      return;
    }
    if (isBuiltin(e.key)) {
      if (isStmt) this.cfail(e.line, `« ${e.name} » renvoie une valeur : utilise-la dans un calcul, par exemple x ← ${e.name}(…) ou Écrire(${e.name}(…)).`);
      for (const a of e.args) this.cExpr(a, ctx);
      code.push({ op: 'callb', n: e, k: e.args.length, l: e.line });
      return;
    }
    const known = [...this.funcs.values()].map((f) => f.name).concat(isStmt ? [] : Object.values(B).map((b) => b.label));
    const near = known.filter((n) => levenshtein(norm(n), norm(e.key)) <= 2);
    if (isStmt) this.cfail(e.line, `« ${e.name} » n’est ni une procédure ni une instruction connue.`, near.length ? `Voulais-tu écrire « ${near[0]} » ?` : 'Pour une affectation, écris : variable ← valeur');
    this.cfail(e.line, `La fonction « ${e.name} » n’existe pas.`, near.length ? `Voulais-tu écrire « ${near[0]} » ?` : 'Vérifie son nom, ou écris-la avec Fonction … FinFonction.');
  }

  loopErr() {
    return new AlgoError(`Le programme a dépassé ${this.stepLimit.toLocaleString('fr-FR')} étapes : boucle infinie probable, ou méthode trop lente.`, this.line,
      'Vérifie que la condition de chaque boucle finit par devenir fausse (la variable testée change-t-elle dans la boucle ?). Si ton algorithme est juste mais lent, cherche une méthode plus efficace.', 'execution');
  }

  condErr(v, what) {
    this.fail(`La condition du ${what} doit valoir Vrai ou Faux, mais elle vaut ${typeName(v)}.`, 'As-tu oublié une comparaison ? Exemple : Si x = 0 Alors');
  }

  bindCall(fn, args, modes) {
    const nf = new Frame(fn.name, this.G, fn);
    for (let i = 0; i < fn.params.length; i++) {
      const p = fn.params[i];
      const pt = this.resolveType(p.type, nf, p.name);
      const a = args[i];
      if (modes[i] === 'loc') {
        const lt = this.locType(a);
        if (!sameKind(pt, lt)) this.fail(`Le paramètre « ${p.name} » de ${fn.name} est de type ${typeLabel(pt)}, mais « ${a.desc} » est de type ${typeLabel(lt)}.`);
        if (pt.k === 'a' && this.locGet(a) === undefined) this.fail(`Le tableau « ${a.desc} » n’existe pas encore.`);
        nf.vars.set(p.key, { name: p.name, type: pt, ref: a });
      } else if (pt.k === 'a') {
        if (!(a instanceof ArrayVal)) this.fail(`Le paramètre « ${p.name} » de ${fn.name} attend un tableau, pas ${typeName(a)}.`);
        nf.vars.set(p.key, { name: p.name, type: pt.dims ? pt : { k: 'a', dims: a.dims, elem: a.elem }, v: a });
      } else {
        nf.vars.set(p.key, { name: p.name, type: pt, v: this.coerce(pt, a, `${p.name} (paramètre de ${fn.name})`) });
      }
    }
    this.declare(fn, nf);
    let retCell = null;
    if (!fn.isProc && !nf.vars.has(fn.key)) {
      retCell = { name: fn.name, type: this.resolveType(fn.ret, nf, fn.name), v: undefined, isRet: true };
      nf.vars.set(fn.key, retCell);
    }
    return { nf, retCell };
  }

  *run() {
    this.compileAll();
    this.G = new Frame('global', null);
    this.main = new Frame(this.prog.name || 'Algorithme', this.G);
    this.declare(this.prog, this.main, this.G);
    let code = this.mainCode;
    let pc = 0;
    let fr = this.main;
    fr.tmp = new Array(code.ntmp);
    this.curFrame = fr;
    const st = [];
    for (;;) {
      const ins = code[pc++];
      if (ins.l) this.line = ins.l;
      switch (ins.op) {
        case 'step':
          if (++this.steps > this.stepLimit) throw this.loopErr();
          if (this.stepMode) { this.curFrame = fr; STEP.line = ins.l; yield STEP; }
          else if (this.breakpoints && this.breakpoints.has(ins.l)) { this.curFrame = fr; STEP.line = ins.l; STEP.bp = true; yield STEP; STEP.bp = false; }
          else if ((this.steps & 4095) === 0) yield TICK;
          break;
        case 'const': st.push(ins.v); break;
        case 'load': st.push(this.cellVal(this.cell(ins.n.key, fr, ins.n), ins.n.name)); break;
        case 'bin': { const b = st.pop(); st[st.length - 1] = this.bin(ins.o, st[st.length - 1], b); break; }
        case 'un': st[st.length - 1] = this.un(ins.o, st[st.length - 1]); break;
        case 'bool': this.bool(st[st.length - 1], ins.w); break;
        case 'jfp': if (st[st.length - 1] === false) pc = ins.a; else st.pop(); break;
        case 'jtp': if (st[st.length - 1] === true) pc = ins.a; else st.pop(); break;
        case 'jf': { const v = st.pop(); if (typeof v !== 'boolean') this.condErr(v, ins.w); if (!v) pc = ins.a; break; }
        case 'jt': if (st.pop()) pc = ins.a; break;
        case 'jmp': pc = ins.a; break;
        case 'idx': {
          if (ins.k === 1) { const i = st.pop(); st[st.length - 1] = this.readIndex(st[st.length - 1], [i], ins.n); }
          else { const idx = st.splice(st.length - ins.k, ins.k); st[st.length - 1] = this.readIndex(st[st.length - 1], idx, ins.n); }
          break;
        }
        case 'fld': st[st.length - 1] = this.readField(st[st.length - 1], ins.n); break;
        case 'lvar': { const c = this.cell(ins.n.key, fr, ins.n); st.push({ k: 'cell', c, desc: c.name }); break; }
        case 'lidx': { const idx = st.splice(st.length - ins.k, ins.k); const base = st.pop(); st.push(this.indexLoc(base, idx, ins.n)); break; }
        case 'lfld': { const base = st.pop(); st.push(this.fieldLoc(base, ins.n)); break; }
        case 'store': { const v = st.pop(); this.locSet(st.pop(), v); break; }
        case 'setv': {
          const v = st.pop();
          const c = this.cell(ins.n.key, fr, ins.n);
          if (c.konst || c.ref || c.v instanceof LazyArr) this.locSet({ k: 'cell', c, desc: c.name }, v);
          else { c.v = this.coerce(c.type, v, c.name); if (this.traceOn) this.rec(c.name, v); }
          break;
        }
        case 'write': {
          let s = '';
          for (let k = st.length - ins.n; k < st.length; k++) s += fmt(st[k]);
          st.length -= ins.n;
          this.emit(s, ins.nl);
          break;
        }
        case 'mark': this.markPrompt(); break;
        case 'read': {
          const loc = st.pop();
          const t = this.locType(loc);
          if (!t) this.fail(`On ne peut pas lire « ${loc.desc} ».`);
          const kind = t.k === 'b' && t.b === 'chaine' ? 'line' : 'token';
          this.curFrame = fr;
          let tok = yield* this.nextInput(kind, loc.desc);
          this.line = ins.l;
          if (t.k === 'b' && t.b === 'caractere' && tok.length > 1) { this.inBuf = tok.slice(1) + (this.inBuf ?? ''); tok = tok[0]; }
          this.locSet(loc, this.parseInput(tok, t, loc.desc));
          break;
        }
        case 'forinit': {
          const p = st.pop(), b = st.pop(), a = st.pop();
          const c = this.cell(ins.n.key, fr, ins.n);
          if (c.konst) this.fail(`« ${c.name} » est une constante : elle ne peut pas servir de compteur de boucle.`);
          const ct = this.cellType(c);
          if (ct.k !== 'b' || (ct.b !== 'entier' && ct.b !== 'reel')) this.fail(`Le compteur « ${c.name} » d’une boucle Pour doit être un nombre (entier).`);
          if (typeof a !== 'number' || typeof b !== 'number' || typeof p !== 'number') this.fail('Les bornes et le pas d’une boucle Pour doivent être des nombres.');
          if (p === 0) this.fail('Le pas d’une boucle Pour ne peut pas valoir 0 (la boucle ne finirait jamais).');
          fr.tmp[ins.t] = b;
          fr.tmp[ins.t + 1] = p;
          this.locSet({ k: 'cell', c, desc: c.name }, a);
          break;
        }
        case 'fortest': {
          const c = this.cell(ins.n.key, fr, ins.n);
          const i = this.cellVal(c);
          const b = fr.tmp[ins.t], p = fr.tmp[ins.t + 1];
          const eps = Number.isInteger(p) ? 0 : Math.abs(p) * 1e-9;
          if (p > 0 ? i > b + eps : i < b - eps) pc = ins.a;
          break;
        }
        case 'forinc': {
          const c = this.cell(ins.n.key, fr, ins.n);
          this.locSet({ k: 'cell', c, desc: c.name }, this.cellVal(c) + fr.tmp[ins.t + 1]);
          break;
        }
        case 'settmp': fr.tmp[ins.t] = st.pop(); break;
        case 'gettmp': st.push(fr.tmp[ins.t]); break;
        case 'caseeq': { const w = st.pop(); const v = st.pop(); st.push(typeof w === typeof v && w === v); break; }
        case 'caserange': { const hi = st.pop(), lo = st.pop(), v = st.pop(); st.push(typeof v === typeof lo && v >= lo && v <= hi); break; }
        case 'callb': { const args = st.splice(st.length - ins.k, ins.k); st.push(this.builtin(ins.n, args)); break; }
        case 'call': {
          const fn = ins.f;
          if (this.depth >= this.maxDepth) {
            this.fail(`Récursivité trop profonde : ${fn.name} s’appelle plus de ${this.maxDepth.toLocaleString('fr-FR')} fois en chaîne.`, 'Vérifie le cas d’arrêt : la fonction doit finir par ne plus s’appeler elle-même.');
          }
          const n = fn.params.length;
          const args = n ? st.splice(st.length - n, n) : [];
          const { nf, retCell } = this.bindCall(fn, args, ins.modes);
          this.stack.push({ fn, fr: nf, line: ins.l, code, pc, caller: fr, stmt: ins.stmt, retCell });
          this.depth++;
          code = fn.code;
          pc = 0;
          fr = nf;
          fr.tmp = code.ntmp ? new Array(code.ntmp) : null;
          this.curFrame = fr;
          break;
        }
        case 'ret': case 'retp': case 'endf': {
          const fn = fr.fn;
          let v;
          if (ins.op === 'ret' && !fn.isProc) v = st.pop();
          else if (ins.op === 'endf') {
            const top = this.stack[this.stack.length - 1];
            v = top.retCell ? top.retCell.v : undefined;
            if (v === undefined) this.fail(`La fonction ${fn.name} s’est terminée sans retourner de valeur.`, 'Ajoute « Retourner valeur » : tous les chemins de la fonction doivent passer par un « Retourner ».');
          }
          if (!fn.isProc) v = this.coerce(this.resolveType(fn.ret, fr, fn.name), v, `la valeur retournée par ${fn.name}`);
          const top = this.stack.pop();
          this.depth--;
          code = top.code;
          pc = top.pc;
          fr = top.caller;
          this.curFrame = fr;
          this.line = top.line;
          if (!top.stmt) st.push(v);
          break;
        }
        case 'halt':
          if (this.cur !== '') { this.lines.push({ t: this.cur, prompt: false }); this.cur = ''; }
          return this.lines;
        default:
          throw new AlgoError('Instruction interne inconnue : ' + ins.op, this.line, '', 'interne');
      }
    }
  }

  // ───────── Inspection (débogueur) ─────────
  display(v) {
    if (v instanceof LazyArr) return { kind: 'unset', text: 'taille pas encore connue' };
    if (v === undefined) return { kind: 'unset', text: '?' };
    if (v instanceof ArrayVal) {
      const max = 400;
      return { kind: 'array', dims: v.dims, cells: v.data.slice(0, max).map((x) => (x === undefined ? '?' : x instanceof ArrayVal || x instanceof RecVal ? fmt(x) : fmt(x))), more: v.data.length > max };
    }
    if (v instanceof RecVal) return { kind: 'record', fields: v.t.fields.map((f) => ({ name: f.name, text: v.f[f.key] === undefined ? '?' : fmt(v.f[f.key]) })) };
    return { kind: 'scalar', text: typeof v === 'string' && v.length !== 1 ? `"${v}"` : typeof v === 'string' ? `'${v}'` : fmt(v) };
  }

  frameVars(fr) {
    const out = [];
    for (const c of fr.vars.values()) {
      if (c.isRet && c.v === undefined) continue;
      let v, t;
      try { v = c.ref ? this.locGet(c.ref) : c.v; t = c.ref ? this.locType(c.ref) : c.type; } catch { v = undefined; }
      out.push({ name: c.name, type: c.v instanceof LazyArr ? 'tableau' : typeLabel(t), konst: !!c.konst, ref: c.ref ? c.ref.desc : null, val: this.display(v) });
    }
    return out;
  }

  snapshot() {
    const frames = [];
    if (this.main) frames.push({ name: this.prog.name || 'Algorithme', vars: this.frameVars(this.main) });
    for (const s of this.stack) frames.push({ name: s.fn.name, vars: this.frameVars(s.fr), call: s.line });
    return frames;
  }
}

function sameKind(a, b) {
  if (!a || !b) return false;
  if (a.k !== b.k) return false;
  if (a.k === 'b') return a.b === b.b || (a.b === 'reel' && b.b === 'entier') || (a.b === 'chaine' && b.b === 'caractere');
  if (a.k === 'a') return sameKind(a.elem, b.elem) && (!a.dims || !b.dims || a.dims.length === b.dims.length);
  if (a.k === 'r') return a.name === b.name;
  return false;
}

function exprName(e) {
  if (!e) return '?';
  if (e.type === 'Var') return e.name;
  if (e.type === 'Field') return `${exprName(e.base)}.${e.name}`;
  if (e.type === 'Index') return `${exprName(e.base)}[…]`;
  return 'expression';
}

// Exécution complète sans interface (tests, correcteur).
export function runProgram(src, opts = {}) {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let it;
  try {
    it = new Interpreter(src, { ...opts, stepMode: false });
    const g = it.run();
    let r = g.next();
    while (!r.done) r = g.next();
    return { ok: true, lines: it.lines, steps: it.steps, time: (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0, interp: it };
  } catch (e) {
    if (!(e instanceof AlgoError)) {
      if (e instanceof RangeError) e = new AlgoError('Récursivité trop profonde : la pile d’appels déborde.', it?.line || 0, 'Vérifie le cas d’arrêt de ta fonction récursive.', 'execution');
      else e = new AlgoError('Erreur interne : ' + (e.message || e), it?.line || 0, '', 'interne');
    }
    if (it && it.cur) it.lines.push({ t: it.cur, prompt: false });
    return { ok: false, error: e, lines: it ? it.lines : [], steps: it ? it.steps : 0 };
  }
}
