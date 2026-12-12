// Terrain d'entraînement : défis libres, classés par thème et par difficulté (1 à 5).
import { ex } from './helpers.js';

export const THEMES = [
  { id: 'maths', name: 'Mathématiques' },
  { id: 'textes', name: 'Textes' },
  { id: 'tableaux', name: 'Tableaux' },
  { id: 'tris', name: 'Tri et recherche' },
  { id: 'recursion', name: 'Récursivité' },
  { id: 'grilles', name: 'Grilles et matrices' },
  { id: 'graphes', name: 'Graphes' },
  { id: 'optim', name: 'Optimisation' },
  { id: 'ingenierie', name: 'Ingénierie' },
  { id: 'jeux', name: 'Jeux et énigmes' },
];

const L = (a) => `${a.length}\n${a.join('\n')}`;
const ch = (id, theme, diff, grade, title, statement, sol, tests, extra = {}) => ({ ...ex(id, title, diff, statement, sol, tests, extra), theme, grade });
const READ = `   Lire(n)
   Pour i de 1 à n Faire
      Lire(T[i])
   FinPour`;
const mat = (r, l, c, lo, hi) => Array.from({ length: l }, () => r.list(c, lo, hi).join(' '));
function edges(r, n, m, directed = false) {
  const seen = new Set(); const out = []; let g = 0;
  while (out.length < m && g++ < m * 20) { const u = r.int(1, n), v = r.int(1, n); const k = directed ? `${u}-${v}` : `${Math.min(u, v)}-${Math.max(u, v)}`; if (u === v || seen.has(k)) continue; seen.add(k); out.push(`${u} ${v}`); }
  return `${n} ${out.length}\n${out.join('\n')}`.trim();
}

export const CHALLENGES = [
  // ───────── Mathématiques ─────────
  ch('c-fizzbuzz', 'maths', 1, 'Apprenti', 'FizzBuzz',
    `Lis \`n\` et affiche les nombres de 1 à n, un par ligne, en remplaçant les multiples de 3 par \`Fizz\`, ceux de 5 par \`Buzz\` et ceux de 15 par \`FizzBuzz\`.`,
    `Algorithme FizzBuzz
Variables
   n, i : entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Si i mod 15 = 0 Alors
         Écrire("FizzBuzz")
      SinonSi i mod 3 = 0 Alors
         Écrire("Fizz")
      SinonSi i mod 5 = 0 Alors
         Écrire("Buzz")
      Sinon
         Écrire(i)
      FinSi
   FinPour
Fin`, ['15', '1', '7'], { gen: (r) => `${r.int(1, 100)}`, hints: ['Teste 15 en premier : un multiple de 15 est aussi multiple de 3 et de 5.'] }),
  ch('c-pgcd-ppcm', 'maths', 1, 'Apprenti', 'PGCD et PPCM',
    `Lis deux entiers strictement positifs et affiche leur PGCD puis leur PPCM (plus petit commun multiple) :

\`\`\`text
PGCD : 6
PPCM : 72
\`\`\``,
    `Algorithme PgcdPpcm
Variables
   a, b, x, y, r : entier
Début
   Lire(a, b)
   x ← a
   y ← b
   TantQue y <> 0 Faire
      r ← x mod y
      x ← y
      y ← r
   FinTantQue
   Écrire("PGCD : ", x)
   Écrire("PPCM : ", a div x * b)
Fin`, ['18 24', '7 13', '100 10'], { gen: (r) => `${r.int(1, 100000)} ${r.int(1, 100000)}`, hints: ['PGCD avec Euclide.', 'PGCD × PPCM = a × b.'] }),
  ch('c-armstrong', 'maths', 2, 'Apprenti', 'Les nombres d’Armstrong',
    `Un nombre de k chiffres est un **nombre d’Armstrong** s’il est égal à la somme de ses chiffres élevés à la puissance k (153 = 1³ + 5³ + 3³). Lis \`n\` (jusqu’à 100 000) et affiche, sur une ligne, les nombres d’Armstrong de 1 à n.`,
    `Algorithme Armstrong
Variables
   n, x, k, s, y, d, i, p : entier
Début
   Lire(n)
   Pour x de 1 à n Faire
      k ← 0
      y ← x
      TantQue y > 0 Faire
         k ← k + 1
         y ← y div 10
      FinTantQue
      s ← 0
      y ← x
      TantQue y > 0 Faire
         d ← y mod 10
         p ← 1
         Pour i de 1 à k Faire
            p ← p * d
         FinPour
         s ← s + p
         y ← y div 10
      FinTantQue
      Si s = x Alors
         ÉcrireSansRetour(x, " ")
      FinSi
   FinPour
   Écrire("")
Fin`, ['500', '9', '10000'], { limit: 10_000_000, hints: ['Compte d’abord les chiffres (k), puis additionne chaque chiffre puissance k.'] }),
  ch('c-crible', 'maths', 3, 'Bronze', 'Le crible d’Ératosthène',
    `Lis \`n\` (jusqu’à 300 000) et affiche combien de nombres premiers sont inférieurs ou égaux à n. Tester chaque nombre séparément sera trop lent : utilise le **crible d’Ératosthène** (on barre les multiples de chaque nombre premier).`,
    `Algorithme Crible
Variables
   n, i, j, c : entier
   barre : tableau[0..n] de booléen
Début
   Lire(n)
   Pour i de 0 à n Faire
      barre[i] ← Faux
   FinPour
   c ← 0
   Pour i de 2 à n Faire
      Si NON barre[i] Alors
         c ← c + 1
         j ← i * i
         TantQue j <= n Faire
            barre[j] ← Vrai
            j ← j + i
         FinTantQue
      FinSi
   FinPour
   Écrire(c)
Fin`, ['10', '1', '100', '300000'], { gen: (r) => `${r.int(1, 300000)}`, limit: 5_000_000, hints: ['Un tableau de booléens « barré ».', 'Pour chaque i non barré : il est premier ; barre i², i² + i, i² + 2i…'] }),
  ch('c-base', 'maths', 2, 'Argent', 'Changement de base',
    `Lis un entier \`n\` (positif ou nul) puis une base \`b\` (de 2 à 16). Affiche l’écriture de n en base b, avec les chiffres 0-9 puis A-F.`,
    `Algorithme Base
Variables
   n, b : entier
   s, chiffres : chaîne
Début
   Lire(n, b)
   chiffres ← "0123456789ABCDEF"
   Si n = 0 Alors
      s ← "0"
   Sinon
      s ← ""
      TantQue n > 0 Faire
         s ← chiffres[n mod b + 1] + s
         n ← n div b
      FinTantQue
   FinSi
   Écrire(s)
Fin`, ['255 16', '10 2', '0 7', '2026 8'], { gen: (r) => `${r.int(0, 10 ** 9)} ${r.int(2, 16)}`, hints: ['Le dernier chiffre est n mod b ; on recommence avec n div b.', 'Une chaîne "0123456789ABCDEF" donne le symbole de chaque chiffre.'] }),
  ch('c-collatz', 'maths', 3, 'Apprenti', 'Le plus long vol',
    `Pour la suite de Syracuse (pair : ÷ 2, impair : 3n + 1, jusqu’à 1), lis \`n\` (jusqu’à 3 000) et affiche le nombre de départ entre 1 et n dont le vol dure le plus d’étapes (le plus petit en cas d’égalité), puis cette durée : \`27 : 111\`.`,
    `Algorithme LongVol
Variables
   n, x, y, e, best, be : entier
Début
   Lire(n)
   best ← 1
   be ← 0
   Pour x de 1 à n Faire
      y ← x
      e ← 0
      TantQue y <> 1 Faire
         Si y mod 2 = 0 Alors
            y ← y div 2
         Sinon
            y ← 3 * y + 1
         FinSi
         e ← e + 1
      FinTantQue
      Si e > be Alors
         be ← e
         best ← x
      FinSi
   FinPour
   Écrire(best, " : ", be)
Fin`, ['30', '1', '3000'], { gen: (r) => `${r.int(1, 3000)}`, limit: 5_000_000 }),

  // ───────── Textes ─────────
  ch('c-titre', 'textes', 1, 'Argent', 'Mettre en titre',
    `Lis une phrase en minuscules (mots séparés par une espace) et mets la première lettre de chaque mot en majuscule.`,
    `Algorithme Titre
Variables
   s, r : chaîne
   i : entier
Début
   Lire(s)
   r ← ""
   Pour i de 1 à Longueur(s) Faire
      Si i = 1 Alors
         r ← r + Majuscule(s[i])
      SinonSi s[i - 1] = " " Alors
         r ← r + Majuscule(s[i])
      Sinon
         r ← r + s[i]
      FinSi
   FinPour
   Écrire(r)
Fin`, ['la teranga senegalaise', 'dakar', 'algo master pour tous'], { gen: (r) => Array.from({ length: r.int(1, 6) }, () => r.word(1, 8)).join(' ') }),
  ch('c-anagramme', 'textes', 2, 'Argent', 'Anagrammes',
    `Deux mots sont des anagrammes s’ils utilisent exactement les mêmes lettres (« chien » et « niche »). Lis deux mots en minuscules (lettres a à z) et affiche \`oui\` ou \`non\`.`,
    `Algorithme Anagrammes
Variables
   a, b : chaîne
   C : tableau[0..25] de entier
   i : entier
   ok : booléen
Début
   Lire(a)
   Lire(b)
   Pour i de 0 à 25 Faire
      C[i] ← 0
   FinPour
   Pour i de 1 à Longueur(a) Faire
      C[Code(a[i]) - Code("a")] ← C[Code(a[i]) - Code("a")] + 1
   FinPour
   Pour i de 1 à Longueur(b) Faire
      C[Code(b[i]) - Code("a")] ← C[Code(b[i]) - Code("a")] - 1
   FinPour
   ok ← Vrai
   Pour i de 0 à 25 Faire
      Si C[i] <> 0 Alors
         ok ← Faux
      FinSi
   FinPour
   Si ok Alors
      Écrire("oui")
   Sinon
      Écrire("non")
   FinSi
Fin`, ['chien\nniche', 'algo\nlogo', 'marie\naimer', 'ab\nabb'], { gen: (r) => { const w = r.word(2, 10); const s = r.shuffle(w.split('')).join(''); return `${w}\n${r() < 0.6 ? s : r.word(2, 10)}`; }, random: 4, hints: ['Compte les lettres du premier mot dans un tableau de 26 cases, décompte celles du second.'] }),
  ch('c-vigenere', 'textes', 3, 'Argent', 'Le chiffre de Vigenère',
    `Le chiffre de Vigenère améliore celui de César : chaque lettre du message est décalée du rang de la lettre correspondante d’une **clé** répétée (A = 0, B = 1… Z = 25). Lis la clé puis le message (lettres majuscules uniquement, sans espace) et affiche le message chiffré. Clé \`CLE\`, message \`ALGORITHME\` → \`CWKQCMVSQG\`.`,
    `Algorithme Vigenere
Variables
   cle, m, r : chaîne
   i, d : entier
Début
   Lire(cle)
   Lire(m)
   r ← ""
   Pour i de 1 à Longueur(m) Faire
      d ← Code(cle[(i - 1) mod Longueur(cle) + 1]) - Code("A")
      r ← r + Car((Code(m[i]) - Code("A") + d) mod 26 + Code("A"))
   FinPour
   Écrire(r)
Fin`, ['CLE\nALGORITHME', 'A\nDAKAR', 'ZZ\nABC'], { gen: (r) => `${r.word(1, 6, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')}\n${r.word(1, 30, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')}`, hints: ['La lettre de la clé utilisée pour la i-ème lettre est cle[(i − 1) mod Longueur(cle) + 1].'] }),
  ch('c-frequence', 'textes', 2, 'Bronze', 'La lettre la plus fréquente',
    `Lis un texte en minuscules (lettres et espaces). Affiche la lettre la plus fréquente et son nombre d’apparitions : \`e : 5\` (la première dans l’alphabet en cas d’égalité ; les espaces ne comptent pas).`,
    `Algorithme Frequence
Variables
   s : chaîne
   C : tableau[0..25] de entier
   i, b : entier
Début
   Lire(s)
   Pour i de 0 à 25 Faire
      C[i] ← 0
   FinPour
   Pour i de 1 à Longueur(s) Faire
      Si s[i] <> " " Alors
         C[Code(s[i]) - Code("a")] ← C[Code(s[i]) - Code("a")] + 1
      FinSi
   FinPour
   b ← 0
   Pour i de 1 à 25 Faire
      Si C[i] > C[b] Alors
         b ← i
      FinSi
   FinPour
   Écrire(Car(Code("a") + b), " : ", C[b])
Fin`, ['le baobab est le roi', 'zzz a', 'abc'], { gen: (r) => Array.from({ length: r.int(1, 8) }, () => r.word(1, 9)).join(' ') }),
  ch('c-mot-long', 'textes', 1, 'Argent', 'Le mot le plus long',
    `Lis une phrase (mots séparés par une seule espace) et affiche le mot le plus long (le premier en cas d’égalité).`,
    `Algorithme MotLong
Variables
   s, cur, best : chaîne
   i : entier
Début
   Lire(s)
   s ← s + " "
   cur ← ""
   best ← ""
   Pour i de 1 à Longueur(s) Faire
      Si s[i] = " " Alors
         Si Longueur(cur) > Longueur(best) Alors
            best ← cur
         FinSi
         cur ← ""
      Sinon
         cur ← cur + s[i]
      FinSi
   FinPour
   Écrire(best)
Fin`, ['le serveur informatique de la fac', 'un', 'abc def ghi'], { gen: (r) => Array.from({ length: r.int(1, 8) }, () => r.word(1, 12)).join(' ') }),

  // ───────── Tableaux ─────────
  ch('c-rotation-k', 'tableaux', 2, 'Bronze', 'Rotation de k crans',
    `Lis \`n\`, \`n\` entiers, puis \`k\` (jusqu’à 10⁹). Fais tourner le tableau de k crans vers la droite et affiche-le sur une ligne. Avec k immense, tourner cran par cran serait trop lent.`,
    `Algorithme RotationK
Variables
   n, i, k : entier
   T : tableau[1..n] de entier
Début
${READ}
   Lire(k)
   k ← k mod n
   Pour i de 1 à n Faire
      ÉcrireSansRetour(T[(i - k - 1 + n) mod n + 1], " ")
   FinPour
   Écrire("")
Fin`, [L([1, 2, 3, 4, 5]) + '\n2', L([7]) + '\n1000000000', L([1, 2]) + '\n3'], { gen: (r) => L(r.list(r.int(1, 30), 0, 99)) + '\n' + r.int(0, 1e9), limit: 50_000, hints: ['Tourner de n crans ne change rien : seul k mod n compte.', 'La case i du résultat contient T[i − k], en revenant au bout si besoin.'] }),
  ch('c-pics', 'tableaux', 1, 'Bronze', 'Les sommets',
    `Lis \`n\` puis \`n\` altitudes. Un **sommet** est une position (pas aux extrémités) dont l’altitude est strictement supérieure à celles de ses deux voisins. Affiche le nombre de sommets.`,
    `Algorithme Sommets
Variables
   n, i, c : entier
   T : tableau[1..n] de entier
Début
${READ}
   c ← 0
   Pour i de 2 à n - 1 Faire
      Si T[i] > T[i - 1] ET T[i] > T[i + 1] Alors
         c ← c + 1
      FinSi
   FinPour
   Écrire(c)
Fin`, [L([1, 3, 2, 5, 4, 4, 6, 1]), L([5]), L([1, 2, 3])], { gen: (r) => L(r.list(r.int(1, 30), 0, 9)) }),
  ch('c-cumul', 'tableaux', 1, 'Bronze', 'Le cumul',
    `Lis \`n\` puis \`n\` entiers et affiche, sur une ligne, les sommes cumulées : la i-ème valeur affichée est la somme des i premières valeurs lues.`,
    `Algorithme Cumul
Variables
   n, i, x, s : entier
Début
   Lire(n)
   s ← 0
   Pour i de 1 à n Faire
      Lire(x)
      s ← s + x
      ÉcrireSansRetour(s, " ")
   FinPour
   Écrire("")
Fin`, [L([3, 1, 4, 1, 5]), L([-2])], { gen: (r) => L(r.list(r.int(1, 20), -50, 50)) }),
  ch('c-majoritaire', 'tableaux', 3, 'Or', 'L’élément majoritaire',
    `Lis \`n\` (jusqu’à 50 000) puis \`n\` entiers quelconques. Affiche la valeur qui apparaît **plus de n / 2 fois**, ou \`aucun\`. Il existe une méthode en un seul passage et sans tableau auxiliaire (vote de Boyer-Moore), puis une vérification.`,
    `Algorithme Majoritaire
Variables
   n, i, cand, c : entier
   T : tableau[1..n] de entier
Début
${READ}
   c ← 0
   Pour i de 1 à n Faire
      Si c = 0 Alors
         cand ← T[i]
         c ← 1
      SinonSi T[i] = cand Alors
         c ← c + 1
      Sinon
         c ← c - 1
      FinSi
   FinPour
   c ← 0
   Pour i de 1 à n Faire
      Si T[i] = cand Alors
         c ← c + 1
      FinSi
   FinPour
   Si 2 * c > n Alors
      Écrire(cand)
   Sinon
      Écrire("aucun")
   FinSi
Fin`, [L([2, 7, 2, 2, 5, 2]), L([1, 2]), L([4]), L([3, 3, 4, 4])], { gen: (r) => { const n = r.int(30000, 50000); const v = r.int(-1e9, 1e9); return L(Array.from({ length: n }, () => (r() < (r() < 0.5 ? 0.6 : 0.3) ? v : r.int(-1e9, 1e9)))); }, random: 3, limit: 1_000_000, hints: ['Garde un candidat et un compteur : +1 si la valeur est le candidat, −1 sinon ; à 0, change de candidat.', 'Vérifie ensuite que le candidat est bien majoritaire.'] }),
  ch('c-equilibre', 'tableaux', 3, 'Or', 'Le point d’équilibre',
    `Lis \`n\` (jusqu’à 50 000) puis \`n\` entiers. Affiche la première position \`p\` telle que la somme des valeurs avant p est égale à la somme des valeurs après p (sommes vides = 0), ou \`-1\`.`,
    `Algorithme Equilibre
Variables
   n, i, total, gauche, p : entier
   T : tableau[1..n] de entier
Début
${READ}
   total ← 0
   Pour i de 1 à n Faire
      total ← total + T[i]
   FinPour
   gauche ← 0
   p ← -1
   i ← 1
   TantQue i <= n ET p = -1 Faire
      Si gauche = total - gauche - T[i] Alors
         p ← i
      FinSi
      gauche ← gauche + T[i]
      i ← i + 1
   FinTantQue
   Écrire(p)
Fin`, [L([1, 7, 3, 6, 5, 6]), L([1, 2, 3]), L([5]), L([2, -2, 7])], { gen: (r) => L(r.list(r.int(30000, 50000), -3, 3)), random: 3, limit: 1_000_000, hints: ['Calcule d’abord la somme totale.', 'En avançant, somme à droite = total − somme à gauche − T[i].'] }),

  // ───────── Tri et recherche ─────────
  ch('c-k-ieme', 'tris', 3, 'Or', 'Le k-ième plus petit',
    `Lis \`n\` (jusqu’à 5 000), \`n\` entiers, puis \`k\` (1 ≤ k ≤ n). Affiche la k-ième plus petite valeur (avec répétitions).`,
    `Algorithme KIeme

Procédure Fusionner(T : tableau de entier ; g, m, d : entier)
Variables
   A : tableau[1..d - g + 1] de entier
   i, j, k : entier
Début
   i ← g
   j ← m + 1
   k ← 1
   TantQue i <= m OU j <= d Faire
      Si j > d OU (i <= m ET T[i] <= T[j]) Alors
         A[k] ← T[i]
         i ← i + 1
      Sinon
         A[k] ← T[j]
         j ← j + 1
      FinSi
      k ← k + 1
   FinTantQue
   Pour k de 1 à d - g + 1 Faire
      T[g + k - 1] ← A[k]
   FinPour
FinProcédure

Procédure Trier(T : tableau de entier ; g, d : entier)
Variables
   m : entier
Début
   Si g < d Alors
      m ← (g + d) div 2
      Trier(T, g, m)
      Trier(T, m + 1, d)
      Fusionner(T, g, m, d)
   FinSi
FinProcédure

Variables
   n, i, k : entier
   T : tableau[1..n] de entier
Début
${READ}
   Lire(k)
   Trier(T, 1, n)
   Écrire(T[k])
Fin`, [L([7, 2, 9, 2, 5]) + '\n3', L([1]) + '\n1'], { gen: (r) => { const n = r.int(3000, 5000); return L(r.list(n, -1e6, 1e6)) + '\n' + r.int(1, n); }, random: 2, limit: 2_000_000, tags: ['tri'] }),
  ch('c-plus-proches', 'tris', 3, 'Or', 'Les deux plus proches',
    `Lis \`n\` (2 ≤ n ≤ 5 000) puis \`n\` entiers. Affiche la plus petite différence (positive ou nulle) entre deux valeurs à des positions différentes. Comparer toutes les paires sera trop lent : trie d’abord.`,
    `Algorithme PlusProches

Procédure Fusionner(T : tableau de entier ; g, m, d : entier)
Variables
   A : tableau[1..d - g + 1] de entier
   i, j, k : entier
Début
   i ← g
   j ← m + 1
   k ← 1
   TantQue i <= m OU j <= d Faire
      Si j > d OU (i <= m ET T[i] <= T[j]) Alors
         A[k] ← T[i]
         i ← i + 1
      Sinon
         A[k] ← T[j]
         j ← j + 1
      FinSi
      k ← k + 1
   FinTantQue
   Pour k de 1 à d - g + 1 Faire
      T[g + k - 1] ← A[k]
   FinPour
FinProcédure

Procédure Trier(T : tableau de entier ; g, d : entier)
Variables
   m : entier
Début
   Si g < d Alors
      m ← (g + d) div 2
      Trier(T, g, m)
      Trier(T, m + 1, d)
      Fusionner(T, g, m, d)
   FinSi
FinProcédure

Variables
   n, i, best : entier
   T : tableau[1..n] de entier
Début
${READ}
   Trier(T, 1, n)
   best ← T[2] - T[1]
   Pour i de 3 à n Faire
      best ← Min(best, T[i] - T[i - 1])
   FinPour
   Écrire(best)
Fin`, [L([30, 5, 20, 9]), L([1, 1]), L([-5, 10])], { gen: (r) => L(r.list(r.int(3000, 5000), -1e8, 1e8)), random: 2, limit: 2_000_000, tags: ['tri'], hints: ['Une fois trié, les deux plus proches sont forcément voisins.'] }),
  ch('c-camion', 'tris', 4, 'Or', 'La capacité du camion',
    `Un camion doit livrer \`n\` colis **dans l’ordre**, en au plus \`d\` jours ; chaque jour, il emporte des colis consécutifs dont le poids total ne dépasse pas sa capacité. Lis \`n\` et \`d\`, puis les \`n\` poids, et affiche la **capacité minimale** du camion. Indice : cherche la réponse par dichotomie.`,
    `Algorithme Camion
Variables
   n, d, i, g, h, m, jours, charge, rep : entier
   T : tableau[1..n] de entier
Début
   Lire(n, d)
   g ← 0
   h ← 0
   Pour i de 1 à n Faire
      Lire(T[i])
      g ← Max(g, T[i])
      h ← h + T[i]
   FinPour
   rep ← h
   TantQue g <= h Faire
      m ← (g + h) div 2
      jours ← 1
      charge ← 0
      Pour i de 1 à n Faire
         Si charge + T[i] > m Alors
            jours ← jours + 1
            charge ← 0
         FinSi
         charge ← charge + T[i]
      FinPour
      Si jours <= d Alors
         rep ← m
         h ← m - 1
      Sinon
         g ← m + 1
      FinSi
   FinTantQue
   Écrire(rep)
Fin`, ['10 5\n1\n2\n3\n4\n5\n6\n7\n8\n9\n10', '3 3\n5\n5\n5', '4 1\n1\n2\n3\n4'], { gen: (r) => { const n = r.int(1, 2000); return `${n} ${r.int(1, n)}\n${r.list(n, 1, 500).join('\n')}`; }, random: 3, limit: 2_000_000, hints: ['Pour une capacité donnée, on sait vite compter les jours nécessaires (algorithme glouton).', 'Plus la capacité est grande, moins il faut de jours : on peut chercher la plus petite capacité qui marche par dichotomie.'] }),
  ch('c-inversions', 'tris', 4, 'Or', 'Compter les inversions',
    `Une **inversion** est une paire de positions i < j avec T[i] > T[j] (elle mesure le désordre d’un tableau). Lis \`n\` (jusqu’à 6 000) puis \`n\` entiers et affiche le nombre d’inversions. Comparer toutes les paires sera trop lent : adapte le tri fusion.`,
    `Algorithme Inversions

Fonction Fusionner(T : tableau de entier ; g, m, d : entier) : entier
Variables
   A : tableau[1..d - g + 1] de entier
   i, j, k, inv : entier
Début
   i ← g
   j ← m + 1
   k ← 1
   inv ← 0
   TantQue i <= m OU j <= d Faire
      Si j > d OU (i <= m ET T[i] <= T[j]) Alors
         A[k] ← T[i]
         i ← i + 1
      Sinon
         A[k] ← T[j]
         inv ← inv + m - i + 1
         j ← j + 1
      FinSi
      k ← k + 1
   FinTantQue
   Pour k de 1 à d - g + 1 Faire
      T[g + k - 1] ← A[k]
   FinPour
   Retourner inv
FinFonction

Fonction Compter(T : tableau de entier ; g, d : entier) : entier
Variables
   m, a, b : entier
Début
   Si g >= d Alors
      Retourner 0
   FinSi
   m ← (g + d) div 2
   a ← Compter(T, g, m)
   b ← Compter(T, m + 1, d)
   Retourner a + b + Fusionner(T, g, m, d)
FinFonction

Variables
   n, i : entier
   T : tableau[1..n] de entier
Début
${READ}
   Écrire(Compter(T, 1, n))
Fin`, [L([2, 4, 1, 3, 5]), L([5, 4, 3, 2, 1]), L([1])], { gen: (r) => L(r.list(r.int(5000, 6000), 0, 1e6)), random: 2, limit: 2_500_000, tags: ['tri', 'recursion'], hints: ['Pendant la fusion, quand un élément de droite passe avant, il est inférieur à tous les éléments restants à gauche : cela fait m − i + 1 inversions d’un coup.'] }),
  ch('c-tri-longueur', 'tris', 2, 'Or', 'Trier par longueur',
    `Lis \`n\` puis \`n\` mots. Affiche-les du plus court au plus long, un par ligne ; deux mots de même longueur gardent leur ordre de départ.`,
    `Algorithme TriLongueur
Variables
   n, i, j : entier
   x : chaîne
   T : tableau[1..n] de chaîne
Début
${READ}
   Pour i de 2 à n Faire
      x ← T[i]
      j ← i - 1
      TantQue j >= 1 ET Longueur(T[j]) > Longueur(x) Faire
         T[j + 1] ← T[j]
         j ← j - 1
      FinTantQue
      T[j + 1] ← x
   FinPour
   Pour i de 1 à n Faire
      Écrire(T[i])
   FinPour
Fin`, [L(['algorithme', 'pile', 'tri', 'file', 'graphe'])], { gen: (r) => L(Array.from({ length: r.int(1, 15) }, () => r.word(1, 9))), tags: ['tri'] }),

  // ───────── Récursivité ─────────
  ch('c-sous-ensembles', 'recursion', 3, 'Argent', 'Tous les sous-ensembles',
    `Lis \`n\` (1 à 10) et affiche tous les sous-ensembles de {1, …, n} : pour chacun, ses éléments en ordre croissant sur une ligne, l’ensemble vide étant la ligne \`{}\`. Ordre : on décide d’abord d’exclure, puis d’inclure 1, puis 2… (pour n = 2 : \`{}\`, \`2\`, \`1\`, \`1 2\`).`,
    `Algorithme SousEnsembles

Procédure Generer(i, n : entier ; s : chaîne)
Début
   Si i > n Alors
      Si s = "" Alors
         Écrire("{}")
      Sinon
         Écrire(s)
      FinSi
   Sinon
      Generer(i + 1, n, s)
      Si s = "" Alors
         Generer(i + 1, n, VersChaîne(i))
      Sinon
         Generer(i + 1, n, s + " " + VersChaîne(i))
      FinSi
   FinSi
FinProcédure

Variables
   n : entier
Début
   Lire(n)
   Generer(1, n, "")
Fin`, ['2', '1', '3'], { gen: (r) => `${r.int(1, 10)}`, tags: ['recursion'], limit: 3_000_000 }),
  ch('c-chemins', 'recursion', 2, 'Argent', 'Les chemins de la grille',
    `Dans une grille de \`l × c\` cases (jusqu’à 16 × 16), on part du coin en haut à gauche et on va au coin en bas à droite en ne se déplaçant que vers la **droite** ou vers le **bas**. Lis \`l\` et \`c\` et affiche le nombre de chemins possibles.`,
    `Algorithme Chemins
Variables
   l, c, i, j : entier
   W : tableau[1..l, 1..c] de entier
Début
   Lire(l, c)
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Si i = 1 OU j = 1 Alors
            W[i, j] ← 1
         Sinon
            W[i, j] ← W[i - 1, j] + W[i, j - 1]
         FinSi
      FinPour
   FinPour
   Écrire(W[l, c])
Fin`, ['3 3', '1 5', '16 16'], { gen: (r) => `${r.int(1, 16)} ${r.int(1, 16)}`, tags: ['recursion'], hints: ['On arrive sur une case soit depuis celle du dessus, soit depuis celle de gauche.', 'La récursivité naïve recalcule beaucoup : range les résultats dans un tableau.'] }),
  ch('c-palindrome-rec', 'recursion', 1, 'Argent', 'Palindrome récursif',
    `Écris une fonction **récursive** \`EstPal(s : chaîne ; i, j : entier) : booléen\` qui teste si s est un palindrome entre les positions i et j. Lis un mot et affiche \`oui\` ou \`non\`.`,
    `Algorithme PalRec

Fonction EstPal(s : chaîne ; i, j : entier) : booléen
Début
   Si i >= j Alors
      Retourner Vrai
   FinSi
   Si s[i] <> s[j] Alors
      Retourner Faux
   FinSi
   Retourner EstPal(s, i + 1, j - 1)
FinFonction

Variables
   m : chaîne
Début
   Lire(m)
   Si EstPal(m, 1, Longueur(m)) Alors
      Écrire("oui")
   Sinon
      Écrire("non")
   FinSi
Fin`, ['radar', 'algo', 'a', 'abba'], { gen: (r) => { const w = r.word(1, 8); return r() < 0.5 ? w + w.split('').reverse().join('') : w; }, tags: ['recursion'] }),
  ch('c-parentheses', 'recursion', 3, 'Platine', 'Générer les parenthésages',
    `Lis \`n\` (1 à 8) et affiche, un par ligne, tous les mots bien parenthésés formés de n parenthèses ouvrantes et n fermantes, dans l’ordre où « ( » passe avant « ) ».`,
    `Algorithme Parenthesages

Procédure Gen(o, f, n : entier ; s : chaîne)
Début
   Si Longueur(s) = 2 * n Alors
      Écrire(s)
   Sinon
      Si o < n Alors
         Gen(o + 1, f, n, s + "(")
      FinSi
      Si f < o Alors
         Gen(o, f + 1, n, s + ")")
      FinSi
   FinSi
FinProcédure

Variables
   n : entier
Début
   Lire(n)
   Gen(0, 0, n, "")
Fin`, ['3', '1', '4'], { gen: (r) => `${r.int(1, 8)}`, tags: ['recursion'], limit: 3_000_000, hints: ['On peut ajouter « ( » tant qu’on en a ouvert moins de n.', 'On peut ajouter « ) » tant qu’on a fermé moins qu’ouvert.'] }),
  ch('c-pascal', 'recursion', 2, 'Argent', 'Le triangle de Pascal',
    `Lis \`n\` (0 à 30) et affiche la ligne n du triangle de Pascal (la ligne 0 est \`1\`, la ligne 3 est \`1 3 3 1\`).`,
    `Algorithme Pascal
Variables
   n, i, j : entier
   P : tableau[0..n] de entier
Début
   Lire(n)
   P[0] ← 1
   Pour i de 1 à n Faire
      P[i] ← 1
      Pour j de i - 1 à 1 pas -1 Faire
         P[j] ← P[j] + P[j - 1]
      FinPour
   FinPour
   Pour i de 0 à n Faire
      ÉcrireSansRetour(P[i], " ")
   FinPour
   Écrire("")
Fin`, ['3', '0', '10', '30'], { gen: (r) => `${r.int(0, 30)}`, hints: ['Chaque nombre est la somme des deux nombres au-dessus de lui.'] }),

  // ───────── Grilles et matrices ─────────
  ch('c-spirale', 'grilles', 3, 'Platine', 'La spirale',
    `Lis une matrice \`l × c\` et affiche ses valeurs sur une ligne en la parcourant **en spirale** : la première ligne de gauche à droite, puis la dernière colonne vers le bas, la dernière ligne vers la gauche, la première colonne vers le haut, et ainsi de suite vers l’intérieur.`,
    `Algorithme Spirale
Variables
   l, c, i, j, h, b, g, d : entier
   M : tableau[1..l, 1..c] de entier
Début
   Lire(l, c)
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Lire(M[i, j])
      FinPour
   FinPour
   h ← 1
   b ← l
   g ← 1
   d ← c
   TantQue h <= b ET g <= d Faire
      Pour j de g à d Faire
         ÉcrireSansRetour(M[h, j], " ")
      FinPour
      Pour i de h + 1 à b Faire
         ÉcrireSansRetour(M[i, d], " ")
      FinPour
      Si h < b Alors
         Pour j de d - 1 à g pas -1 Faire
            ÉcrireSansRetour(M[b, j], " ")
         FinPour
      FinSi
      Si g < d Alors
         Pour i de b - 1 à h + 1 pas -1 Faire
            ÉcrireSansRetour(M[i, g], " ")
         FinPour
      FinSi
      h ← h + 1
      b ← b - 1
      g ← g + 1
      d ← d - 1
   FinTantQue
   Écrire("")
Fin`, ['3 4\n1 2 3 4\n5 6 7 8\n9 10 11 12', '1 3\n1 2 3', '3 1\n1\n2\n3', '2 2\n1 2\n3 4'], { gen: (r) => { const l = r.int(1, 8), c = r.int(1, 8); return `${l} ${c}\n${mat(r, l, c, 0, 99).join('\n')}`; }, random: 4, hints: ['Garde quatre bornes (haut, bas, gauche, droite) et resserre-les après chaque tour.', 'Attention aux matrices d’une seule ligne ou d’une seule colonne.'] }),
  ch('c-rotation-matrice', 'grilles', 2, 'Platine', 'Faire pivoter une image',
    `Lis \`n\` puis une matrice carrée \`n × n\` et affiche-la tournée d’un quart de tour dans le sens des aiguilles d’une montre.`,
    `Algorithme Pivoter
Variables
   n, i, j : entier
   M : tableau[1..n, 1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Pour j de 1 à n Faire
         Lire(M[i, j])
      FinPour
   FinPour
   Pour i de 1 à n Faire
      Pour j de 1 à n Faire
         ÉcrireSansRetour(M[n + 1 - j, i], " ")
      FinPour
      Écrire("")
   FinPour
Fin`, ['3\n1 2 3\n4 5 6\n7 8 9', '1\n5'], { gen: (r) => { const n = r.int(1, 7); return `${n}\n${mat(r, n, n, 0, 99).join('\n')}`; }, hints: ['La case (i, j) du résultat vient de la case (n + 1 − j, i) de départ.'] }),
  ch('c-morpion', 'grilles', 2, 'Platine', 'Qui a gagné au morpion ?',
    `Lis une grille de morpion (3 lignes de 3 caractères parmi \`X\`, \`O\` et \`.\`). Affiche \`X\` ou \`O\` si l’un des joueurs a aligné trois symboles (ligne, colonne ou diagonale), sinon \`nul\` si la grille est pleine, sinon \`en cours\`. Une grille ne contient jamais deux gagnants.`,
    `Algorithme Morpion
Variables
   G : tableau[1..3] de chaîne
   i : entier
   r : chaîne
   plein : booléen
Début
   Pour i de 1 à 3 Faire
      Lire(G[i])
   FinPour
   r ← ""
   Pour i de 1 à 3 Faire
      Si G[i][1] <> "." ET G[i][1] = G[i][2] ET G[i][2] = G[i][3] Alors
         r ← G[i][1]
      FinSi
      Si G[1][i] <> "." ET G[1][i] = G[2][i] ET G[2][i] = G[3][i] Alors
         r ← G[1][i]
      FinSi
   FinPour
   Si G[2][2] <> "." ET ((G[1][1] = G[2][2] ET G[2][2] = G[3][3]) OU (G[1][3] = G[2][2] ET G[2][2] = G[3][1])) Alors
      r ← G[2][2]
   FinSi
   plein ← Position(G[1] + G[2] + G[3], ".") = 0
   Si r <> "" Alors
      Écrire(r)
   SinonSi plein Alors
      Écrire("nul")
   Sinon
      Écrire("en cours")
   FinSi
Fin`, ['XOX\nOXO\nOOX', 'XOX\nXOO\nOXX', 'X..\n.O.\n...', 'OOO\nX.X\nX..']),
  ch('c-sudoku-valide', 'grilles', 2, 'Platine', 'Grille de Sudoku valide ?',
    `Lis une grille de Sudoku remplie (9 lignes de 9 chiffres collés) et affiche \`valide\` si chaque ligne, colonne et carré 3 × 3 contient les chiffres de 1 à 9, sinon \`invalide\`.`,
    `Algorithme SudokuValide
Variables
   G : tableau[1..9, 1..9] de entier
   vu : tableau[1..9] de booléen
   ligne : chaîne
   i, j, k, b, x : entier
   ok : booléen
Début
   Pour i de 1 à 9 Faire
      Lire(ligne)
      Pour j de 1 à 9 Faire
         G[i, j] ← Code(ligne[j]) - Code("0")
      FinPour
   FinPour
   ok ← Vrai
   Pour k de 1 à 27 Faire
      Pour x de 1 à 9 Faire
         vu[x] ← Faux
      FinPour
      Pour x de 1 à 9 Faire
         Si k <= 9 Alors
            i ← k
            j ← x
         SinonSi k <= 18 Alors
            i ← x
            j ← k - 9
         Sinon
            b ← k - 19
            i ← (b div 3) * 3 + (x - 1) div 3 + 1
            j ← (b mod 3) * 3 + (x - 1) mod 3 + 1
         FinSi
         Si G[i, j] < 1 OU G[i, j] > 9 Alors
            ok ← Faux
         SinonSi vu[G[i, j]] Alors
            ok ← Faux
         Sinon
            vu[G[i, j]] ← Vrai
         FinSi
      FinPour
   FinPour
   Si ok Alors
      Écrire("valide")
   Sinon
      Écrire("invalide")
   FinSi
Fin`, ['534678912\n672195348\n198342567\n859761423\n426853791\n713924856\n961537284\n287419635\n345286179', '534678912\n672195348\n198342567\n859761423\n426853791\n713924856\n961537284\n287419635\n345286197']),
  ch('c-demineur', 'grilles', 2, 'Platine', 'Le démineur',
    `Lis \`l\` et \`c\` puis une grille de \`*\` (mines) et de \`.\` (cases vides). Affiche la grille où chaque case vide est remplacée par le nombre de mines parmi ses 8 voisines (les mines restent \`*\`).`,
    `Algorithme Demineur
Variables
   l, c, i, j, a, b, n : entier
   ligne : chaîne
   G : tableau[0..l + 1, 0..c + 1] de caractère
Début
   Lire(l, c)
   Pour i de 0 à l + 1 Faire
      Pour j de 0 à c + 1 Faire
         G[i, j] ← "."
      FinPour
   FinPour
   Pour i de 1 à l Faire
      Lire(ligne)
      Pour j de 1 à c Faire
         G[i, j] ← ligne[j]
      FinPour
   FinPour
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Si G[i, j] = "*" Alors
            ÉcrireSansRetour("*")
         Sinon
            n ← 0
            Pour a de i - 1 à i + 1 Faire
               Pour b de j - 1 à j + 1 Faire
                  Si G[a, b] = "*" Alors
                     n ← n + 1
                  FinSi
               FinPour
            FinPour
            ÉcrireSansRetour(n)
         FinSi
      FinPour
      Écrire("")
   FinPour
Fin`, ['3 4\n*...\n..*.\n....', '1 1\n*'], { gen: (r) => { const l = r.int(1, 10), c = r.int(1, 10); return `${l} ${c}\n${Array.from({ length: l }, () => Array.from({ length: c }, () => (r() < 0.25 ? '*' : '.')).join('')).join('\n')}`; }, hints: ['Une bordure de cases vides autour de la grille évite de tester les bords.'] }),

  // ───────── Graphes ─────────
  ch('c-cycle', 'graphes', 3, 'Expert', 'Y a-t-il un cycle ?',
    `Lis un graphe non orienté (\`n m\` puis \`m\` arêtes \`u v\`, sans doublon, n ≤ 1 000) et affiche \`oui\` s’il contient un cycle, sinon \`non\`.`,
    `Algorithme Cycle

Fonction Trouver(x : entier ; P : tableau de entier) : entier
Début
   Si P[x] <> x Alors
      P[x] ← Trouver(P[x], P)
   FinSi
   Retourner P[x]
FinFonction

Variables
   n, m, i, u, v, a, b : entier
   P : tableau[1..n] de entier
   cyc : booléen
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      P[i] ← i
   FinPour
   cyc ← Faux
   Pour i de 1 à m Faire
      Lire(u, v)
      a ← Trouver(u, P)
      b ← Trouver(v, P)
      Si a = b Alors
         cyc ← Vrai
      Sinon
         P[a] ← b
      FinSi
   FinPour
   Si cyc Alors
      Écrire("oui")
   Sinon
      Écrire("non")
   FinSi
Fin`, ['4 3\n1 2\n2 3\n3 1', '4 3\n1 2\n2 3\n3 4', '1 0'], { gen: (r) => { const n = r.int(2, 200); return edges(r, n, r.int(0, n + 1)); }, tags: ['graphe'], hints: ['Avec Union-Find : une arête dont les deux extrémités sont déjà reliées ferme un cycle.'] }),
  ch('c-biparti', 'graphes', 3, 'Expert', 'Deux équipes',
    `Peut-on répartir les sommets d’un graphe non orienté en deux équipes, de sorte que chaque arête relie deux équipes différentes ? Lis le graphe (n ≤ 200) et affiche \`oui\` ou \`non\`.`,
    `Algorithme Biparti
Variables
   n, m, i, j, k, u, v, tete, queue, s : entier
   A : tableau[1..n, 1..n] de entier
   C, F : tableau[1..n] de entier
   ok : booléen
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      C[i] ← -1
      Pour j de 1 à n Faire
         A[i, j] ← 0
      FinPour
   FinPour
   Pour k de 1 à m Faire
      Lire(u, v)
      A[u, v] ← 1
      A[v, u] ← 1
   FinPour
   ok ← Vrai
   Pour s de 1 à n Faire
      Si C[s] = -1 Alors
         C[s] ← 0
         F[1] ← s
         tete ← 1
         queue ← 1
         TantQue tete <= queue Faire
            u ← F[tete]
            tete ← tete + 1
            Pour v de 1 à n Faire
               Si A[u, v] = 1 Alors
                  Si C[v] = -1 Alors
                     C[v] ← 1 - C[u]
                     queue ← queue + 1
                     F[queue] ← v
                  SinonSi C[v] = C[u] Alors
                     ok ← Faux
                  FinSi
               FinSi
            FinPour
         FinTantQue
      FinSi
   FinPour
   Si ok Alors
      Écrire("oui")
   Sinon
      Écrire("non")
   FinSi
Fin`, ['4 4\n1 2\n2 3\n3 4\n4 1', '3 3\n1 2\n2 3\n3 1', '2 0'], { gen: (r) => { const n = r.int(2, 60); return edges(r, n, r.int(0, n * 2)); }, tags: ['graphe'], limit: 3_000_000, hints: ['Colore chaque composante par un parcours en largeur : un voisin reçoit la couleur opposée.', 'Si deux voisins ont la même couleur, c’est impossible.'] }),
  ch('c-topo', 'graphes', 3, 'Expert', 'L’ordre des cours',
    `Certains cours doivent être suivis avant d’autres : une arête \`u v\` signifie « u avant v ». Lis le graphe orienté (n ≤ 200) et affiche un ordre de tous les cours qui respecte les contraintes en choisissant toujours **le plus petit numéro disponible**, ou \`impossible\` s’il y a un cycle.`,
    `Algorithme Topo
Variables
   n, m, i, j, k, u, v, x : entier
   ordre : chaîne
   A : tableau[1..n, 1..n] de entier
   E : tableau[1..n] de entier
   fait : tableau[1..n] de booléen
   ok : booléen
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      E[i] ← 0
      fait[i] ← Faux
      Pour j de 1 à n Faire
         A[i, j] ← 0
      FinPour
   FinPour
   Pour k de 1 à m Faire
      Lire(u, v)
      A[u, v] ← 1
      E[v] ← E[v] + 1
   FinPour
   ok ← Vrai
   ordre ← ""
   Pour k de 1 à n Faire
      x ← 0
      Pour i de n à 1 pas -1 Faire
         Si NON fait[i] ET E[i] = 0 Alors
            x ← i
         FinSi
      FinPour
      Si x = 0 Alors
         ok ← Faux
      Sinon
         fait[x] ← Vrai
         ordre ← ordre + VersChaîne(x) + " "
         Pour v de 1 à n Faire
            Si A[x, v] = 1 Alors
               E[v] ← E[v] - 1
            FinSi
         FinPour
      FinSi
   FinPour
   Si ok Alors
      Écrire(ordre)
   Sinon
      Écrire("impossible")
   FinSi
Fin`, ['4 3\n2 1\n3 1\n4 3', '3 3\n1 2\n2 3\n3 1'], {
    gen: (r) => { const n = r.int(2, 30); const out = []; const seen = new Set(); for (let k = 0; k < r.int(0, n * 2); k++) { let u = r.int(1, n), v = r.int(1, n); if (u === v) continue; if (r() < 0.9 && u > v) [u, v] = [v, u]; const key = `${u}-${v}`; if (seen.has(key)) continue; seen.add(key); out.push(`${u} ${v}`); } return `${n} ${out.length}\n${out.join('\n')}`.trim(); },
    tags: ['graphe'], limit: 3_000_000,
    hints: ['Compte pour chaque cours le nombre de prérequis restants.', 'À chaque étape, prends le plus petit cours sans prérequis restant, puis retire-le du graphe.'],
  }),
  ch('c-hauteur', 'graphes', 2, 'Expert', 'La hauteur de l’arbre généalogique',
    `Un arbre généalogique de \`n\` personnes est donné par le tableau des parents : \`P[i]\` est le parent de la personne i, et vaut 0 pour l’ancêtre. Lis \`n\` puis les \`n\` valeurs P[1] … P[n] et affiche le nombre de générations (la hauteur de l’arbre, au moins 1).`,
    `Algorithme Hauteur
Variables
   n, i, x, h, best : entier
   P : tableau[1..n] de entier
Début
${READ.replace(/T\[/g, 'P[')}
   best ← 0
   Pour i de 1 à n Faire
      h ← 1
      x ← i
      TantQue P[x] <> 0 Faire
         x ← P[x]
         h ← h + 1
      FinTantQue
      best ← Max(best, h)
   FinPour
   Écrire(best)
Fin`, [L([0, 1, 1, 2, 4]), L([0]), L([2, 3, 0])], { gen: (r) => { const n = r.int(1, 300); const P = [0]; for (let i = 2; i <= n; i++) P.push(r.int(1, i - 1)); const perm = r.shuffle(Array.from({ length: n }, (_, i) => i + 1)); const Q = Array(n); for (let i = 0; i < n; i++) Q[perm[i] - 1] = P[i] ? perm[P[i] - 1] : 0; return L(Q); }, tags: ['graphe'] }),
  ch('c-cavalier', 'graphes', 4, 'Expert', 'Le cavalier',
    `Sur un échiquier \`n × n\` (n ≤ 60), un cavalier se déplace en « L » (2 cases dans une direction puis 1 perpendiculairement). Lis \`n\`, puis la case de départ \`x1 y1\` et la case d’arrivée \`x2 y2\` (de 1 à n), et affiche le nombre minimal de sauts.`,
    `Algorithme Cavalier
Variables
   n, x1, y1, x2, y2, k, x, y, nx, ny, tete, queue : entier
   D : tableau[1..n, 1..n] de entier
   QX, QY : tableau[1..n * n] de entier
   DX, DY : tableau[1..8] de entier
Début
   Lire(n)
   Lire(x1, y1)
   Lire(x2, y2)
   DX[1] ← 1
   DY[1] ← 2
   DX[2] ← 2
   DY[2] ← 1
   DX[3] ← 2
   DY[3] ← -1
   DX[4] ← 1
   DY[4] ← -2
   DX[5] ← -1
   DY[5] ← -2
   DX[6] ← -2
   DY[6] ← -1
   DX[7] ← -2
   DY[7] ← 1
   DX[8] ← -1
   DY[8] ← 2
   Pour x de 1 à n Faire
      Pour y de 1 à n Faire
         D[x, y] ← -1
      FinPour
   FinPour
   D[x1, y1] ← 0
   QX[1] ← x1
   QY[1] ← y1
   tete ← 1
   queue ← 1
   TantQue tete <= queue Faire
      x ← QX[tete]
      y ← QY[tete]
      tete ← tete + 1
      Pour k de 1 à 8 Faire
         nx ← x + DX[k]
         ny ← y + DY[k]
         Si nx >= 1 ET nx <= n ET ny >= 1 ET ny <= n Alors
            Si D[nx, ny] = -1 Alors
               D[nx, ny] ← D[x, y] + 1
               queue ← queue + 1
               QX[queue] ← nx
               QY[queue] ← ny
            FinSi
         FinSi
      FinPour
   FinTantQue
   Écrire(D[x2, y2])
Fin`, ['8\n1 1\n8 8', '5\n3 3\n3 3', '4\n1 1\n2 2'], { gen: (r) => { const n = r.int(4, 60); return `${n}\n${r.int(1, n)} ${r.int(1, n)}\n${r.int(1, n)} ${r.int(1, n)}`; }, tags: ['graphe'], limit: 3_000_000, hints: ['Chaque case est un sommet ; les 8 sauts possibles sont ses voisins.', 'Le parcours en largeur donne le nombre minimal de sauts.'] }),

  // ───────── Optimisation ─────────
  ch('c-lis', 'optim', 3, 'Expert', 'La plus longue sous-suite croissante',
    `Lis \`n\` (jusqu’à 800) puis \`n\` entiers. Affiche la longueur de la plus longue sous-suite **strictement croissante** (pas forcément contiguë). Pour 3, 1, 4, 1, 5, 9, 2, 6 : la réponse est 4 (1, 4, 5, 9).`,
    `Algorithme LIS
Variables
   n, i, j, best : entier
   T, Lg : tableau[1..n] de entier
Début
${READ}
   best ← 0
   Pour i de 1 à n Faire
      Lg[i] ← 1
      Pour j de 1 à i - 1 Faire
         Si T[j] < T[i] ET Lg[j] + 1 > Lg[i] Alors
            Lg[i] ← Lg[j] + 1
         FinSi
      FinPour
      best ← Max(best, Lg[i])
   FinPour
   Écrire(best)
Fin`, [L([3, 1, 4, 1, 5, 9, 2, 6]), L([5]), L([3, 3, 3])], { gen: (r) => L(r.list(r.int(1, 800), 0, 1000)), limit: 3_000_000, hints: ['Lg[i] = longueur de la plus longue sous-suite croissante qui finit en i.'] }),
  ch('c-grille-max', 'optim', 3, 'Expert', 'La récolte maximale',
    `Un robot traverse un champ de \`l × c\` cases (jusqu’à 100 × 100) du coin en haut à gauche au coin en bas à droite, en allant uniquement vers la droite ou vers le bas. Chaque case contient un nombre de mangues. Lis \`l\`, \`c\` puis le champ et affiche le nombre maximal de mangues récoltées (cases de départ et d’arrivée comprises).`,
    `Algorithme Recolte
Variables
   l, c, i, j : entier
   M, B : tableau[1..l, 1..c] de entier
Début
   Lire(l, c)
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Lire(M[i, j])
      FinPour
   FinPour
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Si i = 1 ET j = 1 Alors
            B[i, j] ← M[i, j]
         SinonSi i = 1 Alors
            B[i, j] ← B[i, j - 1] + M[i, j]
         SinonSi j = 1 Alors
            B[i, j] ← B[i - 1, j] + M[i, j]
         Sinon
            B[i, j] ← Max(B[i - 1, j], B[i, j - 1]) + M[i, j]
         FinSi
      FinPour
   FinPour
   Écrire(B[l, c])
Fin`, ['3 3\n1 3 1\n1 5 1\n4 2 1', '1 1\n7'], { gen: (r) => { const l = r.int(1, 100), c = r.int(1, 100); return `${l} ${c}\n${mat(r, l, c, 0, 9).join('\n')}`; }, limit: 2_000_000, hints: ['B[i, j] = meilleure récolte pour arriver en (i, j) : on vient du dessus ou de la gauche.'] }),
  ch('c-facons', 'optim', 3, 'Expert', 'De combien de façons ?',
    `Lis \`k\` valeurs de pièces (quantité illimitée) puis une somme \`s\` (jusqu’à 5 000). Affiche le nombre de façons différentes de former s (l’ordre des pièces ne compte pas : 2 + 1 et 1 + 2 sont la même façon).`,
    `Algorithme Facons
Variables
   k, s, i, x : entier
   P : tableau[1..k] de entier
   W : tableau[0..s] de entier
Début
   Lire(k)
   Pour i de 1 à k Faire
      Lire(P[i])
   FinPour
   Lire(s)
   W[0] ← 1
   Pour x de 1 à s Faire
      W[x] ← 0
   FinPour
   Pour i de 1 à k Faire
      Pour x de P[i] à s Faire
         W[x] ← W[x] + W[x - P[i]]
      FinPour
   FinPour
   Écrire(W[s])
Fin`, ['3\n1\n2\n5\n5', '1\n3\n7', '4\n5\n10\n25\n50\n100'], { gen: (r) => { const c = [...new Set(r.list(r.int(1, 5), 1, 60))]; return `${c.length}\n${c.join('\n')}\n${r.int(0, 300)}`; }, hints: ['Traite les pièces une par une : la boucle sur les pièces est à l’extérieur, ce qui évite de compter deux fois le même ensemble.'] }),
  ch('c-activites', 'optim', 3, 'Or', 'Le maximum de réunions',
    `Une salle reçoit \`n\` demandes de réunion \`début fin\` (la réunion occupe la salle de début à fin ; une réunion peut commencer exactement quand une autre finit). Lis \`n\` (jusqu’à 2 000) puis les demandes et affiche le nombre maximal de réunions acceptables sans chevauchement. Indice glouton : choisis toujours la réunion qui **finit le plus tôt**.`,
    `Algorithme Activites
Variables
   n, i, j, t, c, last : entier
   D, F : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(D[i], F[i])
   FinPour
   Pour i de 2 à n Faire
      j ← i
      TantQue j > 1 ET F[j - 1] > F[j] Faire
         t ← F[j]
         F[j] ← F[j - 1]
         F[j - 1] ← t
         t ← D[j]
         D[j] ← D[j - 1]
         D[j - 1] ← t
         j ← j - 1
      FinTantQue
   FinPour
   c ← 0
   last ← -1
   Pour i de 1 à n Faire
      Si D[i] >= last Alors
         c ← c + 1
         last ← F[i]
      FinSi
   FinPour
   Écrire(c)
Fin`, ['5\n1 4\n3 5\n0 6\n5 7\n8 9', '1\n2 3', '3\n1 2\n2 3\n3 4'], { gen: (r) => { const n = r.int(1, 300); return `${n}\n${Array.from({ length: n }, () => { const a = r.int(0, 1000); return `${a} ${a + r.int(1, 100)}`; }).join('\n')}`; }, limit: 3_000_000, tags: ['tri'] }),
  ch('c-partage', 'optim', 4, 'Expert', 'Le partage équitable',
    `Deux frères héritent de \`n\` objets de valeurs entières (n ≤ 100, chaque valeur ≤ 100). Peut-on les partager en deux lots de même valeur totale ? Lis \`n\` puis les valeurs et affiche \`oui\` ou \`non\`.`,
    `Algorithme Partage
Variables
   n, i, s, c, v : entier
   T : tableau[1..n] de entier
   Pos : tableau[0..10000] de booléen
Début
${READ}
   s ← 0
   Pour i de 1 à n Faire
      s ← s + T[i]
   FinPour
   Si s mod 2 = 1 Alors
      Écrire("non")
   Sinon
      Pour c de 0 à s div 2 Faire
         Pos[c] ← Faux
      FinPour
      Pos[0] ← Vrai
      Pour i de 1 à n Faire
         v ← T[i]
         Pour c de s div 2 à v pas -1 Faire
            Si Pos[c - v] Alors
               Pos[c] ← Vrai
            FinSi
         FinPour
      FinPour
      Si Pos[s div 2] Alors
         Écrire("oui")
      Sinon
         Écrire("non")
      FinSi
   FinSi
Fin`, [L([1, 5, 11, 5]), L([1, 2, 3, 5]), L([7]), L([4, 4])], { gen: (r) => L(r.list(r.int(1, 100), 1, 100)), random: 4, limit: 2_000_000, hints: ['Il faut une somme totale paire, puis trouver un sous-ensemble de somme moitié.', 'Pos[c] = Vrai si on peut atteindre exactement la valeur c avec les objets vus.'] }),

  // ───────── Ingénierie ─────────
  ch('c-poutre', 'ingenierie', 2, 'Novice', 'La poutre sur deux appuis',
    `Une poutre de portée \`L\` (m) repose sur deux appuis A et B. Une charge ponctuelle \`P\` (kN) est appliquée à la distance \`a\` de l’appui A (0 < a < L). Les réactions valent R_A = P·(L − a)/L et R_B = P·a/L, et le moment fléchissant maximal vaut M = P·a·(L − a)/L. Lis \`L\`, \`P\` et \`a\` et affiche, arrondis à 3 chiffres :

\`\`\`text
RA : 6
RB : 4
Mmax : 14.4
\`\`\``,
    `Algorithme Poutre
Variables
   lg, p, a : réel
Début
   Lire(lg, p, a)
   Écrire("RA : ", Arrondi(p * (lg - a) / lg, 3))
   Écrire("RB : ", Arrondi(p * a / lg, 3))
   Écrire("Mmax : ", Arrondi(p * a * (lg - a) / lg, 3))
Fin`, ['6 10 2.4', '5 1 2.5', '10.5 37.2 1.25'], { gen: (r) => { const L2 = r.int(2, 30); return `${L2} ${r.int(1, 200)} ${r.int(1, L2 * 10 - 1) / 10}`; } }),
  ch('c-interpolation', 'ingenierie', 2, 'Bronze', 'L’interpolation linéaire',
    `Une table de valeurs mesurées (par exemple la résistance du béton selon son âge) donne \`n\` points (x, y) **triés par x croissant**. Lis \`n\`, les \`n\` lignes \`x y\`, puis une valeur \`x\` comprise entre le premier et le dernier x. Affiche y estimé par **interpolation linéaire** entre les deux points qui encadrent x, arrondi à 3 chiffres.`,
    `Algorithme Interpolation
Variables
   n, i : entier
   x : réel
   X, Y : tableau[1..n] de réel
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(X[i], Y[i])
   FinPour
   Lire(x)
   i ← 1
   TantQue i < n - 1 ET X[i + 1] < x Faire
      i ← i + 1
   FinTantQue
   Écrire(Arrondi(Y[i] + (x - X[i]) * (Y[i + 1] - Y[i]) / (X[i + 1] - X[i]), 3))
Fin`, ['4\n3 10\n7 20\n14 26\n28 30\n10', '2\n0 0\n10 100\n2.5', '3\n1 5\n2 5\n3 9\n3'], { gen: (r) => { const n = r.int(2, 10); const xs = [...new Set(r.list(n * 2, 0, 100))].sort((a, b) => a - b).slice(0, n); if (xs.length < 2) xs.push(xs[0] + 5); return `${xs.length}\n${xs.map((x) => `${x} ${r.int(0, 50)}`).join('\n')}\n${r.int(xs[0] * 10, xs[xs.length - 1] * 10) / 10}`; }, hints: ['Trouve i tel que X[i] ≤ x ≤ X[i + 1].', 'y = Y[i] + (x − X[i]) × (Y[i + 1] − Y[i]) / (X[i + 1] − X[i]).'] }),
  ch('c-regression', 'ingenierie', 3, 'Bronze', 'La droite des moindres carrés',
    `Lis \`n\` (au moins 2) points de mesure \`x y\` (les x ne sont pas tous égaux). Calcule la droite y = a·x + b qui approche le mieux les points (méthode des moindres carrés) :

a = (n·Σxy − Σx·Σy) / (n·Σx² − (Σx)²) et b = (Σy − a·Σx) / n.

Affiche a puis b, arrondis à 4 chiffres, sur deux lignes : \`a : 2\` et \`b : 1\`.`,
    `Algorithme MoindresCarres
Variables
   n, i : entier
   x, y, sx, sy, sxy, sxx, a, b : réel
Début
   Lire(n)
   sx ← 0
   sy ← 0
   sxy ← 0
   sxx ← 0
   Pour i de 1 à n Faire
      Lire(x, y)
      sx ← sx + x
      sy ← sy + y
      sxy ← sxy + x * y
      sxx ← sxx + x * x
   FinPour
   a ← (n * sxy - sx * sy) / (n * sxx - sx * sx)
   b ← (sy - a * sx) / n
   Écrire("a : ", Arrondi(a, 4))
   Écrire("b : ", Arrondi(b, 4))
Fin`, ['3\n0 1\n1 3\n2 5', '4\n1 2\n2 3\n3 5\n4 4', '2\n0 0\n10 5'], { gen: (r) => { const n = r.int(2, 15); const out = []; while (out.length < n) { const x = r.int(0, 40); if (out.length === 1 && x === Number(out[0].split(' ')[0])) continue; out.push(`${x} ${r.int(-50, 50)}`); } return L(out); } }),
  ch('c-bissection', 'ingenierie', 3, 'Or', 'La racine par dichotomie',
    `On cherche la racine du polynôme f(x) = x³ + p·x + q entre \`a\` et \`b\`, en sachant que f(a) et f(b) sont de signes opposés. Lis \`p\`, \`q\`, \`a\` et \`b\` et trouve la racine par **dichotomie** (en coupant l’intervalle en deux 100 fois). Affiche-la arrondie à 6 chiffres.`,
    `Algorithme Bissection

Fonction F(x, p, q : réel) : réel
Début
   Retourner x * x * x + p * x + q
FinFonction

Variables
   p, q, a, b, m : réel
   k : entier
Début
   Lire(p, q, a, b)
   Pour k de 1 à 100 Faire
      m ← (a + b) / 2
      Si F(a, p, q) * F(m, p, q) <= 0 Alors
         b ← m
      Sinon
         a ← m
      FinSi
   FinPour
   Écrire(Arrondi((a + b) / 2, 6))
Fin`, ['0 -8 0 5', '1 -10 0 3', '-2 -5 2 3'], { gen: (r) => { const p = r.int(1, 10), q = r.int(-50, 50); return `${p} ${q} -10 10`; }, hints: ['À chaque étape, garde la moitié où la fonction change de signe.'] }),
  ch('c-pente', 'ingenierie', 1, 'Novice', 'La pente de la route',
    `Une route monte de \`h\` mètres sur une distance horizontale de \`d\` mètres. Lis \`h\` et \`d\` (d > 0) et affiche la pente en pourcentage et l’angle en degrés, arrondis à 2 chiffres :

\`\`\`text
Pente : 8 %
Angle : 4.57 degrés
\`\`\`

(angle = ArcTan(h / d) converti en degrés : × 180 / π).`,
    `Algorithme Pente
Variables
   h, d : réel
Début
   Lire(h, d)
   Écrire("Pente : ", Arrondi(100 * h / d, 2), " %")
   Écrire("Angle : ", Arrondi(ArcTan(h / d) * 180 / PI, 2), " degrés")
Fin`, ['8 100', '1 1', '35 420'], { gen: (r) => `${r.int(0, 100)} ${r.int(1, 1000)}` }),
  ch('c-fleche', 'ingenierie', 1, 'Novice', 'La flèche de la poutre',
    `Pour une poutre sur deux appuis, de portée \`L\` (m), sous une charge uniforme \`q\` (kN/m), la flèche maximale vaut f = 5·q·L⁴ / (384·E·I). Lis \`q\`, \`L\`, \`E\` (kN/m²) et \`I\` (m⁴), puis affiche la flèche **en millimètres** arrondie à 2 chiffres : \`Flèche : 12.34 mm\`.`,
    `Algorithme Fleche
Variables
   q, lg, e, i : réel
Début
   Lire(q, lg, e, i)
   Écrire("Flèche : ", Arrondi(5 * q * lg ^ 4 / (384 * e * i) * 1000, 2), " mm")
Fin`, ['10 6 30000000 0.0005', '25 8 210000000 0.0002'], { gen: (r) => `${r.int(1, 50)} ${r.int(2, 12)} ${r.pick([30000000, 32000000, 210000000])} ${r.int(1, 20) / 10000}` }),

  // ───────── Jeux et énigmes ─────────
  ch('c-nombre-secret', 'jeux', 2, 'Or', 'Le nombre secret',
    `Un joueur cherche un nombre secret entre 1 et \`n\` par dichotomie : il propose toujours le milieu (division entière) de l’intervalle restant. Lis \`n\` puis le nombre secret et affiche les propositions successives sur une ligne, jusqu’à trouver.`,
    `Algorithme Secret
Variables
   n, s, g, d, m : entier
Début
   Lire(n, s)
   g ← 1
   d ← n
   m ← 0
   TantQue m <> s Faire
      m ← (g + d) div 2
      ÉcrireSansRetour(m, " ")
      Si m < s Alors
         g ← m + 1
      SinonSi m > s Alors
         d ← m - 1
      FinSi
   FinTantQue
   Écrire("")
Fin`, ['100 37', '1 1', '1000 1000'], { gen: (r) => { const n = r.int(1, 1e6); return `${n} ${r.int(1, n)}`; } }),
  ch('c-hanoi-compte', 'jeux', 1, 'Argent', 'Les moines de Hanoï',
    `Combien de mouvements faut-il au minimum pour déplacer \`n\` disques aux tours de Hanoï (n ≤ 50) ? Lis \`n\` et affiche ce nombre (2ⁿ − 1). Et si les moines font un mouvement par seconde, affiche aussi le nombre d’années entières nécessaires (une année = 365 jours) : \`Années : 35702051\` pour n = 50.`,
    `Algorithme Moines
Variables
   n, i, m : entier
Début
   Lire(n)
   m ← 1
   Pour i de 1 à n Faire
      m ← m * 2
   FinPour
   m ← m - 1
   Écrire(m)
   Écrire("Années : ", m div (365 * 24 * 3600))
Fin`, ['3', '50', '1'], { gen: (r) => `${r.int(1, 50)}` }),
  ch('c-carre-latin', 'jeux', 2, 'Platine', 'Le carré latin',
    `Un **carré latin** d’ordre n est une grille n × n remplie avec les nombres de 1 à n de sorte que chaque ligne et chaque colonne contienne chaque nombre une seule fois. Lis \`n\` puis la grille et affiche \`oui\` ou \`non\`.`,
    `Algorithme CarreLatin
Variables
   n, i, j, x : entier
   M : tableau[1..n, 1..n] de entier
   vl, vc : tableau[1..n] de booléen
   ok : booléen
Début
   Lire(n)
   Pour i de 1 à n Faire
      Pour j de 1 à n Faire
         Lire(M[i, j])
      FinPour
   FinPour
   ok ← Vrai
   Pour i de 1 à n Faire
      Pour x de 1 à n Faire
         vl[x] ← Faux
         vc[x] ← Faux
      FinPour
      Pour j de 1 à n Faire
         Si M[i, j] < 1 OU M[i, j] > n OU M[j, i] < 1 OU M[j, i] > n Alors
            ok ← Faux
         Sinon
            Si vl[M[i, j]] OU vc[M[j, i]] Alors
               ok ← Faux
            FinSi
            vl[M[i, j]] ← Vrai
            vc[M[j, i]] ← Vrai
         FinSi
      FinPour
   FinPour
   Si ok Alors
      Écrire("oui")
   Sinon
      Écrire("non")
   FinSi
Fin`, ['3\n1 2 3\n2 3 1\n3 1 2', '3\n1 2 3\n2 1 3\n3 3 1', '1\n1'], { gen: (r) => { const n = r.int(2, 7); const base = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ((i + j) % n) + 1)); if (r() < 0.5) base[r.int(0, n - 1)][r.int(0, n - 1)] = r.int(1, n); return `${n}\n${base.map((x) => x.join(' ')).join('\n')}`; }, random: 4 }),
  ch('c-pfc', 'jeux', 1, 'Apprenti', 'Pierre, feuille, ciseaux',
    `Deux joueurs font \`n\` manches de pierre-feuille-ciseaux. Chaque manche est une ligne avec deux lettres : \`P\`, \`F\` ou \`C\` (joueur 1 puis joueur 2). La pierre bat les ciseaux, les ciseaux battent la feuille, la feuille bat la pierre. Lis \`n\` puis les manches et affiche le score : \`3 - 1\`.`,
    `Algorithme PFC
Variables
   n, i, s1, s2 : entier
   a, b : caractère
Début
   Lire(n)
   s1 ← 0
   s2 ← 0
   Pour i de 1 à n Faire
      Lire(a, b)
      Si (a = "P" ET b = "C") OU (a = "C" ET b = "F") OU (a = "F" ET b = "P") Alors
         s1 ← s1 + 1
      SinonSi a <> b Alors
         s2 ← s2 + 1
      FinSi
   FinPour
   Écrire(s1, " - ", s2)
Fin`, ['4\nP C\nF F\nC P\nF P', '1\nP P'], { gen: (r) => { const n = r.int(1, 20); return `${n}\n${Array.from({ length: n }, () => `${r.pick(['P', 'F', 'C'])} ${r.pick(['P', 'F', 'C'])}`).join('\n')}`; } }),
];
