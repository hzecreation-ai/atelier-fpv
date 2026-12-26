# BUG-035 — Petit écran, police × 2 : mots de titres coupés en deux

- Trouvé le 2026-12-26, revue accessibilité du 033. Même famille que BUG-027 et BUG-031.
- Gravité : **mineure**. Tout reste lisible, et le lecteur d'écran lit le mot entier.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## Reproduire
Navigateur, 320 de large, police × 2.

| Écran | Vu |
|---|---|
| Sauvegarde | « Sauvegard / e » |
| Importer une sauvegarde | « Importer cette sauvegard / e ? » |
| Modifier une batterie | « Caractéris / tiques » |
| État d'une batterie, série, suppression | « État de B- / 07 », « Supprimer la batterie B- / 03 ? » |
| Catalogue, choisir une pièce | « Nom ou marqu », texte d'aide du champ de recherche coupé au bord |

Les noms longs finissent par « … » dans les listes : voulu, le nom entier est lu et affiché sur la fiche.

## Pistes
- Plafonner l'agrandissement des titres seulement (`AGRANDISSEMENT_MAX`, par exemple 1,6) : à trancher par le designer.
- Numéros : trait d'union insécable à l'affichage, jamais dans la donnée ni dans le QR code.

## Critères
- [x] Aucun mot ni numéro du tableau n'est coupé à 320 et police × 2.
- [x] Rien ne change en police normale.

Pas de test reproducteur : Jest ne mesure pas les textes.

## Décision du designer (2026-12-26)

Les deux pistes sont retenues, avec **1,3 et non 1,6**. Le mot le plus long fixe la valeur : « Caractéristiques » mesure environ 420 à la taille 56 (capture), pour 280 disponibles. Il tient jusqu'à × 1,33. À 1,6 il serait encore coupé.

### 1. Plafond des titres
Deux variantes seulement, `titre` et `titreSection` :

| Variante | Plafond | Taille à police × 2 |
|---|---|---|
| `titre` | le plus grand de **1,3** et **0,65 × `fontScale`** | 36,4 |
| `titreSection` | le plus grand de **1,75** et **0,875 × `fontScale`** | 35 |
| `corps`, pour comparer | aucun | 34 |

- L'ordre `titre` > `titreSection` > `corps` est gardé à toutes les tailles. Sans plafond sur `titreSection`, un titre de section (40) dépasserait le titre de l'écran.
- La part liée à `fontScale` ne joue qu'au-delà de × 2, possible sur certains téléphones : un plafond fixe y rendrait le titre plus petit que le texte. Un mot long peut alors encore être coupé ; accepté.
- `valeur`, `corps` et `petit` restent sans plafond.
- Mettre le calcul dans une seule fonction du thème, `agrandissementMax(variante, fontScale)`, appelée par `Texte`. Les plafonds de `compteur`, `rapport`, `rapportPetitEcran` et `boutonCycle` restent à 1,3.
- **À corriger en même temps** : `app/batteries/[id]/index.tsx` calcule `place` avec `TYPOGRAPHIE.titre.fontSize * fontScale`. Remplacer `fontScale` par l'agrandissement réel du titre, `Math.min(fontScale, agrandissementMax('titre', fontScale))`, sinon des numéros seraient coupés sans raison.
- Jusqu'à × 1,3, rien ne change. Au-delà, les titres grandissent moins que le téléphone ne le demande : ils restent plus grands que le texte courant, qui suit entièrement.

### 2. Numéros
- Une fonction d'affichage `numeroInsecable(numero)` remplace chaque « - » par le trait d'union insécable U+2011, **si le numéro a 10 signes au plus**. Plus long, il garde ses coupures : sinon il serait coupé au milieu d'un groupe.
- À utiliser partout où un numéro est affiché : titres, phrases et listes.
- Jamais dans la donnée, un champ de saisie, la recherche, l'export, le QR code ni l'étiquette imprimée.
- Lecteur d'écran : le texte lu garde le trait d'union ordinaire (`accessibilityLabel`).
- **À vérifier avant de coder** : que `Figtree_500Medium` et `Figtree_600SemiBold` contiennent U+2011. Sinon le trait viendrait d'une autre police ; dans ce cas, garder « - » et l'entourer de U+2060 (`\u2060-\u2060`).

### 3. Champ de recherche
- La loupe disparaît si `fontScale >= POLICE_AGRANDIE` **et** `width < LARGEUR_PETIT_ECRAN`. Elle est décorative : le texte d'aide et le nom lu disent déjà à quoi sert le champ.
- La place passe de 232 à 260 environ, pour un texte d'aide de 245. Ni plafond de police, ni texte raccourci : ce que le pilote tape reste à la taille choisie.
- La loupe ne revient pas pendant la saisie : rien ne bouge.

### Critères ajoutés
- [x] 320, police × 2 : « Caractéristiques » et « Sauvegarde » tiennent sur une ligne, « sauvegarde ? » reste entier, « B-07 » et « B-03 » ne sont jamais séparés.
- [x] 320, police × 2 : « Nom ou marque » est entier dans Catalogue et dans Choisir une pièce.
- [x] Test unitaire de `agrandissementMax` : pour `fontScale` de 1 à 3,5, `titre` > `titreSection` > `corps`.
- [x] Test unitaire de `numeroInsecable` : « B-07 » changé, numéro de 11 signes inchangé.
- [x] Le QR code et l'export d'une batterie « B-07 » contiennent le trait d'union ordinaire.

« Caractéristiques » tient avec 7 de marge seulement, d'après un calcul : à confirmer par capture, puis sur l'appareil. S'il est encore coupé, prendre pour `titre` 1,28 et 0,64 × `fontScale` (35,8 à police × 2), pas en dessous : `titreSection` est à 35. Reporter alors les deux valeurs dans `identite.md` §3.3.

## Réalisation (2026-12-26)
**Fait**
- `agrandissementMax(variante, fontScale)` dans le thème, appelée par `Texte`. La place du numéro en tête de la fiche en tient compte.
- `numeroInsecable(numero)` dans `src/ui/textes.ts`, pour chaque numéro affiché : listes, titres, retours, questions, messages, sauvegarde. Dans la sauvegarde, les noms courts de quads, builds et pièces en profitent aussi.
- `Texte` donne au lecteur d'écran le trait d'union ordinaire. La base, les champs, la recherche, l'export, le QR code et l'étiquette ne changent pas.
- Loupe absente sous 346 de large à partir de × 1,3.

**Police contrôlée** : `Figtree_500Medium` et `Figtree_600SemiBold` n'ont pas U+2011. Le repli de la décision est donc utilisé : « - » entouré de U+2060. Ce signe n'est pas non plus dans la police, mais il n'a pas de dessin : dans le navigateur, « B-07 » s'affiche comme avant. **À confirmer sur l'appareil.**

**Mesuré dans un navigateur**, à 320 en police × 2
- « Caractéristiques » : 273 environ sur 280, une ligne. **1,3 est gardé.** « Sauvegarde » : 197.
- « Nom ou marque » entier dans Catalogue et dans Choisir une pièce ; plus aucun numéro coupé.
- Restent coupés à leur trait d'union : « Regarde-la », « tout-en-un », des références comme « GEP-F722-45A ». Voulu.

**Tests**
- `tests/ui/numero-insecable.test.tsx`, `src/ui/textes.test.ts`, `src/ui/theme/agrandissement.test.ts`. Contre-épreuve : quatre défauts remis, tous détectés.
- `tests/preparer.ts` (nouveau, dans `jest.config.js`) : `getByText` ignore le signe invisible. Sans lui, `queryByText('B-07')` ne trouverait jamais rien et un test « absent » réussirait toujours. Il remplace un module interne de la bibliothèque de test : à revoir à sa prochaine mise à jour.
- L'audit refuse maintenant le signe invisible dans un texte lu ou une saisie, sur tous les écrans.

**Pour la revue** : `Texte` lit maintenant la taille de l'écran à chaque affichage, dans toute l'appli.

**À essayer sur le téléphone** : police au maximum ; « B-07 » sans carré ni espace, en tête de la fiche et dans la liste ; TalkBack le dit comme avant.

## Revue + QA (2026-12-26)

**Verdict : vert**, après une correction dans les tests. Non vérifié sur appareil : « B-07 » sans carré ni espace reste à confirmer.

**Le signe invisible ne sort pas de l'affichage**

| Sortie | Vérifié par |
|---|---|
| base, toutes les tables ; brouillon | parcours « modifier », test ajouté |
| champ modifié, texte lu | audit de tous les écrans, test ajouté |
| annonce d'un échec d'état | test ajouté |
| export, étiquettes imprimées | test du développeur |
| QR code | il contient le code de la batterie, pas son numéro |
| notifications | elles ne citent aucun numéro |
| recherche | elle porte sur les pièces ; les noms affichés n'y entrent pas |
| texte copié | aucun texte de l'appli n'est sélectionnable ; l'audit refuse maintenant ce signe dans un texte qui le deviendrait |

**`tests/preparer.ts` masquait de vraies fuites, corrigé.** Il retirait le signe de **tout** ce que les tests cherchent, y compris les noms lus et les champs. Il ne le retire plus que du texte **affiché**. Preuve : signe mis exprès dans le nom lu des lignes de Batteries, `mes-batteries` et `parcours-batteries`. Ancienne version, 48 tests verts ; nouvelle, un échec. Il remplace toujours un module interne de la bibliothèque : elle n'a pas de réglage général pour cela. À revoir à sa mise à jour.

**Coût de `Texte`** : 2 000 textes affichés d'un coup sous Jest, 32 ms pour un texte nu, 48 avec la lecture de l'écran, 56 pour `Texte` entier, soit 8 millièmes de ms par texte. Les listes n'affichent que ce qui est proche de l'écran : catégorie Moteurs défilée, 485 abonnés au plus. Rien à changer. Non mesuré sur le téléphone.

**Captures**, nuit et terrain, 412 et 320 : « Caractéristiques », « Sauvegarde », « sauvegarde ? » et « Nom ou marque » entiers ; aucun numéro coupé.

**Bloquant, important** : aucun. **Mineur** : à 320 et police × 2, « Écran de démonstration » est coupé (« démonstratio-n ») dans Plus, ligne réservée au développement.

**Tests** : `tests/ui/numero-insecable-revue.test.tsx`. Contre-épreuves détectées : `Texte` lit le signe, annonce non nettoyée.
