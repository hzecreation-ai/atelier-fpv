# 012 — Coquille de l'appli

- Taille : M — Écran : **oui, premier écran avec design**
- US : aucune (socle). Dépend de : 001, D1 (validée par le porteur le 2026-12-25).
- Branche : `feature/012-coquille`
- Statut : **terminé** (2026-12-25), revue + QA verte, captures validées par le porteur le 2026-12-25 — **Non vérifié sur appareil**, non vérifié sur iPhone

## But
Ouvrir l'appli sur ses quatre onglets, avec l'identité visuelle validée et le choix nuit / terrain, pour que les écrans suivants n'aient plus qu'à poser leur contenu.

Références : `docs/design/identite.md` (§2.4 mode terrain, §3 jetons et composants, §4 états, §6 critères, §9 accessibilité, §11 points à vérifier), planche `docs/design/identite-a-v2.html`, architecture §10 et §11, ADR 0010.

## Périmètre

### Dans ce ticket
1. **Thème** nuit et terrain : tous les jetons de §3.1, §3.3 et §3.4 dans `src/ui/theme`.
2. **Police Figtree**, deux fichiers : Medium et SemiBold (§3.3).
3. **Quatre onglets**, dans cet ordre : Batteries (ouvert au démarrage), Builds, Atelier, Plus.
4. **Bouton « Terrain » / « Nuit »** en haut de l'onglet Batteries : **oui, il fait partie du ticket**. Le scanner et la fiche batterie le reprendront au 026. Pas de bouton sur les trois autres onglets.
5. **Page « Plus »** : une section Réglages avec le choix de l'apparence, rien d'autre. Pas d'entrée qui ne mène nulle part : catalogue, sauvegarde et à propos arrivent avec leur ticket.
6. **États vides** de Batteries, Builds et Atelier (textes plus bas).
7. **Composants de base** : bouton principal, secondaire et désactivé ; lien ; ligne ; groupe ; champ numérique ; contrôle segmenté ; bouton de mode ; état vide ; mention d'état (icône + mot, avec et sans fond plein, tous les états de §4).
8. **Écran de démonstration**, visible seulement en développement, ouvert depuis le bas de « Plus » : les composants du point 7, un compteur en taille `compteur` et un bouton « +1 cycle » de 112. Rien n'y est enregistré. Il sert à l'essai au soleil et sera retiré au 026.
9. **Icône de l'appli** et écran de démarrage, d'après `docs/design/logo-a-v2.svg`.

La page provisoire du 001 et la clé `accueil.provisoire` sont supprimées.

### Reporté au ticket qui s'en sert
Pour que le ticket reste de taille M :

| Composant de §3.5 | Ticket |
|---|---|
| Graduation poussée/poids, rappel d'alerte | 016 |
| Alerte dépliable (critère 14 de §6) | 017 |
| Bloc « Gonflée » | 024 |
| « Scanner », vrai « +1 cycle », confirmation avec « Annuler », vibration | 026 |

La « carte estimation » du découpage est remplacée par le groupe (identité v2).

## Règles

### Choix du thème [P]
- Premier lancement, ou choix enregistré illisible : **nuit**, même si le téléphone est en clair. L'appli ne suit jamais le réglage du téléphone.
- Un appui sur le bouton change tout l'écran aussitôt, sans confirmation, sans changer d'onglet et sans perdre une saisie. Le bouton et le réglage de « Plus » montrent toujours le même choix.
- Le choix est gardé après la fermeture de l'appli.
- **Il appartient au téléphone, pas aux données de l'atelier** : il n'est pas dans la sauvegarde, et un import ne le change pas. Sinon l'écran pourrait basculer tout seul. Conséquence : ne pas l'écrire dans la table `reglage`, exportée en entier. Piste à confirmer par le développeur : le stockage clé-valeur fourni par `expo-sqlite`, lisible dès l'ouverture.
- Si l'enregistrement du choix échoue, le thème change quand même jusqu'à la fermeture, sans message.
- **Au démarrage** : l'écran de lancement du téléphone est toujours sombre (`#121417` et le logo), car il ne peut pas connaître le choix. Le premier écran dessiné par l'appli est directement dans le bon thème.

### Fonctions pas encore visibles (ADR 0010)
- En développement, les quatre onglets sont là.
- Dans une version diffusée, un onglet dont la fonction n'est pas visible (`estVisible`) n'apparaît pas. L'appli s'ouvre sur le premier onglet visible, à défaut sur « Plus ».

### Icône
- iPhone : carré plein et opaque, sans coins arrondis ni transparence (le système les ajoute).
- Android : fond `#121417`, dessin seul au premier plan, et une version à une couleur. Tout le dessin tient dans le cercle central de 66/108 : à 72 %, le disque cyan en sort un peu, le réduire à 68 % environ.
- Les images du gabarit Expo, dont `assets/expo.icon`, sont remplacées ou supprimées, et `app.json` est mis à jour.

## Textes exacts

Clés de `fr.json`. « Existe » : texte déjà validé dans `identite.md` §8, à recopier sans changement.

| Clé | Où | Texte | |
|---|---|---|---|
| `onglets.batteries` | onglet | Batteries | nouveau |
| `onglets.builds` | onglet | Builds | nouveau |
| `onglets.atelier` | onglet | Atelier | nouveau |
| `onglets.plus` | onglet | Plus | nouveau |
| `bat.liste.titre` | titre | Batteries | existe |
| `bat.liste.vide` | état vide | Ajoute ta première batterie pour compter ses cycles (un vol, puis une recharge) et suivre son état. Tu pourras ensuite imprimer un QR code à coller dessus, puis le scanner au retour du vol. | existe |
| `cal.liste.titre` | titre | Builds | nouveau |
| `cal.liste.vide` | état vide | Compose ton premier build, pièce par pièce, pour estimer son poids, son rapport poussée/poids et son temps de vol. | nouveau |
| `atelier.liste.titre` | titre | Atelier | nouveau |
| `atelier.liste.vide` | état vide | Quand un build est prêt, valide-le en quad : tu retrouveras ici sa fiche, avec ses pièces et son historique. | nouveau |
| `commun.pas_encore_disponible` | sous les trois états vides | Cette partie n'est pas encore disponible. | retiré (057) |
| `plus.titre` | titre | Plus | nouveau |
| `plus.demo` | ligne, en développement seulement | Écran de démonstration | nouveau |
| `reglages.titre` | section | Réglages | nouveau |
| `reglages.apparence.titre` | libellé | Apparence | existe |
| `reglages.apparence.nuit` | choix | Nuit (sombre) | existe |
| `reglages.apparence.terrain` | choix | Terrain (clair, pour le plein soleil) | existe |
| `apparence.terrain` | bouton, en nuit | Terrain | existe |
| `apparence.nuit` | bouton, en terrain | Nuit | existe |
| `apparence.terrain.a11y` | lecteur d'écran | Passer en mode terrain, clair, pour le plein soleil | existe |
| `apparence.nuit.a11y` | lecteur d'écran | Passer en mode nuit, sombre | existe |
| `bat.fiche.bouton_cycle` | démonstration | +1 cycle | existe |

- **Pas de bouton « Ajouter »** dans les états vides : il n'aurait aucun effet. Chaque ticket d'écran (015, 020, 024) ajoute le sien et retire `commun.pas_encore_disponible` de son onglet. Le dernier supprime la clé.
- Les deux choix d'apparence sont deux lignes de 56, l'une sous l'autre : leurs textes ne tiennent pas dans un contrôle segmenté. Le choix actif porte une coche, pas seulement une couleur.
- Ailleurs dans la démonstration, réutiliser des clés existantes ; pas de texte en dur.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Les quatre onglets s'affichent dans l'ordre, avec icône et mot ; l'appli s'ouvre sur Batteries.
- [x] Version diffusée simulée, aucune fonction visible : seul « Plus » s'affiche et l'appli s'ouvre dessus. Avec `batteries` seule visible : Batteries et Plus.
- [x] Sans choix enregistré : nuit, avec un téléphone en clair comme en sombre. Choix enregistré inconnu (« bleu ») : nuit.
- [x] Appui sur « Terrain » : les couleurs changent, le bouton devient « Nuit », le réglage de « Plus » suit. Même chose dans l'autre sens, depuis « Plus ».
- [x] Une valeur en cours de saisie dans un champ reste là après un changement de thème.
- [x] Appli relancée : le choix est repris, et **aucun rendu** ne se fait dans l'autre thème.
- [x] Le choix n'est pas dans le fichier de sauvegarde ; un import ne le change pas.
- [x] **Contrastes** : un test calcule, d'après les jetons eux-mêmes et la formule WCAG 2.x, toutes les paires de §3.2 dans les deux thèmes. Il échoue sous ces seuils :

| Paires | Minimum |
|---|---|
| `texte` sur `fond`, `surface`, `surface2` ; `fond` sur `texte` ; `surPlein` sur `rouge` et `gris` | 7:1 |
| `texte` sur `trait` (bouton secondaire appuyé) | 7:1 |
| `texte2` sur `fond`, `surface`, `surface2` | 4,5:1 |
| `surAccent` sur `accent` et `accentAppui` ; `accent`, `rouge`, `orange`, `vert`, `gris` sur `fond` et `surface` | 4,5:1 |
| `bordure` sur `fond` et `surface` | 3:1 |

- [x] Si une valeur calculée diffère du tableau de §3.2 à un dixième près, le tableau est corrigé et « à recontrôler avec un outil » est retiré.
- [x] Aucun code couleur hors de `src/ui/theme` dans `app` et `src/ui` (test ou règle de lint). Exception : `app.json`.
- [x] Boutons, champs et lignes ≥ 56 de haut, bouton de mode et segments ≥ 48, « +1 cycle » ≥ 112.
- [x] Chaque état de §4 a son icône **et** son mot ; l'icône seule est ignorée par le lecteur d'écran.
- [x] Bouton désactivé : la raison est écrite dessous, et le lecteur d'écran annonce qu'il est désactivé.
- [x] Champ numérique : la virgule et le point sont acceptés comme séparateur décimal ; une erreur s'affiche avec icône et message.
- [x] Les textes sont mot pour mot ceux du tableau ; aucun texte en dur, aucune mise en capitales par style.
- [x] `npm run verifier` et l'export Android + iOS passent. `@expo-google-fonts/figtree`, `expo-font` et `@expo/vector-icons` installés par `npx expo install`, compatibles Expo Go.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR (Expo Go)
- [ ] Les deux thèmes sur les quatre onglets et la démonstration ; captures jointes pour validation par le porteur.
- [ ] Barre d'état et barre de navigation du téléphone lisibles dans les deux thèmes, y compris quand le téléphone est réglé à l'inverse.
- [ ] Fermer puis rouvrir en mode terrain : pas d'éclair sombre après l'écran de lancement.
- [ ] Mode avion, appli déjà chargée : police et icônes correctes.
- [ ] Police du téléphone au maximum : rien de coupé ni superposé, onglets compris.
- [ ] Compteur de démonstration de 41 à 42 : rien ne bouge autour (chiffres à largeur fixe). « 1 250 g » et « 7,4:1 » s'affichent sans carré ni signe étrange.
- [ ] Animations réduites sur le téléphone : aucune animation.
- [ ] TalkBack : onglets, bouton de mode et choix d'apparence annoncés clairement, avec leur état.
- [ ] Captures passées en niveaux de gris : chaque état se reconnaît encore.
- [ ] **Au soleil, en mode terrain, avec des gants fins** : le porteur lit le compteur et appuie sur « +1 cycle » du premier coup. À refaire sur la vraie fiche au 026. S'il n'y a pas de soleil, écrire « Non vérifié au soleil » ici ; cela ne bloque pas la fusion.

## Limites connues
- **Icône et écran de lancement ne se voient pas dans Expo Go**, qui montre les siens. Ici, on contrôle les images et `app.json` ; l'essai réel attend la première version installable. À écrire « Non vérifié sur appareil ».
- iPhone : pas d'appareil de test. À écrire « Non vérifié sur iPhone ».
- Logo provisoire (DV5).

## Hors périmètre
Contenu des onglets, scanner, base de données, autres réglages (027, 032), écran « À propos » (033), traduction anglaise.

## Réalisation (2026-12-25)

### Ce qui est fait
- Les neuf points du périmètre. L'appli s'ouvre par `app/index.tsx`, qui mène au premier onglet visible ; les onglets sont dans `app/(onglets)`, la démonstration dans `app/demonstration.tsx` (absente d'une version diffusée, même par son adresse).
- **Piste de stockage confirmée** : `expo-sqlite/kv-store`, lu de façon synchrone avant le premier rendu (`src/ui/theme/stockage.ts`). C'est un fichier à part de la base de l'atelier, donc hors sauvegarde.
- **Pas d'éclair** : l'écran de lancement reste jusqu'au chargement des polices, puis le premier rendu est déjà dans le bon thème. Le fond de la fenêtre suit aussi le thème.
- **Aucune animation** dans l'appli : le réglage « animations réduites » est respecté d'office.
- Barre d'onglets écrite pour le projet : celle du routeur a une hauteur fixe, qui couperait les mots en police agrandie. Un mot trop large pour son onglet est réduit pour tenir.
- Contrastes : les valeurs de §3.2 étaient justes au dixième. Lignes `texte` sur `trait` et `gris` ajoutées ; un test compare maintenant le tableau et le thème.
- Base de données non ouverte ici : elle est hors périmètre.

### Bibliothèques (toutes par `npx expo install`, incluses dans Expo Go)
| Paquet | Pourquoi |
|---|---|
| `@expo-google-fonts/figtree`, `expo-font`, `@expo/vector-icons` | prévus par la fiche ; seuls 2 fichiers Figtree et 1 jeu d'icônes sont embarqués (vérifié à l'export) |
| `expo-asset` | **en plus** : demandé par `expo-font`, npm le rangeait là où `expo-font` ne le trouvait pas dans les tests |
| `expo-navigation-bar` | **en plus** : icônes de la barre de navigation Android lisibles quand le téléphone est réglé à l'inverse de l'appli |

### Textes ajoutés hors du tableau
Repris mot pour mot de `identite.md` §8, car la démonstration en a besoin : `commun.fermer`, `cal.niveau.*` (4), `bat.liste.chargee_depuis`, `bat.fiche.tension_repos` avec `.unite` et `.erreur`. `accueil.titre`, qui ne servait plus, est supprimée avec `accueil.provisoire`.

### Fichiers
- `src/ui/theme/` (jetons, polices, stockage, thème), `src/ui/composants/`, `src/ui/BarreOnglets.tsx`, `src/ui/onglets.ts`, `src/ui/nombres.ts`.
- `app/`, `app.json`, `assets/images/` (4 images ; celles du gabarit et `assets/expo.icon` sont supprimées), `src/i18n/fr.json`.
- Tests : voir `docs/tests.md`, « Coquille de l'appli ». `tests/outillage/textes-batteries.test.ts` admet maintenant une liste fermée de textes d'écran en plus du tableau des besoins.

### Résultats
- Types, lint, tests (60 suites, 2 072 réussis, 6 sautés, aucun échec) et expo-doctor (20/20) verts, export Android + iOS réussi.
- 8 contre-épreuves (code cassé volontairement), toutes détectées.
- Icône Android mesurée sur l'image : le dessin tient dans un rayon de 32,8 sur les 33 garantis.
- **Le rendu n'a pas été vu** : pas de `react-native-web` dans le projet, et aucun essai sur téléphone.

### À regarder sur le S25 (Expo Go)
1. Batteries, Builds, Atelier, Plus et la démonstration (en bas de « Plus »), en nuit puis en terrain : captures à valider.
2. Bouton « Terrain » / « Nuit » : tout change d'un coup ; le choix de « Plus » suit.
3. Démonstration : taper « 3,7 », changer de thème **clavier ouvert** : la saisie reste, un seul appui suffit. Taper « 14,8 » : erreur rouge avec son message ; le champ n'est pas caché par le clavier.
4. Barre d'état et barre de navigation lisibles dans les deux thèmes, téléphone en clair puis en sombre ; avec les trois boutons Android si possible.
5. Fermer et rouvrir en terrain : pas d'éclair sombre après l'écran de lancement.
6. Police du téléphone au maximum : mots des onglets, titre à côté du bouton, compteur, lignes de la démonstration.
7. « +1 cycle » de 41 à 42 : rien ne bouge. « 1 250 g » et « 7,4:1 » sans signe étrange.
8. Mode avion, appli déjà chargée : police et icônes correctes.
9. TalkBack : onglets, bouton de mode, choix d'apparence (coché ou non), bouton désactivé ; aucune icône lue.
10. Captures en niveaux de gris : chaque état se reconnaît.
11. Au soleil, en terrain, avec des gants fins : lire le compteur, appuyer sur « +1 cycle » du premier coup.

### Points d'attention pour la revue
- `expo-navigation-bar` : dans Expo Go, le voile que le système pose derrière les trois boutons ne se règle pas ; `app.json` le retire pour la version installable, à voir à ce moment-là.
- Icônes d'onglets Builds (`tune-variant`), Atelier (dessin de la planche) et Plus (`dots-horizontal`) choisies d'après les dessins de la planche.
- La démonstration a son bouton de mode, pour l'essai au soleil, et trois boutons forts : elle montre les composants et ne suit pas la règle « un seul bouton principal ».
- Une adresse inconnue ouvre la page d'erreur du routeur, en anglais. Aucun lien de l'appli n'y mène ; à traiter avec les liens externes, s'il y en a un jour.

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucun bloquant. Mineur 1 à corriger de préférence avant de montrer les captures au porteur. **Non vérifié sur appareil**, non vérifié sur iPhone.

### Résultats
- Types, lint, expo-doctor (20/20), export Android + iOS : verts. Tests : 60 suites, 2 072 réussis, 6 sautés, aucun échec. Suite complète lancée avant la correction du test de panne ; tests d'interface, de textes et d'outillage rejoués après (235 réussis).
- Les 16 critères « vérifiés par des tests » sont remplis. Ceux du S25 restent tous à faire.
- **Rendu vu dans un navigateur** (copie jetable avec `react-native-web`, Edge, 412 et 320 de large, hors dépôt) : quatre onglets et démonstration dans les deux thèmes. Dans cette copie, le stockage est remplacé par celui du navigateur et la police agrandie est simulée : cela ne remplace pas le téléphone.

### Points contrôlés
- **Thème** : lu de façon synchrone avant le premier rendu ; absent, inconnu (« bleu ») ou en panne : nuit. Gardé après relance, constaté aussi dans le navigateur. Saisie « 14,8 » gardée après un changement de thème.
- **Démonstration inaccessible en version livrée** : dans le code livré, la garde vaut `false`, et la ligne « Écran de démonstration » disparaît de « Plus ». Le code de l'écran reste dans le paquet, sans accès possible ; il part au 026. *Corrigé à la contre-vérification : l'adresse `/demonstration` ne mène pas à « Plus » sur le téléphone, voir la remarque 6.*
- **Zones tactiles mesurées** (412 et 320) : onglets 68, bouton de mode 48, lignes et boutons 56, segments 48, « +1 cycle » 112, « Fermer » 55 × 48. Aucun texte coupé à 320 en police normale ni × 1,3.
- **Icône** : 1024, sans transparence ; dessin conforme au logo. Premier plan Android et version à une couleur : fichiers présents, mesure du cercle non refaite.

### Écarts déclarés
| Écart | Avis |
|---|---|
| `expo-asset` | justifié : utilisé par `expo-font` ; version prévue par le SDK 58 |
| `expo-navigation-bar` | justifié : seul moyen de garder les icônes du bas lisibles quand le téléphone est réglé à l'inverse ; version prévue par le SDK 58. Effet réel dans Expo Go à constater sur le S25 |
| Textes ajoutés pour la démonstration | justifiés : repris mot pour mot de `identite.md` §8, comparés par un test |
| Liste fermée de 8 textes dans `textes-batteries.test.ts` | justifiée : clés exactes, les 26 textes de sécurité restent comparés (contre-épreuve faite). 7 des 8 sont comparés ailleurs mot pour mot, la 8e (`chargee_depuis`, deux formes) aussi |

### Mineur (non bloquant)
1. **Titre 7 plus haut sur Builds, Atelier et Plus que sur Batteries** (12 contre 19 du haut) : il saute quand on change d'onglet. Dans `Ecran.tsx`, la barre a `flexWrap: 'wrap'`, donc `alignItems` ne centre que dans la ligne, pas dans la hauteur minimale. Le moteur de mise en page de React Native a la même règle : le défaut est attendu sur le téléphone. Correction : `alignContent: 'center'` dans le style `barre`.
2. **Champ numérique, petit écran et police × 2** : l'unité « V par élément » prend la place, il reste 25 de large pour la saisie et « 3,75 » est coupé (47 nécessaires). Correct à 412 × 2 et à 320 × 1,3. Faire passer l'unité sous le champ en police agrandie, au plus tard avec le premier vrai champ.
3. « Fermer » est un lien cyan ; la planche montre une croix et le mot en `texte`. À reprendre au premier écran qui s'en sert (026).
4. Lune avec étoiles et quad à corps plein, au lieu des dessins plus simples de la planche : noms prévus par `identite.md` §4 pour la lune, au porteur de dire si cela le gêne.
5. À 320 et police × 2, « démonstration » est coupé en fin de mot dans « Plus » : ligne de développement seulement.

### Contre-épreuves
Treize défauts introduits puis annulés : démonstration ouverte, terrain par défaut, premier rendu en nuit puis lecture, contraste, hauteurs 56 et 112, icône lue, couleur en dur, texte de l'écran, texte de sécurité, onglets cachés, panne de lecture, panne d'écriture. Douze détectés d'emblée.
- **Panne de lecture non détectée** : le test simulait une seule panne, et React refait le rendu, qui réussissait. Test corrigé dans cette passe (panne à chaque lecture) ; il échoue maintenant si la protection est retirée.

### Non vérifié
- Toute la liste « À regarder sur le S25 » : barres du téléphone, éclair au démarrage, police au maximum (réduction du mot des onglets, absente du navigateur), clavier, TalkBack, mode avion, niveaux de gris, soleil et gants.
- Icône et écran de lancement sur une version installée ; iPhone.

## Corrections après la revue (2026-12-25)
- **Mineur 1** : titre à la même hauteur sur les quatre onglets (`alignContent: 'center'`), avec un test du style ; la position elle-même n'est pas mesurable sous Jest.
- **Mineur 2** : à partir d'une police × 1,3, l'unité passe sous le champ, qui garde toute la largeur. Testé à 320 de large, × 1, × 1,3 et × 2.
- **Mineur 3** : « Fermer » a sa croix et son mot en `texte` (`BoutonFermer`). Le composant lien reste montré dans la démonstration, avec `cal.lien.origine` (texte de `identite.md` §8).
- **Mineur 4** : lune sans étoiles (`moon-waning-crescent`, déjà dans le jeu installé). Atelier et batterie gonflée reprennent les tracés de la planche (`src/ui/composants/dessins.tsx`) : aucun équivalent dans le jeu.
- Bibliothèque ajoutée par `npx expo install` : `react-native-svg`, incluse dans Expo Go, pour ces deux dessins.
- Mineur 5 laissé tel quel : ligne de développement seulement.
- Types, lint, expo-doctor (20/20), export Android + iOS verts ; tests : 63 suites, 2 259 réussis, 6 sautés, aucun échec. **Rendu des corrections non vu**, ni dans un navigateur ni sur téléphone.

## Contre-vérification (2026-12-25)

**Verdict : vert.** Les mineurs 1 à 4 sont levés. Une remarque mineure nouvelle (6). **Non vérifié sur appareil**, non vérifié sur iPhone.

- Types, lint, expo-doctor (20/20) verts. Suite complète : 63 suites, aucun échec ; le test ajouté ici (`it.failing`) est rejoué avec elle.
- `react-native-svg` : 15.16.0, exactement la version prévue par le SDK 58 ; utilisée pour deux dessins fixes. Affichage dans Expo Go à constater sur le S25.
- **Rendu vu dans un navigateur**, même méthode que la première passe :
  - titre à 19 du haut sur les quatre onglets ;
  - unité sous le champ en police agrandie : « 3,75 » entier à 320 de large et police × 2 (248 disponibles) ;
  - croix et mot « Fermer » en `texte`, lune sans étoiles, icône Atelier et batterie gonflée conformes à la planche. La lune est un croissant droit, celui de la planche est incliné : sans conséquence ;
  - à 320 et police × 2, le bouton de mode passe sous « Fermer », rien n'est coupé.
- Contre-épreuves : `alignContent` retiré, unité laissée dans la boîte ; les deux sont détectées.

### Remarque 6, mineure (non bloquante)
Version diffusée ouverte par l'adresse de la démonstration (`atelierfpv://demonstration`) : **écran vide, sans onglet**, au lieu de « Plus ». Le défaut existait à la première passe, qui l'a manqué : l'export web découpait alors les routes, ce que le téléphone ne fait pas, et le test vérifiait seulement que la démonstration était absente. Aucun lien de l'appli n'y mène et l'écran part au 026. À corriger avant de cacher un autre écran de la même façon. Test reproducteur : `it.failing` dans `tests/ui/appli.test.tsx`.
