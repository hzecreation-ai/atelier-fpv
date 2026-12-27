# Maquettes 016 à 018 : résultats, alertes, comparaison

État : **validée par le porteur le 2026-12-25**, choix R1 et R2 recommandés compris (§7, D23 et D24). Textes relus et questions tranchées par le PO le 2026-12-25 (§6.3 et §8).
Planche : `docs/design/maquettes-016-018.html`. Style et composants : `docs/design/identite.md`. Suite des maquettes `maquettes-013-015.md`.

Les pièces, poids et mesures de la planche viennent de `src/catalogue/donnees` (version 2026.12.12). Les résultats sont calculés avec les règles de `src/domaine`, rejoués avec le moteur le 2026-12-25 (§8). Sont inventés : les noms de builds, les divers, les prix et les poussées saisies.

---

## 1. Parcours

1. **Composer** (015) : le bas de l'écran montre un résumé qui suit chaque changement de pièce, puis « Voir les résultats ».
2. **Résultats** (016) : écran à part. « Pièces », en haut, ramène à la liste. Il contient aussi **Compatibilité** (017).
3. **Comparer** (018) : depuis les résultats ou le menu « … » de la liste des pièces.

Changer de batterie pour comparer : Pièces, Batterie, choisir. Le résumé est à jour dès le retour à la liste, sans ouvrir les résultats (CAL-4).

## 2. Règles communes

- **Couleur jamais seule** : icône et mot à chaque niveau. L'accent de la graduation n'est pas un état.
- **Le mot « estimation »** accompagne chaque poids, rapport et temps, avec la nuance de `cal.qualite.*`.
- **Donnée manquante, non vérifié, OK** : trois icônes et mots différents. Jamais 0, jamais de tiret seul, jamais de vert sur un manque.
- **Un temps de vol n'apparaît jamais sans `cal.temps_vol.securite`** juste dessous, en couleur `texte`. C'est pourquoi le résumé de composition ne montre pas de temps de vol.
- **Une alerte n'empêche rien** : aucun bouton désactivé, aucune confirmation demandée à cause d'une alerte.
- **Prix** : seulement ceux entrés par le pilote.
- **Chargement** : calcul local, aucun indicateur. **Hors ligne** : tout marche.
- **Mode terrain** : mêmes positions, commandes cernées.
- **Police agrandie (≥ 130 %)** : la valeur passe sous son libellé, le contrôle segmenté s'empile. `rapport` est plafonné à 1,3 (`identite.md` §3.3).
- **320** : même ordre, rapport en 68, groupe à 16 de marge intérieure.

## 3. Résultats du build (016)

**Problème** : savoir vite si le build tient la route, sans croire à un chiffre plus précis qu'il n'est.

**Résumé de composition** (en bas de l'écran 015)
- Rapport poussée/poids et poids avec batterie, le mot « estimation », le bouton.
- Tant qu'une pièce reste à choisir : la ligne « À choisir : … » de la maquette 015 reste au-dessus. Les chiffres s'ajoutent dès qu'ils existent. Une valeur absente n'est pas affichée ici : l'écran des résultats dit pourquoi.
- Poussée saisie pour d'autres pièces : `cal.poussee.saisie_a_verifier_court` sous la mention de qualité, comme dans la comparaison (§5) ; seulement avec un rapport affiché (PO, 2026-12-26).
- Rappel au-dessus (ticket 017) : le niveau le plus grave et son nombre. Rouge ou orange d'abord ; sinon, en gris, `cal.resume.non_verifie`, qui compte tout contrôle non vérifié hors de la ligne « en attente de pièces » (§4). Ceux de cette ligne n'y sont pas comptés : « À choisir : … » le dit déjà. Aucun rappel vert.

**Écran des résultats**, de haut en bas
1. Nom du build, puis rappel d'alerte (017) : un appui défile jusqu'à « Compatibilité ».
2. **Poussée / poids** : grand chiffre, étiquette, qualité, graduation. « Insuffisant » porte l'icône et la couleur orange ; les autres étiquettes n'ont pas de couleur.
3. **Un seul groupe** : temps de vol (fourchette, qualité, style de vol, sécurité), poids total, prix total.
4. « D'où viennent ces chiffres ? ».
5. Compatibilité (017), puis « Comparer avec un autre build » (018). « Valider en quad » arrive avec le 020 et devient le bouton principal.

Pas de menu « … » sur cet écran : il est sur la liste des pièces (PO, 2026-12-26).

**Règles d'affichage**
- **Rapport** : une décimale. Si l'arrondi fait changer d'étiquette, ajouter une décimale : 1,96 s'écrit « 1,96:1 », avec « Insuffisant », et non « 2,0:1 ». Sous 1 : deux décimales, jamais plus de « 0,99:1 » (PO, 2026-12-26).
- **Temps** : bas **et** haut arrondis aux 10 secondes **inférieures** (sous 1 minute, à la seconde inférieure). L'appli n'annonce jamais plus que le calcul. La valeur centrale n'est pas affichée.
- **Poids** : au dixième de gramme. Rôles vides non comptés (`rolesNonComptes`) : `cal.poids.non_comptes` et la liste, sous le poids, sans dépliage.
- **Prix** : pas de mot de qualité. Prix incomplet : `cal.prix.sans_prix`.
- **Style de vol** : enregistré dans le build à l'appui, le temps change aussitôt.
- **Ordre de lecture du résultat** : `alerte` d'abord, `qualite` ensuite.

**D'où viennent ces chiffres ?** : page à part, une section par résultat, avec sa valeur en titre et les textes complets du moteur, sans coupe. Le temps de vol y ajoute l'explication du courant (`cal.courant.*`) quand il vient du tableau. Les textes de sécurité y sont répétés.

**Saisir une poussée**
- Bouton principal de l'écran quand la poussée manque. Sinon, lien « Saisir ma propre poussée » dans « D'où viennent ces chiffres ? » : la valeur du pilote passe avant celle du catalogue.
- Rappel du moteur, de l'hélice et du S concernés. Le total des 4 moteurs se calcule pendant la frappe.
- Saisie peu plausible : `cal.poussee.douteuse` sous le champ, pendant la frappe. Simple avertissement, le bouton marche (seuils au §8, réponse 4).
- Une saisie existante : champ prérempli et « Retirer ma valeur », qui revient au tableau s'il y en a un.
- Moteur, hélice ou S changé depuis : le chiffre reste, avec « À vérifier », la valeur saisie, « La garder » et « La changer ». « La garder » fait disparaître l'avis jusqu'au prochain changement. Il disparaît aussi si l'ancienne pièce revient, et n'apparaît pas pour un rôle vide (ticket 046).

| État | Affichage |
|---|---|
| Build vide | `cal.vide` et « Choisir les pièces ». Ni groupe ni graduation |
| Pièces manquantes | « Donnée manquante », liste de ce qui manque **une seule fois**, en haut ; « Donnée manquante » seul sur les autres lignes. Une pièce non choisie n'est citée que pour elle-même, sans ses données |
| Pièce introuvable | Même forme : « caméra : pièce introuvable », avec « Choisir les pièces » |
| Poids inconnu d'une pièce | Même forme : « moteurs « XING2 2306 » : poids » |
| Poussée inconnue | `cal.poussee.manquante` et « Saisir la poussée ». Le temps de vol reste affiché, « estimation très approximative » |
| Résultat approché avec une donnée absente (pas de l'hélice, pales) | Le chiffre, sa qualité, puis « Il manque : … » sous la qualité |
| `alerte: ne_vole_pas` | Rapport affiché, « Insuffisant ». À la place du temps : `cal.courant.ne_vole_pas` seul |
| `au_dela_tableau`, `non_calculable`, `plusieurs_batteries`, `style_manquant`, `correction_invalide` | Le texte seul à la place du temps, sans « Donnée manquante » ni « Il manque : » |
| `courant_inconnu` | Le texte, puis la donnée citée par le moteur |
| `tableau_incertain` | Fourchette large et « estimation très approximative » ; le détail est derrière le lien |
| Aucun prix | « Donnée manquante », `cal.prix.manquant` et `cal.prix.aide` |
| Saisie vide, à 0 ou illisible | Champ en erreur, `perso.valeur.invalide`, le bouton reste actif |
| Erreur d'enregistrement | `commun.erreur_enregistrement` ; la saisie reste |
| Nom de build long | En entier ici, 2 lignes puis « … » dans les listes |

**Critères d'acceptation**
- [ ] Choisir une autre batterie change le résumé dès le retour à la liste, sans autre appui.
- [ ] Changer de style change la fourchette ; elle baisse de « Vol calme » à « Freestyle » puis « Course ». Le style est retrouvé après redémarrage.
- [ ] Partout où un temps s'affiche, le texte de sécurité est visible sans dépliage, dans les deux modes et en police maximale.
- [ ] 1,96 n'est jamais affiché « 2,0 » ; 8,04 n'est jamais affiché « 8,0 » avec « Très nerveux ».
- [ ] 3,52 à 6,11 min s'affiche « 3 min 30 à 6 min ».
- [ ] `ne_vole_pas` : ni « Donnée manquante » ni « Il manque : » à la place du temps.
- [ ] 1650 saisi : « Soit 6 600 g pour les 4 moteurs. » avant validation.
- [ ] Changer d'hélice après une saisie affiche « À vérifier » ; « La garder » l'efface, même après redémarrage.
- [ ] Récepteur absent : il est cité sous le poids, sans dépliage.

## 4. Alertes de compatibilité (017)

**Problème** : voir ce qui ne va pas ensemble, comprendre le risque, sans se sentir bloqué ni rassuré à tort.

- **Ordre** : celui du moteur (rouge, orange, non vérifié, ok). Aucun nouveau tri.
- **Une alerte** : icône et niveau, sujet (`cal.sujet.*`), constat et risque visibles ; le conseil au dépliage. Rouge ouverte à chaque ouverture de l'écran.
- **Contrôles OK** : une seule ligne repliée, « 4 contrôles OK ». Dépliée : chaque sujet et son texte.
- **Remarque sur un contrôle en attente** (PO, 2026-12-26) : même forme que sous les OK, juste sous la ligne grise et son aide, ou sous la liste des pièces si elle est dépliée ; toujours visible, avant les OK. Ni les comptes ni le rappel ne changent. Un complément sans valeur à insérer n'y est pas montré : il répète la pièce à choisir (`cal.camera.non_verifie`).
  - Seule exception (chef de projet, 2026-12-27, ticket 055) : `cal.kv.helice_petite` y est montrée même sans batterie choisie, car elle ne dépend que du moteur et de l'hélice.
- **Remarque sur un contrôle OK** : juste sous cette ligne, toujours visible, « Remarque : » et le sujet. Deux remarques identiques n'en font qu'une, avec les deux sujets. Elle ne change ni le compte ni la couleur.
- **Complément sur une alerte** : visible sous le constat, sans dépliage ; il peut annoncer une seconde pièce en cause. Il reste entier, conseil compris, sauf si ce conseil est identique à celui de l'alerte : il n'est alors lu qu'une fois, au dépliage (PO, 2026-12-26).
- **Contrôles non vérifiés faute de pièce** : s'il manque quelque chose à un contrôle et que ce ne sont que des pièces non choisies, il rejoint une ligne grise unique, « 5 contrôles non vérifiés ». Tout autre contrôle non vérifié garde sa propre ligne, même sans manque cité par le moteur (`cal.helice.non_verifie_conseillee`). Aucun n'est compté comme OK.
- **Données absentes** (`manquants`) : au dépliage, « batterie « Storm2.0 6S 850 mAh » : taux de décharge (C) ». Aussi sous une alerte orange donnée par le taux maximal (065), et sous une alerte rouge ou orange donnée par le courant annoncé de l'ESC (066). Sous une alerte seulement, « Il manque : » (`cal.manquant.titre`) les annonce, aussi sous une batterie associée à un quad ; le texte d'un « non vérifié » le dit déjà (chef de projet, 2026-12-27).
- **Plusieurs entraxes** (045) : le texte les cite tous, séparés par une virgule. Un seul entraxe commun accepté suffit pour OK ; l'écran n'ajoute rien.
- **Fin de liste** : `cal.alertes.pas_bloquant`, seulement s'il y a une alerte rouge ou orange.

**Découpage `.court` / `.detail`**, règle du PO (`identite.md` §8) appliquée aux textes ajoutés depuis :

| Clés | `.court` | `.detail` |
|---|---|---|
| `cal.entraxe_moteur.different`, `cal.entraxe_pile.different`, `cal.entraxe_pile.cartes_differentes`, `cal.elements.trop`, `.pas_assez`, `.limite`, `.vtx_trop`, `.vtx_pas_assez`, `.moteur_pas_assez` | deux premières phrases | dernière phrase |
| `cal.helice.non_verifie_conseillee` | deux premières phrases : « vérifie qu'elles ne touchent rien » reste visible | dernière phrase |
| `cal.entraxe_moteur.proche`, `cal.decharge.insuffisante`, `cal.decharge.insuffisante_li_ion`, et leur remarque `cal.decharge.taux_max` (065) (sécurité de la batterie, jamais repliée) | texte entier | aucun |
| `cal.esc.rouge_annonce` (066) | trois premières phrases : le doute sur le chiffre, la comparaison, le risque | dernière phrase |
| `cal.esc.orange_annonce` (066) | texte entier, comme `cal.esc.orange` | aucun |
| `cal.helice.non_comparable` (PO, 2026-12-26) | deux premières phrases : la seconde dit la raison du doute | dernière phrase |
| `cal.camera.serree` (PO, 2026-12-26) | texte entier : risque et conseil dans la même phrase | aucun |
| Autres `non_verifie*`, `a_choisir`, `donnee_manquante` | première phrase | le reste |
| Textes ok et compléments | texte entier (complément : voir la règle plus haut) | aucun |

Textes ajoutés au moteur depuis la maquette. Découpage accepté par le PO le 2026-12-26 :

| Clé | `.court` | `.detail` |
|---|---|---|
| `cal.kv.ok_plus_grande` | texte entier (texte ok) | aucun |
| `cal.kv.orange_plus_petite`, `cal.kv.rouge_plus_petite` | deux phrases, jusqu'au risque | dernière phrase |
| `cal.kv.orange_sans_repere` | quatre phrases, jusqu'à « Risque de surchauffe du moteur ou de l'ESC. » | dernière phrase |
| `cal.kv.non_verifie_plus_petite` | deux phrases, jusqu'à « forcent plus sur le moteur. » | le reste |
| `cal.kv.non_verifie_taille_moteur` | deux phrases, jusqu'à « peut surchauffer avec ces hélices. » | le reste |
| `cal.kv.non_verifie_petit_moteur` | première phrase | le reste |
| `cal.helice.non_comparable_3d` | texte entier : la seconde phrase dit la raison du doute | aucun |

| État | Affichage |
|---|---|
| Aucune alerte, tout vérifié | « 8 contrôles OK ». Pas de félicitation : ce n'est pas une garantie |
| Build vide | Pas de section : `cal.vide` suffit |
| 7 alertes ou plus | Toutes affichées, l'écran défile ; seules les rouges sont ouvertes |
| Nom de pièce long | Passe à la ligne, jamais coupé |
| Plusieurs batteries | `cal.batteries.non_verifie`, une ligne par contrôle |

**Accessibilité** : une ligne se lit « Bloquant probable, ESC et moteurs », puis le texte visible, puis « déplié » ou « replié ». La ligne entière est tactile, 56 de haut au moins. Après un appui sur le rappel, la lecture reprend à « Compatibilité ».

**Critères d'acceptation**
- [ ] Les 8 contrôles sont toujours retrouvés : lignes d'alerte + ligne grise groupée + contrôles OK.
- [ ] Une remarque sur un contrôle OK se lit sans aucun appui.
- [ ] Le risque d'une alerte rouge ou orange se lit sans déplier ; une fois dépliée, on lit le texte exact de `fr.json`.
- [ ] Avec 7 rouges, le build se modifie, se renomme, se duplique et s'enregistre.
- [ ] Capture en niveaux de gris : chaque niveau reste reconnaissable.
- [ ] Un contrôle non vérifié n'affiche jamais ni vert ni « OK ».

## 5. Comparer deux builds (018)

**Problème** : choisir entre deux options sur un écran étroit.

- **Entrée** : « Comparer avec un autre build », puis la liste des autres builds. Les noms en tête de colonne permettent d'en changer. Rien n'est enregistré.
- **Une bande par critère**, libellé au-dessus, deux colonnes égales : poussée/poids, temps de vol, poids, prix, compatibilité.
- **Même style de vol pour les deux**, sinon la comparaison est fausse. Au départ, celui du premier build ; le changer ici ne modifie aucun build.
- **Pas de gagnant**, ni couleur, ni flèche, ni écart calculé : les fourchettes se recouvrent souvent, et plus nerveux ou plus léger n'est pas toujours mieux. Pas de graduation : une seule par écran.
- **Compatibilité**, ajoutée aux quatre critères de CAL-6 : niveau le plus grave et son nombre, puis le nombre de contrôles non vérifiés s'il y en a, quelle qu'en soit la cause. Sans elle, un build peut paraître meilleur alors qu'il ne se monte pas. Avant l'arrivée du 017, la bande est absente.
- **Noms visibles** en haut pendant le défilement, à partir de 360 de large en police normale.
- **Police ≥ 130 %** : une colonne ; le nom du build est répété au-dessus de chaque valeur. Les noms en tête restent, l'un sous l'autre et non fixes, pour changer de build (PO, 2026-12-26).

| État | Affichage |
|---|---|
| Rôle vide non compté (PO, 2026-12-26) | « Non comptés dans le poids… : récepteur » sous le poids, comme dans les résultats |
| Prix affiché, pièces à choisir (PO, 2026-12-26) | « À choisir : … » sous le prix, après « Prix incomplet… » s'il y est ; même texte et même règle que la liste des builds. Les résultats ne changent pas |
| Poussée saisie pour d'autres pièces (PO, 2026-12-26) | `cal.poussee.saisie_a_verifier_court` sous « estimation d'après ta saisie », quand les résultats montrent leur avis. Petit, couleur de texte normale, sans icône ni orange : d'un seul côté, la couleur se lirait comme un moins bon résultat. Sans bouton : « Voir ce build » mène aux résultats. Même ligne dans le résumé sous les pièces, sous la mention de qualité |
| Aucun temps des deux côtés, style connu | Choix du style masqué, comme dans les résultats |
| Un seul build | `build.comparer.vide` et « Dupliquer ce build » : on change ensuite une pièce de la copie |
| Un build incomplet | Proposé dans la liste ; « Donnée manquante » dans sa colonne, « Voir ce build » pour le détail |
| Temps non calculé, sans donnée manquante | « Non calculé » ; la raison est dans les résultats du build |
| Aucun temps des deux côtés | Pas de texte de sécurité |
| Contrôles non vérifiés seulement | « 2 non vérifiés », en gris, jamais « 6 contrôles OK » seul |
| Noms identiques ou longs | 3 lignes puis « … » |
| Build supprimé entre-temps | Retour à la liste |

**Accessibilité** : lecture par bande, puis par colonne : « Poids total, Freestyle 5 pouces 6S, 697,2 grammes, estimation ». Toute réserve sous une valeur (poussée à vérifier, « Non comptés… », « À choisir… ») se lit à la fin, dans la même lecture.

**Critères d'acceptation**
- [ ] À 360 et 320, police normale : aucune valeur coupée ni superposée.
- [ ] À 320, police × 2 : tout s'empile, chaque valeur porte le nom de son build.
- [ ] Changer de style change les deux colonnes et aucun des deux builds.
- [ ] Aucune valeur n'est mise en avant par rapport à l'autre.

---

## 6. Textes

### 6.1 Déjà dans `fr.json`, repris tels quels
`cal.poids.*`, `cal.prix.*`, `cal.poussee.*`, `cal.rapport.*`, `cal.courant.*`, `cal.temps_vol.*`, `cal.style_vol.*`, `cal.etiquette.*`, `cal.qualite.*`, `cal.manquant.*`, `cal.donnee.*`, `cal.role.*`, `cal.niveau.*`, tous les textes de contrôle, `cal.lien.origine`, `commun.donnee_manquante`, `commun.fermer`.

### 6.2 Déjà rédigés, absents de `fr.json`
- `identite.md` §8 : `cal.rapport.titre`, `cal.poids.titre`, `cal.poids.detail`, `cal.prix.titre`, `cal.prix.sans_prix`, `cal.temps.titre`, `cal.temps.fourchette`, `cal.alertes.titre`, `cal.resume.*`, `cal.sujet.esc`, `.kv`, `.camera`, `cal.vide`, `commun.annuler`, `commun.erreur_enregistrement`.
- Fiche 004 : `cal.sujet.helice`, `.entraxe_moteur`, `.entraxe_pile`, `.elements`, `.decharge`.
- `maquettes-013-015.md` : `build.*`, `perso.valeur.invalide`.

### 6.3 Nouveaux ou modifiés

| Clé | Où | Texte exact |
|---|---|---|
| `cal.resume_compo.poids` | résumé de composition | Avec batterie |
| `cal.nav.pieces` | retour, en haut | Pièces |
| `cal.temps.duree_min_s` / `_min` / `_s` | bornes de la fourchette | {min} min {s} / {min} min / {s} s |
| `cal.bouton.choisir_pieces` | build incomplet | Choisir les pièces |
| `cal.manquant.ligne` | liste de ce qui manque | {role} : {donnee} |
| `cal.manquant.ligne_nom` | même liste, pièce choisie | {role} « {nom} » : {donnee} |
| `cal.manquant.piece_introuvable` (ajout du PO) | même liste, pièce introuvable | pièce introuvable |
| `cal.style_vol.a11y` (ajout du PO) | lecteur d'écran, groupe des trois styles | Style de vol |
| `cal.manquant.titre` | sous une valeur approchée ; sous une alerte, avant les données absentes | Il manque : |
| `cal.prix.aide` | aucun prix | Le prix payé s'ajoute dans la fiche de chaque pièce. |
| `cal.origine.section` | page des explications | {resultat} : {valeur} |
| `cal.poussee.bouton_saisir` | poussée inconnue, titre de la saisie | Saisir la poussée |
| `cal.poussee.lien_saisir` | page des explications | Saisir ma propre poussée |
| `cal.poussee.lien_changer` | une saisie existe | Changer la poussée saisie |
| `cal.poussee.utiliser` | bouton | Utiliser cette poussée |
| `cal.poussee.retirer` | lien, dans la saisie | Retirer ma valeur |
| `cal.poussee.saisie_rappel` | poussée à vérifier | Ta saisie : {poussee_g} g par moteur |
| `cal.poussee.saisie_a_verifier_court` (ajout du PO) | comparaison et résumé de composition, poussée à vérifier | À vérifier : poussée saisie pour d'autres pièces |
| `cal.poussee.garder` / `.changer` | boutons | La garder / La changer |
| `cal.sujet.kv_inconnu` | KV absent ou illisible | KV des moteurs |
| `cal.resume.en_attente` | ligne grise groupée | {n} contrôle non vérifié / {n} contrôles non vérifiés |
| `cal.resume.en_attente.aide` | sous cette ligne | Il attend des pièces que tu n'as pas encore choisies. / Ils attendent des pièces que tu n'as pas encore choisies. |
| `cal.alertes.remarque` | sous les contrôles OK | Remarque : {sujets} |
| `cal.alertes.pas_bloquant` (**modifié**) | fin de liste | Une alerte n'empêche jamais d'enregistrer ton build. Vérifie-la avant de monter tes pièces ou de voler. |
| `build.comparer` | bouton, menu « … » | Comparer avec un autre build |
| `build.comparer.choix` | titre de la liste | Comparer avec… |
| `build.comparer.titre` | titre de l'écran | Comparer |
| `build.comparer.poids` | bande | Poids total, avec batterie |
| `build.comparer.non_calcule` | temps sans valeur | Non calculé |
| `build.comparer.voir` | sous chaque colonne | Voir ce build |
| `build.comparer.voir.a11y` | lecteur d'écran (BUG-036, 2026-12-26) | Voir ce build : {nom} |
| `build.comparer.vide` | un seul build | Il te faut un deuxième build pour comparer. Duplique celui-ci, puis change une pièce de la copie. |
| `build.comparer.dupliquer` | bouton | Dupliquer ce build |
| `build.comparer.changer.a11y` (ajout accepté par le PO) | lecteur d'écran, nom en tête | {nom}, changer de build |
| `cal.nav.retour` | retour, en haut de la comparaison | Retour |
| `cal.rapport.a11y` | lecteur d'écran | Poussée sur poids : {valeur} pour 1, {etiquette}, {qualite} |
| `cal.temps.a11y` (ajout du PO) | lecteur d'écran | Temps de vol : de {min} à {max}, {qualite} |
| `cal.poussee.douteuse` (ajout du PO) | sous le champ, avertissement | Cette poussée paraît élevée pour ton build. Vérifie que c'est bien celle d'un seul moteur, et non le total des quatre. |
| `cal.temps_vol.tableau_incertain` (**modifié** par le PO) | page des explications | Estimation très approximative : deux calculs donnent des temps différents. Le premier part du tableau de poussée du moteur : {utilisable_pct} % des {capacite_mah} mAh de la batterie ÷ courant moyen de {courant_moyen_a} A (courant en vol stationnaire × {facteur} pour ce style de vol). Le second part du poids du quad et donne le haut de la fourchette. Rien ne dit lequel est le plus juste : prévois plutôt le bas. Le vent, la température, l'âge de la batterie, la vidéo et ton pilotage changent aussi le résultat. |

**Relus par le PO le 2026-12-25** : les autres textes du tableau sont acceptés tels quels. `cal.alertes.pas_bloquant` contenait « avant d'acheter », mot exclu depuis (D20) ; `identite.md` §8 est corrigé aussi.

---

## 7. À valider par le porteur

| # | Sujet | Recommandation | Autre option |
|---|---|---|---|
| R1 | Où vivent les résultats | **Écran à part, et résumé vivant en bas de la liste des pièces.** Garde la maquette 015 validée ; les deux chiffres qui changent sous les yeux suffisent pendant qu'on compose | Deux onglets dans le build, « Pièces » et « Résultats », sans résumé : un appui de moins pour le détail, mais rien ne bouge pendant le choix |
| R2 | Comparaison | **Côte à côte, sans gagnant** | Mettre en avant la meilleure valeur de chaque ligne : plus rapide à lire, mais trompeur quand les fourchettes se recouvrent |

## 8. Pour l'équipe

### Réponses du PO (2026-12-25) [P]
1. **Arrondi du temps** : accepté, vers le bas des deux côtés. Un bruit de calcul ne doit pas faire perdre 10 secondes : 3,5 min s'écrit « 3 min 30 ». Si les deux bornes deviennent égales, une seule valeur est affichée.
2. **Style d'un nouveau build** : « Freestyle », écrit à la création, visible et modifiable. Un build sans style garde `cal.temps_vol.style_manquant` : l'appli n'en choisit pas un après coup.
3. **`cal.temps_vol.securite` sans temps affiché** : masqué. « En permanence » veut dire : avec chaque temps affiché, sans dépliage ni délai. Sans temps, il n'y a aucun chiffre auquel se fier. Au moindre temps affiché, même d'un seul côté de la comparaison, la phrase est là.
4. **Poussée saisie peu plausible** : avertissement sans blocage, `cal.poussee.douteuse`. Il s'affiche si la saisie dépasse le double de la poussée du tableau pour ce build. Sans tableau : si le rapport poussée/poids dépasserait 15:1, ou si la saisie dépasse 4 000 g. Le seuil de 4 000 g seul ne verrait jamais l'erreur sur un whoop ou un 3,5 pouces.
5. **`cal.temps_vol.tableau_incertain`** : « des temps différents ». Le nombre du second calcul est aussi retiré : arrondi au dixième, il pouvait dépasser le haut affiché. Texte complet au §6.3.
6. **Contrôles en attente** sur une ligne : accepté, en gris, jamais « OK ». **Découpage** : accepté, sauf deux textes, corrigés au §4 (`cal.decharge.insuffisante` et `cal.helice.non_verifie_conseillee`). En plus, le rappel du haut signale aussi, en gris, tout contrôle non vérifié qui n'attend pas seulement une pièce (§3) : sans lui, l'absence de rappel ressemblerait à un OK.
7. **Compatibilité dans la comparaison** : accepté, CAL-6 complété. Les contrôles non vérifiés y sont toujours comptés, même à côté d'une alerte. La qualité de chaque estimation est écrite sous sa valeur.

**À reporter dans la planche** : rappel gris, les deux découpages corrigés, avertissement de poussée, nouveau `tableau_incertain` s'il y figure.

### Pour l'architecte
- « À vérifier » sur une poussée saisie demande de savoir pour quel moteur, quelle hélice et quel S elle a été entrée ou confirmée. Le build n'enregistre aujourd'hui que `poussee_saisie_g`.
- `tempsVol` ne rend pas l'explication du courant ; la page des explications appelle aussi `courantStationnaire`.

### Ordre des tickets
016 livre l'écran sans « Compatibilité » ni rappel ; 017 les ajoute aux deux endroits ; 018 ajoute les entrées « Comparer ».

### Calcul des exemples

| Build | Pièces qui changent | Avec / sans batterie | Rapport | Temps, freestyle |
|---|---|---|---|---|
| Freestyle 5 pouces 6S | Source One V6 5", XING2 2207 1855KV, 51466-3, F405 V4, BLS 55A, R-Line V6 6S 1300, GoPro et sangle 165 g | 697,2 / 494,2 g | 6 740 g, 9,67 | 3,52 à 6,11 min |
| Freestyle, moteurs 2306 | XING2 2306 1755KV, sans tableau de poussée | 700,8 / 497,8 g | manquant ; 9,42 avec 1 650 g saisis ; 0,91 avec 160 g | 1,98 à 5,93 min (repli) |
| Freestyle 5 pouces 4S | XING2 2207 2755KV, R-Line V5 4S 1300 | 650,2 / 494,2 g | 6 304 g, 9,70 | 2,12 à 3,68 min |
| Freestyle, Vapor-D5 | châssis Vapor-D5, BLS 35A Mini V2, Mini Toothless 3, sans divers | 581,4 / 378,4 g | 6 740 g, 11,59 | non montré |

Communs : Micro Toothless 3 (sauf mention), TX Ultra, ELRS Nano. En 4S, l'alerte orange est le KV : 2 755 pour un repère de 2 300 à 2 700.

### Non vérifié
Calculs faits à la main, à rejouer avec le moteur. Rendu de la planche, appareil, plein soleil, lecteur d'écran et police agrandie : aucun essai.
