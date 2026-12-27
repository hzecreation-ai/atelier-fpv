# 041-12 — Catalogue : châssis, hélices, batteries et VTX 2 à 3 pouces

- Taille : M — Écran : non — US : CAT-1 (D17, D21). Fiche parent : 041.
- Dépend de : 041-11, 041-9 et 041-10, fusionnés.
- Branche : `feature/041-12-2-3-pouces-pieces`, puis `feature/041-12-chassis` pour les châssis
- Statut : hélices et premier lot de pièces **terminés** (2026-12-26), revue + QA verte, fusionnés dans `develop` en local ; châssis (2026-12-27) **terminés**, revue + QA verte, fusionnés dans `develop` — **Non vérifié sur appareil**

## But
Ajouter des pièces pour quads de 2, 2,5 et 3 pouces. Règles et critères : fiches 041 et 041-11. Moteurs : 041-13. Reclassement des moteurs et tableaux de poussée : 041-17 et 041-18.

## Premier lot : réalisation (2026-12-26)
**25 pièces ajoutées** : 24 batteries (236 au total) et 1 VTX (95 au total). **29 pièces existantes changent de tailles.** `versionCatalogue` inchangée.

Aucun site contacté. Tout vient des copies de pages faites le 2026-12-25 pour les lots précédents ; `verifie_le` garde cette date.

### Batteries ajoutées, taille écrite sur la page
| Batterie | Poids | Taux continu | Texte de la page | Classes |
|---|---|---|---|---|
| CNHL MiniStar 4S 650 150C | 80 g | 150C | « compatible 2-inch and 2.5-inch CineWhoops » | 2, 2,5 |
| CNHL MiniStar 4S 650 70C | 87 g | 70C | « go-to choice for 2–2.5-inch 4S FPV quads » | 2, 2,5 |
| CNHL Pizza 4S 600 120C | 75 g | 120C | « Keeps your 2–2.5” build agile » | 2, 2,5 |
| CNHL MiniStar 4S LiHV 550 70C | 58 g | 70C | « 1.6 to 2.5 inch propeller FPV drones » | 75 mm, 2, 2,5 |
| GEPRC 4S LiHV 530 | 51,2 g | 90C | « for 2-3 inch drone » | 2, 2,5, 3 |
| GEPRC 4S LiHV 660 | 64,1 g | 90C | « for 2-3 inch drone (Such as CineLog series) » | 2, 2,5, 3 |
| GNB 4S LiHV 720 | 72 g | 100C | « 2 to 3 inch Drone » | 2, 2,5, 3 |
| TheFPV 4S 850 | 110 g | 120C | « perfectly tailored for your 3-inch quads » | 3 |

La MiniStar 550 70C reçoit `75mm` pour ses 1,6 pouce, comme la TAKER 20A (043).

### Batteries ajoutées, classées d'après une voisine
Aucune taille sur la page. La voisine est nommée dans la remarque de chaque pièce.

| Batterie | Poids | Taux continu | Voisine | Classes |
|---|---|---|---|---|
| CNHL MiniStar 4S 450 150C | 50 g | 150C | CNHL MiniStar 4S LiHV 550 70C | 2, 2,5 |
| CNHL MiniStar 4S 450 70C | 62 g | 70C | la même | 2, 2,5 |
| CNHL MiniStar 4S LiHV 450 70C | 59 g | 70C | la même | 2, 2,5 |
| CNHL MiniStar 4S LiHV 550 150C | 58 g | 150C | la même | 2, 2,5 |
| Tattu 4S 450 75C | 55 g | 75C | la même | 2, 2,5 |
| Tattu 4S 450 75C long | 58 g | 75C | la même | 2, 2,5 |
| TBS Graphene 4S 380 | 42 g | 80C | la même | 2, 2,5 |
| BETAFPV LAVA 4S LiHV 550 | 56,5 g | 75C | la même | 2, 2,5 |
| BETAFPV 4S 750 | 81,74 g | 95C | CNHL Lightning 4S LiHV 750 | 2,5, 3 |
| BETAFPV LAVA BT3.0 2S LiHV 550 | 29 g | 75C | Tattu 2S 550 et 650 | 2, 2,5, 3 |
| CNHL MiniStar HV 2S 550 | 35 g | 70C | les mêmes | 2, 2,5, 3 |
| Auline 2S 500 | 35,3 g | 80C | les mêmes | 2, 2,5, 3 |
| Flywoo Explorer 2S HV 550 | 26,5 g | 80C | les mêmes | 2, 2,5, 3 |
| Tattu 4S HV 450 long | 49 g | 95C | GEPRC 4S LiHV 530 | 2, 2,5, 3 |
| Tattu 2S HV 650 | 33 g | 95C | Tattu R-Line 2S HV 550 | 2, 2,5, 3 |
| Tattu 2S HV 750 | 37 g | 95C | la même | 2, 2,5, 3 |

Pour les trois dernières, la catégorie « 2-3 Inch Quad Batteries » de Tattu confirme le classement. Elle ne le fonde pas (réponse 2 du PO).

### VTX ajouté
DarwinFPV Ape 600mW : 3,5 g, 5 V, « suitable for smaller 2-3" drones » ([Rotorama](https://www.rotorama.com/product/darwinfpv-25-600mw-vtx)). Écarté du 041-4 en attendant ces tailles.

### Pièces déjà au catalogue
| Pièce | Avant | Après | Texte de la page |
|---|---|---|---|
| CNHL MiniStar 4S 850 150C XT30 | 3,5 | 2,5 | « 2.5-inch FPV drones » ; 3,5 pouces nulle part |
| CNHL Lightning 4S LiHV 750 | 3,5 | 2,5, 3 | « 2.5-inch to 3-inch CineWhoops » ; 3,5 pouces nulle part |
| TAKER F405 20A ELRS | 75 mm | + 2 | « ideal for 1.6-inch to 2.2-inch micro FPV builds » |
| GNB 4S 930 et 4S LiHV 850 | 3,5 | + 2,5, 3 | « 2.5 to 4 inches Propeller FPV » |
| Tattu R-Line V5 4S 850 et 6S 850 | 5, 3,5 | + 3 | « ideal match for 3 to 5-inch FPV drones » |
| Tattu R-Line V5 6S 1050 | 3,5 | + 3 | même texte |
| Tattu R-Line 4S 750 | 3,5 | + 3 | « powerful FPV 3inch and also 4inch copters » |
| BosLipo P7 4S 850 | 3,5 | + 3 | « moderne 3- bis 4-Zoll-FPV-Drohnen » |
| BosLipo P7 6S 650 | 5, 3,5 | + 3 | « leichte 3- bis 5-Zoll-Builds » |
| BETAFPV 4S 850 75C | 5, 3,5 | + 3 | « 3-5 inch Toothpick Quad » |
| GEPRC 6S LiHV 1550 | 5, 3,5 | + 3 | « more power for 3-5 inch drone » |
| GEPRC 4S et 6S LiHV 1100 (deux) | 3,5 | + 3 | même texte |
| GEPRC 4S LiHV 720 | 3,5 | + 2, 2,5, 3 | « specially designed for 2-4 inch quadcopter » |
| CNHL Black 4S 1100 100C et V2 130C | 3,5 | + 2,5 | « also 2.5 inch cinwhoop drone » |
| DJI O4 Air Unit Pro | 5, 3,5 | + 3 | « drone frames of 3 inches and above » (Axisflying) |
| DJI O4 Wide Air Unit | 75 mm | + 2 | « At 13g including the camera, it is made for 2-inch and smaller micro FPV drones » ([page Flywoo](https://flywoo.net/products/o4-wide-air-unit), version de 13 g) |
| Tattu R-Line 2S 550 et 2S HV 550 | 75 mm, 3 | + 2, 2,5 | « multirotor FPV from size 100 to 180, such as […] 3 inch Toothpick size Quad, Tiny Whoop » |
| SpeedyBee F405 Mini et BLS 35A Mini V2 | 5, 3,5 | + 2, 2,5, 3 | « any 2-4 inch and lightweight 5-inch drones », pour la pile |
| SpeedyBee F7 Mini et BLHeli_S 35A Mini | 5, 3,5 | + 2, 2,5, 3 | « Tune FC + ESC without a PC for your 2-4” quads » |
| BETAFPV SuperX Mono | 5, 3,5 | + 2, 2,5, 3 | colonne « SuperX Mono RX », ligne « Recommended » : « 2''- 5'' drones » ; colonne « SuperX Nano RX » : « 5'' + drones » |
| SpeedyBee Master3X | 3,5 | + 3 | « Modular Frame 3-3.6 Inch » |
| RVS SmolYeet35 V2 | 3,5 | + 3 | « Prop size: 3-3.5" » |

La GEPRC 4S 720 et la Tattu 4S 650 HV étaient bien déjà au catalogue : pas de doublon.

### Tailles relevées mais non retenues
- **Tattu R-Line V5 4S 1300** : sa page dit « 3 to 5-inch », mais dans une phrase qui décrit une « 850mAh 3S ». Texte recopié d'une autre batterie.
- **BETAFPV A03 400mW** : reste en 3,5 pouces. « 3-5 inch Drones » est la colonne du M02.
- **Flywoo O4 Wide Air Unit Pro** (19 g) : reste en 5 et 3,5 pouces. « 2-inch and smaller » décrit la version de 13 g.
- **FlyFish Volador VX3.5** : « 3~3.5 inch » vaut pour le VX3 et le VX3.5 ensemble.
- Avis de clients, noms de quads, menus et catégories des boutiques : ignorés.

### Étendue de la recherche
Copies retrouvées pour 718 des 870 pièces hors moteurs. **152 pièces sans copie rattachée, donc non contrôlées** : 39 caméras, 32 batteries, 22 châssis, 18 VTX, 15 ESC, 13 récepteurs, 10 FC, 3 hélices. Comptes faits avant l'ajout des 13 batteries classées d'après une voisine.

## Données absentes et réserves
- `poids_approche` : les huit CNHL lues chez CNHL (« Approx. ») et les Tattu 2S 650 et 750, dont la marge de ± 20 g dépasse la moitié du poids.
- `poids_a_20g` : les trois Tattu 4S 450. `poids_a_10g` : TheFPV 4S 850.
- Entraxe de l'Ape : non publié. La page ne dit pas si l'antenne est dans les 3,5 g.
- Taux unique sur la page (GNB, Tattu, TBS, BETAFPV, Flywoo) : lu comme taux continu, comme pour les mêmes marques aux 041-7 et 041-10. Auline : taux écrit seulement dans le titre.
- LAVA 4S 550 : la page écrit 68,36 Wh, impossible pour 550 mAh en 15,2 V (8,36 Wh). Donnée non utilisée.

## Laissés de côté
| Pièce | Raison |
|---|---|
| Flywoo Explorer 4S 450 HV | tension de charge incertaine, donc risque |
| GEPRC 6S 380 LiHV | 6S : hors demande (2S à 4S) |

## Second lot : hélices, réalisation (2026-12-26)
**46 hélices ajoutées** (197 au total) : 10 en 2 pouces, 15 en 2,5 pouces, 21 en 3 pouces. 25 HQProp, 21 Gemfan. `versionCatalogue` : 2026.12.25. Aucune autre pièce modifiée, aucune règle touchée.

Le porteur a autorisé la lecture des pages de gfprops.com et hqprop.com (2026-12-26). `robots.txt` respecté, une page à la fois, au moins 11 s d'écart. **57 pages produit lues, aucun refus.** Adresses prises dans cette fiche ou dans les catégories des sites. Chaque valeur a été comparée une seconde fois à la page enregistrée : aucun écart.

Toutes sont en polycarbonate d'après leur page. Source : la page du fabricant, lue le 2026-12-26. « — » : non écrit sur la page. « 3018 » est la T3x1.8x3 de HQProp, « 3020 » la T3x2x3.

| Hélice | Taille | g | Ø publié → pouces | Pas | Pales | Fixation publiée | Moteurs annoncés |
|---|---|---|---|---|---|---|---|
| [HQProp T3x1.8x3](https://www.hqprop.com/hqprop-t3x18x32cw2ccw-poly-carbonate-15mm-p0256.html) | 3 | 1,2 | 3 inch → 3 | 1,8 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp Durable T3x2x3](https://www.hqprop.com/hq-durable-prop-t3x2x3-2cw2ccw-poly-carbonate--p0365.html) | 3 | 1,2 | 3 inch → 3 | 2 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp 3x3x3](https://www.hqprop.com/hq-durable-prop-3x3x3-2cw2ccw-poly-carbonate-p0087.html) | 3 | 1,55 | 3 inch → 3 | 3 | 3 | trou de 5 mm | — |
| [HQProp T3x3x3](https://www.hqprop.com/hq-durable-prop-t3x3x3-2cw2ccw-poly-carbonate-p0091.html) | 3 | 1,48 | 3 inch → 3 | 3 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp Durable T3x2.5x3](https://www.hqprop.com/hq-durable-prop-t3x25x3-grey-2cw2ccw-poly-carbonate-p0221.html) | 3 | 1,35 | 3 inch → 3 | 2,5 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp Durable T3x1.5x3](https://www.hqprop.com/hq-durable-prop-t3x15x3-grey-2cw2ccw-poly-carbonate-p0241.html) | 3 | 1,13 | 3 inch → 3 | 1,5 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp T3x2](https://www.hqprop.com/hq-durable-prop-t3x2-2cw2ccw-poly-carbonate-p0161.html) | 3 | 0,95 | 3 inch → 3 | 2 | 2 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp T3x1.6x3](https://www.hqprop.com/hqprop-t3x16x3-grey-2cw2ccw-poly-carbonate-p0446.html) | 3 | 1,3 | 3 inch → 3 | 1,6 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp T3x2.9x3](https://www.hqprop.com/hqprop-t3x29x3-grey-2cw2ccw-poly-carbonate-p0497.html) | 3 | 1,7 | 3 inch → 3 | 2,9 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp T2.8x2.4x3](https://www.hqprop.com/hqprop-t28x24x3-grey-2cw2ccw-poly-carbonate-p0463.html) | 3 | 1,83 | 2.8 inch → 2,8 | 2,4 | 3 | « Shaft : 1.5mm » | — |
| [HQProp D76mm x3 Cinewhoop](https://www.hqprop.com/hqprop-d76mmx3-for-cinewhoop-grey-2cw2ccw-poly-carbonate-p0340.html) | 3 | 2 | 76MM → 2,99 | 3 | 3 | trou de 5 mm | — |
| [HQProp DT76mm x3 V2 Cinewhoop](https://www.hqprop.com/hqprop-dt76mmx3-v2-for-cinewhoop-2cw2ccw-poly-carbonate-p0381.html) | 3 | 1,65 | 76MM → 2,99 | 3 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp DT76mm x4 Cinewhoop](https://www.hqprop.com/hqprop-dt76mmx4-for-cinewhoop-grey-2cw2ccw-poly-carbonate-p0376.html) | 3 | 1,99 | 76MM → 2,99 | 3 | 4 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp DT63mm x3 V2](https://www.hqprop.com/hq-durable-prop-t63mmx3v2-grey-2cw2ccw-poly-carbonate-p0386.html) | 2,5 | 1,13 | 63MM → 2,48 | 2,5 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp DT63mm x4](https://www.hqprop.com/hq-durable-prop-t63mmx4-light-grey-2cw2ccw-poly-carbonate-p0385.html) | 2,5 | 1,28 | 63MM → 2,48 | 1,5 | 4 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp DT63mm x5](https://www.hqprop.com/hq-durable-prop-t63mmx5-light-grey-2cw2ccw-poly-carbonate-p0384.html) | 2,5 | 1,53 | 63MM → 2,48 | 1,5 | 5 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp T2.5x1.9x3](https://www.hqprop.com/hqprop-t25x19x3-grey-2cw2ccw-poly-carbonate-p0473.html) | 2,5 | 0,88 | 2.5 inch → 2,5 | 1,9 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp T2.5x2x3 V2S](https://www.hqprop.com/hqprop-t25x2x3v2s-2cw2ccw-poly-carbonate-p0271.html) | 2,5 | 1,2 | 2.5 inch → 2,5 | 2 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp RT2.5x2.1x3](https://www.hqprop.com/hqprop-rt25x21x3-grey-2cw2ccw-poly-carbonate-p0470.html) | 2,5 | 1,16 | 2.5 inch → 2,5 | 2,1 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp TR2.5x2.5x3](https://www.hqprop.com/hqprop-tr25x25x3-grey-2cw2ccw-poly-carbonate-p0422.html) | 2,5 | 1,15 | 2.5 inch → 2,5 | 2,5 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp 2.5x1.1x3](https://www.hqprop.com/hqprop-25x11x3-grey-2cw2ccw-poly-carbonate-12mm-shaft-p0487.html) | 2,5 | 0,6 | 2.5 inch → 2,5 | 1,1 | 3 | « Shaft : 1.2/1.5mm » | — |
| [HQProp T2.2x1.6x3](https://www.hqprop.com/hqprop-t22x16x3-grey-2cw2ccw-poly-carbonate-p0452.html) | 2 | 0,67 | 2.2 inch → 2,2 | 1,6 | 3 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp T51mm x4](https://www.hqprop.com/hqprop-t51mmx4-light-grey-2cw2ccw-poly-carbonate-p0383.html) | 2 | 0,6 | 2 inch → 2 | 1,5 | 4 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp T51mm x6](https://www.hqprop.com/hqprop-t51mmx6-light-grey-2cw2ccw-poly-carbonate-p0318.html) | 2 | 0,94 | 2 inch → 2 | 1,5 | 6 | « Shaft : 2/1.5/2 mm » | — |
| [HQProp Ultralight 2x0.8x3 (51 mm)](https://www.hqprop.com/hq-ultralight-prop-2x08x3-51mm-grey2cw2ccw-pc-1mm-shaft-p0469.html) | 2 | 0,4 | 2 inch(51mm) → 2 | 0,8 | 3 | axe de 1 mm | — |
| [Gemfan Flash 2540-3](https://www.gfprops.com/products/gemfan-flash-2540-3.html) | 2,5 | 0,98 | 63.5mm → 2,5 | 2,4 | 3 (nom) | trois trous de 1,5 mm | 1404-1106 |
| [Gemfan 3016-3 Toothpick](https://www.gfprops.com/products/gemfan-3016-3-toothpick-props.html) | 3 | 1,18 | 76.5mm → 3 | 1,5 | 3 (nom) | trou de 2 ou 1,5 mm | 1108-1303 |
| [Gemfan 3018-2 Toothpick](https://www.gfprops.com/products/gemfan-3018-2-toothpick-props.html) | 3 | 0,83 (1,66 la paire) | 76.5mm → 3 | 1,6 | 2 (nom) | trou de 2 ou 1,5 mm | 1108-1303 ; 1303 5000kv |
| [Gemfan D76-5 Cinewhoop](https://www.gfprops.com/products/gemfan-d76-5-3-cinewhoop-props.html) | 3 | 3 | 76mm/3'' → 3 | 3 | 5 (nom) | M5 et T-mount, avec adaptateur | 1408-1606 |
| [Gemfan Hurricane 3020-3](https://www.gfprops.com/products/gemfan-hurricane-30203.html) | 3 | 1,3 | 76.5mm → 3 | 2 | 3 (nom) | T-mount, 1,5 ou 2 mm | 1106 and up |
| [Gemfan Windancer 3028-3](https://www.gfprops.com/products/gemfan-windancer-3028-3.html) | 3 | 1,49 | 77.06mm → 3 | 2,1 | 3 (nom) | T-mount et M5, avec adaptateur | 1106-1306 |
| [Gemfan Flash 3052-3](https://www.gfprops.com/products/gemfan-flash-3052-3.html) | 3 | 1,65 | 76.35mm → 3 | 3,5 | 3 (nom) | M5 et T-mount 1,5 mm | 1306-1806 |
| [Gemfan 3029-3 Drone Soccer](https://www.gfprops.com/products/gemfan3029-3fordronesoccerf9a-b.html) | 3 | 1,7 | 76.2mm → 3 | 2,9 | 3 (nom) | trou de 1,5 mm | 1408 3900kv |
| [Gemfan DYH 2828-3 Drone Soccer](https://www.gfprops.com/products/gemfan-2828-3-prop-for-200mm-drone-soccer.html) | 3 | 1,7 | 71.12mm → 2,8 | 2,8 | 3 | T-mount 1,5 mm | 1506 4200kv |
| [Gemfan D63-3 Cinewhoop](https://www.gfprops.com/products/gemfan-d63-3-2-5-cinewhoop-props.html) | 2,5 | 1,4 | 63.5mm/2.5'' → 2,5 | 3 | 3 (nom) | trois trous de 1,5 mm | 1105-1108 |
| [Gemfan D63-5 Cinewhoop](https://www.gfprops.com/products/gemfan-d63-5-2-5-cinewhoop-props.html) | 2,5 | 1,76 | 63.5mm/2.5'' → 2,5 | 1,65 | 5 (nom) | trois trous de 1,5 mm | 1105-5500 |
| [Gemfan D2.5-3](https://www.gfprops.com/products/gan-feng-xin-kuan-luo-xuan-jiang-jiang-yed2-5-3.html) | 2,5 | 1,2 | 63.5mm → 2,5 | 2,4 | 3 (nom) | T-mount 1,5 mm | 1404 4600kv |
| [Gemfan Hurricane 2520-3](https://www.gfprops.com/products/hurricane2520-3.html) | 2,5 | 1 | 2.5in ; 64mm → 2,5 | 2 | 3 (nom) | T-mount 1,5 mm | 1106-1404 |
| [Gemfan 2512-3 Toothpick](https://www.gfprops.com/products/gemfan-2512-3-toothpick-props.html) | 2,5 | 0,8 | 63.76mm → 2,51 | 1,2 | 3 (nom) | trou de 1,5 mm | 1103-1108 |
| [Gemfan 2609-3 Drone Soccer](https://www.gfprops.com/products/gemfan-new-prop-2609-3.html) | 2,5 | 0,56 | 65mm → 2,56 | 0,9 | 3 | contradictoire | 0816 Brushed Motor /1104 |
| [Gemfan 2216S-3](https://www.gfprops.com/products/2216s-3pcprop.html) | 2 | 0,8 | 55.88mm → 2,2 | 1,6 | 3 | trou de 1,5 mm | 1104 |
| [Gemfan 2023-3 Toothpick](https://www.gfprops.com/products/gemfan-2023-3-toothpick-props.html) | 2 | 0,88 | 52.17mm → 2,05 | 2,3 | 3 (nom) | trois trous, 1 ou 1,5 mm | 1105-1108 |
| [Gemfan D51 2020-4 Cinewhoop](https://www.gfprops.com/products/gemfan-d51-2020-4-cinewhoop-props.html) | 2 | 0,91 | 50.3mm → 1,98 | 2 | 4 (nom) | trois trous de 1,5 mm | 1103-1105 |
| [Gemfan D51-5 Cinewhoop](https://www.gfprops.com/products/gemfan-d51-5-cinewhoop-props.html) | 2 | 0,996 | 51mm → 2,01 | 1,9 | 5 (nom) | trois trous de 1,5 mm | 1204 and up |
| [Gemfan Hurricane 2009-3](https://www.gfprops.com/products/gemfanhurricane2009-3.html) | 2 | 0,4 | 2in ; 51.3mm → 2 | 0,9 | 3 (nom) | T-mount 1,5 mm | 1002-1102 |
| [Gemfan Hurricane 2008-2](https://www.gfprops.com/products/hurricane2008-2.html) | 2 | 0,3 | 2in ; 51.3mm → 2 | 0,8 | 2 (nom) | T-mount 1,5 mm | 1002-1102 |

### Valeurs absentes ou contradictoires
- **Nombre de pales : 18 Gemfan sur 21.** Leur page ne l'écrit pas ; il vient du suffixe du nom publié (réponse 1 ci-dessous), noté « (nom) » dans le tableau. Aucun texte des pages enregistrées ne le contredit. Les photos n'ont pas été vues : elles sont sur un autre site, non autorisé.
- **Moteurs annoncés** : aucune HQProp.
- **Fixation** : le catalogue n'a pas de champ pour elle. Elle est dans la remarque de la pièce ; l'appli ne la contrôle pas. « 2/1.5/2 mm » est recopié tel quel, sans l'appeler T-mount.
- **Gemfan 2609-3** : trou de « 1/1.2/1.5 mm » en haut de page, « 1.2/1.4/1.5 mm » dans le tableau. Non tranché.
- **Gemfan D63-5** : moteur « 1105-5500 », sans doute une taille suivie d'un KV. Non utilisé.
- **Pas différent du nom** : 2540-3 (2,4), 3052-3 (3,5), 3028-3 (2,1), D63-5 (1,65). Le pas publié est gardé.

### Hélices lues mais laissées de côté
| Hélice | Raison |
|---|---|
| Gemfan 2015-2 | diamètre absent |
| HQProp T2X2X3, T2X2.5X3, T2X1.8X3, DT2X1.8X3, T2X2.2X3, T2X2X4, TR2X2.2X4, D2X1.9X4, 2X1X3, 2X1.5 | description vide : ni poids ni dimensions |

### Moteurs et hélices compatibles
69 moteurs du catalogue sont classés de 2 à 3 pouces ; chacun a au moins 10 hélices de sa taille. L'accord réel de fixation n'est pas vérifiable : aucune fiche moteur n'a le diamètre de l'axe. Ci-dessous, seulement ce que les pages Gemfan annoncent, comparé à la taille du moteur.

| Moteurs | Hélices qui les annoncent |
|---|---|
| 1002, 1003, 1102 (6,6 × 6,6 mm) | Hurricane 2009-3 et 2008-2, T-mount 1,5 mm |
| 1103 | D51 2020-4 ; 2512-3 |
| 1104 | 2216S-3, D51 2020-4 ; 2512-3, 2609-3 |
| 1106 | 2540-3, 2520-3, 2512-3, D63-3 |
| 1202.5 à 1206 | 2540-3, 2520-3 ; 3016-3, 3018-2, 3028-3 |
| 1303 à 1304 | 2540-3, 2520-3 ; 3028-3 ; 3016-3 et 3018-2 pour le 1303 seul |
| 1404 | 2540-3, 2520-3, D2.5-3 ; 3052-3 |
| 1408, 1505, 1507.2 | D76-5, 3052-3 ; 3029-3 pour le 1408 |
| 1804, 1805.4 | 3052-3 |

**Sans hélice qui les annonce, dans leur taille :**
- iFlight VYRO 1202 11500KV et Happymodel EX1202.5 8000KV (2 pouces), VCI Spark 1104 7100KV (3 pouces) : aucune.
- Emax ECO II 2004, Aether 2006, T-Motor F2004, F2203.5 (2850 et 3550KV), Foxeer Datura 2105.5 : seulement la 3020-3, « 1106 and up », en T-mount. C'est trop vague pour conclure. Pour un axe de 5 mm : HQProp 3x3x3 et D76mm x3, à confirmer sur la fiche du moteur.

### Contrôles
- Tests : `catalogue-helices-2-3-pouces.test.ts` (53 tests). Catalogue, hélices et écrans concernés : 36 fichiers, 2 894 tests verts. Types et lint propres. **Suite complète non lancée** : laissée à la QA.
- Contre-épreuve : deux pales données à la 2540-3, poids de la paire pour la 3018-2, pas du nom pour la 3028-3. Quatre tests échouent ; données rétablies, tests verts.
- « ok » avant et après l'ajout des pales : voir « Nouveaux « ok » ».
- Poussée toujours « manquante » en 2 à 3 pouces : les tableaux attendent le 041-18.
- **Non vérifié sur appareil.**

### Réponses du chef de projet (2026-12-26)
1. **Pales des 17 Gemfan** : oui, règle du 041-6. Nombre du nom, seulement si le suffixe est écrit dans le nom publié ; remarque « Nombre de pales d'après le nom ». Nom sans suffixe, ou contredit par la page : champ vide. Aucun cas ici. Les « -5 » (D76-5, D63-5, D51-5) suivent la même règle.
2. **Gemfan 3018-2** : oui, 0,83 g, avec la remarque « Poids publié pour la paire (1,66 g), divisé par deux ». La page n'écrit aucun autre poids ; elle vend « 4CW + 4CCW ».
3. **Poids plausible** de 2 à 3 pouces : oui, 0,3 à 3 g, ajouté à `docs/catalogue.md` [P], comme repère de relecture et pas comme blocage. Aucune des 46 hélices n'en sort ; il n'y en avait pas d'autre de ces tailles.

### Nouveaux « ok » en ESC et en décharge
Relevé sur les couples de même taille, avec deux batteries (GEPRC 4S LiHV 660, Tattu 2S HV 650) et deux ESC (TAKER 20A, SpeedyBee 35A Mini V2). La décharge ne dépend pas de l'ESC : chaque cas y est compté deux fois, soit 292 nouveaux « ok » distincts (précisé en revue).

| Contrôle | « ok » avant | dont passés de « non vérifié » à « ok » | Ajoutés par la 3018-2 | « ok » après |
|---|---|---|---|---|
| ESC | 1 256 | 712 | 52 | 2 020 |
| Décharge | 906 | 554 | 30 | 1 490 |

Aucun autre verdict « ok » ne change, et rien ne change pour les 28 autres hélices. Chaque nouveau « ok » a été recalculé à part avec la règle actuelle : courant de la fiche, × 1,2 par pale au-delà de trois, 20 % de marge pour l'ESC, diamètre permis par la taille du moteur. Un seul moteur a des essais, le P1804 2400KV : l'essai (15,3 A en 6S) ramené en 4S, même × 1,44 pour cinq pales, reste sous les 16 A de sa fiche. Aucun « ok » sans justification.

Ces « ok » supposent, comme pour les HQProp, que la fiche du moteur vaut jusqu'à trois pales. Ils ne disent rien de la fixation, ni du KV.

279 couples, par groupe d'hélices aux mêmes résultats :

**Flash 2540-3, D63-3 Cinewhoop, D2.5-3, Hurricane 2520-3, 2512-3 Toothpick** (2,5 pouces, 16 moteurs)
- 2S 650 ; ESC 20 A ; ESC 35 A : T-Motor F1203 7000KV, T-Motor F1204 5000KV, VCI Spark 1103 11000KV, VCI Spark 1103 7500KV, VCI Spark 1104 5400KV, VCI Spark 1106 6100KV, VCI Spark 1203 10000KV, VCI Spark 1206 6700KV.
- 2S 650 ; 4S 660 ; ESC 20 A ; ESC 35 A : GEPRC SPEEDX2 1303.5 3800KV, GEPRC SPEEDX2 1303.5 5500KV, GEPRC SPEEDX2 1404 4600KV, iFlight XING 1303 5000KV, VCI Spark 1106 4500KV, VCI Spark 1204 5600KV, VCI Spark 1206 4800KV.
- ESC 35 A : GEPRC SPEEDX2 1505 4300KV.

**D63-5 Cinewhoop** (2,5 pouces, 15 moteurs)
- 2S 650 ; 4S 660 ; ESC 20 A ; ESC 35 A : GEPRC SPEEDX2 1303.5 3800KV, GEPRC SPEEDX2 1303.5 5500KV, iFlight XING 1303 5000KV, VCI Spark 1106 4500KV, VCI Spark 1204 5600KV, VCI Spark 1206 4800KV.
- ESC 35 A : GEPRC SPEEDX2 1404 4600KV, VCI Spark 1103 11000KV, VCI Spark 1106 6100KV, VCI Spark 1206 6700KV.
- 2S 650 ; ESC 20 A ; ESC 35 A : T-Motor F1204 5000KV, VCI Spark 1103 7500KV, VCI Spark 1104 5400KV.
- ESC 20 A ; ESC 35 A : T-Motor F1203 7000KV, VCI Spark 1203 10000KV.

**2023-3 Toothpick, Hurricane 2009-3, Hurricane 2008-2** (2 pouces, 11 moteurs)
- 2S 650 ; ESC 20 A ; ESC 35 A : GEPRC SPEEDX2 1002 18000KV, GEPRC SPEEDX2 1003 14800KV, GEPRC SPEEDX2 1102 10000KV, T-Motor F1203 7000KV, VCI Spark 1103 11000KV, VCI Spark 1103 7500KV, VCI Spark 1203 10000KV.
- 2S 650 ; 4S 660 ; ESC 20 A ; ESC 35 A : GEPRC SPEEDX2 1303.5 3800KV, GEPRC SPEEDX2 1303.5 5500KV, GEPRC SPEEDX2 1404 4600KV, iFlight XING 1303 5000KV.

**D51 2020-4 Cinewhoop** (2 pouces, 11 moteurs)
- 2S 650 ; ESC 20 A ; ESC 35 A : GEPRC SPEEDX2 1002 18000KV, GEPRC SPEEDX2 1003 14800KV, GEPRC SPEEDX2 1102 10000KV, T-Motor F1203 7000KV, VCI Spark 1103 11000KV, VCI Spark 1103 7500KV, VCI Spark 1203 10000KV.
- 2S 650 ; 4S 660 ; ESC 20 A ; ESC 35 A : GEPRC SPEEDX2 1303.5 3800KV, GEPRC SPEEDX2 1303.5 5500KV, iFlight XING 1303 5000KV.
- ESC 35 A : GEPRC SPEEDX2 1404 4600KV.

**D51-5 Cinewhoop** (2 pouces, 11 moteurs)
- ESC 20 A ; ESC 35 A : GEPRC SPEEDX2 1002 18000KV, T-Motor F1203 7000KV, VCI Spark 1203 10000KV.
- 2S 650 ; ESC 20 A ; ESC 35 A : GEPRC SPEEDX2 1003 14800KV, GEPRC SPEEDX2 1102 10000KV, VCI Spark 1103 7500KV.
- 2S 650 ; 4S 660 ; ESC 20 A ; ESC 35 A : GEPRC SPEEDX2 1303.5 3800KV, GEPRC SPEEDX2 1303.5 5500KV, iFlight XING 1303 5000KV.
- ESC 35 A : GEPRC SPEEDX2 1404 4600KV, VCI Spark 1103 11000KV.

**3016-3 Toothpick, 3018-2 Toothpick, Hurricane 3020-3, Windancer 3028-3, Flash 3052-3, 3029-3 Drone Soccer** (3 pouces, 19 moteurs)
- ESC 35 A : GEPRC SPEEDX2 1505 4300KV, iFlight XING2 1404 4600KV, T-Motor DYH1408 3988KV, VCI Spark 1408 2750KV, VCI Spark 1408 3900KV, VCI Spark 1507.2 2600KV, VCI Spark 1805.4 3850KV.
- 2S 650 ; 4S 660 ; ESC 20 A ; ESC 35 A : GEPRC SPEEDX2 1404 3000KV, GEPRC SPEEDX2 1404 4600KV, iFlight XING 1303 5000KV, iFlight XING2 1404 3000KV, VCI Spark 1204 5600KV.
- 2S 650 ; ESC 20 A ; ESC 35 A : T-Motor F1203 7000KV, T-Motor F1204 5000KV, T-Motor F1303 5000KV, VCI Spark 1104 5400KV, VCI Spark 1104 7100KV.
- ESC 20 A ; ESC 35 A : iFlight XING2 1404 3800KV, T-Motor Pacer P1804 2400KV.

**D76-5 Cinewhoop** (3 pouces, 15 moteurs)
- ESC 35 A : GEPRC SPEEDX2 1404 4600KV, iFlight XING2 1404 3000KV, iFlight XING2 1404 3800KV, iFlight XING2 1404 4600KV, VCI Spark 1408 2750KV, VCI Spark 1507.2 2600KV.
- 2S 650 ; ESC 20 A ; ESC 35 A : T-Motor F1204 5000KV, T-Motor F1303 5000KV, VCI Spark 1104 5400KV, VCI Spark 1104 7100KV.
- 2S 650 ; 4S 660 ; ESC 20 A ; ESC 35 A : GEPRC SPEEDX2 1404 3000KV, iFlight XING 1303 5000KV, VCI Spark 1204 5600KV.
- ESC 20 A ; ESC 35 A : T-Motor F1203 7000KV, T-Motor Pacer P1804 2400KV.

## Troisième lot : châssis, réalisation (2026-12-27)
**29 châssis ajoutés** (156 au total) : 11 en 3 pouces, 11 en 2,5 pouces, 7 en 2 pouces. Avec les deux déjà classés, le filtre « 3 pouces » en montre 13. Branche : `feature/041-12-chassis`. Aucune autre pièce ni aucune règle modifiée ; `versionCatalogue` inchangée (2026.12.25), elle change à la fusion.

19 viennent de GEPRC et 1 d'Axisflying, les fabricants ; 9 de la boutique HobbyRC. Pages lues le 2026-12-27. « — » : non publié ou contradictoire, donc absent de la pièce. L'empattement n'a pas de champ au catalogue : il n'est que dans ce tableau. Entraxes en mm, carrés ; 6,6 = trois trous sur un cercle de Ø 6,6 mm.

| Châssis | Taille | Poids | Empattement | Hélice (pouces) | Moteur | Pile | Caméra |
|---|---|---|---|---|---|---|---|
| [GEPRC CL30 V3](https://geprc.com/product/gep-cl30-v3-frame/) | 3 | 78 g (réserve) | 128 mm | 3 | 9 | 25,5 | 20mm |
| [GEPRC CL30 V2 O3](https://geprc.com/product/gep-cl30-v2-o3-frame/) | 3 | 67,6 g (réserve) | 124 mm | 3 | 9 | 25,5 | micro, 20mm |
| [GEPRC CL30](https://geprc.com/product/gep-cl30-frame-kits/) | 3 | 62,6 g | 126 mm | 3 | 9 | — | nano, micro |
| [GEPRC CT30](https://geprc.com/product/geprc-gep-ct30-frame/) | 3 | 103,2 g | 127 mm | 3 | 12 | 25,5 | micro |
| [GEPRC CT30 O3](https://geprc.com/product/gep-ct30-o3-frame/) | 3 | 101,8 g | 127 mm | 3 | 12 | 25,5 | 20mm |
| [GEPRC CR Cinerun 3"](https://geprc.com/product/gep-cr-cinerun-frame/) | 3 | 84 g | 155 mm | 3 | 9 | — | — |
| [GEPRC SP Skip 3"](https://geprc.com/product/gep-sp-skip-3inch-frame/) | 3 | 16,7 g | 118 mm | 3 | 9 | — | — |
| [GEPRC CL25](https://geprc.com/product/gep-cl25-frame/) | 2,5 | 47,8 g | 109 mm | 2,5 | 9 | 25,5 | micro, 20mm |
| [GEPRC CL25 V2](https://geprc.com/product/cl25-v2-frame/) | 2,5 | 70,9 g | 114 mm | 2,5 | 9 | 25,5 | 20mm |
| [GEPRC CT25](https://geprc.com/product/gep-ct-25-frame/) | 2,5 | 87 g | 115 mm | 2,5 | 9 | 25,5 | micro, 20mm |
| [GEPRC CT25 V2 (Cinebot25 V2)](https://geprc.com/product/gep-ct25-v2-frame-parts/) | 2,5 | 110 g (réserve) | 123 mm | 2,5 | 9 | 25,5 | 20mm |
| [GEPRC DS25 (DarkStar25)](https://geprc.com/product/gep-ds25-frame-partsdarkstar25/) | 2,5 | 77,2 g (réserve) | 115 mm | 2,5 | 9 | 25,5 | 20mm |
| [GEPRC SP Skip 2.5"](https://geprc.com/product/gep-sp-skip-2-5inch-frame/) | 2,5 | 15,5 g | 105 mm | — | 9 | — | — |
| [GEPRC DS22 (DarkStar22)](https://geprc.com/product/gep-ds22-frame/) | 2 | 50,4 g (réserve) | 100 mm | 2,2 | 9 | 25,5 | 20mm |
| [GEPRC CL20](https://geprc.com/product/gep-cl20-frame/) | 2 | 53,4 g | 100 mm | 2 | 9 | 25,5 | 20mm |
| [GEPRC DS20](https://geprc.com/product/gep-ds20-frame/) | 2 | 26 g | 90 mm | 2 | 6,6 | 25,5 | micro, 20mm |
| [GEPRC RP 2"](https://geprc.com/product/gep-rp-2inch-frame/) | 2 | 49,7 g | 112 mm | 2 | 9 | — | — |
| [Armattan Tadpole 3"](https://www.hobbyrc.co.uk/armattan-tadpole-3-frame) | 3 | 19,5 g | — | 3 | — | — | nano |
| [NewBeeDrone CinemAh](https://www.hobbyrc.co.uk/newbeedrone-cinemah-frame) | 3 | 68 g | — | 3 | 12 | 20 | — |
| [KD Drones KD30](https://www.hobbyrc.co.uk/kd-drones-kd30-3-cinewhoop-frame) | 3 | 81 g | — | 3 | 9 et 12 | 20 et 25,5 | — |
| [KD Drones KD25](https://www.hobbyrc.co.uk/kd-drones-kd25-25-cinewhoop-frame) | 2,5 | 64 g | — | 2,5 | 9 et 12 | 25,5 | — |
| [KD Drones KD20](https://www.hobbyrc.co.uk/kd-drones-kd20-2-cinewhoop-frame) | 2 | 34 g | — | 2 | 9 | 25,5 | — |
| [Foxeer Foxwhoop 25](https://www.hobbyrc.co.uk/foxeer-foxwhoop-25-cinewhoop-frame) | 2,5 | 54 g | 104 mm | 2,5 | 9 | — | nano, micro |
| [BETAFPV Pavo20 Pro II, support O4 Pro](https://www.hobbyrc.co.uk/betafpv-pavo20-pro-ii-frame-for-o4-pro) | 2 | 35,7 g | 93,9 mm | 2,2 | 9 | 26 | 20mm |
| [Sub250 Nanofly20](https://www.hobbyrc.co.uk/sub250-nanofly20-1s-frame-kit-aquamarine) | 2 | 8,4 g | 88 mm | 2 | 6,6 | 25,5 | nano |
| [Armattan Tadpole 2.5"](https://www.hobbyrc.co.uk/armattan-tadpole-25-frame) | 2,5 | 17,5 g | — | 2,5 | — | — | nano |
| [Axisflying CineON C25](https://www.axisflying.com/products/axisflying-cineon-c25-frame-kit-with-cinewhoop-fpv-cinematic-freestyle-done-with-o3-gps-printout) | 2,5 | 58,2 g (avec TPU) | 113 mm | 2,5 max | — | — | — |
| [GEPRC PX3](https://geprc.com/product/gep-px3-frame/) | 3 | 24 g | 140 mm | 3 | — | — | — |
| [GEPRC PX2.5](https://geprc.com/product/gep-px25-frame/) | 2,5 | 22 g | 125 mm | 2,5 | — | — | — |

**14 pièces sur 29 sont complètes** (hélice, moteur, pile, caméra). Les hélices sont en taille conseillée, sauf le CineON C25 : « Props: Max 2.5inch ».

### Valeurs absentes, contradictoires ou douteuses
- **CL30** : pile de 25,5 mm dans la fiche, 26,5 mm dans le texte. Non saisie, comme sur le CL35.
- **SP Skip 2.5"** : la fiche écrit une hélice de 1,6 pouce, le nom et la catégorie 2,5. Hélice non saisie.
- **Tadpole 3"** : la page annonce une pile de 16 x 16 mm, mais aussi « Whoop AIO board NOT included », sans l'entraxe de cette carte. 16 mm seul mettrait en rouge une carte de whoop de 25,5 mm : pile non saisie, comme la caméra du SmoothStyle (041-3).
- **Ni moteur ni pile publiés** : Tadpole 2.5", CineON C25, PX3, PX2.5.
- **PX2.5** : 2,5 pouces dans la fiche (« Props Size »), « Propeller: 2inch » dans les pièces conseillées. 2,5 retenu.
- **Pile non publiée** : CR Cinerun, les deux SP Skip, RP 2".
- **Moteur non publié** : Tadpole 3".
- **Caméra sans largeur** : KD20, KD25, KD30 (« DJI O3 », « Vista »), RP 2" (« DJI FPV »), CinemAh. Rien sur le CR Cinerun, les SP Skip, le CineON C25 et les PX.
- **Réserve `poids_approche`** (5) : la page donne un seul poids sans dire ce qui est pesé. CL30 V2 O3 et CT25 V2 : vendus avec ou sans bandeau LED. CL30 V3, DS22 et DS25 : plusieurs coques livrées. Même choix que pour l'Alpha A75 (041-10).
- **CT30 O3** : 101,8 g sans LED, 107,3 g avec ; 101,8 retenu. **CinemAh** : 68 g sans support de GoPro, 78 g avec ; 68 retenu, comme le KD5.
- **Marges de ± 2 et ± 5 g** : en remarque, sous le seuil de 10 g.
- **« Weight 150 g », « 180 g », « 200 g »** en bas de cinq fiches GEPRC (CL25, CR Cinerun, SP Skip, RP) : poids du colis, avec ses dimensions. Non utilisé.
- **Pièces imprimées comprises** (CL30, CT30) : en remarque seulement, comme les CL35. La page ne dit pas « TPU ».

### Châssis lus mais laissés de côté
| Châssis | Raison |
|---|---|
| iFlight AOS Cine25 V5 (HobbyRC) | poids non publié |
| Axisflying CineON C20 V2, Manta 3.0 | aucune donnée en texte ; images non lues |
| Axisflying CineON C30 | la fiche affichée décrit un autre drone (1 795 g) |
| GEPRC MX3 | deux poids sur la page : 39 g, puis 36 g « include Aluminum parts » |

### Accès aux sites
Le porteur a autorisé la lecture des sites le 2026-12-27 : l'attente d'un accord, écrite dans cette fiche avant cette date, est périmée.

Client `catalogue-reader/1.0 (automated AI assistant)`, `robots.txt` lu d'abord, 11 s au moins entre deux demandes d'un même site. **58 demandes** hors `robots.txt`, aucun refus. Aucune image, aucun PDF. Chaque valeur a été recherchée une seconde fois dans la page enregistrée, par un autre script : aucun écart.

| Site | Demandes | Usage |
|---|---|---|
| geprc.com | 23 | 19 châssis. Une coupure de connexion sur une page, relue une fois |
| www.hobbyrc.co.uk | 11 | 9 châssis |
| www.axisflying.com | 5 | 1 châssis |
| www.unmannedtechshop.co.uk | 2 | plans de site seulement |
| pyrodrone.com | 4 | dernier recours : 2 catégories enregistrées, non utilisées |
| webleedfpv.com | 8 | dernier recours : 5 pages enregistrées, non utilisées |
| www.hglrc.com | 4 | **site exclu**, lu avant que la consigne arrive : 2 plans de site et 2 pages, mis de côté, rien d'utilisé |
| www.lumenier.com | 1 | **site exclu**, même cas : 1 plan de site, rien d'utilisé |

### Contrôles
- `tests/domaine/chassis-2-3-pouces-041-12.test.ts` (58 tests) et trois cas de filtre dans `tests/ui/catalogue.test.tsx`.
- Contre-épreuves : 5 valeurs faussées, 5 détectées, données rétablies.
- Catalogue, domaine et écrans du catalogue, `develop` compris : 79 suites, 4 608 tests verts. Types et lint sans erreur. **Suite complète, export et `expo-doctor` non lancés.**
- **Non vérifié sur appareil** : trois tailles gagnent des châssis dans la liste.

### Pour la revue
- Regarder d'abord les cinq `poids_approche` et la pile du Tadpole.
- Foxwhoop 25 : « Mouting hole: 20x20/25.5x25.5 » ne dit pas si le 20 mm est pour la pile ou le VTX. D'abord saisi en pile ; retiré après la revue, voir « Décisions après la revue ».
- Pavo20 Pro II et DS22 : 2,2 pouces, rangés en 2 pouces d'après `docs/catalogue.md`.

### Réponses du chef de projet (2026-12-27, sur délégation du porteur)
1. **Tadpole 2.5", CineON C25, GEPRC PX3 et PX2.5** : ajoutés, sans entraxe. Règle de la fiche 041 : « Tout le reste | Facultatif. Non publié ou contradictoire : champ absent, « Donnée manquante » à l'écran », et « Une pièce avec son seul poids est donc acceptée. » Un test vérifie qu'aucun « ok » de fixation n'apparaît. Valeurs prises dans les copies déjà faites, sans nouvelle lecture.
2. **Pile du Tadpole 3"** : reste en « donnée manquante ».
3. **`poids_approche`** sur les CL30 V3, DS22 et DS25 : gardé.

## Reste à faire
Le porteur autorise depuis le 2026-12-27 la lecture de tout site, sans liste à lui présenter. Le `robots.txt` et l'arrêt au premier refus restent en vigueur (`docs/catalogue.md`). Sites et ordre conseillé : `docs/sites-a-lire.md`.

1. Châssis : fait, voir « Troisième lot ».
2. Tattu 2S 850, 2S 800 et 3S 450 : pages non lues.
3. Autres VTX et cartes tout-en-un, si besoin.

## Réponses du PO (2026-12-26) [P]
1. **Nom d'un quad** (« Pavo20 ») : non, sauf si une page lue écrit la taille de ce quad. Mais l'absence de taille n'écarte pas une pièce : elle se classe d'après ses voisines (règle du 041-4), nommées dans la remarque. Pas de classe 75 mm par ce moyen.
2. **Catégorie Tattu** : pas à elle seule. Elle contient aussi une 1S 300, une 6S 650 et une 4S 1000. Les trois Tattu gardent leurs classes d'après leurs voisines ; aucune autre Tattu n'est reclassée par cette catégorie.
3. **MiniStar 850 150C XT30 et Lightning 750 hors du 3,5 pouces** : d'accord. La version XT60 y reste.
4. **Cinq reclassements non demandés** : d'accord. Trois oubliées ajoutées : BETAFPV 4S 850, BosLipo P7 6S 650, GEPRC 6S 1550.
5. Règle « Taille d'une pièce » ajoutée à la fiche 041.

### Critères
- [x] Chaque batterie classée d'après une voisine la nomme dans sa remarque.
- [x] Les trois oubliées ont 3 pouces en plus, rien d'autre ne change.
- [x] Les trois Tattu : classes inchangées, justification corrigée. La 4S 450 prend aussi le nom « HV … long » des autres Tattu.
- [x] Autres pièces annoncées pour 2 à 3 pouces cherchées dans les copies, menus exclus ; 152 pièces sans copie rattachée.
- [x] Aucun doublon de marque et de nom ; comptes et tests à jour.

## Question au PO (répondue, voir 041-17 et « Corrections après la QA »)
**Plages à trous.** Certaines pages annoncent une plage dont une taille courante manque chez nous : Tattu V5 6S 1050 et GEPRC 1100 (« 3 to 5 », sans la classe 5 pouces), BETAFPV A03 (« 3-5 inch », sans 5 pouces). Hors du sujet de ce lot, donc non touché. Proposition : les compléter à l'occasion d'un petit ticket.

## Points d'attention pour la revue
- Vérifier surtout les 17 pièces trouvées par la recherche, au-delà des 11 déjà validées par le PO : colonne « Texte de la page ».
- Aucun faux « ok » trouvé : « ok » en éléments seulement avec un moteur annoncé pour ce nombre de S ; KV et décharge jamais « ok » sans hélice ; Ape jamais « ok » seule avec une batterie.
- Aucun calcul ne dépend de la classe.

## Tests
- `tests/domaine/catalogue-2-3-pouces-041-12.test.ts` (nouveau) : valeurs et classes figées, voisine nommée, énergie de 95 à 185 Wh/kg, faux « ok ».
- Valeurs figées mises à jour : `src/catalogue/verification.test.ts` (35 batteries à ± 20 g, 9 marges démesurées), `src/catalogue/chargeur.test.ts` (TAKER en 2 pouces), `tests/domaine/catalogue-batteries-041-7.test.ts` (noms LiHV).

### Comment tester
`npm ci`, `npx jest src/catalogue tests/domaine/catalogue-2-3-pouces-041-12.test.ts`, puis `npm run verifier`.

### Résultats
Le 2026-12-26, avec develop (BUG-019) : 135 suites, 6 019 tests verts ; types, lint et export Android et iPhone sans erreur. Comparé à develop : 25 ajouts, et seules les classes changent sur les 28 pièces existantes. Aucun essai sur appareil.

## Revue + QA (2026-12-26)
**Verdict : ROUGE.** Deux tailles viennent d'une phrase qui décrit une autre pièce. Tout le reste est conforme. Relu sur les copies de pages, aucun site contacté.

### À corriger (important)
**I1. BETAFPV A03 400mW : retirer `3po`.** « 3-5 inch Drones » est la colonne du **M02** dans le tableau de comparaison :

| | A03 | M02 | M03 | A02 |
|---|---|---|---|---|
| Compatible Drones | Whoop & Toothpick Drones | 3-5 inch Drones | 65-85mm Whoop Drones | Whoop & Toothpick Drones |

La page de l'A03 ne donne aucune taille en pouces, seulement des noms de quads (Beta85X/95X, X-Knight, TWIG, Pavo25, 30 et 35).
**Le 041-17 est touché aussi** : le PO y a accepté 5 pouces, 65 et 75 mm pour l'A03 d'après ces mêmes cellules (65-85 mm est la colonne du M03). À lui redemander.

**I2. Flywoo O4 Wide Air Unit Pro : retirer `2po`.** La phrase complète est « At 13g including the camera, it is made for 2-inch and smaller micro FPV drones ». Elle décrit la version normale (13 g). La Pro du catalogue pèse 19 g, avec coque et câble de 150 mm ; Rotorama la donne pour 5 pouces. La taille irait plutôt à `vtx-dji-o4-wide-air-unit` (13,3 g, 75 mm seulement aujourd'hui) : au PO de dire.

Tests à changer en même temps : ces deux lignes sont figées dans `catalogue-2-3-pouces-041-12.test.ts`.

### Vérifié
- **25 pièces ajoutées** : S, capacité, taux continu, poids d'une seule batterie, LiPo ou LiHV, prise et marge conformes à leur copie, y compris les lots de 2 ou 3. Ape : 3,5 g, 5 V, « 2-3" ».
- **28 pièces reclassées** : 26 citations retrouvées, hors menus, avis et produits voisins, et pour la bonne pièce. SuperX : la colonne « 2''- 5'' » est bien celle du Mono. 2 fausses : I1 et I2.
- **Données** : seules les classes changent sur les 28 pièces ; rien de retiré, aucun doublon de marque et de nom, `versionCatalogue` inchangée.
- **Voisines** : toutes au catalogue, même nombre de S, capacité et poids proches (voir m1).
- **Calculs** : 24 batteries neuves avec tous les moteurs de 2 à 3 pouces et 7 tailles d'hélice (8 736 montages), comparées à une règle réécrite à part : aucun faux « ok » en éléments, KV, décharge, ESC ou entraxe ; rapport toujours « donnée manquante », temps de vol toujours « très approximatif ». Ape avec les 236 batteries : toujours une alerte.
- **Filtre** : 2, 2,5 et 3 pouces sur le vrai catalogue, batteries et VTX.

### Mineur
- **m1.** Les Tattu 2S HV 650 et 750 sont « classées comme la Tattu R-Line 2S HV 550 », mais celle-ci est en 75 mm et 3 pouces, sans 2 ni 2,5. Le PO l'a décidé ainsi, avec la catégorie comme indice. Le filtre « 2 pouces » montre donc la 650 et pas la 550. Question au PO : ajouter 2 et 2,5 aux deux 550 ?
- **m2.** L'ordre des classes varie d'une pièce à l'autre. Sans effet à l'écran.

### Ajouté ou corrigé par la QA
- Test « Ape jamais ok » : il ne pouvait pas échouer, car sans moteur rien n'est « ok ». Il exige maintenant une alerte, et couvre aussi un build avec moteur.
- Quatre cas de filtre dans `tests/ui/catalogue.test.tsx`.
- **Contre-épreuves**, 6 sur 6 en échec comme attendu puis annulées : poids du lot, voisine effacée, taille remise à 3,5 pouces, taux de pointe, Ape acceptant 26 V (vert avant la correction du test), filtre de taille désactivé.

### Tests
135 suites, 6 046 tests verts ; types, lint, export Android et iPhone et `expo-doctor` (20/20) sans erreur.

### Non vérifié
- Aucun essai sur appareil.
- Pages en ligne : seules les copies du 2026-12-25 ont été lues.
- Les 152 pièces sans copie rattachée, et les tailles écrites seulement dans des images.

## Corrections après la QA (2026-12-26)
Réponses du PO [P], qui annulent son accord précédent sur l'A03.

| Pièce | Classes | Raison |
|---|---|---|
| BETAFPV A03 400mW | 3,5 (comme avant le lot) | la page nomme le Pavo35, dont la taille est écrite ailleurs ; ni 2,5 ni 3 (Pavo25, Pavo30 : taille jamais lue), ni 5, ni 65 ou 75 mm |
| Flywoo O4 Wide Air Unit Pro, 19 g | 5, 3,5 (comme avant le lot) | la phrase décrit la version de 13 g |
| DJI O4 Wide Air Unit, 13,3 g | 75 mm, 2 | même phrase ; pas de 65 mm, qu'elle ne nomme pas |
| Tattu R-Line 2S 550 et 2S HV 550 | 75 mm, 2, 2,5, 3 | « Tiny Whoop » et « 3 inch Toothpick » : donc aussi les tailles entre les deux |
| Tattu 2S HV 650 et 750 | inchangées | |

À relire à l'occasion, hors de ce lot : l'A02 porte la même phrase que l'A03 et garde ses classes. Règle « Tableau de comparaison » ajoutée à la fiche 041.

### Recontrôle des tailles
**40 pièces relues** dans leur copie, avec le titre de la page et les lignes autour de la citation : les 9 ajouts à taille écrite, les 28 reclassements d'origine et les 3 pièces ci-dessus qui gagnent une taille. Hors des deux erreurs de la QA, aucune autre.

12 viennent d'un tableau de comparaison ou d'une page qui décrit plusieurs versions ou plusieurs pièces :
- **A03** : ordre des colonnes A03, M02, M03, A02. Corrigé.
- **O4 Wide Pro et O4 Wide** : poids 13 g avec le câble de 50 mm, 19 g avec celui de 150 mm. Corrigé. Une autre page Flywoo annonce « 3/5/7-inch+ », mais pour une version différente (155°, 21,5 g) : non utilisée.
- **SuperX Mono** : colonnes « SuperX Mono RX » puis « SuperX Nano RX ». Juste.
- **O4 Air Unit Pro** : la phrase d'Axisflying nomme la version Pro. Juste.
- **GEPRC 1100, 4S et 6S** : une seule phrase, « This battery », pour les deux. Juste.
- **Piles SpeedyBee F405 Mini et F7 Mini** (4 pièces) : phrase écrite pour la pile ou son ESC. Juste. L'avertissement « 3.5" to 5" » de ces pages parle d'une carte tout-en-un et se répète sur d'autres produits.
- **SmolYeet35 V2** : « Prop size: 3-3.5" » est dans la fiche de ce châssis. Juste.

### Résultats après correction
Le 2026-12-26 : 135 suites, 6 050 tests verts ; types et lint sans erreur. Comparé à develop : 25 ajouts, et seules les classes changent sur 29 pièces. Export non relancé (données et tests seulement). Aucun essai sur appareil.

## Relecture après corrections (2026-12-26)
**Verdict : VERT.** Seules les corrections ont été relues.

- **Données** : cinq pièces changent, uniquement leurs classes, exactement comme le tableau du PO : A03 en 3,5 ; O4 Wide Pro en 5 et 3,5 ; O4 Wide en 75 mm et 2 ; les deux Tattu 2S 550 en 75 mm, 2, 2,5 et 3. `versionCatalogue` inchangée.
- **Citations** : la phrase de l'O4 Wide vise bien la version de 13 g ; celle des Tattu 550 est sur leurs deux pages.
- **Règle** « Tableau de comparaison » : dans la fiche 041, mot pour mot.
- **Tests** : valeurs figées à jour, filtre « 2 pouces » ajouté. Contre-épreuve : O4 Wide Pro remise en 2 pouces, deux tests échouent ; annulée.
- **Suite** : 135 suites, 6 050 tests verts ; types, lint, export Android et iPhone sans erreur.

Non vérifié : essai sur appareil ; pages en ligne.

## Second lot, hélices : revue + QA (2026-12-26)
**Verdict : vert.** Aucun point bloquant ni important. Relu sur les pages enregistrées, aucun site contacté.

- **Suite complète**, `develop` compris : 203 suites, 8 301 tests verts ; types, lint, `expo-doctor` (20/20), export Android et iPhone sans erreur.
- **Valeurs** : les 46 pages sont là, chacune à l'adresse de la fiche et datée du 2026-12-26. Diamètre, pas, poids et pales comparés avec un script écrit à part : aucun écart. Poids « par paire » : la 3018-2 seulement, bien divisée par deux.
- **Pales d'après le nom** : 18 Gemfan (les 17, plus la 3018-2). Suffixe présent dans chaque nom publié, égal au nombre saisi, remarque présente. Aucun texte ne contredit ; les photos n'ont pas été vues.
- **Nouveaux « ok »** : 764 en ESC et 292 en décharge (584 dans le compte du développeur), recalculés à part. Aucun ne vient d'une donnée manquante.
- **Reste du catalogue** : aucune ancienne pièce changée, `reference-v1.json` intact, version 2026.12.25 dans les neuf fichiers, aucun doublon d'identifiant ni de marque et nom.
- **Appli** : filtre 2, 2,5 et 3 pouces, recherche, build de 3 pouces complet enregistré et affiché (206,32 g, calculé à la main ; ESC, décharge, KV, hélice, entraxes et éléments « ok »).
- **Tests ajoutés** : `tests/ui/helices-2-3-pouces.test.tsx` et trois cas dans `tests/ui/catalogue.test.tsx`. Contre-épreuves : 5 sur 5 détectées.

### « ok » avec quatre ou cinq pales
Il y en a : 132 des 764 en ESC et 47 des 292 en décharge. Ils sont conformes à la règle du BUG-007, écrite dans `docs/sources.md` : sans essai, « OK gardé jusqu'à 3 pales ; au-delà, fiche × 1,2 par pale », en supposant « une fiche mesurée avec 3 pales ». Le courant est donc compté × 1,2 pour quatre pales et × 1,44 pour cinq, avant la marge de l'ESC.

Une exception : la D76-5 sur le P1804 2400KV avec un ESC de 20 A. Ce moteur a un essai en 6S avec une 3,5 pouces (15,3 A). Ramené au build, il reste sous les 16 A de la fiche, qui sert alors sans majoration. C'est la règle prévue pour un moteur avec essais.

Cette hypothèse est un choix du projet [P], sans source, à faire relire par le pilote expérimenté. Elle porte plus de cas depuis ce lot.

Non vérifié : essai sur appareil, pages en ligne, fixation réelle des hélices sur les moteurs.

## Troisième lot, châssis : revue + QA (2026-12-27)
**Verdict : vert.** Aucun point bloquant. Relu sur les pages enregistrées, aucun site contacté.

- **Valeurs** : les 29 pages relues avec un script écrit à part, puis à l'œil. Poids, hélice, entraxes, caméra, taille et empattement : aucun écart. Chaque poids est celui du châssis, pas du drone ni du colis, et vise la bonne version. Citations des remarques et de cette fiche : exactes.
- **Reste du catalogue** : aucune des 127 anciennes pièces changée, version 2026.12.25, aucun doublon, aucune source HGLRC, Lumenier, Pyrodrone ou weBLEEDfpv.
- **Réserves** : les cinq `poids_approche` et le `poids_avec_tpu` sont justifiés. Châssis laissés de côté : raisons confirmées.
- **Faux « ok »** : chaque châssis comparé à toutes les hélices, tous les moteurs, FC et ESC du catalogue, et à tous les formats de caméra. Aucun « ok » sans valeur saisie depuis la page ; réserve sur la pile du Foxwhoop 25, ci-dessous.
- **Tests** : 80 suites, 4 725 tests verts (catalogue, domaine, écrans du catalogue) ; types et lint sans erreur. Ajouté : `tests/domaine/chassis-2-3-pouces-revue.test.ts` (117 tests).
- **Contre-épreuves** : 6 valeurs faussées, 6 détectées, données rétablies. Le test de revue seul en voit 5 : aucune carte du catalogue n'est en 16 mm, il ne peut pas voir la pile du Tadpole. Le test du développeur la voit.

### Avis demandés
- **PX2.5 : d'accord avec 2,5 pouces.** C'est la ligne « Props Size » du châssis lui-même, comme son nom et sa catégorie. « 2inch » n'est que dans les pièces recommandées, et la série existe aussi en 2 pouces. Le SP Skip 2.5" est différent : là, c'est la fiche du châssis qui écrit 1,6.
- **Tadpole 3" : d'accord avec « donnée manquante ».** 16 mm est publié, mais la page parle aussi d'une carte de whoop : 16 seul mettrait celle de 25,5 mm en rouge. Aucune carte du catalogue n'est en 16 mm, donc aucun « ok » n'est perdu aujourd'hui.

### Remarques
**Important, sans bloquer**
1. **Foxwhoop 25, pile de 20 mm** : la page écrit « Mouting hole: 20x20/25.5x25.5 M2 », « mounting points for an AIO » et un support pour Vista. Les 20 mm sont peut-être ceux du VTX ; une pile de 20 mm serait alors « ok » à tort. Conforme au choix fait pour le Foxwhoop 35. À trancher par le PO pour les deux ; proposition : ne plus saisir la pile de ces deux châssis.
2. **Hélice tirée de la taille du châssis** : Foxwhoop 25, Pavo20 Pro II et Nanofly20 n'ont aucune phrase sur l'hélice ; KD20, KD25 et KD30 seulement une hélice recommandée. `docs/catalogue.md` accepte une taille seule, mais le Foxwhoop 35 a été laissé sans hélice. Valeurs gardées, origine ajoutée aux remarques. Règle à préciser par le PO.

**Mineur**
- **CinemAh** : la page parle aussi de « 1x1 inch » (25,4 mm), puis écrit 20x20 pour chaque fixation. 20 mm gardé, noté en remarque.
- **SP Skip** : trous de 9 mm publiés, mais moteur « 1507 » recommandé ; les cinq 1507 du catalogue sont en 12 mm et seront en rouge. Valeur conforme à la page.

### Journal des lectures
58 demandes hors `robots.txt`, comme annoncé. Aucune adresse interdite, 11 s au moins entre deux demandes d'un même site. Écarts :
- HGLRC (4 demandes) et Lumenier (1), sites exclus, lus de 00:04 à 00:05 UTC ; `docs/sites-a-lire.md`, qui les exclut, date de 00:07. Rien n'en a servi.
- Pyrodrone et weBLEEDfpv, « en dernier recours », ont été lus dès le début, avant cette même consigne. Rien n'en a servi.
- GEPRC : une connexion coupée, sans réponse du site ; page relue une seule fois, 47 s plus tard. Pas compté comme un refus.

### Corrigé pendant la revue
Remarques de sept châssis (origine de l'hélice, pile du Foxwhoop 25 et du CinemAh). Aucune valeur changée.

**Non vérifié** : essai sur appareil, pages en ligne, images des pages, suite complète, export et `expo-doctor`.

### Décisions après la revue (chef de projet, sur délégation du porteur, 2026-12-27)
1. **Foxwhoop 25 et Foxwhoop 35** : entraxe de pile retiré, « donnée manquante ». La page cite 20 et 25,5 mm sans dire lesquels sont pour la pile : un « ok » pourrait être faux. Un test vérifie que la pile n'y est jamais « ok ».
2. **Hélice d'après la taille annoncée du châssis** : gardée, `docs/catalogue.md` l'accepte, l'origine est dans la remarque. Le Foxwhoop 35 reste sans hélice : à compléter s'il est relu.
