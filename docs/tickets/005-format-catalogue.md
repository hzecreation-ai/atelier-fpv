# 005 — Format du catalogue + validation + 10 pièces d'exemple

- Taille : S — Écran : non
- US : CAT-1 (partie données) ; D10, D16. Dépend de : 001. Débloque : 006, 007, 008.
- Branche : `feature/005-format-catalogue`
- Statut : **terminé** (revue + QA verte le 2026-12-25), fusionné dans `develop` en local ; CI à venir avec le dépôt distant
- Démarré en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Fixer le format du catalogue embarqué (architecture §6, ADR 0005), le charger, le rechercher et le valider automatiquement, avec 10 pièces réelles pour l'éprouver.

## Critères d'acceptation
1. Un schéma zod par catégorie (châssis, moteur, hélice, ESC, FC, batterie, caméra, VTX, récepteur), avec les champs de l'architecture §6 et les données utiles aux 8 contrôles CAL-5.
2. Une pièce sans aucune caractéristique est acceptée ; sans nom, catégorie, poids ou source, elle est refusée.
3. Une pièce valide est assignable au type `Piece` du ticket 002.
4. La recherche retrouve une pièce par un morceau de nom ou de marque, sans accents ni casse, sans réseau.
5. 10 pièces réelles, au moins une par catégorie, chacune avec l'URL du fabricant et la date de vérification ; donnée non publiée = absente.
6. Un test valide tout le catalogue (schéma, identifiants uniques, source, unités plausibles) ; des tests prouvent le refus des pièces mal formées.
7. Notice `docs/catalogue.md` pour les tickets 006 à 008.
8. Seule dépendance ajoutée : `zod`.

## Réalisation (2026-12-25)

### Fichiers
- `src/catalogue/schema.ts` : schémas stricts et types inférés (`PieceCatalogue`, `PieceCatalogueDe<C>`, `CategoriePiece`…). `schemasCaracteristiques` est exporté par catégorie, réutilisable pour `piece_perso` (CAT-2).
- `src/catalogue/verification.ts` : `verifierCatalogue`, contrôles d'ensemble et bornes de plausibilité. Séparé du schéma pour ne pas bloquer un jour une pièce saisie par le pilote.
- `src/catalogue/chargeur.ts` : `chargerCatalogue()` (lu une fois), `rechercher(texte, { categorie, classe })`, `pieceParId`.
- `src/catalogue/donnees/*.json` : 10 pièces, version `2026.12.1`.
- `src/catalogue/*.test.ts`, `src/catalogue/pieces-de-test.ts` (pièces fictives, tests seulement).
- `docs/catalogue.md`, `docs/tests.md`, `package.json`, `package-lock.json` (`zod`, via `npx expo install`).

### Pièces et données non publiées
Pages lues le 2026-12-25.

| Pièce | Données absentes ou à savoir |
|---|---|
| Châssis TBS Source One V6 5" | – |
| Moteur iFlight XING2 2207 1855KV | `s_min` ; `s_max` 6 **déduit** de « Input Volts 24V » et du nom ; un des deux tableaux de poussée (voir ci-dessous) |
| Hélice Gemfan Hurricane 51433-3 | – (diamètre publié : 129,7 mm, soit 5,1 po) |
| Hélice HQProp Ultralight Whoop 31 mm | – |
| ESC SpeedyBee BLS 55A 30x30 | – |
| FC SpeedyBee F405 V4 | – |
| Batterie Tattu R-Line V6 6S 1300 160C | – (poids net annoncé à ± 20 g) |
| Caméra Foxeer Micro Razer | plage en S : seulement 4,5–25 V |
| VTX SpeedyBee TX Ultra | `s_min` : la fiche dit « 7-28V (6S) » |
| Récepteur GEPRC ELRS Nano | – (poids sans antenne) |

Tableaux de poussée du XING2 (rapport d'essai iFlight, une image) :
- « 5140 » : **non saisi**, le rapport ne donne ni marque, ni pas, ni pales.
- « GF51466 » : saisi. Hélice d'après la page Gemfan Hurricane 51466-3 : pas 3,6 pouces, 129,5 mm (soit 5,1 pouces), 3 pales d'après le nom. **Réserve** : Gemfan vend aussi une 51466 V2, sans caractéristiques publiées, et le rapport ne précise pas la version (noté dans `source.remarque`).

### Écarts avec l'architecture et le ticket 002
- Noms du 002 repris tels quels ; assignabilité à `Piece` vérifiée par `tsc` avec une copie temporaire de son `piece.ts` (commit b982797).
- Champs optionnels ajoutés, inconnus du 002 : `chassis.autres_entraxes_moteur_mm` (la Source One accepte 16 × 16 **et** 19 × 19), `tension_min_v` / `tension_max_v` (caméra, VTX), `vtx.entraxe_mm`, `source.urls_complementaires`, et `retiree` (architecture §6).

### Comment tester
`npm ci`, puis `npx jest src/catalogue`, puis `npm run verifier`.

### Résultats (Windows, 2026-12-25)
- `npm run verifier` : types et lint sans erreur ; **8 suites, 112 tests verts** (dont 82 pour le catalogue).
- expo-doctor : **19/20**, donc la commande finit en erreur. Seul écart : versions correctives d'Expo, problème connu de `develop`, traité à part.

### Conditions de vérification
Aucun écran : thème, police et petit écran sans objet. Hors ligne : JSON embarqués, aucun accès réseau. **Non vérifié sur appareil** (rien de visible).

### Réponses du PO (2026-12-25)

Règles et textes exacts dans `docs/besoins.md`, CAL-5 (version du ticket 002) ; sources et valeurs [F]/[P] dans `docs/sources.md`.

**1. Hélice maximale d'un châssis (point d'attention 2).** Ajouter au schéma un champ facultatif `helice_conseillee_po`, à côté de `helice_max_po`.
- Fiche avec un maximum (« max 5.1" », « up to 5.1" ») ou une plage (« 5-5.1" ») : `helice_max_po`, borne haute.
- Fiche avec une seule taille sans le mot maximum (« 5" », « suitable propeller size: 5" ») : `helice_conseillee_po`.
- Ne jamais transformer soi-même 5 en 5,1. Si les deux sont publiés, remplir les deux : le contrôle utilise le maximum.

Exemples à reprendre en tests (ticket 004), limites comprises :

| Donnée du châssis | Hélice | Écart | Résultat |
|---|---|---|---|
| max 5,1 | 5,1 | 0 % | OK |
| max 5,1 | 5,2 | 2,0 % | orange |
| max 5,0 | 5,1 | 2,0 % | orange |
| max 5,1 | 5,5 | 7,8 % | rouge |
| max 1,22 (31 mm) | 1,26 (32 mm) | 3,3 % | rouge |
| conseillée 5,0 | 5,0 | 0 % | OK |
| conseillée 5,0 | 5,1 | 2,0 % | non vérifié |
| conseillée 5,0 | 5,15 | 3,0 % (limite) | non vérifié |
| conseillée 5,0 | 5,5 | 10,0 % (limite) | orange |
| conseillée 5,0 | 6,0 | 20,0 % | rouge |
| conseillée 3,5 | 3,6 | 2,9 % | non vérifié |
| conseillée 3,5 | 4,0 | 14,3 % | rouge |
| max 5,1 et conseillée 5,0 | 5,1 | 0 % (sur le maximum) | OK |
| aucune | 5,1 | – | non vérifié |

**2. Formats de caméra (point d'attention 4).** Oui, ajouter **deux** valeurs : `mini` et `20mm`. Le 20 mm est à part, car c'est la largeur de la DJI O4 Pro et des châssis l'annoncent (« 19/20 mm »). Liste complète, classée par largeur entre trous de fixation :

| Valeur | Largeur nominale | Largeurs publiées à y ranger |
|---|---|---|
| `nano` | 14 mm | 13 à 15 mm |
| `micro` | 19 mm | 19 mm |
| `20mm` | 20 mm | 20 mm |
| `mini` | 21 mm | 21 et 22 mm |
| `standard` | 28 mm | 26 à 28 mm |

Autre largeur : ne pas remplir `format`, le contrôle sera « non vérifié ». Châssis « 19-20 mm » → `["micro", "20mm"]` ; n'inscrire que les formats annoncés par le fabricant.

Une micro dans un châssis mini : oui, en général avec un adaptateur ou des cales, donc **orange « à vérifier »**, ni OK ni rouge.

| Châssis accepte | Caméra | Résultat |
|---|---|---|
| micro | micro | OK |
| mini | micro | orange (adaptateur) |
| micro | nano | orange (adaptateur) |
| micro | 20mm | orange (serrée, + 1 mm) |
| micro, 20mm | mini | orange (serrée, + 1 mm) |
| micro | mini | rouge (+ 2 mm) |
| micro | standard | rouge |
| nano | micro | rouge |
| nano, standard | micro | orange (adaptateur) |
| inconnu | micro | non vérifié |

**À appliquer par le développeur** : schéma et tests ; `docs/catalogue.md` (tableau des champs, pièges « Hélice maximale » et « Format de caméra », dont la phrase « Un châssis 19-20 mm accepte `micro` ») ; relire la fiche de la Source One V6 pour ajouter `20mm` si le fabricant l'annonce. Le type `FormatCamera` et le châssis de `src/domaine/modele/piece.ts` (ticket 002) sont à aligner.

### Application des réponses du PO (2026-12-25)
- Schéma : `helice_conseillee_po` ajouté au châssis ; formats de caméra `nano`, `micro`, `20mm`, `mini`, `standard`.
- Vérification : bornes de plausibilité du nouveau champ, et taille conseillée jamais au-dessus du maximum.
- Source One V6 : la fiche annonce « Max Prop Size 5.1 in », donc `helice_max_po` reste et le nouveau champ est absent ; « Camera Mounting 19, 20 mm » → `["micro", "20mm"]`.
- `docs/catalogue.md` mis à jour. Les tableaux d'exemples du PO sont à reprendre par le ticket 004 (contrôles 1 et 7).
- **À aligner côté 002** : `FormatCamera` (sans `20mm` ni `mini`, il refuse désormais le type du catalogue) et `helice_conseillee_po` dans `CaracteristiquesChassis`.
- `npm run verifier` : types et lint sans erreur, **8 suites, 124 tests verts** (94 pour le catalogue) ; expo-doctor 19/20 (écart connu).

### Points d'attention
1. **Ticket 004, contrôle 2** : lire aussi `autres_entraxes_moteur_mm`, sinon fausse alerte rouge avec un moteur 19 × 19 sur ce châssis.
2. **Ticket 004, contrôle 1** : beaucoup de châssis n'annoncent qu'une taille conseillée (« 5" »), pas un maximum ; le contrôle sera donc souvent « non vérifié ». **Réglé** : réponse 1 du PO.
3. **Cartes AIO** (FC + ESC sur une carte, courantes en whoop) : pas représentables avec un seul poids sans fausser le total. À trancher avant le ticket 008 (architecte).
4. **Caméras « mini »** (≈ 21-22 mm) : absentes des trois formats de CAL-5. **Réglé** : réponse 2 du PO.
5. Sites BETAFPV, RadioMaster, Caddx, RunCam et Rush : ils ont refusé la lecture automatique (page de vérification anti-robot, non contournée). À lire à la main pour 006 à 008, surtout les whoops.

### Corrections après la QA (2026-12-25)
- XING2 : tableau « 5140 » et adresse Nazgul retirés, tableau « GF51466 » saisi. Rapport iFlight relu : les six points concordent avec la puissance et le rendement imprimés à côté.
- Diamètre de la 51466 : le texte de la page Gemfan ne donne que 129,5 mm ; « 5,1 pouces » n'y a pas été retrouvé, 5,1 vient donc de la conversion. Règle pouces / mm ajoutée à `docs/catalogue.md`.
- Champ facultatif `source.remarque` pour noter une réserve ou une valeur déduite.
- Vérification : tableau de poussée hors de la plage S du moteur refusé. Essai à plus de 110 % de `courant_max_a` : avertissement affiché par le test, **jamais bloquant** (les fiches arrondissent ce courant et le donnent souvent pour une autre hélice). Aucun avertissement sur le catalogue actuel.
- `npm run verifier` : types et lint sans erreur, **8 suites, 151 tests verts** ; expo-doctor 19/20 (écart connu).

## Revue + QA (2026-12-25)

**Verdict de la première passe : rouge**, levé par la contre-vérification ci-dessous. Une seule correction bloquante, sur les données du moteur XING2 ; le code est bon. Passe faite sur `qa/005-format-catalogue`, commit 36675f3 inclus (ADR 0011 et ticket 034 non jugés).

### Corrections demandées
1. **Bloquant — tableau de poussée « 5140 » du XING2 : à retirer**, avec l'URL complémentaire de la page Nazgul. Les six points sont bien ceux du rapport iFlight, mais celui-ci n'écrit que « 5140 » : ni marque, ni pas, ni pales. La page Nazgul F5 publie bien 5,1 pouces, pas 3,5, 3 pales, mais « 5140 » n'y figure que dans l'adresse, et rien ne dit que c'est l'hélice de l'essai. Règle de `docs/catalogue.md` : pas ou pales non prouvés, pas de tableau.
2. **Important — « Gemfan ne publie pas le pas » de la 51466 est inexact.** https://www.gfprops.com/products/gemfan-hurricane-mck-51466-3.html (« Gemfan Hurricane 51466-3 ») annonce : pas 3,6 pouces, diamètre 129,5 mm (soit 5,1 pouces par conversion en QA, non écrit sur la page) ; 3 pales d'après le nom et la photo. Corriger la fiche, et de préférence saisir le tableau « GF51466 » à la place du « 5140 », avec cette page en URL complémentaire (24 V, 6S) :

| Gaz % | 50 | 60 | 70 | 80 | 90 | 100 |
|---|---|---|---|---|---|---|
| Poussée g | 864 | 1021 | 1208 | 1339 | 1509 | 1685 |
| Courant A | 8,23 | 11,86 | 17,63 | 22,48 | 27,38 | 35,08 |

Réserve : Gemfan vend aussi une « 51466 V2 » (page sans caractéristiques) ; le rapport ne dit pas « V2 ». Rapprochement à noter dans la fiche.

### Mineur (non bloquant)
- `s_max` 6 du XING2 est déduit de « Input Volts 24V » et du nom « 4S 6S », pas annoncé en S pour ce KV. Cohérent, mais la notice demande de ne mettre que les bornes annoncées : préciser ce cas dans `docs/catalogue.md`.
- Recherche : « source-one », « f405v4 », « rline » et « 1300mah » ne trouvent rien (tirets et espaces comptent). Conforme au critère 4 ; à revoir au ticket 013 si gênant.
- Aucun contrôle ne compare le S d'un tableau de poussée à la plage S du moteur, ni son courant à `courant_max_a`. Utile avant les saisies en masse (006 à 008).

### Critères d'acceptation
| # | Résultat | Preuve |
|---|---|---|
| 1 | OK | neuf schémas stricts relus ; champs des 8 contrôles présents, dont `helice_conseillee_po` et les cinq formats de caméra du PO |
| 2 | OK | tests sur les neuf catégories ; refus sans nom, catégorie, poids ou source |
| 3 | OK | `tsc` avec une copie temporaire du `piece.ts` de la branche 002 à jour (b2f64b3) : 0 erreur. Échoue avec 2c4f2b7 et avant (`20mm`, `mini` absents) : fusionner la version à jour du 002 |
| 4 | OK | tests, plus essais sur le vrai catalogue (vide, espaces, plusieurs mots, caractères spéciaux) |
| 5 | **Non** | 10 pièces, neuf catégories, URL et date présentes ; mais correction 1 |
| 6 | OK | contre-épreuves ci-dessous |
| 7 | OK | notice relue, conforme aux règles du PO |
| 8 | OK | `zod` seule dépendance ajoutée |

### Données recontrôlées à la source (pages lues le 2026-12-25)
| Pièce | Recontrôlé | Réserve |
|---|---|---|
| Source One V6 | tout : 136,5 g, max 5,1 in, 16x16 et 19x19, 20x20 et 30.5x30.5, caméra 19 et 20 mm | – |
| XING2 1855KV | 31,6 g, KV, 16x16, 35,08 A, 24 V, points du tableau | hélice « 5140 » non prouvée ; `s_max` déduit |
| Gemfan 51433-3 | 3,8 g, pas 3,5, 129,7 mm | 3 pales : nom et photo, pas écrit dans la fiche |
| HQProp 31 mm | tout : 0,16 g, 1,22 in, 0,8, 3 pales | – |
| ESC BLS 55A | tout : 23,5 g, 55 A x 4 continu, 3-6S, 30.5 | – |
| FC F405 V4 | tout : 10,5 g, 3-6S, 30.5 | – |
| Tattu R-Line V6 | tout : 203 g, 6S, 1300 mAh, 160C | poids à ± 20 g |
| Foxeer Micro Razer | 4,5 g, 4,5-25 V, 19*19 mm | sans câble |
| TX Ultra | tout : 7 g, 7-28 V (6S), 20*20 | sans antenne |
| GEPRC ELRS Nano | 0,6 g | sans antenne |

Les classes sont notre classement, pas une donnée de source.

### Tests
- Après fusion : types et lint sans erreur, **8 suites, 144 tests verts** (124 du développeur, 20 ajoutés en QA).
- `npm run verifier` joué avant la fusion de 36675f3 : seul échec, expo-doctor 19/20 (cinq versions correctives d'Expo, écart connu de `develop`). `package.json` inchangé depuis.
- Construction Android et iOS réussie avec le catalogue importé temporairement dans l'accueil : `zod` et les JSON sont bien dans les deux paquets.
- Test ajouté : une faute d'unité est signalée pour 20 champs. Avant, retirer les bornes de `courant_continu_a`, `capacite_mah` et `c` ne faisait échouer aucun test ; maintenant, trois échouent.
- Contre-épreuves, toutes détectées puis annulées. Données : poids en kg, URL absente, champ mal orthographié, identifiant en double, versions différentes. Règles : doublon, accents, plusieurs mots, pièce retirée, plages inversées, conseillée au-dessus du maximum, format `mini`, borne de `helice_conseillee_po`.
- Aucun secret, aucune mention d'IA dans le diff et les commits.

### Non vérifié
- Exécution sur appareil (catalogue pas encore branché à un écran) et CI (pas de dépôt distant).

### Contre-vérification du commit 2c42058 (2026-12-25)

**Verdict : vert.** Les deux corrections demandées sont faites.

- **XING2** : tableau « 5140 » et adresse Nazgul absents des données. Les six points « GF51466 » (poussée et courant) sont identiques à l'image du rapport iFlight ; hélice 5,1 x 3,6 x 3 ; réserve V2 et `s_max` déduit notés dans `source.remarque`.
- **Diamètre de la 51466** : la page Gemfan n'écrit que « Prop Dia:129.5mm ». Le « 5,1 pouces » de la première passe était une conversion de la QA (129,5 / 25,4 = 5,098), pas une citation ; phrase corrigée ci-dessus. La valeur 5,1 suit la règle de `docs/catalogue.md`.
- **`source.remarque`** : champ retiré du schéma, 5 tests échouent. Une remarque vide acceptée par erreur n'était pas détectée : test ajouté, il échoue bien.
- **Plage S** : règle retirée, 2 tests échouent ; `s_max` 4 sur le vrai XING2, le test du catalogue échoue.
- **Avertissement à 110 %** : coupé, ou tolérance mise à 0, 1 test échoue à chaque fois ; `courant_max_a` 30 sur le vrai XING2, l'avertissement s'affiche sans bloquer. Selon le terminal, la suite complète le masque : la notice indique maintenant de lancer ce fichier seul.
- Toutes les cassures sont annulées. Types et lint sans erreur, **8 suites, 152 tests verts** (151 + 1 ajouté). Type toujours assignable au `Piece` du 002 (b2f64b3).
- Non vérifié : appareil (aucun écran) et CI (pas de dépôt distant).
