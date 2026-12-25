# 031a — Fichiers de sauvegarde sur le téléphone

- Taille : S — Écran : non
- US : SAV-1, SAV-2 (accès aux fichiers). Dépend de : 011, BUG-004. Suite : 031 (écran).
- Branche : `feature/031a-fichiers-sauvegarde`
- Statut : **en revue** (2026-12-25) — **Non vérifié sur appareil**

## But
Écrire la sauvegarde dans un fichier et ouvrir le partage du téléphone ; faire choisir un fichier et le lire. Partie du 031 qui n'attend pas la maquette (cadrage de l'architecte du 2026-12-25).

## Règles
1. **Export en deux étapes** (PO, 2026-12-25) : « préparer » écrit le fichier temporaire et rend les manques et la taille ; « partager » ouvre le partage de ce même fichier, et peut être rappelé. « Abandonner » efface le fichier préparé. Un fichier partagé est effacé ensuite **sans couper un partage en cours**.
2. **Import** : taille contrôlée avant le chargement en mémoire, lecture, contrôle existant (`analyserSauvegarde`), résultat typé. **Rien n'est remplacé** : c'est à l'appelant de demander la confirmation, puis d'appeler `importerSauvegarde`.
3. Un partage ou un choix annulé est un résultat normal, pas une erreur.
4. Aucun fichier de sauvegarde ne reste dans l'appli après usage. Après un arrêt brutal, il est effacé à la prochaine utilisation.
5. Aucun texte en dur ; le format ne change pas (047 en parallèle). Photos hors de ce ticket (021).

## Critères d'acceptation
- [x] Un fichier exporté est relu par le choix de fichier, puis importé.
- [x] Manques et taille connus avant l'ouverture du partage. « Partager à nouveau » reprend le même fichier.
- [x] Abandonner : fichier jamais partagé effacé aussitôt ; déjà partagé, à la fin de son délai.
- [x] Choix annulé : `annule`. Partage refermé, annulé ou non : `referme`, jamais un succès.
- [x] Fichier trop gros : refusé sans être lu. Un export n'est jamais trop gros pour être relu.
- [x] Panne : résultat `echec`. Aucun fichier gardé, sauf après une panne du partage, pour réessayer.
- [x] Fichier partagé gardé pendant le délai, même si un autre export suit, puis effacé.
- [x] Restes d'un arrêt brutal effacés à l'utilisation suivante (Android ; limite sur iPhone ci-dessous).
- [x] Logique testée avec un faux téléphone ; adaptateur Expo séparé.
- [ ] Essai sur le Galaxy S25 (voir plus bas).

## Réalisation (2026-12-25)

### Fichiers
- `src/sauvegarde/fichiers.ts` : logique, sans Expo. `creerFichiersSauvegarde(telephone)` rend `preparer`, `partager`, `abandonner`, `choisir` et `nettoyer`.
- `src/sauvegarde/fichiersExpo.ts` : adaptateur, et `fichiersSauvegarde`, l'instance à utiliser dans l'écran.
- Tests : `tests/sauvegarde/fichiers.test.ts`, `tests/sauvegarde/fichiers-expo.test.ts`.
- `package.json` et son verrou ; `docs/architecture.md` §7, `docs/tests.md`, `docs/decoupage.md`.

### Bibliothèques
Ajoutées par `npx expo install`, déjà prévues par l'ADR 0002. La documentation du SDK 58 (docs.expo.dev, consultée le 2026-12-25) indique « Included in Expo Go » pour les trois.

| Paquet | Version | Usage |
|---|---|---|
| `expo-file-system` | ~58.0.18 | écrire, lire, mesurer, effacer (déjà installé par `expo`) |
| `expo-sharing` | ~58.0.25 | partage du système |
| `expo-document-picker` | ~58.0.5 | choix du fichier |

`expo install` avait ajouté l'extension `expo-sharing` dans `app.json` : retirée. Elle ne sert qu'à **recevoir** des partages d'autres applis.

### Choix
- **Effacement une heure après le dernier partage** (`DELAI_EFFACEMENT_MS`). Le partage se referme dès qu'une appli est choisie, alors qu'elle peut encore lire le fichier (code natif d'`expo-sharing` lu) : l'effacer aussitôt pourrait couper un envoi. Si l'appli est fermée avant, l'effacement se fait à la prochaine utilisation. Le fichier est dans le cache privé de l'appli, hors de la copie automatique du système.
- **Partage annulé ou réussi : impossible à distinguer**, `expo-sharing` rend la même chose. L'état s'appelle donc `referme`.
- **Abandonner après un partage n'efface pas tout de suite** : l'appli choisie lit peut-être encore le fichier. Une nouvelle préparation abandonne celle qui n'a pas été partagée.
- Un fichier préparé et jamais partagé reste tant que l'appli est ouverte, jusqu'à `abandonner` ou la préparation suivante.
- **Taille en octets**. Le format limite les caractères ; un accent en prend deux dans le fichier. À la lecture, la même valeur (`TAILLE_MAX`) limite les octets. À l'export, un fichier qui dépasse est refait avec moins de photos, notées dans les manques.
- La taille du fichier écrit est vérifiée : un fichier écrit en partie n'est pas partagé.
- `expo-document-picker` plutôt que `File.pickFileAsync` : celui-ci rend « annulé » aussi pour une vraie erreur.
- **Android** : le fichier choisi est copié dans le cache **avant** le contrôle de taille (sur le disque, pas en mémoire), puis effacé. **iPhone** : la copie temporaire faite par le système est lue directement, puis effacée.
- Une seule opération à la fois : un double appui rend `deja_en_cours`.

### Limites
- Appli tuée puis rouverte : le délai est compté depuis la préparation, pas depuis le dernier partage.
- iPhone : si l'appli est tuée pendant la lecture, la copie reste dans le dossier temporaire du système, qu'iOS vide lui-même. Non essayé, pas d'appareil.
- iPhone : la lecture laisse le système deviner l'encodage du texte ; à vérifier avec des accents.

## Pour le ticket 031
- Export : `fichiersSauvegarde.preparer(depots, { versionAppli, versionCatalogue, photos })`, manques à l'écran s'il y en a, puis `partager(preparation)`. Appeler `abandonner(preparation)` quand le pilote quitte l'écran. `fichier_absent` : préparer de nouveau. Import : `fichiersSauvegarde.choisir()`. Sans le 021, `photos` est vide : une photo existante sort dans les manques.
- Appeler `fichiersSauvegarde.nettoyer()` **au démarrage de l'appli** : sinon, après un arrêt brutal, le fichier attend le prochain export ou import. Non branché ici : le démarrage est réservé au 027a.
- `derniere_sauvegarde` n'est pas écrite ici ; `exporteLe` est rendu pour le faire, après « Oui, il est enregistré » (choix S1, à valider par le porteur).
- Textes : `sauvegarde.export.echec`, `sauvegarde.export.partage_impossible` et `sauvegarde.import.lecture_impossible` (maquettes 031 à 033, §7.3). Ne jamais afficher `erreur` telle quelle.

## À essayer sur le Galaxy S25 (avec l'écran 031)
1. Exporter vers « Mes fichiers », Drive et Gmail ; rouvrir chaque fichier et vérifier qu'il est complet.
2. Gmail : attendre quelques minutes avant d'envoyer, puis vérifier la pièce jointe.
3. Refermer le partage sans rien choisir : pas d'erreur, et « Partager à nouveau » marche.
4. Importer depuis « Mes fichiers », puis depuis Drive, un fichier avec des accents ; annuler le choix une fois.
5. Choisir une grosse vidéo : refus « trop gros », sans plantage.
6. Tuer l'appli pendant le partage, la rouvrir : un nouvel export et un import marchent.
7. Un gros fichier (proche de 50 Mo) : durée et mémoire.

## Comment tester
`npx jest tests/sauvegarde/fichiers`, puis `npm run verifier`.

## Résultats (Windows)
- Types et lint : 0 erreur. **86 suites, 3 939 tests verts**. `expo-doctor` 20/20. Construction Android et iOS réussie.
- 12 contre-épreuves sur `fichiers.ts` (échéances, abandon, taille, double appui…), toutes détectées ; code restauré.
- La construction ne contient pas encore `fichiersExpo.ts`, qu'aucun écran n'appelle : à refaire avec le 031.
- **Non vérifié sur appareil** : partage, choix de fichier et effacement réels. CI non exécutée. Thème, police, petit écran : sans objet.
