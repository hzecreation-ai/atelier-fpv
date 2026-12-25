# Identité visuelle — Atelier FPV (ticket D1)

Référence : **direction A « Nuit d'atelier »**, sombre par défaut, avec un mode clair **« terrain »** en option (décisions DV1 et DV2 du porteur, 2026-12-18).

État : direction et thème décidés ; **DV2 bis et DV3 à DV6 en attente du porteur** (§10). Le ticket 012 « Coquille de l'appli » démarre après cette validation.

- Planche de référence, à ouvrir dans un navigateur : `docs/design/identite-a.html` (un seul fichier, sans connexion).
- Logo provisoire : `docs/design/logo-a-nuit-atelier.svg`.
- Historique, à ne pas utiliser pour coder : `docs/design/identite.html` et `docs/design/logo-b-plein-terrain.svg` (voir §2.3).

---

## 1. Point de départ : les usages réels

| Moment | Conditions | Conséquence de design |
|---|---|---|
| Établi, le soir | Intérieur, lumière artificielle, téléphone posé à plat, mains sales ou occupées | Mode sombre par défaut ; gros chiffres lisibles à 50 cm ; zones tactiles larges |
| Terrain | Plein soleil ou froid, gants fins, casque-lunettes sur le front, sans réseau, batteries enchaînées | Mode clair « terrain » à un appui ; « +1 cycle » énorme ; aucun chargement réseau ; < 5 s du scan à la validation |
| Débutant (P2) | Chez lui, lit des guides en parallèle, a peur de se tromper | Mots simples, alertes expliquées, « d'où vient ce chiffre ? », ton rassurant |

Contenus omniprésents : **chiffres** (g, A, V, KV, mAh, « 7,4:1 », « 3 min 10 à 4 min 20 ») et **états** (4 niveaux de contrôle, 4 états de batterie).

---

## 2. La direction A « Nuit d'atelier »

### 2.1 Principes
Un plan coté, un instrument de mesure.
- **Angles nets** : rayon 4 partout, 2 pour les petites pastilles. Aucune forme en gélule.
- **Petits titres en capitales espacées**, comme les légendes d'un plan.
- **Chiffres en police à chasse fixe**, plus gros que tout le reste.
- **Un seul accent, le cyan** : il veut dire « tu peux appuyer » ou « c'est ta sélection », jamais un état.
- **Traits plutôt qu'ombres** pour séparer.

Identité originale : aucune couleur, aucun texte ni mise en page repris d'un produit cité dans `docs/besoins.md` §10.

### 2.2 Le mode clair « terrain »
Même dessin tiré sur papier blanc : mêmes formes, polices, icônes et positions, même teinte d'accent, foncée pour rester lisible. Trois écarts, tous dus au soleil :
1. Texte presque noir sur blanc, et texte secondaire plus foncé, pour garder de la marge malgré les reflets.
2. Bordures plus foncées (au moins 5:1, contre 3:1 en sombre).
3. Alertes et pastilles d'état cernées d'un **contour de 2** dans la couleur d'état : au soleil, les fonds pâles disparaissent.

### 2.3 Historique
Une direction B « Plein terrain » a été présentée le 2026-12-18 et **non retenue**. Ses couleurs, polices et formes ne sont pas une référence ; elles ne subsistent que dans la planche comparative `identite.html`.

### 2.4 Basculer en mode terrain (DV2 bis, proposition)
- **Accès rapide** : bouton icône + mot dans la barre du haut, là où on se trouve dehors : onglet Batteries, scanner, fiche batterie. En sombre : soleil + « Terrain ». En clair : lune + « Nuit ». Zone tactile de 48 de haut au moins, un seul appui, sans confirmation.
- **Réglage** : Plus > Réglages > Apparence, avec les deux mêmes choix, pour le retrouver à froid.
- Le changement est immédiat, ne ferme pas l'écran et ne perd aucune saisie.
- Le choix est **gardé** jusqu'au prochain appui, même après fermeture de l'appli.
- L'appli **ne suit pas** le réglage clair/sombre du téléphone et ne bascule jamais seule : c'est le pilote qui décide (DV2).
- Pourquoi pas seulement un réglage : dehors, écran peu lisible et gants aux mains, trois niveaux de menu sont de trop.

---

## 3. Jetons de design

Noms prêts à reprendre dans `src/ui/theme` (ticket 012). Tailles en **dp**.

### 3.1 Couleurs

| Jeton | Sombre (défaut) | Clair « terrain » | Usage |
|---|---|---|---|
| `fond` | `#121417` | `#F2F5F7` | Fond des écrans |
| `surface` | `#1D2026` | `#FFFFFF` | Cartes, champs, barre d'onglets |
| `surface2` | `#262A31` | `#DFE5EA` | Contrôle segmenté, jauge vide, bouton désactivé |
| `trait` | `#2E333B` | `#C3CBD3` | Séparateurs décoratifs, jamais seul repère |
| `texte` | `#F2F3F5` | `#0B0E12` | Texte principal |
| `texte2` | `#A9AFB8` | `#3A424C` | Texte secondaire, libellés |
| `bordure` | `#6B717C` | `#5C6672` | Contour des champs et boutons secondaires |
| `accent` | `#4CC3FF` | `#00558A` | Bouton principal, « +1 cycle », onglet actif, sélection, liens |
| `accentAppui` | `#8AD8FF` | `#003F68` | Bouton principal pendant l'appui |
| `surAccent` | `#121417` | `#FFFFFF` | Texte posé sur `accent` et `accentAppui` |
| `rouge` | `#FF7A70` | `#A81C14` | Bloquant probable |
| `rougeFond` | `#3A1C1C` | `#FDE7E4` | Fond d'alerte rouge |
| `orange` | `#FFB547` | `#8A4200` | À vérifier ; batterie à surveiller ; « insuffisant » |
| `orangeFond` | `#3A2A12` | `#FFEDD6` | Fond d'alerte orange |
| `gris` | `#A9AFB8` | `#3A424C` | Non vérifié, donnée manquante |
| `grisFond` | `#2A2E35` | `#E3E7EB` | Fond d'alerte grise |
| `vert` | `#5FD68A` | `#14602B` | OK ; batterie bonne |
| `vertFond` | `#15301F` | `#DFF3E5` | Fond d'état vert |
| `pleinRouge` / `surPleinRouge` | `#FF7A70` / `#121417` | `#A81C14` / `#FFFFFF` | Badge « Gonflée : ne plus utiliser » |
| `pleinGris` / `surPleinGris` | `#A9AFB8` / `#121417` | `#3A424C` / `#FFFFFF` | Badge « Retirée » |
| `contourEtat` (épaisseur) | 0 | 2 | Contour des alertes et pastilles, dans la couleur d'état |

### 3.2 Contrastes (formule WCAG 2.x)

Calculés à la main sur les codes ci-dessus, arrondis au dixième. **À recontrôler avec un outil** au ticket 012.

| Paire | Sombre | Clair | Niveau |
|---|---|---|---|
| `texte` sur `fond` | 16,6:1 | 17,7:1 | AAA |
| `texte` sur `surface` | 14,7:1 | 19,3:1 | AAA |
| `texte` sur `surface2` | 13,0:1 | 15,2:1 | AAA |
| `texte` sur un fond d'alerte (le plus faible des quatre) | 12,3:1 | 15,6:1 | AAA |
| `texte2` sur `fond` | 8,4:1 | 9,3:1 | AAA |
| `texte2` sur `surface` | 7,4:1 | 10,2:1 | AAA |
| `texte2` sur `surface2` | 6,5:1 | 8,0:1 | AA / AAA |
| `surAccent` sur `accent` | 9,3:1 | 7,9:1 | AAA |
| `surAccent` sur `accentAppui` | 11,7:1 | 11,0:1 | AAA |
| `accent` (lien) sur `fond` | 9,3:1 | 7,2:1 | AAA |
| `accent` (lien) sur `surface` | 8,2:1 | 7,9:1 | AAA |
| `rouge` sur `surface` | 6,4:1 | 7,4:1 | AA / AAA |
| `rouge` sur `rougeFond` | 6,1:1 | 6,2:1 | AA |
| `orange` sur `surface` | 9,3:1 | 7,3:1 | AAA |
| `orange` sur `orangeFond` | 7,9:1 | 6,4:1 | AAA / AA |
| `gris` sur `grisFond` | 6,2:1 | 8,2:1 | AA / AAA |
| `vert` sur `surface` | 8,9:1 | 7,7:1 | AAA |
| `vert` sur `vertFond` | 7,8:1 | 6,6:1 | AAA / AA |
| `surPleinRouge` sur `pleinRouge` | 7,3:1 | 7,4:1 | AAA |
| `surPleinGris` sur `pleinGris` | 8,4:1 | 10,2:1 | AAA |
| `bordure` sur `fond` (3:1 exigé) | 3,8:1 | 5,3:1 | conforme |
| `bordure` sur `surface` (3:1 exigé) | 3,3:1 | 5,8:1 | conforme |

Règles :
- Le **texte courant** est toujours en `texte` ou `texte2`. Les couleurs d'état servent au titre court, à l'icône, à la barre latérale et au contour ; le message d'une alerte reste en `texte`.
- L'`accent` ne signale jamais un état, et aucune couleur d'état ne sert à un bouton. Le cyan est la seule teinte bleue de l'appli : rouge, orange, gris et vert restent réservés aux états.
- En clair, `rouge` et `orange` ont presque la même luminosité : en niveaux de gris, seuls l'icône et le mot les distinguent. Ils sont donc obligatoires.

### 3.3 Typographie

**Barlow** pour le texte, **JetBrains Mono** pour les chiffres (DV4).

| Jeton | Taille / interligne | Police (nom d'export) | Casse |
|---|---|---|---|
| `chiffreCompteur` | 72 / 76 | `JetBrainsMono_700Bold` | — |
| `chiffreHeros` | 44 / 48 | `JetBrainsMono_700Bold` | — |
| `idBatterie` | 40 / 44 | `JetBrainsMono_700Bold` | telle que saisie |
| `boutonCycle` | 34 / 40 | `JetBrainsMono_700Bold` | capitales |
| `chiffre` | 24 / 30 | `JetBrainsMono_700Bold` | — |
| `chiffreChamp` | 20 / 26 | `JetBrainsMono_700Bold` | — |
| `titreEcran` | 24 / 30 | `Barlow_700Bold` | normale |
| `titreSection` | 19 / 24 | `Barlow_700Bold` | capitales, espacement 1,3 |
| `sujetAlerte` | 17 / 22 | `Barlow_700Bold` | normale |
| `corps` | 17 / 24 | `Barlow_500Medium` | normale |
| `messageAlerte` | 16 / 23 | `Barlow_500Medium` | normale |
| `bouton` | 16 / 22 | `Barlow_700Bold` | capitales, espacement 1 |
| `niveauAlerte`, `badge` | 15 / 20 | `Barlow_700Bold` | capitales, espacement 0,9 |
| `libelle` | 14 / 18 | `Barlow_700Bold`, couleur `texte2` | capitales, espacement 1 |
| `petit` | 14 / 20 | `Barlow_500Medium` | normale, **taille minimale** |
| `onglet`, `etiquetteJauge` | 13 / 16 | `Barlow_500Medium` (actif : `Barlow_700Bold`) | normale, seules exceptions sous 14 |

- **Trois fichiers de police** à embarquer : `Barlow_500Medium`, `Barlow_700Bold`, `JetBrainsMono_700Bold`. Barlow est fine : le texte courant est en Medium, pas en Regular.
- Paquets `@expo-google-fonts/barlow` et `@expo-google-fonts/jetbrains-mono` : existence, licence (MIT pour le paquet, SIL OFL 1.1 pour la police) et noms d'export vérifiés le 2026-12-25 (version 0.4.1). Installation via `npx expo install`, avec `expo-font`.
- Choisir la police par `fontFamily` (nom d'export), sans `fontWeight` : une police par graisse.
- **Capitales par style** (`textTransform`), jamais dans `fr.json`. Jamais sur une phrase, un nom saisi par le pilote ni un texte contenant une unité (« mAh » en capitales devient faux).
- Nombres : virgule décimale, espace fine insécable pour les milliers (« 1 250 g »), formatés par `Intl` (architecture §11).
- Barlow distingue mal « I » et « l » : numéros de batterie, valeurs et références chiffrées sont toujours en JetBrains Mono.
- Police agrandie du téléphone respectée partout. Seuls `chiffreCompteur`, `chiffreHeros`, `idBatterie` et `boutonCycle` sont plafonnés à `maxFontSizeMultiplier: 1.3`.

### 3.4 Espacements, rayons, tailles

| Jeton | Valeur |
|---|---|
| Espacements `esp1` à `esp8` | 4, 8, 12, 16, 20, 24, 32, 48 |
| Marge latérale des écrans | 16 |
| Écart entre cartes | 12 |
| Rayon `standard` (cartes, boutons, champs, alertes, « +1 cycle ») | 4 |
| Rayon `petit` (pastilles, badges, segments) | 2 |
| Zone tactile minimale | **48 × 48**, 8 au moins entre deux zones |
| Hauteur minimale bouton / champ | **56** |
| Hauteur minimale « +1 cycle » | **104**, pleine largeur |
| Hauteur barre d'onglets | 64 (+ zone système) |
| Trait haut de l'onglet actif | 3, `accent` |
| Contour champ / bouton secondaire | 2 |
| Barre latérale d'alerte | 6, couleur d'état |
| Icônes | 20 dans le texte, 24 dans les onglets et barres |
| Ombres | aucune |
| Animations | 150 ms au plus ; aucune si le téléphone demande de les réduire |
| Retour tactile | vibration courte sur « +1 cycle », « -1 » et enregistrement (`expo-haptics`, à ajouter au ticket concerné) |

### 3.5 Composants de base (ticket 012)

- **Bouton principal** : fond `accent`, texte `surAccent`, 56, rayon 4. Appui : `accentAppui`.
- **Bouton secondaire** : fond transparent, contour 2 `bordure`, texte `texte`. Appui : fond `surface2`.
- **Bouton désactivé** : fond `surface2`, texte `texte2`, et une ligne `petit` qui dit pourquoi. Jamais de simple transparence.
- **Lien** : `accent` souligné, casse normale, zone tactile 48.
- **Bouton « +1 cycle »** : fond `accent`, 104, pleine largeur, rayon 4, `boutonCycle`, juste sous le compteur (DV6).
- **Champ numérique** : libellé au-dessus, 56, contour 2 `bordure`, valeur en `chiffreChamp`, unité `texte2` à droite, clavier numérique avec virgule. Sélectionné : contour 2 `accent`. Erreur : contour 2 `rouge` + icône + message sous le champ.
- **Carte « estimation »** : `surface`, contour 1 `trait`, `libelle`, puis `chiffre` ou `chiffreHeros`, puis une ligne `petit` commençant par « Estimation · » et donnant la source.
- **Pastille de résumé** : `xFond`, icône + mot en couleur d'état, 34 de haut, zone tactile étendue à 48 ; un appui défile jusqu'à l'alerte.
- **Carte d'alerte** : `xFond`, barre latérale 6, ligne de tête (icône + niveau), sujet, message en `texte`. Contour 2 en clair.
- **Badge de batterie** : voir §4.
- **Contrôle segmenté** : fond `surface2`, segments de 48, segment actif en `accent` / `surAccent`.
- **Confirmation (snackbar)** : fond `texte`, texte `fond`, « Annuler » souligné (zone 48 × 96), 6 s. Avec un lecteur d'écran actif, elle reste jusqu'à l'action suivante.
- **Bouton de mode** : icône + mot, contour 2 `bordure`, 48 (§2.4).
- **Jauge poussée/poids** : 5 segments égaux ; « insuffisant » en `orange`, segment actif en `accent`, repère vertical `texte` à la valeur, étiquette active en gras. La valeur et le mot sont toujours écrits à côté.

---

## 4. États : couleur + icône + mot, toujours

Icônes : `@expo/vector-icons`, jeu **MaterialCommunityIcons**. Noms indicatifs, à confirmer par le développeur ; la planche montre des dessins équivalents.

| État | Couleur | Forme de l'icône | Nom indicatif | Mot affiché (clé) |
|---|---|---|---|---|
| Contrôle bloquant probable | rouge | octogone plein avec « ! » | `alert-octagon` | `cal.niveau.rouge` |
| Contrôle à vérifier | orange | triangle plein avec « ! » | `alert` | `cal.niveau.orange` |
| Contrôle non vérifié / donnée manquante | gris | cercle avec « ? » | `help-circle-outline` | `cal.niveau.non_verifie` |
| Contrôle OK | vert | cercle avec coche | `check-circle-outline` | `cal.niveau.ok` |
| Batterie bonne | vert, pastille claire | batterie avec coche | `battery-check` | `bat.etat.bonne` |
| Batterie à surveiller | orange, pastille claire | œil | `eye-outline` | `bat.etat.a_surveiller` |
| Batterie gonflée | **rouge plein** | batterie déformée avec « ! » | `battery-alert-variant` ou `alert-octagon` | `bat.etat.gonflee.badge` |
| Batterie retirée | **gris plein** | cercle barré | `cancel` | `bat.etat.retiree.badge` |
| Mode terrain / nuit | `texte` | soleil / lune | `white-balance-sunny` / `weather-night` | `apparence.terrain` / `apparence.nuit` |

- Gonflée et retirée sont en **pastille pleine**, les autres en pastille claire : on les distingue aussi en noir et blanc.
- Une donnée manquante n'est jamais verte ni « OK ».
- Lecteur d'écran : « État : Gonflée, ne plus utiliser » ; l'icône seule est décorative.

---

## 5. Écrans d'exemple (maquettes de la planche)

Elles servent à juger l'identité. Les maquettes complètes viennent avant chaque ticket d'écran.

### 5.1 Résultats du calculateur de build
- **Problème** : savoir en un coup d'œil si le build tient la route, sans croire à des chiffres faux.
- **Proposition** : résumé des alertes ; carte « Poussée / poids » avec jauge et mot ; poids et prix ; temps de vol en fourchette et style de vol ; « Compatibilité » triée rouge, orange, gris, avec les OK repliés ; « Valider en quad » et « D'où viennent ces chiffres ? ».
- **États** :
  - Vide : « Donnée manquante » en gris dans les cartes, message `cal.vide`, pas de jauge.
  - Données partielles : « Donnée manquante : … » à la place du chiffre ; jamais 0 ni « OK ».
  - Chargement : calcul instantané, aucun indicateur.
  - Erreur d'enregistrement : `commun.erreur_enregistrement`, les saisies restent.
  - Valeurs longues : nom du build sur 2 lignes puis « … » ; la fourchette passe à la ligne ; poids et prix s'empilent dès qu'une valeur dépasse 8 caractères.
  - Hors ligne : identique.
- **Clair « terrain »** : mêmes positions ; alertes et pastilles cernées.
- **Police agrandie (≥ 130 %)** : poids et prix s'empilent, les pastilles passent à la ligne, les étiquettes de jauge inactives disparaissent (l'active reste).
- **Petit écran (320 à 360)** : même ordre ; à moins de 350, poids et prix s'empilent et seule l'étiquette de jauge active reste.

### 5.2 Batterie scannée, « +1 cycle »
- **Problème** : noter un cycle en moins de 5 s, dehors, avec des gants, sans erreur.
- **Proposition** : plein écran sans onglets ; numéro et état ; compteur ; « +1 cycle » de 104 ; « -1 » et « Marquer chargée » ; puis les champs facultatifs. Bouton de mode en haut à droite.
- **Après l'appui** : compteur à 43, vibration courte, « Cycle 43 noté — Annuler » pendant 6 s. Un deuxième appui dans la seconde est ignoré.
- **États** :
  - Gonflée : bannière rouge en tête (badge plein, `bat.scan.gonflee.resume`, lien vers le texte complet `bat.etat.gonflee.alerte`) ; le bouton devient secondaire, 56, « Noter un vol déjà fait », avec sa ligne d'aide `bat.fiche.vol_deja_fait.aide_gonflee` ; « Marquer chargée », « Mise en stockage » et les champs facultatifs disparaissent (Q-PO-1, recommandation à valider par le porteur).
  - Retirée : même structure en gris, avec `bat.scan.retiree.resume` et `bat.fiche.vol_deja_fait.aide_retiree`.
  - Chargement : la fiche s'ouvre avec ses données locales ; pas d'indicateur.
  - Erreur d'enregistrement : le compteur revient à sa valeur, `bat.fiche.erreur_cycle`.
  - Tension au repos supérieure à 4,5 V par élément : champ en erreur, `bat.fiche.tension_repos.erreur` ; le cycle, lui, reste noté.
  - QR inconnu : `bat.scan.inconnu`, « Rescanner » et « Créer une batterie ».
  - Caméra refusée : `bat.scan.camera_refusee` et bouton vers les réglages du téléphone.
  - Valeurs longues : nom sur 2 lignes en 32 ; nom de quad coupé par « … » ; compteur à 4 chiffres sur une ligne.
  - Hors ligne : identique.
- **Clair « terrain »** : mêmes positions ; bouton cyan foncé, texte blanc.
- **Police agrandie et petit écran** : la pastille « QR scanné » disparaît avant le bouton de mode ; « -1 » et « Marquer chargée » s'empilent ; l'écran défile, « +1 cycle » reste visible sans défiler.

---

## 6. Critères d'acceptation testables (thème, ticket 012)

1. Au premier lancement, l'appli est en sombre, même si le téléphone est en clair.
2. Changer le mode, depuis le bouton de barre ou depuis « Plus », modifie tout l'écran sans perdre de saisie ; le choix survit à un redémarrage, sans éclair de l'autre thème à l'ouverture.
3. Les icônes de la barre d'état du téléphone restent lisibles dans les deux modes.
4. Toutes les couleurs viennent des jetons de §3.1 ; aucun code couleur en dur dans les écrans.
5. Les contrastes de §3.2 sont recontrôlés avec un outil, dans les deux modes.
6. Zones tactiles ≥ 48 × 48 ; boutons standard ≥ 56 ; « +1 cycle » ≥ 104 de haut.
7. Chaque état de §4 a son icône **et** son mot, et reste identifiable sur une capture en niveaux de gris.
8. Nombres en JetBrains Mono, au format français (`7,4:1`, `1 250 g`).
9. Police du téléphone au maximum : aucun texte coupé sans « … », aucun chevauchement (S25 Ultra).
10. Animations réduites sur le téléphone : aucune animation jouée.
11. Les polices s'affichent en mode avion.
12. Au soleil sur le S25 Ultra, en mode terrain et avec des gants fins, le porteur lit le compteur et appuie sur la bonne zone. Au ticket 012, l'essai porte sur un écran de démonstration ; il est refait sur la vraie fiche au ticket 026.

---

## 7. Ton et rédaction

- **Tutoiement**, phrases courtes, mots simples ; les termes du milieu (KV, ESC, 6S) restent tels quels, expliqués dans le glossaire.
- Sérieux et passionné, **pas « gamer criard »** : pas de point d'exclamation dans les alertes, pas d'emoji. Les capitales sont un style de légende (§3.3), jamais une façon d'insister.
- Toujours dire **pourquoi** et **quoi faire** : « Risque de… Choisis… / Vérifie… ».
- Chiffres honnêtes : « Estimation · » devant tout résultat calculé, fourchettes plutôt que valeur unique, source en une ligne.
- Sécurité batteries : textes exacts de `docs/besoins.md` §6.6, aucune promesse (« sûr », « sans risque », « garanti » interdits), renvoi au fabricant.
- Les boutons disent l'action : « Valider en quad », « Marquer chargée », jamais « OK » seul.

---

## 8. Nouveaux textes, relus par le `product-owner` le 2026-12-25

Les textes liés aux batteries restent à relire par un pilote expérimenté avant la publication publique. Les textes déjà validés de `docs/besoins.md` (§6.6, §7 bis, H3) sont repris tels quels et ne figurent pas ici.

| Clé | Où | Texte proposé |
|---|---|---|
| `reglages.apparence.titre` | Plus > Réglages | Apparence |
| `reglages.apparence.nuit` | choix | Nuit (sombre) |
| `reglages.apparence.terrain` | choix | Terrain (clair, pour le plein soleil) |
| `apparence.terrain` | bouton de barre, en sombre | Terrain |
| `apparence.nuit` | bouton de barre, en clair | Nuit |
| `apparence.terrain.a11y` | lecteur d'écran | Passer en mode terrain, clair, pour le plein soleil |
| `apparence.nuit.a11y` | lecteur d'écran | Passer en mode nuit, sombre |
| `cal.rapport.titre` | carte résultat | Poussée / poids |
| `cal.etiquette.insuffisant` | pastille / jauge | Insuffisant |
| `cal.etiquette.juste` | pastille / jauge | Juste |
| `cal.etiquette.tranquille` | pastille / jauge | Tranquille / cinéma |
| `cal.etiquette.freestyle` | pastille / jauge | Freestyle |
| `cal.etiquette.tres_nerveux` | pastille / jauge | Très nerveux (freestyle musclé / course) |
| `cal.resultat.estimation` | début de ligne source | Estimation · {source} |
| `cal.poussee.*` | source du rapport | textes du moteur de calcul (ticket 002), qui distinguent mesure exacte, approchée et saisie |
| `cal.poids.titre` | carte | Poids total |
| `cal.poids.detail` | carte | avec batterie · {g} g sans |
| `cal.prix.titre` | carte | Prix total |
| `cal.prix.sans_prix` | carte | Prix incomplet : {n} pièce sans prix / {n} pièces sans prix |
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
| `cal.alertes.pas_bloquant` | sous la liste | Une alerte n'empêche jamais d'enregistrer ton build, mais vérifie-la avant d'acheter ou de voler. |
| `cal.vide` | build vide | Ajoute au moins un châssis, des moteurs, des hélices, un ESC (seul ou intégré au FC) et une batterie pour voir les résultats. |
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
| `bat.fiche.erreur_cycle` | confirmation, échec | Le cycle n'a pas été noté. Réessaie. |
| `bat.fiche.facultatif` | section | Facultatif |
| `bat.fiche.quad` | champ | Quad utilisé |
| `bat.fiche.duree` | champ | Durée du vol |
| `bat.fiche.tension_repos` | champ | Tension au repos |
| `bat.fiche.tension_repos.unite` | unité | V par élément |
| `bat.fiche.tension_repos.aide` | sous le champ | Tension d'un seul élément, quelques minutes après le vol. Si ton testeur affiche chaque élément, note le plus bas. S'il affiche le total, divise par le nombre d'éléments. |
| `bat.fiche.tension_repos.erreur` | sous le champ, au-dessus de 4,5 V | Valeur trop haute pour un seul élément. Entre par exemple 3,7 et non la tension de toute la batterie. |
| `bat.scan.gonflee.resume` | bannière fiche gonflée | Une batterie gonflée est abîmée et peut prendre feu. Ne la recharge plus et ne vole plus avec. Ne la perce pas, ne l'écrase pas et éloigne-la de tout ce qui peut s'enflammer. |
| `bat.scan.gonflee.lien` | lien bannière | Que faire de cette batterie ? |
| `bat.scan.retiree.resume` | bannière fiche retirée | Tu as retiré cette batterie : ne vole plus avec. Elle n'est plus proposée dans tes choix. Pour t'en débarrasser, suis les consignes du fabricant et dépose-la dans un point de collecte de piles et batteries, jamais à la poubelle. |
| `bat.fiche.vol_deja_fait` | bouton (gonflée / retirée) | Noter un vol déjà fait |
| `bat.fiche.vol_deja_fait.aide_gonflee` | sous le bouton | Seulement pour un vol fait avant de voir qu'elle était gonflée. |
| `bat.fiche.vol_deja_fait.aide_retiree` | sous le bouton | Seulement pour un vol fait avant de la retirer. |
| `bat.scan.inconnu` | QR inconnu | Ce QR code ne correspond à aucune batterie de ton atelier. |
| `bat.scan.rescanner` | bouton | Rescanner |
| `bat.scan.creer` | bouton | Créer une batterie |
| `bat.scan.camera_refusee` | caméra refusée | Pour scanner tes batteries, l'appli a besoin de la caméra. Tu peux l'autoriser dans les réglages du téléphone. |
| `bat.scan.ouvrir_reglages` | bouton | Ouvrir les réglages |

### Réponses du PO (2026-12-25)

- **Q-PO-1**, « +1 cycle » sur une batterie gonflée ou retirée. **Recommandation du PO, en attente de la validation du porteur avec la planche** : garder le bouton, discret, car le gonflement peut n'être constaté qu'après le vol et le compteur doit rester vrai. Mais changer son texte : « +1 cycle quand même » peut se lire comme une permission de voler. Proposé : « Noter un vol déjà fait », avec une ligne d'aide. L'action est la même (+1 cycle, « -1 » pour annuler) et l'état de la batterie ne change pas.
- **Q-PO-2**, tension au repos : **par élément**. C'est l'unité des repères des fabricants et du stockage (3,8 V), et le modèle de données la prévoit déjà (`tension_repos_mv_par_element`). Une saisie au-dessus de **4,5 V** est refusée avec un message [P] : un élément n'atteint pas cette tension, même en LiHV, et c'est presque toujours la tension totale. L'appli ne convertit jamais toute seule. Seuil à reporter dans `docs/sources.md` au ticket 026.
- **Q-PO-3**, préfixes : **`bat.`** pour les batteries et **`cal.`** pour le calculateur, comme dans `docs/besoins.md` §6.6, §7 bis et H3. Un seul bloc `bat` et un seul bloc `cal` dans `fr.json` ; le bloc `calcul` du ticket 002 est renommé `cal`. Les étiquettes `cal.etiquette.*` sont communes au moteur et à l'écran. L'exemple `batteries.fiche.bouton_cycle` de l'architecture §11 est à corriger en `bat.fiche.bouton_cycle`.

Corrections de la relecture : `cal.prix.incomplet` devient `cal.prix.sans_prix` (la clé existe déjà dans le moteur, avec un autre sens) ; `cal.rapport.source_fiche` est supprimée (elle citait la fiche du fabricant même pour une valeur approchée ou saisie) ; `cal.vide` cite aussi l'ESC, sans lequel le poids n'est pas calculé ; l'échec d'un « +1 cycle » a son propre message.

Reporté dans la planche `identite-a.html` le 2026-12-25 : les bannières « gonflée » (composants et maquette §8) et le bouton « Noter un vol déjà fait » avec sa ligne d'aide.

---

## 9. Règles d'accessibilité retenues

- Contraste : **AA minimum partout, AAA pour le texte principal** ; 3:1 pour contours et icônes.
- Zones tactiles **≥ 48**, 56 pour les boutons, 104 pour « +1 cycle » ; au moins 8 entre deux zones.
- **Jamais la couleur seule** : icône de forme différente + mot.
- Police agrandie respectée (plafond 1,3 seulement pour les très gros chiffres).
- Lecteur d'écran (TalkBack / VoiceOver) : libellés explicites sur les boutons et les chiffres (« Poussée sur poids : 7,4 pour 1, freestyle, estimation »).
- Animations courtes, supprimées si le téléphone le demande.
- Aucune information portée uniquement par la jauge.

---

## 10. Décisions du porteur (datées)

| # | Sujet | Proposition par défaut | Décision | Date |
|---|---|---|---|---|
| DV1 | Direction visuelle | B « Plein terrain » | **A « Nuit d'atelier »** (choix du porteur, contre la recommandation B). À faire : décliner les jetons de la direction A (et une variante claire lisible au soleil pour le terrain) ; DV2 à DV6 à reproposer pour A. | 2026-12-18 |
| DV2 | Thème au démarrage | Comme le téléphone, + choix Clair / Sombre dans « Plus » | **Sombre (direction A) par défaut, avec un mode clair « terrain » en option**, activable par le pilote pour le plein soleil. | 2026-12-18 |
| DV2 bis | Accès au mode terrain | Bouton « Terrain » dans la barre du haut (Batteries, scanner, fiche batterie) **et** réglage dans « Plus » ; choix gardé (§2.4). Autre option : réglage seul. | en attente | — |
| DV3 | Couleur d'accent | **Cyan** `#4CC3FF` en sombre, même teinte foncée `#00558A` en clair | en attente | — |
| DV4 | Police | **Barlow** (texte) + **JetBrains Mono** (chiffres). Autre option : police du téléphone, plus neutre. | en attente | — |
| DV5 | Logo provisoire | **Quad tracé comme un plan** (`logo-a-nuit-atelier.svg`), avec une version à trait épais et sans repères de cote pour l'icône de l'appli (planche §1). Autre option : le tracé fin partout, moins lisible en petit. | en attente | — |
| DV6 | Bouton « +1 cycle » | **Pleine largeur, 104, angles nets, juste sous le compteur**. Autre option : ancré en bas de l'écran, plus près du pouce mais loin du compteur. | en attente | — |

---

## 11. Points non vérifiés

- Lisibilité réelle au soleil et avec des gants : aucun essai sur appareil.
- Contrastes calculés à la main, à recontrôler avec un outil (critère 5).
- Présence de l'espace fine insécable (U+202F) dans JetBrains Mono ; à défaut, le téléphone la prend dans une autre police.
- Noms d'icônes MaterialCommunityIcons.
- Icône Android : le système peut la rogner en cercle. Le dessin doit être réduit pour tenir dans la zone centrale protégée ; export à faire une fois DV5 validé.

## Relecture de la planche (2026-12-25)
- `identite-a.html` vérifiée à l'affichage en 1280 px et en 360 px de large.
- À corriger à la maquette du calculateur : à 360 px, les libellés « Tranquille » et « Freestyle » de la jauge poussée/poids se touchent (afficher seulement le libellé actif, ou une échelle plus courte).
