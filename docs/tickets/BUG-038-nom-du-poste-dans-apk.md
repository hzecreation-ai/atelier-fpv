# BUG-038 — Le nom de session Windows du poste est écrit dans l'APK

- Trouvé le 2026-12-26, revue du 054b. **Existait avant** : l'APK étudié est antérieur à ce ticket.
- Gravité : **importante, à corriger avant de donner l'APK à quelqu'un**. Aucun effet dans l'appli.
- Statut : **revue + QA verte** (second passage, 2026-12-27), **fusionné dans `develop`** (2026-12-27). Restent ouverts : contrôle de l'AAB, essai de l'APK corrigé sur le téléphone.

## Reproduire
Chercher `C:/Users/` dans les fichiers `lib/arm64-v8a/*.so` de l'APK. Cinq le contiennent, suivi du nom de session puis de `/.gradle/caches/…/react-android-0.88.2-release/prefab/…` :
`libappmodules.so`, `libreact_codegen_rngesturehandler_codegen.so`, `libreact_codegen_rnscreens.so`, `libreact_codegen_rnsvg.so`, `libreact_codegen_safeareacontext.so`.

N'importe quel destinataire de l'APK peut le lire. Le code JavaScript embarqué n'en contient pas.

## Cause probable
Les en-têtes de React Native, lus dans le cache Gradle du profil utilisateur, écrivent leur propre chemin (`__FILE__`) dans le code compilé.

## Pistes de départ
- Construire avec `GRADLE_USER_HOME` sur un dossier neutre, par exemple `C:\g`. Rien à changer dans le projet, mais tout est à télécharger de nouveau.
- Ou passer `-ffile-prefix-map` au compilateur C++, par un réglage appliqué au `prebuild`.

## Critères
- [x] Aucun `C:/Users/`, `C:\Users\` ni nom de session dans aucun fichier de l'APK.
- [x] Ce contrôle est ajouté à la partie 1 de `docs/premier-build-android.md`, §6.
- [ ] Contrôle refait sur l'AAB, quand il existera.

## Correction (2026-12-26)
**Cause confirmée** : les en-têtes de React Native, lus dans le cache Gradle, écrivent leur chemin dans le code compilé.

- **`plugins/chemins-neutres.js`**, déclaré dans `app.json`, ajoute un bloc à `android/build.gradle` à chaque `prebuild`. Il fait passer `-ffile-prefix-map` au compilateur C et C++ de tous les modules, par `plugins/chemins-neutres.cmake` : profil, cache Gradle, SDK et projet deviennent `/profil`, `/gradle`, `/sdk`, `/projet`. Les dossiers sont lus au moment du build, aucun n'est écrit dans un fichier. Si le modèle d'Expo change, le `prebuild` s'arrête au lieu d'oublier le réglage.
- **`scripts/chemins-apk.mjs`** (`npm run apk:chemins -- <apk ou aab>`) décompresse tous les fichiers et échoue s'il trouve un chemin de poste ou le nom de session, qu'il n'affiche jamais.
- Aucune bibliothèque ajoutée. `GRADLE_USER_HOME` neutre : inutile.

### Preuves
Même code (b56296a), même commande de build, avec et sans le bloc.

| | Avant | Après |
|---|---|---|
| Contrôle | échec, dans les 5 `.so` de la fiche | aucune trace, 1 306 fichiers |
| Fichiers `.so` | 30 | les mêmes 30, dont 11 recompilés, à 16 octets près |
| Autres fichiers | | identiques |
| Autorisations, signature de debug | | identiques |

- Bloc produit par le plugin déclaré dans `app.json`, comparé au fichier qui a servi au build : identique.
- Types, lint et suite complète verts : 260 suites, 9 802 tests.
- Tests : `tests/outillage/chemins-apk.test.ts`, chaque motif en UTF-8 et UTF-16, compressé ou non, archive imbriquée, nom de fichier, archive abîmée.

### Non vérifié
- Un vrai `prebuild` avec le plugin, l'AAB, les autres architectures.
- L'APK corrigé n'a pas été lancé sur le téléphone.

## Revue + QA (2026-12-26)
**Verdict : rouge.** L'APK corrigé est propre et rien d'autre n'y a changé. Mais le réglage casse le build sur certains postes, et le contrôle ne marche pas partout.

| N° | Classe | Remarque |
|---|---|---|
| 1 | **Important** | **Dossier avec une espace : le build échoue.** Essayé avec le CMake du SDK et le compilateur du NDK 27.1 : `no such file or directory: 'Dupont=/profil'`. Sont concernés le profil, le cache Gradle, le SDK et le projet. Avec des guillemets autour de l'option entière, le même essai réussit et le chemin est bien remplacé. |
| 2 | **Important** | **Nom affiché en partie s'il contient une espace** : `C:/Users/Jean Dupont/` devient `C:/Users/*** Dupont/`. Le masque du dossier passe avant celui du nom, et s'arrête à l'espace. |
| 3 | **Important** | **Nom de session courant : échec à tort.** Sur l'APK propre, `runner` (GitHub Actions) donne 2 traces, `root` 17, `user` 14, `admin` 3. Un APK construit sur GitHub serait toujours refusé. Piste : chercher ces noms seulement dans un chemin. |
| 4 | Mineur | Majuscule accentuée : session `Émile`, texte `ÉMILE`, non trouvé. Le chemin `C:/Users/` reste vu de toute façon. |

Reproduire 1 à 3 : `it.failing` de `tests/outillage/chemins-apk.test.ts`, à passer en `it` une fois corrigés.

**Vérifié**
- **Plugin** : bloc identique à celui du build ; modèle d'Expo installé identique à celui qui a servi ; rejoué, aucun doublon ; ligne attendue absente ou modifiée, ou fichier Kotlin, erreur nette. Il n'agit que sur Android, et au `prebuild` seulement : sans effet sur iPhone ni dans Expo Go. Aucun chemin écrit en dur. Rien n'y est propre à Windows : Linux et macOS vérifiés à la lecture seulement.
- **Contrôle** : échec sur l'APK d'avant (15 traces, 5 `.so`), réussite sur le nouveau (1 306 fichiers), nom de session jamais affiché dans ces deux cas. Dix lancements par un tube, code de sortie toujours juste. Fichier absent ou tronqué : code 2.
- **Recherche indépendante** dans le nouvel APK, tous fichiers décompressés, UTF-8 et UTF-16 : ni nom de session, ni `Users/`, ni disque, ni dossier du projet.
- **Écarts entre les deux APK** : mêmes 1 306 fichiers, 11 `.so` différents. Cinq perdent 16 octets, ceux de la fiche. Les six autres ne changent que par leur numéro de construction, 20 octets. Autorisations identiques.
- 373 tests ciblés, types, lint, expo-doctor (20/20). **Contre-épreuves** : 7 défauts, 7 détectés, fichiers restaurés.

**Non vérifié** : un vrai `prebuild` avec le plugin, un build sous Linux ou macOS, l'AAB, les autres architectures, l'APK corrigé sur le téléphone.

## Suites de la revue (2026-12-26)
| N° | Correction |
|---|---|
| 1 | L'option n'est plus dans `cFlags` : `plugins/chemins-neutres.cmake`, lu par chaque module, la pose, et CMake met lui-même les guillemets. **Des guillemets dans `cFlags` ne suffisent pas** : essayé avec Gradle sous Windows, ils se perdent quand il lance CMake, et le build échoue. |
| 2 | Le nom est masqué en premier et en entier, avant de raccourcir la ligne affichée. Le dossier de profil d'une autre personne est masqué jusqu'à la barre suivante. |
| 3 | Règle ci-dessous. |
| 4 | Majuscules accentuées reconnues, accent séparé de macOS compris. |

### Règle pour le nom de session
- **Propre à une personne** : cherché partout, dans un chemin ou non.
- **Courant** (liste `NOMS_COURANTS` du script : `runner`, `root`, `user`, `admin`…) **ou de moins de 4 lettres** : cherché seulement après `Users`, `home` ou `Documents and Settings`. Le script le signale.
- Les chemins `C:/Users/`, `/Users/` et `/home/` restent refusés partout, quel que soit le nom.
- Un prénom qui est aussi un mot du code et n'est pas dans la liste donnera un échec à tort : à regarder, pas à ajouter d'office.
- Limite : `/root/` seul n'est pas signalé, il ne désigne personne.

### Preuves
- **Dossier avec une espace** : module `react-native-screens` construit par Gradle avec un dossier fictif « C:/Dossier essai » ajouté à la liste ; build réussi, option entre guillemets dans la commande du compilateur. Non essayé avec un vrai profil de ce genre.
- **Nouvel APK**, même code b56296a : aucune trace dans 1 306 fichiers, y compris avec `runner` comme nom de session. Mêmes fichiers, autorisations et signature qu'avant la correction. L'APK d'avant échoue toujours (15 traces).
- 24 tests ciblés, types, lint. Contre-épreuves : 7 défauts, 7 détectés, dont un après l'ajout d'un test.

## Revue + QA, second passage (2026-12-27)
**Verdict : vert.** Les 4 remarques sont corrigées. Un défaut mineur trouvé, corrigé dans la passe.

| N° | Classe | Remarque |
|---|---|---|
| 5 | Mineur, **corrigé** | Session `user` ou `home` : le dossier d'une **autre** personne restait affiché (`C:/***s/Marie Curie/`), car masquer la session abîmait le mot « Users ». Le dossier de profil est maintenant masqué en premier. 2 tests ajoutés, en échec sans la correction. |
| 6 | Mineur, laissé | Contrôle : `C:/Users\x` (barres mélangées) et `C:/USERS/` ne sont pas vus quand le dossier est celui d'une autre personne. Celui de la session en cours l'est toujours, même avec un nom courant. |
| 7 | Mineur, laissé | Un dossier dont le nom contient `=` est mal remplacé : le compilateur coupe au premier `=`. Très rare, et le contrôle de l'APK reste là pour le nom de session. |

**Vérifié (Linux)**
- **Remarque 1** : vrai `prebuild` dans une copie au chemin avec espace, bloc présent une fois ; relancé, `build.gradle` identique. Bloc évalué par Gradle avec un faux module Android, projet, cache et SDK dans des dossiers avec espace, puis sans variable SDK : options entières. CMake et clang compilent ensuite, chemin remplacé par `/projet`.
- **`chemins-neutres.cmake` seul**, en C et C++ : espace, apostrophe, parenthèses, `$`, `&`, `#`, `%`, virgule, crochet, accents : tous remplacés.
- **Remarques 2 à 4** : une vingtaine d'archives d'essai, dont noms courts, caractères spéciaux, UTF-16, `Jean%20Dupont`, nom court Windows (`JEANDU~1`). Nom de session jamais affiché.
- **Codes de sortie** : 0 sain, 1 trace, 2 sans argument, fichier absent ou dossier.
- Aucun module installé ne remplace la liste d'arguments CMake ni `CMAKE_PROJECT_INCLUDE`.
- 50 tests ciblés, types, lint.

**Non vérifié** : build Android complet (pas de SDK ici), donc ni APK ni AAB contrôlé dans ce passage ; Windows et macOS ; autres architectures ; APK corrigé sur le téléphone. Suite complète : lancée à part par le chef de projet.

## Sur l'APK du 2026-12-28
`npm run apk:chemins` sur l'APK de `develop` e4a5ac7, construit sous Windows avec le plugin : aucune trace dans 1 306 fichiers. APK installé sur le téléphone. Son usage n'est pas encore confirmé ; l'AAB reste à contrôler.
