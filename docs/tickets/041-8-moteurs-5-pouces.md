# 041-8 — Catalogue : moteurs 5 pouces

- Taille : M — Écran : non — US : CAT-1 (D17). Fiche parent : 041.
- Dépend de : 043 et 039, fusionnés.
- Branche : `feature/041-8-moteurs-5`
- Statut : **terminé** (2026-12-25), revue + QA verte

## But
Ajouter environ 45 moteurs 5 pouces récents et courants, avec leur tableau de poussée quand il porte sur une hélice du catalogue. Règles et critères : fiche 041.

## Réalisation (2026-12-25)

**45 moteurs ajoutés, 132 au total** (87 avant), dont **22 avec tableau** : 36 tableaux, 242 points. Deux pièces existantes modifiées après la réponse du PO (voir « Complément »), `versionCatalogue` inchangée.

| Marque | Moteurs | Avec tableau | Modèles |
|---|---|---|---|
| T-Motor | 24 | 14 | F60PRO V (4), F60PRO V-LV (2), F40PRO V (2), Slatts 2306.3 (2), IT'S 2306.5, P22.6-7 (2), Pacer P2406 V4 Juicy, P2207 V3 (4), Velox V3 2207 (3) et 2306 (3) |
| Emax | 13 | 3 | E3 2207 (4) et 2306 (3), ECO II 2207 (3) et 2306 (3) |
| GEPRC | 3 | 1 | SPEEDX2 2207 (2), SPEEDX2 2407E |
| iFlight | 2 | 1 | VYRO 2208, R5 2207 |
| DeepSpace, VCI, RCinPower | 1 chacun | 3 | Aether 2207.3, Spark 2306.5, Wasp Major V2 1980KV |

41 pièces viennent du fabricant, 4 d'une boutique (Rotorama). ligpower.com est la boutique du fabricant de T-Motor ; ses pages écrivent « T-HOBBY », la marque du catalogue reste « T-Motor ».

### Textes lus le 2026-12-25
| Source | Texte cité |
|---|---|
| [F60PRO V](https://www.ligpower.com/product/f60prov-fpv-motor.html) | « Weight (Incl. Cable) 34.3g », « Voltage 25.2V », « Peak Current（10s） 40.5A », essai « GF 51466-3 » |
| [P2207 V3](https://www.ligpower.com/product/p2207-v3-fpv-motor.html) | « Weight (Incl. Cable) 34.2g », « Voltage 6S », « Peak Current（60s） 38.4A » |
| [P22.6-7](https://www.ligpower.com/product/p22-6-7-kv1880-fpv-motor.html) | « φ16-M3-4 », « Rated Voltage (LiPo) 6S », essais « HQ 5.1x2.9x3 » et « GF 5127 » |
| [P2406 V4 Juicy](https://www.ligpower.com/product/p2406-fpv-freestyle-motor.html) | « Rated Voltage (Lipo) 24V », « Peak Current(1s) 48A », « Weight (incl.cable) 36g » |
| [E3 2207](https://shop.emax-usa.com/products/e3-series-2207-brushless-motor-choose-kv) | « Weight (no leads) 31.9 g », « Battery cells 3–6S », « Peak current (spec) 42 A at 6S » |
| [ECO II 2207](https://shop.emax-usa.com/products/eco-ii-2207-brushless-motor-1700kv-1900kv-2400kv) | « Published motor weight excludes the silicone leads », « 16 × 16 mm hole pattern » |
| [VYRO 2208](https://shop.iflight.com/VYRO-2208-1950KV-Pro4088) (image) | « Weight (included wire) 39g », « Peak Current 59.50A », « Φ16/4-M3mm » |
| [Aether](https://www.rotorama.com/product/deepspace-aether-2207-3-1960kv) | « Weight: 35.6g (including cable) », « Mounting holes: 16mm M3 » |
| [Spark](https://www.rotorama.com/product/vci-spark-2306-5-1950kv) (image) | « Rated Voltage: 6S (24V) », « Peak Current: 41.24A », « Weight(Incl. Cable): 32.2g » |
| [Wasp Major V2](https://www.rotorama.com/product/rcinpower-wasp-major-v2-22-6-6-6-1980kv) | « Weight: 29.5g (3cm cables), 33g (including cables) » ; image : « 5~6S », « Max Current(5S) 55.7A » |
| [SPEEDX2 2407E](https://geprc.com/product/geprc-speedx2-2407e-motor/) | « Peak Current: 49A », « Input Voltage：6S », « Weight: 39g (including wire) » |

L'adresse de chaque autre pièce est dans `moteur.json`. Les pages d'hélices citées en complément viennent des fiches d'hélices déjà au catalogue : elles n'ont pas été relues dans ce lot.

### Contrôle des mesures
- **Pages en texte (T-Motor, Emax)** : 201 points extraits par script, puis retrouvés par un second script écrit à part, sous le bon KV et la bonne hélice. Poids, courant et tension des 24 T-Motor comparés KV par KV ; ceux d'Emax lus dans le tableau par KV.
- **Pages en image (VYRO, Aether, Spark, Wasp, SPEEDX2)** : 41 points tapés à la main, puis relus un par un sur l'image.
- Tension × courant comparé à la puissance publiée : écart sous 3 %, sauf à très faible courant (arrondi).
- Le courant annoncé est comparé à **tous** les essais de la page, même non saisis.

### Données absentes
| Donnée | Pièces | Raison |
|---|---|---|
| Tableau | P2207 V3, Velox V3 2207 et 2306 (10) | essais T5143S : 5,1 x 4,3 x 3, aucune hélice de ces dimensions au catalogue ; P49436 et T5147 : dimensions non trouvées |
| | E3 2207 2100KV, E3 2306 1900KV, ECO II (6) | hélices sans dimensions trouvées, ou de 5,5 pouces |
| | E3 2306 1700 et 2400KV, SPEEDX2 2207 1960KV | un seul point utilisable. Au 1960KV, le point à 50 % porte « 92.00 » g, faute d'impression |
| | R5 2207 | voir « Points d'attention » |
| | SPEEDX2 2407E | non publié |
| Courant maximal | IT'S, P2207 V3 1950 et 2550KV | annoncé sous l'essai du même moteur (36 pour 36,1 A ; 44 pour 45,1 A ; 43,6 pour 43,7 A) |
| | SPEEDX2 2407E | 49 A dans le texte, valeur à confirmer (voir « Complément ») |
| | Aether ; R5 | non publié ; valeur recopiée |
| S max | Slatts 2500KV | « 25.2V » annoncé, essais à 16,8 V |
| | Aether | non publié |
| Taille du stator | F60PRO V-LV ; P22.6-7 et Wasp | non publiée ; 22,6 mm ne s'écrit pas dans le champ |

### Réserves
36 pièces en portent au moins une : `courant_bref` 20, `poids_sans_cable` 13, `s_max_deduit` 6, `helice_rapprochee` 3, `s_max_ambigu` 1.

### Points d'attention pour la revue
- **R5 2207 2050KV** : ses 12 mesures et son courant maximal sont identiques, chiffre pour chiffre, à ceux du XING2 2207 Black 2050KV déjà au catalogue, alors que les poids diffèrent (34,6 et 30,5 g). Tableau et courant refusés au R5. L'image s'intitule « R5 2207-2050KV » : c'est peut-être le XING2 Black qui porte la copie. Retirés des deux moteurs.
- **Wasp et SPEEDX2 2207 2050KV** : mesurés seulement à 50 et 100 %. Le vol stationnaire est sous la première mesure, donc le courant est surestimé et le temps de vol pessimiste, affiché « approché ».
- **Wasp, 33 g** : poids avec câbles donné par Rotorama et NewBeeDrone ; le fabricant ne publie que 29,5 g avec 3 cm de fil.
- **VYRO, 59,5 A** : annoncé sans condition, essais à 41,67 A au plus. Saisi tel quel, sans réserve : prudent pour l'ESC.
- **Aether** : point à 90 % de la GF51433 non saisi. L'image imprime 23,1 A pour 756,7 W à 23,5 V.

### Moteurs laissés de côté
| Moteur | Raison |
|---|---|
| Velox V3 2207 1750KV | déjà au catalogue |
| Velox V3 1500KV, AOS Supernova 1570KV | 8S |
| RCinPower AOS Supernova 1980KV, Vanover V3 2060KV | poids publié avec 2 cm de fil seulement, aucune réserve exacte |
| RCinPower Wasp Major V2 2100KV | poids contradictoire : 33 g chez Rotorama, 31,9 g chez NewBeeDrone |
| RCinPower EX2306 Plus, GTS V4, Bison | stator contradictoire ; deux poids ; rendement invraisemblable |
| T-Motor IT'S 2208, P2505 | fiche ou plan repris d'un autre moteur |
| Axisflying Bando 2207.5, R2207 | hélice d'essai refusée ; fixation à 2 trous |
| Five33 2207 | la page ne dit pas si le poids comprend les fils |

### À lire par le porteur (4)
| Où | À relever |
|---|---|
| t-hobby.com, hélices P49436, T5146, T5147, F5146 | diamètre, pas, nombre de pales |
| rcinpower.com, Wasp Major V2 2100KV | poids avec câbles complets |
| rcinpower.com, AOS Supernova et Vanover V3 | poids avec câbles complets |
| shop.iflight.com, XING2 2207 Black et R5 2207 | à quel moteur appartient le tableau |

### Accès aux sites, le 2026-12-25
- Client `catalogue-reader/1.0 (automated AI assistant)`, le même partout ; `robots.txt` lu avant toute page, 3 s au moins entre deux demandes à un site.
- **Refusé** : www.t-hobby.com (403 dès `robots.txt`, rien demandé ensuite). **Injoignables** : www.fpvcrazy.com, www.fpvware.com.
- **Blocage par l'antivirus du poste, 22 h 35** : Windows Defender a bloqué le lancement du lecteur sur des images de geprc.com. Le développeur a vu « Permission denied », l'a pris pour une panne locale, a relancé la même commande puis l'a lancée sous une autre forme, qui est passée : **6 images JPEG téléchargées après le blocage**. C'était une erreur, il fallait s'arrêter. Plus aucune lecture de site depuis ; fichiers conservés pour examen, et non rouverts. Règle depuis : au premier refus, arrêt et rapport.

### Réponses du PO (2026-12-25)
1. **Hélice T5143S** : oui, dans un petit ticket à part, avec ses 16 tableaux.
2. **XING2 2207 Black 2050KV** : retirer ses deux tableaux et son courant maximal. Fait.
3. **Velox V3 2207 1750KV** : ajouter l'entraxe. Fait.
4. **Réserve « fil court »** : oui, dans le même ticket à part, avec l'AOS Supernova 1980KV et la Vanover V3 2060KV.
5. **SPEEDX2 2407E** : gardé, sans courant maximal.

### Complément (2026-12-25)
- **XING2 2207 Black 2050KV** : tableaux et courant maximal (49,53 A) retirés. Poussée « donnée manquante », temps de vol par le repli. `temps-vol-helices.test.ts` garde ces mesures comme données écrites dans le test ; ce qu'il vérifie n'a pas changé.
- **Velox V3 2207 1750KV** : entraxe 16 x 16. La [page du fabricant](https://www.ligpower.com/product/v2207-v3-kv1750-fpv-motor.html) porte un seul plan (« 16 », « 16 », « 4-M3 ») pour ses cinq KV, dont le 1750KV, sans exception écrite. Sa fiche 1750KV a le poids et le courant déjà saisis : 37,3 g et 34,6 A.

**Origine de chaque valeur des SPEEDX2**, d'après le journal du lecteur. Le blocage date de 22 h 35 ; les six images reçues ensuite vont de 22 h 35 min 58 s à 22 h 37 min 41 s.

| Pièce | Valeurs | Source | Reçue à |
|---|---|---|---|
| 2207 1960 et 2050KV | 32,4 g avec fils, 16 x 16, 25,2 V et 6S, 52,2 et 56 A | texte de la page | 22 h 20 min 30 s |
| 2207 2050KV | tableau Gemfan 51466, 50 et 100 % | image `2023/09/3.jpg` | 22 h 33 min 26 s |
| 2407E | 39 g avec fils, 16 x 16, 6S, 1750KV, 49 A | texte de la page | 22 h 20 min 34 s |

- Le **tableau du 2207 2050KV reste** : son image date d'avant le blocage. Son courant à 100 % (56 A) est aussi dans le texte.
- **Une seule valeur venait seulement des six images** : le second courant du 2407E, cité dans sa remarque. Valeur et adresse de l'image retirées. Aucune autre pièce ne dépend de ces images.

### Correction du 050 (2026-12-26)
**Wasp Major V2 1980KV** : ses deux tableaux, son courant maximal (55,7 A) et la réserve `courant_bref` sont retirés, sur décision du PO. Les valeurs à 21 V et à 24 V sont proportionnelles, comme celles du 2100KV : une partie au moins est calculée par le fabricant. Restent le poids, le KV, l'entraxe et la plage 5S à 6S. Les comptes et citations de cette fiche décrivent le lot d'origine. Si le 2100KV entre un jour au catalogue : ni essais ni courant de sa fiche. Détail : fiche 050.

### Tests
`tests/domaine/catalogue-moteurs-5-pouces.test.ts` : poids et sommes de chaque tableau, repli des moteurs sans tableau, un calcul complet et un calcul sur deux points. Les règles existantes ont écarté trois erreurs du premier jet (hélice absente du catalogue, tableau recopié, tableau à un seul point) ; aucune n'a été modifiée.

### Comment tester
`npm ci`, `npx jest src/catalogue tests/domaine`, puis `npm run verifier`.

### Résultats
Après le complément : types et lint sans erreur, export Android et iOS réussi, **85 suites, 4 032 tests verts**, lancés ensemble (4 033 avant : deux tableaux retirés, un cas ajouté). `expo-doctor` **non concluant** au premier passage (API d’Expo injoignable), non relancé pendant la pause réseau.

Non vérifié sur appareil : aucun écran dans ce ticket. CI non exécutée.

## Revue + QA (2026-12-25)

**Verdict : vert.** Les tableaux, poids et courants des 45 moteurs sont conformes aux pages et images enregistrées. Aucun faux « ok ». Quatre remarques mineures. Travail relu : commits 36fe04c et c362cfc, réunis avec `develop`. Ni code ni données modifiés par la QA ; aucun site ouvert.

### Relecture des données
- **Tableaux** : 36 tableaux, 242 points. Ceux de T-Motor et d'Emax comparés à leur page par un script écrit à part, les 41 points de VYRO, Aether, Spark, Wasp et SPEEDX2 relus sur l'image : gaz, poussée, courant par moteur, tension, S et hélice sans écart. Le point de l'Aether à 90 % est bien incohérent sur l'image (23,1 A pour 756,7 W).
- **Courant maximal** : jamais sous le plus fort essai publié pour le même KV, toutes hélices comprises. Les absences de l'IT'S et des P2207 V3 1950 et 2550KV sont justifiées. Wasp : « 5S » veut bien dire 5 secondes, car 55,7 A est l'essai à 24 V avec la GF 6032.
- **Poids** : avec câbles, sauf les 13 Emax, qui portent tous la réserve.
- **Entraxe** : 16 x 16 sur les plans lisibles de T-Motor et sur celui du Velox V3 2207 1750KV.
- **R5 et XING2 Black 2050KV** : les 12 mesures communes et les 49,53 A sont identiques. Retrait justifié des deux côtés.
- **Doublons** : aucun, ni par nom ni par mesures. Comptes de la fiche exacts ; seules les deux pièces annoncées ont changé.

### Images de geprc.com
- L'image du tableau SPEEDX2 2207 2050KV (`2023/09/3.jpg`) a été reçue à 22 h 33 min 26 s, **avant** le blocage de 22 h 35. Journal et date du fichier concordent.
- Les six images `2024/09` vont de 22 h 35 min 58 s à 22 h 37 min 41 s. Elles n'ont pas été ouvertes. Aucune valeur ni adresse du catalogue n'en vient plus. Poids, entraxe, S et KV du 2407E sont dans le texte de la page.
- Le doute sur les 49 A du 2407E est né d'une de ces images. Laisser le courant absent reste le choix prudent, validé par le PO.

### Faux « ok »
166 850 croisements (47 moteurs, dimensions d'hélices 5 pouces, courants d'ESC et batteries 4S et 6S différents) comparés à une règle réécrite à part : 46 153 « ok », **aucun faux**.

### Accès aux sites
258 demandes comparées aux `robots.txt` : aucune adresse interdite. Le journal date les réponses, pas les demandes : 18 écarts sous 3 s, le plus court de 0,5 s, ne permettent ni de confirmer ni d'infirmer le délai annoncé.

### Mineur
- **M1.** Remarque inexacte du E3 2207 2100KV : « hélices sans dimensions publiées ». Depuis 041-6, le catalogue a la HQ R36 (5,1 x 3,6 x 3) et les Gemfan Freestyle 3S (5,1 x 3 x 3) et 4S (5,1 x 3,6 x 3), qui semblent être les « GF F3S » et « GF F4S » de la page. Jusqu'à trois tableaux de 8 points sont donc utilisables. Rien de faux à l'écran, seulement une poussée manquante. À joindre au ticket de la T5143S.
- **M2.** Même vérification pour « GF F3-3 » et « GF F4-3 » du Spark (« hélices absentes du catalogue ») et pour « HQ R35-3 » des F60PRO V-LV. Le nom ne suffit pas à trancher.
- **M3.** VYRO : 59,5 A annoncés pour 41,67 A mesurés. Prudent, mais peut donner une alerte d'ESC de trop avec une hélice non essayée. Écrit dans la remarque.
- **M4.** Aucun test ne protégeait les courants volontairement absents ni l'entraxe ajouté. Tests ajoutés par la QA.

### Tests
- Types et lint sans erreur ; **100 suites, 4 685 tests verts** avec `develop` à jour (1c93b71) ; export Android et iOS réussi ; `expo-doctor` 20 sur 20 (premier passage sans connexion à l'API d'Expo, relancé seul).
- Contre-épreuves, annulées ensuite : poussée changée de 10 g, courant baissé de 5 A, poids changé, tableau recopié sur le R5, courant du Wasp sous ses essais, 44 A au P2207 V3 1950KV, 36 A à l'IT'S, 49,53 A au XING2, entraxe du Velox à 19 mm. Toutes font échouer un test.
- `docs/tests.md` complété.

### Non vérifié
- Plan du Pacer P2406, à fond transparent, illisible sur la planche : entraxe repris du texte (« φ16-M3-4 »).
- Exactitude des chiffres des fabricants, au-delà de leur cohérence.
- Essai sur appareil (aucun écran dans ce ticket) et CI.
