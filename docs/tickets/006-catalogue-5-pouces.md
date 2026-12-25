# 006 — Données catalogue : 5 pouces freestyle

- Taille : M — Écran : non
- US : CAT-1 (partie données) ; D10, D16. Dépend de : 005.
- Branche : `feature/006-catalogue-5-pouces`
- Statut : **revue + QA verte** (2026-12-25, contre-vérification) ; 28 pièces à relire dans un navigateur
- Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Remplir le catalogue embarqué avec des pièces courantes pour un quad 5 pouces freestyle, pour que poids, poussée, temps de vol et contrôles de compatibilité fonctionnent sur de vraies données.

## Critères d'acceptation
1. 15 à 25 pièces de classe `5po` par catégorie ; moins si les données ne sont pas prouvées, et c'est alors écrit ici.
2. Chaque pièce a l'URL de la page lue (fabricant, sinon boutique) et la date ; une valeur non publiée ou contradictoire est absente ; une valeur déduite est expliquée dans `source.remarque`.
3. Chaque tableau de poussée correspond à une hélice du catalogue (diamètre, pas, pales) ; un test le vérifie.
4. Une pièce qui sert aussi en 3,5 pouces porte les deux classes.
5. Aucune carte AIO, unité caméra + VTX ni stack à poids unique : liste ci-dessous pour le ticket 034.
6. `versionCatalogue` identique dans les neuf fichiers ; `npm run verifier` passe (`expo-doctor` 19/20 connu).

## Réalisation (2026-12-25)

### Contenu (version `2026.12.2`)
| Catégorie | Pièces 5 pouces | Complètes pour les contrôles | Données absentes |
|---|---|---|---|
| Châssis | 22 | 13 | hélice (7), caméra (8), entraxe moteur (1 : Master 5 V2) |
| Moteurs | 25 | 17 | tableau (5), KV (1), courant maximal (2 : C246 1850 et 2050KV), entraxe (1 : Velox V3) |
| Hélices | 25 | 25 | – |
| ESC | 24 | 23 | entraxe (TAKER E55_96K) |
| FC | 22 | 17 | plage S (4 BLITZ), `s_max` (H743 Pro : « 4-8S LiPo /12S ») |
| Batteries | 24 | 24 | – |
| Caméras | 15 | 14 | format (HDZero Nano V3, largeur ambiguë) |
| VTX | 19 | 18 | alimentation (SucceX Mini Force) |
| Récepteurs | 22 | 22 | – |

« Complète » : hélice (max ou conseillée), entraxes et caméra pour un châssis ; taille, KV, entraxe, courant, `s_max` et tableau pour un moteur ; courant, plage S et entraxe pour un ESC ; plage S et entraxe pour une FC ; format pour une caméra ; `s_max` ou tension maximale pour un VTX.

**20 moteurs sur 25 ont un tableau utilisable** (29 tableaux). Sans tableau : XING2 2306 1755KV, SPEEDX2 2207E, 2306E et 2407, Velox V3 2207.

### Fichiers
- `src/catalogue/donnees/*.json`.
- `src/catalogue/verification.test.ts` : chaque tableau de poussée a une hélice de mêmes dimensions.
- Remarque du moteur XING2 2207 1855KV (ticket 005) mise à jour : la 51466 V2 a les mêmes dimensions que la V1 en boutique.

### Points d'attention pour la revue
- **Tableaux lus sur des images** (iFlight, Axisflying) et recopiés à la main : c'est le premier point à recontrôler. Déjà vérifié par script : courant et poussée croissants, poussée par ampère décroissante.
- `tension_v` est la tension relevée au point 100 %.
- `s_max` déduit de la tension d'entrée pour les moteurs iFlight.
- Hélices d'essai rapprochées : « GF51466 » → Hurricane MCK 51466-3 ; « HQ P3.5 » → Ethix P3.5.
- « 5.1x3.1x3 » (XING-E Pro 2207) et « 5*5 » tripale (C227) : dimensions complètes, marque non publiée.
- XING-E Pro 2306 1700KV : KV absent, la page donne 1700 et 1750.
- Entraxe « Ø16 » (cercle de 4 trous) saisi `[16, 16]` ; pile « 30 x 30 » saisie `[30.5, 30.5]`.
- VTX à deux entraxes : le schéma n'en accepte qu'un, le second est dans la remarque.
- RadioMaster, BETAFPV, Caddx, RunCam et Rush : valeurs lues en boutique (Pyrodrone).
- Un moteur dont l'essai dépasse le courant annoncé fait maintenant échouer le test du catalogue : `courant_max_a` est alors à laisser absent (vaut aussi pour les tickets 007 et 008).
- HDZero Nano V3 : alimentée en 3,3 V, noté en remarque.

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| Axisflying AE2207 V2 (1750, 1860, 1960, 2100KV), AE2306.5 V2, AE2505, AF2406-X | essais avec « 51466 » ou « BB4943.5 », sans marque |
| Axisflying AF2306-X, AF2207.5-X | poussées contradictoires entre texte et tableau |
| GEPRC 2407E, iFlight XING2 2205 2300KV | courants contradictoires |
| XING2 2506 1500KV, châssis BOB57, AOS HS5, Afterburner | 6 pouces ou vitesse |
| Emax ECO II, AOS Supernova, RCinPower GTS V4, SpeedyBee 2306.5 | poids ou caractéristiques non publiés, ou images interdites à la lecture automatique |
| iFlight Nazgul R5 V2 | pas annoncé « 3.8mm », unité incohérente |
| Tableaux « HQ MCK », « AF BB39 », « Nazgul 5140 » | pas ou hélice non publiés |
| Gemfan Vannystyle 5136 | diamètre non publié |
| ImpulseRC Apex EVO, ApexDC, Echo ; Axisflying Manta 5 DC, Bando 5, Rex 5 SE ; Diatone Roma F5 V2 | poids ou entraxes non publiés |
| FC Foxeer F722 V4 et H7 | publiées, non saisies : la catégorie compte déjà 22 pièces |
| Batterie CNHL MiniStar 6S 1000, VTX Walksnail Avatar V2 | poids non publié sur la page lue |

### Pour le ticket 034 (croisées, non saisies)
- AIO SpeedyBee : [F405 40A](https://www.speedybee.com/speedybee-f405-aio-40a-bluejay-25-5x25-5-3-6s-flight-controller/), [F405 V2 35/40A](https://www.speedybee.com/speedybee-f405-aio-v2-35-40a-bluejay-25-5x25-5-3-6s-flight-controller/), [F745 35A](https://www.speedybee.com/speedybee-f745-35a-bls-25-5x25-5-aio-flight-controller/).
- AIO GEPRC : [F722 45A](https://geprc.com/product/geprc-taker-f722-45a-32bit-aio/), [F722 35A](https://geprc.com/product/geprc-taker-f722-35a-32bit-aio/), [F405 20A ELRS](https://geprc.com/product/geprc-taker-f405-20a-elrs2-4g-24s-aio/).
- AIO iFlight : [BLITZ Whoop F7](https://shop.iflight.com/BLITZ-Whoop-F7-AIO-Pro1927), [Borg 2 RX](https://shop.iflight.com/Borg-2-RX-AIO-Pro2359), [Borg G4 1S](https://shop.iflight.com/Borg-G4-1S-AIO-Pro2392), [BLITZ F411 1S](https://shop.iflight.com/BLITZ-F411-1S-5A-Whoop-AIO-Board-with-Built-in-Receiver-Pro1726) ; aussi les Defender 16/20 F411, 25 F411 et 25 F7 (références Pro2016, Pro2235, Pro1929 de la boutique iFlight).
- AIO Foxeer : [Reaper V4 F745 35A](https://www.foxeer.com/foxeer-reaper-aio-v4-f745-mpu6000-35a-bluejay-bls-2-4s-g-542), [Reaper V3 F745 45A](https://www.foxeer.com/foxeer-reaper-aio-v3-f745-45a-bls-bluejay-2-6s-g-454).
- Caméra + VTX : [DJI O4](https://shop.iflight.com/DJI-O4-Air-Unit-Pro3801), [Borg 5.8G Micro VTX](https://shop.iflight.com/Borg-5.8G-Micro-VTX-Pro2298), [Walksnail Ascent Lite](https://pyrodrone.com/products/walksnail-ascent-lite-vtx-camera-kit-for-walksnail-ascent-goggles-vrx).
- FC + récepteur : [Borg Mini F7 RX](https://shop.iflight.com/Borg-Mini-F7-Flight-Controller-Rx-Pro3829).
- Stacks à poids unique : aucun confirmé ; les stacks SpeedyBee lus publient le poids de chaque carte.

### Question ouverte pour le PO
Accepter « 51466 » sans marque comme la 51466-3 de Gemfan ? Oui rendrait utilisables les tableaux de plusieurs moteurs Axisflying laissés de côté. La notice dit non, elle est appliquée.

### Comment tester
`npm ci`, `npx jest src/catalogue/verification.test.ts` (seul, pour voir les avertissements : aucun), puis `npm run verifier`.

### Résultats
- `npm run verifier` : types et lint sans erreur, **8 suites, 153 tests verts** ; `expo-doctor` 19/20 (cinq paquets Expo en retard d'un correctif, connu), ce qui fait sortir la commande en erreur.
- `npx expo export` (Android et iOS) : réussi.

Non vérifié sur appareil : aucun écran dans ce ticket.

## Revue + QA (2026-12-25)

**Verdict de la première passe : rouge**, levé par la contre-vérification en fin de fiche. Une seule correction bloquante, d'une ligne. Les 29 tableaux de poussée sont exacts.

### Relu à la source
- **29 tableaux sur 29** (204 points), sur les images des fabricants téléchargées à nouveau : gaz, courant, poussée, tension à 100 %, pales. **Aucun écart.** Tension × courant = puissance publiée à moins de 2 %, sauf un point (mineur 1).
- **168 pièces sur 199** (catalogue entier), page source relue champ par champ :

| Catégorie | Relues | Bloquées |
|---|---|---|
| Châssis | 18/22 | Master 5 V2, CL2, Skyliner MK3, Roma L5 |
| Moteurs | 24/25 | Velox V3 |
| Hélices | 25/26 | 51466-3 V2 |
| ESC | 24/24 | – |
| FC | 22/22 | – |
| Batteries | 12/24 | les 12 CNHL |
| Caméras | 12/15 | Racer 3, Ratel Pro, Ant |
| VTX | 16/19 | Unify Pro32, Tank Solo, Max Solo |
| Récepteurs | 15/22 | Crossfire Nano, 5 RadioMaster, BETAFPV |

### Correction demandée
1. **Bloquant — `moteur-axisflying-c246-2406-2050kv`, `courant_max_a` : saisi 45, à retirer**, et adapter la remarque. La [page](https://www.axisflying.com/products/axisflying-fpv-brushless-motor-c246-2406-for-5-6-of-freestyle-sbang-cinematic-shooting-drone) écrit « most current is about 45A » pour toute la gamme, pas pour ce KV. La notice demande le courant de ce KV, et la même phrase a été écartée pour le 1850KV. L'essai publié du 2050KV atteint 46,57 A : un ESC de 45 A serait jugé suffisant à tort. Mettre à jour le tableau « Contenu » (courant maximal absent : 2 ; moteurs complets : 17).

### Mineur (non bloquant)
1. `moteur-iflight-xing-e-pro-2207-2450kv`, 100 % : 36,68 A × 16 V = 587 W, mais le rapport imprime 570,9 W (soit 35,68 A). Incohérence du fabricant, saisie fidèle : la noter en remarque.
2. Citation inexacte : le rapport écrit « GEMFAN 51466 », pas « GF51466 », pour les XING-E Pro 2306 1700KV et 2450KV et le XING2 2506 1850KV. Marque écrite en entier : la preuve est meilleure.
3. XING-E Pro 2207 (trois KV) : `s_max` est dit déduit « de l'essai » ; le rapport publie « Input Volts 24V » et « 16V », à citer. Pour 2450 et 2750KV, noter que la page s'appelle « 2-6S » : 4 est le choix prudent.
4. C227 : le titre de la page dit « 6-8S », la fiche et l'image « 4-6S ». Valeur juste, contradiction à noter.
5. Châssis FlyFish RC (VX5, VD5, FIFTY5, Tony 5) : poids publiés « with TPU parts », à noter comme pour le XL5 ECO.

### Hélices d'essai rapprochées
| Notation | Avis | Raison |
|---|---|---|
| « GF51466 », « GF 51466 », « GEMFAN 51466 » → 51466-3 | accepté | marque écrite, dimensions chez Gemfan, réserve notée (cas du 005) |
| « HQ P3.5 » → Ethix P3.5 | accepté | marque et modèle écrits ; page HQProp : 5,1 x 3,5 x 3 ; réserve notée |
| « 5.1x3.1x3 » | accepté | ce n'est pas un nom : les trois dimensions sont publiées |
| « 5*5 » tripale (« 三叶 ») | accepté | idem : diamètre, pas et pales publiés |

La notice exige les trois dimensions, pas la marque. Aucun « 51466 » sans marque n'est saisi.

### Points demandés
- **XING2 contre P2207** : les deux sources confirment. XING2 1855KV à 50 % : 864 g, 8,23 A, 24 V, 197,5 W, 4,37 g/W. [P2207 V3 1750KV](https://www.ligpower.com/product/p2207-v3-fpv-motor.html) à 60 % : 853,4 g, 14,0 A, 25,1 V, 2,42 g/W. L'écart vient des bancs d'essai, pas de la saisie.
- **`s_max` iFlight** : 24 et 25,2 V → 6S, 16 et 16,8 V → 4S. Déduction juste, signalée sur chaque pièce.
- **Pièces simples** : aucune AIO, caméra + VTX ou pile à poids unique. Les piles SpeedyBee publient bien un poids par carte.
- **ESC** : les 24 courants sont continus, par moteur.

### Builds complets (freestyle)
| Build | Poids | Poussée/poids | Temps de vol |
|---|---|---|---|
| BlackBird V4 1960KV, 51466-3 V2, 6S 1480 | 550,5 g | 13,5 | 6,1 min |
| XING-E Pro 2207 2450KV, R31, 4S 1300 | 498,5 g | 11,2 | 4,1 min |
| AF2207.5 1960KV, J40, 6S 1600 | 718,1 g | 5,8 | 2,2 min |

Poids et rapports plausibles. **Le troisième temps est trop court** pour un vrai 5 pouces : Axisflying publie pour ses AF des essais bien moins favorables (1,7 g/W à 30 % avec la J40, contre 4,0 pour le BlackBird). Saisie exacte, résultat prudent, mais deux moteurs du catalogue ne se comparent pas bien entre eux. **À voir par le PO** (texte d'aide ou recalage).

### Critères d'acceptation
| # | Résultat |
|---|---|
| 1 | OK : 15 à 25 pièces par catégorie |
| 2 | **Non** : correction 1 ; 31 pièces non relues |
| 3 | OK, test vérifié par contre-épreuve |
| 4 | OK (classement à nous, pas une donnée de source) |
| 5 | OK |
| 6 | Versions identiques, types, lint et tests verts ; `expo-doctor` non rejoué |

### Tests
- Types et lint sans erreur ; **39 suites, 1 106 tests verts**, 10 désactivés, déjà connus (BUG-002, BUG-003) ; construction Android et iOS réussie.
- Ajoutés : trois builds du catalogue calculés à la main (`tests/domaine/catalogue-builds.test.ts`) ; rendement de chaque mesure entre 1 et 6 g/W (`verification.test.ts`).
- Contre-épreuves, détectées puis annulées : courant 8,82 → 0,882 (3 échecs) ; poussée 1856 → 1586 (2 échecs) ; pas de la J40 4 → 4,1 (2 échecs).

### Non vérifié
- **31 pièces** : les boutiques Shopify (Pyrodrone, CNHL, Rotor Riot, Lumenier, Diatone) ont répondu 403 « Verifying your connection », encore au second essai. Protection non contournée ; à relire à la main dans un navigateur. Le poids du Crossfire Nano (0,5 g) est confirmé sur le site de TBS.
- Dimensions de la 51466-3 V2, dont dépendent 5 tableaux (BlackBird x2, AF2406, AF2207.5 x2) : lues par le développeur chez Pyrodrone, non relues. La page Gemfan de la V2 ne les donne pas.
- Appareil (aucun écran) et CI (pas de dépôt distant).

## Corrections après la revue (2026-12-25)
- **Bloquant** : `courant_max_a` retiré du C246 2050KV, remarque et tableau « Contenu » à jour. Les 23 autres courants maximaux sont propres au modèle et au KV, aucun n'est inférieur à son essai ; un test le vérifie désormais.
- **Mineurs 1 à 5** : remarques complétées, aucune autre valeur changée.
- **51466-3 V2 : confirmée** par [TBS](https://team-blacksheep.com/products/product:3843) (131,8 mm, pas 3,6, 4,2 g) et [RaceDayQuads](https://www.racedayquads.com/products/gemfan-hurricane-mck-51466-3-v2-tri-blade-5-1-prop-4-pack-choose-color) (5,1 pouces, pas 3,6, 4,2 g). Les photos Gemfan montrent trois pales. Réserves : la [page Gemfan](https://www.gfprops.com/products/gemfan-51466-mck-v2-racing-props.html) ne publie aucune cote, et [Rotorvillage](https://rotorvillage.ca/gemfan-51466-hurricane-mck-v2-tri-blade-prop-2cw-2ccw) annonce un pas de 4,6. Le pas de 3,6 est retenu : trois boutiques, et celui que Gemfan publie pour la V1.
- **Relues chez le fabricant** : poids et tension du Unify Pro32 HV (sa plage en S reste lue en boutique), poids du Crossfire Nano RX (source passée à `fabricant`).

### Source lue une seule fois, à relire dans un navigateur (28 pièces)
- Châssis : Master 5 V2, CL2, Skyliner MK3, Roma L5.
- Moteur : Velox V3 2207 1750KV (la page produit de T-Motor renvoie vers une liste).
- Batteries : les 12 CNHL.
- Caméras : Racer 3, Ratel Pro, Ant.
- VTX : Tank Solo, Max Solo.
- Récepteurs : RadioMaster RP2, RP4TD, XR1, XR2, XR3 ; BETAFPV ELRS Nano.

### Vérifications
`npm run verifier` passe entièrement : types et lint sans erreur, 40 suites, 1 163 tests verts et 6 désactivés, `expo-doctor` 20/20. Le nouveau test échoue bien si un courant annoncé est abaissé sous l’essai (contre-épreuve annulée).

## Contre-vérification QA (2026-12-25)

**Verdict : vert.**

- **Données** (comparaison pièce par pièce de 4208f36 et fabe01c) : seule valeur technique changée, `courant_max_a` du C246 2050KV, retiré. Le reste ne touche que `source` (remarques, adresses, source du Crossfire Nano). Ordre des pièces et version inchangés.
- **Nouveau test** : `courant_max_a` du BlackBird 1960KV abaissé de 42,08 à 42,07 A, seul ce test échoue ; annulé.
- **Unify Pro32 HV** : 8,7 g et 6–25 V relus chez TBS.
- **Vérifications** : types et lint sans erreur, 40 suites, 1 163 tests verts et 6 désactivés, `expo-doctor` 20/20, construction Android et iOS réussie.

### Pas de la 51466-3 V2 : garder 3,6, avec la réserve
- TBS relu : 131,8 mm, pas 3,6, 4,2 g. Rotorvillage relu : mêmes cotes, mais pas de 4,6. RaceDayQuads et GetFPV bloquent la lecture automatique (403), non contourné : RaceDayQuads n'est lu que par le développeur, et le 4,6 de GetFPV **n'est pas confirmé**, donc pas cité dans la réserve.
- Effet mesuré sur les 5 tableaux si le vrai pas était 4,6 :
  - **V2 choisie : aucun**, la poussée est la même, car l'hélice et le tableau portent le même pas.
  - **51466-3 V1** : affichée « exacte » à tort. Avec 4,6, elle passerait à « manquante » (BlackBird x2, écart de 28 % pour une limite de 15 %) ou à un autre tableau « approché » : − 2 à − 3 % (AF2406, AF2207.5 1860KV), − 25 % (AF2207.5 1960KV, tableau J40).
  - **Autres tripales de pas 3,5 à 4** : même effet, mais déjà affichées « approchée ».
- Le risque se limite donc à une hélice voisine, pas à celle de l'essai. 3,6 est aussi le pas publié par Gemfan pour la V1.

### Non vérifié
Les 28 pièces listées plus haut, à relire dans un navigateur ; appareil (aucun écran) ; CI (pas de dépôt distant).
