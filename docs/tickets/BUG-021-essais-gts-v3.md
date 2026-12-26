# BUG-021 — GTS V3 : essais peut-être calculés, et « ok » qui en dépendent

- Trouvé le 2026-12-26 pendant la revue + QA du 050 (point I1).
- Gravité : moyenne : un « ok » de l'ESC reposait sur un chiffre douteux. N'empêche jamais d'enregistrer.
- Branche : `fix/BUG-021-essais-gts-v3`
- Statut : **revue + QA rouge** (2026-12-26) ; trois points à trancher par le PO **avant la fusion**. **Non vérifié sur appareil.**

## Constat
Sept moteurs RCinPower GTS V3 ont des essais proportionnels d'un KV à l'autre, à l'arrondi près. Ce n'est pas une preuve, mais trois indices vont ensemble : tous les points communs sont constants, des témoins de même format ne le sont pas, et ce fabricant a déjà publié des valeurs calculées (Wasp, Supernova, Vanover).

Exemple : 1003 18000KV, hélice de 1,57 x 3,5 x 3, carte de 12 A. L'essai donne 8,7 A, donc « ok ». Le fabricant annonce 14,6 A pendant 3 s, donc rouge.

## Décision du PO (2026-12-26) [P]
Retirer les essais en attendant les fiches complètes. Les moteurs restent au catalogue, avec poids, KV, S, entraxe et tailles.

| Moteurs | Essais | Courant maximal | Réserves retirées |
|---|---|---|---|
| 0802 22000, 25000 et 27000KV | retirés | **retiré** : presque égal au plus fort essai, sans doute la même origine | `courant_bref` |
| 1002 14000 et 22000KV | retirés | gardé (9 et 14 A), avec `courant_bref` | `helice_rapprochee` |
| 1003 18000 et 22000KV | retirés | gardé (14,6 et 18,1 A), avec `courant_bref` | `helice_rapprochee` |

1002 19000KV et 1003 10000KV : inchangés, aucun rapport constant relevé.

## Critères
- [x] Plus de tableau pour les sept ; ni courant maximal ni `courant_bref` pour les trois 0802.
- [x] 1003 18000KV et 1002 22000KV, hélice de 1,57 x 3,5 x 3, 1S, carte de 12 A : rouge, avec `cal.esc.source_fiche`.
- [x] Les trois 0802 : ESC et décharge « non vérifié », jamais « ok ».
- [ ] Nouveaux « ok » : seulement les 407 ESC et 31 décharge listés ci-dessous, acceptés par le PO le 2026-12-26. Aucun autre. **Tenu sous 2 pouces, pas au-dessus** (revue, B1).
- [x] Temps de vol identiques ; les 222 autres moteurs inchangés.

## Avant / après
Les sept moteurs, 46 hélices de moins de 2 pouces, 100 cartes (ESC et FC avec ESC) en 1S, 2S, 4S et 6S, puis 236 batteries. Un cas ESC est un couple carte et S ; un cas décharge, une batterie.

**Poussée calculable** : 18 moteurs de whoop sur 49, contre 25 avant. Les sept autres affichent « donnée manquante », et le pilote peut saisir sa poussée.

### Nouveaux « ok » : 407 pour l'ESC, 31 pour la décharge
| Moteurs | Hélice | Cas | Cause |
|---|---|---|---|
| 1002 14000KV | Gemfan 1609-4 | ESC 164 (cartes de 20 A et plus), décharge 19 | le pas de cette hélice n'est pas connu |
| 1002 22000KV, 1003 18000 et 22000KV | Gemfan 1609-4 | ESC 81 chacun (cartes de 30 A et plus), décharge 2, 2 et 0 | même cause |
| 1002 14000KV en 2S | quatre HQProp de 1,8 pouce (1,1x3, 1,2x3, 1,3x3 et 1,4x2) | décharge 8 : Auline et GNB 2S HV 450 mAh 80C | 36 A disponibles, 36 A demandés par la fiche |

- **Gemfan 1609-4** : avec des essais, une hélice sans pas ne peut pas être comparée, donc « non vérifié ». Sans essai, la règle du BUG-007 ne demande que les pales : courant annoncé × 1,2 pour la quatrième pale. C'est ce que donne déjà tout moteur sans essai. Aucune carte de 12 A ou moins n'est concernée.
- **Hélices de 1,8 pouce** : l'essai retiré menait à 9,04 A par moteur, contre 9 A sur la fiche. Il manquait 0,2 A au total.

**Proposition au PO** : accepter. Le courant vient de la fiche, au-dessus de tous les essais retirés, avec la règle commune. Sinon, retirer aussi le courant maximal des quatre 1002 et 1003 : plus aucun « ok », mais plus de rouge ni d'orange non plus.

### « Ok » perdus
| Moteurs | Contrôle | Devient | Cas | Hélices ; cartes ou batteries |
|---|---|---|---|---|
| 0802 22000KV | ESC | non vérifié | 3 870 | 45 hélices ; 12 A et plus |
| 0802 25000KV | ESC | non vérifié | 3 870 | 45 hélices ; 12 A et plus |
| 0802 27000KV | ESC | non vérifié | 3 842 | 45 hélices ; 12 A et plus |
| 0802 22000, 25000 et 27000KV | décharge | non vérifié | 1 334, 1 131 et 1 036 | 45 hélices |
| 1002 14000KV | ESC | non vérifié | 68 | 9 hélices à 4 pales ; 12 A |
| 1002 22000KV | ESC | non vérifié | 8 | 8 hélices à 4 pales ; 20 A |
| 1003 18000KV | ESC | non vérifié | 9 | 9 hélices à 4 pales ; 20 A |
| 1002 22000KV | ESC | **rouge** | 12 | 1,57x1x2 (deux modèles) et 1,57x3,5x3 ; 12 A |
| 1003 18000KV | ESC | **rouge** | 8 | 1,57x0,8x3 et 1,57x3,5x3 ; 12 A |
| 1003 22000KV | ESC | orange | 3 | 1,57x0,8x3, 1,57x3,5x3 et 1,77x1,5x3 ; 20 A |
| 1002 14000 et 22000KV | décharge | non vérifié ; orange | 94 et 24 ; 20 et 44 | 4 pales ; hélices des essais |
| 1003 18000 et 22000KV | décharge | non vérifié ; orange | 21 et 9 ; 33 et 29 | 4 pales ; hélices des essais |

Les 0802 perdent aussi leurs alertes : une carte de 5 A passe de rouge ou orange à « non vérifié ». Contrepartie prévue par le PO.

## Réalisation
- `src/catalogue/donnees/moteur.json` : les sept moteurs. `versionCatalogue` et `reference-v1.json` inchangés.
- `tests/domaine/essais-calcules.test.ts` : liste d'attente vidée ; non-retour des essais, courants, réserves et contrôles. Écrits avant la correction, ces tests échouaient.
- `docs/sources.md` : règle [P] ajoutée ; le repère des 45 mm s'appuie sur le 1003 10000KV, dont les essais restent (+ 23 % de courant de 40 à 45 mm).
- Notes dans les fiches 050 et 041-10, et `docs/tests.md`.

Comment tester : `npx jest tests/domaine/essais-calcules`. Dans l'appli : un 1003 18000KV, une Gemfan 1635-3 et une carte de 12 A donnent un ESC rouge.

Résultats : 139 suites, 6 147 tests verts ; types et lint sans erreur. 10 tests ajoutés ; 19 cas générés par tableau disparaissent avec les 19 tableaux retirés. Export et `expo-doctor` non relancés, dépendances inchangées.

## Reste ouvert
Pages 55 et 59 de rcinpower.com, à ouvrir par le porteur s'il le souhaite. Si leurs tableaux complets montrent des rapports qui varient, les essais reviennent. Par défaut, ils restent absents.

## Réponse du PO aux nouveaux « ok » (2026-12-26) [P]
Les 407 « ok » ESC et les 31 de la décharge listés plus haut sont **acceptés** ; courant maximal des 1002 et 1003 gardé. Raison : avec la 1609-4, le courant annoncé × 1,2 dépasse le pire cas tiré des essais retirés. L'incohérence de la règle (hélice de pas inconnu, moteur avec essais) fera un ticket à part.

## Revue + QA (2026-12-26)
**Verdict : ROUGE.** La réalisation suit exactement la décision, mais un critère n'est pas tenu (B1) et deux faits sur lesquels la décision s'appuie sont contredits par les copies (I1, I2). Les trois points vont au PO ; aucun défaut de code.

### À trancher
**B1 (bloquant). D'autres « ok » apparaissent, hors des hélices comptées.** Le compte s'arrête sous 2 pouces. Avec les 103 hélices de 2 pouces et plus, les 100 cartes en 1S et 2S et les 64 batteries 1S et 2S :

| Moteur | Nouveaux « ok » ESC | Nouveaux « ok » décharge |
|---|---|---|
| 1002 14000KV | 15 479 | 2 782 |
| 1002 22000KV | 8 013 | 453 |
| 1003 18000KV | 8 012 | 450 |
| 1003 22000KV | 7 897 | 88 |

- Toutes ces hélices font 3,3 pouces ou plus. Exemple : 1002 14000KV, Hurricane 51433-3 de 5,1 pouces, 1S, carte de 12 A : « ok ».
- 42 918 sur 43 174 sont contredits par l'essai le plus fort de la fiche (hélice de 2 pouces), augmenté avec les coefficients du BUG-007. Le contrôle KV reste « non vérifié » : rien n'alerte.
- Montages absurdes pour un moteur de whoop, et règle déjà en place pour tout moteur sans essai. Mais ils étaient « non vérifié » avant ce ticket.

**I1 (important). Le courant gardé a la même origine que les essais retirés.** La décision le garde parce qu'il « ne vient pas des lignes saisies ». Il vient d'une ligne non saisie : l'essai GF2023R x 3 à 100 %.

| Moteur | Courant maximal | Essai GF2023R x 3 |
|---|---|---|
| 1002 14000KV | 9 A | 9 A |
| 1002 22000KV | 14 A | 14 A |
| 1003 18000KV | 14,6 A | 14,6 A |
| 1003 22000KV | 18,1 A | 18,1 A |

C'est la raison qui a fait retirer celui des 0802. Il reste prudent pour une hélice de moins de 2 pouces.

**I2 (important). Les fiches complètes sont déjà dans les copies**, en images (dossier du ticket 008). Le PO les croyait absentes. Rapports recalculés, arrondi compris, à 0,3 % près :

| Paire | Points | Poussée | Courant |
|---|---|---|---|
| 1003, 18000 et 22000KV | 14 | constant | constant |
| 1002, 14000KV en 2S et 22000KV en 1S | 10 | constant | constant |
| 0802, 22000 et 25000KV | 8 | constant | constant |
| 0802, 22000 et 27000KV | 8 | presque (0,7 % hors arrondi) | constant |
| 0802, 25000 et 27000KV | 8 | presque (0,6 % hors arrondi) | constant |
| 1002, 19000 et 22000KV | 10 | variable (3,2 %) ; **constant à 100 %** | variable (3,7 %) ; **constant à 100 %** |
| 1002, 14000KV en 2S et 19000KV en 1S | 10 | constant | variable (1,0 %) ; **constant à 100 %** |

Les fiches complètes **renforcent** le soupçon : rien à remettre. Mais le **1002 19000KV**, gardé pour « aucun rapport constant relevé », suit les deux autres à plein gaz sur ses cinq hélices. Seuls ses points à 50 % diffèrent.

**Pistes pour le PO**
- Retirer aussi le courant des quatre 1002 et 1003 : B1 et I1 réglés, mais plus d'alerte rouge ou orange.
- Ou garder ce courant, et refuser le « ok » quand l'hélice dépasse la taille du moteur : c'est une règle, donc un autre ticket.
- Dans les deux cas, dire si le 1002 19000KV reste.

### Vérifié
- **Sept moteurs changent, aucun autre** ; 222 identiques, ordre et en-tête aussi. Seuls bougent les essais, la remarque, les réserves, et le courant des 0802. `reference-v1.json` et `versionCatalogue` inchangés.
- Courants des 1002 et 1003 égaux aux images des fiches ; textes du PO exacts.
- **Sous 2 pouces : 407 « ok » ESC et 31 décharge**, mêmes moteurs, mêmes hélices et mêmes causes que la liste. Aucun autre dans ce champ. « Ok » perdus : mêmes comptes aussi.
- **Argument du PO sur la 1609-4 : confirmé** pour les quatre moteurs, et même par de vrais essais.

| Moteur | Courant utilisé | Pire cas du PO | Essai à 4 pales de la fiche |
|---|---|---|---|
| 1002 14000KV | 10,8 A | 9 A | 6,6 A (1635 x 4) |
| 1002 22000KV | 16,8 A | 14,1 A | 10,4 A (1635 x 4) |
| 1003 18000KV | 17,5 A | 16,2 A | 9,7 A (1609 x 4) |
| 1003 22000KV | 21,7 A | 20 A | 12 A (1609 x 4) |

- Poussée : « manquante » sans aucun chiffre sur 122 136 montages. Temps de vol « freestyle » identique partout.
- **Build déjà enregistré** : il s'ouvre pour les sept moteurs, et leur fiche dit « Donnée manquante ». Un courant corrigé par le pilote avant le retrait est gardé. Nouveau : `tests/ui/moteurs-sans-essai.test.tsx`.

### Contre-épreuves
Anciennes données remises : 17 tests en échec, sur les sept moteurs. Courant d'un seul 0802 remis : 1 échec. Annulées.

### Mineur
- **m1.** « Avant / après » : la fiche ne cite pas les alertes plus sévères (18 cas ESC, orange devenus rouges, sur 1002 14000KV, 1003 18000 et 22000KV). Sans danger.

### Tests
140 suites, 6 155 tests verts ; types, lint, export Android et iPhone sans erreur. Fait sur develop 1524052 : le 041-14b (type de batterie dans les calculs), fusionné depuis, n'est pas compris. À réunir et à relancer avec la correction.

### Non vérifié
Essai sur appareil ; pages en ligne ; CI.
