import { ex, qcm, predict, vf } from '../helpers.js';

// Générateurs de graphes : "n m" puis m arêtes "u v" ou "u v w"
function edges(r, n, m, { weighted = false, directed = false, wmax = 20 } = {}) {
  const seen = new Set();
  const out = [];
  let guard = 0;
  while (out.length < m && guard++ < m * 20) {
    const u = r.int(1, n), v = r.int(1, n);
    if (u === v) continue;
    const key = directed ? `${u}-${v}` : `${Math.min(u, v)}-${Math.max(u, v)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(weighted ? `${u} ${v} ${r.int(1, wmax)}` : `${u} ${v}`);
  }
  return `${n} ${out.length}\n${out.join('\n')}`.trim();
}
const grid = (r, l, c, p) => Array.from({ length: l }, () => Array.from({ length: c }, () => (r() < p ? '#' : '.')).join(''));
const READG = (w) => `   Lire(n, m)
   Pour i de 1 à n Faire
      Pour j de 1 à n Faire
         A[i, j] ← ${w ? '-1' : '0'}
      FinPour
   FinPour
   Pour k de 1 à m Faire
      Lire(${w ? 'u, v, p' : 'u, v'})
      A[u, v] ← ${w ? 'p' : '1'}
      A[v, u] ← ${w ? 'p' : '1'}
   FinPour`;

const PLACES = ['Plateau', 'Medina', 'Fann', 'Mermoz', 'Ouakam', 'Ngor', 'Yoff', 'Almadies', 'Liberte', 'HLM', 'Grand-Yoff', 'Parcelles', 'Pikine', 'Guediawaye', 'Thiaroye', 'Rufisque'];

function cityGen(r) {
  const n = r.int(4, PLACES.length);
  const names = r.shuffle([...PLACES]).slice(0, n);
  const roads = [];
  const seen = new Set();
  for (let i = 1; i < n; i++) { const j = r.int(0, i - 1); roads.push([i, j]); seen.add(`${Math.min(i, j)}-${Math.max(i, j)}`); }
  const extra = r.int(0, n);
  for (let k = 0; k < extra; k++) { const a = r.int(0, n - 1), b = r.int(0, n - 1); const key = `${Math.min(a, b)}-${Math.max(a, b)}`; if (a !== b && !seen.has(key)) { seen.add(key); roads.push([a, b]); } }
  const a = r.int(0, n - 1); let b = r.int(0, n - 1); if (b === a) b = (a + 1) % n;
  return `${n}\n${names.join('\n')}\n${roads.length}\n${roads.map(([x, y]) => `${names[x]} ${names[y]} ${r.int(3, 40)}`).join('\n')}\n${names[a]} ${names[b]}`;
}

function cityValidate(input, out) {
  const L = input.trim().split('\n');
  const n = Number(L[0]);
  const names = L.slice(1, 1 + n);
  const m = Number(L[1 + n]);
  const W = new Map();
  for (const l of L.slice(2 + n, 2 + n + m)) { const [a, b, w] = l.trim().split(/\s+/); const k1 = a + '|' + b, k2 = b + '|' + a; const v = Number(w); if (!W.has(k1) || W.get(k1) > v) { W.set(k1, v); W.set(k2, v); } }
  const [s, t] = L[2 + n + m].trim().split(/\s+/);
  // Dijkstra de référence
  const dist = new Map(names.map((x) => [x, Infinity]));
  dist.set(s, 0);
  const done = new Set();
  for (;;) {
    let u = null;
    for (const x of names) if (!done.has(x) && dist.get(x) < Infinity && (u === null || dist.get(x) < dist.get(u))) u = x;
    if (u === null) break;
    done.add(u);
    for (const x of names) { const w = W.get(u + '|' + x); if (w !== undefined && dist.get(u) + w < dist.get(x)) dist.set(x, dist.get(u) + w); }
  }
  const lines = out.map((l) => l.trim()).filter((l) => l);
  if (lines.length !== 2) return 'Il faut deux lignes : le chemin, puis « Total : … minutes ».';
  const path = lines[0].split(/\s*->\s*/);
  if (path[0] !== s || path[path.length - 1] !== t) return `Le chemin doit partir de ${s} et arriver à ${t}.`;
  let tot = 0;
  for (let i = 0; i + 1 < path.length; i++) { const w = W.get(path[i] + '|' + path[i + 1]); if (w === undefined) return `Il n’y a pas de route directe entre ${path[i]} et ${path[i + 1]}.`; tot += w; }
  if (tot !== dist.get(t)) return `Ce chemin dure ${tot} minutes, mais il existe plus court (${dist.get(t)} minutes).`;
  if (!/^total\s*:\s*\d+\s*minutes?$/i.test(lines[1]) || Number(lines[1].match(/\d+/)[0]) !== tot) return `La seconde ligne doit être « Total : ${tot} minutes ».`;
  return true;
}

function dagGen(r) {
  const n = r.int(3, 30);
  const lines = [];
  for (let i = 1; i <= n; i++) {
    const k = i === 1 ? 0 : r.int(0, Math.min(3, i - 1));
    const pre = r.shuffle(Array.from({ length: i - 1 }, (_, j) => j + 1)).slice(0, k).sort((a, b) => a - b);
    lines.push(`${r.int(1, 15)} ${k}${k ? ' ' + pre.join(' ') : ''}`);
  }
  return `${n}\n${lines.join('\n')}`;
}

export default {
  id: 'expert',
  name: 'Expert',
  mineral: 'Rubis taillé',
  motto: 'Les réseaux sont partout : routes, amitiés, internet, chantiers. Tu apprends les graphes, les plus courts chemins et l’art d’optimiser.',
  inspiration: 'gps',
  levels: [
    // ───────────────────────── E1 ─────────────────────────
    {
      id: 'e1',
      title: 'Les graphes',
      summary: 'Sommets, arêtes, degrés, graphes orientés et pondérés, et comment les représenter.',
      lesson: `
## Des points et des liens

Un **graphe** est un ensemble de **sommets** (des points) reliés par des **arêtes** (des liens). Les villes du Sénégal et les routes qui les relient forment un graphe ; les élèves d’une classe et leurs amitiés aussi ; les pages web et leurs liens aussi.

- Un graphe est **orienté** si les liens ont un sens (une rue à sens unique, « A suit B » sur un réseau social).
- Il est **pondéré** si chaque arête porte un nombre (une distance, une durée, un coût).
- Le **degré** d’un sommet est son nombre de voisins.

## La matrice d’adjacence

La façon la plus simple de ranger un graphe de \`n\` sommets numérotés de 1 à n est une matrice \`A\` de taille n × n : \`A[u, v]\` vaut 1 s’il existe une arête entre u et v, 0 sinon. Pour un graphe non orienté, la matrice est symétrique.

\`\`\`algo input=4 4;1 2;2 3;3 1;3 4
Algorithme Graphe
Variables
   n, m, i, j, k, u, v, d : entier
   A : tableau[1..n, 1..n] de entier
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      Pour j de 1 à n Faire
         A[i, j] ← 0
      FinPour
   FinPour
   Pour k de 1 à m Faire
      Lire(u, v)
      A[u, v] ← 1
      A[v, u] ← 1
   FinPour
   Pour i de 1 à n Faire
      d ← 0
      Pour j de 1 à n Faire
         d ← d + A[i, j]
      FinPour
      Écrire("Sommet ", i, " : degré ", d)
   FinPour
Fin
\`\`\`

Dans les exercices, un graphe est donné par une ligne \`n m\` (nombre de sommets et d’arêtes) suivie de \`m\` lignes \`u v\` (ou \`u v poids\` pour un graphe pondéré).

:::retenir Le lemme des poignées de main
Dans un graphe non orienté, la somme des degrés vaut **deux fois** le nombre d’arêtes : chaque arête compte pour ses deux extrémités. Dans une fête, le nombre total de poignées de main échangées est donc toujours pair.
:::

:::histoire Le saviez-vous ?
La théorie des graphes est née en 1736, quand Leonhard Euler a prouvé qu’on ne pouvait pas traverser les sept ponts de la ville de Königsberg une seule fois chacun et revenir au départ. Son raisonnement ne regardait ni les distances ni la forme des ponts : seulement qui est relié à qui.
:::
`,
      exercises: [
        ex('e1-degres', 'Les degrés', 1,
          `Lis un graphe non orienté (\`n m\` puis \`m\` arêtes \`u v\`, sans doublon). Affiche le degré de chaque sommet, de 1 à n, sur une ligne.`,
          `Algorithme Degres
Variables
   n, m, k, u, v, i : entier
   D : tableau[1..n] de entier
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      D[i] ← 0
   FinPour
   Pour k de 1 à m Faire
      Lire(u, v)
      D[u] ← D[u] + 1
      D[v] ← D[v] + 1
   FinPour
   Pour i de 1 à n Faire
      ÉcrireSansRetour(D[i], " ")
   FinPour
   Écrire("")
Fin`, ['4 4\n1 2\n2 3\n3 1\n3 4', '3 0', '2 1\n1 2'], { gen: (r) => { const n = r.int(2, 15); return edges(r, n, r.int(0, n * 2)); }, tags: ['graphe'], hints: ['Pas besoin de matrice : un tableau de compteurs suffit.', 'Chaque arête augmente le degré de ses deux extrémités.'] }),
        ex('e1-connecte', 'Le plus connecté', 2,
          `Lis un graphe non orienté. Affiche le sommet de plus grand degré (le plus petit numéro en cas d’égalité) et son degré : \`3 : 4\`.`,
          `Algorithme PlusConnecte
Variables
   n, m, k, u, v, i, b : entier
   D : tableau[1..n] de entier
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      D[i] ← 0
   FinPour
   Pour k de 1 à m Faire
      Lire(u, v)
      D[u] ← D[u] + 1
      D[v] ← D[v] + 1
   FinPour
   b ← 1
   Pour i de 2 à n Faire
      Si D[i] > D[b] Alors
         b ← i
      FinSi
   FinPour
   Écrire(b, " : ", D[b])
Fin`, ['4 4\n1 2\n2 3\n3 1\n3 4', '3 0', '5 3\n5 4\n4 3\n4 1'], { gen: (r) => { const n = r.int(2, 15); return edges(r, n, r.int(0, n * 2)); }, tags: ['graphe'] }),
        ex('e1-communs', 'Les voisins communs', 2,
          `Lis un graphe non orienté puis deux sommets \`a\` et \`b\`. Affiche, par ordre croissant, les sommets voisins à la fois de a et de b, ou \`aucun\`.`,
          `Algorithme Communs
Variables
   n, m, i, j, k, u, v, a, b : entier
   trouve : booléen
   A : tableau[1..n, 1..n] de entier
Début
${READG(false)}
   Lire(a, b)
   trouve ← Faux
   Pour i de 1 à n Faire
      Si A[a, i] = 1 ET A[b, i] = 1 Alors
         ÉcrireSansRetour(i, " ")
         trouve ← Vrai
      FinSi
   FinPour
   Si trouve Alors
      Écrire("")
   Sinon
      Écrire("aucun")
   FinSi
Fin`, ['5 6\n1 2\n1 3\n2 3\n2 4\n3 4\n4 5\n1 4', '3 1\n1 2\n1 3'], { gen: (r) => { const n = r.int(3, 12); const g = edges(r, n, r.int(1, n * 2)); const a = r.int(1, n); let b = r.int(1, n); if (b === a) b = (a % n) + 1; return `${g}\n${a} ${b}`; }, tags: ['graphe'], hints: ['Avec une matrice d’adjacence, i est voisin de a si A[a, i] = 1.'] }),
        ex('e1-sources', 'Les points de départ', 2,
          `Dans un graphe **orienté**, une arête \`u v\` va de u vers v. Une **source** est un sommet où n’arrive aucune arête. Lis un graphe orienté et affiche les sources par ordre croissant, ou \`aucune\`.`,
          `Algorithme Sources
Variables
   n, m, k, u, v, i : entier
   E : tableau[1..n] de entier
   trouve : booléen
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      E[i] ← 0
   FinPour
   Pour k de 1 à m Faire
      Lire(u, v)
      E[v] ← E[v] + 1
   FinPour
   trouve ← Faux
   Pour i de 1 à n Faire
      Si E[i] = 0 Alors
         ÉcrireSansRetour(i, " ")
         trouve ← Vrai
      FinSi
   FinPour
   Si trouve Alors
      Écrire("")
   Sinon
      Écrire("aucune")
   FinSi
Fin`, ['4 3\n1 2\n2 3\n4 3', '2 2\n1 2\n2 1', '3 0'], { gen: (r) => { const n = r.int(2, 12); return edges(r, n, r.int(0, n * 2), { directed: true }); }, tags: ['graphe'] }),
      ],
      quiz: [
        qcm('Un graphe non orienté a 7 arêtes. Que vaut la somme des degrés de ses sommets ?', ['7', '14', '49', 'Ça dépend'], 1, 'Chaque arête compte deux fois : 2 × 7.'),
        qcm('Comment représenter « Awa suit Moussa, mais Moussa ne suit pas Awa » ?', ['Un graphe non orienté', 'Un graphe orienté', 'Un graphe pondéré'], 1, 'La relation a un sens.'),
        predict(`Algorithme Q
Variables
   A : tableau[1..3, 1..3] de entier
   i, j, s : entier
Début
   Pour i de 1 à 3 Faire
      Pour j de 1 à 3 Faire
         A[i, j] ← 0
      FinPour
   FinPour
   A[1, 2] ← 1
   A[2, 1] ← 1
   A[2, 3] ← 1
   A[3, 2] ← 1
   s ← 0
   Pour j de 1 à 3 Faire
      s ← s + A[2, j]
   FinPour
   Écrire(s)
Fin`, 'Le sommet 2 est relié à 1 et à 3 : degré 2.'),
        qcm('Pour un graphe de 1 000 sommets, combien de cases contient la matrice d’adjacence ?', ['1 000', '2 000', '1 000 000', '500'], 2, 'n × n = 1 000 000 cases, même si le graphe a peu d’arêtes.'),
        vf('La matrice d’adjacence d’un graphe non orienté est symétrique.', true, 'A[u, v] = A[v, u].'),
      ],
      evalCode: ex('e1-eval', 'La matrice d’adjacence', 2,
        `Lis un graphe non orienté et affiche sa matrice d’adjacence : \`n\` lignes de \`n\` valeurs 0 ou 1 séparées par une espace.`,
        `Algorithme Matrice
Variables
   n, m, i, j, k, u, v : entier
   A : tableau[1..n, 1..n] de entier
Début
${READG(false)}
   Pour i de 1 à n Faire
      Pour j de 1 à n Faire
         ÉcrireSansRetour(A[i, j], " ")
      FinPour
      Écrire("")
   FinPour
Fin`, ['3 2\n1 2\n2 3', '2 0', '4 3\n1 4\n2 4\n3 4'], { gen: (r) => { const n = r.int(2, 8); return edges(r, n, r.int(0, n * 2)); }, tags: ['graphe'] }),
    },

    // ───────────────────────── E2 ─────────────────────────
    {
      id: 'e2',
      title: 'Parcourir un graphe',
      summary: 'Parcours en largeur (file) et en profondeur (récursivité), composantes, plus court chemin non pondéré.',
      lesson: `
## Explorer sans se perdre

Pour savoir quels sommets sont atteignables depuis un sommet de départ, on l’**explore** en notant les sommets déjà visités, pour ne jamais tourner en rond. Deux stratégies :

- le **parcours en profondeur** : on fonce le plus loin possible, et on revient en arrière quand on est bloqué (comme dans un labyrinthe) ; la récursivité l’écrit naturellement ;
- le **parcours en largeur** : on visite d’abord tous les voisins, puis les voisins des voisins, etc., comme une onde qui s’étend ; il utilise une **file**.

## Le parcours en largeur et les distances

Le parcours en largeur visite les sommets **par distance croissante** au départ. Il donne donc le plus court chemin (en nombre d’arêtes) vers tous les sommets :

\`\`\`algo input=6 6;1 2;1 3;2 4;3 4;4 5;5 6
Algorithme Largeur
Variables
   n, m, i, j, k, u, v, tete, queue : entier
   A : tableau[1..n, 1..n] de entier
   D, F : tableau[1..n] de entier
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      D[i] ← -1
      Pour j de 1 à n Faire
         A[i, j] ← 0
      FinPour
   FinPour
   Pour k de 1 à m Faire
      Lire(u, v)
      A[u, v] ← 1
      A[v, u] ← 1
   FinPour
   D[1] ← 0
   F[1] ← 1
   tete ← 1
   queue ← 1
   TantQue tete <= queue Faire
      u ← F[tete]
      tete ← tete + 1
      Pour v de 1 à n Faire
         Si A[u, v] = 1 ET D[v] = -1 Alors
            D[v] ← D[u] + 1
            queue ← queue + 1
            F[queue] ← v
         FinSi
      FinPour
   FinTantQue
   Pour i de 1 à n Faire
      Écrire("Distance de 1 à ", i, " : ", D[i])
   FinPour
Fin
\`\`\`

\`D[v] = -1\` signifie « pas encore découvert » : ce tableau sert à la fois de marque de visite et de distance.

## Les grilles sont des graphes

Une grille de cases (labyrinthe, carte, image) est un graphe : chaque case est un sommet relié à ses 4 voisines. Le parcours en largeur trouve le plus court chemin dans un labyrinthe ; le parcours en profondeur compte les zones (îles, pièces d’un bâtiment, régions d’une image).

:::retenir Complexité
Avec une matrice d’adjacence, un parcours coûte O(n²) : pour chaque sommet, on examine les n cases de sa ligne. Avec des listes de voisins, on descend à O(n + m).
:::

:::histoire Le saviez-vous ?
Le parcours en largeur sert à calculer les « degrés de séparation » sur les réseaux sociaux : en moyenne, deux utilisateurs de Facebook sont reliés par une chaîne de moins de 4 intermédiaires.
:::
`,
      exercises: [
        ex('e2-composantes', 'Les composantes connexes', 3,
          `Une **composante connexe** est un groupe de sommets tous reliés entre eux par des chemins. Lis un graphe non orienté (n ≤ 100) et affiche son nombre de composantes connexes (un sommet isolé forme une composante à lui seul).`,
          `Algorithme Composantes

Procédure Visiter(u, n : entier ; A : tableau de entier ; vu : tableau de booléen)
Variables
   v : entier
Début
   vu[u] ← Vrai
   Pour v de 1 à n Faire
      Si A[u, v] = 1 ET NON vu[v] Alors
         Visiter(v, n, A, vu)
      FinSi
   FinPour
FinProcédure

Variables
   n, m, i, j, k, u, v, c : entier
   A : tableau[1..n, 1..n] de entier
   vu : tableau[1..n] de booléen
Début
${READG(false)}
   Pour i de 1 à n Faire
      vu[i] ← Faux
   FinPour
   c ← 0
   Pour i de 1 à n Faire
      Si NON vu[i] Alors
         c ← c + 1
         Visiter(i, n, A, vu)
      FinSi
   FinPour
   Écrire(c)
Fin`, ['6 3\n1 2\n2 3\n5 6', '4 0', '3 3\n1 2\n2 3\n3 1'], { gen: (r) => { const n = r.int(2, 60); return edges(r, n, r.int(0, n)); }, tags: ['graphe', 'recursion'], hints: ['Pour chaque sommet pas encore visité : une nouvelle composante, qu’on explore entièrement.', 'Une procédure récursive Visiter(u) marque u puis visite ses voisins non marqués.'] }),
        ex('e2-distance', 'Combien d’étapes ?', 3,
          `Lis un graphe non orienté (n ≤ 100), puis deux sommets \`s\` et \`t\`. Affiche le nombre minimal d’arêtes pour aller de s à t, ou \`-1\` si c’est impossible.`,
          `Algorithme Etapes
Variables
   n, m, i, j, k, u, v, s, t, tete, queue : entier
   A : tableau[1..n, 1..n] de entier
   D, F : tableau[1..n] de entier
Début
${READG(false)}
   Lire(s, t)
   Pour i de 1 à n Faire
      D[i] ← -1
   FinPour
   D[s] ← 0
   F[1] ← s
   tete ← 1
   queue ← 1
   TantQue tete <= queue Faire
      u ← F[tete]
      tete ← tete + 1
      Pour v de 1 à n Faire
         Si A[u, v] = 1 ET D[v] = -1 Alors
            D[v] ← D[u] + 1
            queue ← queue + 1
            F[queue] ← v
         FinSi
      FinPour
   FinTantQue
   Écrire(D[t])
Fin`, ['6 6\n1 2\n1 3\n2 4\n3 4\n4 5\n5 6\n1 6', '4 1\n1 2\n1 4', '3 1\n1 2\n2 2'], { gen: (r) => { const n = r.int(2, 60); return `${edges(r, n, r.int(n - 1, n * 2))}\n${r.int(1, n)} ${r.int(1, n)}`; }, tags: ['graphe'], hints: ['Parcours en largeur depuis s avec une file.', 'D[v] = -1 tant que v n’est pas découvert.'] }),
        ex('e2-labyrinthe', 'Le plus court chemin du labyrinthe', 3,
          `Lis \`l\` et \`c\` puis une grille (\`.\` libre, \`#\` mur). Affiche le nombre minimal de déplacements (haut, bas, gauche, droite) pour aller de la case en haut à gauche à la case en bas à droite, ou \`-1\` si c’est impossible (ou si l’une des deux est un mur).`,
          `Algorithme CheminCourt
Variables
   l, c, i, j, tete, queue, x, y, nx, ny, k : entier
   ligne : chaîne
   G : tableau[1..l, 1..c] de caractère
   D : tableau[1..l, 1..c] de entier
   FX, FY : tableau[1..l * c] de entier
   DX, DY : tableau[1..4] de entier
Début
   Lire(l, c)
   Pour i de 1 à l Faire
      Lire(ligne)
      Pour j de 1 à c Faire
         G[i, j] ← ligne[j]
         D[i, j] ← -1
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
   Si G[1, 1] = "." Alors
      D[1, 1] ← 0
      FX[1] ← 1
      FY[1] ← 1
      tete ← 1
      queue ← 1
      TantQue tete <= queue Faire
         x ← FX[tete]
         y ← FY[tete]
         tete ← tete + 1
         Pour k de 1 à 4 Faire
            nx ← x + DX[k]
            ny ← y + DY[k]
            Si nx >= 1 ET nx <= l ET ny >= 1 ET ny <= c Alors
               Si G[nx, ny] = "." ET D[nx, ny] = -1 Alors
                  D[nx, ny] ← D[x, y] + 1
                  queue ← queue + 1
                  FX[queue] ← nx
                  FY[queue] ← ny
               FinSi
            FinSi
         FinPour
      FinTantQue
   FinSi
   Écrire(D[l, c])
Fin`, ['4 5\n..#..\n#.#.#\n.....\n.##..', '3 3\n.#.\n##.\n...', '1 1\n.', '2 2\n.#\n#.'],
          { gen: (r) => { const l = r.int(2, 25), c = r.int(2, 25); return `${l} ${c}\n${grid(r, l, c, 0.28).join('\n')}`; }, random: 4, tags: ['graphe'], hints: ['Parcours en largeur sur les cases : la file contient des couples (ligne, colonne), rangés dans deux tableaux.', 'Deux petits tableaux DX et DY décrivent les 4 directions.'] }),
        ex('e2-iles', 'Le nombre d’îles', 3,
          `Lis \`l\` et \`c\` puis une carte (\`#\` terre, \`.\` eau). Une **île** est un groupe de cases de terre reliées par un côté. Affiche le nombre d’îles.`,
          `Algorithme Iles

Procédure Couler(i, j, l, c : entier ; G : tableau de caractère)
Début
   Si i >= 1 ET i <= l ET j >= 1 ET j <= c Alors
      Si G[i, j] = "#" Alors
         G[i, j] ← "."
         Couler(i + 1, j, l, c, G)
         Couler(i - 1, j, l, c, G)
         Couler(i, j + 1, l, c, G)
         Couler(i, j - 1, l, c, G)
      FinSi
   FinSi
FinProcédure

Variables
   l, c, i, j, n : entier
   ligne : chaîne
   G : tableau[1..l, 1..c] de caractère
Début
   Lire(l, c)
   Pour i de 1 à l Faire
      Lire(ligne)
      Pour j de 1 à c Faire
         G[i, j] ← ligne[j]
      FinPour
   FinPour
   n ← 0
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Si G[i, j] = "#" Alors
            n ← n + 1
            Couler(i, j, l, c, G)
         FinSi
      FinPour
   FinPour
   Écrire(n)
Fin`, ['4 5\n##..#\n#...#\n..#..\n.....', '2 2\n..\n..', '3 3\n###\n#.#\n###'],
          { gen: (r) => { const l = r.int(1, 20), c = r.int(1, 20); return `${l} ${c}\n${grid(r, l, c, 0.45).join('\n')}`; }, random: 4, tags: ['graphe', 'recursion'], hints: ['Parcours chaque case : quand tu trouves de la terre, compte une île et « coule »-la entièrement (remplace ses cases par de l’eau) avec un parcours en profondeur.'] }),
      ],
      quiz: [
        qcm('Quelle structure utilise le parcours en largeur ?', ['Une pile', 'Une file', 'Un tableau trié'], 1, 'Les sommets sont traités dans l’ordre de leur découverte.'),
        qcm('Pourquoi marque-t-on les sommets visités ?', ['Pour les afficher', 'Pour ne pas tourner en rond', 'Pour les trier', 'Ce n’est pas utile'], 1, 'Sans marque, un cycle ferait boucler le parcours à l’infini.'),
        qcm('Le parcours en largeur depuis s donne…', ['le plus court chemin en nombre d’arêtes vers chaque sommet', 'le plus long chemin', 'le chemin le moins cher dans un graphe pondéré', 'un tri des sommets'], 0, 'Il visite les sommets par distance croissante. Pour des poids, il faudra Dijkstra.'),
        predict(`Algorithme Q
Variables
   F : tableau[1..10] de entier
   tete, queue, x : entier
Début
   tete ← 1
   queue ← 0
   queue ← queue + 1
   F[queue] ← 5
   queue ← queue + 1
   F[queue] ← 8
   x ← F[tete]
   tete ← tete + 1
   queue ← queue + 1
   F[queue] ← 2
   Écrire(x, " ", F[tete], " ", queue - tete + 1)
Fin`, 'On défile 5 ; la tête est maintenant 8 ; il reste 8 et 2 dans la file.'),
        vf('Une grille de cases peut être vue comme un graphe où chaque case est reliée à ses voisines.', true, 'C’est ainsi qu’on résout les labyrinthes.'),
      ],
      evalCode: ex('e2-eval', 'Les amis d’amis', 3,
        `Dans un réseau d’amitiés (graphe non orienté, n ≤ 100), lis le graphe puis une personne \`p\`. Affiche le nombre de personnes qui sont **à exactement deux liens** de p (amis d’amis qui ne sont pas déjà amis de p, ni p elle-même).`,
        `Algorithme AmisDAmis
Variables
   n, m, i, j, k, u, v, p, tete, queue, c : entier
   A : tableau[1..n, 1..n] de entier
   D, F : tableau[1..n] de entier
Début
${READG(false)}
   Lire(p)
   Pour i de 1 à n Faire
      D[i] ← -1
   FinPour
   D[p] ← 0
   F[1] ← p
   tete ← 1
   queue ← 1
   TantQue tete <= queue Faire
      u ← F[tete]
      tete ← tete + 1
      Pour v de 1 à n Faire
         Si A[u, v] = 1 ET D[v] = -1 Alors
            D[v] ← D[u] + 1
            queue ← queue + 1
            F[queue] ← v
         FinSi
      FinPour
   FinTantQue
   c ← 0
   Pour i de 1 à n Faire
      Si D[i] = 2 Alors
         c ← c + 1
      FinSi
   FinPour
   Écrire(c)
Fin`, ['6 6\n1 2\n1 3\n2 4\n3 4\n4 5\n5 6\n1', '3 0\n2', '4 3\n1 2\n2 3\n3 4\n2'], { gen: (r) => { const n = r.int(2, 40); return `${edges(r, n, r.int(0, n * 2))}\n${r.int(1, n)}`; }, tags: ['graphe'] }),
    },

    // ───────────────────────── E3 ─────────────────────────
    {
      id: 'e3',
      title: 'Les plus courts chemins',
      summary: 'Dijkstra, reconstruction du chemin et Floyd-Warshall sur des graphes pondérés.',
      lesson: `
## Quand les routes n’ont pas la même longueur

Sur une carte routière, le chemin avec le moins de tronçons n’est pas forcément le plus rapide. Il faut tenir compte des **poids** (distances, durées). L’algorithme de **Dijkstra** (1956) calcule les plus courts chemins depuis un sommet de départ, à condition que les poids soient positifs.

## L’idée de Dijkstra

1. Au départ, la distance de s vaut 0 et toutes les autres valent l’infini.
2. On choisit le sommet **non encore fixé** de plus petite distance : sa distance est désormais **définitive**.
3. On regarde ses voisins : passer par lui permet-il d’atteindre un voisin plus vite ? Si oui, on met à jour sa distance (on dit qu’on **relâche** l’arête).
4. On recommence jusqu’à ce que tous les sommets accessibles soient fixés.

\`\`\`algo input=5 6;1 2 4;1 3 1;3 2 2;2 4 5;3 4 8;4 5 3
Algorithme Dijkstra
Variables
   n, m, i, j, k, u, v, p : entier
   A : tableau[1..n, 1..n] de entier
   D : tableau[1..n] de entier
   fixe : tableau[1..n] de booléen
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      D[i] ← INFINI
      fixe[i] ← Faux
      Pour j de 1 à n Faire
         A[i, j] ← -1
      FinPour
   FinPour
   Pour k de 1 à m Faire
      Lire(u, v, p)
      A[u, v] ← p
      A[v, u] ← p
   FinPour
   D[1] ← 0
   Pour k de 1 à n Faire
      u ← 0
      Pour i de 1 à n Faire
         Si NON fixe[i] ET D[i] < INFINI ET (u = 0 OU D[i] < D[u]) Alors
            u ← i
         FinSi
      FinPour
      Si u > 0 Alors
         fixe[u] ← Vrai
         Pour v de 1 à n Faire
            Si A[u, v] >= 0 ET D[u] + A[u, v] < D[v] Alors
               D[v] ← D[u] + A[u, v]
            FinSi
         FinPour
      FinSi
   FinPour
   Pour i de 1 à n Faire
      Écrire("Vers ", i, " : ", D[i])
   FinPour
Fin
\`\`\`

La constante prédéfinie \`INFINI\` est plus grande que tout nombre : pratique pour « pas encore atteint ». Ici, A[u, v] = −1 signifie « pas de route ».

## Retrouver le chemin

Pour connaître le chemin lui-même, on note pour chaque sommet **par qui** on l’a atteint au mieux : \`pred[v] ← u\` lors de chaque mise à jour. À la fin, on remonte de l’arrivée vers le départ en suivant \`pred\`, puis on affiche à l’envers (une pile fait très bien l’affaire).

## Floyd-Warshall : toutes les paires d’un coup

Pour connaître la distance entre **toutes** les paires de sommets, l’algorithme de Floyd-Warshall tient en trois boucles : pour chaque sommet intermédiaire k, si passer par k raccourcit le trajet de i à j, on met à jour. Il coûte O(n³).

\`\`\`algo norun
Pour k de 1 à n Faire
   Pour i de 1 à n Faire
      Pour j de 1 à n Faire
         Si D[i, k] + D[k, j] < D[i, j] Alors
            D[i, j] ← D[i, k] + D[k, j]
         FinSi
      FinPour
   FinPour
FinPour
\`\`\`

:::histoire Le saviez-vous ?
Edsger Dijkstra a conçu son algorithme en vingt minutes, à la terrasse d’un café d’Amsterdam, sans papier ni crayon. Aujourd’hui, des variantes guident chaque trajet calculé par les applications de navigation. La vitrine de ce grade le fait tourner sur une carte de Dakar.
:::
`,
      exercises: [
        ex('e3-dijkstra', 'Toutes les distances', 3,
          `Lis un graphe non orienté pondéré (\`n m\` puis \`m\` lignes \`u v poids\`, poids positifs, n ≤ 100) puis un sommet de départ \`s\`. Affiche, sur une ligne, la plus courte distance de s vers chaque sommet de 1 à n, ou \`-1\` pour un sommet inaccessible.`,
          `Algorithme Distances
Variables
   n, m, i, j, k, u, v, p, s : entier
   A : tableau[1..n, 1..n] de entier
   D : tableau[1..n] de entier
   fixe : tableau[1..n] de booléen
Début
${READG(true)}
   Lire(s)
   Pour i de 1 à n Faire
      D[i] ← INFINI
      fixe[i] ← Faux
   FinPour
   D[s] ← 0
   Pour k de 1 à n Faire
      u ← 0
      Pour i de 1 à n Faire
         Si NON fixe[i] ET D[i] < INFINI ET (u = 0 OU D[i] < D[u]) Alors
            u ← i
         FinSi
      FinPour
      Si u > 0 Alors
         fixe[u] ← Vrai
         Pour v de 1 à n Faire
            Si A[u, v] >= 0 ET D[u] + A[u, v] < D[v] Alors
               D[v] ← D[u] + A[u, v]
            FinSi
         FinPour
      FinSi
   FinPour
   Pour i de 1 à n Faire
      Si D[i] = INFINI Alors
         ÉcrireSansRetour(-1, " ")
      Sinon
         ÉcrireSansRetour(D[i], " ")
      FinSi
   FinPour
   Écrire("")
Fin`, ['5 6\n1 2 4\n1 3 1\n3 2 2\n2 4 5\n3 4 8\n4 5 3\n1', '3 1\n1 2 7\n3', '4 4\n1 2 1\n2 3 1\n3 4 1\n1 4 10\n1'],
          { gen: (r) => { const n = r.int(2, 60); return `${edges(r, n, r.int(n - 1, n * 3), { weighted: true })}\n${r.int(1, n)}`; }, tags: ['graphe'], hints: ['À chaque tour, choisis le sommet non fixé le plus proche, fixe-le, puis relâche ses arêtes.', 'Garde -1 dans la matrice pour « pas de route » et INFINI pour « pas encore atteint ».'] }),
        ex('e3-chemin', 'L’itinéraire détaillé', 4,
          `Lis un graphe non orienté pondéré (n ≤ 100) puis deux sommets \`s\` et \`t\` (t est accessible depuis s). Affiche un plus court chemin de s à t, sommets séparés par une espace, puis la distance : \`Total : 7\`. Si plusieurs chemins sont aussi courts, n’importe lequel est accepté.`,
          `Algorithme Itineraire
Variables
   n, m, i, j, k, u, v, p, s, t, h : entier
   A : tableau[1..n, 1..n] de entier
   D, pred, P : tableau[1..n] de entier
   fixe : tableau[1..n] de booléen
Début
${READG(true)}
   Lire(s, t)
   Pour i de 1 à n Faire
      D[i] ← INFINI
      fixe[i] ← Faux
      pred[i] ← 0
   FinPour
   D[s] ← 0
   Pour k de 1 à n Faire
      u ← 0
      Pour i de 1 à n Faire
         Si NON fixe[i] ET D[i] < INFINI ET (u = 0 OU D[i] < D[u]) Alors
            u ← i
         FinSi
      FinPour
      Si u > 0 Alors
         fixe[u] ← Vrai
         Pour v de 1 à n Faire
            Si A[u, v] >= 0 ET D[u] + A[u, v] < D[v] Alors
               D[v] ← D[u] + A[u, v]
               pred[v] ← u
            FinSi
         FinPour
      FinSi
   FinPour
   h ← 0
   v ← t
   TantQue v <> 0 Faire
      h ← h + 1
      P[h] ← v
      v ← pred[v]
   FinTantQue
   Pour i de h à 1 pas -1 Faire
      ÉcrireSansRetour(P[i], " ")
   FinPour
   Écrire("")
   Écrire("Total : ", D[t])
Fin`, ['5 6\n1 2 4\n1 3 1\n3 2 2\n2 4 5\n3 4 8\n4 5 3\n1 5', '2 1\n1 2 9\n1 2', '3 2\n1 2 3\n2 3 4\n2 2'],
          { gen: (r) => { const n = r.int(2, 40); const seen = new Set(); const all = []; const add = (u, v, w) => { const k = `${Math.min(u, v)}-${Math.max(u, v)}`; if (u === v || seen.has(k)) return; seen.add(k); all.push(`${u} ${v} ${w}`); }; for (let i = 2; i <= n; i++) add(i - 1, i, r.int(10, 40)); for (let k = 0; k < n * 2; k++) add(r.int(1, n), r.int(1, n), r.int(1, 20)); return `${n} ${all.length}\n${r.shuffle(all).join('\n')}\n${r.int(1, n)} ${r.int(1, n)}`; },
            validate: (input, out) => {
              const L = input.trim().split('\n');
              const [n, m] = L[0].split(/\s+/).map(Number);
              const W = {};
              for (let k = 1; k <= m; k++) { const [u, v, w] = L[k].split(/\s+/).map(Number); const a = `${u}-${v}`, b = `${v}-${u}`; if (W[a] === undefined || w < W[a]) { W[a] = w; W[b] = w; } }
              const [s, t] = L[m + 1].split(/\s+/).map(Number);
              const D = Array(n + 1).fill(Infinity); const F = Array(n + 1).fill(false); D[s] = 0;
              for (;;) { let u = 0; for (let i = 1; i <= n; i++) if (!F[i] && D[i] < Infinity && (!u || D[i] < D[u])) u = i; if (!u) break; F[u] = true; for (let v = 1; v <= n; v++) { const w = W[`${u}-${v}`]; if (w !== undefined && D[u] + w < D[v]) D[v] = D[u] + w; } }
              const lines = out.map((x) => x.trim()).filter(Boolean);
              if (lines.length !== 2) return 'Il faut deux lignes : le chemin, puis « Total : … ».';
              const p = lines[0].split(/\s+/).map(Number);
              if (p[0] !== s || p[p.length - 1] !== t) return `Le chemin doit aller de ${s} à ${t}.`;
              let tot = 0;
              for (let i = 0; i + 1 < p.length; i++) { const w = W[`${p[i]}-${p[i + 1]}`]; if (w === undefined) return `Pas d’arête entre ${p[i]} et ${p[i + 1]}.`; tot += w; }
              if (tot !== D[t]) return `Ce chemin mesure ${tot}, mais le plus court mesure ${D[t]}.`;
              if (!/^total\s*:\s*\d+$/i.test(lines[1]) || Number(lines[1].match(/\d+/)[0]) !== tot) return `La seconde ligne doit être « Total : ${tot} ».`;
              return true;
            }, random: 4, tags: ['graphe'], hints: ['Pendant Dijkstra, note pred[v] ← u à chaque amélioration.', 'Remonte ensuite de t vers s avec pred, en empilant les sommets, puis affiche-les dans l’ordre inverse.'] }),
        ex('e3-centre', 'Le meilleur emplacement', 4,
          `On veut construire une caserne de pompiers dans l’un des \`n\` quartiers (graphe non orienté pondéré **connexe**, n ≤ 40). Le meilleur quartier est celui dont **la distance au quartier le plus éloigné** est la plus petite (le plus petit numéro en cas d’égalité). Lis le graphe et affiche ce quartier et cette distance : \`3 : 12\`. Utilise Floyd-Warshall.`,
          `Algorithme Caserne
Variables
   n, m, i, j, k, u, v, p, b, bv, pire : entier
   D : tableau[1..n, 1..n] de entier
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      Pour j de 1 à n Faire
         Si i = j Alors
            D[i, j] ← 0
         Sinon
            D[i, j] ← INFINI
         FinSi
      FinPour
   FinPour
   Pour k de 1 à m Faire
      Lire(u, v, p)
      Si p < D[u, v] Alors
         D[u, v] ← p
         D[v, u] ← p
      FinSi
   FinPour
   Pour k de 1 à n Faire
      Pour i de 1 à n Faire
         Pour j de 1 à n Faire
            Si D[i, k] + D[k, j] < D[i, j] Alors
               D[i, j] ← D[i, k] + D[k, j]
            FinSi
         FinPour
      FinPour
   FinPour
   b ← 0
   bv ← INFINI
   Pour i de 1 à n Faire
      pire ← 0
      Pour j de 1 à n Faire
         pire ← Max(pire, D[i, j])
      FinPour
      Si pire < bv Alors
         bv ← pire
         b ← i
      FinSi
   FinPour
   Écrire(b, " : ", bv)
Fin`, ['4 4\n1 2 3\n2 3 4\n3 4 5\n1 4 10', '1 0', '3 2\n1 2 5\n2 3 5'],
          { gen: (r) => { const n = r.int(2, 40); const e = []; for (let i = 2; i <= n; i++) e.push(`${r.int(1, i - 1)} ${i} ${r.int(1, 30)}`); const extra = edges(r, n, r.int(0, n), { weighted: true }).split('\n').slice(1).filter(Boolean); const all = [...e, ...extra]; return `${n} ${all.length}\n${all.join('\n')}`; }, random: 4, tags: ['graphe'], limit: 3_000_000, hints: ['Initialise D[i, i] = 0, D[i, j] = poids de l’arête ou INFINI.', 'Après Floyd-Warshall, pour chaque quartier calcule sa pire distance.'] }),
      ],
      quiz: [
        qcm('Dijkstra fonctionne correctement à une condition. Laquelle ?', ['Le graphe est orienté', 'Les poids sont positifs ou nuls', 'Le graphe a moins de 100 sommets', 'Le graphe est complet'], 1, 'Avec des poids négatifs, une distance « définitive » pourrait encore diminuer.'),
        qcm('À chaque étape, Dijkstra fixe…', ['le sommet le plus éloigné', 'le sommet non fixé de plus petite distance', 'un sommet au hasard', 'tous les voisins du départ'], 1, 'C’est un choix glouton, et il est prouvé correct.'),
        qcm('Quelle est la complexité de Floyd-Warshall ?', ['O(n)', 'O(n²)', 'O(n³)', 'O(n log n)'], 2, 'Trois boucles imbriquées de 1 à n.'),
        predict(`Algorithme Q
Variables
   pred : tableau[1..5] de entier
   v : entier
Début
   pred[1] ← 0
   pred[2] ← 3
   pred[3] ← 1
   pred[4] ← 2
   pred[5] ← 4
   v ← 5
   TantQue v <> 0 Faire
      ÉcrireSansRetour(v, " ")
      v ← pred[v]
   FinTantQue
Fin`, 'On remonte les prédécesseurs depuis 5 : le chemin est affiché à l’envers.'),
        vf('Le parcours en largeur suffit pour trouver les plus courts chemins dans un graphe pondéré.', false, 'Il compte les arêtes, pas leurs poids. Il faut Dijkstra.'),
      ],
      evalCode: ex('e3-eval', 'Le trajet le moins cher', 3,
        `Un réseau de routes à **sens unique** relie \`n\` villes (n ≤ 100) ; chaque route \`u v prix\` va de u vers v. Lis le graphe puis \`s\` et \`t\`. Affiche le coût minimal pour aller de s à t, ou \`impossible\`.`,
        `Algorithme MoinsCher
Variables
   n, m, i, j, k, u, v, p, s, t : entier
   A : tableau[1..n, 1..n] de entier
   D : tableau[1..n] de entier
   fixe : tableau[1..n] de booléen
Début
   Lire(n, m)
   Pour i de 1 à n Faire
      Pour j de 1 à n Faire
         A[i, j] ← -1
      FinPour
   FinPour
   Pour k de 1 à m Faire
      Lire(u, v, p)
      Si A[u, v] = -1 OU p < A[u, v] Alors
         A[u, v] ← p
      FinSi
   FinPour
   Lire(s, t)
   Pour i de 1 à n Faire
      D[i] ← INFINI
      fixe[i] ← Faux
   FinPour
   D[s] ← 0
   Pour k de 1 à n Faire
      u ← 0
      Pour i de 1 à n Faire
         Si NON fixe[i] ET D[i] < INFINI ET (u = 0 OU D[i] < D[u]) Alors
            u ← i
         FinSi
      FinPour
      Si u > 0 Alors
         fixe[u] ← Vrai
         Pour v de 1 à n Faire
            Si A[u, v] >= 0 ET D[u] + A[u, v] < D[v] Alors
               D[v] ← D[u] + A[u, v]
            FinSi
         FinPour
      FinSi
   FinPour
   Si D[t] = INFINI Alors
      Écrire("impossible")
   Sinon
      Écrire(D[t])
   FinSi
Fin`, ['4 4\n1 2 5\n2 3 5\n1 3 15\n3 4 1\n1 4', '3 1\n2 1 4\n1 2', '2 0\n1 1'], { gen: (r) => { const n = r.int(2, 50); return `${edges(r, n, r.int(1, n * 3), { weighted: true, directed: true })}\n${r.int(1, n)} ${r.int(1, n)}`; }, tags: ['graphe'] }),
    },

    // ───────────────────────── E4 ─────────────────────────
    {
      id: 'e4',
      title: 'Glouton et programmation dynamique',
      summary: 'Optimiser : faire le meilleur choix local, ou combiner les solutions de sous-problèmes.',
      lesson: `
## L’algorithme glouton

Pour rendre la monnaie avec le moins de pièces possible, on prend toujours **la plus grosse pièce** qui ne dépasse pas ce qui reste. C’est un algorithme **glouton** : à chaque étape, il fait le choix qui semble le meilleur sur le moment, sans jamais revenir en arrière. C’est simple et rapide… mais ce n’est pas toujours optimal.

Avec des pièces de 1, 3 et 4 et une somme de 6, le glouton prend 4 + 1 + 1 (trois pièces) alors que 3 + 3 (deux pièces) est meilleur.

## La programmation dynamique

L’idée : la meilleure solution d’un problème se construit à partir des meilleures solutions de **problèmes plus petits**, qu’on calcule **une seule fois** et qu’on range dans un tableau.

Pour la monnaie : notons \`M[s]\` le nombre minimal de pièces pour faire la somme s. Pour faire s, la dernière pièce posée est l’une des pièces c disponibles, donc \`M[s] = 1 + min(M[s − c])\`. On remplit le tableau de 0 jusqu’à la somme voulue :

\`\`\`algo
Algorithme MonnaieOptimale
Variables
   P : tableau[1..3] de entier
   M : tableau[0..6] de entier
   s, k : entier
Début
   P[1] ← 1
   P[2] ← 3
   P[3] ← 4
   M[0] ← 0
   Pour s de 1 à 6 Faire
      M[s] ← INFINI
      Pour k de 1 à 3 Faire
         Si P[k] <= s ET M[s - P[k]] + 1 < M[s] Alors
            M[s] ← M[s - P[k]] + 1
         FinSi
      FinPour
   FinPour
   Écrire("Pour 6 F : ", M[6], " pièces")
Fin
\`\`\`

## Retour sur Fibonacci

Au grade Argent, Fib(n) récursif recalculait sans cesse les mêmes valeurs. En rangeant chaque terme dans un tableau, on calcule Fib(n) en n étapes au lieu de milliards : c’est la programmation dynamique dans sa forme la plus simple.

## Les grands classiques

| Problème | Sous-problème | Relation |
|---|---|---|
| Escalier (1 ou 2 marches à la fois) | W[i] = façons d’atteindre la marche i | W[i] = W[i − 1] + W[i − 2] |
| Sac à dos | V[c] = meilleure valeur avec une capacité c | pour chaque objet, le prendre ou non |
| Plus longue sous-séquence commune | L[i, j] pour les débuts des deux textes | égalité des lettres ou non |
| Distance d’édition | E[i, j] | insertion, suppression ou remplacement |

:::retenir La méthode en trois questions
1. Quel est le **sous-problème** ? (que représente une case du tableau)
2. Quelle **relation** relie une case aux cases plus petites ?
3. Quels sont les **cas de base**, et dans quel **ordre** remplir le tableau ?
:::

:::histoire Le saviez-vous ?
La distance d’édition est utilisée par les correcteurs orthographiques (« Voulais-tu écrire… ? ») — l’atelier s’en sert pour te suggérer le bon nom de variable — et en biologie pour comparer des séquences d’ADN.
:::
`,
      exercises: [
        ex('e4-glouton', 'La monnaie gloutonne', 2,
          `Avec des pièces et billets de 500, 200, 100, 50, 25, 10, 5 et 1 F, rends une somme \`s\` (lue) avec la méthode gloutonne : toujours la plus grande valeur possible. Affiche le nombre total de pièces et billets utilisés.`,
          `Algorithme Glouton
Variables
   V : tableau[1..8] de entier
   s, k, n : entier
Début
   V[1] ← 500
   V[2] ← 200
   V[3] ← 100
   V[4] ← 50
   V[5] ← 25
   V[6] ← 10
   V[7] ← 5
   V[8] ← 1
   Lire(s)
   n ← 0
   Pour k de 1 à 8 Faire
      n ← n + s div V[k]
      s ← s mod V[k]
   FinPour
   Écrire(n)
Fin`, ['785', '0', '1999', '30'], { gen: (r) => `${r.int(0, 100000)}`, hints: ['Pour chaque valeur, de la plus grande à la plus petite : combien de fois rentre-t-elle (div) ? Que reste-t-il (mod) ?'] }),
        ex('e4-escalier', 'L’escalier', 2,
          `On monte un escalier de \`n\` marches en faisant des pas de 1 ou 2 marches. Lis \`n\` (entre 1 et 70) et affiche le nombre de façons différentes d’arriver en haut.`,
          `Algorithme Escalier
Variables
   n, i : entier
   W : tableau[0..n] de entier
Début
   Lire(n)
   W[0] ← 1
   W[1] ← 1
   Pour i de 2 à n Faire
      W[i] ← W[i - 1] + W[i - 2]
   FinPour
   Écrire(W[n])
Fin`, ['4', '1', '2', '70'], { gen: (r) => `${r.int(1, 70)}`, hints: ['Pour arriver à la marche i, le dernier pas vient de la marche i − 1 ou i − 2.', 'W[i] = W[i − 1] + W[i − 2], avec W[0] = W[1] = 1.'] }),
        ex('e4-monnaie', 'La monnaie optimale', 3,
          `Lis \`k\` puis les \`k\` valeurs de pièces disponibles (en quantité illimitée), puis une somme \`s\` (au plus 10 000). Affiche le nombre minimal de pièces pour faire exactement s, ou \`-1\` si c’est impossible.`,
          `Algorithme Monnaie
Variables
   k, s, i, j : entier
   P : tableau[1..k] de entier
   M : tableau[0..s] de entier
Début
   Lire(k)
   Pour i de 1 à k Faire
      Lire(P[i])
   FinPour
   Lire(s)
   M[0] ← 0
   Pour i de 1 à s Faire
      M[i] ← INFINI
      Pour j de 1 à k Faire
         Si P[j] <= i ET M[i - P[j]] + 1 < M[i] Alors
            M[i] ← M[i - P[j]] + 1
         FinSi
      FinPour
   FinPour
   Si M[s] = INFINI Alors
      Écrire(-1)
   Sinon
      Écrire(M[s])
   FinSi
Fin`, ['3\n1\n3\n4\n6', '2\n5\n7\n3', '1\n2\n10', '3\n7\n11\n13\n9999'], { gen: (r) => { const k = r.int(1, 6); return `${k}\n${r.list(k, 1, 40).join('\n')}\n${r.int(0, 3000)}`; }, random: 4, limit: 1_500_000, hints: ['M[i] = nombre minimal de pièces pour la somme i.', 'M[i] = 1 + min(M[i − p]) pour chaque pièce p ≤ i.'] }),
        ex('e4-sac', 'Le sac à dos', 4,
          `Un camion peut porter \`W\` kg. Il y a \`n\` colis, chacun avec un poids et une valeur. Lis \`n\` et \`W\` (n ≤ 60, W ≤ 1 000), puis \`n\` lignes \`poids valeur\`. Affiche la valeur maximale transportable (chaque colis est pris entièrement ou pas du tout).`,
          `Algorithme SacADos
Variables
   n, W, i, c, p, v : entier
   B : tableau[0..W] de entier
Début
   Lire(n, W)
   Pour c de 0 à W Faire
      B[c] ← 0
   FinPour
   Pour i de 1 à n Faire
      Lire(p, v)
      Pour c de W à p pas -1 Faire
         Si B[c - p] + v > B[c] Alors
            B[c] ← B[c - p] + v
         FinSi
      FinPour
   FinPour
   Écrire(B[W])
Fin`, ['4 10\n5 10\n4 40\n6 30\n3 50', '1 5\n6 100', '3 50\n10 60\n20 100\n30 120'], { gen: (r) => { const n = r.int(1, 60); return `${n} ${r.int(1, 1000)}\n${Array.from({ length: n }, () => `${r.int(1, 200)} ${r.int(1, 500)}`).join('\n')}`; }, random: 4, limit: 1_500_000, hints: ['B[c] = meilleure valeur avec une capacité c en utilisant les colis vus jusqu’ici.', 'Pour chaque colis, parcours les capacités de W vers p (à l’envers !) pour ne pas le prendre deux fois.'] }),
        ex('e4-lcs', 'La plus longue sous-séquence commune', 4,
          `Une sous-séquence s’obtient en supprimant des lettres sans changer l’ordre des autres (« lgrm » est une sous-séquence de « algorithme »). Lis deux mots (au plus 300 lettres chacun) et affiche la longueur de leur plus longue sous-séquence commune.`,
          `Algorithme LCS
Variables
   a, b : chaîne
   n, m, i, j : entier
   L : tableau[0..Longueur(a), 0..Longueur(b)] de entier
Début
   Lire(a)
   Lire(b)
   n ← Longueur(a)
   m ← Longueur(b)
   Pour i de 0 à n Faire
      L[i, 0] ← 0
   FinPour
   Pour j de 0 à m Faire
      L[0, j] ← 0
   FinPour
   Pour i de 1 à n Faire
      Pour j de 1 à m Faire
         Si a[i] = b[j] Alors
            L[i, j] ← L[i - 1, j - 1] + 1
         Sinon
            L[i, j] ← Max(L[i - 1, j], L[i, j - 1])
         FinSi
      FinPour
   FinPour
   Écrire(L[n, m])
Fin`, ['algorithme\nlogarithme', 'abc\ndef', 'senegal\nsenegal', 'ACGTTGCA\nTGCAACGT'], { gen: (r) => `${r.word(1, 200, 'ACGT')}\n${r.word(1, 200, 'ACGT')}`, random: 3, limit: 2_500_000, hints: ['L[i, j] = longueur pour les i premières lettres de a et les j premières de b.', 'Si a[i] = b[j], on prolonge L[i − 1, j − 1] ; sinon on garde le meilleur de L[i − 1, j] et L[i, j − 1].'] }),
      ],
      quiz: [
        qcm('Avec des pièces de 1, 3 et 4, combien de pièces le glouton utilise-t-il pour 6 ?', ['2', '3', '4', '6'], 1, '4 + 1 + 1. L’optimum est 3 + 3, deux pièces.'),
        qcm('Quel est l’ingrédient clé de la programmation dynamique ?', ['Choisir au hasard', 'Ranger les solutions des sous-problèmes pour ne jamais les recalculer', 'Trier les données', 'Utiliser une file'], 1, 'Chaque sous-problème est résolu une seule fois.'),
        predict(`Algorithme Q
Variables
   W : tableau[0..6] de entier
   i : entier
Début
   W[0] ← 1
   W[1] ← 1
   Pour i de 2 à 6 Faire
      W[i] ← W[i - 1] + W[i - 2]
   FinPour
   Écrire(W[6])
Fin`, '1, 1, 2, 3, 5, 8, 13.'),
        qcm('Dans le sac à dos avec un seul tableau B[c], pourquoi parcourir les capacités à l’envers ?', ['Pour aller plus vite', 'Pour ne pas utiliser deux fois le même objet', 'Par convention', 'Pour trier les objets'], 1, 'À l’endroit, B[c − p] pourrait déjà inclure l’objet en cours.'),
        vf('Un algorithme glouton donne toujours la solution optimale.', false, 'Le contre-exemple de la monnaie (1, 3, 4) le montre.'),
      ],
      evalCode: ex('e4-eval', 'La distance d’édition', 4,
        `La distance d’édition (Levenshtein) entre deux mots est le nombre minimal d’opérations (insérer, supprimer ou remplacer une lettre) pour passer de l’un à l’autre. Lis deux mots (au plus 200 lettres chacun) et affiche leur distance. De « niche » à « chien », il en faut 4.`,
        `Algorithme Levenshtein
Variables
   a, b : chaîne
   n, m, i, j, c : entier
   E : tableau[0..Longueur(a), 0..Longueur(b)] de entier
Début
   Lire(a)
   Lire(b)
   n ← Longueur(a)
   m ← Longueur(b)
   Pour i de 0 à n Faire
      E[i, 0] ← i
   FinPour
   Pour j de 0 à m Faire
      E[0, j] ← j
   FinPour
   Pour i de 1 à n Faire
      Pour j de 1 à m Faire
         Si a[i] = b[j] Alors
            c ← 0
         Sinon
            c ← 1
         FinSi
         E[i, j] ← Min(E[i - 1, j] + 1, E[i, j - 1] + 1, E[i - 1, j - 1] + c)
      FinPour
   FinPour
   Écrire(E[n, m])
Fin`, ['niche\nchien', 'algo\nalgo', 'a\nbcd', 'samedi\nmardi'], { gen: (r) => `${r.word(1, 120)}\n${r.word(1, 120)}`, random: 3, limit: 2_000_000 }),
    },
  ],

  exam: {
    intro: 'Trois problèmes d’ingénieur : un itinéraire dans Dakar, le planning d’un chantier et l’écoulement des eaux sur un terrain.',
    problems: [
      ex('expert-x1', 'L’itinéraire dans Dakar', 4,
        `Lis \`n\` (au plus 16) puis \`n\` noms de quartiers (un par ligne, sans espace), puis \`m\` et \`m\` routes (une par ligne : \`quartier1 quartier2 minutes\`, dans les deux sens), puis une ligne \`départ arrivée\`. L’arrivée est toujours accessible. Affiche le trajet le plus rapide puis sa durée :

\`\`\`text
Ouakam -> Mermoz -> Fann -> Plateau
Total : 34 minutes
\`\`\`

S’il existe plusieurs trajets aussi rapides, n’importe lequel est accepté.`,
        `Algorithme Itineraire

Fonction Numero(nom : chaîne ; N : tableau de chaîne ; n : entier) : entier
Variables
   i : entier
Début
   Pour i de 1 à n Faire
      Si N[i] = nom Alors
         Retourner i
      FinSi
   FinPour
   Retourner 0
FinFonction

Variables
   n, m, i, j, k, u, v, p, s, t, h : entier
   ligne, x, y : chaîne
   N : tableau[1..n] de chaîne
   A : tableau[1..n, 1..n] de entier
   D, pred, P : tableau[1..n] de entier
   fixe : tableau[1..n] de booléen
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(N[i])
      Pour j de 1 à n Faire
         A[i, j] ← -1
      FinPour
   FinPour
   Lire(m)
   Pour k de 1 à m Faire
      Lire(ligne)
      x ← SousChaîne(ligne, 1, Position(ligne, " ") - 1)
      ligne ← SousChaîne(ligne, Position(ligne, " ") + 1, Longueur(ligne))
      y ← SousChaîne(ligne, 1, Position(ligne, " ") - 1)
      p ← VersEntier(SousChaîne(ligne, Position(ligne, " ") + 1, Longueur(ligne)))
      u ← Numero(x, N, n)
      v ← Numero(y, N, n)
      Si A[u, v] = -1 OU p < A[u, v] Alors
         A[u, v] ← p
         A[v, u] ← p
      FinSi
   FinPour
   Lire(ligne)
   s ← Numero(SousChaîne(ligne, 1, Position(ligne, " ") - 1), N, n)
   t ← Numero(SousChaîne(ligne, Position(ligne, " ") + 1, Longueur(ligne)), N, n)
   Pour i de 1 à n Faire
      D[i] ← INFINI
      fixe[i] ← Faux
      pred[i] ← 0
   FinPour
   D[s] ← 0
   Pour k de 1 à n Faire
      u ← 0
      Pour i de 1 à n Faire
         Si NON fixe[i] ET D[i] < INFINI ET (u = 0 OU D[i] < D[u]) Alors
            u ← i
         FinSi
      FinPour
      Si u > 0 Alors
         fixe[u] ← Vrai
         Pour v de 1 à n Faire
            Si A[u, v] >= 0 ET D[u] + A[u, v] < D[v] Alors
               D[v] ← D[u] + A[u, v]
               pred[v] ← u
            FinSi
         FinPour
      FinSi
   FinPour
   h ← 0
   v ← t
   TantQue v <> 0 Faire
      h ← h + 1
      P[h] ← v
      v ← pred[v]
   FinTantQue
   Pour i de h à 1 pas -1 Faire
      ÉcrireSansRetour(N[P[i]])
      Si i > 1 Alors
         ÉcrireSansRetour(" -> ")
      FinSi
   FinPour
   Écrire("")
   Écrire("Total : ", D[t], " minutes")
Fin`, ['5\nOuakam\nMermoz\nFann\nPlateau\nMedina\n6\nOuakam Mermoz 8\nMermoz Fann 12\nFann Plateau 14\nOuakam Medina 25\nMedina Plateau 15\nMermoz Medina 10\nOuakam Plateau'],
        { gen: cityGen, random: 4, validate: cityValidate, tags: ['graphe'],
          explain: 'Deux difficultés s’ajoutent à Dijkstra : convertir les noms en numéros (une fonction de recherche dans le tableau des noms) et découper chaque ligne de route avec Position et SousChaîne. Le chemin se reconstruit avec le tableau des prédécesseurs.' }),
      ex('expert-x2', 'Le planning du chantier', 5,
        `Un chantier comporte \`n\` tâches numérotées de 1 à n. Chaque tâche a une durée (en jours) et une liste de tâches qui doivent être **terminées avant** qu’elle commence ; les prérequis d’une tâche ont toujours un numéro plus petit. Plusieurs tâches peuvent avancer en même temps.

Lis \`n\`, puis \`n\` lignes : \`durée k p₁ … pₖ\` (k prérequis). Affiche :

- la durée minimale du chantier : \`Duree : 23\` ;
- la liste des **tâches critiques** par ordre croissant : \`Critiques : 1 3 5\`. Une tâche est critique si un retard d’un jour sur elle retarde tout le chantier (sa marge est nulle).

C’est la **méthode du chemin critique**, utilisée pour planifier les grands chantiers.`,
        `Algorithme CheminCritique
Variables
   n, i, j, k, p, total : entier
   Dur, Tot, Tard, NP : tableau[1..n] de entier
   Pre : tableau[1..n, 1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(Dur[i], NP[i])
      Pour j de 1 à NP[i] Faire
         Lire(Pre[i, j])
      FinPour
   FinPour
   total ← 0
   Pour i de 1 à n Faire
      Tot[i] ← 0
      Pour j de 1 à NP[i] Faire
         p ← Pre[i, j]
         Tot[i] ← Max(Tot[i], Tot[p] + Dur[p])
      FinPour
      total ← Max(total, Tot[i] + Dur[i])
   FinPour
   Pour i de 1 à n Faire
      Tard[i] ← total - Dur[i]
   FinPour
   Pour i de n à 1 pas -1 Faire
      Pour j de 1 à NP[i] Faire
         p ← Pre[i, j]
         Tard[p] ← Min(Tard[p], Tard[i] - Dur[p])
      FinPour
   FinPour
   Écrire("Duree : ", total)
   ÉcrireSansRetour("Critiques :")
   Pour i de 1 à n Faire
      Si Tot[i] = Tard[i] Alors
         ÉcrireSansRetour(" ", i)
      FinSi
   FinPour
   Écrire("")
Fin`, ['5\n3 0\n2 1 1\n4 1 1\n6 2 2 3\n1 1 4', '1\n7 0', '3\n2 0\n5 0\n1 2 1 2'],
        { gen: dagGen, random: 4, tags: ['graphe'],
          explain: 'Comme les prérequis ont des numéros plus petits, l’ordre 1, 2, …, n est déjà un ordre topologique. **Au plus tôt** : une tâche commence quand son dernier prérequis finit. **Au plus tard** : en partant de la fin, une tâche doit finir avant le début au plus tard de chacune de ses suivantes. Les tâches dont les deux dates coïncident n’ont aucune marge : elles forment le chemin critique.' }),
      ex('expert-x3', 'Le ruissellement', 5,
        `Un relevé topographique donne l’altitude de chaque case d’un terrain (\`l\` lignes, \`c\` colonnes, jusqu’à 60 × 60). Une goutte d’eau peut glisser d’une case vers une voisine (haut, bas, gauche, droite) **strictement plus basse**. Lis \`l\` et \`c\` puis les altitudes, et affiche la longueur du plus long trajet possible d’une goutte, en nombre de cases (au moins 1).

Indice : la longueur du plus long trajet qui part d’une case ne dépend que de cette case. Calcule-la une seule fois.`,
        `Algorithme Ruissellement

Fonction Long(i, j, l, c : entier ; H, M : tableau de entier) : entier
Variables
   best : entier
Début
   Si M[i, j] > 0 Alors
      Retourner M[i, j]
   FinSi
   best ← 1
   Si i > 1 Alors
      Si H[i - 1, j] < H[i, j] Alors
         best ← Max(best, 1 + Long(i - 1, j, l, c, H, M))
      FinSi
   FinSi
   Si i < l Alors
      Si H[i + 1, j] < H[i, j] Alors
         best ← Max(best, 1 + Long(i + 1, j, l, c, H, M))
      FinSi
   FinSi
   Si j > 1 Alors
      Si H[i, j - 1] < H[i, j] Alors
         best ← Max(best, 1 + Long(i, j - 1, l, c, H, M))
      FinSi
   FinSi
   Si j < c Alors
      Si H[i, j + 1] < H[i, j] Alors
         best ← Max(best, 1 + Long(i, j + 1, l, c, H, M))
      FinSi
   FinSi
   M[i, j] ← best
   Retourner best
FinFonction

Variables
   l, c, i, j, r : entier
   H, M : tableau[1..l, 1..c] de entier
Début
   Lire(l, c)
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         Lire(H[i, j])
         M[i, j] ← 0
      FinPour
   FinPour
   r ← 0
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         r ← Max(r, Long(i, j, l, c, H, M))
      FinPour
   FinPour
   Écrire(r)
Fin`, ['3 3\n9 9 4\n6 6 8\n2 1 1', '1 1\n5', '2 3\n1 2 3\n6 5 4', '3 3\n5 5 5\n5 5 5\n5 5 5'],
        { gen: (r) => { const l = r.int(20, 60), c = r.int(20, 60); return `${l} ${c}\n${Array.from({ length: l }, () => r.list(c, 0, 400).join(' ')).join('\n')}`; }, random: 3, limit: 3_000_000, tags: ['recursion'],
          explain: 'C’est de la programmation dynamique « par mémoïsation » : une fonction récursive calcule le plus long trajet depuis une case, et range le résultat dans M pour ne jamais le recalculer. Chaque case est donc traitée une seule fois, ce qui donne un algorithme en O(l × c).' }),
    ],
  },
};
