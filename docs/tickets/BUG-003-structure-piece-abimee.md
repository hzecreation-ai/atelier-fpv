# BUG-003 — Une pièce à la structure abîmée fait planter le calcul

- Trouvé le 2026-12-25 pendant la revue + QA du ticket 003, par un test. Déjà présent dans le ticket 002 (`poussee.ts`).
- Gravité : mineure aujourd'hui (aucun écran ni import) ; à régler **avant l'import et l'écran 016**.
- Statut : **corrigé par 038** (2026-12-25), en revue.

## Constat
Une valeur abîmée est bien traitée, mais pas une **structure** abîmée : le moteur lève une `TypeError` au lieu de rendre « manquante ». Cas reproduits :
- `caracteristiques` à `null` (batterie, moteur, hélice) ;
- `poussee` qui n'est pas une liste, ou qui contient `null` ;
- `points` qui n'est pas une liste, ou qui contient `null`.

La base n'exclut pas ces cas : elle contrôle seulement que `caracteristiques` est du JSON valide (`json_valid`).

## Correction
Piste 2, dans le moteur : `pieceLisible` (`src/domaine/modele/build.ts`) protège la lecture de toute pièce, et `poussee.ts`, `courant.ts` et `courant-max.ts` celle des tableaux. Le contrôle de forme par `zod` à la lecture de la base (piste 1) n'est pas fait ici.

## Attendu
Aucune exception : pièce ou tableau illisible = donnée manquante, donc « manquante » ou repli.

## Pistes
1. Contrôler la forme des pièces avec `zod` à la lecture de la base et à l'import (recommandé : un seul endroit, le moteur garde ses types).
2. Protéger chaque lecture dans `poussee.ts`, `courant.ts` et `temps-vol.ts`.

Tests : `tests/domaine/temps-vol-revue.test.ts`, « BUG-003 » (6 cas, réactivés) ; `tests/domaine/structure-abimee.test.ts`.
