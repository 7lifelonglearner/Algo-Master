# Algo Master

Apprendre l’algorithmique de **Novice à Diamant**, en pseudo-code français, directement dans le navigateur.

**Ouvrir l’application : https://7lifelonglearner.github.io/algo-master/**

## Ce que contient l’application

- **Un parcours en 8 grades** : Novice, Apprenti, Bronze, Argent, Or, Platine, Expert et Diamant, soit 31 niveaux.
  Chaque niveau propose une leçon avec des exemples exécutables, des exercices corrigés automatiquement et une évaluation (80 % pour la réussir).
  Chaque grade se termine par une **épreuve** de trois problèmes corsés : la réussir donne le grade, son badge et un certificat imprimable.
- **Un test de placement** : on peut passer directement l’épreuve d’un grade. Si on la réussit, on obtient aussi tous les grades précédents.
- **Le terrain d’entraînement** : 51 défis répartis en 10 thèmes et 5 niveaux de difficulté, plus un défi du jour.
- **L’atelier** : un éditeur pour écrire ses propres algorithmes, les exécuter pas à pas (variables, trace, points d’arrêt), les traduire en Python, les partager par lien et les imprimer.
- **La vitrine** : huit réalisations interactives, une par grade, pour montrer jusqu’où mènent les notions apprises : trajectoire, Mandelbrot, automates cellulaires, arbre fractal, course des tris, pont en treillis calculé par la méthode de Gauss, GPS de Dakar avec Dijkstra, A* et labyrinthes.
- **Les badges** : un emblème par grade et 26 médailles de succès.
- **L’aide-mémoire** : tout le langage sur une page imprimable.

L’application fonctionne sur ordinateur (usage principal), sur Android et sur iPhone. Elle s’installe comme une application et marche **hors ligne** après la première visite.

## Le correcteur

Les solutions sont exécutées par un interpréteur de pseudo-code écrit pour l’application :

- des messages d’erreur en français, avec un conseil pour corriger ;
- des tests visibles, des tests cachés et des tests aléatoires (générés à partir d’une graine) ;
- une limite d’étapes par exercice, qui refuse les méthodes trop lentes dans les exercices d’efficacité ;
- une comparaison tolérante : majuscules, accents, espaces et petits écarts sur les réels.

## Progression et données

Chaque personne garde sa progression **dans son propre navigateur** : aucun compte, aucun serveur.
Le profil peut être exporté puis importé sur un autre appareil (page Profil). Plusieurs profils peuvent cohabiter sur un même ordinateur, par exemple en salle informatique.

## Développement

Aucune dépendance et aucune étape de compilation : des fichiers HTML, CSS et JavaScript (modules ES).

```bash
npm run serve   # serveur local sur http://localhost:8765
npm test        # moteur, contenus, efficacité, service worker
npm run sw      # régénère sw.js après toute modification de fichier
```

Les tests vérifient notamment que la solution de référence de chaque exercice réussit ses propres tests, que chaque exemple de leçon s’exécute et que les solutions naïves échouent bien dans les exercices d’efficacité.

### Organisation

| Dossier | Contenu |
| --- | --- |
| `js/lang/` | analyseur, interpréteur (machine virtuelle), correcteur, traduction en Python |
| `js/data/grades/` | un fichier par grade : leçons, exercices, évaluations, épreuve |
| `js/data/challenges.js` | les défis du terrain d’entraînement |
| `js/data/showcases.js` | les textes de la vitrine |
| `js/views/` | les pages de l’application ; `demos.js` contient les démonstrations de la vitrine |
| `js/ui/` | éditeur, exécution pas à pas, badges, composants |
| `tests/` | tests automatiques (`node --test`) |
| `tools/gen-sw.mjs` | génère le service worker du mode hors ligne |

### Ajouter un exercice

Un exercice se déclare avec `ex(id, titre, difficulté, énoncé, solution, tests, options)` dans le fichier du grade ou dans `challenges.js`. Les sorties attendues sont calculées à partir de la solution de référence : il suffit de fournir les entrées. Les options utiles sont `gen` (générateur d’entrées aléatoires), `limit` (nombre maximal d’étapes), `validate` (pour les problèmes à plusieurs bonnes réponses) et `hints`.

Lancer ensuite `npm test` puis `npm run sw`.

## Polices

Bricolage Grotesque, Atkinson Hyperlegible et Red Hat Mono sont distribuées sous licence SIL Open Font License (fichiers de licence dans `assets/fonts/`).
