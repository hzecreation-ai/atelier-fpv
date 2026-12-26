# BUG-026 — En police agrandie, la confirmation cache le haut de « Voir les résultats »

- Trouvé le 2026-12-26, pendant BUG-025. Déjà là avant.
- Gravité : mineure. **Priorité basse.** Six secondes, petit écran et police très agrandie. Le bas du bouton répond toujours.
- Dépend de : BUG-025.
- Statut : à faire, si le PO le veut

## Reproduire
Écran de 320 × 640, police × 2, build complet.
1. Retirer la caméra.
2. De retour sur le build, aller tout en bas.

Attendu : la confirmation « Caméra retirée » se pose au-dessus de « Voir les résultats ». Obtenu : elle en couvre la première ligne, avec ou sans passage par un autre écran.

## Cause
En police agrandie, le résumé et son bouton ne sont plus fixes : ils suivent la liste (`resumeFixe`, `app/build/[id]/index.tsx`). Personne ne donne donc la hauteur du bouton à la confirmation, qui garde la place d'un bouton d'une ligne.

## Critères
- [ ] À 320, police × 2, en bas de liste : « Voir les résultats » est entièrement visible sous la confirmation.
- [ ] Même chose au retour d'un autre écran.
- [ ] Police normale : rien ne change.

## Piste
Même remède que pour la validation (`app/build/[id]/valider.tsx`) : mesurer le bouton et donner sa hauteur, marge du bas comprise, avec `useDeclarerPied`. Mesurer le bouton seul, pas tout le résumé : la confirmation monterait trop haut.
