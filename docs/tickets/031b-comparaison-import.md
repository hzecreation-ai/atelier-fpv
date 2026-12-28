# 031b — Comparer le téléphone et le fichier, garder l'état le plus prudent

- Taille : S — Écran : non — US : SAV-2 (parent 031)
- Dépend de : 011, BUG-004. En parallèle de 031a et du 047 : ne pas toucher à `fichiers.ts`, ni au format, ni aux migrations.
- Branche : `feature/031b-comparaison-import`
- Statut : **terminé** (2026-12-25), revue + QA verte — **Non vérifié sur appareil**

## But
Une vieille sauvegarde ne doit pas remettre « Bonne » une batterie notée gonflée depuis, et le pilote doit pouvoir lire ce qu'il va perdre. Ce ticket fait le calcul et l'écriture ; 031d fait l'écran.

Références : fiche 031, « Règles » ; `docs/design/maquettes-031-033.md` §4.3 et §9, réponse 1.

## Dans ce ticket
1. **Comparaison**, fonction pure : contenu de la base (`lireTout`) et `AnalyseValide` donnent les états de batterie différents et les pertes. Elle rend des données, aucun texte.
2. **État prudent**, dans la transaction de l'import : relire les états d'ici, remplacer, écrire l'état gardé.
3. L'import rend ce qui s'est réellement passé, pour le bilan : états gardés, états illisibles, batteries gonflées disparues.

## Règles

### État de batterie [P]
- **Même batterie** : même identifiant **ou** même code de QR. Le numéro ne compte pas : deux batteries peuvent avoir le même.
- Le tableau des 16 cas est dans la fiche 031. En bref : l'état d'ici est gardé s'il est plus grave (Bonne, puis À surveiller, puis Retirée, puis Gonflée). Gonflée l'emporte sur Retirée dans les deux sens depuis le BUG-041 (2026-12-28) ; avant, celui du fichier valait.
- Deux batteries d'ici pour une seule du fichier : la plus grave compte. Un état lisible l'emporte sur un état illisible.
- **État gardé** : `etat` et `modifie_le` changent, et un événement `etat` est ajouté, à la date de l'import. Le reste de la batterie vient du fichier, sauf la charge d'une gonflée.
- **Charge d'une gonflée** (BUG-042, 2026-12-28) : gonflée après l'import et chargée ici, non chargée dans le fichier, elle garde sa marque « chargée » d'ici, avec un marquage dans l'historique. Détail des cas : fiche BUG-042.
- **État illisible ici**, sans autre batterie correspondante lisible : l'état du fichier est pris et la batterie est signalée.
- **Gonflée ici, absente du fichier trié** : signalée à part. Elle n'est jamais ajoutée au contenu du fichier.
- Les états sont relus dans la transaction, jamais repris de la comparaison d'avant.

### Pertes
- Comparées au fichier **après** son tri.
- Nommées : batteries, quads (archivés compris), builds, pièces ajoutées ou corrigées non archivées. Une batterie retrouvée par son code n'est pas perdue.
- Cycles : nombre de cycles **non annulés** d'ici, absents du fichier, sur les batteries gardées. Ceux d'une batterie perdue ne sont pas comptés à part.
- « Autres changements » (oui ou non) : toute autre donnée d'ici absente ou différente dans le fichier. Ignorer `derniere_sauvegarde`, et la valeur de `photo_chemin` : une photo présente ici et absente du fichier compte.
- Ce que le fichier a **en plus** n'est pas une perte.
- Une ligne d'ici abîmée ne fait pas échouer la comparaison. Nom illisible : `null`.
- Distinguer « téléphone vide », « aucune perte » et « base illisible ».
- Le brouillon de pièce n'est pas dans la base : 031d s'en charge.

### Base illisible
Si la lecture des états échoue dans la transaction, l'import échoue et rien n'est remplacé, **sauf** si l'appelant dit explicitement que le pilote a été averti (`sauvegarde.perte.inconnue`). Par défaut : échec.

## Critères d'acceptation, vérifiés par des tests
- [x] **Même identifiant** : les 16 cas du tableau.
- [x] **Même code de QR**, identifiants différents : les 16 cas aussi, et la batterie n'est pas dans les pertes.
- [x] Même numéro seulement : deux batteries différentes, aucun état repris.
- [x] Deux batteries d'ici, « À surveiller » par l'identifiant et « Gonflée » par le code, pour une « Bonne » du fichier : « Gonflée ».
- [x] **État illisible** ici : état du fichier, batterie signalée, import réussi. Avec une seconde correspondance « Gonflée » : « Gonflée ».
- [x] **Gonflée absente du fichier** : signalée par la comparaison et par le résultat de l'import. Même résultat si le tri l'a écartée.
- [x] **Historique** : état gardé, un seul événement `etat` en plus, daté de l'import ; cycles, mesures, charge et autres événements identiques au fichier (depuis le BUG-042, sauf la charge d'une batterie gonflée après l'import et chargée ici). État du fichier pris : aucun événement ajouté, **sauf la trace « gonflée » manquante** (BUG-020).
- [x] Importer deux fois le même fichier : l'état reste gardé.
- [x] Batterie passée « Gonflée » entre la comparaison et l'import : elle le reste et figure dans le résultat.
- [x] **Tout ou rien** : erreur provoquée pendant l'effacement, l'insertion et l'écriture de l'état gardé ; à chaque fois la base est identique à avant.
- [x] Lecture des états impossible : échec par défaut, base inchangée ; import réussi si l'appelant a averti le pilote.
- [x] Pertes : une de chaque sorte est nommée ; un cycle annulé n'est pas compté ; un champ modifié donne « autres changements ».
- [x] Export puis comparaison immédiate, avec une photo : aucune perte, aucun état différent. Téléphone vide : distingué.
- [x] Les tests existants de `tests/sauvegarde` passent sans être assouplis ; `reference-v1.json` inchangé.
- [x] `npm run verifier` passe.

## Hors périmètre
Écran et textes (031d), fichiers et partage (031a), format v2 (047), brouillons, photos sur le téléphone, rappels, fusion de deux sauvegardes.

## Réalisation (2026-12-25)

### Fichiers
- `src/sauvegarde/etats.ts` : règle de l'état prudent, en fonctions pures.
- `src/sauvegarde/comparaison.ts` : `comparerSauvegarde(contenu de lireTout, analyse)` rend la situation (`base_illisible`, `telephone_vide`, `aucune_perte`, `pertes`), les états à annoncer et les pertes.
- `src/sauvegarde/import.ts` : `importerSauvegarde` rend `{ etats }` pour le bilan ; nouvelle option `piloteAvertiBaseIllisible`, `false` par défaut.
- `src/donnees/depots/sauvegarde.ts` : `remplacerTout` lit les états dans la transaction, avant d'effacer. L'état gardé est inséré directement : la base ne contient jamais l'état du fichier, même un instant.
- `src/sauvegarde/tri.ts` : `nomPropre` exporté, rien d'autre. `format.ts`, `migrations.ts` et `fichiers.ts` non modifiés.
- Tests : `etats-prudents.test.ts`, `comparaison.test.ts`, `tests/jeux/sauvegardes.ts`.
- `revue-robustesse.test.ts`, deux ajustements sans assouplir : une étape de plus (la lecture des états) dans le compte des pannes, et des codes distincts pour le téléphone d'avant, car le tirage donnait parfois le même code à deux batteries. La comparaison reste ligne à ligne.

### Pour 031d
- Lecture de la base en échec : passer `null` à `comparerSauvegarde`. Ne mettre `piloteAvertiBaseIllisible` à `true` que si `sauvegarde.perte.inconnue` a été affiché.
- `etats` à `null` dans le résultat de l'import : rien n'a pu être comparé.
- Chaque état annoncé porte `nom` (numéro du fichier, donc d'après l'import) et `nomIci` (numéro sur ce téléphone). S'ils diffèrent, montrer `nomIci` avant l'import : c'est celui que le pilote connaît.
- `pertes.batteries` ne contient ni les gonflées ni les illisibles : elles sont dans `etats.gonfleesDisparues` et `etats.illisiblesDisparues`.
- `sauvegarde.apres.refaire` : à afficher si `infosGardees` est vrai (BUG-020).
- Les listes suivent l'ordre d'enregistrement ; l'écran les trie comme celles de l'appli.

### Réponses du PO (2026-12-25) [P]
1. Une « Gonflée » et une « Retirée » ici, « Bonne » dans le fichier : « Gonflée » est gardée. Accepté.
2. « Gonflée » dans le fichier et pas ici : annoncée avant et après, dans `etats.gonfleesDuFichier`, même si l'état d'ici est illisible. « À surveiller » et « Retirée » restent dans « autres changements ».
3. État illisible ici et batterie absente du fichier : `etats.illisiblesDisparues`, et plus dans `pertes.batteries`.
4. Un état gardé : `derniere_sauvegarde` est effacée, dans la transaction, d'après les états réellement gardés.

Critères ajoutés :
- [x] « Bonne », « À surveiller », « Retirée » ou illisible ici, « Gonflée » dans le fichier : dans la nouvelle liste, avant et après ; jamais dans `illisibles`. « Gonflée » des deux côtés : absente de la liste.
- [x] État illisible ici et batterie absente du fichier : dans sa liste, avant et après, une seule fois, et la situation est `pertes`.
- [x] Un état gardé : `derniere_sauvegarde` absente après l'import. Aucun état gardé, fichier complet : date du fichier.
- [x] Batterie passée « Gonflée » entre la comparaison et l'import : la date est effacée aussi.

Textes pour 031d, **pas encore dans `fr.json`**. Ces lignes ne sont jamais repliées dans « Tout voir ».

| Clé | Où | Texte exact |
|---|---|---|
| `sauvegarde.import.etat_gonflee_fichier` | « État de tes batteries » | Batterie {nom} : gonflée dans le fichier. Elle sera notée « Gonflée » après l'import. Ne la recharge pas. |
| `sauvegarde.apres.etat_gonflee_fichier` | bilan | Batterie {nom} : notée « Gonflée », comme dans le fichier. Ne la recharge pas. |
| `sauvegarde.perte.batterie_illisible` | pertes, après les gonflées | Batterie {nom}, avec son historique. L'appli n'arrive pas à lire son état : vérifie-la avant de la recharger. |
| `sauvegarde.apres.batterie_illisible` | bilan | Batterie {nom} : elle n'est pas dans le fichier, et l'appli n'arrivait pas à lire son état. Vérifie-la avant de la recharger. |
| `sauvegarde.apres.refaire` | bilan, après les états gardés | Fais une nouvelle sauvegarde : l'appli a gardé des informations sur tes batteries qui ne sont pas dans le fichier importé. (texte du BUG-020) |

### Limite connue, acceptée par le PO (2026-12-25)
Une batterie gonflée absente d'un premier fichier est signalée, puis oubliée. Si un **second** fichier, plus ancien, la contient « Bonne », elle revient « Bonne » et l'appli ne le signale pas : elle ne la connaît plus.
- Pas de règle de plus : garder la batterie ne serait plus un remplacement complet ; une liste cachée des gonflées ne suivrait pas le pilote sur un autre téléphone.
- La protection est dans les textes du premier import : la mettre à part, ne plus la recharger ni voler avec, choisir de nouveau « Gonflée » si elle revient (031d). `sauvegarde.apres.charge` reste affiché après chaque import.
- Fixée par un test dans `etats-prudents.test.ts`. À rouvrir si une fusion de sauvegardes est ajoutée, ou si le pilote qui relit les textes de sécurité juge la limite trop risquée.

### Comment tester
`npx jest tests/sauvegarde`

### Résultats (Windows)
- Types et lint sans erreur, **87 suites, 4 090 tests verts** dont 89 pour ce ticket, `expo-doctor` 20/20, export Android et iOS réussi. `reference-v1.json` inchangé.
- **24 contre-épreuves sur 24 détectées**, code restauré : règle retirée, chaque lien, gravités, égalité, événement, lecture hors transaction ou après l'effacement, échec par défaut, pertes.
- **Non vérifié sur appareil** : aucun écran n'appelle encore l'import (031d).

### À la fusion du 047
Conflits possibles dans `docs/tests.md`, `docs/architecture.md` et `revue-robustesse.test.ts`. La comparaison parcourt les colonnes de la base : celles du 047 seront prises sans changement. Relancer `tests/sauvegarde` après la fusion.

### Complément après les réponses du PO (2026-12-25)
Branche mise à jour avec `develop`. Types et lint sans erreur, **96 suites, 4 578 tests verts**, `expo-doctor` 20/20, export Android et iOS réussi. 10 contre-épreuves sur 10 détectées sur les trois corrections, code restauré.

## Revue + QA (2026-12-25)
**Verdict : vert.** Aucun point bloquant ni important. Portée : `183fef1`, puis les corrections du PO (`9f5b958`), avec `develop` à `f89ef1e`.

### Vérifié
- Tous les critères, un par un, critères ajoutés compris.
- **Tirage au hasard** : 400 téléphones, trois imports de suite chacun, avec états, codes et identifiants changés, doublons, fichiers abîmés et états illisibles sur le téléphone. Les attentes sont recalculées d'après la base avant et après, sans le code testé. Aucune gonflée ne redevient « Bonne » ; celles qui disparaissent sont toutes signalées ; pertes annoncées = pertes réelles ; la date n'est notée que pour un fichier complet et sans état gardé.
- **Tout ou rien** : panne à chaque étape d'un import qui garde un état, base identique à chaque fois.
- **Base illisible** : échec par défaut, base inchangée.
- Deux ajustements de `revue-robustesse.test.ts` : **pas un assouplissement**. Le premier ne change que les codes du téléphone d'avant, qui est entièrement remplacé ; le second ajoute une étape de panne.
- `npm run typecheck` et lint sans erreur, **97 suites, 4 583 tests verts**, export Android et iOS réussi, `expo-doctor` 20/20.
- **14 contre-épreuves sur 14** détectées par les seuls tests de la revue, code restauré.

### Base illisible et pilote averti : la date du fichier est notée
Correct, aucun contre-exemple trouvé : le téléphone contient alors exactement le fichier. S'il est incomplet, la date est effacée comme ailleurs.

### Remarque mineure
- **M1, limite de la règle, pas un défaut du code** : une gonflée absente d'un premier fichier est signalée puis oubliée. Un second fichier plus ancien, qui la contient « Bonne », la remettra « Bonne » sans rien dire : le téléphone ne la connaît plus. L'avertissement du premier import est la seule protection. Au PO de dire si cela suffit.

### Réunion avec le 047 (`e70c788`), essayée sur une branche jetable
- Deux conflits : `docs/decoupage.md` (garder les deux listes : 047 dans P1, 020a dans P2) et `revue-robustesse.test.ts` (nombre d'étapes : `1 + 1 + 12 + lignes + 1`, avec la ligne `expect` du 047).
- Conflits réglés : types sans erreur, `tests/sauvegarde` et `tests/donnees` verts (18 suites, 572 tests). La suite complète n'a pas été lancée sur cette réunion.

### Non vérifié
- Sur appareil : aucun écran n'appelle encore l'import (031d).
- Les cinq textes du PO ne sont pas dans `fr.json` : à contrôler au 031d.
