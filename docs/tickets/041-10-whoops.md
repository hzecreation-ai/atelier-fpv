# 041-10 — Catalogue élargi : whoops de 65 et 75 mm

- Taille : M — Écran : non — US : CAT-1 (D17). Fiche parent : 041.
- Dépend de : 041-3, 041-6, 041-7. Branche : `feature/041-10-whoops`
- Statut : **terminé** (2026-12-26), revue + QA verte — **Non vérifié sur appareil**

## But
Compléter les châssis, hélices et batteries (1S et 2S) des whoops de 65 et 75 mm. Règles et critères : fiche 041.

## Réalisation (2026-12-25)
**65 pièces ajoutées** : 38 batteries, 20 hélices, 7 châssis. Le catalogue avait déjà 20 batteries, 26 hélices et 18 châssis de ces tailles. Aucune pièce existante modifiée ni déplacée, `versionCatalogue` inchangé.

- **Batteries** : 25 en 1S, 13 en 2S.
- **Sources** : 23 pages de fabricant, 42 de boutique.
- **Réserves** : `poids_approche` 13.
- **Châssis, moins que prévu** : beaucoup de pages de châssis whoop ne publient aucun poids (voir « Pièces laissées de côté »).

### Choix de saisie
- **Poids d'une batterie** : celui d'une seule, même vendue par 2, 4, 5 ou 8. Aucun poids de lot n'a été divisé.
- **Taux continu** : si la page donne deux taux (« 30C/60C »), le plus bas est saisi. Si elle écrit « Discharge Rate » sans préciser, la valeur est saisie, comme au 041-7. Auline : taux lu dans le titre.
- **Tailles des batteries** : celles annoncées par la page ; sinon, d'après les voisines : 1S jusqu'à 350 mAh en 65 mm, 380 mAh dans les deux, 450 mAh et plus en 75 mm ; 2S jusqu'à 450 mAh en 75 mm. Une 2S de 550 mAh ou plus n'entre que si sa page cite les whoops.
- **Hélices** : pouces publiés gardés tels quels ; mm convertis seulement quand la page ne donne qu'eux. Pas des Emax publié en mm, converti aussi.
- **Trous de moteur** : 3 trous sur Ø 6,6 mm saisis [6.6, 6.6], comme les châssis existants.
- **Prise** (BT2.0, PH2.0, A30) : dans le nom seulement pour distinguer deux versions. L'appli ne la contrôle pas.

### Pièces ajoutées et texte des pages
Citations recherchées par script dans les copies des pages : toutes présentes. « ; » sépare deux passages.

#### Batteries
| Pièce | Taille | Poids | Saisi | Texte de la page |
|---|---|---|---|---|
| [Tattu 1S 220 mAh 45C](https://genstattu.com/tattu-220mah-1s-45c-3-7v-lipo-battery-molex-plug-fpv-classic-5pcs/) | 65mm, 75mm | 5,5 g | 1S, 220 mAh, 45C | « Net Weight(±20g): 5.5g/pc » ; « Discharge Rate (C): 45C » ; « Capacity(mAh): 220 » |
| [Tattu 1S 450 mAh 75C](https://genstattu.com/tattu-450mah-3.8v-high-voltage-75c-1s1p-lipo-battery-pack-with-bt-2.0-plug-5pcs/) | 75mm | 12 g | 1S, 450 mAh, 75C | « Net Weight(±20g): 12g for 1pc » ; « Discharge Rate (C): 75C » ; « Capacity(mAh): 450 » |
| [Tattu 1S 550 mAh 75C](https://genstattu.com/tattu-1s-550mah-75c-3-8v-hv-lipo-battery-pack-with-bt-2-0-plug-5pcs/) | 75mm | 15 g | 1S, 550 mAh, 75C | « Net Weight(±20g): 15g/pc » ; « Discharge Rate (C): 75C » ; « Capacity(mAh): 550 » |
| [Tattu R-Line 2S 550 mAh 95C](https://genstattu.com/tattu-550mah-2s-7-4v-long-lipo-battery-xt30-plug-r-line-1-0/) | 75mm, 3po | 33 g | 2S, 550 mAh, 95C | « Net Weight(±20g): 33 » ; « Discharge Rate (C): 95C » ; « Capacity(mAh): 550 » |
| [Tattu R-Line 2S HV 550 mAh 95C](https://genstattu.com/tattu-550mah-2s-7-6v-hv-lipo-battery-long-pack-with-xt30-plug/) | 75mm, 3po | 32 g | 2S, 550 mAh, 95C | « Net Weight(±20g): 32 » ; « Discharge Rate (C): 95C » ; « Capacity(mAh): 550 » |
| [Tattu 2S HV 300 mAh 75C](https://pyrodrone.com/products/tattu-300mah-7-6v-75c-2s1p-lipo-battery-pack-with-jst-phr-plug) | 75mm | 16 g | 2S, 300 mAh, 75C | « Net Weight(±20g) : 16 » ; « Discharge Rate (C): 75C » ; « Max Burst discharge Rate (C): 150 » ; « Voltage(V): 7.6 » |
| [Tattu 1S PH2.0 270 mAh 75C](https://www.unmannedtechshop.co.uk/products/tattu-270mah-3-8v-75c-1s1p-hv-5x-lipobattery-pack-with-jst-phr-2-0-plug-65x-75x-whoop-lipo) | 65mm, 75mm | 6,5 g | 1S, 270 mAh, 75C | « Net Weight (±10g) 6.5 » ; « Discharge Rate (C) 75C » ; « Capacity 270 mAh » ; « BetaFPV 65 /75 » |
| [Tattu 1S BT2.0 270 mAh 95C](https://www.unmannedtechshop.co.uk/products/5pc-tattu-270mah-1s-95c-3-8v-hv-lipo-battery-with-bt2-0-plug) | 65mm | 7 g | 1S, 270 mAh, 95C | « Weight: ~7g » ; « Discharge Rate: 95C » ; « Capacity: 270mAh » |
| [Dogcom 1S 300 mAh 75C](https://www.unmannedtechshop.co.uk/products/dogcom-1s-300mah-75c-hv-bt2-0-lipo-battery) | 65mm | 7,5 g | 1S, 300 mAh, 75C | « Weight: around 7.5g » ; « Continuous Discharge Rate: 75C » ; « Minimum Capacity: 300mAh » |
| [Dogcom 1S 320 mAh 75C](https://www.unmannedtechshop.co.uk/products/dogcom-1s-320mah-75c-hv-bt2-0-lipo-battery) | 65mm | 8,1 g | 1S, 320 mAh, 75C | « Weight: about 8.1g » ; « Continuous Discharge Rate: 75C » ; « Minimum Capacity: 320mAh » |
| [Dogcom 1S 450 mAh 120C](https://www.unmannedtechshop.co.uk/products/dogcom-1s-450mah-120c-hv-bt2-0-lipo-battery) | 75mm | 13,5 g | 1S, 450 mAh, 120C | « A featherlight 13.5g » ; « Max. Continuous Discharge Rate: 120C » ; « Capacity: 450mAh » |
| [Dogcom 1S 550 mAh 150C](https://www.unmannedtechshop.co.uk/products/dogcom-1s-550mah-150c-bt2-0-lipo-battery) | 75mm | 14,5 g | 1S, 550 mAh, 150C | « Weight: about 14.5g » ; « Continuous Discharge Rate: 150C » ; « Capacity: 550mAh » ; « Configuration: 3.7V » |
| [CNHL Pizza 1S 350 mAh 75C](https://www.unmannedtechshop.co.uk/products/cnhl-pizza-series-350mah-3-8v-1s-75c-lipo-battery-with-bt2-0-5pcs) | 65mm | 8 g | 1S, 350 mAh, 75C | « Weight: 8g/each battery » ; « 75C Continual / 150C Burst » ; « Capacity: 350mAh » |
| [CNHL MiniStar 1S 450 mAh 70C](https://www.unmannedtechshop.co.uk/products/4x-cnhl-ministar-hv-450mah-3-8v-1s-70c-lipo-battery) | 75mm | 15 g | 1S, 450 mAh, 70C | « 15g（Including wire and connector） » ; « 70C Continual / 140C Burst » |
| [CNHL MiniStar HV 2S 450 mAh 70C](https://www.unmannedtechshop.co.uk/products/3x-cnhl-ministar-hv-450mah-7-6v-2s-70c-lipo-battery-xt30) | 75mm | 32 g | 2S, 450 mAh, 70C | « 32g/each（Including wire and connector） » ; « 70C Continual / 140C Burst » ; « Capacity 450mAh » |
| [Auline 1S 500 mAh 80C](https://www.unmannedtechshop.co.uk/products/auline-500mah-1s-3-8v-hv-80c-ph2-0-lipo-battery-pack-of-4) | 75mm | 14,3 g | 1S, 500 mAh, 80C | « Weight: 14.3g » ; « AuLine 500mAh 1S 3.8V HV 80C » ; « Capacity: 500mah » |
| [Auline 2S HV 450 mAh 80C](https://www.unmannedtechshop.co.uk/products/auline-450mah-2s-7-6v-hv-80c-xt30-lipo-battery-2-pack) | 75mm | 28 g | 2S, 450 mAh, 80C | « Weight: 28g » ; « AuLine 450mAh 2S 7.6V HV 80C » ; « Capacity: 450mah » |
| [BETAFPV LAVA 1S 550 mAh 75C](https://www.unmannedtechshop.co.uk/products/lava-1s-550mah-75c-battery-4pcs) | 75mm | 14 g | 1S, 550 mAh, 75C | « Weight : 14g » ; « Explosive Discharge Rate of 75C » ; « Ideal for high-performance models like Meteor75 » |
| [BETAFPV BT2.0 1S 300 mAh 30C](https://www.unmannedtechshop.co.uk/products/betafpv-bt2-0-300mah-1s-30c-battery-pack-of-8) | 65mm | 7,59 g | 1S, 300 mAh, 30C | « Weight: 7.59g(1pcs) » ; « Rate: 30C/60C » ; « Capacity: 300mAh » ; « Meteor65 » |
| [BETAFPV BT2.0 1S 550 mAh 40C](https://www.unmannedtechshop.co.uk/products/betafpv-bt2-0-550mah-1s-30c-battery-pack-of-4) | 75mm | 13,99 g | 1S, 550 mAh, 40C | « Weight: 13.99g/pc » ; « Rate: 40C/80C » ; « Capacity: 550mAh » |
| [BETAFPV 2S 300 mAh 45C](https://www.unmannedtechshop.co.uk/products/betafpv-300mah-2s-45c-lipo-battery-2pcs) | 75mm | 18,4 g | 2S, 300 mAh, 45C | « Weight: 18.4g » ; « may vary +/- approx 2g » ; « 300mAh 2S 45C » ; « Mobula 7 » |
| [BETAFPV LAVA 2S LiHV 450 mAh 75C](https://www.unmannedtechshop.co.uk/products/betafpv-450mah-2s-45c-lipo-battery-2pcs) | 75mm | 26,1 g | 2S, 450 mAh, 75C | « Weight: 26.1g » ; « Discharge Rate: 75C » ; « 450mAh (the sweet spot for agile whoops) » ; « 2S LiHV » |
| [BETAFPV LAVA II 2S LiHV 580 mAh 95C](https://www.unmannedtechshop.co.uk/products/lava-2s-550mah-75c-battery-2pcs) | 75mm | 29,2 g | 2S, 580 mAh, 95C | « Weight: 29.2g » ; « Discharge Rate: 95C » ; « 580mAh (The Goldilocks size for 2S whoops) » ; « 7.6V LiHV » |
| [BETAFPV LAVA II 2S LiHV 680 mAh 95C](https://www.unmannedtechshop.co.uk/products/lava-2s-450mah-75c-battery-2pcs) | 75mm | 33,5 g | 2S, 680 mAh, 95C | « Weight: 33.5g » ; « Discharge: 95C » ; « Capacity: 680mAh » ; « still fits your whoop » |
| [Sub250 1S 380 mAh 90C](https://www.unmannedtechshop.co.uk/products/sub250-gnb-1s-380mah-90c-6-pack) | 65mm, 75mm | 9,7 g | 1S, 380 mAh, 90C | « Weight: 9.7g » ; « Max cont. discharge (C-rate/current): 90C » ; « Capacity: 380mAh » |
| [TheFPV 1S 300 mAh 30C](https://www.unmannedtechshop.co.uk/products/thefpv-300mah-1s-hv-4-35v-micro-battery) | 65mm | 7,5 g | 1S, 300 mAh, 30C | « Weight: 7.5g » ; « Discharge Rate: 30C with bursts up to 60C » ; « Capacity: 300mAh » |
| [TheFPV 1S 450 mAh 80C](https://www.unmannedtechshop.co.uk/products/thefpv-450mah-1s-hv-4-35v-micro-battery) | 75mm | 13 g | 1S, 450 mAh, 80C | « Weight: 13g » ; « Discharge Rate: 80C » ; « Capacity: 450mAh » ; « Mobula 7, BetaFPV 75X » |
| [TheFPV 2S HV PH2.0 350 mAh 70C](https://www.unmannedtechshop.co.uk/products/thefpv-350mah-2s-70c-hv-4-35v-micro-battery-ph2-0) | 75mm | 16 g | 2S, 350 mAh, 70C | « Weight: 16g +-5% » ; « 70C for constant discharge » ; « tiny whoop quadcopters » |
| [TheFPV 2S LiHV 380 mAh 90C](https://www.unmannedtechshop.co.uk/products/thefpv-380mah-2s-90c-hv-4-35v-micro-battery-xt30) | 75mm | 22 g | 2S, 380 mAh, 90C | « Weight: 22g » ; « Discharge Rate: 90C » ; « 2S brushless whoops » ; « 7.6V (LiHV) » |
| [Flywoo Explorer 1S 450 mAh 80C](https://www.unmannedtechshop.co.uk/products/flywoo-explorer-450mah-1s-80c-4pc-battery) | 65mm, 75mm | 12 g | 1S, 450 mAh, 80C | « Weight: ~12 g per cell » ; « 80 C continuous » ; « 65–85 mm builds » |
| [Flywoo Explorer 1S V2 750 mAh 80C](https://www.unmannedtechshop.co.uk/products/4pcs-explorer-1s-750mah-hv-v2-a30-plug) | 75mm | 17 g | 1S, 750 mAh, 80C | « Weight: 17g » ; « Discharge Rate: 80C » ; « Minimum Capacity: 750mAh » |
| [NewBeeDrone Nitro Nectar Gold 1S 300 mAh 40C](https://www.unmannedtechshop.co.uk/products/4-pack-newbeedrone-nitro-nectar-gold-300mah-1s-hv-lipo-battery-with-gnb27) | 65mm | 9,19 g | 1S, 300 mAh, 40C | « 9.19g (+/-1%) » ; « Continuous Discharge Rate: 40C » ; « Maximum Discharge Rate: 80C » |
| [Happymodel 1S 300 mAh 30C](https://www.unmannedtechshop.co.uk/products/300mah-1s-hv-30c-lipo-battery-for-moblite6-and-mobula-6) | 65mm | 6,5 g | 1S, 300 mAh, 30C | « Weight: 6.5g » ; « Continuous Discharge Rate: 30C » ; « Capacity:300mAh » ; « for Moblite6 and Mobula 6 » |
| [GNB A30 1S 660 mAh 90C](https://pyrodrone.com/products/gaoneng-gnb-1s-660mah-90c-3-8v-hv-li-po-battery-for-whoop-micro-a30-cabled) | 75mm | 15,5 g | 1S, 660 mAh, 90C | « Net Weight: 15.5g (+/-1g) » ; « Discharge Rate: 90C » ; « Capacity: 660mAh » |
| [GNB A30 1S 720 mAh 100C](https://pyrodrone.com/products/gaoneng-gnb-1s-720mah-100c-3-8v-hv-li-po-battery-a30-cable) | 75mm | 18,5 g | 1S, 720 mAh, 100C | « Net Weight: 18.5g (+/-1g) » ; « Discharge Rate: 100C » ; « Capacity: 720mAh » |
| [GNB HV 2S 380 mAh 90C](https://pyrodrone.com/products/gaoneng-gnb-380mah-2s-7-6v-hv-90c-lipo-battery-xt30) | 75mm | 22 g | 2S, 380 mAh, 90C | « Weight: 22g (+/-1g) » ; « Max cont. discharge (C-rate/current): 90C » ; « 380mah 2S 7.6V HV » |
| [GNB HV 2S 450 mAh 80C](https://pyrodrone.com/products/gnb-2s-450mah-hv-80c-xt30-lipo-battery) | 75mm | 28 g | 2S, 450 mAh, 80C | « Weight 28g (+/-1g) » ; « Max cont. discharge (C-rate/current) 80C » ; « GNB 2S 450mah HV 80C » |
| [Pyrodrone Hyperjuice 1S 300 mAh 60C](https://pyrodrone.com/products/pyrodrone-hyperjuice-300mah-3-8v-1s-60c-hv-a30-cabled) | 65mm | 8 g | 1S, 300 mAh, 60C | « Net Weight: 8g (+/-0.5g) » ; « Discharge Rate: 60C » ; « Capacity: 300mAh » |

#### Hélices
| Pièce | Taille | Poids | Saisi | Texte de la page |
|---|---|---|---|---|
| [HQProp Ultralight Whoop 1.2x1x2](https://hqprop.com/hq-ultralight-whoop-prop-12x131mm-grey-2cw2ccw-pc-1mm-shaft-p0515.html) | 65mm | 0,1 g | 1,2 x 1, 2 pales | « Propeller Diameter : 1.2 inch(31mm) » ; « Pitch : 1 ; Blades : 2 » ; « Weight : 0.1g » |
| [HQProp Ultralight Whoop 1.2x1x3](https://hqprop.com/hq-ultralight-whoop-prop-12x1x331mm-2cw2ccw-pc-1mm-shaft-p0498.html) | 65mm | 0,15 g | 1,22 x 1, 3 pales | « Propeller Diameter : 1.22 inch(31mm) » ; « Pitch : 1 ; Blades : 3 » ; « Weight : 0.15g » |
| [HQProp Ultralight Whoop 1.2x1.1x3](https://hqprop.com/hq-ultralight-whoop-prop-12x11x331mm-2cw2ccw-pc-1mm-shaft-p0401.html) | 65mm | 0,16 g | 1,22 x 1,1, 3 pales | « Propeller Diameter : 1.22 inch(31mm) » ; « Pitch : 1.1 ; Blades : 3 » ; « Weight : 0.16g » |
| [HQProp Ultralight Whoop 1.2x0.9x4](https://hqprop.com/hq-ultralight-whoop-prop-12x09x431mm-grey-2cw2ccw-pc-1mm-shaft-p0461.html) | 65mm | 0,22 g | 1,22 x 0,9, 4 pales | « Propeller Diameter : 1.22 inch(31mm) » ; « Pitch : 0.9 ; Blades : 4 » ; « Weight : 0.22g » |
| [HQProp Micro Whoop 31mm x4](https://hqprop.com/hq-micro-whoop-prop-31mmx4-2cw2ccw-poly-carbonate-1mm-shaft-p0254.html) | 65mm | 0,27 g | 1,22 x 1, 4 pales | « Propeller Diameter : 1.22 inch(31mm) » ; « Pitch : 1 ; Blades : 4 » ; « Weight : 0.27g » |
| [HQProp Ultralight Whoop 1.4x1x2](https://hqprop.com/hq-ultralight-whoop-prop-14x135mm-grey-2cw2ccw-pc-p0509.html) | 65mm | 0,13 g | 1,4 x 1, 2 pales | « Propeller Diameter : 1.4 inch (35mm) » ; « Pitch : 1 ; Blades : 2 » ; « Weight : 0.13g » |
| [HQProp Ultralight Whoop 1.4x0.9x3](https://hqprop.com/hq-ultralight-whoop-prop-14x09x335mm-grey-2cw2ccw-pc-1mm-shaft-p0503.html) | 65mm | 0,2 g | 1,4 x 0,9, 3 pales | « Propeller Diameter : 1.4 inch (35mm) » ; « Pitch : 0.9 ; Blades : 3 » ; « Weight : 0.2g » |
| [HQProp Ultralight Whoop 1.4x1.1x3](https://hqprop.com/hq-ultralight-whoop-prop-14x11x335mm-2cw2ccw-pc-p0242.html) | 65mm | 0,2 g | 1,4 x 1,1, 3 pales | « Propeller Diameter : 1.4 inch (35mm) » ; « Pitch : 1.1 ; Blades : 3 » ; « Weight : 0.2g » |
| [HQProp Ultralight Whoop 1.6x1x2](https://hqprop.com/hq-ultralight-whoop-prop-16x140mm-grey-2cw2ccw-poly-carbonate-1mm-shaft-p0504.html) | 75mm | 0,2 g | 1,6 x 1, 2 pales | « Propeller Diameter : 1.6 inch(40mm) » ; « Pitch : 1 ; Blades : 2 » ; « Weight : 0.2g » |
| [HQProp Micro Whoop 40mm x2](https://hqprop.com/hq-micro-whoop-prop-40mmx2-2cw2ccw-poly-carbonate-1mm-shaft-p0288.html) | 75mm | 0,24 g | 1,57 x 1, 2 pales | « Propeller Diameter : 40mm » ; « Pitch : 1 ; Blades : 2 » ; « Weight : 0.24g » |
| [HQProp Ultralight Whoop 1.6x1.1x3](https://hqprop.com/hq-ultralight-whoop-prop-16x11x340mm-2cw2ccw-poly-carbonate-p0577.html) | 75mm | 0,28 g | 1,57 x 1,1, 3 pales | « Propeller Diameter : 40mm » ; « Pitch : 1.1 ; Blades : 3 » ; « Weight : 0.28g » |
| [HQProp Micro Whoop 1.6x1.6x4](https://hqprop.com/hq-micro-whoop-prop-16x16x4-40mm-shaft-2cw2ccw-abs-1mm-15mm-p0034.html) | 75mm | 0,31 g | 1,6 x 1,6, 4 pales | « Propeller Diameter : 1.6 inch(40MM) » ; « Pitch : 1.6 ; Blades : 4 » ; « Weight : 0.31g » |
| [HQProp Micro Whoop 1.8x1.4x2](https://hqprop.com/hq-micro-whoop-prop-18x1445mm-grey-2cw2ccw-poly-carbonate-15mm-shaft-p0409.html) | 75mm | 0,25 g | 1,8 x 1,4, 2 pales | « Propeller Diameter : 1.8 inch(45mm) » ; « Pitch : 1.4 ; Blades : 2 » ; « Weight : 0.25g » |
| [HQProp Ultralight Whoop 1.8x1.2x3](https://hqprop.com/hq-ultralight-whoop-prop-18x12x345mm-2cw2ccw-poly-carbonate-p0579.html) | 75mm | 0,33 g | 1,8 x 1,2, 3 pales | « Propeller Diameter : 1.8inch(45mm) » ; « Pitch : 1.2 ; Blades : 3 » ; « Weight : 0.33g » |
| [HQProp Ultralight Whoop 1.8x1.3x3](https://hqprop.com/hq-ultralight-whoop-prop-18x13x345mm-grey-2cw2ccw-poly-carbonate-15mm-shaft-p0474.html) | 75mm | 0,35 g | 1,8 x 1,3, 3 pales | « Propeller Diameter : 1.8inch(45MM) » ; « Pitch : 1.3 ; Blades : 3 » ; « Weight : 0.35g » |
| [HQProp Ultralight Whoop 1.8x1.1x4](https://hqprop.com/hq-ultralight-whoop-prop-18x11x445mm-grey-2cw2ccw-poly-carbonate-15mm-shaft-p0517.html) | 75mm | 0,4 g | 1,8 x 1,1, 4 pales | « Propeller Diameter : 1.8inch(45mm) » ; « Pitch : 1.1 ; Blades : 4 » ; « Weight : 0.4g » |
| [Gemfan 35mmS-2](https://webleedfpv.com/products/gemfan-35mms-propeller-pc-2-blade-1mm-shaft) | 65mm | 0,17 g | 1,38 x 0,96, 2 pales | « Prop Diameter : 35mm » ; « Pitch: 0.96in » ; « Weight: 0.17g » ; « PC 2 Blade » |
| [Gemfan 35mmS-3](https://webleedfpv.com/products/gemfan-35mms-propeller-pc-3-blade-1mm-shaft) | 65mm | 0,22 g | 1,38 x 0,96, 3 pales | « Prop Diameter : 35mm » ; « Pitch: 0.96in » ; « Weight: 0.22g » ; « PC 3 Blade » |
| [Emax Avan Tinyhawk 40mm x3](https://shop.emaxmodel.com/products/2-pairs-emax-tinyhawk-indoor-fpv-racing-drone-spare-part-avan-3-blade-propeller-diameter-40mm) | 75mm | 0,5 g | 1,57 x 0,91, 3 pales | « Diameter: 40mm » ; « Blades: 3 » ; « Pitch: 23mm » ; « Weight: 0.5 g » |
| [Emax Avan TH Turtlemode 40mm x4](https://shop.emaxmodel.com/products/2-pairs-emax-tinyhawk-indoor-fpv-racing-drone-spare-part-avan-th-turtlemode-propeller-4-blade-40mm) | 75mm | 0,63 g | 1,57 x 1,22, 4 pales | « Diameter: 40mm » ; « Blades: 4 » ; « Pitch: 31mm » ; « Weight: 0.63 g » |

#### Châssis
| Pièce | Taille | Poids | Saisi | Texte de la page |
|---|---|---|---|---|
| [BETAFPV Air65 Champion](https://webleedfpv.com/products/air65-champion-65mm-whoop-frame) | 65mm | 2,2 g | `helice_conseillee_po` 1.22 ; `entraxe_moteur_mm` [6.6, 6.6] ; `entraxes_pile_mm` [[25.5, 25.5]] | « Weight: 2.20g » ; « Motor Mounting: 3-M1.4-6.6mm » ; « Flight Controller Mounting Hole: 25.5×25.5mm » ; « Propellers 31mm props » |
| [BETAFPV Meteor65 Pro II](https://pyrodrone.com/products/betafpv-meteor65-pro-ii-brushless-whoop-frame-choose-color) | 65mm | 4,6 g | `entraxe_moteur_mm` [6.6, 6.6] ; `entraxes_pile_mm` [[26, 26]] | « Weight: 4.60g » ; « Motor Mounting Hole: 3-M1.4-φ6.6mm » ; « FC Mounting Hole: 26*26mm » ; « Wheelbase: 70mm » |
| [NewBeeDrone Cockroach V2 65 Super-Durable](https://webleedfpv.com/products/newbeedrone-v2-cockroach-brushless-super-durable-frame-65mm) | 65mm | 3,71 g | poids seul | « Total weight 3.71g » ; « NewBeeDrone V2 Cockroach Brushless Super-Durable Frame 65mm » |
| [Flywoo Firefly16 1S Nano Baby V3](https://newbeedrone.com/products/flywoo-firefly16-18-1s-nano-baby-v3-frame-kit) | 75mm | 7,9 g | `helice_conseillee_po` 1.57 ; `entraxe_moteur_mm` [6.6, 6.6] ; `entraxes_pile_mm` [[25.5, 25.5]] | « 7.9g(16) / 8g(18) » ; « 40mm x3 (16 ) » ; « 25.5x25.5mm » ; « Motor Position 6.6mm » |
| [Flywoo Firefly18 1S Nano Baby V3](https://pyrodrone.com/products/flywoo-firefly18-1s-nano-baby-v3-o4-frame-kit) | 75mm | 8 g | `helice_conseillee_po` 1.77 ; `entraxe_moteur_mm` [6.6, 6.6] ; `entraxes_pile_mm` [[25.5, 25.5]] | « Weight: 8g » ; « Flight Control Mounting Pattern: 25.5mm x 25.5mm » ; « 6.6mm triangular configuration » ; « 45mm 2-blade variants » |
| [Sub250 NF16](https://pyrodrone.com/products/sub250-nf16-1-6-micro-freestyle-fpv-drone-frame) | 75mm | 8,3 g | `helice_conseillee_po` 1.57 ; `entraxe_moteur_mm` [6.6, 6.6] ; `entraxes_pile_mm` [[25.5, 25.5]] | « Weight: 8.3g (including 3D print) » ; « FC mounting holes: 25.5mm x 25.5mm » ; « Motor mounting holes: 3-M1.4-EQS-Ø6.6 » ; « Propeller size: 40mm » ; « NF16 75mm » |
| [iFlight Alpha A75](https://pyrodrone.com/products/iflight-alpha-a75-hd-digital-analog-whoop-frame) | 75mm | 11,3 g | `helice_conseillee_po` 1.6 ; `entraxes_pile_mm` [[25.5, 25.5]] ; `formats_camera` ['nano'] | « Weight: 11.3g (without battery) » ; « FC pattern: 25.5*25.5mm » ; « FPV cam spacing: 14mm » ; « 1.6inch whoop frames » |

### Points d'attention pour la revue
- **Marge plus grande que la moitié du poids** : six Tattu à ± 20 g (5,5 à 33 g) et une à ± 10 g (6,5 g) portent `poids_approche` ; la marge est dans la remarque. Règle du PO, ajoutée à `docs/catalogue.md`.
- **BETAFPV LAVA II 2S 580 et 680** : l'adresse de la page est celle de l'ancienne LAVA 550 ou 450, mais le titre, la fiche et le poids sont ceux de la LAVA II. Même chose pour la LAVA 2S 450, dont l'adresse dit 45C.
- **BETAFPV BT2.0 1S 550** : 30C dans l'adresse, « 40C/80C » dans la fiche. 40C saisi.
- **Tattu R-Line 2S 550 et 550 HV** : la page cite « 3 inch Toothpick size Quad, Tiny Whoop » : classées en 75 mm et 3 pouces.
- **iFlight Alpha A75** : « Weight: 11.3g (without battery) » pour un châssis livré avec deux coques. On ne sait pas ce que le poids comprend : `poids_approche`.
- **BETAFPV Air65 Champion (2,20 g)** : la boutique la vend à côté de l'édition weBLEEDfpv (2,08 g), déjà au catalogue. La remarque de cette dernière demandait si c'était la même version : ce sont deux articles. Remarque existante non modifiée.
- **BETAFPV Meteor65 Pro II** : empattement réel de 70 mm, rangé en 65 mm comme son nom.
- **HQProp 0,1 g (1.2x1x2)** : exactement la borne basse de plausibilité. Bornes inchangées.
- **Test existant modifié** : dans `verification.test.ts`, la recherche des Tattu à ± 20 g écarte les marges démesurées ; leur nombre reste à 32. Un test vérifie la règle des marges démesurées.

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| Châssis Fractal 65, 65 Lite, 65 Pro, 75, 75 Lite, 75 Pro Max ; weBLEEDfpv Crown 75 | la page ne donne que le poids d'un quad monté, ou aucun |
| Châssis Flywoo FlyLens 75, Happymodel Mobula6 Race HD, Emax Tinyhawk 75 mm et Tinyhawk II, Sub250 Nimble65 | poids non publié en texte |
| NewBeeDrone Cockroach 65 Super-Durable, première version | mêmes 3,71 g et même texte que la V2, qui est entrée |
| Tattu 1S 300 75C BT2.0 | 40,25 g chez Tattu, 57 g chez Unmanned Tech : poids du lot, sans poids d'une batterie |
| Tattu 1S 300 75C PH2.0 | [16 g](https://genstattu.com/tattu-300mah-1s-75c-3-8v-hv-lipo-battery-jst-phr-2p-plug-fpv-classic/), même poids et mêmes dimensions que la 2S 300 : sans doute recopié |
| Pyrodrone Hyperjuice 1S 380 | 8 g, comme la 300 mAh de la même gamme : un des deux poids est faux |
| Auline 1S 450, Emax 1S 450 et 1S 320, weBLEEDfpv 1S 300 et 450 | poids non publié |
| Tattu R-Line 1S 500 | annoncée pour des quads de 100 à 180 mm |
| 2S : Tattu 650 et 750 HV, CNHL 550, Auline 500, Flywoo Explorer 550, BETAFPV BT3.0 550 | aucune mention des whoops, ou annoncées pour 2 pouces : 041-12 |
| Dogcom 1S 300, 320 et 450 en PH2.0 | même batterie, autre prise ; pages non lues |
| HQProp 1.6x1x3 (P0456) | en attente : voir la question ouverte sur la « 40mm x3 » |
| NewBeeDrone Azi 40 mm | 1,15 g pour les quatre, pas de poids d'une seule. Azi 31 mm : aucun poids |
| Gemfan 45 mm deux pales | poids non publié |

### À lire par le porteur
1. **Le pas de l'hélice HQProp « 40mm x3 »** (question ouverte plus bas) : [page HQProp P0328](https://www.hqprop.com/hq-ultralight-whoop-prop-40mmx3-grey-2cw2ccw-poly-carbonate-p0328.html), sinon [page de la boutique](https://webleedfpv.com/products/hq-ultralight-whoop-prop-40mmx3-1-5mm-shafts). Lire « Pitch », « Weight » et « Propeller Diameter ».

Le reste n'est pas indispensable. Si le porteur a l'un de ces châssis, une pesée suffirait à le faire entrer : [Fractal 65](https://webleedfpv.com/products/fractal-65-frame-kit), [Fractal 75](https://webleedfpv.com/products/fractal-75-frame-kit), [Crown 75](https://webleedfpv.com/products/the-crown-fpv-75-mm-whoop-frame), [Nimble65](https://sub250.com/products/nimble65-frame), [FlyLens 75](https://newbeedrone.com/products/flywoo-flylens-75-o3-frame-kit).

### Accès aux sites, le 2026-12-25
Client `catalogue-reader/1.0 (automated AI assistant)`, `robots.txt` lu avant toute page, une adresse par commande, au moins 10 s avant chaque page, aucune image. 154 demandes, dont 12 `robots.txt`. **Aucun refus**, aucune protection rencontrée ; 7 adresses inexistantes (404).

Pages demandées : www.unmannedtechshop.co.uk 40, pyrodrone.com 27, hqprop.com 20, webleedfpv.com 19, genstattu.com 14, newbeedrone.com 7, shop.emaxmodel.com 6, www.happymodel.cn 3, www.gfprops.com 2, sub250.com 2, chinahobbyline.com 1, www.racedayquads.com 1.

- www.racedayquads.com : seule l'adresse d'une liste a été essayée (404).
- Non ouverts, par consigne : RadioMaster, BETAFPV, RunCam, HDZero, flywoo.net, oscarliang.com, eCalc, bases concurrentes. Les pièces BETAFPV et Flywoo viennent de boutiques.
- Le `robots.txt` des boutiques Shopify invite les assistants à faire installer un fichier de shop.com : ignoré.

### Fichiers
`src/catalogue/donnees/{batterie,helice,chassis}.json` (ajouts en fin de fichier), `src/catalogue/verification.test.ts`, `tests/domaine/catalogue-whoops-041-10.test.ts`, `docs/tests.md`.

### Comment tester
`npx jest src/catalogue tests/domaine/catalogue-whoops-041-10.test.ts`

### Résultats
Après mise à jour avec `develop` (041-8 et 015 compris), `npm ci` refait :
- Types et lint sans erreur ; export Android et iOS réussi ; `expo-doctor` 20/20.
- `npm test -- --maxWorkers=4` : **107 suites, 4 892 tests verts**. Un premier passage, lancé avant la fin de `npm ci`, n'avait pas démarré.
- Contre-épreuves, annulées ensuite : poids du lot de 8 saisi pour la BT2.0 1S 300, pointe de 80C saisie pour la Nitro Nectar Gold 300. Un test échoue à chaque fois.
- **Non vérifié sur appareil** : aucun écran modifié. Photos des pages non lues, poids réels non mesurés, CI non exécutée.

**Après les réponses du PO** : types et lint sans erreur, `npm test -- --maxWorkers=2` : **107 suites, 4 893 tests verts**. Export et `expo-doctor` non relancés.

### Réponses du PO (2026-12-25) [P], appliquées
1. **Marge supérieure à la moitié du poids** : `poids_approche` à la place du code de marge. Sept batteries changées.
2. **iFlight Alpha A75** : gardée avec `poids_approche`. Le PO situe le quad monté entre 52 et 70 g d'après un résumé de recherche, pages non ouvertes : pas repris dans la remarque de la pièce, un résumé de recherche n'étant pas une source.
3. **HQProp** : le PO déduit que la « 40mm x3 » du catalogue (pas 1) est en fait la 1.6x1.1x3. Correction prévue seulement si une copie de page le prouve : **ce n'est pas le cas**, rien n'est changé.

### Question ouverte : HQProp « 40mm x3 »
Les copies de pages du 041-6 et du 041-10 ont été fouillées : aucune ne contient la page P0328 ni la fiche de la boutique. Les listes de la boutique donnent seulement le nom « 40MMX3 - 1.5MM Shafts », sans pas.

| Si la page P0328 écrit | Alors |
|---|---|
| pas 1,1 et 0,28 g | corriger la « 40mm x3 » (nom, pas, source), retirer la 1.6x1.1x3 (P0577), ajouter la 1.6x1x3 (P0456 : pas 1, 3 pales, 0,25 g) |
| pas 1 | garder la « 40mm x3 » et la 1.6x1.1x3 ; décider pour la 1.6x1x3 |

En attendant, la « 40mm x3 » et la 1.6x1.1x3 restent toutes les deux au catalogue, avec le même poids et un pas différent.

## Revue + QA (2026-12-26)

**Verdict : vert.** Les 65 pièces sont conformes à leur page, sans faux « ok » dû au lot. Quatre remarques mineures et un bug antérieur, BUG-016. Travail relu : b48436b et 5029b39, avec `develop` (84d96f0). Ni code ni données modifiés par la QA ; aucun site ouvert, relecture sur les copies de pages.

### Relecture des données
- **38 batteries** : S, capacité, poids et taux relus dans leur contexte. Tous les poids sont ceux d'une seule batterie, y compris dans les lots de 2 à 8.
- **Taux C** : 16 pages donnent un taux continu et une pointe ; c'est toujours le continu qui est saisi. Les autres ne donnent qu'un chiffre, jamais présenté comme un maximum bref. LAVA 1S 550 : « Explosive Discharge Rate of 75C » est un titre, la fiche technique écrit 75C seul.
- **Trois LAVA 2S à l'adresse trompeuse** : sûres, elles restent. Titre, description, capacité, poids, taux et contenu du lot décrivent le même produit sur chaque page. La page de la 680 donne aussi « 4.3g heavier than the 580mAh », ce qui confirme 33,5 et 29,2 g. L'adresse est un reste de l'ancien article.
- **20 hélices et 7 châssis** : aucun écart. Poids d'une seule hélice partout.
- **Doublons** : aucun. Les pièces proches diffèrent par le taux, la prise, la tension ou la gamme. Aucune pièce existante modifiée.

### Compléments du PO
- Sept batteries en `poids_approche`, marge dans la remarque. Toutes les Tattu ont leur marge en remarque, sauf la BT2.0 270, dont la page écrit « ~7g » sans marge.
- La recherche « à ± 20 g » n'écartait aucune batterie, mais laissait passer une remarque formulée autrement et sans code. Test resserré par la QA.
- Le nouveau test attrape un oubli de code et un retour à `poids_a_20g` ou `poids_a_10g`.
- **HQProp « 40mm x3 » et 1.6x1.1x3** : contrôles, poussée et temps de vol identiques sur 8 160 builds de 75 mm. Aucun essai de moteur ne porte sur ces dimensions. Pas de faux résultat en attendant la page P0328, absente des copies.

### Calculs
- **Faux « ok »** : 27 moteurs, 46 hélices, 58 batteries, 25 châssis, cartes de whoop et caméras croisés avec les pièces du lot, comparés à une règle réécrite à part. Seuls écarts : la tolérance de 0,5 mm entre piles 25,5 et 26, voulue (ticket 004), et BUG-016.
- **Temps de vol** : 3 à 8 min en freestyle, 5 à 13 min en vol calme, dans la continuité des batteries déjà présentes. Toujours « très approximatif ».
- **Repères KV** : justes, sauf pour les hélices de 35 mm écrites « 1.4 inch » (BUG-016).

### Accès aux sites
154 demandes comparées aux `robots.txt` : aucune adresse interdite, au moins 10 s avant chaque page.

### Mineur
- **M1.** [BUG-016](BUG-016-kv-helices-35-mm.md) : une hélice « 1.4 inch (35mm) » est jugée comme une 36 mm. Fausses alertes en 1S, deux faux « ok » en 2S. Deux Gemfan déjà présentes l'avaient ; le lot en ajoute trois. Saisie conforme à `docs/catalogue.md` : c'est la règle qui est à revoir.
- **M2.** Tattu 1S 450 : rangée en 75 mm seulement, alors que sa page cite aussi le Meteor65.
- **M3.** « HV » ou « LiHV » est dans le nom des 2S, pas dans celui des 1S, comme pour les 1S déjà présentes. Sans effet sur les calculs.
- **M4.** Le test « pas la pointe » ne couvrait que 6 des 16 batteries à deux taux. Complété par la QA.

### Tests
- **113 suites, 5 054 tests verts** (`--maxWorkers=2`), types et lint sans erreur, export Android et iOS réussi, `expo-doctor` 20 sur 20.
- Contre-épreuves, annulées ensuite : poids du lot de 8, pointe au lieu du continu, S faux, poids de quatre hélices, entraxe du NF16, codes de marge oubliés ou remis. Toutes font échouer un test. Les pointes de la BETAFPV 2S 300, de la TheFPV 350 et de la CNHL Pizza passaient : cas ajoutés depuis.

### Non vérifié
- Poids réels, photos des pages, essai sur appareil (aucun écran dans ce ticket) et CI.

## Correction du BUG-021 (2026-12-26)
Huit moteurs GTS V3, présents avant ce lot, n'ont plus ni essai ni courant maximal : 0802 (22000, 25000 et 27000KV), 1002 (14000, 19000 et 22000KV) et 1003 (18000 et 22000KV). Leur rapport poussée/poids s'affiche « donnée manquante », ESC et décharge « non vérifié ». Aucune pièce du 041-10 ne change.
