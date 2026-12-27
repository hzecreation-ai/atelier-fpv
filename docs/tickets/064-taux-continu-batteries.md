# 064 — Taux de décharge sans « continu » : batteries déjà au catalogue

- Taille : S — Écran : non — US : CAT-1, CAL-5
- Dépend de : 041-16 (fusionné)
- Statut : à trancher par le PO, puis à faire. **Avant la publication publique.**

## But
Au 041-16, le taux des Tattu R-Line V5 2200 a été retiré : la page dit 150C sans « continu », et la GEPRC Storm2.0 presque identique donne 150C comme un maximum. Le même doute existe pour des batteries saisies avant cette règle. Un « ok » en décharge peut y être faux.

## Pièces à regarder
- Tattu R-Line V5, toutes à 150C : 4S 850, 1300 et 1550 ; 6S 850, 1050, 1200, 1400, 1480, 1550 et 1800. À comparer aux GEPRC Storm2.0 de même capacité (`decharge_max`).
- CNHL Pizza 4S 2200 120C : « stated discharge rating », comme la 6S 2200.
- Les Pizza dont la page écrit « Continuous » ne sont pas concernées.
- Chercher les autres paires presque identiques dont l'une dit « maximum ».

## À fixer par le PO
Ce qui compte comme « presque identique » (poids, dimensions, même taux) et ce qu'on fait des batteries de la même gamme sans jumelle.

## Critères
- [ ] Règle écrite dans `docs/catalogue.md`, appliquée de la même façon aux anciennes et aux nouvelles batteries.
- [ ] Chaque taux retiré a sa raison dans la remarque ; aucun autre changement de donnée.
- [ ] Nombre d'« ok » en décharge avant et après.
- [ ] Batterie déjà utilisée par un pilote : son build affiche « non vérifié », rien n'est perdu.
- [ ] Identifiants inchangés si une version a été diffusée entre-temps.
