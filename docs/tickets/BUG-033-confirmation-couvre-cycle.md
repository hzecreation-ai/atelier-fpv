# BUG-033 — Petit écran, police × 2 : la confirmation recouvre le compteur et « +1 cycle »

- Trouvé le 2026-12-26, revue accessibilité du 033.
- Gravité : **moyenne**. Rien n'est perdu, mais le geste principal est caché juste après son usage.
- Statut : à faire, après essai sur le Galaxy S25 Ultra.

## Reproduire
Navigateur, 320 × 640, police × 2, nuit ou terrain. Fiche d'une batterie chargée, « +1 cycle ».

Attendu : le nouveau nombre de cycles et « +1 cycle » restent visibles.
Obtenu : « Cycle 5 noté. La batterie n'est plus marquée chargée. » prend cinq lignes et « Annuler » une sixième. Le bandeau va de l'état de la batterie jusqu'à « Scanner la suivante » : compteur, « +1 cycle », « -1 » et « Marquer chargée » sont dessous.

Pendant 6 s. **Avec un lecteur d'écran, jusqu'à l'action suivante** : quelqu'un qui voit un peu et utilise TalkBack garde l'écran caché.

À 412 en police normale, seules les lignes du bas sont couvertes : comportement voulu.

## Cause
`src/ui/Confirmation.tsx` : bandeau posé au-dessus du bouton fixe, sans hauteur maximale. Le bouton fixe tient déjà sur deux lignes.

## Pistes, à trancher par le designer
1. Police agrandie : bandeau posé en bas, par-dessus « Scanner la suivante », qui n'est pas utile dans la seconde. Proposition par défaut.
2. Texte plus court en police agrandie. Demande un nouveau texte.

## Critères
- [ ] À 320 × 640 et police × 2, le compteur et « +1 cycle » restent visibles et utilisables pendant la confirmation.
- [ ] « Annuler » garde sa zone de 48 × 96 et reste sans effet la première seconde.
- [ ] À 360 et 412 en police normale, rien ne change.

Pas de test reproducteur : Jest ne calcule pas la mise en page. À vérifier par capture.
