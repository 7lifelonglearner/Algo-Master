import { ex, qcm, predict, vf } from '../helpers.js';

const L = (arr) => `${arr.length}\n${arr.join('\n')}`;
const sorted = (a) => [...a].sort((x, y) => x - y);
const distinctSorted = (r, n, lo, hi) => { const s = new Set(); while (s.size < n) s.add(r.int(lo, hi)); return sorted([...s]); };
const READ = `   Lire(n)
   Pour i de 1 à n Faire
      Lire(T[i])
   FinPour`;
const PRINT = `   Pour i de 1 à n Faire
      ÉcrireSansRetour(T[i], " ")
   FinPour
   Écrire("")`;

export default {
  id: 'or',
  name: 'Or',
  mineral: 'Lingots d’or',
  motto: 'Un algorithme juste ne suffit pas : il doit être rapide. Tu apprends à mesurer l’efficacité, à trier et à chercher comme les moteurs de recherche.',
  inspiration: 'tris',
  levels: [
    // ───────────────────────── O1 ─────────────────────────
    {
      id: 'o1',
      title: 'Mesurer l’efficacité',
      summary: 'Compter les opérations, la notation O, et pourquoi la méthode compte plus que la machine.',
      lesson: `
## Deux algorithmes justes, deux vitesses

Pour calculer 1 + 2 + … + n, on peut faire une boucle de n tours… ou utiliser la formule de Gauss \`n × (n + 1) / 2\`, qui demande trois opérations quel que soit n. Pour n = 1 milliard, la boucle prend des secondes ; la formule, un instant.

On mesure l’efficacité d’un algorithme en comptant **combien d’opérations il fait en fonction de la taille n des données**. C’est sa **complexité**.

## La notation O

On ne garde que l’ordre de grandeur :

| Complexité | Nom | Exemple | n = 1 000 | n = 1 000 000 |
|---|---|---|---|---|
| O(1) | constante | formule de Gauss | 1 | 1 |
| O(log n) | logarithmique | recherche dichotomique | 10 | 20 |
| O(n) | linéaire | parcours d’un tableau | 1 000 | 1 000 000 |
| O(n log n) | quasi linéaire | tri fusion | 10 000 | 20 000 000 |
| O(n²) | quadratique | deux boucles imbriquées | 1 000 000 | 1 000 000 000 000 |

Un ordinateur fait environ un milliard d’opérations simples par seconde. Un algorithme en O(n²) sur un million de données prendrait donc **un quart d’heure** ; en O(n log n), **deux centièmes de seconde**.

:::retenir Lire la complexité dans le code
- Une boucle de 1 à n : O(n).
- Deux boucles imbriquées de 1 à n : O(n²).
- Une boucle qui divise n par 2 à chaque tour : O(log n).
- Des instructions sans boucle : O(1).
:::

## Calculer d’avance

Une technique clé : **précalculer** une fois ce qui servira souvent. Si on doit répondre à mille questions « quelle est la somme des cases de a à b ? », on calcule d’abord le tableau des **sommes cumulées** \`S[i] = T[1] + … + T[i]\`. Ensuite chaque réponse vaut \`S[b] − S[a − 1]\` : une seule soustraction au lieu d’une boucle.

\`\`\`algo
Algorithme SommesCumulees
Constantes
   N = 8
Variables
   T : tableau[1..N] de entier
   S : tableau[0..N] de entier
   i : entier
Début
   Pour i de 1 à N Faire
      T[i] ← i * i
   FinPour
   S[0] ← 0
   Pour i de 1 à N Faire
      S[i] ← S[i - 1] + T[i]
   FinPour
   Écrire("Somme des cases 3 à 6 : ", S[6] - S[2])
Fin
\`\`\`

:::attention Dans ce grade, la lenteur est une erreur
Les exercices utilisent de grandes données et limitent le nombre d’étapes. Un algorithme juste mais trop lent sera arrêté avec le message « méthode trop lente ». C’est voulu : cherche la méthode efficace.
:::
`,
      exercises: [
        ex('o1-gauss', 'La somme éclair', 1,
          `Lis un entier \`n\` (jusqu’à 10 000 000) et affiche 1 + 2 + … + n. Une boucle sera trop lente pour les grandes valeurs.`,
          `Algorithme Gauss
Variables
   n : entier
Début
   Lire(n)
   Écrire(n * (n + 1) div 2)
Fin`, ['100', '1', '10000000'], { gen: (r) => `${r.int(1, 10000000)}`, limit: 200_000, hints: ['La formule de Gauss : n × (n + 1) / 2.', 'Utilise div pour rester en entier.'] }),
        ex('o1-diviseurs', 'Les diviseurs, vite', 3,
          `Lis un entier \`n\` (jusqu’à 10¹⁰) et affiche son nombre de diviseurs. Tester tous les nombres de 1 à n sera beaucoup trop lent.`,
          `Algorithme NbDiviseurs
Variables
   n, d, c : entier
Début
   Lire(n)
   c ← 0
   d ← 1
   TantQue d * d <= n Faire
      Si n mod d = 0 Alors
         Si d * d = n Alors
            c ← c + 1
         Sinon
            c ← c + 2
         FinSi
      FinSi
      d ← d + 1
   FinTantQue
   Écrire(c)
Fin`, ['12', '1', '36', '9999999967', '7207200'], { gen: (r) => `${r.pick([r.int(1, 10 ** 10), r.int(1, 100000) ** 2])}`, limit: 800_000, hints: ['Les diviseurs vont par paires : si d divise n, n / d aussi.', 'Il suffit de tester d tant que d × d ≤ n, en comptant 2 par paire (1 si d × d = n).'] }),
        ex('o1-manquant', 'Le nombre manquant', 2,
          `Les nombres de 1 à \`n\` sont écrits sur des cartes, mais une carte a disparu. Lis \`n\` (jusqu’à 100 000) puis les \`n − 1\` cartes restantes (dans le désordre) et affiche le nombre manquant.`,
          `Algorithme Manquant
Variables
   n, i, x, s : entier
Début
   Lire(n)
   s ← 0
   Pour i de 1 à n - 1 Faire
      Lire(x)
      s ← s + x
   FinPour
   Écrire(n * (n + 1) div 2 - s)
Fin`, ['5\n3\n1\n5\n2', '2\n2', '3\n1\n2'],
          { gen: (r) => { const n = r.int(2, 100000); const miss = r.int(1, n); const a = []; for (let k = 1; k <= n; k++) if (k !== miss) a.push(k); r.shuffle(a); return `${n}\n${a.join('\n')}`; }, random: 2, limit: 1_000_000, hints: ['Tu connais la somme de 1 à n.', 'La différence avec la somme des cartes lues donne le nombre manquant.'] }),
        ex('o1-requetes', 'Mille questions', 3,
          `Lis \`n\` puis \`n\` entiers, puis un nombre de questions \`q\`. Chaque question est formée de deux entiers \`a\` et \`b\` (1 ≤ a ≤ b ≤ n) : affiche la somme des cases de a à b, une réponse par ligne. Avec n et q jusqu’à 3 000, recalculer chaque somme avec une boucle sera trop lent.`,
          `Algorithme Requetes
Variables
   n, i, q, a, b : entier
   S : tableau[0..n] de entier
Début
   Lire(n)
   S[0] ← 0
   Pour i de 1 à n Faire
      Lire(a)
      S[i] ← S[i - 1] + a
   FinPour
   Lire(q)
   Pour i de 1 à q Faire
      Lire(a)
      Lire(b)
      Écrire(S[b] - S[a - 1])
   FinPour
Fin`, [`${L([3, 1, 4, 1, 5])}\n3\n1 3\n2 5\n4 4`, `${L([7])}\n1\n1 1`],
          { gen: (r) => { const n = r.int(2500, 3000); const T = r.list(n, -100, 100); const q = r.int(2500, 3000); const qs = []; for (let k = 0; k < q; k++) { const a = r.int(1, n); qs.push(`${a} ${r.int(a, n)}`); } return `${L(T)}\n${q}\n${qs.join('\n')}`; }, random: 2, limit: 1_500_000, hints: ['Calcule d’abord les sommes cumulées S[i] = T[1] + … + T[i].', 'La somme de a à b vaut alors S[b] − S[a − 1].'] }),
      ],
      quiz: [
        qcm('Quelle est la complexité d’un algorithme formé de deux boucles imbriquées allant chacune de 1 à n ?', ['O(n)', 'O(2n)', 'O(n²)', 'O(log n)'], 2, 'Pour chacun des n tours extérieurs, n tours intérieurs : n × n.'),
        qcm('Combien d’étapes environ pour diviser 1 000 000 par 2 jusqu’à arriver à 1 ?', ['20', '1 000', '500 000', '1 000 000'], 0, '2²⁰ ≈ 1 000 000 : c’est la force du logarithme.'),
        predict(`Algorithme Q
Variables
   n, c : entier
Début
   n ← 64
   c ← 0
   TantQue n > 1 Faire
      n ← n div 2
      c ← c + 1
   FinTantQue
   Écrire(c)
Fin`, '64 = 2⁶ : six divisions.'),
        qcm('Un algorithme en O(n²) traite 1 000 données en 1 seconde. Combien de temps pour 10 000 données ?', ['10 secondes', '100 secondes', '20 secondes', '1 000 secondes'], 1, 'n est multiplié par 10, donc n² par 100.'),
        vf('Avec un ordinateur 10 fois plus rapide, un mauvais algorithme rattrape toujours un bon.', false, 'Le gain d’une meilleure méthode grandit avec n ; celui de la machine reste un facteur fixe.'),
      ],
      evalCode: ex('o1-eval', 'Les paires qui s’annulent', 3,
        `Lis \`n\` (jusqu’à 5 000) puis \`n\` entiers compris entre −1000 et 1000. Affiche le nombre de paires de positions \`i < j\` telles que T[i] + T[j] = 0. Comparer toutes les paires sera trop lent.`,
        `Algorithme Annulent
Variables
   C : tableau[-1000..1000] de entier
   n, i, x, total : entier
Début
   Pour i de -1000 à 1000 Faire
      C[i] ← 0
   FinPour
   Lire(n)
   total ← 0
   Pour i de 1 à n Faire
      Lire(x)
      total ← total + C[-x]
      C[x] ← C[x] + 1
   FinPour
   Écrire(total)
Fin`, [L([3, -3, 0, 5, 0, -3]), L([1]), L([2, -2, 2])], { gen: (r) => L(r.list(r.int(4000, 5000), -40, 40)), random: 2, limit: 1_000_000 }),
    },

    // ───────────────────────── O2 ─────────────────────────
    {
      id: 'o2',
      title: 'Les tris simples',
      summary: 'Tri par sélection, tri à bulles et tri par insertion.',
      lesson: `
## Pourquoi trier ?

Un annuaire trié permet de trouver un nom en quelques secondes ; un annuaire en désordre obligerait à tout lire. Trier est l’une des opérations les plus fréquentes en informatique : classements, recherche rapide, détection de doublons…

## Le tri par sélection

On cherche le plus petit élément et on le met en première position ; puis le plus petit du reste en deuxième position, etc.

\`\`\`algo
Algorithme TriSelection
Constantes
   N = 7
Variables
   T : tableau[1..N] de entier
   i, j, m, temp : entier
Début
   T[1] ← 29
   T[2] ← 10
   T[3] ← 14
   T[4] ← 37
   T[5] ← 13
   T[6] ← 5
   T[7] ← 22
   Pour i de 1 à N - 1 Faire
      m ← i
      Pour j de i + 1 à N Faire
         Si T[j] < T[m] Alors
            m ← j
         FinSi
      FinPour
      temp ← T[i]
      T[i] ← T[m]
      T[m] ← temp
   FinPour
   Écrire(T)
Fin
\`\`\`

## Le tri à bulles

On parcourt le tableau en échangeant deux voisins mal rangés. Après le premier passage, le plus grand élément est arrivé au bout, comme une bulle qui remonte. On recommence sur le reste. Si un passage ne fait **aucun échange**, le tableau est trié et on peut s’arrêter.

## Le tri par insertion

C’est la méthode du joueur de cartes : on prend les éléments un par un et on insère chacun **à sa place** parmi ceux déjà triés, en décalant les plus grands vers la droite. Tu as déjà fait l’opération d’insertion au grade Bronze.

\`\`\`algo norun
Pour i de 2 à n Faire
   x ← T[i]
   j ← i - 1
   TantQue j >= 1 ET T[j] > x Faire
      T[j + 1] ← T[j]
      j ← j - 1
   FinTantQue
   T[j + 1] ← x
FinPour
\`\`\`

## Comparaison

| Tri | Complexité | Qualité |
|---|---|---|
| Sélection | O(n²) toujours | peu d’échanges |
| Bulles | O(n²), O(n) si déjà trié | simple, mais lent |
| Insertion | O(n²), O(n) si presque trié | excellent sur de petites données |

Ces trois tris sont parfaits jusqu’à quelques milliers d’éléments. Au-delà, il faut les tris efficaces du niveau 4.

:::astuce Regarde-les travailler
La vitrine de ce grade montre une course entre plusieurs tris. Et dans l’atelier, lance un tri en pas à pas avec l’onglet Variables ouvert : tu verras les valeurs se déplacer case par case.
:::
`,
      exercises: [
        ex('o2-selection', 'Tri par sélection', 2,
          `Lis \`n\` puis \`n\` entiers. Trie-les par ordre croissant avec le **tri par sélection** et affiche-les sur une ligne.`,
          `Algorithme Selection
Variables
   n, i, j, m, temp : entier
   T : tableau[1..n] de entier
Début
${READ}
   Pour i de 1 à n - 1 Faire
      m ← i
      Pour j de i + 1 à n Faire
         Si T[j] < T[m] Alors
            m ← j
         FinSi
      FinPour
      temp ← T[i]
      T[i] ← T[m]
      T[m] ← temp
   FinPour
${PRINT}
Fin`, [L([29, 10, 14, 37, 13]), L([1]), L([3, 3, 1])], { gen: (r) => L(r.list(r.int(1, 30), -99, 99)), tags: ['tri'], hints: ['Pour chaque position i, cherche la position m du minimum entre i et n.', 'Puis échange T[i] et T[m].'] }),
        ex('o2-bulles', 'Bulles et échanges', 2,
          `Lis \`n\` puis \`n\` entiers. Trie-les par ordre croissant avec le **tri à bulles** (on n’échange que deux voisins mal rangés). Affiche le tableau trié puis le nombre d’échanges effectués :

\`\`\`text
1 2 3 4
Echanges : 3
\`\`\``,
          `Algorithme Bulles
Variables
   n, i, j, temp, e : entier
   T : tableau[1..n] de entier
Début
${READ}
   e ← 0
   Pour i de n à 2 pas -1 Faire
      Pour j de 1 à i - 1 Faire
         Si T[j] > T[j + 1] Alors
            temp ← T[j]
            T[j] ← T[j + 1]
            T[j + 1] ← temp
            e ← e + 1
         FinSi
      FinPour
   FinPour
${PRINT}
   Écrire("Echanges : ", e)
Fin`, [L([3, 1, 2, 4]), L([4, 3, 2, 1]), L([1, 2, 3]), L([5])], { gen: (r) => L(r.list(r.int(1, 25), 0, 50)), tags: ['tri'], hints: ['Compte un échange chaque fois que tu inverses deux voisins.', 'Le nombre d’échanges ne dépend pas de la façon exacte d’organiser les passages, tant qu’on n’échange que des voisins mal rangés.'] }),
        ex('o2-insertion', 'Insertion décroissante', 2,
          `Lis \`n\` puis \`n\` entiers et trie-les par ordre **décroissant** avec le **tri par insertion**. Affiche-les sur une ligne.`,
          `Algorithme InsertionDec
Variables
   n, i, j, x : entier
   T : tableau[1..n] de entier
Début
${READ}
   Pour i de 2 à n Faire
      x ← T[i]
      j ← i - 1
      TantQue j >= 1 ET T[j] < x Faire
         T[j + 1] ← T[j]
         j ← j - 1
      FinTantQue
      T[j + 1] ← x
   FinPour
${PRINT}
Fin`, [L([3, 9, 1, 7]), L([2]), L([5, 5, 6])], { gen: (r) => L(r.list(r.int(1, 30), -50, 50)), tags: ['tri'], hints: ['Comme le tri par insertion croissant, mais on décale tant que T[j] < x.'] }),
        ex('o2-noms', 'L’ordre alphabétique', 2,
          `Lis \`n\` puis \`n\` prénoms (commençant tous par une majuscule, sans accents), un par ligne. Affiche-les par ordre alphabétique, un par ligne.`,
          `Algorithme Alphabetique
Variables
   n, i, j : entier
   x : chaîne
   T : tableau[1..n] de chaîne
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
      Écrire(T[i])
   FinPour
Fin`, [L(['Moussa', 'Awa', 'Fatou', 'Cheikh']), L(['Ibrahima']), L(['Binta', 'Bineta', 'Abdou'])],
          { gen: (r) => L(Array.from({ length: r.int(1, 12) }, () => { const w = r.word(3, 8); return w[0].toUpperCase() + w.slice(1); })), tags: ['tri'], hints: ['Les chaînes se comparent avec < et > comme les nombres.', 'N’importe quel tri convient, il suffit de changer le type du tableau.'] }),
      ],
      quiz: [
        qcm('Après le premier passage complet du tri à bulles (croissant), où se trouve le plus grand élément ?', ['En première position', 'Au milieu', 'En dernière position', 'N’importe où'], 2, 'Il est poussé de voisin en voisin jusqu’au bout.'),
        predict(`Algorithme Q
Variables
   T : tableau[1..4] de entier
   i, m : entier
Début
   T[1] ← 8
   T[2] ← 3
   T[3] ← 6
   T[4] ← 1
   m ← 1
   Pour i de 2 à 4 Faire
      Si T[i] < T[m] Alors
         m ← i
      FinSi
   FinPour
   Écrire(m)
Fin`, 'C’est la première étape du tri par sélection : la position du minimum est 4.'),
        qcm('Quel tri est le plus rapide sur un tableau **déjà presque trié** ?', ['Sélection', 'Insertion', 'Ils se valent'], 1, 'L’insertion ne décale presque rien : elle devient presque linéaire.'),
        qcm('Combien de comparaisons fait le tri par sélection sur 5 éléments ?', ['5', '10', '20', '25'], 1, '4 + 3 + 2 + 1 = 10.'),
        vf('Ces trois tris simples ont une complexité O(n²) dans le pire des cas.', true, 'Ils comparent globalement chaque élément à presque tous les autres.'),
      ],
      evalCode: ex('o2-eval', 'Les trois premiers', 2,
        `Lis \`n\` (au moins 3) puis \`n\` scores entiers. Affiche les trois meilleurs scores, du plus grand au plus petit, sur une ligne (en cas d’égalité, une même valeur peut apparaître plusieurs fois).`,
        `Algorithme Podium
Variables
   n, i, j, m, temp : entier
   T : tableau[1..n] de entier
Début
${READ}
   Pour i de 1 à 3 Faire
      m ← i
      Pour j de i + 1 à n Faire
         Si T[j] > T[m] Alors
            m ← j
         FinSi
      FinPour
      temp ← T[i]
      T[i] ← T[m]
      T[m] ← temp
   FinPour
   Écrire(T[1], " ", T[2], " ", T[3])
Fin`, [L([12, 45, 7, 45, 30]), L([1, 2, 3]), L([9, 9, 9, 1])], { gen: (r) => L(r.list(r.int(3, 30), 0, 100)), tags: ['tri'] }),
    },

    // ───────────────────────── O3 ─────────────────────────
    {
      id: 'o3',
      title: 'La recherche dichotomique',
      summary: 'Couper l’espace de recherche en deux à chaque étape : O(log n).',
      lesson: `
## Le jeu du nombre secret

« Je pense à un nombre entre 1 et 100. » La meilleure stratégie : proposer 50. « Plus grand. » Alors 75. « Plus petit. » Alors 62… À chaque question, on **élimine la moitié** des possibilités. En 7 questions au plus, on trouve n’importe quel nombre entre 1 et 100 ; en 30 questions, n’importe quel nombre entre 1 et un milliard.

C’est la **recherche dichotomique** (du grec « couper en deux »). Elle ne fonctionne que sur un tableau **trié**.

\`\`\`algo input=37
Algorithme Dichotomie
Constantes
   N = 15
Variables
   T : tableau[1..N] de entier
   i, x, g, d, m : entier
   trouve : booléen
Début
   Pour i de 1 à N Faire
      T[i] ← 3 * i + 1
   FinPour
   Lire(x)
   g ← 1
   d ← N
   trouve ← Faux
   TantQue g <= d ET NON trouve Faire
      m ← (g + d) div 2
      Si T[m] = x Alors
         trouve ← Vrai
      SinonSi T[m] < x Alors
         g ← m + 1
      Sinon
         d ← m - 1
      FinSi
   FinTantQue
   Si trouve Alors
      Écrire(x, " est en position ", m)
   Sinon
      Écrire(x, " est absent")
   FinSi
Fin
\`\`\`

- \`g\` et \`d\` délimitent la zone où x peut encore se trouver.
- \`m\` est le milieu de la zone. Selon \`T[m]\`, on garde la moitié gauche ou la moitié droite.
- Si la zone devient vide (\`g > d\`), x est absent.

:::retenir Combien d’étapes ?
Pour n éléments, au plus environ log₂(n) étapes : 10 pour mille, 20 pour un million, 30 pour un milliard. Comparée à la recherche séquentielle (jusqu’à n étapes), c’est un gain gigantesque.
:::

## Chercher une frontière

La dichotomie sert à bien plus qu’à chercher une valeur : elle trouve n’importe quelle **frontière** entre « non » et « oui ». Par exemple, la racine carrée entière de n est le plus grand k tel que k² ≤ n. Pour les k petits la réponse à « k² ≤ n ? » est oui, puis elle devient non : on cherche la frontière par dichotomie.

:::attention Les pièges classiques
- Oublier le \`+ 1\` ou le \`− 1\` en déplaçant g ou d : la zone ne rétrécit plus, boucle infinie.
- Utiliser \`/\` au lieu de \`div\` : le milieu n’est plus un indice entier.
- L’appliquer à un tableau non trié : le résultat est faux.
:::
`,
      exercises: [
        ex('o3-dicho', 'Recherches en série', 3,
          `Lis \`n\` (jusqu’à 5 000) puis \`n\` entiers **distincts triés** par ordre croissant. Lis ensuite \`q\` (jusqu’à 2 000) puis \`q\` valeurs à chercher. Pour chacune, affiche sa position ou \`absent\`. Une recherche séquentielle sera trop lente.`,
          `Algorithme Recherches
Variables
   n, i, q, x, g, d, m, p : entier
   T : tableau[1..n] de entier
Début
${READ}
   Lire(q)
   Pour i de 1 à q Faire
      Lire(x)
      g ← 1
      d ← n
      p ← 0
      TantQue g <= d ET p = 0 Faire
         m ← (g + d) div 2
         Si T[m] = x Alors
            p ← m
         SinonSi T[m] < x Alors
            g ← m + 1
         Sinon
            d ← m - 1
         FinSi
      FinTantQue
      Si p > 0 Alors
         Écrire(p)
      Sinon
         Écrire("absent")
      FinSi
   FinPour
Fin`, [`${L([2, 5, 8, 12, 16, 23])}\n3\n12\n7\n2`, `${L([10])}\n2\n10\n11`],
          { gen: (r) => { const n = r.int(4000, 5000); const T = distinctSorted(r, n, 1, 10 * n); const q = r.int(1500, 2000); const qs = Array.from({ length: q }, () => (r() < 0.6 ? r.pick(T) : r.int(1, 10 * n))); return `${L(T)}\n${q}\n${qs.join('\n')}`; }, random: 2, limit: 1_200_000, hints: ['Pour chaque valeur cherchée, une dichotomie entre g = 1 et d = n.'] }),
        ex('o3-premiere', 'La première occurrence', 3,
          `Lis \`n\` puis \`n\` entiers **triés** (avec des répétitions possibles), puis une valeur \`x\`. Affiche la position de la **première** occurrence de \`x\`, ou \`-1\` si elle est absente. Ta méthode doit être en O(log n) : quand tu trouves x, ne t’arrête pas, continue à chercher à gauche.`,
          `Algorithme Premiere
Variables
   n, i, x, g, d, m, p : entier
   T : tableau[1..n] de entier
Début
${READ}
   Lire(x)
   g ← 1
   d ← n
   p ← -1
   TantQue g <= d Faire
      m ← (g + d) div 2
      Si T[m] >= x Alors
         Si T[m] = x Alors
            p ← m
         FinSi
         d ← m - 1
      Sinon
         g ← m + 1
      FinSi
   FinTantQue
   Écrire(p)
Fin`, [`${L([1, 3, 3, 3, 7, 9])}\n3`, `${L([1, 3, 3])}\n2`, `${L([4, 4, 4])}\n4`, `${L([5])}\n9`],
          { gen: (r) => { const T = sorted(r.list(r.int(1, 40), 0, 12)); return `${L(T)}\n${r.int(0, 12)}`; }, hints: ['Quand T[m] = x, note la position puis continue à gauche : d ← m − 1.'] }),
        ex('o3-racine', 'Racine carrée entière', 3,
          `Lis un entier \`n\` (entre 0 et 10¹⁵) et affiche le plus grand entier \`k\` tel que k² ≤ n, en le cherchant **par dichotomie** (sans la fonction Racine).`,
          `Algorithme RacineEntiere
Variables
   n, g, d, m, k : entier
Début
   Lire(n)
   g ← 0
   d ← 100000000
   k ← 0
   TantQue g <= d Faire
      m ← (g + d) div 2
      Si m * m <= n Alors
         k ← m
         g ← m + 1
      Sinon
         d ← m - 1
      FinSi
   FinTantQue
   Écrire(k)
Fin`, ['17', '0', '1', '1000000000000000', '999999999999999'], { gen: (r) => `${r.int(0, 10 ** r.int(1, 15))}`, limit: 20_000, hints: ['La réponse est entre 0 et 10⁸ (car (10⁸)² = 10¹⁶).', 'Si m × m ≤ n, m est un candidat : garde-le et cherche plus grand.'] }),
      ],
      quiz: [
        qcm('Combien d’étapes au plus faut-il à une recherche dichotomique dans un tableau de 1 000 000 d’éléments ?', ['20', '1 000', '500 000', '1 000 000'], 0, '2²⁰ ≈ un million.'),
        qcm('Quelle condition est indispensable pour une recherche dichotomique ?', ['Le tableau doit être trié', 'Le tableau doit être petit', 'Les valeurs doivent être positives', 'Aucune'], 0, 'C’est l’ordre qui permet d’éliminer une moitié.'),
        predict(`Algorithme Q
Variables
   g, d, m, c : entier
Début
   g ← 1
   d ← 100
   c ← 0
   TantQue g < d Faire
      m ← (g + d) div 2
      Si m < 73 Alors
         g ← m + 1
      Sinon
         d ← m
      FinSi
      c ← c + 1
   FinTantQue
   Écrire(g, " ", c)
Fin`, 'On encadre 73 en divisant la zone par deux à chaque tour : sept étapes suffisent.'),
        qcm('Que se passe-t-il si on écrit `g ← m` au lieu de `g ← m + 1` ?', ['Rien', 'La recherche peut tourner à l’infini', 'Elle devient plus rapide', 'Elle trouve toujours'], 1, 'Quand g = d − 1, m = g et la zone ne rétrécit plus.'),
        vf('La recherche dichotomique fonctionne aussi sur un tableau trié par ordre décroissant, à condition d’inverser les comparaisons.', true, 'Ce qui compte, c’est un ordre connu.'),
      ],
      evalCode: ex('o3-eval', 'Compter dans un intervalle', 3,
        `Lis \`n\` puis \`n\` entiers **triés**, puis deux entiers \`a ≤ b\`. Affiche le nombre de valeurs comprises entre a et b inclus. Utilise deux recherches dichotomiques (n jusqu’à 50 000).`,
        `Algorithme Intervalle
Variables
   n, i, a, b, g, d, m, p1, p2 : entier
   T : tableau[1..n] de entier
Début
${READ}
   Lire(a)
   Lire(b)
   g ← 1
   d ← n
   p1 ← n + 1
   TantQue g <= d Faire
      m ← (g + d) div 2
      Si T[m] >= a Alors
         p1 ← m
         d ← m - 1
      Sinon
         g ← m + 1
      FinSi
   FinTantQue
   g ← 1
   d ← n
   p2 ← 0
   TantQue g <= d Faire
      m ← (g + d) div 2
      Si T[m] <= b Alors
         p2 ← m
         g ← m + 1
      Sinon
         d ← m - 1
      FinSi
   FinTantQue
   Écrire(Max(0, p2 - p1 + 1))
Fin`, [`${L([1, 3, 3, 5, 8, 13])}\n3\n8`, `${L([1, 2])}\n5\n9`, `${L([4])}\n4\n4`],
        { gen: (r) => { const T = sorted(r.list(r.int(10, 40), 0, 50)); const a = r.int(-5, 50); return `${L(T)}\n${a}\n${a + r.int(0, 30)}`; } }),
    },

    // ───────────────────────── O4 ─────────────────────────
    {
      id: 'o4',
      title: 'Les tris efficaces',
      summary: 'Tri fusion, tri rapide et tri par comptage : passer de O(n²) à O(n log n), voire O(n).',
      lesson: `
## Diviser pour régner

Le **tri fusion** applique la récursivité : pour trier un tableau, on le coupe en deux moitiés, on trie chaque moitié (récursivement), puis on **fusionne** les deux moitiés triées, comme au grade Bronze.

\`\`\`algo
Algorithme TriFusion

Procédure Fusionner(T : tableau de entier, g, m, d : entier)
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

Procédure Trier(T : tableau de entier, g, d : entier)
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
   T : tableau[1..8] de entier
   i : entier
Début
   Pour i de 1 à 8 Faire
      T[i] ← Aléa(1, 99)
   FinPour
   Écrire("Avant : ", T)
   Trier(T, 1, 8)
   Écrire("Après : ", T)
Fin
\`\`\`

Le tableau est coupé en deux environ log₂(n) fois, et chaque « étage » de fusions coûte n opérations : au total **O(n log n)**. Pour un million d’éléments, c’est 20 millions d’opérations au lieu d’un billion.

## Le tri rapide

Le **tri rapide** (quicksort, inventé par Tony Hoare en 1959) choisit un **pivot**, range à gauche les éléments plus petits et à droite les plus grands, puis trie récursivement les deux côtés. En moyenne il est en O(n log n) et très rapide en pratique ; mais avec un mauvais pivot, il peut tomber en O(n²).

## Le tri par comptage : quand on connaît les valeurs

Si les valeurs sont des entiers dans un petit intervalle (des notes de 0 à 20, des âges de 0 à 120), on peut faire **encore mieux** : compter combien de fois chaque valeur apparaît (comme l’histogramme du grade Bronze), puis réécrire les valeurs dans l’ordre. Complexité O(n + k), où k est la taille de l’intervalle. Aucune comparaison n’est nécessaire !

:::retenir Choisir son tri
- Peu de données : un tri simple (insertion) suffit.
- Beaucoup de données quelconques : tri fusion ou tri rapide, O(n log n).
- Beaucoup d’entiers dans un petit intervalle : tri par comptage, O(n + k).
:::

:::histoire Le saviez-vous ?
On a démontré qu’**aucun** tri basé sur des comparaisons ne peut faire mieux que O(n log n) dans le pire des cas. Le tri par comptage échappe à cette limite… parce qu’il ne compare jamais.
:::
`,
      exercises: [
        ex('o4-fusion', 'Le grand tri', 3,
          `Lis \`n\` (jusqu’à 6 000) puis \`n\` entiers quelconques, et affiche-les triés par ordre croissant sur une ligne. Un tri en O(n²) sera trop lent : utilise le tri fusion (ou le tri rapide).`,
          `Algorithme GrandTri

Procédure Fusionner(T : tableau de entier, g, m, d : entier)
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

Procédure Trier(T : tableau de entier, g, d : entier)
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
   n, i : entier
   T : tableau[1..n] de entier
Début
${READ}
   Trier(T, 1, n)
${PRINT}
Fin`, [L([38, 27, 43, 3, 9, 82, 10]), L([1]), L([2, 1])],
          { gen: (r) => L(r.list(r.int(5000, 6000), -100000, 100000)), random: 2, limit: 2_000_000, tags: ['tri', 'recursion'], hints: ['Trier(T, g, d) : si g < d, coupe au milieu, trie chaque moitié, puis fusionne.', 'Pour fusionner, utilise un tableau auxiliaire local de taille d − g + 1.'] }),
        ex('o4-mediane', 'La médiane', 3,
          `La médiane d’une liste de taille impaire est la valeur du milieu une fois la liste triée. Lis \`n\` (impair, jusqu’à 5 001) puis \`n\` entiers, et affiche la médiane.`,
          `Algorithme Mediane

Procédure Echanger(Var a, b : entier)
Variables
   t : entier
Début
   t ← a
   a ← b
   b ← t
FinProcédure

Procédure TriRapide(T : tableau de entier, g, d : entier)
Variables
   p, i, j : entier
Début
   Si g < d Alors
      Echanger(T[g], T[(g + d) div 2])
      p ← T[g]
      i ← g
      Pour j de g + 1 à d Faire
         Si T[j] < p Alors
            i ← i + 1
            Echanger(T[i], T[j])
         FinSi
      FinPour
      Echanger(T[g], T[i])
      TriRapide(T, g, i - 1)
      TriRapide(T, i + 1, d)
   FinSi
FinProcédure

Variables
   n, i : entier
   T : tableau[1..n] de entier
Début
${READ}
   TriRapide(T, 1, n)
   Écrire(T[(n + 1) div 2])
Fin`, [L([7, 1, 5]), L([42]), L([9, 2, 8, 3, 7])],
          { gen: (r) => L(r.list(2 * r.int(2000, 2500) + 1, -100000, 100000)), random: 2, limit: 2_000_000, tags: ['tri', 'recursion'], hints: ['Trie avec une méthode en O(n log n), puis prends la case du milieu.'] }),
        ex('o4-comptage', 'Trente mille notes', 3,
          `Lis \`n\` (jusqu’à 30 000) puis \`n\` notes entières entre 0 et 1000. Affiche les notes triées par ordre croissant, **une par ligne**. Même le tri fusion sera trop lent ici : profite du petit intervalle de valeurs.`,
          `Algorithme TriComptage
Variables
   C : tableau[0..1000] de entier
   n, i, x, k : entier
Début
   Pour i de 0 à 1000 Faire
      C[i] ← 0
   FinPour
   Lire(n)
   Pour i de 1 à n Faire
      Lire(x)
      C[x] ← C[x] + 1
   FinPour
   Pour i de 0 à 1000 Faire
      Pour k de 1 à C[i] Faire
         Écrire(i)
      FinPour
   FinPour
Fin`, [L([12, 1000, 0, 12, 7]), L([5])],
          { gen: (r) => L(r.list(r.int(25000, 30000), 0, 1000)), random: 1, limit: 400_000, tags: ['tri'], hints: ['Compte chaque note dans un tableau C[0..1000].', 'Puis, pour chaque note dans l’ordre, écris-la autant de fois qu’elle apparaît.'] }),
      ],
      quiz: [
        qcm('Quelle est la complexité du tri fusion ?', ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], 1, 'log n étages de fusions, chacun en O(n).'),
        qcm('Sur quelles données le tri par comptage est-il intéressant ?', ['Des textes longs', 'Des réels quelconques', 'Des entiers dans un petit intervalle', 'Des données déjà triées'], 2, 'Il faut un tableau de compteurs indexé par les valeurs.'),
        qcm('Quel est le pire cas du tri rapide ?', ['O(n log n)', 'O(n²)', 'O(n)', 'O(2ⁿ)'], 1, 'Si le pivot est toujours le plus petit élément, chaque partition n’enlève qu’un élément.'),
        predict(`Algorithme Q
Variables
   C : tableau[0..5] de entier
   i, k : entier
Début
   Pour i de 0 à 5 Faire
      C[i] ← 0
   FinPour
   C[3] ← 2
   C[1] ← 1
   C[5] ← 1
   Pour i de 0 à 5 Faire
      Pour k de 1 à C[i] Faire
         ÉcrireSansRetour(i, " ")
      FinPour
   FinPour
Fin`, 'C’est la phase d’écriture du tri par comptage.'),
        vf('Aucun tri par comparaisons ne peut faire mieux que O(n log n) dans le pire des cas.', true, 'C’est un résultat démontré.'),
      ],
      evalCode: ex('o4-eval', 'Les doublons, vite', 3,
        `Lis \`n\` (jusqu’à 5 000) puis \`n\` entiers quelconques (jusqu’à 10⁹ en valeur absolue). Affiche le nombre de valeurs **distinctes**. Comparer toutes les paires sera trop lent : trie d’abord.`,
        `Algorithme Distinctes

Procédure Fusionner(T : tableau de entier, g, m, d : entier)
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

Procédure Trier(T : tableau de entier, g, d : entier)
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
   n, i, c : entier
   T : tableau[1..n] de entier
Début
${READ}
   Trier(T, 1, n)
   c ← 1
   Pour i de 2 à n Faire
      Si T[i] <> T[i - 1] Alors
         c ← c + 1
      FinSi
   FinPour
   Écrire(c)
Fin`, [L([5, 3, 5, 1, 3]), L([7]), L([2, 2, 2])], { gen: (r) => L(r.list(r.int(4000, 5000), -3000, 3000)), random: 2, limit: 2_000_000, tags: ['tri'] }),
    },
  ],

  exam: {
    intro: 'Trois problèmes avec de grandes données. Il faudra choisir la bonne méthode : les algorithmes trop lents seront arrêtés.',
    problems: [
      ex('or-x1', 'Deux sommes', 4,
        `Lis \`n\` (jusqu’à 30 000) puis \`n\` entiers **triés** par ordre croissant, puis une cible \`S\`. Affiche \`oui\` s’il existe deux positions différentes i < j avec T[i] + T[j] = S, sinon \`non\`. Il existe une méthode en O(n).`,
        `Algorithme DeuxSommes
Variables
   n, i, j, s : entier
   T : tableau[1..n] de entier
   ok : booléen
Début
${READ}
   Lire(s)
   i ← 1
   j ← n
   ok ← Faux
   TantQue i < j ET NON ok Faire
      Si T[i] + T[j] = s Alors
         ok ← Vrai
      SinonSi T[i] + T[j] < s Alors
         i ← i + 1
      Sinon
         j ← j - 1
      FinSi
   FinTantQue
   Si ok Alors
      Écrire("oui")
   Sinon
      Écrire("non")
   FinSi
Fin`, [`${L([1, 3, 4, 7, 11])}\n14`, `${L([1, 3, 4])}\n100`, `${L([5])}\n10`, `${L([5, 5])}\n10`],
        { gen: (r) => { const T = sorted(r.list(r.int(20000, 30000), 0, 2000000)); const s = r() < 0.5 ? T[r.int(0, T.length - 1)] + T[r.int(0, T.length - 1)] : r.int(0, 4000000); return `${L(T)}\n${s}`; }, random: 3, limit: 1_000_000,
          explain: 'Deux indices partent des deux bouts. Si la somme est trop petite, seul avancer i peut l’augmenter ; si elle est trop grande, seul reculer j peut la diminuer. Chaque tour élimine une position : O(n).' }),
      ex('or-x2', 'Les réunions', 4,
        `Une salle de réunion reçoit \`n\` réservations, chacune de \`a\` à \`b\` (entiers, a ≤ b). Deux réservations qui se **chevauchent ou se touchent** (l’une commence au plus tard quand l’autre finit) forment un seul bloc. Lis \`n\` (jusqu’à 4 000) puis les \`n\` réservations (une par ligne : \`a b\`), et affiche les blocs fusionnés par ordre de début, un par ligne sous la forme \`a b\`.`,
        `Algorithme Reunions

Procédure Fusionner(A, B : tableau de entier, g, m, d : entier)
Variables
   X, Y : tableau[1..d - g + 1] de entier
   i, j, k : entier
Début
   i ← g
   j ← m + 1
   k ← 1
   TantQue i <= m OU j <= d Faire
      Si j > d OU (i <= m ET A[i] <= A[j]) Alors
         X[k] ← A[i]
         Y[k] ← B[i]
         i ← i + 1
      Sinon
         X[k] ← A[j]
         Y[k] ← B[j]
         j ← j + 1
      FinSi
      k ← k + 1
   FinTantQue
   Pour k de 1 à d - g + 1 Faire
      A[g + k - 1] ← X[k]
      B[g + k - 1] ← Y[k]
   FinPour
FinProcédure

Procédure Trier(A, B : tableau de entier, g, d : entier)
Variables
   m : entier
Début
   Si g < d Alors
      m ← (g + d) div 2
      Trier(A, B, g, m)
      Trier(A, B, m + 1, d)
      Fusionner(A, B, g, m, d)
   FinSi
FinProcédure

Variables
   n, i, bdeb, bfin : entier
   A, B : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(A[i], B[i])
   FinPour
   Trier(A, B, 1, n)
   bdeb ← A[1]
   bfin ← B[1]
   Pour i de 2 à n Faire
      Si A[i] <= bfin Alors
         bfin ← Max(bfin, B[i])
      Sinon
         Écrire(bdeb, " ", bfin)
         bdeb ← A[i]
         bfin ← B[i]
      FinSi
   FinPour
   Écrire(bdeb, " ", bfin)
Fin`, ['4\n1 3\n8 10\n2 6\n15 18', '2\n1 4\n4 5', '1\n7 7', '3\n5 9\n1 2\n3 4'],
        { gen: (r) => { const n = r.int(3000, 4000); return `${n}\n${Array.from({ length: n }, () => { const a = r.int(0, 200000); return `${a} ${a + r.int(0, 60)}`; }).join('\n')}`; }, random: 2, limit: 3_000_000, tags: ['tri'],
          explain: 'On trie les réservations par début (en déplaçant les fins avec elles), puis un seul parcours suffit : on prolonge le bloc courant tant que la réservation suivante commence avant sa fin.' }),
      ex('or-x3', 'Le classement du concours', 3,
        `Lis \`n\` (jusqu’à 300) puis, pour chaque candidat, une ligne avec son **prénom** puis une ligne avec son **score** (entier). Affiche le classement : score décroissant, et en cas d’égalité, prénom par ordre alphabétique. Chaque ligne a la forme \`rang. prénom score\`, où le rang tient compte des ex-aequo (deux candidats à égalité ont le même rang, et le suivant prend le rang correspondant à sa place).

Exemple de sortie :

\`\`\`text
1. Awa 18
2. Binta 15
2. Moussa 15
4. Fatou 12
\`\`\``,
        `Algorithme Classement
Variables
   n, i, j, r, sc : entier
   p : chaîne
   Noms : tableau[1..n] de chaîne
   Scores : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(Noms[i])
      Lire(Scores[i])
   FinPour
   Pour i de 2 à n Faire
      p ← Noms[i]
      sc ← Scores[i]
      j ← i - 1
      TantQue j >= 1 ET (Scores[j] < sc OU (Scores[j] = sc ET Noms[j] > p)) Faire
         Noms[j + 1] ← Noms[j]
         Scores[j + 1] ← Scores[j]
         j ← j - 1
      FinTantQue
      Noms[j + 1] ← p
      Scores[j + 1] ← sc
   FinPour
   r ← 1
   Pour i de 1 à n Faire
      Si i > 1 ET Scores[i] <> Scores[i - 1] Alors
         r ← i
      FinSi
      Écrire(r, ". ", Noms[i], " ", Scores[i])
   FinPour
Fin`, ['4\nMoussa\n15\nAwa\n18\nFatou\n12\nBinta\n15', '1\nCheikh\n10', '3\nZoe\n5\nAli\n5\nMia\n5'],
        { gen: (r) => { const n = r.int(10, 300); return `${n}\n${Array.from({ length: n }, () => { const w = r.word(3, 7); return `${w[0].toUpperCase()}${w.slice(1)}\n${r.int(0, 20)}`; }).join('\n')}`; }, random: 3, tags: ['tri'],
          explain: 'On trie deux tableaux en parallèle avec une comparaison sur deux critères : d’abord le score (décroissant), puis le prénom (croissant). Le rang ne change que quand le score change, et prend alors la valeur de la position.' }),
    ],
  },
};
