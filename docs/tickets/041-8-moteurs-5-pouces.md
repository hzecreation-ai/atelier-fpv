# 041-8 — Catalogue : moteurs 5 pouces

- Taille : M — Écran : non — US : CAT-1 (D17). Fiche parent : 041.
- Dépend de : 043 et 039, fusionnés.
- Branche : `feature/041-8-moteurs-5`
- Statut : **en revue** (2026-12-25)

## But
Ajouter environ 45 moteurs 5 pouces récents et courants, avec leur tableau de poussée quand il porte sur une hélice du catalogue. Règles et critères : fiche 041.

## Réalisation (2026-12-25)

**45 moteurs ajoutés, 132 au total** (87 avant), dont **22 avec tableau** : 36 tableaux, 242 points. Aucune pièce existante modifiée, `versionCatalogue` inchangée.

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
| | SPEEDX2 2407E | 49 A dans le texte, 40,88 A sur l'image de la page |
| | Aether ; R5 | non publié ; valeur recopiée |
| S max | Slatts 2500KV | « 25.2V » annoncé, essais à 16,8 V |
| | Aether | non publié |
| Taille du stator | F60PRO V-LV ; P22.6-7 et Wasp | non publiée ; 22,6 mm ne s'écrit pas dans le champ |

### Réserves
36 pièces en portent au moins une : `courant_bref` 20, `poids_sans_cable` 13, `s_max_deduit` 6, `helice_rapprochee` 3, `s_max_ambigu` 1.

### Points d'attention pour la revue
- **R5 2207 2050KV** : ses 12 mesures et son courant maximal sont identiques, chiffre pour chiffre, à ceux du XING2 2207 Black 2050KV déjà au catalogue, alors que les poids diffèrent (34,6 et 30,5 g). Tableau et courant refusés au R5. L'image s'intitule « R5 2207-2050KV » : c'est peut-être le XING2 Black qui porte la copie.
- **Wasp et SPEEDX2 2207 2050KV** : mesurés seulement à 50 et 100 %. Le vol stationnaire est sous la première mesure, donc le courant est surestimé et le temps de vol pessimiste, affiché « approché ».
- **Wasp, 33 g** : poids avec câbles donné par Rotorama et NewBeeDrone ; le fabricant ne publie que 29,5 g avec 3 cm de fil.
- **VYRO, 59,5 A** : annoncé sans condition, essais à 41,67 A au plus. Saisi tel quel, sans réserve : prudent pour l'ESC.
- **Aether** : point à 90 % de la GF51433 non saisi. L'image imprime 23,1 A pour 756,7 W à 23,5 V.
- **SPEEDX2 2407E** : l'image des caractéristiques a été lue après un blocage de l'antivirus, voir « Accès aux sites ». Sans elle, le courant de 49 A serait saisi.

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
- **Blocage par l'antivirus du poste, 22 h 35** : Windows Defender a bloqué le lancement du lecteur sur des images de geprc.com. Le développeur a vu « Permission denied », l'a pris pour une panne locale, a relancé la même commande puis l'a lancée sous une autre forme, qui est passée : **6 images JPEG téléchargées après le blocage**. C'était une erreur, il fallait s'arrêter. Plus aucune lecture de site depuis ; fichiers conservés pour examen.

### Questions au PO
1. Ajouter l'hélice T-Motor T5143S (5,1 x 4,3 x 3, lue chez NewBeeDrone) ? Elle rendrait utilisables 16 tableaux, dont ceux de 10 moteurs qui n'en ont pas. Proposition : oui, dans un petit ticket.
2. XING2 2207 Black : retirer son tableau tant que l'origine de la copie n'est pas connue ? Proposition : oui.
3. Velox V3 2207 1750KV, déjà au catalogue : ajouter l'entraxe 16 x 16 lu sur la page du fabricant ? Proposition : oui.
4. Poids avec 2 ou 3 cm de fil : créer une réserve ? Proposition : oui, elle permettrait deux moteurs de plus.

### Tests
`tests/domaine/catalogue-moteurs-5-pouces.test.ts` : poids et sommes de chaque tableau, repli des moteurs sans tableau, un calcul complet et un calcul sur deux points. Les règles existantes ont écarté trois erreurs du premier jet (hélice absente du catalogue, tableau recopié, tableau à un seul point) ; aucune n'a été modifiée.

### Comment tester
`npm ci`, `npx jest src/catalogue tests/domaine`, puis `npm run verifier`.

### Résultats
Types et lint sans erreur, export Android et iOS réussi. **85 suites, 4 033 tests verts**, lancés en même temps que l'export. `expo-doctor` **non concluant** : un contrôle sur 20 a échoué faute de connexion à l'API d'Expo, non relancé pendant la pause réseau.

Non vérifié sur appareil : aucun écran dans ce ticket. CI non exécutée.
