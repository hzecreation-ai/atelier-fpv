# BUG-008 — ESC jugé « ok » sur un courant annoncé pour une hélice plus petite

- Trouvé le 2026-12-25 pendant la revue + QA du ticket 007, reproduit en test, non essayé sur appareil.
- Gravité : moyenne. Le contrôle KV alerte déjà sur ces deux builds, mais le contrôle ESC rassure à tort.
- Statut : **ouvert**, règle tranchée par le PO (2026-12-25), à corriger **après la fusion du 038** (même fichier, `courant-max.ts`).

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

## Réponse du PO (2026-12-25) [P]
Proposition **acceptée dans son principe, élargie**. Telle quelle, elle a deux défauts :
- elle laisse le faux « ok » dès qu'on choisit une autre hélice de 3,5 pouces, jamais essayée ;
- elle retire à tort un « ok » au C224 2750KV en 5S, essayé en 4S **et** en 6S avec la même hélice.

**Règle générale**, qui remplace le point 2 du ticket 004 (« la fiche ne couvre pas le S du build »). La fiche n'est qu'un **minimum**, donc jamais « ok », si :
1. le S du build dépasse le `s_max` du moteur (inchangé) ; ou
2. **tous les essais à considérer ont été faits avec moins de S que le build**, que `s_max` soit connu ou non.

Essais à considérer : ceux faits avec la même hélice, ou une hélice impossible à comparer (ticket 038, règle 4) ; s'il n'y en a aucun, tous les essais du moteur. Un essai au S illisible est laissé de côté. Sans aucun essai, la fiche reste valable, comme avant.

Pourquoi : si le fabricant n'a rien mesuré à cette tension, on ne sait pas à quelle hélice correspond son maximum.

Le reste ne change pas : tableau exact d'abord, rouge et orange toujours possibles, « non vérifié » à la place d'un « ok », complément `cal.esc.source_partielle`, même règle au contrôle 8. Aucun texte nouveau.

### Effet sur le catalogue de `develop` (50 moteurs, lus dans `moteur.json`)
**2 moteurs perdent un « ok »**, les deux du constat. Les 48 autres ne changent pas : essai au S maximal, aucun essai, ou courant déjà non vérifié (C155).

| Moteur, build | Fiche | ESC | Avant | Attendu |
|---|---|---|---|---|
| E3 1404 4800KV, 4S, T3.5x2.5x3 (essais 3S) | 16,9 A | 15 / 20 / 35 A | rouge / orange / ok | rouge / orange / **non vérifié** |
| E3 1404 6000KV, 4S, T3.5x2.5x3 (essais 2S) | 19,8 A | 35 A | ok | **non vérifié** |
| Le même, autre hélice de 3,5 pouces | 19,8 A | 35 A | ok | **non vérifié** |
| Le même en 3S | 19,8 A | 35 A | ok | **non vérifié** |
| Le même, 4S, contrôle 8, batterie 850 mAh 95C (80,75 A pour 79,2 A) | 19,8 A | – | ok | **non vérifié** |
| E3 1404 4800KV, 3S, T3.5x2.5x3 | tableau, 16,17 A | 35 A | ok | ok |
| C224 2750KV, 5S, Gemfan 3630-3 (essais 4S et 6S) | 34 A | 45 A | ok | ok |
| SPEEDX2 2207E 1960KV, 6S, aucun essai | 44,57 A | 55 A | ok | ok |

Cas sans le catalogue : 6S, `s_max` 6, fiche 50 A, un seul essai, 40 A en 4S avec la même hélice, ESC 65 A → **non vérifié** (avant : ok).

Effet sur les whoops du 008 : à compter après sa fusion.
