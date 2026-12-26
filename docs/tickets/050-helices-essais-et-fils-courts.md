# 050 — Catalogue : hélices citées par nos essais et moteurs à fil court

- Taille : S — Écran : non (un texte de réserve en plus sur la fiche pièce) — US : CAT-1 (D17, D21).
- Dépend de : 041-6, 041-8, 041-9, 041-13, 048, fusionnés.
- Branche : `feature/050-helices-moteurs`
- Statut : **terminé** (2026-12-26), revue + QA verte ; essais de huit GTS V3 retirés au BUG-021. — **Non vérifié sur appareil**

## But
Saisir les essais de poussée laissés de côté faute d'hélice, et ajouter les moteurs dont le poids est publié avec des fils courts, avec une réserve qui le dit au pilote.

Décisions du PO : fiches 041-8 (réponses 1 et 4), 041-9 (réponse 3) et 041-13 (réponse 4).

| Clé | Texte du PO |
|---|---|
| `cat.reserve.poids_fil_court` | Poids publié avec des fils courts. Avec des fils plus longs, chaque moteur pèsera un peu plus. |

## Critères d'acceptation
- [x] T5143S au catalogue, avec dimensions, poids et nombre de pales lus sur une page.
- [x] Essais saisis seulement avec une hélice du catalogue, contrôlés point par point, sans rapport constant avec un autre essai.
- [x] Réserve `poids_fil_court` : moteurs seulement, jamais avec `poids_sans_cable`, texte exact du PO.
- [x] Chaque moteur ajouté : page qui écrit elle-même « fils courts », taille citée, aucun poids avec fils complets trouvé.
- [x] `versionCatalogue` et `reference-v1.json` inchangés.

## Réalisation (2026-12-26)
**Hors ligne** : aucun site contacté. Tout vient des copies de pages et d'images des lots 041-6, 041-8, 041-9 et 041-13.

### Hélice ajoutée (1)
[T-Motor T5143S](https://newbeedrone.com/products/t-motor-t5143s-fpv-propeller) : « Length: 5.1" », « Pitch: 4.3" », « Weight: 4.1g », étiquette « 3 Blades ».

Les autres hélices demandées étaient déjà au catalogue depuis le 041-6 : HQ Racing R36, HQ Racing R35 V2, Gemfan Freestyle 3S et 4S.

### Essais ajoutés (24 tableaux, 143 points, 21 moteurs)
| Hélice de l'essai | Moteurs | Tableaux |
|---|---|---|
| T5143S-3 | F40PRO V (2), Slatts (2), P22.6-7 (2), P2207 V3 (4), Velox V3 2207 (4) et 2306 (3) | 17 |
| HQR 35-3 | F60PRO V-LV (2) | 2 |
| GF F3S, GF F4S, HQ R36 | E3 2207 2100KV | 3 |
| GF F3-3, GF F4-3 | Spark 2306.5 1950KV | 2 |

- **17 et non 16** : le Velox V3 2207 1750KV, plus ancien au catalogue, a son essai T5143S sur la même page. Ajouté aussi.
- **F3S et F4S** : les pages Gemfan Freestyle 3S et 4S écrivent « F3S-3 » et « F4S-3 ». Le Spark écrit « F3-3 » et « F4-3 » : réserve `helice_rapprochee`.
- **HQR 35-3** : la page HQProp nomme la R35 V2 « 5135V2 (R35V2) ». Version non précisée par T-Motor : réserve `helice_rapprochee`.
- **Mêmes dimensions** : la Freestyle 4S, la R36 et la Gemfan 51466 font toutes 5,1 x 3,6 x 3. L'appli retient alors l'essai le plus faible (règle du 002). Les essais F4S et F4-3 sont saisis, mais ne changent donc aucun résultat aujourd'hui.

### Moteurs ajoutés (6)
| Moteur | Poids, texte de la page | Taille, texte de la page | Classes |
|---|---|---|---|
| [Foxeer Datura 2105.5 3650KV](https://www.rotorama.com/product/foxeer-datura-2105-5-3650kv) | « 20g (s krátkými kabely) », avec des câbles courts | « 3-3.5" Cinewhoops, powerful 4" copters or 5" ultralights » | 3, 3,5 et 5 |
| [AOS Supernova 1404 4000KV](https://newbeedrone.com/products/rcinpower-aos-supernova-1404-4000kv) | « 10.2g (with 3cm cable) » | « Recommended Prop Size: 2.5–4" » | 2,5, 3 et 3,5 |
| [XING 1303 5000KV](https://shop.iflight.com/xing-1303-5000kv-fpv-micro-motor-pro1292) | « only 6.5g on short wires » et « Weight(included wire): 6.5g » ; la description de la page dit « only 6g on short wires » | aucune (« 3~4S brushless whoop drone ») | 2, 2,5 et 3, comme le F1303 5000KV (3), le Flash 1303.5 et le SPEEDX2 1303.5 5500KV |
| [GTS V3 1404.6 Plus 3850KV](https://newbeedrone.com/products/rcinpower-gts-v3-1404-6-3850kv-red-black) | « 9g (with 3cm cable) » | « 4S 2.5–3" / 3S 4" » | 2,5 et 3 |
| [AOS Supernova 2207 1980KV](https://www.rotorama.com/product/rcinpower-aos-supernova-2207-1980kv) | « 31g (2cm cable) » | aucune | 5, comme les autres 2207 |
| [Vanover V3 2207 2060KV](https://www.rotorama.com/product/rcinpower-vanover-v3-2207-2060kv) | « 31g (2cm cable) » | aucune | 5, comme les autres 2207 |

Les deux derniers sont ceux déjà prévus par le PO au 041-8. Pour les deux, la fiche RCinPower écrit aussi « 31 (2cm Wire) ».

**Poids avec fils complets** : cherché dans toutes les copies, y compris les listes de boutiques. Aucun trouvé. Le « included wire » du XING 1303 n'en est pas un : c'est le même 6,5 g que « on short wires », donc fils courts compris. 6,5 g et la réserve sont gardés, lecture prudente (PO). Les pages non lues sont listées plus bas.

### Données absentes
| Donnée | Pièces | Raison |
|---|---|---|
| Essais et courant maximal | Supernova 2207 1980KV, Vanover V3 | voir « Essais refusés » |
| Courant maximal, essais | Datura, Supernova 1404, GTS V3 1404.6 | non publiés |
| Essais | XING 1303 | publiés seulement en image, sans copie |
| Plage S | Datura | non publiée |
| Taille du stator | Supernova 1404 | 1404 dans le nom, 1404.5 dans la fiche |

### Essais refusés
- **AOS Supernova 2207 1980KV et Vanover V3 2060KV** : leurs poussées ont un rapport constant (1,020 à 1,022) à 19 points sur 20, pour cinq hélices et deux tensions ; le dernier est à 1,011. Les courants suivent le même rapport. Un des deux au moins est calculé, et rien ne dit lequel. Aucun des deux n'est saisi, ni leur courant maximal (61 et 59,5 A).
- **E3 2207 2100KV, « T5143 »** : sans le « S ». Rien ne prouve que ce soit la même hélice.
- **T5146, T5147, P49436, HQ MCK, AVAN5026** : pas ou dimensions absents des copies.

### Contrôle
- Tableaux en texte (T-Motor, Emax) : extraits par les lecteurs du 041-8. Tension × courant comparé à la puissance publiée : moins de 3 % d'écart, sauf un point à 1 A (arrondi). Spark : 16 points relevés à la main sur l'image, comparés à la puissance imprimée.
- **Rapports constants** : chaque essai ajouté comparé à tous ceux du catalogue, en poussée et en courant. Aucun n'est proportionnel dans les deux.
- **Spark, F3-3** : deux régimes imprimés baissent quand les gaz montent (60 et 100 %). Poussée, courant et puissance restent cohérents : tableau gardé, le régime n'est pas saisi.
- **Avant / après** : 37 018 montages (223 moteurs, 83 hélices, 2 batteries) recalculés. Seuls les 21 moteurs complétés changent.
  - Rapport et temps de vol : « manquante » ou repli remplacés par une valeur approchée ou exacte.
  - ESC et décharge : des « ok » deviennent « non vérifié » avec des hélices plus gourmandes que la T5143S. À l'inverse, des « non vérifié » deviennent « ok » (surtout P22.6-7), car la règle du BUG-007 dispose d'une mesure plus proche. Aucun « ok » ne vient d'une donnée absente.

### Tests existants modifiés
- `catalogue-moteurs-5-pouces.test.ts` : sommes des tableaux ajoutés ; E3 2207 2100KV retiré de la liste sans tableau.
- `catalogue-moteurs-51466.test.ts`, « aucun essai ne répète les mesures » : trois courants égaux **et** la moitié des points. Trois courants arrondis à 0,1 A coïncidaient par hasard sur 9 points (P22.6-7), avec des poussées toutes différentes.
- `catalogue-moteurs-2-3-pouces.test.ts`, « copie à un facteur près » : poussée **et** courant proportionnels. La poussée seule l'était par hasard entre le P2207 V3 1750KV et le C206 V1, sur quatre points. Le cas du F2203.5 3550KV serait toujours refusé (écarts de 1,0000 et 1,0016).

### Points d'attention pour la revue
- **Wasp Major V2 1980KV** (041-8) : essais et courant maximal retirés, voir « Réponses du PO ».
- **Datura en 5 pouces** : annoncé par la page (« 5" ultralights »), mais **en 5 pouces et 4S, le contrôle KV donne un rouge** : 3650KV, au-dessus de 3400. En 3S il n'y a pas de repère, donc « non vérifié ». Le moteur apparaît dans le filtre 5 pouces, jamais avec un « ok » trompeur sur son KV.
- **GTS V3 1404.6** : plage 3S à 4S déduite des montages conseillés, avec `s_max_deduit`.

### Pages à lire (accord du porteur demandé)
| Page | À relever |
|---|---|
| hqprop.com, R35 d'origine | diamètre et pas, pour confirmer le rapprochement |
| hqprop.com, MCK | pas |
| page T-Motor ou boutique de la T5143 sans « S » ; T5146, T5147, P49436 | diamètre, pas, poids |
| pyrodrone.com, Supernova 2207 1980KV, XING 1303 et GTS V3 1404.6 | poids avec fils complets |
| foxeer.com, Datura 2105.5 | poids avec fils, plage S, courant |
| shop.iflight.com, XING 1303, image « TEST REPORT » | essais |

gfprops.com : rien à relire pour ce ticket.

### Questions au PO (répondues le 2026-12-26, voir plus bas)
1. **Wasp Major V2 1980KV** : retirer ses deux tableaux et son courant maximal ? Proposition : oui, comme pour le F2203.5 3550KV, dans un petit correctif.
2. **R35 V2 pour « HQR 35-3 »** : accepter le rapprochement avec réserve ? Proposition : oui, comme la 51466 V2 au 039.
3. **XING 1303 en 2, 2,5 et 3 pouces**, sans taille annoncée. Proposition : garder.
4. **Datura en 5 pouces**, annoncé « ultralights ». Proposition : garder, le contrôle KV prévient.

### Tests
`tests/domaine/catalogue-helices-fil-court-050.test.ts`, plus les cas de la réserve dans `src/catalogue/verification.test.ts`.

### Comment tester
`npm ci`, `npx jest src/catalogue tests/domaine`, puis `npm run verifier`.

### Résultats
**138 suites, 6 146 tests verts** (`--maxWorkers=2`), types, lint sans cache et export Android et iOS réussis. Ensuite, seules deux remarques du catalogue et cette fiche ont été corrigées ; tests du catalogue relancés, verts. `expo-doctor` non lancé.

Non vérifié sur appareil : la réserve s'affiche par le composant existant de la fiche pièce. CI non exécutée.

## Réponses du PO (2026-12-26)
1. **Wasp Major V2 1980KV** : retirer les deux tableaux, le courant maximal et `courant_bref`. Fait. Poids, KV, entraxe et 5S à 6S gardés. Poussée « donnée manquante », ESC et décharge « non vérifié ». Un test refuse le retour de ces valeurs. Note ajoutée à la fiche 041-8.
2. **« HQR 35-3 »** : accepté. « Version non précisée par T-Motor » ajouté à la remarque des deux F60PRO V-LV.
3. **XING 1303** : tailles, 6,5 g et réserve gardés ; remarque et tableau ci-dessus corrigés. En 3 pouces et 4S, son KV est au-dessus du repère : orange.
4. **Datura** : 5 pouces gardé, rouge du contrôle KV en 4S écrit ci-dessus et testé.

**Avant / après** : sur 38 472 montages, seul le Wasp change (168). ESC et décharge passent d'orange à « non vérifié », jamais à « ok ». Exemple avec une 51466 en 6S : rapport de 14,3 à « manquante », temps de vol de 4,1 à 5,3 min par le repli.

## Recherche de tableaux proportionnels (2026-12-26)
Catalogue tel qu'avant le retrait du Wasp : 174 tableaux, 109 moteurs, 2 967 paires d'essais de même marque. **Rien d'autre n'est retiré.**

### Règle de lecture
1. Pour chaque point commun, à gaz égaux : rapport des poussées et rapport des courants. L'**écart** est le plus grand rapport divisé par le plus petit, moins 1.
2. **Repère des vrais essais** : entre deux KV d'un même modèle, avec la même hélice et au moins 4 points, l'écart de poussée est de 12 % en médiane. Une paire sur dix est sous 4 % environ.
3. **Précision** : un nombre imprimé a une incertitude d'un demi-pas. « 16 g » laisse déjà 6 % de doute sur le rapport ; « 1 645 g », 0,06 %. On garde le plus grand des deux : écart mesuré ou doute d'arrondi.
4. **Hasard** : environ (cette valeur ÷ 4 %) à la puissance (nombre de points − 1). C'est une preuve si ce hasard, multiplié par les 2 967 paires, reste sous 1 %, **et** si les courants sont constants aussi, à l'arrondi près. Ordre de grandeur, pas un calcul exact : les points d'un même essai ne sont pas indépendants.
5. Si le doute d'arrondi dépasse 4 %, un rapport constant **ne prouve rien**, dans aucun sens.

| Cas connus, fiches complètes | Points | Écart de poussée | Conclusion |
|---|---|---|---|
| F2203.5 3550KV (D90, 4S) et 2850KV (D76, 4S), T-Motor | 11 | constant à l'arrondi près | preuve, régimes identiques en plus (041-13) |
| Supernova 2207 et Vanover V3, RCinPower | 19 sur 20 | 0,2 % | preuve pour ces 19 points |
| Wasp 1980 et 2100KV | 16 | 0,2 % | preuve |
| Wasp 1980KV, 21 V et 24 V | 10 | 0,4 % | preuve |

### Deux tensions, même moteur et même hélice : 4 paires
| Moteur | Hélice | Tensions | Rapport des tensions | Rapport des poussées | Points | Écart poussée ; courant |
|---|---|---|---|---|---|---|
| **Wasp Major V2 1980KV** (retiré) | 5,1x3,6x3 | 5S et 6S | 1,143 | 1,139 à 1,142 | 2 | **0,3 % ; 0,1 %** |
| F1408-II 3950KV | 3,5x2x3 | 3S et 4S | 1,327 | 1,513 à 1,676 | 11 | 10,8 % ; 4,6 % |
| F1404 2900KV | 3,5x2x3 | 4S et 5S | 1,254 | 1,204 à 1,362 | 11 | 13,1 % ; 10,8 % |
| C224 2750KV | 3,6x3x3 | 4S et 6S | 1,495 | 1,797 à 2,219 | 7 | 23,4 % ; 22,3 % |

Aucun autre cas que le Wasp. Un test refuse maintenant deux tensions dont poussées et courants suivent tous le rapport des tensions, à 1 % près.

### Deux KV du même modèle, même hélice
**Aucune preuve.** Les paires les plus proches, hors RCinPower :

| Moteurs | Hélice | Rapport des poussées | Points | Écart poussée ; courant |
|---|---|---|---|---|
| Velox V3 2207, 1950 et 2050KV | 5,1x4,3x3 | 1,026 à 1,050 | 5 | 2,3 % ; 7,7 % |
| F60PRO V, 1950 et 2020KV | 5,1x3,6x3 | 1,008 à 1,034 | 5 | 2,6 % ; 2,6 % |
| F1408-II, 2800KV en 4S et 3950KV en 3S | 3,5x2x3 | 0,915 à 0,943 | 11 | 3,1 % ; 6,0 % |
| F60PRO V, 1750KV en 6S et 2550KV en 4S | 5,1x3,6x3 | 0,859 à 0,889 | 5 | 3,4 % ; 9,4 % |

Leurs poussées sont précises à 0,1 % près : un calcul se verrait. Ce sont de vrais écarts.

**RCinPower GTS V3 : non concluant.** Même fabricant que le Wasp, la Supernova et la Vanover, et leurs rapports sont constants **à l'arrondi près**. Mais ces petits moteurs poussent de 16 à 125 g, au gramme, sur 2 points par hélice :

| Moteurs | Hélices | Rapport des KV | Rapport des poussées | Points | Écart poussée ; courant | Doute d'arrondi, poussée |
|---|---|---|---|---|---|---|
| 1003, 18000 et 22000KV | 3 | 1,222 | 1,172 à 1,194 | 6 | 1,9 % ; 2,0 % | 5,1 % |
| 0802, 25000 et 27000KV | 3 | 1,080 | 1,077 à 1,107 | 6 | 2,8 % ; 4,4 % | 10,0 % |
| 1002, 14000KV en 2S et 22000KV en 1S | 2 | 1,571 | 0,795 à 0,825 | 4 | 3,8 % ; 1,4 % | 5,8 % |
| 0802, 22000 et 25000KV | 3 | 1,136 | 1,130 à 1,188 | 6 | 5,1 % ; 7,7 % | 11,5 % |
| 0802, 22000 et 27000KV | 3 | 1,227 | 1,217 à 1,313 | 6 | 7,8 % ; 5,2 % | 11,0 % |

Le doute d'arrondi dépasse 4 % partout : la règle ne permet ni de les accuser, ni de les blanchir. Pour trancher, il faudrait les fiches complètes, avec plus d'hélices ; elles ne sont pas dans les copies.

### Entre modèles différents
Aucun cas : sous 1 % d'écart avec au moins 4 points, une seule paire, P2207 V3 1750KV et C206 V1 1960KV (marques différentes, 4 points, 0,3 % en poussée mais 15,5 % en courant) : un hasard.

### Limite
Cette recherche ne voit que les tableaux saisis. Une copie dont l'original n'est pas au catalogue lui échappe, comme le Wasp 2100KV.

**Question au PO** : les sept GTS V3 du tableau (0802, 1002 et 1003). Proposition : les garder, faute de preuve, et lire leurs fiches complètes si le porteur donne accès à rcinpower.com.

### Résultats après les réponses du PO
- Suite complète : 138 suites, 6 150 tests, tout vert. Types et lint : verts.
- `versionCatalogue` et `reference-v1.json` inchangés.
- Nouveaux tests : Wasp sans essai, courant ni réserve ; deux tensions calculées l'une d'après l'autre refusées ; remarque des deux F60PRO V-LV ; Datura en 5 pouces 4S rouge.
- Export et expo-doctor non relancés après ces réponses. **Non vérifié sur appareil.**

## Revue + QA (2026-12-26)
**Verdict : VERT**, sur la réunion de ffa6c5c, du complément 6ee660f et des tests de la QA. Rien de bloquant. Une question reste au PO (I1). Copies seulement, aucun site contacté.

### Essais ajoutés
**143 points sur 143 conformes** : 127 comparés par un lecteur écrit à part (hélice et KV suivis dans les cellules fusionnées, colonnes lues par leur en-tête), 16 relus sur l'image du Spark. Bon KV, bonne hélice, bonne tension, aucun point oublié. Poussée et courant non inversés : tension × courant redonne la puissance imprimée à moins de 4 %, sauf un point à 1 A (arrondi).

### Les deux tests assouplis
| Test | Assouplissement justifié ? | Ce qu'il voyait |
|---|---|---|
| « mesures répétées » | oui : 3 courants égaux sur 9 par hasard, aucune poussée commune | seulement les tableaux recopiés tels quels. La moitié se comptait sur le premier tableau : durci, sur le plus court des deux |
| « à un facteur près » | oui : poussées du P2207 V3 1750KV et du C206 V1 dans un rapport de 1,93, mais courants de 1,67 à 1,93 | F2203.5 3550KV seulement. Wasp, Supernova et Vanover lui échappaient, **avant comme après** : 2 points par tableau, il en fallait 4 |

Le second est remplacé par `tests/domaine/essais-calcules.test.ts`. Il tient compte de l'arrondi, réunit les tableaux courts d'un moteur et compare aussi deux tensions. **Il reconnaît les quatre cas** : F2203.5 3550KV, Wasp Major 5S et 6S, Wasp 1980 et 2100KV, Supernova et Vanover.

### Recherche dans tout le catalogue
Faite avant de lire celle du développeur : 174 tableaux, 15 051 paires de tableaux, 764 paires de moteurs avec même hélice et même S, 307 à S différents, 6 paires d'essais de même moteur et même hélice. Critère : un seul rapport possible pour tous les points, en poussée **et** en courant, arrondi compris, à 0,3 % près.

| Paire | Points | Rapport de poussée | Rapport de courant | Rapport des KV ou tensions |
|---|---|---|---|---|
| Wasp Major V2 1980KV, 5S et 6S (retiré depuis) | 2 | 1,138 à 1,144 | 1,137 à 1,149 | 1,143 |
| GTS V3 1003, 18000 et 22000KV | 6 | 1,169 à 1,189 | 1,225 à 1,246 | 1,222 |
| GTS V3 0802, 22000 et 25000KV | 6 | 1,126 à 1,161 | 1,168 à 1,184 | 1,136 |
| GTS V3 0802, 22000 et 27000KV | 6 | 1,241 à 1,270 | 1,282 à 1,310 | 1,227 |
| GTS V3 0802, 25000 et 27000KV | 6 | 1,079 à 1,118 | 1,093 à 1,127 | 1,080 |
| GTS V3 1002, 14000KV en 2S et 22000KV en 1S | 4 | 0,803 à 0,821 | 1,550 à 1,593 | 1,571 |

Aucune autre. **Même liste que celle du développeur.**

**I1. GTS V3 (important, au PO).** D'accord : ce n'est pas une preuve. Mais « non concluant » est un peu doux :
- le doute de 5 à 11 % est celui du plus petit nombre. À plein gaz, sur le 1003, il est de 1 % environ, et les trois hélices s'accordent ;
- quatre des cinq paires de GTS comparables à S égal sont constantes en poussée et en courant. Les deux seules paires témoins de même format (GTS 1002 19000 et 22000KV, T-Motor M0802 V2 et M0803) ne le sont pas. L'échantillon est petit ;
- c'est le fabricant du Wasp, de la Supernova et de la Vanover.

À garder en attendant la lecture des fiches, comme proposé. Les quatre paires à S égal sont écrites dans une liste d'attente du nouveau test, à vider après la réponse du PO.

### Passages à « ok »
Les 21 moteurs, toutes les hélices, 3S à 6S, tous les courants d'ESC du catalogue et 6 batteries par S, avant et après. La règle du BUG-007 est réécrite à part.
- **1 136 nouveaux « ok » pour l'ESC, 411 pour la décharge : 0 injustifié.** 76 viennent d'un essai avec cette hélice et ce S ; les autres de la fiche, confirmée par la nouvelle mesure la plus forte.
- 762 « ok » deviennent « non vérifié », prudents.

### Moteurs à fils courts
- Les six pages écrivent bien « fils courts » ; poids, KV, entraxe et S conformes. Aucun poids avec fils complets sur leurs pages, ni sur les listes de boutiques copiées.
- Texte de la réserve exact, testé. Affiché dans la fiche du moteur : le test de rendu passe sur chaque pièce du catalogue. Le poids total compte quatre fois le poids publié ; comme pour les autres réserves de poids, il ne la répète pas.

### Complément 6ee660f
- Wasp : tableaux, courant maximal et `courant_bref` retirés, le reste gardé. Trois autres moteurs changent, seulement leur remarque, avec les textes du PO.
- `versionCatalogue` et `reference-v1.json` inchangés.

### Contre-épreuves
Trois sur trois en échec comme attendu, puis annulées : essais du F2203.5 3550KV remis ; Supernova et Vanover remis avec la 51466 seule ; tableau recopié sous un autre moteur.

### Mineur
- **m1.** Le test « deux tensions » du 050 fait double emploi avec le nouveau. Sans danger, laissé.

### Tests
139 suites, 6 156 tests verts ; types, lint, export Android et iPhone sans erreur. `expo-doctor` non relancé, dépendances inchangées.

### Non vérifié
Essai sur appareil ; pages en ligne ; CI. Un essai dont l'original n'est pas au catalogue reste invisible pour les tests.

## Suite donnée aux GTS V3 (2026-12-26)
Le PO n'a pas suivi la proposition de les garder : le doute suffit, car ces essais donnaient des « ok ». Essais et courant maximal retirés pour huit moteurs : les sept, et le 1002 19000KV, qui suit les autres à plein gaz. Les fiches complètes étaient déjà dans les copies, en images. Liste d'attente du test vidée. Détail : fiche BUG-021.
