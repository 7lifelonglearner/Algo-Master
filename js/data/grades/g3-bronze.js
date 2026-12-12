import { ex, qcm, predict, vf } from '../helpers.js';

const L = (arr) => `${arr.length}\n${arr.join('\n')}`;
const sorted = (a) => [...a].sort((x, y) => x - y);
const distinct = (r, n, lo, hi) => { const s = new Set(); while (s.size < n) s.add(r.int(lo, hi)); return r.shuffle([...s]); };

const READ = `   Lire(n)
   Pour i de 1 à n Faire
      Lire(T[i])
   FinPour`;

export default {
  id: 'bronze',
  name: 'Bronze',
  mineral: 'Lingot de bronze',
  motto: 'Un tableau range des centaines de valeurs sous un seul nom. Tu apprends à les parcourir, à y chercher et à les transformer.',
  inspiration: 'automate',
  levels: [
    // ───────────────────────── B1 ─────────────────────────
    {
      id: 'b1',
      title: 'Les tableaux',
      summary: 'Déclarer un tableau, accéder à ses cases, le remplir et le parcourir.',
      lesson: `
## Une rangée de casiers

Pour retenir les notes de 40 élèves, déclarer 40 variables \`note1\`, \`note2\`… serait interminable. Un **tableau** est une rangée de casiers numérotés, tous du même type, sous un seul nom.

\`\`\`algo norun
Variables
   notes : tableau[1..40] de réel
\`\`\`

- \`notes[1]\` est la première case, \`notes[40]\` la dernière.
- Le numéro entre crochets s’appelle l’**indice**. Ce peut être un nombre, une variable ou un calcul : \`notes[i]\`, \`notes[i + 1]\`.
- Chaque case se comporte comme une variable : \`notes[3] ← 14.5\`, \`Lire(notes[i])\`, \`Écrire(notes[i])\`.

## Parcourir un tableau

La boucle Pour et le tableau sont faits l’un pour l’autre : le compteur sert d’indice.

\`\`\`algo
Algorithme Carres
Constantes
   N = 6
Variables
   T : tableau[1..N] de entier
   i : entier
Début
   Pour i de 1 à N Faire
      T[i] ← i * i
   FinPour
   Pour i de 1 à N Faire
      ÉcrireSansRetour(T[i], " ")
   FinPour
   Écrire("")
Fin
\`\`\`

:::astuce Afficher tout un tableau d’un coup
Pour vérifier ton travail, \`Écrire(T)\` affiche toutes les cases entre crochets. Dans l’atelier, l’onglet **Variables** dessine les cases pendant le pas à pas.
:::

## Lire un tableau de taille variable

Dans les exercices, on lit d’abord le nombre de valeurs \`n\`, puis les valeurs une par une. On peut déclarer le tableau avec une taille qui dépend de \`n\` : il est créé au moment où on s’en sert, une fois \`n\` connu.

\`\`\`algo input=4;12;7;9;20
Algorithme LireTableau
Variables
   n, i : entier
   T : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(T[i])
   FinPour
   Écrire("Première : ", T[1], ", dernière : ", T[n])
Fin
\`\`\`

:::attention Hors des limites
Un tableau \`[1..n]\` n’a ni case 0 ni case n + 1. Y accéder arrête l’algorithme avec le message « Indice hors limites ». C’est presque toujours une borne de boucle à corriger.
:::

## Deux passages valent mieux qu’un

Certains problèmes demandent de parcourir le tableau **deux fois** : une première fois pour calculer quelque chose (une moyenne), une seconde pour s’en servir (compter les valeurs au-dessus). C’est justement pour cela qu’on garde les valeurs dans un tableau au lieu de les oublier après les avoir lues.
`,
      exercises: [
        ex('b1-envers', 'À l’envers', 1,
          `Lis \`n\` puis \`n\` entiers. Affiche-les du dernier au premier, sur une ligne, séparés par une espace.`,
          `Algorithme Envers
Variables
   n, i : entier
   T : tableau[1..n] de entier
Début
${READ}
   Pour i de n à 1 pas -1 Faire
      ÉcrireSansRetour(T[i], " ")
   FinPour
   Écrire("")
Fin`, [L([3, 8, 1, 9]), L([5]), L([-2, 0, 7])],
          { gen: (r) => L(r.list(r.int(1, 15), -99, 99)), hints: ['Range d’abord les valeurs dans un tableau.', 'Puis parcours-le avec un pas de -1.'] }),
        ex('b1-moyenne', 'Au-dessus de la moyenne', 2,
          `Lis \`n\` puis \`n\` entiers. Affiche la moyenne, puis le nombre de valeurs **strictement supérieures** à la moyenne :

\`\`\`text
Moyenne : 12
Au-dessus : 2
\`\`\``,
          `Algorithme AuDessus
Variables
   n, i, c : entier
   s, moy : réel
   T : tableau[1..n] de entier
Début
${READ}
   s ← 0
   Pour i de 1 à n Faire
      s ← s + T[i]
   FinPour
   moy ← s / n
   c ← 0
   Pour i de 1 à n Faire
      Si T[i] > moy Alors
         c ← c + 1
      FinSi
   FinPour
   Écrire("Moyenne : ", moy)
   Écrire("Au-dessus : ", c)
Fin`, [L([12, 7, 9, 20]), L([5, 5, 5]), L([1, 2])],
          { gen: (r) => L(r.list(r.int(1, 20), 0, 20)), hints: ['Premier parcours : la somme, donc la moyenne.', 'Second parcours : compter les valeurs > moyenne.'] }),
        ex('b1-carres', 'Tableau des carrés', 1,
          `Lis \`n\` (entre 1 et 50). Range dans un tableau les carrés 1, 4, 9, …, n², puis affiche leur somme et le dernier élément :

\`\`\`text
Somme : 30
Dernier : 16
\`\`\`

pour n = 4.`,
          `Algorithme Carres
Variables
   n, i, s : entier
   T : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      T[i] ← i * i
   FinPour
   s ← 0
   Pour i de 1 à n Faire
      s ← s + T[i]
   FinPour
   Écrire("Somme : ", s)
   Écrire("Dernier : ", T[n])
Fin`, ['4', '1', '10'],
          { gen: (r) => `${r.int(1, 50)}`, hints: ['T[i] ← i * i dans une boucle.'] }),
        ex('b1-bonus', 'Le bonus', 2,
          `Le professeur ajoute **2 points** à chaque note, sans dépasser 20. Lis \`n\` puis \`n\` notes entières (de 0 à 20). Modifie le tableau, puis affiche les nouvelles notes sur une ligne, séparées par une espace.`,
          `Algorithme Bonus
Variables
   n, i : entier
   T : tableau[1..n] de entier
Début
${READ}
   Pour i de 1 à n Faire
      T[i] ← T[i] + 2
      Si T[i] > 20 Alors
         T[i] ← 20
      FinSi
   FinPour
   Pour i de 1 à n Faire
      ÉcrireSansRetour(T[i], " ")
   FinPour
   Écrire("")
Fin`, [L([12, 19, 20, 3]), L([0]), L([18, 17])],
          { gen: (r) => L(r.list(r.int(1, 15), 0, 20)), hints: ['Ajoute 2, puis ramène à 20 si on dépasse.'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Variables
   T : tableau[1..4] de entier
   i : entier
Début
   Pour i de 1 à 4 Faire
      T[i] ← 10 * i
   FinPour
   Écrire(T[2] + T[4])
Fin`, 'T contient 10, 20, 30, 40. T[2] + T[4] = 20 + 40.'),
        qcm('Un tableau est déclaré `T : tableau[1..10] de entier`. Quelle instruction provoque une erreur ?', ['`T[1] ← 0`', '`T[10] ← 5`', '`T[11] ← 3`', '`T[5] ← T[1]`'], 2, 'La case 11 n’existe pas : indice hors limites.'),
        predict(`Algorithme Q
Variables
   T : tableau[1..5] de entier
   i : entier
Début
   T[1] ← 1
   Pour i de 2 à 5 Faire
      T[i] ← T[i - 1] * 2
   FinPour
   Écrire(T[5])
Fin`, 'Chaque case vaut le double de la précédente : 1, 2, 4, 8, 16.'),
        vf('Toutes les cases d’un tableau doivent être du même type.', true, 'Un tableau de réels ne contient que des réels.'),
        qcm('Pourquoi range-t-on des valeurs lues dans un tableau plutôt que dans une seule variable ?', ['Pour aller plus vite', 'Pour pouvoir y revenir après les avoir toutes lues', 'Parce que Lire l’exige', 'Pour économiser la mémoire'], 1, 'Une variable n’en garde qu’une à la fois : la suivante écrase la précédente.'),
      ],
      evalCode: ex('b1-eval', 'Les écarts', 2,
        `Lis \`n\` puis \`n\` entiers. Affiche, sur une ligne et séparés par une espace, l’écart de chaque valeur à la **première** valeur (valeur − première valeur).`,
        `Algorithme Ecarts
Variables
   n, i : entier
   T : tableau[1..n] de entier
Début
${READ}
   Pour i de 1 à n Faire
      ÉcrireSansRetour(T[i] - T[1], " ")
   FinPour
   Écrire("")
Fin`, [L([10, 12, 7, 10]), L([3]), L([-5, 5])], { gen: (r) => L(r.list(r.int(1, 12), -50, 50)) }),
    },

    // ───────────────────────── B2 ─────────────────────────
    {
      id: 'b2',
      title: 'Chercher dans un tableau',
      summary: 'Minimum, maximum, position, recherche d’une valeur et comptage.',
      lesson: `
## Le champion provisoire

Pour trouver le maximum d’un tableau, on applique la méthode du **champion provisoire** : on suppose que la première case est la plus grande, puis on la compare à toutes les autres. À chaque fois qu’on trouve mieux, le champion change.

\`\`\`algo input=6;14;9;18;3;18;11
Algorithme Maximum
Variables
   n, i, max, pos : entier
   T : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(T[i])
   FinPour
   max ← T[1]
   pos ← 1
   Pour i de 2 à n Faire
      Si T[i] > max Alors
         max ← T[i]
         pos ← i
      FinSi
   FinPour
   Écrire("Maximum ", max, " en position ", pos)
Fin
\`\`\`

Avec \`>\`, on garde la **première** position du maximum ; avec \`>=\`, on garderait la dernière. Ce genre de détail compte dans un énoncé.

## La recherche séquentielle

Pour savoir si une valeur est présente, on parcourt le tableau **et on s’arrête dès qu’on la trouve**. Une boucle Pour irait jusqu’au bout inutilement : on préfère TantQue avec deux conditions.

\`\`\`algo input=5;4;8;15;16;23;15
Algorithme Recherche
Variables
   n, i, x : entier
   T : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(T[i])
   FinPour
   Lire(x)
   i ← 1
   TantQue i <= n ET T[i] <> x Faire
      i ← i + 1
   FinTantQue
   Si i <= n Alors
      Écrire(x, " trouvé en position ", i)
   Sinon
      Écrire(x, " absent")
   FinSi
Fin
\`\`\`

:::retenir L’ordre des conditions compte
Dans \`i <= n ET T[i] <> x\`, si \`i <= n\` est faux, le ET s’arrête **sans lire** \`T[i]\` : on évite ainsi l’indice hors limites. Écrites dans l’autre ordre, les conditions provoqueraient une erreur quand x est absent.
:::

## Compter

Compter, c’est un accumulateur qui augmente de 1 à chaque fois qu’une condition est vraie :

\`\`\`algo norun
c ← 0
Pour i de 1 à n Faire
   Si T[i] = x Alors
      c ← c + 1
   FinSi
FinPour
\`\`\`
`,
      exercises: [
        ex('b2-max', 'Le maximum et sa position', 2,
          `Lis \`n\` puis \`n\` entiers. Affiche le maximum et la position de sa **première** apparition :

\`\`\`text
Max : 18
Position : 3
\`\`\``,
          `Algorithme MaxPos
Variables
   n, i, m, p : entier
   T : tableau[1..n] de entier
Début
${READ}
   m ← T[1]
   p ← 1
   Pour i de 2 à n Faire
      Si T[i] > m Alors
         m ← T[i]
         p ← i
      FinSi
   FinPour
   Écrire("Max : ", m)
   Écrire("Position : ", p)
Fin`, [L([14, 9, 18, 3, 18, 11]), L([7]), L([-3, -1, -8])],
          { gen: (r) => L(r.list(r.int(1, 20), -30, 30)), hints: ['Champion provisoire : m ← T[1], p ← 1.', 'Utilise > (et non >=) pour garder la première position.'] }),
        ex('b2-recherche', 'Est-il présent ?', 2,
          `Lis \`n\`, puis \`n\` entiers, puis une valeur \`x\`. Affiche la position de la première apparition de \`x\`, ou \`absent\`.`,
          `Algorithme Present
Variables
   n, i, x : entier
   T : tableau[1..n] de entier
Début
${READ}
   Lire(x)
   i ← 1
   TantQue i <= n ET T[i] <> x Faire
      i ← i + 1
   FinTantQue
   Si i <= n Alors
      Écrire(i)
   Sinon
      Écrire("absent")
   FinSi
Fin`, [L([4, 8, 15, 16, 23]) + '\n15', L([4, 8, 15]) + '\n5', L([2, 2, 2]) + '\n2'],
          { gen: (r) => { const a = r.list(r.int(1, 15), 0, 20); return L(a) + '\n' + r.int(0, 20); }, hints: ['TantQue i <= n ET T[i] <> x : avance.', 'Après la boucle, si i <= n, la valeur a été trouvée.'] }),
        ex('b2-compte', 'Combien de fois ?', 1,
          `Lis \`n\`, puis \`n\` entiers, puis une valeur \`x\`. Affiche le nombre de fois où \`x\` apparaît.`,
          `Algorithme Occurrences
Variables
   n, i, x, c : entier
   T : tableau[1..n] de entier
Début
${READ}
   Lire(x)
   c ← 0
   Pour i de 1 à n Faire
      Si T[i] = x Alors
         c ← c + 1
      FinSi
   FinPour
   Écrire(c)
Fin`, [L([3, 1, 3, 3, 2]) + '\n3', L([1, 2]) + '\n9'],
          { gen: (r) => L(r.list(r.int(1, 20), 0, 6)) + '\n' + r.int(0, 6), hints: ['Un compteur initialisé à 0.'] }),
        ex('b2-second', 'Le deuxième meilleur', 3,
          `Lis \`n\` (au moins 2) puis \`n\` entiers **tous différents**. Affiche la deuxième plus grande valeur, en un seul parcours du tableau.`,
          `Algorithme Second
Variables
   n, i, m1, m2 : entier
   T : tableau[1..n] de entier
Début
${READ}
   Si T[1] > T[2] Alors
      m1 ← T[1]
      m2 ← T[2]
   Sinon
      m1 ← T[2]
      m2 ← T[1]
   FinSi
   Pour i de 3 à n Faire
      Si T[i] > m1 Alors
         m2 ← m1
         m1 ← T[i]
      SinonSi T[i] > m2 Alors
         m2 ← T[i]
      FinSi
   FinPour
   Écrire(m2)
Fin`, [L([5, 12, 3, 9]), L([1, 2]), L([9, 8, 7]), L([-4, 10, 11, -2])],
          { gen: (r) => L(distinct(r, r.int(2, 15), -50, 50)), hints: ['Garde deux champions : le premier m1 et le deuxième m2.', 'Quand une valeur bat m1, l’ancien m1 devient m2.'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Variables
   T : tableau[1..5] de entier
   i, m : entier
Début
   T[1] ← 4
   T[2] ← 9
   T[3] ← 2
   T[4] ← 9
   T[5] ← 1
   m ← 1
   Pour i de 2 à 5 Faire
      Si T[i] >= T[m] Alors
         m ← i
      FinSi
   FinPour
   Écrire(m)
Fin`, 'Avec >=, on garde la dernière position du maximum : 4.'),
        qcm('Pourquoi écrit-on `i <= n ET T[i] <> x` dans cet ordre ?', ['Pour aller plus vite', 'Pour ne jamais lire T[n + 1] quand x est absent', 'Parce que ET l’exige', 'L’ordre n’a aucune importance'], 1, 'Le ET s’arrête dès que la première condition est fausse.'),
        predict(`Algorithme Q
Variables
   T : tableau[1..6] de entier
   i, c : entier
Début
   Pour i de 1 à 6 Faire
      T[i] ← i mod 3
   FinPour
   c ← 0
   Pour i de 1 à 6 Faire
      Si T[i] = 0 Alors
         c ← c + 1
      FinSi
   FinPour
   Écrire(c)
Fin`, 'T vaut 1, 2, 0, 1, 2, 0 : deux zéros.'),
        qcm('Pour trouver le minimum, par quoi initialiser le champion ?', ['0', 'La première case du tableau', 'Un très grand nombre négatif', 'n'], 1, 'La première case est sûre. 0 serait faux si toutes les valeurs sont positives.'),
        vf('Une recherche séquentielle peut s’arrêter avant la fin du tableau.', true, 'Dès qu’on a trouvé, inutile de continuer.'),
      ],
      evalCode: ex('b2-eval', 'Le plus froid', 2,
        `Lis \`n\` puis \`n\` températures (des réels). Affiche la température la plus basse et le **dernier** jour (position) où elle a été relevée :

\`\`\`text
Min : -2.5
Jour : 4
\`\`\``,
        `Algorithme Froid
Variables
   n, i, p : entier
   m : réel
   T : tableau[1..n] de réel
Début
${READ}
   m ← T[1]
   p ← 1
   Pour i de 2 à n Faire
      Si T[i] <= m Alors
         m ← T[i]
         p ← i
      FinSi
   FinPour
   Écrire("Min : ", m)
   Écrire("Jour : ", p)
Fin`, [L([3, -2.5, 8, -2.5, 4]), L([12]), L([1, 0, -1])], { gen: (r) => L(r.list(r.int(1, 12), -20, 20).map((v) => v / 2)) }),
    },

    // ───────────────────────── B3 ─────────────────────────
    {
      id: 'b3',
      title: 'Transformer un tableau',
      summary: 'Inverser, décaler, supprimer et insérer des éléments sur place.',
      lesson: `
## Travailler sur place

Souvent, on veut modifier un tableau **sans en créer un second**. On dit qu’on travaille **sur place**. L’outil de base est l’échange de deux cases, avec une variable temporaire :

\`\`\`algo norun
temp ← T[i]
T[i] ← T[j]
T[j] ← temp
\`\`\`

## Inverser

Pour inverser un tableau, on échange la première case avec la dernière, la deuxième avec l’avant-dernière… et on s’arrête **au milieu**. Si on allait jusqu’au bout, on ré-inverserait tout !

\`\`\`algo
Algorithme Inverser
Constantes
   N = 7
Variables
   T : tableau[1..N] de entier
   i, temp : entier
Début
   Pour i de 1 à N Faire
      T[i] ← i
   FinPour
   Pour i de 1 à N div 2 Faire
      temp ← T[i]
      T[i] ← T[N + 1 - i]
      T[N + 1 - i] ← temp
   FinPour
   Écrire(T)
Fin
\`\`\`

La case symétrique de \`i\` est \`N + 1 - i\` : pour i = 1 c’est N, pour i = 2 c’est N - 1.

## Décaler

Pour supprimer la case \`k\`, on décale vers la gauche tout ce qui suit : \`T[k] ← T[k + 1]\`, \`T[k + 1] ← T[k + 2]\`… Le tableau compte alors une valeur utile de moins.

Pour **insérer** une valeur, c’est l’inverse : on décale vers la droite pour libérer une place. Attention au sens du parcours : en décalant vers la droite, il faut partir **de la fin**, sinon on écrase les valeurs avant de les avoir déplacées.

\`\`\`algo
Algorithme Decalage
Variables
   T : tableau[1..6] de entier
   i : entier
Début
   T[1] ← 10
   T[2] ← 20
   T[3] ← 30
   T[4] ← 40
   T[5] ← 50
   // on libère la case 2 en décalant vers la droite, depuis la fin
   Pour i de 5 à 2 pas -1 Faire
      T[i + 1] ← T[i]
   FinPour
   T[2] ← 15
   Écrire(T)
Fin
\`\`\`

:::astuce Dessine avant de coder
Pour ces exercices, dessine le tableau sur une feuille et déplace les valeurs avec ton doigt. Tu verras tout de suite dans quel sens parcourir et où s’arrêter.
:::
`,
      exercises: [
        ex('b3-inverser', 'Inverser sur place', 2,
          `Lis \`n\` puis \`n\` entiers. Inverse le tableau **sur place** (par échanges), puis affiche-le sur une ligne, valeurs séparées par une espace.`,
          `Algorithme Inverser
Variables
   n, i, temp : entier
   T : tableau[1..n] de entier
Début
${READ}
   Pour i de 1 à n div 2 Faire
      temp ← T[i]
      T[i] ← T[n + 1 - i]
      T[n + 1 - i] ← temp
   FinPour
   Pour i de 1 à n Faire
      ÉcrireSansRetour(T[i], " ")
   FinPour
   Écrire("")
Fin`, [L([1, 2, 3, 4, 5]), L([7, 8]), L([4])],
          { gen: (r) => L(r.list(r.int(1, 16), -9, 99)), hints: ['La case symétrique de i est n + 1 - i.', 'Arrête-toi au milieu : n div 2.'] }),
        ex('b3-rotation', 'Rotation', 2,
          `Lis \`n\` puis \`n\` entiers. Fais tourner le tableau d’un cran vers la droite : la dernière valeur passe en premier, les autres glissent d’une case. Affiche le résultat sur une ligne.`,
          `Algorithme Rotation
Variables
   n, i, d : entier
   T : tableau[1..n] de entier
Début
${READ}
   d ← T[n]
   Pour i de n à 2 pas -1 Faire
      T[i] ← T[i - 1]
   FinPour
   T[1] ← d
   Pour i de 1 à n Faire
      ÉcrireSansRetour(T[i], " ")
   FinPour
   Écrire("")
Fin`, [L([1, 2, 3, 4]), L([9]), L([5, 6])],
          { gen: (r) => L(r.list(r.int(1, 12), 0, 99)), hints: ['Mets la dernière valeur de côté.', 'Décale vers la droite en partant de la fin.'] }),
        ex('b3-supprimer', 'Supprimer une case', 2,
          `Lis \`n\` (au moins 1), puis \`n\` entiers, puis une position \`k\` (entre 1 et n). Supprime la valeur en position \`k\` en décalant les suivantes, puis affiche les \`n - 1\` valeurs restantes sur une ligne (rien si le tableau est vide).`,
          `Algorithme Supprimer
Variables
   n, i, k : entier
   T : tableau[1..n] de entier
Début
${READ}
   Lire(k)
   Pour i de k à n - 1 Faire
      T[i] ← T[i + 1]
   FinPour
   n ← n - 1
   Pour i de 1 à n Faire
      ÉcrireSansRetour(T[i], " ")
   FinPour
   Écrire("")
Fin`, [L([10, 20, 30, 40]) + '\n2', L([5, 6, 7]) + '\n3', L([8]) + '\n1'],
          { gen: (r) => { const a = r.list(r.int(1, 12), 0, 99); return L(a) + '\n' + r.int(1, a.length); }, hints: ['T[i] ← T[i + 1] pour i de k à n - 1.'] }),
        ex('b3-inserer', 'Insérer dans un tableau trié', 3,
          `Lis \`n\`, puis \`n\` entiers **déjà rangés par ordre croissant**, puis une valeur \`x\`. Insère \`x\` à sa place pour que le tableau reste trié, puis affiche les \`n + 1\` valeurs sur une ligne.

Déclare un tableau assez grand (par exemple \`tableau[1..n + 1]\`).`,
          `Algorithme Inserer
Variables
   n, i, x : entier
   T : tableau[1..n + 1] de entier
Début
${READ}
   Lire(x)
   i ← n
   TantQue i >= 1 ET T[i] > x Faire
      T[i + 1] ← T[i]
      i ← i - 1
   FinTantQue
   T[i + 1] ← x
   Pour i de 1 à n + 1 Faire
      ÉcrireSansRetour(T[i], " ")
   FinPour
   Écrire("")
Fin`, [L([2, 5, 9, 14]) + '\n7', L([2, 5]) + '\n1', L([2, 5]) + '\n99', L([4]) + '\n4'],
          { gen: (r) => L(sorted(r.list(r.int(1, 12), 0, 50))) + '\n' + r.int(-5, 55), hints: ['Pars de la fin : tant que la case est plus grande que x, décale-la d’un cran à droite.', 'Quand tu t’arrêtes, la place de x est juste à droite.'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Variables
   T : tableau[1..4] de entier
   i, temp : entier
Début
   T[1] ← 1
   T[2] ← 2
   T[3] ← 3
   T[4] ← 4
   Pour i de 1 à 4 Faire
      temp ← T[i]
      T[i] ← T[5 - i]
      T[5 - i] ← temp
   FinPour
   Écrire(T)
Fin`, 'Piège : la boucle va jusqu’au bout, donc chaque paire est échangée deux fois. Le tableau revient à son état de départ.'),
        qcm('Pour inverser un tableau de 10 cases, combien d’échanges faut-il ?', ['10', '5', '9', '20'], 1, 'On échange les paires (1,10), (2,9)… jusqu’au milieu : 5 échanges.'),
        qcm('Pour décaler les valeurs d’un cran vers la droite, dans quel sens parcourir le tableau ?', ['Du début vers la fin', 'De la fin vers le début', 'Peu importe'], 1, 'En partant du début, on écraserait chaque valeur avant de l’avoir déplacée.'),
        predict(`Algorithme Q
Variables
   T : tableau[1..5] de entier
   i : entier
Début
   Pour i de 1 à 5 Faire
      T[i] ← i * 10
   FinPour
   Pour i de 2 à 4 Faire
      T[i] ← T[i + 1]
   FinPour
   Écrire(T[2], " ", T[4])
Fin`, 'On supprime la case 2 : 10, 30, 40, 50, 50. T[2] = 30 et T[4] = 50.'),
        vf('La case symétrique de i dans un tableau [1..n] est n - i.', false, 'C’est n + 1 - i : pour i = 1, on obtient bien n.'),
      ],
      evalCode: ex('b3-eval', 'Pairs devant', 3,
        `Lis \`n\` puis \`n\` entiers. Réorganise le tableau pour que **tous les nombres pairs** soient au début, dans leur ordre d’apparition, suivis de tous les nombres impairs dans leur ordre d’apparition. Affiche le résultat sur une ligne.

Tu peux utiliser un second tableau.`,
        `Algorithme PairsDevant
Variables
   n, i, k : entier
   T, R : tableau[1..n] de entier
Début
${READ}
   k ← 0
   Pour i de 1 à n Faire
      Si T[i] mod 2 = 0 Alors
         k ← k + 1
         R[k] ← T[i]
      FinSi
   FinPour
   Pour i de 1 à n Faire
      Si T[i] mod 2 <> 0 Alors
         k ← k + 1
         R[k] ← T[i]
      FinSi
   FinPour
   Pour i de 1 à n Faire
      ÉcrireSansRetour(R[i], " ")
   FinPour
   Écrire("")
Fin`, [L([3, 8, 5, 2, 7, 4]), L([1]), L([2, 4])], { gen: (r) => L(r.list(r.int(1, 14), 0, 50)) }),
    },

    // ───────────────────────── B4 ─────────────────────────
    {
      id: 'b4',
      title: 'Tableaux et logique',
      summary: 'Vérifier un ordre, détecter des doublons, fusionner et compter avec un tableau.',
      lesson: `
## Prouver une propriété

« Le tableau est-il trié ? » « Contient-il deux fois la même valeur ? » Pour répondre, on cherche un **contre-exemple**. Un seul suffit pour répondre non : dès qu’on en trouve un, on peut s’arrêter.

\`\`\`algo norun
trie ← Vrai
i ← 1
TantQue i < n ET trie Faire
   Si T[i] > T[i + 1] Alors
      trie ← Faux
   FinSi
   i ← i + 1
FinTantQue
\`\`\`

Une variable booléenne qu’on fait passer de Vrai à Faux au premier contre-exemple s’appelle un **drapeau**.

## Comparer toutes les paires

Pour détecter un doublon, on compare chaque case à **toutes celles qui la suivent** : deux boucles imbriquées, la seconde commençant à \`i + 1\`. Pour 1000 valeurs, cela fait environ 500 000 comparaisons : c’est le prix d’une méthode simple. Tu apprendras au grade Or à mesurer ce coût.

## Fusionner deux tableaux triés

Deux classes ont chacune leur liste de notes triée. Pour obtenir une liste unique triée, inutile de tout re-trier : on avance dans les deux listes en même temps, en prenant à chaque fois **la plus petite des deux têtes**. Chaque valeur est examinée une seule fois.

## Le tableau de comptage

Pour compter combien d’élèves ont eu chaque note de 0 à 20, on utilise un tableau dont **l’indice est la note** : \`compte[note] ← compte[note] + 1\`. Un tableau peut commencer à l’indice 0 :

\`\`\`algo input=6;12;15;12;8;20;12
Algorithme Comptage
Variables
   compte : tableau[0..20] de entier
   n, i, note : entier
Début
   Pour i de 0 à 20 Faire
      compte[i] ← 0
   FinPour
   Lire(n)
   Pour i de 1 à n Faire
      Lire(note)
      compte[note] ← compte[note] + 1
   FinPour
   Pour i de 0 à 20 Faire
      Si compte[i] > 0 Alors
         Écrire(i, " : ", compte[i])
      FinSi
   FinPour
Fin
\`\`\`

:::histoire Le saviez-vous ?
Le comptage par tableau a servi aux premiers recensements mécaniques : en 1890, Herman Hollerith compte la population des États-Unis avec des cartes perforées et des compteurs. Son entreprise deviendra IBM.
:::
`,
      exercises: [
        ex('b4-trie', 'Trié ou pas ?', 2,
          `Lis \`n\` puis \`n\` entiers. Affiche \`trié\` si les valeurs sont rangées par ordre croissant (deux valeurs égales côte à côte sont acceptées), sinon \`pas trié\`.`,
          `Algorithme EstTrie
Variables
   n, i : entier
   ok : booléen
   T : tableau[1..n] de entier
Début
${READ}
   ok ← Vrai
   i ← 1
   TantQue i < n ET ok Faire
      Si T[i] > T[i + 1] Alors
         ok ← Faux
      FinSi
      i ← i + 1
   FinTantQue
   Si ok Alors
      Écrire("trié")
   Sinon
      Écrire("pas trié")
   FinSi
Fin`, [L([1, 3, 3, 8]), L([1, 4, 2]), L([5]), L([9, 1])],
          { gen: (r) => { const a = r.list(r.int(1, 12), 0, 30); return L(r() < 0.5 ? sorted(a) : a); }, hints: ['Compare chaque case à sa voisine de droite.', 'Un drapeau booléen passe à Faux au premier désordre.'] }),
        ex('b4-doublons', 'Doublons', 2,
          `Lis \`n\` puis \`n\` entiers. Affiche \`oui\` si au moins une valeur apparaît deux fois ou plus, sinon \`non\`.`,
          `Algorithme Doublons
Variables
   n, i, j : entier
   d : booléen
   T : tableau[1..n] de entier
Début
${READ}
   d ← Faux
   Pour i de 1 à n - 1 Faire
      Pour j de i + 1 à n Faire
         Si T[i] = T[j] Alors
            d ← Vrai
         FinSi
      FinPour
   FinPour
   Si d Alors
      Écrire("oui")
   Sinon
      Écrire("non")
   FinSi
Fin`, [L([4, 7, 1, 7]), L([1, 2, 3]), L([5]), L([2, 2])],
          { gen: (r) => L(r.list(r.int(1, 12), 0, 25)), hints: ['Compare chaque case i à toutes les cases j > i.'] }),
        ex('b4-fusion', 'La fusion', 3,
          `Lis \`n\` puis \`n\` entiers triés, puis \`m\` puis \`m\` entiers triés. Affiche, sur une ligne, les \`n + m\` valeurs dans l’ordre croissant, **sans re-trier** : avance dans les deux tableaux en même temps.`,
          `Algorithme Fusion
Variables
   n, m, i, j : entier
   A : tableau[1..n] de entier
   B : tableau[1..m] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(A[i])
   FinPour
   Lire(m)
   Pour j de 1 à m Faire
      Lire(B[j])
   FinPour
   i ← 1
   j ← 1
   TantQue i <= n OU j <= m Faire
      Si j > m OU (i <= n ET A[i] <= B[j]) Alors
         ÉcrireSansRetour(A[i], " ")
         i ← i + 1
      Sinon
         ÉcrireSansRetour(B[j], " ")
         j ← j + 1
      FinSi
   FinTantQue
   Écrire("")
Fin`, [L([1, 4, 9]) + '\n' + L([2, 3, 10, 12]), L([5]) + '\n' + L([1, 2]), L([1, 2]) + '\n' + L([7])],
          { gen: (r) => L(sorted(r.list(r.int(1, 10), 0, 60))) + '\n' + L(sorted(r.list(r.int(1, 10), 0, 60))), hints: ['Deux indices, i pour A et j pour B.', 'À chaque tour, écris la plus petite des deux valeurs A[i] et B[j], et avance dans le bon tableau.', 'Attention quand l’un des deux tableaux est épuisé.'] }),
        ex('b4-histo', 'L’histogramme des notes', 2,
          `Lis \`n\` puis \`n\` notes entières de 0 à 20. Pour chaque note obtenue au moins une fois, de la plus petite à la plus grande, affiche une ligne \`note : nombre\`.`,
          `Algorithme Histogramme
Variables
   C : tableau[0..20] de entier
   n, i, x : entier
Début
   Pour i de 0 à 20 Faire
      C[i] ← 0
   FinPour
   Lire(n)
   Pour i de 1 à n Faire
      Lire(x)
      C[x] ← C[x] + 1
   FinPour
   Pour i de 0 à 20 Faire
      Si C[i] > 0 Alors
         Écrire(i, " : ", C[i])
      FinSi
   FinPour
Fin`, [L([12, 15, 12, 8, 20, 12]), L([0]), L([20, 20])],
          { gen: (r) => L(r.list(r.int(1, 25), 0, 20)), hints: ['Un tableau C[0..20] où C[note] compte les apparitions de la note.', 'Pense à mettre toutes les cases à 0 au départ.'] }),
      ],
      quiz: [
        qcm('Pour savoir si un tableau est trié par ordre croissant, il suffit de vérifier que…', ['T[1] est le plus petit', 'chaque case est inférieure ou égale à la suivante', 'T[n] est le plus grand', 'la somme est positive'], 1, 'Si chaque voisin est dans l’ordre, tout le tableau l’est.'),
        predict(`Algorithme Q
Variables
   C : tableau[0..3] de entier
   i : entier
Début
   Pour i de 0 à 3 Faire
      C[i] ← 0
   FinPour
   C[2] ← C[2] + 1
   C[0] ← C[0] + 1
   C[2] ← C[2] + 1
   Écrire(C)
Fin`, 'Le tableau commence à l’indice 0 : C[0] vaut 1, C[2] vaut 2.'),
        qcm('Combien de comparaisons fait la détection de doublons par deux boucles pour n = 5 ?', ['5', '10', '20', '25'], 1, '4 + 3 + 2 + 1 = 10 paires.'),
        vf('Un tableau peut être déclaré avec des indices de 0 à 20.', true, 'Les bornes sont libres : [0..20], [1..n], [-5..5]…'),
        predict(`Algorithme Q
Variables
   T : tableau[1..5] de entier
   i : entier
   ok : booléen
Début
   T[1] ← 2
   T[2] ← 4
   T[3] ← 3
   T[4] ← 8
   T[5] ← 9
   ok ← Vrai
   Pour i de 1 à 4 Faire
      Si T[i] > T[i + 1] Alors
         ok ← Faux
      FinSi
   FinPour
   Écrire(ok)
Fin`, '4 > 3 : un contre-exemple suffit.'),
      ],
      evalCode: ex('b4-eval', 'Valeurs uniques', 3,
        `Lis \`n\` puis \`n\` entiers compris entre 0 et 100. Affiche, sur une ligne et dans l’ordre de leur **première** apparition, les valeurs sans répétition.`,
        `Algorithme Uniques
Variables
   vu : tableau[0..100] de booléen
   n, i, x : entier
Début
   Pour i de 0 à 100 Faire
      vu[i] ← Faux
   FinPour
   Lire(n)
   Pour i de 1 à n Faire
      Lire(x)
      Si NON vu[x] Alors
         ÉcrireSansRetour(x, " ")
         vu[x] ← Vrai
      FinSi
   FinPour
   Écrire("")
Fin`, [L([4, 7, 4, 1, 7, 9]), L([3]), L([5, 5, 5])], { gen: (r) => L(r.list(r.int(1, 20), 0, 12)) }),
    },
  ],

  exam: {
    intro: 'Trois problèmes sur les tableaux. Le deuxième demande de l’efficacité : une méthode trop lente sera arrêtée.',
    problems: [
      ex('bronze-x1', 'La plus longue montée', 3,
        `Un randonneur note l’altitude chaque heure. Une **montée** est une suite de relevés consécutifs **strictement croissants**. Lis \`n\` (au moins 1) puis \`n\` altitudes entières, et affiche la longueur de la plus longue montée (au moins 1).

Pour 5, 7, 8, 3, 4, 9, 12, 2, la plus longue montée est 3, 4, 9, 12 : l’algorithme affiche \`4\`.`,
        `Algorithme Montee
Variables
   n, i, cur, best : entier
   T : tableau[1..n] de entier
Début
${READ}
   cur ← 1
   best ← 1
   Pour i de 2 à n Faire
      Si T[i] > T[i - 1] Alors
         cur ← cur + 1
      Sinon
         cur ← 1
      FinSi
      Si cur > best Alors
         best ← cur
      FinSi
   FinPour
   Écrire(best)
Fin`, [L([5, 7, 8, 3, 4, 9, 12, 2]), L([4]), L([3, 3, 3]), L([1, 2, 3, 4, 5])],
        { gen: (r) => L(r.list(r.int(1, 60), 0, 20)), random: 4 }),
      ex('bronze-x2', 'Le meilleur sous-tableau', 4,
        `Une commerçante note son bénéfice quotidien (positif ou négatif). Elle cherche la **période de jours consécutifs** (au moins un jour) dont la somme des bénéfices est la plus grande. Lis \`n\` (au plus 400) puis \`n\` entiers et affiche cette somme maximale.

Pour -2, 5, -1, 4, -6, 3, la meilleure période est 5, -1, 4 : l’algorithme affiche \`8\`.

Une méthode qui recalcule toutes les sommes de toutes les périodes sera trop lente.`,
        `Algorithme MeilleurePeriode
Variables
   n, i, cur, best : entier
   T : tableau[1..n] de entier
Début
${READ}
   cur ← T[1]
   best ← T[1]
   Pour i de 2 à n Faire
      cur ← Max(T[i], cur + T[i])
      Si cur > best Alors
         best ← cur
      FinSi
   FinPour
   Écrire(best)
Fin`, [L([-2, 5, -1, 4, -6, 3]), L([-7]), L([-3, -1, -2]), L([2, 3, 4])],
        { gen: (r) => L(r.list(r.int(300, 400), -50, 50)), random: 3,
          explain: 'La solution du correcteur est l’algorithme de Kadane (1984) : la meilleure période qui finit au jour i est soit le jour i seul, soit la meilleure période finissant la veille prolongée du jour i. Un seul parcours suffit. Une solution en deux boucles (pour chaque début, on prolonge la fin en mettant à jour une somme) est aussi acceptée ; trois boucles ne le sont pas.' }),
      ex('bronze-x3', 'Le dépouillement', 4,
        `Lors d’une élection, il y a \`k\` candidats numérotés de 1 à k. Lis \`k\`, puis le nombre de bulletins \`n\`, puis les \`n\` bulletins (un numéro chacun). Un bulletin hors de 1..k est **nul**. Affiche :

- une ligne \`Candidat i : v\` pour chaque candidat, dans l’ordre ;
- la ligne \`Nuls : x\` ;
- si un candidat a **plus de la moitié** des bulletins valides (strictement) : \`Elu au premier tour : i\` ;
- sinon \`Second tour : a et b\` avec les deux candidats ayant le plus de voix (a avant b ; en cas d’égalité, le plus petit numéro passe devant).

On suppose qu’il y a au moins un bulletin valide.`,
        `Algorithme Depouillement
Variables
   k, n, i, b, nuls, valides, a, s : entier
   V : tableau[1..k] de entier
Début
   Lire(k)
   Pour i de 1 à k Faire
      V[i] ← 0
   FinPour
   Lire(n)
   nuls ← 0
   Pour i de 1 à n Faire
      Lire(b)
      Si b >= 1 ET b <= k Alors
         V[b] ← V[b] + 1
      Sinon
         nuls ← nuls + 1
      FinSi
   FinPour
   Pour i de 1 à k Faire
      Écrire("Candidat ", i, " : ", V[i])
   FinPour
   Écrire("Nuls : ", nuls)
   valides ← n - nuls
   a ← 1
   Pour i de 2 à k Faire
      Si V[i] > V[a] Alors
         a ← i
      FinSi
   FinPour
   Si 2 * V[a] > valides Alors
      Écrire("Elu au premier tour : ", a)
   Sinon
      s ← 0
      Pour i de 1 à k Faire
         Si i <> a ET (s = 0 OU V[i] > V[s]) Alors
            s ← i
         FinSi
      FinPour
      Écrire("Second tour : ", a, " et ", s)
   FinSi
Fin`, ['3\n7\n1\n2\n1\n1\n3\n1\n0', '4\n8\n2\n3\n3\n2\n4\n1\n9\n2', '2\n4\n1\n2\n1\n2', '3\n5\n3\n3\n2\n1\n2'],
        { gen: (r) => { const k = r.int(2, 6); const n = r.int(4, 60); const b = Array.from({ length: n }, () => (r() < 0.08 ? r.pick([0, k + 1, 99]) : r.int(1, k))); if (b.every((x) => x < 1 || x > k)) b[0] = 1; return `${k}\n${n}\n${b.join('\n')}`; }, random: 4 }),
    ],
  },
};
