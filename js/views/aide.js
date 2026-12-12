import { html, raw, icon } from '../ui/dom.js';
import { md } from '../ui/md.js';

const REF = `
## Structure d’un algorithme

\`\`\`algo norun
Algorithme NomDeLAlgorithme
Constantes
   N = 10
Types
   Point = Enregistrement
      x, y : réel
   FinEnregistrement
Variables
   a, b : entier
   T : tableau[1..N] de réel
Début
   instructions
Fin
\`\`\`

Les fonctions et procédures se placent **avant** \`Début\` (après les déclarations) ou **après** le \`Fin\` de l’algorithme.

## Types

| Type | Valeurs | Exemple |
|---|---|---|
| \`entier\` | nombres sans virgule | \`age ← 17\` |
| \`réel\` | nombres à virgule (point décimal) | \`prix ← 1250.5\` |
| \`chaîne\` | texte | \`nom ← "Awa"\` |
| \`caractère\` | un seul symbole | \`c ← 'A'\` |
| \`booléen\` | \`Vrai\` ou \`Faux\` | \`trouve ← Faux\` |
| \`tableau[1..n] de type\` | n cases numérotées | \`T[3] ← 7\` |
| \`tableau[1..n, 1..m] de type\` | matrice | \`M[i, j] ← 0\` |

Constantes prédéfinies : \`PI\` et \`INFINI\` (plus grand que tout nombre).

## Instructions de base

| Instruction | Rôle |
|---|---|
| \`x ← expression\` | affectation (on peut taper \`<-\` ou \`:=\`) |
| \`Lire(x)\` ou \`Lire(a, b)\` | saisie au clavier |
| \`Écrire(a, " ", b)\` | affichage puis retour à la ligne |
| \`ÉcrireSansRetour(...)\` | affichage sans retour à la ligne |
| \`// texte\` | commentaire |

## Opérateurs

Du plus prioritaire au moins prioritaire :

| Opérateurs | Sens |
|---|---|
| \`( )\` | parenthèses |
| \`^\` | puissance : \`2 ^ 10\` vaut 1024 |
| \`-\` (signe) | opposé |
| \`*\` \`/\` \`div\` \`mod\` | multiplication, division, quotient entier, reste |
| \`+\` \`-\` | addition, soustraction (et \`+\` colle deux textes) |
| \`=\` \`<>\` \`<\` \`>\` \`<=\` \`>=\` | comparaisons (aussi \`≠\` \`≤\` \`≥\`) |
| \`NON\` | négation |
| \`ET\` | les deux conditions sont vraies |
| \`OU\` | au moins une condition est vraie |

\`ET\` et \`OU\` s’évaluent de gauche à droite et s’arrêtent dès que le résultat est connu : \`(i <= n) ET (T[i] <> 0)\` ne lit jamais \`T[n + 1]\`.

## Conditions

\`\`\`algo norun
Si note >= 16 Alors
   Écrire("Très bien")
SinonSi note >= 10 Alors
   Écrire("Admis")
Sinon
   Écrire("Ajourné")
FinSi

Selon jour Faire
   1 : Écrire("Lundi")
   6, 7 : Écrire("Week-end")
   2..5 : Écrire("Semaine")
   Sinon : Écrire("Jour invalide")
FinSelon
\`\`\`

## Boucles

\`\`\`algo norun
Pour i de 1 à n Faire          // aussi : Pour i de n à 1 pas -1
   ...
FinPour

TantQue condition Faire        // teste avant chaque tour
   ...
FinTantQue

Répéter                        // fait au moins un tour
   ...
Jusqu’à condition
\`\`\`

## Fonctions et procédures

\`\`\`algo norun
Fonction Carre(x : réel) : réel
Début
   Retourner x * x
FinFonction

Procédure Echanger(Var a : entier, Var b : entier)
Variables
   t : entier
Début
   t ← a
   a ← b
   b ← t
FinProcédure
\`\`\`

- Un paramètre **sans** \`Var\` reçoit une **copie** : la fonction ne peut pas modifier la variable d’origine.
- Un paramètre **avec** \`Var\` (ou \`E/S\`) travaille **directement** sur la variable passée.
- Un **tableau** passé en paramètre n’est jamais copié : la fonction travaille sur le tableau d’origine. On peut écrire \`T : tableau de entier\` sans préciser la taille.
- Les variables de l’algorithme principal ne sont **pas visibles** dans les fonctions : passe-les en paramètre. Les constantes et les types, eux, sont visibles partout.

## Fonctions prédéfinies

| Fonction | Résultat |
|---|---|
| \`Abs(x)\` | valeur absolue |
| \`Racine(x)\` | racine carrée |
| \`Puissance(a, b)\` ou \`a ^ b\` | a puissance b |
| \`Ent(x)\` | partie entière (arrondi vers le bas) |
| \`Tronquer(x)\` | partie avant la virgule |
| \`Arrondi(x)\`, \`Arrondi(x, n)\` | arrondi (à n chiffres après la virgule) |
| \`Plafond(x)\` | entier supérieur ou égal |
| \`Max(a, b, …)\`, \`Min(a, b, …)\` | plus grand, plus petit |
| \`Exp(x)\`, \`Ln(x)\`, \`Log(x)\` | exponentielle, logarithmes |
| \`Sin(x)\`, \`Cos(x)\`, \`Tan(x)\`, \`ArcTan(x)\` | trigonométrie (en radians) |
| \`Aléa()\`, \`Aléa(a, b)\`, \`Hasard(n)\` | réel au hasard dans [0, 1[, entier entre a et b, entier entre 1 et n |
| \`Longueur(ch)\` | nombre de caractères |
| \`ch[i]\` | i-ème caractère (de 1 à Longueur(ch)) |
| \`SousChaîne(ch, début, long)\` | extrait \`long\` caractères à partir de \`début\` |
| \`Gauche(ch, n)\`, \`Droite(ch, n)\` | n premiers, n derniers caractères |
| \`Majuscule(ch)\`, \`Minuscule(ch)\` | change la casse |
| \`Position(ch, motif)\` | position de motif dans ch (0 si absent) |
| \`Code(c)\`, \`Car(n)\` | code d’un caractère, caractère d’un code |
| \`VersEntier(ch)\`, \`VersRéel(ch)\`, \`VersChaîne(x)\` | conversions |
| \`EstChiffre(c)\`, \`EstLettre(c)\` | tests sur un caractère |
| \`Taille(T)\`, \`Taille(M, 2)\` | nombre de cases (d’une dimension) |

## Écritures acceptées

Le langage est tolérant : les accents et les majuscules des **mots-clés** ne comptent pas. Pour les **noms de variables**, les majuscules comptent : \`Somme\` et \`somme\` sont deux noms différents (les accents, eux, sont ignorés : \`année\` et \`annee\` désignent la même variable).

| Tu peux écrire | ou |
|---|---|
| \`FinSi\` | \`Fin Si\`, \`Fin_Si\`, \`finsi\` |
| \`TantQue\` | \`Tant que\`, \`Tant_Que\` |
| \`Jusqu’à\` | \`Jusqua\`, \`Jusqu'à ce que\` |
| \`←\` | \`<-\`, \`:=\` |
| \`SinonSi\` | \`Sinon Si\` (sur la même ligne) |
| \`Écrire\` | \`Ecrire\`, \`Afficher\` |
| \`Lire\` | \`Saisir\` |
| \`Retourner\` | \`Renvoyer\`, ou \`NomDeLaFonction ← valeur\` |
| \`Var x : entier\` | \`E/S x : entier\` |

## Raccourcis de l’éditeur

| Touche | Action |
|---|---|
| Ctrl + Entrée | exécuter |
| Tab, Maj + Tab | indenter, désindenter |
| Ctrl + Maj + I | indenter tout le code |
| Ctrl + / | mettre en commentaire |
| Échap puis Tab | sortir de l’éditeur au clavier |
| clic sur un numéro de ligne | point d’arrêt |

## Erreurs fréquentes

- **\`x = 3\` pour affecter.** On écrit \`x ← 3\`. Le signe \`=\` compare.
- **Variable utilisée avant d’avoir une valeur.** Initialise les compteurs et les sommes avant la boucle (\`somme ← 0\`).
- **Indice hors limites.** Vérifie les bornes : un tableau \`[1..10]\` n’a pas de case 0 ni de case 11.
- **Oubli d’un \`FinSi\` ou d’un \`FinPour\`.** Chaque bloc ouvert doit être fermé, dans l’ordre inverse de l’ouverture.
- **Boucle infinie.** Dans un \`TantQue\`, la variable testée doit changer à chaque tour.
- **\`Sinon\` puis \`Si\` sur deux lignes.** Cela ouvre un nouveau Si qui demande son propre \`FinSi\`. Écris \`SinonSi\` sur une ligne.
`;

export default function aide(main) {
  main.innerHTML = html`<div class="page">
    <div class="row wrap" style="justify-content:space-between;align-items:flex-start">
      <div><h1>Aide-mémoire</h1><p class="muted">Tout le langage sur une page. Imprime-la et garde-la à côté de toi.</p></div>
      <button class="btn no-print" data-print>${icon('print')} Imprimer</button>
    </div>
    <div class="lesson-sheet prose" style="max-width:900px">${raw(md(REF))}</div>
  </div>`.s;
  main.querySelector('[data-print]').addEventListener('click', () => window.print());
}
