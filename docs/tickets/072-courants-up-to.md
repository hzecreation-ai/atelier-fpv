# 072 — Relire les courants continus entrés avant la règle « up to »

- Taille : S — Écran : non — US : CAT-1, CAL-5
- Dépend de : 041-5. Branche : `fix/072-courants-up-to`
- Statut : à faire

## Constat
Au 041-5, « continuous current of up to 20A per channel » a été jugé trop faible pour un OK : courant annoncé, pas continu. Les ESC et cartes tout-en-un entrés avant n'ont pas été relus avec cette règle. Un cas connu : Lumenier Elite Pro 60A (041-1), « Constant Current: 60 Amps » et « up to 60A per channel ».

## Règle
- Chaque `courant_continu_a` d'`esc.json` et de `fc.json` est comparé au texte de sa page.
- « Up to » (ou « max », « jusqu'à ») dans la phrase même qui dit « continu » : courant annoncé, avec `courant_esc_ambigu`.
- Une ligne de fiche technique qui dit « continu » sans réserve, et ailleurs une phrase de présentation avec « up to » et **le même chiffre** : pas une contradiction, continu gardé. La phrase est notée dans cette fiche.
- Un chiffre plus bas ailleurs sur la page : contradiction, courant annoncé.
- Page qu'on ne peut pas relire : courant inchangé, carte listée ici « pas relue ». Ne rien supposer.

## Critères
- [ ] Tableau de chaque courant continu : citation, présence d'« up to », décision.
- [ ] Aucun texte affiché changé ; règle écrite dans `docs/catalogue.md`.
- [ ] Tests du catalogue et des builds verts.
