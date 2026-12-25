# Atelier FPV

Appli téléphone (Android et iPhone) pour pilotes de drones FPV qui construisent leurs quads : **calculateur de build** (poids, poussée/poids, temps de vol, compatibilité des pièces), puis **carnet d'atelier** (fiches quad, batteries avec QR codes, rappel de stockage). Hors ligne, sans compte, gratuit.

## Documents de référence
- Besoins (validés le 2026-12-18) : `docs/besoins.md`. Décisions du porteur D1 à D24.
- Architecture (validée le 2026-12-18) : `docs/architecture.md`, décisions A1 à A7 ; ADR dans `docs/adr/`.
- Découpage en tickets : `docs/decoupage.md` ; fiches de tickets dans `docs/tickets/`.
- Sources et registre des règles métier : `docs/sources.md`.
- Git : `docs/git-workflow.md`.
- Design : `docs/design/` (identité visuelle validée le 2026-12-25, planche `identite-a-v2.html` ; interface moderne et épurée ; une maquette par écran, à valider avant son ticket).

## Stack
Expo (React Native) + TypeScript strict, SQLite local (`expo-sqlite`), Jest (`jest-expo`) + sql.js pour les tests de données, i18next (`fr.json`). Rester compatible **Expo Go** (ADR 0002) : aucune bibliothèque hors Expo Go.

## Commandes
| But | Commande |
|---|---|
| Installer les dépendances | `npm ci` |
| Ajouter une bibliothèque | `npx expo install <paquet>` |
| Essai sur téléphone (lancé par le chef de projet ou le porteur, jamais par un agent en arrière-plan) | `npx expo start` |
| Tests | `npm test` |
| Tests avec couverture | `npm run test:couverture` |
| Types | `npm run typecheck` |
| Lint | `npm run lint` |
| Cohérence Expo | `npx expo-doctor` |
| Construction | `npx expo export --platform android --platform ios --output-dir dist-verif` |
| Tout vérifier avant PR | `npm run verifier` |

Sous PowerShell, si `npm`/`npx` sont bloqués : `npm.cmd` / `npx.cmd`. Ne pas modifier la politique d'exécution de Windows.

## Conventions
- TypeScript `strict` ; pas de `any` sans commentaire.
- Vocabulaire métier en français dans le code (`tempsVol`, `batterie`), cohérent avec la fiche des besoins.
- Aucun texte affiché en dur : toujours une clé de `fr.json`.
- `src/domaine` (calculs, règles) n'importe ni `react`, ni `react-native`, ni `expo-*` ; tous les seuils dans `parametres.ts`.
- Unités dans les noms de champs : `_g`, `_mm`, `_po`, `_a`, `_v`, `_mah`, `_centimes`.
- Nouvelle bibliothèque : seulement via `npx expo install`, compatible Expo Go, mentionnée dans le ticket.

## Appareil de test
Samsung Galaxy S25 Ultra (Android) du porteur, via Expo Go sur le même Wi-Fi que le PC. Tout changement visible y est essayé avant la PR ; sinon écrire « Non vérifié sur appareil » dans le ticket.

## Règles produit (rappel)
- Tout calcul est une **estimation** affichée avec sa marge ; une donnée manquante s'affiche « donnée manquante » ou « non vérifié », jamais un chiffre faux ni « OK ».
- Une alerte de compatibilité n'empêche jamais d'enregistrer.
- Rien ne quitte le téléphone sans action volontaire (export).
- Ton : tutoiement, français simple, prudent sur la sécurité des batteries (textes exacts dans `docs/besoins.md` §6.6), renvoi aux consignes du fabricant.
- Ce que le produit ne fait pas : voir `docs/besoins.md` §3.
- Avant publication publique : relecture des valeurs [P] et des textes de sécurité batterie par un pilote expérimenté.

## Comptes
Le porteur a un compte développeur Google Play. Pas de compte Apple pour l'instant. Aucun compte, clé ou secret dans le dépôt.
