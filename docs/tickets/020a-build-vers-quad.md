# 020a — Passer un build en quad, côté données

- Taille : S — Écran : non — US : CAL-7, QUAD-1 (parent P2)
- Dépend de : 009, 034, 042. **À passer avant 020.** Parallèle avec 014 à 018.
- Branche : `feature/020a-build-vers-quad`
- Statut : **en revue** (2026-12-25)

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
