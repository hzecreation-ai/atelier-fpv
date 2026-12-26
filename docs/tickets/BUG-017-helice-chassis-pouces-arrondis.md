# BUG-017 — Hélice et châssis de whoop : une hélice à la bonne taille est signalée trop grande

- Trouvé le 2026-12-26 par le PO, en répondant au BUG-016. Même cause, autre contrôle.
- Gravité : moyenne. Fausse alerte orange, ou « non vérifié » au lieu de « ok ». N'empêche jamais d'enregistrer.
- Statut : **terminé** (2026-12-26), revue + QA verte — **Non vérifié sur appareil** (aucun écran ne montre encore ces contrôles)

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

Code : `controlerHelice`, `src/domaine/compatibilite/mecanique.ts`. Tests : `mecanique.test.ts` et `catalogue-whoops-041-10.test.ts`, « BUG-017 ».

## Attendu
- [x] Une hélice et un châssis de la même taille vendue (31, 35, 40 ou 45 mm) donnent « ok ».
- [x] Une hélice d'une taille au-dessus reste signalée comme aujourd'hui.
- [x] Au-dessus de 45 mm, rien ne change.
- [x] Les textes restent vrais à la lecture. Ils sont en pouces : « 1,6 pouce ne dépasse pas 1,57 pouce » serait faux. Tailles de whoop à écrire en mm, textes fournis par le PO.

## Piste
Lire les deux tailles avec la règle du BUG-016 (`TAILLES_WHOOP_MM`, `TOLERANCE_TAILLE_WHOOP_MM`), puis comparer.

## Réponse du PO (2026-12-26) [P]
1. La taille du **châssis** se lit comme au BUG-016 : 31, 35, 40 ou 45 mm si elle en est à 0,8 mm au plus, sinon le mm entier.
2. À 45 mm ou moins, l'hélice se lit de la même façon ; les deux tailles se comparent et s'écrivent en mm.
3. Au-dessus de 45 mm, rien ne change, tout reste en pouces.

Seuils, niveaux et priorité du maximum annoncé inchangés. L'unité dépend du châssis seul. Textes exacts : `docs/besoins.md`, contrôle 1.

| Hélice | Châssis | Maximum annoncé | Taille conseillée seulement |
|---|---|---|---|
| 1,6 (40 mm) | 1,57 (40 mm) | ok | ok |
| 1,42 (36 mm) | 1,38 (35 mm) | orange | non vérifié |
| 1,61 (41 mm) | 1,57 ou 1,6 (40 mm) | orange | non vérifié |
| 1,81 (46 mm) | 1,77 ou 1,8 (45 mm) | orange | non vérifié |
| 1,26 (32 mm) | 1,22 (31 mm) | rouge | orange |
| 1,77 (45 mm) | 1,57 (40 mm) | rouge | rouge |
| 2 (51 mm) | 1,77 (45 mm) | rouge, en mm | rouge, en mm |
| 1,22 | 5 pouces | ok, en pouces | ok, en pouces |

Limite acceptée (corrigée par le PO au [BUG-019](BUG-019-faux-ok-pieces-saisies.md)) : un dépassement réel de moins de 1 mm entre deux pièces de la même taille vendue n'est pas signalé.

- [x] Les 9 châssis du constat donnent « ok » avec l'hélice de leur taille, écrite des deux façons.
- [x] Chaque ligne du tableau est testée, tailles écrites comprises.
- [x] Châssis de plus de 45 mm : mêmes résultats et mêmes phrases.
- [x] Aucun texte ne mélange mm et pouces.
- [x] Même résultat pour « Mes pièces » : même contrôle, mêmes données.
- [x] Une seule fonction lit la taille, partagée avec le contrôle KV.
- [x] `chassis.json` et `helice.json` inchangés.

## Réalisation
- `src/domaine/compatibilite/taille-helice.ts` (nouveau) : `tailleHelice_mm`, sortie de `electrique.ts`, et l'écriture en mm ou en pouces.
- `src/domaine/compatibilite/mecanique.ts` : `controlerHelice`. `electrique.ts` : import seulement.
- `src/i18n/fr.json` : les six textes du PO, mot pour mot.
- Tests : `mecanique.test.ts`, `catalogue-whoops-041-10.test.ts`, `textes-compatibilite.test.ts`.
- **Tests existants modifiés** : `mecanique.test.ts` lit les tailles dans `textes` et non plus dans `parametres` ; `cal.helice.ok` se compare à `besoins.md`, plus à la fiche 004.

Comment tester : `npx jest src/domaine/compatibilite tests/domaine/catalogue-whoops tests/i18n/textes-compatibilite`.

Résultats : 115 suites, 5241 tests verts ; types, lint et export Android et iPhone sans erreur.

### Avant et après sur tout le catalogue
127 châssis avec 146 hélices, soit 18 542 couples. 39 changent, tous vers « ok », tous entre tailles identiques :

| Hélices | Châssis | Avant | Couples |
|---|---|---|---|
| 1,4 : Gemfan 35mm-3 et 35mm-4, HQProp 1.4x1x2, 1.4x0.9x3, 1.4x1.1x3 | Meteor65 Pro (maximum 1,38) | orange | 5 |
| 1,6 : HQProp 1.6x1.6x4, 1.6x0.9x3, 1.6x1.2x2, 1.6x1x2 | Mobula7 V4, Cockroach 75 LiteAF (maximum 1,57) | orange | 8 |
| 1,6 : les mêmes | Meteor75 V2, Firefly16 1S Nano Baby V3, Cockroach75 Extreme-Durable, NF16 (conseillée 1,57) | non vérifié | 16 |
| 1,8 : HQProp 1.8x1.1x3, 1.8x1.4x2, 1.8x1.2x3, 1.8x1.3x3, 1.8x1.1x4 | Meteor75 Pro, Firefly18 1S Nano Baby V3 (conseillée 1,77) | non vérifié | 10 |

Les 3 454 rouges restent rouges. Les 11 388 couples avec un châssis de plus de 45 mm sont identiques, phrase comprise. Le contrôle KV ne change pas.

### Points d'attention
- Une hélice publiée 1 mm plus grande que le châssis n'est jamais « ok » : vérifié pour chaque mm de 20 à 60, avec un maximum comme avec une taille conseillée.
- Un écart autour d'une taille vendue n'est plus vu : c'est la règle, à 0,8 mm au plus de chaque côté, soit jusqu'à 1,5 mm entre une hélice et un châssis (corrigé en revue). Ramené à moins de 1 mm au BUG-019.
- Rien à voir sur appareil : aucun écran n'affiche encore ces phrases (corrigé en revue).

## Revue + QA (2026-12-26)
**Verdict : vert.** Aucun point bloquant ni important.

- **Suite complète** : 116 suites, 5 243 tests verts ; types, lint, export Android et iPhone sans erreur.
- **Avant et après, refait avec l'ancien contrôle** : 18 542 couples, 39 changent, tous vers « ok ». Les deux tailles sont identiques en mm dans les 39 cas, avec 0,51 ou 0,76 mm d'écart réel. Les 3 454 rouges restent rouges. Châssis de plus de 45 mm : mêmes phrases, mot pour mot. Aucun texte ne mélange les unités.
- **1 mm de trop** : jamais « ok » entre deux tailles écrites en mm entiers.
- **Textes** : les six sont ceux du PO, mot pour mot, dans `fr.json` et `besoins.md`.
- **Tests existants modifiés** : seulement ce que la règle impose, aucun affaibli.
- **Test ajouté** : `tests/domaine/whoops-regles-revue.test.ts`, la règle réécrite d'après le PO, comparée pour chaque couple de 0,8 à 2,2 pouces. Contre-épreuves : 3 sur 3 détectées.

Remarque mineure, pour le PO : au centième de pouce, une hélice peut dépasser de 1 à 1,5 mm et être « ok », si les deux tailles tombent autour d'une même taille vendue (châssis 1,19, hélice 1,25 : rouge avant, « ok » maintenant). C'est la règle du PO, mais sa limite écrite ne cite que le châssis de 1,55 pouce. Aucune pièce du catalogue n'est concernée, seulement des pièces saisies. Le PO a refusé cette limite : BUG-019.

Aucun écran n'appelle encore ce contrôle : pas d'essai sur appareil possible.
