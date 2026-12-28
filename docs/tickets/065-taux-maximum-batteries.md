# 065 — Garder le taux maximal publié d'une batterie, et alerter s'il ne suffit pas

- Taille : M (peu de code, une soixantaine de batteries à compléter) — Écran : oui (une remarque, une réserve) — US : CAL-5, CAT-1
- Dépend de : **064 fusionné** (liste finale des taux retirés), 062, 043
- Statut : **terminé** (2026-12-27), revue + QA verte, **fusionné dans `develop`** — **Non vérifié sur appareil**

## But
Sans taux continu publié, la décharge est « non vérifié », même quand le chiffre le plus haut de la page ne suffit déjà pas. Exemple : R-Line V5 4S 850, 150C annoncés, soit 127,5 A, pour 160 A demandés. L'alerte orange doit revenir. Ce chiffre ne sert **qu'à alerter** : jamais de « ok » ni de niveau moins sévère grâce à lui.

## Décision

### Champ
`c_max` dans `caracteristiques` d'une batterie, en C comme `c`, facultatif : **le taux le plus haut publié pour le pack, quand aucun taux continu sûr n'est connu.**

Un seul champ pour deux cas, car le vrai taux continu ne dépasse le chiffre annoncé ni dans l'un ni dans l'autre :

| La page | `c` | `c_max` | Réserve |
|---|---|---|---|
| donne un taux continu sûr | oui | **non**, même si elle donne une pointe | aucune |
| donne seulement un maximum | non | oui | `decharge_max` (existante) |
| annonce un chiffre sans qu'on le sache continu (064, Li-ion du 041-16) | non | oui | `decharge_non_confirmee` (nouvelle) |
| ne chiffre rien, ou seulement les cellules ou une croisière conseillée | non | non | aucune |

- Deux chiffres publiés (page, titre ou adresse de la page) : prendre le plus haut ; la remarque dit d'où il vient (chef de projet, 2026-12-27).
- Courant en ampères pour le pack : ÷ capacité en Ah, arrondi au dixième inférieur, comme `c`.

### Contrôles des données
- `schema.ts` : `c_max: nombrePositif.optional()`. **Pas de règle entre `c` et `c_max` dans le schéma** : un pilote qui corrige `c` aurait les deux, et sa correction serait refusée.
- `verification.ts`, catalogue seulement :
  - borne `c_max: [1, 250]`, comme `c` ;
  - `c_max` présent : `c` absent, et une des deux réserves, une seule ;
  - chacune des deux réserves demande `c_max` présent et `c` absent ; les deux ensemble sont contraires.

### Contrôle de décharge (`comparerDecharge`)
- **`c` lisible : rien ne change.** `c_max` est ignoré, même si `c` vient du pilote.
- **`c` absent, `c_max` lisible** : faire le calcul actuel avec `c_max` à la place de `c`.
  - Résultat **orange** : le rendre, avec la remarque `cal.decharge.taux_max` avant celles sur la source du courant. `c` reste dans `manquants`.
  - **Tout autre résultat** (ok, `proche`, refus à cause de l'hélice) : « non vérifié » d'aujourd'hui, `cal.decharge.non_verifie`, avec `c` dans `manquants`.
- **Capacité ou courant du moteur absent, plusieurs batteries** : inchangé.

Toutes les règles du 062 s'appliquent donc sans exception nouvelle :

| `c_max` × capacité, comparé à 4 × courant du moteur | Résultat |
|---|---|
| 100 % ou plus | non vérifié |
| de 80 % à moins de 100 % | non vérifié ; **orange** pour une Li-ion, une hélice de moins de 2 pouces ou sans diamètre, un courant ou une hélice trop peu sûrs |
| moins de 80 % | orange |

Résultats, comparateur, résumé et validation lisent le niveau rendu, pas `c` : aucun code à y changer. Poids, temps de vol et « Mes batteries » ne sont pas touchés.

### Fiche, saisie et correction
- **Fiche** : la ligne reste « Taux de décharge (C) : Donnée manquante », la réserve dit pourquoi. `c_max` n'a pas de ligne : affiché à côté, il serait recopié comme un taux continu. L'alerte donne le chiffre.
- **Saisie** : pas de nouveau champ. L'aide actuelle demande déjà la valeur continue ; une pièce du pilote sans `c` reste « non vérifié ».
- **Correction** : ajouter `c_max` à `NON_CORRIGEABLES` (`src/pieces/correction.ts`) et une ligne datée dans l'ADR 0012. Corriger `c` marche comme avant ; le vider rétablit la règle ci-dessus.

### Sauvegarde
**Version de format inchangée (2), aucune migration de base.**
- Le champ est facultatif : les anciennes sauvegardes restent valables. `reference-v1.json` et `reference-v2.json` ne changent pas.
- L'appli n'écrit jamais `c_max` dans une correction ni dans une pièce ajoutée. Un build ne garde que l'identifiant de la pièce : après import, il profite du champ.
- La copie d'une pièce montée sur un quad peut le contenir ; `instantane` l'accepte déjà. Une ancienne copie sans lui reste telle quelle : la fiche du quad ne contrôle pas la décharge.

## Textes proposés (à valider par le PO)
Les alertes existantes `cal.decharge.insuffisante` et `cal.decharge.insuffisante_li_ion` sont **réutilisées sans changement**, avec `c` = `c_max` : « Ta batterie annonce environ 127,5 A (850 mAh × 150C) » reste vrai.

| Clé | Où | Texte |
|---|---|---|
| `cal.decharge.taux_max` (nouveau) | remarque sous l'alerte, toujours entière | Ce C est le plus haut annoncé pour cette batterie, sans preuve qu'elle le tienne en continu. L'écart réel est peut-être plus grand. |
| `cat.reserve.decharge_non_confirmee` (nouveau) | fiche de la pièce | Taux de décharge (C) non indiqué : rien ne confirme que le chiffre annoncé est un taux continu. Ne l'entre pas comme une valeur continue. |
| `cat.reserve.decharge_max` | fiche de la pièce | inchangé |

Le texte proposé au 064 (« la page ne dit pas si… ») serait faux pour une page non relue ; « rien ne confirme » est vrai dans tous les cas.

## Données
D'après les remarques et fiches du dépôt, **aucune page à relire**. `verifie_le`, noms et identifiants inchangés.

**Réserve `decharge_max` déjà posée : ajouter `c_max` (23 GEPRC)**

| Batteries | `c_max` |
|---|---|
| Storm (12, 4S et 6S, de 1050 à 2000 mAh) | 120 |
| Storm2.0 (10, dont la 6S 2200) | 150 |
| Storm 6S 3300 | 95 |

Le chiffre de chaque remarque fait foi.

**`c_max` et `decharge_non_confirmee` (14)**

| Batterie | `c_max` |
|---|---|
| Tattu R-Line V5 6S 2200 et 5S 2200 | 150 |
| CNHL Pizza 6S 2200 | 120 |
| iFlight Fullsend 6S 3300 | 95 |
| GEPRC Storm 6S Li-ion 4000 et 8000 | 15 |
| iFlight Fullsend 6S Li-ion 4000 (17,5C ou 10C) et 8000 | 17,5 |
| iFlight Fullsend 6S Li-ion 5000 | 25 |
| Auline VTC6 6S Li-ion 3000 (30 A ÷ 3 Ah) | 10 |
| TheFPV V3 6S 2000 (100C ou 120C) | 120 |
| TheFPV V3 4S 1500 (« labelled as 120C », 041-7) | 120 |
| TheFPV V3 6S 1100 (« labelled as 100C » sur la page, 120c dans l'adresse) et 6S 850 (120c dans l'adresse seule) | 120 |

Remarques à compléter : Auline, « C maximal calculé : 30 A ÷ 3 Ah = 10. » ; les trois dernières TheFPV, écrire le chiffre de 120C.

**Taux retirés par le 064 (25)** : `c_max` = le taux retiré, même réserve. Une batterie dont le 064 a gardé `c` n'a pas de `c_max`.

**Sans `c_max` (7)** : SMC RS 6S 1400 et TheFPV V3 6S 3000 (aucun chiffre) ; CNHL Li-ion 5000 et 6350, Flywoo Li-ion 3000 (chiffre des cellules, ou aucun) ; Dogcom Li-ion 8000 et 10000 (croisière conseillée).

Changer `versionCatalogue` dans les neuf fichiers.

## Fichiers
- **Code** : `src/catalogue/schema.ts` et `verification.ts`, `src/domaine/modele/piece.ts`, `src/domaine/compatibilite/electrique.ts`, `src/pieces/correction.ts`, `src/ui/builds/compatibilite.ts` (`PHRASES_VISIBLES`, texte entier), `src/i18n/fr.json`, `donnees/*.json`.
- **Docs** : `catalogue.md` (champ, réserves, règles « C calculé » et « sans continu »), `besoins.md` (CAL-5, contrôle 8), `sources.md` (« Décharge de la batterie »), `design/maquettes-013-015.md` §8 (comparé par un test), `design/maquettes-016-018.md` §4, ADR 0012.
- **Tests dont l'attente change** :
  - `catalogue-batteries-041-7`, `catalogue-batteries-longue-distance-041-16` et ceux du 064 : « toujours non vérifié » devient « jamais ok, orange si le maximum ne suffit pas » ; `VALEURS` du 041-16 reçoit `c_max` ;
  - `verification.test.ts` : `decharge_max` demande `c_max` ;
  - `saisie.test.ts` : `c_max` rejoint les champs non saisis ;
  - `textes-compatibilite.test.ts` : un exemple qui donne la remarque.

## Critères
- [x] Moteur à 40 A (160 A en tout), lipo 1000 mAh, 5 pouces, sans `c` : `c_max` 127 orange avec la remarque ; 128, 159, 160 et 250 « non vérifié », texte d'aujourd'hui, `c` demandé.
- [x] Même build en Li-ion : 159 orange, texte Li-ion et remarque ; 160 « non vérifié ». Hélice de moins de 2 pouces : 159 orange.
- [x] R-Line V5 4S 850 avec 160 A demandés : orange, 127,5 A et 150C affichés.
- [x] Sur tout le catalogue, chaque batterie avec `c_max` et chaque moteur, avec plusieurs hélices : orange **si et seulement si** le même chiffre mis dans `c` donne orange ; sinon « non vérifié ». Jamais « ok ».
- [x] Avant et après, sur les mêmes montages : seuls changements, « non vérifié » vers orange, et seulement pour ces batteries. Nombres écrits ici.
- [x] `c` présent avec `c_max` : résultat identique à `c` seul. Plusieurs batteries : résultat inchangé.
- [x] Catalogue : `c` et `c_max` ensemble, `c_max` sans réserve, réserve sans `c_max`, deux réserves, 0,9 et 251 : refusés.
- [x] `c_max` se retrouve dans la remarque de chaque batterie (en ampères pour l'Auline) ; les 7 batteries sans chiffre sont listées par un test.
- [x] Le pilote corrige `c` sur une batterie avec `c_max` : correction acceptée, puis vidée, l'alerte revient. `c_max` jamais écrit dans la correction.
- [x] Sauvegardes de référence v1 et v2 importées sans nouveau manque ; aller-retour identique avec une correction de `c` et un quad dont la batterie a `c_max`.
- [x] Recherche par taux : voir la réponse 4.
- [x] Captures nuit et terrain, 412 et 320 police × 2 : alerte avec remarque, fiche avec la nouvelle réserve : faites en rendu web. **Non vérifié sur appareil.**

## Risques
- **Règle d'exclusion mise dans le schéma** : les corrections de `c` seraient ignorées. Un critère le couvre.
- **Alertes en plus sur les Li-ion** : elles n'ont pas le palier de 80 %, l'orange sera fréquente. C'est voulu, à faire relire par le pilote expérimenté.
- **Le pilote entre lui-même 150C** : un « ok » reste possible, comme aujourd'hui (question 3).
- **Sauvegarde récente ouverte dans une version d'avant ce ticket** : les caractéristiques de la batterie montée sur un quad s'y diraient manquantes, sans perte de données. Sans effet si le ticket passe avant la première version diffusée.

## Pas de découpage, pas d'ADR
La règle du catalogue lie le champ, la réserve et les données : les séparer obligerait à l'assouplir puis à la resserrer. Un champ facultatif de plus ne change pas la structure ; une ligne dans l'ADR 0012 suffit.

## Questions au PO
1. **De 80 à 100 % du maximum, « non vérifié » ou orange ?** Proposition : « non vérifié », comme au 062. Le chiffre annoncé est peut-être continu, et la même batterie ne doit pas être jugée plus durement que si sa page l'écrivait.
2. **Textes** : valider la remarque et la réserve ci-dessus, et l'absence de `c_max` sur la fiche. Proposition : oui.
3. **Pilote qui entre un C sur une batterie avec `c_max`** : proposition, sa valeur l'emporte, comme pour toute correction (ADR 0012). La réserve l'a prévenu.

## Réponses aux questions (chef de projet, sur délégation du porteur, 2026-12-27) [P]
1. **De 80 à 100 % du maximum** : « non vérifié », comme au 062.
2. **Textes** `cal.decharge.taux_max` et `cat.reserve.decharge_non_confirmee` : validés tels quels. `c_max` n'est pas affiché sur la fiche.
3. **C entré par le pilote** : sa valeur l'emporte, comme pour toute correction.
4. **Recherche** (revue du 064) : le taux n'est plus dans le nom, donc « r-line v5 150c » ne trouve plus rien. La recherche du catalogue compare aussi `c_max` écrit comme sur l'étiquette (« 150C »), dans la liste comme dans le choix d'une pièce. Le chiffre n'est pas affiché ; la réserve de la fiche explique. Critères : « 150c », « r-line v5 150c », « fullsend 150c » et « auline 120c » retrouvent au moins les batteries d'avant le 064.
5. **`versionCatalogue`** : même date dans les neuf fichiers, celle du jour. Elle couvre aussi les lots du 2026-12-27 (041-12, 041-15, 041-16, 041-18, 064).

À faire relire par le pilote expérimenté avant la publication, avec les autres valeurs [P]. **2026-12-28 (069)** : calcul accepté par le porteur, pilote, Li-ion et whoops compris.

## Réalisation (2026-12-27)
**Non vérifié sur appareil.**

### Fait
- Champ, contrôles, règle, correction, textes et docs comme décidé plus haut. Données : 62 `c_max` (23 `decharge_max`, 39 `decharge_non_confirmee` : 14 et les 25 du 064). Sept batteries sans aucun chiffre, listées par un test.
- Remarques complétées : Auline VTC6, TheFPV V3 4S 1500, 6S 850 et 6S 1100.
- Recherche : une seule fonction, `texteCherchable` (`src/catalogue/chargeur.ts`), pour la liste et le choix d'une pièce (`src/pieces/index.ts`, en plus des fichiers prévus).
- `versionCatalogue` : 2026.12.25 → 2026.12.27 dans les neuf fichiers. Elle est affichée dans « À propos » et écrite dans l'export ; aucun code ne la compare à l'import.

### Deux chiffres publiés : tranché
**Chef de projet, 2026-12-27** : `c_max` prend le plus haut des chiffres publiés, sur la page, dans son titre ou dans son adresse, comme pour la TheFPV V3 6S 2000. Le premier rendu mettait 100 à la **TheFPV V3 6S 1100**, d'après la phrase « labelled as 100C » ; elle passe à **120**, d'après l'adresse. La **6S 850** garde 120, d'après l'adresse seule. Leur remarque le dit.

### Avant et après
Script lancé avec le code et les données des deux versions, sur 876 292 montages (batterie, moteur qui accepte son S, hélice, une taille commune aux trois) :

| Décharge | Avant | Après |
|---|---|---|
| ok | 192 715 | 192 715 |
| non vérifié | 553 860 | 490 676 |
| orange | 129 717 | 192 901 |

Chiffres refaits par la revue, TheFPV 6S 1100 à 120C. Seul changement : 63 184 montages, de « non vérifié » à orange, sur 59 des 62 batteries (30 659 pour les 25 du 064). Aucune batterie sans `c_max` ne change.

Sans filtre de taille ni de S, 62 batteries × tous les moteurs × toutes les hélices : 3 436 412 montages, 570 378 oranges, **0 ok**, aucun écart avec le même chiffre mis dans `c`.

| Recherche | Avant le 064 | Avant le 065 | Après |
|---|---|---|---|
| 150c | 42 | 24 | 54 |
| r-line v5 150c | 10 | 0 | 12 |
| fullsend 150c | 3 | 0 | 3 |
| auline 120c | 2 | 0 | 2 |

Aucune batterie trouvée avant le 064 ne manque.

### Captures
Rendu web (`docs/tests.md`, « Voir le rendu sans téléphone »), nuit et terrain, 412 et 320 avec les textes × 2 : alerte lipo, alerte Li-ion, fiche de la R-Line V5 6S 850, recherche « r-line v5 150c ». Remarque et réserve entières, rien ne dépasse en largeur. Images non versionnées, à montrer au porteur.
- Le web n'a pas de réglage de police : les textes ont été doublés dans la copie jetable, pas les champs de saisie. Ce n'est pas le rendu d'Android.
- `react-native-web` : prendre la version attendue par Expo (0.21) ; avec la 0.22, l'export échoue.

### Tester
`npx jest taux-maximum-065`. Sur l'appareil : build avec moteur Axisflying C227 2207 1960KV, hélice Gemfan MCK 51466 et R-Line V5 6S 850 → « À vérifier », 127,5 A pour 170,96 A, puis la remarque.

### Résultats
`--maxWorkers=1` : catalogue, domaine et outillage 97 suites, 5 581 tests ; textes, sauvegarde, pièces et logique d'écran 47 suites, 1 611 tests ; écrans touchés 10 suites, 270 tests. Tout est vert, types et lint sans erreur. Suite complète, export mobile et `expo-doctor` non lancés (CI).

Contre-épreuves : huit défauts introduits un par un (« ok » rendu, `c_max` avant `c`, taux non demandé, ordre des remarques, `c_max` corrigeable, recherche sans taux, chiffre faux, réserve oubliée), au moins un test échoue à chaque fois. Tout est annulé.

### Pour la revue
- L'orange affiche aussi le taux continu comme donnée manquante : c'est voulu (`c` reste dans `manquants`).
- Le test du domaine change d'hélice à chaque couple au lieu de les passer toutes, pour rester court ; le script ci-dessus les a toutes passées.
- Li-ion : alertes fréquentes, à faire relire par le pilote expérimenté.

## Revue + QA (2026-12-27)

**Verdict : vert.** Aucun « ok » ni niveau moins sévère grâce à `c_max`. Une donnée corrigée selon la décision ci-dessus. **Non vérifié sur appareil.**

### Vérifié
| Point | Résultat |
|---|---|
| Sécurité, règle réécrite et code de `develop` comme second témoin | 62 batteries × tous les moteurs × toutes les hélices, plus une hélice sans diamètre : 3 452 470 montages, 573 663 oranges, le reste « non vérifié », **0 ok, 0 écart**. `c` toujours demandé ; hors orange, réponse identique à celle de `develop` |
| Avant et après | 876 292 montages : 63 184 passent de « non vérifié » à orange, rien d'autre |
| Données, champ par champ | 264 batteries, même ordre. Seuls changent `c_max` (62), les réserves (39 ajouts) et quatre remarques ; `c` et noms inchangés. Dans les huit autres fichiers, seule la version change |
| Chiffre et réserve | relus contre les remarques et les citations des fiches 041-7, 041-16 et 064 ; sept batteries sans chiffre confirmées. Aucune autre adresse de page ne donne plus que `c_max` |
| Fuites | fiche, choix, formulaire et quad lisent une liste fixe de champs, sans `c_max` ; poids et temps de vol ne le lisent pas. Il n'est que dans l'alerte, la recherche et la copie d'une pièce montée |
| Sauvegarde | v1, v2 et aller-retour verts. Quad d'avant le ticket et correction de `c` importés tels quels ; correction vidée : l'alerte revient |
| Recherche | tableau ci-dessous ; 1 251 mots essayés, aucun changement hors batteries ; 0,03 ms par recherche, comme avant |
| Version | 2026.12.27 dans les neuf fichiers ; affichée dans « À propos », écrite dans l'export, jamais comparée |
| Textes et lecteur d'écran | mot pour mot ceux de la fiche ; alerte et remarque lues d'un seul tenant ; « 1 à vérifier » dans les résultats et la comparaison |
| Captures du développeur | les vingt regardées, nuit et terrain, 412 et 320 : textes entiers, rien de coupé |

| Recherche | Avant le 065 | Après | En plus |
|---|---|---|---|
| 150c, 150C | 24 | 54 | 30 batteries |
| 150 C | 39 | 70 | 31 batteries |
| 150 | 50 | 80 | 30 batteries à 150C |
| 120 | 43 | 66 | 23 batteries à 120C |
| 15 | 80 | 106 | 26 batteries, à 15C ou 150C |
| r-line v5 150c | 0 | 12 | 12 batteries |

### Remarques
**Bloquant** et **important** : aucune.

**Mineur**
- M1. « 150 C », avec une espace, cherche « 150 » et « c » séparément : des 1500 mAh et sept moteurs sortent aussi. Déjà vrai avant ; aucune batterie voulue ne manque.
- M2. « 10c » trouve l'Auline VTC6, dont l'étiquette dit 30 A : son taux est calculé. Sans conséquence.
- M3. L'alerte de l'Auline dit « le plus haut annoncé » pour ce taux calculé. Le courant affiché, 30 A, est bien celui de la page.

### Fait pendant la passe
- TheFPV 6S 1100 à 120C, remarques des 6S 1100 et 6S 850, règle dans `docs/catalogue.md`.
- Le test des données compare aussi `c_max` au taux écrit dans l'adresse de la page.
- Ajoutés : `tests/sauvegarde/taux-maximum-065-revue.test.ts` (12 tests) et `tests/ui/taux-maximum-065-revue.test.tsx` (1).

### Contre-épreuves
Quatre, annulées ensuite, au moins un test échoue à chaque fois : « ok » rendu grâce au maximum, 100C remis sur la 6S 1100, mot de trop dans le texte cherché, remarque retirée de l'alerte.

### Résultats
Types et lint sans erreur. `--maxWorkers=1` : catalogue et domaine 61 suites, 4 150 tests ; sauvegarde, pièces, quads, textes et logique d'écran 86 suites, 2 815 tests ; écrans touchés 19 suites, 508 tests. **Tout est vert**, aucune suite au-dessus de 20 s. Suite complète, export et `expo-doctor` non lancés (CI).

### Non vérifié
Appareil, TalkBack et VoiceOver réels, vraie police agrandie d'Android. Captures non refaites. Pages en ligne non relues : seules les citations des fiches l'ont été.
