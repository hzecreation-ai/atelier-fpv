# 054 — Afficher les licences des bibliothèques

- Taille : M — Écran : oui — Priorité : **avant toute distribution**, même à quelques pilotes
- Dépend de : 033a, maquette validée (`docs/design/maquettes-054.md`). Le relevé Android (054b) dépend du premier build.
- Statut : à faire. Avis de l'architecte et textes du PO du 2026-12-26.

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
| `licences.origine` | page du texte, au-dessus du texte complet | Texte d'origine, en anglais. |
| `licences.sans_copyright` | sous `licences.origine`, seulement si l'auteur n'en donne pas | Mention de copyright non fournie par l'auteur. |
| `licences.conditions_google` | valeur de {{licence}} pour ML Kit (054b) | Conditions de Google |

- Noms affichés, hors `fr.json` : MIT, ISC, Apache 2.0, OFL 1.1, BSD 2 clauses, BSD 3 clauses, 0BSD. Plusieurs licences : séparées par une virgule.
- Le retour de la liste reprend `apropos.titre`.
- Ni nombre de paquets, ni lien, ni bouton « Copier » : rien ne l'exige.

## Règles
1. La liste vient des cartes de source et de la carte des ressources de l'export Android et iOS, jamais de `package.json`.
2. Chaque entrée : nom, version, licence, mention de copyright, texte complet d'origine, non traduit.
3. Tous les fichiers de licence du paquet comptent, y compris ceux du code copié dedans.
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
- [ ] Figtree (OFL 1.1), MaterialCommunityIcons (Apache 2.0), React Native, `expo-router`, React Navigation et `@ungap/structured-clone` (ISC) sont présents avec leur texte.
- [ ] Aucune entrée sans texte, sans version ou sans licence.
- [ ] Ni `jest`, ni `typescript`, ni `eslint`, ni `jsqr`, ni `sql.js` dans la liste.
- [ ] Deux versions du même paquet : deux entrées.
- [ ] Échec de la vérification, un essai par cas : paquet sans licence, licence inconnue, police inconnue, source non reconnue, fichier versionné périmé, complément inutile ou de mauvaise version.
- [ ] Même résultat sous Windows et sous Linux, sans chemin du poste dans le fichier.
- [ ] `licences:publication` échoue tant que le natif Android est « à relever ».
- [ ] Textes de l'écran identiques au tableau ci-dessus.
- [ ] Écran : liste et texte complet lisibles, police au maximum, zones de 48, lecteur d'écran, retour vers « À propos ». Critères de la maquette §6.
- [ ] `npm run verifier` et l'export passent. Noter ici le nombre de paquets et la taille ajoutée.

## Critères, vérifiés sur l'appareil
- [ ] En mode avion : ouvrir la liste, puis le texte Apache 2.0 jusqu'à la fin.
- [ ] Captures nuit et terrain pour le porteur.

## 054b, au premier build Android
- [ ] Dépendances de la version release relevées, avec licence et version ; code C++ de React Native, Hermes et SQLite ajouté avec sa source.
- [ ] Fichiers NOTICE repris, y compris ceux des fichiers AAR.
- [ ] ML Kit et Play services : conditions de Google citées, et licences libres qu'ils contiennent. ML Kit n'est pas sous licence libre [7].
- [ ] Groupe « Parties Android » visible, `licences:publication` passe.
- [ ] `licences:publication` est lancé avant de donner tout APK ou AAB à quelqu'un.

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
