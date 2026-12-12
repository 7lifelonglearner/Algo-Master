import { ex, qcm, predict, vf } from '../helpers.js';

const listIn = (arr) => `${arr.length}\n${arr.join('\n')}`;

export default {
  id: 'apprenti',
  name: 'Apprenti',
  mineral: 'Jade poli',
  motto: 'Un algorithme devient intelligent quand il sait choisir et répéter. Tu apprends les conditions et les boucles, le cœur de tout programme.',
  inspiration: 'mandelbrot',
  levels: [
    // ───────────────────────── A1 ─────────────────────────
    {
      id: 'a1',
      title: 'Prendre des décisions',
      summary: 'Comparer des valeurs, Si… Alors… Sinon, SinonSi et les booléens.',
      lesson: `
## Choisir un chemin

Jusqu’ici, tes algorithmes faisaient toujours la même chose. Dans la vraie vie, on adapte ses actions : *s’il pleut, je prends un parapluie, sinon je prends ma casquette*. En algorithmique, c’est l’instruction **Si**.

\`\`\`algo input=15
Algorithme Meteo
Variables
   temperature : entier
Début
   Lire(temperature)
   Si temperature < 20 Alors
      Écrire("Prends une veste.")
   Sinon
      Écrire("Tenue légère !")
   FinSi
   Écrire("Bonne journée.")
Fin
\`\`\`

- La **condition** (\`temperature < 20\`) vaut **Vrai** ou **Faux**.
- Si elle est vraie, on exécute le bloc après \`Alors\` ; sinon, le bloc après \`Sinon\`.
- \`FinSi\` ferme le bloc. Ce qui suit s’exécute dans tous les cas.
- Le \`Sinon\` est facultatif.

## Les comparaisons

| Symbole | Sens | Exemple vrai |
|---|---|---|
| \`=\` | égal | \`5 = 5\` |
| \`<>\` | différent | \`5 <> 3\` |
| \`<\` \`>\` | strictement inférieur, supérieur | \`3 < 5\` |
| \`<=\` \`>=\` | inférieur ou égal, supérieur ou égal | \`5 <= 5\` |

:::attention Comparer n’est pas affecter
Dans une condition, on écrit \`Si x = 0 Alors\` : on **compare**. \`x ← 0\` **range** 0 dans x. Ne les confonds pas.
:::

## Plusieurs cas : SinonSi

Quand il y a plus de deux possibilités, on enchaîne les tests avec \`SinonSi\`. Les conditions sont examinées **dans l’ordre** : dès qu’une est vraie, son bloc s’exécute et on saute au \`FinSi\`.

\`\`\`algo input=-4
Algorithme Signe
Variables
   n : entier
Début
   Lire(n)
   Si n > 0 Alors
      Écrire("positif")
   SinonSi n < 0 Alors
      Écrire("négatif")
   Sinon
      Écrire("nul")
   FinSi
Fin
\`\`\`

## Les booléens

Une condition est une valeur comme une autre : on peut la ranger dans une variable de type \`booléen\`.

\`\`\`algo input=2026
Algorithme Booleen
Variables
   annee : entier
   pair : booléen
Début
   Lire(annee)
   pair ← annee mod 2 = 0
   Si pair Alors
      Écrire(annee, " est pair")
   FinSi
Fin
\`\`\`

:::astuce L’indentation
Décale de quelques espaces les instructions à l’intérieur d’un \`Si\`. L’ordinateur s’en moque, mais toi et ton correcteur verrez la structure d’un coup d’œil. Le bouton **Indenter** de l’atelier le fait pour toi.
:::
`,
      exercises: [
        ex('a1-parite', 'Pair ou impair', 1,
          `Lis un entier et affiche \`pair\` ou \`impair\`.`,
          `Algorithme Parite
Variables
   n : entier
Début
   Lire(n)
   Si n mod 2 = 0 Alors
      Écrire("pair")
   Sinon
      Écrire("impair")
   FinSi
Fin`, ['7', '10', '0', '-3'],
          { gen: (r) => `${r.int(-1000, 1000)}`, hints: ['Un nombre est pair si le reste de sa division par 2 vaut 0.', 'Si n mod 2 = 0 Alors …'] }),
        ex('a1-signe', 'Positif, négatif ou nul', 1,
          `Lis un entier et affiche \`positif\`, \`négatif\` ou \`nul\`.`,
          `Algorithme Signe
Variables
   n : entier
Début
   Lire(n)
   Si n > 0 Alors
      Écrire("positif")
   SinonSi n < 0 Alors
      Écrire("négatif")
   Sinon
      Écrire("nul")
   FinSi
Fin`, ['5', '-12', '0'],
          { gen: (r) => `${r.int(-50, 50)}`, hints: ['Trois cas : utilise Si, SinonSi et Sinon.'] }),
        ex('a1-max2', 'Le plus grand', 1,
          `Lis deux entiers et affiche le plus grand des deux (sans utiliser la fonction Max).`,
          `Algorithme Plusgrand
Variables
   a, b : entier
Début
   Lire(a)
   Lire(b)
   Si a > b Alors
      Écrire(a)
   Sinon
      Écrire(b)
   FinSi
Fin`, ['3\n8', '10\n-2', '4\n4'],
          { gen: (r) => `${r.int(-99, 99)}\n${r.int(-99, 99)}`, hints: ['Compare a et b avec >.', 'S’ils sont égaux, afficher l’un ou l’autre revient au même.'] }),
        ex('a1-majeur', 'Majeur ou mineur', 1,
          `Lis un âge. Affiche \`majeur\` si l’âge est d’au moins 18 ans, sinon \`mineur\`.`,
          `Algorithme Majorite
Variables
   age : entier
Début
   Lire(age)
   Si age >= 18 Alors
      Écrire("majeur")
   Sinon
      Écrire("mineur")
   FinSi
Fin`, ['17', '18', '45'],
          { gen: (r) => `${r.int(0, 99)}`, hints: ['« au moins 18 » s’écrit age >= 18.'], explain: 'Attention à la limite : à 18 ans pile, on est majeur. C’est pour cela qu’on utilise `>=` et non `>`.' }),
        ex('a1-abs', 'Valeur absolue', 1,
          `Lis un entier et affiche sa valeur absolue **sans utiliser la fonction Abs** : le nombre sans son signe.`,
          `Algorithme ValeurAbsolue
Variables
   n : entier
Début
   Lire(n)
   Si n < 0 Alors
      n ← -n
   FinSi
   Écrire(n)
Fin`, ['-7', '12', '0'],
          { gen: (r) => `${r.int(-500, 500)}`, hints: ['Si le nombre est négatif, prends son opposé : -n.', 'Pas besoin de Sinon.'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Variables
   x : entier
Début
   x ← 7
   Si x > 5 Alors
      Écrire("A")
   Sinon
      Écrire("B")
   FinSi
   Écrire("C")
Fin`, 'La condition est vraie, on affiche A. Puis C, qui est après le FinSi, s’affiche dans tous les cas.'),
        predict(`Algorithme Q
Variables
   n : entier
Début
   n ← 15
   Si n > 10 Alors
      Écrire("grand")
   SinonSi n > 5 Alors
      Écrire("moyen")
   Sinon
      Écrire("petit")
   FinSi
Fin`, 'Les conditions sont testées dans l’ordre : la première vraie l’emporte, même si la suivante est vraie aussi.'),
        qcm('Quelle condition est vraie quand `x` vaut exactement 10 ?', ['`x > 10`', '`x < 10`', '`x >= 10`', '`x <> 10`'], 2, '`>=` signifie supérieur **ou égal**.'),
        qcm('Que vaut la variable booléenne `b` après `b ← 7 mod 2 = 0` ?', ['Vrai', 'Faux', '1', 'Une erreur'], 1, '7 mod 2 vaut 1, et 1 = 0 est faux.'),
        vf('Le bloc `Sinon` est obligatoire dans une instruction Si.', false, 'On peut écrire un Si sans Sinon : si la condition est fausse, il ne se passe rien.'),
      ],
      evalCode: ex('a1-eval', 'La réduction', 2,
        `Un magasin accorde **10 % de réduction** pour tout achat d’au moins 50 000 F. Lis le montant (un réel) et affiche le prix à payer :

\`\`\`text
A payer : 54000
\`\`\`

pour 60000.`,
        `Algorithme Reduction
Variables
   montant : réel
Début
   Lire(montant)
   Si montant >= 50000 Alors
      montant ← montant * 0.9
   FinSi
   Écrire("A payer : ", montant)
Fin`, ['60000', '49999', '50000', '12500'], { gen: (r) => `${r.int(1, 2000) * 50}` }),
    },

    // ───────────────────────── A2 ─────────────────────────
    {
      id: 'a2',
      title: 'Conditions composées',
      summary: 'ET, OU, NON, les intervalles et l’instruction Selon.',
      lesson: `
## Combiner des conditions

Pour entrer au stade, il faut **un billet ET une pièce d’identité**. Pour payer, on accepte **les espèces OU le mobile money**. En algorithmique :

| Opérateur | Vrai quand… | Exemple |
|---|---|---|
| \`ET\` | les **deux** conditions sont vraies | \`(age >= 18) ET (billet)\` |
| \`OU\` | **au moins une** est vraie | \`(especes) OU (mobile)\` |
| \`NON\` | la condition est fausse | \`NON trouve\` |

Les tables de vérité résument tout :

| a | b | a ET b | a OU b |
|---|---|---|---|
| Vrai | Vrai | Vrai | Vrai |
| Vrai | Faux | Faux | Vrai |
| Faux | Vrai | Faux | Vrai |
| Faux | Faux | Faux | Faux |

## Tester un intervalle

En maths on écrit 10 ≤ x ≤ 20. En algorithmique, il faut **deux** comparaisons reliées par ET :

\`\`\`algo input=14
Algorithme Intervalle
Variables
   x : entier
Début
   Lire(x)
   Si (x >= 10) ET (x <= 20) Alors
      Écrire(x, " est entre 10 et 20")
   Sinon
      Écrire(x, " est en dehors")
   FinSi
Fin
\`\`\`

:::attention Piège
\`Si 10 <= x <= 20\` ne veut rien dire pour l’ordinateur : il refuse cette écriture et te propose la bonne.
:::

## Un exemple célèbre : l’année bissextile

Une année est bissextile si elle est divisible par 4 **mais pas** par 100, **ou** si elle est divisible par 400. Ainsi 2024 et 2000 sont bissextiles, mais pas 1900.

\`\`\`algo input=2000
Algorithme Bissextile
Variables
   a : entier
Début
   Lire(a)
   Si (a mod 4 = 0 ET a mod 100 <> 0) OU (a mod 400 = 0) Alors
      Écrire(a, " est bissextile")
   Sinon
      Écrire(a, " n’est pas bissextile")
   FinSi
Fin
\`\`\`

\`ET\` passe avant \`OU\`, mais des **parenthèses** rendent la condition plus lisible : utilise-les sans hésiter.

## Selon : choisir parmi des valeurs

Quand on compare une même variable à une liste de valeurs, \`Selon\` est plus clair qu’une cascade de SinonSi :

\`\`\`algo input=3
Algorithme Menu
Variables
   choix : entier
Début
   Lire(choix)
   Selon choix Faire
      1 : Écrire("Thieboudienne")
      2 : Écrire("Yassa")
      3, 4 : Écrire("Mafé")
      5..9 : Écrire("Plat du jour")
      Sinon : Écrire("Choix invalide")
   FinSelon
Fin
\`\`\`

On peut donner plusieurs valeurs séparées par des virgules (\`3, 4\`) ou un intervalle (\`5..9\`). Le cas \`Sinon\` attrape tout le reste.
`,
      exercises: [
        ex('a2-max3', 'Le plus grand de trois', 2,
          `Lis trois entiers et affiche le plus grand (sans la fonction Max).`,
          `Algorithme Max3
Variables
   a, b, c, m : entier
Début
   Lire(a)
   Lire(b)
   Lire(c)
   m ← a
   Si b > m Alors
      m ← b
   FinSi
   Si c > m Alors
      m ← c
   FinSi
   Écrire(m)
Fin`, ['3\n9\n5', '10\n2\n10', '-1\n-8\n-3'],
          { gen: (r) => `${r.int(-50, 50)}\n${r.int(-50, 50)}\n${r.int(-50, 50)}`, hints: ['Une méthode simple : suppose que le maximum est a, puis corrige-le si b ou c est plus grand.'], explain: 'La technique du « champion provisoire » (m ← a, puis on compare) se généralise à n’importe quel nombre de valeurs : tu la reverras avec les tableaux.' }),
        ex('a2-bissextile', 'Année bissextile', 2,
          `Lis une année et affiche \`bissextile\` ou \`non bissextile\`.

Rappel : divisible par 4 mais pas par 100, ou divisible par 400.`,
          `Algorithme Bissextile
Variables
   a : entier
Début
   Lire(a)
   Si (a mod 4 = 0 ET a mod 100 <> 0) OU a mod 400 = 0 Alors
      Écrire("bissextile")
   Sinon
      Écrire("non bissextile")
   FinSi
Fin`, ['2024', '1900', '2000', '2026'],
          { gen: (r) => `${r.pick([r.int(1, 25) * 400, r.int(1, 99) * 100, r.int(400, 2500) * 4, r.int(1000, 9999)])}`, random: 4, hints: ['Traduis la phrase mot à mot avec ET, OU et mod.'] }),
        ex('a2-mention', 'La mention', 2,
          `Lis une note sur 20 (un réel) et affiche la mention :

| Note | Affichage |
|---|---|
| moins de 0 ou plus de 20 | \`Note invalide\` |
| moins de 10 | \`Ajourné\` |
| de 10 à moins de 12 | \`Passable\` |
| de 12 à moins de 14 | \`Assez bien\` |
| de 14 à moins de 16 | \`Bien\` |
| 16 et plus | \`Très bien\` |`,
          `Algorithme Mention
Variables
   note : réel
Début
   Lire(note)
   Si note < 0 OU note > 20 Alors
      Écrire("Note invalide")
   SinonSi note < 10 Alors
      Écrire("Ajourné")
   SinonSi note < 12 Alors
      Écrire("Passable")
   SinonSi note < 14 Alors
      Écrire("Assez bien")
   SinonSi note < 16 Alors
      Écrire("Bien")
   Sinon
      Écrire("Très bien")
   FinSi
Fin`, ['13.5', '9.99', '16', '-1', '20', '10'],
          { gen: (r) => `${r.int(-4, 84) / 4}`, hints: ['Teste d’abord le cas invalide.', 'Avec SinonSi, inutile de répéter « note >= 10 » : si on arrive là, c’est que les cas précédents étaient faux.'] }),
        ex('a2-jour', 'Le jour de la semaine', 1,
          `Lis un numéro de 1 à 7 et affiche le jour correspondant (1 = \`Lundi\`, …, 7 = \`Dimanche\`). Pour tout autre nombre, affiche \`Jour invalide\`. Utilise \`Selon\`.`,
          `Algorithme Jour
Variables
   n : entier
Début
   Lire(n)
   Selon n Faire
      1 : Écrire("Lundi")
      2 : Écrire("Mardi")
      3 : Écrire("Mercredi")
      4 : Écrire("Jeudi")
      5 : Écrire("Vendredi")
      6 : Écrire("Samedi")
      7 : Écrire("Dimanche")
      Sinon : Écrire("Jour invalide")
   FinSelon
Fin`, ['1', '5', '7', '0', '12'],
          { gen: (r) => `${r.int(-2, 10)}`, hints: ['Selon n Faire, puis une ligne par valeur, puis Sinon : …'] }),
        ex('a2-triangle', 'Quel triangle ?', 3,
          `Lis trois longueurs entières positives. Affiche :

- \`impossible\` si l’une des longueurs est supérieure ou égale à la somme des deux autres ;
- sinon \`équilatéral\` (trois côtés égaux), \`isocèle\` (exactement deux côtés égaux) ou \`scalène\` (tous différents).`,
          `Algorithme Triangle
Variables
   a, b, c : entier
Début
   Lire(a)
   Lire(b)
   Lire(c)
   Si a >= b + c OU b >= a + c OU c >= a + b Alors
      Écrire("impossible")
   SinonSi a = b ET b = c Alors
      Écrire("équilatéral")
   SinonSi a = b OU b = c OU a = c Alors
      Écrire("isocèle")
   Sinon
      Écrire("scalène")
   FinSi
Fin`, ['3\n4\n5', '5\n5\n5', '5\n5\n8', '1\n2\n3', '2\n9\n9'],
          { gen: (r) => `${r.int(1, 9)}\n${r.int(1, 9)}\n${r.int(1, 9)}`, random: 5, hints: ['Teste d’abord le cas impossible : trois comparaisons reliées par OU.', 'L’ordre des tests compte : équilatéral avant isocèle.'] }),
      ],
      quiz: [
        qcm('Que vaut `(3 > 2) ET (5 < 4)` ?', ['Vrai', 'Faux'], 1, 'La deuxième condition est fausse, donc le ET est faux.'),
        qcm('Que vaut `(3 > 2) OU (5 < 4)` ?', ['Vrai', 'Faux'], 0, 'Il suffit qu’une condition soit vraie pour que le OU soit vrai.'),
        qcm('Comment écrire « x est compris entre 1 et 100 (inclus) » ?', ['`1 <= x <= 100`', '`(x >= 1) ET (x <= 100)`', '`(x >= 1) OU (x <= 100)`', '`x >= 1, x <= 100`'], 1, 'Il faut deux comparaisons reliées par ET. Avec OU, tous les nombres conviendraient !'),
        predict(`Algorithme Q
Variables
   n : entier
Début
   n ← 6
   Selon n Faire
      1, 2, 3 : Écrire("début")
      4..6 : Écrire("milieu")
      Sinon : Écrire("fin")
   FinSelon
Fin`, '6 appartient à l’intervalle 4..6.'),
        predict(`Algorithme Q
Variables
   a, b : booléen
Début
   a ← Vrai
   b ← NON a
   Écrire(a OU b, " ", a ET b)
Fin`, 'b vaut Faux. Vrai OU Faux = Vrai ; Vrai ET Faux = Faux.'),
      ],
      evalCode: ex('a2-eval', 'La facture d’électricité', 3,
        `Une compagnie d’électricité (tarifs fictifs) facture par tranches :

- les 150 premiers kWh à **90 F** le kWh ;
- les kWh de 151 à 250 à **130 F** ;
- au-delà de 250 kWh, **160 F** le kWh.

Lis la consommation (un entier) et affiche le montant :

\`\`\`text
Montant : 22000
\`\`\`

pour 200 kWh (150 × 90 + 50 × 130).`,
        `Algorithme Facture
Variables
   k, m : entier
Début
   Lire(k)
   Si k <= 150 Alors
      m ← k * 90
   SinonSi k <= 250 Alors
      m ← 150 * 90 + (k - 150) * 130
   Sinon
      m ← 150 * 90 + 100 * 130 + (k - 250) * 160
   FinSi
   Écrire("Montant : ", m)
Fin`, ['200', '100', '250', '400', '0'], { gen: (r) => `${r.int(0, 600)}`, random: 4 }),
    },

    // ───────────────────────── A3 ─────────────────────────
    {
      id: 'a3',
      title: 'La boucle Pour',
      summary: 'Répéter un nombre connu de fois, les compteurs et les accumulateurs.',
      lesson: `
## Répéter sans recopier

Pour afficher les nombres de 1 à 1000, tu ne vas pas écrire mille fois \`Écrire\`. Une **boucle** répète un bloc d’instructions. Quand on sait **combien de fois** répéter, on utilise **Pour** :

\`\`\`algo
Algorithme Compter
Variables
   i : entier
Début
   Pour i de 1 à 5 Faire
      Écrire("Tour numéro ", i)
   FinPour
Fin
\`\`\`

La variable \`i\` est le **compteur** : elle prend la valeur 1, puis 2, puis 3… jusqu’à 5. À chaque valeur, le bloc entre \`Faire\` et \`FinPour\` est exécuté. Le compteur doit être déclaré (en entier).

On peut compter à rebours avec un **pas** négatif : \`Pour i de 10 à 1 pas -1\`, ou de deux en deux : \`Pour i de 0 à 20 pas 2\`.

## L’accumulateur : faire une somme

Pour additionner les nombres de 1 à 100, on utilise une variable qui **accumule** : elle part de 0 et grossit à chaque tour.

\`\`\`algo
Algorithme Somme100
Variables
   i, somme : entier
Début
   somme ← 0
   Pour i de 1 à 100 Faire
      somme ← somme + i
   FinPour
   Écrire("La somme vaut ", somme)
Fin
\`\`\`

:::retenir Les trois temps d’un accumulateur
1. **Initialiser** avant la boucle (\`somme ← 0\`, ou \`produit ← 1\` pour une multiplication).
2. **Mettre à jour** dans la boucle (\`somme ← somme + …\`).
3. **Utiliser** le résultat après la boucle.
:::

:::histoire Le saviez-vous ?
On raconte que le jeune Carl Friedrich Gauss, à 9 ans, a trouvé cette somme en quelques secondes : 1 + 100 = 101, 2 + 99 = 101… et il y a 50 paires, donc 5050. L’ordinateur, lui, fait les 100 additions en un clin d’œil.
:::

## Lire plusieurs valeurs

Une boucle peut contenir un \`Lire\` : on lit d’abord combien de valeurs arriveront, puis on les lit une par une.

\`\`\`algo input=4;12;7;9;20
Algorithme Moyenne
Variables
   n, i, x, total : entier
Début
   Lire(n)
   total ← 0
   Pour i de 1 à n Faire
      Lire(x)
      total ← total + x
   FinPour
   Écrire("Moyenne : ", total / n)
Fin
\`\`\`

## Des boucles dans des boucles

Une boucle peut en contenir une autre. Pour chaque tour de la boucle extérieure, la boucle intérieure fait **tous** ses tours :

\`\`\`algo
Algorithme Carre
Variables
   i, j : entier
Début
   Pour i de 1 à 3 Faire
      Pour j de 1 à 4 Faire
         ÉcrireSansRetour("*")
      FinPour
      Écrire("")
   FinPour
Fin
\`\`\`

\`ÉcrireSansRetour\` affiche sans passer à la ligne ; \`Écrire("")\` passe simplement à la ligne suivante.

:::astuce Observe la boucle tourner
Lance un de ces exemples dans l’atelier en **pas à pas** : tu verras le compteur augmenter et l’accumulateur grossir, tour après tour. L’onglet **Trace** construit le tableau de suivi pour toi.
:::
`,
      exercises: [
        ex('a3-compter', 'Compter jusqu’à n', 1,
          `Lis un entier \`n\` (au moins 1) et affiche les nombres de 1 à n, un par ligne.`,
          `Algorithme Compter
Variables
   n, i : entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Écrire(i)
   FinPour
Fin`, ['5', '1', '12'],
          { gen: (r) => `${r.int(1, 40)}`, hints: ['Pour i de 1 à n Faire … FinPour'] }),
        ex('a3-somme', 'Somme de 1 à n', 1,
          `Lis un entier \`n\` (au moins 1) et affiche la somme 1 + 2 + … + n.`,
          `Algorithme SommeN
Variables
   n, i, s : entier
Début
   Lire(n)
   s ← 0
   Pour i de 1 à n Faire
      s ← s + i
   FinPour
   Écrire(s)
Fin`, ['100', '1', '7'],
          { gen: (r) => `${r.int(1, 5000)}`, hints: ['Un accumulateur initialisé à 0 avant la boucle.', 'À chaque tour : s ← s + i'] }),
        ex('a3-table', 'Table de multiplication', 1,
          `Lis un entier \`n\` et affiche sa table de multiplication de 1 à 10 :

\`\`\`text
7 x 1 = 7
7 x 2 = 14
…
7 x 10 = 70
\`\`\``,
          `Algorithme Table
Variables
   n, i : entier
Début
   Lire(n)
   Pour i de 1 à 10 Faire
      Écrire(n, " x ", i, " = ", n * i)
   FinPour
Fin`, ['7', '1', '12'],
          { gen: (r) => `${r.int(-20, 99)}`, hints: ['Une boucle de 1 à 10, un Écrire par tour.'] }),
        ex('a3-factorielle', 'Factorielle', 2,
          `La factorielle de n, notée n!, est le produit 1 × 2 × … × n (et 0! = 1). Lis \`n\` (entre 0 et 20) et affiche n!.`,
          `Algorithme Factorielle
Variables
   n, i, f : entier
Début
   Lire(n)
   f ← 1
   Pour i de 2 à n Faire
      f ← f * i
   FinPour
   Écrire(f)
Fin`, ['5', '0', '1', '18'],
          { gen: (r) => `${r.int(0, 18)}`, explain: 'La factorielle grandit très vite : 18! dépasse déjà six millions de milliards. Au-delà, les entiers de l’ordinateur ne sont plus exacts, et l’atelier te le signale par une erreur de dépassement de capacité.', hints: ['Pour un produit, l’accumulateur commence à 1, pas à 0.', 'Si la boucle ne fait aucun tour (n = 0 ou 1), f reste à 1 : c’est juste.'] }),
        ex('a3-moyenne', 'Somme et moyenne', 2,
          `Lis un entier \`n\` (au moins 1), puis \`n\` entiers. Affiche leur somme et leur moyenne :

\`\`\`text
Somme : 48
Moyenne : 12
\`\`\``,
          `Algorithme SommeMoyenne
Variables
   n, i, x, s : entier
Début
   Lire(n)
   s ← 0
   Pour i de 1 à n Faire
      Lire(x)
      s ← s + x
   FinPour
   Écrire("Somme : ", s)
   Écrire("Moyenne : ", s / n)
Fin`, [listIn([12, 7, 9, 20]), listIn([5]), listIn([-3, 4])],
          { gen: (r) => listIn(r.list(r.int(1, 15), -100, 100)), hints: ['Le Lire(x) se place dans la boucle.', 'La moyenne se calcule après la boucle, avec / pour garder les décimales.'] }),
        ex('a3-rectangle', 'Rectangle d’étoiles', 2,
          `Lis un nombre de lignes \`l\` puis un nombre de colonnes \`c\` (au moins 1). Affiche un rectangle de \`l\` lignes de \`c\` étoiles :

\`\`\`text
*****
*****
*****
\`\`\`

pour l = 3 et c = 5.`,
          `Algorithme Rectangle
Variables
   l, c, i, j : entier
Début
   Lire(l)
   Lire(c)
   Pour i de 1 à l Faire
      Pour j de 1 à c Faire
         ÉcrireSansRetour("*")
      FinPour
      Écrire("")
   FinPour
Fin`, ['3\n5', '1\n1', '4\n2'],
          { gen: (r) => `${r.int(1, 8)}\n${r.int(1, 12)}`, hints: ['Deux boucles imbriquées : une pour les lignes, une pour les étoiles.', 'ÉcrireSansRetour("*") puis Écrire("") pour finir la ligne.'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Variables
   i : entier
Début
   Pour i de 1 à 4 Faire
      ÉcrireSansRetour(i * 2, " ")
   FinPour
Fin`, 'i vaut 1, 2, 3, 4 : on affiche le double à chaque tour.'),
        predict(`Algorithme Q
Variables
   i, s : entier
Début
   s ← 0
   Pour i de 1 à 5 Faire
      s ← s + i
   FinPour
   Écrire(s)
Fin`, '1 + 2 + 3 + 4 + 5 = 15.'),
        qcm('Combien de fois s’exécute le bloc de `Pour i de 3 à 7 Faire` ?', ['4', '5', '7', '3'], 1, 'i prend les valeurs 3, 4, 5, 6 et 7 : cinq tours.'),
        qcm('Pour calculer un produit dans une boucle, on initialise l’accumulateur à…', ['0', '1', 'la première valeur lue', 'n'], 1, 'Multiplier par 0 donnerait toujours 0. 1 est l’élément neutre de la multiplication.'),
        predict(`Algorithme Q
Variables
   i, j, c : entier
Début
   c ← 0
   Pour i de 1 à 3 Faire
      Pour j de 1 à 4 Faire
         c ← c + 1
      FinPour
   FinPour
   Écrire(c)
Fin`, 'La boucle intérieure fait 4 tours pour chacun des 3 tours de la boucle extérieure : 3 × 4 = 12.'),
      ],
      evalCode: ex('a3-eval', 'La puissance', 2,
        `Lis un entier \`a\` puis un entier \`n\` (entre 0 et 30). Calcule aⁿ **avec une boucle** (sans ^ ni Puissance) et affiche le résultat.`,
        `Algorithme Puissance
Variables
   a, n, i, p : entier
Début
   Lire(a)
   Lire(n)
   p ← 1
   Pour i de 1 à n Faire
      p ← p * a
   FinPour
   Écrire(p)
Fin`, ['2\n10', '5\n0', '-3\n3', '1\n30'], { gen: (r) => `${r.int(-6, 6)}\n${r.int(0, 15)}` }),
    },

    // ───────────────────────── A4 ─────────────────────────
    {
      id: 'a4',
      title: 'TantQue et Répéter',
      summary: 'Les boucles conditionnelles, les valeurs sentinelles et la saisie contrôlée.',
      lesson: `
## Quand on ne sait pas combien de tours

La boucle Pour convient quand on connaît le nombre de tours. Mais combien de fois faut-il diviser 2026 par 10 pour arriver à 0 ? Combien de valeurs l’utilisateur va-t-il taper avant de taper 0 ? Pour ces cas, on utilise **TantQue** : on répète **tant qu’une condition est vraie**.

\`\`\`algo input=2026
Algorithme NombreDeChiffres
Variables
   n, chiffres : entier
Début
   Lire(n)
   chiffres ← 1
   TantQue n >= 10 Faire
      n ← n div 10
      chiffres ← chiffres + 1
   FinTantQue
   Écrire(chiffres, " chiffres")
Fin
\`\`\`

La condition est testée **avant chaque tour**. Si elle est fausse dès le départ, la boucle ne fait aucun tour.

:::attention La boucle infinie
Si rien ne change dans la boucle, la condition reste vraie pour toujours. Vérifie toujours qu’une instruction du bloc **rapproche** la condition de devenir fausse. L’atelier arrête un programme qui tourne trop longtemps et t’indique la ligne.
:::

## La valeur sentinelle

On lit des nombres jusqu’à ce que l’utilisateur tape une valeur spéciale, par exemple 0, qui signale la fin :

\`\`\`algo input=12;5;8;0
Algorithme SommeSentinelle
Variables
   x, s : entier
Début
   s ← 0
   Lire(x)
   TantQue x <> 0 Faire
      s ← s + x
      Lire(x)
   FinTantQue
   Écrire("Somme : ", s)
Fin
\`\`\`

Remarque le schéma : on lit **une première fois avant** la boucle, puis **à la fin** de chaque tour.

## Répéter … Jusqu’à

\`Répéter\` exécute le bloc **au moins une fois**, puis teste la condition **à la fin**. On s’arrête quand la condition devient **vraie**. C’est l’outil idéal pour une saisie contrôlée :

\`\`\`algo input=0;15;7
Algorithme NoteValide
Variables
   note : entier
Début
   Répéter
      Écrire("Une note entre 1 et 10 :")
      Lire(note)
   Jusqu’à (note >= 1) ET (note <= 10)
   Écrire("Merci, note retenue : ", note)
Fin
\`\`\`

| Boucle | Quand l’utiliser | Test |
|---|---|---|
| \`Pour\` | nombre de tours connu | — |
| \`TantQue\` | on continue **tant que** c’est vrai | avant chaque tour |
| \`Répéter … Jusqu’à\` | au moins un tour, on s’arrête **quand** c’est vrai | après chaque tour |

## Un algorithme vieux de 2300 ans

Le PGCD (plus grand commun diviseur) de deux nombres se calcule avec l’**algorithme d’Euclide** : on remplace (a, b) par (b, a mod b) jusqu’à ce que b soit nul. Il date de la Grèce antique et reste l’un des plus utilisés au monde, notamment en cryptographie.

\`\`\`algo input=84;36
Algorithme Euclide
Variables
   a, b, r : entier
Début
   Lire(a)
   Lire(b)
   TantQue b <> 0 Faire
      r ← a mod b
      a ← b
      b ← r
   FinTantQue
   Écrire("PGCD = ", a)
Fin
\`\`\`
`,
      exercises: [
        ex('a4-chiffres', 'Nombre de chiffres', 2,
          `Lis un entier positif ou nul et affiche son nombre de chiffres (0 a un chiffre).`,
          `Algorithme Chiffres
Variables
   n, c : entier
Début
   Lire(n)
   c ← 1
   TantQue n >= 10 Faire
      n ← n div 10
      c ← c + 1
   FinTantQue
   Écrire(c)
Fin`, ['2026', '0', '9', '1000000'],
          { gen: (r) => `${r.int(0, 10 ** r.int(1, 9))}`, hints: ['Divise par 10 tant que le nombre a plusieurs chiffres.', 'Attention au cas 0 : il a un chiffre.'] }),
        ex('a4-sentinelle', 'Jusqu’au zéro', 2,
          `Lis des entiers jusqu’à lire \`0\`. Affiche la somme des nombres lus (le 0 final ne compte pas) et combien il y en avait :

\`\`\`text
Somme : 25
Nombre : 3
\`\`\``,
          `Algorithme Sentinelle
Variables
   x, s, n : entier
Début
   s ← 0
   n ← 0
   Lire(x)
   TantQue x <> 0 Faire
      s ← s + x
      n ← n + 1
      Lire(x)
   FinTantQue
   Écrire("Somme : ", s)
   Écrire("Nombre : ", n)
Fin`, ['12\n5\n8\n0', '0', '-4\n4\n0'],
          { gen: (r) => [...r.list(r.int(0, 12), 1, 99).map((v) => (r() < 0.3 ? -v : v)), 0].join('\n'), hints: ['Lis une première valeur avant la boucle.', 'Dans la boucle : traite x, puis lis la valeur suivante.'] }),
        ex('a4-saisie', 'Saisie contrôlée', 2,
          `Lis des entiers jusqu’à en obtenir un compris entre 1 et 10 (inclus). Affiche ensuite la valeur acceptée et le nombre d’essais :

\`\`\`text
Valeur : 7
Essais : 3
\`\`\``,
          `Algorithme Saisie
Variables
   x, essais : entier
Début
   essais ← 0
   Répéter
      Lire(x)
      essais ← essais + 1
   Jusqu’à x >= 1 ET x <= 10
   Écrire("Valeur : ", x)
   Écrire("Essais : ", essais)
Fin`, ['0\n50\n7', '5', '-1\n11\n10'],
          { gen: (r) => [...r.list(r.int(0, 5), 11, 99), r.int(1, 10)].join('\n'), hints: ['Répéter … Jusqu’à : au moins une lecture.', 'Compte les essais dans la boucle.'] }),
        ex('a4-pgcd', 'Le PGCD d’Euclide', 2,
          `Lis deux entiers strictement positifs et affiche leur PGCD avec l’algorithme d’Euclide.`,
          `Algorithme PGCD
Variables
   a, b, r : entier
Début
   Lire(a)
   Lire(b)
   TantQue b <> 0 Faire
      r ← a mod b
      a ← b
      b ← r
   FinTantQue
   Écrire(a)
Fin`, ['84\n36', '17\n5', '100\n100', '7\n21'],
          { gen: (r) => { const k = r.int(1, 50); return `${k * r.int(1, 2000)}\n${k * r.int(1, 2000)}`; }, hints: ['Tant que b n’est pas nul : r ← a mod b, a ← b, b ← r.', 'À la fin, le PGCD est dans a.'] }),
        ex('a4-miroir', 'Le nombre miroir', 2,
          `Lis un entier strictement positif et affiche-le à l’envers : 1234 donne 4321, 120 donne 21.`,
          `Algorithme Miroir
Variables
   n, inv : entier
Début
   Lire(n)
   inv ← 0
   TantQue n > 0 Faire
      inv ← inv * 10 + n mod 10
      n ← n div 10
   FinTantQue
   Écrire(inv)
Fin`, ['1234', '120', '7', '1000001'],
          { gen: (r) => `${r.int(1, 99999999)}`, hints: ['Prélève le dernier chiffre de n avec mod 10, et retire-le avec div 10.', 'Construis le résultat : inv ← inv × 10 + chiffre.'] }),
        ex('a4-epargne', 'Le doublement de l’épargne', 3,
          `Un capital placé à un taux annuel de \`t\` % augmente chaque année de t % (les intérêts s’ajoutent au capital). Lis le capital (réel) et le taux (réel, strictement positif). Affiche le nombre d’années nécessaires pour que le capital **atteigne au moins le double** de sa valeur de départ.`,
          `Algorithme Doublement
Variables
   c, t, cible : réel
   annees : entier
Début
   Lire(c)
   Lire(t)
   cible ← 2 * c
   annees ← 0
   TantQue c < cible Faire
      c ← c * (1 + t / 100)
      annees ← annees + 1
   FinTantQue
   Écrire(annees)
Fin`, ['100000\n5', '50000\n10', '1000\n100', '250000\n3.5'],
          { gen: (r) => `${r.int(1, 100) * 1000}\n${r.int(1, 40) / 2}`, hints: ['On ne sait pas combien d’années il faut : TantQue.', 'Chaque année : c ← c × (1 + t / 100).'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Variables
   n, c : entier
Début
   n ← 100
   c ← 0
   TantQue n > 1 Faire
      n ← n div 2
      c ← c + 1
   FinTantQue
   Écrire(c)
Fin`, '100 → 50 → 25 → 12 → 6 → 3 → 1 : six divisions.'),
        qcm('Quelle boucle exécute son bloc au moins une fois, quoi qu’il arrive ?', ['Pour', 'TantQue', 'Répéter … Jusqu’à'], 2, 'Répéter teste la condition à la fin du tour.'),
        predict(`Algorithme Q
Variables
   x : entier
Début
   x ← 10
   TantQue x < 5 Faire
      x ← x + 1
   FinTantQue
   Écrire(x)
Fin`, 'La condition est fausse dès le départ : la boucle ne fait aucun tour.'),
        qcm('Que se passe-t-il avec : `x ← 1` puis `TantQue x > 0 Faire x ← x + 1 FinTantQue` ?', ['La boucle fait un tour', 'La boucle ne s’arrête jamais', 'Erreur dès le départ', 'x vaut 0 à la fin'], 1, 'x augmente sans cesse et reste positif : c’est une boucle infinie.'),
        predict(`Algorithme Q
Variables
   a, b, r : entier
Début
   a ← 48
   b ← 18
   TantQue b <> 0 Faire
      r ← a mod b
      a ← b
      b ← r
   FinTantQue
   Écrire(a)
Fin`, 'Euclide : (48, 18) → (18, 12) → (12, 6) → (6, 0). Le PGCD est 6.'),
      ],
      evalCode: ex('a4-eval', 'La suite de Syracuse', 2,
        `Partant d’un entier \`n\` strictement positif, on répète : si n est pair, on le divise par 2, sinon on le remplace par 3n + 1. On s’arrête en arrivant à 1. Lis \`n\` et affiche le nombre d’étapes nécessaires (0 si n vaut déjà 1).`,
        `Algorithme Syracuse
Variables
   n, e : entier
Début
   Lire(n)
   e ← 0
   TantQue n <> 1 Faire
      Si n mod 2 = 0 Alors
         n ← n div 2
      Sinon
         n ← 3 * n + 1
      FinSi
      e ← e + 1
   FinTantQue
   Écrire(e)
Fin`, ['6', '1', '27', '97'], { gen: (r) => `${r.int(1, 100000)}` }),
    },
  ],

  exam: {
    intro: 'Trois problèmes qui demandent de combiner conditions et boucles, et de penser aux cas limites.',
    problems: [
      ex('apprenti-x1', 'Nombre premier', 3,
        `Un nombre premier est un entier supérieur ou égal à 2 qui n’a que deux diviseurs : 1 et lui-même. Lis un entier \`n\` (entre 2 et 1 000 000) et affiche \`premier\` ou \`pas premier\`.

Attention : pour les grands nombres, un algorithme trop lent sera arrêté. Réfléchis : faut-il vraiment tester tous les diviseurs jusqu’à n ?`,
        `Algorithme Premier
Variables
   n, d : entier
   premier : booléen
Début
   Lire(n)
   premier ← Vrai
   d ← 2
   TantQue d * d <= n ET premier Faire
      Si n mod d = 0 Alors
         premier ← Faux
      FinSi
      d ← d + 1
   FinTantQue
   Si premier Alors
      Écrire("premier")
   Sinon
      Écrire("pas premier")
   FinSi
Fin`, ['2', '9', '97', '999983', '1000000', '4'],
        { gen: (r) => `${r.pick([r.int(2, 1000000), r.pick([999979, 999961, 104729, 7919, 65537, 524287]), r.int(2, 1000) ** 2])}`, random: 4, limit: 1_500_000,
          explain: 'Si n a un diviseur d, alors il en a aussi un autre, n / d, et l’un des deux est au plus √n. Il suffit donc de tester les diviseurs tant que d × d ≤ n, et de s’arrêter dès qu’on en trouve un : pour 999 983, cela fait environ 1 000 essais au lieu d’un million.' }),
      ex('apprenti-x2', 'Le vol de Syracuse', 3,
        `Pour la suite de Syracuse (n pair : n ÷ 2, n impair : 3n + 1, jusqu’à 1), on appelle **durée du vol** le nombre d’étapes, et **altitude maximale** la plus grande valeur atteinte (y compris la valeur de départ). Lis \`n\` (entre 1 et 1 000 000) et affiche :

\`\`\`text
Duree : 111
Altitude : 9232
\`\`\`

pour n = 27.`,
        `Algorithme Vol
Variables
   n, e, alt : entier
Début
   Lire(n)
   e ← 0
   alt ← n
   TantQue n <> 1 Faire
      Si n mod 2 = 0 Alors
         n ← n div 2
      Sinon
         n ← 3 * n + 1
      FinSi
      e ← e + 1
      Si n > alt Alors
         alt ← n
      FinSi
   FinTantQue
   Écrire("Duree : ", e)
   Écrire("Altitude : ", alt)
Fin`, ['27', '1', '16', '703'], { gen: (r) => `${r.int(1, 1000000)}`, random: 4 }),
      ex('apprenti-x3', 'Le sapin', 3,
        `Lis une hauteur \`h\` (entre 1 et 30) et dessine un sapin de \`h\` lignes. La ligne numéro \`i\` (de 1 à h) contient \`h - i\` points \`.\` suivis de \`2i - 1\` étoiles \`*\`. Pour h = 4 :

\`\`\`text
...*
..***
.*****
*******
\`\`\``,
        `Algorithme Sapin
Variables
   h, i, j : entier
Début
   Lire(h)
   Pour i de 1 à h Faire
      Pour j de 1 à h - i Faire
         ÉcrireSansRetour(".")
      FinPour
      Pour j de 1 à 2 * i - 1 Faire
         ÉcrireSansRetour("*")
      FinPour
      Écrire("")
   FinPour
Fin`, ['4', '1', '7'], { gen: (r) => `${r.int(1, 30)}`, random: 3, explain: 'Pour chaque ligne, deux boucles successives : une pour les points, une pour les étoiles. Quand i = h, la boucle des points ne fait aucun tour (de 1 à 0).' }),
    ],
  },
};
