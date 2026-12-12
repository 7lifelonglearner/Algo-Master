// Les exercices d'efficacité doivent refuser les méthodes naïves (trop lentes).
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES } from '../js/data/index.js';
import { checkSolution } from '../js/lang/checker.js';

const READ = `   Lire(n)
   Pour i de 1 à n Faire
      Lire(T[i])
   FinPour`;

const SLOW = {
  'o1-gauss': `Variables n, i, s : entier
Début
   Lire(n)
   s ← 0
   Pour i de 1 à n Faire
      s ← s + i
   FinPour
   Écrire(s)
Fin`,
  'o1-diviseurs': `Variables n, d, c : entier
Début
   Lire(n)
   c ← 0
   Pour d de 1 à n Faire
      Si n mod d = 0 Alors
         c ← c + 1
      FinSi
   FinPour
   Écrire(c)
Fin`,
  'o1-requetes': `Variables n, i, q, a, b, k, s : entier
   T : tableau[1..n] de entier
Début
${READ}
   Lire(q)
   Pour i de 1 à q Faire
      Lire(a)
      Lire(b)
      s ← 0
      Pour k de a à b Faire
         s ← s + T[k]
      FinPour
      Écrire(s)
   FinPour
Fin`,
  'o3-dicho': `Variables n, i, q, x, k, p : entier
   T : tableau[1..n] de entier
Début
${READ}
   Lire(q)
   Pour i de 1 à q Faire
      Lire(x)
      p ← 0
      Pour k de 1 à n Faire
         Si T[k] = x Alors
            p ← k
         FinSi
      FinPour
      Si p > 0 Alors
         Écrire(p)
      Sinon
         Écrire("absent")
      FinSi
   FinPour
Fin`,
  'o4-fusion': `Variables n, i, j, x : entier
   T : tableau[1..n] de entier
Début
${READ}
   Pour i de 2 à n Faire
      x ← T[i]
      j ← i - 1
      TantQue j >= 1 ET T[j] > x Faire
         T[j + 1] ← T[j]
         j ← j - 1
      FinTantQue
      T[j + 1] ← x
   FinPour
   Pour i de 1 à n Faire
      ÉcrireSansRetour(T[i], " ")
   FinPour
   Écrire("")
Fin`,
  'apprenti-x1': `Variables n, d : entier
   p : booléen
Début
   Lire(n)
   p ← Vrai
   Pour d de 2 à n - 1 Faire
      Si n mod d = 0 Alors
         p ← Faux
      FinSi
   FinPour
   Si p Alors
      Écrire("premier")
   Sinon
      Écrire("pas premier")
   FinSi
Fin`,
  'bronze-x2': `Variables n, i, a, b, k, s, best : entier
   T : tableau[1..n] de entier
Début
${READ}
   best ← T[1]
   Pour a de 1 à n Faire
      Pour b de a à n Faire
         s ← 0
         Pour k de a à b Faire
            s ← s + T[k]
         FinPour
         Si s > best Alors
            best ← s
         FinSi
      FinPour
   FinPour
   Écrire(best)
Fin`,
  'or-x1': `Variables n, i, j, s : entier
   T : tableau[1..n] de entier
   ok : booléen
Début
${READ}
   Lire(s)
   ok ← Faux
   Pour i de 1 à n - 1 Faire
      Pour j de i + 1 à n Faire
         Si T[i] + T[j] = s Alors
            ok ← Vrai
         FinSi
      FinPour
   FinPour
   Si ok Alors
      Écrire("oui")
   Sinon
      Écrire("non")
   FinSi
Fin`,
  'd1-groupes': `Variables n, m, q, i, j, a, b, x, tete, queue : entier
   U, V : tableau[1..m] de entier
   vu : tableau[1..n] de booléen
   F : tableau[1..n] de entier
Début
   Lire(n, m)
   Pour i de 1 à m Faire
      Lire(U[i], V[i])
   FinPour
   Lire(q)
   Pour i de 1 à q Faire
      Lire(a, b)
      Pour j de 1 à n Faire
         vu[j] ← Faux
      FinPour
      vu[a] ← Vrai
      F[1] ← a
      tete ← 1
      queue ← 1
      TantQue tete <= queue Faire
         x ← F[tete]
         tete ← tete + 1
         Pour j de 1 à m Faire
            Si U[j] = x ET NON vu[V[j]] Alors
               vu[V[j]] ← Vrai
               queue ← queue + 1
               F[queue] ← V[j]
            SinonSi V[j] = x ET NON vu[U[j]] Alors
               vu[U[j]] ← Vrai
               queue ← queue + 1
               F[queue] ← U[j]
            FinSi
         FinPour
      FinTantQue
      Si vu[b] Alors
         Écrire("oui")
      Sinon
         Écrire("non")
      FinSi
   FinPour
Fin`,
  'd2-tas': `Variables n, i, t, x, j, b : entier
   op : caractère
   H : tableau[1..n] de entier
Début
   Lire(n)
   t ← 0
   Pour i de 1 à n Faire
      Lire(op)
      Si op = "A" Alors
         Lire(x)
         t ← t + 1
         H[t] ← x
      SinonSi t = 0 Alors
         Écrire("vide")
      Sinon
         b ← 1
         Pour j de 2 à t Faire
            Si H[j] < H[b] Alors
               b ← j
            FinSi
         FinPour
         Écrire(H[b])
         H[b] ← H[t]
         t ← t - 1
      FinSi
   FinPour
Fin`,
  'd3-kmp': `Variables t, m : chaîne
   n, lm, i, j, c, p : entier
   ok : booléen
Début
   Lire(t)
   Lire(m)
   n ← Longueur(t)
   lm ← Longueur(m)
   c ← 0
   p ← -1
   Pour i de 1 à n - lm + 1 Faire
      ok ← Vrai
      j ← 1
      TantQue ok ET j <= lm Faire
         Si t[i + j - 1] <> m[j] Alors
            ok ← Faux
         FinSi
         j ← j + 1
      FinTantQue
      Si ok Alors
         c ← c + 1
         Si p = -1 Alors
            p ← i
         FinSi
      FinSi
   FinPour
   Écrire(c)
   Écrire(p)
Fin`,
  'c-inversions': `Variables n, i, j, c : entier
   T : tableau[1..n] de entier
Début
${READ}
   c ← 0
   Pour i de 1 à n Faire
      Pour j de i + 1 à n Faire
         Si T[i] > T[j] Alors
            c ← c + 1
         FinSi
      FinPour
   FinPour
   Écrire(c)
Fin`,
  'c-crible': `Variables n, x, d, c : entier
   pr : booléen
Début
   Lire(n)
   c ← 0
   Pour x de 2 à n Faire
      pr ← Vrai
      d ← 2
      TantQue pr ET d < x Faire
         Si x mod d = 0 Alors
            pr ← Faux
         FinSi
         d ← d + 1
      FinTantQue
      Si pr Alors
         c ← c + 1
      FinSi
   FinPour
   Écrire(c)
Fin`,
};

for (const [id, code] of Object.entries(SLOW)) {
  test(`méthode naïve refusée : ${id}`, () => {
    const e = EXERCISES.get(id);
    assert.ok(e, 'exercice introuvable ' + id);
    const r = checkSolution(code, e.ex, { seed: 99 });
    assert.notEqual(r.status, 'ok', `${id} : la solution naïve passe, la limite est trop large`);
    const timeouts = r.results.filter((t) => t.error && /étapes/.test(t.error.message)).length;
    assert.ok(timeouts > 0, `${id} : la solution naïve échoue mais pas par lenteur`);
  });
}
