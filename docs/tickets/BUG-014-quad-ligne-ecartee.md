# BUG-014 — Quad : ligne écartée pour une autre raison que sa copie, poids présenté comme complet

- Trouvé le 2026-12-25 par l'architecte, en étudiant BUG-013. Défaut du format de sauvegarde (011).
- Gravité : important, rare. L'appli n'écrit pas ces lignes ; il faut une base ou un fichier abîmé.
- Statut : **bloqué, règle à choisir** (voir « Question »)
- Branche : `fix/BUG-013-quad-abime`, tests seulement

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

Tests : `tests/quads/quads-lignes-perdues.test.ts`, `it.failing` « BUG-014 ». La perte est déjà dite dans tous les cas.

## Attendu
- [ ] Un poids ou un prix n'est jamais dit complet quand une ligne du quad est abîmée.
- [ ] Les pertes annoncées restent justes ; l'import prudent du 031b ne change pas.
- [ ] Les `it.failing` des cas retenus deviennent des `it` ; les autres cas sont notés comme limite acceptée.

## Pourquoi il faut choisir
Ni le format ni la base n'acceptent une quantité, une référence ou un rôle vide. Garder la ligne demande donc de changer une règle du 011 : « ligne écartée avec celles qui en dépendent » pour A, « rien n'est deviné » pour B, C et D.

## Question
**Quels cas corriger, et comment ?** Proposition :
- **A : garder la ligne telle quelle**, en retirant le renvoi `quadPieces.ref_id` de `RENVOIS` (`src/sauvegarde/format.ts`). La copie suffit au calcul : le poids reste juste, 463 g. Conséquences : la perte de la pièce est toujours dite, mais plus celle de la ligne du quad ; des lignes de quad peuvent renvoyer à une pièce absente, ce que la base permet déjà ; un test de `revue-robustesse.test.ts` qui l'interdit change ; le refus d'« Annuler » du 049, fondé sur cette règle, est à revoir.
- **B : quantité 1 et copie vidée `{}`.** Le 1 ne sert à aucun calcul, puisque la pièce est illisible : le poids manque. La copie encore lisible est perdue.
- **C et D : laisser la ligne écartée**, limite notée. Les garder demanderait d'inventer une référence ou un rôle.

Autre voie, pour tous les cas : une marque « incomplet » sur le quad. Elle ne devine rien, mais demande une migration, un changement de format et un geste du pilote pour l'enlever.
