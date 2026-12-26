# BUG-025 — La confirmation cache la moitié du bouton au retour d'un autre écran

- Trouvé le 2026-12-26, pendant la seconde passe du 020.
- Gravité : mineure. **Priorité basse.** Six secondes, et seulement si le bouton tient sur deux lignes (petit écran, police très agrandie). Le geste marche toujours.
- Statut : à faire

## Reproduire
Écran de 320, police × 2, build avec deux pièces introuvables.
1. « Valider en quad », « Choisir » pour la première, puis revenir.
2. « Retirer du build » pour la seconde, puis aller en bas.

Attendu : la confirmation se pose au-dessus de « Créer la fiche quad ». Obtenu : elle en couvre le haut. Sans l'étape 1, tout va bien.

## Cause
Chaque écran déclare la hauteur de son bouton à `Confirmation.tsx` (`useDeclarerPied`). L'écran « Choisir » la remet à 0 en se fermant ; celui du dessous, resté monté, ne la redonne pas. D'après le code, `Pied` (`Ecran.tsx`) a le même défaut sur les autres écrans à bouton fixe, par exemple le build : non essayé.

## Critères
- [ ] Au retour d'un autre écran, la hauteur du bouton visible est de nouveau connue, dans la validation et avec `Pied`.
- [ ] Le test « BUG-025 » de `tests/ui/quads-cycles-revue.test.tsx` passe : remplacer `it.failing` par `it`.
- [ ] Un écran sans bouton garde la place par défaut.

## Piste
Redéclarer la hauteur quand l'écran revient au premier plan (`useFocusEffect`), à un seul endroit pour `Pied` et la validation.
