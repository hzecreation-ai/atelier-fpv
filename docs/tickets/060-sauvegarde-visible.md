# 060 — Rendre visible la sauvegarde

- Taille : S — Écran : oui — US : SAV-1, SAV-2, SAV-3
- Dépend de : 019, 023, 030, 031, 032.
- Branche : `feature/060-sauvegarde-visible`
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## But
Dans une version diffusée, le pilote sauvegarde ses données et les importe sur un autre téléphone. Le porteur s'en sert dès le premier APK pour y faire passer ses données d'Expo Go (accord du porteur, 2026-12-26).

La version diffusée montre alors tout, sauf la démonstration.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Version diffusée : « Sauvegarde » dans Plus, son écran, l'import, son rappel. Seule la démonstration est fermée.
- [x] Export dans Expo Go, import dans une appli neuve : batteries et historique, quads, builds, pièces du pilote, réglages et photo identiques ; rappels refaits ; l'appli neuve exporte à son tour.
- [x] Aucun texte de sécurité changé.

### À essayer sur le Galaxy S25 Ultra, avec le premier APK
- [ ] Dans Expo Go : « Sauvegarder mes données », ranger le fichier dans « Mes fichiers » ou un cloud. Dans l'APK : l'importer. Les nombres annoncés avant l'import, les photos et une fiche de chaque sorte sont justes.
- [ ] Une étiquette imprimée depuis Expo Go, scannée dans l'APK, ouvre sa batterie.
- [ ] Depuis l'APK : « Sauvegarder mes données » ouvre le partage, et le fichier arrive.
- [ ] « À propos » de l'APK affiche la version.
- [ ] **Garder Expo Go et le fichier tant que tout n'est pas vérifié.** Ensuite, retirer Expo Go ou couper ses notifications : ses rappels de batterie continueraient à côté de ceux de l'APK.

## Réalisation (2026-12-26)
- `src/fonctions.ts` : `sauvegarde: true`.
- **Textes retirés** (`fr.json`, code, maquettes, tests), que plus aucun réglage n'affiche : `build.supprimer.question_sans_quad`, `perso.corriger.effet_sans_quad_one` et `_other`, `perso.retirer.aide_sans_quad`, `quad.supprimer.question_sans_batterie`, `quad.photo.aide_sans_sauvegarde`, `glossaire.cycle_sans_batterie`.
- **Gardé, pour pouvoir cacher de nouveau une fonction** : l'interrupteur lui-même, et tout ce qui ferme ses adresses, onglets, lignes de Plus, boutons, sections et rappels, dont le retrait des rappels de sauvegarde déjà prévus. L'aide d'un QR code inconnu reste masquée si la sauvegarde l'est : c'est une condition, pas un texte de plus.
- **Conséquence** : une fonction cachée de nouveau serait encore citée par sept phrases, celles dont la variante est retirée. Le test les nomme (`SANS_VARIANTE`) et refuse toute autre.
- Tests de la version diffusée : plus d'exception pour « À propos ». Nouveau contrôle : `__DEV__` n'apparaît que dans la démonstration, sa ligne de Plus et `src/fonctions.ts`.

### D'Expo Go à l'appli installée
Aucune correction n'a été nécessaire.

| Point | Constat |
|---|---|
| Photos | La base note `photos/<nom>.jpg`, jamais un chemin absolu. Le fichier contient les images elles-mêmes ; l'import les réécrit sous un nouveau nom et ignore le chemin du fichier. |
| Dossiers, base | Propres à chaque appli. Rien n'est lu dans ceux d'Expo Go. |
| Choix du fichier | Aucun filtre de type : un fichier renommé ou changé de type par un cloud reste proposé. |
| Partage | `expo-sharing` déclare lui-même son accès aux fichiers dans l'APK, au nom de l'appli. Rien à régler. |
| Version | Lue dans `app.json`, dans Expo Go comme dans l'APK, où `expo-constants` l'embarque. L'import ne la compare pas : seule compte la version du format. |
| Mode développement | Aucun code de l'export ni de l'import n'en dépend. |

Ne passent pas, comme prévu (ADR 0013) : l'apparence choisie et les saisies en cours.

### À prévoir pour l'APK, hors de ce ticket
- `android.package` : fait avec le premier build. Il est définitif : le changer ferait une autre appli, sans les données.
- **Même signature d'une version à l'autre.** Sinon Android refuse la mise à jour ; il faut désinstaller, et les données partent (`allowBackup` est faux). Dans ce cas, exporter avant.
- Icône des notifications : faite avec le premier build. À regarder sur le téléphone.

### Comment tester
`npx jest tests/ui/parcours-changement-appli tests/ui/version-diffusee tests/ui/parcours-atelier tests/ui/glossaire src/fonctions`.

Contre-épreuve : douze défauts introduits un par un, onze détectés. Le dernier, le chemin de photo du fichier gardé à la lecture, est sans effet : l'import le remplace ensuite.

Le partage et le choix du fichier sont simulés, sur le système de fichiers en mémoire d'Expo. Suite complète et construction non lancées (QA).

## Revue + QA (2026-12-26)
Sur la tête de la branche, `develop` réuni (premier build Android).

**Verdict : vert.** Aucun défaut bloquant ni important.

**Vérifié**
- **Version diffusée** : dans le code d'un export Android de production, `__DEV__` vaut `false`, les quatre fonctions sont à `true`, l'adresse de la démonstration est fermée et sa ligne de Plus n'est plus dans le code. Toutes les adresses de `app` s'ouvrent.
- **Textes retirés** : les sept clés ne sont plus ni dans le code, ni dans `fr.json`, ni dans l'export. `fr.json` ne perd que ces lignes ; aucun autre texte ne change. `besoins.md` n'est pas touché, et son tableau §6.6 est toujours égal à `fr.json`.
- **Export puis import** : le test compare toutes les tables, chacune remplie, le contenu de la photo, son nouveau dossier, les rappels et un second export. Il prouve ce qu'il annonce.
- **Rien de perdu** : fichier abîmé, trop récent, import interrompu à la dernière table. Tables, photo et rappels restent les mêmes, aussi après une relance.
- **Rappel de sauvegarde** : appli vide, aucun rappel ; notifications refusées, aucune demande ni message, et l'écran Sauvegarde dit qu'elles sont bloquées. L'autorisation n'est jamais demandée au lancement.
- Suite complète : 254 suites, 9 592 tests verts. Types, lint, expo-doctor, construction Android et iOS, licences verts.

**Ajouté** : `tests/ui/parcours-changement-appli-revue.test.tsx`, 4 tests.

**Contre-épreuves** (code remis ensuite) : douze défauts, douze détectés. Sauvegarde cachée ; `__DEV__` dans un quatrième fichier ; adresse, puis ligne de la démonstration ouvertes ; photos, résistances, historique du quad, puis réglages oubliés à l'import ; rappel non refait ; import sans transaction ; photos effacées avant l'import ; autorisation demandée au lancement.

| N° | Classe | Remarque |
|---|---|---|
| 1 | Mineur, corrigé | La liste `SANS_VARIANTE` acceptait aussi un mot seul, comme un titre « Batteries » affiché alors que les batteries sont cachées. Sans effet sur la version actuelle, qui montre tout. |
| 2 | Mineur, corrigé | Deux tests disaient « version diffusée » pour une sauvegarde cachée : renommés. |
| 3 | Mineur, corrigé | « À prévoir pour l'APK » et `premier-build-android.md` décrivaient l'état d'avant la réunion. Deux lignes vides en trop. |
| 4 | Mineur, au chef de projet | Le porteur repart de zéro : sans essai voulu, l'import ne serait jamais fait sur un vrai téléphone. Le faire avec quelques données inventées et une photo, avant la diffusion à d'autres pilotes. |

**Non vérifié sur appareil** : partage, choix du fichier, vrais fichiers et vraies notifications sont simulés ici. Une coupure du téléphone en plein import est simulée par un échec de la base, pas par un arrêt réel. iPhone non essayé.
