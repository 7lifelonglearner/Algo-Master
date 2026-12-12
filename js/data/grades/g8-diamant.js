import { ex, qcm, predict, vf } from '../helpers.js';

const L = (arr) => `${arr.length}\n${arr.join('\n')}`;
function wedges(r, n, m, wmax = 100) {
  const seen = new Set();
  const out = [];
  let g = 0;
  while (out.length < m && g++ < m * 20) {
    const u = r.int(1, n), v = r.int(1, n);
    const k = `${Math.min(u, v)}-${Math.max(u, v)}`;
    if (u === v || seen.has(k)) continue;
    seen.add(k);
    out.push(`${u} ${v} ${r.int(1, wmax)}`);
  }
  return `${n} ${out.length}\n${out.join('\n')}`.trim();
}
function polygon(r, n) {
  const pts = [];
  const angles = Array.from({ length: n }, () => r() * Math.PI * 2).sort((a, b) => a - b);
  for (const a of angles) { const rad = r.int(20, 100); pts.push(`${Math.round(rad * Math.cos(a))} ${Math.round(rad * Math.sin(a))}`); }
  return pts;
}

const FIND = `Fonction Trouver(x : entier ; P : tableau de entier) : entier
Début
   Si P[x] <> x Alors
      P[x] ← Trouver(P[x], P)
   FinSi
   Retourner P[x]
FinFonction`;

export default {
  id: 'diamant',
  name: 'Diamant',
  mineral: 'Diamant taille brillant',
  motto: 'Le sommet : les algorithmes qui font tourner les réseaux, les cartes, les moteurs de recherche et les logiciels d’ingénierie. Ici, tu deviens un véritable algorithmicien.',
  inspiration: 'astar',
  levels: [
    // ───────────────────────── D1 ─────────────────────────
    {
      id: 'd1',
      title: 'Union-Find et arbres couvrants',
      summary: 'Regrouper des éléments à toute vitesse, puis relier un réseau au moindre coût (Kruskal).',
      lesson: `
## Qui est dans quel groupe ?

Des villages se relient peu à peu par des routes. À tout moment, on veut savoir si deux villages sont reliés, directement ou non. Refaire un parcours de graphe à chaque question serait trop lent. La structure **Union-Find** répond en un temps quasi constant.

L’idée : chaque groupe a un **représentant**. Chaque élément pointe vers un « parent » ; en remontant les parents, on arrive au représentant de son groupe.

- \`Trouver(x)\` : remonte les parents jusqu’au représentant.
- \`Unir(a, b)\` : relie le représentant de a à celui de b. Les deux groupes n’en font plus qu’un.

\`\`\`algo
Algorithme UnionFind

${FIND}

Variables
   P : tableau[1..6] de entier
   i : entier
Début
   Pour i de 1 à 6 Faire
      P[i] ← i
   FinPour
   P[Trouver(1, P)] ← Trouver(2, P)
   P[Trouver(3, P)] ← Trouver(4, P)
   P[Trouver(2, P)] ← Trouver(4, P)
   Écrire("1 et 3 reliés ? ", Trouver(1, P) = Trouver(3, P))
   Écrire("1 et 5 reliés ? ", Trouver(1, P) = Trouver(5, P))
Fin
\`\`\`

La ligne \`P[x] ← Trouver(P[x], P)\` est la **compression de chemin** : en remontant, on fait pointer chaque élément directement vers le représentant. Les recherches suivantes deviennent quasi instantanées.

## L’arbre couvrant de poids minimal

On veut électrifier \`n\` villages. Chaque ligne possible entre deux villages a un coût. Quel ensemble de lignes relie **tous** les villages pour le moindre coût total ? La réponse est un **arbre couvrant de poids minimal**.

L’algorithme de **Kruskal** (1956) est glouton, et il est prouvé optimal :

1. trier les lignes par coût croissant ;
2. les examiner dans cet ordre : on garde une ligne si elle relie deux groupes **différents** (sinon elle formerait une boucle inutile) ;
3. s’arrêter quand tous les villages sont reliés (n − 1 lignes).

Union-Find dit en un instant si deux villages sont déjà dans le même groupe. C’est le mariage parfait de deux idées.

:::histoire Le saviez-vous ?
Le premier algorithme d’arbre couvrant minimal a été publié en 1926 par Otakar Borůvka, pour concevoir le réseau électrique de la Moravie (en Tchéquie). Le problème qui t’est posé ici est donc exactement celui qui l’a fait naître.
:::
`,
      exercises: [
        ex('d1-groupes', 'Dans le même groupe ?', 3,
          `Lis \`n\` et \`m\` (jusqu’à 30 000), puis \`m\` liens \`a b\`, puis \`q\` (jusqu’à 30 000) et \`q\` questions \`a b\`. Pour chaque question, affiche \`oui\` si a et b sont reliés (directement ou par une chaîne de liens), sinon \`non\`. Utilise Union-Find : un parcours de graphe par question serait trop lent.`,
          `Algorithme Groupes

${FIND}

Variables
   n, m, q, i, a, b : entier
   P : tableau[1..n] de entier
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      P[i] ← i
   FinPour
   Pour i de 1 à m Faire
      Lire(a, b)
      P[Trouver(a, P)] ← Trouver(b, P)
   FinPour
   Lire(q)
   Pour i de 1 à q Faire
      Lire(a, b)
      Si Trouver(a, P) = Trouver(b, P) Alors
         Écrire("oui")
      Sinon
         Écrire("non")
      FinSi
   FinPour
Fin`, ['5 3\n1 2\n3 4\n2 3\n3\n1 4\n1 5\n4 4', '3 0\n1\n1 2'],
          { gen: (r) => { const n = r.int(20000, 30000), m = r.int(Math.floor(n / 2), n), q = r.int(20000, 30000); return `${n} ${m}\n${Array.from({ length: m }, () => `${r.int(1, n)} ${r.int(1, n)}`).join('\n')}\n${q}\n${Array.from({ length: q }, () => `${r.int(1, n)} ${r.int(1, n)}`).join('\n')}`; }, random: 2, limit: 3_000_000, tags: ['graphe', 'recursion'], hints: ['P[i] ← i au départ : chacun est son propre représentant.', 'Pour un lien a b : P[Trouver(a)] ← Trouver(b).', 'Deux éléments sont reliés s’ils ont le même représentant.'] }),
        ex('d1-kruskal', 'Le réseau électrique', 4,
          `Lis \`n\` villages et \`m\` lignes possibles (\`u v coût\`, jusqu’à 20 000 lignes). Affiche le coût total minimal pour relier tous les villages, ou \`impossible\` si on ne peut pas tous les relier.`,
          `Algorithme Kruskal

${FIND}

Procédure Fusionner(U, V, C : tableau de entier ; g, mi, d : entier)
Variables
   X, Y, Z : tableau[1..d - g + 1] de entier
   i, j, k : entier
Début
   i ← g
   j ← mi + 1
   k ← 1
   TantQue i <= mi OU j <= d Faire
      Si j > d OU (i <= mi ET C[i] <= C[j]) Alors
         X[k] ← U[i]
         Y[k] ← V[i]
         Z[k] ← C[i]
         i ← i + 1
      Sinon
         X[k] ← U[j]
         Y[k] ← V[j]
         Z[k] ← C[j]
         j ← j + 1
      FinSi
      k ← k + 1
   FinTantQue
   Pour k de 1 à d - g + 1 Faire
      U[g + k - 1] ← X[k]
      V[g + k - 1] ← Y[k]
      C[g + k - 1] ← Z[k]
   FinPour
FinProcédure

Procédure Trier(U, V, C : tableau de entier ; g, d : entier)
Variables
   mi : entier
Début
   Si g < d Alors
      mi ← (g + d) div 2
      Trier(U, V, C, g, mi)
      Trier(U, V, C, mi + 1, d)
      Fusionner(U, V, C, g, mi, d)
   FinSi
FinProcédure

Variables
   n, m, i, a, b, total, nb : entier
   U, V, C : tableau[1..m] de entier
   P : tableau[1..n] de entier
Début
   Lire(n, m)
   Pour i de 1 à m Faire
      Lire(U[i], V[i], C[i])
   FinPour
   Trier(U, V, C, 1, m)
   Pour i de 1 à n Faire
      P[i] ← i
   FinPour
   total ← 0
   nb ← 0
   Pour i de 1 à m Faire
      a ← Trouver(U[i], P)
      b ← Trouver(V[i], P)
      Si a <> b Alors
         P[a] ← b
         total ← total + C[i]
         nb ← nb + 1
      FinSi
   FinPour
   Si nb = n - 1 Alors
      Écrire(total)
   Sinon
      Écrire("impossible")
   FinSi
Fin`, ['4 5\n1 2 10\n2 3 15\n1 3 5\n3 4 4\n2 4 8', '3 1\n1 2 5', '1 0'],
          { gen: (r) => { const n = r.int(2, 3000); const lines = []; for (let i = 2; i <= n; i++) if (r() < 0.98) lines.push(`${r.int(1, i - 1)} ${i} ${r.int(1, 1000)}`); const extra = wedges(r, n, r.int(n, 3 * n), 1000).split('\n').slice(1).filter(Boolean); const all = r.shuffle([...lines, ...extra]); return `${n} ${all.length}\n${all.join('\n')}`; }, random: 3, limit: 4_000_000, tags: ['graphe', 'tri'], hints: ['Trie les lignes par coût croissant (avec un tri efficace, en déplaçant les trois tableaux ensemble).', 'Garde une ligne si ses deux villages ont des représentants différents, puis unis-les.', 'Tout est relié si tu as gardé exactement n − 1 lignes.'] }),
        ex('d1-evolution', 'Le décompte des groupes', 3,
          `Au départ, \`n\` personnes sont chacune seule dans son groupe. Lis \`n\` et \`m\` (jusqu’à 30 000) puis \`m\` liens \`a b\` ajoutés un par un. Après chaque lien, affiche le nombre de groupes, sur une ligne, valeurs séparées par une espace.`,
          `Algorithme Decompte

${FIND}

Variables
   n, m, i, a, b, g : entier
   P : tableau[1..n] de entier
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      P[i] ← i
   FinPour
   g ← n
   Pour i de 1 à m Faire
      Lire(a, b)
      a ← Trouver(a, P)
      b ← Trouver(b, P)
      Si a <> b Alors
         P[a] ← b
         g ← g - 1
      FinSi
      ÉcrireSansRetour(g, " ")
   FinPour
   Écrire("")
Fin`, ['5 4\n1 2\n3 4\n1 2\n2 4', '2 1\n1 1'],
          { gen: (r) => { const n = r.int(10000, 30000), m = r.int(10000, 30000); return `${n} ${m}\n${Array.from({ length: m }, () => `${r.int(1, n)} ${r.int(1, n)}`).join('\n')}`; }, random: 2, limit: 3_000_000, tags: ['graphe'], hints: ['Le nombre de groupes diminue de 1 exactement quand un lien relie deux groupes différents.'] }),
      ],
      quiz: [
        qcm('Dans Union-Find, que fait la compression de chemin ?', ['Elle trie les éléments', 'Elle fait pointer les éléments directement vers le représentant', 'Elle supprime des groupes', 'Elle compte les éléments'], 1, 'Les recherches suivantes deviennent quasi immédiates.'),
        qcm('Un arbre couvrant d’un graphe connexe de n sommets contient…', ['n arêtes', 'n − 1 arêtes', 'n² arêtes', 'autant d’arêtes que le graphe'], 1, 'Un arbre de n sommets a toujours n − 1 arêtes.'),
        qcm('Pourquoi Kruskal rejette-t-il une arête dont les deux extrémités sont dans le même groupe ?', ['Elle coûte trop cher', 'Elle formerait un cycle inutile', 'Elle est mal orientée', 'Il ne la rejette pas'], 1, 'Les deux sommets sont déjà reliés : l’ajouter ne servirait à rien.'),
        predict(`Algorithme Q
Variables
   P : tableau[1..5] de entier
   i, x : entier
Début
   P[1] ← 1
   P[2] ← 1
   P[3] ← 2
   P[4] ← 3
   P[5] ← 5
   x ← 4
   TantQue P[x] <> x Faire
      x ← P[x]
   FinTantQue
   Écrire(x)
Fin`, '4 → 3 → 2 → 1 : le représentant de 4 est 1.'),
        vf('Kruskal est un algorithme glouton qui donne toujours un arbre couvrant de poids minimal.', true, 'Pour ce problème, le choix glouton est prouvé optimal.'),
      ],
      evalCode: ex('d1-eval', 'Le maillon faible', 3,
        `On a relié \`n\` villages avec le réseau le moins cher possible (arbre couvrant minimal de Kruskal). Lis le graphe (\`n m\` puis \`m\` lignes \`u v coût\`, graphe connexe, m ≤ 3 000) et affiche le coût de la **ligne la plus chère** de ce réseau (0 si n = 1).`,
        `Algorithme MaillonFaible

${FIND}

Variables
   n, m, i, j, a, b, t, best : entier
   U, V, C : tableau[1..m] de entier
   P : tableau[1..n] de entier
Début
   Lire(n, m)
   Pour i de 1 à m Faire
      Lire(U[i], V[i], C[i])
   FinPour
   Pour i de 2 à m Faire
      j ← i
      TantQue j > 1 ET C[j - 1] > C[j] Faire
         t ← C[j]
         C[j] ← C[j - 1]
         C[j - 1] ← t
         t ← U[j]
         U[j] ← U[j - 1]
         U[j - 1] ← t
         t ← V[j]
         V[j] ← V[j - 1]
         V[j - 1] ← t
         j ← j - 1
      FinTantQue
   FinPour
   Pour i de 1 à n Faire
      P[i] ← i
   FinPour
   best ← 0
   Pour i de 1 à m Faire
      a ← Trouver(U[i], P)
      b ← Trouver(V[i], P)
      Si a <> b Alors
         P[a] ← b
         best ← C[i]
      FinSi
   FinPour
   Écrire(best)
Fin`, ['4 5\n1 2 10\n2 3 15\n1 3 5\n3 4 4\n2 4 8', '1 0', '2 2\n1 2 9\n1 2 3'],
        { gen: (r) => { const n = r.int(2, 60); const lines = []; for (let i = 2; i <= n; i++) lines.push(`${r.int(1, i - 1)} ${i} ${r.int(1, 500)}`); return `${n} ${lines.length}\n${lines.join('\n')}`; }, tags: ['graphe'] }),
    },

    // ───────────────────────── D2 ─────────────────────────
    {
      id: 'd2',
      title: 'Le tas et A*',
      summary: 'La file de priorité en O(log n), Dijkstra accéléré, et la recherche guidée A*.',
      lesson: `
## Le tas binaire : toujours le plus petit sous la main

Dijkstra choisit sans cesse « le sommet non fixé le plus proche ». Le chercher dans tout le tableau coûte O(n) à chaque fois. Un **tas binaire** (une *file de priorité*) donne le plus petit élément en **O(log n)**.

Un tas est un arbre rangé dans un tableau \`H[1..t]\` : les enfants de la case i sont les cases 2i et 2i + 1, et **chaque case est plus petite que ses enfants**. Le minimum est donc toujours en \`H[1]\`.

- **Insérer** : on place la valeur en dernière position, puis on la fait **remonter** en l’échangeant avec son parent (case i div 2) tant qu’elle est plus petite.
- **Extraire le minimum** : on prend \`H[1]\`, on met la dernière valeur à sa place, puis on la fait **descendre** en l’échangeant avec le plus petit de ses enfants tant qu’elle est plus grande.

Chaque opération parcourt une seule branche de l’arbre : environ log₂(t) étapes.

\`\`\`algo
Algorithme Tas
Variables
   H : tableau[1..20] de entier
   t, i, x, v, tmp : entier
Début
   t ← 0
   Pour x de 1 à 8 Faire
      v ← (x * 37) mod 23
      t ← t + 1
      H[t] ← v
      i ← t
      TantQue i > 1 ET H[i div 2] > H[i] Faire
         tmp ← H[i]
         H[i] ← H[i div 2]
         H[i div 2] ← tmp
         i ← i div 2
      FinTantQue
   FinPour
   Écrire("Le plus petit : ", H[1], " — le tas : ", H)
Fin
\`\`\`

## A* : chercher en visant la cible

Dijkstra explore dans toutes les directions, comme une tache d’huile. Quand on connaît la position de l’arrivée, on peut faire mieux : **A\\*** (1968) ajoute à la distance déjà parcourue une **estimation** de la distance restante, l’**heuristique**. Sur une grille, la distance de Manhattan \`|x − xA| + |y − yA|\` est une bonne estimation : elle ne surestime jamais le vrai trajet.

A* traite d’abord les cases dont **distance parcourue + estimation** est la plus petite : il fonce vers la cible et explore beaucoup moins de cases. La vitrine de ce grade montre la différence en direct.

:::retenir Quand l’utiliser
- Toutes les distances depuis un point : Dijkstra.
- Le trajet vers **une** cible connue, avec une bonne heuristique : A*.
- Dans les deux cas, un tas rend l’algorithme rapide sur de grands graphes.
:::

:::histoire Le saviez-vous ?
A* a été inventé pour le robot Shakey, à Stanford, l’un des premiers robots capables de planifier ses déplacements. On le retrouve aujourd’hui dans les jeux vidéo, la robotique et les rovers martiens.
:::
`,
      exercises: [
        ex('d2-tas', 'La file de priorité', 4,
          `Un service d’urgence reçoit \`n\` opérations (jusqu’à 30 000) : \`A x\` (un patient de gravité x arrive ; plus x est petit, plus c’est urgent) ou \`S\` (on soigne le patient le plus urgent). Pour chaque \`S\`, affiche la gravité du patient soigné, ou \`vide\`. Implémente un tas binaire : chercher le minimum dans un tableau serait trop lent.`,
          `Algorithme Urgences
Variables
   n, i, t, x, j, c, tmp : entier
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
         j ← t
         TantQue j > 1 ET H[j div 2] > H[j] Faire
            tmp ← H[j]
            H[j] ← H[j div 2]
            H[j div 2] ← tmp
            j ← j div 2
         FinTantQue
      SinonSi t = 0 Alors
         Écrire("vide")
      Sinon
         Écrire(H[1])
         H[1] ← H[t]
         t ← t - 1
         j ← 1
         TantQue 2 * j <= t Faire
            c ← 2 * j
            Si c + 1 <= t ET H[c + 1] < H[c] Alors
               c ← c + 1
            FinSi
            Si H[c] < H[j] Alors
               tmp ← H[j]
               H[j] ← H[c]
               H[c] ← tmp
               j ← c
            Sinon
               j ← t
            FinSi
         FinTantQue
      FinSi
   FinPour
Fin`, ['6\nA 5\nA 2\nA 8\nS\nS\nA 1', '2\nS\nA 3', '5\nA 4\nA 4\nS\nS\nS'],
          { gen: (r) => { const n = r.int(20000, 30000); return `${n}\n${Array.from({ length: n }, () => (r() < 0.6 ? `A ${r.int(1, 100000)}` : 'S')).join('\n')}`; }, random: 2, limit: 3_000_000, hints: ['Insertion : place en dernier, puis fais remonter tant que le parent est plus grand.', 'Extraction : H[1] est le minimum ; mets le dernier élément à sa place et fais-le descendre vers le plus petit enfant.'] }),
        ex('d2-terrain', 'Le terrain accidenté', 4,
          `Un engin de chantier traverse un terrain de \`l × c\` cases (jusqu’à 70 × 70). Chaque case contient un chiffre de 1 à 9 : le coût pour **entrer** dans cette case. L’engin part de la case en haut à gauche (son coût ne compte pas) et doit atteindre celle en bas à droite, en se déplaçant d’une case vers le haut, le bas, la gauche ou la droite. Lis \`l\`, \`c\` et le terrain (des lignes de chiffres collés) et affiche le coût minimal du trajet. Il faudra Dijkstra avec un tas.`,
          `Algorithme Terrain
Variables
   l, c, i, j, k, t, p, q, x, y, nx, ny, d, nd, tmp, ch, u : entier
   ligne : chaîne
   G, D : tableau[1..l, 1..c] de entier
   HD, HX, HY : tableau[1..4 * l * c + 4] de entier
   DX, DY : tableau[1..4] de entier
Début
   Lire(l, c)
   Pour i de 1 à l Faire
      Lire(ligne)
      Pour j de 1 à c Faire
         G[i, j] ← Code(ligne[j]) - Code("0")
         D[i, j] ← INFINI
      FinPour
   FinPour
   DX[1] ← 1
   DY[1] ← 0
   DX[2] ← -1
   DY[2] ← 0
   DX[3] ← 0
   DY[3] ← 1
   DX[4] ← 0
   DY[4] ← -1
   D[1, 1] ← 0
   t ← 1
   HD[1] ← 0
   HX[1] ← 1
   HY[1] ← 1
   TantQue t > 0 Faire
      d ← HD[1]
      x ← HX[1]
      y ← HY[1]
      HD[1] ← HD[t]
      HX[1] ← HX[t]
      HY[1] ← HY[t]
      t ← t - 1
      p ← 1
      TantQue 2 * p <= t Faire
         ch ← 2 * p
         Si ch + 1 <= t ET HD[ch + 1] < HD[ch] Alors
            ch ← ch + 1
         FinSi
         Si HD[ch] < HD[p] Alors
            tmp ← HD[p]
            HD[p] ← HD[ch]
            HD[ch] ← tmp
            tmp ← HX[p]
            HX[p] ← HX[ch]
            HX[ch] ← tmp
            tmp ← HY[p]
            HY[p] ← HY[ch]
            HY[ch] ← tmp
            p ← ch
         Sinon
            p ← t
         FinSi
      FinTantQue
      Si d = D[x, y] Alors
         Pour k de 1 à 4 Faire
            nx ← x + DX[k]
            ny ← y + DY[k]
            Si nx >= 1 ET nx <= l ET ny >= 1 ET ny <= c Alors
               nd ← d + G[nx, ny]
               Si nd < D[nx, ny] Alors
                  D[nx, ny] ← nd
                  t ← t + 1
                  HD[t] ← nd
                  HX[t] ← nx
                  HY[t] ← ny
                  q ← t
                  TantQue q > 1 ET HD[q div 2] > HD[q] Faire
                     u ← q div 2
                     tmp ← HD[q]
                     HD[q] ← HD[u]
                     HD[u] ← tmp
                     tmp ← HX[q]
                     HX[q] ← HX[u]
                     HX[u] ← tmp
                     tmp ← HY[q]
                     HY[q] ← HY[u]
                     HY[u] ← tmp
                     q ← u
                  FinTantQue
               FinSi
            FinSi
         FinPour
      FinSi
   FinTantQue
   Écrire(D[l, c])
Fin`, ['3 3\n131\n919\n111', '1 1\n5', '2 4\n1999\n1111'],
          { gen: (r) => { const l = r.int(40, 70), c = r.int(40, 70); return `${l} ${c}\n${Array.from({ length: l }, () => r.list(c, 1, 9).join('')).join('\n')}`; }, random: 2, limit: 6_000_000, tags: ['graphe'], hints: ['Chaque case est un sommet ; aller vers une voisine coûte la valeur de la voisine.', 'Le tas contient des triplets (distance, ligne, colonne) rangés dans trois tableaux parallèles.', 'Quand on extrait une case dont la distance est périmée (plus grande que D[x, y]), on l’ignore.'] }),
      ],
      quiz: [
        qcm('Dans un tas binaire rangé dans un tableau, où sont les enfants de la case 5 ?', ['4 et 6', '10 et 11', '6 et 7', '25 et 26'], 1, 'Les enfants de i sont 2i et 2i + 1.'),
        qcm('Où se trouve le plus petit élément d’un tas « min » ?', ['À la fin du tableau', 'À la case 1', 'Au milieu', 'N’importe où'], 1, 'Chaque case est plus petite que ses enfants : la racine est le minimum.'),
        qcm('Quel est le coût d’une insertion dans un tas de n éléments ?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 1, 'L’élément remonte au plus d’une hauteur d’arbre.'),
        qcm('Pourquoi l’heuristique de A* ne doit-elle jamais surestimer la distance restante ?', ['Pour aller plus vite', 'Pour garantir que le chemin trouvé est le plus court', 'Pour économiser la mémoire', 'Ce n’est pas nécessaire'], 1, 'Une heuristique « admissible » garantit l’optimalité.'),
        vf('Sur une grille où l’on se déplace en 4 directions, la distance de Manhattan est une heuristique admissible.', true, 'On ne peut pas aller plus vite que |dx| + |dy| déplacements.'),
      ],
      evalCode: ex('d2-eval', 'Fusionner les listes', 4,
        `\`k\` agences (k ≤ 100) envoient chacune une liste de montants **déjà triée**. Lis \`k\`, puis pour chaque agence son nombre de montants suivi des montants. Affiche, sur une ligne, tous les montants triés (au total jusqu’à 30 000). Indice : un tas contenant la tête de chaque liste donne toujours le prochain plus petit.`,
        `Algorithme FusionK
Variables
   k, i, j, n, t, p, c, tmp, total, x, a, u : entier
   V : tableau[1..30000] de entier
   Deb, Fin2 : tableau[1..k] de entier
   HV, HA : tableau[1..k] de entier
Début
   Lire(k)
   n ← 0
   Pour i de 1 à k Faire
      Lire(total)
      Deb[i] ← n + 1
      Pour j de 1 à total Faire
         n ← n + 1
         Lire(V[n])
      FinPour
      Fin2[i] ← n
   FinPour
   t ← 0
   Pour i de 1 à k Faire
      Si Deb[i] <= Fin2[i] Alors
         t ← t + 1
         HV[t] ← V[Deb[i]]
         HA[t] ← i
         p ← t
         TantQue p > 1 ET HV[p div 2] > HV[p] Faire
            u ← p div 2
            tmp ← HV[p]
            HV[p] ← HV[u]
            HV[u] ← tmp
            tmp ← HA[p]
            HA[p] ← HA[u]
            HA[u] ← tmp
            p ← u
         FinTantQue
      FinSi
   FinPour
   TantQue t > 0 Faire
      x ← HV[1]
      a ← HA[1]
      ÉcrireSansRetour(x, " ")
      Deb[a] ← Deb[a] + 1
      Si Deb[a] <= Fin2[a] Alors
         HV[1] ← V[Deb[a]]
      Sinon
         HV[1] ← HV[t]
         HA[1] ← HA[t]
         t ← t - 1
      FinSi
      p ← 1
      TantQue 2 * p <= t Faire
         c ← 2 * p
         Si c + 1 <= t ET HV[c + 1] < HV[c] Alors
            c ← c + 1
         FinSi
         Si HV[c] < HV[p] Alors
            tmp ← HV[p]
            HV[p] ← HV[c]
            HV[c] ← tmp
            tmp ← HA[p]
            HA[p] ← HA[c]
            HA[c] ← tmp
            p ← c
         Sinon
            p ← t
         FinSi
      FinTantQue
   FinTantQue
   Écrire("")
Fin`, ['3\n3\n1\n4\n9\n2\n2\n3\n1\n7', '1\n0', '2\n1\n5\n1\n5'],
        { gen: (r) => { const k = r.int(1, 30); const parts = []; for (let i = 0; i < k; i++) { const a = r.list(r.int(0, 40), 0, 1000).sort((x, y) => x - y); parts.push(`${a.length}${a.length ? '\n' + a.join('\n') : ''}`); } return `${k}\n${parts.join('\n')}`; } }),
    },

    // ───────────────────────── D3 ─────────────────────────
    {
      id: 'd3',
      title: 'Algorithmes sur les textes',
      summary: 'Compression, recherche de motif en temps linéaire (KMP) et codage de Huffman.',
      lesson: `
## Chercher un mot dans un texte

Quand tu fais Ctrl + F, le logiciel cherche un **motif** dans un **texte**. La méthode naïve essaie chaque position du texte et compare lettre à lettre. Dans le pire des cas (texte « aaaa…ab », motif « aaab »), elle refait sans cesse les mêmes comparaisons : O(n × m).

L’algorithme de **Knuth-Morris-Pratt** (KMP, 1977) ne recule jamais dans le texte. Il précalcule, pour le motif, la **fonction préfixe** : \`pi[i]\` est la longueur du plus long préfixe du motif qui est aussi suffixe de ses i premières lettres. En cas d’échec, cette table dit de combien on peut se décaler sans rien rater. Résultat : O(n + m).

\`\`\`algo input=abacabab
Algorithme FonctionPrefixe
Variables
   m : chaîne
   n, i, k : entier
   pi : tableau[1..Longueur(m)] de entier
Début
   Lire(m)
   n ← Longueur(m)
   pi[1] ← 0
   k ← 0
   Pour i de 2 à n Faire
      TantQue k > 0 ET m[k + 1] <> m[i] Faire
         k ← pi[k]
      FinTantQue
      Si m[k + 1] = m[i] Alors
         k ← k + 1
      FinSi
      pi[i] ← k
   FinPour
   Écrire(pi)
Fin
\`\`\`

Pour chercher le motif dans un texte, on applique exactement la même boucle en parcourant le texte : quand \`k\` atteint la longueur du motif, on a trouvé une occurrence.

## Compresser : dire la même chose avec moins de bits

- Le **codage par plages** (RLE) remplace les répétitions : « AAAABBBCC » devient « 4A3B2C ». Parfait pour des images simples ou des fax.
- Le **codage de Huffman** (1952) donne un code court aux lettres fréquentes et un code long aux lettres rares, comme le morse. On construit un arbre en fusionnant à chaque étape **les deux poids les plus petits**. Le coût total du message encodé est la somme des poids de toutes les fusions.

:::histoire Le saviez-vous ?
Le codage de Huffman a été inventé par David Huffman alors qu’il était étudiant, pour éviter un examen final : son professeur avait proposé ce problème en devoir à la place. Il est aujourd’hui au cœur des formats ZIP, JPEG et MP3.
:::
`,
      exercises: [
        ex('d3-rle', 'La compression par plages', 2,
          `Lis un texte (sans espace, sans chiffre) et compresse-le : chaque suite de lettres identiques consécutives est remplacée par sa longueur suivie de la lettre. \`AAAABBBCCD\` donne \`4A3B2C1D\`.`,
          `Algorithme RLE
Variables
   s, r : chaîne
   i, c : entier
Début
   Lire(s)
   r ← ""
   c ← 1
   Pour i de 2 à Longueur(s) + 1 Faire
      Si i <= Longueur(s) ET s[i] = s[i - 1] Alors
         c ← c + 1
      Sinon
         r ← r + VersChaîne(c) + s[i - 1]
         c ← 1
      FinSi
   FinPour
   Écrire(r)
Fin`, ['AAAABBBCCD', 'x', 'abab', 'zzzzzzzzzzzz'], { gen: (r) => Array.from({ length: r.int(1, 10) }, () => r.pick(['a', 'b', 'c', 'X']).repeat(r.int(1, 12))).join(''), hints: ['Compte la longueur de la plage en cours ; quand la lettre change (ou à la fin), écris le compte et la lettre.'] }),
        ex('d3-kmp', 'Toutes les occurrences', 4,
          `Lis un texte (jusqu’à 60 000 lettres) puis un motif (jusqu’à 2 000 lettres), sur deux lignes. Affiche le nombre d’occurrences du motif dans le texte (elles peuvent se chevaucher) puis la position de la première (ou \`-1\`). La méthode naïve sera trop lente sur certains tests : utilise KMP.`,
          `Algorithme KMP
Variables
   t, m : chaîne
   n, lm, i, k, c, p : entier
   pi : tableau[1..Longueur(m)] de entier
Début
   Lire(t)
   Lire(m)
   n ← Longueur(t)
   lm ← Longueur(m)
   pi[1] ← 0
   k ← 0
   Pour i de 2 à lm Faire
      TantQue k > 0 ET m[k + 1] <> m[i] Faire
         k ← pi[k]
      FinTantQue
      Si m[k + 1] = m[i] Alors
         k ← k + 1
      FinSi
      pi[i] ← k
   FinPour
   k ← 0
   c ← 0
   p ← -1
   Pour i de 1 à n Faire
      TantQue k > 0 ET m[k + 1] <> t[i] Faire
         k ← pi[k]
      FinTantQue
      Si m[k + 1] = t[i] Alors
         k ← k + 1
      FinSi
      Si k = lm Alors
         c ← c + 1
         Si p = -1 Alors
            p ← i - lm + 1
         FinSi
         k ← pi[k]
      FinSi
   FinPour
   Écrire(c)
   Écrire(p)
Fin`, ['abababa\naba', 'algorithme\nxyz', 'aaaa\naa'],
          { gen: (r) => { const lm = r.int(500, 2000); const n = r.int(40000, 60000); return `${'a'.repeat(n)}\n${'a'.repeat(lm - 1)}b`; }, random: 1, limit: 2_000_000, hints: ['Calcule d’abord la fonction préfixe du motif.', 'Parcours le texte une seule fois en faisant évoluer k (longueur du préfixe reconnu) ; en cas d’échec, k ← pi[k].', 'Quand k atteint la longueur du motif, compte une occurrence puis k ← pi[k] pour autoriser les chevauchements.'] }),
        ex('d3-huffman', 'Le code de Huffman', 3,
          `Lis \`n\` (entre 1 et 200) puis \`n\` fréquences (entiers positifs). Construis l’arbre de Huffman en fusionnant à chaque étape les deux plus petits poids, et affiche le **coût total** du message encodé, c’est-à-dire la somme des poids de toutes les fusions (0 si n = 1).`,
          `Algorithme Huffman
Variables
   n, i, k, a, b, total : entier
   P : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(P[i])
   FinPour
   total ← 0
   Pour k de n à 2 pas -1 Faire
      a ← 1
      Pour i de 2 à k Faire
         Si P[i] < P[a] Alors
            a ← i
         FinSi
      FinPour
      i ← P[a]
      P[a] ← P[k]
      P[k] ← i
      b ← 1
      Pour i de 2 à k - 1 Faire
         Si P[i] < P[b] Alors
            b ← i
         FinSi
      FinPour
      P[b] ← P[b] + P[k]
      total ← total + P[b]
   FinPour
   Écrire(total)
Fin`, ['4\n5\n9\n12\n13', '1\n42', '3\n1\n1\n1'], { gen: (r) => { const n = r.int(1, 200); return `${n}\n${r.list(n, 1, 1000).join('\n')}`; }, hints: ['Tant qu’il reste au moins deux poids : retire les deux plus petits, ajoute leur somme au total et remets la somme dans la liste.'] }),
      ],
      quiz: [
        qcm('Que vaut la fonction préfixe pi du mot « abab » à la dernière position ?', ['0', '1', '2', '4'], 2, '« ab » est à la fois préfixe et suffixe de « abab ».'),
        qcm('Quelle est la complexité de KMP pour un texte de longueur n et un motif de longueur m ?', ['O(n × m)', 'O(n + m)', 'O(n²)', 'O(log n)'], 1, 'On ne recule jamais dans le texte.'),
        predict(`Algorithme Q
Variables
   s : chaîne
   i, c : entier
Début
   s ← "mississippi"
   c ← 0
   Pour i de 1 à Longueur(s) - 1 Faire
      Si s[i] = s[i + 1] Alors
         c ← c + 1
      FinSi
   FinPour
   Écrire(c)
Fin`, 'Trois paires de lettres doublées : ss, ss, pp.'),
        qcm('Dans un code de Huffman, quelles lettres reçoivent les codes les plus courts ?', ['Les premières de l’alphabet', 'Les plus fréquentes', 'Les plus rares', 'Les voyelles'], 1, 'Elles apparaissent souvent : chaque bit gagné compte beaucoup.'),
        vf('Le codage par plages (RLE) réduit toujours la taille d’un texte.', false, '« abcd » devient « 1a1b1c1d » : deux fois plus long !'),
      ],
      evalCode: ex('d3-eval', 'Le motif qui se répète', 3,
        `Un texte est **périodique** s’il est formé d’un motif répété plusieurs fois : « abcabcabc » est « abc » répété 3 fois. Lis un mot (jusqu’à 50 000 lettres) et affiche la longueur du plus petit motif dont la répétition donne exactement ce mot (le mot entier s’il n’est pas périodique). Indice : la fonction préfixe donne la réponse en O(n).`,
        `Algorithme Periode
Variables
   m : chaîne
   n, i, k, p : entier
   pi : tableau[1..Longueur(m)] de entier
Début
   Lire(m)
   n ← Longueur(m)
   pi[1] ← 0
   k ← 0
   Pour i de 2 à n Faire
      TantQue k > 0 ET m[k + 1] <> m[i] Faire
         k ← pi[k]
      FinTantQue
      Si m[k + 1] = m[i] Alors
         k ← k + 1
      FinSi
      pi[i] ← k
   FinPour
   p ← n - pi[n]
   Si n mod p = 0 Alors
      Écrire(p)
   Sinon
      Écrire(n)
   FinSi
Fin`, ['abcabcabc', 'abab', 'abcab', 'z'], { gen: (r) => { const w = r.word(1, 6, 'ab'); return r() < 0.7 ? w.repeat(r.int(1, 8000 / w.length)) : w.repeat(r.int(2, 20)) + 'a'; }, limit: 2_000_000 }),
    },

    // ───────────────────────── D4 ─────────────────────────
    {
      id: 'd4',
      title: 'Géométrie et calcul numérique',
      summary: 'Orientation, aire d’un polygone, point dans un polygone, méthode de Newton et intégration de Simpson.',
      lesson: `
## Le produit vectoriel, couteau suisse de la géométrie

Pour trois points A, B, C, la quantité

\`(B.x − A.x) × (C.y − A.y) − (B.y − A.y) × (C.x − A.x)\`

est positive si C est **à gauche** de la droite (AB) parcourue de A vers B, négative s’il est **à droite**, nulle s’ils sont **alignés**. Ce simple calcul permet de tester les intersections de segments, de construire des enveloppes convexes et de calculer des aires, sans aucune trigonométrie.

## L’aire d’une parcelle : la formule du lacet

Un géomètre relève les sommets d’une parcelle dans l’ordre. Son aire se calcule avec la **formule du lacet** (ou de Gauss) :

\`Aire = |Σ (xᵢ × yᵢ₊₁ − xᵢ₊₁ × yᵢ)| / 2\`, en revenant au premier point après le dernier.

C’est exactement ce que font les logiciels de topographie et de cadastre.

\`\`\`algo
Algorithme Lacet
Constantes
   N = 4
Variables
   X, Y : tableau[1..N] de réel
   i, j : entier
   s : réel
Début
   X[1] ← 0
   Y[1] ← 0
   X[2] ← 40
   Y[2] ← 0
   X[3] ← 40
   Y[3] ← 25
   X[4] ← 0
   Y[4] ← 25
   s ← 0
   Pour i de 1 à N Faire
      j ← i mod N + 1
      s ← s + X[i] * Y[j] - X[j] * Y[i]
   FinPour
   Écrire("Aire : ", Abs(s) / 2, " m2")
Fin
\`\`\`

## Résoudre f(x) = 0 : la méthode de Newton

Pour trouver une racine d’une fonction f, on part d’une estimation x et on la remplace par \`x − f(x) / f'(x)\` : c’est l’intersection de la tangente avec l’axe. Quand elle converge, le nombre de chiffres exacts double à chaque étape. Ta calculatrice l’utilise pour calculer les racines carrées.

## Intégrer : la méthode de Simpson

Pour calculer l’aire sous une courbe (une charge répartie sur une poutre, un débit au cours du temps), on découpe l’intervalle en un nombre pair \`n\` de tranches de largeur h et on approxime la courbe par des paraboles :

\`∫ f ≈ h/3 × [f(x₀) + 4 f(x₁) + 2 f(x₂) + 4 f(x₃) + … + 4 f(xₙ₋₁) + f(xₙ)]\`

Elle est exacte pour les polynômes jusqu’au degré 3.

:::attention Les nombres réels sont approximatifs
L’ordinateur range les réels avec environ 15 chiffres significatifs. Deux calculs mathématiquement égaux peuvent différer à la quinzième décimale. Pour comparer des réels, on teste \`Abs(a − b) < 0.000001\` plutôt que \`a = b\`, et on arrondit les résultats affichés.
:::
`,
      exercises: [
        ex('d4-aire', 'L’aire de la parcelle', 2,
          `Lis \`n\` (au moins 3) puis les \`n\` sommets d’une parcelle dans l’ordre (une ligne \`x y\` par sommet, réels). Affiche son aire arrondie à 2 chiffres.`,
          `Algorithme Parcelle
Variables
   n, i, j : entier
   s : réel
   X, Y : tableau[1..n] de réel
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(X[i], Y[i])
   FinPour
   s ← 0
   Pour i de 1 à n Faire
      j ← i mod n + 1
      s ← s + X[i] * Y[j] - X[j] * Y[i]
   FinPour
   Écrire(Arrondi(Abs(s) / 2, 2))
Fin`, ['4\n0 0\n40 0\n40 25\n0 25', '3\n0 0\n4 0\n0 3', '5\n0 0\n4 0\n5 3\n2 5\n-1 3'], { gen: (r) => L(polygon(r, r.int(3, 12))), hints: ['Formule du lacet : somme des xᵢ × yᵢ₊₁ − xᵢ₊₁ × yᵢ, en revenant au premier point.', 'L’indice suivant de i est i mod n + 1.'] }),
        ex('d4-dedans', 'Dedans ou dehors ?', 4,
          `Lis un polygone (\`n\` puis \`n\` sommets entiers dans l’ordre), puis \`q\` points à tester (coordonnées réelles, jamais exactement sur un bord). Pour chacun, affiche \`dedans\` ou \`dehors\`. Méthode du rayon : on trace une demi-droite horizontale vers la droite depuis le point et on compte combien de côtés elle coupe ; un nombre impair signifie dedans.`,
          `Algorithme Dedans
Variables
   n, q, i, j, k, c : entier
   x, y, xi : réel
   X, Y : tableau[1..n] de réel
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(X[i], Y[i])
   FinPour
   Lire(q)
   Pour k de 1 à q Faire
      Lire(x, y)
      c ← 0
      Pour i de 1 à n Faire
         j ← i mod n + 1
         Si (Y[i] > y) <> (Y[j] > y) Alors
            xi ← X[i] + (y - Y[i]) * (X[j] - X[i]) / (Y[j] - Y[i])
            Si xi > x Alors
               c ← c + 1
            FinSi
         FinSi
      FinPour
      Si c mod 2 = 1 Alors
         Écrire("dedans")
      Sinon
         Écrire("dehors")
      FinSi
   FinPour
Fin`, ['4\n0 0\n10 0\n10 10\n0 10\n3\n5.5 5.5\n12.5 3.5\n-1.5 9.5', '3\n0 0\n10 0\n0 10\n2\n2.5 2.5\n7.5 7.5'],
          { gen: (r) => { const P = polygon(r, r.int(3, 10)); const q = r.int(1, 10); return `${L(P)}\n${q}\n${Array.from({ length: q }, () => `${r.int(-120, 120) + 0.5} ${r.int(-120, 120) + 0.5}`).join('\n')}`; }, hints: ['Un côté (i, j) est coupé si y est entre Y[i] et Y[j] (une extrémité au-dessus, l’autre pas) et si le point d’intersection est à droite.', 'La comparaison de deux booléens avec <> marche très bien : (Y[i] > y) <> (Y[j] > y).'] }),
        ex('d4-newton', 'La racine cubique de Newton', 3,
          `Lis un réel \`a\` (entre −10⁶ et 10⁶) et calcule sa racine cubique par la méthode de Newton appliquée à f(x) = x³ − a (sans utiliser ^ avec un exposant fractionnaire). Affiche-la arrondie à 6 chiffres après la virgule.`,
          `Algorithme RacineCubique
Variables
   a, x, nx : réel
   k : entier
Début
   Lire(a)
   Si a = 0 Alors
      Écrire(0)
   Sinon
      x ← a
      Si Abs(a) < 1 Alors
         x ← 1
      FinSi
      Pour k de 1 à 200 Faire
         nx ← x - (x * x * x - a) / (3 * x * x)
         x ← nx
      FinPour
      Écrire(Arrondi(x, 6))
   FinSi
Fin`, ['27', '-8', '2', '0', '1000000'], { gen: (r) => `${r.int(-1000000, 1000000) / r.pick([1, 10, 100])}`, hints: ['f(x) = x³ − a et f\'(x) = 3x².', 'Répète x ← x − f(x) / f\'(x) un bon nombre de fois (ou jusqu’à ce que x ne change presque plus).'] }),
        ex('d4-simpson', 'La charge sur la poutre', 3,
          `Une poutre de longueur \`L\` supporte une charge répartie q(x) = a + b·x + c·x² + d·x³ (en kN/m). La force totale est l’intégrale de q entre 0 et L. Lis \`L\`, puis \`a b c d\`, puis un nombre pair \`n\` de tranches, calcule l’intégrale par la méthode de Simpson et affiche-la arrondie à 3 chiffres.`,
          `Algorithme Charge

Fonction Q(x, a, b, c, d : réel) : réel
Début
   Retourner a + b * x + c * x * x + d * x * x * x
FinFonction

Variables
   lg, a, b, c, d, h, s : réel
   n, i : entier
Début
   Lire(lg)
   Lire(a, b, c, d)
   Lire(n)
   h ← lg / n
   s ← Q(0, a, b, c, d) + Q(lg, a, b, c, d)
   Pour i de 1 à n - 1 Faire
      Si i mod 2 = 1 Alors
         s ← s + 4 * Q(i * h, a, b, c, d)
      Sinon
         s ← s + 2 * Q(i * h, a, b, c, d)
      FinSi
   FinPour
   Écrire(Arrondi(s * h / 3, 3))
Fin`, ['6\n10 0 0 0\n4', '4\n0 2 0 0\n2', '5\n1 0.5 -0.2 0.01\n10'], { gen: (r) => `${r.int(1, 20)}\n${r.int(-20, 20)} ${r.int(-10, 10) / 2} ${r.int(-10, 10) / 10} ${r.int(-10, 10) / 100}\n${2 * r.int(1, 50)}`, hints: ['h = L / n ; les points sont xᵢ = i × h.', 'Coefficients : 1 aux deux bouts, 4 pour les i impairs, 2 pour les i pairs, puis multiplier par h / 3.'] }),
      ],
      quiz: [
        qcm('Pour A(0, 0), B(4, 0) et C(2, 3), le produit vectoriel (B − A) ∧ (C − A) vaut…', ['−12', '0', '12', '6'], 2, '4 × 3 − 0 × 2 = 12 : C est à gauche de (AB).'),
        predict(`Algorithme Q
Variables
   X, Y : tableau[1..3] de entier
   i, j, s : entier
Début
   X[1] ← 0
   Y[1] ← 0
   X[2] ← 6
   Y[2] ← 0
   X[3] ← 0
   Y[3] ← 4
   s ← 0
   Pour i de 1 à 3 Faire
      j ← i mod 3 + 1
      s ← s + X[i] * Y[j] - X[j] * Y[i]
   FinPour
   Écrire(Abs(s) / 2)
Fin`, 'Un triangle rectangle de côtés 6 et 4 : aire 12.'),
        qcm('La méthode de Simpson est exacte pour les polynômes jusqu’au degré…', ['1', '2', '3', '5'], 2, 'C’est l’une de ses grandes qualités.'),
        qcm('Pourquoi évite-t-on `Si a = b` avec des réels calculés ?', ['C’est interdit', 'Les arrondis peuvent rendre faux un test mathématiquement vrai', 'C’est trop lent', 'Les réels ne se comparent pas'], 1, 'On teste plutôt Abs(a − b) < une petite tolérance.'),
        vf('Avec la méthode de Newton, le nombre de chiffres exacts double environ à chaque étape quand on est proche de la racine.', true, 'On parle de convergence quadratique.'),
      ],
      evalCode: ex('d4-eval', 'L’orientation', 2,
        `Lis \`q\` puis \`q\` lignes de six entiers \`xA yA xB yB xC yC\`. Pour chaque triplet, affiche \`gauche\` si C est à gauche de la droite allant de A vers B, \`droite\` s’il est à droite, \`alignés\` s’ils sont alignés.`,
        `Algorithme Orientation
Variables
   q, k, xa, ya, xb, yb, xc, yc, v : entier
Début
   Lire(q)
   Pour k de 1 à q Faire
      Lire(xa, ya, xb, yb, xc, yc)
      v ← (xb - xa) * (yc - ya) - (yb - ya) * (xc - xa)
      Si v > 0 Alors
         Écrire("gauche")
      SinonSi v < 0 Alors
         Écrire("droite")
      Sinon
         Écrire("alignés")
      FinSi
   FinPour
Fin`, ['3\n0 0 4 0 2 3\n0 0 4 0 2 -3\n0 0 2 2 5 5', '1\n1 1 1 1 1 1'], { gen: (r) => { const q = r.int(1, 15); return `${q}\n${Array.from({ length: q }, () => r.list(6, -5, 5).join(' ')).join('\n')}`; } }),
    },
  ],

  exam: {
    intro: 'Le sommet. Trois problèmes d’ingénieur, de grande taille : il faudra des algorithmes efficaces et une rigueur sans faille. Les réussir fait de toi un Diamant.',
    problems: [
      ex('diamant-x1', 'La clôture', 5,
        `Un terrain est délimité par \`n\` poteaux (n jusqu’à 6 000, coordonnées entières). On veut l’entourer d’une clôture la plus courte possible qui contienne tous les poteaux : c’est le périmètre de l’**enveloppe convexe**. Lis \`n\` puis les \`n\` poteaux (\`x y\`) et affiche la longueur de la clôture arrondie à 2 chiffres (si tous les poteaux sont alignés, la clôture fait l’aller-retour : deux fois la distance entre les extrêmes).

Méthode conseillée (Andrew, 1979) : trier les points par x puis y, puis construire la chaîne du bas et la chaîne du haut avec une pile, en retirant le sommet tant qu’on ne « tourne pas à gauche ».`,
        `Algorithme Cloture

Procédure Fusionner(X, Y : tableau de entier ; g, mi, d : entier)
Variables
   A, B : tableau[1..d - g + 1] de entier
   i, j, k : entier
Début
   i ← g
   j ← mi + 1
   k ← 1
   TantQue i <= mi OU j <= d Faire
      Si j > d OU (i <= mi ET (X[i] < X[j] OU (X[i] = X[j] ET Y[i] <= Y[j]))) Alors
         A[k] ← X[i]
         B[k] ← Y[i]
         i ← i + 1
      Sinon
         A[k] ← X[j]
         B[k] ← Y[j]
         j ← j + 1
      FinSi
      k ← k + 1
   FinTantQue
   Pour k de 1 à d - g + 1 Faire
      X[g + k - 1] ← A[k]
      Y[g + k - 1] ← B[k]
   FinPour
FinProcédure

Procédure Trier(X, Y : tableau de entier ; g, d : entier)
Variables
   mi : entier
Début
   Si g < d Alors
      mi ← (g + d) div 2
      Trier(X, Y, g, mi)
      Trier(X, Y, mi + 1, d)
      Fusionner(X, Y, g, mi, d)
   FinSi
FinProcédure

Fonction Cross(ox, oy, ax, ay, bx, by : entier) : entier
Début
   Retourner (ax - ox) * (by - oy) - (ay - oy) * (bx - ox)
FinFonction

Variables
   n, i, k, t : entier
   per : réel
   X, Y : tableau[1..n] de entier
   HX, HY : tableau[1..2 * n + 1] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(X[i], Y[i])
   FinPour
   Trier(X, Y, 1, n)
   k ← 0
   Pour i de 1 à n Faire
      TantQue k >= 2 ET Cross(HX[k - 1], HY[k - 1], HX[k], HY[k], X[i], Y[i]) <= 0 Faire
         k ← k - 1
      FinTantQue
      k ← k + 1
      HX[k] ← X[i]
      HY[k] ← Y[i]
   FinPour
   t ← k + 1
   Pour i de n - 1 à 1 pas -1 Faire
      TantQue k >= t ET Cross(HX[k - 1], HY[k - 1], HX[k], HY[k], X[i], Y[i]) <= 0 Faire
         k ← k - 1
      FinTantQue
      k ← k + 1
      HX[k] ← X[i]
      HY[k] ← Y[i]
   FinPour
   per ← 0
   Pour i de 1 à k - 1 Faire
      per ← per + Racine((HX[i + 1] - HX[i]) ^ 2 + (HY[i + 1] - HY[i]) ^ 2)
   FinPour
   Écrire(Arrondi(per, 2))
Fin`, ['6\n0 0\n4 0\n4 3\n0 3\n2 1\n1 2', '3\n0 0\n5 0\n10 0', '4\n0 0\n0 0\n3 4\n3 4', '5\n0 0\n10 0\n5 5\n5 2\n10 10'],
        { gen: (r) => { const n = r.int(4000, 6000); return `${n}\n${Array.from({ length: n }, () => `${r.int(-10000, 10000)} ${r.int(-10000, 10000)}`).join('\n')}`; }, random: 2, limit: 4_000_000, tags: ['tri'],
          explain: 'Après le tri, la chaîne du bas se construit de gauche à droite : chaque nouveau point chasse de la pile les sommets qui feraient « tourner à droite » (produit vectoriel ≤ 0). La chaîne du haut se construit de la même façon de droite à gauche. Le tri domine le coût : O(n log n).' }),
      ex('diamant-x2', 'L’évacuation', 5,
        `Un incendie se déclare dans un bâtiment représenté par une grille (\`l × c\`, jusqu’à 80 × 80) : \`#\` mur, \`.\` libre, \`P\` la position de la personne, \`F\` un foyer d’incendie (il peut y en avoir plusieurs, ou aucun). Chaque minute, la personne se déplace d’une case (haut, bas, gauche, droite) et le feu se propage à toutes les cases libres voisines des cases en feu. La personne ne peut entrer dans une case que si le feu l’atteint **strictement plus tard**. Elle est sauvée en **sortant de la grille** depuis une case du bord, ce qui compte comme un déplacement.

Lis \`l\` et \`c\` puis la grille, et affiche le nombre minimal de minutes pour sortir, ou \`impossible\`.`,
        `Algorithme Evacuation
Variables
   l, c, i, j, k, x, y, nx, ny, tete, queue, rep : entier
   ligne : chaîne
   G : tableau[1..l, 1..c] de caractère
   TF, TP : tableau[1..l, 1..c] de entier
   QX, QY : tableau[1..l * c] de entier
   DX, DY : tableau[1..4] de entier
Début
   Lire(l, c)
   DX[1] ← 1
   DY[1] ← 0
   DX[2] ← -1
   DY[2] ← 0
   DX[3] ← 0
   DY[3] ← 1
   DX[4] ← 0
   DY[4] ← -1
   tete ← 1
   queue ← 0
   Pour i de 1 à l Faire
      Lire(ligne)
      Pour j de 1 à c Faire
         G[i, j] ← ligne[j]
         TF[i, j] ← INFINI
         TP[i, j] ← -1
         Si ligne[j] = "F" Alors
            TF[i, j] ← 0
            queue ← queue + 1
            QX[queue] ← i
            QY[queue] ← j
         FinSi
      FinPour
   FinPour
   TantQue tete <= queue Faire
      x ← QX[tete]
      y ← QY[tete]
      tete ← tete + 1
      Pour k de 1 à 4 Faire
         nx ← x + DX[k]
         ny ← y + DY[k]
         Si nx >= 1 ET nx <= l ET ny >= 1 ET ny <= c Alors
            Si G[nx, ny] <> "#" ET TF[nx, ny] = INFINI Alors
               TF[nx, ny] ← TF[x, y] + 1
               queue ← queue + 1
               QX[queue] ← nx
               QY[queue] ← ny
            FinSi
         FinSi
      FinPour
   FinTantQue
   tete ← 1
   queue ← 0
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Si G[i, j] = "P" Alors
            TP[i, j] ← 0
            queue ← queue + 1
            QX[queue] ← i
            QY[queue] ← j
         FinSi
      FinPour
   FinPour
   rep ← -1
   TantQue tete <= queue ET rep = -1 Faire
      x ← QX[tete]
      y ← QY[tete]
      tete ← tete + 1
      Si x = 1 OU x = l OU y = 1 OU y = c Alors
         rep ← TP[x, y] + 1
      Sinon
         Pour k de 1 à 4 Faire
            nx ← x + DX[k]
            ny ← y + DY[k]
            Si G[nx, ny] <> "#" ET TP[nx, ny] = -1 ET TF[nx, ny] > TP[x, y] + 1 Alors
               TP[nx, ny] ← TP[x, y] + 1
               queue ← queue + 1
               QX[queue] ← nx
               QY[queue] ← ny
            FinSi
         FinPour
      FinSi
   FinTantQue
   Si rep = -1 Alors
      Écrire("impossible")
   Sinon
      Écrire(rep)
   FinSi
Fin`, ['4 4\n####\n#P.#\n#..#\n#.##', '3 3\n###\n#P#\n###', '1 1\nP', '5 5\n#####\n#P..#\n#.F.#\n#...#\n#.###'],
        { gen: (r) => { const l = r.int(5, 80), c = r.int(5, 80); const g = Array.from({ length: l }, (_, i) => Array.from({ length: c }, (_, j) => (i === 0 || j === 0 || i === l - 1 || j === c - 1 ? (r() < 0.85 ? '#' : '.') : r() < 0.22 ? '#' : '.'))); g[r.int(1, l - 2)][r.int(1, c - 2)] = 'P'; const f = r.int(0, 3); for (let k = 0; k < f; k++) { const a = r.int(1, l - 2), b = r.int(1, c - 2); if (g[a][b] !== 'P') g[a][b] = 'F'; } return `${l} ${c}\n${g.map((x) => x.join('')).join('\n')}`; }, random: 4, limit: 3_000_000, tags: ['graphe'],
          explain: 'Deux parcours en largeur. Le premier, lancé depuis **tous** les foyers à la fois, calcule l’heure d’arrivée du feu dans chaque case. Le second, depuis la personne, n’entre dans une case que si le feu y arrive strictement après. La première case du bord atteinte donne la réponse (plus une minute pour sortir).' }),
      ex('diamant-x3', 'La découpe des barres de fer', 5,
        `Sur un chantier, on dispose d’une barre de fer à béton de longueur \`L\` (jusqu’à 10 000 cm). Le client achète \`k\` types de morceaux (k ≤ 50) : un morceau de longueur ℓᵢ rapporte pᵢ francs, et on peut couper autant de morceaux de chaque type qu’on veut (les chutes ne rapportent rien). Lis \`L\`, puis \`k\`, puis \`k\` lignes \`ℓ p\`. Affiche le gain maximal, puis la **chute minimale** parmi toutes les découpes qui atteignent ce gain maximal :

\`\`\`text
Gain : 2600
Chute : 0
\`\`\``,
        `Algorithme Decoupe
Variables
   lg, k, i, x : entier
   Lo, Pr : tableau[1..k] de entier
   G, C : tableau[0..lg] de entier
Début
   Lire(lg)
   Lire(k)
   Pour i de 1 à k Faire
      Lire(Lo[i], Pr[i])
   FinPour
   Pour x de 0 à lg Faire
      G[x] ← 0
      C[x] ← x
      Pour i de 1 à k Faire
         Si Lo[i] <= x Alors
            Si G[x - Lo[i]] + Pr[i] > G[x] OU (G[x - Lo[i]] + Pr[i] = G[x] ET C[x - Lo[i]] < C[x]) Alors
               G[x] ← G[x - Lo[i]] + Pr[i]
               C[x] ← C[x - Lo[i]]
            FinSi
         FinSi
      FinPour
   FinPour
   Écrire("Gain : ", G[lg])
   Écrire("Chute : ", C[lg])
Fin`, ['1000\n3\n300 750\n400 1100\n250 600', '10\n1\n11 5', '12\n2\n5 10\n4 8', '7\n2\n3 5\n2 3'],
        { gen: (r) => { const k = r.int(1, 50); return `${r.int(1, 10000)}\n${k}\n${Array.from({ length: k }, () => { const l = r.int(1, 2000); return `${l} ${Math.max(1, Math.round(l * (1 + r() * 2)))}`; }).join('\n')}`; }, random: 3, limit: 3_000_000,
          explain: 'Programmation dynamique sur la longueur : G[x] est le meilleur gain pour une barre de longueur x, et C[x] la plus petite chute qui réalise ce gain. Pour chaque longueur, on essaie de terminer par chaque type de morceau. Le critère secondaire (chute minimale) se gère en comparant aussi C en cas d’égalité de gain. Complexité O(L × k).' }),
    ],
  },
};
