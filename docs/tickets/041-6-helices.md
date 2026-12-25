# 041-6 — Catalogue : hélices 5 et 3,5 pouces

- Taille : M — Écran : non — US : CAT-1 (D17). Fiche parent : 041.
- Dépend de : 006, 008 et 043, fusionnés.
- Branche : `feature/041-6-helices`
- Statut : **terminé** (2026-12-25), revue + QA verte ; quatre hélices de vol 3D en attente du 048

## But
Ajouter environ 60 hélices 5 et 3,5 pouces, avec poids, diamètre, pas et nombre de pales quand ils sont publiés. Règles et critères : fiche 041.

## Réalisation (2026-12-25)

**58 pièces ajoutées, 126 au total** (68 avant) : 60 d'abord, puis deux ajoutées après la réponse du PO et quatre de vol 3D retirées après la revue. `versionCatalogue` inchangé. Une pièce existante corrigée après la revue (Hurricane 3525-3), aucune bibliothèque ajoutée.

| Marque | 5 pouces | 3,5 pouces |
|---|---|---|
| HQProp | 28 | – |
| Gemfan | 25 | 4 |
| iFlight | 1 | – |

- **Sources** : les 58 pièces viennent de la page du fabricant ; aucune boutique.
- **53 pièces sur 58 sont complètes** (diamètre, pas, pales).
- **HQProp en 3,5 pouces** : toute la page de la catégorie 3,5" était déjà au catalogue.
- **Contrôle** : valeurs saisies à la main, puis comparées par script au texte des pages. Aucun écart.

### Chaque pièce et le texte de sa page
« […] » remplace la ligne « Material ». Un « ; » sépare des extraits qui ne se suivent pas sur la page. Ø et pas en pouces.

#### HQProp
| Pièce | Classe | g | Ø | Pas | Pales | Texte de la page |
|---|---|---|---|---|---|---|
| [Racing R28 5.1x2.8x3](https://hqprop.com/hqprop-racing-prop-51x28x3r28-2cw2ccw-poly-carbonate-p0573.html) | 5po | 4,3 | 5,1 | 2,8 | 3 | « Propeller Diameter: 5.1 inch Pitch : 2.8 Blades : 3 […] Weight :4.3g » |
| [Racing R35 V2 5.1x3.5x3](https://hqprop.com/hq-racing-prop-r35v2-2cw2ccw-poly-carbonate-p0399.html) | 5po | 4,2 | 5,1 | 3,5 | 3 | « Propeller Diameter: 5.1inch Pitch : 3.5 Blades : 3 […] Weight :4.2g » |
| [Racing R36 5.1x3.6x3](https://hqprop.com/hq-racing-prop-r36-2cw2ccw-poly-carbonate-p0378.html) | 5po | 4,1 | 5,1 | 3,6 | 3 | « Propeller Diameter: 5.1inch Pitch : 3.6 Blades : 3 […] Weight :4.1g » |
| [Racing R42 5.1x4.2x3](https://hqprop.com/hq-racing-prop-r42-2cw2ccw-poly-carbonate-p0216.html) | 5po | 4,9 | 5,1 | 4,2 | 3 | « Propeller Diameter: 5.1inch Pitch : 4.2 Blades : 3 […] Weight :4.9g » |
| [HeadsUp R38 5.1x3.8x3](https://hqprop.com/headsup-racing-prop-r38-2cw2ccw-poly-carbonate-p0222.html) | 5po | 4,4 | 5,1 | 3,8 | 3 | « Propeller Diameter: 5.1inch Pitch : 3.8 Blades : 3 […] Weight :4.4g » |
| [HeadsUp R38C 4.9x4x3](https://hqprop.com/headsup-racing-prop-r38c-clear-2cw2ccw-poly-carbonate-p0331.html) | 5po | 4,2 | 4,9 | 4 | 3 | « Propeller Diameter: 4.9inch Pitch : 4 Blades : 3 […] Weight :4.2g » |
| [FlowerPig R29 V3 5.1x2.9x3](https://hqprop.com/flowerpig-r29v3-2cw2ccw-poly-carbonate-p0429.html) | 5po | 4,4 | 5,1 | 2,9 | 3 | « Propeller Diameter: 5.1 inch Pitch : 2.9 Blades : 3 […] Weight :4,4g » |
| [FlowerPig R29 V4 5.1x2.9x3](https://hqprop.com/flowerpig-r29v4-pink-2cw2ccw-poly-carbonate-p0548.html) | 5po | 4,3 | 5,1 | 2,9 | 3 | « Propeller Diameter: 5.1 inch Pitch : 2.9 Blades : 3 […] Weight :4.3g » |
| [FlowerPig R29.5 5.1x2.95x3](https://hqprop.com/flowerpig-r295-2cw2ccw-poly-carbonate-p0508.html) | 5po | 4,7 | 5,1 | 2,95 | 3 | « Propeller Diameter: 5.1 inch Pitch : 2.95 Blades : 3 […] Weight :4.7g » |
| [MCK 5.1 pouces](https://hqprop.com/mck-prop-2cw2ccw-poly-carbonate-p0417.html) | 5po | 4,2 | 5,1 | – | 3 | « Propeller Diameter: 5.1 inch Pitch : MCK Blades : 3 […] Weight :4,2g » |
| [Ethix P3 Peanut Butter & Jelly 5.1x3x3](https://hqprop.com/ethix-p3-peanut-butter-jelly-prop-2cw2ccw-poly-carbonate-p0276.html) | 5po | 3,5 | 5,1 | 3 | 3 | « Propeller Diameter: 5.1 inch Pitch : 3 Blades : 3 […] Weight :3.5g » |
| [Ethix P3.3 Mango Lassi 5.1x3.3x3](https://hqprop.com/ethix-p33html-p0389.html) | 5po | 3,5 | 5,1 | 3,3 | 3 | « Propeller Diameter: 5.1 inch Pitch : 3.3 Blades : 3 […] Weight :3.5g » |
| [Juicy J33 4.9x3.3x3](https://hqprop.com/hq-juicy-prop-j33-2cw2ccw-poly-carbonate-p0444.html) | 5po | 3,8 | 4,9 | 3,3 | 3 | « Propeller Diameter: 4.9 inch Pitch : 3.3 Blades : 3 […] Weight : 3.8g » |
| [Ummagawd 4Play 4.8x3.6x4](https://hqprop.com/ummagawd-4play-prop-gulf-2cw2ccw-poly-carbonate-p0225.html) | 5po | 4,05 | 4,8 | 3,6 | 4 | « Propeller Diameter: 4.8 inch Pitch : 3.6 Blades : 4 […] Weight :4.05g » |
| [Durable 4.8x3.4x4](https://hqprop.com/hq-durable-prop-48x34x4-grey-2cw2ccw-poly-carbonate-p0127.html) | 5po | 4,4 | 4,8 | 3,4 | 4 | « Propeller Diameter: 4.8 inch Pitch : 3.4 Blades : 4 […] Weight :4.4g » |
| [Durable 5x4x3 V1S](https://hqprop.com/hq-durable-prop-5x4x3v1s-2cw2ccw-poly-carbonate-p0078.html) | 5po | 4,74 | 5 | 4 | 3 | « Propeller Diameter: 5 inch Pitch : 4 Blades : 3 […] Weight : 4.74g » |
| [Durable 5x4x4 V1S](https://hqprop.com/hq-durable-prop-5x4x4v1s-2cw2ccw-poly-carbonate-p0079.html) | 5po | 4,42 | 5 | 4 | 4 | « Propeller Diameter: 5 inch Pitch : 4 Blades : 4 […] Weight : 4.42g » |
| [Durable 5x4.5x3 V1S](https://hqprop.com/hq-durable-prop-5x45x3v1s-2cw2ccw-poly-carbonate-p0052.html) | 5po | 4,19 | 5 | 4,5 | 3 | « Propeller Diameter: 5 inch Pitch : 4.5 Blades : 3 […] Weight : 4.19g » |
| [Durable 5x4.5x3 V3](https://hqprop.com/hq-durable-prop-5x45x3v3-2cw2ccw-poly-carbonate-p0251.html) | 5po | 4,74 | 5 | 4,5 | 3 | « Propeller Diameter: 5 inch Pitch : 4.5 Blades : 3 […] Weight : 4.74g » |
| [Durable 5x5 V1S bipale](https://hqprop.com/hq-durable-prop-5x5v1s-2cw2ccw-poly-carbonate-p0182.html) | 5po | 3,33 | 5 | 5 | 2 | « Propeller Diameter: 5 inch Pitch : 5 Blades : 2 […] Weight : 3.33g » |
| [Durable T5x3 bipale](https://hqprop.com/hq-durable-prop-t5x3-grey-2cw2ccw-poly-carbonate-p0232.html) | 5po | 2,35 | 5 | 3 | 2 | « Propeller Diameter: 5 inch Pitch : 3 Blades : 2 […] Weight :2.35g » |
| [Durable T5x2x3](https://hqprop.com/hq-durable-prop-t5x2x3-2cw2ccw-poly-carbonate-p0250.html) | 5po | 2,5 | 5 | 2 | 3 | « Propeller Diameter: 5 inch Pitch : 2 Blades : 3 […] Weight :2.5g » |
| [5x4x6](https://hqprop.com/https-hqprop-5x4x6-light-grey-2cw2ccw-poly-carbonate-p0336.html) | 5po | 9,45 | 5 | 4 | 6 | « Propeller Diameter: 5 inch Pitch : 4 Blades : 6 […] Weight :9.45g » |
| [5.1x2.5x3](https://hqprop.com/hqprop-51x25x3-grey-2cw2ccw-poly-carbonate-p0285.html) | 5po | 3,1 | 5,1 | 2,5 | 3 | « Propeller Diameter: 5.1 inch Pitch : 2.5 Blades : 3 […] Weight :3.1g » |
| [T5.1x2.5x3](https://hqprop.com/hqprop-t51x25x3-grey-2cw2ccw-poly-carbonate-p0278.html) | 5po | 2,97 | 5,1 | 2,5 | 3 | « Propeller Diameter: 5.1 inch Pitch : 2.5 Blades : 3 […] Weight :2.97g » |
| [5.1x4.5 bipale](https://hqprop.com/hqprop-51x45-grey-2cw2ccw-poly-carbonate-p0344.html) | 5po | 3,38 | 5,1 | 4,5 | 2 | « Propeller Diameter: 5.1 inch Pitch : 4.5 Blades : 2 […] Weight :3.38g » |
| [D5.1x5x3 cinequad](https://hqprop.com/hqprop-d51x5x3-grey-for-cinequads-p0358.html) | 5po | 5 | 5,1 | 5 | 3 | « Propeller Diameter: 5.1 inch Pitch : 5 Blades : 3 […] Weight : 5g » |
| [5.2x2.9x3](https://hqprop.com/hqprop-52x29x3-grey-2cw2ccw-poly-carbonate-p0572.html) | 5po | 4,8 | 5,2 | 2,9 | 3 | « Propeller Diameter: 5.2 inch Pitch : 2.9 Blades : 3 […] Weight :4.8g » |

#### Gemfan
| Pièce | Classe | g | Ø | Pas | Pales | Texte de la page |
|---|---|---|---|---|---|---|
| [Flash 5144-3](https://www.gfprops.com/products/gemfan-flash-5144-3.html) | 5po | 4,68 | 5,1 | 3,3 | 3 | « Weight:4.68g ; Pitch:3.3in ; Prop Dia:129.31mm » |
| [Flash 5149-3](https://www.gfprops.com/products/gemfan-flash-5149-3.html) | 5po | 4,59 | 5,1 | 3,5 | 3 | « Weight: 4.59g ; Pitch: 3.5in ; Prop Dia: 129.65mm » |
| [Flash 5152-2](https://www.gfprops.com/products/gemfan-flash-5152-2.html) | 5po | 3,8 | 5,1 | 4,2 | 2 | « Weight:3.8g ; Pitch:4.2in ; Prop Dia:129.42mm » |
| [Flash 5152S-3](https://www.gfprops.com/products/gemfan-flash-5152s-3.html) | 5po | 5 | 5,1 | 4,2 | 3 | « Weight:5g ; Pitch:4.2in ; Prop Dia:129.42mm » |
| [Windancer 5042-3](https://www.gfprops.com/products/gemfan-windancer-5042-3.html) | 5po | 4,1 | 5 | 3,4 | 3 | « Weight: 4.1g ; Pitch: 3.4in ; Prop Dia: 127.93mm » |
| [Windancer 5043-3](https://www.gfprops.com/products/gemfan-windancer-5043-3.html) | 5po | 4,59 | 5 | 3,4 | 3 | « Weight:4.59g ; Pitch:3.4in ; Prop Dia:127.93mm » |
| [Hulkie 5055S-3](https://www.gfprops.com/products/gemfan-hulkie-5055s-3.html) | 5po | 5,19 | 5,1 | 3,5 | 3 | « Weight:5.19g ; Pitch:3.5in ; Prop Dia:128.53mm » |
| [Hurricane 4937-3](https://www.gfprops.com/products/gemfanhurricane4937-3-1.html) | 5po | 3,5 | 4,9 | 3,4 | 3 | « Inch: 4.9in ; Pitch: 3.4in ; Weight: 3.5g » |
| [Vannystyle 5136-3](https://www.gfprops.com/products/gemfanvannystyle5136-3.html) | 5po | 4,3 | 5,15 | 3,6 | 3 | « Inch:5.15in ; Weight:4.3g ; Pitch:3.6in » |
| [Sbang 4934-3](https://www.gfprops.com/products/gemfansbang4934-3.html) | 5po | 3,5 | – | 3,4 | 3 | « Weight:3.5g ; Pitch:3.4 inch » |
| [Sbang 4935](https://www.gfprops.com/products/sbang4935newpropfreestyle.html) | 5po | 3,45 | 4,9 | 3,5 | 3 | « Pitch 3.5in ; Prop Diameter 124.46mm ; Weight 3.45g » |
| [Freestyle 3S](https://www.gfprops.com/products/gemfan-freestyle-3s.html) | 5po | 3,5 | 5,1 | 3 | 3 | « Weight:3.5g ; Pitch:3in ; Prop Dia:129mm » |
| [Freestyle 4S](https://www.gfprops.com/products/gemfan-freestyle-4s.html) | 5po | 3,6 | 5,1 | 3,6 | 3 | « Weight:3.6g ; Pitch:3.6in ; Prop Dia:129mm » |
| [LR 5126](https://www.gfprops.com/products/lr-5126.html) | 5po | 2,6 | 5,1 | 2,6 | 2 | « Weight: 2.6g ; Pitch: 2.6in ; Prop Dia: 129.9mm » |
| [51366 V3](https://www.gfprops.com/products/51366mckrev3.html) | 5po | 4,2 | 5,1 | 2,8 | 3 | « Inch: 5in ; Pitch: 2.8in ; Weight: 4.2g ; Prop Disk Diameter: 129.7mm » |
| [Fury 5128.0](https://www.gfprops.com/products/GemfanFury51280.html) | 5po | 4,3 | 5,1 | 2,8 | 3 | « Inch: 5in ; Pitch: 2.8in ; Weight: 4.3g ; Prop Disk Diameter: 129.7mm » |
| [Fury 5131.0](https://www.gfprops.com/products/GemfanFury51310chicun5cunluoju31inzhongliang42gkongjing5mmyansetouhuioufentouyingguangbaohelyushenputaozituijiandianji23062207jiangpanzhijing129mmzhongxinhoudu67mmzuidajiangyekuandu15mmcaizhiPCtedianFuryxiliexinjingsujiangyepipeigaokvdianjifanyin.html) | 5po | 4,2 | 5,1 | 3,1 | 3 | « Inch: 5in ; Pitch: 3.1in ; Weight: 4.2g ; Prop Disk Diameter: 129mm » |
| [5129.0](https://www.gfprops.com/products/gemfan5129.html) | 5po | 4,5 | 5,1 | 2,9 | 3 | « Pitch:2.9in ; Prop Disk Diameter:129.7mm ; Weight:4.5g » |
| [Proxy 5127.5](https://www.gfprops.com/products/gemfanproxy51275.html) | 5po | 4,2 | 5,1 | 2,75 | 3 | « Pitch 2.75in ; Prop Disk Diameter 129mm ; Weight 4.2g » |
| [Hurricane Max 51377](https://www.gfprops.com/products/hurricanemax51377.html) | 5po | 4,5 | 5,1 | 3 | 3 | « Inch: 5in ; Pitch: 3in ; Weight: 4.5g ; Prop Disk Diameter: 129.7mm » |
| [Minjae 5129.2](https://www.gfprops.com/products/minjae51292racingprop.html) | 5po | 4,12 | 5,1 | 2,92 | 3 | « Pitch 2.92in ; Prop Diameter 130.3mm ; Weight 4.12g » |
| [Thomas 5127.9-3](https://www.gfprops.com/products/thomas-51279-3.html) | 5po | 4,4 | 5,1 | 2,79 | 3 | « Pitch 2.79in ; Prop Diameter 129.69mm ; Weight 4.4g » |
| [DYH 5155 (football de drones)](https://www.gfprops.com/products/dyh5155dronesoccerprop.html) | 5po | 5,41 | 5,1 | 5,5 | 3 | « Pitch 5.5in ; Prop Diameter 129mm ; Weight 5.41g » |
| [Bash 3.5 3525-3 (trou de 3 mm)](https://www.gfprops.com/products/gemfan-35.html) | 3.5po | 1,8 | 3,5 | 2,5 | 3 | « Pitch 2.5in ; Prop Diameter 89.5mm ; Weight 1.8g » |
| [D3.5-3 cinewhoop](https://www.gfprops.com/products/d35-ducted-pc-3-blade-15mm-4-pairsbag.html) | 3.5po | 2,84 | 3,5 | 3 | 3 | « Pitch：3in ; Prop Diameter ：88.9mm ; Weight：2.84g » |
| [D90S cinewhoop](https://www.gfprops.com/products/gemfand90s.html) | 3.5po | 2,3 | – | – | 3 | « Weight / g :2.3g » |
| [D90S-5 cinewhoop](https://www.gfprops.com/products/gemfan-d90s-5-prop.html) | 3.5po | 3,6 | 3,5 | 3,3 | 5 | « Pitch 3.3in ; Prop Diameter 90mm ; Weight 3.6g » |
| [Freestyle 5226](https://www.gfprops.com/products/gemfan-freestyle-5226.html) | 5po | 4 | 5,3 | 2,6 | 3 | « Weight:4g ; Pitch:2.6in ; Prop Dia:134.2mm » |
| [Hurricane 5236](https://www.gfprops.com/products/gemfan-hurricane-5236-for-racing.html) | 5po | 3,9 | 5,3 | 3,6 | – | « Weight:3.9g ; Pitch:3.6in ; Prop Dia:134.1mm » |

#### iFlight
| Pièce | Classe | g | Ø | Pas | Pales | Texte de la page |
|---|---|---|---|---|---|---|
| [Nazgul R5 V2](https://shop.iflight.com/Nazgul-R5-V2-Tri-blades-CW-CCW-Propellers-3sets-6pairs-Pro1798) | 5po | 4,2 | 5,1 | – | 3 | « Blades: 3 blades Propeller Diameter: 5.1inch Pitch: 3.8mm Material: Polycarbonate Weight: 4.2g » |

### Données absentes
| Donnée | Pièces | Raison |
|---|---|---|
| Diamètre | Sbang 4934-3 | non publié ; le nom ne suffit pas |
| Diamètre et pas | D90S | non publiés ; la page dit seulement « 3.5 inch cinewhoop quad » |
| Pas | HQProp MCK | « Pitch : MCK » |
| | Nazgul R5 V2 | « Pitch: 3.8mm », unité impossible |
| Pales | Hurricane 5236 | non publié ; sur sa page, les photos dont la gravure se lit montrent « 5226R » |

### Points d'attention pour la revue
- **Poids d'une hélice** : aucune page n'écrit « par hélice ». Les sachets contiennent deux paires, et les poids (2,3 à 5,4 g, 9,45 g pour la six pales) sont ceux d'une seule hélice, du même ordre que les pièces déjà au catalogue.
- **Nombre de pales** : publié en texte par HQProp, iFlight, et par Gemfan pour la Fury 5128.0 et la 51377. Ailleurs chez Gemfan, il vient du nom (« -3 ») ou de la photo du produit ; la remarque de la pièce le dit, sauf pour la D3.5-3, dont le titre annonce « 3 Blade ». Onze pièces reposent sur une photo. La gravure du modèle n'a été relue que pour la 5226 et la 5236.
- **« 5in » et 129 ou 129,7 mm** (51366 V3, Fury 5128.0 et 5131.0, Hurricane Max 51377) : 5,1 saisi, règle du PO.
- **5226 et 5236** (5,3 pouces) : alerte rouge sur la plupart des châssis 5 pouces, voulue par le PO.
- **Poids surprenants, recopiés tels quels** : la 5x4x3 V1S (4,74 g, trois pales) est annoncée plus lourde que la 5x4x4 V1S (4,42 g, quatre pales), et porte les mêmes chiffres de poids et de moyeu que la 5x4.5x3 V3. Copie possible chez le fabricant, écrit en remarque de la pièce.
- **HQProp 5.2x2.9x3** : classée en 5 pouces, car HQProp la range dans sa catégorie 5.1". Sur un châssis de 5,1 pouces au plus, le contrôle affiche bien une alerte orange.
- **HQProp 4.8** (deux pièces) : rangées par HQProp dans sa catégorie 5".
- **Bash 3.5 3525-3** : mêmes dimensions que la Hurricane 3525-3 déjà présente, mais autre produit, à trou central de 3 mm.
- **Fury 5128.0** : deux pages chez Gemfan, mêmes chiffres ; une seule pièce.
- **HQProp MCK** : distincte de la Gemfan MCK 51466.

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| Gemfan [Floppy Proppy 5135-2](https://www.gfprops.com/products/gemfan-floppy-proppy-5135-2.html) | bipale au même poids (4,7 g), pas et diamètre que la 5135-3 à trois pales : fiche sans doute recopiée |
| Gemfan [SL 5130](https://www.gfprops.com/products/gemfan-sl-5130.html), [SL5125-3](https://www.gfprops.com/products/gemfan-sl5125-3.html) | « Weight:3.1 » et « Weight: 2.8 », sans unité |
| Gemfan [Starlight 51433-3](https://www.gfprops.com/products/starlight-led-props-51433-3.html), [D90-5](https://www.gfprops.com/products/gemfan-d90-5-3-5-cinewhoop-props.html) | poids non publié |
| iFlight [Nazgul Cine 3535](https://shop.iflight.com/nazgul-3535-cine-tri-blade-propeller-3sets-6pairs-pro1402) | poids non publié |
| iFlight [GEMFAN 5.1X3.6X3](https://shop.iflight.com/GEMFAN-5.1-3.6-3-Tri-blade-Prop-Pro2153) | modèle non nommé : 4,3 g et pas de 3,6, comme la Vannystyle 5136-3 saisie ; doublon probable |
| Axisflying [BB39](https://www.axisflying.com/products/axisflying-bb39-propeller) | aucune caractéristique en texte |
| Gemfan [D4-5](https://www.gfprops.com/product/index/details/id/107747.html) | 4 pouces, pas de classe |
| Gemfan 5524, 5536-3, 5552-3, D51 | vues dans les listes seulement, pages non lues : 5,5 pouces sans classe, ou 51 mm |
| HQProp Thin Electric 5x5 à 5x12, Gemfan 5.1X5X3 et Vortex | hélices d'avion, vues dans les listes seulement |
| Couleurs d'un même modèle | une seule pièce par modèle |

### Hélices de vol 3D, en attente du ticket 048 (4 pièces)
Lues et contrôlées, mais absentes de `helice.json` (PO, 2026-12-25) : la poussée d'une hélice classique ne vaut pas pour elles. Pales : texte pour HQProp, photo pour les 353D et 493D, nom pour la 513D-3.

| Pièce | Classe | g | Ø | Pas | Pales | Vol 3D | Texte de la page |
|---|---|---|---|---|---|---|---|
| [Gemfan 353D](https://www.gfprops.com/products/gemfan353dprops.html) | 3.5po | 2,4 | 3,5 | 2,5 | 3 | écrit sur la page | « Pitch 2.5in ; Prop Disk Diameter 88.9mm ; Weight 2.4g » |
| [Gemfan 493D](https://www.gfprops.com/products/gemfan493dpropellersforsmall-sizeddual-rotorfreestyleracingdrones.html) | 5po | 4,4 | 4,9 | 3,2 | 3 | écrit sur la page | « Pitch 3.2in ; Prop Diameter 124.46mm ; Weight 4.4g » |
| [Gemfan 513D-3](https://www.gfprops.com/products/gemfan-513d3.html) | 5po | 4,4 | 5,1 | 3,5 | 3 | d'après le nom, non écrit sur la page | « Weight:4.4g ; Pitch:3.5in ; Props Dia:129mm » |
| [HQProp 3D 5x3.5x3](https://hqprop.com/hqprop-3d-5x35x3-grey-2cw2ccw-poly-carbonate-p0282.html) | 5po | 4,77 | 5 | 3,5 | 3 | écrit sur la page | « Propeller Diameter: 5 inch Pitch : 3.5 Blades : 3 […] Weight :4.77g » |

### Réponses du PO (2026-12-25)
1. **« 5in » est une taille, les mm une mesure** : règle réécrite dans `docs/catalogue.md`, quatre diamètres passés à 5,1. La Fury 5131.0 n'affiche plus « ok » sur un châssis de 5 pouces au plus.
2. **5226 et 5236** : ajoutées en classe 5 pouces. Repère KV « non vérifié », plage non élargie.
3. **Poids sans « par hélice »** : accepté sans réserve, avec des ordres de grandeur par taille dans `docs/catalogue.md`.

Trois lignes [P] ajoutées au registre de `docs/sources.md`.

**Pièces existantes revérifiées sur leur page** : Hurricane 51433-3 (« Prop Dia:129.7mm », 5,1) et D90-3 (« Props Dia: 90mm/3.5'' », 3,5). Rien à changer.

### À lire par le porteur (13 pièces)
Dans un navigateur, photos et emballage compris.

| Pièce | À relever |
|---|---|
| [Gemfan Hurricane 5236](https://www.gfprops.com/products/gemfan-hurricane-5236-for-racing.html) (au catalogue) | nombre de pales |
| [Gemfan Sbang 4934-3](https://www.gfprops.com/products/gemfansbang4934-3.html) (au catalogue) | diamètre |
| [Gemfan D90S](https://www.gfprops.com/products/gemfand90s.html) (au catalogue) | diamètre, pas |
| [iFlight Nazgul R5 V2](https://shop.iflight.com/Nazgul-R5-V2-Tri-blades-CW-CCW-Propellers-3sets-6pairs-Pro1798) (au catalogue) | pas |
| [HQProp MCK](https://hqprop.com/mck-prop-2cw2ccw-poly-carbonate-p0417.html) (au catalogue) | pas |
| [HQProp 5x4x3 V1S](https://hqprop.com/hq-durable-prop-5x4x3v1s-2cw2ccw-poly-carbonate-p0078.html) (au catalogue) | poids (4,74 g ?) |
| [Gemfan Floppy Proppy 5135-2](https://www.gfprops.com/products/gemfan-floppy-proppy-5135-2.html) | poids |
| [Gemfan SL 5130](https://www.gfprops.com/products/gemfan-sl-5130.html) | poids et unité |
| [Gemfan SL5125-3](https://www.gfprops.com/products/gemfan-sl5125-3.html) | poids et unité |
| [Gemfan Starlight 51433-3](https://www.gfprops.com/products/starlight-led-props-51433-3.html) | poids, avec ou sans piles |
| [Gemfan D90-5](https://www.gfprops.com/products/gemfan-d90-5-3-5-cinewhoop-props.html) | poids, diamètre, pas |
| [iFlight Nazgul Cine 3535](https://shop.iflight.com/nazgul-3535-cine-tri-blade-propeller-3sets-6pairs-pro1402) | poids |
| [Axisflying BB39](https://www.axisflying.com/products/axisflying-bb39-propeller) | poids, diamètre, pas, pales |

### Comment les pages ont été lues
- **Client** : `catalogue-reader/1.0 (automated AI assistant)`, le même pour les `robots.txt`, les pages et les images. Pas de cache ni de moteur de recherche.
- **`robots.txt`** lu à part, avant toute page : hqprop.com, gfprops.com, shop.iflight.com, axisflying.com et images-oss.2cshop.com (photos Gemfan). Aucun n'interdit les pages lues, ne demande de délai, ni ne nomme un assistant d'IA. Celui de hqprop.com bloque une liste de robots nommés, dont `aiHitBot` ; aucun n'est le nôtre. Celui des photos ne contient qu'un préambule sur les « content signals », sans signal ni règle.
- **Délai** : 3 s entre deux pages ou images. **Aucun refus** ; quelques 404, passés.
- **Non essayés** : les boutiques, et les marques sans page chez ces fabricants (T-Motor, Dalprop, Azure Power). Le nombre visé était atteint avec les fabricants seuls.

### Vu dans une pièce existante, non corrigé
- `helice-gemfan-floppy-proppy-5135-3` : 4,7 g, le même poids que la bipale 5135-2 ; l'une des deux fiches est sans doute fausse.

### Corrections après la revue (2026-12-25)
| Point | Fait |
|---|---|
| I1 | 353D, 493D, 513D-3 et HQProp 3D 5x3.5x3 retirées, en attente du ticket 048 |
| M1 | remarque ajoutée à la 5x4x3 V1S |
| M2 | `helice-gemfan-hurricane-3525-3` : 1,8 g au lieu de 1,75 g, avec la [page Gemfan](https://www.gfprops.com/products/gemfan3525-3.html) pour source |
| 5226 et 5236 | jamais de poussée « exacte » : aucun essai du catalogue en 5,3 pouces. 5226 « manquante » partout, 5236 « approchée » au mieux |

### Fichiers
`src/catalogue/donnees/helice.json`, `docs/catalogue.md`, `docs/sources.md`, `tests/domaine/catalogue-helices-041-6.test.ts`, `docs/tests.md`, cette fiche.

### Comment tester
`npm ci`, `npx jest tests/domaine/catalogue-helices-041-6 src/catalogue`, puis `npm run verifier`.

### Résultats
Après les réponses du PO et la revue : types et lint sans erreur, export Android et iOS réussi, dossier supprimé, `expo-doctor` 20/20. Suite complète : **83 suites, 3 955 tests verts**.

Non vérifié sur appareil : aucun écran dans ce ticket. CI non exécutée.

## Revue + QA (2026-12-25)

**Verdict : vert.** Les 60 pièces sont conformes à leur page. Un point important pour le PO (I1), qui tient à la règle de calcul et non aux données. Travail relu : commit bf5d418. Ni code ni données modifiés par la QA ; aucun site ouvert, relecture sur les copies de pages du développeur.

### Relecture des données
- **60 pièces sur 60** comparées à leur page par un script écrit à part : poids, diamètre et pas sans écart. Pales publiées en texte : les 29 HQProp relues, sans écart.
- **12 comptages sur photo** refaits sur les images d'origine, chacune citée par la page de sa pièce : onze hélices à trois pales, la LR 5126 à deux. Tous exacts.
- **Poids d'une hélice** : aucune page ne l'écrit. Les ordres de grandeur le confirment, un poids de paire ou de sachet serait deux à huit fois plus élevé.
- **5x4x3 V1S** : la page dit bien 4,74 g, contre 4,42 g pour la quatre pales. Poids et moyeu (13,2 et 7,2 mm) identiques à ceux de la 5x4.5x3 V3 : copie probable chez le fabricant, non prouvée.
- **Hurricane 3525-3** (déjà au catalogue) : **1,8 g** est la valeur prouvée, sur la page Gemfan. Rien dans les copies ne prouve 1,75 g, saisi d'après TBS.
- **Floppy Proppy** : la page de la 5135-2 donne 4,7 g, pas 3,5 et 129,6 mm. Celle de la 5135-3 n'est pas dans les copies : impossible de dire laquelle est fausse. Écarter la 5135-2 est justifié.
- **Doublons** : aucun certain. La Bash 3.5 a les mêmes chiffres que la Hurricane 3525-3 ; seul le trou central diffère (3 mm contre 1,5 mm).
- Comptes de la fiche exacts : 29 + 30 + 1, 53 complètes, 15 pièces à lire. Aucune pièce existante modifiée.

### Effet sur les calculs
Chaque hélice essayée avec les 66 moteurs à tableau de poussée et avec tous les châssis du catalogue ; temps de vol calculé avec 24 moteurs 5 pouces en 6S, dans les trois styles.
- Diamètre absent : jamais « ok » pour le châssis, jamais de poussée.
- Châssis « ok » seulement si le diamètre saisi tient dans la taille annoncée.
- Poussée « exacte » seulement à dimensions identiques à celles d'un essai ; pas absent : « approchée » au mieux.
- Temps de vol : mêmes plages que les hélices déjà présentes, sauf le repli « très approximatif », un peu plus bas (6,2 min au lieu de 7,3 au minimum, style calme).

### Important
**I1. Hélices de vol 3D : poussée « exacte » d'après l'essai d'une hélice classique.** La règle ne compare que diamètre, pas et pales. La 353D reçoit ainsi une poussée « exacte » avec 4 moteurs (E3 1404 en trois KV, C155), mesurés avec des HQProp T3.5x2.5x3 ou de mêmes dimensions ; la 513D-3 avec 4 autres (XING2 2207 Black en deux KV, AF2406, AF2207.5), mais seul son nom suggère le vol 3D, sa page n'en dit rien. La HQProp 3D 5x3.5x3 et, selon le moteur, les autres restent « approchées » ou « manquantes ». Une pale de vol 3D, prévue pour pousser dans les deux sens, a en général un autre dessin (connaissance générale, non sourcée ici), et les besoins (§7) disent que la poussée en dépend. Le chiffre n'est pas prouvé faux, mais « exacte » n'est pas prouvé non plus. La limite existait déjà pour tout modèle de mêmes dimensions ; elle est plus gênante ici. **À trancher par le PO** : plafonner à « approchée » pour ces hélices (ticket à part), ou les retirer en attendant. Ne bloque pas le lot.

### Mineur
- **M1.** La 5x4x3 V1S n'a aucune remarque dans `helice.json` : le doute sur son poids n'est écrit que dans cette fiche.
- **M2.** Hurricane 3525-3 : passer de 1,75 à 1,8 g, avec la page Gemfan pour source (pièce existante, hors du lot).

### Tests
- Types, lint, export Android et iOS, `expo-doctor` : réussis. Suite complète : **83 suites, 3 943 tests verts**.
- **Contre-épreuve** : poids d'un sachet pour la 5x4x6, diamètre 5,1 pour la 51366 V3, trois pales pour la Flash 5152-2, 5,1 pouces pour la 5.2x2.9x3. Quatre tests échouent, un par faute. Annulée, `git diff` vide.
- Aucun test ajouté : ceux du lot couvrent les cas utiles.

### Non vérifié
- Les pages en ligne : seules les copies ont été relues.
- Le poids réel des hélices, dont la 5x4x3 V1S, et la page de la Floppy Proppy 5135-3.
- Essai sur appareil (aucun écran dans ce ticket) et CI.
- Laissés au PO, non comptés comme défauts : « 5in » et 129,7 mm, les 5,3 pouces, la mention du poids.

## Contrôle QA des changements (2026-12-25)

**Verdict : vert.** Contrôle limité à ce qui a changé entre bf5d418 et c6818b9, sur les copies des pages ; aucun site ouvert.

- **Réponses du PO** : les règles du diamètre et du poids sont mot pour mot dans `docs/catalogue.md`, seule la mention « (PO, 2026-12-25, 041-6) [P] » est ajoutée. Quatre diamètres à 5,1, remarques conformes. Trois lignes [P] dans `docs/sources.md`. La ligne [P] sur le vol 3D reste à écrire avec le 048.
- **5226 et 5236** : poids, pas et millimètres conformes à leur page. 5226 : trois pales et gravure « 5226R » vues sur la photo. 5236 sans nombre de pales : justifié, les photos de sa page montrent des hélices de même forme que la 5226.
- **Vol 3D** : les quatre pièces sont absentes des données, et aucun fichier de `src` ou `tests` ne cite leur identifiant.
- **Hurricane 3525-3** : 1,8 g et 89,5 mm sur la page Gemfan.
- **Autres pièces** : comparées par script, aucune autre ne change, sauf la remarque de la 5x4x3 V1S (M1). Par rapport à `develop` : 58 ajouts, 126 au total, 53 complètes, une seule pièce existante modifiée (3525-3).

### Effet sur les calculs, avant et après
Toutes les hélices essayées avec tous les moteurs (1S à 6S) et tous les châssis du catalogue. Seules les pièces ci-dessous changent.

| Pièce | Poussée « exacte » nouvelle | Châssis « ok » nouveau |
|---|---|---|
| 51366 V3, Fury 5128.0, Hurricane Max 51377 | aucune ; « approchée » dans 3 cas | taille de 5,1 pouces ou plus seulement |
| Fury 5131.0 | 3 cas : XING-E Pro 2207 1800KV en 6S, 2450 et 2750KV en 4S, essais en 5,1 x 3,1 x 3 ; voulu par le PO | aucun ; 21 « ok » trop optimistes retirés |
| 5226 | aucune, toujours « manquante » | maximum de 5,3 ou 5,5 pouces seulement |
| 5236 | aucune ; « approchée » au mieux | idem |

### Tests
- Types, lint, export Android et iOS (dossier supprimé), `expo-doctor` 20/20 : réussis. Suite complète : **83 suites, 3 955 tests verts**, aucun délai dépassé.
- **Contre-épreuve** : 51377 remise à 5 pouces, 5226 à 5,1, trois pales données à la 5236. Les tests du lot échouent ; données rétablies, `git diff` vide.

Points I1, M1 et M2 de la première passe : levés. Non vérifié : pages en ligne, CI. Appareil : sans objet, aucun écran.
