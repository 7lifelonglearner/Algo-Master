import { ex, qcm, predict, vf } from '../helpers.js';

const mat = (r, l, c, lo, hi) => Array.from({ length: l }, () => r.list(c, lo, hi).join(' '));
const grid = (r, l, c, p) => Array.from({ length: l }, () => Array.from({ length: c }, () => (r() < p ? '#' : '.')).join(''));

function sudokuGen(r, holes) {
  const base = (row, col) => ((row * 3 + Math.floor(row / 3) + col) % 9) + 1;
  const digits = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const bands = r.shuffle([0, 1, 2]), stacks = r.shuffle([0, 1, 2]);
  const rows = bands.flatMap((b) => r.shuffle([0, 1, 2]).map((x) => b * 3 + x));
  const cols = stacks.flatMap((s) => r.shuffle([0, 1, 2]).map((x) => s * 3 + x));
  const g = rows.map((ro) => cols.map((co) => digits[base(ro, co) - 1]));
  const cells = r.shuffle([...Array(81).keys()]).slice(0, holes);
  for (const k of cells) g[Math.floor(k / 9)][k % 9] = 0;
  return g.map((row) => row.join('')).join('\n');
}

function sudokuValid(input, out) {
  const giv = input.trim().split('\n').map((l) => l.trim());
  const rows = out.map((l) => l.replace(/\s+/g, ''));
  if (rows.length !== 9 || rows.some((l) => !/^[1-9]{9}$/.test(l))) return 'Il faut afficher 9 lignes de 9 chiffres de 1 à 9.';
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (giv[i][j] !== '0' && giv[i][j] !== rows[i][j]) return `La case (${i + 1}, ${j + 1}) était donnée (${giv[i][j]}) et a été modifiée.`;
  const ok = (cells) => new Set(cells).size === 9;
  for (let i = 0; i < 9; i++) {
    if (!ok(rows[i].split(''))) return `La ligne ${i + 1} contient un chiffre en double.`;
    if (!ok(rows.map((r) => r[i]))) return `La colonne ${i + 1} contient un chiffre en double.`;
  }
  for (let b = 0; b < 9; b++) {
    const cells = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cells.push(rows[Math.floor(b / 3) * 3 + i][(b % 3) * 3 + j]);
    if (!ok(cells)) return `Le carré ${b + 1} contient un chiffre en double.`;
  }
  return true;
}

function gaussGen(r) {
  const n = r.int(2, 6);
  const x = r.list(n, -9, 9);
  const A = Array.from({ length: n }, (_, i) => {
    const row = r.list(n, -9, 9);
    const s = row.reduce((a, v, j) => (j === i ? a : a + Math.abs(v)), 0);
    row[i] = (s + r.int(1, 6)) * (r() < 0.5 ? -1 : 1);
    return row;
  });
  const lines = A.map((row) => [...row, row.reduce((a, v, j) => a + v * x[j], 0)].join(' '));
  return `${n}\n${lines.join('\n')}`;
}

export default {
  id: 'platine',
  name: 'Platine',
  mineral: 'Cristal de platine',
  motto: 'Les vrais problèmes ont des données structurées : grilles, fiches, files d’attente. Tu apprends à les organiser et à explorer toutes les possibilités.',
  inspiration: 'treillis',
  levels: [
    // ───────────────────────── P1 ─────────────────────────
    {
      id: 'p1',
      title: 'Les matrices',
      summary: 'Tableaux à deux dimensions : lignes, colonnes, transposée et produit.',
      lesson: `
## Un tableau de tableaux

Une grille de jeu, une image (des pixels), un plan de salle, un système d’équations : beaucoup de données ont **deux dimensions**. On les range dans une **matrice**, un tableau à deux indices : la ligne et la colonne.

\`\`\`algo norun
Variables
   M : tableau[1..3, 1..4] de entier   // 3 lignes, 4 colonnes
\`\`\`

\`M[2, 3]\` (ou \`M[2][3]\`) est la case de la ligne 2, colonne 3. On la parcourt avec **deux boucles imbriquées** : l’extérieure sur les lignes, l’intérieure sur les colonnes.

\`\`\`algo
Algorithme TableMultiplication
Variables
   M : tableau[1..5, 1..5] de entier
   i, j : entier
Début
   Pour i de 1 à 5 Faire
      Pour j de 1 à 5 Faire
         M[i, j] ← i * j
      FinPour
   FinPour
   Pour i de 1 à 5 Faire
      Pour j de 1 à 5 Faire
         ÉcrireSansRetour(M[i, j], " ")
      FinPour
      Écrire("")
   FinPour
Fin
\`\`\`

## Lire une matrice

Dans les exercices, on lit d’abord le nombre de lignes et de colonnes, puis chaque ligne de valeurs séparées par des espaces. \`Lire\` lit les valeurs une par une, qu’elles soient sur la même ligne ou non :

\`\`\`algo input=2 3;1 2 3;4 5 6
Algorithme LireMatrice
Variables
   l, c, i, j : entier
   M : tableau[1..l, 1..c] de entier
Début
   Lire(l, c)
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Lire(M[i, j])
      FinPour
   FinPour
   Écrire("Coin en bas à droite : ", M[l, c])
Fin
\`\`\`

## Les opérations classiques

| Opération | Idée |
|---|---|
| Somme d’une ligne i | j varie, i fixe |
| Somme d’une colonne j | i varie, j fixe |
| Diagonale d’une matrice carrée | les cases M[i, i] |
| Transposée | la case (i, j) devient (j, i) |
| Produit C = A × B | C[i, j] = somme sur k de A[i, k] × B[k, j] |

Le produit de matrices est au cœur de l’informatique moderne : graphismes 3D, calcul de structures en génie civil, et réseaux de neurones des intelligences artificielles. Il demande trois boucles imbriquées.

:::astuce Visualise la grille
Dans l’atelier, l’onglet Variables affiche les matrices sous forme de grille pendant le pas à pas.
:::
`,
      exercises: [
        ex('p1-lignes', 'Sommes des lignes', 1,
          `Lis \`l\` et \`c\`, puis une matrice d’entiers de \`l\` lignes et \`c\` colonnes. Affiche la somme de chaque ligne, une par ligne.`,
          `Algorithme SommesLignes
Variables
   l, c, i, j, s : entier
   M : tableau[1..l, 1..c] de entier
Début
   Lire(l, c)
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Lire(M[i, j])
      FinPour
   FinPour
   Pour i de 1 à l Faire
      s ← 0
      Pour j de 1 à c Faire
         s ← s + M[i, j]
      FinPour
      Écrire(s)
   FinPour
Fin`, ['2 3\n1 2 3\n4 5 6', '1 1\n7', '3 2\n1 -1\n0 0\n5 5'],
          { gen: (r) => { const l = r.int(1, 8), c = r.int(1, 8); return `${l} ${c}\n${mat(r, l, c, -20, 20).join('\n')}`; }, hints: ['Remets la somme à 0 au début de chaque ligne.'] }),
        ex('p1-transposee', 'La transposée', 2,
          `Lis une matrice \`l × c\` et affiche sa transposée : une matrice \`c × l\` dont la ligne j est la colonne j d’origine. Valeurs séparées par une espace.`,
          `Algorithme Transposee
Variables
   l, c, i, j : entier
   M : tableau[1..l, 1..c] de entier
Début
   Lire(l, c)
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Lire(M[i, j])
      FinPour
   FinPour
   Pour j de 1 à c Faire
      Pour i de 1 à l Faire
         ÉcrireSansRetour(M[i, j], " ")
      FinPour
      Écrire("")
   FinPour
Fin`, ['2 3\n1 2 3\n4 5 6', '1 1\n9', '3 1\n1\n2\n3'],
          { gen: (r) => { const l = r.int(1, 7), c = r.int(1, 7); return `${l} ${c}\n${mat(r, l, c, 0, 99).join('\n')}`; }, hints: ['Inverse simplement l’ordre des boucles à l’affichage.'] }),
        ex('p1-symetrique', 'Matrice symétrique', 2,
          `Lis \`n\` puis une matrice carrée \`n × n\`. Affiche \`symétrique\` si M[i, j] = M[j, i] pour toutes les cases, sinon \`pas symétrique\`.`,
          `Algorithme Symetrique
Variables
   n, i, j : entier
   ok : booléen
   M : tableau[1..n, 1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Pour j de 1 à n Faire
         Lire(M[i, j])
      FinPour
   FinPour
   ok ← Vrai
   Pour i de 1 à n Faire
      Pour j de i + 1 à n Faire
         Si M[i, j] <> M[j, i] Alors
            ok ← Faux
         FinSi
      FinPour
   FinPour
   Si ok Alors
      Écrire("symétrique")
   Sinon
      Écrire("pas symétrique")
   FinSi
Fin`, ['3\n1 2 3\n2 5 6\n3 6 9', '2\n1 2\n3 4', '1\n7'],
          { gen: (r) => { const n = r.int(1, 6); const M = Array.from({ length: n }, () => r.list(n, 0, 3)); if (r() < 0.6) for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) M[i][j] = M[j][i]; return `${n}\n${M.map((x) => x.join(' ')).join('\n')}`; }, hints: ['Il suffit de comparer les cases au-dessus de la diagonale (j > i) à leurs symétriques.'] }),
        ex('p1-produit', 'Le produit de matrices', 3,
          `Lis \`n\` et \`m\` puis une matrice A \`n × m\`, puis \`m\` et \`p\` et une matrice B \`m × p\`. Affiche le produit C = A × B (\`n × p\`), avec C[i, j] = Σ A[i, k] × B[k, j].`,
          `Algorithme Produit
Variables
   n, m, p, i, j, k, s : entier
   A : tableau[1..n, 1..m] de entier
   B : tableau[1..m, 1..p] de entier
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      Pour j de 1 à m Faire
         Lire(A[i, j])
      FinPour
   FinPour
   Lire(m, p)
   Pour i de 1 à m Faire
      Pour j de 1 à p Faire
         Lire(B[i, j])
      FinPour
   FinPour
   Pour i de 1 à n Faire
      Pour j de 1 à p Faire
         s ← 0
         Pour k de 1 à m Faire
            s ← s + A[i, k] * B[k, j]
         FinPour
         ÉcrireSansRetour(s, " ")
      FinPour
      Écrire("")
   FinPour
Fin`, ['2 2\n1 2\n3 4\n2 2\n5 6\n7 8', '1 3\n1 2 3\n3 1\n4\n5\n6', '2 1\n2\n3\n1 2\n4 5'],
          { gen: (r) => { const n = r.int(1, 5), m = r.int(1, 5), p = r.int(1, 5); return `${n} ${m}\n${mat(r, n, m, -9, 9).join('\n')}\n${m} ${p}\n${mat(r, m, p, -9, 9).join('\n')}`; }, hints: ['Trois boucles : i (lignes de A), j (colonnes de B), k (la somme).'] }),
      ],
      quiz: [
        qcm('Dans `M : tableau[1..3, 1..5] de entier`, combien y a-t-il de cases ?', ['8', '15', '35', '5'], 1, '3 lignes de 5 colonnes.'),
        predict(`Algorithme Q
Variables
   M : tableau[1..3, 1..3] de entier
   i, j, s : entier
Début
   Pour i de 1 à 3 Faire
      Pour j de 1 à 3 Faire
         M[i, j] ← i + j
      FinPour
   FinPour
   s ← 0
   Pour i de 1 à 3 Faire
      s ← s + M[i, i]
   FinPour
   Écrire(s)
Fin`, 'La diagonale contient 2, 4 et 6.'),
        qcm('Pour multiplier une matrice 2 × 3 par une matrice B, quelle taille doit avoir B ?', ['2 × 3', '3 × quelque chose', '2 × quelque chose', 'n’importe laquelle'], 1, 'Le nombre de colonnes de A doit égaler le nombre de lignes de B.'),
        predict(`Algorithme Q
Variables
   M : tableau[1..2, 1..3] de entier
   i, j : entier
Début
   Pour i de 1 à 2 Faire
      Pour j de 1 à 3 Faire
         M[i, j] ← 10 * i + j
      FinPour
   FinPour
   Écrire(M[2, 1], " ", M[1, 3])
Fin`, 'M[2, 1] = 21 et M[1, 3] = 13.'),
        vf('Le produit de deux matrices n × n demande environ n³ multiplications avec la méthode classique.', true, 'n² cases, chacune une somme de n produits.'),
      ],
      evalCode: ex('p1-eval', 'Le carré magique', 3,
        `Lis \`n\` puis une matrice carrée \`n × n\`. Elle est **magique** si toutes ses lignes, toutes ses colonnes et ses deux diagonales ont la même somme. Affiche \`magique\` ou \`pas magique\`.`,
        `Algorithme Magique
Variables
   n, i, j, s, ref, d1, d2 : entier
   ok : booléen
   M : tableau[1..n, 1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Pour j de 1 à n Faire
         Lire(M[i, j])
      FinPour
   FinPour
   ref ← 0
   Pour j de 1 à n Faire
      ref ← ref + M[1, j]
   FinPour
   ok ← Vrai
   d1 ← 0
   d2 ← 0
   Pour i de 1 à n Faire
      s ← 0
      Pour j de 1 à n Faire
         s ← s + M[i, j]
      FinPour
      Si s <> ref Alors
         ok ← Faux
      FinSi
      s ← 0
      Pour j de 1 à n Faire
         s ← s + M[j, i]
      FinPour
      Si s <> ref Alors
         ok ← Faux
      FinSi
      d1 ← d1 + M[i, i]
      d2 ← d2 + M[i, n + 1 - i]
   FinPour
   Si d1 <> ref OU d2 <> ref Alors
      ok ← Faux
   FinSi
   Si ok Alors
      Écrire("magique")
   Sinon
      Écrire("pas magique")
   FinSi
Fin`, ['3\n2 7 6\n9 5 1\n4 3 8', '3\n1 2 3\n4 5 6\n7 8 9', '1\n5', '4\n16 3 2 13\n5 10 11 8\n9 6 7 12\n4 15 14 1', '3\n1 1 1\n1 1 1\n1 1 2'],
        { gen: (r) => { const n = r.int(2, 5); return `${n}\n${mat(r, n, n, 1, 3).join('\n')}`; } }),
    },

    // ───────────────────────── P2 ─────────────────────────
    {
      id: 'p2',
      title: 'Les enregistrements',
      summary: 'Regrouper des informations de types différents dans une même fiche.',
      lesson: `
## Une fiche avec plusieurs champs

Un élève a un nom (texte), un âge (entier) et une moyenne (réel). Plutôt que trois tableaux séparés, on crée un **type enregistrement** qui regroupe ces informations, comme une fiche cartonnée.

\`\`\`algo
Algorithme Fiches
Types
   Eleve = Enregistrement
      nom : chaîne
      age : entier
      moyenne : réel
   FinEnregistrement
Variables
   e : Eleve
Début
   e.nom ← "Awa Ndiaye"
   e.age ← 19
   e.moyenne ← 15.5
   Écrire(e.nom, " a ", e.age, " ans et ", e.moyenne, " de moyenne")
Fin
\`\`\`

- Le type se déclare dans la section \`Types\`, avant les variables.
- On accède à un **champ** avec un point : \`e.nom\`.
- Copier un enregistrement (\`e2 ← e\`) copie tous ses champs.

## Des tableaux de fiches

Le vrai pouvoir arrive avec les tableaux d’enregistrements : \`classe : tableau[1..40] de Eleve\`. Alors \`classe[i].moyenne\` est la moyenne du i-ème élève.

\`\`\`algo input=3;Awa;15;Moussa;12.5;Fatou;17
Algorithme Classe
Types
   Eleve = Enregistrement
      nom : chaîne
      moyenne : réel
   FinEnregistrement
Variables
   C : tableau[1..n] de Eleve
   n, i, best : entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(C[i].nom)
      Lire(C[i].moyenne)
   FinPour
   best ← 1
   Pour i de 2 à n Faire
      Si C[i].moyenne > C[best].moyenne Alors
         best ← i
      FinSi
   FinPour
   Écrire("Major : ", C[best].nom)
Fin
\`\`\`

Quand on trie un tableau d’enregistrements, on échange des fiches entières : toutes les informations d’un élève restent ensemble. Avec des tableaux séparés, il faudrait échanger chaque tableau en parallèle, et la moindre erreur mélange les données.

## Enregistrements et fonctions

Un enregistrement se passe en paramètre comme une variable ordinaire : par valeur (copie), ou avec \`Var\` pour le modifier. Une fonction peut aussi en retourner un.

:::retenir Modéliser
Avant de coder, demande-toi : **quels objets** mon problème manipule-t-il, et **quelles informations** décrivent chacun ? Chaque objet devient un type enregistrement. C’est la première étape vers la programmation orientée objet.
:::
`,
      exercises: [
        ex('p2-major', 'Le major de promotion', 2,
          `Lis \`n\` puis, pour chaque élève, une ligne avec son nom et une ligne avec sa moyenne (réel). Utilise un tableau d’enregistrements. Affiche :

\`\`\`text
Major : Fatou
Moyenne de la classe : 14.83
\`\`\`

(major : le premier en cas d’égalité ; moyenne de la classe arrondie à 2 chiffres).`,
          `Algorithme Major
Types
   Eleve = Enregistrement
      nom : chaîne
      moy : réel
   FinEnregistrement
Variables
   C : tableau[1..n] de Eleve
   n, i, b : entier
   s : réel
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(C[i].nom)
      Lire(C[i].moy)
   FinPour
   b ← 1
   s ← 0
   Pour i de 1 à n Faire
      s ← s + C[i].moy
      Si C[i].moy > C[b].moy Alors
         b ← i
      FinSi
   FinPour
   Écrire("Major : ", C[b].nom)
   Écrire("Moyenne de la classe : ", Arrondi(s / n, 2))
Fin`, ['3\nAwa\n15\nMoussa\n12.5\nFatou\n17', '1\nIbou\n10', '2\nA\n12\nB\n12'],
          { gen: (r) => { const n = r.int(1, 15); return `${n}\n${Array.from({ length: n }, () => `${r.word(3, 7)}\n${r.int(0, 80) / 4}`).join('\n')}`; }, hints: ['Déclare un type Eleve avec deux champs, puis un tableau de Eleve.'] }),
        ex('p2-perimetre', 'Le périmètre du terrain', 2,
          `Un géomètre a relevé les \`n\` sommets d’un terrain, dans l’ordre. Définis un type \`Point\` (champs x et y réels). Lis \`n\` puis les \`n\` points (une ligne \`x y\` par point) et affiche le périmètre du polygone (en revenant au premier point), arrondi à 2 chiffres.`,
          `Algorithme Perimetre
Types
   Point = Enregistrement
      x, y : réel
   FinEnregistrement

Fonction Distance(a, b : Point) : réel
Début
   Retourner Racine((a.x - b.x) ^ 2 + (a.y - b.y) ^ 2)
FinFonction

Variables
   P : tableau[1..n] de Point
   n, i : entier
   per : réel
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(P[i].x, P[i].y)
   FinPour
   per ← Distance(P[n], P[1])
   Pour i de 1 à n - 1 Faire
      per ← per + Distance(P[i], P[i + 1])
   FinPour
   Écrire(Arrondi(per, 2))
Fin`, ['4\n0 0\n4 0\n4 3\n0 3', '3\n0 0\n3 0\n0 4', '3\n1.5 2\n-3 4.5\n0 -1'],
          { gen: (r) => { const n = r.int(3, 10); return `${n}\n${Array.from({ length: n }, () => `${r.int(-50, 50)} ${r.int(-50, 50)}`).join('\n')}`; }, hints: ['Une fonction Distance(a, b : Point) : réel rend le code très lisible.', 'N’oublie pas le côté qui ferme le polygone : du dernier point au premier.'] }),
        ex('p2-produits', 'Le catalogue trié', 3,
          `Lis \`n\` puis, pour chaque produit, une ligne avec son nom et une ligne avec son prix (entier). Trie le catalogue par **prix croissant** ; à prix égal, garde l’ordre de départ. Affiche \`nom : prix\` une ligne par produit.`,
          `Algorithme Catalogue
Types
   Produit = Enregistrement
      nom : chaîne
      prix : entier
   FinEnregistrement
Variables
   C : tableau[1..n] de Produit
   x : Produit
   n, i, j : entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(C[i].nom)
      Lire(C[i].prix)
   FinPour
   Pour i de 2 à n Faire
      x ← C[i]
      j ← i - 1
      TantQue j >= 1 ET C[j].prix > x.prix Faire
         C[j + 1] ← C[j]
         j ← j - 1
      FinTantQue
      C[j + 1] ← x
   FinPour
   Pour i de 1 à n Faire
      Écrire(C[i].nom, " : ", C[i].prix)
   FinPour
Fin`, ['4\nriz\n500\nhuile\n1200\nsucre\n500\npain\n150', '1\nthe\n300'],
          { gen: (r) => { const n = r.int(1, 12); return `${n}\n${Array.from({ length: n }, () => `${r.word(3, 8)}\n${r.int(1, 8) * 100}`).join('\n')}`; }, tags: ['tri'], hints: ['Le tri par insertion avec > (strict) garde l’ordre des égaux : il est stable.', 'On déplace des fiches entières : C[j + 1] ← C[j].'] }),
        ex('p2-dates', 'Avant ou après ?', 2,
          `Définis un type \`Date\` (jour, mois, année) et une fonction \`Comparer(d1, d2 : Date) : entier\` qui renvoie -1, 0 ou 1. Lis deux dates (chacune sur une ligne : \`j m a\`) et affiche \`avant\`, \`même jour\` ou \`après\` selon la position de la première par rapport à la seconde.`,
          `Algorithme Dates
Types
   Date = Enregistrement
      j, m, a : entier
   FinEnregistrement

Fonction Comparer(d1, d2 : Date) : entier
Début
   Si d1.a <> d2.a Alors
      Si d1.a < d2.a Alors
         Retourner -1
      FinSi
      Retourner 1
   FinSi
   Si d1.m <> d2.m Alors
      Si d1.m < d2.m Alors
         Retourner -1
      FinSi
      Retourner 1
   FinSi
   Si d1.j < d2.j Alors
      Retourner -1
   SinonSi d1.j > d2.j Alors
      Retourner 1
   FinSi
   Retourner 0
FinFonction

Variables
   x, y : Date
   c : entier
Début
   Lire(x.j, x.m, x.a)
   Lire(y.j, y.m, y.a)
   c ← Comparer(x, y)
   Si c < 0 Alors
      Écrire("avant")
   SinonSi c = 0 Alors
      Écrire("même jour")
   Sinon
      Écrire("après")
   FinSi
Fin`, ['4 4 1960\n12 12 2026', '1 1 2000\n1 1 2000', '31 12 1999\n1 1 1999'],
          { gen: (r) => `${r.int(1, 28)} ${r.int(1, 12)} ${r.int(1998, 2002)}\n${r.int(1, 28)} ${r.int(1, 12)} ${r.int(1998, 2002)}`, hints: ['Compare d’abord les années, puis les mois, puis les jours.'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Types
   P = Enregistrement
      x, y : entier
   FinEnregistrement
Variables
   a, b : P
Début
   a.x ← 1
   a.y ← 2
   b ← a
   b.x ← 10
   Écrire(a.x, " ", b.x, " ", b.y)
Fin`, 'b ← a copie tous les champs ; modifier b ne touche pas a.'),
        qcm('Comment accède-t-on au champ `prix` du 3e élément du tableau `C` ?', ['`C.prix[3]`', '`C[3].prix`', '`prix(C[3])`', '`C[prix][3]`'], 1, 'D’abord la case, puis le champ.'),
        qcm('Quel est l’avantage principal d’un tableau d’enregistrements sur plusieurs tableaux parallèles ?', ['Il est plus rapide', 'Les informations d’un même objet restent ensemble', 'Il prend moins de mémoire', 'Il est obligatoire'], 1, 'On échange des fiches entières sans risque de mélanger.'),
        vf('Un champ d’enregistrement peut lui-même être un tableau ou un autre enregistrement.', true, 'On peut imbriquer les structures.'),
        qcm('Où se déclare un type enregistrement ?', ['Dans la section Variables', 'Dans la section Types, avant les variables', 'Entre Début et Fin', 'Dans une fonction'], 1, 'Le type doit exister avant qu’on déclare des variables de ce type.'),
      ],
      evalCode: ex('p2-eval', 'Le plus grand rectangle', 2,
        `Définis un type \`Rectangle\` (champs x1, y1, x2, y2 : entiers, deux coins opposés). Lis \`n\` puis \`n\` rectangles (une ligne de 4 entiers chacun). Affiche le numéro (à partir de 1) du rectangle de plus grande aire (le premier en cas d’égalité) puis cette aire :

\`\`\`text
Rectangle 2 : 48
\`\`\``,
        `Algorithme Rectangles
Types
   Rectangle = Enregistrement
      x1, y1, x2, y2 : entier
   FinEnregistrement

Fonction Aire(r : Rectangle) : entier
Début
   Retourner Abs(r.x2 - r.x1) * Abs(r.y2 - r.y1)
FinFonction

Variables
   R : tableau[1..n] de Rectangle
   n, i, b : entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(R[i].x1, R[i].y1, R[i].x2, R[i].y2)
   FinPour
   b ← 1
   Pour i de 2 à n Faire
      Si Aire(R[i]) > Aire(R[b]) Alors
         b ← i
      FinSi
   FinPour
   Écrire("Rectangle ", b, " : ", Aire(R[b]))
Fin`, ['3\n0 0 2 3\n1 1 9 7\n5 5 0 0', '1\n0 0 1 1', '2\n3 3 0 0\n0 0 -3 -3'], { gen: (r) => { const n = r.int(1, 10); return `${n}\n${mat(r, n, 4, -20, 20).join('\n')}`; } }),
    },

    // ───────────────────────── P3 ─────────────────────────
    {
      id: 'p3',
      title: 'Piles et files',
      summary: 'Deux structures fondamentales : la pile (dernier arrivé, premier servi) et la file (premier arrivé, premier servi).',
      lesson: `
## La pile d’assiettes

Une **pile** fonctionne comme une pile d’assiettes : on pose sur le dessus et on reprend sur le dessus. Le dernier élément arrivé est le premier à sortir (en anglais LIFO, *last in, first out*).

On la réalise avec un tableau et un entier \`sommet\` qui indique la case du dessus :

| Opération | Code |
|---|---|
| Empiler x | \`sommet ← sommet + 1\` puis \`P[sommet] ← x\` |
| Dépiler | \`x ← P[sommet]\` puis \`sommet ← sommet - 1\` |
| Pile vide ? | \`sommet = 0\` |

La pile est partout : le bouton « Annuler » de tes logiciels, le bouton « Retour » du navigateur, et la **pile d’appels** des fonctions récursives que tu as vue au grade Argent.

\`\`\`algo
Algorithme Pile
Variables
   P : tableau[1..10] de entier
   sommet, i : entier
Début
   sommet ← 0
   Pour i de 1 à 4 Faire
      sommet ← sommet + 1
      P[sommet] ← i * 10
   FinPour
   TantQue sommet > 0 Faire
      ÉcrireSansRetour(P[sommet], " ")
      sommet ← sommet - 1
   FinTantQue
   Écrire("")
Fin
\`\`\`

## La file d’attente

Une **file** fonctionne comme la queue à la boulangerie : on arrive par la fin, on est servi par le début. Le premier arrivé est le premier servi (FIFO, *first in, first out*).

On la réalise avec un tableau et deux indices : \`tete\` (le prochain servi) et \`queue\` (la dernière case occupée).

| Opération | Code |
|---|---|
| Enfiler x | \`queue ← queue + 1\` puis \`F[queue] ← x\` |
| Défiler | \`x ← F[tete]\` puis \`tete ← tete + 1\` |
| File vide ? | \`tete > queue\` |

Les files servent à gérer les impressions, les requêtes d’un serveur, et elles sont l’outil clé du parcours en largeur des graphes (grade Expert).

## Un classique : les parenthèses

Comment vérifier que \`( [ ] { ( ) } )\` est bien parenthésé ? On lit de gauche à droite : chaque symbole ouvrant est **empilé** ; chaque symbole fermant doit correspondre au sommet de la pile, qu’on **dépile**. À la fin, la pile doit être vide. C’est exactement ce que fait l’atelier quand il vérifie tes \`Si … FinSi\`.

:::retenir Choisir la structure
- Besoin de revenir au plus récent ? Une **pile**.
- Besoin de traiter dans l’ordre d’arrivée ? Une **file**.
:::
`,
      exercises: [
        ex('p3-parentheses', 'Parenthèses équilibrées', 3,
          `Lis une chaîne composée uniquement des caractères \`( ) [ ] { }\`. Affiche \`équilibrée\` si chaque ouvrant est fermé par le bon fermant dans le bon ordre, sinon \`non équilibrée\`.`,
          `Algorithme Parentheses
Variables
   s : chaîne
   P : tableau[1..Longueur(s)] de caractère
   i, h : entier
   c : caractère
   ok : booléen
Début
   Lire(s)
   h ← 0
   ok ← Vrai
   i ← 1
   TantQue i <= Longueur(s) ET ok Faire
      c ← s[i]
      Si c = "(" OU c = "[" OU c = "{" Alors
         h ← h + 1
         P[h] ← c
      SinonSi h = 0 Alors
         ok ← Faux
      SinonSi (c = ")" ET P[h] = "(") OU (c = "]" ET P[h] = "[") OU (c = "}" ET P[h] = "{") Alors
         h ← h - 1
      Sinon
         ok ← Faux
      FinSi
      i ← i + 1
   FinTantQue
   Si ok ET h = 0 Alors
      Écrire("équilibrée")
   Sinon
      Écrire("non équilibrée")
   FinSi
Fin`, ['([]{()})', '([)]', '((', '}', '[]{}()'],
          { gen: (r) => { const n = r.int(1, 12); let s = ''; const st = []; for (let k = 0; k < n * 2; k++) { if (st.length && r() < 0.5) s += { '(': ')', '[': ']', '{': '}' }[st.pop()]; else { const o = r.pick(['(', '[', '{']); st.push(o); s += o; } } while (st.length) s += { '(': ')', '[': ']', '{': '}' }[st.pop()]; if (r() < 0.4) { const a = s.split(''); const i = r.int(0, a.length - 1); a[i] = r.pick(['(', ')', '[', ']', '{', '}']); s = a.join(''); } return s; }, random: 5, hints: ['Empile les ouvrants.', 'Pour un fermant : la pile ne doit pas être vide et son sommet doit être l’ouvrant correspondant.', 'À la fin, la pile doit être vide.'] }),
        ex('p3-npi', 'La calculatrice polonaise', 3,
          `En **notation polonaise inverse**, l’opérateur suit ses opérandes : \`3 4 + 2 *\` signifie (3 + 4) × 2. Pour l’évaluer, on empile les nombres ; un opérateur dépile deux nombres et empile le résultat.

Lis une ligne d’éléments séparés par une espace : des entiers positifs et les opérateurs \`+\`, \`-\`, \`*\`. Affiche le résultat.`,
          `Algorithme NPI
Variables
   s, tok : chaîne
   P : tableau[1..100] de entier
   h, i, a, b : entier
Début
   Lire(s)
   s ← s + " "
   h ← 0
   tok ← ""
   Pour i de 1 à Longueur(s) Faire
      Si s[i] <> " " Alors
         tok ← tok + s[i]
      SinonSi tok <> "" Alors
         Si tok = "+" OU tok = "-" OU tok = "*" Alors
            b ← P[h]
            a ← P[h - 1]
            h ← h - 1
            Si tok = "+" Alors
               P[h] ← a + b
            SinonSi tok = "-" Alors
               P[h] ← a - b
            Sinon
               P[h] ← a * b
            FinSi
         Sinon
            h ← h + 1
            P[h] ← VersEntier(tok)
         FinSi
         tok ← ""
      FinSi
   FinPour
   Écrire(P[1])
Fin`, ['3 4 + 2 *', '5 1 2 + 4 * + 3 -', '42', '10 2 3 * -'],
          { gen: (r) => { const k = r.int(1, 7); let toks = [String(r.int(1, 20))]; for (let i = 0; i < k; i++) toks.push(String(r.int(1, 20)), r.pick(['+', '-', '*'])); return toks.join(' '); }, random: 4, hints: ['Découpe la ligne en éléments en accumulant les caractères jusqu’à une espace.', 'Attention à l’ordre : pour « a b - », le premier dépilé est b.', 'VersEntier(texte) convertit un élément en nombre.'] }),
        ex('p3-file', 'La file d’attente', 2,
          `Au guichet, chaque ligne d’entrée est une opération : \`A nom\` (une personne arrive) ou \`S\` (le guichet sert le premier de la file). Lis \`n\` puis les \`n\` opérations. Pour chaque \`S\`, affiche le nom servi, ou \`personne\` si la file est vide. À la fin, affiche \`Restent : k\`.`,
          `Algorithme Guichet
Variables
   F : tableau[1..n] de chaîne
   n, i, tete, queue : entier
   op : caractère
   nom : chaîne
Début
   Lire(n)
   tete ← 1
   queue ← 0
   Pour i de 1 à n Faire
      Lire(op)
      Si op = "A" Alors
         Lire(nom)
         queue ← queue + 1
         F[queue] ← nom
      SinonSi tete <= queue Alors
         Écrire(F[tete])
         tete ← tete + 1
      Sinon
         Écrire("personne")
      FinSi
   FinPour
   Écrire("Restent : ", queue - tete + 1)
Fin`, ['5\nA Awa\nA Moussa\nS\nA Fatou\nS', '2\nS\nA Ibou', '3\nA X\nS\nS'],
          { gen: (r) => { const n = r.int(1, 20); return `${n}\n${Array.from({ length: n }, () => (r() < 0.55 ? `A ${r.word(3, 7)}` : 'S')).join('\n')}`; }, hints: ['Lis l’opération dans une variable de type caractère, puis le nom (chaîne) seulement si c’est A.', 'Deux indices : tete et queue. La file est vide quand tete > queue.'] }),
        ex('p3-annuler', 'Annuler', 2,
          `Un traitement de texte reçoit \`n\` commandes : \`T mot\` (taper un mot) ou \`U\` (annuler le dernier mot tapé encore présent ; sans effet s’il n’y en a pas). Lis \`n\` puis les commandes et affiche le texte final, mots séparés par une espace, ou \`(vide)\`.`,
          `Algorithme Annuler
Variables
   P : tableau[1..n] de chaîne
   n, i, h : entier
   op : caractère
   mot : chaîne
Début
   Lire(n)
   h ← 0
   Pour i de 1 à n Faire
      Lire(op)
      Si op = "T" Alors
         Lire(mot)
         h ← h + 1
         P[h] ← mot
      SinonSi h > 0 Alors
         h ← h - 1
      FinSi
   FinPour
   Si h = 0 Alors
      Écrire("(vide)")
   Sinon
      Pour i de 1 à h Faire
         ÉcrireSansRetour(P[i], " ")
      FinPour
      Écrire("")
   FinSi
Fin`, ['5\nT bonjour\nT le\nT monde\nU\nT Dakar', '2\nU\nU', '3\nT a\nU\nT b'],
          { gen: (r) => { const n = r.int(1, 20); return `${n}\n${Array.from({ length: n }, () => (r() < 0.65 ? `T ${r.word(2, 6)}` : 'U')).join('\n')}`; }, hints: ['C’est une pile : U dépile le dernier mot.'] }),
      ],
      quiz: [
        qcm('On empile 1, 2, 3 puis on dépile une fois. Quel élément sort ?', ['1', '2', '3'], 2, 'Le dernier arrivé sort en premier.'),
        qcm('On enfile 1, 2, 3 puis on défile une fois. Quel élément sort ?', ['1', '2', '3'], 0, 'Le premier arrivé sort en premier.'),
        predict(`Algorithme Q
Variables
   P : tableau[1..5] de entier
   h : entier
Début
   h ← 0
   h ← h + 1
   P[h] ← 7
   h ← h + 1
   P[h] ← 4
   h ← h - 1
   h ← h + 1
   P[h] ← 9
   Écrire(P[h], " ", h)
Fin`, 'On empile 7 et 4, on dépile 4, on empile 9 : le sommet est 9, en position 2.'),
        qcm('Quelle structure utilise le bouton « Annuler » d’un logiciel ?', ['Une file', 'Une pile', 'Une matrice'], 1, 'On annule d’abord la dernière action.'),
        vf('La chaîne `([)]` est bien parenthésée.', false, 'Le `)` arrive alors que le sommet de la pile est `[`.'),
      ],
      evalCode: ex('p3-eval', 'Le prochain plus grand', 3,
        `Lis \`n\` puis \`n\` entiers. Pour chaque valeur, affiche la **première valeur strictement plus grande située à sa droite**, ou \`-1\` s’il n’y en a pas, sur une ligne. Il existe une méthode en O(n) avec une pile (n jusqu’à 20 000).`,
        `Algorithme ProchainPlusGrand
Variables
   n, i, h : entier
   T, R, P : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(T[i])
   FinPour
   h ← 0
   Pour i de n à 1 pas -1 Faire
      TantQue h > 0 ET P[h] <= T[i] Faire
         h ← h - 1
      FinTantQue
      Si h = 0 Alors
         R[i] ← -1
      Sinon
         R[i] ← P[h]
      FinSi
      h ← h + 1
      P[h] ← T[i]
   FinPour
   Pour i de 1 à n Faire
      ÉcrireSansRetour(R[i], " ")
   FinPour
   Écrire("")
Fin`, ['5\n4\n5\n2\n25\n3', '1\n7', '3\n3\n2\n1'], { gen: (r) => { const n = r.int(15000, 20000); return `${n}\n${r.list(n, 0, 1000).join('\n')}`; }, random: 2, limit: 1_500_000 }),
    },

    // ───────────────────────── P4 ─────────────────────────
    {
      id: 'p4',
      title: 'Le retour sur trace',
      summary: 'Explorer méthodiquement toutes les possibilités et revenir en arrière dès qu’une voie échoue.',
      lesson: `
## Essayer, et revenir en arrière

Comment sortir d’un labyrinthe ? À chaque carrefour, on choisit un chemin. Si on arrive dans un cul-de-sac, on **revient en arrière** jusqu’au dernier carrefour et on essaie le chemin suivant. Cette stratégie s’appelle le **retour sur trace** (*backtracking*). Elle explore toutes les possibilités, mais abandonne une voie dès qu’elle sait qu’elle ne mène nulle part.

La récursivité l’exprime naturellement :

\`\`\`algo norun
Procédure Explorer(etape)
   Si la solution est complète Alors
      la noter
   Sinon
      Pour chaque choix possible à cette étape Faire
         Si le choix est compatible Alors
            faire le choix
            Explorer(etape + 1)
            défaire le choix        // le retour en arrière
         FinSi
      FinPour
   FinSi
FinProcédure
\`\`\`

## Exemple : choisir des pièces

On veut afficher toutes les façons de choisir des pièces parmi 5, 10 et 25 F pour payer exactement 35 F. Pour chaque pièce, deux choix : la prendre ou non. On abandonne dès qu’on dépasse la somme.

\`\`\`algo
Algorithme Pieces

Procédure Chercher(i, reste : entier ; choix : chaîne ; V : tableau de entier)
Début
   Si reste = 0 Alors
      Écrire(choix)
   SinonSi i <= 3 ET reste > 0 Alors
      Chercher(i + 1, reste - V[i], choix + VersChaîne(V[i]) + " ", V)
      Chercher(i + 1, reste, choix, V)
   FinSi
FinProcédure

Variables
   V : tableau[1..3] de entier
Début
   V[1] ← 5
   V[2] ← 10
   V[3] ← 25
   Chercher(1, 35, "", V)
Fin
\`\`\`

Ici, la chaîne \`choix\` est passée par valeur : chaque appel a sa propre copie, donc rien à « défaire » au retour. Avec un tableau (partagé entre les appels), il faut au contraire **marquer** le choix, **explorer** la suite, puis **démarquer** au retour.

Oublier de démarquer est l’erreur la plus fréquente du retour sur trace.

## Les huit reines

Placer huit reines sur un échiquier sans qu’aucune ne puisse en prendre une autre (même ligne, colonne ou diagonale) : un problème posé en 1848, qui a 92 solutions. On place une reine par ligne ; pour chaque ligne, on essaie chaque colonne compatible, et on revient en arrière en cas de blocage.

:::retenir Élaguer
La force du retour sur trace vient de l’**élagage** : en vérifiant la compatibilité **avant** d’aller plus loin, on évite d’explorer des millions de configurations impossibles. Pour les 8 reines, il y a plus de 4 milliards de façons de poser 8 pièces, mais le retour sur trace n’en essaie que quelques milliers.
:::

:::histoire Le saviez-vous ?
Les solveurs de Sudoku, les logiciels qui fabriquent les emplois du temps des écoles ou qui planifient les rotations d’avions reposent sur ces idées, enrichies d’astuces pour choisir le meilleur ordre d’exploration.
:::
`,
      exercises: [
        ex('p4-permutations', 'Toutes les permutations', 3,
          `Lis \`n\` (entre 1 et 6) et affiche toutes les permutations de 1, 2, …, n dans l’ordre lexicographique (comme dans un dictionnaire), une par ligne, nombres séparés par une espace.`,
          `Algorithme Permutations

Procédure Remplir(k, n : entier ; P : tableau de entier ; pris : tableau de booléen)
Variables
   v, i : entier
Début
   Si k > n Alors
      Pour i de 1 à n Faire
         ÉcrireSansRetour(P[i], " ")
      FinPour
      Écrire("")
   Sinon
      Pour v de 1 à n Faire
         Si NON pris[v] Alors
            pris[v] ← Vrai
            P[k] ← v
            Remplir(k + 1, n, P, pris)
            pris[v] ← Faux
         FinSi
      FinPour
   FinSi
FinProcédure

Variables
   n, i : entier
   P : tableau[1..n] de entier
   pris : tableau[1..n] de booléen
Début
   Lire(n)
   Pour i de 1 à n Faire
      pris[i] ← Faux
   FinPour
   Remplir(1, n, P, pris)
Fin`, ['3', '1', '4', '6'], { gen: (r) => `${r.int(1, 6)}`, tags: ['recursion'], limit: 3_000_000, hints: ['Une procédure récursive Remplir(k, …) remplit la position k.', 'Pour chaque valeur v non prise : marque-la, place-la, remplis la suite, puis libère-la.'] }),
        ex('p4-reines', 'Les N reines', 4,
          `Lis \`n\` (entre 1 et 9) et affiche le nombre de façons de placer \`n\` reines sur un échiquier \`n × n\` sans qu’aucune ne menace une autre (pour n = 8 : 92).`,
          `Algorithme Reines

Fonction Compter(l, n : entier ; col, d1, d2 : tableau de booléen) : entier
Variables
   c, total : entier
Début
   Si l > n Alors
      Retourner 1
   FinSi
   total ← 0
   Pour c de 1 à n Faire
      Si NON col[c] ET NON d1[l + c] ET NON d2[l - c + n] Alors
         col[c] ← Vrai
         d1[l + c] ← Vrai
         d2[l - c + n] ← Vrai
         total ← total + Compter(l + 1, n, col, d1, d2)
         col[c] ← Faux
         d1[l + c] ← Faux
         d2[l - c + n] ← Faux
      FinSi
   FinPour
   Retourner total
FinFonction

Variables
   n, i : entier
   col : tableau[1..n] de booléen
   d1, d2 : tableau[1..2 * n] de booléen
Début
   Lire(n)
   Pour i de 1 à n Faire
      col[i] ← Faux
   FinPour
   Pour i de 1 à 2 * n Faire
      d1[i] ← Faux
      d2[i] ← Faux
   FinPour
   Écrire(Compter(1, n, col, d1, d2))
Fin`, ['4', '1', '2', '8', '9'], { gen: (r) => `${r.int(1, 9)}`, tags: ['recursion'], limit: 5_000_000, hints: ['Place une reine par ligne.', 'Trois tableaux de booléens retiennent les colonnes et les deux sortes de diagonales occupées (l + c et l − c sont constants sur une diagonale).'] }),
        ex('p4-somme', 'La somme exacte', 3,
          `Un caissier veut rendre exactement \`S\` francs avec certaines pièces de sa caisse (chaque pièce au plus une fois). Lis \`n\` (au plus 18), les \`n\` valeurs des pièces, puis \`S\`. Affiche \`oui\` s’il existe un choix de pièces dont la somme vaut S, sinon \`non\`.`,
          `Algorithme SommeExacte

Fonction Possible(i, n, reste : entier ; V : tableau de entier) : booléen
Début
   Si reste = 0 Alors
      Retourner Vrai
   FinSi
   Si i > n OU reste < 0 Alors
      Retourner Faux
   FinSi
   Si Possible(i + 1, n, reste - V[i], V) Alors
      Retourner Vrai
   FinSi
   Retourner Possible(i + 1, n, reste, V)
FinFonction

Variables
   n, i, s : entier
   V : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(V[i])
   FinPour
   Lire(s)
   Si Possible(1, n, s, V) Alors
      Écrire("oui")
   Sinon
      Écrire("non")
   FinSi
Fin`, ['4\n5\n10\n25\n50\n35', '3\n2\n4\n6\n5', '1\n7\n7', '2\n10\n20\n0'],
          { gen: (r) => { const n = r.int(1, 16); const v = r.list(n, 1, 60); return `${n}\n${v.join('\n')}\n${r.int(0, 300)}`; }, random: 4, tags: ['recursion'], limit: 4_000_000, hints: ['Pour chaque pièce, deux choix : la prendre ou non.', 'Arrête-toi dès que le reste vaut 0 (réussite) ou devient négatif (échec).'] }),
        ex('p4-labyrinthe', 'Sortir du labyrinthe', 3,
          `Lis \`l\` et \`c\` puis \`l\` lignes de \`c\` caractères (\`.\` libre, \`#\` mur). On part de la case en haut à gauche et on veut atteindre la case en bas à droite en se déplaçant d’une case vers le haut, le bas, la gauche ou la droite. Affiche \`oui\` si c’est possible, sinon \`non\` (si l’une des deux cases est un mur, c’est impossible).`,
          `Algorithme Labyrinthe

Procédure Explorer(i, j, l, c : entier ; G : tableau de caractère ; vu : tableau de booléen)
Début
   Si i >= 1 ET i <= l ET j >= 1 ET j <= c Alors
      Si G[i, j] = "." ET NON vu[i, j] Alors
         vu[i, j] ← Vrai
         Explorer(i + 1, j, l, c, G, vu)
         Explorer(i - 1, j, l, c, G, vu)
         Explorer(i, j + 1, l, c, G, vu)
         Explorer(i, j - 1, l, c, G, vu)
      FinSi
   FinSi
FinProcédure

Variables
   l, c, i, j : entier
   ligne : chaîne
   G : tableau[1..l, 1..c] de caractère
   vu : tableau[1..l, 1..c] de booléen
Début
   Lire(l, c)
   Pour i de 1 à l Faire
      Lire(ligne)
      Pour j de 1 à c Faire
         G[i, j] ← ligne[j]
         vu[i, j] ← Faux
      FinPour
   FinPour
   Explorer(1, 1, l, c, G, vu)
   Si vu[l, c] Alors
      Écrire("oui")
   Sinon
      Écrire("non")
   FinSi
Fin`, ['4 5\n..#..\n#.#.#\n.....\n.##..', '3 3\n.#.\n##.\n...', '1 1\n.', '2 2\n.#\n#.'],
          { gen: (r) => { const l = r.int(2, 14), c = r.int(2, 14); return `${l} ${c}\n${grid(r, l, c, 0.3).join('\n')}`; }, random: 4, tags: ['recursion', 'graphe'], hints: ['Une procédure récursive Explorer(i, j) marque la case et explore ses quatre voisines.', 'Ne visite jamais deux fois la même case : un tableau vu[i, j].', 'À la fin, regarde si la case d’arrivée a été vue.'] }),
      ],
      quiz: [
        qcm('Que fait-on juste après l’appel récursif dans un retour sur trace ?', ['On affiche la solution', 'On défait le choix', 'On arrête tout', 'On recommence au début'], 1, 'C’est le « retour » : on remet l’état comme avant le choix.'),
        qcm('Combien y a-t-il de permutations de 5 éléments ?', ['25', '60', '120', '3125'], 2, '5! = 120.'),
        qcm('Pourquoi vérifie-t-on qu’un choix est compatible **avant** de continuer ?', ['Pour élaguer : éviter d’explorer des voies impossibles', 'C’est obligatoire en récursivité', 'Pour afficher moins', 'Pour économiser la mémoire'], 0, 'L’élagage réduit énormément le nombre de configurations explorées.'),
        predict(`Algorithme Q
Procédure Binaires(k, n : entier ; s : chaîne)
Début
   Si k > n Alors
      ÉcrireSansRetour(s, " ")
   Sinon
      Binaires(k + 1, n, s + "0")
      Binaires(k + 1, n, s + "1")
   FinSi
FinProcédure
Début
   Binaires(1, 2, "")
Fin`, 'Toutes les chaînes de 2 bits, dans l’ordre : 00 01 10 11.'),
        vf('Sur un échiquier 8 × 8, il y a 92 façons de placer 8 reines sans qu’elles se menacent.', true, 'C’est un résultat classique, calculé dès le XIXᵉ siècle.'),
      ],
      evalCode: ex('p4-eval', 'Les combinaisons', 3,
        `Lis \`n\` et \`k\` (1 ≤ k ≤ n ≤ 10). Affiche tous les sous-ensembles de \`k\` nombres pris parmi 1, …, n, chacun écrit en ordre croissant, dans l’ordre lexicographique, un par ligne.`,
        `Algorithme Combinaisons

Procédure Choisir(dep, pos, n, k : entier ; C : tableau de entier)
Variables
   v, i : entier
Début
   Si pos > k Alors
      Pour i de 1 à k Faire
         ÉcrireSansRetour(C[i], " ")
      FinPour
      Écrire("")
   Sinon
      Pour v de dep à n Faire
         C[pos] ← v
         Choisir(v + 1, pos + 1, n, k, C)
      FinPour
   FinSi
FinProcédure

Variables
   n, k : entier
   C : tableau[1..k] de entier
Début
   Lire(n, k)
   Choisir(1, 1, n, k, C)
Fin`, ['4 2', '3 3', '5 1', '10 5'], { gen: (r) => { const n = r.int(1, 10); return `${n} ${r.int(1, n)}`; }, tags: ['recursion'], limit: 3_000_000 }),
    },
  ],

  exam: {
    intro: 'Trois grands classiques : un automate cellulaire, un solveur de Sudoku et la méthode de Gauss utilisée en calcul de structures.',
    problems: [
      ex('platine-x1', 'Le jeu de la vie', 4,
        `Le **jeu de la vie** (John Conway, 1970) fait évoluer une grille de cellules vivantes (\`#\`) ou mortes (\`.\`). À chaque génération, toutes les cellules changent **en même temps** selon leurs 8 voisines :

- une cellule vivante avec 2 ou 3 voisines vivantes survit, sinon elle meurt ;
- une cellule morte avec exactement 3 voisines vivantes naît.

Les cases hors de la grille sont mortes. Lis \`l\`, \`c\` et \`k\`, puis la grille (\`l\` lignes de \`c\` caractères), et affiche la grille après \`k\` générations (k ≤ 50).`,
        `Algorithme Vie
Variables
   l, c, k, g, i, j, a, b, v : entier
   ligne : chaîne
   G, H : tableau[0..l + 1, 0..c + 1] de entier
Début
   Lire(l, c, k)
   Pour i de 0 à l + 1 Faire
      Pour j de 0 à c + 1 Faire
         G[i, j] ← 0
         H[i, j] ← 0
      FinPour
   FinPour
   Pour i de 1 à l Faire
      Lire(ligne)
      Pour j de 1 à c Faire
         Si ligne[j] = "#" Alors
            G[i, j] ← 1
         FinSi
      FinPour
   FinPour
   Pour g de 1 à k Faire
      Pour i de 1 à l Faire
         Pour j de 1 à c Faire
            v ← 0
            Pour a de i - 1 à i + 1 Faire
               Pour b de j - 1 à j + 1 Faire
                  v ← v + G[a, b]
               FinPour
            FinPour
            v ← v - G[i, j]
            Si v = 3 OU (v = 2 ET G[i, j] = 1) Alors
               H[i, j] ← 1
            Sinon
               H[i, j] ← 0
            FinSi
         FinPour
      FinPour
      Pour i de 1 à l Faire
         Pour j de 1 à c Faire
            G[i, j] ← H[i, j]
         FinPour
      FinPour
   FinPour
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Si G[i, j] = 1 Alors
            ÉcrireSansRetour("#")
         Sinon
            ÉcrireSansRetour(".")
         FinSi
      FinPour
      Écrire("")
   FinPour
Fin`, ['5 5 1\n.....\n..#..\n..#..\n..#..\n.....', '6 6 4\n......\n..#...\n...#..\n.###..\n......\n......', '3 3 2\n###\n###\n###'],
        { gen: (r) => { const l = r.int(3, 12), c = r.int(3, 12); return `${l} ${c} ${r.int(1, 10)}\n${grid(r, l, c, 0.35).join('\n')}`; }, random: 3, limit: 4_000_000,
          explain: 'Le piège : si on met à jour la grille au fur et à mesure, les cellules déjà modifiées faussent le calcul des suivantes. Il faut calculer la génération suivante dans une seconde grille, puis la recopier. Entourer la grille d’une bordure de cases mortes (indices 0 et l + 1) évite de tester les bords.' }),
      ex('platine-x2', 'Le solveur de Sudoku', 5,
        `Lis une grille de Sudoku : 9 lignes de 9 chiffres, \`0\` pour une case vide. Complète-la pour que chaque ligne, chaque colonne et chacun des neuf carrés 3 × 3 contiennent les chiffres de 1 à 9, sans modifier les cases données. Affiche la grille complétée (9 lignes de 9 chiffres collés). Toutes les grilles proposées ont au moins une solution ; si plusieurs existent, n’importe laquelle est acceptée.`,
        `Algorithme Sudoku

Fonction Possible(G : tableau de entier ; l, c, v : entier) : booléen
Variables
   k, l0, c0, i, j : entier
Début
   Pour k de 1 à 9 Faire
      Si G[l, k] = v OU G[k, c] = v Alors
         Retourner Faux
      FinSi
   FinPour
   l0 ← ((l - 1) div 3) * 3
   c0 ← ((c - 1) div 3) * 3
   Pour i de 1 à 3 Faire
      Pour j de 1 à 3 Faire
         Si G[l0 + i, c0 + j] = v Alors
            Retourner Faux
         FinSi
      FinPour
   FinPour
   Retourner Vrai
FinFonction

Fonction Resoudre(G : tableau de entier ; p : entier) : booléen
Variables
   l, c, v : entier
Début
   Si p > 81 Alors
      Retourner Vrai
   FinSi
   l ← (p - 1) div 9 + 1
   c ← (p - 1) mod 9 + 1
   Si G[l, c] <> 0 Alors
      Retourner Resoudre(G, p + 1)
   FinSi
   Pour v de 1 à 9 Faire
      Si Possible(G, l, c, v) Alors
         G[l, c] ← v
         Si Resoudre(G, p + 1) Alors
            Retourner Vrai
         FinSi
         G[l, c] ← 0
      FinSi
   FinPour
   Retourner Faux
FinFonction

Variables
   G : tableau[1..9, 1..9] de entier
   ligne : chaîne
   i, j : entier
   ok : booléen
Début
   Pour i de 1 à 9 Faire
      Lire(ligne)
      Pour j de 1 à 9 Faire
         G[i, j] ← Code(ligne[j]) - Code("0")
      FinPour
   FinPour
   ok ← Resoudre(G, 1)
   Pour i de 1 à 9 Faire
      Pour j de 1 à 9 Faire
         ÉcrireSansRetour(G[i, j])
      FinPour
      Écrire("")
   FinPour
Fin`, ['530070000\n600195000\n098000060\n800060003\n400803001\n700020006\n060000280\n000419005\n000080079', '003020600\n900305001\n001806400\n008102900\n700000008\n006708200\n002609500\n800203009\n005010300'],
        { gen: (r) => sudokuGen(r, r.int(38, 46)), random: 3, validate: sudokuValid, limit: 15_000_000, tags: ['recursion'],
          explain: 'Retour sur trace classique : on parcourt les 81 cases dans l’ordre ; pour une case vide, on essaie chaque chiffre compatible, on continue récursivement, et on remet la case à 0 si la suite échoue. La fonction renvoie Vrai dès qu’une grille complète est trouvée, ce qui arrête toute la recherche.' }),
      ex('platine-x3', 'La méthode de Gauss', 5,
        `En génie civil, le calcul des efforts dans une structure se ramène à un **système d’équations linéaires**. Lis \`n\` (entre 2 et 6), puis \`n\` lignes de \`n + 1\` nombres : les coefficients a₁ … aₙ d’une équation suivis du second membre b. Le système a une solution unique. Résous-le par la **méthode du pivot de Gauss** et affiche x₁ … xₙ, un par ligne, **arrondis à 3 chiffres** après la virgule.

Exemple : 2x + y = 5 et x − y = 1 donnent x = 2 et y = 1.`,
        `Algorithme Gauss
Variables
   n, i, j, k, p : entier
   f, t, s : réel
   A : tableau[1..n, 1..n + 1] de réel
   X : tableau[1..n] de réel
Début
   Lire(n)
   Pour i de 1 à n Faire
      Pour j de 1 à n + 1 Faire
         Lire(A[i, j])
      FinPour
   FinPour
   Pour k de 1 à n Faire
      p ← k
      Pour i de k + 1 à n Faire
         Si Abs(A[i, k]) > Abs(A[p, k]) Alors
            p ← i
         FinSi
      FinPour
      Pour j de 1 à n + 1 Faire
         t ← A[k, j]
         A[k, j] ← A[p, j]
         A[p, j] ← t
      FinPour
      Pour i de k + 1 à n Faire
         f ← A[i, k] / A[k, k]
         Pour j de k à n + 1 Faire
            A[i, j] ← A[i, j] - f * A[k, j]
         FinPour
      FinPour
   FinPour
   Pour i de n à 1 pas -1 Faire
      s ← A[i, n + 1]
      Pour j de i + 1 à n Faire
         s ← s - A[i, j] * X[j]
      FinPour
      X[i] ← s / A[i, i]
   FinPour
   Pour i de 1 à n Faire
      Écrire(Arrondi(X[i], 3))
   FinPour
Fin`, ['2\n2 1 5\n1 -1 1', '3\n2 1 -1 8\n-3 -1 2 -11\n-2 1 2 -3', '2\n0 1 3\n1 0 4'],
        { gen: gaussGen, random: 4,
          explain: 'Deux phases. **Élimination** : pour chaque colonne k, on choisit comme pivot la ligne au plus grand coefficient en valeur absolue (cela évite de diviser par zéro et limite les erreurs d’arrondi), on la remonte, puis on annule la colonne k dans toutes les lignes en dessous. **Remontée** : le système est devenu triangulaire, on calcule xₙ, puis xₙ₋₁, etc.' }),
    ],
  },
};
