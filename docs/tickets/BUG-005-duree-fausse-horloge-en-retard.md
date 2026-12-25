# BUG-005 — Le rappel cite une durée fausse si l'heure du téléphone était en retard à la charge

- Trouvé le 2026-12-25 pendant la revue + QA du ticket 037, reproduit en test, non essayé sur appareil.
- Gravité : mineure (le rappel part bien, seul le nombre de jours est faux), rare. Existait avant le 037.
- Statut : **corrigé** (revue + QA verte le 2026-12-25), fusionné dans `develop` en local ; CI à venir avec le dépôt distant

## Constat
Batterie neuve marquée « chargée » avec un téléphone réglé en 2020, puis heure corrigée au 21/12/2026. Rappel le jour même à 18 h : « 1 batterie chargée depuis **2546 jours** ». Contraire à la règle « jamais un chiffre faux ».

Une date passée fausse ne se distingue pas à coup sûr d'une vraie.

## Règle proposée au PO
Au-delà de 60 jours [P], employer les textes sans durée (`bat.stockage.notif.*_sans_date`). L'échéance ne change pas.

## Test reproducteur
`tests/donnees/horloge-dereglee.test.ts`, « BUG-005 » (réactivé).

## Règle du PO (2026-12-25) [P]
- Jusqu'à 60 jours : durée affichée. Dès 61 jours : textes `bat.stockage.notif.une_sans_date` et `plusieurs_sans_date`. Le rappel, lui, part comme avant.
- Il suffit qu'**une** batterie du rappel dépasse 60 jours pour passer au texte sans durée, comme pour une date non fiable.
- Liste des batteries (024) : même seuil, avec « Chargée, date à vérifier ».
- À tester : 60 jours ; 61 jours ; 2 546 jours ; une batterie à 3 jours avec une à 2 546 jours (« 2 batteries sont notées chargées… »).

## Réalisation (2026-12-25)
- `src/domaine/parametres.ts` : `JOURS_CHARGE_AFFICHES_MAX` = 60 [P].
- `src/domaine/batteries/rappels.ts` : dès qu'une batterie du rappel dépasse 60 jours, `valeurs.jours` vaut `null` et le texte est sans durée. Moment du rappel et textes des gonflées inchangés.
- Durée comptée en jours du calendrier : un changement d'heure ne la fausse pas (testé à 60 et 61 jours, été et hiver, à Paris).
- Seuil évalué pour chaque relance : une même série peut passer de « 60 jours » au texte sans durée le lendemain.
- `docs/besoins.md` (BAT-5), `docs/sources.md`, `docs/tests.md` : règle reportée. Aucun texte ajouté.

### Tester
`npx jest src/domaine/batteries/rappels.test.ts tests/donnees/horloge-dereglee.test.ts`

### Résultats (Windows)
- `npm run verifier` : réussi ; 39 suites, 968 tests verts, 6 désactivés (BUG-003) ; `expo-doctor` 20/20.
- Avant correction : 7 tests en échec, dont le reproducteur. Contre-épreuve, seuil à 61 : 4 tests en échec, code restauré.

### Points d'attention
- **024** (pas encore codé) : la liste des batteries doit reprendre `JOURS_CHARGE_AFFICHES_MAX` ; le texte « Chargée, date à vérifier » n'a pas encore de clé dans `fr.json`.
- Horloge en retard de 60 jours ou moins : la durée fausse reste affichée, limite de la règle.
- **Non vérifié sur appareil** : notifications pas encore branchées (027).

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucune remarque bloquante ou importante. Relu : a44f51d. Code de production non modifié.

- [x] **Cas du PO** : 60, 61 et 2 546 jours, mélange de 3 et 2 546 jours ; changements d'heure d'été et d'hiver à 60 et 61 jours ; singulier et pluriel.
- [x] **Moment des rappels inchangé** : 20 000 parcs de 1 à 4 batteries tirés au hasard, 158 893 rappels comparés à ceux de `develop` (essai temporaire, non versionné). Même moment, même type, mêmes batteries partout. Jusqu'à 60 jours, rappel de stockage identique en tout point ; au-delà, texte sans durée. Texte affiché des gonflées identique. Les 600 suites du 037 restent vertes.
- [x] **Textes** : `fr.json` inchangé et identique à §6.6 (test mot pour mot) ; aucun trou ni « null » dans les textes assemblés.
- [x] **Limites** notées plus haut : horloge en retard de 60 jours ou moins, clé de texte à créer au 024.
- **Contre-épreuves** : 4 sur 4 détectées, code restauré (seuil exclu, seuil retiré, durée citée dans un mélange, durée la plus longue au lieu de la plus courte).
- **Commandes (Windows)** : types et lint 0 erreur ; 39 suites, 968 tests verts, 6 désactivés (BUG-003) ; `expo-doctor` 20/20 ; export Android et iOS réussi, dossier supprimé.
- **Non vérifié sur appareil** (notifications pas encore branchées, 027). CI non exécutée. Thème, police, petit écran : sans objet.
