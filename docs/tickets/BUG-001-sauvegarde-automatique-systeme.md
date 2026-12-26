# BUG-001 — Les données peuvent partir dans la sauvegarde automatique du téléphone

- Trouvé le 2026-12-25 pendant la revue + QA du ticket 009, par lecture de la configuration (non reproduit sur appareil).
- Gravité : importante, à régler **avant la première version installable**. Sans effet dans Expo Go.
- Statut : **revue + QA verte pour Android**, à contrôler sur le premier build ; **ouvert pour l'iPhone** (option à choisir, voir plus bas).
- Branche : `fix/BUG-001-sauvegarde-systeme`

## Constat
- **Android** : `app.json` ne fixe pas `android.allowBackup`. Expo le met alors à `true`, et Android peut copier les données de l'appli, base comprise, dans le Google Drive de l'utilisateur.
- **iPhone** : expo-sqlite range la base dans le dossier Documents (`Documents/SQLite`), en principe inclus dans la sauvegarde iCloud. À confirmer.
- **Stockage clé-valeur** (ajouté le 2026-12-25, ADR 0013) : `expo-sqlite/kv-store` a son propre fichier, à part de la base. Il contient les préférences et la saisie en cours d'une pièce.

## Attendu
« Rien ne part du téléphone sans action volontaire (export) » (`docs/besoins.md` §3, principe 5, et D4). Cela vaut pour la base **et** pour le fichier du stockage clé-valeur, sur Android et sur iPhone.

## Pistes
1. Respecter la règle : `"allowBackup": false` dans `app.json`, et exclure de la sauvegarde iCloud la base et le fichier du stockage clé-valeur.
2. Garder la sauvegarde du système (elle protège d'une perte de téléphone) et le dire dans l'appli : cela change un principe produit, donc décision du porteur.

Recommandation : piste 1, conforme aux besoins validés.

**À la correction pour l'iPhone** (033a, 2026-12-26) : afficher aussi la section « Tes données » d'« À propos » sur iPhone. Elle n'y est pas tant que ce bug est ouvert (`app/(onglets)/plus/a-propos.tsx`).

## Réalisation (2026-12-25)

### Android : corrigé dans la configuration
- `app.json` : `android.allowBackup: false`. Rien d'autre ne change dans l'appli, aucune dépendance ajoutée.
- `tests/outillage/sauvegarde-systeme.test.ts` lance `expo config --type introspect` et vérifie la configuration calculée **et** le manifeste Android calculé (plugins compris), sans créer de dossier natif. Avant la correction, ses 2 tests échouaient : le manifeste portait `android:allowBackup="true"`.
- Le réglage vaut pour toute l'appli : base, fichier `ExpoSQLiteStorage` du stockage clé-valeur (tous deux dans `files/SQLite`, lu dans le code d'expo-sqlite) et futures photos.

| Copie | Avec `allowBackup: false` |
|---|---|
| Sauvegarde Google Drive, et sa restauration | coupée, y compris sur Android 12 et plus |
| `adb backup` | coupé |
| Transfert direct vers un nouveau téléphone (câble, Wi-Fi), Android 12 et plus | coupé en principe, **mais pas chez certains fabricants** : Android ne dit pas lesquels |

### Android : ce qui reste ouvert
- **Transfert direct.** Android demande pour cela un fichier de règles (`android:dataExtractionRules`, section `<device-transfer>`). `app.json` n'a pas de réglage pour ce fichier : il faudrait un petit plugin de configuration local. Coût : S, aucune dépendance, sans effet dans Expo Go. Non ajouté.
  - Recommandation : ne pas le faire. Ce transfert est lancé à la main par le pilote, vers son propre téléphone, sans passer par un serveur. **À confirmer par le porteur**, car c'est une lecture du principe 5.
- **Plus aucun filet** : téléphone perdu ou appli désinstallée, les données sont perdues sans export. Le 031 (écran Sauvegarde) devrait donc être livré avant ou avec la première version installable.
- **Non vérifié sur appareil** : sans effet dans Expo Go. Au premier build, contrôler le manifeste final (fusionné par Gradle avec ceux des bibliothèques), puis essayer un transfert Samsung (Smart Switch).

### iPhone : non corrigé
**Constat confirmé** par le code d'expo-sqlite (58.0) et la documentation d'Apple : la base et le stockage clé-valeur sont dans `Documents/SQLite`, et iCloud n'écarte d'office que `tmp` et `Library/Caches`.

**Aucun moyen acceptable en restant dans Expo Go sans code natif.** Apple prévoit une marque, `isExcludedFromBackup`, à poser sur un fichier ou un dossier. Ni expo-sqlite, ni expo-file-system 58.0.18 (code relu), ni `app.json` ne permettent de la poser. Même posée, Apple la présente comme une indication donnée au système, pas comme une garantie.

| Option | Coût | Avis |
|---|---|---|
| A. Petit module Expo local, qui crée et marque le dossier `Documents/SQLite` à chaque lancement, avant l'ouverture de la base | S : un peu de Swift, aucune dépendance ; un ADR (exception à l'ADR 0002) ; ignoré par Expo Go, donc à vérifier sur un vrai build | **Recommandée** : un seul dossier couvre la base, ses fichiers annexes et le stockage clé-valeur |
| B. Plugin de configuration qui insère le même code dans l'`AppDelegate` | S, même vérification | Plus fragile : insertion de texte à revoir à chaque montée de SDK |
| C. Bibliothèque tierce | Une dépendance native hors Expo Go, à évaluer et à suivre | Trop pour quelques lignes ; aucune évaluée |
| D. Ranger la base dans `Library/Caches` | Aucun code natif pour la base ; `kv-store` n'accepte pas de dossier | **À écarter** : iOS peut vider ce dossier, donc perte de données ; Apple le déconseille |
| E. Accepter iCloud sur iPhone et le dire dans l'appli | Un texte | Change un principe produit : décision du porteur |

**Recommandation** : option A, dans un ticket à part, à faire avec le premier build iPhone et **avant toute diffusion sur iPhone**. Le projet n'a pas de compte Apple : rien ne presse, et rien ne serait vérifiable sur un iPhone aujourd'hui. Les photos de quad, rangées ailleurs, devront recevoir la même marque.

### Sources (lues le 2026-12-25)
- Android : [`allowBackup`](https://developer.android.com/guide/topics/manifest/application-element#allowbackup), [sauvegarde automatique](https://developer.android.com/identity/data/autobackup), [changements d'Android 12](https://developer.android.com/about/versions/12/behavior-changes-12#backup-restore).
- Expo : [`android.allowBackup`](https://docs.expo.dev/versions/latest/config/app/#allowbackup). Sa page dit « aucune sauvegarde ni restauration », sans l'exception des fabricants.
- Apple : [données et sauvegarde iCloud](https://developer.apple.com/documentation/foundation/optimizing-your-app-s-data-for-icloud-backup).

### Comment tester
`npx jest tests/outillage/sauvegarde-systeme`. Contre-épreuve : retirer `allowBackup` de `app.json`, les 2 tests échouent.

### Vérifications (2026-12-25)
Types et lint sans erreur, 85 suites et 3 907 tests verts, `expo-doctor` 20/20, export Android et iOS réussi. `expo-doctor` a échoué plusieurs fois faute de connexion à l'API d'Expo, puis est passé sans modification.

## Revue + QA (2026-12-25)

**Verdict : vert pour la partie Android.** Le bug reste ouvert pour l'iPhone. Rien de bloquant ni d'important.

### Ce qui est prouvé
- **Le réglage agit** : manifeste calculé à `"false"`. Contre-épreuve : réglage retiré, puis mis à `true`, les 2 tests échouent chaque fois ; `app.json` restauré.
- **Sans réseau** : connexions sortantes bloquées, les 2 tests passent.
- **Aucun fichier laissé** : contenu du dossier comparé avant et après, fichiers ignorés compris.
- **Rapide** : environ 1 s pour la commande, 4 s avec huit lancées ensemble, pour un délai de 50 s. Vert aussi dans la suite complète, en parallèle de la construction (128 s en tout).
- **CI prévue** : essayé en local avec Node 24, `CI=1`, couverture et couleurs forcées, et avec un fichier `.env` présent. Commande sans élément propre à Windows.
- **Bibliothèques** : aucune ne fixe `allowBackup` dans son propre manifeste.

### Corrigé dans la passe (commit séparé, test seulement)
- **M1** : la commande d'Expo envoyait des statistiques d'usage à `cdp.expo.dev` à chaque passage, par un processus détaché. `EXPO_NO_TELEMETRY` ajouté : plus aucune connexion.
- **M2** : le délai de 60 s de Jest ne peut pas interrompre un appel synchrone ; une commande bloquée aurait tenu la CI jusqu'à sa limite de 15 min. Délai de 50 s donné à la commande, vérifié en l'abaissant.

### La fiche ne promet pas trop
- **Google Drive et transfert direct** : conforme à la documentation d'Android, relue. Le transfert direct reste possible chez certains fabricants, et la fiche le dit.
- **iPhone** : annoncé non corrigé. Dossier `Documents/SQLite` confirmé dans le code d'expo-sqlite ; ni lui ni expo-file-system ne posent la marque d'exclusion. La page d'Apple n'a pas été relue.

### Commandes
Types et lint : 0 erreur. **85 suites, 3 907 tests verts** (`--maxWorkers=4`), aucun délai dépassé. `expo-doctor` : 20/20. Construction Android et iOS réussie.

### Non vérifié
- Manifeste final d'un vrai build, et effet réel sur un téléphone (Google Drive, Smart Switch) : à faire au premier build.
- CI sur Ubuntu : non exécutée, pas de dépôt distant.

### Au porteur
Confirmer que le transfert direct vers son propre téléphone est acceptable (principe 5), et choisir l'option pour l'iPhone avant toute diffusion sur iPhone.
