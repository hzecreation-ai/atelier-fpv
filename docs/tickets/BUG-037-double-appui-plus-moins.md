# BUG-037 — Batterie chargée : un double appui sur « +1 cycle » peut toucher « -1 » et retirer le vol

- Trouvé le 2026-12-26, revue de BUG-033. **Existait avant** : BUG-033 ne touche pas à cette protection.
- Gravité : **moyenne**. Le vol noté est perdu ; « Cycle retiré » le dit, mais on peut ne pas le lire sur le terrain.
- Statut : à faire. Non vérifié sur appareil.

## Reproduire
Fiche d'une batterie **chargée**, cas de chaque vol. Deux appuis rapides au même endroit, dans le bas de « +1 cycle », côté gauche.

La ligne « Chargée aujourd'hui » disparaît après le premier appui : tout remonte, et « -1 » arrive sous le doigt. La seconde sans effet est comptée par bouton : celle de « +1 » ne protège pas « -1 ».

## Mesuré dans un navigateur
Deux appuis à 150 ms et à 300 ms, au même point, à 30 % de la largeur du bouton. Même résultat pour les deux délais.

| Écran | Remontée | Milieu du bouton | À 70 % de sa hauteur | À 90 % |
|---|---|---|---|---|
| 412 × 915, police normale | 29 | un cycle noté | un cycle noté | **cycle retiré** |
| 412 × 915, police × 1,3 | 35 | un cycle noté | un cycle noté | **cycle retiré** |
| 412 × 915, police × 2 | 50 | un cycle noté | **cycle retiré** | **cycle retiré** |
| 320 × 640, police × 2 | 92 | un cycle noté | un cycle noté | un cycle noté |

À 320, le message se trouve sous le doigt et arrête le second appui.

## Attendu
Un double appui sur « +1 cycle » note un seul vol, où que tombe le second appui.

## Piste
Bloquer toujours « -1 » une seconde après « +1 » corrige ce cas, mais casse trois tests de `tests/ui/ecriture-lente-revue.test.tsx` : BUG-028 veut que « -1 » marche aussitôt après un « +1 ». À étudier : ne le bloquer que si le cycle a déchargé la batterie (`cycle.dechargee`), seul cas où l'écran bouge. Autre piste, pour le designer : garder la place de la ligne « Chargée ».

## Critères
- [ ] Test `BUG-037` de `tests/ui/confirmation-police-revue.test.tsx` passé de `it.failing` à `it`.
- [ ] Batterie non chargée : « -1 » marche toujours aussitôt.
- [ ] Même mesure qu'au-dessus : aucun cycle retiré.
