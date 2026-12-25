# BUG-010 — Suite complète parfois rouge : tests qui dépassent 5 s

- Trouvé le 2026-12-25 pendant la revue + QA du 041-4, hors de son périmètre.
- Gravité : faible pour le pilote (aucun effet dans l'appli), gênante pour l'équipe : une CI rouge sans vraie erreur.
- Statut : **terminé** (2026-12-25), revue + QA verte

## Constat
Lancée seule, la suite complète échoue parfois sur « Exceeded timeout of 5000 ms », jamais au même endroit :

| Branche | Passes complètes | Rouges | Test |
|---|---|---|---|
| `qa/041-4-vtx` | 5 avec le nouveau test | 2 | `tests/domaine/robustesse-contre-verification.test.ts`, « import : ces lignes sont écartées… » (relevé une fois, nom non relevé la première) |
| `develop` (f19645c) | 3 | 1 | `tests/ui/appli.test.tsx`, « affiche les quatre onglets… » |

Rejoués seuls, ces fichiers passent. Dans le premier, « 4 000 tableaux abîmés au hasard » prend déjà 4,4 à 4,8 s seul, sur les deux branches : très près de la limite.

## Attendu
- [x] Délai plus large pour ces tests, ou tirages moins nombreux, sans perdre les cas couverts : tests allégés, aucun tirage retiré.
- [x] Dix passes complètes de suite sans dépassement.

## Réalisation (2026-12-25)
Aucun fichier de `src` modifié, aucune bibliothèque ajoutée.

### Cause
- Un test **synchrone** ne dépasse jamais le délai de Jest : essai fait, 6 s de calcul passent. « 4 000 tableaux abîmés » ne pouvait donc pas échouer ainsi. Seul un test **asynchrone** le peut.
- Les deux tests cités sont asynchrones et courts (0,1 s), mais payaient un premier chargement : sql.js pour « import… », tous les modules de l'appli pour « quatre onglets ». `f19645c` n'avait pas encore `prechargerAppli()` (ajouté au 013).
- Les gros tirages occupaient tous les cœurs au même moment et ralentissaient ces chargements.
- Cause **probable** : aucun rouge en 3 passes sur `develop` f7f8342, dont 2 en même temps. Le défaut n'a pas été reproduit.

### Ce qui a changé
Mêmes graines et mêmes nombres de tirages partout.

| Fichier | Allègement | Pourquoi c'est équivalent |
|---|---|---|
| `tests/baseSqlJs.ts` | sql.js chargé dans un `beforeAll` (30 s) | rien de vérifié ne change |
| `fiches-catalogue` | premier rendu dans un `beforeAll` (30 s) | chaque pièce garde son test |
| `doublons-revue`, `temps-vol-revue`, `charge-robustesse`, `revue-robustesse`, `robustesse-revue` | `expect` appelé seulement en cas d'écart | mêmes comparaisons, même message en cas d'échec ou presque |
| `compatibilite-regles`, `courant-moteur-po`, `robustesse-revue` | appel direct des contrôles comparés | `controlerCompatibilite` ne fait que les appeler puis les trier ; le résultat des autres était jeté |
| `structure-abimee` | calculs comparés seulement | les contrôles étaient refaits sans être lus. Une exception dans prix, poids ou temps du build **intact** n'est plus cherchée ici ; les autres tests de ces calculs la verraient |
| `charge.test` | 2 tests de 1 024 suites coupés en 8 de 256, délai de 5 s | toujours les 1 024 suites, par première action |
| `horloge-dereglee`, 600 suites | base neuve toutes les 50 suites | chaque suite n'utilise que sa batterie ; `lister` relisait tout le parc |
| `horloge-dereglee`, pause | 10 ou 12 ouvertures au lieu de 16 pour les réglages 1 et 2 | la suite répète le même rythme ; l'écart maximal exact est toujours atteint |
| `revue-robustesse`, 150 bases | après chaque action, les 3 tables qu'elle écrit ; les 12 tables à la fin | une écriture ailleurs reste visible à la fin |
| `robustesse-contre-verification` | chaque poids calculé une fois | deux mesures égales donnaient deux fois le même calcul |
| `pieces-revue` | texte d'erreur construit seulement en cas d'échec | il ne servait qu'à l'échec |

**Contre-épreuves** : 23 défauts mis un par un dans `src`, anciens et nouveaux tests lancés sur chacun. 19 détectés par les deux, 4 par aucun des deux (le code a une seconde garde). Aucun défaut vu avant n'est manqué maintenant. `git diff` de `src` vide ensuite.

### Durées
Suite complète : 44 à 47 s avant ; 24,5 à 38,4 s après (médiane 27 s).

| Test | Avant, suite complète | Après, médiane des dix passes | Après, pire |
|---|---|---|---|
| 150 bases (délai 60 s) | 18 à 24 s | 13,3 s | 16,6 s |
| 300 suites de 25 actions (60 s) | 12 à 18 s | 10,9 s | 12,9 s |
| 4 000 fichiers de doublons (synchrone) | 16 à 23 s | 10,7 s | 12,8 s |
| 40 000 builds (synchrone) | 15 à 16 s | 11,8 s | 12,5 s |
| 4 000 tableaux abîmés (synchrone) | 12 s | 10,5 s | 12,2 s |
| 6 000 builds (synchrone) | 16 à 23 s | 9,6 s | 11 s |
| 600 suites, horloge (60 s) | 16 à 23 s | 8,4 s | 9,6 s |
| 5 000 builds, temps de vol (synchrone) | 9 à 10 s | 6,7 s | 7,3 s |
| courant moteur, 2 × 20 000 (synchrone) | 9 à 12 s | 2,8 s | 3 s |
| contrôle 4, 20 000 (synchrone) | 8 à 11 s | 1,9 s | 2,9 s |
| suites de 5 actions (5 s) | 5 à 9 s | 1,1 s | 1,9 s |

Des tests restent donc **au-dessus de 1,5 s** : des tirages au hasard, la pause de `horloge-dereglee`, les corrections de `pieces-revue` et, dans les pires passes, « chaque champ ». Les réduire encore demanderait de retirer des tirages, donc des cas. Tous sont synchrones ou ont 60 s, sauf les suites de 5 actions (1,9 s au pire pour 5 s).

### Dix passes de suite
D'autres agents pouvaient compiler en même temps. 3 853 tests sur 3 853 à chaque passe, 0 échec, 0 dépassement.

| Passe | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Durée (s) | 25,2 | 24,5 | 38,4 | 34,4 | 27,7 | 26,9 | 26,8 | 27,4 | 26,4 | 37,9 |
| « import… » (ms) | 80 | 72 | 70 | 139 | 102 | 88 | 85 | 88 | 79 | 93 |
| « quatre onglets » (ms) | 63 | 52 | 57 | 53 | 64 | 62 | 62 | 69 | 63 | 69 |

3 853 au lieu de 3 847 : le découpage de `charge.test` ajoute 6 tests.

### Pour la revue
- Aucun calcul de `src` n'est lent pour le pilote : moins de 0,1 ms par temps de vol. `lireLignes` est relu à chaque `pieceDuRole` et pèse environ 40 % de ces tests ; rien à corriger pour l'appli.
- « chaque champ » et `fiches-catalogue` gardent leur délai de 60 s, sans être des tirages : le retirer remettrait un risque de rouge quand le catalogue grandit.
- Rien de visible dans l'appli : pas d'essai sur appareil.

## Revue + QA (2026-12-25)
**Verdict : vert.** Aucun point bloquant ni important. Seuls `tests/` et `docs/` changent ; `develop` (BUG-009) fusionné sans conflit.

### Les trois réductions
30 modifications du code de production, une à la fois, passées sur l’ancienne et la nouvelle version des trois tests, puis code restauré. Celles vues par aucun des deux ne viennent pas de ce ticket ; je n’ai pas cherché si d’autres tests les voient.

| Fichier | Vues par les deux | Vues par aucun | Perdues par la nouvelle version |
|---|---|---|---|
| `horloge-dereglee` (13) | 10 | 2 | 1 : parc coupé à 200 batteries |
| `revue-robustesse` (10) | 7 | 3 | 0 |
| `structure-abimee` (7) | 6 | 1 | 0 |

- Pause : délai, écart et pause les plus longs sont identiques avec le nombre d'ouvertures réduit, avec 16 et avec 30.
- `structure-abimee` : la fiche disait les exceptions sur un build intact couvertes ailleurs. C'est vrai pour le temps de vol, **faux pour le prix et le poids avec deux batteries** : les tests de `tests/domaine` et `src/domaine` ne voient pas une exception dans ce cas.

### Boucles où `expect` n'est appelé qu'en cas d'écart
- Elles échouent bien : 9 modifications détectées, au moins une dans chacun de ces fichiers : `compatibilite-regles`, `courant-moteur-po`, `robustesse-revue`, `temps-vol-revue`, `doublons-revue`, `charge` et `charge-robustesse`. Seule la marge ESC ramenée de 20 à 10 % échappe à `robustesse-revue`, comme avant ce ticket : ses courants tirés n’ont aucun rapport entre 1,1 et 1,2. `compatibilite-regles` et `courant-moteur-po` voient déjà 19 %.
- Boucle vidée : 14 cas sur 17 détectés. Passaient en silence : `charge.test` (suites de 5 actions), `revue-robustesse` (8 actions, et « chaque champ »).

### Mineur, corrigé dans la passe (tests seulement, deux commits)
1. Compteur de fin dans les trois boucles ci-dessus : vidées, elles échouent maintenant.
2. Prix et poids du build intact de nouveau calculés dans `structure-abimee`.
3. Nouveau test dans `depots.test.ts` : un parc de 600 batteries est listé en entier (moins de 0,1 s).

Les trois pertes sont de nouveau détectées (vérifié par modification du code).

### Passes complètes, de suite
82 suites, 3 859 tests, 0 échec et 0 dépassement à chaque passe.

| Passe | 1 | 2 | 3 | 4 | 5 (pendant l'export) |
|---|---|---|---|---|---|
| Durée (s) | 23,5 | 23,9 | 23,4 | 23,9 | 38,3 |
| 150 bases (s, délai 60 s) | 11,1 | 11,5 | 11,3 | 11,8 | 17,1 |

Types et lint sans erreur, expo-doctor 20/20, export Android et iPhone réussi.

### Non vérifié
- Durées sur la CI : mesures faites sur le poste seulement.
- Appareil : sans objet, rien de visible ne change.
