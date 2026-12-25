# 043 — Réserves du catalogue

- Taille : S — Écran : non — US : CAT-1
- Dépend de : 005, puis 007 et 008 **fusionnés** (mêmes fichiers). **À passer avant 013 et avant les lots du 041.**
- Statut : à faire

## But
Préparer les réserves que la fiche d'une pièce montrera au pilote (013) : un texte court et fixe quand un chiffre est moins sûr, à la place de nos notes d'équipe.

Références : ADR 0005 (forme et contrôles) ; `docs/design/maquettes-013-015.md` §8 (règle et **textes exacts**).

## Dans ce ticket
1. `source.reserves` dans `schema.ts` : liste facultative de codes, jamais vide ni en double, liste de codes fermée.
2. `verification.ts` : un code doit convenir à la pièce (catégorie, valeur présente ou absente), et deux codes contraires sont refusés.
3. Textes `cat.reserve.*` dans `fr.json`, mot pour mot.
4. Codes posés sur les pièces, d'après leur `source.remarque`. La remarque reste.
5. `docs/catalogue.md` : comment et quand poser une réserve.

## Critères d'acceptation
- [ ] Chaque code de réserve a son texte, et chaque texte son code ; un code inconnu dans les données fait échouer le test du catalogue.
- [ ] Les remarques existantes sont toutes passées en revue, 007 et 008 compris ; celles qui sont utiles au pilote mais sans code sont listées ici pour le PO. Aucune valeur technique ne change.
- [ ] `docs/catalogue.md` explique les réserves aux tickets de données.
- [ ] Liste vide, code en double, `poids_avec_antenne` avec `poids_sans_antenne`, `s_max_deduit` sans `s_max`, `s_max_ambigu` avec `s_max` : refusés, un test pour chacun.
- [ ] XING2 2306 1755KV : `s_max_deduit`.
- [ ] `npm run verifier` passe.

## Points d'attention
- Une remarque sans code correspondant : la signaler au PO, ne pas inventer de texte.
- `versionCatalogue` change une fois, dans les neuf fichiers.
- Le 039, s'il passe après, pose lui-même son code `helice_rapprochee`.

## Hors périmètre
Affichage dans la fiche (013), ajout ou correction de pièces (039, 041).
