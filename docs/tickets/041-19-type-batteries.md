# 041-19 — Catalogue : type des batteries déjà présentes

- Taille : M — Écran : la correction d'une batterie — US : CAT-1, CAT-4. Fiche parent : 041.
- Dépend de : 041-14c (la branche part de lui).
- Branche : `feature/041-19-type-batteries-catalogue`
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts

## But
Donner leur type (lipo, LiHV, Li-ion) aux 236 batteries du catalogue quand leur page l'écrit, pour que la remarque « LiHV » ne s'affiche plus sur une lipo. Décision du PO : réponses au 041-14c, points 3 et 5 (2026-12-26).

## Règles (réponse du PO, 2026-12-26) [P]
Tension par élément = tension du pack écrite sur la page ÷ nombre d'éléments.

1. Le type est lu sur la **page source, pour cette batterie**. Jamais déduit de notre nom, de la marque ni d'une voisine. Page à plusieurs versions : le texte de la bonne version.
2. Ne comptent pas : menu, pied de page, nom et étiquettes de boutique, produits conseillés, avis de clients, conseils généraux de charge.
3. **`lihv`** : « LiHV », « Li-HV » ou « HV » pour cette batterie, ou 3,8 V nominal, ou 4,35 V pleine par élément. Rien contre : ni 3,7 V nominal, ni 4,2 V pleine.
4. **`lipo`** : « LiPo » **et** 3,7 V nominal ou 4,2 V pleine par élément ; une ligne « Type : LiPo » remplace la tension. Rien contre : ni « LiHV » ou « HV », ni 3,8 V, ni 4,35 V.
5. **`li_ion`** : « Li-ion » ou « lithium-ion » écrit pour cette batterie, rien contre.
6. « Lipo » à côté d'une preuve LiHV n'est pas une contradiction. « High voltage » en toutes lettres ne prouve rien seul.
7. Tout le reste : sans type. C'est le choix du doute, sans effet sur les calculs.

Aucun site contacté : copies de pages des tickets 041-7, 041-10 et 041-12.

## Résultat
| Type | Première version | Après les deux réponses du PO |
|---|---|---|
| Lipo | 130 | **128** |
| LiHV | 33 | **59** |
| Li-ion | 0 | 0 |
| Sans type | 73 | **49** |

Les 49 sans type : 32 pages sans copie, 12 pages muettes, 2 pages qui annoncent HV et 3,7 V, et 3 retirées.

`reference-v1.json` inchangé ; dans les données, seul `chimie` est ajouté. `versionCatalogue` passe à 2026.12.23 par la fusion du BUG-023, pas par ce ticket.

## Réponse du PO (2026-12-26) [P]
Le mot « lipo » seul ne sépare pas les deux types ; la tension par élément tranche. Une lipo notée `lihv` serait un danger à la charge ; une LiHV notée `lipo` perdrait sa remarque.

- Les **27 pages LiHV qui disent aussi « lipo »** : `lihv`.
- **Tattu 1S 220 et Dogcom 1S 450** : sans type, HV et 3,7 V se contredisent. Seule la fiche du fabricant tranchera.
- **TheFPV « The Battery V3 » et Dogcom UCELL** : `lipo` seulement avec la tension ou la ligne « Type ».
- **Tattu 2S HV 300** : `lihv`, car 7,6 V ÷ 2 = 3,8 V par élément.
- **BETAFPV 4S 750 et 850, CNHL MiniStar 4S 850 70C XT60** : `lipo`, car 14,8 V ÷ 4 = 3,7 V.

Les 163 types ont été relus un par un avec cette règle : 157 gardés, 6 retirés, dont 3 rendus ensuite par la seconde réponse du PO.

### Retirées (3)
| Batterie | Avant | Raison | Texte |
|---|---|---|---|
| GEPRC 4S LiHV 1100 mAh 110C | lihv | Page et ligne « Type: Li-HV », mais tension d'une lipo | « Type: Li-HV » ; « Nominal Voltage: 14.8V » |
| TheFPV The Battery V3 4S 1500 mAh | lipo | « LiPo », mais aucune tension ni ligne « Type » (14,8 V n'est que dans le menu) | « Here we have our premier foray into the full-sized LiPo space. » |
| TheFPV The Battery V3 6S 1100 mAh | lipo | « LiPo », mais aucune tension ni ligne « Type » (22,2 V n'est que dans le menu) | « Here we have our premier foray into the full-sized LiPo space. » |

### LiHV que la page permet aussi de charger à 4,2 V (3)
Réponse du PO (2026-12-26) : **`lihv`**. Charger une LiHV à 4,2 V, c'est ne pas la remplir. 4,2 V n'est une preuve contre `lihv` que donné comme tension pleine ou maximale, ou sans explication. Toutes les tensions écrites dans les trois copies ont été relues pendant la revue : 4,35 V y est le seul maximum, et 3,7 V n'y est jamais dit de cette batterie.

| Batterie | Preuve LiHV | Ce que dit le 4,2 V |
|---|---|---|
| CNHL Lightning 4S LiHV 750 mAh 120C | « This is a 4S LiHV battery with a maximum full-charge voltage of 17.4V (4.35V per cell). » | « The battery may also be balance-charged to the standard 4S LiPo limit of 16.8V (4.20V per cell) . » |
| CNHL MiniStar 4S LiHV 550 mAh 150C | « Each battery is a 4S LiHV pack with a maximum charge voltage of 17.40V (4.35V per cell). » | « This provides less usable energy than a full LiHV charge » |
| BETAFPV LAVA II 2S LiHV 680 mAh 95C | « Voltage: 7.6V LiHV (Spicier than standard LiPo). », soit 3,8 V par élément | « If you charge it to 4.2V, you’re wasting its potential. » |

## Pages à lire, avec l'accord du porteur : 44
Pas urgent : « sans type » est sans risque (PO).

### Sans copie (32)
- CNHL MiniStar 6S 1300 mAh 120C : <https://chinahobbyline.com/products/cnhl-ministar-series-1300mah-22-2v-6s-120c-lipo-battery-with-xt60-plug>
- CNHL MiniStar 6S 1500 mAh 120C : <https://chinahobbyline.com/products/cnhl-ministar-series-1500mah-22-2v-6s-120c-lipo-battery-with-xt60-plug>
- CNHL Pizza 6S 1350 mAh 150C : <https://chinahobbyline.com/products/cnhl-pizza-series-1350mah-22-2v-6s-150c-lipo-battery>
- CNHL Pizza V2 6S 1200 mAh 120C : <https://chinahobbyline.com/products/cnhl-pizza-series-v2-0-1200mah-22-2v-6s-120c-lipo-battery-with-xt60-plug>
- CNHL Ultra Black 6S 1050 mAh 150C : <https://chinahobbyline.com/products/cnhl-ultra-black-1050mah-22-2v-6s-150c-lipo-battery-with-xt60-plug>
- CNHL Ultra Black 6S 1400 mAh 150C : <https://chinahobbyline.com/products/cnhl-ultra-black-1400mah-22-2v-6s-150c-lipo-battery-with-xt60-plug>
- CNHL Ultra Black 6S 1550 mAh 150C : <https://chinahobbyline.com/products/cnhl-ultra-black-1550mah-22-2v-6s-150c-lipo-battery-with-xt60-plug>
- CNHL Black 6S 1100 mAh 130C : <https://chinahobbyline.com/products/cnhl-black-series-1100mah-22-2v-6s-130c-lipo-battery-with-xt60-plug>
- CNHL Black V2 6S 1300 mAh 130C : <https://chinahobbyline.com/products/2-packs-cnhl-black-series-v2-0-1300mah-22-2v-6s-130c-lipo-battery-with-xt60-plug>
- CNHL Black V2 6S 1500 mAh 130C : <https://chinahobbyline.com/products/2-packs-cnhl-black-series-v2-0-1500mah-22-2v-6s-130c-lipo-battery-with-xt60-plug>
- CNHL Black V2 4S 1300 mAh 130C : <https://chinahobbyline.com/products/cnhl-black-series-v2-0-1300mah-14-8v-4s-130c-lipo-battery-with-xt60-plug>
- CNHL MiniStar 4S 1500 mAh 120C : <https://chinahobbyline.com/products/cnhl-ministar-series-1500mah-14-8v-4s-120c-lipo-battery-with-xt60-plug>
- BETAFPV LAVA II 1S 280 mAh 95C : <https://pyrodrone.com/products/betafpv-lava-ii-1s-280mah-4-35v-hv-95c-bt2-0-battery-5pcs>
- BETAFPV LAVA II 1S 320 mAh 95C : <https://pyrodrone.com/products/betafpv-lava-ii-1s-320mah-4-35v-hv-95c-bt2-0-battery-5pcs>
- BETAFPV LAVA II 1S 480 mAh 95C : <https://pyrodrone.com/products/betafpv-lava-ii-1s-480mah-4-35v-hv-95c-bt2-0-battery-4pcs>
- BETAFPV LAVA II 1S 580 mAh 95C : <https://pyrodrone.com/products/betafpv-lava-ii-1s-580mah-4-35v-hv-95c-bt2-0-battery-4pcs>
- BETAFPV LAVA II 1S 680 mAh 95C : <https://pyrodrone.com/products/betafpv-lava-ii-1s-680mah-4-35v-hv-95c-bt2-0-battery-4pcs>
- BETAFPV LAVA 1S 260 mAh 80C : <https://pyrodrone.com/products/betafpv-lava-1s-260mah-80c-bt2-0-battery-5pcs>
- BETAFPV LAVA 1S 300 mAh 75C : <https://pyrodrone.com/products/betafpv-lava-1s-300mah-75c-bt2-0-battery-5pcs>
- BETAFPV LAVA 1S 450 mAh 75C : <https://pyrodrone.com/products/betafpv-lava-1s-450mah-75c-bt2-0-battery-4pcs>
- GNB A30 1S 300 mAh 60C : <https://pyrodrone.com/products/gaoneng-gnb-300mah-hv-3-8v-1s-60c-hv-lipo-whoop-battery-a30-connector>
- GNB PH2.0 1S 300 mAh 80C : <https://pyrodrone.com/products/gaoneng-gnb-1s-300mah-80c-3-8v-hv-li-po-battery-for-whoop-micro-ph2-0-cabled>
- GNB PH2.0 1S 380 mAh 90C : <https://pyrodrone.com/products/gaoneng-gnb-1s-380mah-90c-3-8v-hv-li-po-battery-for-whoop-micro-ph2-0-plastic-head>
- GNB PH2.0 1S 450 mAh 80C : <https://pyrodrone.com/products/gaoneng-gnb-1s-450mah-80c-3-8v-hv-li-po-battery-for-whoop-micro-ph2-0-plastic-head>
- GNB A30 1S 530 mAh 90C : <https://pyrodrone.com/products/gaoneng-gnb-1s-530mah-90c-3-8v-hv-li-po-battery-for-whoop-micro-a30-cabled>
- GNB PH2.0 1S 550 mAh 100C : <https://pyrodrone.com/products/gaoneng-gnb-1s-550mah-100c-3-8v-hv-li-po-battery-for-whoop-micro-ph2-0-cabled>
- NewBeeDrone Nitro Nectar Gold 1S 250 mAh 40C : <https://newbeedrone.com/products/flash-sale-newbeedrone-nitro-nectar-gold-250mah-1s-hv-lipo-battery-4-battery>
- NewBeeDrone Nitro Nectar NX69 1S 300 mAh 80C : <https://newbeedrone.com/products/newbeedrone-nitro-nectar-nx69-300mah-1s-hv-lipo-battery-4x-battery>
- NewBeeDrone Nitro Nectar NX69 1S 550 mAh 80C : <https://newbeedrone.com/products/newbeedrone-nitro-nectar-nx69-550mah-1s-80c-hv-lipo-battery-2xbatteries>
- Dogcom BT2.0 1S 330 mAh 95C : <https://pyrodrone.com/products/dogcom-330mah-1s-3-8v-hv-95c-micro-drone-lipo-battery-bt2-0>
- Sub250 A30 1S 530 mAh 90C : <https://sub250.com/products/sub250-1s-530mah-90c>
- GNB HV 2S 350 mAh 70C : <https://newbeedrone.com/products/gnb-350mah-2s-7-6v-hv-70c-140c>

### Copie lue, page muette (12)
Le type n'y est que dans le menu ou dans une phrase générale (« Do not overcharge or over-discharge LiPo batteries. », « wizards in Lipo technology »). Chercher la fiche du fabricant.

- TBS Graphene 4S 650 mAh 80C : <https://www.team-blacksheep.com/product/tbs-650-4s>
- TBS Graphene 6S 660 mAh 90C : <https://www.team-blacksheep.com/product/tbs-660-6s>
- TBS Graphene 6S 850 mAh 80C : <https://www.team-blacksheep.com/product/tbs-850-6s>
- TBS Graphene 6S 500 mAh 90C : <https://www.team-blacksheep.com/product/tbs-500-6s>
- TBS Graphene 4S 1500 mAh 75C : <https://www.team-blacksheep.com/product/tbs-graphene-4s1500>
- TBS Graphene 6S 1300 mAh 75C : <https://www.team-blacksheep.com/product/tbs-graphene-6s1300>
- Dogcom UCELL 4S 850 mAh 150C : <https://www.unmannedtechshop.co.uk/products/dogcom-850mah-150c-4s-14-8v-ucell-series>
- Dogcom UCELL 6S 650 mAh 150C : <https://www.unmannedtechshop.co.uk/products/dogcom-650mah-150c-6s-22-2v-ucell-series>
- Dogcom UCELL 6S 1300 mAh 150C : <https://www.unmannedtechshop.co.uk/products/dogcom-1300mah-150c-6s-22-2v-ucell-series>
- Dogcom UCELL 6S 1350 mAh 150C : <https://www.unmannedtechshop.co.uk/products/dogcom-1350mah-150c-6s-22-2v-ucell-series>
- Dogcom UCELL 6S 1550 mAh 150C : <https://www.unmannedtechshop.co.uk/products/dogcom-1550mah-150c-6s-22-2v-ucell-series>
- TBS Graphene 4S 380 mAh 80C : <https://www.team-blacksheep.com/product/tbs-380-4s>

## Correction d'une batterie (point 5)
- Type connu du catalogue : trois choix (Lipo, LiHV, Li-ion), sans « Je ne sais pas » ni `bat.chimie.aide`. « Rétablir » remet le type du catalogue.
- Type absent du catalogue, ou pièce ajoutée par le pilote : quatre choix, comme avant.
- Correction faite avant que le catalogue apprenne le type : gardée.
- Brouillon où le type avait été vidé : la ligne montre celui du catalogue, qui sert aux calculs.
- Aucun texte nouveau.

## Avant / après des calculs
- 236 batteries : poussée, rapport et temps de vol identiques.
- Chaque batterie typée, avec chaque moteur, ESC, carte de vol, caméra et VTX du catalogue : pour une lipo, seule la remarque LiHV disparaît ; pour une LiHV, rien ne change ; aucun nouvel « ok ».

## Tests
- `tests/domaine/catalogue-type-batteries-041-19.test.ts` : types figés, avant / après.
- `src/catalogue/verification.ts` : un nom avec « LiHV » ou « HV » et un autre type que `lihv` est refusé ; type absent accepté.
- `tests/ui/type-batterie.test.tsx` : trois ou quatre choix, « Rétablir », correction gardée, ancien brouillon.
- `tests/domaine/type-batterie.test.ts` : sa référence « sans type » retire maintenant le type du catalogue.
- `tests/ui/alertes-revue.test.tsx` : son cas « LiHV trop haute pour le VTX » prend une batterie LiHV ; celle d'avant est maintenant une lipo, sans la remarque.
- Suite complète verte sur le dernier état (types de la réponse du PO, BUG-023 réuni), types, lint et export Android et iOS compris.
- Captures à 412, nuit et terrain : fiche, trois choix, « Rétablir », fiche corrigée, quatre choix.

## Comment tester
1. Catalogue, « Tattu R-Line V6 6S 1300 mAh 160C ST » : « Type de batterie : Lipo ». « Corriger », ouvrir le type : trois choix. Choisir Li-ion, puis « Rétablir ».
2. Même chose avec « CNHL Black V2 6S 1300 mAh » : quatre choix.
3. Un build avec la batterie Tattu et le VTX Walksnail Avatar GT 2W : plus de remarque LiHV. Avec la GEPRC 6S LiHV 1550 mAh, elle reste.

## Points d'attention pour la revue
- 8 pages de présentation (TheFPV V3, UCELL) : 6 gardent `lipo`, 2 TheFPV V3 le perdent faute de tension.
- GEPRC LiHV 1100 mAh : la même page donne 14,8 V à la 4S et 22,8 V à la 6S. La 6S reste `lihv`, la 4S est retirée. Peut-être une faute de la page ; seul le fabricant peut le dire.
- La page de la Tattu R-Line 2S 550 montre aussi la version HV en 7,6 V, comme produit conseillé : elle ne compte pas (règle 2).
- **Avant publication** : règle générale à faire relire par un pilote expérimenté.

## Citations
Chaque citation porte la preuve : tension du pack ou de l'élément, « HV » ou « LiHV », ou ligne « Type ».

### Lipo (128)
| Batterie | Texte de la page |
|---|---|
| Tattu R-Line V6 6S 1300 mAh 160C ST | « Tattu R-Line V6 1300mAh 6S 160C 22.2V ST Lipo Battery with XT60 Plug » |
| Tattu R-Line V6 6S 1480 mAh 160C | « Tattu R-Line Version 6.0 1480mAh 160C 6S 22.2V ST Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V6 SQ 6S 1480 mAh 160C | « Tattu R-Line Version 6.0 1480mAh 160C 6S 22.2V SQ Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V6 ST 6S 1600 mAh 160C | « Tattu R-Line Version 6.0 1600mAh 160C 6S 22.2V ST Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V6 SQ 6S 1600 mAh 160C | « Tattu R-Line Version 6.0 1600mAh 160C 6S 22.2V SQ Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V6 ST 6S 1700 mAh 160C | « Tattu R-Line Version 6.0 1700mAh 160C 6S 22.2V ST Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V6 SQ 6S 1700 mAh 160C | « Tattu R-Line Version 6.0 1700mAh 160C 6S 22.2V SQ Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V5 6S 1400 mAh 150C | « Tattu R-Line Version 5.0 1400mAh 6S 150C 22.2V Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V5 6S 1800 mAh 150C | « Tattu R-Line Version 5.0 1800mAh 6S 150C 22.2V Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V5 4S 1300 mAh 150C | « Tattu R-Line Version 5.0 1300mAh 4S 14.8V 150C Lipo Battery Pack with XT60 Plug » |
| iFlight Fullsend 6S 1050 mAh 150C | « Battery type: LI-PO » ; « Voltage: 22.2V » |
| iFlight Fullsend 6S 1550 mAh 150C | « 1 x Fullsend 6S 1550mAh 150C 22.2V Lipo Battery - XT60H » |
| Tattu R-Line 4S 650 mAh 95C | « Tattu 650mAh 4s 14.8V 95C R-Line Lipo Battery Pack with XT30 Plug » |
| Tattu R-Line 4S 750 mAh 95C | « Tattu 750mAh 4S 95C 14.8V R-Line G-tech Lipo Battery Pack with XT30 Plug » |
| Tattu R-Line 4S 850 mAh 95C XT30 | « Tattu 850mAh 4s 95C 14.8V R-Line Lipo Battery Pack with XT30 Plug » |
| Tattu R-Line V6 4S 1000 mAh 160C | « Tattu 1000mAh 4S 160C 14.8V Lipo Battery / XT30 Plug / R-Line 6.0 » |
| Tattu R-Line 6S 550 mAh 95C | « Tattu 550mAh 6S 95C 22.2V R-Line Lipo Battery Pack with XT30 Plug » |
| Tattu R-Line 6S 650 mAh 95C | « Tattu 650mAh 6s 95C 22.2V R-Line Lipo Battery Pack with XT30 Plug » |
| Tattu R-Line V5 6S 1050 mAh 150C | « Tattu R-Line Version 5.0 1050mAh 6S 22.2V 150C Lipo Battery Pack with XT60 Plug » |
| iFlight Fullsend 4S 850 mAh 95C | « 1 x FULLSEND 4S 850mAh 95C Lipo Battery - XT30 » ; « Voltage: 14.8V » |
| iFlight Fullsend 4S 870 mAh 150C | « 1 x FULLSEND 4S 870mAh 150C Lipo Battery - XT30 » ; « Voltage: 14.8V » |
| GEPRC Storm2.0 4S 850 mAh | « Battery Type: LiPo » ; « Nominal Voltage: 14.8V » |
| GEPRC Storm2.0 6S 850 mAh | « Battery Type: LiPo » ; « Nominal Voltage: 22.2V » |
| Tattu R-Line V5 6S 1200 mAh 150C | « Tattu R-Line Version 5.0 1200mAh 6S 150C 22.2V Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V5 6S 1480 mAh 150C | « Tattu R-Line Version 5.0 1480mAh 6S 150C 22.2V Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V5 6S 1550 mAh 150C | « Tattu R-Line Version 5.0 1550mAh 6S 150C 22.2V Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V5 6S 850 mAh 150C | « Tattu R-Line Version 5.0 850mAh 6S 22.2V 150C Lipo Battery Pack with XT30U-F Plug » |
| Tattu R-Line V5 4S 850 mAh 150C | « Tattu R-Line Version 5.0 850mAh 4S 150C 14.8V Lipo Battery Pack with XT30U-F Plug » |
| Tattu R-Line V5 4S 1550 mAh 150C | « Tattu R-Line Version 5.0 1550mAh 4S 150C 14.8V Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V4 6S 1050 mAh 130C | « Tattu 1050mAh 6S 130C 22.2V R-Line Version 4.0 Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V4 6S 1400 mAh 130C | « Tattu 1400mAh 6S 130C 22.2V R-Line Version 4.0 Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V3 6S 1050 mAh 120C | « Tattu 1050mAh 6S 120C 22.2V R-Line Version 3.0 Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V3 6S 1300 mAh 120C | « Tattu 1300mAh 6S 120C 22.2V R-Line Version 3.0 Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V3 6S 1400 mAh 120C | « Tattu 1400mAh 6S 120C 22.2V R-Line Version 3.0 Lipo Battery Pack with XT60 Plug » |
| Tattu R-Line V6 LE 6S 1300 mAh 160C | « Tattu 1300mAh 6S 160C 22.2V Lipo Battery with XT60 Plug / LE R-Line V6 » |
| Tattu R-Line V6 LE 6S 1480 mAh 160C | « Tattu 1480mAh 6S 160C 22.2V Lipo Battery with XT60 Plug / LE R-Line V6 » |
| Tattu FunFly 4S 1300 mAh 100C | « Tattu 1300mAh 4s 100C 14.8V FunFly lipo battery pack with XT60 Plug for Practice » |
| Tattu FunFly 4S 1550 mAh 100C | « Tattu 1550mAh 4s 100C 14.8V FunFly lipo battery pack with XT60 Plug for Practice » |
| Tattu 4S 850 mAh 45C XT30 | « Tattu 850mAh 4s 45C 14.8V Lipo Battery Pack with XT30 Plug » |
| Tattu 4S 850 mAh 75C XT60 | « Tattu 850mAh 4s 75C 14.8V Lipo Battery Pack with XT60 Plug » |
| GEPRC Storm 4S 1050 mAh | « Type: LiPo » ; « Nominal Voltage: 14.8V » |
| GEPRC Storm 4S 1300 mAh | « Type: LiPo » ; « Nominal Voltage: 14.8V » |
| GEPRC Storm 4S 1400 mAh | « Type: LiPo » ; « Nominal Voltage: 14.8V » |
| GEPRC Storm 4S 1550 mAh | « Type: LiPo » ; « Nominal Voltage: 14.8V » |
| GEPRC Storm 4S 1800 mAh | « Type: LiPo » ; « Nominal Voltage: 14.8V » |
| GEPRC Storm 4S 2000 mAh | « Type: LiPo » ; « Nominal Voltage: 14.8V » |
| GEPRC Storm 6S 1050 mAh | « Type: LiPo » ; « Nominal Voltage: 22.2V » |
| GEPRC Storm 6S 1300 mAh | « Type: LiPo » ; « Nominal Voltage: 22.2V » |
| GEPRC Storm 6S 1400 mAh | « Type: LiPo » ; « Nominal Voltage: 22.2V » |
| GEPRC Storm 6S 1550 mAh | « Type: LiPo » ; « Nominal Voltage: 22.2V » |
| GEPRC Storm 6S 1800 mAh | « Type: LiPo » ; « Nominal Voltage: 22.2V » |
| GEPRC Storm 6S 2000 mAh | « Type: LiPo » ; « Nominal Voltage: 22.2V » |
| GEPRC Storm2.0 4S 1300 mAh | « Battery Type: LiPo » ; « Nominal Voltage: 14.8V » |
| GEPRC Storm2.0 4S 2000 mAh | « Battery Type: LiPo » ; « Nominal Voltage: 14.8V » |
| GEPRC Storm2.0 6S 1050 mAh | « Battery Type: LiPo » ; « Nominal Voltage: 22.2V » |
| GEPRC Storm2.0 6S 1200 mAh | « Battery Type: LiPo » ; « Nominal Voltage: 22.2V » |
| GEPRC Storm2.0 6S 1400 mAh | « Battery Type: LiPo » ; « Nominal Voltage: 22.2V » |
| GEPRC Storm2.0 6S 1550 mAh | « Battery Type: LiPo » ; « Nominal Voltage: 22.2V » |
| GEPRC Storm2.0 6S 1800 mAh | « Battery Type: LiPo » ; « Nominal Voltage: 22.2V » |
| CNHL Black 4S 1100 mAh 100C | « 1100mAh 14.8V 4S 100C Lipo Battery / XT60 Plug » |
| CNHL Black 4S 1300 mAh 100C | « CNHL Black Series 1300mAh 14.8V 4S 100C Lipo Battery, XT60 Plug, 4s FPV Lipo Battery, 4s drone lipo » |
| CNHL Black 4S 2000 mAh 100C | « CNHL Black Series 2000mAh 14.8V 4S 100C Lipo Battery with XT60 Plug » |
| CNHL Black V2 4S 1100 mAh 130C | « 1100mAh 14.8V 4S 130C Lipo Battery / XT60 Plug » |
| CNHL Black V2 4S 1500 mAh 130C | « 2 Packs CNHL Black Series V2.0 1500mAh 14.8V 4S 130C Lipo Battery with » |
| CNHL Ultra Black 4S 1550 mAh 150C | « CNHL Ultra Black 1550mAh 14.8V 4S 150C Lipo Battery with XT60 Plug / Chinahobbyline » |
| CNHL MiniStar 4S 1000 mAh 100C (prise T/Dean) | « 1000mAh 14.8V 4S 100C LiPo Battery / T/Dean Plug » |
| CNHL MiniStar 4S 1300 mAh 120C | « 1300mAh 14.8V 4S Lipo Battery / XT60 Plug / 120C Discharge » |
| CNHL MiniStar 4S 1800 mAh 120C | « CNHL MiniStar 1800mAh 14.8V 4S Lipo Battery 120C(max 240C) with XT60 Plug » |
| CNHL MiniStar 4S 850 mAh 70C XT30 | « CNHL MiniStar 850mAh 14.8V 4S 70C Lipo Battery With XT30U » |
| CNHL MiniStar 4S 850 mAh 70C XT60 | « 2 Packs CNHL MiniStar 850mAh 14.8V 4S 70C LiPo Battery with XT60 Plug is a compact high-voltage battery set » |
| CNHL MiniStar 4S 850 mAh 150C XT30 | « 2 Packs CNHL MiniStar 850mAh 14.8V 4S 150C LiPo Battery with XT30U Plug » |
| CNHL MiniStar 4S 850 mAh 150C XT60 | « 2 Packs CNHL MiniStar 850mAh 14.8V 4S 150C LiPo Battery with XT60 Plug » |
| CNHL Pizza V2 4S 1200 mAh 120C | « CNHL Speedy Pizza Series V2.0 1200mAh 14.8V 4S 120C Lipo Battery with » |
| CNHL Pizza 4S 2200 mAh 120C | « CNHL Speedy Pizza Series 2200mAh 14.8V 4S 120C LiPo Battery with XT60 Plug » |
| CNHL MiniStar 6S 1250 mAh 70C | « CNHL MiniStar 1250mAh 22.2V 6S Lipo Battery 70C with XT60 Plug » |
| CNHL MiniStar 6S 1800 mAh 120C | « CNHL MiniStar 1800mAh 22.2V 6S 120C(max 200C) Lipo Battery With XT60 Plug, 6s FPV Battery » |
| CNHL MiniStar 6S 650 mAh 70C | « 650mAh 22.2V 6S Lipo Battery 70C / FPV Drone Power » |
| CNHL MiniStar 6S 850 mAh 70C | « CNHL MiniStar 850mAh 22.2V 6S Lipo Battery 70C with XT60 Plug » |
| CNHL Pizza Pro 6S 1500 mAh 150C | « 2 Packs CNHL Speedy Pizza Series Pro 1500mAh 22.2V 6S 150C Lipo Batter » |
| Zeee 4S 650 mAh 100C | « Zeee Premium Series 4S Lipo Battery 650mAh 14.8V 100C Soft Case with X » |
| Zeee 4S 850 mAh 100C | « Zeee Premium Series 4S 850mAh 100C 14.8V Softcase LiPo Battery with XT » |
| Zeee 4S 1300 mAh 120C | « Zeee 4S 1300mAh 120C 14.8V Graphene LiPo Battery with XT60 Connector f » |
| Zeee 4S 1500 mAh 120C | « Zeee 4S Lipo Battery 1500mAh 14.8V 120C Graphene Battery with XT60 Plu » |
| Zeee 4S 2200 mAh 120C | « Zeee 4S 2200mAh 120C 14.8V Graphene LiPo Battery with XT60 Connector f » |
| Zeee 6S 650 mAh 100C | « Zeee Premium Series 6S 650mAh 100C 22.2V LiPo Battery with XT30 Connec » |
| Zeee 6S 1300 mAh 120C | « Zeee 6S 1300mAh 120C 22.2V Graphene LiPo Battery with XT60 Connector f » |
| Zeee 6S 1500 mAh 120C | « Zeee 6S 1500mAh 120C 22.2V Graphene LiPo Battery with XT60 Connector f » |
| Dogcom UCELL 4S 650 mAh 150C | « The UCELL series is a new line of FPV LiPo batteries released by DOGCOM in 2024. » ; « DOGCOM 650mAh 150C 4S 14.8V UCELL series » |
| Dogcom UCELL 4S 1550 mAh 150C | « this lipo battery series is not just another addition » ; « DOGCOM 1550mAh 150C 4S 14.8V UCELL series » |
| Dogcom UCELL 6S 850 mAh 150C | « Why the UCELL Series is the Chuck Norris of Lipo Batteries » ; « DOGCOM 850mAh 150C 22.2V 6S UCELL series » |
| Dogcom UCELL 6S 1050 mAh 150C | « Why the UCELL Series is the Chuck Norris of Lipo Batteries » ; « DOGCOM 1050mAh 150C 6S 22.2V UCELL series » |
| Dogcom 6S 1050 mAh 160C | « DOGCOM 1050mAh 160C 6S 22.2V FPV LiPo Battery » |
| Dogcom 6S 1150 mAh 150C | « DogCom 1150mAh 22.2V 150C 6S1P Lipo Battery Pack (XT60) » |
| Dogcom 6S 1260 mAh 150C | « DogCom 1260mAh 22.2V 150C 6S1P Lipo Battery Pack (XT60) » |
| Dogcom 6S 1350 mAh 150C | « DogCom 1350mAh 22.2V 150C 6S1P Lipo Battery Pack (XT60) » |
| Dogcom MCK V2 6S 1380 mAh 160C | « DogCom 1380mAh 22.2V 160C 6S1P Lipo Battery Pack (XT60) MCK V2 » |
| Auline 6S 1050 mAh 120C | « AuLine 1050mAh 6S 22.2V 120C XT60 Lipo Battery » |
| Auline 6S 1350 mAh 120C | « AuLine 1350mAh 6S 22.2V 120C XT60 Lipo Battery » |
| SMC HCL RS 6S 1400 mAh | « SMC HCL RS 22.2V 6S 1400mAh FPV Racing Lipo Battery Pack - XT60 » |
| TheFPV 4S 650 mAh 80C | « Model: TheFPV 650mAh 4S 80C LiPo Battery with XT30 connector » ; « Voltage: 14.8V 4S » |
| TheFPV The Battery V3 6S 850 mAh | « Type : LiPo, the lifeblood of your drone. » ; « Voltage : A solid 22.2V » |
| TheFPV The Battery V3 6S 2000 mAh | « Type: LiPo - the elixir of life for your drone. » ; « 22.2V for that electrifying flight experience. » |
| BETAFPV 4S 850 mAh 75C | « BetaFPV 850mAh 4S 75C Lipo Battery (2pcs) » ; « BETAFPV 850mAh 4S battery has 4S(14.8V) high voltage and 75C high discharge rate. » |
| GNB 4S 930 mAh 120C | « GNB 930mAh 14.8V 4S 120C XT30 LiPo Battery [DG] » |
| GNB 4S 2200 mAh 120C | « GAONENG LiPo Akku Battery GNB 4S 14.8V 2200mAh 120C XT60 » |
| BosLipo P7 4S 650 mAh 95C | « BosLipo P7 Batterie 650mAh 14,8V 4S 95C Lipo Akku XT30 Plug » |
| BosLipo P7 4S 850 mAh 95C | « BosLipo P7 Batterie 850mAh 14,8V 4S 95C Lipo Akku XT30 Plug » |
| BosLipo P7 4S 1300 mAh 150C | « BosLipo P7 Batterie 1300mAh 14,8V 4S 150C Lipo Akku XT60 Plug » |
| BosLipo P7 4S 1550 mAh 150C | « BosLipo P7 Batterie 1550mAh 14,8V 4S 150C Lipo Akku XT60 Plug » |
| BosLipo P7 6S 650 mAh 95C | « BosLipo P7 Batterie 650mAh 22,2V 6S 95C Lipo Akku XT30 Plug » |
| BosLipo P7 6S 1050 mAh 150C | « BosLipo P7 Batterie 1050mAh 22,2V 6S 150C Lipo Akku XT60 Plug » |
| BosLipo P7 6S 1300 mAh 150C | « BosLipo P7 Batterie 1300mAh 22,2V 6S 150C Lipo Akku XT60 Plug » |
| BosLipo P7 6S 1550 mAh 150C | « BosLipo P7 Batterie 1550mAh 22,2V 6S 150C Lipo Akku XT60 Plug » |
| BosLipo S8 6S 1490 mAh 160C | « BosLipo S8 Batterie 1490mAh 22,2V 6S 160C Lipo Akku XT60 Plug » |
| SLS XTRON 4S 1550 mAh 40C | « SLS Batterie LiPo Akku XTRON 1550mAh 4S1P 14,8V 40C/80C XT60 » |
| Tattu R-Line 2S 550 mAh 95C | « Tattu 550mAh 2S 95C 7.4V R-Line Lipo Battery Pack with XT30 Plug » |
| Dogcom 1S 550 mAh 150C | « DogCom 1S 550mAh 150C BT2.0 LiPo Battery » ; « Configuration: 3.7V / 1S1P / 1Cell » |
| BETAFPV 2S 300 mAh 45C | « 2 x BETAFPV 300mAh 2S 7.4V Lipo Battery (XT30) » |
| CNHL MiniStar 4S 650 mAh 150C | « 2 Packs CNHL MiniStar 650mAh 14.8V 4S 150C LiPo Battery with XT30U Plug » |
| CNHL MiniStar 4S 650 mAh 70C | « CNHL MiniStar 650mAh 14.8V 4S 70C Lipo Battery with XT30U For CineWhoop » |
| CNHL Pizza 4S 600 mAh 120C | « CNHL Speedy Pizza Series 600mAh 14.8V 4S 120C Lipo Battery With XT30 F » |
| TheFPV 4S 850 mAh 120C | « 14.8V 850mAh 4S 120C Lipo Battery » |
| CNHL MiniStar 4S 450 mAh 150C | « 2 Packs CNHL MiniStar 450mAh 14.8V 4S 150C LiPo Battery with XT30U Plug » |
| CNHL MiniStar 4S 450 mAh 70C | « CNHL MiniStar 450mAh 14.8V 4S 70C Lipo Battery with XT30U » |
| Tattu 4S 450 mAh 75C | « Tattu 450mAh 4S 75C 14.8V Lipo Battery Pack with XT30 Plug » |
| Tattu 4S 450 mAh 75C long | « Tattu 4S 450mah 75C 14.8V Lipo Battery Pack with XT30 Plug- Long Size for H Frame » |
| BETAFPV 4S 750 mAh 95C | « BetaFPV 750mAh 4S 95C Lipo Battery (2PCS) » ; « This battery has a 4S(14.8V) high voltage and 95C high discharge rate » |
| Auline 2S 500 mAh 80C | « AuLine 500mAh 2S 7.4V 80C XT30 Lipo Battery (2 Pack) » |

### LiHV (59)
| Batterie | Texte de la page |
|---|---|
| Tattu 4S HV 650 mAh 95C long | « Tattu 650mAh 4S 95C 15.2V(HV) Long Lipo Battery / XT30 Plug / FPV Classic » |
| Tattu R-Line HV 4S 750 mAh 95C | « Tattu 750mAh 4S 95C 15.2V R-Line HV Lipo Battery Pack with XT30 Plug » |
| Tattu 4S HV 850 mAh 95C long | « Tattu 850mAh 4S 95C 15.2V HV Lipo Battery Long Pack with XT30 Plug » |
| Tattu 6S HV 850 mAh 95C long | « Tattu 850mAh 6S 95C 22.8V HV Lipo Battery Long Pack with XT30 Plug » |
| GEPRC 4S LiHV 720 mAh 100C | « Battery type: LiHV » ; « Rated voltage: 15.2V » |
| GEPRC 6S LiHV 1100 mAh 60C | « GEPRC 1100mAh 60C/110C 4.35V LiHV Battery 4S/6S » |
| GEPRC 6S LiHV 1550 mAh 60C | « Type: Li-HV » ; « Nominal Voltage: 22.8V » |
| Flywoo Explorer 4S HV 900 mAh 80C | « Explorer 900mAh HV 15.2V 80C 4S1P Lipo Battery Pack - XT30 » |
| GNB 4S LiHV 850 mAh 120C | « GNB 850mAh 15.2V 4S 120C XT30 LiHV Battery [DG] » |
| GNB 6S LiHV 1300 mAh 120C | « GNB 1300mAh 22.8V 6S 120C XT60 LiHV Battery [DG] » |
| GNB 6S LiHV 1500 mAh 120C | « GNB 1500mAh 22.8V 6S 120C XT60 LiHV Battery [DG] » |
| GNB 4S LiHV 650 mAh 120C | « Die Gaoneng GNB LiHV 4S 15.2V 650mAh 120C XT30 HV Lipo Battery ist eine leistungsstarke Batterie, die speziell für den Einsatz in FPV-Drohnen entwickelt wurde. » |
| Tattu 1S 450 mAh 75C | « Tattu 450mAh 1S 75C 3.8V High Voltage Lipo Battery Pack with BT 2.0 Plug (5pcs) » |
| Tattu 1S 550 mAh 75C | « Tattu 1S 550mAh 75C 3.8V HV Lipo Battery Pack with BT 2.0 Plug (5pcs) » |
| Tattu R-Line 2S HV 550 mAh 95C | « Tattu 550mAh 2S 7.6V HV Lipo Battery Long Pack with XT30 Plug » |
| Tattu 2S HV 300 mAh 75C | « Tattu 300mAh 7.6V 75C 2S1P Lipo Battery Pack with JST-PHR Plug » |
| Tattu 1S PH2.0 270 mAh 75C | « Tattu 270mAh 3.8V 75C 1S1P HV 5x LipoBattery Pack with JST-PHR 2.0 Plu » |
| Tattu 1S BT2.0 270 mAh 95C | « 5pc Tattu 270mAh 1S 95C 3.8V HV Lipo Battery with BT2.0 Plug » |
| Dogcom 1S 300 mAh 75C | « 1 x DOGCOM 300mAh 1S 4.35V HV 75C LiPo Battery - BT2.0 » |
| Dogcom 1S 320 mAh 75C | « 1x DOGCOM 320mAh 1S PH2.0 HV 3.8V FPV lipo battery » |
| CNHL Pizza 1S 350 mAh 75C | « CNHL Pizza Series 350mAh 3.8V 1S 75C Lipo Battery with BT2.0 (5pcs) » ; « Maximum charge voltage for this 1S LiHV cell: 4.35 V. » |
| CNHL MiniStar 1S 450 mAh 70C | « 4x CNHL MiniStar HV 450mAh 3.8V 1s 70C Lipo Battery » |
| CNHL MiniStar HV 2S 450 mAh 70C | « 3x CNHL MiniStar HV 450mAh 7.6V 2S 70C Lipo Battery XT30 » |
| Auline 1S 500 mAh 80C | « AuLine 500mAh 1S 3.8V HV 80C PH2.0 Lipo Battery (Pack of 4) » |
| Auline 2S HV 450 mAh 80C | « AuLine 450mAh 2S 7.6V HV 80C XT30 Lipo Battery (2 pack) » |
| BETAFPV LAVA 1S 550 mAh 75C | « Battery Type : LiHV » ; « Voltage : 3.8V » |
| BETAFPV BT2.0 1S 300 mAh 30C | « Voltage: 4.35V » |
| BETAFPV BT2.0 1S 550 mAh 40C | « Voltage: 4.35V » |
| BETAFPV LAVA 2S LiHV 450 mAh 75C | « Voltage: 7.6V 2S LiHV (charge it to 4.35V per cell or prepare for disappointment) » |
| BETAFPV LAVA II 2S LiHV 580 mAh 95C | « Voltage: 7.6V LiHV (Charge to 4.35V/cell or you're doing it wrong). » |
| Sub250 1S 380 mAh 90C | « Sub250 1S 380mAh 3.8V LiHV High-voltage lithium battery is specially designed for Indoor Micro FPV drones. » |
| TheFPV 1S 300 mAh 30C | « TheFPV 300mAh 1S HV 4.35V Micro Battery » |
| TheFPV 1S 450 mAh 80C | « TheFPV 450mAh 1S HV 4.35V Micro Battery » |
| TheFPV 2S HV PH2.0 350 mAh 70C | « TheFPV 350mAh 2S 70C HV 4.35V Micro Battery PH2.0 » |
| TheFPV 2S LiHV 380 mAh 90C | « TheFPV 380mAh 2S 90C HV 4.35V Micro Battery XT30 » |
| Flywoo Explorer 1S 450 mAh 80C | « Voltage: 3.8 V nominal (4.35 V max HV cell) » |
| Flywoo Explorer 1S V2 750 mAh 80C | « 4pcs Explorer 1S 750mAh HV V2 A30 Plug » ; « 1S1P / 4.35V / 1 Cell » |
| NewBeeDrone Nitro Nectar Gold 1S 300 mAh 40C | « 4 x Nitro Nectar Gold 300mAh 1S HV LiPo Batteries » ; « 3.8V » |
| Happymodel 1S 300 mAh 30C | « 300mAh 1S HV 30C Lipo Battery for Moblite6 and Mobula 6 » ; « Voltage:3.8v » |
| GNB A30 1S 660 mAh 90C | « Gaoneng GNB 1S 660MAH 90C 3.8V HV Li-Po Battery for Whoop Micro - A30 » |
| GNB A30 1S 720 mAh 100C | « Gaoneng GNB 1S 720MAH 100C 3.8V HV Li-Po Battery - A30 6Pcs. » |
| GNB HV 2S 380 mAh 90C | « Gaoneng GNB 380mah 2S 7.6V HV 90c LiPo Battery - XT30 » |
| GNB HV 2S 450 mAh 80C | « Gaoneng GNB 2S 450mah HV 80C XT30 Lipo Battery » ; « 7.6V » |
| Pyrodrone Hyperjuice 1S 300 mAh 60C | « Pyrodrone Hyperjuice 300mAh 3.8V 1S 60C HV - A30 Cabled » |
| CNHL MiniStar 4S LiHV 550 mAh 70C | « 3 Packs CNHL MiniStar HV 550mAh 15.2V 4S 70C Lipo Battery with XT30 » |
| GEPRC 4S LiHV 530 mAh 90C | « GEPRC 4S 530mAh 90/180C HV 3.8V/4.35V LiHV Battery » |
| GEPRC 4S LiHV 660 mAh 90C | « GEPRC 4S 660mAh 90/180C HV 3.8V/4.35V LiHV Battery » |
| GNB 4S LiHV 720 mAh 100C | « GNB 720mAh 15.2V 4S 100C XT30 LiHV Battery Long Type [DG] » |
| Tattu 2S HV 650 mAh 95C | « Tattu 650mAh 2S 95C 7.6V HV Lipo Battery Long Pack with XT30 Plug » |
| Tattu 2S HV 750 mAh 95C | « Tattu 750mAh 2S 95C 7.6V R-Line HV Lipo Battery Pack with XT30 Plug » |
| Tattu 4S HV 450 mAh 95C long | « Tattu 450mAh 4S 95C 15.2V HV Lipo Battery Pack with XT30 Plug - Long Size » |
| CNHL MiniStar 4S LiHV 450 mAh 70C | « CNHL LiHV MiniStar 450mAh 15.2V 4S 70C Lipo Battery, XT30U, Cheap 4s Lipo Battery » |
| BETAFPV LAVA 4S LiHV 550 mAh 75C | « Voltage: 15.2V » ; « Battery Type: LiHV » |
| BETAFPV LAVA BT3.0 2S LiHV 550 mAh 75C | « 7.6V (2S LiHV, topping out at a spicy 8.7V) » |
| CNHL MiniStar HV 2S 550 mAh 70C | « 3x CNHL MiniStar HV 550mAh 7.6V 2S 70C Lipo Battery XT30 » |
| Flywoo Explorer 2S HV 550 mAh 80C | « 2x Explorer 550mAh HV 2S 80C Lipo Battery for Micro Quad XT30 » ; « 2S1P / 8.7V » |
| CNHL Lightning 4S LiHV 750 mAh 120C | « This is a 4S LiHV battery with a maximum full-charge voltage of 17.4V (4.35V per cell). » |
| CNHL MiniStar 4S LiHV 550 mAh 150C | « Each battery is a 4S LiHV pack with a maximum charge voltage of 17.40V (4.35V per cell). » |
| BETAFPV LAVA II 2S LiHV 680 mAh 95C | « Voltage: 7.6V LiHV (Spicier than standard LiPo). » |

## Revue + QA (2026-12-26)
**Verdict : vert.** Aucun défaut bloquant ni important.

### Preuves, relues dans les copies de pages
- Chaque page est retrouvée par son lien canonique, puis lue sans menu, pied de page ni blocs communs au site.
- **59 `lihv` sur 59** et **128 `lipo` sur 128** justifiées. Tri automatique des tensions et des mentions de type, puis lecture des extraits des 59 `lihv` et des `lipo` douteuses (GEPRC, Dogcom, TheFPV, iFlight, BETAFPV, Auline, GNB, SMC, SLS, Tattu R-Line 2S).
- Les mentions « LiHV », 3,8 V et 4,35 V sur des pages `lipo` parlent d'un autre produit, d'un conseil général, ou disent que la batterie n'est pas une LiHV.
- Les 17 sans type qui ont une copie : page muette, contradictoire ou sans tension. Les 32 autres n'ont pas de copie.
- Seul `chimie` change dans `batterie.json` ; ordre et autres champs identiques. 22 LiHV n'ont pas « HV » dans leur nom et 2 noms en « HV » restent sans type : rien n'est déduit du nom.

### Avant / après, par un calcul séparé
184 packs typés ou non, 599 pièces : aucun niveau ni message ne change. Une lipo perd seulement la remarque LiHV ; les LiHV et les sans type la gardent.

### Tests
- Suite complète : 7 002 tests, 166 suites, verte. Types, lint sans cache, export Android et iOS : verts.
- Ajoutés : correction d'un type connu après export et import ; trois choix et « Rétablir » à 412 et à 320 police × 2 ; brouillon enregistré sans type.
- Contre-épreuves, toutes annulées, le test échoue bien : quatre choix pour un type connu ; aide toujours affichée ; trois choix pour un type absent ; ligne de choix de 40 ; remarque LiHV gardée pour une lipo ; LiHV notée lipo ; garde-fou du nom retiré ; type refusé à l'import ; brouillon vidé montré vide.
- L'ancien test du brouillon ne passait pas par le code qu'il annonçait. Il est renommé, et un nouveau test couvre ce cas.
- Captures à 320 police × 2, nuit : rien de coupé, aucune cible sous 48. Planches à 412, nuit et terrain : conformes.

### Mineur
- Les GEPRC 4S LiHV 1100 et Dogcom 1S 450 restent sans type à cause d'une page qui se contredit : à lever avec la fiche du fabricant.

### Non vérifié
- Essai sur appareil et lecteur d'écran réel (TalkBack) : seuls les libellés et les états sont testés.
- 320 police × 2 en thème terrain.
- Les pages en ligne d'aujourd'hui : aucun site contacté.
