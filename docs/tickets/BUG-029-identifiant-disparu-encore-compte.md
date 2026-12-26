# BUG-029 — Import puis plusieurs pannes : une batterie disparue reste comptée dans un ancien rappel

- Trouvé le 2026-12-26 en revue du 052 (remarque M1).
- Gravité : mineure, **priorité basse** : à corriger plus tard, accepté par le chef de projet. Il faut trois incidents de suite, et l'échec est rendu.
- Statut : à faire.

## Reproduire
1. Un import fait disparaître l'identifiant d'une batterie comptée par un rappel de stockage. L'appli est fermée avant la correction.
2. À l'ouverture, la base se lit, mais le téléphone refuse la liste des rappels.
3. À la mise à jour suivante, la liste se lit, mais plus la base.

Attendu : l'identifiant disparu n'est plus compté. Obtenu : l'ancien rappel reste, jusqu'à la première mise à jour réussie.

## Cause
Dans `src/rappels/ecartees.ts`, les batteries lues en base (`enBase`) sont oubliées à la fin de chaque mise à jour. Les gonflées et les retirées lues en base, elles, restent connues.

## Piste
Garder `enBase` jusqu'à la première liste lue. Attention : une batterie ajoutée et chargée entre-temps ne doit pas être écartée à tort.

## Critères
- [ ] Le cas ci-dessus : l'identifiant disparu n'est plus compté à l'étape 3.
- [ ] Batterie ajoutée et chargée entre les étapes 2 et 3 : toujours comptée.
- [ ] `tests/rappels/ecartees-revue.test.ts` : l'excuse « import, arrêt, puis deux échecs de suite » est retirée, et tout reste vert.

Test prêt : « BUG-029 » dans ce même fichier, marqué `it.failing` ; remettre `it` avec la correction.
