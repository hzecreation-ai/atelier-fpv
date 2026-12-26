# BUG-035 — Petit écran, police × 2 : mots de titres coupés en deux

- Trouvé le 2026-12-26, revue accessibilité du 033. Même famille que BUG-027 et BUG-031.
- Gravité : **mineure**. Tout reste lisible, et le lecteur d'écran lit le mot entier.
- Statut : à vérifier sur le Galaxy S25 Ultra, police et affichage au maximum.

## Reproduire
Navigateur, 320 de large, police × 2.

| Écran | Vu |
|---|---|
| Sauvegarde | « Sauvegard / e » |
| Importer une sauvegarde | « Importer cette sauvegard / e ? » |
| Modifier une batterie | « Caractéris / tiques » |
| État d'une batterie, série, suppression | « État de B- / 07 », « Supprimer la batterie B- / 03 ? » |
| Catalogue, choisir une pièce | « Nom ou marqu », texte d'aide du champ de recherche coupé au bord |

Les noms longs finissent par « … » dans les listes : voulu, le nom entier est lu et affiché sur la fiche.

## Pistes
- Plafonner l'agrandissement des titres seulement (`AGRANDISSEMENT_MAX`, par exemple 1,6) : à trancher par le designer.
- Numéros : trait d'union insécable à l'affichage, jamais dans la donnée ni dans le QR code.

## Critères
- [ ] Aucun mot ni numéro du tableau n'est coupé à 320 et police × 2.
- [ ] Rien ne change en police normale.

Pas de test reproducteur : Jest ne mesure pas les textes.
