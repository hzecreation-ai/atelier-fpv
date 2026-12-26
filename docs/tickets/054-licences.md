# 054 — Afficher les licences des bibliothèques

- Taille : M — Écran : oui — Priorité : **avant toute distribution**, même à quelques pilotes
- Dépend de : 033a, maquette validée (`docs/design/maquettes-054.md`). Le relevé Android (054b) dépend du premier build.
- Statut : **054a à corriger** (revue + QA rouge, 2026-12-26), **Non vérifié sur appareil** ; 054b à faire. Avis de l'architecte et textes du PO du 2026-12-26.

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

- Noms affichés, hors `fr.json` : MIT, ISC, Apache 2.0, OFL 1.1, BSD 2 clauses, BSD 3 clauses, 0BSD. Plusieurs licences : séparées par une virgule.
- Le retour de la liste reprend `apropos.titre`.
- Ni nombre de paquets, ni lien, ni bouton « Copier » : rien ne l'exige.

## Règles
1. La liste vient des cartes de source et de la carte des ressources de l'export Android et iOS, jamais de `package.json`.
2. Chaque entrée : nom, version, licence, mention de copyright, texte complet d'origine, non traduit.
3. Tous les fichiers de licence du paquet comptent, y compris ceux du code copié dedans, et les mentions portées en commentaire par les fichiers embarqués.
4. Paquet sans fichier de licence : complément avec adresse source, date de lecture et version. Aucune mention de copyright inventée.
5. Police sans entrée connue, source non reconnue ou licence hors liste acceptée (MIT, ISC, BSD 2 et 3 clauses, 0BSD, Apache 2.0, OFL 1.1) : la vérification échoue.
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
- [ ] Dépendances de la version release relevées, avec licence et version ; code C++ de React Native, Hermes et SQLite ajouté avec sa source.
- [ ] Fichiers NOTICE repris, y compris ceux des fichiers AAR.
- [ ] ML Kit et Play services : conditions de Google citées, et licences libres qu'ils contiennent. ML Kit n'est pas sous licence libre [7].
- [ ] Groupe « Parties Android » visible, `licences:publication` passe.
- [ ] `licences:publication` est lancé avant de donner tout APK ou AAB à quelqu'un.

## Réalisation du 054a (2026-12-26)
Branche `feature/054-licences`. Aucune nouvelle bibliothèque.

- **Relevé** : 70 paquets et 2 polices, 58 textes différents. 69 paquets MIT, dont `zod` aussi sous Apache 2.0, et 1 ISC. Les 68 du 033a dataient d'avant les derniers ajouts.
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
L'export retire les commentaires, mais la licence demande de garder la mention. Elle est donc affichée sur la page du paquet, à la suite de sa licence. Aucune ligne de plus dans la liste ; `zod` y devient « MIT, Apache 2.0 ».

- **Complément `fichiers`** : `mention` (lignes exactes du fichier) ou `repere` (phrase du fichier, quand la mention vient de la source, dans `auteur`), puis `licence`, dont le texte est dans `textes_types`. Échec si le fichier n'est plus embarqué ou si la phrase a changé.
- **Contrôle** : chaque fichier de code embarqué est relu. Un auteur ou une licence cités en commentaire, et absents des textes affichés du paquet, font échouer la vérification, même dans un fichier déjà traité. 25 citations différentes signalées au premier essai ; une seule exception reste nécessaire.
- **Exception** : `DOMRect.js` et `DOMRectReadOnly.js` de `react-native`. La licence CC-BY-SA y couvre les commentaires repris de MDN, que l'export retire.

| Paquet | Auteurs ajoutés |
|---|---|
| `@expo/cli`, `expo` | Meta Platforms ; Facebook (`expo`) ; Mattias Buelens et Diwank Singh Tomer (`expo`) |
| `@expo/metro-runtime` | the Deno authors |
| `@react-native-community/datetimepicker` | Facebook |
| `@react-native/js-polyfills`, `expo-file-system` | Joyent and other Node contributors |
| `expo-notifications` | James Ide |
| `qrcode` | Ryan Day (2011), Kazuhiko Arase |
| `react-native` | Toru Nagashima, Gaëtan Renaudeau, Diego Perini, Sebastian Mayr |
| `react-native-screens` | Th3rd Wave (code repris de `react-native-safe-area-context`) |
| `react-native-svg` | Rich Harris |
| `stacktrace-parser` | Onur Can Cakmak, Andrey Tarantsov (TraceKit) |
| `zod` | Fabian Hiller (valibot), Jaen (Apache 2.0) |

**Écartés, absents de l'export** : `@babel/runtime` `regenerator`, `ExceptionsManager` de `@expo/metro-runtime`, `css` de `react-native-svg`, `sha1` d'`expo-modules-core`, `aria-hidden` et `dom` de `@radix-ui/utils`.

**Limite** : un « repris de » sans auteur ni licence n'est pas détecté. À chercher à la main à chaque montée de version d'Expo. Quatre extraits trouvés ainsi, tranchés par l'architecte le 2026-12-26 :
- `expo-sqlite` `hooks.js`, fonction `use` : **affiché**. Elle vient de la documentation de React, sous CC BY 4.0. Licence admise pour ce seul extrait, refusée partout ailleurs ; le paquet reste étiqueté MIT. Le texte affiché est écrit par nous, sans ligne de copyright.
- `expo-sqlite` `queryUtils.js` : rien à ajouter. Réécriture par une autre méthode, sans copie visible ; Bun ne donne pas de ligne de copyright pour lui-même.
- `react-native` `BlobManager.js` (`uuidv4`) : rien à ajouter. 5 lignes dictées par le format UUID v4.
- `zod` `regexes.js` : rien à ajouter. Une dizaine de lignes dictées par le format RFC 3339.

Limites de cette décision : les pages Stack Overflow n'ont pas pu être lues, et « trop court pour être protégé » est une appréciation juridique, pas un fait.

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
