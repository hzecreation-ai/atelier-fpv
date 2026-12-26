# BUG-038 — Le nom de session Windows du poste est écrit dans l'APK

- Trouvé le 2026-12-26, revue du 054b. **Existait avant** : l'APK étudié est antérieur à ce ticket.
- Gravité : **importante, à corriger avant de donner l'APK à quelqu'un**. Aucun effet dans l'appli.
- Statut : **en revue** (2026-12-26). Branche `fix/BUG-038-chemins-apk`.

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
