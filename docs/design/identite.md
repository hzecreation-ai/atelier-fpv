# Identité visuelle — Atelier FPV (ticket D1)

État : **proposition, en attente de validation du porteur**. Rien n'est codé avant cette validation (le ticket 012 « Coquille de l'appli » en dépend).

Planche à ouvrir dans un navigateur : `docs/design/identite.html` (un seul fichier, sans connexion).
Logos provisoires : `docs/design/logo-a-nuit-atelier.svg`, `docs/design/logo-b-plein-terrain.svg`.

---

## 1. Point de départ : les usages réels

| Moment | Conditions | Conséquence de design |
|---|---|---|
| Établi, le soir | Intérieur, lumière artificielle, téléphone posé à plat, mains sales ou occupées | Mode sombre confortable ; gros chiffres lisibles à 50 cm ; zones tactiles larges |
| Terrain | Plein soleil ou froid, gants fins, casque-lunettes sur le front, sans réseau, batteries enchaînées | Fort contraste (clair de préférence), bouton « +1 cycle » énorme, aucun chargement réseau, < 5 s du scan à la validation |
| Débutant (P2) | Chez lui, lit des guides en parallèle, a peur de se tromper | Mots simples, alertes expliquées, « d'où vient ce chiffre ? », ton rassurant |

Contenus omniprésents : **chiffres** (g, A, V, KV, mAh, « 7,4:1 », « 3 min 10 à 4 min 20 ») et **états** (4 niveaux de contrôle, 4 états de batterie). Les deux directions sont jugées d'abord sur ces deux points.

---

## 2. Les deux directions

### A — « Nuit d'atelier »
Sombre et technique, comme un plan coté ou un instrument de mesure : angles nets (rayon 4), petits titres en capitales espacées, chiffres en police à chasse fixe, accent cyan.
- Pour : confortable le soir, économise l'écran OLED, ambiance « matos » qui plaît au milieu.
- Contre : un fond sombre se lit moins bien en plein soleil (reflets) ; plus froid pour un débutant ; pas de mode clair prévu (il faudrait le dessiner).
- Polices : **Barlow** (texte) + **JetBrains Mono** (chiffres). Libres (licence SIL OFL).

### B — « Plein terrain » (recommandée)
Claire, très contrastée, formes arrondies (rayons 12 à 20), police conçue pour la lisibilité, accent **bleu encre** qui ne ressemble à aucune couleur d'alerte. **Mode sombre** fourni pour l'établi.
- Pour : lisible au soleil et avec des gants ; rassurant et sérieux ; mêmes formes et icônes en clair et en sombre.
- Contre : moins « nocturne » par défaut, compensé par le mode sombre automatique.
- Polices : **Atkinson Hyperlegible Next** (texte) + **Atkinson Hyperlegible Mono** (chiffres). Libres (SIL OFL), dessinées pour qu'on ne confonde jamais 0/O, 1/l/I, 5/S, 8/B.

### Recommandation
**B « Plein terrain »**, thème **comme le téléphone** par défaut, choix manuel « Clair / Sombre » dans « Plus ». Raison : l'action la plus pressée et la plus fréquente (« +1 cycle ») se fait dehors, au soleil ; c'est là que l'appli ne doit pas échouer. Le soir, le sombre arrive tout seul.

Identité originale : aucune couleur, aucun texte ni mise en page repris d'un produit cité dans `docs/besoins.md` §10.

---

## 3. Jetons de design — direction B (recommandée)

Noms de jetons prêts à reprendre dans `src/ui/theme` (ticket 012). Toutes les tailles sont en **dp** (points indépendants de l'écran, comme `StyleSheet` de React Native).

### 3.1 Couleurs

| Jeton | Clair | Sombre | Usage |
|---|---|---|---|
| `fond` | `#F7F6F2` | `#121417` | Fond des écrans |
| `surface` | `#FFFFFF` | `#1D2026` | Cartes, champs, barre d'onglets |
| `surface2` | `#ECEDEF` | `#262A31` | Contrôle segmenté, jauge vide, pastille d'onglet actif |
| `trait` | `#DADBD6` | `#2E333B` | Séparateurs décoratifs (jamais seul repère) |
| `texte` | `#14161A` | `#F2F3F5` | Texte principal |
| `texte2` | `#4A4F57` | `#A9AFB8` | Texte secondaire, libellés |
| `bordure` | `#7D828B` | `#6B717C` | Contour des champs et boutons secondaires |
| `accent` | `#1F3BB8` | `#9DB0FF` | Bouton principal, « +1 cycle », onglet actif, liens |
| `surAccent` | `#FFFFFF` | `#121417` | Texte posé sur `accent` |
| `rouge` / `rougeFond` | `#B3261E` / `#FBE9E7` | `#FF7A70` / `#3A1C1C` | Bloquant probable ; batterie gonflée |
| `orange` / `orangeFond` | `#9A4A00` / `#FFF1E0` | `#FFB547` / `#3A2A12` | À vérifier ; batterie à surveiller ; « insuffisant » |
| `gris` / `grisFond` | `#4A4F57` / `#ECEDEF` | `#A9AFB8` / `#2A2E35` | Non vérifié, donnée manquante ; batterie retirée |
| `vert` / `vertFond` | `#1E6B34` / `#E6F4EA` | `#5FD68A` / `#15301F` | OK ; batterie bonne |
| `pleinRouge` / `surPleinRouge` | `#B3261E` / `#FFFFFF` | `#FF7A70` / `#121417` | Badge plein « Gonflée : ne plus utiliser » |
| `pleinGris` / `surPleinGris` | `#4A4F57` / `#FFFFFF` | `#A9AFB8` / `#121417` | Badge plein « Retirée » |

### 3.2 Contrastes vérifiés (formule WCAG 2.x, calculés à la main sur les codes ci-dessus)

| Paire | Clair | Sombre | Niveau |
|---|---|---|---|
| `texte` sur `fond` | 16,7:1 | 16,6:1 | AAA |
| `texte` sur `surface` | 18,1:1 | 14,7:1 | AAA |
| `texte2` sur `fond` / `surface` | 7,6:1 / 8,2:1 | 8,4:1 / 7,4:1 | AAA |
| `surAccent` sur `accent` | 8,8:1 | 8,9:1 | AAA |
| `accent` (lien) sur `fond` | 8,2:1 | 8,9:1 | AAA |
| `rouge` sur `surface` / sur `rougeFond` | 6,5:1 / 5,6:1 | 6,4:1 / 6,1:1 | AA |
| `orange` sur `surface` / sur `orangeFond` | 6,3:1 / 5,6:1 | 9,3:1 / 7,9:1 | AA / AAA |
| `gris` sur `grisFond` | 7,0:1 | 6,2:1 | AAA / AA |
| `vert` sur `surface` / sur `vertFond` | 6,5:1 / 5,8:1 | 8,9:1 / 7,8:1 | AA / AAA |
| `texte` sur un fond d'alerte (`rougeFond`, etc.) | ≥ 15:1 | ≥ 12:1 | AAA |
| `surPleinRouge` sur `pleinRouge` | 6,5:1 | 7,3:1 | AA / AAA |
| `surPleinGris` sur `pleinGris` | 8,2:1 | 8,4:1 | AAA |
| `bordure` sur `fond` / `surface` (élément non textuel, 3:1 exigé) | 3,6:1 / 3,9:1 | 3,8:1 / 3,3:1 | AA |

Règle : le **texte courant** est toujours en `texte` ou `texte2` (AAA). Les couleurs d'état servent au **titre court** de l'alerte, à l'icône et à la barre latérale ; le corps du message reste en `texte`. À revérifier par la QA avec un outil de contraste au ticket 012 (les valeurs ci-dessus sont arrondies au dixième).

### 3.3 Typographie

| Jeton | Taille / interligne | Graisse | Police |
|---|---|---|---|
| `chiffreCompteur` | 72 / 76 | Bold | Mono (cycles sur la fiche batterie) |
| `chiffreHeros` | 44 / 48 | Bold | Mono (poussée/poids) |
| `idBatterie` | 40 / 44 | Bold | Mono (« B-07 ») |
| `boutonCycle` | 36 / 40 | Bold | Mono (« +1 cycle ») |
| `chiffre` | 24 / 30 | Bold | Mono (poids, prix, temps de vol) |
| `titreEcran` | 24 / 30 | Bold | Next |
| `titreSection` | 19 / 24 | Bold | Next |
| `corps` | 17 / 24 | Regular | Next |
| `bouton` | 17 / 22 | Bold | Next |
| `libelle` | 14 / 18 | Bold | Next, couleur `texte2` |
| `petit` | 14 / 20 | Regular | Next — **taille minimale** |
| `onglet` | 13 / 16 | Regular (actif : Bold) | Next — seule exception sous 14 |

- Chargement : `expo-font` + paquets `@expo-google-fonts/atkinson-hyperlegible-next` et `@expo-google-fonts/atkinson-hyperlegible-mono` (fichiers de police embarqués : compatible Expo Go et hors ligne). **À vérifier au ticket 012** que ces deux paquets existent dans la version d'Expo ; repli : `@expo-google-fonts/atkinson-hyperlegible` (version 1) pour le texte et police du téléphone avec `fontVariant: ['tabular-nums']` pour les chiffres.
- Tous les nombres : chiffres à **largeur fixe** (ils ne « sautent » pas quand la valeur change), virgule décimale française, espace fine pour les milliers (« 1 250 g »), formatés par `Intl` (architecture §11).
- Police agrandie par le téléphone : respectée partout (`allowFontScaling` actif). Seuls `chiffreCompteur`, `chiffreHeros`, `idBatterie` et `boutonCycle` sont plafonnés à `maxFontSizeMultiplier: 1.3` (déjà très gros).

### 3.4 Espacements, rayons, tailles

| Jeton | Valeur |
|---|---|
| Espacements `esp1` à `esp8` | 4, 8, 12, 16, 20, 24, 32, 48 |
| Marge latérale des écrans | 16 |
| Écart entre cartes | 12 |
| Rayon `petit` (pastilles carrées, segments) | 9 |
| Rayon `bouton` / `champ` | 12 |
| Rayon `carte` / `alerte` | 14 |
| Rayon `boutonCycle` | 20 |
| Rayon `pastille` (chips, badges) | 999 |
| Zone tactile minimale | **48 × 48** |
| Hauteur bouton / champ standard | **56** |
| Hauteur bouton « +1 cycle » | **104**, pleine largeur |
| Hauteur barre d'onglets | 64 (+ zone système) |
| Barre latérale d'alerte | 6 de large, couleur d'état |
| Icônes | 20 dans le texte, 24 dans les onglets et boutons |
| Ombres | **aucune** (invisibles au soleil) : on sépare par `surface` + `trait` |
| Animations | 150 ms au plus ; aucune si « Supprimer les animations » est actif sur le téléphone |
| Retour tactile | vibration courte sur « +1 cycle », « -1 » et enregistrement |

### 3.5 Composants de base (ticket 012)

- **Bouton principal** : fond `accent`, texte `surAccent`, 56 de haut, rayon 12, `bouton`.
- **Bouton secondaire** : fond transparent, contour 2 `bordure`, texte `texte`.
- **Lien** : texte `accent` souligné, zone tactile 48.
- **Bouton « +1 cycle »** : fond `accent`, 104 de haut, rayon 20, police Mono 36. Placé **sous le compteur**, dans la moitié basse de l'écran (pouce).
- **Champ numérique** : 56 de haut, contour 2 `bordure`, valeur en Mono, unité en `texte2` à droite, clavier numérique avec virgule.
- **Carte « estimation »** : `surface`, `libelle` en haut, `chiffre` ou `chiffreHeros`, ligne `petit` en `texte2` qui commence par « Estimation · » et dit d'où vient le chiffre.
- **Badge d'alerte (chip)** : pastille `xFond` + icône + mot en couleur d'état, 34 de haut (tapé : zone tactile étendue à 48, fait défiler jusqu'à l'alerte).
- **Carte d'alerte** : fond `xFond`, barre latérale 6 `x`, ligne de tête (icône + niveau, en couleur), sujet en `texte` gras, message en `texte` 15.
- **Badge de batterie** : voir §4.
- **Confirmation (snackbar)** : fond `texte`, texte `fond`, action soulignée « Annuler » de 48 × 96 au moins, reste 6 s.
- **Jauge poussée/poids** : 5 segments égaux (insuffisant, juste, tranquille, freestyle, très nerveux), segment « insuffisant » en `orange`, segment actif en `accent`, repère vertical `texte` à la position de la valeur, étiquettes sous la jauge, étiquette active en gras. La valeur et le mot sont aussi écrits en clair (la jauge n'est qu'un appui visuel).

---

## 4. États : couleur + icône + mot, toujours

Icônes : bibliothèque `@expo/vector-icons` (incluse dans Expo Go), jeu **MaterialCommunityIcons**. Noms indicatifs, à confirmer par le développeur dans le répertoire des icônes ; la planche montre des dessins équivalents.

| État | Couleur | Icône (forme) | Nom indicatif | Mot affiché (clé) |
|---|---|---|---|---|
| Contrôle bloquant probable | rouge | octogone plein avec « ! » | `alert-octagon` | `cal.niveau.rouge` |
| Contrôle à vérifier | orange | triangle plein avec « ! » | `alert` | `cal.niveau.orange` |
| Contrôle non vérifié / donnée manquante | gris | cercle **pointillé** avec « ? » | `help-circle-outline` | `cal.niveau.non_verifie` |
| Contrôle OK | vert | cercle avec coche | `check-circle-outline` | `cal.niveau.ok` |
| Batterie bonne | vert (pastille claire) | batterie avec coche | `battery-check` | `bat.etat.bonne` |
| Batterie à surveiller | orange (pastille claire) | œil | `eye-outline` | `bat.etat.a_surveiller` |
| Batterie gonflée | **rouge plein** | batterie déformée avec « ! » (à défaut octogone) | `battery-alert-variant` ou `alert-octagon` | `bat.etat.gonflee.badge` |
| Batterie retirée | **gris plein** | cercle barré | `cancel` | `bat.etat.retiree.badge` |

Règles :
- Les états dangereux (gonflée) et définitifs (retirée) sont en **pastille pleine** ; les autres en pastille claire. On les distingue donc aussi en noir et blanc.
- Une donnée manquante n'est jamais en vert ni affichée « OK » : elle prend l'état gris « Non vérifié » ou « Donnée manquante » (règle produit).
- Lecteur d'écran : chaque badge est lu « État : Gonflée, ne plus utiliser » ; l'icône seule est décorative.

---

## 5. Écrans d'exemple (maquettes de la planche)

Ces deux maquettes servent à juger l'identité. Les maquettes complètes de chaque écran (avec tous les états) seront faites avant leur ticket ; voici déjà les points arrêtés pour ces deux écrans.

### 5.1 Résultats du calculateur de build
- **Problème** : le pilote doit savoir en un coup d'œil si le build tient la route, sans croire à des chiffres faux.
- **Proposition** : en haut, résumé des alertes (pastilles tapables) ; puis carte héros « Poussée / poids » avec jauge et mot ; poids et prix côte à côte ; temps de vol en fourchette avec le choix du style ; puis la liste « Compatibilité » triée rouge → orange → gris, les OK repliés en une ligne ; enfin « Valider en quad » et « D'où viennent ces chiffres ? ».
- **États** :
  - Build vide : les cartes affichent « Donnée manquante » en gris et le message `cal.vide` ; pas de jauge.
  - Données partielles : chaque chiffre manquant est remplacé par « Donnée manquante : … » ; jamais 0 ni « OK ».
  - Chargement : calcul instantané, pas d'indicateur de chargement.
  - Erreur d'enregistrement : confirmation `commun.erreur_enregistrement`, les saisies restent à l'écran.
  - Valeurs longues : nom du build sur 2 lignes puis « … » ; la fourchette de temps de vol passe à la ligne ; rapport ≥ 10:1 tient sur une ligne en 44.
  - Hors ligne : identique (tout est local).
- **Sombre** : mêmes positions ; les fonds d'alerte deviennent foncés, les titres d'alerte clairs.
- **Police agrandie (≥ 130 %)** : poids et prix passent l'un sous l'autre ; les pastilles du résumé passent à la ligne.
- **Petit écran (360 dp de large)** : même mise en page ; étiquettes de jauge sur 2 lignes possibles.

### 5.2 Batterie scannée, « +1 cycle »
- **Problème** : noter un cycle en moins de 5 s, dehors, avec des gants, sans erreur.
- **Proposition** : après le scan, la fiche s'ouvre en plein écran (sans onglets) : numéro de la batterie en très gros + état ; compteur de cycles ; **bouton « +1 cycle » de 104 dp pleine largeur** ; dessous « -1 » et « Marquer chargée » ; puis les champs facultatifs (quad utilisé, durée du vol, tension au repos).
- Après l'appui : le compteur passe à 43, vibration courte, confirmation « Cycle 43 noté — Annuler » pendant 6 s. Un deuxième appui dans la seconde qui suit est ignoré (anti double-appui) ; au-delà, il compte.
- **États** :
  - Batterie gonflée ou retirée : bannière rouge (ou grise) en tête, avec le badge et `bat.scan.gonflee.resume`, lien vers le texte complet `bat.etat.gonflee.alerte` ; le bouton devient secondaire et dit « +1 cycle quand même » (**à valider par le PO**, voir §8).
  - QR inconnu : message `bat.scan.inconnu` avec « Rescanner » et « Créer une batterie ».
  - Caméra refusée : message `bat.scan.camera_refusee` et bouton vers les réglages du téléphone.
  - Lumière faible : bouton lampe dans le viseur du scanner (écran séparé, maquette à venir).
  - Valeurs longues : nom de batterie long sur 2 lignes en 32 ; nom de quad long coupé par « … » dans le champ.
  - Hors ligne : identique.
- **Sombre** : mêmes positions ; bouton en bleu clair, texte foncé.
- **Police agrandie** : le bouton grandit en hauteur, « -1 » et « Marquer chargée » passent l'un sous l'autre.

---

## 6. Critères d'acceptation testables (thème, ticket 012)

1. Le thème suit le réglage clair/sombre du téléphone ; « Plus » permet de forcer Clair ou Sombre, et le choix survit à un redémarrage.
2. Toutes les couleurs viennent des jetons de §3.1 ; aucun code couleur en dur dans les écrans (vérifié en revue).
3. Chaque paire texte/fond utilisée respecte §3.2 (vérifiée avec un outil de contraste sur une capture claire et une sombre).
4. Toute zone tactile mesure au moins 48 × 48 dp ; les boutons standard 56 dp ; « +1 cycle » 104 dp de haut (vérifié par l'inspecteur d'éléments ou les tests d'écran).
5. Chaque état de §4 s'affiche avec son icône **et** son mot ; une capture en niveaux de gris permet encore de les distinguer.
6. Tous les nombres sont en police à chiffres de largeur fixe, au format français (`7,4:1`, `1 250 g`).
7. Avec la police du téléphone réglée au maximum, aucun texte n'est coupé sans « … » et aucun bouton ne chevauche un autre (essai sur le S25 Ultra).
8. Avec « Supprimer les animations » actif, aucune animation n'est jouée.
9. Les polices sont embarquées : l'appli s'affiche correctement en mode avion dès la première ouverture.
10. Essai au soleil sur le S25 Ultra (luminosité automatique) : le porteur lit le compteur et appuie sur « +1 cycle » avec des gants fins sans se tromper.

---

## 7. Ton et rédaction

- **Tutoiement**, phrases courtes, mots simples ; un terme technique du milieu (KV, ESC, 6S) est gardé tel quel, expliqué dans le glossaire.
- Sérieux et passionné, **pas « gamer criard »** : pas de points d'exclamation dans les alertes, pas de majuscules pour crier (sauf petits libellés de la direction A), pas d'emoji.
- Toujours dire **pourquoi** et **quoi faire** : « Risque de… Choisis… / Vérifie… ».
- Chiffres honnêtes : « Estimation · » devant tout résultat calculé, fourchettes plutôt que valeur unique, source du chiffre en une ligne.
- Sécurité batteries : textes exacts de `docs/besoins.md` §6.6, aucune promesse (« sûr », « sans risque », « garanti » interdits), renvoi au fabricant.
- Les boutons disent l'action : « Valider en quad », « Marquer chargée », « +1 cycle », jamais « OK » seul.

---

## 8. Nouveaux textes à faire relire par le `product-owner`

Clés et textes proposés (les textes déjà validés de `docs/besoins.md` §6.6, §7 bis et H3 sont repris tels quels et ne figurent pas ici).

| Clé | Où | Texte proposé |
|---|---|---|
| `reglages.apparence.titre` | Plus > Réglages | Apparence |
| `reglages.apparence.auto` | choix | Comme le téléphone |
| `reglages.apparence.clair` | choix | Clair |
| `reglages.apparence.sombre` | choix | Sombre |
| `cal.rapport.titre` | carte résultat | Poussée / poids |
| `cal.etiquette.insuffisant` | pastille / jauge | Insuffisant |
| `cal.etiquette.juste` | pastille / jauge | Juste |
| `cal.etiquette.tranquille` | pastille / jauge | Tranquille / cinéma |
| `cal.etiquette.freestyle` | pastille / jauge | Freestyle |
| `cal.etiquette.tres_nerveux` | pastille / jauge | Très nerveux (freestyle musclé / course) |
| `cal.resultat.estimation` | début de ligne source | Estimation · {source} |
| `cal.rapport.source_fiche` | source | poussée max ≈ 4 × {poussee} g, fiche du fabricant |
| `cal.poids.titre` | carte | Poids total |
| `cal.poids.detail` | carte | avec batterie · {g} g sans |
| `cal.prix.titre` | carte | Prix total |
| `cal.prix.incomplet` | carte | Prix incomplet : {n} pièce sans prix / {n} pièces sans prix |
| `cal.temps.titre` | carte | Temps de vol |
| `cal.temps.fourchette` | carte | {min} à {max} |
| `cal.temps.source` | carte | Estimation · batterie {s}S {mah} mAh |
| `cal.style.calme` / `.freestyle` / `.course` | choix | Calme / Freestyle / Course |
| `cal.alertes.titre` | section | Compatibilité |
| `cal.niveau.rouge` | tête d'alerte | Bloquant probable |
| `cal.niveau.orange` | tête d'alerte | À vérifier |
| `cal.niveau.non_verifie` | tête d'alerte | Non vérifié |
| `cal.niveau.ok` | état | OK |
| `cal.resume.rouge` | pastille | {n} bloquant probable / {n} bloquants probables |
| `cal.resume.orange` | pastille | {n} à vérifier |
| `cal.resume.non_verifie` | pastille | {n} non vérifié / {n} non vérifiés |
| `cal.resume.ok` | ligne repliée | {n} contrôle OK / {n} contrôles OK |
| `cal.resume.voir` | lien | Voir |
| `cal.sujet.esc` | sujet d'alerte | ESC et moteurs |
| `cal.sujet.kv` | sujet d'alerte | KV des moteurs ({kv} KV) |
| `cal.sujet.camera` | sujet d'alerte | Taille de caméra |
| `cal.camera.non_verifie` | message | Donnée manquante : taille de caméra acceptée par le châssis. Contrôle non vérifié. |
| `cal.alertes.pas_bloquant` | sous la liste | Une alerte n'empêche jamais d'enregistrer ton build. |
| `cal.vide` | build vide | Ajoute au moins un châssis, des moteurs, des hélices et une batterie pour voir les résultats. |
| `cal.bouton.valider_quad` | bouton | Valider en quad |
| `cal.lien.origine` | lien | D'où viennent ces chiffres ? |
| `commun.donnee_manquante` | partout | Donnée manquante |
| `commun.erreur_enregistrement` | confirmation | Enregistrement impossible. Tes saisies sont toujours là : réessaie. |
| `commun.annuler` | action | Annuler |
| `commun.fermer` | barre du haut | Fermer |
| `bat.scan.badge` | barre du haut | QR scanné |
| `bat.fiche.cycles` | compteur | Cycles |
| `bat.fiche.dernier_cycle` | sous le compteur | Dernier cycle : {date} |
| `bat.fiche.bouton_cycle` | gros bouton | +1 cycle |
| `bat.fiche.bouton_cycle.a11y` | lecteur d'écran | Ajouter un cycle. Batterie {nom}, {n} cycles. |
| `bat.fiche.moins_un` | bouton | -1 |
| `bat.fiche.moins_un.a11y` | lecteur d'écran | Retirer un cycle pour corriger une erreur |
| `bat.fiche.cycle_note` | confirmation | Cycle {n} noté |
| `bat.fiche.facultatif` | section | Facultatif |
| `bat.fiche.quad` | champ | Quad utilisé |
| `bat.fiche.duree` | champ | Durée du vol |
| `bat.fiche.tension_repos` | champ | Tension au repos |
| `bat.fiche.tension_repos.unite` | unité | V par élément |
| `bat.scan.gonflee.resume` | bannière fiche gonflée | Une batterie gonflée est abîmée et peut prendre feu. Ne la recharge plus et ne vole plus avec. |
| `bat.scan.gonflee.lien` | lien bannière | Que faire de cette batterie ? |
| `bat.fiche.cycle_quand_meme` | bouton (gonflée / retirée) | +1 cycle quand même |
| `bat.scan.inconnu` | QR inconnu | Ce QR code ne correspond à aucune batterie de ton atelier. |
| `bat.scan.rescanner` | bouton | Rescanner |
| `bat.scan.creer` | bouton | Créer une batterie |
| `bat.scan.camera_refusee` | caméra refusée | Pour scanner tes batteries, l'appli a besoin de la caméra. Tu peux l'autoriser dans les réglages du téléphone. |
| `bat.scan.ouvrir_reglages` | bouton | Ouvrir les réglages |

Questions pour le PO (métier) :
- Q-PO-1 : sur une batterie gonflée ou retirée, garde-t-on un « +1 cycle quand même » discret (proposé : oui, le vol a pu avoir lieu avant de constater le gonflement) ?
- Q-PO-2 : tension au repos saisie **par élément** (proposé, cohérent avec `bat.tension.basse`) ou tension totale du pack ?
- Q-PO-3 : préfixe des clés : `bat.` (fiche des besoins) ou `batteries.` (exemple de l'architecture §11) ? Proposé : `bat.` et `cal.`, comme la fiche des besoins.

---

## 9. Règles d'accessibilité retenues

- Contraste : **AA minimum partout, AAA pour le texte principal** ; 3:1 pour contours et icônes.
- Zones tactiles **≥ 48 dp**, 56 dp pour les actions du terrain, 104 dp pour « +1 cycle » ; au moins 8 dp entre deux zones tactiles.
- **Jamais la couleur seule** : icône de forme différente + mot.
- Police agrandie respectée (plafond 1,3 seulement pour les très gros chiffres).
- Lecteur d'écran (TalkBack / VoiceOver) : libellés explicites sur les boutons à icône et sur les chiffres (« Poussée sur poids : 7,4 pour 1, freestyle, estimation »).
- Animations courtes, désactivées si le téléphone le demande.
- Aucune information uniquement dans la jauge : la valeur et le mot sont écrits.

---

## 10. Décisions du porteur (datées)

| # | Sujet | Proposition par défaut | Décision | Date |
|---|---|---|---|---|
| DV1 | Direction visuelle | B « Plein terrain » | **A « Nuit d'atelier »** (choix du porteur, contre la recommandation B). À faire : décliner les jetons de la direction A (et une variante claire lisible au soleil pour le terrain) ; DV2 à DV6 à reproposer pour A. | 2026-12-18 |
| DV2 | Thème au démarrage | Comme le téléphone, + choix Clair / Sombre dans « Plus » | **Sombre (direction A) par défaut, avec un mode clair « terrain » en option**, activable par le pilote pour le plein soleil. | 2026-12-18 |
| DV3 | Couleur d'accent | Bleu encre `#1F3BB8` (sombre : `#9DB0FF`) | en attente | — |
| DV4 | Police | Atkinson Hyperlegible Next + Mono | en attente | — |
| DV5 | Logo provisoire | Quad vu de dessus (`logo-b-plein-terrain.svg`) | en attente | — |
| DV6 | Bouton « +1 cycle » | Pleine largeur, 104 dp, sous le compteur | en attente | — |

Si le porteur refuse les deux directions : lui demander ce qui lui plaît et ce qui lui déplaît dans chacune avant de proposer une nouvelle série.
