# Premier build Android installable

État au 2026-12-26 : **préparé, rien n'est construit**. Les commandes de ce document n'ont pas été exécutées.
Couvre : BUG-001, 054b, 059b, et les essais du 033 qui demandent une version installée.

## 1. Décisions du porteur

| N° | Question | Proposition par défaut |
|---|---|---|
| 1 | Voie de construction | **Build local**, sur le PC (§2) |
| 2 | Identifiant d'application | **`fr.atelierfpv.app`**. Définitif une fois publié sur le Play Store ; modifiable avant, mais le téléphone y voit alors une autre appli. L'usage est de partir d'un nom de domaine à soi : si tu en as un, le prendre |
| 3 | Sauvegarde visible dans la version installée | **Oui, avant le build.** Fait au ticket 060 : sans elle, impossible de reprendre les données d'Expo Go |
| 4 | Icône des rappels | **Le logo en blanc**, tiré de l'icône monochrome déjà validée (`assets/images/notification-icon.png`). À voir sur le téléphone |
| 5 | Outil de mesure du réseau (059b) | `adb` pour les volumes. Pour les adresses contactées, une appli de capture est nécessaire, à choisir et installer par toi |
| 6 | Transfert direct vers un nouveau téléphone (BUG-001) | **Accepté** : lancé à la main, vers son propre téléphone |

## 2. Voies comparées

| | Build local | EAS Build, cloud | EAS en local | CI GitHub |
|---|---|---|---|---|
| Possible aujourd'hui | oui, après installation d'outils | oui, avec un compte Expo | **non** : Windows non pris en charge, WSL non testé par Expo [1] | non : aucun dépôt distant |
| À faire par le porteur | installer JDK 17 et composants du SDK | créer le compte, se connecter | compte Expo, et Linux ou macOS | créer le dépôt, accepter l'envoi du code |
| Ce qui sort du PC | pas le code ; Gradle télécharge ses outils et bibliothèques | archive du projet, dans un stockage privé Google Cloud [2] ; clé de signature si Expo la gère | vérification du projet auprès d'Expo [1] | tout le dépôt, et l'APK produit |
| Coût | gratuit | gratuit : 15 builds Android, priorité basse [3] | gratuit | dépôt public : gratuit ; privé : 12 $ de calcul inclus par mois, 0,006 $ la minute Linux [4] |
| Durée | aucune source ; premier build long | arrêt à 45 min en gratuit, attente en plus [3] | aucune source | aucune source |
| Disque sur le PC | NDK 2,2 Go (mesuré sur une version voisine), plus SDK, caches et projet : prévoir 10 à 15 Go (estimation) | négligeable | comme le build local | négligeable |

**Recommandation : build local.** Le code ne sort pas, aucun compte ni clé n'est nécessaire, et la version sans Internet se refait sans repartir de zéro. Le SDK Android est déjà en grande partie installé. Repli si le poste bloque : EAS Build, avec ton accord sur l'envoi du code.

## 3. État du poste (2026-12-26, lecture seule)

| Élément | Constat | À faire |
|---|---|---|
| Node.js | 24.24.0 | rien |
| JDK | 23, et le 21 d'Android Studio. React Native demande une chaîne Java **17** | installer un JDK 17 [5] ; sinon Gradle tente de le télécharger |
| Plateforme Android | 31 à 36 (sans 32) ; il faut **37** | installer Platform 37.0 |
| Build-Tools | 35.0.0, 36.0.0, 36.1.0 ; il faut **37.0.0** | installer |
| NDK | 28.2 ; il faut **27.1.12297006** | installer |
| CMake | 3.22.1, avec Ninja 1.10.2 | rien si le chemin est court |
| Gradle | 9.9.2 en cache ; le modèle Expo demande **9.4.1** | téléchargé par `gradlew` |
| adb | 36.0.0, installé mais hors du `PATH` | chemin donné au §4 |
| `JAVA_HOME`, `ANDROID_HOME` | absents | définis pour la session au §4 |
| Disque | environ 40 Go libres, 96 % occupé | suffisant ; à surveiller |
| Mémoire | 30 Go, dont environ 2 libres au moment du relevé | fermer des applis avant de construire |
| Chemins longs de Windows | désactivés ; le dossier de travail actuel fait 172 caractères, pour une limite de 260 [6] | **construire dans un dossier court**, solution donnée par Expo [7] |

Versions demandées : lues dans `react-native` 0.88.2 et dans le modèle d'`expo` 58.1.5. À relire à chaque montée de version.

## 4. Marche à suivre

### Étape 0 — Avant de construire
1. Trancher le §1.
2. Écrire l'identifiant dans `app.json` : `"package"` dans `android`.
3. Rendre la sauvegarde visible (décision 3) et fusionner. Un oubli ici coûte un build de plus.
4. **Dans Expo Go : Plus, Sauvegarde, exporter.** Enregistrer le fichier dans la mémoire du téléphone. Vérifier qu'il est là.

> **À qui sert ce premier APK (2026-12-26)** : l'appli est destinée à tous les pilotes. Cet APK d'essai reste sur le téléphone de test, car il est signé par la clé de debug et les contrôles 054b (licences natives) et 059b (envois de ML Kit) ne sont pas faits. Une version à donner à d'autres pilotes vient après ces contrôles, signée par une clé gérée par le porteur.
>
> **Outils** : accord du porteur le 2026-12-26 pour les installer. JDK 17 en archive officielle, dans le dossier utilisateur, sans changer le Java du poste ; composants du SDK par `sdkmanager`.

### Étape 1 — Outils (porteur)
1. Installer un JDK 17. Expo conseille le Microsoft Build of OpenJDK [5].
2. Android Studio, SDK Manager, « Show Package Details » : Platform 37.0, Build-Tools 37.0.0, NDK 27.1.12297006.
3. Téléphone : options pour les développeurs, débogage USB. Le blocage automatique de Samsung (« Auto Blocker ») refuse les applis hors magasin et les commandes USB [8] : le couper pour l'installation, puis le remettre.

### Étape 2 — Dossier court
Depuis le dépôt, avec la branche à construire :

```powershell
git worktree add --detach C:\afpv develop
cd C:\afpv
npm.cmd ci
```

### Étape 3 — Build A, version normale

```powershell
$env:JAVA_HOME = "<dossier du JDK 17>"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:PATH = "$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\build-tools\37.0.0;$env:PATH"
$env:EXPO_NO_TELEMETRY = "1"
npx.cmd expo prebuild --platform android --no-install
git --no-pager diff
npm.cmd run android:construire -- --sortie C:\apk\A
```

- **Une seule commande Gradle** donne l'APK, l'arbre de ses dépendances et l'empreinte qui les lie (ticket 063). Le script `scripts/construire-android.mjs` lance `gradlew.bat` avec les options du build local : `arm64-v8a`, `cmakeObjectPathMax=0`, sans démon, quatre processus au plus. **Pas encore essayé sur un vrai build.**
- Un dossier de sortie par build, hors du dépôt : `C:\apk\A`, `C:\apk\B`, `C:\apk\C`. Relancer dans le même dossier retire d'abord les fichiers du build précédent ; un build raté n'y laisse ni APK, ni arbre, ni empreinte. Un `appli.apk` ou un `arbre.txt` sans empreinte n'est jamais effacé : la commande refuse le dossier (cas d'un build interrompu).
- `prebuild` crée `android/`, ignoré par Git, depuis le modèle déjà installé. Il change aussi deux scripts de `package.json` [9] : dans ce dossier jetable, ne pas committer.
- `arm64-v8a` seul : c'est l'architecture du téléphone de test. Moins de temps et de disque.
- **`release`, pas `debug`** : une version `debug` a besoin du serveur Metro et montre les fonctions cachées.
- Résultat, dans `C:\apk\A` : `appli.apk`, `arbre.txt` et `arbre.txt.empreinte.json`. **Garder les trois ensemble** ; l'APK peut être renommé, pas l'arbre sans son empreinte.
- Ces réglages `$env:` valent pour la fenêtre PowerShell ouverte : les refaire dans une nouvelle. Le `PATH` donne `adb`, `aapt2` et `apksigner`, utilisés au §6.
- **`cmakeObjectPathMax=0` est obligatoire** sur un Windows sans chemins longs. Expo met cette limite à 1024 : un fichier intermédiaire atteint alors 315 caractères, même dans `C:\afpv`, et le build échoue (« ninja: error: mkdir »). À 0, CMake raccourcit lui-même les chemins.
- Mesuré le 2026-12-26 : environ 4 minutes pour les dépendances, 3 min 31 pour le build qui a réussi (une partie était déjà compilée), APK de 45 Mo.
- **Installer avec `adb install --user 0 -r`** : sans `--user 0`, l'APK va aussi dans le second profil Samsung.
- Ne jamais lancer `gradlew --stop` : d'autres travaux partagent le démon.

### Étape 4 — Contrôles sans téléphone
Faire la partie 1 du §6. Un défaut trouvé ici évite une installation pour rien.

### Étape 5 — Installer

```powershell
$adb = "$env:ANDROID_HOME\platform-tools\adb.exe"
& $adb devices
& $adb install -r C:\apk\A\appli.apk
```

L'installation par `adb` n'est pas touchée par la vérification des développeurs d'Android [10].

### Étape 6 — Build B, version sans Internet
Après toutes les mesures de la version A. Dans `android\app\src\main\AndroidManifest.xml` (fichier généré), remplacer la ligne `INTERNET` par :

```xml
<uses-permission android:name="android.permission.INTERNET" tools:node="remove"/>
```

Relancer la même commande avec `--sortie C:\apk\B`, **sans refaire `prebuild`**, qui effacerait la modification. Installer avec `install -r` : même identifiant, même clé, donc les données restent. Si l'autorisation reste retirée à la fin, l'écrire dans `app.json` (`android.blockedPermissions`).

## 5. Deux types de build

| | Essai | Publication (plus tard) |
|---|---|---|
| Format | APK | AAB : ne s'installe pas directement sur un téléphone [11] |
| Commande | `npm run android:construire -- --sortie <dossier>` (`app:assembleRelease`) | la même avec `--format aab` (`app:bundleRelease`, toutes architectures) ; **jamais essayée** |
| Clé | clé de debug **fournie par le modèle Expo**, publique, la même pour tout le monde | clé d'envoi créée et gardée par le porteur seul ; Google garde la clé de signature [12] |
| Pour qui | le téléphone de test, jamais diffusé | Play Store, qui refuse les clés de debug [12] |

- Aucune clé n'est à créer pour l'essai.
- **Passage de l'essai à la version du Play Store** : signatures différentes, donc pas de mise à jour possible [12]. Exporter, désinstaller, installer, importer.
- La clé d'envoi reste hors du dépôt, avec une copie de secours. Ses mots de passe vont dans le `gradle.properties` du profil utilisateur [13], jamais dans le projet. Le bloc de signature à ajouter au build se prépare à ce moment-là.
- `versionCode` vaut 1 par défaut. À fixer et à augmenter à chaque envoi sur le Play Store.
- Compte Google Play personnel créé après le 13 novembre 2023 : test fermé avec au moins 12 testeurs pendant 14 jours [14]. Date du compte à vérifier par le porteur.

## 6. Contrôles, dans l'ordre

Trois builds en tout : A (normal), B (sans Internet), C (final, avec les corrections groupées). Noter les défauts de A sans reconstruire, sauf s'ils bloquent la suite.

### Partie 1 — Build A, sur le PC
- [ ] **BUG-001** : `allowBackup="false"` dans le manifeste final. Android Studio, « Analyze APK », ou `aapt2 dump xmltree --file AndroidManifest.xml <apk>` (dans `build-tools`).
- [ ] **Autorisations** : `aapt2 dump permissions <apk>`, comparées au §7. Toute ligne en plus est notée et expliquée.
- [ ] **059b, Firebase** : aucun `google-services.json` dans le projet, aucune valeur `google_app_id` dans l'APK.
- [ ] **Signature** : `apksigner verify --print-certs <apk>` montre la clé de debug.
- [ ] **BUG-038, chemins du poste** : `npm run apk:chemins -- <apk>`, à la racine du projet, répond « Aucune trace ». **Obligatoire avant de donner un APK ou un AAB à quelqu'un**, et à refaire sur l'AAB. À lancer sur le PC et dans la session qui ont construit le fichier : le nom cherché est celui de la session en cours.
- [ ] **054b, relevé** : à la racine du projet, `npm run licences:android -- --arbre C:\apk\A\arbre.txt --apk C:\apk\A\appli.apk --travail <dossier hors du dépôt>`. L'arbre et l'APK viennent de la même commande (§4, étape 3) : le script lit leur empreinte et **refuse** si elle manque ou si l'un des deux vient d'un autre build. Un APK construit par l'ancienne méthode est donc à refaire. À refaire **après tout build où une dépendance change** : `licences:publication` voit un paquet npm natif changé, pas une bibliothèque Android changée seule.

### Partie 2 — Build A, réseau d'abord (059b)
À faire **avant** d'ouvrir le scanner : après, la première mesure n'est plus possible sans réinstaller.
- [ ] Premier lancement : l'appli s'ouvre, icône et écran de lancement corrects, aucune autorisation demandée. Noter le temps. Une fermeture brutale ici peut venir de la réduction de code (R8), active seulement en `release` : lire `adb logcat`.
- [ ] Réseau actif, scanner jamais ouvert : volume envoyé par l'appli, et adresses si un outil de capture est choisi.
- [ ] Pendant et après des lectures de QR : même mesure. La caméra n'est demandée qu'à l'ouverture du scanner.
- [ ] Le lendemain : même mesure. Regarder aussi les services Google Play, comptés à part.
- [ ] Aucun envoi vers Firebase, aucun jeton demandé.

### Partie 3 — Build A, données et fonctions
- [ ] **Refaire l'export dans Expo Go juste avant**, puis importer ce fichier (§8) : celui de l'étape 0 ne contient pas ce qui a été saisi depuis. Comparer le nombre de quads, builds et batteries, et les photos.
- [ ] **033, parcours complet en mode avion** : créer un build, le comparer, le valider en quad, ajouter une batterie, imprimer et scanner son QR, « +1 cycle », sauvegarder, importer.
- [ ] Photos : autorisation demandée seulement à l'appui (023). Notifications : après la première charge, jamais au lancement (030).
- [ ] Rappels : icône lisible dans la barre du haut ; canaux « Rappels batteries » et « Rappel de sauvegarde » présents ; canal coupé, la ligne « Rappels coupés » apparaît (027). Rappel touché, appli fermée : le bon écran s'ouvre. Téléphone redémarré : le rappel arrive encore.
- [ ] Appli fermée, de l'icône au cycle noté : moins de 5 s, 9 fois sur 10 (026).
- [ ] **054a** : en mode avion, liste des licences et texte Apache 2.0 jusqu'à la fin.
- [ ] **033, essai de 15 minutes** : police au maximum, TalkBack, plein soleil. Liste détaillée à la fin de `docs/tickets/033-finitions.md`.
- [ ] Captures nuit et terrain de « À propos » et des licences.
- [ ] **BUG-001** : `adb shell bmgr backupnow <identifiant>` doit être refusé. Smart Switch : seulement si un second téléphone est disponible, sinon « Non vérifié ».

L'essai « deux onglets seulement » du 019 n'est plus valable : l'atelier et les batteries sont visibles depuis.

### Partie 4 — Build B, sans Internet (059b)
- [ ] `aapt2 dump permissions` : `INTERNET` absent. Données toujours là après l'installation.
- [ ] Scanner, photo, rappels, PDF, sauvegarde, import, « Voir la source » : rien ne casse.
- [ ] Laisser l'appli installée jusqu'au lendemain et relire `adb logcat` : ML Kit peut tenter un envoi plus tard, et échouer mal.
- [ ] Refaire les trois mesures de la partie 2. Appliquer le tableau de décision du 059b. **Ne jamais déclarer « aucune collecte » sur la seule absence de l'autorisation.**

### Partie 5 — Build C, final
Contient : décision sur Internet, texte ML Kit si besoin, groupe « Parties Android » des licences, défauts corrigés.
- [ ] `npm run licences:publication` passe. **Obligatoire avant de donner un APK ou un AAB à quelqu'un d'autre.**
- [ ] Partie 1 refaite en entier, puis un parcours court : lancement, scan, rappel, sauvegarde.
- [ ] Résultats reportés dans BUG-001, 054, 059 et 033.

## 7. Configuration

Autorisations lues dans l'APK du premier build et dans les manifestes de ses bibliothèques (054b, 2026-12-26).

| Autorisation | Utile | Raison |
|---|---|---|
| `CAMERA` | oui | QR codes, photo du quad |
| `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED` | oui | rappels, y compris après un redémarrage |
| `VIBRATE` | oui | retours au toucher |
| `INTERNET` | à prouver | aucun appel réseau dans notre code ; essai au build B |
| `READ_` et `WRITE_EXTERNAL_STORAGE` | sans effet sur le téléphone de test | limitées à Android 12L et avant ; gardées pour les anciens téléphones |
| `RECORD_AUDIO` | non | déjà retirée |
| `SYSTEM_ALERT_WINDOW` | non | affichage par-dessus les autres applis, outil de développement : **retirée** |
| `…DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | oui | créée par `androidx.core` pour protéger l'appli, propre à elle |

### Ajoutées par les bibliothèques, et que l'appli n'utilise pas (054b)
Preuves lues dans le code de l'APK et dans les sources. **Le retrait n'est pas encore essayé sur l'appareil.**

| Autorisation | Ajoutée par | À quoi elle sert | Décision |
|---|---|---|---|
| 16 autorisations de pastille (Samsung, HTC, Sony, Huawei, Oppo, Anddoes, Majeur, Everything, `READ_APP_BADGE`) | ShortcutBadger 1.1.22, par `expo-notifications` | nombre sur l'icône de l'appli | **retirées** : un seul appelant, `setBadgeCountAsync`, jamais appelé par l'appli |
| `com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE` | Install Referrer 2.2, par `expo-application` | savoir d'où vient l'installation | **retirée** : un seul appelant, `getInstallReferrerAsync`, jamais appelé |
| `com.google.android.c2dm.permission.RECEIVE` | `firebase-messaging` 25.0.1, `play-services-cloud-messaging` | recevoir les messages d'un serveur | **retirée** : aucun serveur, et Firebase ne démarre pas (pas de `google_app_id`). Les rappels locaux passent par `AlarmManager` |
| `android.permission.WAKE_LOCK` | les deux mêmes | garder le téléphone éveillé pendant la réception d'un message ou la demande d'un jeton | **retirée** : dans l'APK, seul Firebase Messaging prend un tel verrou. Ni les rappels, ni leur remise en place au redémarrage, ni la caméra n'en prennent |
| `android.permission.ACCESS_NETWORK_STATE` | Firebase, `play-services-cloud-messaging`, Media3, transport de mesures de ML Kit | savoir si le réseau est là | **gardée** : le transport de ML Kit la lit sans vérifier qu'il l'a ; sans elle, une erreur est possible. À revoir avec la décision sur `INTERNET` |
| `RECEIVE_BOOT_COMPLETED` | `expo-notifications` | remettre les rappels après un redémarrage | **gardée** |

Si l'appli affiche un jour une pastille ou reçoit des notifications d'un serveur, remettre l'autorisation correspondante. Un test échoue si notre code appelle ces fonctions (`tests/outillage/premier-build-revue.test.ts`).

**À contrôler au prochain build** : `aapt2 dump permissions` ne montre plus ces 19 lignes ; rappel reçu écran éteint ; rappel reçu après un redémarrage ; scan d'un QR code.

Changé dans cette branche, sans rien figer :
- `SYSTEM_ALERT_WINDOW` retirée (`android.blockedPermissions`).
- Icône des rappels : sans elle, le code d'`expo-notifications` prend l'icône de l'appli, qu'Android risque d'afficher comme une forme pleine.
- `enableRemoteNotifications: false` : retire de la configuration iPhone le droit aux notifications envoyées par un serveur, inutile ici.
- `.gitignore` : `keystore.properties`, `credentials.json`, `*.apk`, `*.aab`. `/android`, `*.jks` et `*.keystore` y étaient déjà.
- Tests de ces réglages dans `tests/outillage/sauvegarde-systeme.test.ts`.

Déjà correct : version 0.1.0, icônes adaptative et monochrome en 1024 × 1024, sauvegarde automatique coupée.

## 8. Données déjà dans Expo Go

- Expo Go et l'appli installée sont deux applis pour Android : **les données ne passent pas toutes seules**. Rien n'est effacé dans Expo Go.
- Seul passage : export dans Expo Go, import dans l'appli installée. L'import **remplace** tout ce qu'elle contient : le faire avant d'y saisir quoi que ce soit.
- Suivent : builds, quads, batteries, historique, pièces du pilote, photos réduites. Les QR codes collés restent valables.
- Ne suivent pas : apparence, dernier filtre du catalogue, saisies en cours.
- Après l'import, ne plus rien saisir dans Expo Go : les deux copies divergeraient. Couper ses notifications dans les réglages du téléphone, sinon les rappels arrivent en double.
- Garder le fichier et les données d'Expo Go jusqu'à la fin de la partie 3.
- **Désinstaller l'appli efface ses données**, et la sauvegarde automatique est coupée : toujours exporter avant.

## 9. Sources, lues le 2026-12-26

1. EAS en local : https://docs.expo.dev/build-reference/local-builds/
2. Déroulé d'un build Android sur EAS : https://docs.expo.dev/build-reference/android-builds/
3. Tarifs d'Expo (la page ne précise pas la période des 15 builds) : https://expo.dev/pricing ; quotas remis à zéro chaque mois : https://docs.expo.dev/billing/plans/
4. GitHub Actions : https://docs.github.com/en/billing/concepts/product-billing/github-actions
5. Environnement de build local : https://docs.expo.dev/get-started/set-up-your-environment/?platform=android&device=physical&mode=development-build&buildEnv=local
6. Limite des chemins : https://learn.microsoft.com/en-us/windows/win32/fileio/maximum-file-path-limitation
7. Chemins longs et Expo : https://docs.expo.dev/troubleshooting/windows-long-paths/ . Autre solution : activer les chemins longs (droits administrateur, redémarrage) **et** installer CMake 3.31.6.
8. Auto Blocker, lu dans les résultats de recherche seulement : https://www.samsung.com/us/support/answer/ANS10003636
9. `prebuild` : https://docs.expo.dev/workflow/continuous-native-generation/
10. Vérification des développeurs : https://developer.android.com/developer-verification/guides/faq
11. APK et AAB : https://docs.expo.dev/build-reference/apk/
12. Signature : https://developer.android.com/studio/publish/app-signing
13. Build de publication en local : https://docs.expo.dev/guides/local-app-production/
14. Tests exigés par le Play Store : https://support.google.com/googleplay/android-developer/answer/14151465?hl=en
15. Règles de l'identifiant : https://developer.android.com/build/configure-app-module

## 10. Revue + QA (2026-12-26)
**Vert.** La configuration et la marche à suivre peuvent servir au premier build. Rien n'a été construit : ni prebuild, ni Gradle.

**Vérifié dans le code installé**
- **Autorisations** : `SYSTEM_ALERT_WINDOW` et `RECORD_AUDIO` retirées. Le modèle Expo demande la première aussi dans ses manifestes `debug`, sans effet sur la version `release`. Caméra, galerie (Android 12L et avant), vibreur, notifications et redémarrage gardés. Le partage n'en demande pas.
- **`allowBackup`** : `false` dans le manifeste calculé et dans le modèle.
- **Icône des rappels** : 96 × 96, 8 bits avec transparence, coins transparents. Posée dans les deux réglages lus par `expo-notifications`. Réduite par l'outil d'Expo que `prebuild` utilise : les quatre moteurs restent lisibles de 24 à 96 pixels. Sans elle, le code prend bien l'icône de l'appli.
- **`enableRemoteNotifications: false`** : option reconnue par la version installée, iPhone seulement. Les rappels locaux n'en dépendent pas.
- **`.gitignore`** : `android/`, clés, mots de passe de signature, APK et AAB ignorés ; aucun fichier déjà suivi n'est touché.
- **Versions du §3** : Gradle 9.4.1, Build-Tools 37.0.0, NDK 27.1.12297006, Java 17, plateforme 37, relues dans `react-native` et dans le modèle Expo. R8 est bien actif en `release`.
- **Marche à suivre** : l'appli installée a son propre identifiant, donc rien ne touche aux données d'Expo Go. Les versions A, B et C ont la même clé, celle du modèle : `install -r` garde les données. Le dossier jetable doit être propre avant `prebuild`, qui recrée `android/`.
- **Données personnelles** : aucune dans ce document.

**Corrigé dans la passe** (commit séparé, document seulement)
- Export d'Expo Go à refaire juste avant l'import : le premier peut dater de plusieurs jours.
- `PATH` complété : `adb`, `aapt2` et `apksigner` étaient cités au §6 sans chemin.
- Canal « Rappel de sauvegarde » ajouté aux contrôles ; `git diff` sans page à fermer.

| N° | Classe | Remarque |
|---|---|---|
| 1 | Mineur | `google-services.json` et une clé de compte de service Google (`.json`) ne sont pas ignorés par Git. Rien de tel n'existe aujourd'hui, et le §6 contrôle l'absence du premier. À ajouter au plus tard avec la publication. |
| 2 | Mineur | Rien ne dit de supprimer `C:\afpv` à la fin (`git worktree remove`), alors que le disque est presque plein. |

**Suites (2026-12-26)** : `"package": "fr.atelierfpv.app"` écrit dans `app.json` ; fichiers Google ajoutés à `.gitignore`. La sauvegarde devient visible au ticket 060, à fusionner avant le build.

**Ménage, une fois les contrôles finis et les APK copiés ailleurs** : `git worktree remove --force C:\afpv`, depuis le dépôt.

**Tests** : `tests/outillage/premier-build-revue.test.ts`, 15 tests. **Contre-épreuves** (réglage cassé, test en échec, fichier restauré) : caméra retirée ; notifications retirées ; `SYSTEM_ALERT_WINDOW` gardée ; `allowBackup: true` ; notifications d'un serveur permises ; icône absente ; icône de l'appli à la place ; APK suivi par Git.

**Contrôles** : 20 tests ciblés, types, lint, expo-doctor (20/20), export Android et iOS, `licences:verifier`. Suite complète non relancée, déjà passée avant cette revue.

**Non vérifié** : le build lui-même, le manifeste final fusionné, les autorisations ajoutées par Firebase, ML Kit et Play services, l'icône sur le téléphone, les pages web du §9.
