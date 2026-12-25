# 031a — Fichiers de sauvegarde sur le téléphone

- Taille : S — Écran : non
- US : SAV-1, SAV-2 (accès aux fichiers). Dépend de : 011, BUG-004. Suite : 031 (écran).
- Branche : `feature/031a-fichiers-sauvegarde`
- Statut : **revue + QA verte** (2026-12-25, contrôle des corrections) — **Non vérifié sur appareil**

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
- La taille du fichier écrit est vérifiée à l'octet près : un fichier écrit en partie n'est pas partagé.
- `expo-document-picker` plutôt que `File.pickFileAsync` : celui-ci rend « annulé » aussi pour une vraie erreur.
- **Android** : le fichier choisi est copié dans le cache **avant** le contrôle de taille (sur le disque, pas en mémoire), puis effacé. **iPhone** : la copie temporaire faite par le système est lue directement, puis effacée.
- Une seule opération à la fois : un double appui rend `deja_en_cours`.

### Limites
- Appli tuée puis rouverte : le délai est compté depuis la préparation, pas depuis le dernier partage.
- Heure du téléphone **reculée** : le délai repart pour un fichier de la session. Après un redémarrage, un recul d'une heure au plus est toléré ; au-delà, le fichier est effacé. Heure **avancée** : le délai finit plus tôt, et un partage pourrait être coupé.
- iPhone : si l'appli est tuée pendant la lecture, la copie reste dans le dossier temporaire du système, qu'iOS vide lui-même. Non essayé, pas d'appareil.
- iPhone : la lecture laisse le système deviner l'encodage du texte ; à vérifier avec des accents.

## Pour le ticket 031
- Export : `fichiersSauvegarde.preparer(depots, { versionAppli, versionCatalogue, photos })`, manques à l'écran s'il y en a, puis `partager(preparation)`. Appeler `abandonner(preparation)` quand le pilote quitte l'écran, **et aussi quand `preparer` se termine après son départ** (M1). `fichier_absent` : préparer de nouveau. Import : `fichiersSauvegarde.choisir()`. Sans le 021, `photos` est vide : une photo existante sort dans les manques.
- Appeler `fichiersSauvegarde.nettoyer()` **au démarrage de l'appli** : sinon, après un arrêt brutal, le fichier attend le prochain export ou import. Non branché ici : le démarrage est réservé au 027a.
- `derniere_sauvegarde` n'est pas écrite ici ; `exporteLe` est rendu pour le faire, après « Oui, il est enregistré » (choix S1, à valider par le porteur).
- Textes : `sauvegarde.export.echec`, `sauvegarde.export.partage_impossible` et `sauvegarde.import.lecture_impossible` (maquettes 031 à 033, §7.3). Ne jamais afficher `erreur` telle quelle.

- **`deja_en_cours` sans fin (M2)** : si Android détruit l'écran de l'appli pendant un partage ou un choix, la réponse pourrait ne jamais arriver. Pas corrigé ici : `expo-sharing` et `expo-document-picker` gardent eux aussi l'appel en attente et refuseraient le suivant (code natif lu). Débloquer notre seul côté n'y changerait rien ; il faut redémarrer l'appli. Prévoir un texte pour `deja_en_cours`.

## À essayer sur le Galaxy S25 (avec l'écran 031)
1. Exporter vers « Mes fichiers », Drive et Gmail ; rouvrir chaque fichier et vérifier qu'il est complet.
2. Gmail : attendre quelques minutes avant d'envoyer, puis vérifier la pièce jointe.
3. Refermer le partage sans rien choisir : pas d'erreur, et « Partager à nouveau » marche.
4. Importer depuis « Mes fichiers », puis depuis Drive, un fichier avec des accents ; annuler le choix une fois.
5. Choisir une grosse vidéo : refus « trop gros », sans plantage.
6. Tuer l'appli pendant le partage, la rouvrir : un nouvel export et un import marchent. Refaire l'essai avec l'option pour développeurs « Ne pas conserver les activités » (M2) : « Partager à nouveau » doit marcher au retour.
7. Un gros fichier (proche de 50 Mo) : durée et mémoire.

## Comment tester
`npx jest tests/sauvegarde/fichiers`, puis `npm run verifier`.

## Résultats (Windows)
- Types et lint : 0 erreur. **86 suites, 3 939 tests verts**. `expo-doctor` 20/20. Construction Android et iOS réussie.
- 12 contre-épreuves sur `fichiers.ts` (échéances, abandon, taille, double appui…), toutes détectées ; code restauré.
- La construction ne contient pas encore `fichiersExpo.ts`, qu'aucun écran n'appelle : à refaire avec le 031.
- **Non vérifié sur appareil** : partage, choix de fichier et effacement réels. CI non exécutée. Thème, police, petit écran : sans objet.

## Corrections après la QA (2026-12-25)
- **I1** : `ecrire` compare la taille du fichier à la taille exacte du contenu en UTF-8. Tout écart donne `echec`, et le fichier est effacé.
- **I2** : un recul de l'heure n'efface plus un export de la session, et un petit recul est toléré après un redémarrage.
- **M1, M2** : notés dans « Pour le ticket 031 ».
- Les deux `it.failing` sont repassés en `it` ; 4 tests ajoutés dans `fichiers.test.ts`. 8 contre-épreuves, toutes détectées ; code restauré.
- Types et lint : 0 erreur. **94 suites, 4 382 tests verts** (`--maxWorkers=4`). `expo-doctor` 20/20. Construction Android et iOS réussie.

## Revue + QA (2026-12-25)

**Verdict : rouge**, pour deux défauts courts à corriger. Le reste est solide : aucun succès annoncé à tort dans les autres cas, aucun autre fichier touché.

### Important
- **I1, un fichier tronqué peut être annoncé « prêt ».** `ecrire` compare la taille en **octets** au nombre de **caractères**. Chaque accent ajoute un octet : avec assez d'accents, un fichier auquel il manque la fin passe le contrôle. Reproduit (500 « é », 100 caractères perdus). Risque réel faible, car l'écriture native lève une erreur si le disque est plein (code Android et iOS lu), mais c'est le seul filet, et la fiche dit « un fichier écrit en partie n'est pas partagé ». À faire : comparer à la taille exacte en octets.
- **I2, l'heure recalée coupe un partage.** Si l'horloge du téléphone recule, même d'une seconde, juste après un partage, `traiterEcheance` trouve un reste supérieur à une heure et efface le fichier à l'opération suivante, pendant que Drive ou Gmail le lit peut-être. Reproduit. Même effet au redémarrage de l'appli. À faire : tolérer un petit recul, et ne pas effacer pour cette raison un export suivi dans la session.

### Mineur
- **M1, écran quitté pendant la préparation** : l'écran n'a pas encore de préparation à abandonner, et le fichier resterait jusqu'à l'export suivant ou la fermeture de l'appli. À ajouter aux consignes du 031 : appeler `abandonner` quand `preparer` se termine après le départ.
- **M2, Android** : si le système détruit l'écran de l'appli pendant le partage ou le choix, la réponse pourrait ne jamais arriver, et tout rendrait `deja_en_cours` jusqu'au redémarrage. Déduit du code natif, non reproduit. À ajouter à l'essai 6, et prévoir un texte pour `deja_en_cours` au 031.

### Vérifié
- **Fichier du pilote jamais effacé** : iPhone, le sélecteur est ouvert avec `asCopy: true` ; Android, copie dans le cache. Seule la copie est effacée.
- **Effacements** : cache voisin, dossier au nom proche et base de données intacts ; abandonner un export laisse celui qui est partagé.
- **Données temporaires** : effacées à une heure pile (`setTimeout` par défaut, temps simulé par Jest), après un arrêt brutal, un abandon ou une panne. Limites écrites dans la fiche : délai compté depuis la préparation après un redémarrage, et `nettoyer()` à brancher au démarrage.
- **Limite de 50 millions** : comptée en octets, à l'octet près. Photos retirées notées dans les manques avant le partage ; sans photo, « trop gros ».
- **Aller-retour complet**, logique et adaptateur ensemble : toutes les tables et la photo, accents et émojis compris.
- **Disque plein, double appui, annulation** : résultats conformes.

### Tests
- Ajouté : `tests/sauvegarde/fichiers-revue.test.ts`, 11 tests. I1 et I2 y sont en `it.failing` : après correction ils deviennent rouges, les remettre en `it`.
- **Contre-épreuve** : 13 modifications du code, 13 détectées ; code restauré. Les tests d'origine en laissaient passer deux, couvertes maintenant : copie de l'iPhone jamais effacée, et tous les exports effacés au lieu d'un seul.
- Types et lint : 0 erreur. **94 suites, 4 378 tests verts** (`--maxWorkers=4`), aucun délai dépassé. `expo-doctor` : 20/20. Construction Android et iOS réussie.
- **`fichiersExpo.ts` se construit** pour Android et iOS : seconde construction avec un écran jetable qui l'importe, module retrouvé dans les deux paquets (absent de la construction normale). Écran supprimé.

### Non vérifié
- Sur appareil : partage, choix de fichier et effacement réels, durée et mémoire près de 50 Mo, accents relus sur iPhone. CI non exécutée.

## Contrôle des corrections (2026-12-25)
**Verdict : vert.** Seul `da07332..753fc95` a été relu, sur `develop` à `1c93b71`.

- **I1 corrigé** : la taille est comparée à l'octet près. Le compte a été confronté à l'encodeur UTF-8 de Node sur 100 000 textes au hasard (accents, « € », émojis, demi-caractères) : aucun écart.
- **I2 corrigé** : un recul de l'heure n'efface plus un export de la session, le délai repart. Après un redémarrage, un recul d'une heure au plus est toléré.
- **Heure avancée : limite acceptable.** Il faut que l'avance, ajoutée au temps écoulé depuis le partage, atteigne une heure ; un changement de fuseau n'y fait rien, et rien n'est effacé tant que le partage est ouvert. Les données du téléphone ne sont pas touchées : il suffit de refaire l'export. Garder le fichier plus longtemps laisserait une copie des données dans le cache.
- **M1 et M2** : bien notés pour le 031.
- 3 contre-épreuves sur 3 détectées (taille approchée, recul pendant la session, tolérance après redémarrage), code restauré.
- Types et lint sans erreur, **102 suites, 4 600 tests verts**. Le lint a d'abord signalé `expo-notifications` introuvable : cache d'ESLint d'avant `npm ci`, disparu avec `npx expo lint --no-cache`.
- **Non refait** : export et `expo-doctor`. **Non vérifié sur appareil** : liste « À essayer sur le Galaxy S25 ».
