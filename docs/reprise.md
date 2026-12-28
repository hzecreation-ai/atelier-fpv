# Reprendre le projet sur un autre poste

État au 2026-12-28. À mettre à jour à chaque fin de session. Les fiches de `docs/tickets/` font foi pour le détail.

## Où en est le code
- `develop` : écrans du calculateur, de l'atelier, des batteries et de la sauvegarde tous visibles. CI entièrement verte sous Linux sur aca1893 (9 799 tests).
- `main` : premier commit seulement. Aucune version livrée.
- Consigne du porteur (2026-12-26) : décider et fusionner dans `develop` dès que la revue + QA est verte, sans attendre sa validation, et résumer après coup. Restent à lui : `main`, tags, publication, comptes, secrets.

## En cours
| Branche | Sujet | Reste |
|---|---|---|

## Essais sur le Galaxy S25 Ultra
APK d'essai installé le 2026-12-28 : `develop` e4a5ac7, **sans** `android.permission.INTERNET` (retrait fait à la main dans le manifeste généré, pas encore dans `app.json`). 19 autorisations inutiles bien absentes, chemins et licences contrôlés. **Aucun essai fait avec lui pour l'instant.**
- Faits, bons : ajout d'une batterie, QR code en PDF, scan, « +1 cycle ».
- À faire par le porteur : son build avec une batterie 120C ou 160C (062) ; photo d'un quad ; « Voir la source » ; export de la sauvegarde.
- Tâche d'envoi de ML Kit : revue le 2026-12-28, plus rien en attente, aucun plantage (`059-ml-kit.md`).
- Prévu le 2026-12-29 : import avec une batterie gonflée et chargée, puis rappel de 18 h (BUG-041, BUG-042).
- Avec l'APK suivant : rappel écran éteint, rappel après un redémarrage, scan. Nécessaire après le retrait de `WAKE_LOCK`.
- BUG-040, à essayer aussi dans Expo Go : gonflée encore chargée, appli fermée au moins trois jours, puis téléphone redémarré sans rouvrir l'appli. Liste dans `BUG-040-rappel-gonflee.md`.
- Jamais essayé sur téléphone : import d'une sauvegarde. À faire avec des données inventées et une photo.
- BUG-041 et BUG-042 : importer une sauvegarde plus ancienne avec une batterie gonflée et chargée sur le téléphone ; elle reste « Gonflée » et la notification de 18 h arrive, appli fermée. Listes dans leurs fiches.
- 071 : whoop sans essai, hélice au-dessus de la plus petite taille annoncée : « non vérifié ».
- Pour la politique de confidentialité (059b) : photo géolocalisée, puis transfert avec Smart Switch.
- Liste complète : fin de `033-finitions.md`.

## Suite, dans l'ordre
1. BUG-038 : APK du 2026-12-28 contrôlé, aucune trace ; essai sur le téléphone à faire.
2. Troisième APK : **construit et installé le 2026-12-28**, essais à faire. Pour en refaire un : `npm ci`, prebuild, puis `npm run android:construire -- --sortie <dossier hors du dépôt>`, qui donne l'APK, l'arbre Gradle et leur empreinte (063, réussi sous Windows ; trois contrôles restent dans sa fiche), contrôles de `premier-build-android.md`, puis `npm run licences:android`.
3. Décision 059b : retirer `INTERNET` pour de bon par `android.blockedPermissions` si les essais passent. Le porteur a demandé des explications et n'a pas encore donné son avis.
4. Avant toute diffusion : avis juridique (ML Kit, code de `react-native-svg` sans licence retrouvée), relecture des valeurs [P] et des textes de sécurité par un pilote expérimenté (fait le 2026-12-28 par le porteur, pilote, donc pas une relecture indépendante : quatre lots, 51 points, les 43 textes du §6.6, puis une dernière liste de 14 règles et 23 textes ; un texte modifié ensuite est à relire. Restent, listés dans `070-derniere-relecture-pilote.md` : 107 textes pas relus (S1 à S3 et 53 textes acceptés ensuite, le même jour) ; limite connue de la règle des whoops, dite au porteur (`071-whoop-helice-plus-grande.md`) ; les pages à ouvrir par une personne), politique de confidentialité (brouillon relu, à compléter et à faire relire par un juriste : `politique-confidentialite.md`).
5. Ensuite : BUG-031, BUG-001 pour l'iPhone, 063 à finir avec le troisième APK. BUG-011 terminé : revue + QA verte des 10 dernières cartes (2 introuvables, sans courant ni chiffre). La suite `tests/domaine/helice-trop-grande.test.ts` est longue car elle croise tout le catalogue (BUG-039) : le calcul lui-même reste rapide. Repère KV des 7 pouces en 6S : tranché par le porteur le 2026-12-28, 1 500 / 1 800 (D38, 067). Fusionnés ce jour-là : 066 et BUG-011 (courant annoncé des ESC, alerte seulement ; 19 courants non prouvés retirés en tout), 065 (taux maximum des batteries, alerte seulement, et recherche par taux), 041-15 (68 pièces 7 pouces), 064 (25 taux de décharge sans « continu » retirés), CI en 4 parties, 041-16 (batteries longue distance), 041-18 (poussées 2 à 3 pouces) et BUG-039 (plus de « ok » avec une hélice trop grande malgré un essai). Châssis du 041-12 et nom de licence du 054 : fusionnés. Le porteur autorise la lecture de tout site depuis le 2026-12-27 : `docs/sites-a-lire.md`. Après la première version : 044. Faits le 2026-12-27 : 053 et 055, à essayer sur le téléphone (photo changée après une sauvegarde puis import ; petite hélice dans un build). 041-5 (46 FC et cartes tout-en-un) : revue + QA verte le 2026-12-28, `041-5-fc-tout-en-un.md`.

## Ce qui ne marche que sur le poste du porteur
- Essais sur le téléphone : `adb` et Expo Go demandent le téléphone branché ou sur le même Wi-Fi.
- Build Android actuel : dossier de build local préparé (JDK 17, SDK 37, NDK 27.1). `-Pexpo.android.cmakeObjectPathMax=0` ne sert que sous Windows (chemins trop longs).
- Tout build Android et tout contrôle d'un APK d'essai : les APK ne sont pas dans le dépôt.

## Règles et équipe
- `.claude/rules/regles-porteur.md` : copie des règles globales du porteur (2026-12-27), chargée avec le `CLAUDE.md` du projet. En cas d'écart, celles de son poste font foi : recopier ici tout changement.
- `.claude/agents/` : copie des 9 agents de l'équipe.
- Les lignes « Poste de travail (Windows) » et les chemins `~/.claude` ne valent que sur son poste.

## Dépôt et CI (2026-12-27)
- Dépôt GitHub **public**, par choix du porteur : ne rien commiter de personnel ni de confidentiel, contrôler avant chaque push.
- `git push` autorisé par le porteur pour ce projet. Restent interdits : push forcé, `main`, tags et publication sans son accord.
- Commits avec l'adresse masquée de GitHub (`…@users.noreply.github.com`), sans ligne d'attribution.
- CI : premier passage complet sous Linux vert le 2026-12-27 (aca1893). Un nouveau push annule le passage en cours. Tests en 4 parties parallèles depuis `fix/ci-duree` : `docs/architecture.md` §15.
- Au prochain prebuild : vérifier que le réglage du BUG-038 est bien arrivé dans le projet généré, et refaire le retrait d’`INTERNET` tant qu’il n’est pas dans `app.json`.
