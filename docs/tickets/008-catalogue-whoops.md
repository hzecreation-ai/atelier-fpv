# 008 — Données catalogue : whoops 65/75 mm

- Taille : M — Écran : non
- US : CAT-1 (partie données) ; D10, D16. Dépend de : 005, 034.
- Branche : `feature/008-catalogue-whoops` (partie du travail du 006)
- Statut : **terminé** (2026-12-25), revue + QA : bloquants levés, doublons réunis ; pièces à relire dans un navigateur listées plus bas
- Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Ajouter au catalogue embarqué les pièces courantes des whoops 65 et 75 mm, dont les cartes tout-en-un, pour que poids, poussée, temps de vol et contrôles fonctionnent sur ces quads.

## Critères d'acceptation
1. 10 à 20 pièces par catégorie quand elles existent séparément ; moins si les données ne sont pas prouvées, et c'est alors écrit ici.
2. Chaque pièce a l'URL de la page lue et la date ; une valeur non publiée ou contradictoire est absente ; une valeur déduite est expliquée dans `source.remarque`.
3. Chaque tableau de poussée correspond à une hélice du catalogue ; recopié d'une image, il est relu une seconde fois, et tension × courant est comparé à la puissance publiée.
4. Cartes AIO et unités caméra + VTX : une seule pièce avec `roles_integres`.
5. Une `fc` pèse au plus 40 g, ou 100 g si elle intègre un `esc` ; un test le vérifie (point M1 de la revue du 034).
6. Les pièces existantes ne changent pas ; `versionCatalogue` identique dans les neuf fichiers ; `npm run verifier` passe.

## Réalisation (2026-12-25)

### Contenu (version `2026.12.3`)
| Catégorie | Ajoutées | Données absentes |
|---|---|---|
| Châssis | 18 (10 en 65 mm, 8 en 75 mm) | entraxe moteur (11), hélice (8), entraxe de pile (3), caméra (17) |
| Moteurs | 27 | tableau (4 Happymodel), courant maximal (4 Happymodel, BETAFPV 0702 II, T-Motor M0802 V2), entraxe (4 Happymodel) |
| Hélices | 25 | pas (Gemfan 1609-4) |
| ESC | 0 | pas d'ESC séparé courant dans ces tailles : il est sur la carte AIO |
| FC (toutes AIO) | 14 | courant continu (6), entraxe (2) |
| Batteries | 20 (19 en 1S, 1 en 2S) | – |
| Caméras | 15 | format (9), alimentation (3) |
| VTX | 16, dont 4 unités caméra + VTX | alimentation (2), format (3 des 4 unités) |
| Récepteurs | 3 | – ; la plupart des AIO ont déjà le leur |

**23 moteurs sur 27 ont un tableau utilisable** (42 tableaux, 188 points). Marques : BETAFPV (8), RCinPower GTS V3 (9), VCI (3), T-Motor (3).

Contrôles des tableaux : seconde lecture de toutes les images, point par point, sans écart ; tension × courant conforme à la puissance publiée sur les 188 points, aux arrondis près.

### Fichiers
- `src/catalogue/donnees/*.json` : pièces ajoutées à la suite, aucune ligne existante modifiée hors `versionCatalogue`.
- `src/catalogue/verification.ts` et son test : poids des `fc` (critère 5) ; borne basse de `poussee_g` passée de 1 à 0,1 g, car un moteur 0702 pousse 0,56 à 0,8 g à 10 % des gaz.

### Données pour le PO : puissance en vol des whoops
Rendement lu vers 5 à 10 g par moteur (poids d'un whoop ÷ 4). Puissance au kilo = 1000 ÷ rendement. Ce sont des essais au banc, hélice sans conduit.

| Moteur | Hélice | Poussée | g/W | W/kg |
|---|---|---|---|---|
| BETAFPV 0702 36000 / 30000 / 25000KV | 1207-3 | 6,4 / 5,1 / 6,5 g | 1,42 / 1,28 / 1,70 | 704 / 781 / 588 |
| BETAFPV 0702 II 30000KV | 1219S-3 | 6,5 g | 1,19 | 840 |
| VCI 0702 Pro DB 23000 / 27000 / 30000KV | 1219S-3 | 5,3 / 6,0 / 6,4 g | 1,27 / 1,09 / 1,09 | 787 / 917 / 917 |
| BETAFPV 0802 28000 / 25000 / 22000KV | 1614-3 | 10 / 9,5 / 7,1 g | 2,19 / 2,35 / 2,63 | 457 / 426 / 380 |
| BETAFPV 1102 21000KV | 1811-3 | 9,6 g | 3,05 | 328 |
| T-Motor M0703 19000KV | M12199 | 3,6 et 11,4 g | 2,78 et 3,66 | 360 et 273 |
| T-Motor M1002 18000KV | 35mm-3 / 1610-2 / 1635-3 | 8,4 / 6,1 / 10,7 g | 5,60 / 3,78 / 2,37 | 179 / 265 / 422 |

Sources : pages citées dans `moteur.json`. Les T-Motor M0802 V2 et RCinPower commencent à 50 % des gaz, trop haut pour conclure.

Essais publiés sans les gaz, donc absents du catalogue, mais lisibles en poussée ÷ puissance :
- [Happymodel EX0802](https://www.happymodel.cn/index.php/2020/05/29/happymodel-ex0802-new-series-brushless-motor-for-mobula6-mobula6-hd/) : 2,2 à 2,7 g/W vers 9 g, soit 370 à 455 W/kg.
- [Happymodel SE0702](https://www.happymodel.cn/index.php/2021/08/20/happymodel-se0702-kv26000-brushless-motors-for-1s-fpv-brushless-whoop/) : 2,0 à 2,65 g/W entre 5 et 9 g, soit 377 à 503 W/kg.
- NewBeeDrone Flow et Hummingbird, 0702 et 0802 en 1S : 0,75 à 1,5 g/W vers 6 g, soit 690 à 1330 W/kg.

**Lecture** : les 300 W/kg de repli (`petite_helice`) paraissent trop optimistes. Ordres de grandeur : **330 à 460 W/kg en 75 mm** (hélice de 40 à 45 mm) et **500 à 900 W/kg en 65 mm** (31 mm). T-Motor est nettement plus favorable que tous les autres. Le moteur de calcul n'est pas modifié : décision du PO, à croiser avec des vols réels.

### Points d'attention pour la revue
- Tableaux recopiés d'images : premier point à recontrôler.
- Hélices RCinPower « GF1610R*2 », « GF1635R*3 », « GF1608R*3 » rapprochées des Gemfan 1610-2, 1635-3 et 1608-3 (remarque dans la pièce). Ces tableaux n'ont que deux points, 50 et 100 %.
- Le courant maximal RCinPower « (3S) » est lu « pendant 3 secondes » : la fiche dit ailleurs « full throttle load 3's » et le moteur est annoncé 1S.
- RCinPower 1002 14000KV : le texte de la page dit 1S, sa fiche 1~2S avec des essais à 7,4 V ; la fiche est retenue.
- BETAFPV 0702 et 0802 2026 : le tableau de la page n'a qu'une case de poids pour Racing et Freestyle ; la même valeur est donnée aux deux.
- BETAFPV 0702 II : la ligne du tableau dit « 0702SE II ».
- Fixation « 3 trous sur Ø 6,6 mm » saisie `[6.6, 6.6]`, comme le « Ø16 » du 006.
- Format `nano` déduit d'un boîtier de 14 mm de large ; absent si une autre dimension laisse un doute.
- BETAFPV, RunCam, Caddx, T-Motor : valeurs lues en boutique, les sites des fabricants refusant la lecture automatique.
- **007 en parallèle** : il modifiera aussi la fin des neuf fichiers et `versionCatalogue`. Conflit attendu à la fusion : garder les deux ajouts et choisir une version supérieure. Doublons possibles entre les deux tickets : DJI O4, GEPRC TAKER F405 20A.

### Courants maximaux (règle ajoutée par la revue du 006)
Les 27 moteurs ont été revérifiés. Les 21 `courant_max_a` restants sont publiés pour ce KV précis et aucun n'est inférieur au plus fort courant de ses essais. Celui du BETAFPV 0702 II, tiré du tableau et non annoncé, est retiré. Celui du T-Motor M0802 V2 aussi, après la revue : deux boutiques se contredisent. Le test bloquant du 006 arrivera à la fusion.

### Pièces à relire dans un navigateur
Voir la liste de la revue, moteurs exceptés : ils sont tous relus (« Corrections après la revue »).

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| AIO Happymodel X14, Crazybee473 Pro et Ultra | poids publiés « 83g », « 3g » et « 85g », manifestement mal écrits |
| AIO Happymodel SuperX, ELRSF4 2G4 ; Redfox A1 ; BETAFPV F4 1S 5A | poids non publié sur la page lue |
| T-Motor M0803 19000KV | fiche et tableaux identiques à ceux du M0802 22000KV |
| T-Motor M0802 « 27000KV » | KV contradictoire entre le titre, l'image et l'adresse |
| Essai T-Motor M0802 V2 avec Gemfan 1220-4 | rendement publié incohérent |
| Essais « GF1220*3 », « GF1635R*4 » | hélices introuvables chez Gemfan |
| Essais « GF1609R*4 » | pas contradictoire |
| Moteurs NewBeeDrone Flow et Hummingbird, VCI Spark | tableaux sans les gaz |
| VCI 0702 Pro Lite ; Happymodel SE0702, EX0802, RS0802 dans leurs autres KV | publiés, non saisis : la catégorie compte déjà 27 pièces |
| Châssis Cockroach V2 et Super-Durable 65, Crown 75, Fractal 65 et 75, Mosquito | entraxes, poids ou empattement non publiés |
| Meteor65 Pro II | empattement de 70 mm, hors des deux classes |
| Hélices HQProp 31MMX3 et 31MMX2, Gemfan 1611-3 | pas ou poids contradictoire ou absurde |
| Caméras BETAFPV C02, HDZero Nano 90 V2 ; kit Walksnail Mini 1S | nom ou données contradictoires, ou poids de l'ensemble non publié |

### Question ouverte pour le PO et l'architecte
`gaz_pct` est obligatoire dans un tableau. Happymodel, NewBeeDrone et VCI Spark publient poussée et courant sans les gaz : ces essais, utiles pour le temps de vol, ne peuvent pas être saisis. Faut-il un ticket pour rendre `gaz_pct` facultatif ?

### Comment tester
`npm ci`, `npx jest src/catalogue/verification.test.ts` (seul, pour voir les avertissements : aucun), puis `npm run verifier`.

### Résultats
`npm run verifier` : types et lint sans erreur, **38 suites, 1244 tests verts** (10 ignorés, déjà présents), `expo-doctor` 20/20.

Non vérifié sur appareil : aucun écran dans ce ticket.

## Revue + QA (2026-12-25)

**Verdict : rouge.** Un poids faux (correction d'une ligne), et 20 tableaux de poussée sur 42 que je n'ai pas pu relire. Aucune erreur dans les 22 tableaux relus.

### Bloquant
1. **`vtx-happymodel-ovx306`, `poids_g` : saisi 2, la [fiche Happymodel](https://www.happymodel.cn/index.php/2022/02/25/happymodel-ovx306-openvtx-5-8g-48ch-400mw-vtx-replacement-of-whoop_vtx/) publie 1,5 g sans antenne.** La notice fait passer le fabricant avant la boutique : mettre 1,5 et cette page en source (`fabricant`). 5 V et entraxe 25,5 mm confirmés.
2. **20 tableaux à relire dans un navigateur avant la fusion** (10 pages, liste plus bas) : le critère 3 repose dessus et la boutique bloque la lecture automatique.

### Test rouge connu : la saisie est exacte, borne ajustée
- Le tableau BETAFPV imprime lui-même **0,69 g/W** pour le 0702 36000KV à 20 % (2,0 g, 0,74 A, 3,92 V). Le test trouve 0,70 car il prend la tension à 100 %.
- 8 points sont sous 1 g/W, tous sur des 0702, à 10 ou 20 % des gaz : BETAFPV 36000KV (1), 0702 II (2), VCI (5). Seul le premier est relu à la source ; les 7 autres sont du même ordre (0,79 à 0,99).
- Nouvelle borne basse : **0,6 g/W pour les stators de 7 mm jusqu'à 20 % des gaz seulement** ; 1 g/W partout ailleurs, y compris pour ces moteurs au-dessus de 20 %. À si faible poussée (moins de 4 g), le courant à vide pèse lourd.

### Relu à la source
Pyrodrone, weBLEEDfpv, NewBeeDrone, Sub250 et BETAFPV répondent 403 « Verifying your connection » : non contourné. J'ai cherché les mêmes données chez le fabricant ou dans une autre boutique lisible.

- **22 tableaux sur 42 (92 points sur 188), aucun écart** (gaz, courant, poussée, tension, hélice) :
  - RCinPower [0802](https://www.rcinpower.com/G-SERIES/59.html) (9) et [1002](https://www.rcinpower.com/G-SERIES/55.html) (6), chez le fabricant ;
  - BETAFPV [0702](https://rotorvillage.ca/betafpv-0702-2026-brushless-motors-champion-racing-freestyle-4-pack/) (3), [0802](https://rotorvillage.ca/betafpv-0802-2026-motors-champion-racing-freestyle-4-pack/) (3) et [1102](https://rotorvillage.ca/betafpv-1102-21000kv-brushless-motors-2026-4pk/) (1), images BETAFPV affichées par Rotorvillage.
- **78 pièces sur 138**, un seul écart (OVX306) :

| Catégorie | Relues | À relire dans un navigateur |
|---|---|---|
| Châssis | 6/18 | Meteor65, Meteor65 Air, Meteor65 Pro, Air65 Champion, Crown 65, Cockroach V3 PP et PC, Cockroach75 Extreme-Durable, Meteor75 V2, Meteor75 Pro, Meteor75 Pro II, Whoopfly16 |
| Moteurs | 17/27 | **avec leurs 20 tableaux** : BETAFPV 0702 II (1), VCI 23000, 27000 et 30000KV (3), RCinPower 1003 x3 (9), T-Motor M0703 (1), M0802 V2 (3), M1002 (3) |
| Hélices | 22/25 | 1219S-3 (reste à lire : le pas ; 31 mm, 3 pales et 0,18 g confirmés), M12199, HQProp 40mm x3 |
| FC | 8/14 | X12, BeeBrain BLV5 et HD G4, Matrix 1S 4IN1, F4 AIO FrSky, SP8 |
| Batteries | 11/20 | LAVA 300 ; GNB PH2.0 300, 380, 450, 550 ; GNB 2S 350 ; Nitro Nectar Gold 250 ; Dogcom 330 ; Sub250 530 |
| Caméras | 5/15 | Nano 2, Atom-W, HDZero Lux, Ant Lite FPVCycle, BeeEye, BeeEye V2, Air Camera x2, BLEEDeye, MiniWING |
| VTX | 6/16 | Air VTX, Unify Pro32 Nano, Nano400, Reaper Nano V2, Send T400, SucceX Whoop, HDZero Whoop Lite, Whoop V2 et Eco, Walksnail 1S Lite |
| Récepteurs | 3/3 | – |

Cette liste remplace celle de la réalisation (57 pièces).

À regarder en premier :
- **T-Motor M0802 V2** : la fiche dit 22000KV, l'adresse citée « 25000kv ». Vérifier que les tableaux sont ceux du 22000KV.
- **T-Motor M1002** : la remarque signale d'autres chiffres publiés par T-Motor ; dire lesquels, ou retirer les tableaux si la contradiction est réelle.
- **VCI 30000KV** : [Rotorvillage](https://rotorvillage.ca/vci-0702-pro-db-30000kv-4pcs/) annonce 3,8 A et 1,47 g (saisi 5,9 A et 1,49 g). Ce sont les valeurs saisies pour le 23000KV : sans doute une erreur de cette boutique.

### Mineur
1. `helice-gemfan-1609-4` : la page citée ne décrit que la 1608-3. Valeurs justes, mais la bonne source est [cette page](https://www.gfprops.com/products/gemfan-1609-4.html).
2. `chassis-betafpv-air65-champion-edition` : 2,08 g saisi, 2,20 g pour l'Air65 Champion chez [Rotorvillage](https://rotorvillage.ca/betafpv-air65-champion-whoop-frame-grey/). Version différente ou contradiction : à préciser en remarque.
3. Source à passer au fabricant, valeurs identiques : RCinPower 0802 et 1002, OVX300, Mobula7 V4, RAD Whoop, cinq hélices HQProp (toutes sauf la 40mm x3).
4. VCI : Rotorvillage publie une fixation de 6,6 mm à 3 trous pour le 30000KV ; l'entraxe pourrait être rempli.

### Règles métier
| Règle | Résultat |
|---|---|
| `courant_max_a` propre au KV | confirmé pour les 13 moteurs relus qui en ont un ; 9 autres à relire. Aucun des 22 n'est inférieur à ses essais |
| Courant d'ESC continu | confirmé sur 7 cartes ; Matrix 1S 4IN1 à relire. Les 6 autres n'ont pas de valeur |
| AIO et caméra + VTX | 14 cartes et 4 unités, une seule pièce chacune, rôles renseignés |
| Poids `fc` 40 g, 100 g avec `esc` | OK, testé aux limites |
| `poussee_g` minimum 0,1 g | justifié (plus petite valeur : 0,56 g) ; le test manquait, ajouté |
| Doublons avec le 006 | aucun ; aucune pièce existante modifiée |

### Trois builds calculés à la main (freestyle)
| Build | Poids | Poussée/poids | Temps de vol | Contrôles |
|---|---|---|---|---|
| Air65 II, 0702 25000KV, 1207-3, 1S 320 | 22,66 g | 5,1 | 2,2 min | 6 ok ; hélice et caméra non vérifiées |
| Air75 II, 0802 22000KV, 1614-3, 1S 580 | 32,48 g | 5,9 | 4,4 min | 6 ok ; hélice et caméra non vérifiées |
| Meteor75 Pro, 1003 10000KV, 45 mm, 2S 350, DJI O4 | 55,45 g | 9,0 | 5,0 min | 6 ok ; décharge orange (24,5 A pour 28 A) ; caméra non vérifiée |

- Résultats de l'appli identiques au calcul à la main, ordres de grandeur plausibles.
- **Pas de vrai 2 pouces** : le catalogue n'a ni châssis ni hélice de cette taille. Le troisième build en est le plus proche (hélice de 45 mm, 2S).
- Le contrôle de caméra ne sera presque jamais « ok » sur un whoop : 17 châssis sur 18 ne publient pas de format. Donnée absente, pas une erreur.

### Critères d'acceptation
| # | Résultat |
|---|---|
| 1 | OK : manques expliqués (ESC, récepteurs) |
| 2 | **Non** : bloquant 1, mineur 1 ; 60 pièces non relues |
| 3 | Hélices correspondantes : OK, testé. Tableaux : 22 relus, **20 à relire** |
| 4 | OK |
| 5 | OK |
| 6 | OK : pièces existantes inchangées, version `2026.12.3` partout, vérifications vertes |

### Tests
- Types, lint, `expo-doctor` 20/20 et construction Android/iOS réussis ; **54 suites, 2 047 tests verts**, 6 ignorés, déjà présents. Avant l'ajustement : 1 échec, celui du rendement.
- Ajoutés : borne de rendement par taille de moteur, poussée saisie en kg, trois whoops complets avec leurs contrôles.
- Contre-épreuves, toutes détectées puis annulées : 0802 à 0,87 g/W ; 0702 sous 1 g/W à 30 % ; 0702 sous 0,6 et au-dessus de 6 g/W à 20 % ; poussée 12,4 → 14,2 ; poids d'un châssis et d'une carte ; borne `fc` remise à 100 g ; minimum de `poussee_g` supprimé.

### Non vérifié
Les 60 pièces et 20 tableaux ci-dessus ; appareil (aucun écran) ; CI (pas de dépôt distant).

## Corrections après la revue (2026-12-25)

### Les 20 tableaux restants : 20 confirmés, 0 retiré, 0 restant
Comparés point par point (gaz, courant, poussée, tension, hélice) avec l'image affichée par une autre boutique lisible. Aucun écart. Ces images viennent du fabricant du moteur : c'est une seconde lecture de la même publication, pas un second essai.

| Moteur | Tableaux | Seconde source |
|---|---|---|
| VCI 0702 Pro DB 23000KV | 1 | [Rotorama](https://www.rotorama.com/product/vci-0702-pro-db-23000kv-4ks) |
| VCI 0702 Pro DB 27000KV | 1 | [Rotorama](https://www.rotorama.com/product/vci-0702-pro-db-27000kv-4ks) |
| VCI 0702 Pro DB 30000KV | 1 | [Rotorama](https://www.rotorama.com/product/vci-0702-pro-db-30000kv-4ks) |
| RCinPower GTS V3 1003 10000, 18000 et 22000KV | 9 | [RCDrone](https://rcdrone.top/products/rcinpower-gts-v3-1003-brushless-motor) |
| T-Motor M0703 19000KV | 1 | [Rotorama](https://www.rotorama.com/product/t-motor-m0703-19000kv) |
| T-Motor M0802 V2 22000KV | 3 | [Rotorama](https://www.rotorama.com/product/t-motor-m0802-ii-22000kv) |
| T-Motor M1002 18000KV | 3 | [Rotorama](https://www.rotorama.com/product/t-motor-m1002-18000kv) |
| BETAFPV 0702 II 30000KV | 1 | [1dronas](https://1dronas.lt/en/produktas/betafpv-0702se-ii-brushless-motors-4-vnt/) |

Il ne reste donc aucun tableau à contrôler dans un navigateur.

### Les trois doutes
- **M0802 V2** : tableaux gardés. L'image porte « 22000KV » sur chaque essai et Rotorama la publie pour le 22000KV, sous le nom M0802II. **`courant_max_a` retiré** : 4,4 A chez Pyrodrone, 5,39 A chez [HobbyRC](https://www.hobbyrc.co.uk/t-motor-m0802ii-22000kv-whoop-motor) pour le M0802II 22000KV. Le site T-Motor refuse la lecture automatique (403).
- **M1002** : levé. Le tableau de Rotorama est marqué 18000KV et [Kiwiquads](https://www.kiwiquads.co.nz/product/t-motor-m1002-18000kv-brushless-motor-for-75mm-tinywhoop) confirme 5,16 A et 2,4 g pour ce KV. Les autres chiffres concernent les 19000KV et 22000KV (vus dans des extraits de recherche seulement). Remarque corrigée.
- **VCI 30000KV** : levé. L'image VCI dit 5,9 A et 1,49 g ; 3,8 A et 1,47 g sont ceux de la fiche du 23000KV.

### Autres corrections
- OVX306 : 1,5 g, source Happymodel.
- Source passée au fabricant après lecture de chaque page, valeurs identiques : RCinPower 0802 et 1002 (6), OVX300, Mobula7 V4, RAD Whoop, cinq hélices HQProp.
- Gemfan 1609-4 : bonne adresse.
- Air65 Champion : 2,08 g gardé (édition weBLEEDfpv) ; les 2,20 g de Rotorvillage sont en remarque, sans pouvoir dire si c'est la même version.
- VCI : entraxe `[6.6, 6.6]` pour les trois KV, lu sur le dessin de chaque fiche.

### Pour la revue
- Seules valeurs techniques changées : poids OVX306, entraxe des trois VCI, courant maximal du M0802 V2 (retiré).
- Aucune page protégée ou interdite par `robots.txt` n'a été contournée.
- Restent non relues les pièces des autres catégories listées par la revue (châssis, hélices, FC, batteries, caméras, VTX).

### Résultats
`npx jest src/catalogue` : 149 tests verts. `npm run verifier` : types et lint sans erreur, **54 suites, 2 047 tests verts** (6 ignorés, déjà présents), `expo-doctor` 20/20.

Non vérifié sur appareil : aucun écran dans ce ticket.

## Contre-vérification QA (2026-12-25)

**Verdict : rouge.** Les deux bloquants de la revue sont levés. La réunion avec le 007 laisse **deux pièces en double**, à réunir avant la fusion : une pièce livrée ne se supprime plus.

### Bloquant : doublons nés de la réunion
| 007 | 008 | À faire |
|---|---|---|
| `fc-geprc-taker-f405-aio-20a-elrs` | `fc-geprc-taker-f405-20a-elrs` | même page, valeurs identiques : garder un identifiant (celui du 008 sert dans `catalogue-builds.test.ts`), classes `3.5po` et `75mm` |
| `vtx-iflight-borg-5-8g-micro` | `vtx-iflight-borg-5-8g-micro-vtx-cam` | même page, 3,8 g : garder un identifiant, les trois classes et l'alimentation 5 V (« Input voltage: 5V DC », absente de la saisie du 007) |

**À trancher en même temps** : `vtx-tbs-unify-pro32-nano-5g8-v1-1` (007, 5 à 13 V, relu chez [TBS](https://www.team-blacksheep.com/product/unifypro32-nano)) et `vtx-tbs-unify-pro32-nano` (008, 3 à 13 V, Pyrodrone, non relu). Même nom, même poids : sans preuve de deux versions, garder celui du fabricant avec toutes les classes.

Le test « ne contient pas deux fois la même pièce » trouve exactement les deux doublons sûrs. Il est en `it.failing` : le remettre en `it` après correction. Il ne voit pas le cas TBS (pages différentes).

### Réunion des catalogues (comparée par programme)
- 447 pièces, version `2026.12.4` partout, identifiants uniques, **aucune perdue** depuis `develop` et `0c497ff`.
- Une seule pièce modifiée comme prévu : `vtx-dji-o4-air-unit`, trois tailles. Trois batteries 6S diffèrent de `0c497ff` par la taille `3.5po` ajoutée par le 007 : normal, identiques à `develop`.
- « O4 Wide Air Unit » (13,3 g) est bien distincte de l'O4 (8,2 g) et de l'O4 Pro (32 g).

### Corrections de la revue
- OVX306, sources, Gemfan 1609-4, remarque Air65 Champion : conformes. Entraxe VCI : Ø 6,6 lu sur les trois dessins.
- Seules valeurs techniques changées : celles annoncées (OVX306, trois VCI, `courant_max_a` du M0802 V2).

### Tableaux de poussée
- **10 relus point par point** sur les images de Rotorama, comparés par script : VCI x3, M0802 V2 x3, M1002 x3, M0703. **Aucun écart.** Les trois doutes sont levés : KV écrit sur chaque image.
- Total relu par la QA : **32 sur 42 (160 points sur 188)**.
- Lus deux fois par le développeur, pas par la QA : RCinPower 1003 x3 (9 tableaux ; RCDrone me répond 403, non contourné) et BETAFPV 0702 II (1 ; image non retrouvée chez 1dronas). Non bloquant.

### Vérifications
Types, lint, `expo-doctor` 20/20, construction Android/iOS réussis ; 57 suites, 2 225 tests verts, 6 ignorés, avant l'ajout du test de doublons (rejoué seul avec son fichier : 54 verts).

### Non vérifié
Pièces hors moteurs de la liste « à relire dans un navigateur » (non bloquant) ; appareil (aucun écran) ; CI (pas de dépôt distant).

## Doublons réunis (2026-12-25)
- `fc-geprc-taker-f405-20a-elrs` gardée, classe `75mm` seulement (décision du PO : GEPRC la destine aux 1,6 à 2,2 pouces).
- `vtx-iflight-borg-5-8g-micro-vtx-cam` gardée, avec les classes `3.5po`, `65mm` et `75mm`.
- `vtx-tbs-unify-pro32-nano-5g8-v1-1` gardée (fiche du fabricant, 5 à 13 V), avec toutes les classes ; la saisie de boutique à 3 V est retirée.
- Catalogue : 444 pièces. Le test des doublons est redevenu un test normal.
