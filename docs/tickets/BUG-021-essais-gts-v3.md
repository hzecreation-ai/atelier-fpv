# BUG-021 — GTS V3 : essais peut-être calculés, et « ok » qui en dépendent

- Trouvé le 2026-12-26 pendant la revue + QA du 050 (point I1).
- Gravité : moyenne : un « ok » de l'ESC reposait sur un chiffre douteux. N'empêche jamais d'enregistrer.
- Branche : `fix/BUG-021-essais-gts-v3`
- Statut : **revue + QA verte** (2026-12-26), seconde décision du PO appliquée. **Non vérifié sur appareil.**

## Constat
Huit moteurs RCinPower GTS V3 ont des essais proportionnels d'un KV à l'autre, à l'arrondi près. Ce n'est pas une preuve, mais ce fabricant a déjà publié des valeurs calculées (Wasp, Supernova, Vanover). Leur courant maximal est lui-même une ligne de ces essais.

Exemple : 1003 18000KV, hélice de 1,57 x 3,5 x 3, carte de 12 A. L'essai donne 8,7 A, donc « ok ». Le fabricant annonce 14,6 A pendant 3 s.

## Décision du PO, seconde version (2026-12-26) [P]
Elle remplace la première, qui gardait le courant maximal des 1002 et 1003 et les essais du 1002 19000KV.

**Ni essai ni courant maximal** pour huit moteurs : 0802 (22000, 25000 et 27000KV), 1002 (14000, 19000 et 22000KV), 1003 (18000 et 22000KV). Ils restent au catalogue, avec poids, KV, S, entraxe et tailles.

- **Limite retenue** : on retire quand poussées **et** courants sont constants à plein gaz sur **toutes** les hélices communes, chez un fabricant déjà pris en défaut.
- **1002 19000KV** : à plein gaz, ses cinq hélices suivent le 22000KV (poussées de 0,849 à 0,861, courants de 0,835 à 0,851).
- **1003 10000KV : gardé, avec un doute.** Comparé au 22000KV à plein gaz, six hélices sur huit, dont les trois saisies, sont aussi presque constantes (poussées de 1,009 à 1,019, courants de 0,525 à 0,528). Mais GF2015R x 2 et GF2023R x 3 s'en écartent (1,071 et 1,104 en poussée), et ses 11,5 A ne sont pas sa ligne la plus forte (10,2 A).
- **Contrepartie** : ces moteurs n'ont plus d'alerte. Une carte de 12 A avec un 1003 18000KV est « non vérifié », pas rouge. Le pilote peut saisir une poussée ou un courant qu'il a mesuré.
- L'acceptation de 407 « ok » ESC et 31 « ok » décharge, liée à la première version, est **annulée** : ces « ok » n'existent plus.

## Critères
Toutes les hélices du catalogue sans limite de taille, toutes les cartes, toutes les batteries, de 1S à 6S.
- [x] Les huit moteurs n'ont ni essai, ni courant maximal, ni `helice_rapprochee`, ni `courant_bref`. Un test refuse leur retour.
- [x] ESC et décharge : zéro « ok », zéro rouge, zéro orange ; « non vérifié » cite le courant du moteur.
- [x] Nouveaux « ok » par rapport à `develop`, tous contrôles et tous moteurs : zéro.
- [x] Poussée et rapport : « donnée manquante », aucun chiffre.
- [x] Temps de vol identiques, aussi avec les hélices de 2 pouces et plus : aucun écart à lister.
- [x] Les 221 autres moteurs sont inchangés, dont le 1003 10000KV.
- [x] Un build déjà enregistré avec chacun des huit s'ouvre ; un courant saisi par le pilote est gardé.
- [x] `develop` réuni, avec le 041-14b ; suite complète, types, lint et export relancés.

## Avant / après
Huit moteurs, 151 hélices, 60 cartes différentes (sur 100) de 1S à 6S, 236 batteries : 719 968 montages, tous les contrôles, comparés à `develop` 93ebfc1. Les autres moteurs et le calcul ne changent pas.

- **Nouveaux « ok » : 0.** Seuls l'ESC et la décharge changent, toujours vers « non vérifié ».
- **Poussée calculable avec une hélice de moins de 2 pouces : 17 moteurs de whoop sur 49**, contre 25 avant.

« Ok » perdus (pour les deux contrôles : couples carte et S, plus batteries) :

| Moteur | ESC, moins de 2 po | ESC, 2 po et plus | Décharge |
|---|---|---|---|
| 0802 22000KV | 4 140 | 28 | 3 614 |
| 0802 25000KV | 4 140 | 0 | 3 171 |
| 0802 27000KV | 4 126 | 0 | 1 096 |
| 1002 14000KV | 7 198 | 1 400 | 1 537 |
| 1002 19000KV | 4 056 | 0 | 601 |
| 1002 22000KV | 4 055 | 0 | 266 |
| 1003 18000KV | 4 054 | 0 | 252 |
| 1003 22000KV | 4 008 | 0 | 74 |

## Réalisation
- `src/catalogue/donnees/moteur.json` : les huit moteurs. `versionCatalogue` et `reference-v1.json` inchangés.
- `tests/domaine/essais-calcules.test.ts` : liste d'attente vidée ; non-retour des essais, courants et réserves ; ESC et décharge « non vérifié » avec toutes les hélices, toutes les batteries et toutes les cartes différentes du catalogue. Le seuil de garde du premier test passe de « plus de 100 » à « plus de 50 » moteurs avec essais (il en reste 100) : il protège d'une lecture vide, il ne compte pas.
- `tests/ui/moteurs-sans-essai.test.tsx` (QA) : 1002 19000KV ajouté ; courant du pilote gardé, vérifié sur les huit.
- `docs/sources.md` : règle [P] ; le repère des 45 mm s'appuie sur le 1003 10000KV seul (+ 23 % de courant de 40 à 45 mm).
- Notes dans les fiches 050 et 041-10, `docs/tests.md`, fiches BUG-022 et BUG-023 créées.

Comment tester : `npx jest tests/domaine/essais-calcules tests/ui/moteurs-sans-essai`. Dans l'appli : un 1003 18000KV, une Gemfan 1635-3 et une carte de 12 A donnent un ESC « non vérifié ».

Résultats : 141 suites, 6 210 tests verts ; types, lint, export Android et iPhone sans erreur. `expo-doctor` non relancé, dépendances inchangées.

## Reste ouvert
Rien à demander au porteur : les fiches complètes étaient déjà dans les copies. À lui signaler : huit moteurs de whoop RCinPower restent au catalogue sans poussée ni courant.
- **BUG-023** (moyenne) : « ok » d'un moteur sans essai avec une hélice trop grande.
- **BUG-022** (basse) : hélice de moins de 2 pouces au pas inconnu.

## Revue + QA de la première version (2026-12-26)
Historique : elle porte sur la première décision, avec sept moteurs. Ses trois points sont réglés par la seconde.

**Verdict : ROUGE.** La réalisation suit exactement la décision, mais un critère n'est pas tenu (B1) et deux faits sur lesquels la décision s'appuie sont contredits par les copies (I1, I2). Les trois points vont au PO ; aucun défaut de code.

### À trancher
**B1 (bloquant). D'autres « ok » apparaissent, hors des hélices comptées.** Le compte s'arrête sous 2 pouces. Avec les 103 hélices de 2 pouces et plus, les 100 cartes en 1S et 2S et les 64 batteries 1S et 2S :

| Moteur | Nouveaux « ok » ESC | Nouveaux « ok » décharge |
|---|---|---|
| 1002 14000KV | 15 479 | 2 782 |
| 1002 22000KV | 8 013 | 453 |
| 1003 18000KV | 8 012 | 450 |
| 1003 22000KV | 7 897 | 88 |

- Toutes ces hélices font 3,3 pouces ou plus. Exemple : 1002 14000KV, Hurricane 51433-3 de 5,1 pouces, 1S, carte de 12 A : « ok ».
- 42 918 sur 43 174 sont contredits par l'essai le plus fort de la fiche (hélice de 2 pouces), augmenté avec les coefficients du BUG-007. Le contrôle KV reste « non vérifié » : rien n'alerte.
- Montages absurdes pour un moteur de whoop, et règle déjà en place pour tout moteur sans essai. Mais ils étaient « non vérifié » avant ce ticket.

**I1 (important). Le courant gardé a la même origine que les essais retirés.** La décision le garde parce qu'il « ne vient pas des lignes saisies ». Il vient d'une ligne non saisie : l'essai GF2023R x 3 à 100 %.

| Moteur | Courant maximal | Essai GF2023R x 3 |
|---|---|---|
| 1002 14000KV | 9 A | 9 A |
| 1002 22000KV | 14 A | 14 A |
| 1003 18000KV | 14,6 A | 14,6 A |
| 1003 22000KV | 18,1 A | 18,1 A |

C'est la raison qui a fait retirer celui des 0802. Il reste prudent pour une hélice de moins de 2 pouces.

**I2 (important). Les fiches complètes sont déjà dans les copies**, en images (dossier du ticket 008). Le PO les croyait absentes. Rapports recalculés, arrondi compris, à 0,3 % près :

| Paire | Points | Poussée | Courant |
|---|---|---|---|
| 1003, 18000 et 22000KV | 14 | constant | constant |
| 1002, 14000KV en 2S et 22000KV en 1S | 10 | constant | constant |
| 0802, 22000 et 25000KV | 8 | constant | constant |
| 0802, 22000 et 27000KV | 8 | presque (0,7 % hors arrondi) | constant |
| 0802, 25000 et 27000KV | 8 | presque (0,6 % hors arrondi) | constant |
| 1002, 19000 et 22000KV | 10 | variable (3,2 %) ; **constant à 100 %** | variable (3,7 %) ; **constant à 100 %** |
| 1002, 14000KV en 2S et 19000KV en 1S | 10 | constant | variable (1,0 %) ; **constant à 100 %** |

Les fiches complètes **renforcent** le soupçon : rien à remettre. Mais le **1002 19000KV**, gardé pour « aucun rapport constant relevé », suit les deux autres à plein gaz sur ses cinq hélices. Seuls ses points à 50 % diffèrent.

**Pistes pour le PO**
- Retirer aussi le courant des quatre 1002 et 1003 : B1 et I1 réglés, mais plus d'alerte rouge ou orange.
- Ou garder ce courant, et refuser le « ok » quand l'hélice dépasse la taille du moteur : c'est une règle, donc un autre ticket.
- Dans les deux cas, dire si le 1002 19000KV reste.

### Vérifié
- **Sept moteurs changent, aucun autre** ; 222 identiques, ordre et en-tête aussi. Seuls bougent les essais, la remarque, les réserves, et le courant des 0802. `reference-v1.json` et `versionCatalogue` inchangés.
- Courants des 1002 et 1003 égaux aux images des fiches ; textes du PO exacts.
- **Sous 2 pouces : 407 « ok » ESC et 31 décharge**, mêmes moteurs, mêmes hélices et mêmes causes que la liste. Aucun autre dans ce champ. « Ok » perdus : mêmes comptes aussi.
- **Argument du PO sur la 1609-4 : confirmé** pour les quatre moteurs, et même par de vrais essais.

| Moteur | Courant utilisé | Pire cas du PO | Essai à 4 pales de la fiche |
|---|---|---|---|
| 1002 14000KV | 10,8 A | 9 A | 6,6 A (1635 x 4) |
| 1002 22000KV | 16,8 A | 14,1 A | 10,4 A (1635 x 4) |
| 1003 18000KV | 17,5 A | 16,2 A | 9,7 A (1609 x 4) |
| 1003 22000KV | 21,7 A | 20 A | 12 A (1609 x 4) |

- Poussée : « manquante » sans aucun chiffre sur 122 136 montages. Temps de vol « freestyle » identique partout.
- **Build déjà enregistré** : il s'ouvre pour les sept moteurs, et leur fiche dit « Donnée manquante ». Un courant corrigé par le pilote avant le retrait est gardé. Nouveau : `tests/ui/moteurs-sans-essai.test.tsx`.

### Contre-épreuves
Anciennes données remises : 17 tests en échec, sur les sept moteurs. Courant d'un seul 0802 remis : 1 échec. Annulées.

### Mineur
- **m1.** « Avant / après » : la fiche ne cite pas les alertes plus sévères (18 cas ESC, orange devenus rouges, sur 1002 14000KV, 1003 18000 et 22000KV). Sans danger.

### Tests
140 suites, 6 155 tests verts ; types, lint, export Android et iPhone sans erreur. Fait sur develop 1524052 : le 041-14b (type de batterie dans les calculs), fusionné depuis, n'est pas compris. À réunir et à relancer avec la correction.

### Non vérifié
Essai sur appareil ; pages en ligne ; CI.

## Revue + QA de la seconde version (2026-12-26)
**Verdict : VERT.** Rien de bloquant ni d'important. B1, I1 et I2 de la première revue sont réglés. Relu sur 196d0d9, develop 93ebfc1 compris.

### Vérifié
- **Huit moteurs changent, 221 identiques**, ordre et en-tête aussi. Pour les huit : essais, courant maximal, `courant_bref` et `helice_rapprochee` absents, `autre_entraxe` des 1003 gardé, texte du PO exact. Aucun fichier de `src` changé hors `moteur.json` ; `versionCatalogue` et `reference-v1.json` inchangés.
- **Calcul refait à part** : huit moteurs, 151 hélices sans limite de taille, 100 cartes en 1S, 2S, 4S et 6S, 236 batteries, soit 768 288 montages. Le catalogue n'a pas de batterie 3S ni 5S.

| Contrôle | « ok » | Rouge ou orange | « Non vérifié » qui cite le courant du moteur |
|---|---|---|---|
| ESC | 0 | 0 | tous |
| Décharge | 0 | 0 | tous |

- **Aucun nouvel « ok »**, pour aucun contrôle. Ailleurs, rien ne peut changer : mêmes données et même calcul.
- Poussée et rapport manquants, sans chiffre ; temps de vol identiques dans les trois styles, toutes tailles d'hélice.
- **Test du build enregistré** : renforcé, pas affaibli. Huit moteurs au lieu de sept, et courant du pilote gardé pour les huit au lieu d'un.
- **Sources** : règle [P] conforme. Les deux lignes disparues étaient des doublons, retirés par le 041-14b.

### Corrigé pendant la passe
- **Seuil de garde à 100** : pas justifié. Il en reste exactement 100, donc le prochain retrait aurait cassé un test sans rapport. Il sert seulement à refuser une lecture vide : passé à « plus de 50 », avec un commentaire.
- Légende du tableau des « ok » perdus : la colonne ESC compte aussi les batteries.

### Comptes du BUG-023
« Ok » ESC perdus et moteurs touchés : exacts pour les six tailles. Perdus sans alerte KV : exacts aussi. Décharge vérifiée en 75 mm et 2 pouces : exacte. Les « ok » **gardés** laissent de côté deux hélices sans diamètre (Gemfan D90S et SBANG 4934-3) : 20 754 au lieu de 19 888 en 75 mm avec elles. **À ajouter aux points à trancher du BUG-023 : que faire quand le diamètre de l'hélice manque ?** La règle proposée leur laisserait l'« ok ».

### Contre-épreuves
Anciennes données remises : 17 échecs. Courant du seul 1002 19000KV remis : 2 échecs. Annulées.

### Tests
141 suites, 6 210 tests verts ; types, lint, export Android et iPhone sans erreur.

### Non vérifié
Essai sur appareil ; pages en ligne ; CI.
