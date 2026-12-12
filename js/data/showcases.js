// La vitrine : une réalisation par grade, pour montrer jusqu’où mènent les notions apprises.
export const SHOWCASES = [
  {
    id: 'trajectoire',
    grade: 'novice',
    title: 'Le tir parfait',
    summary: 'Calculer la trajectoire d’un projectile, avec ou sans frottement de l’air, et toucher une cible.',
    learn: ['n2', 'n3', 'a4'],
    story: `Calculer où retombe un objet lancé est l’un des tout premiers problèmes confiés aux ordinateurs : en 1946, l’ENIAC a été construit pour calculer des tables de tir. Aujourd’hui, le même calcul sert à prévoir la trajectoire d’une fusée, d’un ballon de foot frappé en lucarne ou d’un jet d’eau de fontaine.

Sans frottement, une formule suffit. Dès qu’on ajoute la résistance de l’air, il n’y a plus de formule simple : on découpe le temps en tout petits pas et on fait avancer l’objet pas à pas, dans une boucle. C’est la **simulation numérique**, et elle tient en quelques lignes que tu sais déjà écrire.`,
    how: `À chaque pas de temps \`dt\` (un millième de seconde) :

- la position avance de la vitesse multipliée par \`dt\` ;
- la vitesse verticale diminue à cause de la pesanteur (\`g × dt\`) ;
- avec l’air, la vitesse diminue aussi un peu, d’autant plus qu’elle est grande.

On répète jusqu’à ce que l’objet touche le sol.`,
    code: `Algorithme Trajectoire
Constantes
   G = 9.81
   DT = 0.001
Variables
   v, angle, x, y, vx, vy, hmax : réel
Début
   Lire(v, angle)
   vx ← v * Cos(angle * PI / 180)
   vy ← v * Sin(angle * PI / 180)
   x ← 0
   y ← 0
   hmax ← 0
   Répéter
      x ← x + vx * DT
      y ← y + vy * DT
      vy ← vy - G * DT
      hmax ← Max(hmax, y)
   Jusqu'à y < 0
   Écrire("Portée : ", Arrondi(x, 1), " m")
   Écrire("Hauteur maximale : ", Arrondi(hmax, 1), " m")
Fin`,
    input: '20;45',
  },
  {
    id: 'mandelbrot',
    grade: 'apprenti',
    title: 'L’ensemble de Mandelbrot',
    summary: 'Un dessin d’une complexité infinie, produit par deux boucles imbriquées et une condition.',
    learn: ['a1', 'a3', 'a4'],
    story: `En 1980, Benoît Mandelbrot fait tracer par un ordinateur d’IBM les points qui vérifient une règle très simple. Il découvre une forme d’une richesse inattendue : en zoomant, on retrouve sans fin des spirales, des hippocampes et des copies miniatures de la forme entière. C’est une **fractale**.

Les fractales décrivent les côtes rocheuses, les nuages, les poumons ou les éclairs, et servent à dessiner des paysages dans les films d’animation.`,
    how: `Pour chaque point (x, y) de l’image, on part de z = 0 et on répète **z ← z² + c**, où c est le point lui-même.

- Si z reste petit après beaucoup de répétitions, le point est dans l’ensemble : on le peint en sombre.
- S’il s’échappe vers l’infini, on le colore selon la vitesse à laquelle il s’est échappé.

Deux boucles **Pour** parcourent les lignes et les colonnes, une boucle **TantQue** fait les répétitions. Clique sur l’image pour zoomer.`,
    code: `Algorithme Mandelbrot
Variables
   lig, col, k : entier
   cx, cy, x, y, t : réel
   ligne : chaîne
Début
   Pour lig de 0 à 20 Faire
      ligne ← ""
      Pour col de 0 à 59 Faire
         cx ← -2.2 + col * 3.0 / 60
         cy ← -1.2 + lig * 2.4 / 20
         x ← 0
         y ← 0
         k ← 0
         TantQue k < 40 ET x * x + y * y <= 4 Faire
            t ← x * x - y * y + cx
            y ← 2 * x * y + cy
            x ← t
            k ← k + 1
         FinTantQue
         Si k = 40 Alors
            ligne ← ligne + "#"
         SinonSi k > 6 Alors
            ligne ← ligne + "+"
         Sinon
            ligne ← ligne + "."
         FinSi
      FinPour
      Écrire(ligne)
   FinPour
Fin`,
  },
  {
    id: 'automate',
    grade: 'bronze',
    title: 'Les automates cellulaires',
    summary: 'Une rangée de cases, une règle de huit lignes : de l’ordre, du chaos, et même un modèle de bouchon routier.',
    learn: ['b1', 'b3'],
    story: `Un automate cellulaire est un tableau de cases noires ou blanches. À chaque génération, chaque case regarde ses deux voisines et décide de sa nouvelle couleur avec une règle fixe. Il existe 256 règles possibles, numérotées de 0 à 255.

La **règle 30**, étudiée par Stephen Wolfram en 1983, produit un motif si imprévisible qu’elle a servi de générateur de hasard. La **règle 184** modélise la circulation : chaque voiture avance si la case devant elle est libre. Lance-la avec une route chargée et tu verras les bouchons se former et remonter vers l’arrière, exactement comme sur l’autoroute.`,
    how: `Une case et ses deux voisines forment un motif de 3 cases, donc 8 motifs possibles. Le numéro de la règle, écrit en binaire, donne pour chacun des 8 motifs la couleur de la case à la génération suivante.

On calcule toute la nouvelle génération dans un **second tableau**, puis on la recopie : sinon, on mélangerait l’ancienne et la nouvelle génération.`,
    code: `Algorithme Regle30
Constantes
   N = 41
Variables
   C, D, R : tableau[0..N + 1] de entier
   i, g, motif, num : entier
   ligne : chaîne
Début
   num ← 30
   Pour i de 0 à 7 Faire
      R[i] ← num mod 2
      num ← num div 2
   FinPour
   Pour i de 0 à N + 1 Faire
      C[i] ← 0
      D[i] ← 0
   FinPour
   C[(N + 1) div 2] ← 1
   Pour g de 1 à 20 Faire
      ligne ← ""
      Pour i de 1 à N Faire
         Si C[i] = 1 Alors
            ligne ← ligne + "#"
         Sinon
            ligne ← ligne + "."
         FinSi
      FinPour
      Écrire(ligne)
      Pour i de 1 à N Faire
         motif ← 4 * C[i - 1] + 2 * C[i] + C[i + 1]
         D[i] ← R[motif]
      FinPour
      Pour i de 1 à N Faire
         C[i] ← D[i]
      FinPour
   FinPour
Fin`,
  },
  {
    id: 'arbre',
    grade: 'argent',
    title: 'L’arbre fractal',
    summary: 'Une procédure qui s’appelle elle-même dessine un arbre entier, de son tronc jusqu’à ses milliers de feuilles.',
    learn: ['ar1', 'ar2', 'ar4'],
    story: `Une branche porte deux branches plus petites, qui portent chacune deux branches plus petites… Cette description **récursive** suffit à dessiner un arbre crédible. Les logiciels de jeux vidéo et de cinéma génèrent ainsi des forêts entières sans qu’aucun artiste ne dessine chaque branche.

La nature utilise le même principe : les vaisseaux sanguins, les racines, les rivières et leurs affluents se divisent de manière récursive.`,
    how: `La procédure **Branche(x, y, longueur, angle, profondeur)** :

1. trace un segment de la longueur demandée dans la direction de l’angle ;
2. si la profondeur n’est pas nulle, s’appelle **deux fois** depuis le bout du segment, avec une longueur plus petite et un angle tourné à gauche puis à droite.

Avec une profondeur de 12, cela fait 4 095 branches, et le programme tient en 10 lignes.`,
    code: `Algorithme Arbre

Fonction Pousser(longueur : réel ; profondeur : entier) : réel
Début
   Si profondeur = 0 Alors
      Retourner 0
   FinSi
   Retourner longueur + 2 * Pousser(longueur * 0.7, profondeur - 1)
FinFonction

Fonction Compter(profondeur : entier) : entier
Début
   Si profondeur = 0 Alors
      Retourner 0
   FinSi
   Retourner 1 + 2 * Compter(profondeur - 1)
FinFonction

Variables
   p : entier
Début
   Pour p de 1 à 12 Faire
      Écrire("Profondeur ", p, " : ", Compter(p), " branches, ", Arrondi(Pousser(1, p), 2), " m de bois pour un tronc de 1 m")
   FinPour
Fin`,
  },
  {
    id: 'tris',
    grade: 'or',
    title: 'La course des tris',
    summary: 'Quatre algorithmes trient le même tableau en même temps. Lequel franchit la ligne d’arrivée en premier ?',
    learn: ['o1', 'o2', 'o4'],
    story: `Trier est l’une des tâches que les ordinateurs accomplissent le plus souvent : classer des résultats de recherche, des transactions bancaires, des notes d’examen. Pour un tableau d’un million de valeurs, le tri à bulles ferait environ 500 milliards de comparaisons ; le tri fusion, environ 20 millions. C’est la différence entre plusieurs heures et une fraction de seconde.

Choisir le bon algorithme compte souvent plus que d’acheter un ordinateur plus rapide.`,
    how: `- **Tri à bulles** et **tri par insertion** comparent les éléments voisins : leur coût grandit comme n².
- **Tri fusion** coupe le tableau en deux, trie chaque moitié puis les fusionne : coût n × log n.
- **Tri rapide** choisit un pivot et range les petits à gauche, les grands à droite : n × log n en moyenne.

Augmente la taille du tableau pour voir l’écart se creuser.`,
    code: `Algorithme Course

Fonction Bulles(T : tableau de entier ; n : entier) : entier
Variables
   i, j, t, c : entier
Début
   c ← 0
   Pour i de n - 1 à 1 pas -1 Faire
      Pour j de 1 à i Faire
         c ← c + 1
         Si T[j] > T[j + 1] Alors
            t ← T[j]
            T[j] ← T[j + 1]
            T[j + 1] ← t
         FinSi
      FinPour
   FinPour
   Retourner c
FinFonction

Fonction Fusion(T : tableau de entier ; g, d : entier) : entier
Variables
   A : tableau[1..d - g + 1] de entier
   m, i, j, k, c : entier
Début
   Si g >= d Alors
      Retourner 0
   FinSi
   m ← (g + d) div 2
   c ← Fusion(T, g, m) + Fusion(T, m + 1, d)
   i ← g
   j ← m + 1
   Pour k de 1 à d - g + 1 Faire
      Si i <= m ET j <= d Alors
         c ← c + 1
      FinSi
      Si j > d OU (i <= m ET T[i] <= T[j]) Alors
         A[k] ← T[i]
         i ← i + 1
      Sinon
         A[k] ← T[j]
         j ← j + 1
      FinSi
   FinPour
   Pour k de 1 à d - g + 1 Faire
      T[g + k - 1] ← A[k]
   FinPour
   Retourner c
FinFonction

Constantes
   N = 300
Variables
   A, B : tableau[1..N] de entier
   i, x : entier
Début
   x ← 7
   Pour i de 1 à N Faire
      x ← (x * 1103 + 12345) mod 65536
      A[i] ← x
      B[i] ← x
   FinPour
   Écrire("Tri à bulles : ", Bulles(A, N), " comparaisons")
   Écrire("Tri fusion   : ", Fusion(B, 1, N), " comparaisons")
Fin`,
  },
  {
    id: 'treillis',
    grade: 'platine',
    title: 'Le pont en treillis',
    summary: 'Un camion traverse un pont : un système de 21 équations, résolu par la méthode de Gauss, dit en direct quelles barres tirent et lesquelles poussent.',
    learn: ['p1', 'p2'],
    story: `Les logiciels de calcul de structures qu’utilisent les bureaux d’études (pour un pont, un hangar, un pylône ou un immeuble) reposent tous sur la même idée : la **méthode des déplacements**. Chaque barre est décrite par une petite matrice de rigidité ; on les assemble dans une grande matrice, et on résout le système **K × u = F** pour trouver comment la structure se déforme sous les charges.

Ce pont de 36 m compte 12 nœuds et 21 barres. Le système a 21 inconnues une fois les appuis bloqués, et il est résolu à chaque image de l’animation. Le même algorithme, appliqué à des millions d’inconnues, sert à vérifier les grands ouvrages.`,
    how: `1. Pour chaque barre, on calcule sa rigidité (E × A / L) et sa direction.
2. On ajoute sa contribution dans la grande matrice **K**, aux lignes et colonnes de ses deux nœuds.
3. On bloque les appuis : articulation à gauche, appui glissant à droite.
4. On résout **K × u = F** par la méthode de Gauss : u donne les déplacements de chaque nœud.
5. On en déduit l’effort dans chaque barre : **bleu** pour la traction, **rouge** pour la compression ; l’épaisseur est proportionnelle à l’effort.

La déformée est exagérée pour être visible. Survole une barre pour lire son effort.`,
    code: `Algorithme Gauss
Constantes
   N = 3
Variables
   A : tableau[1..N, 1..N + 1] de réel
   X : tableau[1..N] de réel
   i, j, k, p : entier
   f, t : réel
Début
   A[1, 1] ← 2
   A[1, 2] ← 1
   A[1, 3] ← -1
   A[1, 4] ← 8
   A[2, 1] ← -3
   A[2, 2] ← -1
   A[2, 3] ← 2
   A[2, 4] ← -11
   A[3, 1] ← -2
   A[3, 2] ← 1
   A[3, 3] ← 2
   A[3, 4] ← -3
   Pour k de 1 à N Faire
      p ← k
      Pour i de k + 1 à N Faire
         Si Abs(A[i, k]) > Abs(A[p, k]) Alors
            p ← i
         FinSi
      FinPour
      Pour j de 1 à N + 1 Faire
         t ← A[k, j]
         A[k, j] ← A[p, j]
         A[p, j] ← t
      FinPour
      Pour i de k + 1 à N Faire
         f ← A[i, k] / A[k, k]
         Pour j de k à N + 1 Faire
            A[i, j] ← A[i, j] - f * A[k, j]
         FinPour
      FinPour
   FinPour
   Pour i de N à 1 pas -1 Faire
      t ← A[i, N + 1]
      Pour j de i + 1 à N Faire
         t ← t - A[i, j] * X[j]
      FinPour
      X[i] ← t / A[i, i]
   FinPour
   Écrire("Solution : ", Arrondi(X[1], 4), " ; ", Arrondi(X[2], 4), " ; ", Arrondi(X[3], 4))
Fin`,
  },
  {
    id: 'gps',
    grade: 'expert',
    title: 'Le GPS de Dakar',
    summary: 'Choisis un départ et une arrivée : l’algorithme de Dijkstra explore la ville et trouve l’itinéraire le plus rapide, même quand la VDN est bouchée.',
    learn: ['e1', 'e2', 'e3'],
    story: `Edsger Dijkstra a imaginé son algorithme en 1956, en vingt minutes, à la terrasse d’un café d’Amsterdam, sans papier ni crayon. Il voulait montrer à quoi servait un ordinateur en calculant le plus court trajet entre deux villes des Pays-Bas.

Aujourd’hui, ses descendants tournent dans chaque application de navigation, dans les routeurs qui acheminent les paquets d’Internet et dans les logiciels qui planifient les tournées de livraison.`,
    how: `La ville est un **graphe** : les quartiers sont les sommets, les routes sont les arêtes, et chaque arête porte un temps de trajet en minutes.

1. Le départ est à 0 minute ; tous les autres quartiers sont à « l’infini ».
2. On fixe le quartier non fixé le plus proche, puis on regarde ses voisins : passer par lui raccourcit-il leur trajet ?
3. On recommence jusqu’à fixer l’arrivée.

Active l’embouteillage : les temps de la VDN augmentent et l’itinéraire change.`,
    code: `Algorithme DijkstraDakar
Constantes
   N = 6
Variables
   W : tableau[1..N, 1..N] de entier
   D : tableau[1..N] de entier
   Fixe : tableau[1..N] de booléen
   Nom : tableau[1..N] de chaîne
   i, j, k, u : entier
Début
   Nom[1] ← "Ouakam"
   Nom[2] ← "Mermoz"
   Nom[3] ← "Liberté"
   Nom[4] ← "Colobane"
   Nom[5] ← "Pikine"
   Nom[6] ← "Rufisque"
   Pour i de 1 à N Faire
      Pour j de 1 à N Faire
         W[i, j] ← INFINI
      FinPour
      D[i] ← INFINI
      Fixe[i] ← Faux
   FinPour
   W[1, 2] ← 8
   W[2, 3] ← 7
   W[2, 4] ← 12
   W[3, 4] ← 6
   W[3, 5] ← 18
   W[4, 5] ← 14
   W[5, 6] ← 20
   W[4, 6] ← 31
   Pour i de 1 à N Faire
      Pour j de 1 à N Faire
         Si W[i, j] < W[j, i] Alors
            W[j, i] ← W[i, j]
         FinSi
      FinPour
   FinPour
   D[1] ← 0
   Pour k de 1 à N Faire
      u ← 0
      Pour i de 1 à N Faire
         Si NON Fixe[i] ET (u = 0 OU D[i] < D[u]) Alors
            u ← i
         FinSi
      FinPour
      Fixe[u] ← Vrai
      Pour j de 1 à N Faire
         Si W[u, j] < INFINI ET D[u] + W[u, j] < D[j] Alors
            D[j] ← D[u] + W[u, j]
         FinSi
      FinPour
   FinPour
   Pour i de 1 à N Faire
      Écrire(Nom[1], " → ", Nom[i], " : ", D[i], " min")
   FinPour
Fin`,
  },
  {
    id: 'astar',
    grade: 'diamant',
    title: 'A* et les labyrinthes',
    summary: 'Dessine des murs ou génère un labyrinthe, puis compare Dijkstra, qui explore partout, et A*, qui fonce vers la sortie.',
    learn: ['d2', 'e2', 'p4'],
    story: `A* a été inventé en 1968 pour Shakey, un robot de Stanford qui devait trouver son chemin entre des obstacles. Il est devenu l’algorithme de déplacement de presque tous les jeux vidéo, et les rovers martiens de la NASA utilisent ses variantes pour choisir leur route entre les rochers.

Le labyrinthe, lui, est fabriqué par un **retour sur trace** : on creuse au hasard, et quand on est bloqué, on revient sur ses pas jusqu’à trouver une nouvelle direction.`,
    how: `- **Dijkstra** traite d’abord les cases les plus proches du départ : il explore en cercle, dans toutes les directions.
- **A\\*** traite d’abord les cases dont *distance parcourue + estimation de la distance restante* est la plus petite. L’estimation (la distance de Manhattan) attire la recherche vers la sortie.

Les deux trouvent un chemin aussi court l’un que l’autre, mais A* visite souvent bien moins de cases. Clique ou glisse sur la grille pour poser des murs, et déplace le départ et l’arrivée.`,
    code: `Algorithme AEtoile
Constantes
   L = 7
   C = 12
Variables
   G : tableau[1..L] de chaîne
   Dist, F : tableau[1..L, 1..C] de entier
   Vu : tableau[1..L, 1..C] de booléen
   DX, DY : tableau[1..4] de entier
   i, j, k, bi, bj, ni, nj, explo : entier
   fini : booléen
Début
   G[1] ← "S...#......."
   G[2] ← ".##.#.####.."
   G[3] ← "..#...#....."
   G[4] ← "#.####.#.##."
   G[5] ← "...#...#..#."
   G[6] ← ".#...#.##.#."
   G[7] ← ".#.#.#....#A"
   DX[1] ← 1
   DY[1] ← 0
   DX[2] ← -1
   DY[2] ← 0
   DX[3] ← 0
   DY[3] ← 1
   DX[4] ← 0
   DY[4] ← -1
   Pour i de 1 à L Faire
      Pour j de 1 à C Faire
         Dist[i, j] ← INFINI
         Vu[i, j] ← Faux
      FinPour
   FinPour
   Dist[1, 1] ← 0
   F[1, 1] ← (L - 1) + (C - 1)
   explo ← 0
   fini ← Faux
   TantQue NON fini Faire
      bi ← 0
      Pour i de 1 à L Faire
         Pour j de 1 à C Faire
            Si NON Vu[i, j] ET Dist[i, j] < INFINI Alors
               Si bi = 0 Alors
                  bi ← i
                  bj ← j
               SinonSi F[i, j] < F[bi, bj] Alors
                  bi ← i
                  bj ← j
               FinSi
            FinSi
         FinPour
      FinPour
      Si bi = 0 OU (bi = L ET bj = C) Alors
         fini ← Vrai
      Sinon
         Vu[bi, bj] ← Vrai
         explo ← explo + 1
         Pour k de 1 à 4 Faire
            ni ← bi + DX[k]
            nj ← bj + DY[k]
            Si ni >= 1 ET ni <= L ET nj >= 1 ET nj <= C Alors
               Si G[ni][nj] <> "#" ET Dist[bi, bj] + 1 < Dist[ni, nj] Alors
                  Dist[ni, nj] ← Dist[bi, bj] + 1
                  F[ni, nj] ← Dist[ni, nj] + Abs(L - ni) + Abs(C - nj)
               FinSi
            FinSi
         FinPour
      FinSi
   FinTantQue
   Écrire("Plus court chemin : ", Dist[L, C], " pas")
   Écrire("Cases explorées par A* : ", explo, " sur ", L * C)
Fin`,
  },
];
