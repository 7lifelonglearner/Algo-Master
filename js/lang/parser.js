// Algo Master — analyseur du pseudo-code français.
// Tolérant : casse et accents ignorés pour les mots-clés, plusieurs écritures acceptées
// (FinSi / Fin Si / Fin_Si, ← / <- / :=, Tant que / TantQue, jusqu'à…).

export class AlgoError extends Error {
  constructor(message, line = 0, hint = '', kind = 'syntaxe') {
    super(message);
    this.name = 'AlgoError';
    this.line = line;
    this.hint = hint;
    this.kind = kind;
  }
}

export const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const keyOf = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const KEYWORDS = new Set([
  'algorithme', 'programme', 'constante', 'constantes', 'const', 'variable', 'variables', 'var',
  'type', 'types', 'debut', 'fin', 'si', 'alors', 'sinon', 'sinonsi', 'finsi', 'pour', 'faire',
  'finpour', 'tantque', 'fintantque', 'repeter', 'jusqua', 'selon', 'finselon', 'fonction',
  'finfonction', 'procedure', 'finprocedure', 'retourner', 'renvoyer', 'lire', 'saisir', 'ecrire',
  'afficher', 'ecriresansretour', 'tableau', 'enregistrement', 'finenregistrement', 'structure',
  'finstructure', 'et', 'ou', 'non', 'div', 'mod', 'vrai', 'faux', 'entier', 'reel', 'chaine',
  'caractere', 'booleen',
]);

const ALIASES = {
  entiers: 'entier', reels: 'reel', chaines: 'chaine', caracteres: 'caractere', booleens: 'booleen',
  logique: 'booleen', logiques: 'booleen', retourne: 'retourner', renvoie: 'renvoyer',
  repete: 'repeter', finalgorithme: 'fin', finprogramme: 'fin', afficherligne: 'afficher',
  ecrireligne: 'ecrire', affichersansretour: 'ecriresansretour', debuter: 'debut',
};

const FIN_COMBO = {
  si: 'finsi', pour: 'finpour', tantque: 'fintantque', selon: 'finselon', fonction: 'finfonction',
  procedure: 'finprocedure', enregistrement: 'finenregistrement', structure: 'finstructure',
  algorithme: 'fin', programme: 'fin',
};

const OP_MAP = {
  '←': '<-', ':=': '<-', '≤': '<=', '≥': '>=', '≠': '<>', '!=': '<>', '==': '=', '×': '*',
  '÷': '/', '−': '-', '–': '-', '**': '^',
};

const RE_SPACE = /[ \t\r   ]+/y;
const RE_NUM = /\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const RE_ID = /[\p{L}_][\p{L}\p{N}_]*/uy;
const RE_OP = /<-|:=|<=|>=|<>|!=|==|\.\.|\*\*|[←≤≥≠×÷−–+\-*/^=<>()[\],:;.&%]/y;

const STR_DELIMS = { '"': '"', '“': '”', '”': '”', '«': '»', "'": "'", '‘': '’', '’': '’' };

export function lex(src) {
  const raw = [];
  let i = 0;
  let line = 1;
  const n = src.length;
  const sticky = (re) => {
    re.lastIndex = i;
    const m = re.exec(src);
    return m ? m[0] : null;
  };
  while (i < n) {
    const ch = src[i];
    if (ch === '\n') { line++; i++; continue; }
    let m = sticky(RE_SPACE);
    if (m) { i += m.length; continue; }
    if (ch === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') i++;
      continue;
    }
    if ((ch === '/' && src[i + 1] === '*') || ch === '{') {
      const close = ch === '{' ? '}' : '*/';
      const startLine = line;
      i += ch === '{' ? 1 : 2;
      while (i < n && src.substr(i, close.length) !== close) {
        if (src[i] === '\n') line++;
        i++;
      }
      if (i >= n) throw new AlgoError(`Commentaire non fermé (ouvert ligne ${startLine}).`, startLine, `Ferme-le avec « ${close} ».`);
      i += close.length;
      continue;
    }
    if (ch >= '0' && ch <= '9') {
      m = sticky(RE_NUM);
      raw.push({ t: 'num', v: Number(m), raw: m, line });
      i += m.length;
      continue;
    }
    if (STR_DELIMS[ch]) {
      // Apostrophe d'élision collée à un mot (d'entiers, jusqu'à) : gérée avec les identifiants.
      const close = STR_DELIMS[ch];
      let j = i + 1;
      let s = '';
      for (;;) {
        if (j >= n || src[j] === '\n') {
          throw new AlgoError('Texte non fermé : il manque le guillemet de fin.', line, `Ferme le texte avec ${close}. Exemple : Écrire("Bonjour")`);
        }
        const c = src[j];
        if (c === close || (close === '"' && c === '”') || (close === '”' && c === '"')) {
          if (close === '"' && src[j + 1] === '"') { s += '"'; j += 2; continue; }
          break;
        }
        s += c;
        j++;
      }
      raw.push({ t: 'str', v: s, raw: src.slice(i, j + 1), line, quote: ch });
      i = j + 1;
      continue;
    }
    m = sticky(RE_ID);
    if (m) {
      let v = norm(m);
      i += m.length;
      const ap = src[i];
      if ((ap === "'" || ap === '’') && (v === 'd' || v === 'jusqu' || v === 'qu' || v === 'l')) {
        i++;
        if (v === 'd') { raw.push({ t: 'id', v: 'de', k: 'de', raw: m + ap, line }); continue; }
        if (v === 'jusqu') {
          RE_ID.lastIndex = i;
          const m2 = RE_ID.exec(src);
          if (m2 && norm(m2[0]) === 'a') i += m2[0].length;
          raw.push({ t: 'id', v: 'jusqua', k: 'jusqua', raw: 'jusqu’à', line });
          continue;
        }
        continue;
      }
      raw.push({ t: 'id', v, k: keyOf(m), raw: m, line });
      continue;
    }
    m = sticky(RE_OP);
    if (m) {
      i += m.length;
      if (m === '%') { raw.push({ t: 'id', v: 'mod', raw: m, line }); continue; }
      raw.push({ t: 'op', v: OP_MAP[m] || m, raw: m, line });
      continue;
    }
    throw new AlgoError(`Caractère inattendu « ${ch} ».`, line, 'Vérifie la ligne : ce symbole ne fait pas partie du langage.');
  }
  return combine(raw, line);
}

function canon(v) {
  if (ALIASES[v]) return ALIASES[v];
  const u = v.replace(/_/g, '');
  if (ALIASES[u]) return ALIASES[u];
  if (u !== v && (KEYWORDS.has(u) || u === 'tantque')) return u;
  return v;
}

function combine(raw, lastLine) {
  const out = [];
  for (let k = 0; k < raw.length; k++) {
    const t = raw[k];
    if (t.t !== 'id') { out.push(t); continue; }
    let v = canon(t.v);
    let rawText = t.raw;
    const nx = raw[k + 1];
    const nx2 = raw[k + 2];
    const same = (x) => x && x.t === 'id' && x.line === t.line;
    if (v === 'fin' && same(nx)) {
      const nv = canon(nx.v);
      if (nv === 'tant' && same(nx2) && nx2.v === 'que') { v = 'fintantque'; rawText += ' ' + nx.raw + ' ' + nx2.raw; k += 2; }
      else if (FIN_COMBO[nv]) { v = FIN_COMBO[nv]; rawText += ' ' + nx.raw; k++; }
    } else if (v === 'tant' && same(nx) && nx.v === 'que') { v = 'tantque'; rawText += ' ' + nx.raw; k++; }
    else if (v === 'sinon' && same(nx) && nx.v === 'si') { v = 'sinonsi'; rawText += ' ' + nx.raw; k++; }
    else if (v === 'jusqu' && same(nx) && nx.v === 'a') { v = 'jusqua'; k++; }
    if (KEYWORDS.has(v)) out.push({ t: 'kw', v, raw: rawText, line: t.line });
    else out.push({ t: 'id', v, k: t.k, raw: rawText, line: t.line });
  }
  out.push({ t: 'eof', v: '', raw: '', line: lastLine });
  return out;
}

const CLOSER_NAMES = {
  finsi: 'FinSi', finpour: 'FinPour', fintantque: 'FinTantQue', jusqua: 'Jusqu’à', finselon: 'FinSelon',
  fin: 'Fin', finfonction: 'FinFonction', finprocedure: 'FinProcédure', finenregistrement: 'FinEnregistrement',
  finstructure: 'FinStructure', sinon: 'Sinon', sinonsi: 'SinonSi',
};

const closerOf = (terms) => CLOSER_NAMES[terms.find((t) => t.startsWith('fin') || t === 'jusqua') || terms[0]] || '';

const BIN_OPS = new Set(['+', '-', '*', '/', '^', '=', '<>', '<', '>', '<=', '>=', '&']);
const BIN_KWS = new Set(['et', 'ou', 'div', 'mod']);

class Parser {
  constructor(toks) {
    this.t = toks;
    this.i = 0;
  }
  get tok() { return this.t[this.i]; }
  peek(k = 1) { return this.t[Math.min(this.i + k, this.t.length - 1)]; }
  next() {
    const x = this.t[this.i];
    if (this.i < this.t.length - 1) this.i++;
    return x;
  }
  isKw(...ks) { const x = this.tok; return x.t === 'kw' && ks.includes(x.v); }
  isOp(...os) { const x = this.tok; return x.t === 'op' && os.includes(x.v); }
  isWord(...ws) { const x = this.tok; return x.t === 'id' && ws.includes(x.v); }
  eatKw(...k) { return this.isKw(...k) ? this.next() : null; }
  eatOp(o) { return this.isOp(o) ? this.next() : null; }
  eatWord(...w) { return this.isWord(...w) ? this.next() : null; }
  desc(x = this.tok) { return x.t === 'eof' ? 'la fin du texte' : `« ${x.raw} »`; }
  err(msg, hint = '', line) { throw new AlgoError(msg, line ?? this.tok.line, hint); }
  expectOp(o, ctx, hint = '') {
    if (this.eatOp(o)) return;
    this.err(`${ctx} : « ${o === '<-' ? '←' : o} » attendu, mais ${this.desc()} trouvé.`, hint);
  }
  ident(ctx) {
    const x = this.tok;
    if (x.t === 'id') { this.next(); return x; }
    if (x.t === 'kw') {
      this.err(`« ${x.raw} » est un mot réservé du langage : il ne peut pas servir de nom (${ctx}).`,
        'Choisis un autre nom, par exemple avec un chiffre ou un mot en plus (nb, total2…).');
    }
    this.err(`Nom attendu (${ctx}), mais ${this.desc()} trouvé.`);
  }
  canStartExpr() {
    const x = this.tok;
    return x.t === 'num' || x.t === 'str' || x.t === 'id' ||
      (x.t === 'kw' && ['vrai', 'faux', 'non'].includes(x.v)) ||
      (x.t === 'op' && ['(', '-', '+'].includes(x.v));
  }
  binaryAhead() {
    const x = this.tok;
    return (x.t === 'op' && BIN_OPS.has(x.v)) || (x.t === 'kw' && BIN_KWS.has(x.v)) || (x.t === 'id' && x.v === 'mod');
  }

  // ───────── Programme ─────────
  program() {
    const prog = { type: 'Program', name: '', types: [], consts: [], vars: [], funcs: [], body: [], line: 1, endLine: 1 };
    this.sections(prog, true);
    if (this.isKw('algorithme', 'programme')) {
      const a = this.next();
      const parts = [];
      while (this.tok.t !== 'eof' && this.tok.line === a.line) parts.push(this.next().raw);
      prog.name = parts.join(' ');
      this.sections(prog, true);
    }
    if (this.isKw('debut')) {
      const d = this.next();
      prog.line = d.line;
      prog.body = this.block(['fin'], 'le « Début » de l’algorithme', d.line);
      const f = this.next();
      prog.endLine = f.line;
      while (this.tok.t !== 'eof' && this.tok.line === f.line && !this.isKw('fonction', 'procedure')) this.next();
      this.sections(prog, true, true);
      if (this.tok.t !== 'eof') {
        this.err(`Du code se trouve après le « Fin » de l’algorithme : ${this.desc()}.`,
          'Le traitement doit être entre « Début » et « Fin ». Seules des fonctions ou procédures peuvent venir après.');
      }
      return prog;
    }
    if (this.tok.t === 'eof') {
      this.err('Il manque le bloc principal « Début … Fin ».', 'Forme d’un algorithme :\nAlgorithme Nom\nVariables …\nDébut\n   instructions\nFin');
    }
    if (this.tok.t === 'id' || this.isKw('si', 'pour', 'tantque', 'repeter', 'lire', 'ecrire', 'afficher', 'saisir', 'selon')) {
      this.err(`Il manque « Début » avant la première instruction (${this.desc()}).`,
        'Les déclarations (Variables, Constantes) viennent d’abord, puis « Début », puis les instructions, puis « Fin ».');
    }
    this.err(`« Début » attendu, mais ${this.desc()} trouvé.`);
  }

  sections(scope, top, afterOnly = false) {
    for (;;) {
      if (!afterOnly && this.isKw('constante', 'constantes', 'const')) { this.next(); this.constDecls(scope); }
      else if (!afterOnly && this.isKw('variable', 'variables', 'var')) { this.next(); this.varDecls(scope); }
      else if (!afterOnly && this.isKw('type', 'types')) { this.next(); this.typeDecls(scope); }
      else if (this.isKw('fonction', 'procedure')) {
        if (!top) this.err('On ne peut pas définir une fonction à l’intérieur d’une autre fonction.', 'Place chaque fonction séparément, avant ou après l’algorithme principal.');
        scope.funcs.push(this.func());
      } else break;
    }
  }

  constDecls(scope) {
    while (this.tok.t === 'id' && this.peek().t === 'op' && ['=', '<-', ':'].includes(this.peek().v)) {
      const nm = this.next();
      let type = null;
      if (this.eatOp(':')) type = this.type();
      if (!this.eatOp('=') && !this.eatOp('<-')) this.err(`Constante « ${nm.raw} » : « = » attendu avant sa valeur.`, `Exemple : ${nm.raw} = 10`);
      scope.consts.push({ name: nm.raw, key: nm.k, type, expr: this.expr(), line: nm.line });
    }
  }

  varDecls(scope) {
    for (;;) {
      const x = this.tok;
      if (this.isKw('entier', 'reel', 'chaine', 'caractere', 'booleen', 'tableau')) {
        this.err(`En pseudo-code, on écrit le nom de la variable avant son type.`, `Exemple : a, b : ${x.raw}`);
      }
      if (x.t !== 'id') return;
      const p = this.peek();
      if (p.t === 'op' && ['<-', '(', '[', '='].includes(p.v)) {
        this.err(`Il manque « Début » avant la première instruction (« ${x.raw} … »).`, 'Les déclarations viennent d’abord, puis « Début », puis les instructions, puis « Fin ».');
      }
      if (!(p.t === 'op' && (p.v === ',' || p.v === ':'))) {
        this.err(`Après « ${x.raw} », il faut « : » suivi du type (exemple : ${x.raw} : entier).`,
          'Si c’est déjà une instruction, il manque « Début » avant elle.');
      }
      const names = [this.next()];
      while (this.eatOp(',')) names.push(this.ident('déclaration de variable'));
      this.expectOp(':', 'Déclaration de variable', 'Forme : nom : type   (exemple : age : entier)');
      const type = this.type();
      for (const n of names) scope.vars.push({ name: n.raw, key: n.k, type, line: n.line });
    }
  }

  typeDecls(scope) {
    while (this.tok.t === 'id' && this.peek().t === 'op' && this.peek().v === '=') {
      const nm = this.next();
      this.next();
      scope.types.push({ name: nm.raw, key: nm.k, def: this.type(nm.raw), line: nm.line });
    }
  }

  type(forName) {
    const x = this.tok;
    if (this.isKw('entier', 'reel', 'chaine', 'caractere', 'booleen')) {
      this.next();
      if (x.v === 'chaine' && this.isOp('[')) { while (!this.isOp(']') && this.tok.t !== 'eof') this.next(); this.next(); }
      return { kind: 'base', base: x.v };
    }
    if (this.isKw('tableau')) {
      this.next();
      let dims = null;
      if (this.eatOp('[')) {
        dims = [];
        for (;;) {
          dims.push(this.dim());
          if (this.eatOp(',')) continue;
          this.expectOp(']', 'Taille du tableau', 'Exemple : T : tableau[1..10] de entier');
          if (this.eatOp('[')) continue;
          break;
        }
      }
      if (!this.eatWord('de')) this.err('Dans une déclaration de tableau, il faut « de » avant le type des éléments.', 'Exemple : T : tableau[1..10] de entier');
      return { kind: 'array', dims, elem: this.type(), line: x.line };
    }
    if (this.isKw('enregistrement', 'structure')) {
      this.next();
      const fields = [];
      while (this.tok.t === 'id') {
        const names = [this.next()];
        while (this.eatOp(',')) names.push(this.ident('champ'));
        this.expectOp(':', 'Champ d’enregistrement', 'Forme : nom : type');
        const ft = this.type();
        for (const n of names) fields.push({ name: n.raw, key: n.k, type: ft });
      }
      if (!this.eatKw('finenregistrement', 'finstructure', 'fin')) this.err(`Il manque « FinEnregistrement » pour fermer le type ${forName || ''}.`, '', x.line);
      return { kind: 'record', name: forName || 'enregistrement', fields, line: x.line };
    }
    if (x.t === 'id') { this.next(); return { kind: 'named', name: x.raw, key: x.k, line: x.line }; }
    this.err(`Type attendu, mais ${this.desc()} trouvé.`, 'Types possibles : entier, réel, chaîne, caractère, booléen, tableau[…] de …');
  }

  dim() {
    const a = this.expr();
    if (this.eatOp('..')) return { lo: a, hi: this.expr() };
    return { lo: { type: 'Num', v: 1, line: a.line }, hi: a };
  }

  func() {
    const kwt = this.next();
    const isProc = kwt.v === 'procedure';
    const what = isProc ? 'la procédure' : 'la fonction';
    const nm = this.ident(`nom de ${what}`);
    const fn = { type: 'Func', isProc, name: nm.raw, key: nm.k, params: [], ret: null, types: [], consts: [], vars: [], funcs: [], body: [], line: kwt.line };
    if (this.eatOp('(')) {
      if (!this.isOp(')')) {
        for (;;) {
          let ref = false;
          if (this.isKw('var')) { this.next(); ref = true; }
          else if (this.tok.t === 'id' && this.tok.v === 'e' && this.peek().t === 'op' && this.peek().v === '/' && this.peek(2).t === 'id' && this.peek(2).v === 's') {
            this.next(); this.next(); this.next(); ref = true;
          } else if (this.tok.t === 'id' && ['ref', 'es', 's', 'e'].includes(this.tok.v) && this.peek().t === 'id') {
            ref = this.tok.v !== 'e';
            this.next();
          }
          const names = [this.ident('paramètre')];
          while (this.eatOp(',')) names.push(this.ident('paramètre'));
          if (!this.eatOp(':')) {
            this.err(`Indique le type du paramètre « ${names[names.length - 1].raw} ».`, `Exemple : ${isProc ? 'Procédure' : 'Fonction'} ${nm.raw}(${names.map((n) => n.raw).join(', ')} : entier)`);
          }
          const type = this.type();
          for (const n of names) fn.params.push({ name: n.raw, key: n.k, type, ref, line: n.line });
          if (this.eatOp(',') || this.eatOp(';')) continue;
          break;
        }
      }
      this.expectOp(')', `Paramètres de ${what} ${nm.raw}`);
    }
    if (isProc) {
      if (this.isOp(':')) this.err('Une procédure ne retourne pas de valeur.', 'Si tu veux un résultat, écris une Fonction : Fonction Nom(...) : type');
    } else {
      if (!this.eatOp(':')) this.err(`La fonction ${nm.raw} doit indiquer le type de la valeur qu’elle retourne.`, `Exemple : Fonction ${nm.raw}(x : entier) : entier`);
      fn.ret = this.type();
    }
    this.sections(fn, false);
    if (!this.eatKw('debut')) this.err(`« Début » attendu pour commencer le corps de ${what} ${nm.raw}, mais ${this.desc()} trouvé.`);
    fn.body = this.block(['finfonction', 'finprocedure', 'fin'], `${what} ${nm.raw}`, kwt.line);
    const f = this.next();
    fn.endLine = f.line;
    if (this.tok.t === 'id' && this.tok.line === f.line) this.next();
    return fn;
  }

  // ───────── Instructions ─────────
  block(terms, opener, line) {
    const body = [];
    for (;;) {
      const x = this.tok;
      if (x.t === 'eof') {
        const want = closerOf(terms);
        let hint = `Ajoute « ${want} » à la fin du bloc.`;
        if (terms.includes('finsi')) hint += '\nAstuce : « Sinon » puis « Si » sur deux lignes ouvre un nouveau Si qui a besoin de son propre FinSi. Pour enchaîner, écris « SinonSi » sur une seule ligne.';
        this.err(`Il manque « ${want} » pour fermer ${opener} (ligne ${line}).`, hint, x.line);
      }
      if (x.t === 'kw' && terms.includes(x.v)) return body;
      if (x.t === 'op' && x.v === ';') { this.next(); continue; }
      body.push(this.stmt(opener, line, terms));
    }
  }

  stmt(opener, line, terms = []) {
    const x = this.tok;
    if (x.t === 'kw') {
      switch (x.v) {
        case 'si': return this.ifStmt();
        case 'pour': return this.forStmt();
        case 'tantque': return this.whileStmt();
        case 'repeter': return this.repeatStmt();
        case 'selon': return this.switchStmt();
        case 'lire': case 'saisir': return this.readStmt();
        case 'ecrire': case 'afficher': case 'ecriresansretour': return this.writeStmt();
        case 'retourner': case 'renvoyer': return this.returnStmt();
        case 'finsi': case 'finpour': case 'fintantque': case 'finselon': case 'jusqua': case 'sinon': case 'sinonsi':
        case 'fin': case 'finfonction': case 'finprocedure': {
          const name = CLOSER_NAMES[x.v];
          if (opener && line) {
            const want = closerOf(terms);
            this.err(`« ${x.raw} » trouvé alors que ${opener} (ligne ${line}) n’est pas encore fermé.`,
              want ? `Ferme d’abord ${opener} avec « ${want} », ou vérifie l’ordre des blocs.` : 'Vérifie que chaque bloc ouvert est bien fermé dans le bon ordre.');
          }
          this.err(`« ${name} » inattendu : aucun bloc correspondant n’est ouvert.`);
          break;
        }
        case 'alors': this.err('« Alors » doit suivre la condition d’un « Si » sur la même instruction.', 'Exemple : Si a > 0 Alors');
          break;
        case 'variable': case 'variables': case 'var': case 'constante': case 'constantes': case 'const': case 'type': case 'types':
          this.err('Les déclarations doivent être placées avant « Début ».', 'Déplace cette section au-dessus de « Début ».');
          break;
        case 'fonction': case 'procedure':
          this.err('Une fonction ou procédure se déclare en dehors du bloc « Début … Fin ».', 'Place-la avant « Début » de l’algorithme ou après son « Fin ».');
          break;
        case 'debut':
          this.err('« Début » en trop : le bloc principal est déjà ouvert.');
          break;
        default:
          this.err(`Instruction inattendue : ${this.desc()}.`);
      }
    }
    if (x.t === 'id') return this.assignOrCall();
    if (x.t === 'num' || x.t === 'str') {
      this.err(`Une instruction ne peut pas commencer par ${this.desc()}.`, 'Pour afficher une valeur : Écrire(...). Pour la ranger : variable ← valeur');
    }
    if (x.t === 'op' && x.v === '<-') this.err('Il manque le nom de la variable avant « ← ».');
    this.err(`Instruction inattendue : ${this.desc()}.`);
  }

  condAfter(ctx) {
    const c = this.expr();
    if (this.isOp('<-')) this.err(`Dans la condition d’un ${ctx}, on compare avec « = » : on n’affecte pas avec « ← ».`);
    return c;
  }

  ifStmt() {
    const s = this.next();
    const node = { type: 'If', branches: [], elseBody: null, line: s.line };
    const cond = this.condAfter('Si');
    this.eatKw('alors');
    const body = this.block(['sinon', 'sinonsi', 'finsi'], 'le « Si »', s.line);
    node.branches.push({ cond, body, line: s.line });
    for (;;) {
      if (this.isKw('sinonsi')) {
        const t = this.next();
        const c = this.condAfter('SinonSi');
        this.eatKw('alors');
        node.branches.push({ cond: c, body: this.block(['sinon', 'sinonsi', 'finsi'], 'le « Si »', s.line), line: t.line });
        continue;
      }
      if (this.isKw('sinon')) {
        const t = this.next();
        node.elseLine = t.line;
        node.elseBody = this.block(['finsi'], 'le « Si »', s.line);
      }
      break;
    }
    node.endLine = this.next().line;
    return node;
  }

  forStmt() {
    const s = this.next();
    const v = this.ident('variable de la boucle Pour');
    this.eatWord('allant');
    if (!(this.eatWord('de') || this.eatOp('<-') || this.eatOp('='))) {
      this.err(`Après « Pour ${v.raw} », il faut « de » puis la première valeur.`, `Exemple : Pour ${v.raw} de 1 à 10 Faire`);
    }
    const start = this.expr();
    if (!(this.eatWord('a') || this.eatKw('jusqua'))) {
      this.err(`Il faut « à » entre la valeur de départ et la valeur d’arrivée.`, `Exemple : Pour ${v.raw} de 1 à 10 Faire`);
    }
    const end = this.expr();
    let step = null;
    this.eatWord('par');
    if (this.eatWord('pas')) { this.eatWord('de'); step = this.expr(); }
    this.eatKw('faire');
    const body = this.block(['finpour'], `le « Pour ${v.raw} »`, s.line);
    const f = this.next();
    if (this.tok.t === 'id' && this.tok.line === f.line && this.tok.k === v.k) this.next();
    return { type: 'For', name: v.raw, key: v.k, start, end, step, body, line: s.line, endLine: f.line };
  }

  whileStmt() {
    const s = this.next();
    const cond = this.condAfter('TantQue');
    this.eatKw('faire');
    const body = this.block(['fintantque'], 'le « TantQue »', s.line);
    const f = this.next();
    return { type: 'While', cond, body, line: s.line, endLine: f.line };
  }

  repeatStmt() {
    const s = this.next();
    const body = this.block(['jusqua'], 'le « Répéter »', s.line);
    const j = this.next();
    if (this.isWord('ce') && this.peek().t === 'id' && this.peek().v === 'que') { this.next(); this.next(); }
    const cond = this.condAfter('Jusqu’à');
    return { type: 'Repeat', body, cond, line: s.line, condLine: j.line };
  }

  switchStmt() {
    const s = this.next();
    const expr = this.expr();
    this.eatKw('faire') || this.eatOp(':');
    const node = { type: 'Switch', expr, cases: [], elseBody: null, line: s.line };
    for (;;) {
      const x = this.tok;
      if (x.t === 'eof') this.err('Il manque « FinSelon » pour fermer le « Selon ».', '', s.line);
      if (this.isKw('finselon')) { node.endLine = this.next().line; break; }
      if (this.isKw('sinon') || this.isWord('autrement', 'defaut')) {
        this.next();
        this.eatOp(':');
        node.elseBody = this.caseBody(s.line);
        continue;
      }
      this.eatWord('cas');
      const labels = [];
      do {
        const a = this.expr();
        if (this.eatOp('..')) labels.push({ lo: a, hi: this.expr() });
        else labels.push({ v: a });
      } while (this.eatOp(','));
      this.expectOp(':', 'Dans un « Selon », chaque cas s’écrit « valeur : instructions »');
      node.cases.push({ labels, body: this.caseBody(s.line), line: x.line });
    }
    return node;
  }

  caseBody(line) {
    const body = [];
    for (;;) {
      if (this.tok.t === 'eof' || this.isKw('finselon', 'sinon') || this.isWord('autrement', 'defaut', 'cas')) return body;
      if (this.looksLikeLabel()) return body;
      if (this.isOp(';')) { this.next(); continue; }
      body.push(this.stmt('le « Selon »', line, ['finselon']));
    }
  }

  looksLikeLabel() {
    const save = this.i;
    try {
      if (this.tok.t === 'kw' && !['vrai', 'faux'].includes(this.tok.v)) return false;
      do { this.expr(); if (this.eatOp('..')) this.expr(); } while (this.eatOp(','));
      return this.isOp(':');
    } catch (e) {
      return false;
    } finally {
      this.i = save;
    }
  }

  readStmt() {
    const s = this.next();
    const targets = [];
    if (this.eatOp('(')) {
      if (!this.isOp(')')) {
        do { targets.push(this.lvalue('Lire')); } while (this.eatOp(','));
      }
      this.expectOp(')', 'Lire', 'Exemple : Lire(a)');
    } else {
      do { targets.push(this.lvalue('Lire')); } while (this.eatOp(','));
    }
    if (!targets.length) this.err('Lire() a besoin d’au moins une variable.', 'Exemple : Lire(age)', s.line);
    return { type: 'Read', targets, line: s.line };
  }

  writeStmt() {
    const s = this.next();
    const nl = s.v !== 'ecriresansretour';
    let args = [];
    if (this.isOp('(')) {
      const save = this.i;
      this.next();
      if (this.isOp(')')) { this.next(); return { type: 'Write', args, nl, line: s.line }; }
      try {
        args = [this.expr()];
        while (this.eatOp(',')) args.push(this.expr());
      } catch (e) {
        if (!this.isOp(')')) throw e;
      }
      if (this.eatOp(')') && !this.binaryAhead()) return { type: 'Write', args, nl, line: s.line };
      this.i = save;
      args = [this.expr()];
      while (this.eatOp(',')) args.push(this.expr());
    } else if (this.tok.line === s.line && this.canStartExpr()) {
      args = [this.expr()];
      while (this.eatOp(',')) args.push(this.expr());
    }
    return { type: 'Write', args, nl, line: s.line };
  }

  returnStmt() {
    const s = this.next();
    let expr = null;
    if (this.tok.line === s.line && this.canStartExpr()) expr = this.expr();
    return { type: 'Return', expr, line: s.line };
  }

  assignOrCall() {
    const x = this.tok;
    const p = this.peek();
    if (p.t === 'op' && p.v === '(') {
      this.next();
      const args = this.args();
      if (this.isOp('<-')) this.err('On ne peut pas ranger une valeur dans un appel de fonction.');
      return { type: 'CallStmt', name: x.raw, key: x.k, args, line: x.line };
    }
    const target = this.lvalue('affectation');
    if (this.eatOp('<-')) return { type: 'Assign', target, expr: this.expr(), line: x.line };
    if (this.isOp('=')) {
      this.err(`Pour ranger une valeur dans « ${x.raw} », utilise la flèche ← (ou <-), pas « = ».`,
        `Écris : ${x.raw} ← valeur. Le signe « = » sert à comparer, dans un Si ou un TantQue.`);
    }
    if (this.isOp(':')) this.err(`Déclaration au mauvais endroit : « ${x.raw} : … » doit être dans la section Variables, avant « Début ».`);
    if (target.type === 'Var' && (this.tok.line !== x.line || this.tok.t === 'eof' || this.tok.t === 'kw' || this.isOp(';'))) {
      return { type: 'CallStmt', name: x.raw, key: x.k, args: [], line: x.line };
    }
    this.err(`Après « ${x.raw} », j’attendais « ← » pour une affectation, mais ${this.desc()} trouvé.`, `Exemple : ${x.raw} ← 0`);
  }

  args() {
    this.next(); // (
    const args = [];
    if (!this.isOp(')')) {
      do { args.push(this.expr()); } while (this.eatOp(','));
    }
    this.expectOp(')', 'Appel', 'Les arguments sont séparés par des virgules et fermés par « ) ».');
    return args;
  }

  lvalue(ctx) {
    const x = this.ident(ctx === 'Lire' ? 'variable à lire' : 'variable');
    let node = { type: 'Var', name: x.raw, key: x.k, line: x.line };
    for (;;) {
      if (this.isOp('[')) node = this.indexPart(node);
      else if (this.isOp('.') && this.peek().t === 'id') {
        this.next();
        const f = this.next();
        node = { type: 'Field', base: node, name: f.raw, key: f.k, line: f.line };
      } else break;
    }
    return node;
  }

  indexPart(base) {
    const open = this.next();
    const idx = [];
    do { idx.push(this.expr()); } while (this.eatOp(','));
    this.expectOp(']', 'Indice de tableau', 'Exemple : T[i] ou M[i, j]');
    if (base.type === 'Index' && !base.closedByField) return { ...base, idx: [...base.idx, ...idx] };
    return { type: 'Index', base, idx, line: open.line };
  }

  // ───────── Expressions ─────────
  expr() { return this.orExpr(); }

  orExpr() {
    let l = this.andExpr();
    while (this.isKw('ou')) {
      const o = this.next();
      l = { type: 'Bin', op: 'ou', l, r: this.andExpr(), line: o.line };
    }
    return l;
  }

  andExpr() {
    let l = this.notExpr();
    while (this.isKw('et')) {
      const o = this.next();
      l = { type: 'Bin', op: 'et', l, r: this.notExpr(), line: o.line };
    }
    return l;
  }

  notExpr() {
    if (this.isKw('non')) {
      const o = this.next();
      return { type: 'Un', op: 'non', e: this.notExpr(), line: o.line };
    }
    return this.cmpExpr();
  }

  cmpExpr() {
    const l = this.addExpr();
    if (this.isOp('=', '<>', '<', '>', '<=', '>=')) {
      const o = this.next();
      const node = { type: 'Bin', op: o.v, l, r: this.addExpr(), line: o.line };
      if (this.isOp('=', '<>', '<', '>', '<=', '>=')) {
        this.err('On ne peut pas enchaîner deux comparaisons comme en maths.', 'Au lieu de « 1 < x < 5 », écris « (1 < x) ET (x < 5) ».');
      }
      return node;
    }
    return l;
  }

  addExpr() {
    let l = this.mulExpr();
    while (this.isOp('+', '-', '&')) {
      const o = this.next();
      l = { type: 'Bin', op: o.v === '&' ? '+' : o.v, l, r: this.mulExpr(), line: o.line };
    }
    return l;
  }

  mulExpr() {
    let l = this.unary();
    for (;;) {
      if (this.isOp('*', '/')) {
        const o = this.next();
        l = { type: 'Bin', op: o.v, l, r: this.unary(), line: o.line };
      } else if (this.isKw('div', 'mod') || this.isWord('mod')) {
        const o = this.next();
        l = { type: 'Bin', op: o.v, l, r: this.unary(), line: o.line };
      } else return l;
    }
  }

  unary() {
    if (this.isOp('-')) {
      const o = this.next();
      return { type: 'Un', op: '-', e: this.unary(), line: o.line };
    }
    if (this.isOp('+')) { this.next(); return this.unary(); }
    return this.power();
  }

  power() {
    const base = this.postfix();
    if (this.isOp('^')) {
      const o = this.next();
      return { type: 'Bin', op: '^', l: base, r: this.unary(), line: o.line };
    }
    return base;
  }

  postfix() {
    let node = this.primary();
    for (;;) {
      if (this.isOp('[')) node = this.indexPart(node);
      else if (this.isOp('.') && this.peek().t === 'id') {
        this.next();
        const f = this.next();
        node = { type: 'Field', base: node, name: f.raw, key: f.k, line: f.line };
      } else return node;
    }
  }

  primary() {
    const x = this.tok;
    if (x.t === 'num') { this.next(); return { type: 'Num', v: x.v, isReal: x.raw.includes('.') || /e/i.test(x.raw), line: x.line }; }
    if (x.t === 'str') { this.next(); return { type: 'Str', v: x.v, line: x.line }; }
    if (x.t === 'kw' && (x.v === 'vrai' || x.v === 'faux')) { this.next(); return { type: 'Bool', v: x.v === 'vrai', line: x.line }; }
    if (x.t === 'op' && x.v === '(') {
      this.next();
      const e = this.expr();
      this.expectOp(')', 'Expression', 'Chaque « ( » doit avoir son « ) ».');
      return { type: 'Paren', e, line: x.line };
    }
    if (x.t === 'id') {
      this.next();
      if (this.isOp('(')) {
        const args = this.args();
        return { type: 'Call', name: x.raw, key: x.k, args, line: x.line };
      }
      return { type: 'Var', name: x.raw, key: x.k, line: x.line };
    }
    if (x.t === 'kw' && ['entier', 'reel', 'chaine'].includes(x.v)) {
      this.err(`« ${x.raw} » est un type, pas une valeur.`, 'Pour convertir : Ent(x) (partie entière), VersEntier(texte), VersRéel(texte), VersChaîne(x).');
    }
    if (x.t === 'op' && x.v === '=' ) this.err('Expression attendue avant « = ».');
    let hint = '';
    if (x.t === 'eof') hint = 'L’instruction est incomplète.';
    else if (x.t === 'op' && (x.v === '<' || x.v === '>')) hint = 'Pour « inférieur ou égal », écris <= ; pour « supérieur ou égal », écris >=.';
    this.err(`Valeur ou expression attendue, mais ${this.desc()} trouvé.`, hint);
  }
}

export function parse(src) {
  const p = new Parser(lex(src));
  return p.program();
}
