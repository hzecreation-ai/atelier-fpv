# BUG-038 — Le nom de session Windows du poste est écrit dans l'APK

- Trouvé le 2026-12-26, revue du 054b. **Existait avant** : l'APK étudié est antérieur à ce ticket.
- Gravité : **importante, à corriger avant de donner l'APK à quelqu'un**. Aucun effet dans l'appli.
- Statut : **à faire**

## Reproduire
Chercher `C:/Users/` dans les fichiers `lib/arm64-v8a/*.so` de l'APK. Cinq le contiennent, suivi du nom de session puis de `/.gradle/caches/…/react-android-0.88.2-release/prefab/…` :
`libappmodules.so`, `libreact_codegen_rngesturehandler_codegen.so`, `libreact_codegen_rnscreens.so`, `libreact_codegen_rnsvg.so`, `libreact_codegen_safeareacontext.so`.

N'importe quel destinataire de l'APK peut le lire. Le code JavaScript embarqué n'en contient pas.

## Cause probable
Les en-têtes de React Native, lus dans le cache Gradle du profil utilisateur, écrivent leur propre chemin (`__FILE__`) dans le code compilé.

## Pistes, non essayées
- Construire avec `GRADLE_USER_HOME` sur un dossier neutre, par exemple `C:\g`. Rien à changer dans le projet, mais tout est à télécharger de nouveau.
- Ou passer `-ffile-prefix-map` au compilateur C++, par un réglage appliqué au `prebuild`.

## Critères
- [ ] Aucun `C:/Users/`, `C:\Users\` ni nom de session dans aucun fichier de l'APK.
- [ ] Ce contrôle est ajouté à la partie 1 de `docs/premier-build-android.md`, §6, et refait sur l'AAB.
