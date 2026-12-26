# 060 — Rendre visible la sauvegarde

- Taille : S — Écran : oui — US : SAV-1, SAV-2, SAV-3
- Dépend de : 019, 023, 030, 031, 032.
- Branche : `feature/060-sauvegarde-visible`
- Statut : **en revue** (2026-12-26) — **Non vérifié sur appareil** : essai avec le premier APK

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
- `app.json` n'a pas d'`android.package`. Il est obligatoire, et définitif : le changer ferait une autre appli, sans les données.
- **Même signature d'une version à l'autre.** Sinon Android refuse la mise à jour ; il faut désinstaller, et les données partent (`allowBackup` est faux). Dans ce cas, exporter avant.
- `expo-notifications` n'est pas dans les `plugins` : sans icône dédiée, Android peut afficher un carré uni à côté des rappels.

### Comment tester
`npx jest tests/ui/parcours-changement-appli tests/ui/version-diffusee tests/ui/parcours-atelier tests/ui/glossaire src/fonctions`.

Contre-épreuve : douze défauts introduits un par un, onze détectés. Le dernier, le chemin de photo du fichier gardé à la lecture, est sans effet : l'import le remplace ensuite.

Le partage et le choix du fichier sont simulés, sur le système de fichiers en mémoire d'Expo. Suite complète et construction non lancées (QA).
