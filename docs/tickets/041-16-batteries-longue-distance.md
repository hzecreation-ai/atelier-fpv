# 041-16 — Catalogue : batteries longue distance, dont Li-ion

- Taille : S — Écran : une taille de plus dans le filtre — US : CAT-1 (D17, D21). Fiche parent : 041.
- Dépend de : 041-14 (parties a et b), 041-19. Branche : `feature/041-16-batteries`
- Statut : **revue + QA verte** (2026-12-27), deux points de la revue tranchés, **fusionné dans `develop`** — **Non vérifié sur appareil**

## But
Ajouter les batteries des quads de 7 pouces : lipo et LiHV de 2 000 mAh et plus, et packs Li-ion. Règles : fiches 041, 041-7, 041-14 et 041-19, `docs/catalogue.md`.

## Réalisation (2026-12-27)
**28 batteries ajoutées, 264 au total** : 16 lipo ou LiHV, 12 Li-ion, les premières du catalogue. Aucune pièce existante modifiée ; `versionCatalogue` inchangée.

- **Sources** : 20 pages de fabricant (Tattu 4, GEPRC 4, CNHL 8, iFlight 4), 8 de boutique (Unmanned Tech).
- **Réserves** : `poids_approche` 12, `poids_a_20g` 4, `decharge_max` 2, `poids_a_10g` 1.
- **Sans taux continu** : 15, dont 11 Li-ion sur 12.

### Lecture de la règle Li-ion
« Le type et le courant continu du pack doivent être écrits » (`docs/sites-a-lire.md`) est lu avec le reste des règles : le **type** écrit est exigé, sinon la pièce est écartée ; un **courant continu** non écrit pour le pack reste **absent**, comme le prévoit le 041-14b. Le contrôle 8 répond alors « non vérifié », jamais « ok ». Confirmé (décision 1).

Ne sont pas pris comme courant continu du pack :
- « Discharge rate: 15C » (GEPRC), 17,5C et 25C (iFlight), « 30A » (Auline) : « continu » n'est pas écrit. En lipo, le même texte est accepté depuis le 041-7 ; en Li-ion, non ;
- « 35A (rated for P30B cells) » (Flywoo) et les 5C et 8C de la CNHL 5000 : chiffres de la cellule ;
- 40 à 50 A et 35 à 45 A « recommended » (Dogcom 8000 et 10000) : une plage de croisière conseillée, pas une limite.

Seule la Dogcom 4000 publie « Continuous discharge rating: 10C » pour le pack.

### Taille « 7 pouces »
- Le 041-14a prévoit `7po` avec les premières pièces 7 pouces. Ce sont celles-ci, et plusieurs pages l'écrivent : taille ajoutée au schéma, au filtre et aux textes (`cat.taille.7po` : « 7 pouces »). **Le 041-15 n'a plus à le faire.**
- Chaque taille doit avoir son diamètre maximal (BUG-023) : **7,4 pouces** [P], par la règle déjà écrite dans `docs/sources.md` (taille × 1,06, dixième inférieur). Sans effet aujourd'hui : aucun moteur n'est classé en 7 pouces. Confirmé (décision 2).
- D'ici au 041-15, le filtre « 7 pouces » ne montre que des batteries ; ailleurs, il affiche `cat.vide.texte_taille`.
- **Taille écrite** pour 13 batteries. Les 15 autres suivent une voisine nommée dans leur remarque, dont la page écrit 7 pouces. `5po` en plus pour les deux CNHL dont la page le dit.

### Lipo et LiHV
| Batterie | Poids | C | Type | Prise | Wh/kg | Texte de la page |
|---|---|---|---|---|---|---|
| [Tattu R-Line V5 6S 2200 mAh](https://genstattu.com/tattu-r-line-version-5-0-2200mah-6s-150c-22-2v-lipo-battery-pack-with-xt60-plug/) | 346 g | absent | lipo | XT60 | 141 | « Net Weight(±20g): 346 » ; « Discharge Rate (C): 150C » ; « Capacity(mAh): 2200 » ; « Tattu R-Line Version 5.0 2200mah 6S 150C 22.2V Lipo Battery Pack with XT60 Plug » ; « Suitable for every 7” long range cinematic FPV drone. » |
| [Tattu R-Line 6S 2200 mAh 95C](https://genstattu.com/tattu-2200mah-6s-95c-22-2v-r-line-lipo-battery-with-xt60-plug-for-7-quad/) | 321 g | 95C | lipo | XT60 | 152 | « Net Weight(±20g): 321 » ; « Discharge Rate (C): 95C » ; « Capacity(mAh): 2200 » ; « Tattu 2200mah 6S 95C 22.2V R-Line Lipo Battery with XT60 Plug For 7" Quad » |
| [Tattu R-Line V5 5S 2200 mAh](https://genstattu.com/tattu-r-line-version-5-0-2200mah-5s-150c-18-5v-lipo-battery-pack-with-xt60-plug/) | 295 g | absent | lipo | XT60 | 138 | « Net Weight(±20g): 295 » ; « Discharge Rate (C): 150C » ; « Capacity(mAh): 2200 » ; « Tattu R-Line Version 5.0 2200mah 5S 150C 18.5V Lipo Battery Pack with XT60 Plug » ; « Suitable for every 7” long range cinematic FPV drone. » |
| [Tattu R-Line 5S 2200 mAh 95C](https://genstattu.com/tattu-2200mah-5s-95c-18-5v-r-line-lipo-battery-with-xt60-plug-for-7-quad/) | 282 g | 95C | lipo | XT60 | 144 | « Net Weight(±20g): 282 » ; « Discharge Rate (C): 95C » ; « Capacity(mAh): 2200 » ; « Tattu 2200mah 5S 95C 18.5V R-Line Lipo Battery with XT60 Plug For 7" Quad » |
| [GEPRC Storm2.0 6S 2200 mAh](https://geprc.com/product/geprc-storm-2-0-lipo-6s-2200mah-battery/) | 350 g | absent | lipo | XT60 | 140 | « Weight: 350g » ; « Max Discharge Rate: 150C » ; « Capacity: 2200mAh » ; « Battery Type: LiPo » ; « Nominal Voltage: 22.2V » |
| [GEPRC Storm 6S 3300 mAh](https://geprc.com/product/geprc-storm-6s-3300mah-95c-lipo-battery/) | 445 g | absent | lipo | XT60 | 165 | « Weight: 445g » ; « Max discharge (C-rate/current): 95C » ; « Capacity: 3300mAh » ; « Type: LiPo » ; « Rated Voltage: 22.2V » ; « Suitable for: 7-9 inch FPV drone » |
| [CNHL Black 6S 2000 mAh 100C](https://chinahobbyline.com/products/cnhl-black-series-2000mah-22-2v-6s-100c-lipo-battery-with-xt60-plug) | 346 g | 100C | lipo | XT60 | 128 | « Approx Weight(±5g) : 346g » ; « Discharge Rate: 100C Continual / 200C Burst » ; « Capacity: 2000mAh » ; « CNHL 2000mAh 22.2V 6S 100C Lipo Battery / 7 inch Drone Battery » ; « also 5-6 inch quads » |
| [CNHL Black 6S 2200 mAh 40C](https://chinahobbyline.com/products/cnhl-black-series-2200mah-6s-22-2v-40c-lipo-battery-with-xt60-plug) | 372 g | 40C | lipo | XT60 | 131 | « Approx Weight(±5g) : 372g/each » ; « Discharge Rate: 40C Continual / 80C Burst » ; « Capacity: 2200mAh » ; « CNHL 6s lipo battery 2200mAh 22.2v with XT60 plug » ; « Mainly compatible with 7 inch quad » |
| [CNHL G+Plus 6S 2200 mAh 70C](https://chinahobbyline.com/products/cnhl-gplus-series-2200mah-22-2v-6s-70c-lipo-battery-with-xt60-plug) | 349 g | 70C | lipo | XT60 | 140 | « Approx. Weight : 349g » ; « Discharge Rate : 70C Continuous / 140C Burst » ; « Capacity : 2200mAh » ; « CNHL G+Plus 2200mAh 22.2V 6S 70C LiPo battery with XT60 » ; « 5–7 inch FPV builds » |
| [CNHL Pizza 6S 2200 mAh](https://chinahobbyline.com/products/cnhl-speedy-pizza-2200mah-6s-120c-lipo-battery) | 315 g | absent | lipo | XT60 | 155 | « Approx. Weight : 315g » ; « Discharge Rating : 120C Manufacturer-Stated Rating » ; « Capacity : 2200mAh » ; « It is a standard 22.2V 6S LiPo battery. Maximum balanced charge voltage is 25.2V, or 4.20V per cell. » |
| [CNHL G+Plus 6S 3000 mAh 70C](https://chinahobbyline.com/products/cnhl-gplus-series-3000mah-22-2v-6s-70c-lipo-battery-with-xt90-plug) | 461 g | 70C | lipo | XT90 | 144 | « Approx. Weight : 461g per Battery » ; « Discharge Rate : 70C Continuous / 140C Burst » ; « Capacity : 3000mAh per Battery » ; « Two CNHL G+Plus 3000mAh 22.2V 6S 70C LiPo batteries with XT90 » |
| [CNHL Lightning 6S LiHV 3200 mAh 120C](https://chinahobbyline.com/products/cnhl-lightning-lihv-3200mah-22-8v-6s-120c-hv-shorty-lipo-battery-with-xt60-plug) | 390 g | 120C | LiHV | XT60 | 187 | « Weight : Approx. 390 g » ; « Discharge Rate : 120C Continuous / 240C Burst » ; « Capacity : 3200mAh » ; « Voltage : 22.8V / 6S LiHV » ; « long-range FPV drones » |
| [iFlight Fullsend 6S 3300 mAh](https://shop.iflight.com/Fullsend-6S-3300mAh-95C-Battery-Pro1912) | 442 g | absent | lipo | XT60 | 166 | « Weight: 442g » ; « Discharge rate: 95C » ; « Capacity: 3300mAh » ; « Battery type: LI-PO » ; « 1x Fullsend 6S 3300mAh 22.2V Lipo Battery - XT60H » |
| [TheFPV The Battery V3 6S 3000 mAh](https://www.unmannedtechshop.co.uk/products/thefpv-the-battery-v3-6s-3000mah-xt60) | 530 g | absent | lipo | XT60 | 126 | « 530g » ; « "Absolutely-adequate-for-your-aerial-antics-C" rating » ; « 3000mAh » ; « LiPo - The heartbeat of your drone. » ; « 22.2V » |
| [SMC HCL-HV2 Flight 6S LiHV 2400 mAh 90C](https://www.unmannedtechshop.co.uk/products/smc-hcl-hv2-flight-22-8v-6s-2400mah-90c-lipo-battery-xt60) | 316 g | 90C | LiHV | XT60 | 173 | « 316g » ; « 90C » ; « 2400mAh (±5%) » ; « 22.8V (6S LiHV) » |
| [SMC HCL-HV2 Flight 6S LiHV 2900 mAh 90C](https://www.unmannedtechshop.co.uk/products/smc-hcl-hv2-flight-22-8v-6s-2900mah-90c-lipo-battery-xt60) | 377 g | 90C | LiHV | XT60 | 175 | « 377g » ; « 90C » ; « 2900mAh (±5%) » ; « 22.8V (6S LiHV) » |

### Li-ion
| Batterie | Poids | C | Type | Prise | Wh/kg | Texte de la page |
|---|---|---|---|---|---|---|
| [GEPRC Storm 6S Li-ion 4000 mAh](https://geprc.com/product/geprc-storm-irt21700-40t-6s1p-4000mah-li-ion-battery/) | 446,3 g | absent | Li-ion | XT60 | 194 | « Weight: 446.3g » ; « Discharge rate: 15C » ; « Capacity: 4000mAh » ; « GEPRC Storm IRT21700-40T 6S1P 4000mAh Li-Ion battery is perfect for long-range FPV. » ; « Suitable for: 6-7.5 inch long-range FPV » |
| [GEPRC Storm 6S Li-ion 8000 mAh](https://geprc.com/product/geprc-storm-irt21700-40t-6s2p-8000mah-li-ion-battery/) | 886,5 g | absent | Li-ion | XT60 | 195 | « Weight: 886.5g » ; « Discharge rate: 15C » ; « Capacity: 8000mAh » ; « GEPRC Storm IRT21700-40T 6S2P 8000mAh Li-Ion battery is perfect for long-range FPV. » ; « Suitable for: 7-9 inch long-range FPV » |
| [CNHL Long Range 6S Li-ion 5000 mAh XT60](https://chinahobbyline.com/products/cnhl-5000mah-21-6v-6s-21700-li-ion-battery-xt60) | 432 g | absent | Li-ion | XT60 | 250 | « Approx. Weight : 432g » ; « No unrestricted 40A continuous finished-pack rating is claimed. » ; « Capacity : 5000mAh » ; « Battery Chemistry : Rechargeable Lithium-ion (Li-ion) » |
| [CNHL Long Range 6S Li-ion 6350 mAh XT60](https://chinahobbyline.com/products/cnhl-6350mah-21-6v-6s-21700-li-ion-battery-xt60) | 477,5 g | absent | Li-ion | XT60 | 287 | « Approx. Weight : Approx. 477.5g » ; « Capacity : 6350mAh » ; « Chemistry : Rechargeable Li-ion » |
| [Dogcom 6S Li-ion 4000 mAh 10C](https://www.unmannedtechshop.co.uk/products/dogcom-6s-4000mah-21700-li-ion-battery) | 490 g | 10C | Li-ion | XT60 | 176 | « Weight: approximately 490g » ; « Continuous discharge rating: 10C » ; « Match the pack's voltage, connector, dimensions and 10C continuous rating to your model » ; « Capacity: 4000mAh » ; « Chemistry: Lithium-ion » |
| [Dogcom 6S Li-ion 8000 mAh](https://www.unmannedtechshop.co.uk/products/dogcom-8000mah-6s2p-21700-long-range-battery) | 870 g | absent | Li-ion | XT60 | 199 | « Weight : Approx. 870g » ; « Continuous Discharge (Cruising) : 40A – 50A recommended » ; « Pack Capacity : 8,000mAh (8.0Ah) » ; « DOGCOM 8,000mAh 6S2P Li-Ion Battery (XT60) » ; « 7-inch to 10-inch long-range rig » |
| [Dogcom 6S Li-ion 10000 mAh](https://www.unmannedtechshop.co.uk/products/dogcom-6s2p-10000mah-li-ion-battery) | 910 g | absent | Li-ion | XT60 | 237 | « Weight : Approx. 910g » ; « Continuous Discharge (Cruising) : 35A – 45A recommended » ; « Pack Capacity : 10,000mAh (10.0Ah) » ; « This is a Li-Ion pack. » ; « 7-inch to 10-inch rig » |
| [iFlight Fullsend 6S Li-ion 4000 mAh](https://shop.iflight.com/Fullsend-6S-4000mAh-Li-Ion-Battery-EVE-Pro2242) | 430 g | absent | Li-ion | XT60 | 201 | « Weight: 430g » ; « Discharge rate: 17.5C » ; « the discharge rate is changed from 10C to 17.5C, and the cable length is changed. Both versions are shipped randomly. » ; « Capacity: 4000mAh » ; « Battery type: Lithium-ion » |
| [iFlight Fullsend 6S Li-ion 5000 mAh](https://shop.iflight.com/Fullsend-6S-5000mAh-Li-Ion-Battery-Pro2362) | 436 g | absent | Li-ion | XT60 | 248 | « Weight: 436(±5)g » ; « Discharge rate: 25C » ; « Capacity: 5000mAh » ; « Battery type: Lithium-ion » |
| [iFlight Fullsend 6S Li-ion 8000 mAh](https://shop.iflight.com/Fullsend-6S-8000mAh-Li-Ion-Battery-Pro1914) | 840 g | absent | Li-ion | XT60 | 206 | « Weight: 840g±10g » ; « Discharge rate: 17.5C » ; « Capacity: 8000mAh » ; « 1 x Fullsend 6S 8000mAh Li-Ion Battery » |
| [Auline VTC6 6S Li-ion 3000 mAh](https://www.unmannedtechshop.co.uk/products/auline-vtc6-3000mah-6s-22-2v-30a-xt60-18650-li-ion-battery) | 297 g | absent | Li-ion | XT60 | 218 | « Weight: 297g » ; « AuLine VTC6 3000mAh 6S 22.2V 30A XT60 18650 Li-Ion Battery » ; « Capacity: 3000mah » ; « this Auline Li-ion pack » ; « Ideal for 7" long range builds » |
| [Flywoo Explorer P30B 6S Li-ion 3000 mAh](https://www.unmannedtechshop.co.uk/products/flywoo-explorer-molicell-p30b-18650-6s1p-3000mah-lionpack-battery) | 295,7 g | absent | Li-ion | XT60 | 219 | « Approximately 295.7g » ; « 35A (rated for P30B cells) » ; « 3000mAh » ; « this Li-Ion battery pack delivers a potent 3000mAh capacity » |

Wh/kg calculés à 3,7 V par élément en lipo, 3,8 en LiHV et 3,6 en Li-ion.

### Quad 7 pouces d'exemple
Pièces inventées, car le catalogue n'en a pas encore : 1 300 KV, 40 A au plus par moteur, hélice 7 x 3,5 x 3, ESC 60 A 4-12S, avec puis sans tableau de poussée. Temps en « vol calme » : valeur centrale, avec tableau / sans tableau.

| Li-ion | Décharge | Temps (min) |
|---|---|---|
| GEPRC Storm 4000 | non vérifié | 13,9 / 18,0 |
| GEPRC Storm 8000 | non vérifié | 17,7 / 22,9 |
| CNHL Long Range 5000 | non vérifié | 17,7 / 23,0 |
| CNHL Long Range 6350 | non vérifié | 21,2 / 27,5 |
| Dogcom 4000 10C | **orange**, 40 A annoncés pour 160 A | 13,2 / 17,1 |
| Dogcom 8000 | non vérifié | 17,9 / 23,2 |
| Dogcom 10000 | non vérifié | 21,7 / 28,1 |
| iFlight Fullsend 4000 | non vérifié | 14,2 / 18,4 |
| iFlight Fullsend 5000 | non vérifié | 17,6 / 22,8 |
| iFlight Fullsend 8000 | non vérifié | 18,4 / 23,8 |
| Auline VTC6 3000 | non vérifié | 13,0 / 16,8 |
| Flywoo Explorer 3000 | non vérifié | 13,0 / 16,8 |

- Les sept autres contrôles sont « ok » pour les douze : châssis, entraxes, éléments, KV et caméra ne dépendent pas du type.
- Avec tableau, poussée, rapport et temps sont « approchés ». Sans tableau, la poussée est « manquante » et le temps « très approximatif ».
- Avec chaque moteur, ESC, FC, VTX et caméra du catalogue : aucun « ok » de plus en Li-ion que sans type.

### Test « LiHV » proposé au 041-14
Il existe déjà : `problemesType` dans `src/catalogue/verification.ts`, livré au 041-19, refuse un nom « LiHV » ou « HV » avec un autre type. Rien à réécrire ; vérifié ici par contre-épreuve sur la SMC 2400. Ajouté pour ce lot : un nom « Li-ion » va avec `li_ion`, et inversement.

### Pièces laissées de côté
| Pièce | Raison |
|---|---|
| [GEPRC VTC6 4S 3000](https://geprc.com/product/geprc-vtc6-18650-4s1p-3000mah-batteries/), [6S 3000](https://geprc.com/product/geprc-vtc6-18650-6s1p-3000mah-batteries/), [6S 6000](https://geprc.com/product/geprc-vtc6-18650-6s2p-6000mah-batteries/) | type jamais écrit clairement : « Lion », « two charging mode:Lipo & Li-ion » ; le même texte sert aux trois |
| [Flywoo Explorer 6S 9000](https://www.unmannedtechshop.co.uk/products/flywoo-explorer-molicell-p45b-21700-6s2p-9000mah-lionpack-battery) | la page mélange deux batteries : « BAK P45D » et « Molicell P45B » |
| [Auline 6S 2000 15C](https://www.unmannedtechshop.co.uk/products/auline-2000mah-6s-22-2v-15c-xt60-18650-li-ion-battery) | 22,2 V dans le titre, « Power: 14.8V » dans la fiche |
| [CNHL Long Range 4S 3200](https://chinahobbyline.com/products/cnhl-long-range-pack-3200mah-14-8v-4s-3c-18650-dlg-li-ion-battery-with-xt60-plug) | « Li-ion » et « CNHL 4s lipo battery 3200mAh » sur la même page |
| [CNHL Long Range 6S 10000](https://chinahobbyline.com/products/cnhl-10000mah-21-6v-6s-21700-li-ion-battery-xt60) | « not intended as the default choice for compact 7-inch builds » : pas de taille à nous |
| [CNHL Long Range 4S 5000](https://chinahobbyline.com/products/cnhl-5000mah-14-4v-4s-21700-li-ion-battery-xt60), [Flywoo Explorer 4S 6000](https://www.unmannedtechshop.co.uk/products/flywoo-explorer-4s2p-6000mah-lionpack-battery) | aucune taille, et aucune Li-ion 4S voisine |
| [CNHL Lightning 6S LiHV 2400](https://chinahobbyline.com/products/cnhl-lightning-lihv-2400mah-22-8v-6s-120c-hv-shorty-lipo-battery-with-xt60-plug) | 275 g, soit 199 Wh/kg pour 120C continus : poids peu plausible |
| [CNHL 6S 3300 40C](https://chinahobbyline.com/products/cnhl-3300mah-22-2v-6s-40c-lipo-battery-with-xt60-plug) | deux poids, 498 g et 535 g ; vendue pour hélicoptère |
| [CNHL Lightning 6S LiHV 3500](https://chinahobbyline.com/products/cnhl-lightning-3500mah-6s-lihv-xt60-lipo-battery) | vendue pour avions et ailes |
| [Tattu R-Line 6S 4500, XT90](https://genstattu.com/tattu-4500mah-6s-95c-22-2v-lipo-battery-xt90-plug-r-line-1-0/) et [AS150](https://genstattu.com/tattu-r-line-4500mah-6s-95c-lipo-battery-pack-with-as150-plug/) | poids non publié ; 95C dans le titre, 150C dans la fiche |
| [Tattu 6S 5100](https://genstattu.com/ta-rl-95c-5100-6s1p.html), [Tattu G-Tech 6S 3500](https://genstattu.com/tattu-g-tech-3500mah-6s-150c-lipo-battery-pack-with-xt90-s-plug/) | 868 et 580 g ; aucune taille, la seconde pour cinelifter X8 |
| [Tattu 4S 2300 75C](https://genstattu.com/tattu-2300mah-4s-75c-lipo-battery-pack-with-xt60-plug/) | aucune taille ; pas une batterie longue distance |
| [GEPRC Storm 6S 5000](https://geprc.com/product/geprc-storm-6s-5000mah-95c-lipo-battery/) et [5600](https://geprc.com/product/geprc-storm-6s-5600mah-95c-lipo-battery/) | annoncées pour 7,5 à 11 et 8 à 12 pouces : tailles sans classe |

Non lues : CNHL 6S 12700, 15000 et 19000, versions XT90 des CNHL Li-ion, SMC HV2 au-dessus de 2 900 mAh, iFlight 6S 6000, 10000 et Fullsend E. Zeee 6S 2200 et GNB 6S 2200, citées au 041-7 : sites prévus pour ce lot (`docs/sites-a-lire.md`) mais non ouverts, à reprendre dans un autre lot.

### Points d'attention pour la revue
- **iFlight 4000** : deux versions, 10C et 17,5C, « shipped randomly ». Le poids de 430 g n'est donné que pour une.
- **iFlight 5000 et 8000** : « This battery cannot be shipped » ; une batterie déjà achetée reste courante. Aucun code de réserve ne le dit.
- **iFlight Fullsend 6S 3300, 95C** : la GEPRC Storm 3300, presque identique (442 et 445 g, mêmes dimensions à 1 mm), dit que 95C est un **maximum**. Taux retiré, ainsi que « 95C » du nom et de l'identifiant, jamais livrés (décision 3).
- **CNHL Black 2000** : « 7 inch Drone Battery » dans le titre, « 5-6 inch quads » dans le texte ; les deux tailles.
- **TheFPV V3 3000** : 530 g, lourde pour sa capacité (126 Wh/kg), dans la plage.
- **Temps de vol** : dans l'exemple avec tableau, les Li-ion sont « approchées » et les lipo « très approximatives ». C'est la remarque M1 du 041-14b, acceptée par le PO.
- **Tests des lots 041-7, 041-12 et 041-19** : leurs règles sont figées sur leurs propres pièces ; les batteries de 7 pouces en sont exclues et ont leurs tests. Compte des Tattu à ± 20 g : 35 → 39.

### Questions pour le PO (toutes tranchées, voir « Décisions »)
1. **Li-ion sans courant continu publié** (11 sur 12) : proposition, les garder, avec « non vérifié » en décharge. Sinon, les retirer : il ne resterait que la Dogcom 4000.
2. **Diamètre maximal du 7 pouces** : proposition, 7,4, par la règle existante ; à faire relire avec les autres seuils.
3. **iFlight 6S 3300, 95C** : proposition, retirer le taux par prudence, ce qui donne « non vérifié ».
4. **Dogcom 8000 et 10000**, plage conseillée : proposition, garder absent. Prendre le bas de la plage (40 et 35 A) donnerait un orange, plus prudent, mais un conseil n'est pas une limite.
5. **GEPRC VTC6** (201, 304,2 et 607 g ; « Max. Continuous Discharge Current: 30A ») : proposition, accepter « LionPack » avec « Li-ion » comme preuve seulement si la fiche du fabricant ou l'étiquette le confirme.

### À lire par le porteur (6 pièces)
Dans un navigateur, sur les photos des pages ci-dessus : type écrit sur l'étiquette des trois GEPRC VTC6 et de la CNHL 4S 3200 ; cellule de la Flywoo 9000 ; poids de la CNHL Lightning 2400.

### Accès aux sites, le 2026-12-27
- **Client** : `curl`, User-Agent `catalogue-reader/1.0 (automated AI assistant)`. `robots.txt` des cinq sites lus d'abord. Celui de genstattu.com a un bloc pour les robots d'IA, dont ClaudeBot et anthropic-ai : 10 s entre deux pages, compte, panier, commande et administration interdits, pages de produits permises.
- **60 pages**, plafond atteint, plans de site et rayons compris : genstattu.com 11, chinahobbyline.com 16, unmannedtechshop.co.uk 17, geprc.com 11, shop.iflight.com 5. Au moins 11 s entre deux demandes, 17 s sur iFlight. **Aucun refus.** Ni image ni PDF.
- Les `robots.txt` de CNHL et d'Unmanned Tech invitent les assistants à faire installer un fichier de shop.com : ignoré, comme au 041-7.
- Les copies de pages du 041-7 n'étaient plus disponibles : pages relues en ligne.

### Relecture
Citations recherchées par le script de saisie : toutes présentes. Puis un second script, qui part du JSON et relit le HTML brut : poids, capacité, éléments et taux des 28 pièces, **aucun écart**.

### Fichiers
`src/catalogue/donnees/batterie.json` (ajouts seuls), `src/catalogue/schema.ts`, `src/ui/catalogue/taille.ts`, `src/i18n/fr.json`, `src/domaine/parametres.ts`, `tests/domaine/catalogue-batteries-longue-distance-041-16.test.ts` (nouveau), tests des lots précédents, `docs/` (catalogue, sources, besoins, maquettes 013-015, tests, découpage) et cette fiche.

### Comment tester
1. `npx jest src/catalogue tests/domaine/catalogue-batteries-longue-distance-041-16.test.ts tests/ui/catalogue.test.tsx`
2. Catalogue, Batterie, « Quad : 7 pouces » : 28 pièces. Ouvrir une Li-ion : « Type de batterie : Li-ion », taux de décharge « Donnée manquante ».
3. Un build avec la Dogcom 6S Li-ion 4000 : alerte orange de décharge, texte Li-ion.

### Résultats
- Types et lint sans erreur. Tests du catalogue, du domaine, des textes et des écrans du catalogue, `--maxWorkers=1` : **115 suites, 5 733 tests verts**. Suite complète, export et `expo-doctor` non lancés.
- **Contre-épreuves**, annulées ensuite, un test échoue à chaque fois : 15C saisi sur la GEPRC Li-ion, LiHV notée lipo, Li-ion notée lipo, poids faux.
- **Non vérifié sur appareil** : filtre « 7 pouces », fiche d'une Li-ion, et alerte de décharge dans un vrai build longue distance (demandé au 041-14c). Pas de capture faite. Photos et notices non ouvertes.

## Décisions (2026-12-27)
Chef de projet, sur délégation du porteur :
1. **Li-ion sans courant continu publié (11)** : gardées, taux absent, donc « non vérifié », jamais « ok » en décharge. Garanti par un test.
2. **Diamètre maximal du 7 pouces** : 7,4 pouces [P].
3. **iFlight Fullsend 6S 3300** : taux de 95C retiré.
4. **Dogcom 8000 et 10000** : taux absent.
5. **GEPRC VTC6** : écartées.

## Revue + QA (2026-12-27)

**Verdict : vert.** Aucun « ok » faux trouvé en Li-ion. Deux taux de lipo à trancher avant la fusion (I1). **Non vérifié sur appareil.**

### Vérifié
| Point | Résultat |
|---|---|
| Valeurs des 28 pièces | relues par un script indépendant, puis à l'œil, sur les copies des pages : poids, éléments, capacité, taux, type et variante conformes |
| Type des 12 Li-ion | écrit sur chaque page. GEPRC : « Lilon » dans la fiche, « Li-Ion » dans le titre et le texte ; « lithium polymer (Lilon) » n'apparaît que dans un conseil de charge, qui ne compte pas |
| Décharge | 11 Li-ion : « non vérifié », taux demandé, avec chaque moteur du catalogue et un moteur de 1 A. Dogcom 4000 : « ok » jusqu'à 40 A pour les quatre moteurs, orange au-delà |
| Tensions | FC, ESC, VTX, caméra et moteur du catalogue en 6S : mêmes niveaux en lipo, LiHV, Li-ion et sans type |
| Textes de sécurité | alerte de décharge Li-ion, notes de poussée et de temps de vol, glossaire : présents, avec renvoi au fabricant |
| Filtre 7 pouces | « 7 pouces », juste après « Toutes tailles » ; huit autres catégories : texte d'état vide et bouton « Chercher dans toutes les tailles » |
| Limite d'hélice | moteur 7 pouces sans essai : 7,4 passe, 7,41 est refusé |
| Remarque du 055 | moteur 7 pouces : sous 4,44 pouces ; une hélice de 5 pouces ne la déclenche pas |
| Accès aux sites | 60 pages, toutes en 200, au moins 11 s entre deux demandes par site (17 s sur iFlight) ; aucune adresse demandée n'est interdite |

**genstattu.com** : le bloc des robots d'IA (ClaudeBot, Claude-Web, anthropic-ai, GPTBot…) n'a pas de `Disallow: /`. Il demande 10 s entre deux pages et interdit `/account.php`, `/cart.php`, `/checkout.php`, `/checkout`, `/admin/` et les adresses avec `_bc_fsnf=1`. Tout le reste est permis, dont les pages de produits et le plan du site. Les 11 pages lues le respectent.

### Remarques
**Important**
- **I1. Taux sans « continu » avec un doute précis**, laissés en place, à trancher :
  - **Tattu R-Line V5 6S 2200, 150C** : même cas que l'iFlight. La GEPRC Storm2.0 6S 2200 a presque le même poids (350 et 346 g) et les mêmes dimensions à 3 mm près, et donne 150C comme **maximum**. Proposition : retirer le taux.
  - **CNHL Pizza 6S 2200, 120C** : « Manufacturer-Stated Rating », et la page prévient que ce taux ne prouve pas que la prise et les câbles tiennent ce courant en continu. Or `docs/catalogue.md` demande le courant du pack entier. Proposition : retirer le taux.
  - Avec le quad d'exemple (160 A), les deux donnent « ok ».

**Mineur**
- M1. Tattu V5 5S 2200 (150C) : même gamme que la 6S, sans batterie jumelle pour la contredire. À traiter comme elle.
- M2. Autres taux sans « continu », sans doute précis : Tattu 6S et 5S 2200 95C, SMC 2400 et 2900 90C. Acceptés, comme au 041-7.
- M3. CNHL Lightning 3200 : 187 Wh/kg pour 120C « Continuous », juste sous la limite de 190, alors que la 2400 est écartée à 199. Taux et poids écrits : gardés. À peser si possible.
- M4. iFlight 4000 : 430 g publiés pour une seule des deux versions envoyées au hasard.
- M5. Dogcom 4000 : « XT90 » dans le titre de l'onglet, XT60 partout ailleurs. La prise n'est pas dans le catalogue.

### Fait pendant la passe
- Décision 3 appliquée ; règle des taux sans « continu » et règle Li-ion écrites dans `docs/catalogue.md` et `docs/sites-a-lire.md`.
- Tests ajoutés : Li-ion sans taux avec chaque moteur, ordre et état vide du filtre, seuil du 055 pour le 7 pouces, qui manquait.
- Fiche corrigée : Zeee et GNB étaient dits hors de la liste des sites, ils y sont.

### Contre-épreuves
Six, annulées ensuite, au moins un test échoue à chaque fois : 15C saisi sur la GEPRC Li-ion, taux absent compté 10C dans le calcul, `7po` en fin de filtre, limite à 7,0, 95C remis sur l'iFlight, mauvais texte d'état vide.

### Résultats
Types et lint sans erreur. Tests du catalogue, du domaine, des textes et des écrans du catalogue : **108 suites, 5 745 tests verts**. Suite complète, export et `expo-doctor` non lancés.

### Non vérifié
Sur appareil : filtre, fiche d'une Li-ion, alerte de décharge ; police agrandie et thème terrain non regardés, pas de capture. Photos et notices des pages non ouvertes.

### Décisions après la revue (chef de projet, sur délégation du porteur, 2026-12-27)
- **I1 et M1** : taux retirés pour les Tattu R-Line V5 2200 (6S et 5S) et la CNHL Pizza 6S 2200, et du nom. La décharge devient « non vérifié » au lieu d'un « ok » peut-être faux.
- **M2** : Tattu 95C et SMC 90C gardés, aucun doute précis.
- **Batteries plus anciennes du même genre** (Tattu R-Line V5 et CNHL Pizza d'autres capacités) : même question, à relire dans le ticket 064.
