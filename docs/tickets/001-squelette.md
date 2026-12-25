# 001 — Squelette du projet + CI

- Taille : M — Écran : oui (page provisoire, **sans design**)
- US : aucune (socle). Dépend de : rien.
- Branche : `feature/001-squelette`
- Statut : **terminé** (revue + QA verte, essai sur appareil validé par le porteur le 2026-12-18), fusionné dans `develop`

## But

Poser le socle technique d'Atelier FPV : projet Expo / TypeScript strict, structure des dossiers de l'architecture, lint (dont la règle « `src/domaine` sans React Native »), Jest + un test exemple, `npm run verifier`, fichier de workflow GitHub Actions prêt (non poussé), `src/fonctions.ts`, traductions initialisées avec `fr.json`, page provisoire « Atelier FPV ».

## Critères d'acceptation

1. Projet Expo **SDK 58** (ou 57 si Expo Go SDK 58 indisponible, noté ici), TypeScript `strict`, npm, expo-router (architecture §1, ADR 0001).
2. Seuls des modules inclus dans Expo Go ou 100 % JavaScript (ADR 0002), ajoutés par `npx expo install`.
3. Structure de dossiers de l'architecture §2 ; `src/domaine` vide sauf `parametres.ts` initial et un test exemple.
4. Règle de lint : `src/domaine` ne peut importer ni `react`, ni `react-native`, ni `expo-*` (architecture §2 et §15).
5. Jest (`jest-expo`) avec au moins un test qui passe ; scripts npm `test`, `test:couverture`, `typecheck`, `lint`, `verifier` (= typecheck + lint + test + expo-doctor) (architecture §15).
6. i18next + react-i18next initialisés, langue du téléphone par `expo-localization`, repli sur le français, `src/i18n/fr.json` (ADR 0009).
7. `src/fonctions.ts` : interrupteurs « fonction visible » — visibles en développement (Expo Go), cachés dans une version diffusée (ADR 0010).
8. Page provisoire « Atelier FPV » : texte simple tiré de `fr.json`, aucune couleur ni police choisie (identité visuelle D1 non validée).
9. `.github/workflows/ci.yml` conforme à l'architecture §15 (Ubuntu, Node 24 : `npm ci`, typecheck, lint, tests avec couverture, expo-doctor, export Android + iOS), non poussé.
10. `npm run verifier` et `npx expo export --platform android --platform ios --output-dir dist-verif` réussissent.

## Réalisation (2026-12-18)

### Version d'Expo retenue : SDK 58
- Vérifié le 2026-12-18 sur npm : `expo@latest` = **58.1.4** (SDK 58 = version stable actuelle). Le SDK 59 existe en **préversion** (`expo@next` = 59.0.4), pas encore stable.
- Expo Go des magasins suit la dernière version stable, donc SDK 58 aujourd'hui. **Point d'attention** : à la sortie stable du SDK 59 (probablement dans les semaines qui viennent), Expo Go sera mis à jour et ne lancera plus le projet en SDK 58 → prévoir le ticket de montée de version (ADR 0002, risque §17). À confirmer lors du premier essai sur le téléphone : Expo Go doit accepter le projet.
- Versions figées : expo 58.1.4, React Native 0.88.2, React 19.3.0, TypeScript 6.0, Jest 30.5, jest-expo 58.0, expo-router 58.1, ESLint 9 + eslint-config-expo 58.

### Ce qui a été fait
- Projet créé depuis le gabarit officiel `default@sdk-58` dans un dossier temporaire, puis seuls les fichiers utiles recopiés (configuration, icônes et écran de démarrage par défaut). Exemples du gabarit écartés (écrans de démo, composants, thème, `AGENTS.md`, `README`, `LICENSE`, script `reset-project`, réglages VS Code) ; dépendances de démo retirées (`@expo/ui`, `expo-glass-effect`, `expo-symbols`, `expo-image`, `expo-device`, `expo-web-browser`, `react-native-web`, reanimated, gesture-handler, worklets). Fichiers existants (`docs/`, `CLAUDE.md`, `.claude/`) intacts ; `.gitignore` seulement complété.
- Écrans dans `app/` à la racine (architecture §2), alias `@/` → `src/`.
- Structure §2 créée (`src/domaine/{modele,calcul,compatibilite,batteries}`, `src/catalogue/donnees`, `src/donnees/{sql,depots}`, `src/sauvegarde`, `src/qr`, `src/rappels`, `src/i18n`, `src/ui`, `tests/`), dossiers vides gardés par un `.gitkeep`.
- `src/domaine/parametres.ts` initial : `CAPACITE_UTILISABLE` (0,8) et `FACTEURS_STYLE_VOL` (1,2 / 2 / 3, décision A6), avec leur origine ; test exemple en tableau. Le ticket 002 complète la liste.
- Lint (`eslint.config.js`) : configuration Expo + règle `no-restricted-imports` sur `src/domaine/**` (interdit `react`, `react-native`, `expo`, `expo-*`, `@expo/*`). Vérifié avec un fichier d'essai (4 erreurs attendues), puis supprimé.
- Jest (`jest.config.js`) : préréglage `jest-expo`, tests dans `src/` et `tests/` (jamais dans `app/`, où chaque fichier devient un écran), seuil de couverture 95 % des lignes sur `src/domaine`.
- Traductions : `src/i18n/index.ts` (instance i18next, langue choisie par `src/i18n/langue.ts`, fonction pure testée), `fr.json`, et typage des clés (`src/i18n/i18next.d.ts`) : une clé absente de `fr.json` est refusée par `npm run typecheck` (vérifié).
- `src/fonctions.ts` : `estVisible(fonction, modeDeveloppement = __DEV__)`, interrupteurs `calculateur` (019), `atelier` (023), `batteries` (030), tous à `false` pour une version diffusée ; tests.
- Page provisoire `app/index.tsx` : deux textes simples (`accueil.titre`, `accueil.provisoire`), sans style ; test d'écran (`tests/ecrans/accueil.test.tsx`, `@testing-library/react-native`).
- `.github/workflows/ci.yml` prêt (PR et push vers `develop`, Ubuntu, Node 24), non poussé.

### Bibliothèques ajoutées (toutes via `npx expo install`, compatibles Expo Go)
- Appli : `expo-localization`, `i18next`, `react-i18next` (liste de l'ADR 0002), `react-dom` (dépendance facultative d'expo-router, version du gabarit, nécessaire pour que npm résolve les dépendances).
- Développement : `jest`, `jest-expo`, `@types/jest`, `eslint`, `eslint-config-expo`, `@testing-library/react-native`.
- `expo-doctor` n'est pas installé dans le projet : le script `npm run doctor` l'appelle par `npx --yes expo-doctor` (comme le recommande Expo).

### Textes ajoutés (`src/i18n/fr.json`) — à valider par le PO
| Clé | Texte |
|---|---|
| `accueil.titre` | Atelier FPV |
| `accueil.provisoire` | Page provisoire : l'appli est en construction. |

### Comment tester
1. `npm ci`
2. `npm run verifier` → types, lint, 20 tests, expo-doctor 20/20.
3. `npx expo export --platform android --platform ios --output-dir dist-verif` → les deux paquets se construisent ; supprimer ensuite `dist-verif`.
4. Sur téléphone : `npx expo start`, scanner le code avec Expo Go → page blanche avec « Atelier FPV » et la mention provisoire.

### Résultats (2026-12-18, Windows, Node 24.24.0, npm 11.21.3)
- `npm run typecheck` : OK, 0 erreur.
- `npm run lint` : OK, 0 erreur, 0 avertissement.
- `npm test` : **4 suites, 20 tests, tous verts**.
- `npm run test:couverture` : 100 % des lignes (`src/domaine` 100 %).
- `npx expo-doctor` : **20/20 contrôles OK**.
- `npx expo export` Android + iOS : OK (paquets de 2,6 Mo chacun) ; `dist-verif` supprimé.
- CI GitHub : non exécutée (pas de dépôt distant).

### Conditions de vérification
- Thème clair/sombre, police agrandie, petit écran : page sans design, textes natifs qui suivent la taille de police du système ; à regarder sur l'appareil.
- Hors ligne : rien n'utilise le réseau.
- États vide/erreur/chargement : sans objet pour cette page.
- **Non vérifié sur appareil** (essai sur le Samsung S25 Ultra via Expo Go à faire par le chef de projet).

### Points d'attention pour la revue
- Couleurs de l'icône adaptative Android (`#E6F4FE`) et de l'écran de démarrage (`#208AEF`) dans `app.json` : **valeurs par défaut du gabarit Expo**, pas un choix de design ; à remplacer après validation de l'identité visuelle (D1). Idem pour les icônes (`assets/`).
- `userInterfaceStyle: "automatic"` et `experiments.reactCompiler` / `typedRoutes` gardés comme dans le gabarit.
- TypeScript 6 n'inclut plus automatiquement les types globaux : `"types": ["jest"]` ajouté dans `tsconfig.json`. Un futur besoin de types globaux (ex. `node`) devra être ajouté à cette liste.
- `npm install` signale 3 vulnérabilités « modérées » dans les outils (dépendances d'Expo) ; non corrigées (`npm audit fix --force` casserait les versions du SDK).
- Avertissement npm sur le script d'installation de `@parcel/watcher` (outil de développement d'Expo) non exécuté : sans effet constaté (export et tests OK).

## Revue + QA (2026-12-18)

**Verdict : vert.** Aucun point bloquant. Branche relue : `feature/001-squelette` (commit 0269143), passe faite sur `qa/001-squelette`.

### Commandes rejouées (Windows, Node 24.24.0, npm 11.21.3)
- `npm ci` : OK (1 319 paquets).
- `npm run verifier` : types 0 erreur, lint 0 erreur 0 avertissement, **5 suites / 30 tests verts** (20 du développeur + 10 ajoutés en QA), expo-doctor **20/20**.
- `npm run test:couverture` : lignes 100 % (`src/domaine` 100 %, seuil 95 % actif).
- `npx expo install --check` : « Dependencies are up to date » (versions conformes au SDK 58).
- `npx expo export --platform android --platform ios --output-dir dist-verif` : OK, paquets Android et iOS de 2,6 Mo chacun ; `dist-verif` supprimé, `git status` propre.
- Aucun test instable constaté (suite rejouée 3 fois).

### Critères d'acceptation
1. [x] Expo SDK 58 (expo 58.1.4), `strict: true`, npm (`package-lock.json`), expo-router (`main: expo-router/entry`, `app/`).
2. [x] Modules d'Expo Go ou 100 % JavaScript ; versions validées par `expo install --check`. `react-dom` 19.3.0 : dépendance requise par expo-router et ses composants web (radix), pur JavaScript, même version que React, sans module natif → justifié et sans risque pour Expo Go.
3. [x] Structure §2 présente ; `src/domaine` ne contient que `parametres.ts` et son test (sous-dossiers vides gardés par `.gitkeep`).
4. [x] Règle `no-restricted-imports` sur `src/domaine/**`. Contre-épreuve : fichier d'essai avec 10 imports → `react`, `react/jsx-runtime`, `react-native` (y compris `import type`), `expo`, `expo-localization`, `expo-constants`, `expo-sqlite/kv-store`, `@expo/vector-icons` refusés ; le même fichier dans `src/ui` passe. **Ajout QA** : `tests/outillage/regle-domaine-pur.test.ts` (10 cas) vérifie la règle avec la vraie configuration ; contre-épreuve : règle déplacée hors de `src/domaine` → 8 échecs ; motif Expo réduit à `expo` → 3 échecs ; configuration restaurée, `git diff` vide.
5. [x] `jest-expo`, scripts `test`, `test:couverture`, `typecheck`, `lint`, `verifier` (= typecheck + lint + test + doctor).
6. [x] i18next + react-i18next, langue par `expo-localization`, repli `fr`, `src/i18n/fr.json`. Contre-épreuve : `t('accueil.inconnue')` → `tsc` refuse (clés typées). Liste des langues modifiée → tests `langue` en échec.
7. [x] `src/fonctions.ts` : visible si `__DEV__`, sinon interrupteur à `false`. Contre-épreuves : un interrupteur à `true` → 1 échec ; `||` remplacé par `&&` → 3 échecs.
8. [x] Page `app/index.tsx` : deux textes tirés de `fr.json`, sans style. Contre-épreuve : titre remplacé par un texte en dur → test d'écran en échec. Aucun texte en dur trouvé dans le diff.
9. [x] `ci.yml` conforme à §15 (ubuntu-latest, Node 24, `npm ci`, typecheck, lint, `npm test -- --coverage`, expo-doctor, export Android + iOS), droits en lecture seule, non poussé. **Non exécuté** (pas de dépôt distant).
10. [x] Les deux commandes réussissent (voir ci-dessus).

Revue diverse : aucun secret, aucune mention d'IA dans les fichiers ni le message de commit ; `.gitignore` correct (`node_modules`, `.expo`, `dist-verif`, `coverage`, `.env*`, keystores, `/android`, `/ios`, `.claude/settings.local.json`).

### Remarques
**Bloquant** : aucune.

**Important** : aucune.

**Mineur** (à traiter plus tard, pas dans ce ticket) :
- Vulnérabilités : `npm audit` en compte aujourd'hui **22 modérées** (et non 3) : toutes viennent de `glob` / `minimatch` dans les outils (Jest, CLI Expo), rien dans le paquet de l'appli. Non bloquant ; à revoir à la montée de SDK. Ne pas lancer `npm audit fix --force`.
- `npm run doctor` télécharge la dernière version d'`expo-doctor` à chaque fois (`npx --yes`) : demande le réseau et peut changer de comportement d'un jour à l'autre. Acceptable (recommandation Expo) ; si cela gêne, l'ajouter en dépendance de développement à version fixée. La CI appelle `npx expo-doctor` directement : préférer `npm run doctor` pour avoir une seule définition.
- `"types": ["jest"]` dans `tsconfig.json` : correct pour TypeScript 6 ; à compléter si un autre type global est nécessaire. Non bloquant.
- Couleurs du gabarit dans `app.json` (`#E6F4FE`, écran de démarrage bleu `#208AEF`) et icônes Expo : le porteur verra un écran de démarrage bleu Expo au lancement. Non bloquant ; à remplacer avec l'identité visuelle (D1).
- CI : `actions/checkout@v4` et `actions/setup-node@v4` tournent sur un ancien Node interne que GitHub retire progressivement ; passer aux versions majeures récentes lors de la création du dépôt distant (non vérifiable sans dépôt).
- Règle du domaine : `react-i18next` n'est pas interdit dans `src/domaine` (le moteur doit rendre des clés, pas appeler `t`), et `require('react-native')` n'y donne qu'un avertissement. À ajouter à la règle avec le ticket 002 si souhaité.
- Thème sombre : `userInterfaceStyle: "automatic"` + `StatusBar style="auto"` sur une page sans thème (fond clair de la navigation) peut donner des icônes de barre d'état blanches sur fond blanc, ou un texte peu lisible, quand le téléphone est en mode sombre. À regarder pendant l'essai sur le S25 ; sinon réglé avec l'identité visuelle.

### Non vérifié
- **Non vérifié sur appareil** (Expo Go sur le Samsung S25 Ultra : chargement du projet SDK 58, thème clair/sombre, police agrandie) : à faire par le chef de projet et le porteur.
- CI GitHub non exécutée (pas de dépôt distant).
- Version iOS : seulement construite par `expo export`, pas lancée.

## Essai sur appareil (2026-12-18)
- Samsung Galaxy S25 Ultra, Expo Go : le projet SDK 58 se charge et la page « Atelier FPV » s'affiche. Validé par le porteur.
- Non vérifié précisément : rendu en thème sombre (barre d'état) et police agrandie ; à regarder au ticket 012 (identité visuelle en code).

## Suites notées pour d'autres tickets
- 002 : resserrer la règle de lint de `src/domaine` (interdire aussi `react-i18next`, `require('react-native')` en erreur).
- Création du dépôt distant : CI sur `npm run doctor`, actions `checkout` / `setup-node` à jour.
- 012 : remplacer les couleurs du gabarit dans `app.json` (écran de démarrage).
