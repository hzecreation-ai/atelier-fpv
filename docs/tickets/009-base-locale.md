# 009 — Base de données locale

- Taille : M — Écran : non
- US : socle de CAT-2, CAL-1, QUAD-*, BAT-*. Dépend de : 001.
- Branche : `feature/009-base-locale`
- Statut : **en revue**
- Démarré en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Ranger toutes les données du pilote dans une base SQLite sur le téléphone : tables du MVP, accès par des dépôts, aucune perte ni écriture à moitié faite (architecture §3 et §4, ADR 0003).

## Critères d'acceptation
1. La migration 001 crée les 12 tables de l'architecture §4, mêmes noms de champs, avec contraintes et index ; `batterie.code` est unique ; la version est dans `PRAGMA user_version`.
2. Rejouer les migrations ne change rien ; une migration qui échoue au milieu ne laisse rien.
3. Le SQL se charge avec Metro et avec Jest, par une méthode documentée.
4. Interface `BaseSql` (exécuter, lire, transaction) ; adaptateur `expo-sqlite` (WAL, clés étrangères actives) ; adaptateur sql.js réservé aux tests.
5. Un dépôt par entité ; « -1 » marque le dernier cycle annulé sans rien effacer ; le compte ignore les cycles annulés.
6. Une donnée à laquelle d'autres renvoient n'est pas supprimée (archivée, ou suppression refusée pour une batterie).
7. Toute opération sur plusieurs lignes est annulée en entier si elle échoue au milieu.
8. Types, lint et tests verts ; export Android et iOS réussi, SQL embarqué.

## Réalisation (2026-12-25)

### Fichiers
- `src/donnees/base.ts` : `BaseSql`, file d'attente et transactions, communes aux deux moteurs. `baseExpo.ts` : adaptateur expo-sqlite. `ouverture.ts` : `ouvrirDonnees()`, point d'entrée de l'appli.
- `src/donnees/sql/001.ts`, `sql/index.ts`, `migrations.ts` ; `types.ts` (lignes), `tables.ts` (colonnes, JSON).
- `src/donnees/depots/` : `piecesPerso`, `builds`, `quads` (pièces et historique), `batteries` (événements), `cycles`, `batteriesQuads`, `resistancesInternes`, `reglages` ; `index.ts` : `creerDepots`, `enTransaction`.
- `tests/baseSqlJs.ts`, `tests/donnees/*.test.ts`.
- Dépendances ajoutées avec `npx expo install` : `expo-sqlite`, `expo-crypto` (liste de l'ADR 0002) ; en développement `sql.js`, `@types/sql.js`. `app.json` : plugin `expo-sqlite`, ajouté par l'outil.

### Choix
- **Chargement du SQL** : une chaîne dans un module TypeScript (`001.ts`) et non un fichier `001.sql` (écart avec l'architecture §2). Metro et Jest le chargent sans configuration.
- **Transactions** : `BEGIN IMMEDIATE` et file d'attente à nous, plutôt que `withTransactionAsync` (qui laisse entrer les écritures concurrentes) ou `withExclusiveTransactionAsync` (qui ouvre une autre connexion, où il faudrait réactiver les clés étrangères). Règle : dans une transaction, n'utiliser que la base ou les dépôts reçus en paramètre, sinon blocage.
- **Tables `STRICT`** : SQLite refuse un texte dans une colonne numérique. SQLite 3.53.3 est fourni par expo-sqlite.
- **Raccord avec 002 et 010** (types lus le 2026-12-25) : `LigneBatterie` et `LigneCycle` identiques à `Batterie` et `Cycle` (vérifié par le compilateur) ; `annule` et `archive` valent 0 ou 1 ; `style_vol` et `libelle_divers` peuvent manquer. 002 utilise des champs absents (`undefined`) là où la base rend `null` : conversion à écrire au raccord.
- **Suppressions** : pièce perso et quad archivés si on y renvoie ; batterie (pas de colonne `archive`) refusée dès qu'elle a un cycle ou une mesure, l'écran proposera « retirée » ; build réellement supprimé (pas de colonne `archive`), le quad garde ses instantanés.
- Poids d'une pièce perso obligatoire (CAT-2), sauf copie d'une pièce du catalogue sans poids connu.
- Une seule pièce par rôle dans un build ou un quad, sauf « divers ».

### Comment tester
`npx jest tests/donnees`, puis `npm run verifier`.

### Résultats (Windows)
- Types et lint : 0 erreur. Tests : **9 suites, 99 tests verts**, dont 69 pour ce ticket ; 100 % des lignes de `src/donnees`.
- Contre-épreuves : `ROLLBACK` remplacé par `COMMIT` → 10 échecs ; file d'attente retirée → 3 échecs ; code restauré.
- `expo-doctor` : **19/20**, donc `npm run verifier` se termine en erreur. Cause : versions correctives d'Expo, connue sur `develop`, traitée à part.
- Export Android et iOS : réussi. Aucun écran n'appelle encore la base, donc le paquet actuel ne contient pas le SQL ; avec un import temporaire d'`ouvrirDonnees` (retiré ensuite), le SQL est présent dans les deux paquets et sql.js absent.

### Non vérifié
- **Non vérifié sur appareil** : l'adaptateur expo-sqlite n'a tourné qu'avec un faux module natif. WAL, types et fermeture brutale sont à essayer sur le téléphone avec le premier écran qui utilise la base.
- CI non exécutée. Conditions d'affichage (thème, police, petit écran) : sans objet.

### Points ouverts
1. PO : `build.poussee_saisie_g` = poussée d'**un** moteur (hypothèse du ticket 002, en commentaire dans la migration).
2. PO, avant 026/027 : « +1 cycle » doit-il effacer « chargée » ? Aujourd'hui non, donc le rappel de stockage resterait actif après un vol.
3. PO, avant 024 : deux batteries peuvent porter le même `numero` (seul `code` est unique).
4. L'appel d'`ouvrirDonnees()` au démarrage et le message en cas d'échec reviennent au premier écran qui utilise la base (013 ou 024).
5. Raccord 010 : à date égale, `dernierCycle` prend le dernier de la liste, alors que `cycles.lister` rend le plus récent d'abord. Utiliser `cycles.annulerDernier` du dépôt.
