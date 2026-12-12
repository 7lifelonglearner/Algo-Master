import test from 'node:test';
import assert from 'node:assert/strict';
import { runProgram } from '../js/lang/interpreter.js';

const out = (src, input) => {
  const r = runProgram(src, { input, seed: 1 });
  if (!r.ok) throw new Error(`L${r.error.line}: ${r.error.message}\n${r.error.hint}`);
  return r.lines.map((l) => l.t).join('\n');
};
const fails = (src, input) => {
  const r = runProgram(src, { input, seed: 1 });
  assert.equal(r.ok, false, 'devait échouer');
  return r.error;
};

test('bonjour et calculs', () => {
  assert.equal(out(`Algorithme Bonjour\nDébut\n  Écrire("Bonjour le monde")\n  Ecrire(7 * 8)\nFin`), 'Bonjour le monde\n56');
  assert.equal(out(`Debut\n Ecrire(7/2, " ", 7 div 2, " ", 7 mod 2, " ", 2^10)\nFin`), '3.5 3 1 1024');
  assert.equal(out(`Debut\n Ecrire(-7 div 2, " ", -7 mod 2, " ", -2^2)\nFin`), '-3 -1 -4');
  assert.equal(out(`Debut\n Ecrire(0.1 + 0.2)\nFin`), '0.3');
});

test('variables, Lire, types', () => {
  const src = `Algorithme Somme
Variables
   a, b : entier
   nom : chaîne
Début
   Écrire("Entrez a :")
   Lire(a)
   Lire(b)
   Lire(nom)
   Écrire("Bonjour ", nom, ", la somme vaut ", a + b)
Fin`;
  assert.equal(out(src, '3\n4\nAwa Diop'), 'Entrez a :\nBonjour Awa Diop, la somme vaut 7');
  const r = runProgram(src, { input: '3\n4\nAwa' });
  assert.equal(r.lines[0].prompt, true);
  assert.equal(out(`Variables x : réel\nDebut\n Lire(x)\n Ecrire(x * 2)\nFin`, '2,5'), '5');
  assert.equal(out(`Variables a, b : entier\nDebut\n Lire(a, b)\n Ecrire(a - b)\nFin`, '10 4'), '6');
});

test('erreurs pédagogiques', () => {
  assert.match(fails(`Variables x : entier\nDebut\n x = 3\nFin`).message, /flèche/);
  assert.match(fails(`Variables x : entier\nDebut\n Ecrire(x)\nFin`).message, /pas encore reçu/);
  assert.match(fails(`Variables x : entier\nDebut\n y ← 3\nFin`).message, /pas déclarée/);
  assert.match(fails(`Variables somme : entier\nDebut\n somee ← 3\nFin`).hint, /somme/);
  assert.match(fails(`Variables x : entier\nDebut\n x ← 3.5\nFin`).message, /réel/);
  assert.match(fails(`Variables x : entier\nDebut\n Si x > 0 Alors\n x ← 1\nFin`).hint, /FinSi/);
  assert.match(fails(`Variables i : entier\nDebut\n TantQue Vrai Faire\n i ← 1\n FinTantQue\nFin`).message, /boucle infinie/);
  assert.match(fails(`Variables T : tableau[1..5] de entier\n i : entier\nDebut\n Pour i de 1 à 6 Faire\n T[i] ← i\n FinPour\nFin`).message, /hors limites/);
  assert.match(fails(`Variables x : entier\nDebut\n Lire(x)\nFin`, 'abc').message, /pas un nombre entier/);
  assert.match(fails(`Variables x : entier\nDebut\n Lire(x)\n Lire(x)\nFin`, '3').message, /plus de données/);
  assert.match(fails(`Variables x : entier\nx ← 3\nDebut\nFin`).message, /Début/);
  assert.match(fails(`Variables x : entier\nDebut\n Si 1 < x < 5 Alors\n FinSi\nFin`).hint, /ET/);
});

test('conditions et Selon', () => {
  const src = `Variables n : entier
Debut
  Lire(n)
  Si n > 0 Alors
    Ecrire("positif")
  SinonSi n < 0 Alors
    Ecrire("négatif")
  Sinon
    Ecrire("nul")
  FinSi
  Selon n Faire
    1 : Ecrire("un")
    2, 3 : Ecrire("deux ou trois")
    4..9 : Ecrire("entre 4 et 9")
    Sinon : Ecrire("autre")
  FinSelon
Fin`;
  assert.equal(out(src, '2'), 'positif\ndeux ou trois');
  assert.equal(out(src, '-5'), 'négatif\nautre');
  assert.equal(out(src, '7'), 'positif\nentre 4 et 9');
  assert.equal(out(`Variables a : booleen\nDebut\n a ← NON (3 > 4) ET Vrai\n Ecrire(a)\nFin`), 'Vrai');
});

test('boucles', () => {
  assert.equal(out(`Variables i, s : entier\nDebut\n s ← 0\n Pour i de 1 à 10 Faire\n  s ← s + i\n FinPour\n Ecrire(s)\nFin`), '55');
  assert.equal(out(`Variables i : entier\nDebut\n Pour i de 10 à 1 pas -3 Faire\n  EcrireSansRetour(i, " ")\n Fin Pour\nFin`), '10 7 4 1 ');
  assert.equal(out(`Variables n, c : entier\nDebut\n n ← 12345\n c ← 0\n Tant que n > 0 faire\n  n ← n div 10\n  c ← c + 1\n Fin tant que\n Ecrire(c)\nFin`), '5');
  assert.equal(out(`Variables x : entier\nDebut\n Répéter\n  Lire(x)\n Jusqu'à x >= 1 ET x <= 10\n Ecrire(x)\nFin`, '0\n50\n7'), '7');
  assert.equal(out(`Variables x : réel\nDebut\n Pour x de 0 à 1 pas 0.25 Faire\n  EcrireSansRetour(x, ";")\n FinPour\nFin`), '0;0.25;0.5;0.75;1;');
});

test('tableaux et matrices', () => {
  const src = `Constantes
  N = 5
Variables
  T : tableau[1..N] de entier
  M : tableau[1..2, 1..3] de entier
  i, j, s : entier
Debut
  Pour i de 1 à N Faire
    T[i] ← i * i
  FinPour
  s ← 0
  Pour i de 1 à 2 Faire
    Pour j de 1 à 3 Faire
      M[i, j] ← i * 10 + j
      s ← s + M[i][j]
    FinPour
  FinPour
  Ecrire(T)
  Ecrire(s, " ", M[2,3])
Fin`;
  assert.equal(out(src), '[1, 4, 9, 16, 25]\n102 23');
  // taille lue avant usage
  assert.equal(out(`Variables n, i : entier\n T : tableau[1..n] de entier\nDebut\n Lire(n)\n Pour i de 1 à n Faire\n  Lire(T[i])\n FinPour\n Ecrire(T[n])\nFin`, '3\n5\n6\n7'), '7');
});

test('fonctions, procédures, récursivité', () => {
  const src = `Algorithme F
Fonction Fact(n : entier) : entier
Début
  Si n <= 1 Alors
    Retourner 1
  FinSi
  Retourner n * Fact(n - 1)
FinFonction

Procédure Echanger(Var a : entier, Var b : entier)
Variables t : entier
Début
  t ← a
  a ← b
  b ← t
FinProcédure

Fonction Max2(a, b : entier) : entier
Début
  Si a > b Alors
    Max2 ← a
  Sinon
    Max2 ← b
  FinSi
FinFonction

Variables x, y : entier
Début
  x ← 3
  y ← 8
  Echanger(x, y)
  Ecrire(x, " ", y, " ", Fact(10), " ", Max2(4, 9))
Fin`;
  assert.equal(out(src), '8 3 3628800 9');
  // tableau passé par référence
  assert.equal(out(`Procedure Doubler(T : tableau de entier, n : entier)
Variables i : entier
Debut
  Pour i de 1 à n Faire
    T[i] ← T[i] * 2
  FinPour
Fin
Variables A : tableau[1..3] de entier
  i : entier
Debut
  Pour i de 1 à 3 Faire
    A[i] ← i
  FinPour
  Doubler(A, 3)
  Ecrire(A)
Fin`), '[2, 4, 6]');
  assert.match(fails(`Variables x : entier\nFonction f(n : entier) : entier\nDebut\n Retourner x\nFin\nDebut\n x ← 1\n Ecrire(f(1))\nFin`).message, /pas visible/);
  assert.match(fails(`Fonction f(n : entier) : entier\nDebut\n Retourner f(n + 1)\nFin\nDebut\n Ecrire(f(1))\nFin`).message, /Récursivité/);
});

test('chaînes et enregistrements', () => {
  assert.equal(out(`Variables ch : chaine\n i : entier\n inv : chaine\nDebut\n ch ← "Dakar"\n inv ← ""\n Pour i de Longueur(ch) à 1 pas -1 Faire\n  inv ← inv + ch[i]\n FinPour\n Ecrire(inv, " ", Majuscule(ch), " ", SousChaine(ch, 2, 3), " ", Position(ch, "ka"))\nFin`), 'rakaD DAKAR aka 3');
  assert.equal(out(`Types
  Point = Enregistrement
    x, y : réel
  FinEnregistrement
Variables
  P : tableau[1..2] de Point
  q : Point
Debut
  P[1].x ← 3
  P[1].y ← 4
  q ← P[1]
  q.x ← 10
  Ecrire(Racine(P[1].x^2 + P[1].y^2), " ", q.x, " ", P[1].x)
Fin`), '5 10 3');
});

test('performance', () => {
  const r = runProgram(`Variables i, s : entier\nDebut\n s ← 0\n Pour i de 1 à 1000000 Faire\n  s ← s + i mod 7\n FinPour\n Ecrire(s)\nFin`);
  assert.ok(r.ok);
  console.log(`  1M itérations : ${r.time.toFixed(0)} ms, ${r.steps} étapes`);
  const r2 = runProgram(`Fonction fib(n : entier) : entier\nDebut\n Si n < 2 Alors\n  Retourner n\n FinSi\n Retourner fib(n-1) + fib(n-2)\nFin\nDebut\n Ecrire(fib(22))\nFin`);
  assert.ok(r2.ok, r2.error && r2.error.message);
  console.log(`  fib(22) récursif : ${r2.time.toFixed(0)} ms, ${r2.steps} étapes`);
  const r3 = runProgram(`Fonction s(n : entier) : entier\nDebut\n Si n = 0 Alors\n  Retourner 0\n FinSi\n Retourner n + s(n-1)\nFin\nDebut\n Ecrire(s(1000))\nFin`);
  assert.ok(r3.ok, r3.error && r3.error.message);
});
