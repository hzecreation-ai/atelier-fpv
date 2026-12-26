# BUG-038 — Le nom de session Windows du poste est écrit dans l'APK

- Trouvé le 2026-12-26, revue du 054b. **Existait avant** : l'APK étudié est antérieur à ce ticket.
- Gravité : **importante, à corriger avant de donner l'APK à quelqu'un**. Aucun effet dans l'appli.
- Statut : **revue + QA rouge** (2026-12-26), à corriger. Branche `fix/BUG-038-chemins-apk`.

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

- **`plugins/chemins-neutres.js`**, déclaré dans `app.json`, ajoute un bloc à `android/build.gradle` à chaque `prebuild`. Il passe `-ffile-prefix-map` au compilateur C et C++ de tous les modules : profil, cache Gradle, SDK et projet deviennent `/profil`, `/gradle`, `/sdk`, `/projet`. Les dossiers sont lus au moment du build, aucun n'est écrit dans un fichier. Si le modèle d'Expo change, le `prebuild` s'arrête au lieu d'oublier le réglage.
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
- Un dossier de profil avec une espace dans son nom : l'option serait coupée en deux.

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
