# 020a — Passer un build en quad, côté données

- Taille : S — Écran : non — US : CAL-7, QUAD-1 (parent P2)
- Dépend de : 009, 034, 042. **À passer avant 020.** Parallèle avec 014 à 018.
- Branche : `feature/020a-build-vers-quad`
- Statut : **terminé** (2026-12-25), revue + QA verte ; BUG-013 à corriger avant l'écran du 020

## But
Copier les pièces d'un build pour créer un quad, puis retrouver le poids et le prix du quad à partir de ces copies. L'écran vient au 020.

## Règles
- **Tout ou rien** (PO, 2026-12-25) [P] : une pièce introuvable ou illisible, et il n'y a pas de quad. La fonction rend alors la liste **complète** des pièces à régler, jamais un résultat partiel.
- Rôle vide : accepté. Les règles de poids actuelles s'appliquent.
- Pièce retirée du catalogue ou de « Mes pièces » : copiée normalement. Donnée absente : copiée absente.
- La copie contient les valeurs du pilote. Une correction faite ensuite ne change jamais le quad (D18, ADR 0012).
- Carte tout-en-un : une ligne, poids et prix comptés une fois (ADR 0011).
- Un divers est copié avec `nom` et `poids_g`, comme les autres pièces (architecte, 2026-12-25).

## Critères d'acceptation
- [x] Le quad a les mêmes poids et prix que le build validé.
- [x] Corriger, rétablir, supprimer le build : le quad ne change pas.
- [x] Pièce introuvable dans chacun des 9 rôles : aucun quad, rôle nommé ; plusieurs : toutes nommées.
- [x] ESC introuvable avec une carte qui en intègre un : bloqué aussi.
- [x] Copie abîmée dans un quad : ni poids ni prix faussement complets.
- [x] Export puis import : mêmes pièces, mêmes totaux.

## Réalisation (2026-12-25)
`src/quads/index.ts`, deux fonctions pures :

| Fonction | Rend |
|---|---|
| `copierPieces(buildPret)` | `{ complet: true, pieces }`, à donner à `quads.creer`, ou `{ complet: false, aRegler }` avec la ligne du build et son rôle |
| `quadResolu(quad, lecture)` | le quad sous la forme attendue par `poidsTotal` et `prixTotal` ; `lecture` vient de `quads.listerPieces` |

Pour l'écran du 020 : `lireBuildPret`, `copierPieces`, puis `quads.creer` avec `build_origine_id`. « Retirer du build » : `builds.retirerPiece(ligneId)`, puis relire le build.

Aucune méthode ne manque aux dépôts. Aucune bibliothèque, aucun texte, aucun changement de base ni de sauvegarde.

### Comment tester
`npx jest tests/quads`

### Points d'attention
- Copie sans nom, ou d'une autre catégorie que son rôle : traitée comme illisible.
- Les caractéristiques copiées ne sont pas revérifiées par le schéma : une copie ancienne doit rester lisible.
- Une ligne au JSON illisible n'a pas de rôle connu : même le poids **sans batterie** manque si c'est la batterie qui est abîmée. À préciser quand `LigneIllisible` rendra le rôle (ticket 049).
- Pièce illisible : `prixTotal` rend un minimum, marqué incomplet. La maquette du 020, pas encore validée, prévoit de ne montrer aucun prix : à faire dans l'écran.
- `prixTotal` ne compte pas les divers. Si le 049 permet de leur donner un prix, il faudra l'y ajouter.

## Revue + QA (2026-12-25)
**Verdict : vert**, sur 332fcd7 réuni avec `develop` (014, 045 et hélices). Aucun défaut dans le code du ticket. Pas d'écran, donc rien à essayer sur l'appareil.

Types, lint, expo-doctor (20/20) et export verts ; 91 suites, 4 305 tests réussis, lancés en trois parts sur un poste chargé. Ajouté : `tests/quads/quads-revue.test.ts`, dont 5 `it.failing` pour le BUG-013.

| Critère | Vérifié en plus |
|---|---|
| Mêmes totaux | chaque pièce livrée, sans exception : copie identique après la base |
| D18 | poids, prix, plage et entraxes corrigés de nouveau, puis catalogue changé : quad inchangé ; un second quad prend les valeurs du jour |
| Copie complète | pièce du pilote à plusieurs entraxes et rôles intégrés ; pièce retirée avec sa mention |
| Tout-en-un | carte et unité vidéo : une ligne chacune, comptées une fois |
| Copie abîmée | 7 façons d'abîmer × 7 rôles : jamais de poids avec batterie |
| Export puis import | intact pour un quad sain ; pour une copie abîmée, voir la remarque 1 |

| N° | Classe | Remarque |
|---|---|---|
| 1 | important, rare, **hors périmètre** | Copie abîmée puis sauvegarde et import : la ligne est écartée, et le poids se dit exact si une carte intègre ce rôle. Perte signalée à l'export et à l'import. Voir [BUG-013](BUG-013-quad-abime-apres-import.md), à corriger avant l'écran du 020. |
| 2 | mineur, corrigé | Le test « chaque pièce du catalogue livré » n'en prenait que 5 par catégorie : renommé, et complété par le test de revue. |

**Contre-épreuves** (17, code restauré) : 15 détectées. Les deux autres ne sont pas des trous :
- copier la pièce sans nouvel objet (`{ ...prete.piece }`) : `quads.creer` l'écrit aussitôt en JSON, le résultat est le même ;
- rendre une ligne sans pièce au lieu d'une ligne illisible, quand la copie n'est pas un objet : le poids manque dans les deux cas.
