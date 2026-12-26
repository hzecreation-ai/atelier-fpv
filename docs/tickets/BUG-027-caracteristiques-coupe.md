# BUG-027 — « Caractéristiques » se coupe avant le « s » sur un petit écran

- Trouvé le 2026-12-26, pendant la passe finale du 028. Déjà noté dans la fiche 024 : antérieur au 028.
- Gravité : mineure. **Priorité basse.** Rien n'est perdu ni bloqué, le mot reste lisible.
- Statut : à faire

## Reproduire
Fiche d'une batterie, écran de 320, police × 2, nuit ou terrain. Vu dans un navigateur ; non vérifié sur appareil.

Attendu : « Caractéristiques » sur une seule ligne. Obtenu : « Caractéristique », puis « s » seul à la ligne.

## Cause
Mot trop long pour la largeur laissée par le chevron et les marges dans `src/ui/composants/Ligne.tsx`. Ce composant est partagé : regarder aussi les autres écrans qui l'utilisent.

## Critères
- [ ] À 320 et police × 2, aucun mot de la fiche batterie n'est coupé, chevron visible.
- [ ] À 412 et 360, en police normale, rien ne change.
- [ ] Zone tactile d'au moins 48.
