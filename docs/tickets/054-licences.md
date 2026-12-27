# 054 — Afficher les licences des bibliothèques

- Taille : M — Écran : oui — Priorité : **avant toute distribution**, même à quelques pilotes
- Dépend de : 033a, maquette validée (`docs/design/maquettes-054.md`). Le relevé Android (054b) dépend du premier build.
- Statut : **054a terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** ; **054b terminé**, revue + QA verte, fusionné dans `develop`, **Non vérifié sur appareil**. Suivi de l'avis de l'architecte du 2026-12-26. Nom « Apache 2.0 avec exception LLVM » (PO, 2026-12-27) : changé, revue + QA verte, affichage à vérifier à 320 en police × 2. Reste l'avis juridique avant toute diffusion.

| Partie | Contenu | Dépend de |
|---|---|---|
| 054a | script, vérification en CI, écran | maquette |
| 054b | parties natives Android, contrôle avant distribution | premier build Android |

## But
Respecter les licences de ce que l'appli embarque : mention de copyright et texte complet de chacune, lisibles hors ligne.

## Textes exacts (PO, 2026-12-26)

| Clé | Où | Texte |
|---|---|---|
| `licences.titre` | dernière ligne d'« À propos », titre de la liste, retour depuis un texte | Licences |
| `licences.intro` | sous le titre de la liste | L'appli utilise le travail d'autres personnes. Touche une ligne pour lire sa licence. |
| `licences.groupe.police_icones` | titre de groupe | Police et icônes |
| `licences.groupe.bibliotheques` | titre de groupe | Bibliothèques |
| `licences.groupe.android` | titre de groupe, Android seulement (054b) | Parties Android |
| `licences.ligne` | sous un nom, dans la liste et sur la page du texte | Version {{version}} · {{licence}} |
| `licences.ligne.a11y` | lecteur d'écran, rang de la liste | {{nom}}, version {{version}}, licence {{licence}} |
| `licences.origine` | page du texte, au-dessus du texte complet | Texte en anglais, non traduit. |
| `licences.sans_copyright` | sous `licences.origine`, seulement si l'auteur n'en donne pas | Mention de copyright non fournie par l'auteur. |
| `licences.conditions_google` | valeur de {{licence}} pour ML Kit (054b) | Conditions de Google |

- Noms affichés, hors `fr.json` : MIT, ISC, Apache 2.0, OFL 1.1, BSD 2 clauses, BSD 3 clauses, 0BSD. Parties Android : **Apache 2.0 avec exception LLVM**, Boost 1.0, zlib, IJG, dtoa, Unlicense, SQLite Blessing (PO, 2026-12-27, voir « Réponse du PO sur les noms »). Plusieurs licences : séparées par une virgule.
- Le retour de la liste reprend `apropos.titre`.
- Ni nombre de paquets, ni lien, ni bouton « Copier » : rien ne l'exige.

## Règles
1. La liste vient des cartes de source et de la carte des ressources de l'export Android et iOS, jamais de `package.json`.
2. Chaque entrée : nom, version, licence, mention de copyright, texte complet d'origine, non traduit.
3. Tous les fichiers de licence du paquet comptent, y compris ceux du code copié dedans, et les mentions portées en commentaire par les fichiers embarqués.
4. Paquet sans fichier de licence : complément avec adresse source, date de lecture et version. Aucune mention de copyright inventée.
5. Police sans entrée connue, source non reconnue ou licence hors liste acceptée (MIT, ISC, BSD 2 et 3 clauses, 0BSD, Apache 2.0, OFL 1.1) : la vérification échoue. Parties Android (054b), en plus : Apache 2.0 avec l'exception LLVM, Boost 1.0, zlib, IJG, dtoa, Unlicense, SQLite Blessing et les conditions de Google.
6. Aucune nouvelle bibliothèque, ni dans l'appli ni en développement.
7. Parties Android non relevées : le groupe est absent de l'écran, sans message, et le contrôle avant distribution échoue.

## 054a, à faire
- Lancer `npm ci` d'abord : les 68 paquets du 033a sont à recompter.
- `scripts/licences.mjs` (Node seul) et `scripts/licences-complements.json` :
  1. lire les cartes Android et iOS, faire l'union, garder ce qui vient de `node_modules` ;
  2. remonter de chaque fichier au `package.json` qui a un nom **et** une version ; les paquets imbriqués comptent à part ;
  3. prendre tous les `LICENSE*`, `LICENCE*`, `COPYING*`, `NOTICE*` entre le fichier embarqué et la racine du paquet ;
  4. relever chaque police embarquée ;
  5. ajouter les compléments, puis écrire le résultat trié, textes identiques stockés une fois.
- `src/licences/licences.json`, produit par le script et versionné, avec `natif.android.etat: "a_relever"`.
- Commandes : `licences` (exporte et écrit), `licences:verifier` (compare avec un export déjà fait), `licences:publication` (vérifie aussi le natif).
- CI : ajouter `--source-maps external --dump-assetmap` à l'export, puis `licences:verifier`.
- Écran « Licences » depuis « À propos », selon la maquette. Environ 70 lignes. Les textes de licence ne vont pas dans `fr.json`.
- `CLAUDE.md` et `docs/architecture.md` : ajouter les commandes, et « après tout changement de dépendance, lancer `npm run licences` ».

### Compléments

| Élément | Mention | Source |
|---|---|---|
| `@react-native/asset-utils`, `js-polyfills`, `normalize-colors`, `virtualized-lists` | Copyright (c) Meta Platforms, Inc. and affiliates. | `LICENSE` installé de `react-native` [9] |
| `expo-router` | Copyright (c) 2015-present 650 Industries, Inc. (aka Expo) | `LICENSE` installé d'`expo` [10] |
| Copie de React Navigation dans `expo-router` | Copyright (c) 2017 React Navigation Contributors | [12] |
| `standard-navigation` | Copyright (c) 2026 React Navigation Contributors | [11] |
| Police MaterialCommunityIcons | Apache 2.0, « Material Design Icons, Pictogrammers », en plus de la licence MIT de `@expo/vector-icons` | [13] [14] |

- **À contrôler** : lire la version de la police dans le fichier installé, et la licence de cette version. Une version ancienne peut avoir une autre licence.
- Aucune icône de marque : cette licence ne les couvre pas [14].
- Auteur introuvable : texte standard, nom du paquet, auteur du `package.json` et `licences.sans_copyright`. Aucune licence déclarée : remplacer le paquet.

## Critères, vérifiés par des tests
- [x] Figtree (OFL 1.1), MaterialCommunityIcons (Apache 2.0), React Native, `expo-router`, React Navigation et `@ungap/structured-clone` (ISC) sont présents avec leur texte.
- [x] Aucune entrée sans texte, sans version ou sans licence.
- [x] Ni `jest`, ni `typescript`, ni `eslint`, ni `jsqr`, ni `sql.js` dans la liste.
- [x] Deux versions du même paquet : deux entrées.
- [x] Échec de la vérification, un essai par cas : paquet sans licence, licence inconnue, police inconnue, source non reconnue, fichier versionné périmé, complément inutile ou de mauvaise version.
- [ ] Même résultat sous Windows et sous Linux, sans chemin du poste dans le fichier.
- [x] `licences:publication` échoue tant que le natif Android est « à relever ».
- [x] Textes de l'écran identiques au tableau ci-dessus.
- [x] Écran : liste et texte complet lisibles, police au maximum, zones de 48, lecteur d'écran, retour vers « À propos ». Critères de la maquette §6.
- [x] `npm run verifier` et l'export passent. Noter ici le nombre de paquets et la taille ajoutée.

## Critères, vérifiés sur l'appareil
- [ ] En mode avion : ouvrir la liste, puis le texte Apache 2.0 jusqu'à la fin.
- [ ] Captures nuit et terrain pour le porteur.

## 054b, au premier build Android
- [x] Dépendances de la version release relevées, avec licence et version ; code C++ de React Native, Hermes et SQLite ajouté avec sa source.
- [x] Fichiers NOTICE repris, y compris ceux des fichiers AAR.
- [x] ML Kit et Play services : conditions de Google citées, et licences libres qu'ils contiennent. ML Kit n'est pas sous licence libre [7].
- [x] Groupe « Parties Android » visible, `licences:publication` passe.
- [ ] `licences:publication` est lancé avant de donner tout APK ou AAB à quelqu'un.

## Réalisation du 054b (2026-12-26)

**Relevé** : `npm run licences:android` lit l'arbre des dépendances `release`, les POM et AAR du cache Gradle, et l'APK. Il échoue sur tout ce qu'il ne connaît pas : module sans licence, licence nouvelle, texte changé à sa source, bibliothèque native ou code C++ inattendu, NOTICE de l'APK non repris. Rien n'est écrit dans ce cas.

**Résultat** : 249 modules Android et les paquets npm natifs, regroupés en **136 lignes**. **17** sont sous les conditions de Google (ML Kit, Play services, une partie de Firebase, Install Referrer) ; elles ont chacune leur ligne, jamais mêlées à une licence libre, et les licences libres qu'elles contiennent sont reprises.
- Code C++ : React Native, Hermes, SQLite, Folly, fmt, Boost, double-conversion, libc++, libyuv, libjpeg-turbo, libwebp, giflib et leurs propres emprunts.
- `scripts/licences-android-complements.json` : ce que les fichiers ne disent pas. Chaque texte a sa source, sa date et son empreinte ; chaque composant C++ a sa trace dans l'APK, ou la raison pour laquelle il n'y en a pas (Boost, fmt).

**Écran** : troisième groupe, sur Android seulement. Le texte d'une licence est maintenant une liste, car celui de ML Kit dépasse 1 500 paragraphes : les 200 premiers tout de suite, la suite au défilement.

**`licences:publication`** passe. Il échoue de nouveau si le relevé est absent, incomplet ou retouché, ou si un paquet npm natif est ajouté, retiré ou mis à jour.

**Autorisations** : 19 retirées, `ACCESS_NETWORK_STATE` et `RECEIVE_BOOT_COMPLETED` gardées. Tableau et preuves : `docs/premier-build-android.md`, §7. `INTERNET` : inchangé.

**Poids** : `licences-android.json` pèse environ 600 Ko avant compression. Absent du paquet iPhone, vérifié par un export.

**Tests** : `tests/outillage/licences-android.test.ts` (22 cas d'échec du relevé, 7 refus de publication), `src/licences/licences.test.ts`, `tests/ui/licences.test.tsx`, `tests/outillage/premier-build-revue.test.ts`. Contre-épreuves : 9 défauts, 9 détectés. Suite complète non lancée.

### Comment tester
Sur l'appareil : Plus, « À propos », « Licences », puis le groupe « Parties Android » en bas de liste ; ouvrir `com.google.mlkit:barcode-scanning` et défiler. Contrôles des autorisations : §7 du document de build.

### Points d'attention pour la revue
- Noms de licence affichés sans texte du PO : « Apache 2.0 LLVM », « Boost 1.0 », « zlib », « IJG », « dtoa », « Unlicense », « SQLite Blessing ». **Répondu le 2026-12-27** : un nom à changer, voir ci-dessous.
- Le relevé porte sur l'APK arm64. L'AAB aura d'autres architectures : à refaire à ce moment-là.
- `licences:publication` ne lit pas l'APK donné : une bibliothèque Android qui change sans qu'un paquet npm change lui échappe.
- Certains textes viennent de la branche principale du projet d'origine, et non de la version exacte. Leur empreinte signale tout changement.
- Une partie de ce code C++ est aussi dans la version iPhone. Son relevé reste à faire au premier build iOS.

### Réponse du PO sur les noms (2026-12-27) [P]
| Nom affiché aujourd'hui | Décision |
|---|---|
| Apache 2.0 LLVM | **À changer : « Apache 2.0 avec exception LLVM ».** Le nom actuel ressemble à une autre licence ; c'est Apache 2.0, avec une exception |
| Boost 1.0, zlib, IJG, dtoa, Unlicense, SQLite Blessing | gardés : noms d'usage, non traduits, et le texte complet est sur la page |

Reste à faire, par un développeur (quelques lignes, sans relevé à refaire) :
- [x] `src/licences/index.ts` : le nom de `Apache-2.0 WITH LLVM-exception`. `licences-android.json` ne change pas.
- [x] `src/licences/licences.test.ts` : les deux attentes qui citent « Apache 2.0 LLVM ».
- [ ] Ligne Hermes, la plus longue : le nom passe à la ligne sans être coupé, à 320 avec la police × 2. **À vérifier** : non regardé à l'écran (2026-12-27). Lu dans le code : ni la ligne de la liste ni la page du texte ne limitent le nombre de lignes.

Fait le 2026-12-27, branche `fix/054-nom-llvm`. **Non vérifié sur appareil.**

**Revue + QA (2026-12-27) : vert**, sur a5cab5a. Le nom est celui du PO, l'ancien n'est plus dans le code, `licences-android.json` n'a pas changé. Types, lint et tests des licences réussis. **Non vérifié** : la ligne Hermes à 320 en police × 2 ; la case reste ouverte. Aucune limite de lignes dans le code de la liste, mais aucun test ne regarde cette ligne.

**Constat, sans changement demandé** : dans la ligne Hermes, cinq codes repris n'ont pas de nom de licence dans `scripts/licences-android-complements.json` (LLVM System Interface Library, ConvertUTF, MD5, Python, Dragonbox). La ligne de résumé ne les nomme donc pas ; leur texte est bien sur la page. Accepté : le résumé aide à s'y retrouver, c'est le texte qui compte.

### Demande un avis juridique
Rien de tout cela n'est tranché par l'équipe (PO, 2026-12-27). Les six points ci-dessous restent pour l'avocat, avant toute diffusion. Le n° 4 passe en premier : c'est le seul code présent dans l'APK dont l'appli ne dit rien.

Ce relevé n'est pas un avis juridique.
1. Conditions de ML Kit et du SDK Android : citées par leur adresse, texte ni reproduit ni analysé.
2. Les textes tiers fournis par Google citent des licences à obligations particulières : MPL (Eigen), NPL, GPL avec exception GCC. Repris tels quels.
3. Liste des suffixes publics d'OkHttp, sous MPL 2.0 : son NOTICE est repris.
4. `react-native-svg`, `TSpanView.visualToLogical` : signé « Nesterovsky bros », licence introuvable. **Non affiché.**
5. `jsr305` : Apache 2.0 selon son POM, BSD selon les textes de Google.
6. Extraits courts écartés : exemples de Stack Overflow, `Uri.fromFile` d'`expo-print`, liste de polices d'`expo-constants`.

## Revue + QA du 054b (2026-12-26)
**Verdict : rouge.** Ce qui est livré est exact et les autorisations retirées le sont sans risque trouvé. Mais le relevé accepte sans rien dire deux cas qu'il doit refuser.

| N° | Classe | Remarque |
|---|---|---|
| 1 | **Important** | **Arbre plus ancien que l'APK accepté.** Une ligne d'`androidx.exifinterface` retirée de l'arbre réel : « 135 lignes », aucune erreur, alors que l'APK contient ce module. Son relevé serait ensuite accepté par `licences:publication`. L'APK donne pourtant la version de 76 modules, dans `META-INF/*.version` : les comparer à l'arbre suffit pour ceux-là. |
| 2 | **Important** | **Module sans licence accepté si son groupe en a déjà une**, dans la même version : le contrôle porte sur la ligne, pas sur le module. Aucun module actuel n'est dans ce cas. |
| 3 | Mineur | Page de ML Kit : les noms des 47 textes repris (« Abseil », « Eigen 3 »…) ne sont pas des titres pour le lecteur d'écran. La page a plus de 1 800 arrêts, sans repère pour passer d'un texte au suivant. |
| 4 | Mineur | Deux paragraphes très longs dans cette page, lus d'un seul tenant : 28 061 caractères (liste de fichiers d'Eigen 3) et 10 457 (ICU4C). |

Reproduire 1 et 2 : `it.failing` de `tests/outillage/licences-android.test.ts`, à passer en `it` une fois corrigés.

**Point ouvert avant publication**
- [ ] `react-native-svg`, `TSpanView.visualToLogical`, signé « Nesterovsky bros » : ce code **est dans l'APK**, sa licence est introuvable, et **ni l'écran ni `licences:publication` ne le signalent**. À trancher avant de donner l'appli à quelqu'un : demander à l'auteur, retirer ce code, ou accepter le risque après un avis juridique.

**Hors périmètre, à traiter aussi avant publication** : BUG-038, le nom de session Windows du poste est écrit dans l'APK.

### Autorisations, vérifiées dans le code de l'APK, son manifeste et les sources
| Autorisation | Conclusion |
|---|---|
| `WAKE_LOCK` | **Retrait accepté.** Trois classes seulement prennent un verrou : `SyncTask` et `TopicsSyncTask` de Firebase Messaging, et `WakeLock` de Play services, appelée seulement par la réception de messages Firebase. Toutes demandent un jeton ou un message d'un serveur ; sans `google_app_id`, Firebase ne démarre pas. Les rappels passent par `AlarmManager` puis un récepteur (`goAsync`) : pendant ce temps, c'est Android qui tient le téléphone éveillé. Même chemin après un redémarrage. Pas de WorkManager. L'envoi de mesures passe par `JobScheduler`, sans verrou. |
| `c2dm.permission.RECEIVE` | **Retrait accepté.** Sert seulement à recevoir les messages d'un serveur. |
| `BIND_GET_INSTALL_REFERRER_SERVICE` | **Retrait accepté.** Un seul appelant, `getInstallReferrerAsync`, que ni l'appli ni `expo-notifications` n'appellent. |
| 16 autorisations de pastille | **Retrait accepté.** Un seul appelant, `setBadgeCountAsync`, jamais appelé. |
| `SYSTEM_ALERT_WINDOW` | **Retrait accepté**, outil de développement. |
| `ACCESS_NETWORK_STATE` | **À garder**, comme écrit : l'envoi de mesures la demande. |

Lecture du code, pas un essai : les contrôles du §7 de `docs/premier-build-android.md` restent obligatoires au prochain build.

### Vérifié
- **Relevé refait** de zéro, textes téléchargés de nouveau : fichiers identiques à ceux livrés.
- **Exhaustivité**, par un autre script : chaque module de l'arbre a sa ligne, ou n'embarque rien (renvoi, « bom »), ou est un paquet npm affiché. Chaque groupe de classes de l'APK et chacune des 30 bibliothèques natives a son origine. Les versions écrites dans l'APK sont celles du relevé.
- **Textes** : 12 licences comparées à leur source, identiques. Les 51 fichiers LICENSE et NOTICE des modules sont affichés. Les textes tiers des 17 composants de Google sont tous repris.
- **`licences:publication`** refuse : relevé absent, tronqué, fichier affiché absent, une lettre changée, paquet plus récent ou manquant. **`licences:android`** refuse : module inconnu, version absente du cache, bibliothèque native inconnue.
- **Écran**, rendu web à 412 et à 320 police × 2, nuit et terrain : liste, ML Kit, Hermes, SQLite lisibles, rien de tronqué ; ML Kit défile sans saccade jusqu'au bout. Groupe forcé, le web n'étant pas Android. iPhone : groupe absent de l'écran et données absentes du paquet.
- **Données personnelles** : aucune dans les fichiers versionnés.

### Tests
- **Suite complète** : 259 suites, 9 786 tests, tous verts. Types, lint, expo-doctor (20/20), export Android et iOS, `licences:verifier` et `licences:publication` réussis.
- **Ajoutés** : liste exacte des autorisations retirées ; aucun verrou d'éveil dans la partie Android d'`expo-notifications` ; deux `it.failing` pour les remarques 1 et 2.
- **Contre-épreuves**, 7 défauts, 7 détectés, fichiers restaurés : `RECEIVE_BOOT_COMPLETED` retirée ; autorisation retirée sans preuve ; verrou ajouté à `expo-notifications` ; groupe Android sur iPhone ; ML Kit dessiné d'un coup ; empreinte non comparée ; bibliothèque native inconnue acceptée.

**Non vérifié** : appareil, TalkBack, fluidité sur téléphone ; rappel écran éteint et après un redémarrage sans `WAKE_LOCK` ; APK construit avec ces retraits ; valeur juridique du relevé ; AAB et autres architectures.

### Corrections du développeur après la QA du 054b (2026-12-26)
| N° | Suite donnée |
|---|---|
| 1 | **Corrigé.** Le relevé échoue si l'arbre et l'APK ne concordent pas. APK vers arbre : chaque fichier de ressources Java doit venir, à l'identique, d'un module de l'arbre, dont les `META-INF/*.version` et les `*.properties` de Google ; chaque dossier de classes gardé sous son nom doit appartenir à un module, à un paquet npm ou à l'appli. Arbre vers APK : fichiers de version et bibliothèques natives présents, ces dernières avec le même numéro de construction. |
| 2 | **Corrigé.** Chaque module doit avoir sa propre licence, dans son POM ou ses fichiers. Exception : `licence_absente` dans les compléments, avec la raison, pour un module nommé en entier ; refusée si elle vise un groupe ou ne sert plus. Aucune exception aujourd'hui. |
| 3 | **Corrigé.** Le nom de chaque code repris est un titre pour le lecteur d'écran. Aspect inchangé. |
| 4 | **Corrigé.** À l'affichage seulement, un paragraphe de plus de 2 000 caractères est coupé à ses propres retours à la ligne, sans espace ajouté. |

**Ce que la comparaison ne peut pas voir.** R8 renomme les classes, et tous les modules ne laissent pas de trace. Sur les 225 modules avec un binaire :
- **142** sont signalés s'ils manquent dans l'arbre.
- **83** passent inaperçus (mesuré à la contre-vérification). Exemples : Install Referrer, `commons-io`, Guava, une grande partie de Fresco.
- **104** donnent leur version. Pour les autres, une version différente n'est vue que si un de leurs fichiers a changé : OkHttp ou Glide, par exemple.

La comparaison est donc un filet, pas une preuve : **l'arbre et l'APK se font l'un après l'autre, sur le même code et sans rien installer entre les deux.**

**Relevé réel refait** sur les mêmes entrées : 136 lignes, fichiers identiques. `androidx.exifinterface` retiré de l'arbre : refusé.
**Tests** : les deux `it.failing` sont passés en `it`, 7 cas de refus et un cas accepté ajoutés. Contre-épreuves des points 1 et 2 : 4 défauts, 4 détectés. Suite complète non relancée ; TalkBack non vérifié.

### Contre-vérification du 054b (2026-12-26)
**Verdict : vert.** Les quatre remarques sont corrigées. Le point ouvert « Nesterovsky bros » reste à trancher avant publication.

- **Remarque 1**, vraies données : `androidx.exifinterface` retiré de l'arbre, refusé. Variante, `lifecycle-process` retiré : refusé.
- **Remarque 2**, vrais modules dans une copie du cache, licence retirée du POM : `fresco:urimod` et, en variante, `firebase-encoders` sont refusés, alors que leur groupe a une licence.
- **Relevé réel** rejoué : 136 lignes, fichiers identiques.
- **Textes** : les 534 textes de l'écran gardent tous leurs caractères, hors espaces et retours à la ligne déjà réunis par la règle du 054a. La coupe elle-même ne change aucun caractère : 13 paragraphes coupés, 2 000 caractères au plus. 281 noms de code repris annoncés comme titres.
- **Limite, mesurée** en retirant les 225 modules un par un : **83 passent inaperçus**, et non 76 ; 126 sont refusés par la comparaison avec l'APK et 16 par un autre contrôle. Sur les 83, 22 sont des modules d'Expo, affichés de toute façon par leur paquet npm. Pour les autres, une ligne entière peut manquer : Guava retiré, 135 lignes et aucune erreur.
- **La consigne suffit** : même code, mêmes `node_modules`, rien d'installé entre l'APK et l'arbre, et Gradle retient les mêmes modules. Mais rien ne vérifie qu'elle a été suivie. Plus sûr, sans urgence : produire l'arbre dans la même commande Gradle que l'APK.
- **Contrôles** : 721 tests ciblés, types, lint, export, `licences:verifier` et `licences:publication` réussis. Suite complète non relancée.

**Non vérifié** : appareil, TalkBack, et les essais de rappels du §7 de `docs/premier-build-android.md`.

## Réalisation du 054a (2026-12-26)
Branche `feature/054-licences`. Aucune nouvelle bibliothèque.

- **Relevé** : 70 paquets et 2 polices, 68 textes différents. 69 paquets MIT, dont `zod` et `expo-router` aussi sous Apache 2.0 et `await-lock` aussi sous 0BSD, et 1 ISC. Les 68 du 033a dataient d'avant les derniers ajouts.
- **Taille ajoutée à l'export** : 73 Ko par plateforme (Android 5 008 776 → 5 081 388 octets, iOS 5 004 236 → 5 076 696), écrans compris, avant l'ajout des auteurs cités en commentaire (18 Ko de plus).
- **Script** `scripts/licences.mjs`, compléments `scripts/licences-complements.json`, résultat `src/licences/licences.json`. CI : étape « Licences » après la construction.
- **Écrans** `app/(onglets)/plus/licences/index.tsx` et `[cle].tsx` ; paragraphes recomposés par `src/licences/paragraphes.ts`.
- **Police d'icônes** : le fichier installé dit seulement « Version 1.0 ». Ses 7 447 icônes ont les mêmes noms et les mêmes codes que Material Design Icons **7.4.47**, et aucune autre version comparée (5.9.55 à 7.3.67). La licence de cette version est bien Apache 2.0 pour les polices. L'auteur n'y donne aucune mention de copyright : l'écran le dit.
- **Polices reconnues à leur empreinte** : un fichier de police changé fait échouer la vérification.

- **Double appui** : « Voir le catalogue », « Licences » et les rangs de la liste n'ouvrent qu'une page (`router.navigate`, comme au BUG-032).

### Choix à relire
1. **`dijkstrajs`, cas absent de la fiche** : son `LICENSE.md` porte la mention de l'auteur et cite la licence MIT, sans la phrase de permission. Il est affiché tel quel, suivi du texte standard, sans la ligne de copyright à remplir.
2. **React Navigation** : second texte de l'entrée `expo-router`, pas une ligne à part. Le paquet ne donne pas la version de sa copie.
3. **Figtree** a deux lignes, comme les icônes : la police (OFL 1.1) et le paquet `@expo-google-fonts/figtree` (MIT). La version affichée est celle du paquet, comme sur la maquette ; la police elle-même est en 2.002.
4. **Fichier NOTICE** : repris et affiché s'il existe ; aucun aujourd'hui.

### Auteurs cités en commentaire : affichés (décision de l'architecte, 2026-12-26)
L'export retire les commentaires, mais la licence demande de garder la mention. Elle est donc affichée sur la page du paquet, à la suite de sa licence. Aucune ligne de plus dans la liste ; `zod` et `expo-router` y deviennent « MIT, Apache 2.0 », `await-lock` « MIT, 0BSD ».

- **Complément `fichiers`** : `mention` (lignes exactes du fichier) ou `repere` (phrase du fichier, quand la mention vient de la source, dans `auteur`), puis `licence`, dont le texte est dans `textes_types`. Échec si le fichier n'est plus embarqué ou si la phrase a changé.
- **Contrôle** : chaque fichier de code embarqué est relu. Un auteur ou une licence cités en commentaire, et absents des textes affichés du paquet, font échouer la vérification, même dans un fichier déjà traité. 25 citations différentes signalées au premier essai ; une seule exception reste nécessaire.
- **Exception** : `DOMRect.js` et `DOMRectReadOnly.js` de `react-native`. La licence CC-BY-SA y couvre les commentaires repris de MDN, que l'export retire.

| Paquet | Auteurs ajoutés |
|---|---|
| `@expo/cli`, `expo` | Meta Platforms ; Facebook (`expo`) ; Mattias Buelens, Diwank Singh Tomer et Sebastian McKenzie (Babel) (`expo`) |
| `@expo/metro-runtime` | the Deno authors |
| `@radix-ui/react-compose-refs`, `react-slot`, `utils` | Evan Wallace (esbuild) |
| `@react-native-community/datetimepicker` | Facebook |
| `@react-native/js-polyfills`, `expo-file-system` | Joyent and other Node contributors |
| `await-lock` | Microsoft (TypeScript, `tslib`, 0BSD) |
| `expo-modules-core` | Robert Kieffer (`uuid`) |
| `expo-notifications` | James Ide |
| `expo-router` | Meta Platforms (React), Satyajit Sahoo (`use-latest-callback`), SWC contributors (Apache 2.0) |
| `qrcode` | Ryan Day (2011), Kazuhiko Arase |
| `react-native` | Toru Nagashima, Gaëtan Renaudeau, Diego Perini, Sebastian Mayr |
| `react-native-screens` | Th3rd Wave (code repris de `react-native-safe-area-context`) |
| `react-native-svg` | Rich Harris, gskinner.com (EaselJS), Meta Platforms, David Majda (PEG.js), The Peggy AUTHORS |
| `stacktrace-parser` | Onur Can Cakmak, Andrey Tarantsov (TraceKit) |
| `zod` | Fabian Hiller (valibot), Jaen (Apache 2.0) |

**Écartés, absents de l'export** : `@babel/runtime` `regenerator`, `ExceptionsManager` de `@expo/metro-runtime`, `css` de `react-native-svg`, `sha1` d'`expo-modules-core`, `aria-hidden` et `dom` de `@radix-ui/utils`.

**Limites**
- Un « repris de » sans auteur ni licence n'est pas détecté. À chercher à la main à chaque montée de version d'Expo : voir la recherche complète plus bas.
- Un code repris **sans aucun commentaire** ne peut être reconnu que par quelqu'un qui connaît l'original. Aucune recherche ne garantit qu'il n'en reste pas.
- Un paquet dont **seul un fichier JSON** serait embarqué n'apparaîtrait ni dans les cartes, ni dans le relevé, sans erreur. Aucun cas aujourd'hui (QA). À vérifier à la main quand un paquet de données est ajouté.

Quatre extraits trouvés ainsi, tranchés par l'architecte le 2026-12-26 :
- `expo-sqlite` `hooks.js`, fonction `use` : **affiché**. Elle vient de la documentation de React, sous CC BY 4.0. Licence admise pour ce seul extrait, refusée partout ailleurs ; le paquet reste étiqueté MIT. Le texte affiché est écrit par nous, sans ligne de copyright.
- `expo-sqlite` `queryUtils.js` : rien à ajouter. Réécriture par une autre méthode, sans copie visible ; Bun ne donne pas de ligne de copyright pour lui-même.
- `react-native` `BlobManager.js` (`uuidv4`) : rien à ajouter. 5 lignes dictées par le format UUID v4.
- `zod` `regexes.js`, `datetime` (l. 97) : rien à ajouter. Une dizaine de lignes dictées par le format RFC 3339.

Limites de cette décision : les pages Stack Overflow n'ont pas pu être lues, et « trop court pour être protégé » est une appréciation juridique, pas un fait.

### Recherche manuelle complète (2026-12-26, après la QA)
Faite sur les 1 651 fichiers de paquets embarqués, d'après les cartes des deux plateformes, commentaires seulement. Quatre passes :
1. les mots demandés (« based on », « adapted », « ported », « inspired by », « taken from », « borrowed », « derived ») : 71 commentaires différents, tous listés ici ;
2. des mots plus larges (« copy », « fork », « original », « from », « author », « polyfill », « source », « see https »…) : 490 autres. 346 lus un par un, 144 écartés par motif : texte de licence MIT, en-tête de Meta, renvois vers la documentation de React Native ;
3. toutes les adresses citées, et les phrases coupées sur deux lignes ;
4. les fichiers dont le nom évoque une copie (`fork`, `vendor`, `uuid`, `utils`…). Ceux qui ressemblent à une bibliothèque connue ont été ouverts et comparés. Tous les fichiers de `react-native` et `@react-native` portent la mention de Meta.

**Sept fichiers ajoutés.** La QA en avait trouvé un ; les six autres avaient échappé à tout le monde. Mentions lues à la source.

| Fichier | Vient de | Trouvé par |
|---|---|---|
| `react-native-svg` `Matrix2D.ts` | EaselJS, MIT | passe 1 |
| `react-native-svg` `SvgTouchableMixin.ts` (« port of ») | `Touchable.js` de React Native, MIT | passe 1 |
| `react-native-svg` `extract/transform.js` | code recopié par le générateur PEG.js 0.10.0, MIT | passe 3 |
| `react-native-svg` `extract/transformToRn.js` | code recopié par le générateur Peggy 4.0.3, MIT | passe 3 |
| `expo-modules-core` `uuid/lib/bytesToUuid.js` | `uuid` 3.4.0, MIT ; code identique, aucune mention dans le fichier | passe 4 |
| `expo-router` `useSyncExternalStoreWithSelector.js` | React, MIT ; même code, aucune mention | passe 4 |
| `expo-router` `useLatestCallback.js` | `use-latest-callback`, MIT ; même code, aucune mention | passe 4 |

**Passe 1, déjà affichés** : `stacktrace-parser` (TraceKit) ; `react-native` `AbortController`, `AbortSignal` ; `react-native-screens` `SafeAreaView`, `SafeAreaViewNativeComponent` ; `react-native-svg` `xml.tsx` ; `zod` `schemas.js:512` (valibot), `visit.js:1` (Jaen) ; `dijkstrajs` (Dijkstar).

**Passe 1, vraies références écartées**

| Fichier | Raison |
|---|---|
| `react-native` `BlobManager.js:24` ; `zod` `regexes.js:97` | Tranchés par l'architecte, voir plus haut. |
| `zod` `regexes.js:60`, nom d'hôte | Une expression d'une ligne, dictée par la forme d'un nom d'hôte ; celle d'origine est restée en commentaire, une autre est utilisée. **À confirmer par l'architecte.** |
| `react-native` `AnimatedImplementation.js:660` (Rebound, Origami) | Idée d'animation citée ; fichier de Meta, mention déjà affichée. |
| `react-native` `StyleSheet.js:187` (CSS) | Idée, pas de code. |
| `expo` `ImportMetaRegistry.js:5` | Une proposition de norme ; trois lignes propres à Expo. |
| `expo-asset` `AssetSources.js:24` | Même logique que React Native, réécrite ; `pickScale` y est appelé, pas copié. |
| `expo-linking` `Schemes.js:51` | Repris d'un autre paquet d'Expo : même auteur, déjà affiché. |
| `expo-router` `TabBarIcon.js:39` | Tailles d'icônes d'Apple : des mesures. |
| `expo-sqlite` `SQLiteTaggedQuery.js:6` (Bun) | Forme d'appel imitée, pas de code. |

**Passe 1, sens courant** (« selon », « déduit de », « adapté à », nom de fonction) : aucune reprise de code.
- `react-native` : `ReactNativeFeatureFlags.js:308`, `:388` ; `EventTarget.js:223`, `:409` ; `processTransform.js:17` ; `Performance.js:99` ; `IntersectionObserverEntry.js:31` ; `AnimatedImplementation.js:650` ; `SpringAnimation.js:307` (dérivée mathématique) ; `KeyboardAvoidingView.js:67` ; `StatusBar.js:28` ; `AppState.js:134` ; `BaseViewConfig.android.js:450`.
- `@react-native` : `normalize-colors/index.js:49` ; `ListMetricsAggregator.js:170` ; `ViewabilityHelper.js:71`, `:106`.
- `expo-router` : `extendRouter.js:54` ; `TabRouter.js:277` ; `useLinkBuilder.js:121` ; `useReconcileTabHistory.js:35` ; `BaseNavigationContainer.js:244`.
- Autres paquets d'Expo : `@expo/cli` `require.js:436` ; `@expo/devtools` `DevToolsPluginClientFactory.js:6` ; `expo-linking` `Schemes.js:126` ; `expo-sqlite` `Storage.js:33`, `SQLiteDatabase.js:88`, `paramUtils.js:44`, `SQLiteTaggedQuery.js:44`, `:111` ; `expo-font` `Font.types.js:9`, `:34` ; `expo-crypto` `Crypto.js:80`, `:125` ; `expo-file-system` `File.js:93`, `path.js:184` ; `expo-image-picker` `ImagePicker.types.ts:533` ; `expo-application` `Application.js:142` ; `expo-notifications` `NotificationsEmitter.js:108` ; `expo-navigation-bar` `NavigationBar.js:54`.
- `zod` : `core.js:38` ; `util.js:138`, `:753`, `:788`, `:800` ; `schemas.js:317` ; `classic/schemas.js:201`.
- `react-native-screens` `ScreenStackItem.tsx:281`, `FormSheet.tsx:65` ; `react-native-safe-area-context` `SafeAreaContext.tsx:240` ; `qrcode` `mode.js:45` ; `@react-native-community/datetimepicker` `datepicker.android.js:28`, `timepicker.android.js:28`.

**Passes 2 à 4, déjà affichés** : `@expo/cli` `require.js` (Metro) ; `expo` `DOMException.js`, `installGlobal.js`, `FormData.js`, `streams.js` ; `@react-native/js-polyfills` `console.js` ; `react-native` `URL.js`, `URLSearchParams.js`, `bezier.js` ; `@expo/metro-runtime` `Location.native.js` ; `expo-notifications` `backoff.js` ; `expo-sqlite` `hooks.js` ; `qrcode` ; `abort-controller` et `event-target-shim` (leur propre auteur) ; `@expo/vector-icons` `vendor` (Joel Arvidsson) ; `expo-router` `fork` et `react-navigation` (React Navigation).

**Passes 2 à 4, écartés**

| Fichier | Raison |
|---|---|
| `expo-sqlite` `queryUtils.js:12` (Bun) | Tranché par l'architecte, voir plus haut. |
| `react-native` `DOMRect.js`, `DOMRectReadOnly.js` | Exception déjà décrite : commentaires de MDN, retirés de l'export. |
| `react-native` `ReactNativeResponder.js:31` (React) | Même auteur, Meta, déjà affiché. |
| `zod` `regexes.js` : courriel (l. 35, et « emailregex.com »), émojis (43), base64 (57), téléphone (65) | Une expression d'une ligne chacune, dictée par le format reconnu. **À confirmer par l'architecte.** |
| `html-parse-stringify`, liste de `void-elements` | Quatorze noms de balises fixés par la norme HTML. **À confirmer par l'architecte.** |
| `expo-router` `escapeStringRegexp.js` | Même ligne de code que `escape-string-regexp` (Sindre Sorhus), une seule. **À confirmer par l'architecte.** |
| `expo-router` `url.js:58` (Chromium) | Liste de noms de protocoles : des faits. |
| `expo` `FetchResponse.js:284` (Chromium) | Comportement suivi, sept lignes propres à Expo. |
| `expo-router` `isRenderingComponent.js:75` (React), `fast-refresh.js:32` (Metro) | Adresses qui expliquent le comportement de React et de Metro, sans copie. |
| `react-native` `Easing.js` (easings.net, cubic-bezier.com), `SpringAnimation.js`, `Button.js:323` ; `qrcode` `galois-field.js:9` ; `base64-js` | Courbe, formule, couleur ou définition citée. |
| `expo-sqlite` `Storage.js:372` | Dit seulement qu'il remplace `AsyncStorage`. |
| Tous les autres | Texte d'une licence déjà affichée, documentation, norme (WHATWG, W3C, RFC, MDN), page de suivi de bogue, ou « copier », « origine », « version » au sens courant. |

**Fonctions d'aide recopiées par un compilateur : affichées** (décision du chef de projet, 2026-12-26, par cohérence avec PEG.js et Peggy). Recherche sur tous les fichiers de code embarqués, par nom de fonction et par phrase caractéristique. Code comparé à la source, sauf mention contraire.

| Paquet | Fonctions | Vient de |
|---|---|---|
| `expo-router` | `_interop_require_wildcard` (105 fichiers), `_export_star` (14), `_interop_require_default` (40) | SWC, Apache 2.0. Aucun fichier NOTICE. |
| `@radix-ui/react-compose-refs`, `react-slot`, `utils` | `__copyProps`, `__toESM` | esbuild, MIT |
| `expo` `virtual/streams.js` | `_classCallCheck`, `_createClass`, `_toPrimitive` | Babel, MIT ; noms de variables raccourcis |
| `await-lock` | `__classPrivateFieldGet`, `__classPrivateFieldSet` | TypeScript. Microsoft publie le même code dans `tslib`, sous 0BSD : c'est ce texte qui est affiché. |

- Repère d'`expo-router` : la fonction dans un seul fichier, `build/ExpoRoot.js`. La vérification échoue si elle en disparaît (essayé).
- Limite : une fonction d'aide qui **apparaîtrait** dans un autre paquet n'est pas détectée. À chercher à la main à chaque montée de version d'Expo.
- `@babel/runtime` et `regenerator-runtime` sont des paquets à part, déjà dans la liste.

**Texte changé** (décision du chef de projet, 2026-12-26) : `licences.origine` devient « Texte en anglais, non traduit. » au lieu de « Texte d'origine, en anglais. », inexact pour l'extrait d'`expo-sqlite`, écrit par nous.

### Comment tester
- `npm run licences` : `licences.json` ne change pas. `npm run licences:publication` : échoue, c'est voulu.
- Plus → À propos → Licences → une ligne → retour : la liste est à la même hauteur (vu sur le rendu web).

### Non fait ou non vérifié
- **Non vérifié sur appareil** : mode avion, TalkBack, retour à la même hauteur.
- Suite complète et `npm run verifier` : laissés à la QA. L'étape de CI n'a pas tourné, et « même fichier sous Linux » est vérifié avec un projet d'essai sous Windows, pas sur une vraie machine Linux.
- **`CLAUDE.md` non modifié** : à faire par le chef de projet ou le porteur. Lignes à ajouter au tableau des commandes, les mêmes que dans `docs/architecture.md` §15.

## Revue + QA (2026-12-26)
**Verdict : rouge, pour un auteur oublié.** Le reste est vert.

| N° | Classe | Remarque |
|---|---|---|
| 1 | **Important**, au développeur | `react-native-svg`, `src/lib/Matrix2D.ts` (embarqué, 178 lignes) commence par « based on » suivi de l'adresse de `Matrix2D.js` d'EaselJS. Ce fichier d'origine est sous licence MIT, « Copyright (c) 2010 gskinner.com, inc. », et demande de garder la mention. Elle n'est pas affichée, et le cas manque dans la liste des « repris de » ci-dessus. |
| 2 | Mineur, au développeur | Page `expo-sqlite` : les lignes de l'attribution se suivent dans un seul paragraphe (« …Suspense.md Licensed under the… »). Mettre une ligne vide entre elles dans le complément. |
| 3 | Mineur, au choix | Un paquet dont seul un fichier JSON serait embarqué n'apparaîtrait ni dans les cartes, ni dans le relevé, sans erreur. Aucun cas aujourd'hui. À écrire dans les limites. |

**Complément proposé pour le n° 1** : `fichiers` : `src/lib/Matrix2D.ts` ; `repere` : `https://github.com/CreateJS/EaselJS/blob/631cdffb85eff9413dab43b4676f059b4232d291/src/easeljs/geom/Matrix2D.js` ; `auteur` : `Copyright (c) 2010 gskinner.com, inc.` ; `licence` : `MIT` ; `source` : la même adresse sur `raw.githubusercontent.com`. Puis `npm run licences`.

**Exactitude**
- Les 70 paquets, et pas seulement quinze : version et fichiers de licence comparés à `node_modules`, identiques.
- Tous les compléments : mentions d'un seul tenant dans les fichiers embarqués, sources rouvertes en ligne. Aucune mention inventée. Apache 2.0 identique au texte officiel.
- Police d'icônes : noms et codes de la 7.4.47, à un glyphe vide près ; 81 différences avec la 7.3.67.
- Extrait de React : la licence CC BY 4.0 est confirmée à la source. Elle est refusée pour un autre paquet, et CC BY-SA l'est aussi pour `expo-sqlite`.

**Exhaustivité, sans le script**
- 70 paquets et 3 fichiers de police (Figtree en deux graisses, icônes) relevés depuis les cartes et les ressources : mêmes listes.
- 49 modules sur 1 945 n'ont pas de source dans la carte d'un export non réduit : modules vides, images et polices, nos JSON, table des icônes. Aucun paquet caché.
- Commentaires des fichiers embarqués relus avec une recherche plus large que celle du script : seul le n° 1 manque.

**Le contrôle échoue vraiment** : 23 défauts posés un par un sur le vrai export, 23 refusés. `DOMRect` : l'exception ne couvre que sa ligne et sa version ; une autre licence dans le même fichier est refusée. Carte illisible : arrêt en erreur. Fins de ligne Windows et sources dans un autre ordre : même résultat.

**CI** : étape après l'export, options présentes, rien de propre à Windows.

**Écran** (rendu web) : conforme à la maquette, 412 et 320 police × 2, nuit et terrain. Pages `zod`, `qrcode` et `expo-sqlite` refaites. Aucun débordement dans la page. Retour à la même hauteur dans la liste et dans « À propos ». Clé inconnue : la liste. Les onglets coupés en police × 2 sont suivis dans BUG-031.

**Contre-épreuves** (code remis ensuite) : 9 défauts d'écran, 9 détectés, dont le double appui dans « À propos » et dans la liste.

**Chiffres** : 239 suites, 9 090 tests verts, en 8 parts. Types, lint, expo-doctor (20/20), export et `licences:verifier` verts, avec 221943c. `licences:publication` échoue, comme prévu. `licences.json` : 70 paquets, 2 polices, 58 textes, 100 Ko.

**Corrigé dans la passe** : `licences.origine`, voir plus haut.

**Non vérifié** : appareil, TalkBack, mode avion, vraie machine Linux et étape de CI.

### Suites données par le développeur (2026-12-26)
Remarques 1, 2 et 3 traitées. Six autres fichiers repris ont été trouvés et affichés : voir « Recherche manuelle complète ». `licences.json` : 70 paquets, 2 polices, 64 textes. À revoir : ces six ajouts, et les cas « à confirmer par l'architecte ».

### Seconde passe de la QA, ciblée (2026-12-26)
**Verdict : vert pour la fusion. Un doute à trancher par l'architecte avant toute distribution.**

- **Sept ajouts** : fichier embarqué, repère présent, mention relue à la source, texte MIT complet, bonne page.
- **Les trois sans origine écrite** : la ressemblance est réelle. `bytesToUuid.js` : même code et mêmes commentaires que `uuid` 3.4.0. `useSyncExternalStoreWithSelector.js` : mêmes noms, même ordre et mêmes commentaires que React. `useLatestCallback.js` : même commentaire et même corps que `use-latest-callback`, avec une liste de dépendances en plus.
- **Cas écartés, d'accord pour quatre** : expressions de `zod` (nom d'hôte ; courriel, émojis, base64, téléphone), `void-elements`, `escapeStringRegexp.js`. Une ligne chacun, ou une liste fixée par la norme. L'origine et la licence de l'expression d'emailregex.com n'ont pas été recherchées.
- **Doute réel : `_interop_require_wildcard`**. Une quarantaine de lignes, dans 105 fichiers embarqués d'`expo-router`. Même code que l'outil de compilation SWC (Apache 2.0, « Copyright 2024 SWC contributors »), très proche de celui de Babel 7.23 (MIT). C'est le même cas que PEG.js et Peggy, qui sont affichés : du code recopié par un générateur. Avis de la QA : l'afficher aussi, ou écrire pourquoi la règle diffère.
- **Page `expo-sqlite`** : un paragraphe par ligne, vérifié sur le texte et par le test, sans nouvelle capture.
- Export, `licences:verifier` (70 paquets, 2 polices, 64 textes), types et lint verts. Tests ciblés : 8 suites, 290 tests verts. Suite complète non rejouée, à lancer sur `develop` après la fusion.

## Hors périmètre
Ce que ML Kit envoie, déclaration du Play Store, politique de confidentialité, essai sans autorisation Internet : ticket 059. Parties natives iPhone : premier build iOS.

## Sources, lues par l'architecte le 2026-12-26
Ce relevé n'est pas un avis juridique.
1. MIT : https://opensource.org/license/mit
2. ISC : https://opensource.org/license/isc-license-txt
3. OFL 1.1 : https://openfontlicense.org/open-font-license-official-text/
4. FAQ de l'OFL : https://openfontlicense.org/ofl-faq/
5. Apache 2.0, section 4 : https://www.apache.org/licenses/LICENSE-2.0.txt
6. CameraX : https://dl.google.com/android/maven2/androidx/camera/camera-core/1.6.0/camera-core-1.6.0.pom
7. ML Kit : https://dl.google.com/android/maven2/com/google/mlkit/barcode-scanning/17.3.0/barcode-scanning-17.3.0.pom
8. Plugin de licences de Google, utile au relevé du 054b : https://developers.google.com/android/guides/opensource
9. React Native : https://raw.githubusercontent.com/react/react-native/v0.88.2/LICENSE
10. Expo : https://raw.githubusercontent.com/expo/expo/main/LICENSE
11. standard-navigation : https://raw.githubusercontent.com/react-navigation/standard-navigation/main/LICENSE
12. React Navigation : https://raw.githubusercontent.com/react-navigation/react-navigation/main/packages/core/LICENSE
13. Police d'icônes : https://raw.githubusercontent.com/Templarian/MaterialDesign-Webfont/master/LICENSE
14. Pictogrammers : https://pictogrammers.com/docs/general/license/

**Décision du chef de projet (2026-12-26)** : `_interop_require_wildcard` est affiché aussi, comme PEG.js et Peggy. Ajout dans un commit à part, juste après la fusion du 054a : **fait** (2026-12-26), avec celles d'esbuild, de Babel et de TypeScript, voir « Recherche manuelle complète ». `licences.json` : 68 textes. **À relire par la QA.**

**Relecture des fonctions de compilateurs (chef de projet, 2026-12-26)** : mentions de SWC, esbuild, Babel et tslib comparées à leur source officielle, conformes.
