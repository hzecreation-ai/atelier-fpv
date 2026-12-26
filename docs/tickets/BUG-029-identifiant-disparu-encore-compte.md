# BUG-029 — Import puis plusieurs pannes : une batterie disparue reste comptée dans un ancien rappel

- Trouvé le 2026-12-26 en revue du 052 (remarque M1).
- Gravité : mineure, **priorité basse** : à corriger plus tard, accepté par le chef de projet. Il faut trois incidents de suite, et l'échec est rendu.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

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
- [x] Le cas ci-dessus : l'identifiant disparu n'est plus compté à l'étape 3.
- [x] Batterie ajoutée et chargée entre les étapes 2 et 3 : toujours comptée.
- [x] `tests/rappels/ecartees-revue.test.ts` : l'excuse « import, arrêt, puis deux échecs de suite » est retirée, et tout reste vert.

Test prêt : « BUG-029 » dans ce même fichier, remis en `it` avec la correction.

## Réalisation (2026-12-26)
`src/rappels/ecartees.ts` : la dernière lecture de la base est gardée jusqu'à la première liste du téléphone lue après elle, avec le numéro qui la date.

**Pourquoi une batterie ajoutée et chargée entre-temps reste comptée**
- Un rappel ne peut la compter qu'après une nouvelle lecture de la base, qui remplace celle qui était gardée.
- Un état noté, ou un import, après cette lecture l'emporte sur elle.
- Dès qu'une liste est lue, la lecture gardée est oubliée.

**Tests** (`tests/rappels/ecartees-revue.test.ts`)
- Le test de BUG-029 passe ; il vérifie aussi que l'autre batterie garde ses rappels.
- Quatre cas de sécurité : batterie ajoutée puis comptée par une mise à jour incomplète, ajoutée pendant que la base est illisible, gonflée remise « Bonne », revenue par un import.
- Excuse « import, arrêt, puis deux échecs de suite » retirée. 400 suites au hasard vertes, et 6 000 en essai ponctuel.
- Contre-épreuves, toutes détectées : lecture non gardée, date de la lecture ignorée, première lecture gardée au lieu de la dernière.

**Pour la revue** : relire surtout `lireBase` et `lireTelephone`.

## Revue + QA (2026-12-26) : vert
- **Aucune batterie chargée oubliée à cause de ce code.** 20 000 vies au hasard (160 000 étapes, avec imports, arrêts et pannes) : la nouvelle règle n'a jamais écarté une batterie encore à rappeler. La lecture gardée a servi à écarter 267 fois un identifiant disparu, chaque fois à raison.
- **Ancien et nouveau code comparés sur 5 000 vies** : les 7 batteries écartées à tort sont les mêmes des deux côtés. C'est la limite déjà connue du 052 (import pendant une mise à jour en cours), réparée à la première réussite. Rien de nouveau.
- **Contre-épreuve** : 5 défauts introduits, 4 détectés. Le dernier, garder la première lecture au lieu de la plus récente sans changer sa date, n'est pas détecté ; je n'ai pas trouvé de cas où il ferait perdre un rappel.
- Suite complète, types, lint, expo-doctor et export : voir BUG-032.
- **Non vérifié sur appareil.**
