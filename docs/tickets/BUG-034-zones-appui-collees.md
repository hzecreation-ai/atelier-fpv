# BUG-034 — Des zones d'appui se touchent, dont « Choisir » et « Retirer du build »

- Trouvé le 2026-12-26, revue accessibilité du 033.
- Gravité : **moyenne** pour les deux premières lignes (actions opposées), mineure pour les autres.
- Statut : à faire. Change une mise en page validée : accord du porteur sur captures.

## Constat
`identite.md` §3.2 demande 8 au moins entre deux zones. Mesuré dans un navigateur, chaque zone faisant bien 48 de haut :

| Écran | Zones | Écart | Quand |
|---|---|---|---|
| Valider en quad, pièce introuvable | « Choisir » au-dessus de « Retirer du build » | 0 | 320, police × 2 |
| Valider en quad | « Date de construction » et « Effacer la date » | 0 | toujours |
| Batteries | « Tri », « Ajouter » et la première batterie | 0 (4 à 320 pour « Tri ») | toujours |
| Marquer chargées, marquer en stockage, QR codes à imprimer | « Tout choisir » et la première batterie | 0 | toujours |
| Choisir une pièce | « Quad : toutes tailles », « Ajouter ma pièce », première pièce | 4 | toujours |

Une erreur se rattrape : « Retirer du build » propose « Annuler », la date se choisit de nouveau.

Les lignes d'une même liste ou d'un même groupe se touchent aussi : c'est voulu, un filet les sépare.

## Correction proposée
- `app/build/[id]/valider.tsx`, style `liens` : `rowGap: ESPACES.esp2`. Sans effet tant que les deux liens tiennent côte à côte.
- Les autres : `ESPACES.esp2` entre les deux zones.

## Critères
- [ ] Chaque paire du tableau a 8 au moins, à 320 police × 2 et à 412.
- [ ] Test `BUG-034` de `tests/ui/accessibilite.test.tsx` passé de `it.failing` à `it`.
