# 041-2 — Catalogue : récepteurs et caméras

- Taille : M — Écran : non
- US : CAT-1 (D17). Fiche parent : 041. Dépend de : 043.
- Branche : `feature/041-2-recepteurs-cameras`
- Statut : **terminé** (2026-12-25), revue + QA verte ; 29 pièces lues une seule fois, à relire avant la publication publique
- Réalisé en local, sans dépôt distant ; CI non exécutée.

## But
Ajouter environ 30 récepteurs et 30 caméras, avec une source lue pour chacun. Règles et critères d'acceptation : fiche 041.

## Réalisation (2026-12-25)

### Contenu
| Catégorie | Avant | Ajoutées | Après | Données absentes |
|---|---|---|---|---|
| Récepteurs | 25 | 39 | 64 | – |
| Caméras | 38 | 32 | 70 | format (Pico Razer, HDZero Nano V2), tension (2 Walksnail, HDZero Nano V2) |

- **Récepteurs** : RadioMaster 9, BETAFPV 6, TBS 6, GEPRC 5, Happymodel 4, Foxeer 3, iFlight 2, JHEMCU 2, FrSky 1, Matek 1.
- **Caméras** : Foxeer 13, RunCam 6, Axisflying 4, Caddx 3, Walksnail 2, Flywoo 2, BETAFPV 1, HDZero 1.

`versionCatalogue` n'est pas changée : elle l'est à la fusion. Aucune pièce existante n'est modifiée, aucune classe n'est ajoutée à une pièce existante.

### Fichiers
`src/catalogue/donnees/recepteur.json`, `src/catalogue/donnees/camera.json` et cette fiche. Aucun code.

### Sources
- 65 pièces lues chez le fabricant. 6 chez un revendeur : Caddx et Walksnail dans la boutique TBS, FrSky XM+ chez BETAFPV. Baby Ratel 2 et Ratel 2 ont une seconde source, Flywoo, aux mêmes valeurs.
- `robots.txt` lu avant chaque site.
- **RadioMaster, BETAFPV, RunCam et HDZero** : pages lues le 2026-12-25 de 19 h 45 à 20 h 01, avec un script qui s'annonçait `catalogue-reader/1.0`, sans dire qu'il servait une IA. Aucun refus à ce moment. **Plus tard le même jour, la QA y a reçu une erreur 403 avec vérification anti-robot** : leur accès n'est pas stable. Plus aucune demande chez eux ; ils restent dans la liste des sites illisibles du 041 (RunCam et HDZero, qui n'y sont pas nommés, sont à y ajouter).
- **Consigne du `robots.txt`** de RadioMaster, BETAFPV, RunCam et Caddx (Shopify) : « Agents must: Identify agent-initiated requests using the integration's required identity and authentication mechanisms », avec renvoi à une page `agents.md`, non ouverte. Le même fichier déclare les pages produits « crawlable » et les autorise (`Allow: /`). Lecture retenue par le chef de projet : la consigne vise les intégrations d'achat (panier, paiement), pas la simple lecture d'une fiche. Les 24 pièces lues chez RadioMaster, BETAFPV, RunCam et HDZero sont donc gardées.
- Contrôle par script après saisie : poids et tensions de chaque pièce retrouvés dans le texte de sa page.

### Points d'attention pour la revue
- **Poids avec ou sans antenne** : quand la page donne les deux, le poids sans antenne est saisi et l'autre est en remarque (RP4TD-M, DBR4), comme pour le RP4TD.
- **Deux versions sur une page** : Micro Predator 5 M8 saisie avec son boîtier (6,3 g ; 5,8 g sans), Nano Predator 5 avec connecteur (4,8 g ; 4,3 g à souder).
- **ELRS Lite « antenne tour »** : dite « discontinued » par BETAFPV, code `piece_arretee`.
- **Format `nano`** : largeur publiée de 14 mm. La C04 mesure 14,3 x 14 mm, mais la page annonce une fixation de 14 mm.
- **HDZero Nano V2** : « 14x16x21mm » et 3,3 V, traitée comme la Nano V3 (`format_ambigu`, `alimentation`).
- **Classes** : notre classement, d'après le poids, la tension et la taille des pièces voisines.

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| iFlight ELRS 100mW Dualband | poids contradictoire : 0,5 g dans le texte, 0,8 g dans la fiche |
| iFlight ELRS Receiver (Pro1757) | un seul poids, 1,2 g, pour des versions 900 MHz et 2,4 GHz, à antenne séparée ou soudée |
| RunCam Nano X, Phoenix 2 SPV5 ; récepteurs SkyGuy Nano et Max | poids absent du texte |
| Caddx Farsight, Gazer, Infra V2, Ratel Ultra | poids absent du texte |
| Axisflying C2, OWL Pro, Firefly 1800TVL, IMX290-83, RX Diversity | poids absent du texte |
| HDZero Nano 90 V2 | poids absent du texte |
| Happymodel EP1 Dual (2022) | même taille et même poids que l'EP1 Dual TCXO déjà présent : doublon possible |
| TBS Crossfire Sixty9 | récepteur et VTX sur une carte : le modèle ne le permet pas (voir PO) |
| RunCam Split 4 V3 | caméra avec carte d'enregistrement, contenu du poids non précisé |
| Matek R24-S | arrêté par le fabricant |
| RadioMaster R84, R86, R88 et série ER ; BETAFPV ELRS Micro, SuperP et série P ; TBS 8CH, 6CH et Tracer PWM ; Matek R24-P6 ; Happymodel EPW6 | sorties PWM, pour avions et voitures |
| BETAFPV SPI Frsky | module à relier à une FC précise |
| Foxeer Arrow Micro Pro et Mini Pro, zooms 10x et 30x ; TBS 69 et Ultra Tiny ; Axisflying ECO NAJA et thermiques | anciennes ou hors usage freestyle, cinewhoop et whoop |
| BETAFPV C04 avec VTX | caméra et VTX en une pièce : lot 041-4 |
| FrSky (site), Drone-FPV-Racer | `robots.txt` l'interdit |
| GetFPV, Flyingtech, n-factory, Droneshop, ImmersionRC | `robots.txt` illisible (403 ou 503) : non lus |

### Pour le PO : besoins sans code de réserve
1. **Antenne comprise ou non, la page ne le dit pas** : 12 récepteurs (R81 V2, SuperX Mono et Nano, XM+, les 6 TBS, les 2 iFlight). Noté en remarque. L'écart reste de quelques grammes, sous le seuil de 10 g : proposition, ne rien montrer.
2. **Pico Razer, 12 x 12 mm** : la largeur est claire mais hors des tailles connues, donc `format_ambigu` serait faux. L'écran dira « Donnée manquante ».
3. **Support de 22 à 28 mm** (Falkor 3, Mini Toothless 2) : `support_19` ne convient pas. Noté en remarque.
4. **Récepteur + VTX sur une carte** (Crossfire Sixty9) : `roles_integres` d'un VTX n'accepte que `camera`. À voir avec l'architecte, si la carte est jugée utile.

### Vu dans les pièces existantes, non corrigé
- `recepteur-happymodel-es900-dual-rx` : marque « HappyModel », « Happymodel » partout ailleurs. Un filtre par marque en ferait deux.
- **Relues chez le fabricant, valeurs identiques**. Ces sites refusant de nouveau la lecture, la QA n'a pas pu le confirmer : **leur source ne change pas**, et elles restent dans les listes « à relire » où elles figurent :
  - RadioMaster RP2 (la page s'appelle maintenant « RP2 V2 »), RP4TD, XR1, XR2, XR3 ; BETAFPV ELRS Nano 2.4G ;
  - BETAFPV C03 et Air Camera (une seule page pour les deux formats d'image) ; RunCam Nano 2 et Racer Nano 4 ; HDZero Lux et Eco ;
  - Caddx Ratel Pro : poids et largeur seulement.
- RunCam Racer 3 : la page du fabricant ne donne pas le poids. Reste à relire.

### À lire par le porteur (15 pièces)
Poids à relever pour toutes. Il est peut-être dans une image : aucune n'a été ouverte.

| # | Pièce | Page | À relever aussi |
|---|---|---|---|
| 1 | HDZero Nano 90 V2 | https://www.hd-zero.com/product-page/hdzero-nano-90-v2 | largeur, tension |
| 2 | RunCam Phoenix 2 SPV5 | https://runcam.com/products/runcam-phoenix-2-spv5 | largeur, tension |
| 3 | RunCam Nano X | https://runcam.com/products/runcam-nano-x | – |
| 4 | RunCam Racer 3 (déjà au catalogue) | https://runcam.com/products/runcam-racer-3 | largeur, tension |
| 5 | Caddx Ratel Ultra | https://www.caddxfpv.com/products/caddxfpv-ratel-ultra-analog-camera | tension |
| 6 | Caddx Gazer | https://www.caddxfpv.com/products/caddxfpv-gazer-analog-camera | – |
| 7 | Caddx Farsight | https://www.caddxfpv.com/products/caddxfpv-farsight-analog-camera | poids caméra et boîtier |
| 8 | Caddx Infra V2 | https://www.caddxfpv.com/products/caddxfpv-infra-camera | – |
| 9 | Axisflying OWL Pro | https://www.axisflying.com/products/1800tvl-hd-fpv-drone-owl-pro-black-light-camera | – |
| 10 | Axisflying C2 | https://www.axisflying.com/products/c2-camera-analog-hd-fpv-cameras | – |
| 11 | Axisflying Firefly 1800TVL | https://www.axisflying.com/products/camera-1800tvi-analog-model-night-vision | largeur, tension |
| 12 | RunCam SkyGuy Nano | https://runcam.com/products/skyguy-nano-2-4g-expresslrs-elrs-receiver | avec ou sans antenne |
| 13 | RunCam SkyGuy Max | https://runcam.com/products/skyguy-max-2-4g-expresslrs-elrs-receiver | avec ou sans antenne |
| 14 | Axisflying RX Diversity | https://www.axisflying.com/products/rx-diversity-receiver-915mhz-868mhz-24g-dual-rx-elrs-for-rc-airplane-fpv-long-range-drones-diy-parts | un poids par version |
| 15 | iFlight ELRS 100mW Dualband | https://shop.iflight.com/ExpressLRS-ELRS-Dualband-Diversity-Receiver-Pro2300 | pesée réelle, si tu l'as : la page se contredit |

### Pièces lues une seule fois (29)
Non relues par la QA. À relire quand les sites l'accepteront, ou par le porteur, **au plus tard avant la publication publique**. À reporter dans la liste « tickets précédents » du 041.

| Site | Pièces |
|---|---|
| RadioMaster (9) | RP1 V2, RP3 V2, RP3-H, RP4TD-M, XR4, DBR4, Bandit BR1, Bandit BR3, R81 V2 |
| BETAFPV (8) | ELRS Lite antenne plate et antenne tour, SuperD 2.4G et 868/915MHz, SuperX Mono et Nano, caméra C04, FrSky XM+ |
| RunCam (6) | Nano 4, Phoenix 2, Phoenix 2 Nite, Phoenix 2 SP V3, Phoenix 2 Special Edition, Robin 3 |
| HDZero (1) | Nano V2 |
| GEPRC (5), erreur 520 pendant la QA | 915M/2.4G Gemini Xrossband, DUAL 915M PA500, Nano 915M V2, LINKFLOW LR20 Dual-Band et Gemini Xrossband |

### Comment tester
`npm ci`, `npx jest src/catalogue`, puis `npm run verifier`.

### Résultats
- `npx jest src/catalogue` : 196 tests verts.
- Types et lint sans erreur, **70 suites, 3 325 tests verts**, `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.
- Au premier passage, lancé en même temps que l'export et le lint, un test de `tests/ui/appli.test.tsx` a dépassé son délai de 5 s. Rejoué seul puis dans la suite complète : vert.

Non vérifié sur appareil : aucun écran dans ce ticket.

## Revue + QA (2026-12-25)

**Verdict : vert, avec une réserve de couverture.** 42 pièces sur 71 relues à la source, aucune erreur de valeur. Mais **29 pièces de 6 marques n'ont pas pu être relues** : leurs sites ont refusé la lecture pendant la passe. Le critère du 041 (une sur trois) est tenu ; la demande de couvrir toutes les marques ne l'est pas. Aucun code ni donnée modifiés.

### Relecture à la source
Poids, tensions, largeur et variante relevés dans le texte des pages, puis comparés. `robots.txt` lu avant chaque site ; Matek n'en a pas (404).

| Marque | Relues | Résultat |
|---|---|---|
| Foxeer | 16 sur 16 | conformes, dont « Naked » / « Full Case » et « Plug » / « Solder Pad » |
| TBS | 6 sur 6 | conformes |
| Caddx, Walksnail (boutique TBS) | 5 sur 5 | conformes ; Baby Ratel 2 et Ratel 2 confirmées chez Flywoo |
| Axisflying | 4 sur 4 | conformes |
| Happymodel | 4 sur 4 | conformes |
| iFlight, JHEMCU, Flywoo | 2 sur 2 chacune | conformes |
| Matek | 1 sur 1 | conforme ; « Discontinued » y est un titre de menu et vise le R24-S, pas le R24-D |
| **RadioMaster (9), BETAFPV (7), RunCam (6), HDZero (1), FrSky XM+ (1, page BETAFPV)** | **0 sur 24** | erreur 403 et vérification anti-robot dès le `robots.txt` : non lues, rien de contourné |
| **GEPRC (5)** | **0 sur 5** | `robots.txt` lu, mais erreur serveur 520 sur les pages, à trois moments |

Sur les 6 pièces lues chez un revendeur, 5 sont relues ; il manque la XM+. Autres sources cherchées pour les marques manquantes : NewBeeDrone, DefianceRC, Unmanned Tech et FPV Faster refusent (403) ; Rotor Village et Drone-FPV-Racer l'interdisent dans leur `robots.txt`.

### Remarques
**Bloquant** : aucune.

**Important**
- **I1, sites « qui répondent maintenant »** (section Sources) : RadioMaster, BETAFPV et RunCam ont refusé la lecture le même jour. Leur accès n'est pas stable : ne pas les retirer de la liste du 041. Les relectures de pièces existantes notées plus haut pour ces sites et pour HDZero et Caddx n'ont pas pu être confirmées non plus.
- **I2, 29 pièces lues une seule fois** : à relire quand les sites répondront, au plus tard avant la publication publique. À ajouter à la liste « tickets précédents » du 041.

**Mineur**
- **M1, classes inégales entre récepteurs voisins** : SuperX Nano (1,45 g) et Crossfire Micro RX V2 (3,2 g) sont en 5 pouces seulement, alors que GEPRC PA500 (3,2 g), iFlight 100mW Diversity (4,9 g) et RP3-H (5,1 g) sont aussi en 3,5 pouces. Le filtre 3,5 pouces cache donc deux récepteurs plus légers que d'autres qu'il montre.
- **M2, Crossfire Nano RX SE** : d'après la page, il semble que ce soit le Nano RX déjà au catalogue, vendu avec l'antenne Immortal-T V2 ; même poids, certificat FCC au nom du Nano RX. Référence de vente distincte, donc pas une erreur, mais deux lignes pour un même récepteur : au PO de dire s'il garde les deux.
- **M3, iFlight 100mW Dualband Diversity** : le nom est bien celui de l'option de la page, mais le tableau l'appelle « GemX ». À mettre dans la remarque, pour ne pas la confondre avec la version simple écartée.

### Contrôles
- **Doublons** : aucun nom en double, casse et ponctuation ignorées ; aucune pièce ajoutée n'est déjà dans une carte ou une unité caméra + VTX. La Flywoo 1S Nano V3 ressemble à la Caddx Ant (14 mm, 3,7 à 18 V, 1,8 mm) : poids différents (2,1 et 2 g) et aucune page ne les dit identiques, donc gardée.
- **Orthographe des marques** : seul écart, « HappyModel », dans une pièce existante déjà signalée.
- **Réserves** : posées partout où les 42 pages le demandent. Récepteurs TBS et iFlight : la page ne dit pas si l'antenne est comprise, confirmé.
- **Données absentes** : aucune largeur connue pour la Pico Razer (12 x 12 mm), aucune tension sur les pages Walksnail : confirmé. HDZero Nano V2 : non vérifié.
- **Contrôle caméra** : sans format, le résultat est « non vérifié », jamais « ok » (lecture de `controlerCamera`). Formats conformes à la notice pour les 24 caméras relues.
- **Pièces existantes** : inchangées, comparées une par une avec `develop`.
- **Écartées** : raisons confirmées pour iFlight 100mW (0,5 et 0,8 g) et quatre Axisflying (C2, OWL Pro, Firefly 1800TVL, RX Diversity). Les autres n'ont pas été rouvertes. Liste du porteur : 15 pièces, sous la limite de 20.

### Tests
- Ajoutés dans `src/catalogue/verification.test.ts` (5 cas) : nom en double à la casse et à la ponctuation près ; code de réserve présent quand la remarque parle de l'antenne, du câble ou du récepteur seul. Aucun ne dépend du nombre de pièces.
- **Contre-épreuves** : un nom rendu presque identique, puis une réserve retirée ; un échec attendu à chaque fois, données restaurées.
- Types et lint : 0 erreur. **70 suites, 3 330 tests verts.** `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.
- Lors d'un passage en parallèle de l'export, un test de `tests/ui/appli.test.tsx` a dépassé 5 s. Rejoué seul (19 verts), puis suite complète seule : vert.

### Non vérifié
- Les 29 pièces ci-dessus ; les poids donnés seulement en image (aucune image ouverte).
- CI (pas de dépôt distant). Appareil : aucun écran dans ce ticket.

## Réponses du PO (2026-12-25) [P]
1. **Antenne non précisée, 12 récepteurs** : **rien à montrer**. Quelques grammes, sous le seuil de 10 g.
2. **Pico Razer, 12 × 12 mm** : **pas de code**. Le format reste absent et le contrôle caméra dit « non vérifié », ce qui est prudent. À revoir si d'autres caméras de ce format arrivent.
3. **Support 22 → 28 mm** (Falkor 3, Mini Toothless 2) : **pas de code**. Sur un châssis standard, le contrôle 7 parle déjà de l'adaptateur à vérifier.
4. **Crossfire Sixty9** : laissé de côté, pas de changement du modèle pour une seule pièce.
5. **Crossfire Nano RX SE** (M2) : **gardée**, comme le Nano RX. TBS la vend sous sa propre référence, avec une page et un poids publiés ; les deux font 0,5 g, aucun calcul ne change. Que ce soit le même récepteur reste une déduction : rien à afficher. Remarque interne : « Semble être le Crossfire Nano RX, vendu avec l'antenne Immortal-T V2 ; même poids. »

## Suites de la revue (2026-12-25)
- **I1, I2** : section « Sources » corrigée, 29 pièces lues une seule fois listées plus haut.
- **M1** : `3.5po` ajouté au SuperX Nano et au Crossfire Micro RX V2. Pour le SuperX Nano, BETAFPV conseille « 5'' + drones » : c'est notre classement, pas le sien.
- **M2** : Crossfire Nano RX SE gardé (réponse 5 du PO), rapprochement avec le Nano RX écrit en remarque, sans réserve nouvelle.
- **M3** : nom « GemX » en remarque de l'iFlight 100mW Dualband Diversity.
- Branche mise à jour avec `develop`. Aucune page rouverte.
- Types et lint sans erreur, **74 suites, 3494 tests verts**, `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.
