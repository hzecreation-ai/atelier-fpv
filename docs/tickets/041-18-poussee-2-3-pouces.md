# 041-18 — Tableaux de poussée des moteurs de 2 à 3 pouces

- Taille : M — Écran : non — Parent : 041
- Dépend de : 041-12 (hélices, terminé)
- Statut : **revue + QA verte** (2026-12-27), à fusionner avec le BUG-039, corrigé sur la même branche — **Non vérifié sur appareil**

## But
Donner une poussée publiée aux builds de 2 à 3 pouces : les hélices sont au catalogue, mais presque aucun de leurs moteurs n'a d'essai.

## Règles
Celles des lots précédents (fiche 041, `docs/catalogue.md`) : essais publiés par le fabricant, recopiés sans arrondi, hélice et tension de l'essai notées, rien de déduit. Un essai calculé par le fabricant n'est pas un essai.

**Lecture des sites** : le porteur autorise depuis le 2026-12-27 la lecture de tout site, sans liste à lui présenter. Le `robots.txt` et l'arrêt au premier refus restent en vigueur. Sites et ordre conseillé : `docs/sites-a-lire.md`.

**Par où commencer** : les tableaux T-Motor déjà repérés, liste dans la fiche 041-13, « Tableaux à saisir après le 041-12 ». Vérifier pour chacun que l'hélice d'essai est au catalogue.

## Critères
- [x] Chaque essai cite sa page et sa date ; relu une seconde fois.
- [x] Nombre de moteurs de 2 à 3 pouces avec une poussée exacte, avant et après.
- [x] Sites lus et refus rencontrés notés ici.

## Réalisation (2026-12-27)
**22 essais ajoutés, 228 points, pour 12 moteurs T-Motor.** Tous viennent de www.ligpower.com. `versionCatalogue` inchangée ; aucune règle de calcul touchée par ce ticket. Chiffres refaits après les réponses 1 et 6 du PO, avec la règle du BUG-039.

| Moteurs classés de 2 à 3 pouces (69) | Avant | Après |
|---|---|---|
| Avec une poussée « exacte » pour au moins une hélice de 2 à 3 pouces | 0 | **12** |
| Avec un essai, toutes hélices | 5 (en 3,5 pouces) | 12 |

### Essais ajoutés
| Moteur | Hélice écrite sur la page → catalogue | S |
|---|---|---|
| [F1203](https://www.ligpower.com/product/f1203-fpv-motor.html) 7000KV | GF 2023-3 | 2S, 3S |
| | GF 2020-4 → Gemfan D51 2020-4 | 2S, 3S |
| | GFD 63-3 → Gemfan D63-3 | 2S |
| | G 3018-2 → Gemfan 3018-2 (R) | 2S |
| [F1204](https://www.ligpower.com/product/f1204-fpv-motor.html) 6500KV | GF 3016 → 3016-3 (R) | 2S |
| F1204 5000KV | GF 2540 → Flash 2540-3 (R) | 3S |
| [F1303](https://www.ligpower.com/product/f1303-fpv-motor.html) 5000KV | HQ 3018 → T3x1.8x3 (R), GF 2540 → Flash 2540-3 (R) | 3S |
| [DYH1408](https://www.ligpower.com/product/dyh1408-fpv-motor.html) 3988KV | GF2828 → DYH 2828-3, conseillée en toutes lettres par la page | 4S |
| [F1404](https://www.ligpower.com/product/f1404-fpv-motor.html) 2900KV | GF 3028-3 | 4S, 5S, 6S |
| F1404 3800 et 4600KV | GF3016 → 3016-3 (R) | 4S |
| [F1408-II](https://www.ligpower.com/product/f1408-2-fpv-motor.html) 2800KV | GF 3028-3 | 4S, 5S, 6S |
| F1408-II 3950KV | GF 3028-3 | 4S |
| [P1804](https://www.ligpower.com/product/p1804-fpv-motor.html) 2400 et 3400KV | GF76-5 → D76-5 (R) | 6S ; 4S |

(R) : nom incomplet sur la page (pales, marque ou « D » manquants). Réserve `helice_rapprochee` posée, remarque écrite.

### Essais lus, non saisis
| Essai | Raison |
|---|---|
| F1204 5000KV en 3S et 6500KV en 2S, HQ 3020 | retirés (réponse 6) : T3x2x3 ou T3x2, le nombre de pales n'est pas écrit |
| F1404 3800 et 4600KV, HQ 3\*3\*3 | 0,99 et 0,98 g par watt à plein gaz : refusé par le contrôle existant (1 au moins). Sans ce point, l'essai ne donne pas de poussée |
| DYH1408, point à 90 % | rendement imprimé 1,89, calculé 1,83 : peut-être 531 g imprimés 513. Les 9 autres points sont saisis |
| F2004 3000KV et F2203.5 2850KV, « GF D76 » | nombre de pales non écrit ; seule la D76-5 est au catalogue, et rien ne dit que c'est elle |
| F2004 3000KV, « T76 » ; P1804, « 76s-3 » ; F2203.5, « HQ Duct 75MM\*6 » | hélices absentes du catalogue |
| F2203.5 3550KV | essais calculés (041-13), toujours refusés |
| Hélices de 4 et 5 pouces | hors ticket |
| VCI Spark 1103 7500KV (GF 2512-3 : 201 g à 8 A ; GF 2020-4 : 166 g à 8,5 A) | un seul point, à plein gaz : refusé aux 041-8 et 041-9 |
| ECO II 2004 3000KV | un seul point, en 5 pouces |

### Contrôles
- **Seconde relecture** : un script écrit à part relit les cellules du HTML, colonnes nommées par l'en-tête, avec KV, hélice, S et tension. **228 points sur 228 retrouvés, aucun écart**, le 3S du F1203 compris. Tension × courant et poussée ÷ puissance comparés aux chiffres imprimés : seul le point à 90 % du DYH1408 s'en écarte au-delà de l'arrondi.
- **Proportionnalité** : 69 essais des neuf pages, saisis ou non, comparés deux à deux (1 806 paires). Seuls ceux du F2203.5 3550KV sont proportionnels (écart de 0,2 % au plus). La paire suivante s'écarte de 2,9 %.
- **« ok » et alertes** : 12 moteurs, 147 hélices, 184 batteries, 20 courants d'ESC, avant et après. Chaque « ok » a été comparé aux règles du BUG-007 et du BUG-039 réécrites à part : aucun ne la contredit. KV et autres contrôles : aucun changement.

### « ok » et alertes changés
Un cas = moteur + hélice + S + carte pour l'ESC, moteur + hélice + batterie pour la décharge. « NV » : non vérifié.

Hélices jusqu'au diamètre maximal du moteur (BUG-023) :

| Moteur | ESC | Décharge |
|---|---|---|
| F1203 | NV → ok 1 ; orange → ok 3 ; ok → NV 14 | NV → ok 96 ; orange → ok 12 ; NV → orange 52 ; ok → NV 101 ; orange → NV 39 |
| F1204 5000KV | NV → ok 2 ; ok → NV 1 | NV → ok 168 ; NV → orange 4 ; ok → NV 78 ; orange → NV 46 |
| F1204 6500KV | NV → ok 17 ; NV → rouge 3 | NV → ok 14 ; NV → orange 1 |
| F1303 | NV → ok 9 | NV → ok 201 ; NV → orange 12 ; ok → NV 38 ; orange → NV 50 |
| DYH1408 | NV → ok 34 ; ok → NV 28 | NV → orange 118 ; ok → NV 136 ; orange → NV 21 |
| F1404 2900KV | NV → ok 33 ; NV → orange 1 ; NV → rouge 2 | NV → ok 111 |
| F1404 3800KV | NV → ok 16 ; NV → rouge 4 | NV → ok 39 ; NV → orange 16 |
| F1404 4600KV | NV → ok 15 ; NV → orange 2 ; NV → rouge 4 | NV → ok 37 ; NV → orange 21 |
| F1408-II 2800KV | NV → ok 33 ; NV → rouge 3 | NV → ok 102 ; NV → orange 2 |
| F1408-II 3950KV | NV → ok 16 ; NV → rouge 4 | NV → ok 40 ; NV → orange 16 |
| P1804 2400KV | NV → ok 17 ; ok → NV 16 | NV → ok 61 ; NV → orange 28 ; ok → NV 62 ; orange → NV 22 |
| P1804 3400KV | NV → ok 15 ; NV → rouge 6 | NV → ok 27 ; NV → orange 30 |
| **Total** | **NV → ok 208** ; orange → ok 3 ; NV → orange 3 ; NV → rouge 26 ; ok → NV 59 | **NV → ok 896** ; orange → ok 12 ; NV → orange 300 ; ok → NV 415 ; orange → NV 178 |

- F1204 6500KV, F1404, F1408-II, P1804 3400KV : seulement avec l'hélice essayée ; ils n'avaient aucun courant.
- F1203, « orange → ok » : 2023-3, D51 2020-4 et 3018-2 en 2S. L'essai exact (6,8 à 8,3 A) remplace les 10,85 A de la fiche, mesurés en 3S.
- F1203, F1204 5000KV, F1303, DYH1408, P1804 2400KV : nouveaux « ok » surtout avec 4 pales et plus, car un essai remplace la majoration par pale ; hélices plus gourmandes que les essais pour les « ok » perdus.
- « orange → NV » : palier de la décharge (062).

**Hélices plus grandes que prévu pour le moteur : plus aucun changement de niveau**, avec le BUG-039 (zéro « ok » ajouté, zéro perdu). Sans lui, les données finales auraient ajouté 4 723 « ok » (3 993 ESC, 730 décharge), et la première version 5 246. Les « ok » que le P1804 2400KV y perdait (644 et 1 095) étaient déjà refusés par le BUG-039 avec son ancien essai.

**3S, hors tableaux** : aucune batterie 3S au catalogue, donc le nouvel essai du F1203 n'y change aucun compte. À l'ESC, avec une batterie 3S du pilote, il change deux choses par rapport à la première version : 17 « non vérifié » → ok, 16 avec la 2020-4 (essai exact) et 1 avec la T51MMx6 (6 pales, comparée à un essai à 4 pales) ; 60 ok → « non vérifié » avec des hélices plus gourmandes, car il est devenu l'essai le plus fort.

### Questions au PO
1. **F1203, GF 2020-4 en 3S** : premier moteur du catalogue avec des essais de moins de 2 pouces à plusieurs S. Avec le pas inconnu, un « ok » pourrait être plus facile qu'avec le pas connu. Proposition : le saisir (11 points déjà relus) et exclure ce cas du test de garde, car le 3S est aussi le maximum du moteur et l'essai exact le couvre.
2. **« ok » avec une hélice trop grande** : la limite du BUG-023 ne vaut que sans essai. Dès qu'un essai existe, la règle du BUG-007 extrapole : F1204 5000KV en 2S avec une 5 pouces peut être « ok ». La règle est respectée, et le courant extrapolé reste au-dessus des mesures en 4 et 5 pouces de ces pages (F1404 2900KV, de 3 à 4 pouces : 16,6 A calculés, 9,9 A mesurés). Mais le moteur peut trop chauffer, et le BUG-023 avait refusé ces mêmes « ok ». Proposition : un ticket de bug, pour appliquer aussi la limite de diamètre quand aucun essai ne couvre l'hélice. **À trancher avant la fusion.**
3. **HQ 3\*3\*3 des F1404** : abaisser le contrôle à 0,95 g par watt pour ces deux essais ? Les chiffres imprimés se recoupent. Proposition : oui, avec les deux moteurs nommés dans le test.
4. **« GF D76 »** : garder le refus tant que les pales ne sont pas écrites. Proposition : oui. Quatre essais en attente (F2004 en 4S, F2203.5 1500KV en 6S, 2850KV en 4S et 6S).
5. **Essais à un seul point** (VCI) : garder le refus. Proposition : oui.

### Réponses du PO (2026-12-27)
1. **F1203, GF 2020-4 en 3S : à saisir**, les 11 points. Le cas craint demande un essai de même diamètre et de mêmes pales à moins de S que le build, sans essai au S du build. Ici, l'essai en 3S existe et 3S est le maximum du moteur.
   - Test de garde : **ne pas exclure le F1203 par son nom**. Un moteur n'est signalé que si, pour un même diamètre (moins de 2 pouces) et un même nombre de pales, son essai au plus grand S reste sous son `s_max`, ou si `s_max` manque.
   - Ajouter un test sur le F1203, hélice de 1,98 pouce à 4 pales, en 2S et 3S : « ok » au pas inconnu, donc « ok » à tout pas connu.
   - Retirer « son essai en 3S attend le PO » de la remarque, adapter le test des refus, refaire les comptes de « ok » du F1203.
   - Revenir vers le PO si l'essai dépasse les 10,85 A de la fiche, ou si le nouveau test échoue.
2. **« ok » avec une hélice trop grande : refusé.** Règle et critères dans `BUG-039-helice-trop-grande-avec-essai.md`, à fusionner avant ce ticket ou avec lui. Refaire ensuite le second tableau des « ok » de cette fiche.
3. **HQ 3\*3\*3 des F1404 : non saisis, le contrôle reste à 1 g par watt**, sans exception par moteur.
   - Les chiffres sont plausibles : un pas de 3 rend moins qu'un pas de 1,5 (1,26 g par watt au 4600KV avec la 3016-3). Mais ce contrôle repère les erreurs de saisie et de publication : le baisser pour faire entrer une donnée lui ôte son sens.
   - Ne pas les saisir ne crée aucun faux « ok » : l'appli dit « donnée manquante ».
   - À rouvrir avec un essai indépendant du même montage, ou une règle générale fondée sur plusieurs moteurs.
4. **« GF D76 » : refus gardé.** Ni le pas ni le nombre de pales ne sont écrits, et une pale de plus change le courant (jusqu'à + 15,5 % de 3 à 4 pales).
5. **Essais à un seul point : refus gardé**, comme aux 041-8 et 041-9.
6. **« HQ 3020 » des F1204 : à retirer** (point non soulevé par le développeur). HQProp a deux hélices de 3 × 2 au catalogue : T3x2x3 (3 pales) et T3x2 (2 pales). Si l'essai est fait avec 2 pales, le courant est sous-estimé pour 3 pales, et un « ok » peut être faux.
   - Retirer les deux essais (F1204 5000KV en 3S, 6500KV en 2S), corriger les remarques, les adresses et les tests. Les deux moteurs gardent leur autre essai.
   - « GF 2540 », « GF 3016 » et « HQ 3018 » : gardés, avec leur réserve. Un seul modèle de la marque correspond à ce code au catalogue. Règle ajoutée à `docs/catalogue.md`.
   - Après les réponses 1 et 6 : 22 essais, 228 points, toujours 12 moteurs. Refaire les tableaux.

### Accès aux sites
- Lecture autorisée par le porteur le 2026-12-27. Client `catalogue-reader/1.0 (automated AI assistant)`, `robots.txt` des neuf sites lu d'abord, 12 s au moins entre deux pages d'un même site. **60 pages demandées, le maximum fixé ; aucun refus.** Aucune image, aucun PDF.
- **Erreur du développeur** : au premier passage, un défaut de son script a écrasé 31 copies. 22 pages ont été demandées une seconde fois ; 9 pages de Rotorama n'ont pas pu l'être, faute de quota.

| Site | Demandes | Résultat |
|---|---|---|
| www.ligpower.com | 17 (9 pages) | tous les essais saisis |
| www.rotorama.com | 34 (22 pages, 13 exploitées) | aucun tableau ; deux points isolés pour le Spark 1103 7500KV |
| shop.iflight.com | 5 (3 pages) | XING2 1404, VYRO 1202, XING 1303 : onglet « TEST REPORT » sans texte |
| www.rcinpower.com | 2 | accueil et GTS V3 1404 : aucun chiffre en texte |
| shop.emax-usa.com | 1 | ECO II 2004 : un point par KV |
| www.gfprops.com | 1 | D76-5 : rien sur une D76 à 3 pales |
| hqprop.com, www.hqprop.com, emaxmodel.com | 0 | `robots.txt` seulement |

**Restent sans lecture exploitable** :
- Rotorama, copies perdues (9) : Aether 1404, 1505 et 2006, Datura 2105.5, SPEEDX2 1202.5 (2), Sub250 M2 1002 (2), Spark 1103 11000KV.
- Rotorama, non demandées (13) : les autres VCI Spark.
- Sites non autorisés : geprc.com (11 moteurs), newbeedrone.com (Supernova 1404, GTS V3 1404.6).

**À lire par le porteur** : les essais en image de shop.iflight.com (XING2 1404, VYRO 1202, XING 1303).

### Réponses 1 et 6 appliquées (2026-12-27)
- **F1203, 2020-4 en 3S** : 11 points, plein gaz à 192,57 g et 10,85 A. L'essai **égale** les 10,85 A de la fiche sans les dépasser. Copies déjà lues, aucune nouvelle visite de site.
- **Test de garde** (`pas-inconnu-revue.test.ts`) : règle du PO, sans nom de moteur exclu. Aucun moteur signalé ; le F1203 le serait sans son essai en 3S, ou sans `s_max`.
- **Test du F1203 en 2S et 3S : vert, mais seul l'ESC en 2S le met à l'épreuve.** En 3S, le pas inconnu ne donne jamais « ok » : l'essai atteint la fiche, et le courant du moteur n'est plus assez sûr (038, règle 4). À la décharge non plus (BUG-022).
- **« HQ 3020 »** : essais, adresses et rapprochement retirés des deux F1204, refus testé. La remarque du 6500KV précise que les 7,04 A viennent de cet essai.

**Point tranché** : F1204 6500KV, courant maximal non saisi parce que l'essai « HQ 3020 » (7,04 A) dépasse les 7 A annoncés. Cet essai n'est plus au catalogue, et celui qui reste donne 6,9 A. La page se contredit toujours. **Décision du chef de projet (2026-12-27) : le courant maximal reste absent.**

### Fichiers
- `src/catalogue/donnees/moteur.json` : essais, remarques, réserves, sources et date des 12 moteurs.
- `tests/domaine/catalogue-poussee-2-3-pouces-041-18.test.ts` : nouveau.
- `tests/domaine/catalogue-moteurs-35-whoops.test.ts` : valeurs figées de cinq moteurs complétées ; le point à 60 % refusé du P1804 3400KV est cherché dans l'essai de la D90-3 seulement, car celui de la D76-5 est bon.
- `docs/tests.md`.

### Comment tester
`npx jest --maxWorkers=1 src/catalogue tests/domaine`. Dans l'appli : un F1404 3800KV, une Gemfan 3016-3 et une batterie 4S donnent une poussée exacte de 1 298,08 g.

### Résultats
Catalogue et domaine : 80 suites, 4 782 tests verts. Textes et écrans concernés (comparaison, résultats, catalogue, hélices, moteurs sans essai) : 28 suites, 997 tests verts. Types et lint sans erreur. **Suite complète et export non lancés**, sur consigne : à faire à la revue. Non vérifié sur appareil.

## Revue + QA (2026-12-27)
**Verdict : VERT.** Rien de bloquant ni d'important. À fusionner avec le BUG-039.

### Vérifié
- **228 points sur 228 conformes, 22 essais, 12 moteurs**, relus dans les copies des pages par un script écrit à part (cellules fusionnées développées) : KV, hélice, S, tension à 100 %, gaz, poussée et courant. Aucune valeur corrigée. Aucune nouvelle lecture de site.
- **Puissance** (non saisie au catalogue) : tension × courant et poussée ÷ puissance recoupent les chiffres imprimés, à l'arrondi près, sauf le point à 90 % du DYH1408 (1,89 imprimé, 1,83 calculé), bien laissé de côté.
- **Hélices** : diamètre, pas et pales égaux à ceux du catalogue. « GF 2540 », « GF 3016 » et « HQ 3018 » ne correspondent chacun qu'à un modèle de leur marque. Réserves posées là où il faut.
- **Rien d'autre n'a changé** dans `moteur.json` : anciens essais intacts, courant, S, tailles et poids identiques.
- **« Ok » et alertes** : comptes du tableau refaits, tous exacts (208 et 896 nouveaux « ok », moteur par moteur). Au-dessus de la taille : aucun changement de niveau. Sans le BUG-039, 4 723 « ok » de trop : **ne pas fusionner ce ticket seul.**
- **F1204 6500KV** : courant maximal absent, décision notée plus haut.

### Contre-épreuves
Deux erreurs de saisie mises exprès, deux échecs, annulées : courant de 7,45 A recopié 7,54 A ; DYH 2828 à 4 pales.

### Résultats
Voir la fiche du BUG-039, même passe.

### Non vérifié
**Non vérifié sur appareil.** Suite complète, export et CI non lancés, sur consigne. Non refaits : la comparaison des 1 806 paires d'essais et les comptes en 3S avec une batterie du pilote.
