# 036 — Correctifs Expo SDK 58

- Taille : S — Écran : non
- Statut : **terminé** (2026-12-25), fusionné dans `develop` en local ; CI à venir avec le dépôt distant

## But
Appliquer les versions correctives publiées par Expo, pour que `expo-doctor` et `npm run verifier` repassent au vert.

## Changements
`npx expo install --fix` : `expo` 58.1.5, `expo-linking` 58.0.18, `expo-router` 58.1.2, `expo-splash-screen` 58.0.16, `jest-expo` 58.0.18. Aucun changement de code, aucune nouvelle bibliothèque directe.

## Vérifications (2026-12-25)
- [x] Types et lint : 0 erreur.
- [x] 30 suites, 647 tests verts.
- [x] `expo-doctor` : 20/20.
- [x] Export Android et iOS réussi.
- [x] `package-lock.json` cohérent avec `package.json`.

Vérifications faites par le chef de projet, sans passe QA séparée (mise à jour corrective, sans code).

## Non vérifié
Essai sur appareil (Expo Go) et CI.
