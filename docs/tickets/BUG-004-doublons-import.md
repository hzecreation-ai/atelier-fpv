# BUG-004 — Import : batterie en double avec deux états, identifiant `__proto__`

- Trouvé le 2026-12-25 pendant la revue + QA du ticket 011 (remarques I1 et M1), reproduit en test, non essayé sur appareil.
- Gravité : **importante (sécurité batterie)**, mais rare : il faut un fichier modifié à la main, mal fusionné ou piégé. Rien n'appelle encore l'import.
- Taille : S — Écran : non — US : SAV-2. Dépend de : 011. **À passer avant le 031.**
- Branche : `fix/BUG-004-doublons-import`
- Statut : **corrigé** (2026-12-25), revue + QA verte ; m1 (fiche à préciser) et m2 (codes qui ne diffèrent que par la casse) à voir par le PO avec le 031

## Constats
1. **Batterie en double (I1).** Même batterie deux fois, « bonne » puis « gonflée » : la première ligne est gardée, donc l'appli la montre « Bonne ». De même, un état illisible suivi d'un doublon « bonne » donne « Bonne ». Le pilote pourrait recharger une batterie gonflée.
2. **`__proto__` (M1).** Un quad avec cet identifiant est importé, puis toute sauvegarde avec sa photo échoue.

## Règle du PO (2026-12-25) [P]

### Batteries en double
- **Même batterie** : deux lignes avec le même identifiant valable **ou** le même code valable. Le lien se suit de proche en proche : si A et B ont le même identifiant, et B et C le même code, les trois vont ensemble.
- La comparaison porte sur les lignes **du fichier, avant tout tri** : une ligne « gonflée » compte même si elle doit être écartée pour une autre raison (capacité illisible, par exemple).
- **États tous lisibles et identiques** : règle actuelle, la première ligne valable est gardée, les autres sont écartées et notées.
- **Au moins deux états différents, ou au moins un état illisible ou absent** : **toutes** les lignes sont écartées, avec leur historique, et notées. L'ordre des lignes ne change jamais le résultat.
- On ne garde pas non plus l'état le plus grave : ce serait deviner. Le pilote est prévenu par `sauvegarde.manque.batterie`, qui lui demande de vérifier l'état avant de recréer la batterie.
- Manque : un par ligne écartée, `table` « batteries », `champ` « etat », `effet` « ligne_ecartee », avec le numéro de la ligne.
- Le reste du fichier est importé normalement. Même tri à l'export, où le cas ne peut pas se produire (la base refuse les doublons).
- Les autres tables ne changent pas : première ligne gardée.

### Identifiant `__proto__`
- Refusé comme identifiant : la ligne est écartée et notée, avec celles qui en dépendent. Dans un renvoi facultatif (quad d'un cycle), le champ est vidé.
- Dans le manque, `id` vaut `null`.
- `constructor`, `toString` et les autres noms de ce genre restent des identifiants ordinaires : l'aller-retour doit marcher, photo comprise.
- Pas de nouvelle version du format : l'appli ne crée que des UUID et aucun fichier n'est diffusé.

## Cas à tester
| Batteries du fichier | Attendu |
|---|---|
| même identifiant et même code, « bonne » puis « gonflee » | les deux écartées, 2 manques, cycles et événements écartés |
| le même, dans l'ordre inverse | identique |
| « Gonflée » (illisible) puis « bonne » | les deux écartées |
| « bonne » puis état absent | les deux écartées |
| « gonflee » et « retiree » | les deux écartées |
| identifiants différents, même code, « bonne » et « gonflee » | les deux écartées, avec l'historique des deux |
| même identifiant, codes différents, « bonne » et « a_surveiller » | les deux écartées |
| « gonflee » avec une capacité illisible, puis « bonne » valable | les deux écartées |
| A et B même identifiant, B et C même code ; A et B « bonne », C « gonflee » | les trois écartées |
| « bonne » et « bonne », même identifiant et même code | la première gardée avec son historique, 1 manque |
| « gonflee » et « gonflee » | la première gardée, « gonflee » |
| deux codes illisibles identiques, identifiants différents | pas liées ; chacune écartée pour son code |
| une autre batterie du fichier, sans doublon | intacte dans tous les cas |
| `derniere_sauvegarde`, dès qu'un doublon est trouvé | effacée, comme pour tout manque |
| quad `__proto__` avec pièces, historique et cycle | quad, pièces et historique écartés ; cycle gardé sans quad ; l'export suivant réussit |
| quad `constructor` avec photo | gardé, aller-retour identique |

## Critères d'acceptation
- [x] Tous les cas ci-dessus en tests ; les 3 `it.failing` de `tests/sauvegarde/revue-robustesse.test.ts` deviennent des `it`.
- [x] Les tests existants de `tests/sauvegarde` restent verts, `reference-v1.json` non modifié.
- [x] `npm run verifier` passe.

## Textes
Aucun texte à ajouter dans ce ticket. Ceux de l'écran sont dans la fiche 011, « Pour le ticket 031 » : M4 y est tranché, et `sauvegarde.manque.batterie_double` y est ajouté pour un doublon sans conflit.

## Réalisation (2026-12-25)
- `src/sauvegarde/doublons.ts` : repère les groupes de batteries en double sur les lignes du fichier, avant le tri, et rend celles à écarter toutes.
- `src/sauvegarde/tri.ts` : ces lignes ne sont pas retenues, donc leur historique est écarté et noté par la règle déjà en place pour les liens.
- `src/sauvegarde/format.ts` : `__proto__` refusé dans tous les identifiants et renvois ; `null` dans le manque.
- `fr.json` non modifié, comme demandé dans « Textes ».
- Tests : `tests/sauvegarde/doublons-batteries.test.ts` (28 tests), tous les cas du tableau. Les conflits sont essayés dans tous les ordres, jusqu'à quatre lignes, plus une chaîne de 3 000 lignes. À chaque essai de batterie en double : lignes perdues toutes comptées, aucun lien orphelin, autre batterie intacte, `derniere_sauvegarde` effacée.
- `revue-robustesse.test.ts` : 3 `it.failing` devenus `it`. Durée : 34 s avant, 16 à 23 s après selon la charge du PC. Aucun cas retiré : chaque fichier abîmé est toujours analysé et contrôlé. Seule l'écriture en base est sautée quand les données à écrire sont exactement celles déjà importées dans le même test. Les comparaisons égales passent par un raccourci.

### Résultats (Windows)
- `npm run verifier` : passe, `expo-doctor` 20/20. 55 suites, 1 926 tests verts, 6 sautés (aucun dans `tests/sauvegarde`). 100 % des lignes de `src/sauvegarde`.
- 11 contre-épreuves détectées, dont 4 par la suite de robustesse accélérée ; code restauré.

### Comment tester
`npx jest tests/sauvegarde`

### Pour la revue
Le nom noté pour l'historique d'une batterie en double est celui de la première ligne qui porte cet identifiant. Il peut donc changer avec l'ordre si les numéros diffèrent ; les données gardées, non.

## Non vérifié
Non vérifié sur appareil : l'import n'est pas encore branché (031).

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucun point bloquant. Relu : `fix/BUG-004-doublons-import` (0acd905), passe faite sur `qa/BUG-004-doublons-import`. Code de production non modifié.

### Commandes (Windows)
- Types et lint : 0 erreur. `expo-doctor` : 20/20. Export Android et iOS : réussi, dossier supprimé.
- Tests : **56 suites, 1 960 tests verts**, 6 sautés (aucun dans `tests/sauvegarde`) ; 34 ajoutés dans `tests/sauvegarde/doublons-revue.test.ts`. 100 % des lignes de `src/sauvegarde`.

### Critères
1. [x] **Doublons** : tous les cas du tableau, plus 4 000 fichiers au hasard comparés à une règle écrite à part (chaînes, identifiants et codes illisibles, capacités illisibles). En cas de conflit, tout le groupe est écarté et noté une fois par ligne ; une ligne gardée a toujours l'état qu'elle avait dans le fichier.
2. [x] **Codes presque identiques** (minuscules, espace avant ou après, retour à la ligne, caractère invisible, « А » cyrillique) : code non valable, la ligne « gonflee » est toujours écartée et nommée, jamais gardée « bonne » (voir m2).
3. [x] Aucun lien orphelin, chaque ligne perdue comptée. `reference-v1.json` non modifié.
4. [x] **`__proto__`** refusé dans les 24 colonnes d'identifiant ou de renvoi des 12 tables, et absent des manques.
5. [x] Les 3 `it.failing` sont devenus des `it`.

### Raccourci de la suite de robustesse : validé
La clé contient tout ce que l'import lit et qui change d'un cas à l'autre : données, photos, présence d'un manque. Sept défauts mis dans l'écriture en base ou dans son accord avec le schéma, chacun essayé avec et sans raccourci :

| Défaut | Avec | Sans | Toute la sauvegarde |
|---|---|---|---|
| réglages jamais effacés | détecté | détecté | détecté |
| cycles jamais effacés | détecté | détecté | détecté |
| une valeur précise refusée | détecté | détecté | détecté |
| schéma plus large que la base | détecté | détecté | détecté |
| batterie perdue sans erreur | détecté | détecté | détecté |
| réécriture identique refusée | 1 échec | 12 échecs | détecté |
| mesure perdue sans erreur | **non détecté** | **non détecté** | **non détecté** |

- Seul le défaut lié à une réécriture identique est moins visible avec le raccourci ; d'autres tests le voient.
- Le dernier défaut ne vient pas du raccourci : la suite, écrite pendant la revue du 011, ne relisait pas la base. **Corrigé dans cette passe** : elle est relue en SQL direct après chaque import, et le défaut est maintenant détecté dans les trois cas.
- Limite : si l'import lit un jour autre chose (le détail des manques, par exemple), l'ajouter à la clé.

### Contre-épreuves de la règle
**10 sur 10 détectées**, code restauré : règle retirée, lien par code, lien par identifiant, proche en proche, états illisibles identiques, conflit non noté, comparaison partielle, identifiant illisible relié, première ligne gardée, `__proto__` admis.

### Remarques
**Bloquant**, **important** : aucune.

**Mineur** :
- **m1 — chaîne sans conflit.** A et B ont le même identifiant, B et C le même code, tous « bonne » : A **et C** sont gardées, car B est écartée avant d'être comparée à C. La fiche dit « la première est gardée, les autres écartées ». Sans danger (états identiques) et rien n'est perdu : préciser la fiche suffit. Comportement figé par un test.
- **m2 — code presque identique et identifiant différent.** Selon la règle, les deux lignes ne sont pas reliées : la « bonne » reste, la « gonflee » est écartée et signalée. Le pilote est prévenu. Au PO de dire si cela suffit.

### Non vérifié
- **Non vérifié sur appareil** (import pas encore branché, 031). CI non exécutée. Thème, police, petit écran : sans objet.
