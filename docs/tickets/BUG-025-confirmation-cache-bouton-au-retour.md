# BUG-025 — La confirmation cache la moitié du bouton au retour d'un autre écran

- Trouvé le 2026-12-26, pendant la seconde passe du 020.
- Gravité : mineure. **Priorité basse.** Six secondes, et seulement si le bouton tient sur deux lignes (petit écran, police très agrandie). Le geste marche toujours.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts

## Reproduire
Écran de 320, police × 2, build avec deux pièces introuvables.
1. « Valider en quad », « Choisir » pour la première, puis revenir.
2. « Retirer du build » pour la seconde, puis aller en bas.

Attendu : la confirmation se pose au-dessus de « Créer la fiche quad ». Obtenu : elle en couvre le haut. Sans l'étape 1, tout va bien.

## Cause
Chaque écran déclare la hauteur de son bouton à `Confirmation.tsx` (`useDeclarerPied`). L'écran « Choisir » la remet à 0 en se fermant ; celui du dessous, resté monté, ne la redonne pas. D'après le code, `Pied` (`Ecran.tsx`) a le même défaut sur les autres écrans à bouton fixe, par exemple le build : non essayé.

## Critères
- [x] Au retour d'un autre écran, la hauteur du bouton visible est de nouveau connue, dans la validation et avec `Pied`.
- [x] Le test « BUG-025 » de `tests/ui/quads-cycles-revue.test.tsx` passe : remplacer `it.failing` par `it`.
- [x] Un écran sans bouton garde la place par défaut.

## Piste
Redéclarer la hauteur quand l'écran revient au premier plan (`useFocusEffect`), à un seul endroit pour `Pied` et la validation.

## Réalisation (2026-12-26)
**Non vérifié sur appareil.**

- Tout est dans `useDeclarerPied` (`src/ui/Confirmation.tsx`), donc pour la validation et pour chaque écran à pied (`Ecran.tsx`) : la hauteur est gardée par l'écran, donnée quand il est au premier plan, retirée quand il ne l'est plus. Chaque pied a la sienne : celui qui se ferme n'efface pas celui qui revient.
- `Pied` avait bien le défaut. **Changement visible sur le build, en police normale** : après une pièce retirée ou remplacée, la confirmation couvrait le résumé ; elle se pose au-dessus.
- Test de la QA repassé en `it`, sans autre changement. Ajouté : `tests/ui/confirmation-pied.test.tsx` (build, plusieurs allers-retours, écran sans bouton).
- Contre-épreuve : hauteur non redonnée, gardée en partant, déclarée sous un autre écran : un test échoue à chaque fois.
- Avec le 051 : 187 suites, 7 700 tests verts ; types, lint, export Android + iOS verts.

**Reste, hors de ce bug** : en police agrandie, « Voir les résultats » du build n'est plus fixe, il suit la liste. En bas de liste, à 320 en police × 2, la confirmation en couvre encore le haut, avec ou sans retour. Même remède que pour la validation, si le PO le veut.

## Revue + QA (2026-12-26, avec le 051, sur 9657054)
**Verdict : vert.** **Non vérifié sur appareil.** Chiffres et contre-épreuves : voir le 051.

- Hauteur donnée, retirée sous un autre écran, puis rendue au retour : build, pièce à choisir, batterie, ajout d'une batterie, planche QR, scanner. Notes du quad et choix de comparaison : au-dessus de leur message d'échec.
- Onglets : toujours juste au-dessus d'eux. La hauteur d'une liste ne suit pas sur l'écran ouvert ensuite.
- Test de la première revue repassé en `it`, sans autre changement.
- Planches du développeur regardées en entier. Planche QR, notes et comparaison capturées en plus, à 412 et à 320 police × 2 : rien de coupé. Trois de ces captures ont des couleurs faussées par le navigateur : seules les places comptent. Scanner : vérifié par test, sans capture.

**Déjà connu, inchangé** : dans l'onglet Builds, la confirmation couvre « Nouveau build » si l'on revient aussitôt à la liste (noté dans le 015).

Le reste signalé plus haut a sa fiche : BUG-026.
