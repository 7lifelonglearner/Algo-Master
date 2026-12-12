// Coloration syntaxique, indentation automatique et modèles de code.
import { esc } from './dom.js';
import { BUILTINS } from '../lang/interpreter.js';

const nrm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/_/g, '');

const KW = new Set(['algorithme', 'programme', 'constante', 'constantes', 'const', 'variable', 'variables', 'var', 'type', 'types', 'debut', 'fin', 'si', 'alors', 'sinon', 'sinonsi', 'finsi', 'pour', 'faire', 'finpour', 'tantque', 'tant', 'que', 'fintantque', 'repeter', 'jusqua', 'jusqu', 'selon', 'finselon', 'fonction', 'finfonction', 'procedure', 'finprocedure', 'retourner', 'renvoyer', 'retourne', 'lire', 'saisir', 'ecrire', 'afficher', 'ecriresansretour', 'enregistrement', 'finenregistrement', 'structure', 'finstructure', 'allant', 'cas', 'autrement', 'defaut', 'finalgorithme']);
const TYPES = new Set(['entier', 'entiers', 'reel', 'reels', 'chaine', 'chaines', 'caractere', 'caracteres', 'booleen', 'booleens', 'logique', 'tableau']);
const BOOL = new Set(['vrai', 'faux']);
const OPW = new Set(['et', 'ou', 'non', 'div', 'mod']);
const SOFT = new Set(['de', 'a', 'pas', 'par']);

const RE = /(\/\/.*)|(\/\*|\{)|("(?:[^"\n]|"")*"?|'[^'\n]*'?|“[^”\n]*”?|«[^»\n]*»?)|(\d+(?:\.\d+)?)|([\p{L}_][\p{L}\p{N}_]*(?:['’](?=[\p{L}]))?)|(←|<-|:=|<=|>=|<>|≠|≤|≥|!=|==|[+\-*/^=<>&%×÷])/gu;

export function highlightLine(line, state) {
  let out = '';
  let i = 0;
  if (state.inComment) {
    const close = state.inComment;
    const j = line.indexOf(close);
    if (j < 0) return `<span class="t-com">${esc(line)}</span>`;
    out += `<span class="t-com">${esc(line.slice(0, j + close.length))}</span>`;
    i = j + close.length;
    state.inComment = null;
  }
  const first = nrm((line.trim().match(/^[\p{L}_]+/u) || [''])[0]);
  const softOk = first === 'pour' || /tableau/i.test(line);
  RE.lastIndex = i;
  let m;
  while ((m = RE.exec(line))) {
    out += esc(line.slice(i, m.index));
    const t = m[0];
    if (m[1]) out += `<span class="t-com">${esc(t)}</span>`;
    else if (m[2]) {
      const close = t === '{' ? '}' : '*/';
      const j = line.indexOf(close, m.index + t.length);
      if (j < 0) { out += `<span class="t-com">${esc(line.slice(m.index))}</span>`; state.inComment = close; return out; }
      out += `<span class="t-com">${esc(line.slice(m.index, j + close.length))}</span>`;
      RE.lastIndex = j + close.length;
      i = RE.lastIndex;
      continue;
    } else if (m[3]) out += `<span class="t-str">${esc(t)}</span>`;
    else if (m[4]) out += `<span class="t-num">${esc(t)}</span>`;
    else if (m[5]) {
      const w = nrm(t.replace(/['’]$/, ''));
      let c = '';
      if (KW.has(w)) c = 't-kw';
      else if (TYPES.has(w)) c = 't-type';
      else if (BOOL.has(w)) c = 't-bool';
      else if (OPW.has(w)) c = 't-op';
      else if (t === 'à' || t === 'À' || (softOk && SOFT.has(w)) || w === 'd') c = 't-kw';
      else if (BUILTINS[w] && line.slice(m.index + t.length).trimStart().startsWith('(')) c = 't-fn';
      out += c ? `<span class="${c}">${esc(t)}</span>` : esc(t);
    } else out += `<span class="t-op">${esc(t)}</span>`;
    i = RE.lastIndex;
  }
  out += esc(line.slice(i));
  return out;
}

export function highlight(code) {
  const state = {};
  return code.split('\n').map((l) => highlightLine(l, state)).join('\n');
}

export function highlightLines(code) {
  const state = {};
  return code.split('\n').map((l) => highlightLine(l, state));
}

// ───────── Indentation ─────────
const head = (t) => {
  const s = nrm(t).replace(/\s+/g, ' ');
  return s;
};
const startsW = (s, ...ws) => ws.some((w) => s === w || s.startsWith(w + ' ') || s.startsWith(w + '(') || s.startsWith(w + ':'));

function classify(t) {
  const s = head(t);
  if (!s || s.startsWith('//')) return 'none';
  if (startsW(s, 'finsi', 'finpour', 'fintantque', 'finselon', 'finfonction', 'finprocedure', 'finenregistrement', 'finstructure', 'finalgorithme') || /^fin ?(si|pour|tant ?que|selon|fonction|procedure|enregistrement|structure)\b/.test(s)) return 'close';
  if (startsW(s, 'fin')) return 'close';
  if (/^jusqu/.test(s)) return 'close';
  if (startsW(s, 'sinonsi') || /^sinon si\b/.test(s)) return 'middle';
  if (startsW(s, 'sinon')) return 'middle';
  if (startsW(s, 'variables', 'variable', 'var', 'constantes', 'constante', 'const', 'types', 'type')) return 'section';
  if (startsW(s, 'debut')) return 'debut';
  if (startsW(s, 'fonction', 'procedure', 'algorithme', 'programme')) return 'decl';
  if (startsW(s, 'si')) return /\bfin ?si\b/.test(s) ? 'none' : 'open';
  if (startsW(s, 'pour')) return /\bfin ?pour\b/.test(s) ? 'none' : 'open';
  if (/^tant ?que\b/.test(s)) return /\bfin ?tant ?que\b/.test(s) ? 'none' : 'open';
  if (startsW(s, 'repeter')) return 'open';
  if (startsW(s, 'selon')) return 'open';
  if (/=\s*(enregistrement|structure)\s*$/.test(s)) return 'open';
  return 'none';
}

// Calcule le niveau d'indentation de chaque ligne et le niveau après la dernière.
export function indentLevels(lines) {
  let level = 0;
  let section = false;
  const levels = [];
  for (const raw of lines) {
    const t = raw.trim();
    const k = classify(t);
    let cur = level;
    switch (k) {
      case 'close': cur = level = Math.max(0, level - 1); section = false; break;
      case 'middle': cur = Math.max(0, level - 1); break;
      case 'section': if (section) level = Math.max(0, level - 1); cur = level; level++; section = true; break;
      case 'debut': if (section) level = Math.max(0, level - 1); section = false; cur = level; level++; break;
      case 'decl': if (section) level = Math.max(0, level - 1); section = false; cur = level; break;
      case 'open': level++; break;
    }
    levels.push(t === '' ? null : cur);
  }
  return { levels, next: level };
}

export function reindent(code, unit = '   ') {
  const lines = code.replace(/\t/g, unit).split('\n');
  const { levels } = indentLevels(lines);
  return lines.map((l, i) => (levels[i] === null ? '' : unit.repeat(levels[i]) + l.trim())).join('\n');
}

// ───────── Modèles ─────────
export const SNIPPETS = {
  si: { label: 'Si', code: 'Si ▮ Alors\n   \nFinSi' },
  sinon: { label: 'Si…Sinon', code: 'Si ▮ Alors\n   \nSinon\n   \nFinSi' },
  pour: { label: 'Pour', code: 'Pour i de 1 à ▮ Faire\n   \nFinPour' },
  tantque: { label: 'TantQue', code: 'TantQue ▮ Faire\n   \nFinTantQue' },
  repeter: { label: 'Répéter', code: 'Répéter\n   ▮\nJusqu’à ' },
  selon: { label: 'Selon', code: 'Selon ▮ Faire\n   1 : \n   2 : \n   Sinon : \nFinSelon' },
  ecrire: { label: 'Écrire', code: 'Écrire(▮)' },
  lire: { label: 'Lire', code: 'Lire(▮)' },
  fonction: { label: 'Fonction', code: 'Fonction ▮Nom(x : entier) : entier\nVariables\n   r : entier\nDébut\n   r ← x\n   Retourner r\nFinFonction' },
  procedure: { label: 'Procédure', code: 'Procédure ▮Nom(Var x : entier)\nDébut\n   \nFinProcédure' },
};

export const TEMPLATE = `Algorithme MonAlgorithme
Variables
   nom : chaîne
Début
   Écrire("Comment t’appelles-tu ?")
   Lire(nom)
   Écrire("Bonjour ", nom, " !")
Fin`;
