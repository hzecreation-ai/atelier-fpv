# 041-13 — Catalogue : moteurs 2 à 3 pouces

- Taille : M — Écran : non — US : CAT-1 (D17, D21). Fiche parent : 041.
- Dépend de : 041-11 et 041-9, fusionnés.
- Branche : `feature/041-13-2-3-pouces`
- Statut : **en revue** (2026-12-26)

## But
Ajouter des moteurs pour quads de 2, 2,5 et 3 pouces. Règles et critères : fiches 041 et 041-11. Châssis, hélices, batteries et VTX de ces tailles : 041-12.

## Réalisation (2026-12-26)
**49 moteurs ajoutés, 223 au total** (174 avant), dont **1 avec tableau** (2 tableaux, 22 points). `versionCatalogue` inchangée.

| Marque | Moteurs | Modèles |
|---|---|---|
| VCI | 15 | Spark 1103 (2), 1104 (2), 1106 (2), 1203, 1204, 1206 (2), 1408 (2), 1507.2 (2), 1805.4 3850KV |
| T-Motor | 10 | F2004 (2), F2203.5 (3), F1203, F1204 (2), F1303, DYH1408 |
| GEPRC | 10 | SPEEDX2 1102, 1104, 1202.5 (2), 1303.5 (2), 1404 3850 et 4600KV, GR1408 (2) |
| iFlight | 4 | XING2 1404 (3), VYRO 1202 |
| Happymodel | 4 | EX1103, EX1202.5 (2), EX1404 |
| Sub250 | 2 | 1304, 1404 |
| Skystars, BrotherHobby, RCinPower, FlyFish RC | 1 chacun | KOKO 1404 4600KV, TC 1404 3800KV, GTS V3 1304 8000KV, Flash 1303.5 |

**Pourquoi un seul tableau** : le catalogue n'a encore aucune hélice de 2 à 3 pouces, et un tableau sans hélice du catalogue est refusé. Voir « Tableaux à saisir après le 041-12 ».

### Classes
Règle du PO (041-9) : la taille annoncée pour un KV précis passe avant la plage générale de la page.

| Moteur | Texte de la page | Classes |
|---|---|---|
| [F2004](https://www.ligpower.com/product/f2004-fpv-motor.html) 1700KV | « 1700KV for 4-5" 6s ultralight drone » | 5 pouces |
| F2004 3000KV | « 3000KV for 3" cinewhoop, 4-5" toothpick/ultralight drone » | 3 et 5 pouces |
| [F2203.5](https://www.ligpower.com/product/f2203_5-fpv-motor.html) 1500KV | « 1500KV suitable for 5" long range build » | 5 pouces |
| F2203.5 2850KV | « 2850KV suitable for 3" Cinewhoop/Racewhoop » | 3 pouces |
| F2203.5 3550KV | « Matching Frame: 3-5 Inch », essais D90 en 3S et 4S | 3 et 3,5 pouces |
| [EX1404](https://www.rotorama.com/product/happymodel-ex1404-3500kv-2) | « designed primarily for 3-4" drones » | 3 et 3,5 pouces |
| [EX1103](https://www.rotorama.com/product/happymodel-ex1103-kv11000-2), [SPEEDX2 1102](https://geprc.com/product/geprc-speedx2-1102-10000kv/) | « 40mm - 2" propeller », « 1.6 inch -2 inch » | whoop 75 mm et 2 pouces |
| VYRO 1202 | aucune taille | 2 pouces, comme les 1202 et 1203 en 2S |

### Pièces existantes modifiées (6)
- **Classe 2 pouces ajoutée** : SPEEDX2 1002 (2), SPEEDX2 1003, Sub250 M2 1002 (2). Textes : « Compatible Models: 1.6-2 inch drones », « 1.6 inch -2 inch lightweight models », « Recommended propeller: 1.6-2" ».
- **SPEEDX2 1404 3000KV** (PO, 2026-12-26) : « 10A/3″ » lu comme 3 secondes. Réserve `courant_bref` à la place de `courant_autre_essai`, remarque du PO, courant inchangé (10 A). Même lecture pour le 4600KV (« 14.3A/3″ »). Compte des réserves et point M1 mis à jour dans la fiche 041-9.

### Contrôle
- Poids, KV, courants, entraxes et 22 points relevés, puis retrouvés dans le texte de chaque page par un second script : aucun écart. Il ne vérifie ni les tailles, ni les S, ni le rattachement d'une valeur au bon KV quand la page en décrit plusieurs.
- Courant annoncé comparé à tous les essais du même KV, même non saisis.

### Données absentes
| Donnée | Pièces | Raison |
|---|---|---|
| Courant maximal | F2004 (2), F2203.5 3550KV, F1204 6500KV | annoncé sous l'essai (21,2 pour 21,27 A ; 30,1 pour 30,12 ; 26,8 pour 26,87 ; 7 pour 7,04) |
| | GR1408 (2) | « Max Current(180S) 22.3A » identique sur les pages des 2500 et 3750KV |
| | VYRO 1202 | « 44.63A » pour un moteur de 4,5 g : invraisemblable |
| | Spark 1507.2 3900KV | 23,5 A à l'essai, sans maximum annoncé |
| | GEPRC 1104, 1202.5 et 1404 3850KV, Happymodel, Sub250, Skystars, BrotherHobby, RCinPower, FlyFish RC | non publié |
| Entraxe | F2004, F2203.5, F1204, F1303 | plan publié seulement en image |
| | EX1103, GR1408 | non publié en texte |

### Réserves
33 pièces en portent au moins une : `s_max_deduit` 23, `courant_bref` 7, `courant_gamme` et `poids_sans_cable` 2 (les GR1408), `helice_rapprochee` 1.

### Points d'attention pour la revue
- **F2203.5 3550KV** : la page écrit « GEMFAN D90 », sans nombre de pales. Rapprochée de la D90-3, avec `helice_rapprochee`.
- **Neuf poids sans précision sur les fils** : SPEEDX2 1104 et 1202.5 (2), EX1103, EX1202.5 (2), Sub250 1304 et 1404, KOKO 1404. L'écart publié sur le F1203 est de 0,8 g par moteur. Question au PO.
- **KOKO 1404** : vendu par deux, « Weight: 9g » lu comme le poids d'un moteur, comme les autres 1404.
- **Spark 1103 à 1206** : vendus par deux ; la page donne le poids d'un moteur.
- **GTS V3 1304** : 7,7 g avec le fil long, 6,2 g avec 5 cm. Le premier est saisi.

### Moteurs laissés de côté
| Moteur | Raison |
|---|---|
| XING 1303 5000KV | « only 6.5g on short wires » : à joindre au ticket 050 |
| GTS V3 1404.6 3850KV | « 9g (with 3cm cable) » : à joindre au ticket 050 |
| Axisflying C145 | poids absent du texte des deux pages lues ; entraxe de 12 mm chez le fabricant, 9 mm chez Rotorama |
| GR1404 (3) | même poids, courant et résistance pour les trois KV ; KV du menu différent du titre sur deux pages ; aucune taille annoncée |
| Aether 1404 3000KV | poids non publié pour ce KV |

Les pages de catégorie de Rotorama citent d'autres moteurs (Darwin FPV, Flash Hobby, Sequre, autres KOKO), non lus : le nombre visé était atteint.

### Tableaux à saisir après le 041-12
Tous sont en texte, dans des pages déjà lues. Il faut l'hélice au catalogue, avec les mêmes dimensions.

| Moteur | Hélices d'essai |
|---|---|
| F1203 | GF 2023-3 et 2020-4 (2S et 3S), GF D63-3, G 3018-2 (2S) |
| F1204 5000KV ; 6500KV | GF 2540, HQ 3020 ; GF 3016, HQ 3020 |
| F1303 | HQ 3018, GF 2540 |
| DYH1408 | GF 2828 |
| F2004 3000KV | GF D76, T76 |
| F2203.5 2850KV | GF D76, HQ Duct 75MM*6 |
| Déjà au catalogue : F1404, F1408-II, P1804 | GF 3016 et 3028-3, HQ 3*3*3, T-Hobby 76s-3, GF76-5 |

### À lire par le porteur (7)
| Où | À relever |
|---|---|
| ligpower.com, F2004, F2203.5, F1204, F1303 | entraxe sur le plan |
| shop.iflight.com, XING2 1404 | essais |
| shop.iflight.com, VYRO 1202 | courant maximal, essais |
| axisflying.com, C145 | poids, entraxe |

### Accès aux sites
- Client `catalogue-reader/1.0 (automated AI assistant)`, `robots.txt` relu d'abord, une adresse par commande, 15 s au moins entre deux pages d'un même site. **Aucun refus.**
- Deux sites : www.rotorama.com (27 pages, dont 2 de catégorie) et www.ligpower.com (3). Le reste vient des pages enregistrées au 041-9.
- Pages web seulement : aucune image, aucun PDF, aucun script. Aucune adresse devinée : toutes viennent de pages déjà lues.

### Questions au PO
1. **Tailles des moteurs déjà au catalogue** : 13 moteurs classés seulement en 3,5 pouces ont une page qui annonce aussi 2,5 ou 3 pouces : F1404 (3), F1408-II (2), P1804 (2), SPEEDX2 1404 3000KV et 1505, ECO II 2004 3000KV, Aether 1404, 1505 et 2006. Proposition : ajouter ces classes, dans un petit ticket.
2. **Tableaux** ci-dessus. Proposition : un petit ticket après la fusion du 041-12.
3. **Neuf poids sans précision sur les fils**. Proposition : les garder avec la remarque. L'écart possible est d'environ 3 g pour le quad, plus qu'au 041-9.
4. **XING 1303 et GTS V3 1404.6**. Proposition : les joindre au ticket 050.

### Tests
`tests/domaine/catalogue-moteurs-2-3-pouces.test.ts` : 56 tests. Aucune règle ni aucun test existant modifié.

### Comment tester
`npm ci`, `npx jest src/catalogue tests/domaine`, puis `npm run verifier`.

### Résultats
Types et lint (`npx expo lint --no-cache`) sans erreur, export Android et iOS réussi, **115 suites, 5 282 tests verts** (`--maxWorkers=2`). `expo-doctor` non lancé.

Non vérifié sur appareil : aucun écran dans ce ticket, mais les tailles 2, 2,5 et 3 pouces apparaissent maintenant dans le filtre du catalogue. CI non exécutée.
