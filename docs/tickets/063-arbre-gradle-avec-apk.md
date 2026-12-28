# 063 — Produire l'arbre Gradle en même temps que l'APK

- Taille : S — Écran : non — Priorité : **avant le premier APK donné à quelqu'un d'autre** ; idéalement avec le troisième APK
- Dépend de : 054b (fusionné). Demande un vrai build : à finir sur le poste de build.
- Statut : **revue + QA verte** pour ce qui se fait sans build (2026-12-27), branche `qa/063`. **Premier vrai build réussi sous Windows** (2026-12-28) ; trois contrôles restent, le ticket reste ouvert.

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
- [x] Empreinte absente, illisible ou d'un autre APK : refus, message clair, rien n'est écrit.
- [x] Empreinte juste : le relevé continue, et ses contrôles actuels restent tous actifs.

Vérifiés sur un vrai build (en partie, voir la fin de la fiche) :
- [x] Une seule commande donne l'APK, l'arbre et l'empreinte.
- [ ] L'arbre est identique à celui de `app:dependencies` lancé juste après, sur le même code.
- [x] `licences:android` donne le même relevé qu'avec l'ancienne méthode.
- [ ] L'arbre de ce build avec l'APK du build précédent : refusé.
- [ ] Build cassé exprès : pas d'arbre ni d'empreinte utilisable.

Sans vrai build, écrire « Non vérifié sur un vrai build » et ne pas clore le ticket.

## Hors périmètre
- `licences:publication` ne lit toujours pas l'APK : une bibliothèque Android changée seule lui échappe. Le relevé reste à refaire à chaque build à diffuser.
- Autres architectures, AAB et iPhone : à leur premier build.

## Réalisation (2026-12-27)
**Non vérifié sur un vrai build.** Aucune nouvelle bibliothèque, `app.json` non modifié, rien d'écrit à la main dans `android/`.

- **Commande** : `npm run android:construire -- --sortie <dossier hors du dépôt> [--format apk|aab]`, à la racine, après `prebuild`. `scripts/construire-android.mjs` lance `gradlew.bat` sous Windows, `gradlew` ailleurs, avec les options du build local. L'AAB est prévu, avec toutes les architectures.
- **Arbre** : `scripts/arbre-gradle.init.gradle`, script d'initialisation Gradle, ajoute à `:app` la tâche `arbreLicences`. C'est le rapport de `app:dependencies`, écrit dans un fichier, après l'APK ou l'AAB.
- **Empreinte** : `arbre.txt.empreinte.json`, à côté de l'arbre, par `scripts/lien-apk.mjs`. Elle contient le SHA-256 de l'APK **et celui de l'arbre** : un arbre refait ou retouché après coup est refusé aussi.
- **Relevé** : `licences:android` contrôle l'empreinte avant tout le reste, sans option pour s'en passer. Ses autres contrôles n'ont pas changé.
- **Build raté** : les trois fichiers du dossier de sortie sont retirés avant de commencer, et de nouveau en cas d'échec. L'ancien APK d'`android/app/build/outputs` aussi, pour ne jamais prendre celui d'avant. L'empreinte est écrite en dernier : un build interrompu n'en laisse pas.

**Tests** : `tests/outillage/construire-android.test.ts` (faux `gradlew`) et 7 refus ajoutés à `tests/outillage/licences-android.test.ts`. Six contre-épreuves, six détectées : lien non contrôlé, APK non comparé, arbre non comparé, fichiers gardés après un échec, ancien APK gardé, code de sortie de Gradle ignoré. Suite complète non lancée.

**Essai avec le vrai Gradle 9.4.1**, version du modèle Expo, sous Linux, sur un petit projet Java hors du dépôt, avec un build inclus et une espace dans les chemins :
- APK (une simple archive), arbre et empreinte produits par une commande ; arbre identique, à l'octet, à la sortie de `app:dependencies -q` ;
- même chose avec `--format aab` ;
- build cassé exprès : code 1, dossier de sortie vide.

Ce projet n'a ni extension Android, ni React Native : il ne remplace pas les critères « vrai build ».

### Comment tester, sur le poste de build
1. `docs/premier-build-android.md`, §4 étape 3, puis `licences:android` (§6) et `git diff` : même relevé qu'avant, si aucune dépendance n'a changé.
2. Dans `android` : `.\gradlew.bat app:dependencies --configuration releaseRuntimeClasspath -q --no-daemon`, à comparer à `arbre.txt`.
3. Construire une seconde fois dans un autre dossier après un changement visible, puis croiser arbre et APK : refus.
4. Casser le build exprès, par exemple avec une erreur de syntaxe dans `android/app/build.gradle` : dossier de sortie vide.

### Points d'attention pour la revue
- **Windows non essayé** : la commande passe par `cmd`, sans chemin du poste ni guillemets dans la ligne.
- Les APK déjà construits n'ont pas d'empreinte : leur relevé ne peut plus être refait. Le relevé versionné reste valable.
- L'empreinte protège d'une erreur, pas d'une falsification : elle peut être réécrite à la main.
- `docs/reprise.md` parlait encore de l'arbre « fait juste après l'APK » : mis à jour pendant la revue.

## Revue + QA (2026-12-27)
**Verdict : vert** pour la partie sans build, sur a5cab5a plus un correctif de la revue. **Non vérifié sur un vrai build, ni sous Windows : le ticket reste ouvert.**

### Remarques
- **Important, corrigé pendant la revue** : une `--sortie` qui ramène dans le dépôt par un lien symbolique était acceptée ; un `arbre.txt` posé à la racine du dépôt était effacé, puis les trois fichiers y étaient écrits. Le chemin réel est maintenant contrôlé avant tout retrait, avec un test. Au pire, un sous-dossier vide est créé avant le refus.
- **Important, à trancher par le chef de projet, non bloquant** : dans le dossier de sortie, `appli.apk` (ou `appli.aab`), `arbre.txt` et `arbre.txt.empreinte.json` sont effacés d'après leur nom seul, même si la commande ne les a pas écrits, et même si le build rate ensuite. Reproduit avec un `arbre.txt` personnel, sans empreinte. L'ancienne méthode nommait l'APK `A-normale.apk` : pas de collision avec elle. Proposition : refuser le dossier si l'un de ces fichiers s'y trouve sans empreinte. En attendant : un dossier neuf par build, comme l'écrit le §4.
- **Mineur** : construire un AAB dans le dossier d'un APK y laisse l'ancien `appli.apk`. Le relevé le refuse avec le nouvel arbre.
- **Mineur** : un dossier nommé `arbre.txt`, ou une `--sortie` qui est un fichier, arrête la commande avec une erreur brute de Node. Rien n'est effacé. Sous Windows, un APK resté ouvert dans un autre programme devrait donner le même genre d'erreur.
- **Mineur** : le test du script d'initialisation ne lit que son texte. Seul un vrai Gradle le prouve.

### Suppressions, essayées avec un faux `gradlew`
- Refusés sans lancer Gradle : chemin vide, une espace, option sans valeur, dépôt, sous-dossier, chemin avec `..`, lien vers le dépôt.
- Dossier avec d'autres fichiers : ils restent, build réussi ou raté. `arbre.txt` lien symbolique : le lien part, sa cible reste. `outputs/apk/release` lien symbolique : même chose.
- Racine du disque : lue dans le code, non essayée. Seuls les trois noms y seraient visés, jamais un dossier entier.
- Interruption (INT, TERM, KILL) après un build réussi : il peut rester un `arbre.txt`, jamais d'empreinte ; le relevé refuse.
- Plusieurs APK, un par architecture : refusé, rien n'est gardé (test ajouté).

### Windows, par lecture seulement
- Ligne produite par Node pour Windows, simulée ici : `cmd.exe /d /s /c ".\gradlew.bat --init-script …"`. Une chaîne unique avec `shell: true` : ni refus de lancer un `.bat`, ni avertissement d'arguments non protégés.
- `gradlew.bat` du modèle Expo installé : transmet les options telles quelles (`%*`) et rend un code non nul en cas d'échec. Si ce code se perdait, l'absence de l'APK ou de l'arbre arrêterait quand même la commande.
- Espaces : le dossier de sortie passe par l'environnement. Avec une espace, le mettre entre guillemets, sans `\` final.
- Contrôle « hors du dépôt » avec les règles de chemin de Windows : casse, autre disque et dossier voisin au nom proche sont justes. Un chemin en `\\?\` n'est pas reconnu.
- Ctrl+C : `cmd` peut demander s'il faut terminer le programme de commandes. L'empreinte étant écrite en dernier, elle ne devrait pas exister. **À essayer sur le poste de build.**

### Contrôles
- Avant correctif : types, lint, tests `tests/outillage`, `src/licences` et `tests/ui/licences` : 504 réussis. Après : types, lint, et les deux fichiers de tests du ticket, 64 réussis, dont 3 nouveaux. Suite complète non lancée.
- Six contre-épreuves, six détectées : lien non contrôlé, dossier vidé en entier, `cmakeObjectPathMax=0` oublié, ancien APK gardé, code de sortie ignoré, APK non comparé. Code rétabli, `git diff` vide.
- Options du build local conservées, aucun `--stop`. L'empreinte ne contient que deux SHA-256 ; aucun chemin du poste ni nom de session dans le diff.

### Décision après la revue (chef de projet, 2026-12-27)
Point « à trancher » : le dossier de sortie est **refusé** si `appli.apk` (ou `appli.aab`) ou `arbre.txt` s'y trouve sans empreinte. La commande n'efface donc que les fichiers d'un build qu'elle a terminé. Après une interruption, prendre un autre dossier ou retirer le reste à la main. Deux tests ajoutés.

## Premier vrai build (2026-12-28, poste Windows du porteur)
`develop` e4a5ac7, sans `INTERNET` (manifeste généré modifié à la main), construit en 5 min 31. Une seule commande a écrit l'APK, l'arbre et l'empreinte. `licences:android` : 136 lignes, relevé versionné inchangé.

Restent : arbre comparé à `app:dependencies`, croisement avec un autre build, build cassé exprès.
