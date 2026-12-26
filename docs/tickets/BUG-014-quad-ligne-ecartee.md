# BUG-014 — Quad : ligne écartée pour une autre raison que sa copie, poids présenté comme complet

- Trouvé le 2026-12-25 par l'architecte, en étudiant BUG-013. Défaut du format de sauvegarde (011).
- Gravité : important, rare. L'appli n'écrit pas ces lignes ; il faut une base ou un fichier abîmé.
- Statut : **terminé** (2026-12-26), revue + QA verte (049, BUG-013 et BUG-014 ensemble) — **Non vérifié sur appareil**
- Branche : `fix/BUG-014-ligne-ecartee`

## Constat
BUG-013 garde la ligne d'une pièce de quad dont la copie est illisible. La ligne est encore écartée dans les autres cas. Si une carte tout-en-un intègre le rôle perdu, le poids se dit alors « exact » sans la pièce.

## Reproduire
Quad de 463 g avec un ESC du pilote de 12 g et une carte qui intègre un ESC. Abîmer, exporter, importer : 451 g « exact ».

| Cas | La base peut-elle le contenir ? |
|---|---|
| A. Pièce de « Mes pièces » absente, ou écartée parce qu'elle est abîmée (nom vide, par exemple) | oui, aucun contrôle en base |
| B. Quantité illisible ou nulle | non, contrôle en base ; fichier modifié ou base abîmée |
| C. Référence illisible | oui si son texte est abîmé, non si elle est absente |
| D. Rôle illisible | non, contrôle en base |

Tests : `tests/quads/quads-lignes-perdues.test.ts`.

## Décision (architecte, 2026-12-26)
| Cas | Décision |
|---|---|
| A | **Corrigé** : la ligne du quad est saine, elle est gardée telle quelle avec sa copie |
| B, C, D | **Limite acceptée** : la ligne elle-même est abîmée, elle reste écartée et annoncée |

- L'appli ne produit aucun de ces cas : il faut un fichier modifié à la main ou une base endommagée.
- Pas de quantité, de référence ni de rôle de remplacement : ce serait inventer une valeur (règle du 011).
- Pas de marque « incomplet » sur le quad : une règle de plus dans chaque calcul, un affichage et un geste, pour des cas que l'appli ne produit pas. Elle pourra s'ajouter plus tard.
- **Seul motif pour rouvrir** : un cas B, C ou D constaté sans fichier modifié à la main.

### Limite acceptée
Dans les cas B, C et D, la perte est dite avant l'import et au bilan (031c, 031d). Le bilan fermé, plus rien ne la rappelle dans le quad, et son poids peut se dire « exact » sans la pièce.

## Attendu
- [x] Cas A : après l'import, le poids du quad est juste. Une pièce écartée est notée ; une pièce déjà absente ne l'est pas, le quad n'a rien perdu.
- [x] Copie illisible (BUG-013) : ni le poids ni le prix ne se disent complets, divers compris.
- [x] Cas B, C et D : ligne écartée, perte notée au nom du quad.
- [x] L'import prudent du 031b ne change pas.

## Réalisation (2026-12-26)
- `src/sauvegarde/format.ts` : `quadPieces.ref_id` retiré de `RENVOIS`. Celui de `buildPieces` reste : un build n'a pas de copie. Version du format et fichiers de référence inchangés.
- `src/donnees/depots/quads.ts` : « Annuler » (049) remet une pièce même si celle de « Mes pièces » n'existe plus. Poser une pièce absente reste refusé.
- `src/quads/index.ts` : **ajout, dû à la réunion de BUG-013 et du 049**. Le 049 compte le prix d'un divers ; un divers à la copie vidée passait pour un divers sans prix, et le prix du quad se disait complet. Son prix est maintenant dit inconnu.

### Comment tester
`npx jest tests/quads tests/sauvegarde tests/donnees/quads`. Suite complète : 116 suites, 5 119 tests ; types, lint et export Android + iOS verts.

### Points d'attention
- Un divers sans nom, poids ni prix a la même copie vide : son quad a aussi un prix incomplet. Son poids manquait déjà.
- 022 : ne pas supposer que la pièce d'origine d'une ligne de quad existe encore.
- **Non vérifié sur appareil** : aucun écran ne montre encore un quad ni une sauvegarde.

## Revue + QA (2026-12-26)
**Verdict : vert**, pour le 049, le BUG-013 et le BUG-014 réunis avec `develop` (041-9 et 041-10 compris). Aucun défaut bloquant ni important.

Types, lint, expo-doctor (20/20) et export Android + iOS verts ; 120 suites, 5 362 tests réussis. Ajouté : `tests/quads/quads-piece-perdue.test.ts` (7 tests).

| À vérifier | Résultat |
|---|---|
| Divers à copie vide | le prix se dit incomplet après l'import : le défaut trouvé à la revue du BUG-013 est corrigé |
| Quad dont la pièce de « Mes pièces » est absente | remplacer, retirer, annuler, corriger, peser : comme pour toute autre pièce ; reposer la pièce absente : refusé |
| Aller-retour suivants | quad et totaux identiques, aucun manque |
| 031b | la pièce perdue est nommée, le quad n'est pas compté comme perte ; entre deux copies identiques, aucune perte |
| Renvoi des builds | toujours contrôlé : ligne écartée et dite au nom du build |
| Cas B, C et D | relus et rejoués : ligne écartée, perte notée une fois au nom du quad |

**Divers réellement sans nom, poids ni prix : acceptable.** L'écran d'un build exige un nom, donc l'appli n'en crée pas aujourd'hui. Son poids manque déjà, et dire son prix inconnu est prudent.

| N° | Classe | Remarque |
|---|---|---|
| 1 | mineur, pour le 022 | Exiger un nom pour un divers ajouté sur la fiche, comme dans un build. |
| 2 | mineur, pour le 022 | Divers à la copie vidée, corrigé avec un nom ou un poids mais sans prix : il redevient un divers « sans prix », et le prix du quad peut se dire complet. L'écran doit montrer ce prix comme manquant pendant la correction. |

**Contre-épreuves** (7, code restauré) : toutes détectées.

**Fait dans la passe** : texte du PO reporté dans la fiche 031 ; conflit de `docs/tests.md` réglé.

**Non vérifié** : appareil (aucun écran concerné), CI.
