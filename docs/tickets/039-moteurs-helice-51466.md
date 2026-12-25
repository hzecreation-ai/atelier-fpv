# 039 — Catalogue : moteurs essayés avec une hélice « 51466 » sans marque

- Taille : S — Écran : non — US : CAT-1
- Dépend de : 006, 007, 008 (mêmes fichiers de données).
- Statut : à faire

## But
Ajouter les moteurs 5 pouces écartés au 006 parce que leur tableau de poussée cite « 51466 » sans marque.

## Règle du PO (2026-12-25) [P]
- « 51466 » est accepté comme la Gemfan 51466-3, **seulement si** la page du moteur ne cite pas une autre marque pour cette hélice.
- `source.remarque` : « Hélice notée « 51466 » sans marque, rapprochée de la Gemfan 51466-3. »
- Exception limitée à ce code, à écrire dans `docs/catalogue.md`. « 5140 » et « BB4943.5 » restent refusés.
- Les tableaux qui se contredisent (AF2306-X, AF2207.5-X) restent écartés.

## Critères d'acceptation
- [ ] **Avant toute saisie**, l'indice du PO est vérifié : il vient d'un résumé de recherche (« GF 51466 V2 » cité pour l'AF2207.5), la page n'a pas été ouverte. S'il ne se confirme pas, le ticket est abandonné et la règle reste « non ».
- [ ] Chaque tableau ajouté est relu une seconde fois point par point à sa source.
- [ ] `npm run verifier` passe entièrement.
