# 041-7 — Catalogue élargi : batteries 4S et 6S

- Taille : M — Écran : non — US : CAT-1 (D17). Fiche parent : 041.
- Dépend de : 043. Branche : `feature/041-7-batteries`
- Statut : **terminé** (2026-12-25), revue + QA verte ; deux CNHL (MiniStar 4S 850 150C XT30, Lightning 4S LiHV 750) à reclasser au 041-12

## But
Ajouter les batteries 4S et 6S courantes pour les quads de 5 et 3,5 pouces, avec poids, capacité et taux de décharge **continu**. Règles et critères : fiche 041.

## Réalisation (2026-12-25)
**109 batteries ajoutées, 174 au total** (65 avant). La fiche 041 en prévoyait environ 60 ; les pages lues en donnaient davantage, et le porteur veut le catalogue le plus complet possible (D17). Aucune pièce existante modifiée, `versionCatalogue` inchangé.

- **Éléments** : 52 en 4S, 57 en 6S. **Tailles** : 82 en 5 pouces, 43 en 3,5 pouces, dont 16 dans les deux.
- **Sources** : 69 pages de fabricant, 40 de boutique.
- **Réserves** : `poids_approche` 50, `poids_a_20g` 17, `poids_a_15g` 3, `decharge_max` 19.
- **Sans taux de décharge** : 24, soit 19 GEPRC (maximum seulement), 1 SMC et 4 TheFPV V3.

### Choix de saisie
- **Taux continu** : la pointe (« burst », « max ») n'est jamais saisie. Certaines pages écrivent « Discharge Rate » ou seulement « 120C » sans dire « continu » ni « maximum » : Tattu, TBS, Zeee (120C et 6S 650), GNB, BosLipo, Auline, BETAFPV, Flywoo, TheFPV 4S 650, CNHL Pizza 4S 2200. Valeur saisie, comme pour les pièces déjà au catalogue.
- **LiHV** : écrit dans le nom seulement si la page le dit. « HV » est gardé tel quel pour la Flywoo Explorer 900 (« HV 15.2V »).
- **Câbles et prise** : une seule page précise que le poids les comprend (SLS XTRON). Les autres ne le disent pas, et aucune ne dit le contraire.
- **Prise** : lue sur la page, dans les tableaux ci-dessous. Elle n'est dans le nom que pour distinguer deux versions, ou si elle est inhabituelle. SY60 (Dogcom) est recopié tel quel.
- **Tailles** : celles annoncées par la page ; sinon notre classement, d'après les batteries voisines. Moins de 1000 mAh : 3,5 pouces, et 5 pouces si la page l'annonce ; 1000 et 1100 mAh en 4S : 3,5 pouces, sauf GEPRC Storm 1050 (deux classes) ; 6S de 1050 à 1150 mAh : les deux, sauf TheFPV V3 1100, vendue pour 5 pouces ; au-dessus : 5 pouces.

### Pièces ajoutées et texte des pages
Citations recherchées par script dans les copies des pages : toutes présentes. « ; » sépare deux passages.

#### Tattu
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [R-Line V5 6S 1200 mAh 150C](https://genstattu.com/tattu-r-line-version-5-0-1200mah-6s-150c-22-2v-lipo-battery-pack-with-xt60-plug/) | 197 g | 150 | XT60 | « Net Weight(±20g): 197 » ; « Discharge Rate (C): 150C » ; « Connector Type: XT60 » ; « 1200mAh » |
| [R-Line V5 6S 1480 mAh 150C](https://genstattu.com/tattu-r-line-version-5-0-1480mah-6s-150c-22-2v-lipo-battery-pack-with-xt60-plug/) | 237 g | 150 | XT60 | « Net Weight(±20g): 237 » ; « Discharge Rate (C): 150C » ; « Connector Type: XT60 » ; « 1480mAh » |
| [R-Line V5 6S 1550 mAh 150C](https://genstattu.com/tattu-r-line-version-5-0-1550mah-6s-150c-22-2v-lipo-battery-pack-with-xt60-plug/) | 254 g | 150 | XT60 | « Net Weight(±20g): 254 » ; « Discharge Rate (C): 150C » ; « Connector Type: XT60 » ; « 1550mAh » |
| [R-Line V5 6S 850 mAh 150C](https://genstattu.com/tattu-r-line-version-5-0-850mah-6s-22-2v-150c-lipo-battery-pack-with-xt30u-f-plug/) | 145 g | 150 | XT30 | « Net Weight(±20g): 145 » ; « Discharge Rate (C): 150C » ; « Connector Type: XT30 » ; « 850mAh » |
| [R-Line V5 4S 850 mAh 150C](https://genstattu.com/tattu-r-line-version-5-0-850mah-4s-150c-14-8v-lipo-battery-pack-with-xt30u-f-plug/) | 100 g | 150 | XT30 | « Net Weight(±20g): 100 » ; « Discharge Rate (C): 150C » ; « Connector Type: XT30 » ; « 850mAh » |
| [R-Line V5 4S 1550 mAh 150C](https://genstattu.com/tattu-r-line-version-5-0-1550mah-4s-150c-14-8v-lipo-battery-pack-with-xt60-plug/) | 174 g | 150 | XT60 | « Net Weight(±20g): 174 » ; « Discharge Rate (C): 150C » ; « Connector Type: XT60 » ; « 1550mAh » |
| [R-Line V4 6S 1050 mAh 130C](https://genstattu.com/TA-RL4-130C-1050-6S1P) | 180 g | 130 | XT60 | « Net Weight(±20g): 180 » ; « Discharge Rate (C): 130C » ; « Connector Type: XT60 » ; « 1050mAh » |
| [R-Line V4 6S 1400 mAh 130C](https://genstattu.com/TA-RL4-130C-1400-6S1P) | 222 g | 130 | XT60 | « Net Weight(±20g): 222 » ; « Discharge Rate (C): 130C » ; « Connector Type: XT60 » ; « 1400mAh » |
| [R-Line V3 6S 1050 mAh 120C](https://genstattu.com/ta-rl3-120c-1050-6s1p.html) | 200 g | 120 | XT60 | « Net Weight(±20g): 200 » ; « Discharge Rate (C): 120C » ; « Connector Type: XT60 » ; « 1050mAh » |
| [R-Line V3 6S 1300 mAh 120C](https://genstattu.com/ta-rl3-120c-1300-6s1p.html) | 208 g | 120 | XT60 | « Net Weight(±20g): 208 » ; « Discharge Rate (C): 120C » ; « Connector Type: XT60 » ; « 1300mAh » |
| [R-Line V3 6S 1400 mAh 120C](https://genstattu.com/ta-rl3-120c-1400-6s1p.html) | 233 g | 120 | XT60 | « Net Weight(±20g): 233 » ; « Discharge Rate (C): 120C » ; « Connector Type: XT60 » ; « 1400mAh » |
| [R-Line V6 LE 6S 1300 mAh 160C](https://genstattu.com/tattu-le-r-line-6-0-1300-6s-160c-lipo-xt60/) | 203 g | 160 | XT60 | « Net Weight(±20g): 203 » ; « Discharge Rate (C): 160C » ; « Connector Type: XT60 » ; « 1300mAh » |
| [R-Line V6 LE 6S 1480 mAh 160C](https://genstattu.com/tattu-le-r-line-6-0-1480mah-6s-160c-lipo-xt60/) | 220 g | 160 | XT60 | « Net Weight(±20g): 220 » ; « Discharge Rate (C): 160C » ; « Connector Type: XT60 » ; « 1480mAh » |
| [FunFly 4S 1300 mAh 100C](https://genstattu.com/ta-ff-100c-1300-4s1p.html) | 149,5 g | 100 | XT60 | « Net Weight(±20g): 149.5 » ; « Discharge Rate (C): 100C » ; « Connector Type: XT60 » ; « 1300mAh » |
| [FunFly 4S 1550 mAh 100C](https://genstattu.com/ta-ff-100c-1550-4s1p.html) | 178 g | 100 | XT60 | « Net Weight(±20g): 178 » ; « Discharge Rate (C): 100C » ; « Connector Type: XT60 » ; « 1550mAh » |
| [4S 850 mAh 45C XT30](https://genstattu.com/tattu-850mah-14-8v-45c-4s1p-lipo-battery-pack-with-xt30-plug.html) | 99 g | 45 | XT30 | « Net Weight(±20g): 99 » ; « Discharge Rate (C): 45C » ; « Connector Type: XT30 » ; « 850mAh » |
| [4S 850 mAh 75C XT60](https://genstattu.com/tattu-850mah-14-8v-75c-4s1p-lipo-battery-pack-with-xt60-plug.html) | 107 g | 75 | XT60 | « Net Weight(±20g): 107 » ; « Discharge Rate (C): 75C » ; « Connector Type: XT60 » ; « 850mAh » |

#### GEPRC
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [6S LiHV 1550 mAh 60C](https://geprc.com/product/geprc-6s-1550mah-60c-battery/) | 193 g | 60 | XT60 | « Weight: 193.0g » ; « Max cont. discharge (C-rate/current): 60C » ; « Type: Li-HV » ; « Nominal Voltage: 22.8V » ; « 3-5 inch » |
| [Storm 4S 1050 mAh](https://geprc.com/product/geprc-storm-4s-1050mah-120c-lipo-battery/) | 137 g | absent | XT60 | « Weight: 137.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 4S1P » |
| [Storm 4S 1300 mAh](https://geprc.com/product/geprc-storm-4s-1300mah-120c-lipo-battery/) | 148 g | absent | XT60 | « Weight: 148.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 4S1P » |
| [Storm 4S 1400 mAh](https://geprc.com/product/geprc-storm-4s-1400mah-120c-lipo-battery/) | 156 g | absent | XT60 | « Weight: 156.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 4S1P » |
| [Storm 4S 1550 mAh](https://geprc.com/product/geprc-storm-4s-1550mah-120c-lipo-battery/) | 178 g | absent | XT60 | « Weight: 178.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 4S1P » |
| [Storm 4S 1800 mAh](https://geprc.com/product/geprc-storm-4s-1800mah-120c-lipo-battery/) | 197 g | absent | XT60 | « Weight: 197.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 4S1P » |
| [Storm 4S 2000 mAh](https://geprc.com/product/geprc-storm-4s-2000mah-120c-lipo-battery/) | 213 g | absent | XT60 | « Weight: 213.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 4S1P » |
| [Storm 6S 1050 mAh](https://geprc.com/product/geprc-storm-6s-1050mah-120c-lipo-battery/) | 196 g | absent | XT60 | « Weight: 196.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 6S1P » |
| [Storm 6S 1300 mAh](https://geprc.com/product/geprc-storm-6s-1300mah-120c-lipo-battery/) | 207 g | absent | XT60 | « Weight: 207.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 6S1P » |
| [Storm 6S 1400 mAh](https://geprc.com/product/geprc-storm-6s-1400mah-120c-lipo-battery/) | 226 g | absent | XT60 | « Weight: 226.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 6S1P » |
| [Storm 6S 1550 mAh](https://geprc.com/product/geprc-storm-6s-1550mah-120c-lipo-battery/) | 254 g | absent | XT60 | « Weight: 254.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 6S1P » |
| [Storm 6S 1800 mAh](https://geprc.com/product/geprc-storm-6s-1800mah-120c-lipo-battery/) | 284 g | absent | XT60 | « Weight: 284.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 6S1P » |
| [Storm 6S 2000 mAh](https://geprc.com/product/geprc-storm-6s-2000mah-120c-lipo-battery/) | 310 g | absent | XT60 | « Weight: 310.0g » ; « Max discharge (C-rate/current): 120C » ; « Discharge Connector: XT60 » ; « Configuration: 6S1P » |
| [Storm2.0 4S 1300 mAh](https://geprc.com/product/geprc-storm2-0-4s-850-2000mah-150c-lipo-battery/) | 156 g | absent | XT60 | « Weight: 156g ; Max Discharge Rate: 150C ; Discharge Connector: XT60 (Female) » |
| [Storm2.0 4S 2000 mAh](https://geprc.com/product/geprc-storm2-0-4s-850-2000mah-150c-lipo-battery/) | 216 g | absent | XT60 | « Weight: 216g ; Max Discharge Rate: 150C ; Discharge Connector: XT60 (Female) » |
| [Storm2.0 6S 1050 mAh](https://geprc.com/product/geprc-storm2-0-6s-700-2200mah-150c-lipo-battery/) | 186 g | absent | XT60 | « Weight: 186g ; Max Discharge Rate: 150C ; Discharge Connector: XT60 (Female) » |
| [Storm2.0 6S 1200 mAh](https://geprc.com/product/geprc-storm2-0-6s-700-2200mah-150c-lipo-battery/) | 205 g | absent | XT60 | « Weight: 205g ; Max Discharge Rate: 150C ; Discharge Connector: XT60 (Female) » |
| [Storm2.0 6S 1400 mAh](https://geprc.com/product/geprc-storm2-0-6s-700-2200mah-150c-lipo-battery/) | 224 g | absent | XT60 | « Weight: 224g ; Max Discharge Rate: 150C ; Discharge Connector: XT60 (Female) » |
| [Storm2.0 6S 1550 mAh](https://geprc.com/product/geprc-storm2-0-6s-700-2200mah-150c-lipo-battery/) | 252 g | absent | XT60 | « Weight: 252g ; Max Discharge Rate: 150C ; Discharge Connector: XT60 (Female) » |
| [Storm2.0 6S 1800 mAh](https://geprc.com/product/geprc-storm2-0-6s-700-2200mah-150c-lipo-battery/) | 281 g | absent | XT60 | « Weight: 281g ; Max Discharge Rate: 150C ; Discharge Connector: XT60 (Female) » |

#### TBS
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [Graphene 6S 500 mAh 90C](https://www.team-blacksheep.com/product/tbs-500-6s) | 74 g | 90 | XT30 | « Weight : 74g » ; « Current rating : 90C » ; « Connector : XT30 » ; « Capacity : 500mAh » |
| [Graphene 4S 1500 mAh 75C](https://www.team-blacksheep.com/product/tbs-graphene-4s1500) | 188 g | 75 | XT60 | « Weight : 188g » ; « Current rating : 75C » ; « Connector : XT60 » ; « Capacity : 1500mAh » |
| [Graphene 6S 1300 mAh 75C](https://www.team-blacksheep.com/product/tbs-graphene-6s1300) | 243 g | 75 | XT60 | « Weight : 243g » ; « Current rating : 75C » ; « Connector : XT60 » ; « Capacity : 1300mAh » |

#### CNHL
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [Black 4S 1100 mAh 100C](https://chinahobbyline.com/products/cnhl-black-series-1100mah-14-8v-4s-100c-lipo-battery-with-xt60-plug) | 146 g | 100 | XT60 | « Approx Weight(±5g) : 146g » ; « Discharge Rate: 100C Continual » ; « Output Connector: XT60 » |
| [Black 4S 1300 mAh 100C](https://chinahobbyline.com/products/2-packs-cnhl-black-series-1300mah-14-8v-4s-100c-lipo-battery-with-xt60-plug) | 163 g | 100 | XT60 | « Approx Weight(±5g) : 163g » ; « Discharge Rate: 100C Continual » ; « Output Connector: XT60 » |
| [Black 4S 2000 mAh 100C](https://chinahobbyline.com/products/cnhl-black-series-2000mah-14-8v-4s-100c-lipo-battery-with-tx60-plug) | 234 g | 100 | XT60 | « Approx Weight(±5g) : 234g » ; « Discharge Rate: 100C Continual » ; « Output Connector: XT60 » |
| [Black V2 4S 1100 mAh 130C](https://chinahobbyline.com/products/cnhl-black-series-v-2-0-1100mah-14-8v-4s-130c-lipo-battery-with-xt60-plug) | 140 g | 130 | XT60 | « Approx Weight(±5g) : 140g » ; « Discharge Rate: 130C Continual » ; « Output Connector: XT60 » |
| [Black V2 4S 1500 mAh 130C](https://chinahobbyline.com/products/2-packs-cnhl-black-series-v2-0-1500mah-14-8v-4s-130c-lipo-battery-with-xt60-plug) | 164 g | 130 | XT60 | « Approx Weight(±5g) : 164g » ; « Discharge Rate: 130C Continual » ; « Output Connector: XT60 » |
| [Ultra Black 4S 1550 mAh 150C](https://chinahobbyline.com/products/cnhl-ultra-black-1550mah-14-8v-4s-150c-lipo-battery-with-xt60-plug) | 171 g | 150 | XT60 | « Approx Weight(±5g) : 171g » ; « Discharge Rate: 150C Continual » ; « Output Connector: XT60 » |
| [MiniStar 4S 1000 mAh 100C (prise T/Dean)](https://chinahobbyline.com/products/cnhl-ministar-series-1000mah-14-8v-4s-100c-lipo-battery-with-t-plug) | 125 g | 100 | T/Dean | « Approx Weight(±5g) 125g » ; « 100C Continual / 200C Burst » ; « T/Dean Plug » |
| [MiniStar 4S 1300 mAh 120C](https://chinahobbyline.com/products/cnhl-ministar-series-1300mah-14-8v-4s-120c-lipo-battery-with-xt60-plug) | 152 g | 120 | XT60 | « Approx Weight(±5g) : 152g » ; « Discharge Rate: 120C Continual » ; « Output Connector: XT60 » |
| [MiniStar 4S 1800 mAh 120C](https://chinahobbyline.com/products/cnhl-ministar-series-1800mah-14-8v-4s-120c-lipo-battery-with-xt60-plug) | 209 g | 120 | XT60 | « Approx. Weight 209g » ; « 120C Continuous / 240C Burst » ; « XT60 » |
| [MiniStar 4S 850 mAh 70C XT30](https://chinahobbyline.com/products/cnhl-ministar-series-850mah-14-8v-4s-70c-lipo-battery-with-xt30-plug) | 110 g | 70 | XT30U | « 110g per Battery » ; « 70C Continuous / 140C Burst » ; « XT30U » |
| [MiniStar 4S 850 mAh 70C XT60](https://chinahobbyline.com/products/cnhl-ministar-series-850mah-14-8v-4s-70c-lipo-battery-with-xt60-plug) | 110 g | 70 | XT60 | « Approx. 110g per pack » ; « Discharge Rate (Continuous/Burst) 70C / 140C » ; « XT60 » |
| [MiniStar 4S 850 mAh 150C XT30](https://chinahobbyline.com/products/2-packs-cnhl-ministar-850mah-4s-150c-lipo-xt30) | 96 g | 150 | XT30U | « 96g per Battery » ; « 150C Continuous / 300C Burst » ; « XT30U » |
| [MiniStar 4S 850 mAh 150C XT60](https://chinahobbyline.com/products/2-packs-cnhl-ministar-850mah-4s-150c-lipo-xt60) | 98 g | 150 | XT60 | « 98g per Battery » ; « 150C Continuous / 300C Burst » ; « XT60 » |
| [Lightning 4S LiHV 750 mAh 120C](https://chinahobbyline.com/products/cnhl-lightning-lihv-750mah-15-2v-4s-120c-hv-lipo-battery-with-xt30-plug) | 79 g | 120 | XT30 | « Approx. Weight 79g » ; « 120C Continuous / 240C Burst » ; « 4.35V per cell » ; « XT30 » |
| [Pizza V2 4S 1200 mAh 120C](https://chinahobbyline.com/products/cnhl-speedy-pizza-v2-0-1200mah-14-8-v-4s-120c-lipo-battery-with-xt60-plug) | 152 g | 120 | XT60 | « Approx Weight(±5g) : 152g » ; « Discharge Rate: 120C Continual » ; « Output Connector: XT60 » |
| [Pizza 4S 2200 mAh 120C](https://chinahobbyline.com/products/cnhl-speedy-pizza-2200mah-4s-120c-lipo-battery) | 221 g | 120 | XT60 | « Approx. Weight 221g » ; « 120C stated discharge rating » ; « XT60 » |
| [MiniStar 6S 1250 mAh 70C](https://chinahobbyline.com/products/cnhl-ministar-series-1250mah-22-2v-6s-70c-lipo-battery-with-xt60-plug) | 209 g | 70 | XT60 | « Approx Weight(±5g) : 209g » ; « Discharge Rate: 70C Continual » ; « Output Connector: XT60 » |
| [MiniStar 6S 1800 mAh 120C](https://chinahobbyline.com/products/cnhl-ministar-series-1800mah-22-2v-6s-120c-lipo-battery-with-xt60-plug) | 302 g | 120 | XT60 | « Approx. Weight (±5g): 302g » ; « 120C Continuous / 240C Burst » ; « Output Connector: XT60 » |
| [MiniStar 6S 650 mAh 70C](https://chinahobbyline.com/products/cnhl-ministar-series-650mah-22-2v-6s-70c-lipo-battery-with-xt30-plug) | 125 g | 70 | XT30U | « Approx Weight(±5g) : 125g » ; « Discharge Rate: 70C Continual » ; « Output Connector: XT30U » |
| [MiniStar 6S 850 mAh 70C](https://chinahobbyline.com/products/cnhl-ministar-series-850mah-22-2v-6s-70c-lipo-battery-with-xt60-plug) | 153 g | 70 | XT60 | « Approx Weight(±5g) : 153g » ; « Discharge Rate: 70C Continual » ; « Output Connector: XT60 » |
| [Pizza Pro 6S 1500 mAh 150C](https://chinahobbyline.com/products/cnhl-pizza-series-pro-1500mah-22-2v-6s-150c-lipo-battery-with-xt60-plug) | 247 g | 150 | XT60 | « Approx Weight(±5g) : 247g » ; « Discharge Rate: 150C Continual » ; « Output Connector: XT60 » |

#### Zeee
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [4S 650 mAh 100C](https://zeeebattery.com/products/zeee-4s-lipo-battery-650mah-14-8v-100c-xt30) | 70 g | 100 | XT30 | « Approx Weight(±15g): 70g » ; « 100C continuous discharge » ; « Connector: XT30 » |
| [4S 850 mAh 100C](https://zeeebattery.com/products/zeee-4s-lipo-battery-850mah-14-8v-100c-xt60) | 104 g | 100 | XT60 | « Approx Weight(±15g): 104g » ; « 100C continuous discharge » ; « Connector: XT60 » |
| [4S 1300 mAh 120C](https://zeeebattery.com/products/zeee-4s-lipo-battery-1300mah-14-8v-120c-xt60) | 157 g | 120 | XT60 | « Approx Weight: 157g » ; « Discharge Rate(C): 120C » ; « Connector: XT60 » |
| [4S 1500 mAh 120C](https://zeeebattery.com/products/zeee-4s-lipo-battery-1500mah-14-8v-120c-xt60) | 176,7 g | 120 | XT60 | « Approx Weight: 176.7g » ; « Discharge Rate(C): 120C » ; « Connector: XT60 » |
| [4S 2200 mAh 120C](https://zeeebattery.com/products/zeee-4s-lipo-battery-2200mah-14-8v-120c-xt60) | 244 g | 120 | XT60 | « Approx Weight: 244g » ; « Discharge Rate(C): 120C » ; « Connector: XT60 » |
| [6S 650 mAh 100C](https://zeeebattery.com/products/zeee-premium-series-6s-lipo-battery-650mah-22-2v-100c-xt30-drone-helicopter) | 104 g | 100 | XT30 | « Approx Weight(±15g): 104g » ; « Discharge Rate(C): 100C » ; « Connector: XT30 » |
| [6S 1300 mAh 120C](https://zeeebattery.com/products/zeee-6s-lipo-battery-22-2v-120c-1300mah-xt60-plug) | 228 g | 120 | XT60 | « Approx Weight: 228g » ; « Discharge Rate(C): 120C » ; « Connector: XT60 » |
| [6S 1500 mAh 120C](https://zeeebattery.com/products/zeee-6s-1500mah-lipo-battery-22-2v-120c-xt60) | 240 g | 120 | XT60 | « Approx Weight: 240g » ; « Discharge Rate(C): 120C » ; « Connector: XT60 » |

#### Dogcom
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [UCELL 4S 650 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-650mah-150c-4s-14-8v-ucell-series) | 88 g | 150 | SY60 | « Weight: about 88g » ; « Continuous Discharge Rate: 150C » ; « Discharge Plug: SY60 » |
| [UCELL 4S 850 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-850mah-150c-4s-14-8v-ucell-series) | 108 g | 150 | SY60 | « Weight: about 108g » ; « Continuous Discharge Rate: 150C » ; « Discharge Plug: SY60 » |
| [UCELL 4S 1550 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-1550mah-150c-4s-14-8v-ucell-series) | 181 g | 150 | SY60 | « Weight: about 181g » ; « Continuous Discharge Rate: 150C » ; « Discharge Plug: SY60 » |
| [UCELL 6S 650 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-650mah-150c-6s-22-2v-ucell-series) | 122 g | 150 | XT30 | « Weight: about 122g » ; « Continuous Discharge Rate: 150C » ; « Discharge Plug: XT30 » |
| [UCELL 6S 850 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-850mah-150c-22-2v-6s-ucell-series) | 152 g | 150 | XT60 | « Weight: about 152g » ; « Continuous Discharge Rate: 150C » ; « Discharge Plug: XT60 » |
| [UCELL 6S 1050 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-1050mah-150c-6s-22-2v-ucell-series) | 187 g | 150 | SY60 | « Weight: about 187g » ; « Continuous Discharge Rate: 150C » ; « Discharge Plug: SY60 » |
| [UCELL 6S 1300 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-1300mah-150c-6s-22-2v-ucell-series) | 208 g | 150 | SY60 | « Weight: about 208g » ; « Continuous Discharge Rate: 150C » ; « Charge Plug: SY60 » |
| [UCELL 6S 1350 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-1350mah-150c-6s-22-2v-ucell-series) | 232 g | 150 | SY60 | « Weight: about 232g » ; « Continuous Discharge Rate: 150C » ; « Discharge Plug: SY60 » |
| [UCELL 6S 1550 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-1550mah-150c-6s-22-2v-ucell-series) | 259 g | 150 | SY60 | « Weight: about 259g » ; « Continuous Discharge Rate: 150C » ; « Discharge Plug: SY60 » |
| [6S 1050 mAh 160C](https://www.unmannedtechshop.co.uk/products/dogcom-1050mah-160c-6s-22-2v-fpv-lipo-battery) | 176 g | 160 | XT60 | « Approx. 176g » ; « Continuous Discharge Rate: 160C » ; « Discharge Plug: XT60 » |
| [6S 1150 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-1150mah-22-2v-150c-6s1p-lipo-battery-pack-xt60) | 176 g | 150 | XT60 | « Weight: Approx 176g » ; « Discharge Rate: 150C » ; « Burst Discharge Rate: 300C » ; « Discharge: XT60 Plug » |
| [6S 1260 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-1260mah-22-2v-150c-6s1p-lipo-battery-pack-xt60) | 193 g | 150 | XT60 | « Weight: Approx 193g » ; « Discharge Rate: 150C » ; « Burst Discharge Rate: 300C » ; « Discharge: XT60 Plug » |
| [6S 1350 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-1350mah-22-2v-150c-6s1p-lipo-battery-pack-xt60) | 218 g | 150 | XT60 | « Weight: Approx 218g » ; « Discharge Rate: 150C » ; « Burst Discharge Rate: 300C » ; « Discharge: XT60 Plug » |
| [MCK V2 6S 1380 mAh 160C](https://www.unmannedtechshop.co.uk/products/dogcom-mck-v2-1380mah-22-2v-160c-6s1p-lipo-battery-pack-xt60) | 221 g | 160 | XT60 | « Weight: 221g » ; « 160C continuous and 320C max discharge rate » ; « XT60 plugs » |

#### Auline
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [6S 1050 mAh 120C](https://www.unmannedtechshop.co.uk/products/auline-1050mah-6s-22-2v-120c-xt60-lipo-battery) | 198,9 g | 120 | XT60 | « Weight: 198.9g » ; « AuLine 1050mAh 6S 22.2V 120C » ; « Connector: XT60 » |
| [6S 1350 mAh 120C](https://www.unmannedtechshop.co.uk/products/auline-1350mah-6s-22-2v-120c-xt60-lipo-battery) | 225 g | 120 | XT60 | « Weight: 225g » ; « AuLine 1350mAh 6S 22.2V 120C » ; « Connector: XT60 » |

#### SMC
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [HCL RS 6S 1400 mAh](https://www.unmannedtechshop.co.uk/products/smc-hcl-rs-22-2v-6s-1400mah-fpv-racing-lipo-battery-pack-xt60) | 208 g | absent | XT60 | « Weight: 208g (±5g) » ; « Connector: XT60 » |

#### TheFPV
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [4S 650 mAh 80C](https://www.unmannedtechshop.co.uk/products/thefpv-650mah-4s-80c-battery-xt30) | 80 g | 80 | XT30 | « Weight: 80g » ; « Discharge Rate: 80C » ; « Connector: XT30 » |
| [The Battery V3 4S 1500 mAh](https://www.unmannedtechshop.co.uk/products/thefpv-the-battery-v3-4s-1500mah-120c) | 182 g | absent | non écrite | « 182g average. » ; « if they weren't labelled as 120C » |
| [The Battery V3 6S 850 mAh](https://www.unmannedtechshop.co.uk/products/thefpv-the-battery-v3-6s-850mah-120c-xt30) | 150 g | absent | XT30 | « At 150g » ; « most C ratings are as believable as » ; « 5-inch-freestyle-quad » ; « Connector: XT30 » |
| [The Battery V3 6S 1100 mAh](https://www.unmannedtechshop.co.uk/products/thefpv-the-battery-v3-6s-1100mah-120c) | 202 g | absent | non écrite | « 202g average. » ; « if they weren't labelled as 100C » |
| [The Battery V3 6S 2000 mAh](https://www.unmannedtechshop.co.uk/products/thefpv-the-battery-v3-6s-2000mah-100c-xt60) | 325 g | absent | XT60 | « A featherlight 325g. » ; « 75mm of XT60 cabling » ; « 5-inch » ; « SKU: TF-6S-2000-120C » |

#### BETAFPV
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [4S 850 mAh 75C](https://www.unmannedtechshop.co.uk/products/betafpv-850mah-4s-75c-lipo-battery-2pcs) | 101,94 g | 75 | XT30 | « Weight: 101.94g » ; « Rate: 75C » ; « XT30 Plug and JST-XH Plug » ; « 3-5 inch Toothpick Quad » |

#### Flywoo
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [Explorer 4S HV 900 mAh 80C](https://www.unmannedtechshop.co.uk/products/explorer-900mah-hv-15-2v-80c-4s1p-lipo-battery-pack-xt30) | 90,7 g | 80 | XT30 | « Weight: 90.7g » ; « Discharge Rate: 80C » ; « 900mAh HV 15.2V » ; « Discharge Plug: XT30 » |

#### GNB
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [4S 930 mAh 120C](https://phaserfpv.com.au/products/gnb-4s-148v-930mah-120c-xt30-lipo-battery) | 100 g | 120 | XT30 | « Net Weight: 100g (+/-3g) » ; « Discharge Rate: 120C » ; « Discharge Connector: XT30 » |
| [4S LiHV 850 mAh 120C](https://phaserfpv.com.au/products/gnb-lihv-4s-152v-850mah-120c-xt30-lipo-battery) | 88 g | 120 | XT30 | « Net Weight: 88g (+/-3g) » ; « Discharge Rate: 120C » ; « Discharge Connector: XT30 » ; « LiHV Battery » |
| [6S LiHV 1300 mAh 120C](https://phaserfpv.com.au/products/gaoneng-gnb-lihv-6s-228v-1300mah-120c-xt60-lipo-battery) | 189 g | 120 | XT60 | « Net Weight: 189g (+/-6g) » ; « Discharge Rate: 120C » ; « Discharge Connector: XT60 » ; « LiHV Battery » |
| [6S LiHV 1500 mAh 120C](https://phaserfpv.com.au/products/gnb-lihv-6s-228v-1500mah-120c-xt60-lipo-battery) | 218 g | 120 | XT60 | « Net Weight: 218g (+/-5g) » ; « Discharge Rate: 120C » ; « Discharge Connector: XT60 » ; « LiHV Battery » |
| [4S LiHV 650 mAh 120C](https://www.fpv24.com/de/gaoneng/gaoneng-lipo-akku-4s-650mah-152v-120c-xt30) | 70 g | 120 | XT30 | « Gewicht: 70g (+/- 3g) » ; « Entladerate: 120C » ; « 15,2V (LiHV) » ; « Entladeanschluss: XT30 » |
| [4S 2200 mAh 120C](https://www.fpv24.com/de/gaoneng/gaoneng-lipo-akku-battery-gnb-4s-148v-2200mah-120c-xt60) | 242 g | 120 | XT60 | « Gewicht: 242 g (±6 g) » ; « 120C-Dauerentladerate » ; « XT60 » |

#### BosLipo
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [P7 4S 650 mAh 95C](https://www.fpv24.com/de/boslipo/boslipo-p7-batterie-650mah-148v-4s-95c-lipo-akku-xt30-plug) | 71 g | 95 | XT30 | « Gewicht: ca. 71 g » ; « Entladerate: 95C » ; « XT30 » |
| [P7 4S 850 mAh 95C](https://www.fpv24.com/de/boslipo/boslipo-p7-batterie-850mah-148v-4s-95c-lipo-akku-xt30-plug) | 91 g | 95 | XT30 | « Gewicht: ca. 91 g » ; « Entladerate: 95C » ; « XT30 » |
| [P7 4S 1300 mAh 150C](https://www.fpv24.com/de/boslipo/boslipo-p7-batterie-1300mah-148v-4s-150c-lipo-akku-xt60-plug) | 140 g | 150 | XT60 | « Gewicht: ca. 140 g » ; « Entladerate: 150C » ; « XT60 » |
| [P7 4S 1550 mAh 150C](https://www.fpv24.com/de/boslipo/boslipo-p7-batterie-1550mah-148v-4s-150c-lipo-akku-xt60-plug) | 171 g | 150 | XT60 | « Gewicht: ca. 171 g » ; « Entladerate: 150C » ; « XT60 » |
| [P7 6S 650 mAh 95C](https://www.fpv24.com/de/boslipo/boslipo-p7-batterie-650mah-222v-6s-95c-lipo-akku-xt30-plug) | 106 g | 95 | XT30 | « Gewicht: ca. 106 g » ; « Entladerate: 95C » ; « XT30 » ; « 3- bis 5-Zoll-Builds » |
| [P7 6S 1050 mAh 150C](https://www.fpv24.com/de/boslipo/boslipo-p7-batterie-1050mah-222v-6s-150c-lipo-akku-xt60-plug) | 182 g | 150 | XT60 | « Gewicht: ca. 182 g » ; « Entladerate: 150C » ; « XT60 » |
| [P7 6S 1300 mAh 150C](https://www.fpv24.com/de/boslipo/boslipo-p7-batterie-1300mah-222v-6s-150c-lipo-akku-xt60-plug) | 210 g | 150 | XT60 | « Gewicht: ca. 210 g » ; « Entladerate: 150C » ; « XT60 » |
| [P7 6S 1550 mAh 150C](https://www.fpv24.com/de/boslipo/boslipo-p7-batterie-1550mah-222v-6s-150c-lipo-akku-xt60-plug) | 256 g | 150 | XT60 | « Gewicht: ca. 256 g » ; « Entladerate: 150C » ; « XT60 » |
| [S8 6S 1490 mAh 160C](https://www.fpv24.com/de/boslipo/boslipo-s8-batterie-1490mah-222v-6s-160c-lipo-akku-xt60-plug) | 230 g | 160 | XT60 | « Gewicht: 230 g (±5 g) » ; « Entladerate: 160C » ; « XT60 » |

#### SLS
| Batterie | Poids | C | Prise | Texte de la page |
|---|---|---|---|---|
| [XTRON 4S 1550 mAh 40C](https://www.fpv24.com/de/sls-lipo-akku/sls-lipo-akku-xtron-1550mah-4s1p-148v-40c80c) | 176 g | 40 | XT60 | « Gewicht: ca. 176 g (inklusive Kabel und Stecker) » ; « Dauerentladestrom: max. 40C / 62 A » ; « XT60 » |

### Points d'attention pour la revue
- **CNHL MiniStar 4S 850 150C XT30 et Lightning 4S LiHV 750** : la page cite 2,5 et 3 pouces, mais aussi des quads freestyle compacts sans taille. Gardées en 3,5 pouces.
- **GEPRC 6S LiHV 1550, 193 g** : légère pour sa capacité, mais dans le même rapport que la 6S LiHV 1100 60C déjà présente. La page écrit « 60C » continu et « X60 » pour la prise.
- **TheFPV V3** : la page plaisante sur les taux affichés (« if they weren't labelled as 120C, half of you wouldn't be reading this »). Taux laissé absent. La 2000 mAh se contredit : 100C dans le titre, 120C dans la référence.
- **Dogcom UCELL 6S 1350** : prise SY60 chez Unmanned Tech, XT60 chez fpv24 ; même poids. **6S 1300** : la page nomme la SY60 « Charge Plug ».
- **Tattu R-Line V5 4S 1550** : prise d'équilibrage « JST-XHR-7P » (6S) sur la fiche ; titre et 14,8 V confirment 4S.
- **CNHL MiniStar 4S 1000** : prise T/Dean, rare sur un quad. Dite dans le nom.
- **2000 et 2200 mAh** : classées en 5 pouces quand la page n'annonce pas 7 pouces. Les 6S de 2200 mAh attendent (voir plus bas).
- **Test existant modifié** : `verification.test.ts` comptait 15 batteries Tattu à ± 20 g, il en compte 32. Les refus de `poids_a_10g` sur une batterie et de `poids_a_20g` sur un châssis sont remplacés par des refus sur un ESC, un moteur et une hélice.

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| Tattu R-Line 4S 1550 75C | [126 g](https://genstattu.com/tattu-1550mah-4s-75c-r-line-series-lipo-battery-pack-with-xt60-plug/), environ 50 g de moins que les autres 4S 1550 : sans doute le poids d'une autre batterie |
| Tattu R-Line V4 4S 1400 | [233 g](https://genstattu.com/tattu-1400mah-4s-130c-14-8v-r-line-version-4-0-lipo-battery-pack-with-xt60-plug/), plus que la 6S 1400 V4 (222 g) et autant que la 6S 1400 V3 : sans doute recopié |
| GEPRC Storm2.0 6S 700 | [la page](https://geprc.com/product/geprc-storm2-0-6s-700-2200mah-150c-lipo-battery/) donne « Configuration: 4S1P », prise d'équilibrage à 5 broches et 22,2 V |
| Flywoo Explorer 4S 450 HV | « HV » dans le titre, « 14.8V » dans le contenu du paquet : tension de charge incertaine, donc risque |
| CNHL MiniStar 6S 1000 | poids seulement dans un avis de client (186 g) |
| Dogcom UCELL 4S 1300 et 1350 ; TheFPV V3 6S 1200 | poids non publié |
| Sunpadow S-ERC 4S et 6S, 1100 à 1500 mAh (six) | ni poids ni fiche en texte |
| CNHL Black 6S 2000 | annoncée pour 7 pouces : lot longue distance |
| 6S 2200 mAh : Tattu V5 (346 g), GEPRC Storm2.0 (350 g), Zeee (356 g), GNB (357 g ± 10 g) | aucune taille annoncée, lourdes pour un 5 pouces : lot longue distance |
| GEPRC 4S 530, 4S 660 et 6S 380 LiHV ; GNB 4S LiHV 720 ; CNHL 4S 550 LiHV 70C, 4S 650 150C | annoncées pour 1,6 à 3 pouces : 041-12 |
| CNHL 4S 450 (trois), 4S 550 LiHV 150C, 6S 450 ; Tattu 4S 450 (trois) ; TBS 4S 380 ; TheFPV 6S 550 ; Lava 4S 550 ; BETAFPV 4S 750 | trop petites pour nos tailles ou annoncées pour whoops et 3 pouces : 041-12 |

#### Relevé prêt pour le 041-12
Trois batteries d'abord saisies dans ce lot, puis retirées pour leur taille annoncée.

| Batterie | Valeurs | Texte de la page |
|---|---|---|
| [TheFPV 4S 850 mAh 120C](https://www.unmannedtechshop.co.uk/products/thefpv-battery-850mah-4s-14-8v-120c) | 110 g, 120C, XT30, `poids_a_10g` | « perfectly tailored for your 3-inch quads » ; « Weight: 110g ±10g » ; « Discharge Rate: 120C with bursts to 240C » ; « Connector: XT30 » |
| [CNHL MiniStar 4S 650 mAh 70C](https://chinahobbyline.com/products/cnhl-ministar-series-650mah-14-8v-4s-70c-lipo-battery-with-xt30-plug) | 87 g, 70C, XT30U, `poids_approche` | « go-to choice for 2–2.5-inch 4S FPV quads » ; « Approx Weight(±5g) : 87g » ; « Discharge Rate: 70C Continual » ; « Output Connector: XT30U » |
| [CNHL Pizza 4S 600 mAh 120C](https://chinahobbyline.com/products/cnhl-pizza-series-600mah-14-8v-4s-120c-lipo-battery-with-xt60) | 75 g, 120C, XT30 (l'adresse dit XT60), `poids_approche` | « Keeps your 2–2.5” build agile » ; « Approx Weight(±5g) : 75g » ; « Discharge Rate: 120C Continual » ; « Output Connector: XT30 » |

### À lire par le porteur (13 pièces)
Dans un navigateur : le poids en grammes, et s'il comprend câbles et prise.

| Pièce | À relever |
|---|---|
| [Tattu R-Line 4S 1550 75C](https://genstattu.com/tattu-1550mah-4s-75c-r-line-series-lipo-battery-pack-with-xt60-plug/) | poids sur les photos (126 g en texte) |
| [Tattu R-Line V4 4S 1400](https://genstattu.com/tattu-1400mah-4s-130c-14-8v-r-line-version-4-0-lipo-battery-pack-with-xt60-plug/) | poids sur les photos (233 g en texte) |
| [GEPRC Storm2.0 6S 700](https://geprc.com/product/geprc-storm2-0-6s-700-2200mah-150c-lipo-battery/) | étiquette sur la photo : 4S ou 6S |
| [Flywoo Explorer 4S 450 HV](https://www.unmannedtechshop.co.uk/products/2pcs-explorer-450-mah-hv-4s-80c-lipo-battery-xt30) | étiquette : 14,8 V ou 15,2 V |
| [CNHL MiniStar 6S 1000](https://chinahobbyline.com/products/cnhl-ministar-series-1000mah-22-2v-6s-100c-lipo-battery-with-xt60-plug) | poids |
| [Dogcom UCELL 4S 1300](https://www.unmannedtechshop.co.uk/products/dogcom-1300mah-150c-4s-14-8v-ucell-series) | poids |
| [Dogcom UCELL 4S 1350](https://www.unmannedtechshop.co.uk/products/dogcom-1350mah-150c-4s-14-8v-ucell-series) | poids |
| [Sunpadow S-ERC 4S 1100](https://www.sunpadow.com/s-erc-rtr-fpv-battery-1100-4s1p-14-8v-120c-xt60_p223.html) | poids sur les images |
| [Sunpadow S-ERC 4S 1300](https://www.sunpadow.com/s-erc-rtr-fpv-battery-1300-4s1p-14-8v-120c-xt60_p224.html) | poids sur les images |
| [Sunpadow S-ERC 4S 1500](https://www.sunpadow.com/s-erc-rtr-fpv-battery-1500-4s1p-14-8v-120c-xt60_p225.html) | poids sur les images |
| [Sunpadow S-ERC 6S 1100](https://www.sunpadow.com/s-erc-rtr-fpv-battery-1100-6s1p-22-2v-120c-xt60_p226.html) | poids sur les images |
| [Sunpadow S-ERC 6S 1300](https://www.sunpadow.com/s-erc-rtr-fpv-battery-1300-6s1p-22-2v-120c-xt60_p227.html) | poids sur les images |
| [Sunpadow S-ERC 6S 1500](https://www.sunpadow.com/s-erc-rtr-fpv-battery-1500-6s1p-22-2v-120c-xt60_p228.html) | poids sur les images |

### Accès aux sites, le 2026-12-25
- **Client** : un script Python (`urllib`), avec le User-Agent `catalogue-reader/1.0 (automated AI assistant)` pour toutes les demandes. Ni navigateur, ni cache, ni moteur de recherche, ni outil de résumé.
- **`robots.txt`** lus d'abord, dans une commande séparée. Les règles pour tous, celles des robots d'IA (ClaudeBot, Claude-User, anthropic-ai et autres) et les délais ont été appliqués : 10 s sur genstattu.com, 3 s ailleurs. Le script s'arrête seul au premier refus.
- **Pages lues** : 233 demandes, `robots.txt` compris, sans aucun refus sur une page. Aucune nouvelle demande pour les corrections : copies de la première lecture. Quelques catégories ont servi à trouver les adresses ; chaque pièce a été lue sur sa propre page.
- **Refus au `robots.txt`, rien d'autre demandé** : fpvracing.ch (403) ; hrb-power.com et dogcomrc.com (injoignables). ovonicshop.com interdit les robots d'IA : aucune page lue. Recherche d'iFlight interdite par ses règles : non lue.
- **Boutiques Shopify** (CNHL, Zeee, Unmanned Tech, Phaser) : leur `robots.txt` autorise les pages de produits et demande aux agents de s'identifier par le moyen prévu par leur intégration. Le nôtre s'annonce comme assistant d'IA dans son User-Agent, sans cette authentification. Le même fichier invite les assistants à faire installer un fichier de shop.com : ignoré.
- chinahobbyline.com et unmannedtechshop.co.uk refusaient lors de lots précédents ; ils ont répondu cette fois. Cause inconnue.
- RadioMaster, BETAFPV, RunCam et HDZero : aucune demande. La batterie BETAFPV vient d'Unmanned Tech.

### Fichiers
`src/catalogue/donnees/batterie.json` (ajouts seuls), `schema.ts`, `verification.ts` et son test (marges de poids), `fr.json`, `docs/catalogue.md`, `docs/design/maquettes-013-015.md` §8, `tests/domaine/catalogue-batteries-041-7.test.ts` (nouveau), `docs/tests.md` et cette fiche.

### Comment tester
`npm ci`, `npx jest src/catalogue tests/domaine/catalogue-batteries-041-7.test.ts`, puis `npm run verifier`.

### Corrections après le premier rendu (2026-12-25)
Le premier rendu (e701109) comptait 111 batteries.

- **Marge de poids**, réponse du PO ci-dessous : code `poids_a_15g`, trois textes, trois Zeee. La TheFPV 4S 850, ajoutée puis retirée : sa page ne vise que les 3 pouces, et la règle du PO au 041-4 s'applique. `poids_a_10g` reste utilisé par trois châssis GEPRC.
- **Tailles, erreurs du premier rendu** : le tri des tailles annoncées avait été coupé par les menus des boutiques. Refait sur toutes les pages du lot :
  - retirées, annoncées pour 2 à 2,5 pouces : CNHL MiniStar 4S 650 70C (« go-to choice for 2–2.5-inch 4S FPV quads ») et Pizza 4S 600 (« Keeps your 2–2.5” build agile ») ;
  - 5 pouces ajouté au 3,5 : BETAFPV 4S 850, BosLipo P7 6S 650 et TheFPV V3 6S 850, d'après leurs pages.

### Résultats
Après les corrections, vérifications lancées en parallèle : types et lint sans erreur, export Android et iOS réussi, dossier supprimé. `npm test -- --maxWorkers=4` : **83 suites, 3 983 tests verts**, aucun dépassement de délai. `expo-doctor` : 19/20 au premier passage (API Expo injoignable), 20/20 relancé seul.

Après le retrait de la TheFPV 4S 850 : types et lint sans erreur, **83 suites, 3 982 tests verts** ; export et `expo-doctor` non relancés (données et fiche seules).

Contre-épreuves, annulées ensuite : `poids_a_10g` permis sur un ESC, deux marges permises ensemble, code retiré d'une Zeee. Un test échoue à chaque fois.

Au premier rendu, deux passages rouges avant un vert (83 suites, 3 974 tests) :
- le premier, juste après l'export : plus de vingt tests d'écran en échec, cause non relevée ;
- le deuxième : le premier test « onglets » de `tests/ui/appli.test.tsx` a dépassé 5 s ; ce fichier rejoué seul, 19 tests verts.

**Non vérifié sur appareil** : aucun écran modifié, mais trois textes de réserve changent sur les fiches de pièces (batteries et trois châssis GEPRC). CI non exécutée. Photos et notices non ouvertes.

## Réponse du PO (2026-12-25) [P]

**Une règle : la marge publiée est montrée telle quelle, avec le même texte pour toutes.** Trois codes, `poids_a_10g`, `poids_a_15g` (nouveau) et `poids_a_20g`, permis pour une **batterie ou un châssis**. Pas de nouveau champ, et les Tattu déjà saisies ne changent pas.

| Clé | Texte |
|---|---|
| `cat.reserve.poids_a_10g` | Poids annoncé à ± 10 g par le fabricant. Pèse la pièce si tu peux. |
| `cat.reserve.poids_a_15g` | Poids annoncé à ± 15 g par le fabricant. Pèse la pièce si tu peux. |
| `cat.reserve.poids_a_20g` | Poids annoncé à ± 20 g par le fabricant. Pèse la pièce si tu peux. |

« La pièce » remplace « ton châssis » et « ta batterie » : le même code sert aux deux.

#### À mettre dans `docs/catalogue.md`, paragraphe « Marge de poids »
> **Marge de poids** : montrée à partir de 10 g pour le quad entier. En dessous, elle reste dans la remarque.
> - **Batterie ou châssis** : `poids_a_10g`, `poids_a_15g` ou `poids_a_20g`, selon la marge **écrite sur la page**. Un seul de ces codes par pièce.
> - Le code de marge **remplace** `poids_approche`, même si la page écrit aussi « approx. » : il dit la même chose, en plus précis. `poids_approche` sert quand aucune marge n'est chiffrée, ou si le poids est douteux pour une autre raison (deux sources qui se contredisent) ; dans ce dernier cas, les deux codes peuvent être posés.
> - **Autre marge de 10 g ou plus** (± 12 g, ± 25 g, ± 10 %) : ne pas arrondir à un code voisin, le texte serait faux. Demander un texte au PO.
> - **Moteur ou hélice** (marge × 4 au-dessus du seuil) : demander un texte au PO.

#### À corriger
| Pièce | Changement |
|---|---|
| Zeee 4S 650, 4S 850 et 6S 650 | `poids_approche` → `poids_a_15g` ; remarque inchangée |
| TheFPV 4S 850 | peut entrer : 110 g, `poids_a_10g`, remarque « Poids annoncé à ± 10 g. ». Son taux C suit la règle du lot : absent si la page plaisante sur le chiffre, comme pour la V3 |
| Tattu à ± 20 g, trois châssis GEPRC à ± 10 g | codes inchangés, seul le texte affiché change |
| CNHL et GNB à ± 3, 5 ou 6 g | rien : sous le seuil |
| GNB 6S 2200 (± 10 g), lot longue distance | `poids_a_10g` le moment venu |

#### Vérifications
- `poids_a_10g` et `poids_a_15g` acceptés pour batterie et châssis, `poids_a_20g` aussi ; refusés ailleurs. Le test qui refuse `poids_a_10g` sur une batterie est à remplacer par un refus sur un ESC.
- Deux codes de marge sur la même pièce : refusé.
- Le poids calculé ne change pas : la réserve informe, elle n'élargit aucun chiffre.

Porteur : rien à trancher.

## Revue + QA (2026-12-25)

**Verdict : vert.** Les 109 batteries sont conformes à leur page, et aucun taux maximal n'est pris pour un taux continu. Trois remarques mineures. Travail relu : commits 7417e40 à a48868d. Ni code ni données modifiés par la QA ; aucun site ouvert, relecture sur les copies de pages du développeur.

### Relecture des données
- **109 pièces sur 109** comparées à leur page par un script écrit à part : S, capacité, poids et taux C sans écart. Aucune pièce existante modifiée. Comptes de la fiche exacts.
- **Taux C** : 85 taux saisis, tous relus dans leur contexte.
  - Aucun ne reprend la valeur que la page donne comme pointe ou maximum. Quand les deux sont publiées, c'est la plus basse qui est saisie.
  - Là où la page ne dit ni « continu » ni « maximum » (TBS, la plupart des Zeee et des GNB, BosLipo, Auline, BETAFPV, Flywoo, TheFPV 4S 650, Pizza 2200, plusieurs Tattu), elle ne présente jamais le chiffre comme un maximum. Même traitement que les pièces déjà au catalogue : le sens « continu » reste une lecture du projet, pas une preuve.
  - Un indice pour la GNB 4S LiHV 850 : phaserfpv.com.au écrit « 120C » sans précision, fpv24.com « 120C kontinuierlich, 240C » en pointe.
  - GEPRC 6S LiHV 1550 : « Max cont. discharge: 60C » ; SLS XTRON : « Dauerentladestrom: max. 40C ». Ce sont bien des taux continus.
  - Les 24 pièces sans taux donnent « non vérifié » au contrôle 8.
- **Tailles** : toutes relues sans les menus des boutiques. Les deux retraits et les trois ajouts du 69c30f8 sont justifiés par les pages, comme le retrait de la TheFPV 4S 850. Beaucoup de pages n'annoncent aucune taille : le classement du projet s'applique alors, il est écrit dans la fiche.
- **Doublons** : aucun. Les Tattu V6 LE sont une édition anniversaire avec sa propre référence. Les Dogcom 1350 UCELL (232 g) et 1350 (218 g) sont deux produits. Les CNHL 4S 850 en XT30 et XT60 ont chacune leur page.
- **40 pièces de boutique** : comprises dans la relecture, sans écart.

### Accès aux sites
`journal.txt` comparé aux `robots.txt` par script : **aucun écart**. Au moins 10 s entre deux demandes sur genstattu.com, au moins 3 s ailleurs, à la seconde près du journal. Aucune adresse interdite demandée, aux règles générales comme à celles des robots d'IA. premium-modellbau.de (5 s) : seul le `robots.txt` a été lu. ovonicshop.com : aucune page.

### Lenteur
Le catalogue n'explique pas les 66 s. Mesures alternées sur le même poste, seul `batterie.json` changeant (version à 111 batteries) :

| | 709 pièces (avant) | 820 pièces (lot) |
|---|---|---|
| `appli.test.tsx`, trois passages | 73, 20 et 18 s | 26, 14 et 31 s |
| Chargement du catalogue, médiane de 14 | 50, 54 et 61 ms | 74, 69 et 64 ms |

L'écart entre deux passages identiques dépasse de loin celui entre les versions : c'est la charge du poste. Le chargement coûte environ 10 à 15 ms de plus, sous Node ; à remesurer sur téléphone si le catalogue grossit encore beaucoup.

### Mineur
- **M1.** Le test « LiHV dans le nom » ne couvre ni GEPRC ni Tattu. Retirer « LiHV » du nom de la GEPRC 6S LiHV 1550 ne fait échouer aucun test. Le nom actuel est juste.
- **M2.** CNHL MiniStar 4S 850 150C XT30 et Lightning 4S LiHV 750 : les seules tailles citées sont 2,5 pouces, et 2,5 à 3 pouces. Le choix de les garder en 3,5 pouces est écrit et défendable (« compact freestyle »), mais moins strict que pour la TheFPV 4S 850. Au PO de dire s'il le garde.
- **M3.** `docs/tickets/043-reserves-catalogue.md` cite encore l'ancien texte de `poids_a_10g`. Historique, sans effet sur l'appli.

### Tests
- Types, lint et export Android et iOS réussis sur a48868d. Suite complète, `--maxWorkers=6` : **83 suites, 3 982 tests verts**, aucun délai dépassé.
- `expo-doctor` : un premier passage a échoué (exp.host injoignable), 20/20 relancé seul.
- **Contre-épreuves**, annulées ensuite, `git diff` vide. Quatrième test du développeur : LiHV retiré d'une GNB, puis ajouté à une CNHL ; il échoue les deux fois. Taux maximal saisi pour une GEPRC Storm, capacité fausse d'une GNB, marge de ± 10 g au lieu de 15 pour une Zeee : un test échoue à chaque fois.
- Aucun test ajouté.

### Non vérifié
- Les pages en ligne, les photos et les notices : seules les copies de texte ont été relues.
- Le poids réel, et s'il comprend câbles et prise (une seule page le dit).
- Essai sur appareil : les trois textes de marge changent sur les fiches de pièces, et n'y ont pas été vus. CI non exécutée.
