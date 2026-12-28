# Sources consultées (2026-12-18)

Les prix et fonctions viennent des pages des boutiques d'applis et des sites ; ils peuvent avoir changé.

## Calculateurs de build
- eCalc xcopterCalc : https://ecalc.ch/xcoptercalc.php (version française : https://www.ecalc.ch/xcoptercalc.php?lang=fr)
- eCalc, notes de version (précision, portée) : https://ecalc.ch/release.htm
- eCalc, tutoriel : https://ecalc.ch/calcinclude/help/xcoptercalctutorial.htm
- Discussion sur le prix d'eCalc (forum, non daté) : https://intofpv.com/archive/index.php/thread-27441.html
- Omni Calculator, temps de vol (repère 170 W/kg) : https://www.omnicalculator.com/other/drone-flight-time
- Omni Calculator, moteur de drone : https://omnicalculator.com/other/drone-motor
- Drone Flight Calculations : https://drone-parts.pages.dev/calculations
- Drone Flight Time (iOS) : https://apps.apple.com/lb/app/drone-flight-time/id6743951069
- Flyingtech, limites des calculateurs de temps de vol : https://www.flyingtech.co.uk/blog/drone-flight-time-calculator
- Tyto Robotics, hypothèses de calcul : https://www.tytorobotics.com/blogs/articles/the-drone-design-loop-for-brushless-motors-and-propellers
- Calctool, rapports poussée/poids par usage : https://www.calctool.org/machines-and-mechanisms/drone-motor

### Courant et puissance en vol stationnaire (consultées le 2026-12-25)
Tableaux de banc du fabricant, « pour référence » selon lui.
- T-Motor P2207 V3, 5 pouces, mesures de 20 à 100 % de gaz (KV1750 : 229,5 g pour 2,3 A à 25,2 V, soit 4,0 g/W) : https://www.ligpower.com/product/p2207-v3-fpv-motor.html
- T-Motor F1404, 3 à 4 pouces, mesures de 50 à 100 % (de 1,9 à 4,2 g/W à 50 % de gaz selon KV et hélice) : https://www.ligpower.com/product/f1404-kv3800-fpv-motor.html
- T-Motor M1002, 1S et 2S, hélices de 40 à 50 mm environ, mesures de 10 à 100 % (1,0 à 2,0 g/W à 20 et 30 % de gaz en 1S) : https://www.ligpower.com/product/m1002-fpv-uav-motor.html
- T-Motor M1002 KV18000, autre page (1,1 à 5,6 g/W à 20 % de gaz : contredit fortement la précédente) : https://www.ligpower.com/product/m1002-fpv-motor.html
- Oscar Liang, GEPRC Vapor D5 (698 g avec 6S 1100 mAh ; environ 3 min en vol agressif, 4 min en vol plus doux) : https://oscarliang.com/geprc-vapor-d5-o4/
- Oscar Liang, iFlight CineFlow 5 (environ 685 g avec 6S 1100 mAh ; environ 5 min, style non précisé) : https://oscarliang.com/iflight-cineflow-5/
- Oscar Liang, BetaFPV Air75 (33,5 g avec 1S 450 mAh ; 5 min 30 à 6 min ; il descend à 3,0-3,1 V) : https://oscarliang.com/betafpv-air75/
- Oscar Liang, BetaFPV Air65 (17,25 g sans batterie ; 1S 300 mAh : 4 min à 4 min 30 en vol agressif, selon le moteur) : https://oscarliang.com/betafpv-air65/
- Oscar Liang, Mobula6 HDZero (23,8 g sans batterie, 31,5 g avec 1S 300 mAh ; environ 2 min 45) : https://oscarliang.com/mobula6-hdzero
- Oscar Liang, Mobula6 (19,5 g sans batterie ; environ 4 min 30 avec 1S 300 mAh, style non précisé ; deux lecteurs annoncent 2 min à 2 min 30) : https://oscarliang.com/mobula6
- Deters et al., AIAA 2018-4122, hélices de 30 à 66 mm (sous 1,4 pouce, couple trop faible pour être mesuré avec précision : pas de rendement publié) : https://m-selig.web.engr.illinois.edu/pubs/Deters-et-al-2018-AIAA-Paper-2018-4122.pdf

- Happymodel, temps annoncés par le fabricant : Mobula6 2024 (2 à 2 min 30 en intérieur) https://www.happymodel.cn/index.php/2024/02/24/mobula6-2024-1s-65mm-ultra-light-micro-fpv-whoop-bnf/ ; Mobula6 Race HD (2 min 30 à 3 min) https://www.happymodel.cn/index.php/2024/09/15/happymodel-mobula6-race-hd-bnf-built-in-hdzero-aio5-flight-controller/

### Pages à relire par une personne, dans un navigateur
Le `robots.txt` d'oscarliang.com interdit la lecture à plusieurs robots d'IA (constaté le 2026-12-25). **L'équipe ne lit plus ce site**, ni directement, ni par un résumé ou une copie. Les valeurs déjà notées dans ce fichier et dans les tickets restent en place, mais sont **à relire** : une mention « consulté » ou « relu » le 2026-12-25 n'est pas une relecture par une personne.

Pour chaque vol, relever : **moteur** (modèle et KV exacts), **hélice** (modèle, diamètre, pales), **poids** (avec ou sans batterie), **batterie**, **temps**, **style**, tension en fin de vol si elle est donnée.

| Priorité | Page | Valeur notée | À relever ou à confirmer |
|---|---|---|---|
| 1 | https://oscarliang.com/betafpv-air65/ | 17,25 g sans batterie ; 1S 300 mAh ; 4 à 4 min 30, vol agressif | version essayée, moteur et temps de chacun |
| 1 | https://oscarliang.com/betafpv-air75/ | 33,5 g avec 1S 450 mAh ; 5 min 30 à 6 min ; fin à 3,0-3,1 V | moteur, hélice, style |
| 1 | https://oscarliang.com/mobula6 | 19,5 g sans batterie ; 1S 300 mAh ; environ 4 min 30 ; lecteurs : 2 à 2 min 30 | édition et KV, hélice, style |
| 1 | https://oscarliang.com/mobula6-hdzero | 31,5 g avec 1S 300 mAh ; environ 2 min 45 | hélice (1210 ou 1219), style |
| 1 | https://oscarliang.com/geprc-vapor-d5-o4/ | 698 g avec 6S 1100 mAh ; 3 min agressif, 4 min plus doux | moteur, hélice |
| 1 | https://oscarliang.com/iflight-cineflow-5/ | environ 685 g avec 6S 1100 mAh ; environ 5 min | moteur (Black ou non), hélice, style |
| 2 | https://oscarliang.com/table-prop-motor-lipo-weight | plages KV (besoins, 7 bis ; ticket 041) | plage KV par taille d'hélice et par S, de 2 à 7 pouces |
| 2 | https://oscarliang.com/lipo-battery-guide | 3,7 V nominale ; LiHV 4,35 V | ces deux tensions |
| 2 | https://oscarliang.com/li-ion-battery-long-range/ | fin 3,0-2,8 V ; stockage environ 3,8 V | ces tensions, par élément |
| 3 | https://oscarliang.com/choose-esc-racing-drones/ | comparer au courant continu | cette règle |
| 3 | https://oscarliang.com/fpv-camera | 28, 21, 20, 19 et 14 mm | ces largeurs |
| 3 | https://oscarliang.com/flight-controller | entraxes 30,5, 25,5 et 20 mm ; sorties 9 et 12 V | ces valeurs |

À confirmer aussi, sur les pages BETAFPV de l'Air65 et de l'Air75 (lecture automatique refusée) : moteur, KV et hélice de chaque version.

## Partage de builds
- RotorBuilds (exemple de build avec détail des poids) : https://rotorbuilds.com/build/20370
- Forum IntoFPV, poids des composants : https://intofpv.com/archive/index.php/thread-13221.html

## Batteries
- Mostly Charged (iOS) : https://iphoneaddict.fr/apps/utilitaires/mostly-charged-97.html
- LipoBuddy (iOS) : https://apps.apple.com/us/app/-/id1419088071
- RC Flight and Battery Log (iOS) : https://apps.apple.com/us/app/-/id1175533974
- RCLogbook (iOS) : https://apps.apple.com/us/app/rclogbook/id293154340
- DBinfo (iOS) : https://apps.apple.com/fr/app/dbinfo/id1603089061
- RC Battery Watcher (Android, ancien) : https://rc-battery-watcher.fileplanet.com/apk

## Carnets de quad / entretien
- quadfixr (iOS) : https://apps.apple.com/app/id6760706704
- FlyNat (open source, plus maintenu) : https://github.com/FlyNat/FlyNat
- DroneLog : https://apps.apple.com/us/app/id6755651484

## Règles de compatibilité
- Oscar Liang, tableau hélice / moteur / KV / S / poids : https://oscarliang.com/table-prop-motor-lipo-weight
- Guide de compatibilité des composants FPV : https://thedroneflight.com/blogs/news/fpv-drone-component-compatibility-guide-motors-escs-flight-controllers-more
- Unmanned Tech, associer moteurs, ESC et hélices (marge ESC) : https://www.unmannedtechshop.co.uk/blogs/knowledge-base/how-to-match-motors-to-escs-and-props
- Unmanned Tech, choix du moteur selon la taille : https://www.unmannedtechshop.co.uk/blogs/knowledge-base/motor-selection-guide-fpv-drones-by-class-frame-size
- Planification de build (moteur / hélice / batterie) : https://blog.uavmodel.com/fpv-drone-build-planning-motor-prop-battery-matching-for-freestyle-racing-and-long-range/
- Oscar Liang, choisir un ESC (courant continu / pointe moins de 10 s ; l'ESC doit tenir le courant moteur+hélice à plein gaz ; pas de marge chiffrée) : https://oscarliang.com/choose-esc-racing-drones/
- Unmanned Tech, rapport poussée/poids (poids en vol batterie comprise ; poussée de banc souvent optimiste ; 2:1 = minimum de conception ; pas de seuil universel par usage) : https://www.unmannedtechshop.co.uk/fr/blogs/knowledge-base/fpv-drone-thrust-to-weight-ratio-how-to-calculate-twr
- Oscar Liang, choisir une caméra FPV (largeur entre trous de fixation : standard 28 mm, mini 21 mm, DJI O4 Pro 20 mm, micro 19 mm, nano 14 mm ; caméra trop petite : adaptateur imprimé en 3D ; consulté le 2026-12-25) : https://oscarliang.com/fpv-camera
- Unmanned Tech, choisir une caméra FPV (mêmes largeurs, standard 26-28 mm ; consulté le 2026-12-25) : https://www.unmannedtechshop.co.uk/blogs/knowledge-base/how-to-choose-the-right-fpv-camera-for-your-build
- SpeedyBee Mario 5, fiche boutique (châssis « 5 pouces » : hélice de 5,1 pouces au maximum, caméras 19 et 20 mm ; consulté le 2026-12-25) : https://myfpvstore.com/quadcopter-frames/speedybee-mario-5-frame
- MIT, cours de propulsion, performance des hélices (poussée = coefficient × densité de l'air × vitesse de rotation² × diamètre⁴ ; le coefficient dépend du dessin de l'hélice ; consulté le 2026-12-25) : https://web.mit.edu/16.unified/www/FALL/thermodynamics/notes/node86.html
- Oscar Liang, choisir un contrôleur de vol (entraxes 30,5, 25,5 et 20 mm ; sorties régulées 9 V ou 12 V souvent utilisées pour les VTX numériques ; consulté le 2026-12-25) : https://oscarliang.com/flight-controller
- Oscar Liang, guide des lipo (tension nominale 3,7 V par élément ; LiHV chargée à 4,35 V ; C souvent exagéré par les fabricants ; consulté le 2026-12-25) : https://oscarliang.com/lipo-battery-guide

## Sécurité des batteries
- iFlight, guide charge / stockage / sécurité des lipo (stockage ≈ 3,7–3,85 V par élément ; ne pas descendre sous ≈ 3,5 V en charge, ≈ 3,7 V au repos ; batterie gonflée : ne plus l'utiliser, ne pas percer ni écraser, pas à la poubelle) : https://help.iflight-rc.eu/fpv-lipo-battery-charging-storage-and-safety-guide-790766
- Grepow, stockage des lipo (≈ 3,8–3,85 V par élément sauf indication du fabricant) : https://www.grepow.com/blog/everything-about-storing-your-lithium-polymer-lipo-batteries-battery-monday.htmlamp
- HobbyKing, lipo gonflée : quand la retirer : https://hobbyking.com/jp_jp/blog/swollen-puffy-lipo-when-to-retire
- HobbyKing, consignes de sécurité batteries (LiHV, LiFePO4 : tension de stockage du fabricant) : https://hobbyking.com/battery-safety-guidelines
- Oscar Liang, Li-ion en long range (décharge jusqu'à ≈ 3,0–2,8 V par élément ; stockage ≈ 3,8 V ; C bien plus faible que les lipo) : https://oscarliang.com/li-ion-battery-long-range/
- CNHL (fabricant de batteries), résistance interne (mesurer au même niveau de charge, de préférence pleine, et batterie revenue à température ambiante ; une batterie chaude donne une valeur plus basse ; ne parle pas du choix du chargeur ; consulté le 2026-12-25) : https://chinahobbyline.com/blogs/news/lipo-internal-resistance-explained
- SkyRC, notice de l'appareil de mesure i-Meter, copie hébergée par un tiers (résistance plus basse près de la pleine charge, mauvaise près de 0 °C ; consulté le 2026-12-25) : https://www.manualsdir.com/manuals/741851/skyrc-multimeter.html?page=9

- Molicel, fiche de la cellule Li-ion INR-21700-P45B, version 0.2, hébergée par un revendeur (3,6 V nominale ; 4,20 ± 0,05 V pleine ; ne pas descendre sous 2,5 V ; 70 g au plus ; consultée le 2026-12-25) : https://www.kronium.cz/uploads/p45b-datasheet.pdf

## Registre des règles métier

[F] = fondé sur une source publiée ; [P] = choix du projet. Les valeurs [P] doivent être relues par un pilote expérimenté avant la publication publique.

« porteur, pilote, 2026-12-28 » : premier lot de 12 points, présenté au porteur du projet, qui est aussi pilote FPV expérimenté (`docs/tickets/067-relecture-pilote-lot-1.md`). **Ce n'est pas une relecture indépendante.** Quand la cellule précise une portée, le reste de la ligne n'est pas relu.

| Règle | Valeur retenue | [F]/[P] | Source | Ticket | Relu par un pro (date) |
|---|---|---|---|---|---|
| Contrôle ESC (CAL-5 n° 4, H3) : grandeur comparée côté ESC | courant **continu** (pas le burst) | [F] | Oscar Liang, choisir un ESC | à créer (CAL-5) | non |
| Contrôle ESC : marge | rouge sous 100 % du courant max moteur, orange de 100 à 120 %, OK à 120 % et plus | [P] | usage courant ; aucune source ne chiffre la marge | à créer (CAL-5) | porteur, pilote, 2026-12-28 : les trois niveaux ; « OK » à 120 % tout juste à relire |
| Contrôle ESC : courant annoncé, sans preuve qu'il soit continu et par moteur | même calcul ; rouge ou orange gardés, OK impossible : non vérifié | [P] | choix du projet : le chiffre est pris au plus favorable, le vrai courant continu par moteur ne le dépasse pas. Trop doux si c'est un total des quatre sorties. À faire relire par le pilote expérimenté | 066 (CAL-5) | non |
| Question au pilote expérimenté : très petit dépassement de l'ESC | ESC de 35 A, moteur à 35,08 A : rouge, gardé | [P] | choix du PO (2026-12-26) : l'écart est plus petit que l'erreur probable d'un banc d'essai, mais l'ESC n'a aucune marge. Question fermée : le rouge convient. Jamais « ok » | 017 (CAL-5) | porteur, pilote, 2026-12-28 |
| Question au pilote expérimenté : effet du pas sur un whoop | plafond de × 1,25 sous 2 pouces, validé ; aucune marge à la décharge, gardée en attendant | [P] | « Sur un whoop, à diamètre et pales égaux, passer d'une hélice de pas 0,7 à une hélice de pas 2 ou 3,5 augmente le courant à plein gaz de combien ? Faut-il une marge sur la décharge de la batterie, et laquelle ? » À rouvrir si un essai de moins de 2 pouces, à diamètre et pales égaux, montre plus de + 25 %, ou si le pilote donne une marge | BUG-022 (CAL-5) | porteur, pilote, 2026-12-28 : seulement le plafond de 25 % de courant en plus ; absence de marge à la décharge à relire |
| Courant d'un ESC 4-en-1 annoncé continu sans précision | lu par moteur, de 30 à 80 A et jusqu'à 8 A/g | [P] | usage courant ; comparé aux ESC du catalogue dont la page écrit « par moteur » (de 40 à 70 A, au plus 7,7 A/g) | 041-1 | non |
| Deux poids publiés pour la même version d'une pièce | celui qu'une pesée du fabricant confirme, même sur une version sœur annoncée au même poids ; rien ne tranche : pièce retirée ; seul le contenu est contradictoire : poids gardé, dit approximatif | [P] | choix du projet : Manta 5 (175 ± 5 g annoncés, 173,5 g pesés sur la Squashed X) et Master 5 V2 (environ 140 g dans trois boutiques) ; à faire peser par le pilote expérimenté s'il les a | BUG-009 | non |
| Diamètre d'hélice : taille ronde en pouces (« 5in ») et mm publiés | les mm l'emportent, convertis au dixième, à 0,1 pouce au plus de la taille ronde ; au-delà, contradictoire | [P] | choix du projet : Gemfan écrit « 5in » pour des hélices de 129 à 129,7 mm | 041-6 | non |
| Hélices de 5,2 et 5,3 pouces | rangées en classe 5 pouces ; le contrôle du châssis dit si elles passent | [P] | choix du projet : trou de 5 mm, et la page de la Gemfan 5236 la compare aux « normal 5/5.1 inch » | 041-6 | non |
| Poids d'hélice publié sans « par hélice » | lu à l'unité dans l'ordre de grandeur : 0,1 à 0,7 g de 31 à 45 mm ; 0,3 à 3 g de 2 à 3 pouces (041-12) ; 1 à 4 g en 3,5 pouces ; 2 à 6 g en 5 pouces, jusqu'à 10 g avec six pales | [P] | déduction : quatre hélices par sachet, un poids de sachet donnerait environ 1 g pour une 5 pouces | 041-6 | non |
| Capacité utilisable (section 7, H4) | 80 % (lipo, LiHV, Li-ion) | [P] | cohérent avec iFlight (atterrir ≈ 3,5 V en charge / 3,7 V au repos) ; Li-ion : Oscar Liang | 003 (CAL-4) | porteur, pilote, 2026-12-28 |
| Plages KV par taille d'hélice et S (section 7 bis) | voir tableau 7 bis ; 7 pouces : haut relevé par le porteur [P], voir sa ligne | [F] | Oscar Liang, tableau hélice / moteur / KV / S | à créer (CAL-5) | non |
| Seuils d'alerte KV | orange au-dessus du haut de la plage ; rouge au-dessus de + 25 % (7 pouces en 6S : 1 800, voir sa ligne) | [P] | choix du projet | à créer (CAL-5) | non |
| Repères KV des tailles voisines, whoops | 41 à 45 mm : alertes du repère des 40 mm, jamais « ok » ; 32 à 35 mm en 1S : « ok » jusqu'à 25 000 KV, non vérifié jusqu'à 30 000 | [P] | aucune plage publiée pour 35 et 45 mm ; essais du RCinPower GTS V3 1003 10000KV [F] : de 40 à 45 mm, courant à plein gaz + 23 % environ | BUG-018 (CAL-5) | non |
| KV en 2S et 3S avec une hélice de 31 à 35 mm | orange au-dessus du rouge des 40 mm (17 500 en 2S, 13 800 en 3S), sinon non vérifié | [P] | déduit des plages 1S : de 40 à 31 mm, le haut de la plage monte de 20 %, le seuil est à + 25 %. Question sur la 2S fermée : le seuil convient | BUG-018 (CAL-5) | porteur, pilote, 2026-12-28 : seulement 31 ou 35 mm en 2S, orange au-dessus de 17 500 KV ; 3S à relire |
| Moteur trop petit pour l'hélice (contrôle KV) | 06xx ou 07xx avec 36 à 40 mm : jamais « ok » ; taille du moteur absente ou illisible : pareil | [P] | [guide 1S de T-Motor](https://www.ligpower.com/blog/1s-drone-motor.html), article commercial lu par un outil de résumé, à relire par une personne : 0603 et 0702 pour 31 mm, 0802 pour 40 mm | BUG-018, BUG-019 (CAL-5) | non |
| Question au pilote expérimenté : plage KV d'une 40 mm en 2S | 12 000 à 14 000, gardée en attendant | [F] contesté | un [autre guide T-Motor](https://www.ligpower.com/blog/how-to-choose-a-small-drone-motor.html) (même réserve) donne 6 000 à 9 000 KV pour un whoop en 2S ; RCinPower publie un essai du 1002 14000KV en 2S avec une 40 mm. Quelle plage retenir ? Aussi : un repère pour 35 et 45 mm en 1S, et 45 mm en 2S ? Un 07xx avec une 40 mm : courant ou à éviter ? | BUG-018 (CAL-5) | non |
| Taille d'une hélice ou d'un châssis de whoop lue par les contrôles KV et hélice / châssis | 31, 35, 40 ou 45 mm si le diamètre en est à 0,8 mm au plus ; sinon mm entier | [P] | choix du projet : les pouces publiés sont arrondis (« 1,8 pouce » donne 45,72 mm pour une 45 mm) ; hélice et châssis lus à la même taille : comparés à leur taille réelle dès 1 mm de dépassement (0,76 mm au plus au catalogue) | BUG-016, BUG-017, BUG-019 (CAL-5) | non |
| Repères KV en 2 et 2,5 pouces, 4S | 2 pouces : 5 000 à 6 000, rouge au-dessus de 7 500 ; 2,5 pouces : 4 500 à 5 000, rouge au-dessus de 6 300 | [F] plages, [P] seuils, diamètres et application du 2,5 pouces sans conduit | Oscar Liang, même tableau (à relire par une personne) ; la plage de 2,5 pouces est donnée pour un cinewhoop | 041-11 (CAL-5) | non |
| Tension de stockage affichée | ≈ 3,8 V par élément (lipo), sinon valeur du fabricant | [F] | iFlight, Grepow, HobbyKing | à créer (BAT-5) | porteur, pilote, 2026-12-28 : seulement environ 3,8 V par élément ; renvoi à la valeur du fabricant pour les autres types à relire |
| Délai du rappel de stockage | 2 jours par défaut (D12), réglable de 1 à 7 jours | [P] | décision du porteur (défaut) ; bornes : choix du projet | 010, 027 (BAT-5) | porteur, pilote, 2026-12-28 |
| Heure du rappel de stockage | 18 h locale ; heure de l'échéance entre 18 h et 21 h ; après 21 h, lendemain 18 h | [P] | choix du projet | 010, 027 (BAT-5) | non |
| Date de charge non fiable (horloge déréglée) | illisible ou à plus de 24 h dans le futur : rappel au prochain créneau de 18 h, puis chaque jour | [P] | choix du projet | 037, 027 (BAT-5) | non |
| Durée de charge la plus longue affichée | 60 jours du calendrier ; dès 61 jours, texte sans durée, rappel inchangé | [P] | choix du projet | BUG-005, 024, 027 (BAT-5) | non |
| Batterie gonflée encore marquée « chargée » | pas de rappel de stockage ; rappel dédié jusqu'à « Retirée » | [P] | choix du projet, d'après la règle « ne plus recharger » (iFlight, HobbyKing) | 010, 027 (BAT-5) | non |
| Gonflée encore chargée | pas de chargeur, même pour le stockage | [P] | choix du projet, d'après « ne plus recharger » (iFlight, HobbyKing) ; l'appli ne dit pas comment la décharger : accepté par le porteur (067) | 024b (BAT-4) | porteur, pilote, 2026-12-28 : seulement le fait que l'appli ne dit pas comment la décharger ; « pas de chargeur, même pour le stockage » à relire |
| « +1 cycle » et marque « chargée » | « +1 » la retire, « -1 » la remet avec sa date d'origine | [P] | choix du projet (cycle compté au retour du vol, D13) | 010, 026 (BAT-3) | non |
| Numéro de batterie en double | averti, jamais refusé ; seul le code du QR est unique | [P] | choix du projet | 009, 024 (BAT-1) | non |
| Batterie gonflée | ne plus recharger ni voler ; recyclage en point de collecte | [F] | iFlight, HobbyKing | 010, 024 (BAT-4) | porteur, pilote, 2026-12-28 : texte `bat.etat.gonflee.alerte` ; les autres textes sur une gonflée sont à relire |
| Import d'une sauvegarde : même batterie, états différents | l'état le plus prudent est gardé (Bonne, puis À surveiller, puis Gonflée ou Retirée) et annoncé avant et après ; entre Gonflée et Retirée, celui du fichier | [P] | choix du projet, d'après la règle « ne plus recharger » (iFlight, HobbyKing) | 031 (SAV-2) | non |
| Rappel de sauvegarde | actif au départ ; 30 jours après la dernière sauvegarde notée, sinon après la première donnée ; vers 18 h, sans relance entre deux | [P] | choix du projet ; « tous les mois » : besoins, SAV-3 | 032 (SAV-3) | non |
| Quitter « Gonflée », ou quitter « Retirée » ou un état illisible après avoir été gonflée | confirmation ; « une batterie qui a gonflé reste abîmée » | [P] | choix prudent, d'après « ne plus l'utiliser » (iFlight, HobbyKing) | 024 (BAT-4) | non |
| Batterie à l'état illisible | ni cycle, ni charge, ni stockage, ni mesure, ni QR code avant le choix de l'état ; toujours signalée | [P] | choix du projet : elle est peut-être gonflée | 024 à 028 | non |
| Ajout en série | 1 à 20 batteries | [P] | choix du projet | 024 (BAT-1) | non |
| Tension au repos saisie | refusée au-dessus de 4,5 V par élément | [P] | au-dessus d'une LiHV pleine (4,35 V) : presque toujours la tension totale | 026 (BAT-3) | non |
| Deuxième appui rapproché | ignoré pendant 1 s sur « +1 cycle » et « -1 », et pendant la première seconde de toute confirmation sur « Annuler » | [P] | choix du projet : double appui avec des gants, « Annuler » s'ouvre parfois sous le doigt | 026 (BAT-3), 051 | non |
| Panneau « Un rappel si elle reste chargée ? » | ses deux boutons ignorent les appuis pendant 1 s | [P] | choix du projet : il s'ouvre là où le doigt vient d'appuyer, et ne revient pas | 027 (BAT-5) | non |
| Question au pilote expérimenté : vol noté après coup sur une gonflée encore chargée | un vol plus ancien que la charge retire la marque « chargée » et arrête le rappel ; la confirmation le dit, « Annuler » et « -1 » la remettent, le bloc rouge reste | [P] | limite connue, acceptée par le PO (2026-12-26) : une batterie peut gonfler une fois chargée | 026 (BAT-3) | non |
| Étiquettes découpées avant la pose | consigne dans l'appli et sur la planche | [P] | choix prudent, d'après « ne pas percer » (iFlight) | 025 (BAT-2) | non |
| Comparer des résistances internes | même niveau de charge, batterie à température ambiante [F] ; même chargeur [P] ; aucun seuil ni jugement [P] | [F] et [P] | CNHL, SkyRC | 028 (BAT-6) | non |
| Courbe de la résistance interne | au moins 3 mesures, sur au moins 2 jours différents ; sinon l'historique seul | [P] | choix du projet (PO, 2026-12-26) : un trait vertical ne montre aucune évolution | 028 (BAT-6) | non |
| Résistance interne d'une gonflée ou d'une retirée | aucune nouvelle mesure | [P] | choix du projet, d'après « ne plus recharger » (iFlight, HobbyKing) | 028 (BAT-6) | non |
| Facteurs de style de vol (section 7) | calme 1,2 ; freestyle 2 ; course 3 (D11, conservés) | [P] | décision du porteur, à caler avec ses vols | 003 (CAL-4) | porteur, pilote, 2026-12-28 |
| Fourchette du temps de vol | tableau : − 25 / + 15 % ; sous la première mesure : − 25 / + 30 % ; repli : ± 50 % | [P] | choix du projet ; ± 15 % et 50 % : ordres de grandeur annoncés par eCalc ; bas élargi car vidéo et FC ne sont pas comptés et le banc est optimiste (Unmanned Tech) | 003 (CAL-4) | non |
| Courant sous la première mesure du tableau | droite depuis (0 g, 0 A) | [P] | choix prudent, comparé aux tableaux T-Motor P2207 V3 et M1002 | 003 (CAL-4) | non |
| Repli sans tableau : puissance en vol stationnaire | 250 W/kg dès 4 pouces ; 300 W/kg en dessous ou diamètre inconnu ; × facteur de style | [P] | ordres de grandeur T-Motor (P2207 V3, F1404, M1002) et temps de vol d'Oscar Liang ; les 170 W/kg d'Omni Calculator sont abandonnés. Whoops : quatre vols publiés (Mobula6, Mobula6 HDZero, Air65, Air75) préférés aux mesures de banc du 008, plus défavorables ; à recaler avec des vols réels | 003, 038 (CAL-4) | non |
| Hélice de moins de 2 pouces : repli même avec un tableau | 300 W/kg × style, ± 50 % ; limite de 2 pouces exclue | [P] | quatre vols publiés (à relire par une personne) et deux temps annoncés par Happymodel, tous dans la fourchette à 0,04 min près ; moteurs proches, non identiques | 040 (CAL-4) | non |
| Hélice de 2 pouces ou plus : haut de la fourchette | le plus grand entre le haut du tableau et la valeur centrale du repli ; valeur centrale et bas du tableau gardés | [P] | choix prudent : aucun vol publié avec les moteurs concernés, aucun en 3,5 pouces | 040 (CAL-4) | non |
| Hélice de 2 à 3 pouces : bas de la fourchette | − 50 % avec un tableau, − 60 % au repli (750 W/kg au pire) ; valeur centrale et haut inchangés | [P] | aucun vol publié dans ces tailles, avec ou sans conduit ; tableaux des tailles voisines jusqu'à 1,7 fois plus longs que le repli (040) ; T-Motor F1404, 3 à 4 pouces : 1,9 à 4,2 g/W à 50 % de gaz, soit 240 à 530 W/kg [F] | 041-11 (CAL-4) | non |
| Limite connue : 3,5 pouces, avec ou sans conduit | aucun vol publié ne vérifie le calcul ; calcul inchangé, pas de champ « sous conduit » | [P] | aucune source notée ne chiffre l'effet d'un conduit ; à revoir avec le pilote expérimenté avant la publication publique, ou dès qu'un vol sous conduit est trouvé | 041-11 (CAL-4) | non |
| Temps de vol non calculé au-delà du tableau, ou si le résultat est absurde | poids ÷ 4 strictement au-dessus de la plus forte mesure ; valeur ou borne nulle ou infinie | [P] | choix du projet : le temps ne doit jamais augmenter avec le poids | 038 (CAL-4) | non |
| Tension nominale dans le repli | 3,7 V par élément, LiHV comprises | [P] | usage courant pour une lipo ; prudent pour une LiHV | 003 (CAL-4) | non |
| Étiquettes poussée/poids (CAL-3) | < 2 insuffisant (orange) ; 2–3 juste ; 3–5 tranquille / cinéma ; 5–8 freestyle ; > 8 très nerveux (A5) ; bornes : 2 → juste, 3 → tranquille, 5 et 8 → freestyle | [P] | décision du porteur ; aucune source ne fixe de seuils universels (Unmanned Tech) | 002 (CAL-3) | porteur, pilote, 2026-12-28 : les cinq tranches ; rapport égal à une borne (2, 3, 5 ou 8) à relire |
| Poussée approchée : écart maximal d'hélice (section 7) | diamètre 4 %, pas 15 %, même nombre de pales, même S ; au-delà « manquante » | [P] | choix du projet ; forte influence du diamètre (puissance 4) : MIT [F] | 002 (CAL-3) | non |
| Hélice de vol 3D | comparée seulement à un essai fait avec une hélice 3D ; sinon poussée manquante, temps par le repli, contrôles 4 et 8 jamais OK | [P] | choix du projet : profil différent ; aucune mesure trouvée qui chiffre l'écart | 048 (CAL-3, CAL-4, CAL-5) | non |
| Gemfan 513D-3 classée vol 3D | d'après son nom, comme les 353D et 493D | [P] | la page ne l'écrit pas | 048 | non |
| Poussée saisie par le pilote | poussée d'un seul moteur, × 4 par l'appli | [P] | usage des fiches de fabricants | 002 (CAL-3) | non |
| Poussée saisie peu plausible | avertissement au-delà du double du tableau ; sans tableau, rapport au-delà de 15:1 ou plus de 4 000 g par moteur | [P] | choix du projet, pour repérer le total des quatre moteurs saisi par erreur | 016 (CAL-3) | non |
| Affichage du temps de vol | deux bornes arrondies aux 10 s inférieures ; sous 1 min, à la seconde inférieure | [P] | choix prudent : ne jamais annoncer plus que le calcul | 016 (CAL-4) | non |
| Style de vol d'un nouveau build | freestyle, modifiable | [P] | choix du projet | 016 (CAL-4) | non |
| Contrôle hélice / châssis (CAL-5 n° 1) | maximum annoncé : orange jusqu'à + 3 %, rouge au-delà ; taille conseillée : non vérifié jusqu'à + 3 %, orange jusqu'à + 10 %, rouge au-delà | [P] | choix du projet ; châssis « 5 pouces » acceptant 5,1 : SpeedyBee Mario 5 | 004, 005 (CAL-5) | non |
| Largeurs de caméra (CAL-5 n° 7) | nano 14, micro 19, « 20 mm », mini 21, standard 28 mm | [F] | Oscar Liang, Unmanned Tech | 004, 005 (CAL-5) | non |
| Contrôle caméra / châssis | plus étroite : orange (adaptateur) ; plus large de 1 mm au plus : orange ; au-delà : rouge | [P] | choix du projet ; adaptateur : Oscar Liang | 004 (CAL-5) | non |
| Entraxe FC et ESC (CAL-5 n° 3) | tolérance 0,5 mm par dimension ; au-delà rouge ; FC et ESC différents entre eux : orange ; VTX hors du niveau | [P] | choix du projet ; entraxes courants 30,5 / 25,5 / 20 mm : Oscar Liang, contrôleur de vol [F] | 004 (CAL-5) | non |
| Entraxe moteur (CAL-5 n° 2) | égalité : ok ; jusqu'à 0,5 mm, ou 16 × 19 sur châssis 16 × 16 et 19 × 19 : orange ; au-delà : rouge | [P] | choix du projet | 004 (CAL-5) | non |
| S hors plage (CAL-5 n° 5) | ESC et FC : rouge ; moteur : rouge au-dessus, orange en dessous ; VTX séparé : orange | [P] | choix du projet ; sortie régulée pour les VTX numériques : Oscar Liang, contrôleur de vol [F] | 004 (CAL-5) | non |
| Plage en volts (CAL-5 n° 5) | 3,5 / 3,7 / 4,2 V par élément (fin de vol / nominale / pleine) ; rouge si la nominale sort de la plage, orange si seule la pleine charge ou la fin de vol en sort | [P] | choix du projet ; 3,5 V : iFlight ; 3,7 V : Oscar Liang, guide lipo | 004 (CAL-5) | non |
| LiHV pleine | 4,35 V par élément ; simple remarque, niveau inchangé | [F] valeur, [P] niveau | Oscar Liang, guide lipo | 004 (CAL-5) | non |
| Décharge de la batterie (CAL-5 n° 8) | capacité × C sous 80 % de 4 × courant max moteur : orange, jamais rouge ; de 80 à moins de 100 % : non vérifié, jamais OK. Orange dès moins de 100 % : Li-ion, hélice de moins de 2 pouces ou sans diamètre, courant trop peu sûr pour un OK. Sans taux continu : même calcul avec le taux maximal publié, qui ne peut donner qu'une alerte (065) | [P] | choix du projet ; T-Motor demande de dépasser le courant total « avec une marge » [F], le palier est donc moins strict ; courant de banc sans doute plus fort qu'en vol [P] ; C souvent exagéré : Oscar Liang, guide lipo [F] ; liens et relevé des quads vendus : fiches du 062. 80 % validés par le porteur, pilote (067) | 004, 062, 065 (CAL-5) | porteur, pilote, 2026-12-28 : orange sous 80 %, non vérifié de 80 à 100 %, jamais rouge, Li-ion orange sous 100 % ; taux maximal (065), hélice de moins de 2 pouces ou sans diamètre, courant trop peu sûr et « OK » à 100 % tout juste à relire |
| Plusieurs batteries dans le build (CAL-5 n° 4, 5, 6 et 8) | une alerte vraie en série comme en parallèle reste ; sinon non vérifié ; n° 8 toujours non vérifié | [P] | choix du projet ; en série la tension s'additionne, en parallèle la capacité | 004 (CAL-5) | non |
| Courant moteur connu comme un minimum (CAL-5 n° 4 et 8) | fiche prévue pour moins de S, essais avec l'hélice du build (à défaut, tous ceux du moteur) seulement à moins de S (BUG-008), ou mesure plus forte avec la même hélice et au plus le même S : alerte possible, jamais OK ; une autre hélice relève seulement la fiche | [P] | choix du projet, contrôlé sur les moteurs du catalogue (006) | 004 (CAL-5) | non |
| Contrôles 4 et 8 : hélice peut-être plus gourmande que celles des essais, courant prudent | essai le plus fort, ramené au S du build, × 1,2 par pale de plus × (rapport des diamètres)³ × rapport des pas (au plus 1,25 sous 2 pouces) ; sert seulement à refuser un OK | [P] | aucune source ne publie ces coefficients ; comparés à 91 essais de fabricants du catalogue : + 4 à + 15,5 % de 3 à 4 pales, + 23 à + 24 % de 1,57 à 1,77 pouce ; pas irrégulier (0 % de 0,8 à 3,5 en whoop). Aucun essai au-delà de 4 pales. Plafond du pas sous 2 pouces peu prouvé : 0 % de 0,8 à 3,5 (RCinPower 1003 10000KV, essais gardés avec un doute) et + 19 % de 1 à 3,5 avec une pale de plus (T-Motor M1002 18000KV) ; × 1,4 n'est pas exclu (T-Motor M0802 V2). Couvert par la marge de l'ESC, pas par le contrôle 8. À faire relire par un pilote expérimenté avant la publication | BUG-007 (CAL-5) | porteur, pilote, 2026-12-28 : seulement le plafond de 25 % pour le pas sous 2 pouces ; pales, diamètre et décharge sans marge à relire |
| Même règle, hélice de moins de 2 pouces dont seul le pas est inconnu (hors vol 3D) | ESC : effet du pas compté au plafond, × 1,25, aucun essai ne couvre l'hélice. Décharge : jamais OK, faute de marge | [P] | choix du projet ; avec les 20 % de l'ESC, le « ok » tient jusqu'à un effet réel de × 1,5. Au catalogue, une seule hélice : Gemfan 1609-4, pas contradictoire (0,8 ou 0,9 pouce) | BUG-022 (CAL-5) | non |
| Même règle, moteur sans aucun essai | OK gardé jusqu'à 3 pales ; au-delà, fiche × 1,2 par pale | [P] | choix du projet ; suppose une fiche mesurée avec 3 pales | BUG-007 (CAL-5) | non |
| Essais soupçonnés d'être calculés | sur plusieurs indices, ils ne sont pas saisis, ni le courant maximal qui en vient, sauf mesure indépendante | [P] | choix du projet ; huit RCinPower GTS V3 aux essais proportionnels d'un KV à l'autre à plein gaz | BUG-021 (CAT-1) | non |
| Même règle, moteur sans essai : hélice trop grande pour lui | jamais OK au-dessus de 1,4 pouce (65 mm), 1,8 (75 mm), 2,1, 2,6, 3,1, 3,7, 5,3 et 7,4 (2, 2,5, 3, 3,5, 5 et 7 pouces) | [P] | taille × 1,06 : + 19 % de courant (cube du diamètre), couverts par les 20 % de l'ESC ; whoops : plus grandes tailles vendues. Décharge sans marge : à faire relire par un pilote expérimenté | BUG-023 (CAL-5) ; 7 pouces : 041-16 | non |
| Même règle, moteur avec essai : hélice trop grande pour lui | jamais OK au-dessus de la plus grande de ces deux valeurs : la limite par taille ci-dessus, le plus grand diamètre essayé au S du build ou plus ; aucune marge au-dessus de l'essai | [P] | choix du projet (PO, 2026-12-27) : le cube du diamètre n'est comparé qu'à des hélices proches (de 1,57 à 1,77 pouce) et ne dit rien de la chauffe du moteur. À faire relire par un pilote expérimenté | BUG-039 (CAL-5) | non |
| Essai de poussée : rendement minimal accepté à la saisie | 1 g par watt, sans exception par moteur ; seule exception générale : 0,6 pour les stators de 7 mm jusqu'à 20 % de gaz | [P] | choix du projet, pour repérer une erreur de saisie ou de publication ; deux essais du T-Motor F1404 en HQ 3x3x3 (0,99 et 0,98) non saisis | 041-18 (CAT-1) | non |
| Essai de poussée : rendement maximal accepté à la saisie | 6 g par watt ; 8 pour une hélice d'au moins 6,8 pouces, jusqu'à 40 % de gaz | [P] | T-Motor imprime 7,39 g/W pour son F90 1300KV à 30 % de gaz, avec une hélice de 7 pouces à 2 pales | 041-15 (CAT-1) | non |
| Poids d'une hélice de 7 pouces à la saisie | 4 à 11 g | [P] | 17 fiches de HQProp et Gemfan : 4,2 à 10,3 g | 041-15 (CAT-1) | non |
| Moteur sans essai ni taille annoncée | OK gardé, avec une remarque | [P] | choix du projet : la taille ne se devine pas | BUG-023 (CAL-5) | non |
| Remarque « hélice petite pour ce moteur » (contrôle 6) | diamètre sous 0,6 × le diamètre maximal de la plus petite taille annoncée du moteur : remarque, niveau inchangé | [P] | choix du projet : pas de danger électrique, mais souvent une erreur de choix. Comparé aux 151 essais du catalogue : aucune remarque, l'hélice d'essai la plus petite est à 1,3 fois le seuil (T-Motor M1002 18000KV, 1,4 pouce) | 055 (CAL-5) | non |
| Limite acceptée : pas plus petit mais plus gourmand | non détecté ; couvert par les 20 % de l'ESC dans le seul cas connu, pas par le contrôle 8 | [P] | AF2207.5 1960KV : 42,81 A en 5,1 × 3,6, 38,59 A en 5,1 × 4 (essais Axisflying) | BUG-007 (CAL-5) | non |
| Contrôles 4 et 8 : S de la batterie inconnu, ou hélice impossible à comparer | alerte possible, jamais OK | [P] | choix du projet : pas de OK quand une donnée manque | 038 (CAL-5) | non |
| Contrôle 5, côté maximum : seuil du rouge | 3,7 V par élément pour tous les types ; seuil de sévérité, pas la tension nominale d'une Li-ion | [P] | choix du projet : pleine, une Li-ion atteint 4,2 V comme une lipo | 041-14b (CAL-5) | non |
| Li-ion : tension nominale et pleine | 3,6 V (repli et côté minimum du contrôle 5) et 4,2 V par élément | [F] pour la cellule lue, [P] pour toutes les Li-ion | Molicel INR-21700-P45B ; une seule cellule lue | 041-14b (CAL-4, CAL-5) | non |
| Li-ion : fin de vol, pour comparer S à une plage en volts | 3,0 V par élément ; jamais affichée comme tension d'atterrissage | [P] | choix du projet, au-dessus des 2,5 V à ne pas dépasser (Molicel P45B) | 041-14b (CAL-5) | non |
| Li-ion : qualité de la poussée et du temps lus dans un tableau | au mieux « approchée » ; chiffres inchangés, note ajoutée | [P] | choix du projet : sa tension baisse plus à fort courant que pendant les essais | 041-14b (CAL-3, CAL-4) | non |
| Type de batterie absent | jamais deviné ; calculs d'une lipo, remarque LiHV gardée | [P] | choix du projet | 041-14b (CAL-5) | non |
| Type d'une batterie du catalogue | « HV », « LiHV », 3,8 V nominal ou 4,35 V pleine par élément : LiHV ; « LiPo » avec 3,7 V nominal ou 4,2 V pleine, ou ligne « Type : LiPo » : lipo ; sinon sans type. 4,2 V présenté comme une charge incomplète ne contredit pas une LiHV | [P] | choix du projet ; tensions : Oscar Liang, guide lipo | 041-19 (CAT-1) | non |
| Taux C absent, mais courant continu du pack publié | courant ÷ capacité en Ah, arrondi au dixième inférieur ; jamais depuis le courant d'une cellule | [P] | choix du projet | 041-14b, 041-16 | non |
| Taux C annoncé sans « continu », lipo et LiHV | absent si une jumelle (même S, capacité et taux, poids à 5 % près) le donne comme maximum, ou même gamme | [P] | choix du projet, comparaison des fiches du catalogue | 064 | non |
| Repère KV, hélice de 7 pouces en 6S | « ok » de 980 à 1 500 KV ; orange au-dessus de 1 500, rouge au-dessus de 1 800 | [F] plage publiée, 980 à 1 300, à relire par une personne ; [P] haut à 1 500 et seuils | Oscar Liang, tableau hélice / moteur / KV / S ; décision du porteur, pilote (D38, remplace D36 : 1 300 / 1 600) ; sur les 30 moteurs classés en 7 pouces : 25 « ok », 4 orange, 1 rouge | 041-14a, 067 (CAL-5) | porteur, pilote, 2026-12-28 : « ok » jusqu'à 1 500 et seuils ; plage publiée à relire sur sa page |
| Système vidéo de la caméra et du VTX (prévu, pas encore dans l'appli) | différents : rouge ; système absent : non vérifié, jamais deviné ; deux DJI séparés : non vérifié ; vendus ensemble : ok, lunettes à vérifier | [P] | choix du projet (PO, 2026-12-27), sans source lue ; niveau rouge validé par le porteur, pilote (067) ; **cas DJI à valider** | 044 (CAL-5) | porteur, pilote, 2026-12-28 : seulement systèmes différents, rouge ; deux DJI séparés, système absent et pièces vendues ensemble à relire |
| Pièce introuvable ou illisible à la validation d'un build | aucun quad créé tant qu'elle n'est pas remplacée ou retirée ; un rôle vide ne bloque pas | [P] | choix du projet : sans la fiche, poids et prix seraient faux | 020a (CAL-7) | non |
| « Pesé avec la batterie ? » | avertissement si la batterie prévue pèse au moins 50 g et si la saisie est à moins d'une demi-batterie du calculé avec batterie, bornes exclues ; n'empêche jamais d'enregistrer | [P] | choix du projet (PO, 2026-12-25) | 021 (QUAD-2) | non |
| Écart entre pesé et calculé | les deux poids arrondis au dixième, puis soustraits, comme à l'écran | [P] | choix du projet | 021 (QUAD-2) | non |
