# 038 — Robustesse du moteur face aux données abîmées

- Taille : S — Écran : non — US : CAL-2 à CAL-5
- Dépend de : 003, 004. **À passer avant 016.**
- Branche : `feature/038-robustesse-moteur`
- Statut : **revue + QA verte** (contre-vérification du 2026-12-25)

## But
Qu'aucune donnée abîmée ne fasse planter le moteur ni ne donne un chiffre absurde.

## Critères d'acceptation
- [x] BUG-003 : une structure de pièce abîmée (`caracteristiques` à `null`, `points` qui n'est pas une liste…) donne « manquante » ou « non vérifié », jamais une exception, dans le poids, le prix, la poussée, le temps de vol et les 8 contrôles. Les 6 tests désactivés sont réactivés.
- [x] M1 de la revue du 003 : une valeur ou une borne de temps de vol qui n'est pas finie et positive donne « manquante ». Les 3 `it.failing` deviennent des `it`.
- [x] M2 de la revue du 003 : quad plus lourd que la poussée du tableau alors qu'une poussée saisie plus forte existe. Règle 1 du PO, plus bas.
- [x] Une seule constante de tension nominale par élément (3,7 V), partagée par le 003 et le 004 : `TENSION_NOMINALE_ELEMENT_V`, fait dans le 004.
- [x] P1 et P2 de la contre-vérification du 004 : plus aucun « ok » aux contrôles 4 et 8 quand le S de la batterie est inconnu, ni quand une hélice incomplète cache une mesure qui l'interdirait (règles 3 et 4 du PO). `compatibilite-regles.test.ts` est adapté.
- [x] Le repli du temps de vol ne change pas (règle 5) ; les quatre vols de whoops de la règle 5 sont ajoutés en tests.
- [x] `docs/decoupage.md`, fiche 016 : `cal.temps_vol.securite` affiché en permanence, et `alerte` testée avant `qualite` (M4 de la revue du 003).

## Réponses du PO (2026-12-25)
### Règle 1 : quad plus lourd que la poussée du tableau [P]
- **Condition** : le tableau a des mesures lisibles, et poids total ÷ 4 dépasse **strictement** la plus forte poussée lisible. À égalité, le calcul par le tableau reste.
- **Résultat** : `manquante`, sans valeur ni fourchette, avec `cal.temps_vol.au_dela_tableau`. Jamais de repli.
- **Pourquoi** : le tableau dit que ces moteurs ne portent pas ce poids ; la poussée saisie dit le contraire, mais ne donne pas le courant. Un temps qui augmente avec le poids est faux.
- **Priorité** : `ne_vole_pas` passe avant, si la poussée retenue (saisie comprise) est inférieure au poids.
- **Inchangé** : le repli reste quand le tableau manque, a moins de deux mesures lisibles ou se contredit, y compris avec une poussée saisie.

`cal.temps_vol.au_dela_tableau` : « Temps de vol non calculé : ton quad demande {{poussee_g, number(maximumFractionDigits: 0)}} g de poussée par moteur rien que pour tenir en l'air, plus que la plus forte mesure du tableau du moteur ({{dernier_g, number(maximumFractionDigits: 0)}} g). Vérifie la poussée que tu as saisie et le poids de tes pièces. »

`poussee_g` = poids total ÷ 4 ; `dernier_g` = plus forte poussée lisible, pour un moteur. Si les deux s'affichent pareil une fois arrondis, montrer une décimale.

### Règle 2 : résultat non calculable [P]
- **Condition** : toutes les données sont lisibles, mais la valeur ou une borne de la fourchette est nulle, infinie ou `NaN`, avec le tableau comme avec le repli.
- **Résultat** : `manquante`, sans valeur ni fourchette, `manquants` vide. Ne pas passer du tableau au repli pour obtenir un chiffre.

`cal.temps_vol.non_calculable` : « Temps de vol non calculé : une des valeurs de ton build est beaucoup trop grande ou trop petite. Vérifie le poids des pièces, la capacité de la batterie et la poussée. »

**Écran 016** : dans ces deux cas, afficher ce texte seul, sans « donnée manquante » ni « Il manque : ».

### Cas à tester (build d'exemple, freestyle)
| Cas | Attendu |
|---|---|
| saisie 3 000 g, 6 100 g | valeur par le tableau, inchangée (0,21 min) |
| saisie 3 000 g, poids ÷ 4 égal à la dernière mesure | valeur par le tableau |
| saisie 3 000 g, juste au-dessus | `manquante`, `au_dela_tableau` |
| saisie 3 000 g, 6 700 g | `manquante`, `au_dela_tableau` |
| sans saisie, 6 700 g | `ne_vole_pas` |
| saisie 3 000 g, sans tableau, 6 700 g | repli, inchangé |
| poids croissant, saisie 3 000 g | le temps ne remonte jamais |
| capacité démesurée donnant l'infini | `manquante`, `non_calculable` |
| résultat arrondi à zéro par le calcul | `manquante`, `non_calculable` |

Reporté dans `docs/besoins.md` et `docs/sources.md`.

### Règle 3 (P1) : S de la batterie inconnu [P]
Proposition de la QA **acceptée**.
- **Condition** : pas de batterie choisie, ou son S absent ou illisible.
- **Résultat, contrôles 4 et 8** : rouge et orange restent possibles, comme aujourd'hui. À la place d'un ok : **non vérifié**. Sans batterie, le contrôle 8 reste non vérifié, comme avant.
- **Pourquoi** : le courant annoncé d'un moteur dépend de la tension. Sans le S, rien ne dit que la fiche vaut pour ce build.
- **Donnée citée** dans `manquants` : `s` de la batterie, ou `piece` si aucune batterie n'est choisie ; pas `courant_max_a`, qui est connu. Le texte actuel « Donnée manquante : courant continu de l'ESC ou courant maximal du moteur » serait faux. Texte propre à ce cas, commun aux contrôles 4 et 8 :

`cal.esc.non_verifie_s` : « Nombre d'éléments (S) de la batterie inconnu : l'appli ne peut pas dire si le courant annoncé pour ton moteur vaut pour ton build. Contrôle non vérifié. »

- **Alertes** : complément `cal.esc.source_fiche`, inchangé. `source_partielle` serait faux ici.
- Si le courant de l'ESC ou du moteur manque aussi, le texte actuel passe d'abord.

| Cas (sans S), contrôle 4 | Avant | Attendu |
|---|---|---|
| fiche 40 A, ESC 35 A | rouge | rouge |
| fiche 40 A, ESC 45 A | orange | orange |
| fiche 40 A, `s_max` 4, ESC 60 A | ok | non vérifié, `s` cité |
| le même, sans aucune batterie | ok | non vérifié, `piece` cité |
| le même, batterie 4S | ok | ok, inchangé |

| Cas (sans S), contrôle 8, fiche 30 A, donc 120 A | Avant | Attendu |
|---|---|---|
| 1 000 mAh × 100C = 100 A | orange | orange |
| 1 300 mAh × 100C = 130 A | ok | non vérifié, `s` cité |

### Règle 4 (P2) : hélice incomplète [P]
Proposition de la QA **acceptée, précisée** : tout essai incomplet n'est pas douteux.

Comparer l'hélice du build et celle de l'essai (diamètre, pas, pales) donne trois réponses :
1. **même hélice** : les trois valeurs sont lisibles et égales ;
2. **autre hélice** : au moins une valeur, lisible des deux côtés, diffère. Une 3,5 pouces n'est pas une 5,1, même sans son pas ;
3. **on ne sait pas** : tout le reste, dont un build sans hélice choisie.

Pour les réponses 1 et 2, rien ne change. Pour un essai « on ne sait pas », au même S que le build ou moins :
- **avec un tableau exact** : la valeur ne change pas ; si l'essai la **dépasse**, ok devient non vérifié ;
- **avec la fiche** : l'essai la relève, comme une autre hélice ; s'il **atteint ou dépasse** la fiche (déjà relevée par les essais d'une autre hélice), ok devient non vérifié ;
- **sans tableau exact ni fiche** : non vérifié, comme avant.

Donnée citée : `courant_max_a` du moteur. Textes et compléments inchangés.

| Cas, build 6S, contrôle 4 | Attendu |
|---|---|
| fiche 30 A ; essai 6S, 45 A à 90 %, sans pas ; ESC 40 A / 50 A / 60 A | rouge / orange / non vérifié (avant : ok) |
| le même essai fait en 4S ; ESC 60 A | non vérifié |
| le même essai, 3,5 pouces sans pas, build en 5,1 pouces ; ESC 60 A | ok, `source_fiche` |
| fiche 45 A ; essai 6S, 45 A, sans pas ; ESC 60 A | non vérifié (fiche atteinte) |
| fiche 60 A ; essai 6S, 45 A, sans pas ; ESC 75 A | ok, `source_fiche` |
| tableau exact 50 A ; second essai 6S, 70 A, sans pas ; ESC 60 A | non vérifié, pas d'alerte |
| fiche 45 A ; essai complet 6S, 46,57 A ; **aucune hélice choisie** ; ESC 50 A / 60 A | orange / non vérifié |
| fiche 30 A ; essai 6S, 45 A à 90 %, sans pas ; batterie 150 A / 200 A (contrôle 8, 180 A) | orange / non vérifié |

### Règle 5 : puissance de repli des petits quads, 300 W/kg gardés [P]
Les mesures du 008 (330 à 460 W/kg en 75 mm, 500 à 900 en 65 mm) sont faites **au banc, hélice sans conduit**. Les vols publiés par Oscar Liang ne les confirment pas [F]. Repli en freestyle, donc 600 W/kg :

| Quad (1S, avec batterie) | Mesuré en vol | À 300 (gardé) | À 400 | À 500 |
|---|---|---|---|---|
| Mobula6 HDZero, 65 mm, 31,5 g, 300 mAh | 2,75 min | **2,82** (1,41 à 4,23) | 2,11 (1,06 à 3,17) | 1,69 (0,85 à 2,54) |
| Air65, 65 mm, 25,0 g, 300 mAh | 4 à 4,5 min, vol agressif | **3,55** (1,78 à 5,33) | 2,66 (1,33 à 4,00) | 2,13 (1,07 à 3,20) |
| Mobula6, 65 mm, 27,2 g, 300 mAh | environ 4,5 min | **3,26** (1,63 à 4,90) | 2,45 (1,22 à 3,67) | 1,96 (0,98 à 2,94) |
| Air75, 75 mm, 33,5 g, 450 mAh | 5,5 à 6 min | **3,98** (1,99 à 5,96) | 2,98 (1,49 à 4,47) | 2,39 (1,19 à 3,58) |

- À 300, la fourchette contient les vols mesurés (tout en haut pour l'Air75) et la valeur centrale est juste ou prudente. À 500, **aucun** des quatre vols n'est dans la fourchette.
- Poids de l'Air65 et du Mobula6 : 17,25 et 19,5 g publiés sans batterie, plus 7,7 g, l'écart publié pour la 300 mAh du Mobula6 HDZero. Style de vol précisé pour le seul Air65.
- Limite : ces pilotes descendent souvent plus bas que nos 80 % de capacité, ce qui allonge leurs vols.
- Une seule valeur sous 4 pouces, pas de classe en plus. À revoir avec des vols réels (VOL-3).

**À suivre, hors de ce ticket.** Le calcul **par le tableau** utilise ces mêmes essais au banc : pour un whoop, il peut annoncer un vol nettement trop court, avec une fourchette étroite. C'est le côté sans danger pour la batterie, mais peut-être un chiffre faux. Une fois le 008 fusionné et **avant le 016**, comparer le calcul par le tableau aux vols ci-dessus avec les moteurs exacts de ces quads, puis choisir entre garder, élargir la fourchette ou passer au repli pour les hélices de whoop.

### `gaz_pct` facultatif : pas maintenant, ticket à part [P]
- **Il reste obligatoire dans le catalogue.** Le changement touche le schéma, la poussée, le courant maximal et la relecture des sauvegardes, pour quelques moteurs de whoop dont le poids, le KV et la fiche restent utilisables sans tableau.
- Son seul gain serait le temps de vol, justement là où le banc s'accorde mal avec les vols : à décider **après** la vérification ci-dessus.
- Règle si on le fait un jour : une mesure sans les gaz ne vaut jamais 100 %. Elle ne donne ni poussée maximale ni tableau exact ; son courant compte seulement comme une mesure, et peut servir au vol stationnaire.
- Le moteur, lui, continue d'accepter une mesure du pilote aux gaz illisibles (004).

## Réalisation (2026-12-25)
### Ce qui change
- **BUG-003** : `pieceLisible` (`modele/build.ts`). Une pièce illisible vaut une pièce absente : elle n'assure aucun rôle, le poids est « manquante » et le prix incomplet. Des caractéristiques illisibles valent des caractéristiques vides. Un tableau ou une mesure illisible est ignoré.
- **Règle 1** (`courant.ts`) : `lecture: 'au_dela_tableau'`, sans valeur, `manquants` vide. Une décimale si les deux poussées s'affichent pareil : le paramètre `maximumFractionDigits` remplace celui du texte, qui reste mot pour mot.
- **Règle 2** (`temps-vol.ts`) : valeur et bornes contrôlées à la fin, pour le tableau et le repli. Un poids total infini ou nul est écarté avant l'alerte « ne vole pas ».
- **Règles 3 et 4** (`courant-max.ts`, `electrique.ts`) : `okPossible` faux sans le S ; hélice « même », « autre » ou « inconnue ».
- **Règle 5** : aucun changement de code, quatre vols en tests.
- Les trois textes sont copiés de la fiche par script. Fiche 016 de `docs/decoupage.md` complétée.

### Exemples du PO
Tous tombent juste, sans ajustement.

### Tests existants modifiés
- `compatibilite-regles.test.ts` (QA) : ses règles réécrites à part suivaient les anciennes lectures. Sans le S de la batterie, la fiche ne permet plus un ok. Le tirage ajoute deux essais au pas effacé, dont un d'un autre diamètre, et une fonction `comparer` rend les trois réponses de la règle 4. Les 40 000 builds sont d'accord avec le moteur.
- `courant-max.test.ts` : hélice inconnue et S du build inconnu, 3 tests adaptés, 8 cas ajoutés.
- `courant.test.ts` et le test M2 de `temps-vol-revue.test.ts` : attendaient le repli au-delà du tableau.
- `temps-vol-revue.test.ts` : les 3 `it.failing` et les 6 tests BUG-003 sont actifs. Son tirage vérifie aussi qu'on n'est jamais « au-delà du tableau » sans poussée saisie.

### Points ouverts
1. **Tableau dont le courant à plein gaz est illisible, avec une poussée saisie.** Si le poids tombe entre la dernière mesure complète et la plus forte poussée lisible, la condition de la règle 1 n'est pas remplie : le repli reste, comme avant. Le temps peut donc encore remonter avec le poids dans ce seul cas. À trancher par le PO.
2. **Poids, poussée et rapport démesurés** (1e305 g) : la règle 2 ne parle que du temps de vol. Ces trois résultats peuvent encore être infinis, ou nuls pour une valeur infime. Aucun texte n'est prévu ; un contrôle à la saisie (014) et à l'import suffirait.
3. Une ligne de build elle-même illisible (`null` dans `lignes`) n'est pas couverte : BUG-003 porte sur les pièces.

### Résultats (Windows)
- `npm run verifier` : passe entièrement. Types et lint 0 erreur, **56 suites, 2143 tests verts**, aucun désactivé (les `it.failing` restants sont ceux du 011), `expo-doctor` 20/20.
- Couverture de `src/domaine` : 100 % des lignes ; `compatibilite` 99,64 % des branches.
- Contre-épreuves : 14 modifications du code, 14 détectées. Code restauré.
- **Non vérifié sur appareil** (aucun écran) ; CI non exécutée ; `expo export` non relancé.

## Revue + QA (2026-12-25)

**Verdict : rouge.** Un faux « ok » reproduit avec une pièce illisible (B1). Le reste est conforme. Commit relu : f667ec2, passe faite sur `qa/038-robustesse-moteur`. Code de production non modifié.

### Bloquant
- **B1 : pièce posée à part mais illisible, rôle aussi intégré : faux « ok »** (`modele/build.ts`). « Une pièce illisible vaut une pièce absente » fait lire la pièce hôte à sa place.
  - ESC séparé illisible + FC avec ESC intégré : contrôles 3, 4 et 5 « ok », sur l'ESC de la carte. Caméra séparée illisible + VTX avec caméra intégrée : contrôle 7 « ok ». Or c'est la pièce posée à part qui compte (ADR 0011), et le premier critère demande « non vérifié ». Le poids, lui, est bien « manquante ».
  - Peut arriver : l'import ne contrôle pas qu'une référence au catalogue existe (`RENVOIS` ne suit que les pièces perso). Une sauvegarde faite avec un catalogue plus récent peut donc laisser une ligne sans pièce. Il faut en plus une carte ou une unité qui intègre ce rôle, courante en whoop.
  - Attendu, quelques lignes : si une ligne existe pour le rôle, `pieceQuiAssure` ne se rabat jamais sur l'hôte ; `rolesCouverts` ne compte pas un rôle dont la propre ligne est illisible. Deux tests prêts en `it.failing`.

### Important
- **I1 (point ouvert 1) : le temps remonte encore avec le poids** quand le courant du plein gaz est illisible, **aussi sans poussée saisie**, contrairement à ce que dit la fiche. Règle à fixer par le PO, voir plus bas. Test en `it.failing`.
- **I2 (point ouvert 3) : une ligne `null` lève une exception** dans tous les calculs. À corriger dans la même passe que B1. Ne pas la filtrer sans rien dire : le poids serait faux et annoncé « exacte ». Attendu : ligne ignorée par les contrôles, mais poids « manquante » et prix incomplet. Test en `it.failing`.

### Points ouverts du développeur
| Point | Catalogue | Saisie | Import | Bloquant ? |
|---|---|---|---|---|
| 1. Courant du plein gaz illisible | non : courant obligatoire | selon le formulaire 014 | pièce perso : non, contrôlée ; **quad : oui**, les caractéristiques d'un instantané ne sont pas contrôlées | non, règle du PO à attendre, avant le 016 |
| 2. Poids ou poussée démesurés | non | 1e305 seulement, aucune faute de frappe réaliste | possible en théorie, aucune borne haute | non : borner au 014 et à l'import |
| 3. Ligne `null` | – | non | non : chaque ligne est contrôlée, et la base rend des lignes entières | non, mais à corriger ici (I2) |

Point 2, constaté : poids infini annoncé « exacte » avec un rapport 0 « insuffisant » ; poussée infinie, rapport infini « très nerveux ».

### Question au PO (I1)
Tableau : 600 g à 9 A, 1 200 g à 25 A, 1 650 g au courant illisible. Freestyle : **0,312 min à 4 800 g** (tableau), puis **0,576 min à 4 810 g** (repli), et 0,420 à 6 600 g.
- **Règle proposée** : dès que le tableau a deux mesures complètes et cohérentes, le repli n'est plus utilisé. Si poids ÷ 4 dépasse la plus forte mesure **complète** (poussée et courant), sans dépasser la plus forte poussée lisible : « manquante », sans chiffre. À 4 810 g, donc plus de 0,576 min.
- **Texte à part** : `au_dela_tableau` serait faux, car le moteur porte ce poids. Proposition, `cal.temps_vol.courant_inconnu` : « Temps de vol non calculé : ton quad demande {{poussee_g}} g de poussée par moteur rien que pour tenir en l'air, et le tableau du moteur ne donne le courant que jusqu'à {{dernier_g}} g. »

### Mineur
- **M1 : nom de pièce illisible.** `null` laisse un trou entre les guillemets, un objet donne « [object Object] ». Un instantané de quad peut avoir un nom `null` à l'import. Proposition : nom du rôle à la place.
- **M2 : essai au S illisible qui atteint exactement la fiche** : ok reste possible (« dépasse », règle 5 du 004), alors que la règle 4 dit « atteint ou dépasse ». Rare. À aligner si le PO le veut.
- **M3 : `s_max` du moteur inconnu, sans tableau** : la fiche permet un ok au contrôle 4, le contrôle 5 est non vérifié. C'est la règle du 004 ; les 25 moteurs du catalogue ont tous un `s_max`, seule une pièce du pilote est concernée.
- **M4 : écart de moins de 0,05 g** entre les deux poussées de `au_dela_tableau` : elles s'affichent pareil malgré la décimale (6 600,08 g). Sans conséquence.

### Vérifié
- **P1 et P2 : réglés.** L'adaptation de `compatibilite-regles.test.ts` suit le texte du PO, pas le code : trois réponses pour l'hélice, « atteint ou dépasse » comparé à la fiche déjà relevée, « dépasse » pour le tableau exact, jamais d'ok sans S. Elle n'efface que le pas ; un second test à part efface aussi diamètre, pales, hélice et batterie, sur 20 000 tirages.
- **Recherche d'un « ok » par donnée effacée** : environ 2 500 builds au hasard, chaque champ effacé un par un, sur les 8 contrôles (script non gardé). Cas trouvés : B1, M2, M3, et des cas voulus par les règles (taille conseillée à défaut de maximum, volts à défaut de S, fiche à défaut de tableau).
- **BUG-003** : 7 755 remplacements par du JSON abîmé sur trois builds, dont un du catalogue. Aucune exception hors I2, aucun chiffre infini ou négatif.
- **Textes** : les 3 du PO sont identiques à la fiche. Arrondis de `au_dela_tableau` justes (réserve : M4). Seuil strict, égalité par le tableau.
- **Contre-épreuves** : 20 modifications, 19 détectées. La 20e, un des 3 textes modifié, passait ; test mot pour mot ajouté, détectée depuis. Code restauré.
- Types et lint : 0 erreur. **57 suites, 2425 tests verts**, dont les 4 `it.failing` de cette revue. Couverture de `src/domaine` : 100 % des lignes. `expo-doctor` 20/20. `expo export` Android + iOS : OK, `dist-verif` supprimé.

### Non vérifié
- CI (pas de dépôt distant). Non vérifié sur appareil : aucun écran.
- Vols publiés cités par le PO (règle 5) : sources non rouvertes.

## Réponses du PO à la revue (2026-12-25)

### Règle 6 (I1) : courant inconnu dans le haut du tableau [P]
Proposition de la QA **acceptée**.
- **Mesure complète** : poussée et courant lisibles.
- **Condition** : au moins deux mesures complètes et cohérentes, et poids total ÷ 4 **strictement** au-dessus de la plus forte mesure complète, sans dépasser la plus forte poussée lisible. À égalité avec la mesure complète, le calcul par le tableau reste.
- **Résultat** : `manquante`, sans valeur ni fourchette, avec `cal.temps_vol.courant_inconnu`. Jamais de repli, avec ou sans poussée saisie.
- **`manquants`** : `courant_a` du moteur. Ici, contrairement à la règle 1, une donnée manque vraiment.
- **Ordre** : `ne_vole_pas`, puis `au_dela_tableau` (règle 1), puis `courant_inconnu`.
- **Inchangé** : le repli reste sans tableau utilisable, avec moins de deux mesures complètes ou un tableau incohérent. Une mesure illisible entre deux mesures complètes est ignorée, comme avant.
- **Pourquoi** : le tableau donne déjà 25 A à une poussée plus faible. Le repli, qui l'ignore, annonce un vol plus long : c'est le mauvais côté pour la batterie.

`cal.temps_vol.courant_inconnu` : « Temps de vol non calculé : ton quad demande {{poussee_g, number(maximumFractionDigits: 0)}} g de poussée par moteur rien que pour tenir en l'air, et le tableau du moteur ne donne plus le courant au-delà de {{dernier_g, number(maximumFractionDigits: 0)}} g. Vérifie le poids de tes pièces. »

`poussee_g` = poids total ÷ 4 ; `dernier_g` = poussée de la plus forte mesure **complète**. S'ils s'affichent pareil une fois arrondis : une décimale, comme pour la règle 1.

Exemples, avec le tableau de la QA (600 g à 9 A, 1 200 g à 25 A, 1 650 g au courant illisible), 1 300 mAh, freestyle :

| Poids total | Poussée saisie | Attendu |
|---|---|---|
| 4 000 g | non | tableau, 0,397 min |
| 4 800 g | non | tableau, 0,312 min (égalité) |
| 4 801 g | non | `courant_inconnu`, « 1 200,3 g » et « 1 200 g » |
| 4 810 g | non, ou 3 000 g | `courant_inconnu` (avant : 0,576 min) |
| 6 600 g | non, ou 3 000 g | `courant_inconnu`, 1 650 g et 1 200 g (avant : 0,420 min) |
| 6 610 g | non | `ne_vole_pas` |
| 6 610 g | 3 000 g | `au_dela_tableau` |
| 4 810 g, courant à 1 200 g illisible aussi | non | repli, inchangé : une seule mesure complète |

### Règle 7 (M2) : essai au S illisible qui atteint la fiche [P]
**Oui, il interdit « ok »**, sauf s'il est fait avec une autre hélice. On retient le cas le plus défavorable : un essai fait au S du build, ou moins.
- **Même hélice, ou hélice impossible à comparer** : ok devient non vérifié si l'essai **atteint ou dépasse** la fiche (déjà relevée par les essais d'une autre hélice), comme à la règle 4.
- **Autre hélice** : seulement s'il la **dépasse**, comme avant. À égalité, même un S connu laisserait ok.
- **Tableau exact** : inchangé, seulement s'il le **dépasse**.
- L'essai ne crée toujours aucune alerte. Donnée citée : `courant_max_a` du moteur ; textes inchangés.

| Build 6S, contrôle 4, essai au S illisible | Attendu |
|---|---|
| fiche 45 A ; essai 45 A, même hélice ; ESC 60 A | non vérifié (avant : ok) |
| le même, ESC 50 A | orange, inchangé |
| fiche 45 A ; essai 44 A, même hélice ; ESC 60 A | ok, `source_fiche` |
| fiche 45 A ; essai 45 A, autre hélice ; ESC 60 A | ok, `source_fiche` |
| tableau exact 45 A ; essai 45 A, même hélice ; ESC 60 A | ok |

Règles 6 et 7 reportées dans `docs/besoins.md`.

## Corrections après revue (2026-12-25)
- **B1** (`modele/build.ts`) : dès qu'une ligne existe pour un rôle, `pieceQuiAssure` ne lit que sa pièce, jamais l'hôte. `rolesCouverts` ne compte pas un rôle dont la propre ligne est illisible.
- **I2** : `lireLignes` écarte les lignes illisibles (`null`, rôle inconnu, liste abîmée) et le signale. Contrôles inchangés, poids « manquante », prix incomplet. Le rôle étant inconnu, la donnée citée est « divers : poids » ou « divers : prix ».
- **I1, règle 6** (`courant.ts`) : `lecture: 'courant_inconnu'`, `courant_a` cité, jamais de repli. Texte copié de la fiche par script.
- **M2, règle 7** (`courant-max.ts`) : appliquée. `compatibilite-regles.test.ts` adapté de la même façon.
- **M1** : sans nom lisible, les messages nomment le rôle (« ESC »).
- **M4** : autant de décimales qu'il en faut pour distinguer les deux poussées ; une seule dans le cas général.
- M3 inchangé : c'est la règle du 004.
- **Exemples du PO** : ceux des règles 6 et 7 tombent tous juste.
- **Tirage** : 6 000 builds, graine fixe, avec cartes tout-en-un, unités caméra + VTX et seconde batterie. Pièce ou caractéristiques illisibles : jamais un « ok » de plus. Pièce illisible : ni poids, ni rapport, ni temps de vol, et prix incomplet. Une alerte peut devenir « non vérifié », quand la pièce en cause n'est plus lisible.
- **Limite** : une ligne entièrement illisible n'a plus de rôle. Si c'était un ESC posé à part, les contrôles lisent celui de la carte, comme s'il n'y en avait pas ; seuls le poids et le prix le signalent. Ni la base ni l'import ne rendent de telles lignes (tableau de la revue).

### Résultats (Windows)
- `npm run verifier` : passe entièrement. Types et lint 0 erreur, **57 suites, 2468 tests verts**, `expo-doctor` 20/20. Plus aucun `it.failing` dans ce ticket.
- Couverture de `src/domaine` : 100 % des lignes ; `calcul` et `compatibilite` 99,64 % des branches.
- Contre-épreuves : 8 modifications du code, 8 détectées. Code restauré.
- Non vérifié : CI, appareil (aucun écran), `expo export` non relancé.

## Contre-vérification (2026-12-25)

**Verdict : vert.** B1, I1, I2, M1, M2 et M4 sont corrigés. Limité à ce qui a changé depuis `ed459cf`. Commit relu : `da110ea`. Code de production non modifié.

- **B1** : `esc`, `vtx`, `recepteur` (carte) et `camera` (VTX), avec 6 formes de pièce illisible ou introuvable. Ce que l'hôte intègre ne change plus rien : mêmes 8 contrôles et même poids que s'il n'intégrait pas le rôle. Les contrôles qui lisent cette pièce sont « non vérifié », le poids est « manquante ».
- **I1, règle 6** : aucune remontée du temps de vol avec le poids, sur 4 000 tableaux abîmés au hasard (graine fixe, environ 60 000 calculs, les 5 lectures atteintes) et sur les 49 tableaux des 50 moteurs du catalogue, avec et sans poussée saisie.
- **Règle 7** : aucun « ok » perdu dans le catalogue. 50 moteurs × 43 hélices × 6 valeurs de S : 9 130 courants permettent un « ok », les mêmes avant et après. Le schéma du catalogue exige le S de chaque essai, la règle ne concerne donc que les pièces du pilote.
- **Limite déclarée (ligne sans rôle) : confirmée, non bloquante.** L'import, BUG-004 compris, écarte et signale 13 formes de ligne sans rôle lisible, pour les builds et les quads ; la base refuse un rôle nul ou inconnu. Une référence inconnue du catalogue est gardée avec son rôle : c'est le cas B1.
- **Contre-épreuves** : 15 modifications du code sur les nouvelles règles, 15 détectées. Une première version de la dernière (décimales de M4) passait, car elle laissait les deux nombres distincts ; refaite pour les confondre, elle est détectée. Code restauré.
- Types et lint : 0 erreur. **61 suites, 2674 tests verts**, dont l'`it.failing` attendu de BUG-008. Couverture de `src/domaine` : 100 % des lignes. `expo-doctor` 20/20. `expo export` Android + iOS : OK, `dist-verif` supprimé.
- Tests ajoutés : `tests/domaine/robustesse-contre-verification.test.ts`.

### À retenir pour la suite (hors de ce ticket)
- Aucun code ne transforme encore les lignes de la base en build « résolu ». Celui qui le fera doit **garder la ligne** quand la pièce est introuvable, avec une pièce vide. S'il la retirait, B1 reviendrait.
- Quand l'import écarte une ligne d'ESC abîmée (quantité 0, par exemple), le build n'a plus cet ESC et les contrôles lisent celui de la carte. Le pilote en est prévenu à l'import, pas dans le build.

### Non vérifié
- CI (pas de dépôt distant). Non vérifié sur appareil : aucun écran.
