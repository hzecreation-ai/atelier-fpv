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

## Réponses du PO (2026-12-25)
### Règle 1 : quad plus lourd que la poussée du tableau [P]
- **Condition** : le tableau a des mesures lisibles, et poids total ÷ 4 dépasse **strictement** la plus forte poussée lisible. À égalité, le calcul par le tableau reste.
- **Résultat** : `manquante`, sans valeur ni fourchette, avec `cal.temps_vol.au_dela_tableau`. Jamais de repli.
- **Pourquoi** : le tableau dit que ces moteurs ne portent pas ce poids ; la poussée saisie dit le contraire, mais ne donne pas le courant. Un temps qui augmente avec le poids est faux.
- **Priorité** : `ne_vole_pas` passe avant, si la poussée retenue (saisie comprise) est inférieure au poids.
- **Inchangé** : le repli reste quand le tableau manque, a moins de deux mesures lisibles ou se contredit, y compris avec une poussée saisie.

`cal.temps_vol.au_dela_tableau` : « Temps de vol non calculé : ton quad demande {{poussee_g, number(maximumFractionDigits: 0)}} g de poussée par moteur rien que pour tenir en l'air, plus que la plus forte mesure du tableau du moteur ({{dernier_g, number(maximumFractionDigits: 0)}} g). Vérifie la poussée que tu as saisie et le poids de tes pièces. »

`poussee_g` = poids total ÷ 4 ; `dernier_g` = plus forte poussée lisible, pour un moteur. Si les deux s'affichent pareil une fois arrondis, montrer une décimale.

### Règle 2 : résultat non calculable [P]
- **Condition** : toutes les données sont lisibles, mais la valeur ou une borne de la fourchette est nulle, infinie ou `NaN`, avec le tableau comme avec le repli.
- **Résultat** : `manquante`, sans valeur ni fourchette, `manquants` vide. Ne pas passer du tableau au repli pour obtenir un chiffre.

`cal.temps_vol.non_calculable` : « Temps de vol non calculé : une des valeurs de ton build est beaucoup trop grande ou trop petite. Vérifie le poids des pièces, la capacité de la batterie et la poussée. »

**Écran 016** : dans ces deux cas, afficher ce texte seul, sans « donnée manquante » ni « Il manque : ».

### Cas à tester (build d'exemple, freestyle)
| Cas | Attendu |
|---|---|
| saisie 3 000 g, 6 100 g | valeur par le tableau, inchangée (0,21 min) |
| saisie 3 000 g, poids ÷ 4 égal à la dernière mesure | valeur par le tableau |
| saisie 3 000 g, juste au-dessus | `manquante`, `au_dela_tableau` |
| saisie 3 000 g, 6 700 g | `manquante`, `au_dela_tableau` |
| sans saisie, 6 700 g | `ne_vole_pas` |
| saisie 3 000 g, sans tableau, 6 700 g | repli, inchangé |
| poids croissant, saisie 3 000 g | le temps ne remonte jamais |
| capacité démesurée donnant l'infini | `manquante`, `non_calculable` |
| résultat arrondi à zéro par le calcul | `manquante`, `non_calculable` |

À reporter aussi dans `docs/besoins.md` (CAL-4) et `docs/sources.md`.
