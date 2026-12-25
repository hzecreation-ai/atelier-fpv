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

### Moteur : poids, prix, poussée, rapport (ticket 002)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/domaine/calcul/poids.test.ts` | poids avec et sans batterie, 4 moteurs et 4 hélices, poids ou pièce manquants |
| `src/domaine/calcul/prix.test.ts` | somme en centimes, prix incomplet, aucun prix connu |
| `src/domaine/calcul/poussee.test.ts` | exacte, approchée (17 exemples du PO), saisie, manquante |
| `src/domaine/calcul/rapport.test.ts` | rapport, étiquettes et bornes 2, 3, 5, 8 |
| `src/domaine/parametres.test.ts` | seuils poussée/poids et écarts d'hélice |
| `tests/domaine/moteur-builds.test.ts` | builds 3,5 pouces et whoop calculés à la main, limites de 4 % et 15 % des deux côtés, données absurdes (R1, R2) |
| `tests/domaine/catalogue-assignable.test.ts` | pièces du vrai catalogue assignables à `Piece`, sans champ inconnu (contrôle par `npm run typecheck`), et comptées dans un build |
| `tests/i18n/textes-calcul.test.ts` | chaque clé rendue par le moteur existe et s'affiche sans trou |
| `tests/outillage/regle-domaine-pur.test.ts` | complété : `react-i18next`, `require()` et `import()` refusés dans `src/domaine` |

### Catalogue (ticket 005)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/catalogue/verification.test.ts` | **tout le catalogue livré** (schéma, identifiants uniques, source, unités plausibles) ; chaque contrôle détecte bien un cas fautif |
| `src/catalogue/schema.test.ts` | pièce minimale acceptée dans les neuf catégories ; pièces mal formées refusées |
| `src/catalogue/chargeur.test.ts` | recherche sans accents ni casse, filtres, pièces retirées, présence de chaque catégorie |
