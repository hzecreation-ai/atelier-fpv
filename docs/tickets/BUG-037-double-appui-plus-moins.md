# BUG-037 — Batterie chargée : un double appui sur « +1 cycle » peut toucher « -1 » et retirer le vol

- Trouvé le 2026-12-26, revue de BUG-033. **Existait avant** : BUG-033 ne touche pas à cette protection.
- Gravité : **moyenne**. Le vol noté est perdu ; « Cycle retiré » le dit, mais on peut ne pas le lire sur le terrain.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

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
- [x] Test `BUG-037` de `tests/ui/confirmation-police-revue.test.tsx` passé de `it.failing` à `it`.
- [x] Batterie non chargée : « -1 » marche toujours aussitôt.
- [x] Même mesure qu'au-dessus : aucun cycle retiré.

## Réalisation (2026-12-26)

**Règle.** Quand la charge affichée change, la ligne « Chargée » apparaît ou disparaît et l'écran bouge. Pendant la seconde qui suit, « +1 cycle », « -1 » et le bouton de charge sont sans effet : pas d'écriture, de message ni de vibration. La seconde part de l'affichage du changement, donc après une écriture lente. Aucun changement de mise en page. Si la charge n'a pas changé, rien n'est bloqué : « -1 » répond aussitôt après « +1 » sur une batterie non chargée.

« Annuler » ouvre aussi cette seconde dès l'appui : le message disparaît et découvre le bouton qu'il cachait.

**Mesuré avant correction**, 412 × 915 et 320 × 640, police × 1, × 1,3 et × 2, page en haut puis défilée jusqu'en bas. D'abord ce que chaque point du bouton touché rencontre après le premier appui, puis deux vrais appuis à 150 et 300 ms, à 10, 50, 70 et 90 % de la hauteur.

| Premier appui | Amené sous le doigt | Effet du second appui | Corrigé |
|---|---|---|---|
| « +1 cycle », batterie chargée | « -1 » dans le bas du bouton ; à 412 × 1, aussi « Marquer chargée » à droite | cycle retiré : 412 à toutes les polices, 320 × 1,3, 320 × 2 page défilée | oui |
| « Marquer chargée » | « +1 cycle » à 412 × 1, « -1 » à 412 × 1,3 et × 2, dans le haut du bouton | cycle ajouté ou retiré | oui |
| « -1 » qui recharge | « +1 cycle » dans le haut du bouton : 412 à toutes les polices, 320 × 1 et × 1,3 | cycle ajouté, batterie de nouveau déchargée | oui |
| « Annuler », écriture rapide | le message suivant | aucun | sans objet |
| « Annuler », écriture lente, page défilée, 320 × 1 | « Marquer chargée » | charge notée à tort | oui |
| « Annuler », écriture lente, page défilée, 320 × 2 | « Scanner la suivante » | le scanner s'ouvre | non : ni compteur ni charge changés |
| « Marquer en stockage » | lui-même, devenu « Marquer chargée » | aucun, déjà protégé | sans objet |

« Terrain » est dans la barre fixe du haut : jamais sous le doigt. « Scanner la suivante » : seulement le cas ci-dessus. Le tableau du haut disait « jamais à 320 » : c'est vrai page en haut en police × 2, pas page défilée ni en police × 1,3.

**Mesuré après** : plus aucun changement du compteur ni de la charge, sur 224 doubles appuis dans les trois premiers cas (320 non refait pour « Marquer chargée », ni × 2 pour « -1 » : rien n'y bouge). Écriture de 2 s par étape : aucun non plus. « Annuler » lent à 320 × 1 : aucun.

**Lecteur d'écran.** Les boutons ne sont pas désactivés : rien n'est annoncé, le focus ne bouge pas. Un double appui TalkBack compte pour un seul geste ; un second geste dans la seconde est ignoré, comme pour « +1 cycle » depuis BUG-028.

**À savoir pour la revue**
- Batterie chargée, « +1 » puis un « -1 » ou un « Marquer chargée » **voulu** en moins d'une seconde : ignoré, il faut appuyer de nouveau.
- La règle vaut aussi après « Marquer en stockage », où aucun autre bouton n'arrive sous le doigt : une seule règle, plus simple. `tests/ui/textes-premiere-version-revue.test.tsx` enchaînait ces deux gestes sans attendre : il avance maintenant l'heure d'une seconde.
- Tests de BUG-028 inchangés.

**Fichiers** : `src/ui/batteries/useSecondeSansEffet.ts` (nouveau), `src/ui/batteries/useCycles.ts`, `app/batteries/[id]/index.tsx`, `tests/ui/double-appui-charge.test.tsx` (nouveau, 17 tests).

**Contre-épreuves**, toutes détectées : autre batterie bloquée, heure comparée sans valeur absolue, « Annuler » sans la seconde, bouton de charge non protégé, cycles non protégés.

**À essayer sur téléphone** : batterie chargée, deux appuis rapides tout en bas de « +1 cycle », à gauche : le cycle reste noté. Puis « Marquer chargée », deux appuis rapides en haut du bouton : le compteur ne change pas.

## Revue + QA (2026-12-26)

**Verdict : vert.** Non vérifié sur appareil, ni avec TalkBack.

| Vérifié, sans attendre entre les gestes | Résultat |
|---|---|
| « +1 », « Scanner la suivante », scan, « +1 » | un vol sur chaque batterie |
| D'une fiche à l'autre, directement ou par la liste, puis retour sur la première | chaque vol compte : une fiche ouverte est toujours neuve |
| Retour sur la fiche, charge inchangée | le premier appui compte aussitôt |
| Charge changée ailleurs, fiche restée ouverte dessous | la seconde part quand la fiche se met à jour, puis chaque vol compte |
| Écriture refusée | rien n'a bougé : le nouvel essai compte aussitôt |
| Heure du téléphone changée pendant la seconde | bouton libre au plus tard deux secondes après. Pas de minuterie : l'arrière-plan ne peut pas le bloquer |
| Écriture lente, « Annuler », « -1 » aussitôt sur une batterie non chargée | tests du développeur et de BUG-028, relus, verts |
| Lecteur d'écran | un double appui TalkBack donne un seul appui à l'appli, d'après le code ; à écouter sur le téléphone |

**Mesuré dans un navigateur** : 132 doubles appuis à 150 et 300 ms, à 10, 50, 70 et 90 % du bouton, page en haut puis en bas, 412 × 1, × 1,3, × 2 et 320 × 2. Premier appui sur « +1 cycle », « Marquer chargée » ou « -1 » : **aucun second appui n'a changé le compteur ni la charge.** Points cachés par les barres de l'écran non essayés.

**Appui voulu ignoré sans signe : acceptable.** Deux vols ne se suivent pas en une seconde sur la même batterie, et un vol voulu sur une autre n'est jamais retenu. L'absence de vibration et le compteur inchangé le montrent. Un message serait pire : il s'afficherait à chaque double appui involontaire. Seul cas gênant, rare : corriger par « -1 » dans la seconde ; il suffit d'appuyer de nouveau.

**Bloquant, important** : aucun.

**Mineur, rien à faire aujourd'hui** : la seconde n'est pas remise à zéro si une même fiche passait à une autre batterie sans se rouvrir. Aucun chemin de l'appli ne le fait. À revoir si on ajoute un passage direct à la batterie suivante.

**Tests** : `tests/ui/double-appui-charge-revue.test.tsx`, 9 tests. Contre-épreuves détectées : seconde ouverte au chargement de la fiche, heure comparée sans valeur absolue. Suite complète : 251 suites, 9 573 tests verts. Types, lint, `expo-doctor`, export et `licences:verifier` verts.
