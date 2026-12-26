# BUG-020 — Après un import, l'appli oublie qu'une batterie a été gonflée

- Trouvé le 2026-12-26 pendant la revue du 024b. Défaut de l'import (031b), pas des écrans du 024b.
- Gravité : **bloquant** pour le 024b (sécurité). Rare : il faut un import, puis un choix « Bonne » du pilote.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur, avec i1 et m1 de la revue du 024b — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts
- Branche : `fix/BUG-020-import-oublie-gonflee`

## Constat
Pour quitter « Retirée », la question « B-03 a déjà été notée gonflée » dépend de l'historique (`confirmationEtat`). L'import garde l'état le plus prudent, mais remplace l'historique par celui du fichier. Si le fichier ne dit pas que la batterie a gonflé, la trace est perdue : « Bonne » est alors enregistrée sans question.

## Reproduire
1. Exporter avec B-03 « Bonne ».
2. Noter B-03 « Gonflée », puis « Retirée ».
3. Importer le fichier : B-03 reste « Retirée », comme prévu.
4. Choisir « Bonne » : aucune question.

| Ici, avant l'import | Fichier | Ensuite | Question pour « Bonne » |
|---|---|---|---|
| gonflée puis retirée | bonne | | **aucune** |
| gonflée puis retirée | retirée, jamais gonflée | | **aucune** |
| gonflée | retirée, jamais gonflée | | **aucune** |
| indifférent | gonflée, historique abîmé | retirée | **aucune** |
| gonflée | bonne | retirée | posée |

Tests : `tests/sauvegarde/historique-gonflee.test.ts`, « BUG-020 ».

## Attendu
- [x] Batterie gonflée un jour, ici ou dans le fichier : la question est posée après l'import, dans les quatre cas.
- [x] Batterie jamais gonflée : toujours aucune question.
- [x] Même batterie reconnue par son identifiant ou par le code de son QR, comme au 031b.
- [x] Les `it.failing` deviennent des `it`.

## Décision (architecte et PO, 2026-12-26)
Dans la transaction de l'import, un événement `etat` « gonflee » est remis dans l'historique de chaque batterie qui a été gonflée, si l'historique importé ne le dit pas. Ni migration, ni changement de format.

| Sujet | Règle |
|---|---|
| Quand | La batterie est ou a été « Gonflée » ici, même redevenue « Bonne » après confirmation ; ou elle est « Gonflée » dans le fichier |
| Pas de doublon | Rien si le fichier le dit déjà, ou si l'état « Gonflée » d'ici est gardé (il ajoute son propre événement) |
| Date | La dernière date connue ici ; celle de l'import si elle est absente, illisible ou future |
| Ordre | Après l'historique du fichier, avant les états gardés |
| Inchangés | État, charge, cycles et mesures |
| Dernière sauvegarde | Effacée si la trace vient de ce téléphone ; gardée si elle vient seulement du fichier |
| Bilan | `sauvegarde.apres.refaire`, une seule fois, dès qu'un état ou une trace d'ici est gardé. Aucune ligne par batterie |
| Historique d'ici illisible | L'import échoue, sauf si le pilote a été averti ; les états lisibles sont alors gardés quand même |

## Limites
- **Fichier à l'historique abîmé** : batterie « Retirée » ou « Bonne » dont l'événement « gonflée » a été écarté, et que ce téléphone n'a jamais connue gonflée. L'appli ne l'invente pas ; `sauvegarde.manque.historique_batterie` annonce la perte.
- **Batterie absente d'un premier fichier, revenue par un second** : non couverte, limite acceptée au 031b.
- Reprendre ensuite le même fichier annonce « D'autres changements » : il ne contient pas la trace.

## Réalisation (2026-12-26)
- **BUG-020** : `depots/sauvegarde.ts` lit aussi les gonflements dans la transaction ; `etats.ts`, `chercherTraces` ; `import.ts` rend `infosGardees`, qui décide à la fois de la date et de la phrase du bilan. L'architecte proposait la liste `tracesGonflee` : inutile depuis que le PO ne veut aucune ligne par batterie.
- **i1** : `brouillon.ts` compte les saisies par sorte et les efface toutes après un import réussi. Avant l'import, une ligne pour les batteries puis une pour les pièces, au singulier ou au pluriel. Une suppression réussie efface la saisie de cette batterie seulement.
- **m1** : `batteries.changerEtat(id, etat, confirmee?)` lit l'état et l'historique dans sa transaction. S'il faut une question, il n'écrit rien et la rend. L'écran la pose, puis rappelle avec elle. Rappels et annonce seulement si l'état est écrit.
- Fichiers du 024b touchés, au strict nécessaire : `etat.tsx`, `index.tsx` (une ligne), `modifier.tsx` et `ajouter.tsx` (la clé du brouillon), `enregistrerEtat.ts`.

### Tests
- Les 6 `it.failing` sont réactivés. Tests ajoutés dans `historique-gonflee`, `etats-prudents`, `import-sauvegarde` et `fiche-batterie`.
- `comparaison-revue` (400 téléphones au hasard) recalcule à part les traces attendues.
- `revue-robustesse`, sans assouplir : une lecture de plus dans le compte des pannes ; les bases tirées au hasard notent le gonflement comme l'appli ; la trace attendue est vérifiée ligne à ligne.
- 15 contre-épreuves : 14 vues d'abord, puis 15 après un test ajouté (« Gonflée » ici sans historique).
- Suite complète : 149 suites, 6 416 tests. Types, lint, `expo-doctor` (20/20) et export Android + iOS : verts.
- Bilan et confirmation regardés dans un navigateur, à 412 en nuit.

Pour tester : `npx jest tests/sauvegarde tests/ui/import-sauvegarde tests/ui/fiche-batterie`
Sur appareil : les étapes de « Reproduire », avec la question au point 4.

## Revue + QA (2026-12-26)

**Verdict : vert.** Aucun point bloquant, important ou mineur. Relu avec le complément du 024b (4cc5611) ; suite complète et contre-épreuves dans la fiche 024.

- **Règles de l'architecte** : date, ordre, absence de doublon, second import, export suivant, historique illisible et panne au milieu ont chacun leur test.
- **Deux téléphones au hasard** (test ajouté) : 100 suites d'états, d'exports et d'imports croisés, comparées à un modèle à part. La question est posée exactement quand il le faut, et `infosGardees` est juste à chaque import.
- **Bilan** : la phrase une seule fois, seulement si un état ou une trace vient de ce téléphone ; la date de dernière sauvegarde est alors effacée. Trace du fichier seule : ni phrase, ni date effacée.
- **i1** : saisies annoncées, batterie puis pièce ; effacées après la réussite seulement ; une suppression n'efface que celle de sa batterie.
- **Tests existants adaptés** : aucune protection perdue. `revue-robustesse` et `comparaison-revue` vérifient les traces en plus. `etats-prudents` met les événements « gonflée » à part quand l'état du fichier est pris et ne compte que ceux de B ; les autres batteries sont couvertes par `comparaison-revue`.
- **Non vérifié** : appareil.
