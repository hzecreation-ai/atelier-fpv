# ADR 0010 — Tests, CI et fonctions cachées jusqu'à la fin

Date : 2026-12-18 — État : proposé

## Contexte
Code écrit par des agents, porteur non développeur, poste Windows ; les fonctions découpées en plusieurs tickets ne doivent pas apparaître à moitié finies dans une version diffusée.

## Décision
- Tests Jest (`jest-expo`) : moteur pur, données (sql.js), catalogue, export/import, quelques écrans (`@testing-library/react-native`). Tout tourne sous Windows.
- Commande unique avant PR : `npm run verifier` (types, lint, tests, expo-doctor).
- CI GitHub Actions (Ubuntu, Node 24) sur chaque PR : `npm ci`, typecheck, lint, tests avec couverture, expo-doctor, `npx expo export` Android + iOS.
- Précision du 2026-12-27 : la CI passe les tests en 4 parties parallèles (`--shard`), à côté des autres contrôles ; le seuil de couverture est contrôlé sur la couverture réunie (`scripts/couverture-ci.mjs`). Rien ne change en local.
- Fichier `src/fonctions.ts` : chaque fonction en cours (ex. « calculateur ») a un interrupteur. Visible en mode développement (Expo Go) pour les essais du porteur ; cachée dans une version diffusée tant que le sous-ticket « rendre visible » n'est pas fusionné.

## Conséquences
- Le porteur peut essayer chaque étape dans Expo Go même si la fonction est encore cachée pour une version diffusée.
- Pas de build signé en CI dans le MVP.
