# 038 — Robustesse du moteur face aux données abîmées

- Taille : S — Écran : non — US : CAL-2 à CAL-5
- Dépend de : 003, 004. **À passer avant 016.**
- Statut : à faire

## But
Qu'aucune donnée abîmée ne fasse planter le moteur ni ne donne un chiffre absurde.

## Critères d'acceptation
- [ ] BUG-003 : une structure de pièce abîmée (`caracteristiques` à `null`, `points` qui n'est pas une liste…) donne « manquante » ou « non vérifié », jamais une exception, dans le poids, le prix, la poussée, le temps de vol et les 8 contrôles. Les 6 tests désactivés sont réactivés.
- [ ] M1 de la revue du 003 : une valeur ou une borne de temps de vol qui n'est pas finie et positive donne « manquante ». Les 3 `it.failing` deviennent des `it`.
- [ ] M2 de la revue du 003 : quad plus lourd que la poussée du tableau alors qu'une poussée saisie plus forte existe. Règle à fixer par le PO (proposition : « manquante » plutôt que le repli, pour que le temps n'augmente jamais avec le poids).
- [x] Une seule constante de tension nominale par élément (3,7 V), partagée par le 003 et le 004 : `TENSION_NOMINALE_ELEMENT_V`, fait dans le 004.
- [ ] `docs/decoupage.md`, fiche 016 : `cal.temps_vol.securite` affiché en permanence, et `alerte` testée avant `qualite` (M4 de la revue du 003).
