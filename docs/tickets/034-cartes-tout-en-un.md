# 034 — Cartes tout-en-un : modèle, schéma, poids

- Taille : S — Écran : non — US : CAT-1, CAL-1, CAL-2, CAL-5
- Dépend de : 002 et 005 fusionnés. **À passer avant 004 et 008.** Parallèle avec 003 et 009.
- Référence : ADR 0011.
- Statut : en revue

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
