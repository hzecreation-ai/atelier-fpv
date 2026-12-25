# 034 — Cartes tout-en-un : modèle, schéma, poids

- Taille : S — Écran : non — US : CAT-1, CAL-1, CAL-2, CAL-5
- Dépend de : 002 et 005 fusionnés. **À passer avant 004 et 008.** Parallèle avec 003 et 009.
- Référence : ADR 0011.
- Statut : à faire

## But
Représenter les cartes AIO (FC + ESC, parfois VTX et récepteur), les unités caméra + VTX et les stacks à poids unique, sans compter deux fois le poids ou le prix ni signaler comme manquant un rôle déjà assuré.

## Critères d'acceptation
- [ ] `piece.ts` : `CaracteristiquesFc` gagne `roles_integres?` et `courant_continu_a?` ; `CaracteristiquesVtx` gagne `roles_integres?` et `format?`.
- [ ] `build.ts` : `rolesCouverts(build)` et `pieceQuiAssure(build, role)` (ligne du rôle, sinon pièce hôte) ; `pieceDuRole` inchangé.
- [ ] Poids et prix d'une AIO comptés une seule fois ; `rolesNonComptes` exclut les rôles couverts ; « ni ESC ni FC » reste manquant.
- [ ] Rôle intégré et aussi posé à part : les deux poids comptent.
- [ ] `schema.ts` accepte ces champs et refuse : liste vide ou en double, `courant_continu_a` sans `esc` intégré, `format` sans `camera` intégrée.
- [ ] `verification.ts` : poids maximal plausible de `fc` porté de 40 à 100 g.
- [ ] Tests : `poids`, `prix`, `schema`, `verification`, nouveau `build.test.ts`, un build AIO dans `tests/jeux/builds.ts`.
- [ ] `docs/catalogue.md`, `docs/architecture.md` (§4 à §6) et `docs/decoupage.md` à jour.

## Suites pour d'autres tickets
- 004 : contrôles 3 et 5 sur les pièces physiques ; 4 et 7 sur la pièce qui assure le rôle ; lire aussi `autres_entraxes_moteur_mm`.
- 013 : afficher les rôles intégrés. 014 : cases « cette carte intègre aussi… ». 015 et 020 : « intégré à … ». 022 : rôles redevenus vides et doublons proposés au retrait, jamais d'office.
