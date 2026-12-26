# Maquette 054 : licences, et phrase sur ML Kit (059a)

État : **à valider par le porteur**. Textes du §5 : **provisoires**, ceux des fiches 054 et 059 du PO les remplacent.
Planche : `docs/design/maquettes-054.html`. Style : `docs/design/identite.md`. Modèles : « À propos » (`maquettes-031-033.md` §6.2) et la liste du catalogue.

**Usage** : le pilote y va rarement, par curiosité. La page existe surtout pour respecter les licences. Elle doit être complète et lisible, sans prendre de place ailleurs.

## 1. « À propos »

- **ML Kit** : second paragraphe de « Tes données », juste après « Ils n'en sortent que si tu le décides… », **Android seulement**. Même taille et même couleur `texte` que la phrase qu'il complète. Ni icône, ni couleur d'état, ni titre à part : c'est une information, pas une alerte. Pas en `petit` ni en `texte2` : on ne la cache pas non plus.
- **« Licences »** : `Ligne` avec filet et chevron, 56 de haut, **dernière de la page**, posée sur le fond. Affichée sur Android et sur iPhone. Sur iPhone, « Tes données » est absente : la ligne suit « Sources du catalogue ».

## 2. La liste

De haut en bas : retour « À propos », titre, une phrase, puis les groupes.

| Élément | Style |
|---|---|
| Titre de groupe | `titreSection`, comme dans le catalogue |
| Rang | `Rang`, toute la ligne tactile, filet entre deux rangs |
| Nom | `corps`, `texte` ; écrit comme par son auteur |
| Dessous | `petit`, `texte2` : version, puis licence |

- **Tout à gauche, rien à droite** : un nom comme `@react-native/virtualized-lists` et « Apache 2.0, BSD 3 clauses » ne tiennent pas côte à côte.
- **Ordre** : groupes « Police et icônes », « Bibliothèques », « Parties Android » ; alphabétique dans chacun, sans tenir compte des majuscules.
- **Plusieurs licences** pour une entrée : toutes citées, séparées par une virgule. Deux versions du même paquet : deux rangs.
- **« Parties Android »** : absent sur iPhone, et absent sur Android tant que la liste n'est pas relevée. Pas de titre vide ni de « à venir ».
- Pas de recherche, ni de nombre total : la page se parcourt.

## 3. Le texte d'une licence

De haut en bas : retour « Licences », nom, version et licence, phrase « Texte en anglais, non traduit. », filet, texte complet.

- **Nom en `titreSection`**, pas en `titre` : un nom de paquet long serait coupé en plein mot dès la police agrandie.
- **Texte** : `petit` (15), en `texte`, aligné à gauche, dans la police de l'appli. Il n'est jamais replié ni limité en lignes.
- **Paragraphes recomposés à l'affichage** : ces fichiers sont coupés à environ 78 caractères, ce qui donnerait une ligne sur deux presque vide. Le fichier embarqué garde le texte exact ; l'écran change seulement des espaces et des retours à la ligne.
  - Une ligne vide sépare deux paragraphes. Les espaces de début de ligne sont retirés.
  - Une ligne est réunie à la suivante si elle fait au moins 60 caractères et si la suivante ne commence ni par « Copyright », ni par un tiret, une puce ou un numéro. Sinon le retour à la ligne est gardé : titres, mentions de copyright, listes.
- **Plusieurs textes** pour une entrée : à la suite, séparés par un filet, chacun en entier.

## 4. États et accessibilité

| État | Affichage |
|---|---|
| Chargement, vide, hors ligne, erreur | Aucun : contenu embarqué. Une entrée sans texte est refusée par la vérification, avant l'écran |
| Nom long | Passe à la ligne, au besoin en plein mot ; jamais « … » |
| Police × 2, 320 | Même ordre, tout passe à la ligne |
| Terrain | Mêmes positions |

- **Titres annoncés** : « Licences » et chaque groupe ; le nom sur la page du texte.
- **Un rang** se lit d'un bloc : « react-native, version 0.88.2, licence MIT, bouton ».
- **Texte de licence** : un arrêt par paragraphe, pas un seul bloc de plusieurs pages. Sur Android, il sera lu avec la voix du téléphone, souvent française : non corrigé.
- **Zones tactiles** : rangs et ligne « Licences » 56 au moins, retour 48.
- **Contrastes** : uniquement des paires déjà vérifiées, AAA dans les deux modes.

**Composants** : aucun nouveau. `Ecran` (avec `liste`), `BoutonNavigation`, `Ligne`, `Rang`, `Texte`, et `SectionList` comme dans le catalogue.

## 5. Textes provisoires

| Où | Texte de la planche | Origine |
|---|---|---|
| « À propos », ligne ; titre et retour | Licences | demande |
| Sous le titre | L'appli utilise le travail d'autres personnes. Touche une ligne pour lire sa licence. | proposition |
| Groupes | Police et icônes / Bibliothèques / Parties Android | PO, fiche 059 |
| Sous un nom | Version {version} · {licence} | proposition |
| Lecteur d'écran, rang | {nom}, version {version}, licence {licence} | proposition |
| Page du texte | Texte en anglais, non traduit. | proposition |
| « À propos », ML Kit | Pour lire les QR codes, l'appli utilise ML Kit, un outil de Google. Il envoie à Google des informations techniques, comme le modèle du téléphone, la version de l'appli, la durée des lectures et un identifiant de cette installation. Selon Google, ni l'image ni le contenu du QR code ne sont envoyés. | PO, fiche 059 |

Les noms, versions et textes de licence ne sont pas dans `fr.json`.

## 6. Critères d'acceptation
- [ ] « Licences » est la dernière ligne de « À propos », sur Android et sur iPhone ; la phrase ML Kit est absente sur iPhone.
- [ ] La phrase ML Kit se lit sans appui, dans la même section que « Ils n'en sortent que si tu le décides… ».
- [ ] Chaque entrée du fichier embarqué a son rang, et chaque rang ouvre son texte complet.
- [ ] Texte affiché et texte embarqué identiques, une fois les espaces et retours à la ligne ignorés, pour **toutes** les entrées.
- [ ] Deux mentions de copyright qui se suivent restent sur deux lignes.
- [ ] Natif « à relever », ou iPhone : ni titre ni rang « Parties Android ».
- [ ] Retour : du texte à la liste, à la même hauteur, puis à « À propos ».
- [ ] 320 et police × 2 : `@react-native/virtualized-lists` entier, dans la liste et sur sa page.

## 7. Non vérifié
Rendu de la planche, appareil, TalkBack : aucun essai. Sur la planche, la version de Material Design Icons est « à relever », et la licence Apache 2.0 est un extrait.
