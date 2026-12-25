# 034 — Cartes tout-en-un : modèle, schéma, poids

- Taille : S — Écran : non — US : CAT-1, CAL-1, CAL-2, CAL-5
- Dépend de : 002 et 005 fusionnés. **À passer avant 004 et 008.** Parallèle avec 003 et 009.
- Référence : ADR 0011.
- Statut : **terminé** (revue + QA verte le 2026-12-25), fusionné dans `develop` en local ; CI à venir avec le dépôt distant

## But
Représenter les cartes AIO (FC + ESC, parfois VTX et récepteur), les unités caméra + VTX et les stacks à poids unique, sans compter deux fois le poids ou le prix ni signaler comme manquant un rôle déjà assuré.

## Critères d'acceptation
- [x] `piece.ts` : `CaracteristiquesFc` gagne `roles_integres?` et `courant_continu_a?` ; `CaracteristiquesVtx` gagne `roles_integres?` et `format?`.
- [x] `build.ts` : `rolesCouverts(build)` et `pieceQuiAssure(build, role)` (ligne du rôle, sinon pièce hôte) ; `pieceDuRole` inchangé.
- [x] Poids et prix d'une AIO comptés une seule fois ; `rolesNonComptes` exclut les rôles couverts ; « ni ESC ni FC » reste manquant.
- [x] Rôle intégré et aussi posé à part : les deux poids comptent.
- [x] `schema.ts` accepte ces champs et refuse : liste vide ou en double, `courant_continu_a` sans `esc` intégré, `format` sans `camera` intégrée.
- [x] `verification.ts` : poids maximal plausible de `fc` porté de 40 à 100 g.
- [x] Tests : `poids`, `prix`, `schema`, `verification`, nouveau `build.test.ts`, un build AIO dans `tests/jeux/builds.ts`.
- [x] `docs/catalogue.md`, `docs/architecture.md` (§4 à §6) et `docs/decoupage.md` à jour.

## Suites pour d'autres tickets
- 004 : contrôles 3 et 5 sur les pièces physiques ; 4 et 7 sur la pièce qui assure le rôle ; lire aussi `autres_entraxes_moteur_mm`.
- 013 : afficher les rôles intégrés. 014 : cases « cette carte intègre aussi… ». 015 et 020 : « intégré à … ». 022 : rôles redevenus vides et doublons proposés au retrait, jamais d'office.

## Réalisation (2026-12-25)
Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

- **Modèle** : `src/domaine/modele/piece.ts` (champs, types `RoleIntegrableFc` et `RoleIntegrableVtx`) ; `build.ts` (`rolesCouverts`, `pieceQuiAssure`). Le type rendu par `pieceQuiAssure` donne accès à `courant_continu_a` (rôle `esc`) et à `format` (rôle `camera`) sans conversion, pour les contrôles 4 et 7 du 004.
- **Calcul** : `poids.ts` lit `rolesCouverts` au lieu des seules lignes. `prix.ts` inchangé : il additionne déjà les lignes, un test le fixe.
- **Données abîmées** : liste vide ou illisible, rôle inconnu ou impossible pour la pièce → ignorés par le moteur. Le poids de la carte reste juste et le rôle reste signalé « non compté ». Le schéma, lui, les refuse.
- **Catalogue** : `schema.ts` et `verification.ts` ; aucune pièce ajoutée.
- **Documents** : ADR 0011 accepté ; `docs/catalogue.md`, `docs/architecture.md` (§4 à §6 et renvoi aux ADR), `docs/decoupage.md` (034, 035, dépendances de 004, 008, 026 et 027, vagues).

### Comment tester
`npx jest src/domaine/modele src/domaine/calcul src/catalogue`

### Résultats
- Types et lint : 0 erreur. **25 suites, 544 tests verts.** Couverture de `src/domaine` : 100 %.
- `npm run verifier` s'arrête sur `expo-doctor` 19/20 (versions correctives d'Expo, connu).
- Contre-épreuves : 6 modifications du code, 6 fois la suite devient rouge ; code restauré.

### Points d'attention pour la revue
- `rolesCouverts` contient aussi les rôles qui ont leur propre ligne, pas seulement les rôles intégrés.
- Une AIO qui ne déclare pas ses rôles garde le comportement du 002 : poids juste, ESC dans `rolesNonComptes`.
- Non vérifié sur appareil : aucun écran dans ce ticket. Construction (`expo export`) non lancée.

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucun point bloquant ni important. Travail relu : commit 7399b4b, passe faite sur `qa/034-cartes-tout-en-un`. Code de production non modifié.

### Remarques mineures (non bloquantes)
- **M1, borne de 100 g pour tout `fc`** (`verification.ts`). Justifiée pour une pile à poids unique : c'est la somme des anciennes bornes `fc` (40) et `esc` (60). Mais elle vaut aussi pour un FC simple : une virgule oubliée (4,3 g saisi 43 g) était refusée, elle passe maintenant. Les erreurs plus grosses (10,5 g saisi 105 g, kg au lieu de g) restent refusées. Proposition, avant les données du 008 : garder 40 g, et 100 g seulement si `roles_integres` contient `esc`. Le critère du ticket demande 100 g : c'est à l'architecte de trancher.
- **M2, `docs/decoupage.md`**, fiche 006 à 008 : « Parallèles entre eux et avec 002–004 » ne vaut plus pour 008, qui attend 034, donc 002. Le tableau des vagues, lui, est juste.
- **M3, deux lignes `fc`** intégrant le même rôle : les deux poids comptent, et `pieceQuiAssure` rend la première. Interdit par « une ligne par rôle », mais non contrôlé par le moteur (déjà noté au 002) : à garantir par le ticket qui enregistre les builds.
- **Pour le 004** : `pieceQuiAssure` ne contrôle pas les valeurs. `courant_continu_a` ou `format` absurdes (nul, chaîne) doivent y donner « non vérifié ».

### Critères d'acceptation
1. [x] Champs présents dans `piece.ts`, types limités aux rôles de l'ADR.
2. [x] `rolesCouverts` et `pieceQuiAssure` conformes ; `pieceDuRole` absent du diff.
3. [x] Poids et prix comptés une fois ; `rolesNonComptes` juste ; sans ESC ni FC, le poids reste « manquante ».
4. [x] Rôle aussi posé à part : les deux poids et les deux prix comptent.
5. [x] Schéma : 5 cas valides et 11 refusés, dont tous ceux du critère ; le catalogue livré passe.
6. [x] 100 g accepté, 100,1 g refusé (voir M1).
7. [x] Tests présents, et capables d'échouer (contre-épreuves).
8. [x] Docs à jour ; numéros et dépendances de 034 et 035 cohérents entre fiches, découpage et ADR, sauf M2.

ADR 0011 respecté, rien hors périmètre. Les lignes sur 035 dans `decoupage.md` reprennent sa fiche.

### Recalculs à la main
| Build (valeurs inventées) | Sans / avec batterie | Prix | Rôles non comptés |
|---|---|---|---|
| Whoop 65 mm, AIO avec ESC, VTX et récepteur | 15,34 / 23,54 g | 114,90 € | aucun |
| 3,5 pouces, AIO avec ESC, unité caméra + VTX | 154,9 / 233,4 g | 297,10 € | aucun |
| 5 pouces, AIO et ESC séparé | 317,6 / 527,6 g | 384,00 € | aucun |

### Données absurdes
- `roles_integres` à `null`, vide, chaîne, objet, liste imbriquée, casse différente, rôle inconnu, en double, principal répété ou impossible : poids et prix inchangés, aucune exception, et seuls les rôles valables cessent d'être signalés.
- Châssis, moteurs, hélices ou batterie déclarés « intégrés » : la pièce reste manquante, sans chiffre.
- ESC séparé sans courant connu : jamais remplacé par le courant de la carte.

### Commandes et contre-épreuves
- Types et lint : 0 erreur. **26 suites, 568 tests verts** (24 ajoutés dans `tests/domaine/cartes-tout-en-un.test.ts`). Couverture de `src/domaine` : 100 %.
- `expo export` Android + iOS : OK, `dist-verif` supprimé. `expo-doctor` : 19/20, versions correctives connues.
- 16 modifications du code, une par une, **16 échecs attendus** : 8 sur le modèle et le poids, 4 sur le schéma, 2 sur la borne de poids, 2 sur les types (`typecheck`). Code restauré, `git diff` vide.

### Non vérifié
- CI (pas de dépôt distant).
- Non vérifié sur appareil : aucun écran dans ce ticket.
- Aucune vraie carte tout-en-un dans le catalogue : seules des pièces fictives ont été essayées, les vraies viennent avec 008.

## Suite à donner
- Ticket 008 (M1 de la revue) : dans `src/catalogue/verification.ts`, poids maximal d'une `fc` à 40 g par défaut, et à 100 g seulement si `roles_integres` contient `esc`, avec un test. À confirmer par l'architecte.
