# 041-13 — Catalogue : moteurs 2 à 3 pouces

- Taille : M — Écran : non — US : CAT-1 (D17, D21). Fiche parent : 041.
- Dépend de : 041-11 et 041-9, fusionnés.
- Branche : `feature/041-13-2-3-pouces`
- Statut : **terminé** (2026-12-26), revue + QA verte après correction du F2203.5 3550KV — **Non vérifié sur appareil**

## But
Ajouter des moteurs pour quads de 2, 2,5 et 3 pouces. Règles et critères : fiches 041 et 041-11. Châssis, hélices, batteries et VTX de ces tailles : 041-12.

## Réalisation (2026-12-26)
**49 moteurs ajoutés, 223 au total** (174 avant), **aucun avec tableau**. `versionCatalogue` inchangée.

| Marque | Moteurs | Modèles |
|---|---|---|
| VCI | 15 | Spark 1103 (2), 1104 (2), 1106 (2), 1203, 1204, 1206 (2), 1408 (2), 1507.2 (2), 1805.4 3850KV |
| T-Motor | 10 | F2004 (2), F2203.5 (3), F1203, F1204 (2), F1303, DYH1408 |
| GEPRC | 10 | SPEEDX2 1102, 1104, 1202.5 (2), 1303.5 (2), 1404 3850 et 4600KV, GR1408 (2) |
| iFlight | 4 | XING2 1404 (3), VYRO 1202 |
| Happymodel | 4 | EX1103, EX1202.5 (2), EX1404 |
| Sub250 | 2 | 1304, 1404 |
| Skystars, BrotherHobby, RCinPower, FlyFish RC | 1 chacun | KOKO 1404 4600KV, TC 1404 3800KV, GTS V3 1304 8000KV, Flash 1303.5 |

**Pourquoi aucun tableau** : le catalogue n'a encore aucune hélice de 2 à 3 pouces, et un tableau sans hélice du catalogue est refusé. Les deux tableaux du F2203.5 3550KV, saisis au départ, sont retirés (B1). Voir « Tableaux à saisir après le 041-12 ».

### Classes
Règle du PO (041-9) : la taille annoncée pour un KV précis passe avant la plage générale de la page. Complétée ici, texte entier dans la fiche 041 : sans essai valable, on garde les tailles de la plage que confirment un moteur voisin et le repère KV.

| Moteur | Texte de la page | Classes |
|---|---|---|
| [F2004](https://www.ligpower.com/product/f2004-fpv-motor.html) 1700KV | « 1700KV for 4-5" 6s ultralight drone » | 5 pouces |
| F2004 3000KV | « 3000KV for 3" cinewhoop, 4-5" toothpick/ultralight drone » | 3 et 5 pouces |
| [F2203.5](https://www.ligpower.com/product/f2203_5-fpv-motor.html) 1500KV | « 1500KV suitable for 5" long range build » | 5 pouces |
| F2203.5 2850KV | « 2850KV suitable for 3" Cinewhoop/Racewhoop » | 3 pouces |
| F2203.5 3550KV | « Matching Frame: 3-5 Inch », sans taille pour ce KV ; confirmé par le KV et par les Spark 1805.4 3850KV et C224 3500KV ; 5 pouces non ajouté, KV trop haut | 3 et 3,5 pouces |
| [EX1404](https://www.rotorama.com/product/happymodel-ex1404-3500kv-2) | « designed primarily for 3-4" drones » | 3 et 3,5 pouces |
| [EX1103](https://www.rotorama.com/product/happymodel-ex1103-kv11000-2), [SPEEDX2 1102](https://geprc.com/product/geprc-speedx2-1102-10000kv/) | « 40mm - 2" propeller », « 1.6 inch -2 inch » | whoop 75 mm et 2 pouces |
| VYRO 1202 | aucune taille | 2 pouces, comme les 1202 et 1203 en 2S |

### Pièces existantes modifiées (6)
- **Classe 2 pouces ajoutée** : SPEEDX2 1002 (2), SPEEDX2 1003, Sub250 M2 1002 (2). Textes : « Compatible Models: 1.6-2 inch drones », « 1.6 inch -2 inch lightweight models », « Recommended propeller: 1.6-2" ».
- **SPEEDX2 1404 3000KV** (PO, 2026-12-26) : « 10A/3″ » lu comme 3 secondes. Réserve `courant_bref` à la place de `courant_autre_essai`, remarque du PO, courant inchangé (10 A). Même lecture pour le 4600KV (« 14.3A/3″ »). Compte des réserves et point M1 mis à jour dans la fiche 041-9.

### Contrôle
- Poids, KV, courants et entraxes relevés, puis retrouvés dans le texte de chaque page par un second script : aucun écart. Il ne vérifie ni les tailles, ni les S, ni le rattachement d'une valeur au bon KV quand la page en décrit plusieurs.
- Courant annoncé comparé à tous les essais du même KV, même non saisis.

### Données absentes
| Donnée | Pièces | Raison |
|---|---|---|
| Courant maximal | F2004 (2), F1204 6500KV | annoncé sous l'essai (21,2 pour 21,27 A ; 30,1 pour 30,12 ; 7 pour 7,04) |
| | F2203.5 3550KV | 26,8 A annoncés, 26,87 A dans un tableau calculé |
| | GR1408 (2) | « Max Current(180S) 22.3A » identique sur les pages des 2500 et 3750KV |
| | VYRO 1202 | « 44.63A » pour un moteur de 4,5 g : invraisemblable |
| | Spark 1507.2 3900KV | 23,5 A à l'essai, sans maximum annoncé |
| | GEPRC 1104, 1202.5 et 1404 3850KV, Happymodel, Sub250, Skystars, BrotherHobby, RCinPower, FlyFish RC | non publié |
| Entraxe | F2004, F2203.5, F1204, F1303 | plan publié seulement en image |
| | EX1103, GR1408 | non publié en texte |

### Réserves
32 pièces en portent au moins une : `s_max_deduit` 23, `courant_bref` 7, `courant_gamme` et `poids_sans_cable` 2 (les GR1408).

### Points d'attention pour la revue
- **F2203.5 3550KV** : 26,8 A annoncés, 26,87 A dans un tableau calculé. Courant laissé absent.
- **Neuf poids sans précision sur les fils** : SPEEDX2 1104 et 1202.5 (2), EX1103, EX1202.5 (2), Sub250 1304 et 1404, KOKO 1404. L'écart publié sur le F1203 est de 0,8 g par moteur. Question au PO.
- **KOKO 1404** : vendu par deux, « Weight: 9g » lu comme le poids d'un moteur, comme les autres 1404.
- **Spark 1103 à 1206** : vendus par deux ; la page donne le poids d'un moteur.
- **GTS V3 1304** : 7,7 g avec le fil long, 6,2 g avec 5 cm. Le premier est saisi.

### Moteurs laissés de côté
| Moteur | Raison |
|---|---|
| XING 1303 5000KV | « only 6.5g on short wires » : à joindre au ticket 050 |
| GTS V3 1404.6 3850KV | « 9g (with 3cm cable) » : à joindre au ticket 050 |
| Axisflying C145 | poids absent du texte des deux pages lues ; entraxe de 12 mm chez le fabricant, 9 mm chez Rotorama |
| GR1404 (3) | même poids, courant et résistance pour les trois KV ; KV du menu différent du titre sur deux pages ; aucune taille annoncée |
| Aether 1404 3000KV | poids non publié pour ce KV |

Les pages de catégorie de Rotorama citent d'autres moteurs (Darwin FPV, Flash Hobby, Sequre, autres KOKO), non lus : le nombre visé était atteint.

### Tableaux à saisir après le 041-12
Tous sont en texte, dans des pages déjà lues. Il faut l'hélice au catalogue, avec les mêmes dimensions.

| Moteur | Hélices d'essai |
|---|---|
| F1203 | GF 2023-3 et 2020-4 (2S et 3S), GF D63-3, G 3018-2 (2S) |
| F1204 5000KV ; 6500KV | GF 2540, HQ 3020 ; GF 3016, HQ 3020 |
| F1303 | HQ 3018, GF 2540 |
| DYH1408 | GF 2828 |
| F2004 3000KV | GF D76, T76 |
| F2203.5 2850KV | GF D76, HQ Duct 75MM*6 |
| Déjà au catalogue : F1404, F1408-II, P1804 | GF 3016 et 3028-3, HQ 3*3*3, T-Hobby 76s-3, GF76-5 |

**À ne pas saisir** : aucun essai du F2203.5 3550KV (D90, 4023 et 5125). Ils sont proportionnels, aux 11 points, à des essais du 2850KV en 4S : D90 à partir de la D76 (× 1,0254 et × 0,7692), 4023 à partir de la 4023 (× 0,9318 et × 0,7575), 5125 à partir de la 5125 (× 0,7468). La remarque de la pièce, écrite par le PO, cite la D76 pour les trois : raccourci sans effet, jamais affiché.

Tous les tableaux T-Motor en attente ci-dessus, lus dans les copies, ont été comparés deux à deux : aucun autre n'est proportionnel à un autre.

### À lire par le porteur (7)
| Où | À relever |
|---|---|
| ligpower.com, F2004, F2203.5, F1204, F1303 | entraxe sur le plan |
| shop.iflight.com, XING2 1404 | essais |
| shop.iflight.com, VYRO 1202 | courant maximal, essais |
| axisflying.com, C145 | poids, entraxe |

### Accès aux sites
- Client `catalogue-reader/1.0 (automated AI assistant)`, `robots.txt` relu d'abord, une adresse par commande, 15 s au moins entre deux pages d'un même site. **Aucun refus.**
- Deux sites : www.rotorama.com (27 pages, dont 2 de catégorie) et www.ligpower.com (3). Le reste vient des pages enregistrées au 041-9.
- Pages web seulement : aucune image, aucun PDF, aucun script. Aucune adresse devinée : toutes viennent de pages déjà lues.

### Questions au PO
1. **Tailles des moteurs déjà au catalogue** : 13 moteurs classés seulement en 3,5 pouces ont une page qui annonce aussi 2,5 ou 3 pouces : F1404 (3), F1408-II (2), P1804 (2), SPEEDX2 1404 3000KV et 1505, ECO II 2004 3000KV, Aether 1404, 1505 et 2006. Proposition : ajouter ces classes, dans un petit ticket.
2. **Tableaux** ci-dessus. Proposition : un petit ticket après la fusion du 041-12.
3. **Neuf poids sans précision sur les fils**. Proposition : les garder avec la remarque. L'écart possible va jusqu'à environ 6 g pour le quad (corrigé par le PO, voir ses réponses), plus qu'au 041-9.
4. **XING 1303 et GTS V3 1404.6**. Proposition : les joindre au ticket 050.

### Tests
`tests/domaine/catalogue-moteurs-2-3-pouces.test.ts` : 58 tests après la correction. Aucune règle ni aucun test existant modifié.

### Comment tester
`npm ci`, `npx jest src/catalogue tests/domaine`, puis `npm run verifier`.

### Résultats
Avant la revue (voir « Correction de B1 » pour les derniers). Types et lint (`npx expo lint --no-cache`) sans erreur, export Android et iOS réussi, **115 suites, 5 282 tests verts** (`--maxWorkers=2`). `expo-doctor` non lancé.

Non vérifié sur appareil : aucun écran dans ce ticket, mais les tailles 2, 2,5 et 3 pouces apparaissent maintenant dans le filtre du catalogue. CI non exécutée.

## Réponses du PO (2026-12-26)
Données au moment de la revue, avant le point bloquant ci-dessous. Aucune ne change le lot.

1. **Tailles des 13 moteurs déjà au catalogue** : oui, petit ticket, moteur par moteur, après le 041-12. Seules les classes changent, d'après les copies de pages déjà faites ; citation et classes notées dans la fiche, valeurs figées dans les tests.

   | Moteur | Tailles à avoir | Pourquoi |
   |---|---|---|
   | F1404 (3), F1408-II (2), P1804 (2) | 3 et 3,5 pouces | plages « 2.5-4 », « 3-4 », « 3-3.5-4 » ; essais en 3 pouces |
   | SPEEDX2 1404 3000KV | 3 et 3,5 pouces | « 3 inch – 4 inch » |
   | SPEEDX2 1505 | 2,5, 3 et 3,5 pouces | « 2.5 inch – 3.5 inch » |
   | ECO II 2004 3000KV | 3, 3,5 et 5 pouces | « 3–5 in » écrit pour ce KV |
   | Aether 1404 4600KV | 2,5, 3 et 3,5 pouces | « 2.5-4inch », aucun essai publié |
   | Aether 1505 et 2006 | d'après la citation | citation à recopier ; sans elle, rien ne change |

   - Pas de 2,5 pouces pour les F1404 : annoncé, mais aucun essai à cette taille.
   - F1404, F1408-II et P1804 : vérifier d'abord que **ce KV** a un essai en 3 pouces à une tension courante (3S ou 4S ; 6S aussi pour un KV bas).
2. **Tableaux en attente** : oui, second petit ticket après le 041-12. Hélice du catalogue aux mêmes dimensions et au même nombre de pales ; une hélice n'est ajoutée que si son poids est publié. À chercher en priorité au 041-12 : GF 2540, HQ 3020, GF 3016, HQ 3018, GF D76 ; ensuite GF 2023-3, D63-3, GF 3028-3, HQ 3x3x3, GF 2828.
3. **Neuf poids sans précision sur les fils** : gardés avec la remarque, sans réserve affichée. **Correction** : l'écart possible va jusqu'à environ **6 g par quad**, et non 3 g. Le GTS V3 1304 pèse 1,5 g de plus avec le fil long. Cela reste sous le seuil de 10 g [P]. Seul l'EX1103 est nettement plus léger que ses voisins, d'environ 2,5 g pour quatre moteurs.
4. **XING 1303 5000KV et GTS V3 1404.6 3850KV** : au ticket 050, avec `cat.reserve.poids_fil_court`. À vérifier là-bas : aucun poids avec fils complets publié pour ce KV, et taille annoncée citée. Remarque : « 3 cm » pour le GTS, « longueur non chiffrée » pour le XING.

## Revue + QA (2026-12-26)

**Verdict : rouge.** Un point bloquant, sur un seul moteur : les 22 points du F2203.5 3550KV ne sont pas des mesures. Les 48 autres moteurs et les six pièces modifiées sont conformes. Travail relu : dffaf1f, puis fusion de `develop` (a41887a, règles KV des BUG-016 à 018). Ni code ni données modifiés par la QA ; aucun site ouvert.

### Bloquant
**B1. F2203.5 3550KV : les deux tableaux D90 sont calculés par le fabricant à partir d'un autre essai.** Les 22 points sont bien recopiés de la page. Mais ils répètent l'essai du **2850KV avec une D76 en 4S**, multiplié par une constante, sur les 11 points :

| Tableau du 3550KV | Poussée | Courant | Régime |
|---|---|---|---|
| D90 en 4S | × 1,0254 | × 1,125 à 1,127 | **identique au tour près** (21 021 à 39 042) |
| D90 en 3S | × 0,7692 | × 0,846 à 0,847 | × 0,752 |

- Un autre KV avec une autre hélice ne peut pas tourner au même régime aux 11 points. De vrais essais donnent un rapport qui varie : de 1,18 à 1,57 pour ce même 2850KV entre 4S et 6S.
- Conséquence : l'appli annonce une poussée « exacte » et un temps de vol tirés de chiffres inventés.
- Même principe que pour le M0803 19000KV, écarté au 041-9.
- Les essais 4023 (3S et 4S) et 5125 (3S) du 3550KV ont le même défaut : à ne pas saisir plus tard. Ceux du 2850KV et du 1500KV ne sont pas touchés.
- **À faire** : retirer les deux tableaux, `helice_rapprochee` et l'adresse de la D90 ; garder le courant absent, avec une remarque qui dit pourquoi ; remplacer le test des 22 points ; activer le test `it.failing` ajouté par la QA ; mettre à jour les comptes de cette fiche.
- **Question au PO** : la classe 3,5 pouces de ce moteur s'appuyait sur ces essais D90. La garder d'après « Matching Frame: 3-5 Inch » seul, ou la retirer ?

### Relecture des données
- **48 autres moteurs** : poids, courant, entraxe et S relus dans le bloc de leur KV. Aucun écart, aucune valeur prise à un autre KV.
- **Tailles** : conformes à la règle du PO, dont F2004 et F2203.5 1500 et 2850KV.
- **Courants absents** : justifiés. Courants saisis : jamais sous un essai du même KV.
- **Pièces existantes** : six modifiées, exactement celles de la fiche, et seulement sur les champs annoncés. Aucune retirée. Aucun doublon.
- **Autres tableaux du catalogue** : 152 comparés deux à deux, aucun autre cas de copie à un facteur près.

### Calculs et filtre
- **Faux « ok »** : aucun, avant et après la fusion de `develop`. 49 moteurs croisés avec des hélices de 1,4 à 5,1 pouces, les batteries, ESC, cartes et châssis, comparés à une règle réécrite à part. Hélices de 2 à 3 pouces fictives, le catalogue n'en ayant pas encore.
- **Règles du 041-11** : en 2 et 2,5 pouces, KV « non vérifié » hors 4S. Temps de vol toujours « très approximatif », avec sa note.
- **Filtre** : 3, 2,5 et 2 pouces proposés sur le vrai catalogue, tous les textes présents.

### Accès aux sites
Journal comparé aux `robots.txt` : aucune adresse interdite, aucune image, aucun PDF ni script.

### Mineur
- **M1.** Jusqu'au 041-12, les tailles 2, 2,5 et 3 pouces ne montrent guère que des moteurs. Le texte « rien ici pour cette taille » s'affiche ailleurs : correct, mais mieux vaut publier les deux lots ensemble.
- **M2.** Les tests ne voyaient pas une taille de moteur fausse, et le filtre n'était essayé que sur un catalogue fictif. Complétés par la QA.

### Tests
- Après fusion de `develop` : **117 suites, 5 354 tests verts** (`--maxWorkers=2`), types sans erreur.
- Avant cette fusion : lint sans erreur, export Android et iOS réussi, `expo-doctor` 20 sur 20. À relancer après la correction.
- Dix contre-épreuves, annulées ensuite. Neuf échouaient ; la dixième, la taille du moteur, échoue depuis le test ajouté.

### Non vérifié
Poids réels, plans et essais publiés en image, filtre sur appareil et CI.

## Correction de B1 (2026-12-26)
- **F2203.5 3550KV** : deux tableaux, `helice_rapprochee` et adresse de la D90 retirés ; courant toujours absent ; remarque du PO recopiée. Classes 3 et 3,5 pouces gardées. 1500 et 2850KV inchangés. Critères du PO remplis.
- **Tests** : celui des 22 points est remplacé par un test qui refuse leur retour ; le test de la QA sur les essais proportionnels est actif. Avec une D90-3, le moteur donne maintenant « donnée manquante » et le temps de vol par le repli.
- Résultats : 117 suites, 5 353 tests verts ; types, lint sans cache et export Android et iOS réussis. Non vérifié sur appareil.
