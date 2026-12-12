import { ex, qcm, predict, vf } from '../helpers.js';

export default {
  id: 'novice',
  name: 'Novice',
  mineral: 'Pierre brute',
  motto: 'Un algorithme est une recette parfaitement précise. Ici, tu écris tes premières recettes : afficher, ranger des valeurs, calculer.',
  inspiration: 'trajectoire',
  levels: [
    // ───────────────────────── N1 ─────────────────────────
    {
      id: 'n1',
      title: 'Ton premier algorithme',
      summary: 'Ce qu’est un algorithme, sa structure, l’instruction Écrire et les calculs.',
      lesson: `
## Une recette que la machine suit à la lettre

Pour préparer l’ataya, tu suis des étapes dans un ordre précis : faire chauffer l’eau, ajouter le thé, laisser bouillir, ajouter le sucre, verser d’un verre à l’autre pour faire la mousse… Si tu inverses deux étapes, le résultat n’est plus le même.

Un **algorithme**, c’est exactement cela : **une suite finie d’instructions précises qui résout un problème**. La différence avec une recette ? Celui qui l’exécute, l’ordinateur, n’a aucune imagination. Il fait **exactement** ce qui est écrit, ni plus ni moins.

:::retenir
Un algorithme doit être **précis** (aucune ambiguïté), **fini** (il s’arrête) et **ordonné** (les instructions s’exécutent de haut en bas).
:::

## La forme d’un algorithme

On écrit nos algorithmes en **pseudo-code** : un langage proche du français, celui qu’on utilise dans les cours et les examens. Voici le plus petit algorithme possible :

\`\`\`algo
Algorithme Bonjour
Début
   Écrire("Bonjour le monde !")
Fin
\`\`\`

Clique sur **Exécuter** sous le code : l’ordinateur affiche le texte.

- \`Algorithme Bonjour\` donne un nom à l’algorithme.
- \`Début\` et \`Fin\` encadrent les instructions.
- \`Écrire(...)\` affiche ce qu’il y a entre les parenthèses, puis passe à la ligne.
- Le texte à afficher est placé **entre guillemets**.

## Écrire du texte ou un calcul

Ce qui est entre guillemets est affiché tel quel. Ce qui n’est pas entre guillemets est **calculé** :

\`\`\`algo
Algorithme Calculs
Début
   Écrire("2 + 3")
   Écrire(2 + 3)
   Écrire("Le double de 21 vaut ", 21 * 2)
Fin
\`\`\`

On peut donner plusieurs éléments à \`Écrire\`, séparés par des virgules : ils sont collés les uns aux autres sur la même ligne. Pense donc à mettre les espaces dans le texte.

## Les opérations

| Symbole | Opération | Exemple | Résultat |
|---|---|---|---|
| \`+\` | addition | \`7 + 5\` | 12 |
| \`-\` | soustraction | \`7 - 5\` | 2 |
| \`*\` | multiplication | \`7 * 5\` | 35 |
| \`/\` | division | \`7 / 2\` | 3.5 |

Comme en maths, la multiplication et la division passent **avant** l’addition et la soustraction. \`2 + 3 * 4\` vaut 14, pas 20. Pour changer l’ordre, on met des parenthèses : \`(2 + 3) * 4\` vaut 20.

:::attention Les nombres à virgule
En algorithmique, on écrit les nombres décimaux avec un **point** : \`3.5\` et non \`3,5\`. La virgule sert à séparer les éléments.
:::

## Les commentaires

Tout ce qui suit \`//\` sur une ligne est un **commentaire** : l’ordinateur l’ignore. Il sert à expliquer ton raisonnement à celui qui lit.

\`\`\`algo
Algorithme Commentaires
Début
   // Prix de 3 cahiers à 350 F
   Écrire(3 * 350)
Fin
\`\`\`

:::astuce Les erreurs ne sont pas graves
Si tu oublies un guillemet ou le mot \`Fin\`, l’atelier te dit à quelle ligne se trouve le problème et comment le corriger. Lire les messages d’erreur fait partie du métier.
:::
`,
      exercises: [
        ex('n1-bonjour', 'Bonjour, Algo Master', 1,
          `Écris un algorithme qui affiche exactement :

\`\`\`text
Bonjour, Algo Master !
\`\`\``,
          `Algorithme Salut
Début
   Écrire("Bonjour, Algo Master !")
Fin`, [''],
          { hints: ['Le texte s’écrit entre guillemets dans Écrire(...).', 'N’oublie pas Début et Fin.'], starter: 'Algorithme Salut\nDébut\n   \nFin', explain: 'Une seule instruction suffit : `Écrire` affiche le texte placé entre guillemets.' }),
        ex('n1-carte', 'Carte de visite', 1,
          `Affiche ces trois lignes, dans cet ordre :

\`\`\`text
Nom : Awa Ndiaye
Ville : Dakar
Métier : Ingénieure
\`\`\``,
          `Algorithme Carte
Début
   Écrire("Nom : Awa Ndiaye")
   Écrire("Ville : Dakar")
   Écrire("Métier : Ingénieure")
Fin`, [''],
          { hints: ['Chaque Écrire affiche une ligne.', 'Il faut donc trois instructions Écrire.'], explain: 'Les instructions s’exécutent de haut en bas : l’ordre des lignes affichées suit l’ordre des `Écrire`.' }),
        ex('n1-calcul', 'La calculatrice', 1,
          `Sans faire le calcul toi-même, affiche :

- sur la première ligne, le résultat de **(17 + 25) × 3** ;
- sur la deuxième ligne, le résultat de **100 ÷ 8**.

L’ordinateur doit faire les calculs : écris les opérations dans \`Écrire\`, sans guillemets.`,
          `Algorithme Calculatrice
Début
   Écrire((17 + 25) * 3)
   Écrire(100 / 8)
Fin`, [''],
          { hints: ['La multiplication s’écrit *, la division /.', 'Sans parenthèses, 17 + 25 * 3 ne donne pas le bon résultat.'], explain: 'Les parenthèses forcent l’addition à se faire avant la multiplication. `100 / 8` donne un nombre à virgule : 12.5.' }),
        ex('n1-ticket', 'Le prix des tickets', 1,
          `Un ticket de bus coûte **200 F**. Affiche le prix de 7 tickets sous cette forme exacte, en laissant l’ordinateur calculer le total :

\`\`\`text
7 tickets = 1400 F
\`\`\``,
          `Algorithme Tickets
Début
   Écrire("7 tickets = ", 7 * 200, " F")
Fin`, [''],
          { hints: ['Écrire peut recevoir plusieurs éléments séparés par des virgules.', 'Écrire("7 tickets = ", ..., " F") : il reste à mettre le calcul au milieu.'], explain: 'On mélange du texte (entre guillemets) et un calcul (sans guillemets). Attention aux espaces : ils font partie du texte.' }),
      ],
      quiz: [
        qcm('Qu’est-ce qu’un algorithme ?', ['Un ordinateur très rapide', 'Une suite finie d’instructions précises qui résout un problème', 'Un langage de programmation américain', 'Un calcul compliqué'], 1, 'Un algorithme est une méthode : une suite finie et ordonnée d’instructions sans ambiguïté.'),
        qcm('Quelle instruction affiche le mot **Salut** ?', ['`Écrire(Salut)`', '`Écrire("Salut")`', '`"Salut"`', '`Afficher Salut"`'], 1, 'Le texte à afficher doit être entre guillemets. Sans guillemets, `Salut` serait pris pour le nom d’une variable.'),
        predict(`Algorithme Q
Début
   Écrire("3 + 4 = ", 3 + 4)
Fin`, 'Le premier élément est un texte (affiché tel quel), le second est un calcul.'),
        predict(`Algorithme Q
Début
   Écrire(2 + 3 * 4)
   Écrire((2 + 3) * 4)
Fin`, 'La multiplication passe avant l’addition, sauf si des parenthèses changent l’ordre.'),
        vf('Les instructions entre `Début` et `Fin` s’exécutent dans l’ordre, de haut en bas.', true, 'C’est la règle de base : la séquence.'),
      ],
      evalCode: ex('n1-eval', 'Le carré', 1,
        `Un carré a un côté de **12 m**. Affiche son périmètre puis son aire, calculés par l’ordinateur, sous cette forme :

\`\`\`text
Périmètre : 48 m
Aire : 144 m2
\`\`\``,
        `Algorithme Carre
Début
   Écrire("Périmètre : ", 4 * 12, " m")
   Écrire("Aire : ", 12 * 12, " m2")
Fin`, ['']),
    },

    // ───────────────────────── N2 ─────────────────────────
    {
      id: 'n2',
      title: 'Variables et saisie',
      summary: 'Ranger des valeurs dans des variables, les types, l’affectation et Lire.',
      lesson: `
## Une boîte avec une étiquette

Un algorithme a besoin de **retenir** des informations : l’âge de quelqu’un, un prix, un nom. Il les range dans des **variables**.

Imagine une boîte avec une étiquette collée dessus. L’étiquette, c’est le **nom** de la variable (\`age\`). Ce qu’il y a dedans, c’est sa **valeur** (17). Et la forme de la boîte, c’est son **type** : une boîte à nombres entiers n’accepte pas du texte.

## Déclarer ses variables

Avant de s’en servir, on **déclare** chaque variable dans la section \`Variables\`, avant \`Début\` :

\`\`\`algo norun
Algorithme Exemple
Variables
   age : entier
   prix : réel
   nom : chaîne
Début
   ...
Fin
\`\`\`

| Type | Contenu | Exemples |
|---|---|---|
| \`entier\` | nombre sans virgule | 17, -3, 2026 |
| \`réel\` | nombre à virgule | 3.14, 1250.5 |
| \`chaîne\` | texte | "Dakar", "Awa Diop" |
| \`caractère\` | un seul symbole | 'A', '7', '?' |
| \`booléen\` | vrai ou faux | Vrai, Faux |

On peut déclarer plusieurs variables du même type sur une ligne : \`a, b, c : entier\`.

## L’affectation : ←

Pour ranger une valeur dans une variable, on utilise la **flèche** \`←\` (dans l’atelier, tape \`<-\` : elle se transforme toute seule).

\`\`\`algo
Algorithme Affectation
Variables
   x, y : entier
Début
   x ← 5
   y ← x * 2
   x ← x + 1
   Écrire("x vaut ", x, " et y vaut ", y)
Fin
\`\`\`

On lit \`x ← x + 1\` ainsi : « x reçoit sa valeur actuelle plus 1 ». L’ordinateur **calcule d’abord la partie droite**, puis range le résultat dans la variable de gauche. L’ancienne valeur est écrasée.

:::attention ← n’est pas =
\`x ← 5\` est un ordre : « range 5 dans x ». Le signe \`=\` sert à **comparer** (on le verra au grade suivant). Écrire \`x = 5\` pour affecter est l’erreur la plus fréquente des débutants.
:::

## Lire : demander une valeur à l’utilisateur

\`Lire(age)\` met l’algorithme en pause : il attend qu’on tape une valeur, puis la range dans \`age\`. C’est ce qui rend un algorithme utile pour n’importe quelles données.

\`\`\`algo input=Fatou;19
Algorithme Presentation
Variables
   nom : chaîne
   age : entier
Début
   Écrire("Comment t’appelles-tu ?")
   Lire(nom)
   Écrire("Quel âge as-tu ?")
   Lire(age)
   Écrire("Bonjour ", nom, ", dans 10 ans tu auras ", age + 10, " ans.")
Fin
\`\`\`

:::astuce Les messages avant Lire
Le message « Comment t’appelles-tu ? » n’est pas obligatoire, mais il aide l’utilisateur. Dans les exercices, le correcteur reconnaît ces messages de saisie et ne les compte pas.
:::

## Bien nommer ses variables

- Un nom commence par une lettre, sans espace : \`prixTotal\` ou \`prix_total\`.
- Choisis des noms qui disent ce que la variable contient : \`moyenne\` plutôt que \`m\`.
- Les majuscules comptent : \`Age\` et \`age\` sont deux variables différentes. Garde la même écriture partout.
- Certains mots sont réservés au langage (\`Si\`, \`Pour\`, \`Fin\`…) : on ne peut pas les utiliser comme nom.

:::retenir
Une variable doit **recevoir une valeur avant d’être utilisée**. Sinon, l’atelier t’arrête avec le message « n’a pas encore reçu de valeur ».
:::
`,
      exercises: [
        ex('n2-bonjour', 'Bonjour personnalisé', 1,
          `Lis un prénom (une chaîne) puis affiche \`Bonjour <prénom> !\`.

**Entrée :** un prénom.
**Sortie :** une ligne.`,
          `Algorithme Bonjour
Variables
   prenom : chaîne
Début
   Lire(prenom)
   Écrire("Bonjour ", prenom, " !")
Fin`, ['Awa', 'Moussa Diop', 'Ndeye Fatou'],
          { hints: ['Déclare une variable de type chaîne dans la section Variables.', 'Lis-la avec Lire(prenom), puis affiche-la au milieu du texte.'], explain: 'On déclare, on lit, on affiche. Le prénom lu est collé entre « Bonjour » et « ! ».' }),
        ex('n2-somme', 'La somme', 1,
          `Lis deux nombres entiers puis affiche leur somme.

**Entrée :** deux entiers, un par ligne.
**Sortie :** leur somme.`,
          `Algorithme Somme
Variables
   a, b : entier
Début
   Lire(a)
   Lire(b)
   Écrire(a + b)
Fin`, ['3\n4', '-5\n12', '0\n0'],
          { gen: (r) => `${r.int(-1000, 1000)}\n${r.int(-1000, 1000)}`, hints: ['Il faut deux variables entières.', 'Après les deux Lire, affiche a + b.'], explain: 'Le calcul `a + b` peut se faire directement dans `Écrire`, ou dans une troisième variable.' }),
        ex('n2-double', 'Double et triple', 1,
          `Lis un entier \`n\` puis affiche son double et son triple sur deux lignes :

\`\`\`text
Double : ...
Triple : ...
\`\`\``,
          `Algorithme DoubleTriple
Variables
   n : entier
Début
   Lire(n)
   Écrire("Double : ", 2 * n)
   Écrire("Triple : ", 3 * n)
Fin`, ['7', '-12', '0'],
          { gen: (r) => `${r.int(-500, 500)}`, hints: ['Un seul Lire, deux Écrire.'] }),
        ex('n2-rectangle', 'Le terrain rectangulaire', 1,
          `Lis la longueur puis la largeur d’un terrain (des réels, en mètres). Affiche son périmètre et son aire :

\`\`\`text
Périmètre : ...
Aire : ...
\`\`\``,
          `Algorithme Terrain
Variables
   longueur, largeur : réel
Début
   Lire(longueur)
   Lire(largeur)
   Écrire("Périmètre : ", 2 * (longueur + largeur))
   Écrire("Aire : ", longueur * largeur)
Fin`, ['20\n15', '12.5\n8', '3\n3'],
          { gen: (r) => `${r.int(1, 400) / 2}\n${r.int(1, 400) / 2}`, hints: ['Périmètre d’un rectangle : 2 × (longueur + largeur).', 'Déclare des réels : les dimensions peuvent avoir une virgule.'] }),
        ex('n2-age', 'En 2030', 1,
          `Lis une année de naissance puis affiche l’âge qu’aura la personne en 2030 :

\`\`\`text
En 2030, tu auras 24 ans.
\`\`\``,
          `Algorithme Age2030
Variables
   annee : entier
Début
   Lire(annee)
   Écrire("En 2030, tu auras ", 2030 - annee, " ans.")
Fin`, ['2006', '1990', '2020'],
          { gen: (r) => `${r.int(1950, 2025)}`, hints: ['L’âge en 2030, c’est 2030 moins l’année de naissance.'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Variables
   x, y : entier
Début
   x ← 5
   y ← x + 2
   x ← y * 2
   Écrire(x, " ", y)
Fin`, 'Suis les valeurs ligne par ligne : x = 5, puis y = 7, puis x = 14.'),
        qcm('Quel type choisir pour le prix d’un kilo de riz, 487.5 F ?', ['entier', 'réel', 'booléen', 'caractère'], 1, 'Un nombre à virgule se range dans un réel.'),
        qcm('Que fait l’instruction `Lire(age)` ?', ['Elle affiche la valeur de age', 'Elle attend une valeur tapée par l’utilisateur et la range dans age', 'Elle vérifie que age est un entier', 'Elle efface age'], 1, '`Lire` attend une saisie et la range dans la variable.'),
        predict(`Algorithme Q
Variables
   a, b : entier
Début
   a ← 3
   b ← 8
   a ← b
   b ← a
   Écrire(a, " ", b)
Fin`, 'Piège classique : après `a ← b`, l’ancienne valeur de a (3) est perdue. Ensuite `b ← a` remet 8 dans b.'),
        qcm('Quelle écriture range 10 dans la variable `total` ?', ['`total = 10`', '`10 ← total`', '`total ← 10`', '`total : 10`'], 2, 'La flèche pointe vers la variable qui reçoit la valeur.'),
      ],
      evalCode: ex('n2-eval', 'Euros en francs CFA', 1,
        `Un euro vaut **655.957 F CFA**. Lis une somme en euros (un réel) et affiche sa valeur en francs CFA :

\`\`\`text
10 euros = 6559.57 F CFA
\`\`\``,
        `Algorithme Conversion
Variables
   euros : réel
Début
   Lire(euros)
   Écrire(euros, " euros = ", euros * 655.957, " F CFA")
Fin`, ['10', '2.5', '100'], { gen: (r) => `${r.int(1, 2000)}` }),
    },

    // ───────────────────────── N3 ─────────────────────────
    {
      id: 'n3',
      title: 'Calculer comme un pro',
      summary: 'Division entière et reste, fonctions mathématiques, constantes et échange de variables.',
      lesson: `
## Partager des mangues : div et mod

Tu as 17 mangues à partager entre 5 enfants. Chacun en reçoit 3, et il en reste 2. En algorithmique, deux opérateurs font ce calcul :

- \`17 div 5\` vaut **3** : le **quotient** de la division entière ;
- \`17 mod 5\` vaut **2** : le **reste**.

\`\`\`algo
Algorithme Mangues
Début
   Écrire("Chaque enfant reçoit ", 17 div 5, " mangues")
   Écrire("Il en reste ", 17 mod 5)
Fin
\`\`\`

\`mod\` est un outil précieux :

| Calcul | Ce qu’il donne | Exemple |
|---|---|---|
| \`n mod 2\` | 0 si n est pair, 1 s’il est impair | \`14 mod 2\` vaut 0 |
| \`n mod 10\` | le dernier chiffre de n | \`2026 mod 10\` vaut 6 |
| \`n div 10\` | n sans son dernier chiffre | \`2026 div 10\` vaut 202 |
| \`s div 60\` et \`s mod 60\` | minutes et secondes restantes | 135 s = 2 min 15 s |

:::attention div et mod ne marchent qu’avec des entiers
Pour une division « à virgule », on utilise \`/\`. \`7 / 2\` vaut 3.5 alors que \`7 div 2\` vaut 3.
:::

## Les puissances et les fonctions mathématiques

\`2 ^ 10\` signifie 2 à la puissance 10 (1024). Le langage connaît aussi des **fonctions prédéfinies** :

| Fonction | Rôle | Exemple |
|---|---|---|
| \`Racine(x)\` | racine carrée | \`Racine(16)\` vaut 4 |
| \`Abs(x)\` | valeur absolue | \`Abs(-7)\` vaut 7 |
| \`Arrondi(x, n)\` | arrondi à n chiffres après la virgule | \`Arrondi(3.14159, 2)\` vaut 3.14 |
| \`Ent(x)\` | partie entière | \`Ent(7.9)\` vaut 7 |
| \`Plafond(x)\` | entier supérieur | \`Plafond(7.1)\` vaut 8 |

La liste complète est dans l’**aide-mémoire**.

## Les constantes

Une valeur qui ne change jamais (un taux, une conversion) se déclare dans la section \`Constantes\`, avant les variables. Si on essaie de la modifier, l’algorithme s’arrête avec une erreur : c’est une protection.

\`\`\`algo input=25000
Algorithme PrixTTC
Constantes
   TVA = 0.18
Variables
   ht : réel
Début
   Lire(ht)
   Écrire("Prix TTC : ", ht * (1 + TVA))
Fin
\`\`\`

## Le grand classique : échanger deux variables

On veut échanger le contenu de \`a\` et \`b\`. La première idée ne marche pas :

\`\`\`algo
Algorithme MauvaisEchange
Variables
   a, b : entier
Début
   a ← 3
   b ← 8
   a ← b
   b ← a
   Écrire("a = ", a, ", b = ", b)
Fin
\`\`\`

Après \`a ← b\`, l’ancienne valeur de \`a\` est **écrasée** : elle est perdue. La solution est une **variable temporaire**, comme quand on échange le contenu de deux verres avec un troisième verre vide :

\`\`\`algo
Algorithme Echange
Variables
   a, b, temp : entier
Début
   a ← 3
   b ← 8
   temp ← a
   a ← b
   b ← temp
   Écrire("a = ", a, ", b = ", b)
Fin
\`\`\`

:::astuce Suis tes variables à la main
Dans l’atelier, le bouton **Pas à pas** exécute une ligne à la fois et montre les valeurs de chaque variable. C’est le meilleur moyen de comprendre ce qui se passe.
:::
`,
      exercises: [
        ex('n3-mangues', 'Le partage des mangues', 1,
          `Lis le nombre de mangues puis le nombre d’enfants (des entiers, au moins 1 enfant). Affiche :

\`\`\`text
Chaque enfant reçoit 3 mangues, il en reste 2.
\`\`\``,
          `Algorithme Partage
Variables
   mangues, enfants : entier
Début
   Lire(mangues)
   Lire(enfants)
   Écrire("Chaque enfant reçoit ", mangues div enfants, " mangues, il en reste ", mangues mod enfants, ".")
Fin`, ['17\n5', '40\n8', '3\n7'],
          { gen: (r) => `${r.int(0, 500)}\n${r.int(1, 30)}`, hints: ['Le quotient s’obtient avec div, le reste avec mod.'] }),
        ex('n3-hms', 'Heures, minutes, secondes', 2,
          `Lis une durée en secondes (un entier). Affiche-la en heures, minutes et secondes :

\`\`\`text
1 h 2 min 5 s
\`\`\`

pour 3725 secondes.`,
          `Algorithme Duree
Variables
   total, h, m, s : entier
Début
   Lire(total)
   h ← total div 3600
   m ← (total mod 3600) div 60
   s ← total mod 60
   Écrire(h, " h ", m, " min ", s, " s")
Fin`, ['3725', '59', '86399'],
          { gen: (r) => `${r.int(0, 200000)}`, hints: ['Une heure = 3600 secondes.', 'Ce qui reste après les heures : total mod 3600. Dans ce reste, combien de minutes ?'], explain: 'On retire d’abord les heures (div 3600), puis on travaille sur le reste (mod 3600) pour trouver les minutes. Les secondes sont simplement `total mod 60`.' }),
        ex('n3-echange', 'L’échange', 1,
          `Lis deux entiers \`a\` puis \`b\`. **Échange** leurs valeurs à l’aide d’une variable temporaire, puis affiche :

\`\`\`text
a = 8, b = 3
\`\`\`

si on a lu 3 puis 8.`,
          `Algorithme Echange
Variables
   a, b, temp : entier
Début
   Lire(a)
   Lire(b)
   temp ← a
   a ← b
   b ← temp
   Écrire("a = ", a, ", b = ", b)
Fin`, ['3\n8', '-1\n100', '5\n5'],
          { gen: (r) => `${r.int(-99, 99)}\n${r.int(-99, 99)}`, hints: ['Garde une copie de a dans temp avant de l’écraser.'] }),
        ex('n3-chiffres', 'Les chiffres d’un nombre', 2,
          `Lis un entier de **trois chiffres** (entre 100 et 999). Affiche ses chiffres :

\`\`\`text
Centaines : 4
Dizaines : 7
Unités : 2
\`\`\`

pour 472.`,
          `Algorithme Chiffres
Variables
   n : entier
Début
   Lire(n)
   Écrire("Centaines : ", n div 100)
   Écrire("Dizaines : ", (n div 10) mod 10)
   Écrire("Unités : ", n mod 10)
Fin`, ['472', '100', '999'],
          { gen: (r) => `${r.int(100, 999)}`, hints: ['Le dernier chiffre : n mod 10.', 'Pour les dizaines, enlève d’abord le dernier chiffre (n div 10), puis prends le dernier chiffre du résultat.'] }),
        ex('n3-hypotenuse', 'L’hypoténuse', 2,
          `Lis les deux côtés de l’angle droit d’un triangle rectangle (des réels). Affiche la longueur de l’hypoténuse **arrondie à 2 chiffres après la virgule**.

Rappel (Pythagore) : hypoténuse = √(a² + b²).`,
          `Algorithme Pythagore
Variables
   a, b : réel
Début
   Lire(a)
   Lire(b)
   Écrire(Arrondi(Racine(a ^ 2 + b ^ 2), 2))
Fin`, ['3\n4', '1\n1', '2.5\n6'],
          { gen: (r) => `${r.int(1, 99)}\n${r.int(1, 99)}`, hints: ['Racine(x) calcule la racine carrée.', 'Arrondi(x, 2) garde 2 chiffres après la virgule.'] }),
        ex('n3-ttc', 'Prix TTC', 1,
          `La TVA au Sénégal est de **18 %**. Déclare-la en constante. Lis un prix hors taxe (un réel) et affiche :

\`\`\`text
TVA : 4500
Prix TTC : 29500
\`\`\`

pour un prix hors taxe de 25000.`,
          `Algorithme TTC
Constantes
   TVA = 0.18
Variables
   ht : réel
Début
   Lire(ht)
   Écrire("TVA : ", ht * TVA)
   Écrire("Prix TTC : ", ht + ht * TVA)
Fin`, ['25000', '1000', '1250.5'],
          { gen: (r) => `${r.int(1, 1000) * 50}`, hints: ['Déclare TVA = 0.18 dans la section Constantes.', 'Montant de la TVA = prix HT × TVA.'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Début
   Écrire(17 div 5, " ", 17 mod 5)
   Écrire(20 div 4, " ", 20 mod 4)
Fin`, '17 = 5 × 3 + 2 et 20 = 4 × 5 + 0.'),
        qcm('Quelle expression vaut 0 exactement quand l’entier `n` est pair ?', ['`n div 2`', '`n mod 2`', '`n / 2`', '`2 mod n`'], 1, 'Un nombre pair est divisible par 2 : le reste de sa division par 2 est 0.'),
        predict(`Algorithme Q
Variables
   n : entier
Début
   n ← 2026
   Écrire(n mod 10)
   Écrire(n div 10)
   Écrire((n div 10) mod 10)
Fin`, '`mod 10` donne le dernier chiffre ; `div 10` le retire.'),
        predict(`Algorithme Q
Début
   Écrire(2 + 3 * 2 ^ 2)
Fin`, 'La puissance d’abord (4), puis la multiplication (12), puis l’addition (14).'),
        qcm('Pour échanger `a` et `b`, laquelle de ces suites d’instructions est correcte ?', ['`a ← b` puis `b ← a`', '`temp ← a`, `a ← b`, `b ← temp`', '`temp ← a`, `b ← a`, `a ← temp`', '`a ← b + a`'], 1, 'La variable temporaire sauve la valeur de a avant qu’elle ne soit écrasée.'),
      ],
      evalCode: ex('n3-eval', 'Le rendu en billets', 2,
        `Lis une somme en francs CFA (un entier). Décompose-la en billets de 10 000, 5 000, 2 000 et 1 000, en prenant toujours le plus gros billet possible, et affiche :

\`\`\`text
10000 : 2
5000 : 1
2000 : 1
1000 : 1
Reste : 750
\`\`\`

pour 28750.`,
        `Algorithme Billets
Variables
   s : entier
Début
   Lire(s)
   Écrire("10000 : ", s div 10000)
   s ← s mod 10000
   Écrire("5000 : ", s div 5000)
   s ← s mod 5000
   Écrire("2000 : ", s div 2000)
   s ← s mod 2000
   Écrire("1000 : ", s div 1000)
   Écrire("Reste : ", s mod 1000)
Fin`, ['28750', '1000', '999'], { gen: (r) => `${r.int(0, 100000)}` }),
    },
  ],

  exam: {
    intro: 'Trois problèmes à résoudre avec ce que tu sais : variables, Lire, Écrire, calculs, div et mod. Pas encore de Si ni de boucles : il faudra être astucieux.',
    problems: [
      ex('novice-x1', 'La somme des chiffres', 2,
        `Lis un entier de **quatre chiffres** (entre 1000 et 9999) et affiche la **somme de ses chiffres**.

Pour 2026, l’algorithme affiche \`10\` (2 + 0 + 2 + 6).`,
        `Algorithme SommeChiffres
Variables
   n, s : entier
Début
   Lire(n)
   s ← n mod 10
   n ← n div 10
   s ← s + n mod 10
   n ← n div 10
   s ← s + n mod 10
   n ← n div 10
   s ← s + n
   Écrire(s)
Fin`, ['2026', '1000', '9999', '4815'],
        { gen: (r) => `${r.int(1000, 9999)}`, random: 4, hints: [], explain: 'On prélève le dernier chiffre avec `mod 10`, puis on le retire avec `div 10`, quatre fois de suite.' }),
      ex('novice-x2', 'La durée du chantier', 3,
        `Un chef de chantier note la durée des travaux en **minutes**. Lis cette durée (un entier) et affiche-la en jours, heures et minutes :

\`\`\`text
3 jours, 4 heures, 25 minutes
\`\`\`

pour 4585 minutes. Une journée compte 24 heures.`,
        `Algorithme Chantier
Variables
   t, j, h, m : entier
Début
   Lire(t)
   j ← t div 1440
   h ← (t mod 1440) div 60
   m ← t mod 60
   Écrire(j, " jours, ", h, " heures, ", m, " minutes")
Fin`, ['4585', '59', '1440', '100000'],
        { gen: (r) => `${r.int(0, 500000)}`, random: 4, explain: 'Une journée vaut 24 × 60 = 1440 minutes. On extrait les jours, puis on travaille sur le reste.' }),
      ex('novice-x3', 'Le dosage du béton', 3,
        `Pour couler une dalle, il faut **350 kg de ciment par m³** de béton. Le ciment est vendu en **sacs de 50 kg**, et on ne peut pas acheter un demi-sac.

Lis la longueur, la largeur et l’épaisseur de la dalle (trois réels, en mètres). Affiche :

\`\`\`text
Volume : 2.4 m3
Ciment : 840 kg
Sacs : 17
\`\`\`

- le volume, **arrondi à 2 chiffres** après la virgule ;
- la masse de ciment en kg, calculée avec le volume arrondi puis **arrondie à l’entier** ;
- le nombre de sacs nécessaires : il faut assez de sacs pour couvrir toute la masse (840 kg demandent 17 sacs, car 16 sacs ne font que 800 kg).`,
        `Algorithme Beton
Constantes
   DOSAGE = 350
   SAC = 50
Variables
   l, w, e, v : réel
   ciment, sacs : entier
Début
   Lire(l)
   Lire(w)
   Lire(e)
   v ← Arrondi(l * w * e, 2)
   ciment ← Arrondi(v * DOSAGE)
   sacs ← (ciment + SAC - 1) div SAC
   Écrire("Volume : ", v, " m3")
   Écrire("Ciment : ", ciment, " kg")
   Écrire("Sacs : ", sacs)
Fin`, ['4\n4\n0.15', '5\n4\n0.2', '10\n6\n0.12', '1\n1\n0.1'],
        { gen: (r) => `${r.int(2, 40) / 2}\n${r.int(2, 30) / 2}\n${r.pick([0.1, 0.12, 0.15, 0.2, 0.25])}`, random: 4, explain: 'Pour arrondir au sac supérieur sans Si, on peut utiliser `Plafond(ciment / 50)` ou l’astuce `(ciment + 49) div 50` : on ajoute « presque un sac » avant la division entière.' }),
    ],
  },
};
