# 043 — Réserves du catalogue

- Taille : S — Écran : non — US : CAT-1
- Dépend de : 005, puis 007 et 008 **fusionnés** (mêmes fichiers). **À passer avant 013 et avant les lots du 041.**
- Statut : **terminé** (2026-12-25), revue + QA verte

## But
Préparer les réserves que la fiche d'une pièce montrera au pilote (013) : un texte court et fixe quand un chiffre est moins sûr, à la place de nos notes d'équipe.

Références : ADR 0005 (forme et contrôles) ; `docs/design/maquettes-013-015.md` §8 (règle et **textes exacts**).

## Dans ce ticket
1. `source.reserves` dans `schema.ts` : liste facultative de codes, jamais vide ni en double, liste de codes fermée.
2. `verification.ts` : un code doit convenir à la pièce (catégorie, valeur présente ou absente), et deux codes contraires sont refusés.
3. Textes `cat.reserve.*` dans `fr.json`, mot pour mot.
4. Codes posés sur les pièces, d'après leur `source.remarque`. La remarque reste.
5. `docs/catalogue.md` : comment et quand poser une réserve.
6. Remarques à préciser après la revue du 007, et classe du TAKER F405 20A (ci-dessous).

## Suites de la revue du 007 (PO, 2026-12-25)

### Poids annoncé à ± 20 g [P]
Code `poids_a_20g` sur **15 batteries Tattu** : les 14 dont la remarque dit « ± 20 g », et la R-Line V6 6S 1300, dont la remarque est à ajouter. Le poids utilisé par le calcul ne change pas.
- Pourquoi le montrer : la 4S 650 annoncée à 82 g peut peser de 62 à 102 g, soit 9 % du premier build de la revue.
- **Seuil** : une marge annoncée est montrée si elle atteint 10 g pour le quad entier (× 4 pour un moteur ou une hélice). Les ± 5 g d'une batterie ou d'un châssis et les ± 1 g d'une carte restent dans la remarque. Autre marge au-dessus du seuil : demander un texte au PO.

### Remarques à préciser
| Pièce | À écrire dans `source.remarque` | Code |
|---|---|---|
| SPEEDX2 2105.5 2450 et 2650KV | 31,7 et 34,9 A relevés à 16 V avec une hélice de 6 pouces, d'après le tableau en image ; la page écrit « (5S) » | `courant_autre_essai` |
| E3 1404 4800 et 6000KV | maximum annoncé à 4S pour de petites hélices (BUG-008) | `courant_autre_essai` |
| 5 moteurs GEPRC, « Essais non publiés en texte » | les tableaux existent en image ; saisie prévue au 041 pour trois d'entre eux | – |
| Emax E3 à tableau | si une remarque dit la puissance non publiée : la corriger, elle l'est | – |
| C155 | la fiche publie aussi 18,63 A avec la T3.5x2.5x3 ; le champ reste absent | – |
| C206 2750KV | le texte de la page (22 g avec câbles, environ 21,5 A, 2500KV) contredit l'image retenue (23,5 g, 34,74 A) | – |
| C206 V1 2100KV | ± 5 g sur l'image, ± 0,5 g dans le texte. Contradictoire : pas de code | – |
| Borg Micro | la page publie « Input voltage: 5V DC » pour la caméra | `alimentation` |
| AOS 3.5 V5.1, CT35, DoMain3.6 | poids à ± 5 g | – |
| Manta 3.6 | pesé avec ses pièces en TPU | `poids_avec_tpu` |
| Bee35 | pile de 30,5 mm « Not recommended » | `pile_30_deconseillee` |
| ESC SpeedyBee 35A mini | « Discontinued » | – |

### TAKER F405 AIO 20A ELRS : pas la classe `3.5po`
GEPRC la destine aux 1,6 à 2,2 pouces : `["3.5po"]` devient `["75mm"]` (1,6 pouce = 40 mm, l'hélice d'un whoop de 75 mm). La taille 2 pouces s'ajoutera au 041-12. Un pilote peut toujours la choisir pour un 3,5 pouces : le filtre ne bloque rien.

## Critères d'acceptation
- [x] Les 15 batteries à ± 20 g ont `poids_a_20g`, aucune autre pièce ; ce code est refusé hors batterie, `courant_autre_essai` hors moteur ou sans `courant_max_a`, `pile_30_deconseillee` hors châssis.
- [x] Chaque ligne du tableau « Remarques à préciser » est appliquée, d'après la revue du 007.
- [x] Le TAKER F405 AIO 20A sort au filtre whoop 75 mm, plus au filtre 3,5 pouces.
- [x] Chaque code de réserve a son texte, et chaque texte son code ; un code inconnu dans les données fait échouer le test du catalogue.
- [x] Les remarques existantes sont toutes passées en revue, 007 et 008 compris ; celles qui sont utiles au pilote mais sans code sont listées ici pour le PO. Aucune valeur technique ne change.
- [x] `docs/catalogue.md` explique les réserves aux tickets de données.
- [x] Liste vide, code en double, `poids_avec_antenne` avec `poids_sans_antenne`, `s_max_deduit` sans `s_max`, `s_max_ambigu` avec `s_max` : refusés, un test pour chacun.
- [x] XING2 2306 1755KV : `s_max_deduit`.
- [x] `npm run verifier` passe.

## Points d'attention
- Une remarque sans code correspondant : la signaler au PO, ne pas inventer de texte.
- `versionCatalogue` change une fois, dans les neuf fichiers.
- Le 039, s'il passe après, pose lui-même son code `helice_rapprochee`.

## Hors périmètre
Affichage dans la fiche (013), ajout ou correction de pièces (039, 041).

## Réalisation (2026-12-25)
- **147 pièces** portent au moins un code ; les 23 codes servent tous. 19 remarques précisées. Version `2026.12.5` dans les neuf fichiers.
- Contrôlé par script : hors `remarque` et `reserves`, aucune valeur ni aucun ordre ne change.
- Textes de `fr.json` extraits du tableau §8, donc identiques.
- TAKER F405 20A : classe déjà en `75mm`, un test la garde.
- Fichiers : `src/catalogue/schema.ts`, `verification.ts` et leurs tests, `chargeur.test.ts`, `donnees/*.json`, `src/i18n/fr.json`, `docs/catalogue.md`.

### Choix à vérifier en revue
- **« ESC SpeedyBee 35A mini »** désigne deux pièces : BLS 35A Mini V2 et BLHeli_S 35A Mini. Les deux pages disent « Discontinued » (relues) ; les deux remarques sont complétées.
- **Emax E3** : aucune remarque ne disait la puissance non publiée ; rien à corriger dans les données.
- `s_contradictoire` (4) : XING-E Pro 2207 2450 et 2750KV (page « 2-6S », essai à 16 V), C227 1960KV, C224 2300KV.
- `helice_rapprochee` posé aussi quand la marque manque dans le tableau (C206 V1, C155, C224 2300 et 3500KV) ou le nombre de pales (C224 2750KV). Pas posé pour « 5.1x3.1x3 » et « 5*5 » : dimensions reprises telles quelles, exclues par le §8.
- `poids_approche` posé sur trois pièces lues en boutique (Dogcom 330, X12, SP8), alors que le texte dit « d'après le fabricant ».
- `pas_contradictoire` demande un pas saisi : « une autre source annonce une valeur différente » n'a pas de sens sans première valeur.

### Pour le PO : remarques utiles au pilote, sans code
Aucun texte inventé. Par ordre d'intérêt.

| Remarque | Pièces |
|---|---|
| Courant de l'ESC intégré non indiqué : publié sans dire s'il est continu, ou contradictoire | X12, Hummingbird RaceSpec V2, BeeBrain BLV5, F4 AIO FrSky, SP8 ; BeeBrain HD G4 (15 et 20 A) |
| Taux de décharge non indiqué : 150C annoncé comme un maximum | GEPRC Storm2 4S et 6S 850 |
| Courant maximal non indiqué : sources contradictoires, ou ligne commune à deux KV seulement | M0802 V2, C155 ; C224 2300 et 3500KV |
| Poids sans une pièce à prévoir | Bee35 (nacelle 28 g, dissipateur 15 g), Cockroach V3 PP et PC et Cockroach75 Extreme-Durable (plaque carbone), Matrix 1S 4IN1 (connecteur de batterie), AIO5 (connecteurs moteur), SP8 (connecteurs), Master3X (sans tête : 87 g), BeeEye (support), O4 Air Unit (support d'objectif), Whoop Lite (blindage) |
| Poids avec câble ou connecteur | RunCam Nano 7 et Atom-W, HDZero Eco et Whoop V2, BLEEDeye, MiniWING, trois VCI, 0702 II, M0703, M0802 V2, M1002 |
| Poids avec protections d'hélices et pièces imprimées (matière non précisée) | CL35, CL35 Performance |
| Poids de l'ensemble ou du module seul | Raptor Mini (FC et ESC), Avatar 1S Lite (caméra comprise), Avatar GT 2W (sans caméra), O4, O4 Pro et O4 Wide (caméra comprise) |
| Alimentée par le VTX Walksnail : `alimentation` renverrait à une page qui ne publie aucune tension | Avatar HD V2, HD Pro, Nano V3 |
| Montage particulier | Meteor65 Pro (carte en croix, HQProp de 35 mm refusées), Cine35 V5 (caméra de 14 mm avec support imprimé) |
| Entraxe non indiqué : publié de façon contradictoire ou douteuse | CL35 (25,5 et 26,5 mm), CrazyG473, Whoop Lite, HDZero Eco, O4 Air Unit |
| Pas non indiqué : 0,8 ou 0,9 selon la source | Gemfan 1609-4 |
| Pièce arrêtée par le fabricant (« Discontinued ») | AIO SpeedyBee F405 40A, V2 35A et 40A, F745 35A ; les deux ESC 35A Mini |
| Hélice annoncée pour des quads de 80 à 85 mm | Gemfan 45mm-3 |

Les autres remarques relèvent de la saisie ou d'un écart sous le seuil de 10 g : rien à montrer.

### Résultats
`npx jest src/catalogue` : 183 tests verts. `npm run verifier` : types et lint sans erreur, **57 suites, 2 256 tests verts** (6 ignorés, déjà présents), `expo-doctor` 20/20. Export Android et iOS réussi, dossier supprimé.

Non vérifié sur appareil : aucun écran dans ce ticket. CI non exécutée.

## Réponses du PO (2026-12-25) [P]

### 1. Six codes de plus, à poser avant la QA
Retenu : ce qui change un achat ou évite un faux « ok ». Textes exacts : maquettes §8.

| Code | Pièces | Pourquoi |
|---|---|---|
| `courant_esc_ambigu` | X12, Hummingbird RaceSpec V2, BeeBrain BLV5, BeeBrain HD G4, F4 AIO FrSky/Futaba, SP8 (6) | le pilote trouverait un chiffre sur la page et le saisirait comme continu : faux « ok » de l'ESC |
| `decharge_max` | GEPRC Storm2.0 4S et 6S 850 (2) | même piège : 150C saisi comme continu |
| `vtx_walksnail` | Avatar HD V2, HD Pro, HD Nano V3 (3) | inutilisable avec un autre système vidéo |
| `montage_croix` | Meteor65 Pro (1) | carte à acheter en conséquence ; le contrôle 1 dit « ok » pour une HQProp de 35 mm qui ne passe pas |
| `piece_arretee` | AIO SpeedyBee F405 40A, F405 V2 35A et 40A, F745 35A ; ESC BLS 35A Mini V2 et BLHeli_S 35A Mini (6) | change un achat. Remplace le « – » du tableau plus haut pour les deux ESC |
| `poids_sans_nacelle` | Bee35 (1) | 43 g en tout, au-dessus du seuil de 10 g |

Contrôles : `courant_esc_ambigu` demande une carte `fc` avec `esc` intégré et sans `courant_continu_a` ; `decharge_max`, une batterie sans `c` ; `vtx_walksnail`, une caméra ; `montage_croix` et `poids_sans_nacelle`, un châssis. `piece_arretee` : toute catégorie.

**Écartés, la remarque suffit :**
- courant maximal d'un moteur, entraxe ou pas absents : « Donnée manquante » le dit déjà ;
- autres poids sans une pièce, avec câble ou avec connecteur : sous 10 g, donc sous le seuil ;
- CL35 et CL35 Performance, poids avec protections : c'est le châssis tel qu'il est vendu ;
- poids d'un ensemble : `roles_integres` le montre déjà ; Avatar GT 2W : la caméra se choisit à part ;
- Cine35 V5 : le contrôle 7 signale déjà l'adaptateur ;
- Gemfan 45mm-3 : le contrôle 1 compare déjà la taille.

### 2. `poids_approche`
Texte corrigé, sans variante : « Poids approximatif, d'après la page source. » Il vaut pour un fabricant et pour une boutique. Quatre pièces de boutique sont concernées, pas trois : le Master 5 V2 aussi.

### 3. Les deux ESC SpeedyBee 35A mini
Même courant, même S, même entraxe, 7,2 et 7 g : seule la pile d'origine les distingue pour le pilote. L'ajouter au **nom** ; les identifiants ne changent pas :
- « BLS 35A Mini V2 4-en-1 (pile F405 Mini) » ;
- « BLHeli_S 35A Mini 4-en-1 (pile F7 Mini) ».

### 4. Pièce introuvable, ligne écartée à l'import
- **Pièce introuvable** : la ligne est gardée, avec une pièce vide. Écrit dans le 042, qui construit le build résolu, et dans le 015, qui l'affiche.
- **ESC écarté à l'import** : rien de plus dans le build au MVP. La ligne ESC affiche « Intégré à « … » », et les contrôles lisent bien cet ESC-là : l'écran et le contrôle disent la même chose. Garder une trace durable demanderait une migration, pour un fichier abîmé ou modifié à la main. C'est donc l'import qui doit être clair : texte et consigne ajoutés au 031 dans `docs/decoupage.md`.

### À vérifier avant la QA
- [x] Les six codes sont sur les pièces citées, et sur aucune autre.
- [x] Un test de refus pour chaque contrôle ci-dessus.
- [x] Les deux noms d'ESC sont changés, pas leurs identifiants.
- [x] Le nombre de pièces avec une réserve est recompté (147 avant ; 159 attendues).

**Idée pour après le MVP** : aucun contrôle ne vérifie que la caméra et le VTX numériques sont du même système (DJI, Walksnail, HDZero).

## Seconde passe, après les réponses du PO (2026-12-25)
- Six codes ajoutés avec leurs textes, leurs contrôles et leurs tests de refus : 29 codes, tous utilisés. `poids_approche` a son nouveau texte. Textes de `fr.json` extraits du §8. `piece_arretee` vaut pour toute catégorie : pas de cas refusé.
- **159 pièces avec réserve, comme attendu.** 19 poses : 12 pièces n'avaient aucun code, 7 en avaient déjà un (F405 40A, X12, Hummingbird, BeeBrain HD G4, SP8, Avatar Nano V3, Bee35).
- Les deux ESC 35A Mini ont leur nouveau nom, identifiants inchangés.
- Comparé à `develop` par script : hors remarques, réserves, ces deux noms et `versionCatalogue` (`2026.12.5`), rien ne change, ni valeur ni ordre.
- Types et lint sans erreur, **61 suites, 2 865 tests verts**, `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.

À noter : les cartes de vol F405 Mini et F7 Mini viennent des mêmes pages « Discontinued » que ces deux ESC. Le PO ne les citait pas ; il a ensuite répondu oui pour `piece_arretee` (réponses après la QA, en fin de fiche).

Non vérifié sur appareil : aucun écran dans ce ticket. CI non exécutée.

## Revue + QA (2026-12-25)

**Verdict : rouge, passé au vert à la contre-vérification (en fin de fiche).** Le code, les textes et les valeurs sont bons, et aucune réserve posée n'a été trouvée fausse. Mais il en manque : la pose est partie des remarques, et une pièce sans remarque n'a donc pas été relue. Corrections de données seulement.

### Bloquant
Aucun.

### Important : réserves oubliées, lues sur la page source
1. **`piece_arretee`, 9 pièces.** Leur page SpeedyBee affiche « Availability: Discontinued », comme les six déjà marquées. Sans le code, le pilote les croit encore vendues.
   - ESC : `esc-speedybee-bls-55a-30x30`, `esc-speedybee-bls-60a-30x30-4-en-1`, `esc-speedybee-bls-50a-30x30-4-en-1`, `esc-speedybee-f7-v3-bl32-50a-4-en-1`, `esc-speedybee-ox32-55a-4-en-1`.
   - Cartes de vol : `fc-speedybee-f405-v3-30x30`, `fc-speedybee-f405-v4-30x30`, `fc-speedybee-f405-v5`, `fc-speedybee-f7-v3`.
   - F405 Mini et F7 Mini : question déjà posée au PO, non comptées.
2. **`s_contradictoire` : `moteur-axisflying-c224-3500kv`.** Le texte dit « 3500 KV is for 4S », l'image « 4-6S » pour les 2300 et 3500KV. C'est le cas du 2300KV, qui a le code. Un pilote qui suit l'image monterait du 6S.
3. **Marge de ± 10 g, 3 châssis** : `chassis-iflight-nazgul-evoque-f5-v3` (256 g), `chassis-geprc-mk5-o4-pro-dc` (197 g), `chassis-geprc-mk5-o4-pro-wide-x` (165,1 g). Le seuil de 10 g est atteint et rien ne le dit, pas même la remarque. Aucun code n'existe : **texte à demander au PO**.
4. **Conditions du poids, 3 pièces** : `vtx-speedybee-tx-ultra` (« 7g (without antenna) ») → `poids_sans_antenne` ; `camera-foxeer-micro-razer` (« 4.5g(Exclude cable) ») → `poids_sans_cable` ; `recepteur-geprc-elrs-nano` (« 0.6g(receiver only) ») → `poids_recepteur_seul`.

Ajouter aussi la remarque de chaque pièce, et recompter les pièces avec réserve.

### Mineur
- `poids_approche` : « Approx. » est écrit pour `vtx-dji-o4-air-unit` (8,2 g) et `helice-gemfan-1610-2` (0,241 g).
- Pour le PO :
  - GEPRC MATEN 3W Pro V2 et 5W Pro : poids « VTX only ». `poids_sans_antenne` convient-il ?
  - Gemfan 1811-3 : pas publié 1,8, alors que le nom dit 1,1. `pas_contradictoire` parle d'« une autre source », ce qui n'est pas le cas.
  - Foxeer Reaper AIO V4 : carte 2-4S, partie ESC 2-6S. 4S est saisi, le choix prudent.
- `npx jest src/catalogue` ne peut pas voir une réserve oubliée sur une pièce sans remarque. Pour les lots du 041, faire partir la relecture de la page, pas de la remarque, et l'écrire dans `docs/catalogue.md`.

### Vérifié
| Point | Résultat |
|---|---|
| Schéma et contrôles | code inconnu, liste vide, doublon, code qui ne convient pas, codes contraires : refusés, un test chacun |
| Textes | 29 codes, 29 textes, identiques au §8 par script ; test ajouté |
| Valeurs | comparées à `develop` par script : seuls changent `remarque`, `reserves`, `versionCatalogue` et les deux noms d'ESC ; ordre conservé |
| Comptes | 159 pièces, 29 codes utilisés, 15 `poids_a_20g` ; les six derniers codes sur les pièces citées par le PO |
| Remarques | les 291 pièces avec une remarque ou une réserve relues, dont les cas de jugement `s_contradictoire` et `helice_rapprochee` |
| Pages sources | 289 pages de fabricants ou de boutiques parcourues par script (marge, poids avec ou sans, arrêt, durée du courant), passages suspects relus |
| Notes d'équipe | aucun code de `src` ni de `app` ne lit `source.remarque` ; la fiche de la pièce (013) a déjà ce critère |

`helice_rapprochee` : pose cohérente. Les hélices RCinPower « GFxxxxR » l'ont, « 5.1x3.1x3 » et « 5*5 » non, comme le veut le §8.

### Tests
Types et lint sans erreur, **62 suites, 2 866 tests verts**, `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé. Test ajouté : `tests/i18n/textes-reserves.test.ts`.

**Contre-épreuves**, toutes annulées ensuite : contrôle des doublons retiré, liste vide acceptée, codes contraires ignorés, clé de texte renommée, `poids_a_20g` retiré d'une Tattu, code impossible sur un châssis, accent retiré d'un texte. Un test échoue à chaque fois.

### Non vérifié
- Pages qui refusent la lecture automatique ou dont le `robots.txt` n'est pas lisible (Pyrodrone, weBLEEDfpv, NewBeeDrone, Sub250, HDZero, CNHL, Lumenier, Rotor Riot, Diatone) : des réserves peuvent y manquer aussi. Leurs pièces ne sont jugées que sur la remarque.
- Texte écrit dans une image : relu seulement pour le C224.
- Appareil : aucun écran dans ce ticket. CI non exécutée.

## Réponses du PO après la QA (2026-12-25) [P]
Décidé d'après ce que la QA a lu ; aucune page rouverte. Aucune valeur technique ne change.

### 1. Poses à faire
Chaque pièce reçoit aussi sa remarque.

| Code | Pièces | Remarque à écrire ou à ajouter |
|---|---|---|
| `poids_a_10g` (**nouveau**, châssis seulement) | Evoque F5 V3, MK5 O4 Pro DC, MK5 O4 Pro Wide X | Poids annoncé à ± 10 g. |
| `piece_arretee` | les 9 pièces SpeedyBee de la QA, plus `fc-speedybee-f405-mini` et `fc-speedybee-f7-mini` | page d'une pièce seule : Annoncée « Discontinued » sur la page. Page d'une pile (F405 V4, BLS 55A, F405 V5, OX32 55A, F405 Mini, F7 Mini) : Pile annoncée « Discontinued » sur la page. |
| `s_contradictoire` | C224 3500KV | L'image annonce « 4-6S » pour les 2300 et 3500KV. |
| `poids_sans_antenne` | SpeedyBee TX Ultra | Poids sans antenne. |
| `poids_sans_antenne` | GEPRC MATEN 3W PRO V2 et 5W PRO | Poids « VTX only ». |
| `poids_sans_cable` | Foxeer Micro Razer | Poids sans câble. |
| `poids_recepteur_seul` | GEPRC ELRS Nano | Poids du récepteur seul. |
| `poids_approche` | DJI O4 Air Unit, Gemfan 1610-2 | Poids « Approx. » sur la page. |
| `pas_contradictoire` | Gemfan 1811-3 | déjà écrite |

### 2. Textes (maquettes §8)
- **`poids_a_10g`** : « Poids annoncé à ± 10 g par le fabricant. Pèse ton châssis si tu peux. »
- **`pas_contradictoire`**, texte changé pour valoir aussi quand le nom contredit la page : « Pas de l'hélice à vérifier : une autre valeur est aussi annoncée. »

### 3. Les trois questions
- **MATEN « VTX only »** : `poids_sans_antenne` convient. Le VTX seul est pesé sans antenne, et c'est ce que le pilote doit ajouter.
- **Gemfan 1811-3** : le pas publié, 1,8, est gardé, avec `pas_contradictoire`.
- **Reaper AIO V4** : **pas de code**. La carte entière est limitée par sa partie la plus faible, 4S ; le titre le dit aussi. `s_contradictoire` ferait croire que le 6S est possible.

### 4. Totaux attendus
**177 pièces avec réserve** (159 + 18) et **30 codes**. 23 poses : 18 pièces n'avaient aucun code, 5 en avaient déjà un (F7 V3 BL32 50A, C224 3500KV, O4 Air Unit, les deux MATEN).

| Code | Avant | Attendu |
|---|---|---|
| `piece_arretee` | 6 | 17 |
| `poids_sans_antenne` | 17 | 20 |
| `poids_sans_cable` | 17 | 18 |
| `poids_approche` | 16 | 18 |
| `poids_recepteur_seul` | 9 | 10 |
| `s_contradictoire` | 4 | 5 |
| `poids_a_10g` | 0 | 3 |
| `pas_contradictoire` | 1 | 2 |

Les autres codes ne bougent pas. Par fichier : moteur 47, batterie 30, vtx 21, fc 20, camera 19, recepteur 17, chassis 12, esc 8, helice 3.

### 5. À vérifier avant de repasser en QA
- [x] Poses, remarques et totaux ci-dessus.
- [x] `poids_a_10g` refusé hors châssis, avec son test ; ajouté à `docs/catalogue.md`, ainsi qu'au paragraphe « Marge de poids ».
- [x] `docs/catalogue.md` dit de chercher les réserves **sur la page source**, même sans remarque.

Remplaçantes des pièces SpeedyBee : priorité retirée ensuite, voir la réponse sur « Discontinued » en fin de fiche.

## Troisième passe, après la QA (2026-12-25)

### « Discontinued » vise bien le produit
`robots.txt` de SpeedyBee relu : fiches autorisées, délai de 10 s respecté, aucune page refusée.
- Les 12 pages des 17 pièces portent le mot **une seule fois**, dans la fiche du produit, sous sa référence : « Availability: Discontinued ». Rien dans le menu, le pied de page ni les produits liés.
- Cinq autres produits SpeedyBee (châssis Bee35 et Master3X, TX Ultra, moteurs 1507 et 2006) n'ont pas cette ligne. L'accueil et les listes de cartes, de piles et d'ESC n'ont pas le mot non plus.
- **À savoir** : les 15 pages de cartes de vol, d'ESC et de piles ouvertes l'ont toutes, même la récente F405 V5. Aucune carte SpeedyBee sans ce mot n'a donc servi de comparaison, et la page ne dit pas pourquoi. Le texte affiché reste exact : « Annoncée comme arrêtée par le fabricant ».

### Fait
- 23 poses et leurs remarques, d'après le tableau du PO (la 1811-3 avait déjà la sienne). **177 pièces, 30 codes** ; totaux par code et par fichier identiques à ceux attendus.
- `poids_a_10g` : texte, contrôle (châssis seulement) et test de refus. Nouveau texte de `pas_contradictoire`.
- `docs/catalogue.md` : chercher les réserves sur la page source, même sans remarque ; paragraphe « Marge de poids » complété.
- Comparé à `develop` par script : seuls changent remarques, réserves, `versionCatalogue` et les deux noms d'ESC.
- Types et lint sans erreur, **62 suites, 2 867 tests verts**, `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.

Non vérifié sur appareil : aucun écran dans ce ticket. CI non exécutée.

## Réponse du PO sur « Discontinued » (2026-12-25) [P]
**Texte adouci, code gardé sur les 17 pièces.** Toutes les cartes, tous les ESC et toutes les piles SpeedyBee ouverts ont ce mot : il peut vouloir dire « plus vendu sur ce site ». L'ancien texte pouvait faire écarter à tort une carte courante.
- `piece_arretee` : « Marquée comme arrêtée sur le site du fabricant, sans autre précision. Si tu dois l'acheter, vérifie d'abord qu'elle se trouve encore. » Il remplace l'ancien texte, et la phrase « Le texte affiché reste exact » de la troisième passe ne vaut plus. **Remplacé le 2026-12-25 (D20)**, voir la fiche 039 : « Si tu ne l'as pas déjà, vérifie d'abord qu'elle se trouve encore. »
- Code non retiré : la mention existe, et le pilote qui ouvre la source la verra. Remarques et totaux inchangés (177 pièces, 30 codes).
- **Remplaçantes SpeedyBee : plus de priorité au 041**, rien ne prouve que ces pièces ne se vendent plus. Fiche 041 corrigée.
- [x] Texte reporté mot pour mot dans `fr.json`.

## Contre-vérification QA (2026-12-25)

**Verdict : vert.** Aucun point bloquant ni important ne reste.

- **Réserves signalées** : toutes posées, avec la remarque prévue par le PO. Par rapport à ma revue, 23 pièces changent, et ce sont celles de son tableau. 177 pièces, 30 codes, `piece_arretee` sur 17 pièces ; les totaux par code sont ceux attendus.
- **`poids_a_10g`** : châssis seulement, refus testé sur une batterie. Aucune pièce ne peut avoir aussi `poids_a_20g`, réservé aux batteries. Contre-épreuve : code permis sur une batterie, le test échoue ; annulé.
- **Textes** : les 30 sont identiques au §8, dont les nouveaux `pas_contradictoire` et `piece_arretee`.
- **Valeurs** : par script, seuls changent par rapport à `develop` les remarques, les réserves, `versionCatalogue` et les deux noms d'ESC ; ordre conservé.
- **Tests** : types et lint sans erreur, 62 suites, 2 867 tests verts, `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.

**Mineur, pour le PO, sans bloquer** : les Gemfan 1219-3 (pas publié 2, nom 1,9) et 1636-4 (3,5 et 3,6) ont le même écart entre page et nom que la 1811-3, mais de 0,1 seulement. Elles n'ont pas `pas_contradictoire`.

Non vérifié : les mêmes pages illisibles automatiquement qu'à la première passe, l'appareil (aucun écran) et la CI.
