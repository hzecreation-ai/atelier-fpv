# 063 — Produire l'arbre Gradle en même temps que l'APK

- Taille : S — Écran : non — Priorité : **avant le premier APK donné à quelqu'un d'autre** ; idéalement avec le troisième APK
- Dépend de : 054b (fusionné). Demande un vrai build : à finir sur le poste de build.
- Statut : à faire (écrit par le PO, 2026-12-27)

## But
Le relevé des licences Android compare l'APK à l'arbre des dépendances. Aujourd'hui l'arbre se fait par une seconde commande. Si quelque chose change entre les deux, une licence peut manquer sans que personne le voie : sur 225 modules, 83 passent inaperçus s'ils manquent à l'arbre (fiche 054, contre-vérification).

L'arbre et l'APK doivent venir de la **même commande Gradle**, et le relevé doit refuser deux fichiers qui ne vont pas ensemble.

## Ce qui est attendu
1. Une seule commande produit l'APK, l'arbre de `releaseRuntimeClasspath`, et un lien entre les deux : l'empreinte de l'APK, gardée à côté de l'arbre.
2. `npm run licences:android` lit cette empreinte et **échoue** si elle manque ou ne correspond pas à l'APK donné. Aucune option pour passer outre.
3. `docs/premier-build-android.md`, §4 étape 3 et §6 : la nouvelle commande remplace les deux anciennes.

## Contraintes
- `android/` est généré par `prebuild` et ignoré par Git : rien n'y est écrit à la main. Le moyen (script de lancement, script d'initialisation Gradle ou plugin de configuration) est au choix du développeur, avec l'avis de l'architecte s'il touche à `app.json`.
- Aucune nouvelle bibliothèque. Ne jamais lancer `gradlew --stop`.
- Garder les options du build local (`arm64-v8a`, `cmakeObjectPathMax=0`, sans démon, quatre processus au plus). Prévoir la même chose pour l'AAB (`bundleRelease`), sans le construire ici.
- Fichiers produits hors du dépôt ; aucun chemin du poste dans un fichier versionné.
- Un build raté ne laisse pas un ancien arbre ou une ancienne empreinte utilisable.

## Critères
Vérifiés par des tests, avec de petits fichiers inventés :
- [ ] Empreinte absente, illisible ou d'un autre APK : refus, message clair, rien n'est écrit.
- [ ] Empreinte juste : le relevé continue, et ses contrôles actuels restent tous actifs.

Vérifiés sur un vrai build :
- [ ] Une seule commande donne l'APK, l'arbre et l'empreinte.
- [ ] L'arbre est identique à celui de `app:dependencies` lancé juste après, sur le même code.
- [ ] `licences:android` donne le même relevé qu'avec l'ancienne méthode.
- [ ] L'arbre de ce build avec l'APK du build précédent : refusé.
- [ ] Build cassé exprès : pas d'arbre ni d'empreinte utilisable.

Sans vrai build, écrire « Non vérifié sur un vrai build » et ne pas clore le ticket.

## Hors périmètre
- `licences:publication` ne lit toujours pas l'APK : une bibliothèque Android changée seule lui échappe. Le relevé reste à refaire à chaque build à diffuser.
- Autres architectures, AAB et iPhone : à leur premier build.
