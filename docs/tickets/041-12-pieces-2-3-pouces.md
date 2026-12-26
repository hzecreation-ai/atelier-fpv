# 041-12 — Catalogue : châssis, hélices, batteries et VTX 2 à 3 pouces

- Taille : M — Écran : non — US : CAT-1 (D17, D21). Fiche parent : 041.
- Dépend de : 041-11, 041-9 et 041-10, fusionnés.
- Branche : `feature/041-12-2-3-pouces-pieces`
- Statut : **premier lot : revue + QA rouge** (2026-12-26), deux tailles à corriger : batteries, VTX et tailles des pièces déjà présentes. **Second lot en attente de lecture des sites** : hélices et châssis — **Non vérifié sur appareil**

## But
Ajouter des pièces pour quads de 2, 2,5 et 3 pouces. Règles et critères : fiches 041 et 041-11. Moteurs : 041-13. Reclassement des moteurs et tableaux de poussée : 041-17 et 041-18.

## Premier lot : réalisation (2026-12-26)
**25 pièces ajoutées** : 24 batteries (236 au total) et 1 VTX (95 au total). **28 pièces existantes changent de tailles.** `versionCatalogue` inchangée.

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
| Flywoo O4 Wide Air Unit Pro | 5, 3,5 | + 2 | « made for 2-inch and smaller micro FPV drones » |
| BETAFPV A03 400mW | 3,5 | + 3 | « 3-5 inch Drones » |
| SpeedyBee F405 Mini et BLS 35A Mini V2 | 5, 3,5 | + 2, 2,5, 3 | « any 2-4 inch and lightweight 5-inch drones », pour la pile |
| SpeedyBee F7 Mini et BLHeli_S 35A Mini | 5, 3,5 | + 2, 2,5, 3 | « Tune FC + ESC without a PC for your 2-4” quads » |
| BETAFPV SuperX Mono | 5, 3,5 | + 2, 2,5, 3 | première colonne : « 2''- 5'' drones » ; le Nano est donné pour 5 pouces et plus |
| SpeedyBee Master3X | 3,5 | + 3 | « Modular Frame 3-3.6 Inch » |
| RVS SmolYeet35 V2 | 3,5 | + 3 | « Prop size: 3-3.5" » |

La GEPRC 4S 720 et la Tattu 4S 650 HV étaient bien déjà au catalogue : pas de doublon.

### Tailles relevées mais non retenues
- **Tattu R-Line V5 4S 1300** : sa page dit « 3 to 5-inch », mais dans une phrase qui décrit une « 850mAh 3S ». Texte recopié d'une autre batterie.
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

## Second lot, en attente de lecture des sites
La lecture a été refusée par le contrôle automatique de l'outil de travail avant la première demande ; ce n'est pas un refus d'un site. Elle attend l'accord du porteur.

1. **Hélices, en priorité** (elles débloquent le 041-18), seulement si le poids est publié :
   - Gemfan [2540](https://www.gfprops.com/products/gemfan-flash-2540-3.html), [3016](https://www.gfprops.com/products/gemfan-3016-3-toothpick-props.html), [D76](https://www.gfprops.com/products/gemfan-d76-5-3-cinewhoop-props.html) ;
   - HQProp 3018 et 3020 : adresses à trouver dans les catégories du site ;
   - ensuite Gemfan [3020](https://www.gfprops.com/products/gemfan-hurricane-30203.html), [3018](https://www.gfprops.com/products/gemfan-3018-2-toothpick-props.html), [2023](https://www.gfprops.com/products/gemfan-2023-3-toothpick-props.html), [D63-3](https://www.gfprops.com/products/gemfan-d63-3-2-5-cinewhoop-props.html), [3028](https://www.gfprops.com/products/gemfan-windancer-3028-3.html), [2828](https://www.gfprops.com/products/gemfan-2828-3-prop-for-200mm-drone-soccer.html), et HQProp 3x3x3.
2. **Châssis** de 2 à 3 pouces. Première piste : Armattan Tadpole 3 pouces, 19,5 g d'après une page de catégorie de HobbyRC ; sa propre page reste à lire.
3. Tattu 2S 850, 2S 800 et 3S 450 : pages non lues.
4. Autres VTX et cartes tout-en-un, si besoin.

**À lire par le porteur** : rien pour l'instant. Ces pages n'ont pas été demandées, donc pas refusées.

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

## Question au PO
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
