# 041-9 — Catalogue : moteurs 3,5 pouces et whoops

- Taille : M — Écran : non — US : CAT-1 (D17). Fiche parent : 041.
- Dépend de : 041-8, fusionné.
- Branche : `feature/041-9-moteurs-35-whoops`
- Statut : **terminé** (2026-12-26), revue + QA verte — **Non vérifié sur appareil**

## But
Ajouter des moteurs 3,5 pouces et whoops récents et courants, avec leur tableau de poussée quand il porte sur une hélice du catalogue. Règles et critères : fiche 041. Les moteurs 11xx à 13xx attendent le 041-13, sauf si leur page annonce un whoop de 75 mm ou du 3,5 pouces.

## Un script reçu d'un site a-t-il été exécuté au 041-8 ? (2026-12-25)
**Non.** Réponse tirée du relevé des 250 appels d'outils de la session du développeur, relus par recherche de texte.

- `motors-data.js` (emaxmodel.com) a été téléchargé une fois, puis ouvert deux fois au 041-8, **seulement comme du texte** (`head`, `grep`, `sed`). Au début du 041-9, son début a été affiché une fois de la même façon.
- Les 13 moteurs Emax du 041-8 ne viennent pas de ce fichier : ils viennent du texte de quatre pages de shop.emax-usa.com, dont l'adresse est dans `moteur.json`.
- Aucun autre script reçu d'un site n'a été exécuté : ni `vm`, ni `eval`, ni `import`, ni `node` sur un fichier téléchargé. Les scripts lancés étaient ceux écrits par le développeur.
- **Une seule commande aurait exécuté ce fichier**, avec le module `vm` de Node, au début du 041-9. Le contrôle automatique l'a bloquée avant son lancement. C'était une erreur : `vm` n'isole pas du contenu douteux. Elle n'est pas refaite, et le fichier est laissé de côté.

Règle depuis : un contenu reçu d'un site n'est jamais exécuté, il est lu comme du texte.

## Réalisation (2026-12-26)

**42 moteurs ajoutés, 174 au total** (132 avant), dont **10 avec tableau** : 16 tableaux, 147 points. Aucune pièce existante modifiée, `versionCatalogue` inchangée.

| Marque | Moteurs | Avec tableau | Modèles |
|---|---|---|---|
| T-Motor | 12 | 10 | M0802 27000KV, M0803 22000KV, F1404 (3), F1408-II (2), Pacer P1604 (2), IT'S 1604.5, Pacer P1804 (2) |
| GEPRC | 8 | 0 | SPEEDX2 0802 (2), 0803, 1002 (2), 1003, 1404 3000KV, 1505 |
| VCI | 6 | 0 | 0802 Pro, Spark 1805.4 3350KV, 2004 (2), 2006 (2) |
| iFlight | 5 | 0 | XING NANO 0803 (2), XING 1002 (2), XING 1504 |
| DeepSpace | 3 | 0 | Aether 1404, 1505, 2006 |
| Sub250 | 3 | 0 | M1 0803, M2 1002 (2) |
| NewBeeDrone | 2 | 0 | Flow 0702, Flow 0802 |
| Emax, RCinPower, Happymodel | 1 chacun | 0 | ECO II 2004 3000KV, EVO 0802, SE0802 |

20 whoops et 22 moteurs 3,5 pouces. Seules des pages en texte ont été lues : les fabricants qui publient leurs essais en image restent sans tableau.

### Textes lus
| Source | Texte cité |
|---|---|
| [M0802](https://www.ligpower.com/product/m0802-kv27000-fpv-motor.html) | « rated voltage of 1S », « Weight (Incl. Cable) 1.78g », « Peak Current（10s） 5.65A » |
| [M0803](https://www.ligpower.com/product/m0803-kv22000-fpv-motor.html) | « Weight(Incl.Cable) 2.47g », « weight only 1.8g (Incl. cable) », « Suitable for 65-75mm tinywhoop » |
| [F1404](https://www.ligpower.com/product/f1404-fpv-motor.html) | « Matching Frame: 2.5-4 Inch », « Weight(Incl.Cable) 9.34g » |
| [F1408-II](https://www.ligpower.com/product/f1408-2-fpv-motor.html) | « suitable for 3-4 inch FPV drones », « 12*12mm mounting holes » |
| [P1604](https://www.ligpower.com/product/p1604-fpv-motor.html) | « specially designed for 3.5" freestyle », « 9x9 mounting holes », « 2850KV (6S) , 3800KV (4S) » |
| [P1804](https://www.ligpower.com/product/p1804-fpv-motor.html) | « Matching Frame: 3-3.5-4 Inch », « Voltage 6S », « suitable for 3-4s » |
| [SPEEDX2 1003](https://geprc.com/product/geprc-speedx2-1003-14800kv-motor/) | « Peak current: 10.6A（3S） », « Max Watt: 78.4W », « Mounting holes: 3-φ6.6mm » |
| [ECO II 2004](https://shop.emax-usa.com/products/eco-ii-2004-brushless-motor-choose-kv) | « 3000KV 3–6S 3–5 in 16.4 g », « 32 A at 6S », « excludes the silicone leads » |
| [XING 1504](https://shop.iflight.com/XING-1504-FPV-Motor-Black-Pro1969) | « Input Volts: 16.8V », « Weight(included wire): 12.3g » |
| [Spark 2004](https://www.rotorama.com/product/vci-spark-2004-2150kv) | « suitable for 3.5" cinewhoops with a 6S battery », « Max. current: 17.8A » |

L'adresse de chaque autre pièce est dans `moteur.json`. Les pages d'hélices citées en complément viennent des fiches d'hélices déjà au catalogue : elles n'ont pas été relues.

### Contrôle des mesures
- Points extraits du texte par script, puis poids, KV, courant, entraxe et 147 points retrouvés par un second script écrit à part : aucun écart. Il vérifie que la ligne existe sur la page ; le rattachement au bon KV et à la bonne hélice est contrôlé par le premier.
- Tension × courant et poussée ÷ puissance comparés aux chiffres imprimés : c'est ce qui a fait écarter les points et tableaux ci-dessous.
- Courant annoncé comparé à **tous** les essais du même KV, même non saisis.

### Données absentes
| Donnée | Pièces | Raison |
|---|---|---|
| Courant maximal | F1404 (3), F1408-II (2), P1804 3400KV | annoncé sous l'essai du même KV (10,45 pour 10,57 A ; 19 pour 19,4 ; 20 pour 20,23 ; 15,3 pour 16,26 ; 22,4 pour 22,42 ; 20,2 pour 22,3) |
| | SPEEDX2 0802 et 0803, Flow, EVO, SE0802, Sub250, Aether | non publié |
| Entraxe | M0802, M0803, F1404, P1804 | plan publié seulement en image |
| | XING NANO 0803 | « 6*6 » : les autres moteurs de cette taille ont 6,6 mm |
| | XING 1002 | « 3*3 φ1.4mm » : pas une distance |
| | Aether 1505 | 12 mm chez Rotorama, 9 x 9 mm chez NewBeeDrone |
| | SPEEDX2 0802 et 0803, Flow, SE0802, M1 0803 | non publié |
| S maximal | Flow 0702 et 0802 | non publié |
| Points | M0802 à 10 et 20 % | moins de 1 g par watt : refusé par le contrôle existant |
| | P1804 3400KV à 60 % | rendement imprimé 2,26, calculé 1,98 |
| Tableaux | F1404 3800 et 4600KV | hélices de 3 pouces, absentes du catalogue |
| | VCI (6), ECO II | un seul point, à plein gaz |

### Réserves
32 pièces en portent au moins une : `s_max_deduit` 20, `courant_bref` 8, `helice_rapprochee` 3, `poids_approche`, `s_contradictoire` et `poids_sans_cable` 1 chacune (compte corrigé au 041-13).

### Points d'attention pour la revue
- **M0803 19000KV écarté** : ses quatre essais, son poids (1,91 g) et ses 4,4 A sont ceux du M0802 V2 22000KV, déjà au catalogue. Pour le M0802 V2, deux boutiques donnent les mêmes chiffres ; rien n'y a été changé.
- **« 10.6A（3S） » du SPEEDX2 1003** lu comme 3 secondes : 78,4 W ÷ 10,6 A = 7,4 V, soit du 2S. Même écriture au 1505 (« 21.56A/3s »).
- **F1408-II 3950KV** : le point à 50 % de la D90-3 est imprimé juste au-dessus du nom du moteur. Il est dans le même tableau et prolonge la série : saisi.
- **« HQ 3520-3 »** rapprochée de la HQProp Durable T3.5x2x3, comme pour les Emax E3 1404.
- **Poids sans précision sur les fils** : SPEEDX2 0802 et 0803, EVO 0802, SE0802, M1 0803. Écart possible de 0,2 à 0,3 g par moteur. Écrit dans la remarque ; question au PO.
- **XING 1504** : taille de quad non annoncée, classé en 3,5 pouces comme les 1505 et 1507.
- **SPEEDX2 1002 25000KV** : 15,9 A annoncés pour un moteur de 2,5 g. Saisi tel quel : prudent pour l'ESC.

### Moteurs laissés de côté
| Moteur | Raison |
|---|---|
| T-Motor F2004, F2203.5 | plage générale « Matching Frame: 3-5 Inch », mais la taille annoncée par KV est 3 pouces ou 4 à 5 pouces : lot 041-13, pour les cinq (voir « Réponses du PO ») |
| SPEEDX2 1404 3850KV, Aether 1404 3000KV | plage contenant 3,5 pouces, mais poids non publié pour ce KV dans les pages lues (voir « Tailles relues ») |
| T-Motor DYH1408 | drone soccer de 200 mm, hélice de 2,8 pouces |
| XING2 1404, SPEEDX2 1404 4600KV, VCI Spark 1408, 1507.2 et 1805.4 3850KV, C145, GTS V3 1404.6 | annoncés pour 2,5 ou 3 pouces : lot 041-13 |
| SPEEDX2 1102 et 1303.5, VYRO 1202, XING 1303 | 11xx à 13xx : lot 041-13 |
| GR1404, GR1408 | même courant et même puissance pour tous les KV ; taille absente ou 3 pouces |
| GR2004, XING 2005, ECO II 2004 1600 à 2400KV, GTS V3 2104 et 2105 | 4 ou 5 pouces |
| Foxeer Datura 2105.5, AOS Supernova 1404 | poids avec câbles courts : ticket 050 |
| Hummingbird 0702 V2 et 0802, EVO 0702 | poids non publié |

Les 1002 et 1003 annoncés « 1,6 à 2 pouces » sont classés 75 mm seulement. Ajouter la classe 2 pouces revient au 041-13.

### À lire par le porteur (12)
| Où | À relever |
|---|---|
| shop.iflight.com, XING NANO 0803 et XING 1002 | entraxe sur le plan, essais |
| shop.iflight.com, XING 1504 | essais |
| ligpower.com, M0802, M0803, F1404, P1804 | entraxe sur le plan |
| geprc.com, SPEEDX2 1804 et 2105.5 3450KV | essais « GF D90*3 » |
| geprc.com, SPEEDX2 1404 et 1505 | essais, s'ils portent sur du 3,5 pouces |
| Aether 1505, chez le fabricant | entraxe : 12 ou 9 mm |

Les adresses des moteurs ajoutés sont dans `moteur.json`.

### Accès aux sites
- Client `catalogue-reader/1.0 (automated AI assistant)` ; `robots.txt` lu avant toute page ; une adresse par commande. **Aucun refus.**
- Pages web seulement : aucune image, aucun PDF, aucun script ni autre fichier.
- NewBeeDrone : une adresse devinée a répondu 404. Aucune autre n'a été devinée ; pour Rotorama, les adresses viennent de ses pages de catégorie.

### Réponses du PO (2026-12-26)
1. **Six whoops aux fils non précisés** : gardés avec leur remarque, sans réserve affichée. L'écart possible est inférieur à 1 g pour le quad.
2. **F2004 et F2203.5** : au 041-13. **Règle** : la taille annoncée pour un KV précis passe avant la plage générale de la page. Sans taille pour ce KV, on suit la plage, limitée aux tailles essayées à une tension courante pour cette taille.

   | Moteur | Annoncé pour ce KV (texte de la page) | Classes au 041-13 |
   |---|---|---|
   | [F2004](https://www.ligpower.com/product/f2004-fpv-motor.html) 1700KV | « 1700KV for 4-5" 6s ultralight drone » | 5 pouces |
   | F2004 3000KV | « 3000KV for 3" cinewhoop, 4-5" toothpick/ultralight drone » | 3 et 5 pouces |
   | [F2203.5](https://www.ligpower.com/product/f2203_5-fpv-motor.html) 1500KV | « 1500KV suitable for 5" long range build » | 5 pouces |
   | F2203.5 2850KV | « 2850KV suitable for 3" Cinewhoop/Racewhoop » | 3 pouces |
   | F2203.5 3550KV | rien | 3 et 3,5 pouces |

3. **Foxeer Datura 2105.5 3650KV et AOS Supernova 1404 4000KV** : au ticket 050, avec les deux moteurs déjà prévus. Textes lus :
   - [Datura](https://www.rotorama.com/product/foxeer-datura-2105-5-3650kv) : « Weight: 20g (s krátkými kabely) », soit « avec des câbles courts », sans longueur ; « designed for 3-3.5" Cinewhoops ».
   - [Supernova](https://newbeedrone.com/products/rcinpower-aos-supernova-1404-4000kv) : « Weight: 10.2g (with 3cm cable) » ; « Recommended Prop Size: 2.5–4" ».
   - Reste à vérifier au 050 : qu'aucun poids avec les fils complets n'est publié ailleurs. Seules ces deux pages ont été lues.
   - Nouveau texte, qui remplace celui du 25/12, valable pour les quatre moteurs. Code pour les moteurs seulement, incompatible avec `poids_sans_cable` :

   | Clé | Texte |
   |---|---|
   | `cat.reserve.poids_fil_court` | Poids publié avec des fils courts. Avec des fils plus longs, chaque moteur pèsera un peu plus. |

### Tailles relues (2026-12-26)
Pages enregistrées relues hors ligne pour tous les moteurs écartés. Deux variantes, absentes de la première liste, ont une plage qui contient 3,5 pouces et aucune taille propre à leur KV. **Non ajoutées** : leur poids n'est pas dans les copies, et celui d'un autre KV ne se recopie pas.

| Moteur | Texte de la page | Ce qui manque |
|---|---|---|
| [SPEEDX2 1404 3850KV](https://geprc.com/product/geprc-speedx2-1404-3000kv-4600kv-motor/) | « Suitable for 2-inch-4-inch lightweight chassis » | toute la fiche : seuls les 3000 et 4600KV sont décrits |
| [Aether 1404 3000KV](https://newbeedrone.com/products/deepspace-aether-1404-4600kv-4s-brushless-motor-for-2-5-4inch-toothpick-rc-drone) | « 4600KV 3000KV 4S Brushless Motor For 2.5-4inch » | poids : Rotorama ne le donne que pour le 4600KV |

Deux autres pages ont une plage générale qui contient 3,5 pouces, mais annoncent une autre taille par KV : SPEEDX2 1404 4600KV (« 2 inch – 3 inch ») et ECO II 2004 1600, 2000 et 2400KV (« 4–5 in »). Ils restent dehors.

### Tests
`tests/domaine/catalogue-moteurs-35-whoops.test.ts` : poids et sommes de chaque tableau, valeurs publiées et **valeurs volontairement absentes** des 32 autres, « non vérifié » quand une donnée manque, deux rapports calculés à la main. Aucune règle existante modifiée.

### Comment tester
`npm ci`, `npx jest src/catalogue tests/domaine`, puis `npm run verifier`.

### Résultats
Types et lint sans erreur, export Android et iOS réussi, **101 suites, 4 795 tests verts**. Après la suite complète, seul le typage du nouveau test a été corrigé ; ce fichier a été relancé seul (52 tests verts). `expo-doctor` non lancé.

Non vérifié sur appareil : aucun écran dans ce ticket. CI non exécutée.

## Revue + QA (2026-12-26)

**Verdict : vert.** Les 42 moteurs sont conformes à leur page, sans faux « ok ». Trois remarques mineures. Travail relu : 50c266f, avec `develop`. Ni code ni données modifiés par la QA ; aucun site ouvert, relecture sur les copies de pages.

### Relecture des données
- **16 tableaux, 147 points** : comparés aux pages par un script écrit à part, qui contrôle aussi le KV, l'hélice et la tension. Aucun écart. Tension au plein gaz cohérente avec le S. Tension × courant redonne la puissance imprimée à 3 % près, sauf quatre petits points où l'arrondi suffit à l'expliquer : le courant est bien celui d'un seul moteur.
- **Mesures communes** : aucun essai du catalogue ne partage deux points avec un autre. M0803 19000KV écarté à raison : poids identique à celui du M0802 V2 22000KV, et les trois essais déjà au catalogue se retrouvent point par point sur sa page.
- **Six courants absents** : justifiés, l'annonce est chaque fois sous un essai du même KV. Pour les six autres T-Motor, elle couvre tous les essais de la page.
- **SPEEDX2 1003** : « 3S » lu comme 3 secondes, à raison. La page donne aussi « Input Volts: 7.4V (2S LiPo) ».
- **XING 1504** : 16,8 V et « not 6S » confirmés. Aucune taille de quad dans le texte ; seul indice, un châssis de 3,5 pouces parmi les produits liés.
- **Poids** : avec fils quand la page le dit. La remarque des six whoops sans précision est exacte.
- **Doublons** : aucun. 132 moteurs existants inchangés.

### Calculs
- **Faux « ok »** : les 42 moteurs croisés avec les hélices, batteries, châssis, ESC et cartes de leur taille, comparés à une règle réécrite à part (courant, décharge, S, entraxe). Aucun écart. Repères KV : rien d'anormal, BUG-016 mis à part.
- **Rapport** : « exact » seulement avec un essai de même hélice et même S ; valeur recalculée à chaque fois.

### Accès aux sites
Journal comparé aux `robots.txt` : aucune adresse interdite. Aucune image, aucun PDF ni script demandé.

### Mineur
- **M1.** SPEEDX2 1404 3000KV : « 10A/3″ » est lu comme une hélice de 3 pouces, mais peut aussi vouloir dire 3 secondes, comme « 21.56A/3s » sur le 1505. La réserve affichée pourrait donc être la mauvaise. Le chiffre, lui, est juste. **Fermé au 041-13** (2026-12-26) : lu comme 3 secondes, réserve `courant_bref` (PO).
- **M2.** Pacer P1804 2400KV : à 60 % de gaz, la courbe de la D90-3 est irrégulière. Le point est cohérent avec sa puissance et son rendement imprimés : saisi tel que publié.
- **M3.** Les tests ne voyaient pas une mauvaise hélice, un entraxe faux sur les moteurs à tableau, ni un KV faux. Complétés par la QA.

### Tests
- **114 suites, 5 175 tests verts** (`--maxWorkers=2`), types et lint sans erreur, export Android et iOS réussi, `expo-doctor` 20 sur 20.
- Quatorze contre-épreuves, annulées ensuite. Huit échouaient déjà ; les six autres (hélices, entraxes, KV) échouent depuis les tests ajoutés.

### Non vérifié
Poids réels, plans et essais publiés en image, essai sur appareil (aucun écran dans ce ticket) et CI.
