# Maquettes 013 à 015 : catalogue, mes pièces, builds

État : **à valider par le porteur** (§6). Textes à relire par le `product-owner` (§5).
Planche : `docs/design/maquettes-013-015.html`. Style et composants : `docs/design/identite.md`.

Les poids, noms et comptes de la planche viennent de `src/catalogue/donnees` (version 2026.12.2). Sont inventés : « AIO whoop 5A », « Châssis imprimé 3,5 pouces », les divers, les valeurs corrigées et les noms de builds.

---

## 1. Règles communes

- **Poids toujours à l'unité** : « 32,5 g » pour un moteur. Dans un build : « 4 × 31,6 g ».
- **Ligne de pièce** : nom, puis marque et une donnée utile au plus (moteur : S accepté ; ESC : courant ; batterie : S et mAh ; châssis : taille d'hélice ; caméra : format). Donnée absente : rien dans la liste, le manque est dit dans la fiche.
- **Origine** : « Ma pièce » pour une pièce ajoutée, crayon + « Corrigée par toi » pour une correction. Une pièce du catalogue n'a pas de mention.
- **Pièce corrigée** : elle remplace la pièce d'origine dans les listes, jamais les deux.
- **Hors ligne** : tout marche ; seul le lien vers la page source demande du réseau.
- **Chargement** : données locales, aucun indicateur sous 300 ms.
- **Mode terrain** : mêmes positions, commandes et champs cernés. Un seul exemple sur la planche.
- **Police agrandie (≥ 130 %)** : la valeur de droite passe sous le libellé. **320 px** : même mise en page, les noms passent sur plusieurs lignes, jamais coupés dans une fiche ; « … » après 3 lignes dans une liste.
- **Lecteur d'écran** : une ligne se lit d'un bloc (« XING2 2306 1755KV, iFlight, corrigée par toi, 33,1 grammes »). Le « i » se lit « Voir la fiche de… ».

## 2. Catalogue (013)

**Problème** : retrouver une pièce parmi environ 200 sans connaître tous les termes.

- **Accueil** : recherche dans tout le catalogue, « Mes pièces », puis les 9 catégories avec leur nombre. Dès la première lettre, les résultats remplacent les catégories, groupés par catégorie.
- **Catégorie** : recherche sur le nom ou la marque, sans accents ni casse, chaque mot compte (`rechercher` du ticket 005). Tri par nom. Filtre **taille du quad** (`classes`) : toutes, 5 pouces, 3,5 pouces, whoop 65 mm, whoop 75 mm ; dernier choix gardé.
- Une pièce ajoutée par le pilote n'a pas de taille : elle s'affiche **toujours**, quel que soit le filtre.
- **Fiche** : nom, poids, caractéristiques de la catégorie, source, « Corriger cette pièce ». Carte tout-en-un : ligne « Intègre aussi : ESC, VTX, récepteur ».

| État | Affichage |
|---|---|
| Aucun résultat | Message ; « Ajouter cette pièce » (nom et catégorie déjà remplis) ; « Chercher dans toutes les tailles » seulement si un filtre est actif |
| Catégorie vide | Même écran, sans l'action sur les tailles |
| Donnée manquante | Icône et « Donnée manquante » sur sa ligne, avec la conséquence si elle bloque un calcul. Seulement pour les données utiles à un calcul ou à un contrôle |
| Source de type boutique ou mesure | « Page d'une boutique » ou « Mesure faite à l'atelier » à la place de « Fiche du fabricant » |
| Pièce retirée du catalogue | Absente des listes ; sa fiche s'ouvre depuis un ancien build, avec `cat.fiche.retiree` |
| Lien sans réseau | Le navigateur du téléphone affiche son erreur ; la fiche reste ouverte |
| Erreur de lecture du catalogue | `cat.erreur` et « Réessayer » |

**Critères** : « xing 2306 » trouve les 3 moteurs iFlight 2306 ; aucune donnée absente n'apparaît comme 0 ou vide ; la source et sa date sont sur chaque fiche ; tout fonctionne en mode avion.

## 3. Mes pièces (014)

**Problème** : ajouter une pièce en moins d'une minute, sans mentir sur ce qu'on ne sait pas.

- **Ajouter** : catégorie, nom et poids obligatoires ; le reste derrière « Ajouter », adapté à la catégorie. Changer de catégorie garde nom, poids, marque et prix. Le tableau de poussée ne se saisit pas ici : le pilote entre une poussée dans son build (ticket 016).
- **Cartes tout-en-un** : cases « Cette carte intègre aussi » pour FC (ESC, VTX, récepteur) et VTX (caméra). « Courant continu par moteur » n'apparaît que si « ESC » est coché ; le format de caméra, que si « Caméra » est coché.
- **Corriger** : poids et prix d'abord, les autres valeurs se touchent pour être modifiées. Sous chaque valeur changée : la valeur du catalogue et « Rétablir ». Une valeur manquante peut être complétée. Toutes les valeurs rétablies et aucun prix : la correction disparaît.
- **Enregistrement** : par le bouton. « Annuler » avec des saisies demande confirmation. Si l'appli se ferme, la saisie en cours est retrouvée.
- **Retirer** : dans la fiche d'une pièce ajoutée. Encore utilisée : elle quitte les listes, mais les builds et quads la gardent.

| État | Affichage |
|---|---|
| Vide | Message et « Ajouter une pièce » |
| Champ obligatoire vide | Contour rouge, icône et message sous le champ ; l'écran remonte au premier champ en erreur. Le bouton reste actif |
| Poids à 0, négatif ou illisible | `perso.poids.invalide` |
| Valeur peu plausible | `perso.valeur.douteuse`, sans bloquer |
| Même nom et même catégorie | `perso.nom.existe`, sans bloquer |
| Erreur d'enregistrement | `commun.erreur_enregistrement` |

**Critères** : une pièce s'enregistre avec les 3 champs obligatoires seuls ; la valeur d'origine reste visible après correction ; une carte avec « ESC » coché couvre le rôle ESC dans un build ; les virgules et les points sont acceptés dans les nombres.

## 4. Builds (015)

**Problème** : composer dans n'importe quel ordre, s'arrêter et reprendre, sans perte.

- **Liste** : dernier modifié d'abord. Troisième ligne : « À choisir : … » ou « Toutes les pièces sont choisies ». Au-delà de 4 rôles : « À choisir : 7 pièces ». Aucun résultat calculé ici avant le ticket 016.
- **Créer** : « Nouveau build » ouvre un build nommé à la date du jour (« Build du 25 déc. », puis « Build du 25 déc. 2 »). Quitté sans pièce ni nom changé, il est effacé.
- **Composer** : un rôle par ligne, ordre fixe. Rôle vide : « Choisir ». Rôle rempli : toute la ligne ouvre le choix, pièce actuelle marquée « Dans ce build ». Moteurs et hélices : × 4 d'office.
- **Choisir** : un appui choisit et revient. Le « i » ouvre la fiche, avec « Choisir pour ce build » en bouton principal. Pièce remplacée : confirmation avec « Annuler » pendant 6 s.
- **Divers** : nom et poids, autant de lignes que voulu.
- **Menu « … »** : renommer, dupliquer, supprimer. Supprimer demande confirmation : c'est définitif. Un quad déjà validé n'est pas touché.
- **Voir les résultats** : actif même si le build est incomplet ; l'écran suivant dit ce qui manque. Le bouton arrive avec le ticket 016.

**Une pièce, plusieurs rôles** (ADR 0011)
- Le rôle couvert affiche « Intégré à « … » » avec une coche ; il n'est pas « à choisir » et n'affiche pas de poids.
- Toucher cette ligne permet d'en poser un à part. Les deux poids comptent, et une note le dit, avec « Retirer… ». L'appli ne retire jamais rien d'elle-même.
- Retirer la carte : les rôles qu'elle couvrait repassent à « Choisir ».
- Choix d'un ESC, d'un VTX ou d'un récepteur : une ligne rappelle que les cartes tout-en-un sont dans « FC ». Pour une caméra : dans « VTX ».

| État | Affichage |
|---|---|
| Aucun build | Message et « Nouveau build » |
| Pièce introuvable | `build.piece.introuvable` sur la ligne, avec « Choisir » ; le reste du build est intact |
| Pièce retirée du catalogue | Gardée dans le build, `cat.fiche.retiree` dans sa fiche |
| Choix sans résultat | Comme au catalogue ; la pièce créée est aussitôt choisie |
| Erreur d'enregistrement | `commun.erreur_enregistrement`, l'ancienne pièce reste |
| Nom long | 2 lignes puis « … » dans la liste ; en entier dans le build |

**Critères** : fermer l'appli brutalement juste après un choix ne perd rien ; un build vide ou incomplet s'enregistre ; une carte FC + ESC + VTX laisse seulement les autres rôles à choisir et compte une fois ; aucune zone tactile sous 48 × 48.

---

## 5. Textes nouveaux

Réutilisés tels quels : `cal.role.*`, `cal.donnee.*`, `cal.plage.*`, `cal.entraxe`, `cal.format_camera.*`, `commun.annuler`, `commun.ajouter`, `commun.reessayer`, `commun.donnee_manquante`, `commun.erreur_enregistrement`.

| Clé | Texte proposé |
|---|---|
| `cat.titre` | Catalogue |
| `cat.recherche` | Nom ou marque |
| `cat.recherche.effacer.a11y` | Effacer la recherche |
| `cat.categorie.chassis` / `.moteur` / `.helice` | Châssis / Moteurs / Hélices |
| `cat.categorie.esc` / `.fc` / `.batterie` | ESC / FC et cartes tout-en-un / Batteries |
| `cat.categorie.camera` / `.vtx` / `.recepteur` | Caméras / VTX / Récepteurs |
| `cat.filtre.quad` | Quad : {taille} |
| `cat.taille.toutes` / `.5po` / `.3_5po` / `.65mm` / `.75mm` | toutes tailles / 5 pouces / 3,5 pouces / whoop 65 mm / whoop 75 mm |
| `cat.nombre` | {n} pièce / {n} pièces |
| `cat.vide.titre` | Aucune pièce trouvée |
| `cat.vide.texte` | Vérifie l'orthographe ou ajoute ta propre pièce. |
| `cat.vide.texte_filtre` | Vérifie l'orthographe, cherche dans toutes les tailles, ou ajoute ta propre pièce. |
| `cat.vide.ajouter` | Ajouter cette pièce |
| `cat.vide.toutes_tailles` | Chercher dans toutes les tailles |
| `cat.erreur` | Impossible d'afficher le catalogue. Réessaie. |
| `cat.fiche.poids_unite` | Poids d'une seule pièce |
| `cat.fiche.poids_moteur` / `.poids_helice` | Poids d'un seul moteur / Poids d'une seule hélice |
| `cat.fiche.poussee` | Tableau de poussée |
| `cat.fiche.poussee_manquante` | Pour ce moteur, tu devras saisir la poussée toi-même dans ton build. |
| `cat.fiche.integre` | Intègre aussi : {roles} |
| `cat.fiche.source` | Source |
| `cat.fiche.source_fabricant` | Fiche du fabricant, vérifiée le {date}. |
| `cat.fiche.source_boutique` | Page d'une boutique, vérifiée le {date}. |
| `cat.fiche.source_mesure` | Mesure faite à l'atelier le {date}. |
| `cat.fiche.source_ouvrir` | Ouvrir {site} |
| `cat.fiche.corriger` | Corriger cette pièce |
| `cat.fiche.retiree` | Cette pièce n'est plus dans le catalogue. Tes builds la gardent. |
| `cat.fiche.voir.a11y` | Voir la fiche de {nom} |
| `perso.titre` | Mes pièces |
| `perso.vide.titre` | Rien ici pour l'instant |
| `perso.vide.texte` | Ajoute une pièce absente du catalogue. Celles que tu corriges apparaîtront ici aussi. |
| `perso.ajouter` | Ajouter une pièce |
| `perso.mention.ajoutee` / `.corrigee` | Ma pièce / Corrigée par toi |
| `perso.champ.categorie` / `.nom` / `.marque` | Catégorie / Nom / Marque |
| `perso.champ.poids` | Poids d'une seule pièce |
| `perso.champ.prix` | Prix payé pour une seule pièce |
| `perso.categorie.manquante` | Choisis une catégorie. |
| `perso.nom.manquant` | Donne un nom à cette pièce. |
| `perso.poids.manquant` | Entre le poids : sans lui, le poids total de tes builds serait faux. |
| `perso.poids.invalide` | Entre un poids en grammes, plus grand que 0. |
| `perso.valeur.douteuse` | Cette valeur paraît inhabituelle. Vérifie l'unité et la virgule. |
| `perso.nom.existe` | Tu as déjà une pièce avec ce nom. |
| `perso.integre.titre` | Cette carte intègre aussi |
| `perso.facultatif.titre` | Facultatif |
| `perso.facultatif.aide` | Utile aux calculs et aux contrôles. Laisse vide si tu ne sais pas. |
| `perso.champ.courant_par_moteur` | Courant continu par moteur |
| `perso.enregistrer` | Enregistrer la pièce |
| `perso.corriger.titre` | Corriger |
| `perso.corriger.aide` | Tu corriges ta copie. Le catalogue garde ses valeurs. |
| `perso.corriger.origine` | Catalogue : {valeur} |
| `perso.corriger.retablir` | Rétablir |
| `perso.corriger.autres` | Autres valeurs |
| `perso.corriger.enregistrer` | Enregistrer la correction |
| `perso.corriger.effet` | Utilisée dans {n} build : ses calculs suivront. Tes fiches quad ne changent pas. / Utilisée dans {n} builds : leurs calculs suivront. Tes fiches quad ne changent pas. |
| `perso.abandon` | Abandonner tes saisies ? |
| `perso.retirer` | Retirer de mes pièces |
| `perso.retirer.aide` | Elle ne sera plus proposée. Les builds et les quads qui l'utilisent la gardent. |
| `build.titre` | Builds |
| `build.vide.titre` | Compose ton premier quad |
| `build.vide.texte` | Choisis tes pièces : l'appli te dit si l'ensemble tient la route, avant d'acheter. |
| `build.nouveau` | Nouveau build |
| `build.nom_provisoire` | Build du {date} |
| `build.modifie` | Modifié {quand} |
| `build.a_choisir` | À choisir : {roles} |
| `build.a_choisir_nombre` | À choisir : {n} pièces |
| `build.pieces_choisies` | Toutes les pièces sont choisies |
| `build.choisir` | Choisir |
| `build.choisir.a11y` | Choisir : {role} |
| `build.choix.titre.*` | Choisir le châssis / les moteurs / les hélices / le FC / l'ESC / la batterie / la caméra / le VTX / le récepteur |
| `build.choix.dans_ce_build` | Dans ce build |
| `build.choix.ma_piece` | Ajouter ma pièce |
| `build.choix.valider` | Choisir pour ce build |
| `build.choix.rappel_esc` | Ta carte fait FC et ESC ? Choisis-la dans « FC » : l'ESC sera compté avec. |
| `build.choix.rappel_vtx` / `.rappel_recepteur` | Ta carte FC intègre un VTX ? Choisis-la dans « FC » : il sera compté avec. / Même texte avec « un récepteur » |
| `build.choix.rappel_camera` | Ton VTX est vendu avec sa caméra ? Choisis-le dans « VTX » : elle sera comptée avec. |
| `build.choix.retirer.*` | Retirer {l'ESC, le châssis…} de ce build |
| `build.integre` | Intégré à « {piece} » |
| `build.doublon.*` | « {piece} » intègre déjà {un récepteur, un ESC…}. Les deux sont à bord : les deux poids comptent. |
| `build.doublon.retirer` | Retirer « {piece} » |
| `build.remplace.*` | {Rôle} remplacé (accordé : « ESC remplacé », « Hélices remplacées ») |
| `build.piece.introuvable` | Pièce introuvable. Choisis-en une autre. |
| `build.divers.aide` | Vis, sangle, antenne, GoPro… |
| `build.divers.ajouter` | Ajouter un divers |
| `build.divers.nom` / `.poids` | Nom / Poids |
| `build.divers.valider` | Ajouter au build |
| `build.resultats` | Voir les résultats |
| `build.menu.renommer` / `.dupliquer` / `.supprimer` | Renommer / Dupliquer / Supprimer |
| `build.supprimer.question` | Supprimer « {nom} » ? C'est définitif. Tes fiches quad ne changent pas. |

Les clés en `.*` ont une entrée par rôle, pour que les articles et les accords soient justes : ne pas composer ces phrases dans le code.

---

## 6. À trancher par le porteur

| # | Sujet | Proposition par défaut | Autre option |
|---|---|---|---|
| M1 | Entrée du catalogue | **Recherche et liste des catégories** : lisible, rien à faire défiler de côté | Toutes les pièces d'emblée, avec une rangée de filtres |
| M2 | Portée d'une correction | **Tous les builds qui utilisent la pièce**, jamais les fiches quad (« sa valeur passe avant celle du catalogue », besoins §3) | Seulement les prochains builds |
| M3 | Création d'un build | **Tout de suite, avec un nom provisoire** | Demander le nom d'abord |

## 7. Pour l'équipe

- **M2, côté données** : un build renvoie à l'identifiant du catalogue. Il faut décider où la correction est appliquée (à la lecture, ou en changeant la référence des builds) : `architecte`, avant le ticket 014.
- **Saisie en cours retrouvée après fermeture** (§3) : demande un brouillon enregistré, à chiffrer par l'`architecte`.
- **Remarques du catalogue** : certaines contiennent des noms de champs (« s_max 6 déduit de… »). Elles s'affichent dans la fiche : à réécrire en français simple dans les données. La planche montre une version réécrite.
- **Résultats de recherche** : `rechercher` ne lit que le catalogue ; il faut y joindre les pièces du pilote.
- **Non vérifié** : rendu de la planche à 320, 360 et 412 px, essai sur appareil, police agrandie.
