# 009 — Base de données locale

- Taille : M — Écran : non
- US : socle de CAT-2, CAL-1, QUAD-*, BAT-*. Dépend de : 001.
- Branche : `feature/009-base-locale`
- Statut : **terminé** (revue + QA verte le 2026-12-25), fusionné dans `develop` en local ; CI à venir avec le dépôt distant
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
1. ~~PO : `build.poussee_saisie_g` = poussée d'**un** moteur.~~ Confirmé par le PO le 2026-12-25.
2. PO, avant 026/027 : « +1 cycle » doit-il effacer « chargée » ? Aujourd'hui non, donc le rappel de stockage resterait actif après un vol. → Ticket 035.
3. ~~PO : deux batteries peuvent porter le même `numero`.~~ Confirmé par le PO le 2026-12-25 : pas de contrainte d'unicité.
4. L'appel d'`ouvrirDonnees()` au démarrage et le message en cas d'échec reviennent au premier écran qui utilise la base (013 ou 024).
5. Raccord 010 : à date égale, `dernierCycle` prend le dernier de la liste, alors que `cycles.lister` rend le plus récent d'abord. Utiliser `cycles.annulerDernier` du dépôt.

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucun point bloquant. Une correction conseillée **avant que la migration 001 soit figée** (I1). Branche relue : `feature/009-base-locale` (commit 555d55a), passe faite sur `qa/009-base-locale`. Code de production non modifié.

### Commandes rejouées (Windows, Node 24.24.0)
- Types et lint : 0 erreur. Tests : **11 suites, 159 tests verts** (99 du développeur + 60 ajoutés en QA), 100 % des lignes de `src/donnees`.
- `npm run verifier` : s'arrête sur `expo-doctor` (19/20). Seule cause : 5 versions correctives d'Expo (expo, expo-linking, expo-router, expo-splash-screen, jest-expo), connue sur `develop` ; aucune ne vient de ce ticket.
- Export Android et iOS : réussi ; `dist-verif` supprimé.

### Critères d'acceptation
1. [x] 12 tables, champs comparés un par un à l'architecture §4 : aucun manquant, aucun en trop. Types, `NULL`, clés étrangères et index corrects ; `batterie.code` unique ; version 1 dans `user_version`. Aucune colonne manquante au vu des besoins §6.
2. [x] Rejeu sans effet, échec au milieu sans trace. **Ajout QA** : sur un vrai fichier en WAL, processus tué au milieu de la migration → base vide en version 0, puis migration reprise.
3. [x] SQL dans `001.ts` : chargé par Jest et par l'export. **Écart justifié** : un `.sql` demanderait une configuration de Metro et une autre de Jest, pour le même contenu. L'architecture §2 parle encore de `001.sql` : à mettre à jour par l'architecte. La présence du SQL dans les paquets (essai avec import temporaire) est reprise du développeur, non rejouée.
4. [x] `BaseSql` et les deux adaptateurs. Relecture d'expo-sqlite 58.0.20 : WAL et clés étrangères réglés hors transaction, sur la seule connexion utilisée ; paramètres liés ; `withTransactionAsync` laisse bien entrer les autres requêtes et `withExclusiveTransactionAsync` ouvre bien une autre connexion : le choix d'une file à nous est fondé. SQLite 3.53.3 accepte `STRICT`.
5. [x] Un dépôt par entité (les événements sont dans `batteries`, pièces et historique dans `quads`) ; « -1 » et comptes corrects.
6. [x] Archivage ou refus vérifiés ; la base bloque aussi la suppression en SQL direct (cycle, mesure).
7. [x] Retour arrière complet, y compris transactions imbriquées et appels concurrents. Limites : I2 et M1.
8. [x] Voir les commandes ci-dessus.

Sécurité : toutes les valeurs passent en paramètres liés, les noms de colonnes sont contrôlés ; essai avec du SQL dans les champs et les recherches sans effet. Aucun secret, aucune mention d'IA.

### Tests ajoutés
- `tests/donnees/contraintes.test.ts` : chaque contrainte de la migration, index des clés étrangères.
- `tests/donnees/fichier.test.ts` : fichier réel en WAL, processus tué (SQLite de Node).
- `depots.test.ts` : valeurs hostiles ; `ouverture.test.ts` : `synchronous = FULL`.

### Contre-épreuves
**78 sur 78 détectées**, une par une, puis code restauré (`git diff -- src` vide) : 62 sur la migration (chaque `CHECK`, `REFERENCES`, `UNIQUE` et index), 16 sur le code (transactions, file d'attente, réglages de connexion, cycles annulés, valeur collée dans le SQL, renvois ignorés…). Une première série avait laissé passer des cas : tests complétés, puis série rejouée en entier.

### Remarques
**Bloquant** : aucune.

**Important** (ne bloque pas la fusion) :
- **I1 — JSON abîmé.** Une seule ligne au JSON illisible fait échouer toute la liste (`piecesPerso.lister()` lève une erreur), et `supprimer` échoue aussi sur cette ligne. Peu probable, l'appli n'écrivant que par `JSON.stringify`. Conseil, tant que 001 est modifiable : `CHECK (json_valid(…))` sur les 5 colonnes JSON (`caracteristiques`, `instantane`, `piece_retiree`, `piece_posee`, `valeurs_par_element_mohm`). `json_valid` répond dans sql.js ; à essayer aussi sur expo-sqlite.
- **I2 — Blocage définitif.** Attendre un dépôt global dans `enTransaction` bloque cette transaction **et toutes les opérations suivantes** jusqu'au redémarrage, sans message (reproduit). C'est documenté et aucun dépôt ne le fait. À prévoir avant les premiers écrans qui utilisent `enTransaction` (020, 026) : un délai maximal qui lève une erreur claire, au moins en développement.

**Mineur** :
- M1 : dans une transaction, une opération lancée sans `await` et dont l'erreur est ignorée n'empêche pas la validation du reste (reproduit). Piste : règle de lint `no-floating-promises`.
- M2 : `modifier` n'interdit `code`, `etat` ou `archive` que par les types ; un objet non typé change le code d'une batterie (reproduit). Attention à l'import (011).
- M3 : `NaN` est rangé en `NULL`, mais `creer` rend `NaN` ; `Infinity` est accepté. À filtrer à la saisie (014, 024) et à l'import (011).
- M4 : `builds.supprimer` et `resistancesInternes.supprimer` ne disent rien si la ligne n'existe pas, contrairement aux autres dépôts.
- M5 : deux `appliquerMigrations` simultanés : le second échoue, sans dégât. Sans effet aujourd'hui, `ouvrirDonnees` n'ouvrant qu'une fois.
- M6 : supprimer un quad laisse son fichier photo : à traiter au ticket 021.
- M7 : l'ordre des pièces suit `rowid` : l'import (011) doit réinsérer dans l'ordre de l'export.

**Hors périmètre** : `BUG-001`, sauvegarde automatique d'Android vers Google Drive laissée active.

### Non vérifié
- **Non vérifié sur appareil** : adaptateur expo-sqlite réel (WAL, fermeture brutale), à essayer avec le premier écran qui utilise la base. Relu, et essayé seulement avec un faux module.
- CI non exécutée. Conditions d'affichage : sans objet.
- Points du PO (poussée d'un ou quatre moteurs, « +1 » et « chargée », numéros en double) : non jugés ici.

## Renforcements après la revue (2026-12-25)

- **I1 — JSON abîmé, traité.** `CHECK (json_valid(…))` sur les 5 colonnes JSON. `json_valid` est présent dans le code SQLite 3.53.3 livré par expo-sqlite (aucune option de compilation ne l'exclut) et fonctionne dans sql.js et le SQLite de Node (tests).
- À la lecture, `piecesPerso.lister`, `piecesPerso.listerCorrections`, `quads.listerPieces`, `quads.listerHistorique` et `resistancesInternes.lister` rendent `{ lignes, illisibles }` : **l'écran doit signaler les illisibles** (un poids total serait incomplet). La lecture d'une seule ligne abîmée lève `ErreurLigneIllisible`. Une pièce perso illisible peut être supprimée ; une pièce de quad illisible ne peut être ni remplacée ni retirée (erreur nommée), son instantané ne pouvant plus aller dans l'historique.
- **I2 — Blocage, traité.** Une transaction restée **10 s sans aucune opération en cours** est annulée avec `ErreurTransactionBloquee`, et la base reste utilisable. Le délai porte sur l'inactivité, pas sur la durée totale : un import ou un ajout en série n'est jamais coupé, même avec des opérations plus longues que 10 s (testé). Entre deux opérations il n'y a que du calcul en mémoire, d'où une marge très large. Conséquence : dans une transaction, ne rien attendre d'autre que la base (ni fichier, ni réponse du pilote).
- Limite : l'appel fait par erreur sur la base extérieure s'exécute après l'annulation, seul. Rien ne le distingue d'une écriture concurrente légitime.
- Types `Batterie`, `Cycle`, `EvenementBatterie` et `EtatBatterie` pris dans le domaine ; doublons supprimés. Architecture §2 : `001.ts`.

Résultats : types et lint 0 erreur, **23 suites, 481 tests verts** (dont 140 pour la base), `expo-doctor` 19/20 (cause connue). Contre-épreuves : `json_valid` retiré → 5 échecs ; ligne illisible non signalée → 3 ; délai retiré → 2 ; délai compté pendant une opération → 1 ; code restauré. Export et essai sur appareil non refaits.

## Contre-vérification (2026-12-25)

**Verdict : vert.** I1 et I2 sont corrigés, aucun nouveau point bloquant. Relu : commit 6ca19f2, après fusion de `develop` (002, 005, 010). Code de production non modifié.

1. [x] **Migration** : `json_valid` sur les 5 colonnes, `NULL` accepté sur les 3 facultatives et refusé sur les 2 obligatoires. Les tests de contraintes passent.
2. [x] **Lecture** : les 5 listes qui ont du JSON rendent `{ lignes, illisibles }` ; partout ailleurs, une ligne illisible lève `ErreurLigneIllisible`. Aucune perte silencieuse. Une pièce illisible peut aussi être archivée ou réparée (test ajouté).
3. [x] **Transactions** :
   - La minuterie n'est armée que si aucune opération n'est en cours : elle ne peut pas couper une écriture. À l'échéance exacte, c'est tout ou rien.
   - Le code qui continue après l'annulation ne peut plus écrire par la transaction, même pendant la suivante, qui reste saine.
   - Aucune minuterie ne reste après réussite, échec ou annulation.
   - **Appel extérieur tardif : donnée partielle possible, risque faible.** L'écriture faite par erreur sur un dépôt global survit seule à l'annulation, et un nouvel essai la répète. Il faut pour cela une faute de code, qui échoue avec une erreur nommée à chaque passage par ce chemin : elle se voit au premier essai. Non bloquant ; à surveiller en revue pour chaque usage d'`enTransaction` (020, 026).
4. [x] **Types** `Batterie`, `Cycle`, `EvenementBatterie` : pris dans le domaine, plus de doublon ; un champ ajouté au domaine sans colonne fait échouer les types.

**Contre-épreuves** : 13 cassures, au moins une par point, toutes détectées, code restauré. L'une (ne plus attendre l'opération en cours avant d'annuler) passait d'abord inaperçue : test ajouté, puis cassure détectée.

**Résultats** : types et lint 0 erreur ; **30 suites, 647 tests verts** (dont 147 pour la base) ; export Android et iOS réussi, dossier supprimé. `expo-doctor` non relancé (cause connue).

**Toujours non vérifié** : adaptateur expo-sqlite sur appareil, dont `json_valid` ; CI. Les remarques M1 à M7 et BUG-001 restent ouverts.
