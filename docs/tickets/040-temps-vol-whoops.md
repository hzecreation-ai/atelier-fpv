# 040 — Temps de vol par le tableau : whoops et essais défavorables

- Taille : S — Écran : non — US : CAL-4
- Dépend de : 003, 038, et **008 fusionné**. **À passer avant 016**, qui affiche ces temps.
- Statut : **revue + QA verte** (2026-12-25), règle codée selon la décision du PO ; reste ouvert : le critère du tableau de comparaison, qui attend une lecture humaine

## Problème
Quand un moteur a un tableau de poussée, le temps de vol part de mesures **au banc, hélice sans conduit**. Pour un whoop, le résultat peut être nettement trop court, avec une fourchette étroite (− 25 / + 15 %), donc un chiffre faux qui paraît précis. Le repli sans tableau, lui, encadre les vols publiés (038, règle 5).

Trop court est le côté sans danger pour la batterie, mais le pilote pourrait écarter un bon build, ou ne plus croire l'appli.

### Ordres de grandeur
Calcul à la main, freestyle, 80 % de la capacité, 3,7 V ; rendement au banc pris dans la fiche 008. **Ce n'est pas le résultat du moteur de calcul**, et les moteurs ne sont pas forcément ceux de ces quads.

| Quad | Rendement supposé | Temps estimé | Vol publié |
|---|---|---|---|
| Air65, 25,0 g, 1S 300 mAh | 1,42 g/W (BETAFPV 0702 36000KV) | 1,5 min (1,1 à 1,7) | 4 à 4,5 min |
| Air75, 33,5 g, 1S 450 mAh | 2,63 g/W (BETAFPV 0802 22000KV) | 3,1 min (2,4 à 3,6) | 5,5 à 6 min |

### Même doute en 5 pouces
Revue du 006 : AF2207.5 1960KV, J40, 6S 1600 mAh, 718 g : **2,2 min** en freestyle. Les deux autres builds de cette revue reviennent à environ 230 W/kg en vol stationnaire, celui-ci à environ 540 (calcul à partir de leurs résultats ; repli : 250). À comparer au GEPRC Vapor D5 : 698 g, 6S 1100 mAh, environ 3 min en vol agressif et 4 en vol plus doux.

## Travail
1. Relever, sur les pages d'essai, le moteur, l'hélice et le poids exacts de chaque quad. Moteur non précisé : l'écrire, ne pas deviner.
2. Calculer chaque vol **avec le moteur de calcul**, par le tableau puis par le repli, dans les trois styles.
3. Mobula6 et Mobula6 HDZero : les tableaux Happymodel n'ont pas les gaz et ne sont pas au catalogue. Utiliser les rendements cités au 008, à la main, et le signaler.
4. Pour tous les moteurs du catalogue qui ont un tableau : puissance en vol stationnaire par kilo, avec un build type par classe. Repérer ceux qui s'écartent du repli, whoops et 5 pouces, sans se limiter à Axisflying.
5. Remettre les résultats au PO, qui tranche. Puis coder la règle retenue.

Vols de comparaison (Oscar Liang ; détail dans `docs/sources.md` et la fiche 038) : [Mobula6](https://oscarliang.com/mobula6), [Mobula6 HDZero](https://oscarliang.com/mobula6-hdzero), [Air65](https://oscarliang.com/betafpv-air65/), [Air75](https://oscarliang.com/betafpv-air75/) ; en 5 pouces, [Vapor D5](https://oscarliang.com/geprc-vapor-d5-o4/) et [CineFlow 5](https://oscarliang.com/iflight-cineflow-5/).

## Options
| Option | Pour | Contre |
|---|---|---|
| A. Garder | Rien à faire | Chiffre faux et trop précis si l'écart se confirme |
| B. Élargir la fourchette vers le haut | Garde les mesures du moteur | La valeur centrale reste trop basse |
| C. Repli pour les hélices de whoop | Encadre les 4 vols publiés | Deux moteurs différents donnent le même temps |
| D. Repli dès que le tableau demande beaucoup plus de puissance que le repli | Une seule règle pour whoops et 5 pouces, sans viser une marque | Seuil à choisir [P] ; saut de résultat autour du seuil |

**Avis provisoire du PO** [P] : C pour les whoops si l'écart se confirme ; pour le 5 pouces, D ou B selon le point 4. Pas de coefficient de correction calé sur quatre vols : trop peu de données. Aucune règle par marque.

**Repère de décision** [P] : l'option retenue place chaque vol publié dans la fourchette, et sa valeur centrale ne dépasse pas le vol publié de plus de 10 %. Si aucune n'y arrive, le PO choisit la plus prudente et l'écrit.

## Résultats des points 1 à 4 (développeur, 2026-12-25)
**En attente de la décision du PO. Aucun code de production modifié.** Temps en minutes, freestyle sauf mention, fourchette entre parenthèses. Script de mesure hors du dépôt, qui appelle `tempsVol` et `courantStationnaire`.

### 1. Moteur, hélice et poids des quads
**Les six pages d'essai n'ont pas été relues** : le `robots.txt` d'oscarliang.com interdit le site à plusieurs robots d'IA (dont ClaudeBot), et `docs/catalogue.md` demande de ne pas lire ces pages. Poids et vols viennent des chiffres déjà notés (`docs/sources.md`, 038). Le **modèle exact essayé reste donc à relever dans un navigateur**. Ce que publient les fabricants :

| Quad | Moteur | Hélice | Au catalogue ? | Source |
|---|---|---|---|---|
| Mobula6 HDZero | EX0802 19000KV | Gemfan 1210 **ou** 1219 bipale : la page se contredit | non | [Happymodel](https://www.happymodel.cn/index.php/2022/06/22/mobula6-hdzero-1s-65mm-hd-brushless-whoop/) |
| Mobula6 | SE0802, 19000 ou 25000KV selon l'édition ; édition essayée inconnue | Gemfan 1219-3 | non | [Happymodel](https://www.happymodel.cn/index.php/2019/11/22/happymodel-mobula6-1s-65mm-brushless-whoop-drone/) |
| Air65 | **à confirmer** dans un navigateur | à confirmer | à confirmer | page BETAFPV refusée (erreur 429) |
| Air75 | **à confirmer** dans un navigateur | à confirmer | à confirmer | page BETAFPV refusée (erreur 429) |
| Vapor D5 | SPEEDX2 2207E 1960KV | Gemfan 5136 | non | [GEPRC](https://geprc.com/product/geprc-vapor-d5-hd-o4-pro-fpv-drone/) |
| CineFlow 5 | **à confirmer** | à confirmer | à confirmer | page iFlight introuvable (erreur 404) |

### 2. Vols publiés : tableau contre repli
Presque aucun de ces moteurs n'est au catalogue. Le temps « par le tableau » est donc celui du même quad **avec les moteurs du catalogue les plus proches** : une indication, pas une mesure de ce quad.

| Quad | Vol publié | Par le tableau, moteurs supposés | Par le repli |
|---|---|---|---|
| Air65, 25,0 g, 300 mAh | 4 à 4,5 | 0702 II 30000KV : **1,36** (1,02 à 1,56) ; les sept 0702 : 1,26 à 1,92 | **3,55** (1,78 à 5,33) |
| Air75, 33,5 g, 450 mAh | 5,5 à 6 | trois BETAFPV 0802, 1614-3 : **2,78 à 3,27** (2,08 à 3,76) | **3,98** (1,99 à 5,96) |
| Vapor D5, 698 g, 6S 1100 | 3 à 4 | AF2207.5 : **1,53 à 2,32** ; XING2 Black 2050KV : 3,46 à 3,71 | **3,36** (1,68 à 5,04) |
| CineFlow 5, 685 g, 6S 1100 | environ 5 | XING2 Black 2050KV, 5,1 × 3,6 : **3,78** (2,84 à 4,91) | **3,42** (1,71 à 5,13) |

Autres styles : calme = freestyle × 1,67 ; course = freestyle × 0,67.

| Repli | Calme | Freestyle | Course |
|---|---|---|---|
| Mobula6 HDZero | 4,70 | 2,82 | 1,88 |
| Air65 | 5,92 | 3,55 | 2,37 |
| Mobula6 | 5,44 | 3,26 | 2,18 |
| Air75 | 6,63 | 3,98 | 2,65 |
| Vapor D5 | 5,60 | 3,36 | 2,24 |
| CineFlow 5 | 5,70 | 3,42 | 2,28 |

| Par le tableau | Calme | Freestyle | Course |
|---|---|---|---|
| Air65, 0702 II 30000KV | 2,26 | 1,36 | 0,90 |
| Air75, 0802 22000KV | 5,46 | 3,27 | 2,18 |
| Vapor D5, AF2207.5 1960KV avec J40 | 2,55 | 1,53 | 1,02 |
| CineFlow 5, XING2 Black 2050KV | 6,30 | 3,78 | 2,52 |

### 3. Happymodel, à la main
**Pas le moteur de calcul** : rendements au banc cités au 008, 3,7 V, 80 % de la capacité, freestyle.

| Quad | Rendement | Temps à la main | Repli | Vol publié |
|---|---|---|---|---|
| Mobula6 HDZero, 31,5 g | EX0802, 2,2 à 2,7 g/W | 1,9 à 2,3 | 2,82 | 2,75 |
| Mobula6, 27,2 g | EX0802 supposé proche du SE0802 | 2,1 à 2,6 | 3,26 | environ 4,5 (deux lecteurs : 2 à 2,5) |
| [Mobula6 2024](https://www.happymodel.cn/index.php/2024/02/24/mobula6-2024-1s-65mm-ultra-light-micro-fpv-whoop-bnf/), 17,7 + 7,7 g supposés | SE0702, 2,0 à 2,65 g/W | 2,1 à 2,8 | **3,50** (1,75 à 5,24) | **2 à 2,5**, en intérieur, selon le fabricant |

**Le banc n'est donc pas toujours trop pessimiste** : sur le Mobula6 2024 il tombe juste, et c'est le repli qui dépasse de 40 %. Le [Mobula6 Race HD](https://www.happymodel.cn/index.php/2024/09/15/happymodel-mobula6-race-hd-bnf-built-in-hdzero-aio5-flight-controller/) (19,3 + 7,7 g supposés) annonce 2,5 à 3 ; repli 3,29. Les deux restent dans la fourchette du repli. L'écart net concerne les 0702 BETAFPV et VCI.

### 4. Moteurs du catalogue qui s'écartent du repli
Écart = temps par le repli ÷ temps par le tableau : c'est aussi la puissance du tableau (à 3,7 V par élément) ÷ 250 ou 300 W/kg. Builds types : 65 mm 25 g ; 75 mm 33 g en 1S, 55 g en 2S ; 3,5 pouces 160 / 200 / 250 / 400 g en 2S / 3S / 4S / 6S ; 5 pouces 500 g en 4S, 650 g en 6S. À ± 15 % de poids, l'écart bouge peu (0,2 au plus).

**Tableau plus pessimiste que le repli, écart de 1,25 ou plus**

| Classe | Moteur (hélice) | W/kg | Écart |
|---|---|---|---|
| 65 mm | VCI 0702 Pro DB 30000 / 27000 / 23000KV | 849 / 831 / 674 | 2,83 / 2,77 / 2,25 |
| 65 mm | BETAFPV 0702 II 30000KV | 786 | 2,62 |
| 65 mm | BETAFPV 0702 30000 / 36000 / 25000KV | 711 / 673 / 555 | 2,37 / 2,24 / 1,85 |
| 65 mm | T-Motor M0802 V2 (1,22 × 2, tripale) | 432 | 1,44 |
| 75 mm | T-Motor M0802 V2 (35 mm quadripale) | 451 | 1,50 |
| 75 mm | T-Motor M1002 (1635-3) | 439 | 1,46 |
| 75 mm | BETAFPV 0802 28000 / 25000KV | 429 / 404 | 1,43 / 1,35 |
| 3,5 po | Axisflying C206 2750KV ; iFlight XING2 2205 3200KV | 429 ; 430 | 1,43 ; 1,43 |
| 3,5 po | Axisflying C224 2300KV, 6S | 378 | 1,26 |
| 5 po | Axisflying AF2207.5 1960KV : J40 / 4,9 × 3,7 / 5,1 × 3,6 | 549 / 429 / 362 | 2,20 / 1,71 / 1,45 |
| 5 po | Axisflying AF2406 2080KV : 5,1 × 3,5 / 5,1 × 3,6 | 468 / 382 | 1,87 / 1,53 |
| 5 po | Axisflying AF2207.5 1860KV : 5,1 × 3,5 / 5,1 × 3,6 | 419 / 393 | 1,68 / 1,57 |
| 5 po | Axisflying C246 2050KV : 5,1 × 3,6 / 4,9 × 3,7 | 339 / 333 | 1,36 / 1,33 |

**Tableau plus optimiste que le repli, écart de 0,80 ou moins** (le côté sensible pour la batterie)

| Classe | Moteur | Écart |
|---|---|---|
| 75 mm | T-Motor M1002 (35 mm tripale) | 0,59 |
| 75 mm | RCinPower 1003, trois KV ; 1002 19000KV (1610-2) | 0,75 à 0,79 |
| 3,5 po | EMAX E3 1404 6000 / 3700 / 4800KV | 0,67 à 0,80 |
| 3,5 po | SpeedyBee 1507 ; Axisflying C224 2750KV en 4S | 0,74 ; 0,75 |

- En 5 pouces, tous les autres tableaux sont entre 0,85 et 1,20, puis plus rien jusqu'à 1,33 : un seuil de **1,25** sépare nettement les deux groupes.
- Les « bons » moteurs de 5 pouces commencent leur tableau loin au-dessus du vol stationnaire : leur courant est extrapolé. Celui de l'AF2207.5 avec J40 est presque **mesuré** à ce point (182 g pour 180 g voulus). Son écart vient des chiffres du fabricant, pas de notre calcul ; rien ne prouve qu'ils soient faux.

### 5. Effet des options
Part des tableaux de la classe qui placent **tout** le vol publié dans la fourchette, si le quad avait ce moteur. En 65 mm : 12 tableaux ; 75 mm : 25 ; 5 pouces 6S : 23.

| Vol publié | A | B, haut à + 60 % | B, haut à + 120 % | C | D à 1,25 | D à 1,5 | **C + D à 1,25** |
|---|---|---|---|---|---|---|---|
| Mobula6 HDZero | 4 | 5 | 8 | **12** | 12 | 11 | **12 / 12** |
| Air65 | 3 | 4 | 5 | **12** | 11 | 10 | **12 / 12** |
| Mobula6 | 2 | 4 | 5 | **12** | 10 | 9 | **12 / 12** |
| Air75, 5,5 min | 13 | 20 | 25 | **25** | 17 | 14 | **25 / 25** |
| Air75, 6 min | 7 | 20 | 23 | **0** (haut à 5,96) | 7 | 7 | **0 / 25** |
| Vapor D5 | 9 | 15 | 21 | 9 | **18** | 15 | **18 / 23** |
| CineFlow 5 | 1 | 9 | 17 | 1 | **10** | 7 | **10 / 23** |

**Valeur centrale** (au plus 10 % au-dessus du vol publié) : tenue avec C sur ces six vols (mais pas sur les 2 à 2,5 min du Mobula6 2024, annoncés par le fabricant). Avec A, B ou D, deux tableaux trop optimistes ne la tiennent pas : RCinPower 0802 22000KV sur le Mobula6 HDZero (3,05 pour 2,75) et T-Motor M1002 en 35 mm sur l'Air75 (6,77 pour 6).

**Builds témoins**

| Build | Aujourd'hui (A) | B, haut à + 60 % | C | D à 1,25 |
|---|---|---|---|---|
| BlackBird V4, 6S | 6,1 (4,6 à 8,0) | 6,1 (4,6 à 9,8) | inchangé | inchangé (écart 0,93) |
| XING-E Pro 2207 2450KV, 4S | 4,1 (3,1 à 5,4) | 4,1 (3,1 à 6,6) | inchangé | inchangé (0,90) |
| AF2207.5 J40, 718 g | 2,2 (1,6 à 2,8) | 2,2 (1,6 à 3,5) | inchangé | **4,7** (2,4 à 7,1) (2,20) |
| 65 mm, 0702 25000KV | 2,2 (1,7 à 2,6) | 2,2 (1,7 à 3,6) | **4,2** (2,1 à 6,3) | 4,2 (1,87) |
| 75 mm, 0802 22000KV | 4,4 (3,3 à 5,0) | 4,4 (3,3 à 7,0) | **5,3** (2,6 à 7,9) | inchangé (1,21) |
| 45 mm 2S, DJI O4 | 5,0 (3,7 à 6,5) | 5,0 (3,7 à 8,0) | **3,7** (1,9 à 5,6) | inchangé (0,75) |

- **B** : il faudrait + 195 à + 232 % pour le 0702 II sur l'Air65, et + 68 à + 116 % pour les BETAFPV 0802 sur l'Air75. La valeur centrale reste fausse.
- **C** : seule option qui encadre les quatre whoops avec tous les tableaux, à 0,04 min près pour les 6 min de l'Air75 (déjà accepté au 038). Elle corrige aussi les tableaux trop optimistes.
- **D seule** : ne suffit pas pour l'Air75. Le BETAFPV 0802 22000KV (écart de 1,21) garde son tableau et s'arrête à 3,8 min.
- **D en 5 pouces** : aucune option raisonnable ne passe avec tous les tableaux. Les échecs restants sont petits pour le Vapor D5 (haut à 3,6 à 3,96 pour 4). Pour le CineFlow 5, le tableau du XING2 Black 2050KV (moteur supposé) s'arrête à 4,91 pour « environ 5 ».

### Recommandation
**C + D, repère non tenu à la lettre** : 6 min de l'Air75, et une partie des 5 pouces.
1. **C** : repli toujours, pour une hélice de **moins de 2 pouces** [P]. Le catalogue va jusqu'à 1,8 pouce en whoop, puis reprend à 3,5.
2. **D** : à partir de 2 pouces, repli si l'écart est de **1,25 ou plus** [P]. Moteurs concernés aujourd'hui : AF2207.5, AF2406, C246 2050KV, C206 2750KV, C224 2300KV et XING2 2205. Sans règle par marque.

À savoir avant de trancher :
- **D rend l'appli moins prudente** : l'AF2207.5 avec J40 passe de 2,2 à 4,7 min, et ses 2,2 min sortent de la nouvelle fourchette. Aucun vol publié avec ce moteur ne le justifie directement. Choix plus prudent : C seule, et le 5 pouces reste comme aujourd'hui.
- Saut au seuil : la valeur centrale monte de 25 %, et la fourchette s'élargit des deux côtés. Le C224 2300KV est à 1,26, donc juste au bord : il peut basculer selon le poids.
- Aucun vol publié en 3,5 pouces : D y est appliquée sans preuve.
- Avec C, tous les moteurs de whoop donnent le même temps à poids et batterie égaux. Le repli reste optimiste face aux vols annoncés par Happymodel.

### Questions au PO
1. C + D, C seule, ou autre ? Seuils : 2 pouces et 1,25 ?
2. D s'applique-t-elle en 3,5 pouces, faute de vol de comparaison ?
3. Texte de `cal.temps_vol.repli` quand un tableau existe : il dit « le tableau de poussée du moteur manque ou n'est pas utilisable », ce qui ne serait plus exact. À réécrire.
4. Avec C ou D, faut-il encore bloquer le repli pour `au_dela_tableau` et `courant_inconnu` (038, règles 1 et 6) ? Proposition : oui, inchangé.
5. Six pages d'essai interdites par `robots.txt` : quelqu'un relève-t-il le moteur dans un navigateur ? Elles ont déjà servi de source au 003 et au 038.

## Décision du PO (2026-12-25)
**C pour les whoops. D refusée. À partir de 2 pouces, seul le haut de la fourchette peut monter.** Tout est [P].

### 1. Hélice de moins de 2 pouces : repli toujours
- Diamètre connu et **strictement inférieur à 2 pouces** : 300 W/kg × style, ± 50 %, qualité `tres_approximative`, avec ou sans tableau. `manquants` est vide : un tableau ne changerait pas ce temps.
- Pourquoi : cette règle encadre les quatre vols publiés (à 0,04 min près pour les 6 min de l'Air75) et les deux temps annoncés par Happymodel. Elle corrige aussi les tableaux trop optimistes (T-Motor M1002 en 35 mm : 6,8 min pour 5,5 à 6).
- Point faible : sur le Mobula6 2024, la valeur centrale (3,5) dépasse de 40 % le haut du temps annoncé (2 à 2,5). Ce temps reste dans la fourchette (1,7 à 5,2). L'écran montre donc la fourchette d'abord, et `cal.temps_vol.securite` reste affiché en permanence (016).
- Bas du tableau avec haut du repli : non retenu pour les whoops. L'Air65 donnerait 1,0 à 5,3 min, trop large pour servir.

### 2. Hélice de 2 pouces ou plus, tableau lisible : valeur centrale et bas inchangés
- **Haut = le plus grand des deux** : haut du tableau (+ 15 ou + 30 %), ou **valeur centrale du repli** (même batterie, même poids, même style, même `facteurCorrection`).
- Si le repli l'emporte strictement : qualité `tres_approximative` et texte `cal.temps_vol.tableau_incertain`. Sinon, rien ne change.
- Pas de seuil de 1,25, donc pas de saut des minutes. Le temps ne remonte pas quand le poids augmente : les deux calculs baissent.
- **D refusée** : aucun vol publié avec ces moteurs ne justifie de passer de 2,2 à 4,7 min. Un temps trop long pousse à vider la batterie, un temps trop court est seulement gênant. L'élargissement dit que nos deux calculs divergent ; il ne prouve pas que le tableau est faux.
- **3,5 pouces** : même règle. Sans vol de comparaison, la valeur centrale ne bouge pas.
- Diamètre inconnu : comme aujourd'hui.

### 3. Textes exacts
`cal.temps_vol.repli` : **inchangé**. Il ne sert plus qu'à partir de 2 pouces ou si le diamètre est inconnu, sans tableau utilisable : il reste vrai. Deux clés nouvelles :

| Clé | Texte |
|---|---|
| `cal.temps_vol.petite_helice` | Estimation très approximative : avec une hélice de moins de {{diametre_po, number}} pouces, l'appli n'utilise pas le tableau de poussée du moteur, car il peut donner un temps très éloigné des vols réels. Elle compte {{utilisable_pct}} % des {{capacite_mah, number}} mAh de la batterie et une puissance moyenne de {{puissance_w_kg, number(maximumFractionDigits: 0)}} W par kilo, selon le style de vol. À poids et batterie égaux, changer de moteur ne change donc pas ce temps. Le vrai temps de vol peut être très différent. |
| `cal.temps_vol.tableau_incertain` | Estimation très approximative : deux calculs donnent des temps éloignés. Le premier part du tableau de poussée du moteur : {{utilisable_pct}} % des {{capacite_mah, number}} mAh de la batterie ÷ courant moyen de {{courant_moyen_a, number(maximumFractionDigits: 1)}} A (courant en vol stationnaire × {{facteur, number}} pour ce style de vol). Le second part du poids du quad et donne {{repli_min, number(maximumFractionDigits: 1)}} min : c'est le haut de la fourchette. Rien ne dit lequel est le plus juste : prévois plutôt le bas. Le vent, la température, l'âge de la batterie, la vidéo et ton pilotage changent aussi le résultat. |

`diametre_po` = la limite (2), lue dans `parametres.ts`.

### 4. Blocages : inchangés, whoops compris
`au_dela_tableau`, `courant_inconnu` et l'alerte « ne vole pas » passent **avant** le repli. Sinon, un quad trop lourd retrouverait un temps de vol.

### 5. Exemples à tester (freestyle, minutes)
| Build | Valeur | Fourchette | Texte |
|---|---|---|---|
| Air65, 25,0 g, 1S 300, avec ou sans tableau | 3,55 | 1,78 à 5,33 | `petite_helice` |
| Mobula6 HDZero, 31,5 g, 1S 300 | 2,82 | 1,41 à 4,23 | `petite_helice` |
| Mobula6, 27,2 g, 1S 300 | 3,26 | 1,63 à 4,90 | `petite_helice` |
| Air75, 33,5 g, 1S 450 | 3,98 | 1,99 à 5,96 | `petite_helice` |
| Mobula6 2024, 25,4 g, 1S 300 | 3,50 | 1,75 à 5,24 | `petite_helice` |
| AF2207.5 1960KV, J40, 718 g, 6S 1600 | 2,2, comme avant | 1,6 à **4,7** (repli : 4,75) | `tableau_incertain` |
| AF2207.5 1960KV, J40, 698 g, 6S 1100 | 1,53, comme avant | 1,15 à **3,36** | `tableau_incertain` |
| XING2 Black 2050KV, 5,1 × 3,6, 685 g, 6S 1100 | 3,78 | 2,84 à 4,91, inchangée (repli : 3,42) | `tableau` |
| BlackBird V4, 6S ; XING-E Pro 2207 2450KV, 4S | 6,1 ; 4,1 | inchangées | `tableau` |

Limites à tester : 1,99 pouce → `petite_helice` ; 2,00 pouces → tableau. Repli égal au haut du tableau → `tableau`. Minutes et bornes jamais croissantes avec le poids, avant et après le point où le repli prend le dessus. Whoop avec tableau dont poids ÷ 4 dépasse la plus forte mesure : bloqué.

### 6. Preuves et réponses aux questions
- **Preuves minces** : quatre vols de whoops, d'un seul testeur, moteurs proches mais non identiques, style rarement précisé. Restent [P] : la limite de 2 pouces, les 300 W/kg, les ± 50 %, le haut élargi. À revoir avec les vols de VOL-3, la relecture ci-dessous et, pour 2 à 3 pouces, les lots du 041.
- **Repère de décision** : tenu pour les quatre whoops publiés, sauf les 6 min de l'Air75 (0,04 min) ; pas en valeur centrale pour le Mobula6 2024 ; pas pour tous les 5 pouces. Choix le plus prudent retenu, comme prévu.
- **Vols publiés** : oscarliang.com n'est plus lu par l'équipe. Les pages et les valeurs à relever par une personne sont dans `docs/sources.md`. Les tests gardent les chiffres déjà notés, avec un commentaire « à relire ».
- **Modèles Air65 et Air75 du point 1** : ils viennent d'un résumé de recherche d'une page qui refuse la lecture automatique, ce que la règle du 041 exclut. Ils n'ont pas servi à cette décision et sont **à confirmer** dans un navigateur.

## Réalisation (2026-12-25)
- `src/domaine/calcul/temps-vol.ts` : règles 1 et 2 ; les blocages passent avant. `src/domaine/parametres.ts` : `HELICE_WHOOP_SOUS_PO` = 2. `src/i18n/fr.json` : les deux textes, copiés de cette fiche.
- Poussée, rapport et contrôles : code non touché, leurs tests passent sans changement.
- **Exemples du PO : tous justes.** L'AF2207.5 de 718 g donne 2,16 (1,62 à 4,75).
- **Prouvé sur chaque tableau du catalogue**, dans les trois styles, du dixième de la première mesure jusqu'au-delà de la dernière : bas, centre et haut ne remontent jamais avec le poids, et rien ne saute quand le repli prend le dessus.
- **Une marche existait déjà et reste** : à la première mesure du tableau, la marge haute passe de + 30 à + 15 % (003), donc le haut baisse d'un coup, de 12 % au plus. Il ne remonte pas, et le centre et le bas ne bougent pas. L'éviter demanderait une décision du PO.
- **Diamètre absent ou illisible** : comme avant, repli à 300 W/kg, `cal.temps_vol.repli`, diamètre cité dans « Il manque ». Le tableau ne sert pas, puisque l'hélice n'est pas reconnue.
- Modèles venus d'un résumé de recherche (Air65, Air75, CineFlow 5) retirés du point 1 ; aucun n'est utilisé dans le code.

**Tests modifiés parce que la règle change leur résultat** : whoops de `catalogue-builds`, `temps-vol-builds` et `temps-vol-revue` (maintenant au repli) ; hauts élargis dans ces fichiers, `temps-vol.test.ts` et `robustesse-moteur`. Là où le test visait la marge du tableau ou une mesure abîmée, les courants inventés ont été baissés pour que le tableau reste au-dessus du repli (`temps-vol.test.ts`, `temps-vol-revue`, `structure-abimee`).

**Contre-épreuves**, toutes détectées puis annulées : 2 pouces compris ; limite à 1,9 ; égalité élargie ; haut + 2 % ; centre remplacé par le repli ; correction oubliée ; diamètre inconnu traité en whoop ; blocages levés pour les whoops.

**Pour la revue** : rien de visible avant le 016, donc rien à essayer sur l'appareil. Les vols publiés restent à relire par une personne.

## Critères d'acceptation
- [x] Règles 1 et 2 de la décision codées, tous les exemples et limites du point 5 en tests, deux textes ajoutés mot pour mot.
- [ ] Tableau de comparaison dans cette fiche : quad, moteur, hélice, poids, vol publié, temps par le tableau, temps par le repli, source. **Incomplet** : moteur et hélice essayés à relever par une personne (`docs/sources.md`).
- [x] Liste des moteurs du catalogue qui s'écartent, toutes marques.
- [x] Décision du PO datée ici, reportée dans `docs/besoins.md` §7 et `docs/sources.md`.
- [x] La règle est codée, ses seuils dans `parametres.ts` ; les vols publiés deviennent des tests.
- [x] Le résultat dit la bonne qualité : un temps issu du repli est « très approximatif », jamais « estimation » seule.
- [x] Si le repli s'applique alors qu'un tableau existe, le texte affiché reste vrai : `cal.temps_vol.petite_helice`, jamais `cal.temps_vol.repli`.
- [x] Poussée maximale, rapport poussée/poids et contrôles 4 et 8 ne changent pas.
- [x] Les builds 5 pouces témoins hors moteurs concernés gardent leur temps (BlackBird V4 : 6,1 min ; XING-E Pro 2207 2450KV : 4,1 min).
- [x] `npm run verifier` passe.

## Limites
Quatre vols de whoops et deux de 5 pouces, d'un seul testeur, style rarement précisé, batterie souvent vidée plus bas que nos 80 %. À revoir avec de vrais vols (VOL-3, V2).

## Hors périmètre
`gaz_pct` facultatif : à décider **après** ce ticket (038). Valeur du repli : fixée au 038. Correction propre à chaque quad : V2.

## Revue + QA (2026-12-25)

**Verdict : vert.** Commit relu : `7d4065f`. Code de production non modifié. Aucun bloquant, aucun important.

### Vérifié
- **Règle, catalogue** : 39 519 calculs (chaque moteur, toutes les dimensions d'hélice, 3 poids, 3 styles), comparés à l'ancien code et à la règle réécrite à part. Aucun écart. Sous 2 pouces, tout passe au repli. À partir de 2 pouces, seul le haut change, dans 576 calculs sur les 2 466 faits par un tableau, avec la qualité et le texte ; valeur centrale et bas identiques. Tout le reste est inchangé.
- **Règle, hors catalogue** : 71 277 calculs (graine fixe), avec tableaux abîmés, poussée saisie, correction, hélices à 1,99, 2, 3,99 et 4 pouces, absentes ou illisibles. Aucun écart. Les blocages `au_dela_tableau`, `courant_inconnu` et « ne vole pas » rendent exactement le résultat d'avant, whoops compris. Scripts non gardés.
- **Propriétés** : bas ≤ centre ≤ haut partout ; aucun des trois ne remonte avec le poids. La marche du 003 fait seulement baisser le haut.
- **2,0 pouces pile** : tableau. **Diamètre absent ou illisible** : comme avant.
- **Tests modifiés** : chacun suit la règle. Les whoops passent au repli, recalculés à la main, et leur courant reste vérifié. Les hauts élargis sont la valeur du repli. Les courants baissés gardent l'objet du test (marge de 15 ou 30 %, mesure abîmée ignorée) ; sans cela, le haut élargi l'aurait caché. Aucune régression masquée.
- **Textes** : les deux sont identiques à la fiche, comparés par script, et vrais dans les cas où ils s'affichent (réserve : m1). `cal.temps_vol.repli` ne s'affiche plus jamais sous 2 pouces.
- **Contre-épreuves** : 11 modifications, 10 détectées du premier coup. La 11e, « Il manque » effacé quand le haut est élargi, passait : test ajouté dans `temps-vol-helices.test.ts`, détectée depuis. Code restauré.
- Types et lint : 0 erreur. **62 suites, 2946 tests verts**. `expo-doctor` 20/20. `expo export` Android + iOS : OK, `dist-verif` supprimé.

### Mineur
- **m1 : « deux calculs donnent des temps éloignés »** s'affiche dès 15 % d'écart entre les deux valeurs centrales (30 % sous la première mesure). « Éloignés » est alors un peu fort. Texte du PO, gardé ; à revoir avec la maquette du 016 si besoin.

### Non vérifié
- Tableau de comparaison : moteurs et hélices des vols publiés, à relever par une personne. Critère laissé ouvert, non bloquant. Aucune page consultée pendant cette passe.
- CI (pas de dépôt distant). Non vérifié sur appareil : aucun écran n'affiche ces temps avant le 016.
