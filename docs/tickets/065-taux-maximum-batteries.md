# 065 — Garder le taux maximal publié d'une batterie, et alerter s'il ne suffit pas

- Taille : M (peu de code, une soixantaine de batteries à compléter) — Écran : oui (une remarque, une réserve) — US : CAL-5, CAT-1
- Dépend de : **064 fusionné** (liste finale des taux retirés), 062, 043
- Statut : **prêt** (2026-12-27), à commencer une fois le 064 fusionné. **Avant la publication publique.**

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

- Deux chiffres sur la page : prendre le plus haut.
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
| TheFPV V3 4S 1500, 6S 850, 6S 1100 (« labelled as 120C », 041-7) | 120 |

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
- [ ] Moteur à 40 A (160 A en tout), lipo 1000 mAh, 5 pouces, sans `c` : `c_max` 127 orange avec la remarque ; 128, 159, 160 et 250 « non vérifié », texte d'aujourd'hui, `c` demandé.
- [ ] Même build en Li-ion : 159 orange, texte Li-ion et remarque ; 160 « non vérifié ». Hélice de moins de 2 pouces : 159 orange.
- [ ] R-Line V5 4S 850 avec 160 A demandés : orange, 127,5 A et 150C affichés.
- [ ] Sur tout le catalogue, chaque batterie avec `c_max` et chaque moteur, avec plusieurs hélices : orange **si et seulement si** le même chiffre mis dans `c` donne orange ; sinon « non vérifié ». Jamais « ok ».
- [ ] Avant et après, sur les mêmes montages : seuls changements, « non vérifié » vers orange, et seulement pour ces batteries. Nombres écrits ici.
- [ ] `c` présent avec `c_max` : résultat identique à `c` seul. Plusieurs batteries : résultat inchangé.
- [ ] Catalogue : `c` et `c_max` ensemble, `c_max` sans réserve, réserve sans `c_max`, deux réserves, 0,9 et 251 : refusés.
- [ ] `c_max` se retrouve dans la remarque de chaque batterie (en ampères pour l'Auline) ; les 7 batteries sans chiffre sont listées par un test.
- [ ] Le pilote corrige `c` sur une batterie avec `c_max` : correction acceptée, puis vidée, l'alerte revient. `c_max` jamais écrit dans la correction.
- [ ] Sauvegardes de référence v1 et v2 importées sans nouveau manque ; aller-retour identique avec une correction de `c` et un quad dont la batterie a `c_max`.
- [ ] Recherche par taux : voir la réponse 4.
- [ ] Captures nuit et terrain, 412 et 320 police × 2 : alerte avec remarque, fiche avec la nouvelle réserve. Essai sur l'appareil, sinon « Non vérifié sur appareil ».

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

À faire relire par le pilote expérimenté avant la publication, avec les autres valeurs [P].
