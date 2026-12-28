# 041-15 — Catalogue : châssis, hélices et moteurs de 7 pouces

- Taille : M — Écran : non (données ; le filtre « 7 pouces » vient du 041-16) — US : CAT-1 (D17, D21). Fiche parent : 041.
- Dépend de : 041-14a, 041-12, 041-13, 041-16 (taille `7po`). Branche : `feature/041-15-7-pouces`
- Statut : **revue + QA verte** (2026-12-27), SE 2807 tranché, **fusionné dans `develop`** — **Non vérifié sur appareil**

## But
Rendre possible un build complet de 7 pouces. Règles : fiches 041, 041-6, 041-8, 041-12 et 041-14, `docs/catalogue.md`.

## Réalisation (2026-12-27)
**68 pièces ajoutées** : 21 châssis, 17 hélices, 30 moteurs. Aucune pièce existante modifiée ; `versionCatalogue` inchangée.

- **`develop` réuni** (041-16 définitif, BUG-039, 041-18, règle du 064). La taille `7po`, le filtre et le diamètre maximal de 7,4 pouces viennent du 041-16.
- **Préalable 12S (045)** : les bornes étaient déjà livrées par le 041-14a. Ajout d'un test sur la FC H743 Pro, dans un commit séparé.
- **Sources** : 52 pièces d'une page de fabricant, 16 d'une page de boutique (HobbyRC, Rotorama).

### Châssis
Poids en grammes, hélice en pouces, entraxes en millimètres.

| Châssis | Poids | Hélice | Moteur | Pile | Caméra | Réserves | Texte de la page |
|---|---|---|---|---|---|---|---|
| [DeepSpace ROC 7](https://www.hobbyrc.co.uk/deepspace-roc-7-frame) | 300 | 7,5 max | 19 | 20 et 30,5 | micro, 20mm | `poids_approche` | « - Weight: Approximately 300g » ; « - Maximum propeller size: 7.5inch » ; « - Motor mounting pattern: 19×19mm, M3 » ; « - Flight controller/ESC mounting: 20×20mm and 30.5×30.5mm, M3 » ; « - Camera mounting width: 19mm or 20mm, M2 » |
| [Foxeer Aura 7 V3](https://www.hobbyrc.co.uk/foxeer-7-aura-long-range-frame) | 183,5 | 7 | absent | 30,5 | micro, 20mm | `poids_sans_tpu` | « Foxeer Aura V3 7" long range frame » ; « one 30.5x30.5mm and the rear 20x20mm or 30.5x30.5mm » ; « - Camera size 19x19mm & 20x20mm » ; « - Weight Weight 183.5g (excluded TPU Kit) » |
| [Foxeer MEGA DC 7](https://www.hobbyrc.co.uk/foxeer-mega-dc-7-frame) | 221 | 7 | absent | 30,5 | micro, 20mm | `poids_sans_tpu` | « - Weight: 221g (Excluded TPU) » ; « The frame can handle 7-inch propellers » ; « - Middle Mouting Hole: 30.5x30.5mm » ; « - Rear Mouting Hole: 20x20/25.5*25.5/30.5x30.5mm » ; « - Camera Size: 19x19/20x20mm » |
| [GEPRC LC75 V3](https://www.hobbyrc.co.uk/geprc-lc75-v3-7-frame) | 266 | 7,5 max | 16 et 19 | 30,5 | micro, 20mm | – | « - Weight: 266g » ; « - Recommended propeller size: 7-7.5inch » ; « - Motor mounting hole: 16mm*16mm / 19mm*19mm » ; « - FC mounting hole: 30.5mm*30.5mm » ; « - VTX mounting hole:20mm*20mm / 25.5mm*25.5mm » ; « - Camera mounting hole: 19mm / 20mm » |
| [GEPRC Mark4 7](https://geprc.com/product/gep-mark4-frame/) | 121 | 7 | 16 et 19 | 30,5 et 20 | micro | – | « Item name：Mark 4-7 Frame type：H type Propeller : 7inch » ; « Weight：121g » ; « - Weight: 121g » ; « There are 30.5*30.5 and 20*20 flight control holes » ; « - Stack mounting pattern: 30.5x30.5mm M3 and 20x20mm M2 » ; « - Motor mounting pattern: 16x16mm and 19x19mm » ; « - Camera compatibility: Micro size 19mm » |
| [iFlight AOS 7 V5](https://shop.iflight.com/AOS-7-V5-Frame-Kit-Pro2311) | 325 | 7 | 19 | 20 et 30,5 | micro, 20mm | – | « Weight: 325g » ; « user-friendly 7” FPV frame » ; « Flight Stack Mounting: 20*20 Φ3mm / 30*30 Φ3mm » ; « Motor Mounting: 19x19mm -φ3 » ; « accommodates all 19-20mm cameras » |
| [iFlight AOS UL7 V5](https://shop.iflight.com/AOS-UL7-V5-FPV-Frame-Kit-Pro2310) | 230 | 7 | 16 et 19 | 20 et 30,5 | micro, 20mm | – | « Weight: 230g » ; « delivering a 7” frame » ; « Flight Stack Mounting: 20*20 Φ3mm / 30*30 Φ3mm » ; « Motor Mounting: 16x16mm/19x19mm -φ3 » ; « accommodates all 19-20mm cameras » |
| [KD Drones KD7](https://www.hobbyrc.co.uk/kd-drones-kd7-quad-frame) | 263 | 7 | 16 et 19 | 30,5 | absent | – | « - Weight: 263g (+35g if you use the battery plate) » ; « KD7 is a 7" X4/X8 cinelifter » ; « - 3x 30.5x30.5 positions (2 can be used at once), 20x20, 25.5x25.5 VTX mounting » ; « - 16x16 and 19x19 Motor pattern » |
| [Axisflying Manta 7 True X](https://www.axisflying.com/products/axisflying-manta7-fpv-freestyle-ture-x-frame-kit-long-range-drone) | 183 | 7 max | 16 et 19 | 20 et 30,5 | micro, 20mm | – | « Weight: 183±5g » ; « Props: Max 7.0inch » ; « The stack mounting is compatible with 20*20MM and 30.5*30.5MM » ; « The motor mounting holes are M3*16/19mm » ; « compatible with 19-20MM wide FPV camera » |
| [iFlight SH CineLR 7 O4](https://shop.iflight.com/SH-CineLR-7-O4-Frame-Kit-Pro2292) | 336 | absent | 19 | 20 et 30,5 | absent | – | « SH CineLR 7 » ; « Weight: 336g±5g » ; « Flight Stack Mounting: 20*20/Φ3mm 30*30/Φ3mm » ; « Motor Mounting: 19*19/Φ3mm » ; « VTX Mounting: 25.5*25.5/Φ2mm » |
| [iFlight Specter 7](https://shop.iflight.com/Specter-7-Frame-Kit-Pro2342) | 315 | absent | 19 | 30,5 | absent | – | « Specter 7 » ; « Weight: 315g » ; « Flight controller Mounting: 30*30/Φ3mm » ; « Motor Mounting: 19*19/Φ3mm » ; « VTX Mounting: 25.5*25.5/Φ2mm » |
| [GEPRC LC7](https://geprc.com/product/gep-lc7/) | 153 | 7 | absent | absent | micro | – | « Propeller：7inch » ; « camera：19mm » ; « Weight：153g » ; « compatible with 6-inch and 7-inch propellers » ; « HD video modules of two sizes (30.5*30.5, 20*20) » |
| [GEPRC LC7HD](https://geprc.com/product/gep-lc7hd-frame/) | 174 | 7 | absent | 30,5 | micro, 20mm | – | « Camera Size：19mm-20mm » ; « Propeller Size: 7inch » ; « The Hole size of Motors: 16x19mm (suit for GR2306,2306.5,etc) » ; « The Hole size of FC: 30.5×30.5mm » ; « Weight: 174g » |
| [GEPRC MOZ7](https://geprc.com/product/gep-moz7-frame/) | 310 | 7,5 max | 16 et 19 | 30,5 | micro, 20mm | `poids_approche` | « Propeller: 7-7.5 inches » ; « Weight: 310.0g (without battery) » ; « FC mounting hole: 30.5mm*30.5mm » ; « support 16mm×16mm and 19mm×19mm motor installation » ; « Camera installation size: 19mm/20mm » |
| [Pilotix Rocky 7 SE](https://www.rotorama.com/product/pilotix-frame-pilotix-rocky-7-se) | 240 | 7 max | 19 | 30,5 | micro | – | « Maximum propeller size: 7" » ; « Weight: 240 g » ; « Stack mounting holes: 30,5 × 30,5 mm M3 » ; « Motor mounting holes: 19 mm M3 » ; « Supported camera width: 19 mm Micro, space for DJI O4 Pro as well » |
| [Rotorama Buddy 7](https://www.rotorama.com/product/rotorama-buddy-7) | 158 | 7 max | absent | 20 et 30,5 | absent | `poids_avec_tpu` | « Maximum propeller size: 7" » ; « Weight: 158g » ; « The frame weight including 3D prints is 158 grams. » ; « Mounting holes for stack: 20x20mm M3, 30,5x30,5mm M3 » ; « Camera size: Mini (depending on 3D-printed accessories) » |
| [TBS Source One V6 7 DC](https://www.rotorama.com/product/tbs-source-one-v6-7-dc) | 173 | 7 | 16 et 19 | 30,5 et 20 | absent | – | « TBS Source One V6 is a 7" FPV frame » ; « Weight: 173g » ; « Mounting holes for stack: M3 30,5x30,5mm / 20x20mm » ; « Mounting holes for motors: 16/19mm M3 » |
| [GEPRC MOZ7 V2](https://geprc.com/product/gep-moz7-v2-frame/) | 270 | 8 max | 16 et 19 | 30,5, 25,5 et 20 | 20mm | – | « The GEP-MOZ7 V2 is a 7.5-inch long-range frame » ; « It also supports 8-inch propellers » ; « Weight: 270g ± 5g » ; « FC Mounting Holes: 30.5×30.5mm（M3) , 25.5×25.5mm (M2) , 20x20mm (M3) » ; « Motor Mounting Holes: 16x16mm / 19x19mm (M3) » ; « Lens Mounting Holes: 20mm (M2) » |
| [iFlight Chimera7 ECO](https://shop.iflight.com/Chimera7-ECO-Frame-kit-Pro2079) | 357 | 7,5 max | 16 et 19 | 30,5 | absent | – | « A super-efficient iFlight 7.5inch Long-Range bird » ; « Flight Stack Mounting: 30.5x30.5mm /φ3mm » ; « VTX Mounting: 30.5*30.5 φ3mm / 25*25 φ1.6mm / 20*20 φ2mm » ; « Motor Mounting: 16x16mm / 19*19mm φ3mm » ; « Weight: 357g » |
| [iFlight Chimera7 Pro V2 O4](https://shop.iflight.com/Chimera7-O4-Frame-Kit-Pro2286) | 355 | 7,5 max | 16 et 19 | 30,5 | absent | – | « Product Name：Chimera7 Pro V2 O4 Frame Kit » ; « optimal 7.5" prop performance » ; « Flight Stack Mounting: 30*30/Φ3mm » ; « VTX Mounting: 30.5*30.5 φ3mm / 25*25 φ1.6mm / 20*20 φ2mm » ; « Motor Mounting: 16x16mm / 19*19mm Φ3mm » ; « Weight: 355g±5g » |
| [iFlight TITAN X7](https://shop.iflight.com/TITAN-X7-Frame-Pro4103) | 378 | 7,5 max | 19 | 20 et 30,5 | absent | – | « The TITAN X7 is a 7.5-inch Deadcat long-range frame » ; « Motor Mounting: 19*19/Φ3mm (4-hole pattern) » ; « Flight Stack Mounting: 20*20/Φ3mm; 30.5*30.5/Φ3mm » ; « VTX Mounting: 25.5*25.5/Φ2mm » ; « Weight: 378g±5g » |

- **7 à 7,5 pouces** (ROC 7, LC75 V3, MOZ7) et **7,5 pouces** (Chimera7 ECO, Chimera7 Pro V2 O4, TITAN X7) : classés `7po`, avec 7,5 comme maximum (réponse 2).
- **MOZ7 V2** : châssis de 7,5 pouces, classé `7po`. Sa page accepte aussi le 8 pouces : 8 comme maximum (corrigé à la revue).
- **Taille écrite seulement dans le nom** (SH CineLR 7, Specter 7) : règle « sans taille écrite » du 041, voisin nommé dans la remarque. Hélice absente, donc « non vérifié ».
- **Entraxe réservé à l'arrière ou au VTX** : pas saisi comme pile (Aura 7, MEGA DC 7, LC75 V3, KD7, LC7).
- **LC7HD** : « 16x19mm » peut être deux entraxes ou un seul, rectangulaire. Pas saisi.

### Hélices
| Hélice | Poids (g) | Dimensions | Texte de la page |
|---|---|---|---|
| [HQProp Durable 7x3.5x3 V1S](https://www.hqprop.com/hq-durable-prop-7x35x3v1s-2cw2ccw-poly-carbonate-p0132.html) | 7,76 | 7 x 3,5 x 3 | « Propeller Diameter: 7 inch » ; « Pitch : 3.5 » ; « Blades : 3 » ; « Weight : 7.76g » ; « Material : Poly Carbonate » |
| [HQProp 7x3.5x3](https://www.hqprop.com/https-hqprop-7x35x3-light-grey-2cw2ccw-poly-carbonate-p0320.html) | 8,8 | 7 x 3,5 x 3 | « Propeller Diameter: 7 inch » ; « Pitch : 3.5 » ; « Blades : 3 » ; « Weight : 8.8g » ; « Material : Poly Carbonate » |
| [HQProp 7x3.7x3](https://www.hqprop.com/hqprop-7x37x3-grey-2cw2ccw-poly-carbonate-p0394.html) | 8,2 | 7 x 3,7 x 3 | « Propeller Diameter: 7 inch » ; « Pitch : 3.7 » ; « Blades : 3 » ; « Weight : 8.2g » ; « Material : Poly Carbonate » |
| [HQProp Durable 7x4x3](https://www.hqprop.com/hq-durable-prop-7x4x3-light-grey-2cw2ccw-poly-carbonate-popo-p0133.html) | 9,7 | 7 x 4 x 3 | « Propeller Diameter: 7 inch » ; « Pitch : 4 » ; « Blades : 3 » ; « Weight : 9.7g » ; « Material : Poly Carbonate » |
| [HQProp Juicy J75 7x5x3](https://www.hqprop.com/https-hqprop-j75-light-grey-2cw2ccw-poly-carbonate-p0352.html) | 8,8 | 7 x 5 x 3 | « Propeller Diameter: 7 inch » ; « Pitch : 5 » ; « Blades : 3 » ; « Weight : 8.8g » ; « Material : Poly Carbonate » |
| [HQProp 7x5.5x3](https://www.hqprop.com/hqprop-7x55x3-grey-2cw2ccw-poly-carbonate-p0423.html) | 10 | 7 x 5,5 x 3 | « Propeller Diameter: 7inch » ; « Pitch : 5.5 » ; « Blades : 3 » ; « Weight : 10g » ; « Material : Poly Carbonate » |
| [HQProp Durable 7x5.5](https://www.hqprop.com/hq-durable-prop-7x55-light-grey-2cw2ccw-poly-carbonate-p0356.html) | 6,4 | 7 x 5,5 x 2 | « Propeller Diameter: 7 inch » ; « Pitch : 5.5 » ; « Blades : 2 » ; « Weight : 6.4 g » ; « Material : Poly Carbonate » |
| [HQProp Durable 7x4.5](https://www.hqprop.com/hq-durable-prop-7x45-light-grey-2cw2ccw-poly-carbonate-popo-p0205.html) | 6,6 | 7 x 4,5 x 2 | « Propeller Diameter: 7 inch » ; « Pitch : 4.5 » ; « Blades : 2 » ; « Weight : 6.6 g » ; « Material : Poly Carbonate » |
| [HQProp Cine7 7x4x3](https://www.hqprop.com/hqprop-cine77x4x3-2cw2ccw-black-glass-fiber-reinforced-nylon-p0426.html) | 10,3 | 7 x 4 x 3 | « Propeller Diameter: 7 inch » ; « Pitch : 4 » ; « Blades : 3 » ; « Weight : 10.3g » ; « Material : Glass Fiber Reinforced Nylon » |
| [HQProp MacroQuad 7x4.5x3](https://www.hqprop.com/hq-macroquad-prop-7x45x32ccw2cw-black-glass-fiber-nylon-p0324.html) | 9 | 7 x 4,5 x 3 | « Propeller Diameter: 7 inch » ; « Pitch : 4.5 » ; « Blades : 3 » ; « Weight : 9g » ; « Material : Glass Fiber Nylon » |
| [Gemfan Hurricane 7035-3](https://www.gfprops.com/products/gemfan-hurricane-7035-3-for-freestyle.html) | 6,5 | 7 x 3,5 x 3 | « Gemfan Hurricane 7035-3 for Freestyle » ; « Weight:6.5g » ; « Pitch:3.5in » ; « Prop Dia:178.6mm » |
| [Gemfan LR 7035-2](https://www.gfprops.com/products/gemfan-lr-7035-2-for-long-range.html) | 4,2 | 7 x 3,5 x 2 | « Gemfan LR 7035-2 for Long range » ; « Weight:4.2g » ; « Pitch:3.5in » ; « Prop Dia:178.6mm » |
| [Gemfan Flash 7042-2](https://www.gfprops.com/products/gemfan-flash-7042-2.html) | 5,52 | 7 x 3,6 x 2 | « Gemfan Flash 7042-2 » ; « Weight:5.52g » ; « Pitch:3.6in » ; « Prop Dia:178.39mm » |
| [Gemfan Flash 7040-3](https://www.gfprops.com/products/gemfan-flash-7040-3.html) | 7,9 | 7 x 3,6 x 3 | « Gemfan Flash 7040-3 » ; « Weight:7.9g » ; « Pitch:3.6in » ; « Prop Dia:178.43mm » |
| [Gemfan 7035-3 Carbon Nylon](https://www.gfprops.com/products/gemfan-70353-carbon-nylon-for-cinelifter-macro-quad.html) | 6,9 | 7 x 3,5 x 3 | « Gemfan 7035-3 Carbon Nylon for Cinelifter & Macro Quad » ; « Weight:6.9g » ; « Pitch:3.5in » ; « Prop Dia:178.7mm » |
| [Gemfan 7037-3 Carbon Nylon](https://www.gfprops.com/products/gemfan-70373-carbon-nylon-for-cinelifter-macro-quad.html) | 8,7 | 7 x 3,7 x 3 | « Gemfan 7037-3 Carbon Nylon for Cinelifter & Macro Quad » ; « Weight:8.7g » ; « Pitch:3.7in » ; « Prop Dia:178.8mm » |
| [Gemfan Hurricane 7050-3](https://www.gfprops.com/products/hurricane7050-3.html) | 8,9 | 7 x 5 x 3 | « Hurricane7050-3 » ; « Inch: 7in Pitch:5in » ; « Weight:8.9g » ; « Prop Disk Diameter: 178.4mm » |

Pales des Gemfan d'après le nom, comme au 041-6. La 7040-3 et la 7042-2 ont un pas publié de 3,6 pouces, malgré leur nom.

### Moteurs
| Moteur | Tailles | Poids (g) | Entraxe | Courant max. | S | Réserves | Texte de la page |
|---|---|---|---|---|---|---|---|
| [T-Motor F90 2806.5 1300KV](https://www.ligpower.com/product/f90-fpv-motor.html) | 7po | 46,6 | 19 | absent | 5-6S | `helice_rapprochee` | « Test Item : KV1300 : Weight(Incl.Cable) : 46.6g » ; « Rated Voltage(Lipo) : 5-6S Idle Current(10V) : 0.95A : Peak Current(60s) : 45.1A » ; « 100% : 2360.61 : 23.48 : 45.11 » ; « 6-7-inch lightweight cinematic X8 drones and 7-inch long-range drones » ; « - Mounting pattern: 19x19mm (M3) » |
| [T-Motor F90 2806.5 1500KV](https://www.ligpower.com/product/f90-fpv-motor.html) | 7po | 46,7 | 19 | 47,4 A | 5-6S | `courant_bref`, `helice_rapprochee` | « Test Item : KV1500 : Weight(Incl.Cable) : 46.7g » ; « Rated Voltage(Lipo) : 5-6S Idle Current(10V) : 1.2A : Peak Current(60s) : 47.4A » ; « - Mounting pattern: 19x19mm (M3) » |
| [T-Motor Velox V2808 1300KV](https://www.ligpower.com/product/v2808-fpv-motor.html) | 7po | 61,1 | absent | 62,4 A | 6S | `courant_bref`, `helice_rapprochee` | « Suitable 5 inch cinewhoop, 7 inch long range, 7 inch cinelifter builds » ; « KV : KV1300 : Configuration : 12N14P Shaft Diameter : 4mm : Lead : 18#250mm Weight (Incl. Cable) : 61.1g : Voltage : 25.2V » ; « Peak Current（10s） : 62.4A » ; « ideal match for high end 7" long range » ; « - Rated Voltage (Lipo): 6S » |
| [T-Motor Velox V2808 1500KV](https://www.ligpower.com/product/v2808-fpv-motor.html) | 7po 5po | 60,5 | absent | 74,3 A | 6S | `s_max_deduit`, `courant_bref`, `helice_rapprochee` | « Suitable 5 inch cinewhoop, 7 inch long range, 7 inch cinelifter builds » ; « KV : KV1500 : Configuration : 12N14P Shaft Diameter : 4mm : Lead : 18#250mm Weight (Incl. Cable) : 60.5g : Voltage : 25.2V » ; « Peak Current（10s） : 74.3A » |
| [T-Motor Velox V2808 1950KV](https://www.ligpower.com/product/v2808-fpv-motor.html) | 7po 5po | 61,1 | absent | 82,3 A | 6S | `s_max_deduit`, `courant_bref`, `helice_rapprochee` | « Suitable 5 inch cinewhoop, 7 inch long range, 7 inch cinelifter builds » ; « KV : KV1950 : Configuration : 12N14P Shaft Diameter : 4mm : Lead : 18#250mm Weight (Incl. Cable) : 61.1g : Voltage : 16.8V/21V/25.2V » ; « Peak Current（10s） : 82.3A » |
| [RCinPower AOS Supernova 2807 1400KV](https://www.hobbyrc.co.uk/rcinpower-aos-supernova-2807-brushless-motors) | 7po | 47 | 19 | 40 A | 4-6S | `poids_fil_court`, `courant_bref` | « The original Supernova 2807 1400KV is designed around 7-inch propellers » ; « - Weight: 47g (with 30mm motor wires) » ; « - Maximum current: 40A (5S) » ; « - Maximum continuous power: 960W (5S) » ; « - Recommended battery: 4–6S LiPo » ; « - Mounting pattern: 19×19mm, 4×M3 » |
| [RCinPower AOS Supernova 2807+ 1333KV](https://www.hobbyrc.co.uk/rcinpower-aos-supernova-2807-brushless-motors) | 7po | 48,5 | 19 | 40,2 A | 4-6S | `poids_fil_court`, `courant_bref` | « It is particularly suited to 7-inch and 8-inch freestyle and long-range builds » ; « - Weight: 48.5g (with 30mm motor wires) » ; « - Maximum current: 40.2A (5S) » ; « - Maximum continuous power: 960W (5S) » ; « - Recommended battery: 4–6S LiPo » ; « - Mounting pattern: 19×19mm, 4×M3 » |
| [GEPRC SPEEDX2 2806.5 1350KV](https://geprc.com/product/geprc-speedx2-2806-5-1350kv-1760kv-motor/) | 7po | 48 | 19 | 40 A | 4-6S | `courant_bref` | « Model:SPEEDX2 2806.5-1350KV » ; « Max Current (5S) : 40A » ; « Mounting Holes: 19x19mm » ; « Weight: 48.0g » ; « No. of Cells (LiPo) » ; « 4-6S » ; « 6-7″ Long Range Quadcopter » |
| [GEPRC SPEEDX2 2806.5 1760KV](https://geprc.com/product/geprc-speedx2-2806-5-1350kv-1760kv-motor/) | 7po | 48 | 19 | 50 A | 4-6S | `courant_bref` | « Model:SPEEDX2 2806.5-1760KV » ; « Max Current (5S)：50A » ; « Mounting Holes: 19x19mm » ; « Weight: 48.0g » ; « No. of Cells (LiPo) » ; « 4-6S » ; « 6-7″ Long Range Quadcopter » |
| [GEPRC EM2807 1350KV](https://geprc.com/product/geprc-em2807-1350kv-motor/) | 7po | 57 | 19 | 47 A | 6S | – | « Peak current: 47A » ; « Mounting holes: 19mmx19mm » ; « Input Volts: 25.2V（6S LiPo) » ; « Weight: 57g(included wire) » ; « Suitable for :7-8 inch long range FPV » |
| [GEPRC EM2810 1280KV](https://geprc.com/product/geprc-em2810-motor/) | 7po | 69,5 | 19 | 54 A | 6S | – | « Model: EM2810 1280KV Motor » ; « Peak current: 54A » ; « Mounting holes: 19mmx19mm » ; « Input Volts: 25.2V（6S LiPo) » ; « Weight: 69.5g(included wire) » ; « Suitable for :7-8 inch long range FPV » |
| [GEPRC EM2810 1350KV](https://geprc.com/product/geprc-em2810-motor/) | 7po | 69,5 | 19 | 61 A | 6S | – | « Model: EM2810 1350KV Motor » ; « Peak current: 61A » ; « Mounting holes: 19mmx19mm » ; « Input Volts: 25.2V（6S LiPo) » ; « Weight: 69.5g(included wire) » ; « Suitable for :7-8 inch long range FPV » |
| [GEPRC SPEEDX2 2809 1280KV](https://geprc.com/product/geprc-speedx2-2809-1280kv-motor/) | 7po | 71,4 | 19 | 49,35 A | 6S | – | « KV:1280KV » ; « Maximum current (A): 49.35A » ; « Mounting hole: 19x19mm (M3) » ; « Rated voltage: 25.2V 6S（LiPo） » ; « Weight: 71.4g » ; « Applicable models: 7-8 inch long range FPV » |
| [GEPRC SPEEDX2 2809 V1.1 1450KV](https://geprc.com/product/geprc-speedx2-2809-v1-1-motor/) | 7po | 60,1 | 19 | 60,88 A | 6S | – | « KV: 1450KV » ; « Max Current (A):60.88A » ; « Mounting Pattern: 19×19mm (M3) » ; « Input Voltage: 25.2V 6S (Lipo) » ; « Weight: 60.1g (with wire) » ; « Compatible Models: 7–7.5 inch long-range FPV drones » |
| [iFlight XING2 2809 1250KV](https://shop.iflight.com/XING2-2809-FPV-Motor-Unibell-Pro1673) | 7po | 60,7 | 19 | 50 A | 6S | `s_max_deduit` | « KV: 800KV/1250KV/1600KV » ; « Weight(including wire): 61.4g/ 60.7g/59.9g » ; « Input Volts: 24V » ; « Peak Current: 25.63A/50A/62.24A » ; « Mounting Holes: 19*19 φ3mm » ; « The iFlight XING2 2809 1250KV Motor is especially designed for 7" long range cinematic drones. » |
| [iFlight XING2 2809 1600KV](https://shop.iflight.com/XING2-2809-FPV-Motor-Unibell-Pro1673) | 7po | 59,9 | 19 | 62,24 A | 6S | `s_max_deduit` | « KV: 800KV/1250KV/1600KV » ; « Weight(including wire): 61.4g/ 60.7g/59.9g » ; « Input Volts: 24V » ; « Peak Current: 25.63A/50A/62.24A » ; « Mounting Holes: 19*19 φ3mm » |
| [iFlight XING-E 2809 1250KV](https://shop.iflight.com/XING-E-2809-Cinelifter-Motor-Pro2064) | 7po | 60,4 | 19 | 49,23 A | 6S | `s_max_deduit` | « KV: 800KV/1250KV » ; « Weight(included wire): 61g/60.4g » ; « Input Volts: 24V » ; « Peak Current: 25.63A/49.23A » ; « Max Watt: 610.3W/1147.1W » ; « Mounting Holes: 19*19 φ3mm » ; « especially designed for 7" long range cinematic drones » |
| [iFlight XING 2806.5 1300KV](https://shop.iflight.com/xing-x2806-5-fpv-nextgen-motor-pro1001) | 7po | 54,3 | 19 | 48,33 A | 6S | `s_max_deduit` | « KV: 1300KV/1800KV » ; « Weight: 54.3g/53.3g » ; « Input Volts: 24V » ; « Peak Current: 48.33A/72.3A » ; « Mounting Holes: 19*19 φ3mm » ; « designed for bigger quads like 7-8 inch quad frames » |
| [iFlight XING 2806.5 1800KV](https://shop.iflight.com/xing-x2806-5-fpv-nextgen-motor-pro1001) | 7po | 53,3 | 19 | 72,3 A | 6S | `s_max_deduit` | « KV: 1300KV/1800KV » ; « Weight: 54.3g/53.3g » ; « Input Volts: 24V » ; « Peak Current: 48.33A/72.3A » ; « Mounting Holes: 19*19 φ3mm » ; « designed for bigger quads like 7-8 inch quad frames » |
| [iFlight XING2 2806.5 1400KV](https://shop.iflight.com/X2-2806.5-FPV-Cinelifiter-Motor-Pro2372) | 7po | 54 | 19 | 55,54 A | 6S | `s_max_deduit` | « KV: 1400KV » ; « Weight(included wire): 54g » ; « Input Volts: 25.2V » ; « Peak Current: 55.54A » ; « Mounting Holes: 19*19 φ3mm » ; « Designed for Specter » |
| [iFlight NIDICI 2807 1300KV](https://shop.iflight.com/NIDICI-2807-FPV-Motor-Pro2314) | 7po | 60,5 | 19 | 40,28 A | 6S | `s_max_deduit` | « KV: 1300KV » ; « Weight(included wire): 60.5g » ; « Input Volts: 24V » ; « Peak Current: 40.28A » ; « Mounting Holes: 19*19 φ3mm » |
| [iFlight VYRO 2807 1250KV](https://shop.iflight.com/VYRO-2807-1250KV-Pro4089) | 7po | 56,4 | 19 | 78,44 A | 6S | – | « KV: 1250KV » ; « Weight(included wire): 56.4g » ; « Input Volts: 6S » ; « Peak Current: 78.44A » ; « Mounting Holes: Φ19/4-M3mm » |
| [Axisflying C287 2807.5 1350KV](https://www.axisflying.com/products/fpv-brushless-motor-c287-28075-for-7inch-longrange) | 7po | 47 | 19 | 48,6 A | 4-6S | `poids_sans_cable` | « KV: 1350KV » ; « Voltage: 4–6S LiPo » ; « Stator: 2807.5 » ; « Mount: 4×M3 (Φ19mm) » ; « Weight (excl. cable): 47g » ; « Peak Current: 48.6A » ; « Application: 6–7inch LR, Cinelifter X8, 5inch Cinewhoop » |
| [Axisflying C287 2807.5 1750KV](https://www.axisflying.com/products/fpv-brushless-motor-c287-28075-for-7inch-longrange) | 7po 5po | 47,5 | 19 | 63,3 A | 4-6S | `poids_sans_cable` | « KV: 1750KV » ; « Voltage: 4–6S LiPo » ; « Stator: 2807.5 » ; « Mount: 4×M3 (Φ19mm) » ; « Weight (excl. cable): 47.5g » ; « Peak Current: 63.3A » ; « Application: 6–7inch LR, Cinelifter X8, 5inch Cinewhoop » |
| [BrotherHobby SE 2807 1300KV](https://www.rotorama.com/product/brotherhobby-se-2807-1300kv) | 7po | 48 | 19 | 42,2 A | 6S | `s_max_deduit` | « suitable for 7" propellers and 6S LiPo batteries » ; « Mounting holes: 19x19mm M3 » ; « Weight: 48g (with cables) » ; « Battery: 6S » ; « Max. current: 42.2A » |
| [BrotherHobby SE 2808 1350KV](https://www.rotorama.com/product/brotherhobby-se-2808-1350kv) | 7po | 58 | 19 | absent | absent | – | « suitable for 7–8" propellers » ; « Mounting holes: 19mm M3 » ; « Weight: 58g (including cable) » |
| [DeepSpace Redline 2807 1350KV](https://www.rotorama.com/product/deepspace-redline-2807) | 7po | 52 | 19 | absent | 6S | `s_max_deduit` | « designed for 7" long-range drones powered by a 6S battery » ; « Mounting holes: 19mm M3 » ; « Weight: 52g (including cable) » |
| [Diatone Mamba TOKA 2808 1100KV](https://www.rotorama.com/product/diatone-mamba-toka-2808-1100kv) | 7po | 63,5 | 16 | absent | 6S | `s_max_deduit` | « primarily for 7-8" propellers in combination with a 6S battery » ; « Mounting holes: Φ16mm M3 » ; « uses a 16mm mounting hole spacing » ; « Weight: 63,5g » |
| [Emax ECO II 2807 1300KV](https://www.rotorama.com/product/emax-eco-ii-2807-1300kv) | 7po | 47,6 | 19 | absent | 6S | `s_max_deduit`, `poids_approche` | « especially for long-range flights when using a 7" propeller » ; « combining the 1300Kv variant with a 6S battery » ; « Weight: 47.6g » ; « Mounting holes: 19mm M3 » |
| [Emax ECO III 2807 1300KV](https://www.rotorama.com/product/emax-eco-iii-2807-1300kv) | 7po | 49,6 | 19 | absent | absent | `poids_sans_cable` | « 1300Kv motors are especially suitable for 7" long-range drones or Cinelifters » ; « Mounting holes: 19mm M3 » ; « Weight: 49.6g (without cables) » |

- **« Max Current (5S) »** (GEPRC SPEEDX2 2806.5, AOS Supernova) : lu comme 5 **secondes**. La puissance annoncée sur la même ligne, divisée par ce courant, donne 24 V, une tension de 6S. Réserve `courant_bref`.
- **F90 1300KV** : courant non saisi, 45,1 A annoncés pour 45,11 A à l'essai. Même règle que pour les F1404 et F1408.
- **Velox V2808** : T-Motor cite 5 et 7 pouces pour la gamme ; HobbyRC dit 7 pouces pour le 1300KV, seul classé en 7 pouces seulement. Même choix pour le C287 1350KV.
- **Sans taille écrite** : XING2 2809 1600KV, XING2 2806.5, NIDICI et VYRO suivent un moteur voisin nommé dans la remarque.
- **XING-E 2809** : iFlight écrit 49,23 A, HobbyRC 42,23 A. Avec 1 147,1 W, seul 49,23 A donne une tension possible en 6S (23,3 V).

### Essais de poussée
Neuf tableaux de T-Motor, recopiés sans arrondi, plus les deux points du SE 2807 saisis après la revue :

| Moteur | Hélice d'essai | Hélice du catalogue | S |
|---|---|---|---|
| F90 1300KV | « HQ 70403 » ; « GF 7042 » | HQProp Durable 7x4x3 ; Gemfan Flash 7042-2 | 6 |
| F90 1500KV | « HQ 70403 » | HQProp Durable 7x4x3 | 6 |
| V2808 1300KV, 1500KV | « HQ 5040-6 » ; « GF 7040-3 » | HQProp 5x4x6 ; Gemfan Flash 7040-3 | 6 |
| V2808 1950KV | les deux mêmes | les deux mêmes | 5 (21 V) |

- **Non saisi** : F90 1500KV avec la GF 7042. Ses tours par minute sont ceux du 1300KV à chacun des onze points, alors que la poussée diffère : une des deux colonnes est recopiée.
- **Non saisis** : essais avec T6143, T7546 et GF 8040, hélices absentes du catalogue.
- **BrotherHobby SE 2807** : la boutique cite l'essai du fabricant en arrondi (« 2.54kg »). **Saisi** après la revue (voir en bas).
- iFlight, GEPRC et Axisflying : aucun tableau en texte. Images non ouvertes.

### Repère KV, renvoyé par le 041-14a
Avec une hélice de 7 pouces en 6S : **13 moteurs « ok », 13 orange, 4 rouges**. La règle n'a pas été changée (réponse 1) ; un test fige la liste.

| Niveau | Moteurs |
|---|---|
| Orange (1 301 à 1 600) | AOS Supernova 2807+ 1333 ; SPEEDX2 2806.5 1350 ; EM2807 1350 ; EM2810 1350 ; C287 1350 ; SE 2808 1350 ; Redline 1350 ; AOS Supernova 2807 1400 ; XING2 2806.5 1400 ; SPEEDX2 2809 V1.1 1450 ; F90 1500 ; V2808 1500 ; XING2 2809 1600 |
| Rouge (au-dessus de 1 600) | C287 1750 ; SPEEDX2 2806.5 1760 ; XING 2806.5 1800 ; V2808 1950 |

- **Signalés à tort, à mon avis** : ceux de 1 333 à 1 500 KV. Leurs pages les annoncent pour 7 pouces, sauf celle du XING2 2806.5, qui n'écrit aucune taille ; et la fiche du châssis ROC 7 conseille « 2807 1350KV » avec une batterie 6S.
- Les quatre rouges sont annoncés pour une plage (5 et 7, 6 à 7 ou 7 à 8 pouces). C287 et SPEEDX2 1760 acceptent aussi la 4S : l'alerte en 6S reste utile.

### Trois quads d'exemple
| Quad | Poids | Poussée / poids | Vol calme | Contrôles |
|---|---|---|---|---|
| **Lipo** : Mark4 7, F90 1300KV, HQ Durable 7x4x3, GEPRC Taker H60, F722-HD V2, Tattu R-Line V5 6S 2200, Micro Toothless 3, Maten 2,5 W, ELRS Nano | 742,3 g | 12,7 (exacte) | 19,6 min (14,7 à 25,5) | 7 « ok » ; décharge non vérifiée : taux continu de la batterie retiré au 041-16 |
| **Li-ion** : AOS 7 V5, V2808 1300KV, Flash 7040-3, BLITZ E55S, BORG F7, Dogcom 6S 4000 10C, DJI O4 Pro, ELRS Nano | 1 152,2 g | 8,6 (approchée) | 12,7 min (9,5 à 14,6) | 5 « ok » ; ESC orange (47,4 A pour 55 A) ; décharge orange (40 A pour 189,6 A) ; entraxe moteur non vérifié |
| **Sans essai** : ROC 7, EM2807 1350KV, Hurricane 7050-3, SpeedyBee BLS 60A, F405 V4, CNHL G+Plus 6S 3000, DJI O4 Pro, RP1 V2 | 1 092,8 g | donnée manquante | 9,8 min (4,9 à 14,6), très approximatif | 7 « ok » ; KV orange |

### Recherche de faux « ok »
- Chaque châssis avec toutes les hélices, tous les moteurs, FC et ESC du catalogue : « ok » seulement si la valeur est sur la page.
- Chaque moteur sans essai avec les 17 hélices, les 28 batteries de 7 pouces et deux ESC : ESC et décharge jamais « ok » sans courant ni S publiés, ni au-dessus des limites. **Aucun faux « ok ».**
- Moteurs avec essai, mêmes hélices et batteries, trois ESC : jamais « ok » sous le courant de l'essai le plus doux.
- Hélices de 7,5 pouces, acceptées par sept châssis du lot, et de 8 pouces, par le MOZ7 V2 : ESC et décharge jamais « ok » avec les 30 moteurs (BUG-023, BUG-039).

### Pièces laissées de côté
| Pièce | Raison |
|---|---|
| [GEPRC Mark2-7](https://geprc.com/product/geprc-gep-mark2-7-frame/) | poids en plage, « 136~138g » ; aucun entraxe |
| [TBS Source One V5 7" DC](https://www.hobbyrc.co.uk/tbs-source-one-v5-7-dc-frame) | seul le poids du 5 pouces est publié |
| [Pumpkin 7](https://www.rotorama.com/product/pumpkin-7) | poids non publié |
| [Axisflying MANTA7](https://www.axisflying.com/products/manta7-frame), page générale ; moteurs AZ2807, Ai2807 et AE2807 | aucune donnée en texte |
| T-Motor F90 1950KV | poids absent de la fiche technique pour ce KV |
| iFlight XING2 et XING-E 2809 800KV | aucune taille écrite pour ce KV ; mêmes courant et puissance pour deux moteurs différents (25,63 A, 610,3 W) |
| [SpeedyBee 2807 1050KV](https://www.hobbyrc.co.uk/speedybee-2807-1050kv-motor) | poids non publié |
| [T-Motor Cine77](https://www.ligpower.com/product/fpv-motor-cine77.html) | annoncé pour 9 et 10 pouces |
| [Gemfan 7037 PC](https://www.gfprops.com/products/gemfan-7037-pc-for-cinelifter-macro-quad.html) | la page ne contient plus la fiche du produit |

Non lues, plafond de pages atteint : HQProp MacroQuad 7x4.5 et hélices de 7,5 pouces, Gemfan 7535-3, Rotorama (Alien 7, Readytosky Mark4-7, BrotherHobby Avenger 2810, Emax ECO II 2807 1700KV).

### Points d'attention pour la revue
- **Rendement des essais** : le test du catalogue refusait plus de 6 g/W. Une hélice de 7 pouces à bas régime le dépasse, et T-Motor imprime lui-même 7,39 g/W. Limite portée à 8, seulement à partir de 6,8 pouces et jusqu'à 40 % des gaz.
- **Poids de moteur sans précision sur les fils** : SPEEDX2 2806.5 et 2809 1280KV, XING 2806.5, Mamba TOKA, ECO II 2807. La remarque le dit ; `poids_approche` pour l'ECO II, dont les voisins sont pesés sans fils.
- **Mamba TOKA 2808** : entraxe de 16 mm, inhabituel pour cette taille, mais écrit deux fois sur la page.
- **EM2810 1350KV** : même poids que le 1280KV et mêmes dimensions que l'EM2807 sur la page ; poids à confirmer un jour.
- **BUG-039** est réuni. Les hélices du lot font 7 pouces, sous la limite de 7,4 des moteurs `7po` : la règle ne les vise pas entre eux.
- **Tests d'autres lots modifiés** : 7 pouces ajouté aux listes de tailles ; la table de la revue des châssis de 2 à 3 pouces exclut les châssis de 7 pouces.

### Réponses du chef de projet (2026-12-27)
1. **Repère KV en 7 pouces, 6S** : D36 reste tel quel, orange au-dessus de 1 300, rouge au-dessus de 1 600. **En attente du porteur, non bloquant** : lui seul peut l'assouplir. Proposition gardée : « ok » jusqu'à 1 500, orange jusqu'à 1 800, rouge au-delà. Douze des treize oranges passeraient « ok », et trois des quatre rouges passeraient orange.
2. **Châssis de 7,5 pouces** : classés `7po`, avec 7,5 en hélice maximale (8 pour le MOZ7 V2 depuis la revue). Les quatre sont ajoutés d'après les pages déjà lues.
3. **LC7HD, « 16x19mm »** : entraxe moteur absent, raison dans la remarque.
4. **« Max Current (5S) »** : lu en secondes, avec `courant_bref`. Explication dans la partie « Moteurs ».
5. **Poids d'une hélice de 7 pouces** : 4 à 11 g [P], comme contrôle de saisie. Écrit dans `docs/catalogue.md` et `docs/sources.md`, vérifié par le test du lot.

### Accès aux sites, le 2026-12-27
- **Client** : `curl`, User-Agent `catalogue-reader/1.0 (automated AI assistant)`. `robots.txt` des huit sites lus d'abord ; aucun ne vise ClaudeBot ni anthropic-ai.
- **90 pages**, plafond atteint, listes et plans de site compris : HobbyRC 18, Rotorama 14, iFlight 13, HQProp 12, GEPRC 11, Gemfan 9, Axisflying 7, T-Motor 6. 11 s ou 21 s au moins entre deux pages d'un site. **Aucun refus.** Ni image ni PDF.

### Relecture
Citations du tableau cherchées dans les pages par le script de saisie : toutes présentes. Puis un second script part du JSON et relit le HTML brut : **499 valeurs, aucun écart**, les quatre châssis ajoutés compris, essais compris (poussée, courant, tension, puissance et rendement imprimés). Éprouvé avec deux valeurs faussées, trouvées toutes les deux.

### Fichiers
`src/catalogue/donnees/chassis.json`, `helice.json` et `moteur.json` (ajouts seuls), `src/catalogue/verification.test.ts`, `tests/domaine/pieces-7-pouces-041-15.test.ts` (nouveau), tests des lots précédents, `docs/` (catalogue, sources, tests, découpage) et cette fiche.

### Comment tester
1. `npx jest src/catalogue tests/domaine/pieces-7-pouces-041-15.test.ts tests/ui/catalogue.test.tsx`
2. Catalogue, « Quad : 7 pouces » : 21 châssis, 17 hélices, 30 moteurs, 28 batteries.
3. Monter le premier quad d'exemple : 742,3 g, sept contrôles « ok », décharge non vérifiée.

### Résultats
- Types et lint sans erreur. Tests du catalogue, du domaine, des textes et des écrans du catalogue, `--maxWorkers=1` : **93 suites, 5 264 tests verts**, après réunion de `develop`. Suite complète, export et `expo-doctor` non lancés.
- **Contre-épreuves**, annulées ensuite, un test échoue à chaque fois : poids d'hélice faux, entraxe inventé sur le LC7HD, courant inventé sur le Redline.
- **Non vérifié sur appareil.** Aucune capture. Photos et images des fiches non ouvertes.

## Revue + QA (2026-12-27)
**Verdict : VERT.** Rien de bloquant. Un point important à trancher (SE 2807), de préférence avant la fusion.

### Important, à trancher
- **BrotherHobby SE 2807 : « ok » trop facile avec une hélice à grand pas.** Ses 42,2 A sont mesurés avec une HQ 7x3.5x3, la page l'écrit. Sans essai saisi, la règle (BUG-007) garde 42,2 A pour toute hélice de 7 pouces à 3 pales au plus : un ESC de 55 A est « ok » même avec une 7x5.5x3.
  - Avec l'essai de la page (892 g à 9 A à mi-gaz, 2,54 kg à 42,2 A, 23,7 V), la 7x5x3 et la 7x5.5x3 demanderaient 80 A. Sur les 17 hélices du lot, en 6S : 833 « ok » ESC deviendraient 541, et 102 « ok » décharge deviendraient 76.
  - **Proposition** : saisir ces deux points. L'arrondi (10 g sur 2 540) pèse moins que l'erreur évitée. Non fait ici : le lot a choisi de ne pas saisir d'essai arrondi.
  - Les autres moteurs sans essai suivent la même règle, acceptée par le PO, mais leur page ne dit pas avec quelle hélice le courant est mesuré.

### Corrigé pendant la passe
- **MOZ7 V2 : hélice maximale de 8 pouces**, et non 7,5. GEPRC et HobbyRC écrivent « It also supports 8-inch propellers », sans condition. Le mot « maximum » n'y est pas, mais c'est la plus grande taille annoncée : borne haute, comme pour « 7-7.5 ». Avec une hélice de 8 pouces, ESC, décharge et KV restent « non vérifié ».
- **Essais** : seuls les points à 100 % étaient figés. Deux chiffres inversés à 60 % des gaz passaient tous les tests, alors que ces points servent au temps de vol. Test ajouté sur les totaux de chaque essai, calculés depuis les pages.
- Test de l'hélice de 7,5 pouces étendu à 8 pouces.
- `docs/sources.md` : les seuils du repère KV ne sont pas « à revoir par le PO » ; D36 est une décision du porteur.

### Vérifié
- **Valeurs** : script écrit pour la revue, sans reprendre celui du développeur, sur le texte tiré du HTML : 452 contrôles, aucun écart de donnée. Pages des châssis et des moteurs lues aussi à l'œil. Identifiants et noms sans doublon ; chaque lien correspond à une page copiée.
- **Autres châssis « 7,5 max »** : ROC 7 « Maximum propeller size: 7.5inch » ; LC75 V3 et MOZ7 « 7-7.5 » ; Chimera7 ECO, Chimera7 Pro V2 O4 et TITAN X7, 7,5 seulement. Aucun ne cite 8 pouces : 7,5 gardé.
- **Essais T-Motor** : 63 points, tension × courant à moins de 4 % de la puissance imprimée, rendement imprimé retrouvé. Le refus de l'essai GF 7042 du F90 1500KV est justifié : tours par minute identiques à ceux du 1300KV.
- **« (5S) »** : SPEEDX2 960 ÷ 40 et 1 200 ÷ 50 = 24,0 V ; Supernova 960 ÷ 40 = 24,0 V et 960 ÷ 40,2 = 23,9 V. Cinq éléments pleins ne dépassent pas 21 V : ce sont bien des secondes.
- **Limite de 8 g/W : acceptée.** Maximum calculé : 7,63 à 30 %, 7,03 à 35 %, 6,08 à 40 %, 5,68 à 45 % : ni la valeur ni les 40 % ne peuvent baisser nettement. Une erreur d'un facteur 3 ou 10 est toujours vue. Un facteur 2 échappe à 6 points sur 15 sous 40 % (V2808) ; le nouveau test sur les totaux les couvre.
- **Faux « ok »** : 30 moteurs, 17 hélices, 4S à 6S, ESC de 30 à 80 A, batteries dont le C est publié. Hélices de 7,5 et 8 pouces : zéro « ok » en ESC, décharge et KV. Li-ion : zéro « ok » en décharge. V2808 1950KV, mesuré en 5S : jamais « ok » en 6S. Seul cas retenu : le SE 2807.
- `src/domaine` et `batterie.json` identiques à `develop` ; données seulement ajoutées. Repère KV inchangé.
- **Trois quads** : poids, poussée/poids et temps de vol calme retrouvés.

### Mineur, à accepter
- **EM2810 1350KV** : 1 240 W ÷ 61 A = 20,3 V, bas pour de la 6S. Le courant est peut-être trop haut, donc du côté prudent.
- **VYRO 2807** : 78,44 A, bien plus que les autres 2807 (40 à 47 A), mais cohérent avec sa puissance. Côté prudent aussi.

### Contre-épreuves
Huit données faussées : sept détectées, la huitième (chiffres inversés à 60 %) seulement depuis le test ajouté. Toutes annulées.

### Résultats
Types et lint sans erreur. Catalogue : 4 suites, 299 tests. Domaine : 78 suites, 4 729 tests. Écrans du catalogue : 11 suites, 233 tests. Tous verts, `--maxWorkers=1`.

### Non vérifié
**Non vérifié sur appareil.** Suite complète, `expo-doctor` et export non lancés, sur consigne : la CI les fera. Pages en ligne non rouvertes : copies du 2026-12-27 seulement. Valeurs [P] à relire par un pilote expérimenté.

### Décision après la revue (chef de projet, sur délégation du porteur, 2026-12-27)
- **SE 2807** : les deux points d'essai de la page sont saisis (7x3.5x3, 23,7 V : 892 g à 9 A à mi-gaz, 2 540 g à 42,2 A). L'arrondi à 10 g ne change rien aux contrôles ; sans l'essai, l'ESC et la décharge disaient « ok » trop facilement avec une hélice à grand pas.
- **MOZ7 V2** à 8 pouces et limite de 8 g/W : acceptés.
- **Repère KV (D36)** : inchangé, question posée au porteur. **Réponse le 2026-12-28 (D38, 067)** : proposition acceptée, 1 500 / 1 800. 25 moteurs « ok », 4 orange, 1 rouge ; le quad « Sans essai » (EM2807 1350KV) n'a plus d'alerte KV.
