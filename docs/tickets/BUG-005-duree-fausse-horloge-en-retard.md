# BUG-005 — Le rappel cite une durée fausse si l'heure du téléphone était en retard à la charge

- Trouvé le 2026-12-25 pendant la revue + QA du ticket 037, reproduit en test, non essayé sur appareil.
- Gravité : mineure (le rappel part bien, seul le nombre de jours est faux), rare. Existait avant le 037.
- Statut : **ouvert**, règle à choisir par le PO.

## Constat
Batterie neuve marquée « chargée » avec un téléphone réglé en 2020, puis heure corrigée au 21/12/2026. Rappel le jour même à 18 h : « 1 batterie chargée depuis **2546 jours** ». Contraire à la règle « jamais un chiffre faux ».

Une date passée fausse ne se distingue pas à coup sûr d'une vraie.

## Règle proposée au PO
Au-delà de 60 jours [P], employer les textes sans durée (`bat.stockage.notif.*_sans_date`). L'échéance ne change pas.

## Test reproducteur
`tests/donnees/horloge-dereglee.test.ts`, `it.skip` « BUG-005 ».
