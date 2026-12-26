# Maquette 058 : glossaire

État : **à montrer au porteur**, avec les captures. Textes du PO (relecture du 033, 2026-12-26), repris mot pour mot.
Planche : `docs/design/maquettes-058.html`. Style : `docs/design/identite.md`. Modèle : « À propos » (`maquettes-031-033.md` §6.2).

## 1. La page

**Problème** : un débutant bute sur un sigle en composant son build. Il doit le retrouver d'un coup d'œil, lire deux phrases et revenir.

**Proposition**, de haut en bas : retour, titre « Glossaire », puis « Les pièces » (6 entrées), « Les chiffres » (4), « Les batteries » (8), dans l'ordre du §3. Soit 18 entrées, toutes visibles sans appui.

| Élément | Style |
|---|---|
| Titre de la page | `titre`, dans le contenu |
| Titre de section | `titreSection` |
| Mot | seul sur sa ligne, `corps` SemiBold, `texte` |
| Définition | dessous, à 4, `corps`, `texte2` |
| Écarts | 16 entre deux entrées et sous un titre de section, 28 entre deux sections |

- **Pourquoi le mot sur sa ligne** : les sigles s'alignent à gauche et l'œil descend de mot en mot. En gras au début d'une phrase, le mot se perdrait : les deux graisses de Figtree sont proches.
- **Pourquoi deux tons** : ils séparent mot et définition sans filet ni carte. Les deux paires sont déjà vérifiées, AAA dans les deux modes.
- La définition, seule sur sa ligne, s'affiche avec une majuscule (chef de projet, 2026-12-26) ; `fr.json` garde sa minuscule. Le « : » n'est pas affiché.

**Batterie gonflée** : dernière entrée, seule sur une surface (`Groupe`). Icône `batterie_gonflee` de 24 et mot en `rouge`, définition en `texte`, entière. C'est la seule couleur d'état et la seule surface de la page. Pas d'aplat rouge : il reste réservé à une batterie réellement notée gonflée.

**États** : texte embarqué, donc ni chargement, ni vide, ni erreur, ni hors ligne. La page est toujours visible, même si une fonction est cachée.

**Terrain** : mêmes positions. **Police × 2 et 320** : même ordre, tout passe à la ligne, aucune limite de lignes ; `Groupe` passe à 16 de marge.

## 2. Les deux entrées

| Entrée | Place exacte | Retour |
|---|---|---|
| **Plus** | `Ligne` « Glossaire » dans le premier groupe, entre « Sauvegarde » et « À propos ». Toujours affichée | « Plus » |
| **Build** | `Lien` `petit`, 8 sous « Ajouter un divers », aligné à gauche, dans le contenu qui défile | « Pièces » (`cal.nav.pieces`) |

- Le lien n'est **pas** dans le pied fixe : le résumé garde sa place et n'est jamais recouvert. Police agrandie : le résumé suit déjà la liste ; le lien reste entre la liste et lui.
- Il s'affiche aussi pour un build vide : c'est là qu'il sert le plus.
- Depuis un build, la page s'ouvre **par-dessus le build**, sans barre d'onglets. Rien n'est relu ni enregistré ; la liste est retrouvée à la même hauteur.

**Accessibilité**
- Titres annoncés : celui de la page et les trois sections. Les mots ne sont pas des titres : 18 de plus rendraient la navigation par titres inutile.
- Une entrée = un seul arrêt, lu avec le texte complet de la clé, « : » compris : « FC : contrôleur de vol, le cerveau du quad… ». L'icône est muette.
- Zones tactiles : ligne de Plus 56 ; lien et retour 48 au moins. Le lien se lit « Un mot inconnu ? Voir le glossaire, bouton ».

## 3. Textes et clés

**Une seule clé par entrée**, « Mot : définition ». L'écran coupe au **premier** « espace, deux-points, espace ».

Pourquoi pas deux clés : `batterie_gonflee` et `tension_stockage` sont affichées entières ailleurs et comparées mot pour mot à `besoins.md` §6.6. Les couper obligerait à écrire deux fois un texte de sécurité. Un test vérifie que chaque entrée contient le séparateur.

| Clé | Texte exact |
|---|---|
| `glossaire.titre` | Glossaire |
| `glossaire.lien` | Un mot inconnu ? Voir le glossaire |
| `glossaire.section.pieces` | Les pièces |
| `glossaire.build` | Build : la liste des pièces d'un quad, avant ou après l'avoir monté. |
| `glossaire.fc` | FC : contrôleur de vol, le cerveau du quad. Il lit tes commandes et stabilise le vol. |
| `glossaire.esc` | ESC : variateur. Il alimente les moteurs et règle leur vitesse. Il doit supporter le courant de chaque moteur et la tension de ta batterie. |
| `glossaire.vtx` | VTX : émetteur vidéo. Il envoie l'image de la caméra à tes lunettes. |
| `glossaire.pile` | Pile FC/ESC : le FC et l'ESC montés l'un sur l'autre. Rien à voir avec une batterie. |
| `glossaire.entraxe` | Entraxe : distance entre les trous de fixation, en millimètres. Il doit être le même sur la pièce et sur le châssis. |
| `glossaire.section.chiffres` | Les chiffres |
| `glossaire.kv` | KV : vitesse du moteur à vide, en tours par minute pour chaque volt. Plus la batterie a d'éléments ou plus l'hélice est grande, plus le KV conseillé est bas. |
| `glossaire.pas` | Pas d'une hélice : distance qu'elle parcourrait en un tour, en théorie. En général, un plus grand pas demande plus de courant. |
| `glossaire.poussee_poids` | Poussée / poids : poussée maximale des moteurs divisée par le poids du quad avec sa batterie. À 2 pour 1, les moteurs peuvent soulever deux fois ce poids. |
| `glossaire.tableau_poussee` | Tableau de poussée, ou essai : poussée et courant d'un moteur mesurés sur un banc, avec une hélice et une tension précises. |
| `glossaire.section.batteries` | Les batteries |
| `glossaire.s` | S : nombre d'éléments d'une batterie, branchés en série. Une lipo 6S a six éléments, soit environ 22,2 V. |
| `glossaire.mah` | mAh : capacité de la batterie. À poids et nombre d'éléments égaux, plus elle est grande, plus tu voles longtemps. |
| `glossaire.c` | C : taux de décharge. Le courant annoncé est la capacité multipliée par le C : 1100 mAh à 100C, soit 1,1 × 100 = 110 A. Ce chiffre est souvent optimiste. |
| `glossaire.types` | Lipo, LiHV, Li-ion : types de batterie. Ils n'ont pas les mêmes tensions : règle toujours ton chargeur sur le bon type et suis les consignes du fabricant. |
| `glossaire.cycle` | Cycle : une utilisation de la batterie, soit un vol puis une recharge. Dans l'appli, note-le au retour du vol avec « +1 cycle ». |
| `glossaire.resistance_interne` | Résistance interne : ce qui freine le courant dans la batterie, en milliohms (mΩ). Elle monte en général quand la batterie s'use. |
| `glossaire.tension_stockage` | (existant, inchangé : `besoins.md` §6.6) |
| `glossaire.batterie_gonflee` | (existant, inchangé : `besoins.md` §6.6) |

21 clés nouvelles, 2 existantes. Au développement s'ajoute `glossaire.cycle_sans_batterie`, le texte de `glossaire.cycle` sans sa dernière phrase, tant que les batteries sont cachées (fiche 058). Réutilisées : `plus.titre`, `cal.nav.pieces`.

## 4. Pour le développeur
- Aucun nouveau composant de base : `Ecran`, `BoutonNavigation`, `Texte`, `Groupe`, `Icone`, `Ligne`, `Lien`.
- Deux adresses pour un même contenu : `plus/glossaire` (avec onglets) et `build/[id]/glossaire` (dans la pile du build). Ouvrir l'adresse de Plus depuis un build changerait d'onglet et compliquerait le retour.

## 5. Non vérifié
Rendu de la planche dans un navigateur, appareil, TalkBack, plein soleil : aucun essai. La police Figtree n'est pas intégrée à la planche : sans elle, le navigateur affiche la police du système.
