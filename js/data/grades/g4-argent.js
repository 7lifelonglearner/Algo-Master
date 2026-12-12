import { ex, qcm, predict, vf } from '../helpers.js';

const L = (arr) => `${arr.length}\n${arr.join('\n')}`;
const WORDS = ['dakar', 'kayak', 'radar', 'algorithme', 'baobab', 'teranga', 'senegal', 'niveau', 'ressasser', 'thies', 'saintlouis', 'ziguinchor', 'ete', 'programme', 'rotor', 'casamance'];

export default {
  id: 'argent',
  name: 'Argent',
  mineral: 'Lingot d’argent',
  motto: 'Un bon algorithme se découpe en petites pièces réutilisables. Tu apprends les fonctions, les procédures, le travail sur le texte et la récursivité.',
  inspiration: 'arbre',
  levels: [
    // ───────────────────────── Ar1 ─────────────────────────
    {
      id: 'ar1',
      title: 'Les fonctions',
      summary: 'Écrire ses propres fonctions : paramètres, valeur de retour, variables locales.',
      lesson: `
## Donner un nom à un calcul

Tu utilises déjà des fonctions toutes faites : \`Racine(x)\`, \`Abs(x)\`, \`Longueur(ch)\`. Tu leur donnes une valeur, elles te **renvoient** un résultat. Tu vas maintenant écrire les tiennes.

\`\`\`algo input=7
Algorithme Carres

Fonction Carre(x : entier) : entier
Début
   Retourner x * x
FinFonction

Variables
   n : entier
Début
   Lire(n)
   Écrire("Le carré de ", n, " est ", Carre(n))
   Écrire("Le carré de ", n + 1, " est ", Carre(n + 1))
Fin
\`\`\`

- \`Fonction Carre(x : entier) : entier\` : le nom, les **paramètres** avec leur type, puis le **type du résultat**.
- \`Retourner\` renvoie la valeur et termine la fonction.
- On **appelle** la fonction en écrivant son nom avec des valeurs entre parenthèses : \`Carre(n)\`. Ces valeurs s’appellent les **arguments**.

## Pourquoi c’est précieux

- **Ne pas se répéter** : un calcul écrit une fois sert partout.
- **Lire facilement** : \`Si EstPremier(n) Alors\` se comprend tout de suite.
- **Tester séparément** : chaque fonction se vérifie toute seule.

## Variables locales

Une fonction peut avoir ses propres variables, déclarées entre son en-tête et son \`Début\`. Elles n’existent que pendant l’appel : c’est son espace de travail privé.

\`\`\`algo input=12
Algorithme Diviseurs

Fonction NbDiviseurs(n : entier) : entier
Variables
   d, c : entier
Début
   c ← 0
   Pour d de 1 à n Faire
      Si n mod d = 0 Alors
         c ← c + 1
      FinSi
   FinPour
   Retourner c
FinFonction

Variables
   x : entier
Début
   Lire(x)
   Écrire(x, " a ", NbDiviseurs(x), " diviseurs")
Fin
\`\`\`

:::attention Chacun chez soi
Les variables de l’algorithme principal ne sont **pas visibles** dans une fonction, et inversement. Pour donner une information à une fonction, on la passe en **paramètre**. C’est une protection : une fonction ne peut pas modifier par erreur les variables des autres.
:::

## Les fonctions booléennes

Une fonction peut retourner Vrai ou Faux. On peut alors l’utiliser directement dans un Si :

\`\`\`algo norun
Fonction EstPair(n : entier) : booléen
Début
   Retourner n mod 2 = 0
FinFonction
\`\`\`

:::astuce Pas à pas dans les fonctions
Le bouton **Pas à pas** entre dans les fonctions : l’onglet Variables montre alors un nouveau cadre pour l’appel en cours. **Sauter** exécute un appel d’un coup sans y entrer.
:::
`,
      exercises: [
        ex('ar1-cube', 'La fonction Cube', 1,
          `Écris une fonction \`Cube(x : entier) : entier\` qui renvoie x³. Dans l’algorithme principal, lis un entier et affiche son cube en appelant ta fonction.`,
          `Algorithme Cubes

Fonction Cube(x : entier) : entier
Début
   Retourner x * x * x
FinFonction

Variables
   n : entier
Début
   Lire(n)
   Écrire(Cube(n))
Fin`, ['3', '-2', '0'],
          { gen: (r) => `${r.int(-200, 200)}`, hints: ['La fonction se place avant le bloc Variables de l’algorithme principal.', 'Retourner x * x * x'] }),
        ex('ar1-pairs', 'Compter les pairs', 2,
          `Écris une fonction \`EstPair(n : entier) : booléen\`. Puis lis \`n\` et \`n\` entiers, et affiche combien sont pairs, en utilisant ta fonction.`,
          `Algorithme Pairs

Fonction EstPair(n : entier) : booléen
Début
   Retourner n mod 2 = 0
FinFonction

Variables
   n, i, x, c : entier
Début
   Lire(n)
   c ← 0
   Pour i de 1 à n Faire
      Lire(x)
      Si EstPair(x) Alors
         c ← c + 1
      FinSi
   FinPour
   Écrire(c)
Fin`, [L([4, 7, 10, 3, 0]), L([1]), L([-2, 2])],
          { gen: (r) => L(r.list(r.int(1, 15), -50, 50)), hints: ['Retourner n mod 2 = 0', 'Si EstPair(x) Alors …'] }),
        ex('ar1-max3', 'Max de trois avec Max2', 2,
          `Écris une fonction \`Max2(a, b : entier) : entier\`. Lis trois entiers et affiche le plus grand en appelant **uniquement** \`Max2\` (indice : une fonction peut recevoir le résultat d’une autre).`,
          `Algorithme Maximum3

Fonction Max2(a, b : entier) : entier
Début
   Si a > b Alors
      Retourner a
   FinSi
   Retourner b
FinFonction

Variables
   x, y, z : entier
Début
   Lire(x)
   Lire(y)
   Lire(z)
   Écrire(Max2(Max2(x, y), z))
Fin`, ['3\n9\n5', '7\n7\n1', '-4\n-8\n-1'],
          { gen: (r) => `${r.int(-99, 99)}\n${r.int(-99, 99)}\n${r.int(-99, 99)}`, hints: ['Max2(Max2(x, y), z)'] }),
        ex('ar1-premiers', 'Les nombres premiers d’un intervalle', 2,
          `Écris une fonction \`EstPremier(n : entier) : booléen\`. Lis deux entiers \`a\` et \`b\` (1 ≤ a ≤ b ≤ 5000) et affiche, sur une ligne, tous les nombres premiers entre \`a\` et \`b\` inclus (ligne vide s’il n’y en a pas).`,
          `Algorithme Premiers

Fonction EstPremier(n : entier) : booléen
Variables
   d : entier
Début
   Si n < 2 Alors
      Retourner Faux
   FinSi
   d ← 2
   TantQue d * d <= n Faire
      Si n mod d = 0 Alors
         Retourner Faux
      FinSi
      d ← d + 1
   FinTantQue
   Retourner Vrai
FinFonction

Variables
   a, b, k : entier
Début
   Lire(a)
   Lire(b)
   Pour k de a à b Faire
      Si EstPremier(k) Alors
         ÉcrireSansRetour(k, " ")
      FinSi
   FinPour
   Écrire("")
Fin`, ['1\n30', '14\n16', '97\n97', '4900\n5000'],
          { gen: (r) => { const a = r.int(1, 4800); return `${a}\n${a + r.int(0, 200)}`; }, hints: ['Retourner peut s’utiliser au milieu d’une boucle : la fonction s’arrête aussitôt.', '1 n’est pas premier.'] }),
        ex('ar1-fahrenheit', 'Celsius en Fahrenheit', 1,
          `Écris une fonction \`VersFahrenheit(c : réel) : réel\` (F = C × 9 / 5 + 32). Lis \`n\` puis \`n\` températures en °C et affiche chacune convertie, une par ligne.`,
          `Algorithme Conversion

Fonction VersFahrenheit(c : réel) : réel
Début
   Retourner c * 9 / 5 + 32
FinFonction

Variables
   n, i : entier
   t : réel
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(t)
      Écrire(VersFahrenheit(t))
   FinPour
Fin`, [L([0, 100, 37, -40]), L([25.5])],
          { gen: (r) => L(r.list(r.int(1, 8), -30, 45)), hints: ['Retourner c * 9 / 5 + 32'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Fonction Double(x : entier) : entier
Début
   Retourner 2 * x
FinFonction
Début
   Écrire(Double(Double(3)) + 1)
Fin`, 'Double(3) = 6, Double(6) = 12, plus 1.'),
        qcm('Dans `Fonction Moyenne(a, b : réel) : réel`, que désigne le dernier `réel` ?', ['Le type de a', 'Le type de b', 'Le type de la valeur retournée', 'Une variable locale'], 2, 'Après les parenthèses, on indique le type du résultat.'),
        qcm('Que se passe-t-il quand une fonction exécute `Retourner` ?', ['Elle continue jusqu’au FinFonction', 'Elle s’arrête et renvoie la valeur', 'Elle affiche la valeur', 'Elle recommence depuis le début'], 1, 'Retourner termine immédiatement l’appel.'),
        predict(`Algorithme Q
Fonction F(n : entier) : entier
Début
   Si n > 10 Alors
      Retourner n - 10
   FinSi
   Retourner n + 10
FinFonction
Début
   Écrire(F(15), " ", F(4))
Fin`, 'F(15) passe dans le Si ; F(4) non.'),
        vf('Une fonction peut lire directement les variables déclarées dans l’algorithme principal.', false, 'Elles ne sont pas visibles : on les passe en paramètres.'),
      ],
      evalCode: ex('ar1-eval', 'Les nombres parfaits', 3,
        `Un nombre est **parfait** s’il est égal à la somme de ses diviseurs autres que lui-même (6 = 1 + 2 + 3). Écris une fonction \`SommeDiviseurs(n : entier) : entier\`. Lis \`m\` (au plus 10 000) et affiche, sur une ligne, les nombres parfaits de 2 à \`m\`.`,
        `Algorithme Parfaits

Fonction SommeDiviseurs(n : entier) : entier
Variables
   d, s : entier
Début
   s ← 1
   d ← 2
   TantQue d * d <= n Faire
      Si n mod d = 0 Alors
         s ← s + d
         Si d <> n div d Alors
            s ← s + n div d
         FinSi
      FinSi
      d ← d + 1
   FinTantQue
   Retourner s
FinFonction

Variables
   m, k : entier
Début
   Lire(m)
   Pour k de 2 à m Faire
      Si SommeDiviseurs(k) = k Alors
         ÉcrireSansRetour(k, " ")
      FinSi
   FinPour
   Écrire("")
Fin`, ['30', '500', '10000', '5'], { limit: 4_000_000 }),
    },

    // ───────────────────────── Ar2 ─────────────────────────
    {
      id: 'ar2',
      title: 'Procédures et paramètres',
      summary: 'Procédures, passage par valeur ou par référence (Var), tableaux en paramètres.',
      lesson: `
## Agir plutôt que calculer

Une **procédure** est une fonction qui ne renvoie pas de valeur : elle **fait** quelque chose (afficher, modifier). On l’appelle seule sur sa ligne.

\`\`\`algo
Algorithme Cadre

Procédure Ligne(n : entier)
Variables
   i : entier
Début
   Pour i de 1 à n Faire
      ÉcrireSansRetour("=")
   FinPour
   Écrire("")
FinProcédure

Début
   Ligne(20)
   Écrire("  ALGO MASTER")
   Ligne(20)
Fin
\`\`\`

## Copie ou original ?

Par défaut, un paramètre reçoit une **copie** de la valeur : la procédure peut la modifier, l’original ne bouge pas. C’est le **passage par valeur**.

Pour qu’une procédure modifie la variable de l’appelant, on met **\`Var\`** devant le paramètre : c’est le **passage par référence**. Le paramètre devient un autre nom pour la variable d’origine.

\`\`\`algo
Algorithme Echange

Procédure Echanger(Var a : entier, Var b : entier)
Variables
   t : entier
Début
   t ← a
   a ← b
   b ← t
FinProcédure

Variables
   x, y : entier
Début
   x ← 3
   y ← 8
   Echanger(x, y)
   Écrire("x = ", x, ", y = ", y)
Fin
\`\`\`

Essaie d’enlever les deux \`Var\` : l’échange se fait sur des copies, et x et y restent inchangés. Avec \`Var\`, il faut évidemment passer une **variable** (pas \`3 + 4\`).

:::retenir Les tableaux ne sont jamais copiés
Un tableau passé à une fonction ou une procédure est toujours transmis **par référence** : les modifications faites dans la procédure touchent le tableau d’origine. On peut écrire le paramètre sans taille : \`T : tableau de entier\`, et passer la taille utile en second paramètre.
:::

\`\`\`algo
Algorithme Tableaux

Procédure Remplir(T : tableau de entier, n : entier)
Variables
   i : entier
Début
   Pour i de 1 à n Faire
      T[i] ← i * 10
   FinPour
FinProcédure

Procédure AfficherTab(T : tableau de entier, n : entier)
Variables
   i : entier
Début
   Pour i de 1 à n Faire
      ÉcrireSansRetour(T[i], " ")
   FinPour
   Écrire("")
FinProcédure

Variables
   A : tableau[1..5] de entier
Début
   Remplir(A, 5)
   AfficherTab(A, 5)
Fin
\`\`\`

## Renvoyer plusieurs résultats

Une fonction ne retourne qu’une valeur. Pour en produire plusieurs (le quotient **et** le reste), on écrit une procédure avec plusieurs paramètres \`Var\` qui servent de sorties.
`,
      exercises: [
        ex('ar2-echange', 'Échanger avec une procédure', 1,
          `Écris la procédure \`Echanger(Var a, Var b : entier)\`. Lis deux entiers, échange-les avec ta procédure et affiche \`a = …, b = …\`.`,
          `Algorithme Echange

Procédure Echanger(Var a, b : entier)
Variables
   t : entier
Début
   t ← a
   a ← b
   b ← t
FinProcédure

Variables
   a, b : entier
Début
   Lire(a)
   Lire(b)
   Echanger(a, b)
   Écrire("a = ", a, ", b = ", b)
Fin`, ['3\n8', '-1\n100'], { gen: (r) => `${r.int(-99, 99)}\n${r.int(-99, 99)}`, hints: ['Un Var devant les paramètres concernés (Var a, b : entier les couvre tous les deux).'] }),
        ex('ar2-trier3', 'Trier trois nombres', 2,
          `Écris une procédure \`Trier3(Var a, b, c : entier)\` qui range les trois variables par ordre croissant en utilisant \`Echanger\`. Lis trois entiers, trie-les et affiche-les sur une ligne séparés par une espace.`,
          `Algorithme Tri3

Procédure Echanger(Var a, b : entier)
Variables
   t : entier
Début
   t ← a
   a ← b
   b ← t
FinProcédure

Procédure Trier3(Var a, b, c : entier)
Début
   Si a > b Alors
      Echanger(a, b)
   FinSi
   Si b > c Alors
      Echanger(b, c)
   FinSi
   Si a > b Alors
      Echanger(a, b)
   FinSi
FinProcédure

Variables
   x, y, z : entier
Début
   Lire(x)
   Lire(y)
   Lire(z)
   Trier3(x, y, z)
   Écrire(x, " ", y, " ", z)
Fin`, ['3\n1\n2', '9\n8\n7', '5\n5\n1'], { gen: (r) => `${r.int(-50, 50)}\n${r.int(-50, 50)}\n${r.int(-50, 50)}`, random: 5, hints: ['Trois comparaisons suffisent : (a, b), puis (b, c), puis à nouveau (a, b).', 'Une procédure peut appeler une autre procédure.'] }),
        ex('ar2-doubler', 'Doubler un tableau', 2,
          `Écris une procédure \`AfficherTab(T : tableau de entier, n : entier)\` qui affiche les \`n\` premières cases sur une ligne, et une procédure \`Doubler(T : tableau de entier, n : entier)\` qui double chaque case. Lis \`n\` et \`n\` entiers, affiche le tableau, double-le, puis affiche-le à nouveau.`,
          `Algorithme Doubles

Procédure AfficherTab(T : tableau de entier, n : entier)
Variables
   i : entier
Début
   Pour i de 1 à n Faire
      ÉcrireSansRetour(T[i], " ")
   FinPour
   Écrire("")
FinProcédure

Procédure Doubler(T : tableau de entier, n : entier)
Variables
   i : entier
Début
   Pour i de 1 à n Faire
      T[i] ← 2 * T[i]
   FinPour
FinProcédure

Variables
   n, i : entier
   A : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(A[i])
   FinPour
   AfficherTab(A, n)
   Doubler(A, n)
   AfficherTab(A, n)
Fin`, [L([1, 2, 3]), L([-5]), L([0, 7])], { gen: (r) => L(r.list(r.int(1, 10), -50, 50)), hints: ['Un tableau en paramètre n’est pas copié : Doubler modifie bien le tableau de l’algorithme principal.'] }),
        ex('ar2-division', 'La division euclidienne', 2,
          `Écris une procédure \`Diviser(a, b : entier ; Var q, r : entier)\` qui calcule le quotient et le reste de a par b **par soustractions successives** (sans div ni mod). Lis \`a\` (positif ou nul) et \`b\` (strictement positif), puis affiche \`q = …, r = …\`.`,
          `Algorithme Division

Procédure Diviser(a, b : entier ; Var q, r : entier)
Début
   q ← 0
   r ← a
   TantQue r >= b Faire
      r ← r - b
      q ← q + 1
   FinTantQue
FinProcédure

Variables
   a, b, q, r : entier
Début
   Lire(a)
   Lire(b)
   Diviser(a, b, q, r)
   Écrire("q = ", q, ", r = ", r)
Fin`, ['17\n5', '3\n7', '100\n10', '0\n4'], { gen: (r) => `${r.int(0, 3000)}\n${r.int(1, 60)}`, hints: ['Tant que le reste est au moins égal à b, retire b et compte une fois de plus.', 'q et r sont des paramètres Var : ce sont les sorties.'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Procédure Ajouter(x : entier)
Début
   x ← x + 10
FinProcédure
Variables
   a : entier
Début
   a ← 5
   Ajouter(a)
   Écrire(a)
Fin`, 'Sans Var, la procédure modifie une copie : a ne change pas.'),
        predict(`Algorithme Q
Procédure Ajouter(Var x : entier)
Début
   x ← x + 10
FinProcédure
Variables
   a : entier
Début
   a ← 5
   Ajouter(a)
   Ajouter(a)
   Écrire(a)
Fin`, 'Avec Var, chaque appel modifie a : 5 + 10 + 10.'),
        qcm('Quel appel est impossible avec `Procédure P(Var x : entier)` ?', ['`P(a)`', '`P(T[3])`', '`P(a + 1)`', '`P(b)`'], 2, 'Un paramètre Var a besoin d’une variable où écrire, pas d’une valeur calculée.'),
        vf('Un tableau passé en paramètre est copié, la procédure ne peut donc pas le modifier.', false, 'Les tableaux sont toujours transmis par référence.'),
        qcm('Comment une procédure peut-elle « renvoyer » deux résultats ?', ['Avec deux Retourner', 'Avec deux paramètres Var', 'C’est impossible', 'Avec un Écrire'], 1, 'Chaque paramètre Var sert de sortie.'),
      ],
      evalCode: ex('ar2-eval', 'Minimum et maximum d’un coup', 2,
        `Écris une procédure \`MinMax(T : tableau de entier, n : entier ; Var mini, maxi : entier)\`. Lis \`n\` et \`n\` entiers, appelle ta procédure et affiche :

\`\`\`text
Min : -3
Max : 12
\`\`\``,
        `Algorithme Extremes

Procédure MinMax(T : tableau de entier, n : entier ; Var mini, maxi : entier)
Variables
   i : entier
Début
   mini ← T[1]
   maxi ← T[1]
   Pour i de 2 à n Faire
      Si T[i] < mini Alors
         mini ← T[i]
      FinSi
      Si T[i] > maxi Alors
         maxi ← T[i]
      FinSi
   FinPour
FinProcédure

Variables
   n, i, a, b : entier
   T : tableau[1..n] de entier
Début
   Lire(n)
   Pour i de 1 à n Faire
      Lire(T[i])
   FinPour
   MinMax(T, n, a, b)
   Écrire("Min : ", a)
   Écrire("Max : ", b)
Fin`, [L([4, -3, 12, 0]), L([7]), L([5, 5])], { gen: (r) => L(r.list(r.int(1, 15), -99, 99)) }),
    },

    // ───────────────────────── Ar3 ─────────────────────────
    {
      id: 'ar3',
      title: 'Les chaînes de caractères',
      summary: 'Parcourir un texte, extraire, transformer et comparer des chaînes.',
      lesson: `
## Un texte est un tableau de caractères

Une chaîne se parcourt comme un tableau : \`ch[1]\` est son premier caractère, \`ch[Longueur(ch)]\` le dernier.

\`\`\`algo input=Teranga
Algorithme Lettres
Variables
   mot : chaîne
   i : entier
Début
   Lire(mot)
   Écrire(mot, " a ", Longueur(mot), " lettres")
   Pour i de 1 à Longueur(mot) Faire
      Écrire("Lettre ", i, " : ", mot[i])
   FinPour
Fin
\`\`\`

## Les outils

| Outil | Résultat | Exemple |
|---|---|---|
| \`Longueur(ch)\` | nombre de caractères | \`Longueur("Thiès")\` vaut 5 |
| \`ch[i]\` | le i-ème caractère | \`"Dakar"[2]\` vaut \`a\` |
| \`a + b\` | concaténation (coller) | \`"Bon" + "jour"\` |
| \`SousChaîne(ch, d, l)\` | l caractères à partir de d | \`SousChaîne("Sénégal", 1, 3)\` vaut \`Sén\` |
| \`Majuscule(ch)\`, \`Minuscule(ch)\` | change la casse | \`Majuscule("awa")\` vaut \`AWA\` |
| \`Position(ch, motif)\` | position du motif (0 si absent) | \`Position("Dakar", "ka")\` vaut 3 |
| \`Code(c)\`, \`Car(n)\` | code d’un caractère et inversement | \`Code("A")\` vaut 65, \`Car(66)\` vaut \`B\` |

## Construire une chaîne

On part d’une chaîne vide \`""\` et on ajoute des morceaux, comme un accumulateur :

\`\`\`algo input=algorithme
Algorithme Envers
Variables
   mot, inv : chaîne
   i : entier
Début
   Lire(mot)
   inv ← ""
   Pour i de Longueur(mot) à 1 pas -1 Faire
      inv ← inv + mot[i]
   FinPour
   Écrire(inv)
Fin
\`\`\`

## Les codes des caractères

Chaque caractère a un numéro : A vaut 65, B vaut 66… Z vaut 90 ; a vaut 97. On peut donc calculer avec les lettres : la lettre suivante de \`c\` est \`Car(Code(c) + 1)\`, et la position de la lettre majuscule \`c\` dans l’alphabet est \`Code(c) - Code("A")\` (A donne 0, Z donne 25).

:::histoire Le saviez-vous ?
Jules César chiffrait ses messages militaires en décalant chaque lettre de trois rangs : A devient D, B devient E… C’est l’un des plus anciens algorithmes de chiffrement connus. Tu vas le programmer.
:::

## Comparer des chaînes

\`=\` et \`<>\` comparent deux textes caractère par caractère, en tenant compte des majuscules. \`<\` et \`>\` suivent l’ordre des codes : \`"Awa" < "Binta"\` est vrai, mais \`"awa" < "Binta"\` est faux car les minuscules ont des codes plus grands que les majuscules. Pour comparer sans tenir compte de la casse, passe d’abord tout en minuscules.
`,
      exercises: [
        ex('ar3-voyelles', 'Compter les voyelles', 1,
          `Lis un texte (sans accents) et affiche le nombre de voyelles (a, e, i, o, u, y), majuscules comprises.`,
          `Algorithme Voyelles
Variables
   t : chaîne
   c : caractère
   i, n : entier
Début
   Lire(t)
   t ← Minuscule(t)
   n ← 0
   Pour i de 1 à Longueur(t) Faire
      c ← t[i]
      Si c = "a" OU c = "e" OU c = "i" OU c = "o" OU c = "u" OU c = "y" Alors
         n ← n + 1
      FinSi
   FinPour
   Écrire(n)
Fin`, ['Bonjour Dakar', 'xyz', 'AEIOUY aeiouy', 'Rythme'],
          { gen: (r) => Array.from({ length: r.int(1, 5) }, () => r.word(2, 9)).join(' '), hints: ['Passe d’abord le texte en minuscules.', 'Compare chaque caractère aux six voyelles avec OU.'] }),
        ex('ar3-inverse', 'Inverser un texte', 1,
          `Lis un texte et affiche-le à l’envers.`,
          `Algorithme Inverse
Variables
   t, r : chaîne
   i : entier
Début
   Lire(t)
   r ← ""
   Pour i de Longueur(t) à 1 pas -1 Faire
      r ← r + t[i]
   FinPour
   Écrire(r)
Fin`, ['algorithme', 'Algo Master', 'a'], { gen: (r) => r.word(3, 15), hints: ['Construis une nouvelle chaîne en partant de "" et en ajoutant les lettres de la fin vers le début.'] }),
        ex('ar3-palindrome', 'Palindrome', 2,
          `Un palindrome se lit pareil dans les deux sens (kayak, radar). Lis un mot (une seule chaîne sans espace) et affiche \`palindrome\` ou \`pas palindrome\`, **sans tenir compte des majuscules** (Kayak est un palindrome).`,
          `Algorithme Palindrome
Variables
   m : chaîne
   i, n : entier
   ok : booléen
Début
   Lire(m)
   m ← Minuscule(m)
   n ← Longueur(m)
   ok ← Vrai
   i ← 1
   TantQue i <= n div 2 ET ok Faire
      Si m[i] <> m[n + 1 - i] Alors
         ok ← Faux
      FinSi
      i ← i + 1
   FinTantQue
   Si ok Alors
      Écrire("palindrome")
   Sinon
      Écrire("pas palindrome")
   FinSi
Fin`, ['Kayak', 'Dakar', 'radar', 'x', 'ab'],
          { gen: (r) => r.pick(WORDS), random: 4, hints: ['Compare la première lettre avec la dernière, la deuxième avec l’avant-dernière…', 'Mets tout en minuscules avant de comparer.'] }),
        ex('ar3-mots', 'Compter les mots', 2,
          `Lis une phrase. Les mots sont séparés par **une ou plusieurs** espaces (il peut aussi y en avoir au début ou à la fin). Affiche le nombre de mots.`,
          `Algorithme Mots
Variables
   p : chaîne
   i, n : entier
   dansMot : booléen
Début
   Lire(p)
   n ← 0
   dansMot ← Faux
   Pour i de 1 à Longueur(p) Faire
      Si p[i] <> " " Alors
         Si NON dansMot Alors
            n ← n + 1
            dansMot ← Vrai
         FinSi
      Sinon
         dansMot ← Faux
      FinSi
   FinPour
   Écrire(n)
Fin`, ['Le baobab est grand', 'un', 'trop   d espaces   ici', 'Algo Master '],
          { gen: (r) => Array.from({ length: r.int(1, 7) }, () => r.word(1, 8)).join(' '.repeat(r.int(1, 3))), hints: ['Compte les débuts de mots : un caractère non-espace qui suit une espace (ou le début).', 'Un booléen « dansMot » se souvient si on est en train de lire un mot.'] }),
        ex('ar3-cesar', 'Le code de César', 3,
          `Lis un décalage \`k\` (entre 0 et 25) puis un message en **majuscules** (lettres A à Z et espaces). Chiffre-le : chaque lettre avance de \`k\` rangs dans l’alphabet, en revenant à A après Z ; les espaces ne changent pas.

Avec k = 3, \`AVE CESAR\` devient \`DYH FHVDU\`.`,
          `Algorithme Cesar
Variables
   k, i, p : entier
   m, r : chaîne
Début
   Lire(k)
   Lire(m)
   r ← ""
   Pour i de 1 à Longueur(m) Faire
      Si m[i] = " " Alors
         r ← r + " "
      Sinon
         p ← (Code(m[i]) - Code("A") + k) mod 26
         r ← r + Car(Code("A") + p)
      FinSi
   FinPour
   Écrire(r)
Fin`, ['3\nAVE CESAR', '1\nZOO', '13\nALGO MASTER', '0\nDAKAR'],
          { gen: (r) => `${r.int(0, 25)}\n${Array.from({ length: r.int(1, 4) }, () => r.word(2, 7, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')).join(' ')}`, hints: ['Position dans l’alphabet : Code(c) - Code("A").', 'Avance de k avec un modulo 26 pour revenir au début.', 'Reviens à une lettre avec Car(Code("A") + position).'] }),
      ],
      quiz: [
        predict(`Algorithme Q
Variables
   s : chaîne
Début
   s ← "Sénégal"
   Écrire(Longueur(s), " ", s[3], " ", SousChaîne(s, 4, 3))
Fin`, '7 caractères ; le 3e est n ; à partir du 4e, trois caractères : égal.'),
        predict(`Algorithme Q
Variables
   s : chaîne
   i : entier
Début
   s ← ""
   Pour i de 1 à 3 Faire
      s ← s + "ab"
   FinPour
   Écrire(s)
Fin`, 'On colle trois fois "ab".'),
        qcm('Que vaut `Car(Code("C") + 2)` ?', ['C2', 'E', 'D', '69'], 1, 'Le code de C plus 2 donne le code de E.'),
        qcm('Que vaut `Position("algorithme", "go")` ?', ['0', '2', '3', '4'], 2, 'go commence au 3e caractère.'),
        vf('`"Dakar" = "dakar"` est vrai.', false, 'La comparaison tient compte des majuscules.'),
      ],
      evalCode: ex('ar3-eval', 'Les initiales', 2,
        `Lis un nom complet (des mots séparés par une seule espace) et affiche ses initiales en majuscules, collées. \`awa marie ndiaye\` donne \`AMN\`.`,
        `Algorithme Initiales
Variables
   n, r : chaîne
   i : entier
Début
   Lire(n)
   r ← Majuscule(n[1])
   Pour i de 2 à Longueur(n) Faire
      Si n[i - 1] = " " Alors
         r ← r + Majuscule(n[i])
      FinSi
   FinPour
   Écrire(r)
Fin`, ['awa marie ndiaye', 'Moussa', 'cheikh anta diop'], { gen: (r) => Array.from({ length: r.int(1, 4) }, () => r.word(2, 8)).join(' ') }),
    },

    // ───────────────────────── Ar4 ─────────────────────────
    {
      id: 'ar4',
      title: 'La récursivité',
      summary: 'Une fonction qui s’appelle elle-même : cas de base, pile d’appels, diviser pour régner.',
      lesson: `
## Une fonction qui s’appelle elle-même

Comment calculer 5! ? On remarque que 5! = 5 × 4!. Et 4! = 4 × 3!… jusqu’à 1! = 1. On définit le problème **à partir d’un problème plus petit du même type** : c’est la **récursivité**.

\`\`\`algo
Algorithme Recursif

Fonction Fact(n : entier) : entier
Début
   Si n <= 1 Alors
      Retourner 1
   FinSi
   Retourner n * Fact(n - 1)
FinFonction

Début
   Écrire(Fact(5))
Fin
\`\`\`

:::retenir Les deux ingrédients
1. Un **cas de base** qui se résout directement, sans appel récursif (ici n ≤ 1).
2. Un **appel récursif** sur un problème **plus petit**, qui se rapproche du cas de base.

Sans cas de base, la fonction s’appellerait à l’infini : l’atelier l’arrête avec le message « récursivité trop profonde ».
:::

## La pile des appels

Quand \`Fact(5)\` appelle \`Fact(4)\`, le calcul de \`Fact(5)\` est **mis en attente**. Les appels s’empilent jusqu’à \`Fact(1)\`, puis se dépilent en remontant les résultats : 1, puis 2 × 1, puis 3 × 2… Lance cet exemple dans l’atelier en **pas à pas** : l’onglet Variables affiche chaque appel en attente, avec son propre \`n\`.

## Fibonacci, et le danger de recalculer

La suite de Fibonacci (0, 1, 1, 2, 3, 5, 8, 13…) se définit naturellement de façon récursive : chaque terme est la somme des deux précédents.

\`\`\`algo
Algorithme Fibo

Fonction Fib(n : entier) : entier
Début
   Si n < 2 Alors
      Retourner n
   FinSi
   Retourner Fib(n - 1) + Fib(n - 2)
FinFonction

Début
   Écrire(Fib(20))
Fin
\`\`\`

C’est élégant, mais \`Fib(20)\` calcule \`Fib(18)\` deux fois, \`Fib(17)\` trois fois… Le nombre d’appels explose : plus de 20 000 pour Fib(20), des milliards pour Fib(50). Tu apprendras au grade Expert à éviter ces recalculs.

## Diviser pour régner

La récursivité brille quand un problème se coupe en morceaux plus petits. Exemple : les **tours de Hanoï**. Pour déplacer n disques de A vers C en s’aidant de B, il suffit de :

1. déplacer les n − 1 disques du dessus de A vers B (récursivement) ;
2. déplacer le plus grand disque de A vers C ;
3. déplacer les n − 1 disques de B vers C (récursivement).

Trois lignes de raisonnement, et le problème est résolu pour n’importe quel nombre de disques.

:::histoire Le saviez-vous ?
Selon une légende inventée par le mathématicien Édouard Lucas en 1883, des moines déplacent 64 disques d’or. Il leur faudrait 2⁶⁴ − 1 mouvements : à un mouvement par seconde, plus de 500 milliards d’années.
:::
`,
      exercises: [
        ex('ar4-fact', 'Factorielle récursive', 1,
          `Écris une fonction **récursive** \`Fact(n : entier) : entier\`. Lis \`n\` (entre 0 et 18) et affiche n!.`,
          `Algorithme Factorielle

Fonction Fact(n : entier) : entier
Début
   Si n <= 1 Alors
      Retourner 1
   FinSi
   Retourner n * Fact(n - 1)
FinFonction

Variables
   n : entier
Début
   Lire(n)
   Écrire(Fact(n))
Fin`, ['5', '0', '18'], { gen: (r) => `${r.int(0, 18)}`, tags: ['recursion'], hints: ['Cas de base : n <= 1.', 'Sinon : n * Fact(n - 1).'] }),
        ex('ar4-chiffres', 'Somme des chiffres récursive', 2,
          `Écris une fonction récursive \`SommeChiffres(n : entier) : entier\` (n ≥ 0). Lis \`n\` et affiche la somme de ses chiffres.`,
          `Algorithme Chiffres

Fonction SommeChiffres(n : entier) : entier
Début
   Si n < 10 Alors
      Retourner n
   FinSi
   Retourner n mod 10 + SommeChiffres(n div 10)
FinFonction

Variables
   n : entier
Début
   Lire(n)
   Écrire(SommeChiffres(n))
Fin`, ['2026', '7', '0', '999999999'], { gen: (r) => `${r.int(0, 10 ** 12)}`, tags: ['recursion'], hints: ['Le dernier chiffre plus la somme des chiffres du reste.', 'Cas de base : un nombre à un seul chiffre.'] }),
        ex('ar4-puissance', 'Puissance récursive', 2,
          `Écris une fonction récursive \`Puiss(a, n : entier) : entier\` en utilisant : a⁰ = 1 et aⁿ = a × aⁿ⁻¹. Lis \`a\` puis \`n\` (entre 0 et 15) et affiche aⁿ.`,
          `Algorithme Puissance

Fonction Puiss(a, n : entier) : entier
Début
   Si n = 0 Alors
      Retourner 1
   FinSi
   Retourner a * Puiss(a, n - 1)
FinFonction

Variables
   a, n : entier
Début
   Lire(a)
   Lire(n)
   Écrire(Puiss(a, n))
Fin`, ['2\n10', '7\n0', '-3\n5'], { gen: (r) => `${r.int(-9, 9)}\n${r.int(0, 15)}`, tags: ['recursion'] }),
        ex('ar4-fib', 'Fibonacci', 2,
          `Écris une fonction récursive \`Fib(n : entier) : entier\` (Fib(0) = 0, Fib(1) = 1, Fib(n) = Fib(n − 1) + Fib(n − 2)). Lis \`n\` (entre 0 et 22) et affiche Fib(n).`,
          `Algorithme Fibonacci

Fonction Fib(n : entier) : entier
Début
   Si n < 2 Alors
      Retourner n
   FinSi
   Retourner Fib(n - 1) + Fib(n - 2)
FinFonction

Variables
   n : entier
Début
   Lire(n)
   Écrire(Fib(n))
Fin`, ['10', '0', '1', '22'], { gen: (r) => `${r.int(0, 22)}`, tags: ['recursion'] }),
        ex('ar4-hanoi', 'Les tours de Hanoï', 3,
          `Lis un nombre de disques \`n\` (entre 1 et 8). Les disques sont sur la tour A ; il faut tous les amener sur la tour C, en s’aidant de B. Écris une procédure récursive et affiche chaque mouvement :

\`\`\`text
A vers C
A vers B
C vers B
…
\`\`\``,
          `Algorithme Hanoi

Procédure Deplacer(n : entier ; depart, arrivee, aide : chaîne)
Début
   Si n > 0 Alors
      Deplacer(n - 1, depart, aide, arrivee)
      Écrire(depart, " vers ", arrivee)
      Deplacer(n - 1, aide, arrivee, depart)
   FinSi
FinProcédure

Variables
   n : entier
Début
   Lire(n)
   Deplacer(n, "A", "C", "B")
Fin`, ['2', '1', '3', '8'], { gen: (r) => `${r.int(1, 8)}`, tags: ['recursion'], hints: ['La procédure reçoit le nombre de disques et le nom des trois tours.', 'Déplace n − 1 disques vers la tour d’aide, le grand disque vers l’arrivée, puis les n − 1 disques par-dessus.'] }),
      ],
      quiz: [
        qcm('Que manque-t-il à toute fonction récursive qui « tourne à l’infini » ?', ['Un paramètre', 'Un cas de base atteint', 'Une variable locale', 'Un Écrire'], 1, 'Sans cas de base atteint, les appels ne s’arrêtent jamais.'),
        predict(`Algorithme Q
Fonction F(n : entier) : entier
Début
   Si n = 0 Alors
      Retourner 0
   FinSi
   Retourner n + F(n - 1)
FinFonction
Début
   Écrire(F(4))
Fin`, 'F(4) = 4 + 3 + 2 + 1 + 0.'),
        predict(`Algorithme Q
Procédure P(n : entier)
Début
   Si n > 0 Alors
      P(n - 1)
      ÉcrireSansRetour(n, " ")
   FinSi
FinProcédure
Début
   P(3)
Fin`, 'L’affichage se fait au retour des appels : d’abord n = 1, puis 2, puis 3.'),
        qcm('Combien de mouvements faut-il pour résoudre Hanoï avec 4 disques ?', ['8', '15', '16', '31'], 1, 'Il en faut 2ⁿ − 1, soit 15.'),
        vf('Fib(n) calculé par récursivité naïve recalcule plusieurs fois les mêmes valeurs.', true, 'Fib(n − 2) est calculé à la fois par Fib(n) et par Fib(n − 1).'),
      ],
      evalCode: ex('ar4-eval', 'Le PGCD récursif', 2,
        `Écris une fonction récursive \`PGCD(a, b : entier) : entier\` basée sur : PGCD(a, 0) = a et PGCD(a, b) = PGCD(b, a mod b). Lis deux entiers positifs (le second peut être nul) et affiche leur PGCD.`,
        `Algorithme PgcdRec

Fonction PGCD(a, b : entier) : entier
Début
   Si b = 0 Alors
      Retourner a
   FinSi
   Retourner PGCD(b, a mod b)
FinFonction

Variables
   a, b : entier
Début
   Lire(a)
   Lire(b)
   Écrire(PGCD(a, b))
Fin`, ['84\n36', '7\n0', '17\n5'], { gen: (r) => { const k = r.int(1, 30); return `${k * r.int(1, 999)}\n${k * r.int(0, 999)}`; }, tags: ['recursion'] }),
    },
  ],

  exam: {
    intro: 'Trois problèmes qui mêlent fonctions, chaînes de caractères et récursivité. Le dernier est utilisé chaque jour par toutes les banques du monde.',
    problems: [
      ex('argent-x1', 'Décimal vers binaire', 3,
        `Écris une fonction **récursive** \`Binaire(n : entier) : chaîne\` qui renvoie l’écriture en base 2 de n. Lis un entier \`n\` (entre 0 et 10¹²) et affiche son écriture binaire. 13 s’écrit \`1101\`, 0 s’écrit \`0\`.`,
        `Algorithme Binaire

Fonction Binaire(n : entier) : chaîne
Début
   Si n < 2 Alors
      Retourner VersChaîne(n)
   FinSi
   Retourner Binaire(n div 2) + VersChaîne(n mod 2)
FinFonction

Variables
   n : entier
Début
   Lire(n)
   Écrire(Binaire(n))
Fin`, ['13', '0', '1', '1024', '1000000000000'], { gen: (r) => `${r.int(0, 10 ** r.int(1, 12))}`, random: 4, tags: ['recursion'], explain: 'Le dernier chiffre binaire de n est n mod 2 ; les autres sont l’écriture binaire de n div 2. On colle les deux.' }),
      ex('argent-x2', 'Les chiffres romains', 4,
        `Lis un nombre écrit en chiffres romains (I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000), entre 1 et 3999, et affiche sa valeur. Règle : un symbole placé **avant** un symbole de valeur plus grande se **soustrait** (IV = 4, XC = 90, MCMXCIV = 1994).

Écris une fonction \`Valeur(c : caractère) : entier\`.`,
        `Algorithme Romains

Fonction Valeur(c : caractère) : entier
Début
   Selon c Faire
      "I" : Retourner 1
      "V" : Retourner 5
      "X" : Retourner 10
      "L" : Retourner 50
      "C" : Retourner 100
      "D" : Retourner 500
      "M" : Retourner 1000
   FinSelon
   Retourner 0
FinFonction

Variables
   r : chaîne
   i, total, v : entier
Début
   Lire(r)
   total ← 0
   Pour i de 1 à Longueur(r) Faire
      v ← Valeur(r[i])
      Si i < Longueur(r) ET v < Valeur(r[i + 1]) Alors
         total ← total - v
      Sinon
         total ← total + v
      FinSi
   FinPour
   Écrire(total)
Fin`, ['MCMXCIV', 'IV', 'MMXXVI', 'MMMCMXCIX', 'XLII'],
        { gen: (r) => { let n = r.int(1, 3999); const t = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, c] of t) while (n >= v) { s += c; n -= v; } return s; }, random: 5 }),
      ex('argent-x3', 'L’algorithme de Luhn', 4,
        `Les numéros de cartes bancaires contiennent un **chiffre de contrôle** qui détecte les erreurs de saisie (algorithme de Luhn, 1954). Pour vérifier un numéro :

1. en partant de la **droite**, on double un chiffre sur deux, en commençant par le **deuxième** ;
2. si un doublement dépasse 9, on lui retire 9 ;
3. on additionne tous les chiffres ainsi obtenus ;
4. le numéro est valide si la somme est un multiple de 10.

Lis un numéro (une chaîne de 2 à 19 chiffres, sans espace) et affiche \`valide\` ou \`invalide\`.`,
        `Algorithme Luhn
Variables
   num : chaîne
   i, k, d, s : entier
Début
   Lire(num)
   s ← 0
   k ← 0
   Pour i de Longueur(num) à 1 pas -1 Faire
      d ← Code(num[i]) - Code("0")
      Si k mod 2 = 1 Alors
         d ← 2 * d
         Si d > 9 Alors
            d ← d - 9
         FinSi
      FinSi
      s ← s + d
      k ← k + 1
   FinPour
   Si s mod 10 = 0 Alors
      Écrire("valide")
   Sinon
      Écrire("invalide")
   FinSi
Fin`, ['4539578763621486', '4539578763621487', '79927398713', '0000000000000000', '18'],
        { gen: (r) => { const n = r.int(12, 18); const d = Array.from({ length: n }, () => r.int(0, 9)); let s = 0; for (let i = d.length - 1, k = 1; i >= 0; i--, k++) { let x = d[i]; if (k % 2 === 1) { x *= 2; if (x > 9) x -= 9; } s += x; } let check = (10 - (s % 10)) % 10; if (r() < 0.4) check = (check + r.int(1, 9)) % 10; return d.join('') + check; }, random: 5,
          explain: 'On parcourt la chaîne de droite à gauche avec un compteur de position k. Les positions impaires (deuxième, quatrième… en partant de la droite) sont doublées. `Code(c) - Code("0")` transforme le caractère chiffre en nombre.' }),
    ],
  },
};
