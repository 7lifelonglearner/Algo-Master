// Traduction automatique pseudo-code → Python 3 (lisible, pour faire le pont vers un vrai langage).
import { parse } from './parser.js';
import { bkey } from './interpreter.js';

const PY_RESERVED = new Set(['and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield', 'None', 'True', 'False', 'list', 'max', 'min', 'sum', 'len', 'str', 'int', 'float', 'input', 'print', 'range', 'type', 'round', 'abs', 'chr', 'ord', 'math', 'random', 'copy', 'id', 'map', 'set', 'dict', 'next', 'iter', 'bool', 'object', 'all', 'any', 'sorted', 'open', 'format']);

const PREC = { ou: 1, et: 2, non: 3, '=': 4, '<>': 4, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, div: 6, mod: 6, neg: 7, '^': 8 };
const PYOP = { ou: 'or', et: 'and', '=': '==', '<>': '!=', '<': '<', '>': '>', '<=': '<=', '>=': '>=', '+': '+', '-': '-', '*': '*', '/': '/', div: '//', mod: '%', '^': '**' };

class Py {
  constructor(prog) {
    this.p = prog;
    this.out = [];
    this.uses = new Set();
    this.funcs = new Map(prog.funcs.map((f) => [f.key, f]));
    this.typedefs = new Map(prog.types.map((t) => [t.key, t]));
    this.scope = null;
  }
  name(n) { return PY_RESERVED.has(n) ? n + '_' : n; }
  line(ind, s) { this.out.push('    '.repeat(ind) + s); }

  resolve(tn) {
    if (!tn) return null;
    if (tn.kind === 'named') { const td = this.typedefs.get(tn.key); return td ? this.resolve(td.def.kind === 'record' ? { ...td.def, name: td.name } : td.def) : tn; }
    return tn;
  }
  varType(key) {
    const s = this.scope;
    return (s && s.vars.get(key)) || this.globals.get(key) || null;
  }
  exprType(e) {
    switch (e.type) {
      case 'Str': return 'str';
      case 'Num': return 'num';
      case 'Bool': return 'bool';
      case 'Paren': return this.exprType(e.e);
      case 'Var': { const t = this.resolve(this.varType(e.key)); return t && t.kind === 'base' ? (t.base === 'chaine' || t.base === 'caractere' ? 'str' : t.base === 'booleen' ? 'bool' : 'num') : '?'; }
      case 'Index': {
        const bt = this.baseTypeOf(e.base);
        if (bt && bt.kind === 'base' && (bt.base === 'chaine')) return 'str';
        if (bt && bt.kind === 'array') { const el = this.resolve(bt.elem); if (el.kind === 'base') return el.base === 'chaine' || el.base === 'caractere' ? 'str' : el.base === 'booleen' ? 'bool' : 'num'; }
        return '?';
      }
      case 'Bin': if (['=', '<>', '<', '>', '<=', '>=', 'et', 'ou'].includes(e.op)) return 'bool'; if (e.op === '+' && (this.exprType(e.l) === 'str' || this.exprType(e.r) === 'str')) return 'str'; return 'num';
      case 'Un': return e.op === 'non' ? 'bool' : 'num';
      case 'Call': {
        const k = bkey(e.key);
        if (['majuscule', 'minuscule', 'souschaine', 'extraire', 'car', 'chr', 'verschaine', 'concat', 'gauche', 'droite'].includes(k)) return 'str';
        const f = this.funcs.get(e.key);
        if (f && f.ret) { const t = this.resolve(f.ret); if (t.kind === 'base') return t.base === 'chaine' || t.base === 'caractere' ? 'str' : t.base === 'booleen' ? 'bool' : 'num'; }
        return 'num';
      }
    }
    return '?';
  }
  baseTypeOf(e) {
    if (e.type === 'Var') return this.resolve(this.varType(e.key));
    if (e.type === 'Field') {
      const bt = this.baseTypeOf(e.base);
      if (bt && bt.kind === 'record') { const f = bt.fields.find((x) => x.key === e.key); return f ? this.resolve(f.type) : null; }
    }
    if (e.type === 'Index') {
      const bt = this.baseTypeOf(e.base);
      if (bt && bt.kind === 'array') return this.resolve(bt.elem);
    }
    return null;
  }

  init(tn) {
    const t = this.resolve(tn);
    if (!t) return 'None';
    if (t.kind === 'base') return { entier: '0', reel: '0.0', chaine: '""', caractere: '""', booleen: 'False' }[t.base];
    if (t.kind === 'record') return `${this.name(t.name)}()`;
    if (t.kind === 'array') {
      if (!t.dims) return '[]';
      const lazy = t.dims.some((d) => this.usesVariable(d.hi) || this.usesVariable(d.lo));
      if (lazy) return '{}  # taille connue plus tard : un dictionnaire accepte n’importe quel indice';
      const el = this.init(t.elem);
      const size = (d) => { const hi = this.ex(d.hi); return /^\d+$/.test(hi) ? String(Number(hi) + 1) : `${hi} + 1`; };
      if (t.dims.length === 1) {
        const rt = this.resolve(t.elem);
        return rt.kind === 'base' ? `[${el}] * (${size(t.dims[0])})` : `[${el} for _ in range(${size(t.dims[0])})]`;
      }
      let s = el;
      for (let k = t.dims.length - 1; k >= 0; k--) s = k === t.dims.length - 1 && this.resolve(t.elem).kind === 'base' ? `[${s}] * (${size(t.dims[k])})` : `[${s} for _ in range(${size(t.dims[k])})]`;
      return s;
    }
    return 'None';
  }
  usesVariable(e) {
    if (!e) return false;
    if (e.type === 'Var') return !this.consts.has(e.key);
    if (e.type === 'Bin') return this.usesVariable(e.l) || this.usesVariable(e.r);
    if (e.type === 'Paren' || e.type === 'Un') return this.usesVariable(e.e);
    return false;
  }

  ex(e, parent = 0, right = false) {
    switch (e.type) {
      case 'Num': return e.isReal && Number.isInteger(e.v) ? e.v.toFixed(1) : String(e.v);
      case 'Str': return JSON.stringify(e.v);
      case 'Bool': return e.v ? 'True' : 'False';
      case 'Paren': return this.ex(e.e, parent, right);
      case 'Var': {
        if (e.key === 'pi' && !this.varType('pi')) { this.uses.add('math'); return 'math.pi'; }
        if (e.key === 'infini') { this.uses.add('math'); return 'math.inf'; }
        if (this.retVar && e.key === this.retVar.key) return 'resultat';
        return this.name(e.name);
      }
      case 'Un': {
        if (e.op === 'non') return wrap(`not ${this.ex(e.e, PREC.non)}`, PREC.non, parent);
        return wrap(`-${this.ex(e.e, PREC.neg)}`, PREC.neg, parent);
      }
      case 'Bin': {
        const p = PREC[e.op];
        let l = this.ex(e.l, p, false);
        let r = this.ex(e.r, p, true);
        if (e.op === '+') {
          const tl = this.exprType(e.l), tr = this.exprType(e.r);
          if (tl === 'str' && tr !== 'str') r = `str(${this.ex(e.r)})`;
          if (tr === 'str' && tl !== 'str') l = `str(${this.ex(e.l)})`;
        }
        const s = `${l} ${PYOP[e.op]} ${r}`;
        const needs = p < parent || (p === parent && (right ? e.op !== '^' : e.op === '^')) || (p === 4 && parent === 4);
        return needs ? `(${s})` : s;
      }
      case 'Index': {
        const bt = this.baseTypeOf(e.base);
        const base = this.ex(e.base, 9);
        if (bt && bt.kind === 'base' && bt.base === 'chaine') return `${base}[${this.ex(e.idx[0])} - 1]`;
        if (bt && bt.kind === 'array' && bt.dims && bt.dims.some((d) => this.usesVariable(d.hi))) return `${base}[${e.idx.map((x) => this.ex(x)).join(', ')}]`;
        return base + e.idx.map((x) => `[${this.ex(x)}]`).join('');
      }
      case 'Field': return `${this.ex(e.base, 9)}.${this.name(e.name)}`;
      case 'Call': return this.call(e, parent);
    }
    return '?';
  }

  call(e, parent) {
    const a = e.args.map((x) => this.ex(x));
    if (this.funcs.has(e.key)) return `${this.name(this.funcs.get(e.key).name)}(${a.join(', ')})`;
    const m = (s) => { this.uses.add('math'); return s; };
    const r = (s) => { this.uses.add('random'); return s; };
    switch (bkey(e.key)) {
      case 'abs': case 'valeurabsolue': return `abs(${a[0]})`;
      case 'racine': case 'racinecarree': case 'rac': case 'sqrt': return m(`math.sqrt(${a[0]})`);
      case 'carre': return `${this.ex(e.args[0], 9)} ** 2`;
      case 'ent': case 'partieentiere': case 'plancher': case 'floor': return m(`math.floor(${a[0]})`);
      case 'tronquer': case 'tronque': case 'trunc': return m(`math.trunc(${a[0]})`);
      case 'plafond': case 'ceil': return m(`math.ceil(${a[0]})`);
      case 'arrondi': case 'arrondir': case 'round': this.uses.add('arrondi'); return `arrondi(${a.join(', ')})`;
      case 'max': case 'maximum': return `max(${a.join(', ')})`;
      case 'min': case 'minimum': return `min(${a.join(', ')})`;
      case 'puissance': case 'pow': return wrap(`${this.ex(e.args[0], 9)} ** ${this.ex(e.args[1], 9)}`, 8, parent);
      case 'exp': return m(`math.exp(${a[0]})`);
      case 'ln': return m(`math.log(${a[0]})`);
      case 'log': case 'log10': return m(`math.log10(${a[0]})`);
      case 'sin': case 'cos': case 'tan': return m(`math.${bkey(e.key)}(${a[0]})`);
      case 'arctan': case 'atan': return m(`math.atan(${a[0]})`);
      case 'arcsin': case 'asin': return m(`math.asin(${a[0]})`);
      case 'arccos': case 'acos': return m(`math.acos(${a[0]})`);
      case 'pi': return m('math.pi');
      case 'alea': case 'aleatoire': case 'random':
        if (a.length === 0) return r('random.random()');
        if (a.length === 1) return r(`random.randrange(${a[0]})`);
        return r(`random.randint(${a[0]}, ${a[1]})`);
      case 'hasard': return r(`random.randint(1, ${a[0]})`);
      case 'longueur': case 'long': case 'len': return `len(${a[0]})`;
      case 'taille': return a.length > 1 && a[1] === '2' ? `len(${a[0]}[1]) - 1` : `len(${a[0]}) - 1`;
      case 'souschaine': case 'extraire': case 'copie': case 'sous': return `${this.ex(e.args[0], 9)}[${a[1]} - 1:${a[1]} - 1 + ${a[2]}]`;
      case 'gauche': return `${this.ex(e.args[0], 9)}[:${a[1]}]`;
      case 'droite': return `${this.ex(e.args[0], 9)}[-${this.ex(e.args[1], 9)}:]`;
      case 'majuscule': case 'majuscules': case 'maj': return `${this.ex(e.args[0], 9)}.upper()`;
      case 'minuscule': case 'minuscules': return `${this.ex(e.args[0], 9)}.lower()`;
      case 'position': return wrap(`${this.ex(e.args[0], 9)}.find(${a[1]}) + 1`, 5, parent);
      case 'pos': return wrap(`${this.ex(e.args[1], 9)}.find(${a[0]}) + 1`, 5, parent);
      case 'car': case 'chr': case 'caractereducode': return `chr(${a[0]})`;
      case 'code': case 'ord': case 'asc': case 'codeascii': return `ord(${a[0]})`;
      case 'versentier': case 'conventier': case 'chaineversentier': case 'valentier': return `int(${a[0]})`;
      case 'versreel': case 'convreel': case 'chaineversreel': case 'valreel': case 'val': return `float(${a[0]})`;
      case 'verschaine': case 'convchaine': case 'enchaine': return `str(${a[0]})`;
      case 'estchiffre': return `${this.ex(e.args[0], 9)}.isdigit()`;
      case 'estlettre': return `${this.ex(e.args[0], 9)}.isalpha()`;
      case 'concat': case 'concatener': return a.map((x) => `str(${x})`).join(' + ');
    }
    return `${this.name(e.name)}(${a.join(', ')})`;
  }

  readConv(tn, inner = 'input()') {
    const t = this.resolve(tn);
    if (!t || t.kind !== 'base') return inner;
    return { entier: `int(${inner})`, reel: `float(${inner}.replace(",", "."))`, chaine: inner, caractere: `${inner}[0]`, booleen: `${inner}.strip().lower() in ("vrai", "1", "oui")` }[t.base];
  }

  lv(e) {
    if (e.type === 'Var' && this.retVar && e.key === this.retVar.key) return 'resultat';
    return this.ex(e);
  }

  assign(ind, target, valueStr) {
    if (target.type === 'Index') {
      const bt = this.baseTypeOf(target.base);
      if (bt && bt.kind === 'base' && bt.base === 'chaine') {
        const b = this.ex(target.base), i = this.ex(target.idx[0]);
        this.line(ind, `${b} = ${b}[:${i} - 1] + ${valueStr} + ${b}[${i}:]`);
        return;
      }
    }
    this.line(ind, `${this.lv(target)} = ${valueStr}`);
  }

  stmts(list, ind) {
    if (!list.length) { this.line(ind, 'pass'); return; }
    for (const s of list) this.stmt(s, ind);
  }

  refParams(fn) { return fn.params.filter((p) => p.ref && this.resolve(p.type).kind === 'base'); }

  stmt(s, ind) {
    switch (s.type) {
      case 'Assign': {
        let v = this.ex(s.expr);
        const tt = this.baseTypeOf(s.target);
        if (tt && tt.kind === 'record' && (s.expr.type === 'Var' || s.expr.type === 'Index' || s.expr.type === 'Field')) { this.uses.add('copy'); v = `copy.deepcopy(${v})`; }
        this.assign(ind, s.target, v);
        break;
      }
      case 'Write': {
        const args = s.args.map((a) => this.ex(a));
        const opts = [];
        if (args.length > 1) opts.push('sep=""');
        if (!s.nl) opts.push('end=""');
        this.line(ind, `print(${[...args, ...opts].join(', ')})`);
        break;
      }
      case 'Read':
        for (const t of s.targets) this.assign(ind, t, this.readConv(this.baseTypeOf(t)));
        break;
      case 'If':
        s.branches.forEach((b, k) => {
          this.line(ind, `${k ? 'elif' : 'if'} ${this.ex(b.cond)}:`);
          this.stmts(b.body, ind + 1);
        });
        if (s.elseBody) { this.line(ind, 'else:'); this.stmts(s.elseBody, ind + 1); }
        break;
      case 'For': {
        const v = this.name(s.name);
        const vt = this.resolve(this.varType(s.key));
        const realStep = s.step && s.step.type === 'Num' && !Number.isInteger(s.step.v);
        if ((vt && vt.base === 'reel') || realStep) {
          const step = s.step ? this.ex(s.step) : '1';
          const neg = s.step && s.step.type === 'Un';
          this.line(ind, `${v} = ${this.ex(s.start)}`);
          this.line(ind, `while ${v} ${neg ? '>=' : '<='} ${this.ex(s.end)} ${neg ? '-' : '+'} 1e-9:`);
          this.stmts(s.body, ind + 1);
          this.line(ind + 1, `${v} += ${step}`);
          break;
        }
        const a = this.ex(s.start);
        const endPlus = (e, d) => {
          if (e.type === 'Num') return String(e.v + d);
          if (e.type === 'Bin' && e.op === '-' && e.r.type === 'Num' && e.r.v === d) return this.ex(e.l, 5);
          return `${this.ex(e, 5)} ${d > 0 ? '+' : '-'} ${Math.abs(d)}`;
        };
        if (!s.step) this.line(ind, `for ${v} in range(${a}, ${endPlus(s.end, 1)}):`);
        else if (s.step.type === 'Num') this.line(ind, `for ${v} in range(${a}, ${endPlus(s.end, 1)}, ${this.ex(s.step)}):`);
        else if (s.step.type === 'Un' && s.step.e.type === 'Num') this.line(ind, `for ${v} in range(${a}, ${endPlus(s.end, -1)}, ${this.ex(s.step)}):`);
        else this.line(ind, `for ${v} in range(${a}, ${this.ex(s.end, 5)} + (1 if ${this.ex(s.step)} > 0 else -1), ${this.ex(s.step)}):`);
        this.stmts(s.body, ind + 1);
        break;
      }
      case 'While':
        this.line(ind, `while ${this.ex(s.cond)}:`);
        this.stmts(s.body, ind + 1);
        break;
      case 'Repeat':
        this.line(ind, 'while True:');
        this.stmts(s.body, ind + 1);
        this.line(ind + 1, `if ${this.ex(s.cond)}:`);
        this.line(ind + 2, 'break');
        break;
      case 'Switch': {
        let v = this.ex(s.expr);
        if (s.expr.type !== 'Var') { this.line(ind, `choix = ${v}`); v = 'choix'; }
        s.cases.forEach((c, k) => {
          const conds = c.labels.map((lb) => (lb.v ? `${v} == ${this.ex(lb.v)}` : `${this.ex(lb.lo)} <= ${v} <= ${this.ex(lb.hi)}`));
          this.line(ind, `${k ? 'elif' : 'if'} ${conds.join(' or ')}:`);
          this.stmts(c.body, ind + 1);
        });
        if (s.elseBody) { this.line(ind, s.cases.length ? 'else:' : 'if True:'); this.stmts(s.elseBody, ind + 1); }
        break;
      }
      case 'Return': {
        const fn = this.curFn;
        if (fn && fn.isProc) {
          const refs = this.refParams(fn);
          this.line(ind, refs.length ? `return ${refs.map((p) => this.name(p.name)).join(', ')}` : 'return');
        } else this.line(ind, `return ${this.ex(s.expr)}`);
        break;
      }
      case 'CallStmt': {
        const fn = this.funcs.get(s.key);
        const call = `${this.name(fn ? fn.name : s.name)}(${s.args.map((a) => this.ex(a)).join(', ')})`;
        if (fn) {
          const idx = fn.params.map((p, i) => (p.ref && this.resolve(p.type).kind === 'base' ? i : -1)).filter((i) => i >= 0);
          if (idx.length) { this.line(ind, `${idx.map((i) => this.lv(s.args[i])).join(', ')} = ${call}`); break; }
        }
        this.line(ind, call);
        break;
      }
    }
  }

  assignsName(list, key) {
    const scan = (l) => l.some((s) => {
      if (s.type === 'Assign' && s.target.type === 'Var' && s.target.key === key) return true;
      if (s.type === 'If') return s.branches.some((b) => scan(b.body)) || (s.elseBody && scan(s.elseBody));
      if (s.type === 'For' || s.type === 'While' || s.type === 'Repeat') return scan(s.body);
      if (s.type === 'Switch') return s.cases.some((c) => scan(c.body)) || (s.elseBody && scan(s.elseBody));
      return false;
    });
    return scan(list);
  }

  program() {
    const p = this.p;
    this.consts = new Map(p.consts.map((c) => [c.key, c]));
    this.globals = new Map();
    for (const c of p.consts) this.globals.set(c.key, c.type || { kind: 'base', base: c.expr.type === 'Str' ? 'chaine' : c.expr.type === 'Bool' ? 'booleen' : c.expr.type === 'Num' && !Number.isInteger(c.expr.v) ? 'reel' : 'entier' });
    const body = [];
    this.out = body;
    for (const t of p.types) {
      if (t.def.kind !== 'record') continue;
      this.line(0, `class ${this.name(t.name)}:`);
      this.line(1, 'def __init__(self):');
      for (const f of t.def.fields) this.line(2, `self.${this.name(f.name)} = ${this.init(f.type)}`);
      this.line(0, '');
    }
    for (const c of p.consts) this.line(0, `${this.name(c.name)} = ${this.ex(c.expr)}`);
    if (p.consts.length) this.line(0, '');
    for (const fn of p.funcs) {
      this.curFn = fn;
      this.scope = { vars: new Map() };
      for (const prm of fn.params) this.scope.vars.set(prm.key, prm.type);
      for (const v of fn.vars) this.scope.vars.set(v.key, v.type);
      this.retVar = !fn.isProc && this.assignsName(fn.body, fn.key) ? fn : null;
      this.line(0, `def ${this.name(fn.name)}(${fn.params.map((x) => this.name(x.name)).join(', ')}):`);
      for (const prm of fn.params) {
        if (!prm.ref && this.resolve(prm.type).kind === 'record') { this.uses.add('copy'); this.line(1, `${this.name(prm.name)} = copy.deepcopy(${this.name(prm.name)})`); }
      }
      for (const c of fn.consts) this.line(1, `${this.name(c.name)} = ${this.ex(c.expr)}`);
      for (const v of fn.vars) this.line(1, `${this.name(v.name)} = ${this.init(v.type)}`);
      if (this.retVar) this.line(1, 'resultat = None');
      this.stmts(fn.body, 1);
      if (this.retVar) this.line(1, 'return resultat');
      if (fn.isProc) { const refs = this.refParams(fn); if (refs.length) this.line(1, `return ${refs.map((x) => this.name(x.name)).join(', ')}`); }
      this.line(0, '');
      this.line(0, '');
    }
    this.curFn = null;
    this.retVar = null;
    this.scope = { vars: new Map(p.vars.map((v) => [v.key, v.type])) };
    this.line(0, `# Algorithme ${p.name || ''}`.trimEnd());
    for (const v of p.vars) this.line(0, `${this.name(v.name)} = ${this.init(v.type)}`);
    this.stmts(p.body, 0);
    const head = [`# Traduction automatique en Python 3${p.name ? ` de l’algorithme « ${p.name} »` : ''}.`,
      '# Les tableaux gardent leurs indices d’origine : la case 0 n’est pas utilisée.'];
    if (this.uses.has('math')) head.push('import math');
    if (this.uses.has('random')) head.push('import random');
    if (this.uses.has('copy')) head.push('import copy');
    if (this.uses.has('arrondi')) {
      head.push('', '', 'def arrondi(x, n=0):', '    """Arrondi « à la française » : 2.5 donne 3."""', '    p = 10 ** n', '    return (int(abs(x) * p + 0.5) / p) * (1 if x >= 0 else -1)');
    }
    head.push('', '');
    return head.join('\n') + body.join('\n').replace(/\n{3,}$/, '\n') + '\n';
  }
}

function wrap(s, p, parent) { return p < parent ? `(${s})` : s; }

export function toPython(src) {
  return new Py(typeof src === 'string' ? parse(src) : src).program();
}
