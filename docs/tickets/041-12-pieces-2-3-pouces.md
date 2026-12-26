# 041-12 — Catalogue : châssis, hélices, batteries et VTX 2 à 3 pouces

- Taille : M — Écran : non — US : CAT-1 (D17, D21). Fiche parent : 041.
- Dépend de : 041-11, 041-9 et 041-10, fusionnés.
- Branche : `feature/041-12-2-3-pouces-pieces`
- Statut : **en cours** (2026-12-26). Batteries et VTX prêts pour la revue ; **hélices et châssis pas commencés**, faute de lecture des sites (voir « Ce qui bloque ») — **Non vérifié sur appareil**

## But
Ajouter des pièces pour quads de 2, 2,5 et 3 pouces. Règles et critères : fiches 041 et 041-11. Moteurs : 041-13. Reclassement des moteurs et tableaux de poussée : 041-17 et 041-18.

## Ce qui bloque
La lecture des sites a été refusée par le contrôle automatique de l'outil de travail, avant la première demande. **Aucun site n'a été contacté dans ce lot** ; ce n'est pas un refus d'un site.

Cause annoncée : un texte affiché juste avant pouvait contenir des consignes glissées par un tiers. Il s'agit du `robots.txt` de NewBeeDrone gardé du 041-10, qui invite les programmes à faire installer un fichier de shop.com. Cette invitation n'a pas été suivie.

Tout ce qui suit vient des copies de pages faites le 2026-12-25 pour les lots 041-4, 041-7, 041-10 et 043. Elles contiennent des batteries, un VTX et une carte, mais aucune page d'hélice ou de châssis de 2 à 3 pouces.

## Réalisation (2026-12-26)
**12 pièces ajoutées** : 11 batteries (223 au total) et 1 VTX (95 au total). **8 pièces existantes reclassées.** `versionCatalogue` inchangée.

### Batteries ajoutées
| Batterie | Poids | Taux continu | Taille écrite sur la page | Classes |
|---|---|---|---|---|
| CNHL MiniStar 4S 650 150C | 80 g | 150C | « compatible 2-inch and 2.5-inch CineWhoops » | 2, 2,5 |
| CNHL MiniStar 4S 650 70C | 87 g | 70C | « go-to choice for 2–2.5-inch 4S FPV quads » | 2, 2,5 |
| CNHL Pizza 4S 600 120C | 75 g | 120C | « Keeps your 2–2.5” build agile » | 2, 2,5 |
| CNHL MiniStar 4S LiHV 550 70C | 58 g | 70C | « 1.6 to 2.5 inch propeller FPV drones » | 75 mm, 2, 2,5 |
| GEPRC 4S LiHV 530 | 51,2 g | 90C | « for 2-3 inch drone » | 2, 2,5, 3 |
| GEPRC 4S LiHV 660 | 64,1 g | 90C | « for 2-3 inch drone (Such as CineLog series) » | 2, 2,5, 3 |
| GNB 4S LiHV 720 | 72 g | 100C | « 2 to 3 inch Drone » | 2, 2,5, 3 |
| Tattu 2S HV 650 | 33 g | 95C | catégorie « 2-3 Inch Quad Batteries » du fabricant | 2, 2,5, 3 |
| Tattu 2S HV 750 | 37 g | 95C | même catégorie | 2, 2,5, 3 |
| Tattu 4S LiHV 450 | 49 g | 95C | même catégorie | 2, 2,5, 3 |
| TheFPV 4S 850 | 110 g | 120C | « perfectly tailored for your 3-inch quads » | 3 |

La MiniStar 550 reçoit aussi `75mm` : 1,6 pouce, même lecture que pour la TAKER 20A (043).

### VTX ajouté
DarwinFPV Ape 600mW : 3,5 g, 5 V, « suitable for smaller 2-3" drones » ([Rotorama](https://www.rotorama.com/product/darwinfpv-25-600mw-vtx)). Écarté du 041-4 en attendant ces tailles.

### Pièces reclassées
| Pièce | Avant | Après | Texte de la page |
|---|---|---|---|
| CNHL MiniStar 4S 850 150C XT30 | 3,5 | 2,5 | « compatible 4S CineWhoops, 2.5-inch FPV drones » ; 3,5 pouces nulle part |
| CNHL Lightning 4S LiHV 750 | 3,5 | 2,5, 3 | « compatible 2.5-inch to 3-inch CineWhoops » ; 3,5 pouces nulle part |
| TAKER F405 20A ELRS | 75 mm | 75 mm, 2 | « ideal for 1.6-inch to 2.2-inch micro FPV builds » |
| GNB 4S 930 et 4S LiHV 850 | 3,5 | 2,5, 3, 3,5 | « 2.5 to 4 inches Propeller FPV » |
| Tattu R-Line V5 4S 850 | 5, 3,5 | 5, 3,5, 3 | « ideal match for 3 to 5-inch FPV drones » |
| BosLipo P7 4S 850 | 3,5 | 3, 3,5 | « moderne 3- bis 4-Zoll-FPV-Drohnen » |
| DJI O4 Air Unit Pro | 5, 3,5 | 5, 3,5, 3 | « can fit drone frames of 3 inches and above » (Axisflying) |

Les cinq dernières n'étaient pas nommées dans la demande : même règle (pièce déjà présente, autre taille annoncée), ajouts seuls.

## Données absentes et réserves
- `poids_approche` : les quatre CNHL (« Approx. ») et les Tattu 2S 650 et 750, dont la marge de ± 20 g dépasse la moitié du poids.
- `poids_a_20g` : Tattu 4S 450. `poids_a_10g` : TheFPV 4S 850.
- Entraxe de l'Ape : non publié. La page ne dit pas si l'antenne est dans les 3,5 g.
- Lignes « Rate » uniques (GNB, Tattu) : lues comme taux continu, comme pour les batteries des mêmes marques au 041-7.

## Laissés de côté
| Pièce | Raison |
|---|---|
| CNHL MiniStar 2S 550, Auline 2S 500, Flywoo Explorer 2S 550, TBS 4S 380, Lava 4S 550 | aucune taille écrite |
| BETAFPV BT3.0 2S 550 et 4S 750 ; CNHL MiniStar 4S 450 (trois) et 4S 550 150C | seulement des noms de quads (Pavo20, Beta95X, CineLog25), pas de taille |
| Tattu 4S 450 75C (deux) | « 90-150 » mm, et absentes de la première page de la catégorie 2-3 pouces |
| Flywoo Explorer 4S 450 HV | tension de charge incertaine (041-7) |
| GEPRC 6S 380 LiHV | annoncée pour petits quads, mais 6S : hors demande (2S à 4S) |

## Reste à faire, dès que la lecture des sites est permise
1. **Hélices, en priorité** (elles débloquent le 041-18), seulement si le poids est publié :
   - Gemfan [2540](https://www.gfprops.com/products/gemfan-flash-2540-3.html), [3016](https://www.gfprops.com/products/gemfan-3016-3-toothpick-props.html), [D76](https://www.gfprops.com/products/gemfan-d76-5-3-cinewhoop-props.html) ;
   - HQProp 3018 et 3020 : adresses à trouver dans les catégories du site ;
   - ensuite Gemfan [3020](https://www.gfprops.com/products/gemfan-hurricane-30203.html), [3018](https://www.gfprops.com/products/gemfan-3018-2-toothpick-props.html), [2023](https://www.gfprops.com/products/gemfan-2023-3-toothpick-props.html), [D63-3](https://www.gfprops.com/products/gemfan-d63-3-2-5-cinewhoop-props.html), [3028](https://www.gfprops.com/products/gemfan-windancer-3028-3.html), [2828](https://www.gfprops.com/products/gemfan-2828-3-prop-for-200mm-drone-soccer.html), et HQProp 3x3x3.
2. **Châssis** de 2 à 3 pouces. Première piste : Armattan Tadpole 3 pouces, 19,5 g d'après une page de catégorie de HobbyRC ; sa propre page reste à lire.
3. Tattu 2S 850, 2S 800, 4S 650 HV et 3S 450, vues dans la catégorie 2-3 pouces, pages non lues.
4. Autres VTX et cartes tout-en-un, si besoin. SpeedyBee F405 Mini BLS 35A, déjà au catalogue : sa page annonce son ESC pour « 2-4 inch », tailles à ajouter après relecture.

## À lire par le porteur
Rien pour l'instant : ces pages n'ont pas été refusées, elles n'ont pas été demandées. Si la lecture reste bloquée, les trois premières pages Gemfan ci-dessus suffisent pour commencer : relever « Weight », diamètre, pas et nombre de pales.

## Questions au PO
1. **Une taille déduite du nom d'un quad** (« Pavo20 », « CineLog25 ») suffit-elle ? Proposition : non, il faut une taille écrite. Un oui ferait entrer jusqu'à six batteries.
2. **La catégorie du fabricant** (« 2-3 Inch Quad Batteries » chez Tattu) vaut-elle une taille annoncée ? Retenu ici : oui. Un non retire les trois Tattu.
3. **MiniStar 850 150C XT30 et Lightning 750** quittent le filtre 3,5 pouces, faute de texte. Le pilote peut toujours les choisir.

## Points d'attention pour la revue
- Les batteries ajoutées n'ont encore ni châssis ni hélice de leur taille au catalogue.
- Aucun faux « ok » trouvé : « ok » au contrôle des éléments seulement avec un moteur annoncé pour ce nombre de S ; KV et décharge jamais « ok » sans hélice ; Ape jamais « ok » seule avec une batterie.
- Dates `verifie_le` : 2026-12-25, jour de la lecture des pages.

## Tests
- `tests/domaine/catalogue-2-3-pouces-041-12.test.ts` (nouveau) : valeurs et classes figées, énergie de 95 à 185 Wh/kg, faux « ok ».
- Valeurs figées mises à jour : `src/catalogue/verification.test.ts` (33 batteries à ± 20 g, 9 marges démesurées), `src/catalogue/chargeur.test.ts` (TAKER en 2 pouces), `tests/domaine/catalogue-batteries-041-7.test.ts` (deux noms LiHV).

### Comment tester
`npm ci`, `npx jest src/catalogue tests/domaine/catalogue-2-3-pouces-041-12.test.ts`, puis `npm run verifier`.

### Résultats
Le 2026-12-26 : 135 suites, 5 927 tests verts ; types, lint, expo-doctor (20/20) et export Android et iPhone sans erreur. Aucun essai sur appareil.
