# Tests — Atelier FPV

## Stratégie
Voir `docs/architecture.md` §14 : tests unitaires purs (Jest, `jest-expo`) pour le moteur, tests de données avec sql.js, validation du catalogue, tests d'écran avec `@testing-library/react-native`, construction par `npx expo export`, recette sur téléphone (Expo Go, Samsung S25 Ultra).

Règles de la passe « revue + QA » :
- Chaque garde-fou important a une **contre-épreuve** : casser le code, constater l'échec du test, annuler (`git diff` vide).
- Test instable : le rejouer seul plusieurs fois, puis sur `develop`, avant d'accuser le ticket.
- Bug hors périmètre : fiche `docs/tickets/BUG-NNN-titre.md` et test reproducteur désactivé portant `BUG-NNN`.

## Commandes
| But | Commande |
|---|---|
| Installer | `npm ci` |
| Tout vérifier | `npm run verifier` (types + lint + tests + expo-doctor ; demande le réseau pour expo-doctor) |
| Tests seuls | `npm test` ; un fichier : `npx jest chemin/du/test` |
| Couverture | `npm run test:couverture` (seuil 95 % des lignes sur `src/domaine`) |
| Versions conformes au SDK | `npx expo install --check` |
| Construction | `npx expo export --platform android --platform ios --output-dir dist-verif`, puis supprimer `dist-verif` |

Emplacement des tests : à côté du code dans `src/`, ou dans `tests/` ; jamais dans `app/` (chaque fichier y devient un écran).

## Cas de test par fonctionnalité

### Socle (ticket 001)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/domaine/parametres.test.ts` | valeurs initiales de `parametres.ts` (capacité utilisable 80 %, facteurs de style A6) |
| `src/fonctions.test.ts` | fonctions visibles en développement, cachées en version diffusée tant que leur ticket « rendre visible » n'est pas fusionné |
| `src/i18n/langue.test.ts` | choix de la langue du téléphone, repli sur le français |
| `tests/ecrans/accueil.test.tsx` | page provisoire : titre et mention tirés de `fr.json` |
| `tests/outillage/regle-domaine-pur.test.ts` | règle de lint : `src/domaine` refuse React, React Native, Expo ; ne s'applique pas ailleurs |
| (typage) `src/i18n/i18next.d.ts` | une clé absente de `fr.json` est refusée par `npm run typecheck` |

### Base de données locale (ticket 009)
Outil : `tests/baseSqlJs.ts` (base sql.js en mémoire, `creerDepotsDeTest()` avec identifiants et heure prévisibles).

| Fichier | Ce qui est vérifié |
|---|---|
| `tests/donnees/base.test.ts` | transactions (retour arrière au milieu, transactions imbriquées), écritures concurrentes, opération après la fin |
| `tests/donnees/migrations.test.ts` | base vide → toutes les tables, colonnes conformes à `src/donnees/tables.ts`, migration rejouée sans effet, échec au milieu, base plus récente refusée |
| `tests/donnees/depots.test.ts` | chaque dépôt, contraintes, archivage ou suppression, « +1 / -1 », opérations multi-lignes annulées en entier, valeurs hostiles (SQL dans les champs) |
| `tests/donnees/ouverture.test.ts` | adaptateur expo-sqlite avec un **faux** module natif (branché sur sql.js) : réglages, ouverture unique, nouvel essai après échec |
| `tests/donnees/contraintes.test.ts` | chaque contrainte de la migration 001 (CHECK, clés étrangères, unicité, types), index des clés étrangères ; toute nouvelle contrainte y ajoute un cas |
| `tests/donnees/fichier.test.ts` | base sur un vrai fichier en WAL (SQLite de Node, version 24 ou plus) : migration interrompue puis reprise, processus tué pendant une transaction |
