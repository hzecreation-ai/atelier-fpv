# 038 — Robustesse du moteur face aux données abîmées

- Taille : S — Écran : non — US : CAL-2 à CAL-5
- Dépend de : 003, 004. **À passer avant 016.**
- Branche : `feature/038-robustesse-moteur`
- Statut : **en revue**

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
