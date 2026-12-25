# BUG-008 — ESC jugé « ok » sur un courant annoncé pour une hélice plus petite

- Trouvé le 2026-12-25 pendant la revue + QA du ticket 007, reproduit en test, non essayé sur appareil.
- Gravité : moyenne. Le contrôle KV alerte déjà sur ces deux builds, mais le contrôle ESC rassure à tort.
- Statut : **ouvert**, règle à trancher par le PO.

## Constat
Emax E3 1404 en 4S avec la HQProp T3.5x2.5x3 et un ESC de 35 A :

| Moteur | Essai publié en 3,5 pouces | Fiche (`courant_max_a`, 4S) | ESC | KV |
|---|---|---|---|---|
| 4800KV | 16,17 A en 3S | 16,9 A | ok | orange |
| 6000KV | 17,22 A en 2S | 19,8 A | ok | rouge |

Emax annonce ces maximums à 4S pour de petites hélices. En 3,5 pouces, le courant à 4S est sans doute bien plus haut (déduction, aucun essai publié). La règle garde la fiche, car elle reste au-dessus des essais à moins de S. L'écran précise seulement « chiffre approché ».

## Attendu (proposition)
Si un essai avec la même hélice existe à **moins** de S que le build, la fiche ne vaut que « minimum » : « non vérifié », jamais « ok ».

## Test reproducteur
`tests/domaine/catalogue-builds-3-5-pouces.test.ts`, « BUG-008 » (`it.failing`).
