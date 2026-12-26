# Identité visuelle — Atelier FPV (ticket D1)

Référence : **direction A « Nuit d'atelier »**, sombre par défaut, avec un mode clair **« terrain »** en option (décisions DV1 et DV2 du porteur, 2026-12-18).

Consigne du porteur, 2026-12-25 : **« Je veux que l'interface graphique soit moderne. Moderne et épuré. »** Elle a conduit à la version 2, décrite ici.

État : **identité visuelle validée par le porteur le 2026-12-25** (« Ok pour tout », sur la planche v2). Le ticket 012 « Coquille de l'appli » peut démarrer ; chaque écran garde sa maquette à valider avant son ticket.

- Planche de référence, à ouvrir dans un navigateur : `docs/design/identite-a-v2.html` (un seul fichier, sans connexion).
- Logo provisoire : `docs/design/logo-a-v2.svg`.
- Historique, à ne pas utiliser pour coder : `identite-a.html` et `logo-a-nuit-atelier.svg` (version 1), `identite.html` et `logo-b-plein-terrain.svg` (direction B). Voir §2.3.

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
Un instrument de mesure moderne : un grand chiffre, une action, du vide autour.
- **Un seul élément fort par écran** : le rapport poussée/poids, le compteur et son bouton, ou l'alerte « Gonflée ». Tout le reste est au même niveau, plus calme.
- **Regrouper plutôt qu'encadrer** : les informations secondaires partagent une même surface ou une simple liste. Pas de carte par donnée.
- **Séparer par le ton et l'espace.** Un filet fin seulement entre les lignes d'une liste. Contours réservés aux champs, et aux commandes en mode terrain.
- **Casse normale partout**, deux graisses seulement.
- **Accent cyan rare** : action principale, lien, onglet actif, plage de la graduation. Jamais un état.
- **La couleur d'état porte sur l'icône et le mot**, pas sur le fond. Seule exception : « Gonflée », en aplat rouge.
- **Signature de l'atelier : la graduation**, fine comme celle d'un réglet, sous le rapport poussée/poids. Une seule par écran, jamais en décor.
- Pas de dégradé, de verre dépoli, de lueur ni d'ombre.

Identité originale : aucune couleur, aucun texte ni mise en page repris d'un produit cité dans `docs/besoins.md` §10.

### 2.2 Le mode clair « terrain »
Mêmes formes, police, icônes et positions, même teinte d'accent, foncée pour rester lisible. Deux écarts, dus au soleil :
1. Texte presque noir sur blanc, et texte secondaire plus foncé, pour garder de la marge malgré les reflets.
2. **Contour de 2** (`bordure`, au moins 5:1) sur les boutons secondaires, le bouton de mode et les champs : au soleil, une différence de ton entre deux gris clairs disparaît.

### 2.3 Historique
Une direction B « Plein terrain » a été présentée le 2026-12-18 et **non retenue**. Ses couleurs, polices et formes ne sont pas une référence ; elles ne subsistent que dans la planche comparative `identite.html`.

La version 1 de la direction A (angles nets, capitales espacées, cartes cernées, Barlow et JetBrains Mono, alertes en aplats) est remplacée par la version 2 à la suite de la consigne du 2026-12-25. Elle reste dans `identite-a.html` pour comparer.

### 2.4 Basculer en mode terrain (DV2 bis, validé le 2026-12-25)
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
| `surface` | `#1D2026` | `#FFFFFF` | Groupes, champs, barre d'onglets ; bouton secondaire en clair |
| `surface2` | `#262A31` | `#DFE5EA` | Bouton secondaire en sombre, contrôle segmenté, bouton désactivé |
| `trait` | `#2E333B` | `#C3CBD3` | Filet entre deux lignes d'une liste, jamais seul repère |
| `texte` | `#F2F3F5` | `#0B0E12` | Texte principal |
| `texte2` | `#A9AFB8` | `#3A424C` | Texte secondaire, libellés |
| `bordure` | `#6B717C` | `#5C6672` | Contour des champs, contour des commandes en clair, traits de la graduation |
| `accent` | `#4CC3FF` | `#00558A` | Bouton principal, « +1 cycle », onglet actif, liens, plage de la graduation |
| `accentAppui` | `#8AD8FF` | `#003F68` | Bouton principal pendant l'appui |
| `surAccent` | `#121417` | `#FFFFFF` | Texte posé sur `accent` et `accentAppui` |
| `rouge` | `#FF7A70` | `#A81C14` | Bloquant probable, erreur ; fond du bloc et du badge « Gonflée » |
| `orange` | `#FFB547` | `#8A4200` | À vérifier ; batterie à surveiller ; « insuffisant » |
| `gris` | `#A9AFB8` | `#3A424C` | Non vérifié, donnée manquante ; fond du badge « Retirée » |
| `vert` | `#5FD68A` | `#14602B` | OK ; batterie bonne |
| `surPlein` | `#121417` | `#FFFFFF` | Texte et icône posés sur un fond `rouge` ou `gris` |
| `contourCommande` (épaisseur) | 0 | 2 | Bouton secondaire, bouton de mode |
| `contourChamp` (épaisseur) | 1 | 2 | Champ au repos |

Les fonds d'alerte teintés de la version 1 sont supprimés.

### 3.2 Contrastes (formule WCAG 2.x)

Arrondis au dixième. Recalculés à partir des jetons du code par `tests/ui/contrastes.test.ts` (ticket 012), qui échoue si ce tableau et le thème ne disent plus la même chose.

| Paire | Sombre | Clair | Niveau |
|---|---|---|---|
| `texte` sur `fond` | 16,6:1 | 17,7:1 | AAA |
| `texte` sur `surface` | 14,7:1 | 19,3:1 | AAA |
| `texte` sur `surface2` | 13,0:1 | 15,2:1 | AAA |
| `texte` sur `trait` (bouton secondaire appuyé) | 11,4:1 | 11,8:1 | AAA |
| `fond` sur `texte` (segment actif, confirmation) | 16,6:1 | 17,7:1 | AAA |
| `texte2` sur `fond` | 8,4:1 | 9,3:1 | AAA |
| `texte2` sur `surface` | 7,4:1 | 10,2:1 | AAA |
| `texte2` sur `surface2` | 6,5:1 | 8,0:1 | AA / AAA |
| `surAccent` sur `accent` | 9,3:1 | 7,9:1 | AAA |
| `surAccent` sur `accentAppui` | 11,7:1 | 11,0:1 | AAA |
| `accent` (lien) sur `fond` | 9,3:1 | 7,2:1 | AAA |
| `accent` (lien) sur `surface` | 8,2:1 | 7,9:1 | AAA |
| `rouge` sur `fond` | 7,3:1 | 6,8:1 | AAA / AA |
| `rouge` sur `surface` | 6,4:1 | 7,4:1 | AA / AAA |
| `orange` sur `fond` | 10,5:1 | 6,7:1 | AAA / AA |
| `orange` sur `surface` | 9,3:1 | 7,3:1 | AAA |
| `vert` sur `fond` | 10,1:1 | 7,0:1 | AAA |
| `vert` sur `surface` | 8,9:1 | 7,7:1 | AAA |
| `gris` sur `fond` | 8,4:1 | 9,3:1 | AAA |
| `gris` sur `surface` | 7,4:1 | 10,2:1 | AAA |
| `surPlein` sur `rouge` | 7,3:1 | 7,4:1 | AAA |
| `surPlein` sur `gris` | 8,4:1 | 10,2:1 | AAA |
| `bordure` sur `fond` (3:1 exigé) | 3,8:1 | 5,3:1 | conforme |
| `bordure` sur `surface` (3:1 exigé) | 3,3:1 | 5,8:1 | conforme |

Règles :
- Le **texte courant** est toujours en `texte` ou `texte2`. Les couleurs d'état servent à l'icône et au mot d'état ; le message d'une alerte reste en `texte`. Dans le bloc « Gonflée », tout est en `surPlein` (AAA).
- L'`accent` ne signale jamais un état, et aucune couleur d'état ne sert à un bouton. Le cyan est la seule teinte bleue de l'appli : rouge, orange, gris et vert restent réservés aux états.
- En clair, `rouge` et `orange` ont presque la même luminosité : en niveaux de gris, seuls l'icône et le mot les distinguent. Ils sont donc obligatoires.

### 3.3 Typographie

**Figtree** partout, texte et chiffres (DV4) : sans empattement, ronde et nette, lisible en petit comme en très grand. Une seule famille suffit, car elle a des chiffres à largeur fixe.

| Jeton | Taille / interligne | Graisse |
|---|---|---|
| `compteur` | 112 / 112, espacement -3 | SemiBold |
| `rapport` | 80 / 84, espacement -2 (68 / 72 sous 346 de large) | SemiBold |
| `boutonCycle` | 34 / 40 | SemiBold |
| `titre` (écran, numéro de batterie, « Gonflée ») | 28 / 34 | SemiBold |
| `valeur` | 22 / 28 | SemiBold |
| `titreSection` | 20 / 26 | SemiBold |
| `corps` | 17 / 24 | Medium ; SemiBold pour un sujet, un état ou un bouton |
| `petit` | 15 / 21 | Medium, **taille minimale** |
| `onglet`, `graduation` | 13 / 16 | Medium (actif : SemiBold), seules exceptions |

- **Deux fichiers de police** à embarquer : `Figtree_500Medium` et `Figtree_600SemiBold`. Pas de Regular (trop fin au soleil), pas de Bold.
- Paquet `@expo-google-fonts/figtree` : existence, licence (MIT pour le paquet, SIL OFL 1.1 pour la police) et noms d'export vérifiés le 2026-12-25 (version 0.4.1). Installation via `npx expo install`, avec `expo-font`.
- Choisir la police par `fontFamily` (nom d'export), sans `fontWeight` : une police par graisse.
- Tous les nombres : `fontVariant: ['tabular-nums']`. La fonction `tnum` est dans les sources de Figtree, et React Native la transmet sur Android (vérifié dans les deux codes sources le 2026-12-25).
- **Aucun texte en capitales** par style ; les sigles (ESC, KV) et les unités gardent leur écriture.
- Nombres : virgule décimale, espace fine insécable pour les milliers (« 1 250 g »), formatés par `Intl` (architecture §11).
- Police agrandie du téléphone respectée partout, sauf pour ce qui est déjà grand. `compteur`, `rapport` et `boutonCycle` sont plafonnés à × 1,3. Les titres aussi, pour ne pas couper un mot sur un petit écran (BUG-035, 2026-12-26) : `titre` au plus grand de 1,3 et 0,65 × l'agrandissement du téléphone, `titreSection` au plus grand de 1,75 et 0,875 × cet agrandissement. L'ordre `titre` > `titreSection` > `corps` est ainsi gardé à toutes les tailles. `valeur`, `corps` et `petit` n'ont pas de plafond.
- Un numéro de batterie de 10 signes au plus ne se coupe pas : un signe invisible (U+2060) entoure son trait d'union, **à l'affichage seulement** (BUG-035). Figtree n'a pas le trait d'union insécable U+2011.

### 3.4 Espacements, rayons, tailles

| Jeton | Valeur |
|---|---|
| Espacements `esp1` à `esp8` | 4, 8, 12, 16, 20, 24, 32, 48 |
| Marge latérale des écrans | 20 |
| Écart entre deux sections | 28 à 32 |
| Rayon `grand` (« +1 cycle ») | 32 |
| Rayon `groupe` (groupe, bloc « Gonflée ») | 24 |
| Rayon `scanner` (bouton « Scanner ») | 20 |
| Rayon `commande` (bouton, champ, contrôle segmenté, confirmation) | 16 |
| Rayon `petit` (segment, badge plein) | 12 |
| Zone tactile minimale | **48 × 48**, 8 au moins entre deux zones ; les lignes d'une même liste ou d'un même groupe se touchent, séparées par un filet |
| Hauteur minimale bouton / champ / ligne | **56** |
| Hauteur minimale « Scanner » | **64** |
| Hauteur minimale « +1 cycle » | **112**, pleine largeur |
| Hauteur barre d'onglets | 68 (+ zone système) |
| Icônes | 20 dans le texte, 24 dans les alertes, onglets et barres, 40 dans le bloc « Gonflée » |
| Case à cocher | 28, rayon 8, contour 2, fond `accent` si cochée (porteur, 2026-12-25) ; toute la ligne est tactile (014) |
| Voile derrière une question | noir à 60 %, dans les deux thèmes (014) |
| Ombres | aucune |
| Animations | 150 ms au plus ; aucune si le téléphone demande de les réduire |
| Retour tactile | vibration courte sur « +1 cycle », « -1 » et enregistrement (`expo-haptics`, à ajouter au ticket concerné) |

### 3.5 Composants de base (ticket 012)

- **Bouton principal** : fond `accent`, texte `surAccent`, 56. Un seul par écran. Appui : `accentAppui`.
- **Bouton secondaire** : fond `surface2` sans contour en sombre ; `surface` + contour 2 `bordure` en clair. Appui : fond `trait`.
- **Bouton désactivé** : fond `surface2` sans contour, texte `texte2`, et une ligne `petit` qui dit pourquoi. Jamais de simple transparence.
- **Lien** : `accent`, SemiBold, zone tactile 48, seul sur sa ligne ou au bout d'une ligne. Souligné s'il est dans une phrase.
- **Bouton « +1 cycle »** : fond `accent`, 112, pleine largeur, `boutonCycle`, juste sous le compteur (DV6).
- **Bouton « Scanner un QR code »** (« Scanner » avant le ticket 061) : bouton principal de 64, fixe au-dessus des onglets. Deux lignes, environ 112, à 320 de large et police × 2.
- **Ligne facultative** : libellé à gauche, valeur ou « Ajouter » à droite, 56, toute la ligne est tactile. L'appui ouvre le champ sur place.
- **Champ numérique** : libellé au-dessus, 56, `surface`, contour `bordure`, valeur en `valeur`, unité `texte2` à droite, clavier numérique avec virgule. En saisie : contour 2 `accent`. Erreur : contour 2 `rouge` + icône + message sous le champ.
- **Groupe** : `surface`, rayon 24, marge intérieure 20, sans contour. Réunit plusieurs résultats. Tout résultat calculé garde le mot « estimation ».
- **Rappel d'alerte** : une ligne icône + mot sous le nom du build, pour le niveau **le plus grave** seulement : rouge, sinon orange, sinon gris pour les contrôles non vérifiés qui n'attendent pas seulement une pièce (PO, 2026-12-25 ; `maquettes-016-018.md` §3). Jamais vert. Un appui défile jusqu'aux alertes.
- **Alerte dépliable** : sur le fond de l'écran, sans carte. Icône 24 et niveau en couleur d'état, sujet en SemiBold, constat et risque visibles, suite au dépliage. **Les alertes rouges sont ouvertes d'office**, à chaque ouverture de l'écran. Le texte validé est coupé selon le tableau du §8, jamais reformulé : deux clés, `….court` et `….detail`, dont l'enchaînement redonne le texte exact. Sans `.detail`, l'alerte n'est pas dépliable. Aucun texte `bat.*` n'est coupé. Lecteur d'écran : état « déplié / replié » annoncé.
- **Bloc « Gonflée »** : fond `rouge`, tout en `surPlein`, icône 40, titre, texte, ligne tactile de 56. Seul grand aplat rouge de l'appli.
- **État de batterie** : voir §4.
- **Contrôle segmenté** : fond `surface2`, segments de 48, segment actif en `texte` sur lequel le mot est en `fond`. Pas d'accent.
- **Confirmation (snackbar)** : fond `texte`, texte `fond`, « Annuler » souligné (zone 48 × 96), sans effet pendant la première seconde (051), 6 s. Posée au-dessus des onglets ou du bouton fixe. Sur la fiche batterie, à partir de la police × 1,3, elle se pose **sur** le bouton fixe avec un texte court, pour laisser « +1 cycle » libre ; le texte complet reste lu (BUG-033, 2026-12-26). Avec un lecteur d'écran actif, elle reste jusqu'à l'action suivante, et un appui sur son texte la ferme.
- **Bouton de mode** : icône + mot, 48, même style que le bouton secondaire (§2.4).
- **Graduation poussée/poids** : de 0 à 12, un trait par demi-point en `bordure`, traits hauts aux seuils 2, 3, 5 et 8 avec leur nombre ; plage atteinte en `accent`, repère `texte` à la valeur. Au-delà de 12, le repère reste au bout. La valeur et l'étiquette sont toujours écrites au-dessus ; le lecteur d'écran ignore la graduation.

---

## 4. États : couleur + icône + mot, toujours

Icônes : `@expo/vector-icons`, jeu **MaterialCommunityIcons**. Noms confirmés au ticket 012 ; la planche montre des dessins équivalents.

| État | Couleur | Forme de l'icône | Nom | Mot affiché (clé) |
|---|---|---|---|---|
| Contrôle bloquant probable | rouge | octogone plein avec « ! » | `alert-octagon` | `cal.niveau.rouge` |
| Contrôle à vérifier | orange | triangle plein avec « ! » | `alert` | `cal.niveau.orange` |
| Contrôle non vérifié / donnée manquante | gris | cercle avec « ? » | `help-circle-outline` | `cal.niveau.non_verifie` |
| Contrôle OK | vert | cercle avec coche | `check-circle-outline` | `cal.niveau.ok` |
| Batterie bonne | vert, sans fond | batterie avec coche | `battery-check` | `bat.etat.bonne` |
| Batterie à surveiller | orange, sans fond | œil | `eye-outline` | `bat.etat.a_surveiller` |
| Batterie chargée | `texte`, sans fond | éclair | `lightning-bolt` | `bat.liste.chargee_depuis` |
| Batterie gonflée | **rouge plein** | batterie déformée avec « ! » | dessin de la planche (`src/ui/composants/dessins.tsx`) | `bat.etat.gonflee.badge` |
| Batterie retirée | **gris plein** | cercle barré | `cancel` | `bat.etat.retiree.badge` |
| Mode terrain / nuit | `texte` | soleil / lune | `white-balance-sunny` / `moon-waning-crescent` | `apparence.terrain` / `apparence.nuit` |

- Gonflée et retirée ont un **fond plein** (badge dans la liste, bloc en tête de fiche), les autres états n'ont pas de fond : on les distingue aussi en noir et blanc.
- Une donnée manquante n'est jamais verte ni « OK ».
- Lecteur d'écran : « État : Gonflée, ne plus utiliser » ; l'icône seule est décorative.

---

## 5. Écrans d'exemple (maquettes de la planche)

Elles servent à juger l'identité. Les maquettes complètes viennent avant chaque ticket d'écran.

### 5.1 Résultats du calculateur de build
- **Problème** : savoir en un coup d'œil si le build tient la route, sans croire à des chiffres faux.
- **Proposition** : nom du build et rappel de l'alerte la plus grave ; rapport poussée/poids en très grand, sans carte, avec son étiquette, « estimation » et la graduation ; un seul groupe pour temps de vol, style, poids et prix ; « Compatibilité » triée rouge, orange, gris, en lignes dépliables, avec les OK résumés ; « Valider en quad » et « D'où viennent ces chiffres ? », qui ouvre les explications complètes du moteur.
- **États** :
  - Vide : « Donnée manquante » avec son icône à la place de chaque valeur, message `cal.vide`, pas de graduation.
  - Données partielles : « Donnée manquante : … » à la place du chiffre ; jamais 0 ni « OK ».
  - Chargement : calcul instantané, aucun indicateur.
  - Erreur d'enregistrement : `commun.erreur_enregistrement`, les saisies restent.
  - Valeurs longues : nom du build sur 2 lignes puis « … » ; la fourchette passe à la ligne ; une valeur trop longue passe sous son libellé.
  - Hors ligne : identique.
- **Clair « terrain »** : mêmes positions.
- **Police agrandie (≥ 130 %)** : les valeurs passent sous leur libellé, le contrôle segmenté s'empile.
- **Petit écran (320 à 345)** : même ordre ; rapport en 68, marge intérieure du groupe à 16.

### 5.2 Batterie scannée, « +1 cycle »
- **Problème** : noter un cycle en moins de 5 s, dehors, avec des gants, sans erreur.
- **Proposition** : plein écran sans onglets ; numéro et état ; compteur en très grand, sans carte ; « +1 cycle » de 112 ; « -1 » et « Marquer chargée » ; puis les lignes facultatives. Bouton de mode en haut à droite. La mention « QR scanné » est supprimée : l'ouverture de la fiche suffit.
- **Après l'appui** : compteur à 43, vibration courte, « Cycle 43 noté — Annuler » pendant 6 s. Un deuxième appui dans la seconde est ignoré.
- **États** :
  - Gonflée : bloc rouge en tête, avant le numéro (`bat.etat.gonflee.badge` en titre, `bat.scan.gonflee.resume`, lien vers le texte complet `bat.etat.gonflee.alerte`) ; compteur réduit à la taille `titre` ; le bouton devient secondaire, 56, « Noter un vol déjà fait », avec sa ligne d'aide `bat.fiche.vol_deja_fait.aide_gonflee` ; « Marquer chargée », « Marquer en stockage » et les champs facultatifs disparaissent (Q-PO-1, recommandation à valider par le porteur).
  - Retirée : même structure en gris, avec `bat.scan.retiree.resume` et `bat.fiche.vol_deja_fait.aide_retiree`.
  - Chargement : la fiche s'ouvre avec ses données locales ; pas d'indicateur.
  - Erreur d'enregistrement : le compteur revient à sa valeur, `bat.fiche.erreur_cycle`.
  - Tension au repos supérieure à 4,5 V par élément : champ en erreur, `bat.fiche.tension_repos.erreur` ; le cycle, lui, reste noté.
  - QR inconnu : `bat.scan.inconnu`, « Rescanner » et « Créer une batterie ».
  - Caméra refusée : `bat.scan.camera_refusee` et bouton vers les réglages du téléphone.
  - Valeurs longues : nom sur 2 lignes, l'état passe dessous ; nom de quad coupé par « … » ; compteur à 4 chiffres sur une ligne.
  - Hors ligne : identique.
- **Clair « terrain »** : mêmes positions ; bouton cyan foncé, texte blanc ; commandes secondaires cernées.
- **Police agrandie et petit écran** : « -1 » et « Marquer chargée » s'empilent ; l'écran défile, « +1 cycle » reste visible sans défiler.

### 5.3 Liste des batteries
- **Problème** : ouvrir le scanner tout de suite, et repérer d'un coup d'œil une batterie à ne plus utiliser.
- **Proposition** : une liste simple, sans cartes. À gauche numéro, caractéristiques et état ; à droite les cycles. « Scanner un QR code » fixe en bas (061). Tri par état au départ : gonflée, à surveiller, bonne, retirée ; à état égal, le plus de cycles d'abord. `bat.avertissement.general` en fin de liste.
- **États** :
  - Vide : `bat.liste.vide` et « Ajouter » en bouton principal ; pas de « Scanner » tant qu'il n'y a aucune batterie, sa place reste vide (PO, 2026-12-26).
  - Chargement : données locales ; aucun indicateur sous 300 ms, puis lignes grises sans animation.
  - Erreur de lecture : `bat.liste.erreur` et « Réessayer ».
  - Valeurs longues : nom sur 2 lignes puis « … » ; les cycles restent alignés à droite.
  - Hors ligne : identique.
- **Clair « terrain »** : mêmes positions ; bouton de mode cerné.
- **Police agrandie et petit écran** : le badge « Gonflée : ne plus utiliser » passe sur 2 lignes, jamais coupé ; les cycles passent sous l'état à partir de 150 %.

---

## 6. Critères d'acceptation testables (thème, ticket 012)

1. Au premier lancement, l'appli est en sombre, même si le téléphone est en clair.
2. Changer le mode, depuis le bouton de barre ou depuis « Plus », modifie tout l'écran sans perdre de saisie ; le choix survit à un redémarrage, sans éclair de l'autre thème à l'ouverture.
3. Les icônes de la barre d'état du téléphone restent lisibles dans les deux modes.
4. Toutes les couleurs viennent des jetons de §3.1 ; aucun code couleur en dur dans les écrans.
5. Les contrastes de §3.2 sont recontrôlés avec un outil, dans les deux modes.
6. Zones tactiles ≥ 48 × 48 ; boutons standard ≥ 56 ; « +1 cycle » ≥ 112 de haut.
7. Chaque état de §4 a son icône **et** son mot, et reste identifiable sur une capture en niveaux de gris.
8. Nombres au format français (`7,4:1`, `1 250 g`), à largeur fixe : passer de 41 à 42 ne décale rien, sur Android comme sur iPhone.
9. Police du téléphone au maximum : aucun texte coupé sans « … », aucun chevauchement (S25 Ultra).
10. Animations réduites sur le téléphone : aucune animation jouée.
11. Les polices s'affichent en mode avion.
12. Au soleil sur le S25 Ultra, en mode terrain et avec des gants fins, le porteur lit le compteur et appuie sur la bonne zone. Au ticket 012, l'essai porte sur un écran de démonstration ; il est refait sur la vraie fiche au ticket 026.
13. Aucun texte mis en capitales par style ; au plus un bouton principal par écran ; aucun grand aplat rouge hors du bloc « Gonflée ».
14. Une alerte rouge s'ouvre dépliée ; le risque d'une alerte rouge ou orange se lit sans déplier ; une fois toute alerte dépliée, on lit mot pour mot le texte de `docs/besoins.md`.

---

## 7. Ton et rédaction

- **Tutoiement**, phrases courtes, mots simples ; les termes du milieu (KV, ESC, 6S) restent tels quels, expliqués dans le glossaire.
- Sérieux et passionné, **pas « gamer criard »** : pas de point d'exclamation dans les alertes, pas d'emoji. Pas de mots en capitales.
- Toujours dire **pourquoi** et **quoi faire** : « Risque de… Choisis… / Vérifie… ».
- Chiffres honnêtes : le mot « estimation » à côté de tout résultat calculé (« estimation approchée » si le moteur le dit), fourchettes plutôt que valeur unique, source complète sous « D'où viennent ces chiffres ? ».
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
| `cal.style_vol.calme` / `.freestyle` / `.course` | choix | Calme / Freestyle / Course |
| `cal.alertes.titre` | section | Compatibilité |
| `cal.niveau.rouge` | tête d'alerte | Bloquant probable |
| `cal.niveau.orange` | tête d'alerte | À vérifier |
| `cal.niveau.non_verifie` | tête d'alerte | Non vérifié |
| `cal.niveau.ok` | état | OK |
| `cal.resume.rouge` | pastille | {n} bloquant probable / {n} bloquants probables |
| `cal.resume.orange` | pastille | {n} à vérifier |
| `cal.resume.non_verifie` | pastille | {n} non vérifié / {n} non vérifiés |
| `cal.resume.ok` | ligne repliée | {n} contrôle OK / {n} contrôles OK |
| `cal.sujet.esc` | sujet d'alerte | ESC et moteurs |
| `cal.sujet.kv` | sujet d'alerte | KV des moteurs ({kv} KV) |
| `cal.sujet.camera` | sujet d'alerte | Taille de caméra |
| `cal.camera.non_verifie` | message | Donnée manquante : taille de caméra acceptée par le châssis. Contrôle non vérifié. |
| `cal.alertes.pas_bloquant` | sous la liste | Une alerte n'empêche jamais d'enregistrer ton build. Vérifie-la avant de monter tes pièces ou de voler. |
| `cal.vide` | build vide | Ajoute au moins un châssis, des moteurs, des hélices, un ESC (seul ou intégré au FC) et une batterie pour voir les résultats. |
| `cal.bouton.valider_quad` | bouton | Valider en quad |
| `cal.lien.origine` | lien | D'où viennent ces chiffres ? |
| `commun.donnee_manquante` | partout | Donnée manquante |
| `commun.erreur_enregistrement` | confirmation | Enregistrement impossible. Tes saisies sont toujours là : réessaie. |
| `commun.annuler` | action | Annuler |
| `commun.confirmation.fermer.a11y` | lecteur d'écran, précision sur le texte de la confirmation (chef de projet, 2026-12-26) | Ferme ce message |
| `commun.fermer` | barre du haut | Fermer |
| `bat.fiche.cycles` | compteur | Cycles |
| `bat.fiche.dernier_cycle` | sous le compteur | Dernier cycle : {date} |
| `bat.fiche.bouton_cycle` | gros bouton | +1 cycle |
| `bat.fiche.bouton_cycle.a11y` | lecteur d'écran ; singulier (PO, 2026-12-26) ; texte affiché d'abord (chef de projet, 2026-12-26) | +1 cycle. Batterie {nom}, {n} cycle. / +1 cycle. Batterie {nom}, {n} cycles. |
| `bat.fiche.moins_un` | bouton | -1 |
| `bat.fiche.moins_un.a11y` | lecteur d'écran (chef de projet, 2026-12-26) | -1, retirer un cycle pour corriger une erreur |
| `build.comparer.voir.a11y` | lecteur d'écran (chef de projet, 2026-12-26) | Voir ce build : {nom} |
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
| `bat.scan.retiree.resume` | bannière fiche retirée | Tu as retiré cette batterie : ne la recharge plus et ne vole plus avec. Si elle a gonflé, garde-la loin de tout ce qui peut s'enflammer. Elle n'est plus proposée dans tes choix. Pour t'en débarrasser, suis les consignes du fabricant et dépose-la dans un point de collecte de piles et batteries, jamais à la poubelle. |
| `bat.fiche.vol_deja_fait` | bouton (gonflée / retirée) | Noter un vol déjà fait |
| `bat.fiche.vol_deja_fait.aide_gonflee` | sous le bouton | Seulement pour un vol fait avant de voir qu'elle était gonflée. |
| `bat.fiche.vol_deja_fait.aide_retiree` | sous le bouton | Seulement pour un vol fait avant de la retirer. |
| `bat.scan.inconnu` | QR inconnu | Ce QR code ne correspond à aucune batterie de ton atelier. |
| `bat.scan.rescanner` | bouton | Rescanner |
| `bat.scan.creer` | bouton | Créer une batterie |
| `bat.scan.camera_refusee` | caméra refusée | Pour scanner tes batteries, l'appli a besoin de la caméra. Tu peux l'autoriser dans les réglages du téléphone. |
| `bat.scan.ouvrir_reglages` | bouton | Ouvrir les réglages |

### Textes ajoutés par la version 2, relus par le PO le 2026-12-25

| Clé | Où | Texte exact |
|---|---|---|
| `commun.ajouter` | ligne facultative, liste | Ajouter |
| `commun.reessayer` | bouton après une erreur | Réessayer |
| `bat.liste.titre` | titre de l'écran | Batteries |
| `bat.liste.scanner` | bouton fixe (PO, 2026-12-26, 061 ; à valider par le porteur ; avant : « Scanner ») | Scanner un QR code |
| `bat.liste.tri.etat` | tri actif | Tri : état |
| `bat.liste.cycles` | sous le nombre | cycle / cycles |
| `bat.liste.chargee_aujourdhui` | ligne d'une batterie, 0 jour | Chargée aujourd'hui |
| `bat.liste.chargee_depuis` | ligne d'une batterie, 1 jour ou plus | Chargée depuis {jours} jour / Chargée depuis {jours} jours |
| `bat.liste.chargee_sans_date` | ligne d'une batterie, date de charge illisible ou dans le futur | Chargée, date à vérifier |
| `bat.liste.vide` | liste vide (complété par le PO, 2026-12-26, 061) | Ajoute ta première batterie pour compter ses cycles (un vol, puis une recharge) et suivre son état. Tu pourras ensuite imprimer un QR code à coller dessus, puis le scanner au retour du vol. |
| `bat.liste.erreur` | erreur de lecture | Impossible d'afficher tes batteries. Réessaie. |

Relecture du PO : les 9 textes sont gardés, deux sont ajoutés pour ne jamais afficher « depuis 0 jours » ni une durée fausse. `{jours}` se compte comme dans la notification : jours du calendrier du téléphone. Une batterie gonflée encore chargée affiche son badge **et** la mention « Chargée… ».

`bat.scan.badge` (« QR scanné ») est supprimée.

**Découpage `.court` / `.detail` des alertes du calculateur** : accepté par le PO, à une condition. Couper toujours après la première phrase cachait le risque de plusieurs alertes orange (« Risque de surchauffe… »). La partie visible va donc **jusqu'au risque compris** ; seul le conseil est au dépliage. Côté code, à confirmer par le `tech-lead`.

| Clé | `.court`, toujours visible | `.detail`, au dépliage |
|---|---|---|
| `cal.esc.rouge`, `cal.kv.rouge`, `cal.kv.orange`, `cal.helice.rouge_max`, `cal.helice.rouge_conseillee` | deux premières phrases (constat, risque) | dernière phrase |
| `cal.esc.orange`, `cal.helice.orange_max`, `cal.camera.serree` (PO, 2026-12-26 : risque et conseil dans la même phrase) | texte entier | aucun |
| `cal.helice.orange_conseillee`, `cal.camera.adaptateur`, `cal.camera.trop_large` | première phrase | le reste |
| Textes « non vérifié » de plusieurs phrases, sauf ceux cités dans `maquettes-016-018.md` §4 | première phrase | le reste |
| Toute alerte à venir | jusqu'au risque compris | le reste |

**Batteries : aucun texte `bat.*` n'est coupé ni replié.** `bat.scan.gonflee.resume` et `bat.scan.retiree.resume` restent visibles en entier ; ils contiennent les interdictions (ne plus recharger, ne plus voler, ne pas percer ni écraser). Le lien « Que faire de cette batterie ? » ouvre le texte complet, sans dépliage, avec le rangement et la mise au rebut. Ce même texte s'affiche en entier quand le pilote choisit « Gonflée ».

À reporter dans la planche `identite-a-v2.html` : « Risque de surchauffe… » visible sur l'alerte KV orange, et le risque de l'alerte ESC rouge dans la partie toujours visible.

### Réponses du PO (2026-12-25)

- **Q-PO-1**, « +1 cycle » sur une batterie gonflée ou retirée. **Recommandation du PO, validée par le porteur le 2026-12-25** : garder le bouton, discret, car le gonflement peut n'être constaté qu'après le vol et le compteur doit rester vrai. Mais changer son texte : « +1 cycle quand même » peut se lire comme une permission de voler. Proposé : « Noter un vol déjà fait », avec une ligne d'aide. L'action est la même (+1 cycle, « -1 » pour annuler) et l'état de la batterie ne change pas.
- **Q-PO-2**, tension au repos : **par élément**. C'est l'unité des repères des fabricants et du stockage (3,8 V), et le modèle de données la prévoit déjà (`tension_repos_mv_par_element`). Une saisie au-dessus de **4,5 V** est refusée avec un message [P] : un élément n'atteint pas cette tension, même en LiHV, et c'est presque toujours la tension totale. L'appli ne convertit jamais toute seule. Seuil à reporter dans `docs/sources.md` au ticket 026.
- **Q-PO-3**, préfixes : **`bat.`** pour les batteries et **`cal.`** pour le calculateur, comme dans `docs/besoins.md` §6.6, §7 bis et H3. Un seul bloc `bat` et un seul bloc `cal` dans `fr.json` ; le bloc `calcul` du ticket 002 est renommé `cal`. Les étiquettes `cal.etiquette.*` sont communes au moteur et à l'écran. L'exemple `batteries.fiche.bouton_cycle` de l'architecture §11 est à corriger en `bat.fiche.bouton_cycle`.

Corrections de la relecture : `cal.prix.incomplet` devient `cal.prix.sans_prix` (la clé existe déjà dans le moteur, avec un autre sens) ; `cal.rapport.source_fiche` est supprimée (elle citait la fiche du fabricant même pour une valeur approchée ou saisie) ; `cal.vide` cite aussi l'ESC, sans lequel le poids n'est pas calculé ; l'échec d'un « +1 cycle » a son propre message.

Reporté dans la planche `identite-a.html` le 2026-12-25 : les bannières « gonflée » (composants et maquette §8) et le bouton « Noter un vol déjà fait » avec sa ligne d'aide.

---

## 9. Règles d'accessibilité retenues

- Contraste : **AA minimum partout, AAA pour le texte principal** ; 3:1 pour contours et icônes.
- Zones tactiles **≥ 48**, 56 pour les boutons, 112 pour « +1 cycle » ; au moins 8 entre deux zones.
- **Jamais la couleur seule** : icône de forme différente + mot.
- Police agrandie respectée ; plafonds pour les très gros chiffres et les titres seulement (§3.3).
- Le nom lu d'un bouton **commence par le texte affiché**, puis précise si besoin : « Voir ce build : Vapor-D5 ». La commande vocale en dépend (BUG-036, 2026-12-26).
- Lecteur d'écran (TalkBack / VoiceOver) : libellés explicites sur les boutons et les chiffres (« Poussée sur poids : 7,4 pour 1, freestyle, estimation »).
- Animations courtes, supprimées si le téléphone le demande.
- Aucune information portée uniquement par la graduation.

---

## 10. Décisions du porteur (datées)

### Décidé

| # | Sujet | Décision | Date |
|---|---|---|---|
| DV1 | Direction visuelle | **A « Nuit d'atelier »** (choix du porteur, contre la recommandation B). | 2026-12-18 |
| DV2 | Thème au démarrage | **Sombre (direction A) par défaut, avec un mode clair « terrain » en option**, activable par le pilote pour le plein soleil. | 2026-12-18 |
| DV7 | Style | **« Je veux que l'interface graphique soit moderne. Moderne et épuré. »** Prime sur les principes de la version 1. | 2026-12-25 |

### Validé le 2026-12-25 (« Ok pour tout »)

La colonne « Proposition par défaut » est la décision retenue ; l'autre option est écartée.

| # | Sujet | Proposition par défaut | Autre option |
|---|---|---|---|
| DV8 | Rendu de la consigne DV7 | **Planche v2** (`identite-a-v2.html`) | Dire ce qui plaît et ce qui gêne, pour une nouvelle passe |
| DV2 bis | Accès au mode terrain | **Bouton « Terrain » en haut** (Batteries, scanner, fiche batterie) **et** réglage dans « Plus » ; choix gardé (§2.4) | Réglage seul |
| DV3 | Couleur d'accent | **Cyan** `#4CC3FF` en sombre, `#00558A` en clair, d'usage rare | — |
| DV4 | Police | **Figtree** partout | Police du téléphone, plus neutre |
| DV5 | Logo provisoire | **Quad réduit à l'essentiel, une hélice en couleur** (`logo-a-v2.svg`) | Le nom seul |
| DV6 | Bouton « +1 cycle » | **Pleine largeur, 112, juste sous le compteur** | Ancré en bas de l'écran, plus près du pouce mais loin du compteur |
| Q-PO-1 | Batterie gonflée ou retirée | Garder un bouton discret **« Noter un vol déjà fait »** (recommandation du PO, §8) | Aucun bouton : le compteur peut devenir faux |

---

## 11. Points non vérifiés

- Lisibilité réelle au soleil et avec des gants : aucun essai sur appareil.
- Figtree : chiffres à largeur fixe à constater sur l'appareil (seuls les codes sources ont été lus) ; présence de l'espace fine insécable (U+202F) dans la police, à défaut le téléphone la prend dans une autre.
- Figtree distingue mal « I » et « l » : sans effet sur les numéros proposés par l'appli (« B-07 »), possible sur un nom saisi par le pilote.
- Icône Android : le dessin est réduit à 68 % pour tenir dans le cercle garanti par le système (mesuré sur l'image au ticket 012) ; rendu réel à voir sur la première version installable.

## Relecture de la planche version 1 (2026-12-25)
- `identite-a.html` vérifiée à l'affichage en 1280 px et en 360 px de large.
- Libellés de la jauge qui se touchaient à 360 px : réglé en version 2, la graduation ne porte plus que des nombres.
