# BUG-017 — Hélice et châssis de whoop : une hélice à la bonne taille est signalée trop grande

- Trouvé le 2026-12-26 par le PO, en répondant au BUG-016. Même cause, autre contrôle.
- Gravité : moyenne. Fausse alerte orange, ou « non vérifié » au lieu de « ok ». N'empêche jamais d'enregistrer.
- Statut : à faire, textes du PO attendus.

## Constat
Le contrôle 1 (hélice et châssis) compare les pouces tels que publiés. Les fabricants de whoops les arrondissent : une 40 mm s'écrit « 1,6 pouce » sur l'hélice, et 1,57 sur un châssis annoncé en mm. L'appli y voit un dépassement de 1,9 %, alors que c'est la même taille.

| Hélice | Châssis | Affiché | Attendu |
|---|---|---|---|
| 1,6 (40 mm) | maximum 1,57 : NewBeeDrone Cockroach 75 LiteAF, Happymodel Mobula7 V4 | orange | ok |
| 1,4 (35 mm) | maximum 1,38 : BETAFPV Meteor65 Pro | orange | ok |
| 1,6 (40 mm) | taille conseillée 1,57 : Meteor75 V2, Cockroach75 Extreme-Durable, Firefly16 1S Nano Baby V3, NF16 | non vérifié | ok |
| 1,8 (45 mm) | taille conseillée 1,77 : Meteor75 Pro, Firefly18 1S Nano Baby V3 | non vérifié | ok |

## Reproduire
Quad avec le châssis Mobula7 V4 et une hélice de 1,6 pouce : le contrôle hélice et châssis est orange.

Code : `controlerHelice`, `src/domaine/compatibilite/mecanique.ts`. Pas encore de test reproducteur.

## Attendu
- [ ] Une hélice et un châssis de la même taille vendue (31, 35, 40 ou 45 mm) donnent « ok ».
- [ ] Une hélice d'une taille au-dessus reste signalée comme aujourd'hui.
- [ ] Au-dessus de 45 mm, rien ne change.
- [ ] Les textes restent vrais à la lecture. Ils sont en pouces : « 1,6 pouce ne dépasse pas 1,57 pouce » serait faux. Tailles de whoop à écrire en mm, textes à fournir par le PO.

## Piste
Lire les deux tailles avec la règle du BUG-016 (`TAILLES_WHOOP_MM`, `TOLERANCE_TAILLE_WHOOP_MM`), puis comparer.
