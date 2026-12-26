# Maquettes 013 à 015 : catalogue, mes pièces, builds

État : **validées par le porteur le 2026-12-25** (« Ok pour tous »), avec les choix du §6. Textes relus et corrigés par le `product-owner` le 2026-12-25 (§5).
Planche : `docs/design/maquettes-013-015.html`. Style et composants : `docs/design/identite.md`. Fiches : `docs/tickets/013-catalogue.md`, `014-mes-pieces.md`, `015-composer-build.md`.

Les poids, noms et comptes de la planche viennent de `src/catalogue/donnees` (version 2026.12.2). Sont inventés : « AIO whoop 5A », « Châssis imprimé 3,5 pouces », les divers, les valeurs corrigées et les noms de builds.

---

## 1. Règles communes

- **Poids toujours à l'unité** : « 32,5 g » pour un moteur. Dans un build : « 4 × 31,6 g ». Pour un moteur ou une hélice, le libellé le dit partout, aussi dans les formulaires : une erreur de × 4 fausse tout le calcul.
- **Ligne de pièce** : nom, puis marque et une donnée utile au plus (moteur : S accepté ; ESC : courant ; batterie : S et mAh ; châssis : taille d'hélice ; caméra : format ; carte tout-en-un : `cat.fiche.integre`). Donnée absente : rien dans la liste, le manque est dit dans la fiche.
- **Origine** : « Ma pièce » pour une pièce ajoutée, crayon + « Corrigée par toi » pour une correction. Une pièce du catalogue n'a pas de mention.
- **Pièce corrigée** : elle remplace la pièce d'origine dans les listes, jamais les deux.
- **Hors ligne** : tout marche ; seul le lien vers la page source demande du réseau.
- **Chargement** : données locales, aucun indicateur sous 300 ms.
- **Mode terrain** : mêmes positions, commandes et champs cernés. Un seul exemple sur la planche.
- **Police agrandie (≥ 130 %)** : la valeur de droite passe sous le libellé. **320 px** : même mise en page, les noms passent sur plusieurs lignes, jamais coupés dans une fiche ; « … » après 3 lignes dans une liste.
- **Lecteur d'écran** : une ligne se lit d'un bloc (« XING2 2306 1755KV, iFlight, corrigée par toi, 33,1 grammes »). Le « i » se lit « Voir la fiche de… ».

## 2. Catalogue (013)

**Problème** : retrouver une pièce parmi environ 450 au départ et jusqu'à 1 500 (D17), sans connaître tous les termes.

- **Accueil** : recherche dans tout le catalogue, « Mes pièces », puis les 9 catégories avec leur nombre. Dès la première lettre, les résultats remplacent les catégories, groupés par catégorie.
- **Catégorie** : recherche sur le nom ou la marque, sans accents ni casse, chaque mot compte (`rechercher` du ticket 005). Tri par nom. Filtre **taille du quad** (`classes`) : toutes, 5 pouces, 3,5 pouces, whoop 65 mm, whoop 75 mm. Au premier lancement : toutes tailles ; ensuite, dernier choix gardé.
- Une pièce ajoutée par le pilote n'a pas de taille : elle s'affiche **toujours**, quel que soit le filtre.
- **Fiche** : nom, poids, caractéristiques de la catégorie, source, réserves éventuelles (§8), « Corriger cette pièce ». Carte tout-en-un : ligne « Intègre aussi : ESC, VTX, récepteur ».
- **Fiche d'une pièce corrigée** (non dessinée) : la valeur du pilote en premier, « Catalogue : 32,5 g » dessous, la mention « Corrigée par toi », la source du catalogue inchangée. **Fiche d'une pièce ajoutée** (non dessinée) : `cat.fiche.source_perso` à la place de la source, puis « Modifier cette pièce » et « Retirer de mes pièces ».

| État | Affichage |
|---|---|
| Aucun résultat | Message ; « Ajouter cette pièce » en un appui (nom repris ; catégorie aussi, sauf depuis l'accueil) ; « Chercher dans toutes les tailles » seulement si un filtre est actif |
| Résultats, mais pas la bonne pièce (non dessiné) | `cat.liste.ajouter` en fin de liste, même effet |
| Rien pour cette taille, sans texte cherché | `cat.vide.texte_taille`, mêmes actions |
| Donnée manquante | Icône et « Donnée manquante » sur sa ligne, avec la conséquence si elle bloque un calcul. Seulement pour les données utiles à un calcul ou à un contrôle |
| Source de type boutique ou mesure | « Page d'une boutique » ou « Mesurée par l'équipe » à la place de « Fiche du fabricant » |
| Pièce retirée du catalogue | Absente des listes ; sa fiche s'ouvre depuis un ancien build, avec `cat.fiche.retiree` |
| Lien sans réseau | Le navigateur du téléphone affiche son erreur ; la fiche reste ouverte |
| Erreur de lecture du catalogue | `cat.erreur` et « Réessayer » |

**Critères** : « xing 2306 » trouve les 3 moteurs iFlight 2306 ; aucune donnée absente n'apparaît comme 0 ou vide ; la source et sa date sont sur chaque fiche ; tout fonctionne en mode avion.

## 3. Mes pièces (014)

**Problème** : ajouter une pièce en moins d'une minute, sans mentir sur ce qu'on ne sait pas.

- **Ajouter** : catégorie, nom et poids obligatoires ; le reste derrière « Ajouter », adapté à la catégorie. Changer de catégorie garde nom, poids, marque et prix. Le tableau de poussée ne se saisit pas ici : le pilote entre une poussée dans son build (ticket 016).
- **Modifier** une pièce ajoutée : même formulaire, déjà rempli.
- **Cartes tout-en-un** : cases « Cette carte intègre aussi » pour FC (ESC, VTX, récepteur) et VTX (caméra). « Courant continu par moteur » n'apparaît que si « ESC » est coché ; le format de caméra, que si « Caméra » est coché.
- **Corriger** : poids et prix d'abord, les autres valeurs se touchent pour être modifiées. Sous chaque valeur changée : la valeur du catalogue et « Rétablir ». Une valeur manquante peut être complétée. Toutes les valeurs rétablies et aucun prix : la correction disparaît.
- **Enregistrement** : par le bouton. « Annuler » avec des saisies demande confirmation. Si l'appli se ferme, la saisie en cours est retrouvée.
- **Retirer** : dans la fiche d'une pièce ajoutée. Encore utilisée : elle quitte les listes, mais les builds et quads la gardent. Confirmation avec « Annuler » pendant 6 s.

| État | Affichage |
|---|---|
| Vide | Message et « Ajouter une pièce » |
| Champ obligatoire vide | Contour rouge, icône et message sous le champ ; l'écran remonte au premier champ en erreur. Le bouton reste actif |
| Poids à 0, négatif ou illisible | `perso.poids.invalide` |
| Autre nombre à 0, négatif ou illisible | `perso.valeur.invalide` ; pour un prix, 0 est accepté : `perso.prix.invalide` ; taille de moteur, nombre d'éléments et de pales ont leur propre message |
| Entraxe avec un seul côté rempli | `perso.entraxe.incomplet` |
| Valeur démesurée | `perso.valeur.hors_limites`, enregistrement refusé |
| Pièce déjà dans un build | La catégorie ne change plus : `perso.categorie.bloquee` |
| Minimum plus grand que le maximum | `perso.plage.inversee` |
| Valeur peu plausible | `perso.valeur.douteuse`, sans bloquer |
| Même nom et même catégorie | `perso.nom.existe`, sans bloquer |
| Pièce abîmée, illisible | `perso.illisible` en tête de liste ; les autres s'affichent |
| Erreur de lecture | `perso.erreur` et « Réessayer » |
| Erreur d'enregistrement | `commun.erreur_enregistrement` |

**Critères** : une pièce s'enregistre avec les 3 champs obligatoires seuls ; la valeur d'origine reste visible après correction ; une carte avec « ESC » coché couvre le rôle ESC dans un build ; les virgules et les points sont acceptés dans les nombres.

## 4. Builds (015)

**Problème** : composer dans n'importe quel ordre, s'arrêter et reprendre, sans perte.

- **Liste** : dernier modifié d'abord. Troisième ligne : « À choisir : … » ou « Toutes les pièces sont choisies ». Au-delà de 4 rôles : « À choisir : 7 pièces ». Aucun résultat calculé ici avant le ticket 016.
- **Créer** : « Nouveau build » ouvre un build nommé à la date du jour (« Build du 25 déc. », puis « Build du 25 déc. (2) »). Quitté sans pièce ni nom changé, il est effacé.
- **Composer** : un rôle par ligne, ordre fixe. Rôle vide : « Choisir ». Rôle rempli : toute la ligne ouvre le choix, pièce actuelle marquée « Dans ce build ». Moteurs et hélices : × 4 d'office.
- **Choisir** : un appui choisit et revient. Le « i » ouvre la fiche, avec « Choisir pour ce build » en bouton principal. Pièce remplacée ou retirée : confirmation avec « Annuler » pendant 6 s.
- **Divers** : nom et poids, autant de lignes que voulu. Toucher une ligne la modifie ou la retire.
- **Menu « … »** : renommer, dupliquer, supprimer. Supprimer demande confirmation : c'est définitif. Un quad déjà validé n'est pas touché.
- **Voir les résultats** : actif même si le build est incomplet ; l'écran suivant dit ce qui manque. Le bouton arrive avec le ticket 016.

**Une pièce, plusieurs rôles** (ADR 0011)
- Le rôle couvert affiche « Intégré à « … » » avec une coche ; il n'est pas « à choisir » et n'affiche pas de poids.
- Toucher cette ligne permet d'en poser un à part. Les deux poids comptent, et une note le dit, avec « Retirer… ». L'appli ne retire jamais rien d'elle-même.
- Retirer la carte : les rôles qu'elle couvrait repassent à « Choisir ».
- Choix d'un ESC, d'un VTX ou d'un récepteur : une ligne rappelle que les cartes tout-en-un sont dans « FC ». Pour une caméra : dans « VTX ». Pour le FC, l'ESC et le VTX, elle explique aussi le sigle (PO, 2026-12-26).

| État | Affichage |
|---|---|
| Aucun build | Message (`cal.liste.vide`) et « Nouveau build » |
| Pièce introuvable | `build.piece.introuvable` sur la ligne, avec « Choisir » ; le reste du build est intact |
| Pièce retirée du catalogue | Gardée dans le build, `cat.fiche.retiree` dans sa fiche |
| Choix sans résultat | Comme au catalogue ; la pièce créée est aussitôt choisie |
| Erreur de lecture | `build.erreur` et « Réessayer » |
| Erreur d'enregistrement | `commun.erreur_enregistrement`, l'ancienne pièce reste |
| Nom long | 2 lignes puis « … » dans la liste ; en entier dans le build |

**Critères** : fermer l'appli brutalement juste après un choix ne perd rien ; un build vide ou incomplet s'enregistre ; une carte FC + ESC + VTX laisse seulement les autres rôles à choisir et compte une fois ; aucune zone tactile sous 48 × 48.

---

## 5. Textes exacts, relus par le PO le 2026-12-25

Réutilisés tels quels : `cal.role.*` (dans une phrase), `cal.plage.*`, `cal.entraxe`, `cal.format_camera.*`, `cal.liste.titre` et `cal.liste.vide` (ticket 012), `commun.annuler`, `commun.ajouter`, `commun.reessayer`, `commun.donnee_manquante`, `commun.erreur_enregistrement`.

Préfixes : `cat.` catalogue, `perso.` mes pièces, `build.` composition d'un build. `cal.` garde les résultats et la liste des builds. Une clé qui a aussi un `.aide` ou un `.a11y` s'écrit à plat, comme `bat.etat.a_surveiller.aide`. Les textes « {n} pièce / {n} pièces » suivent le pluriel d'i18next.

### 5.1 Catalogue

| Clé | Texte exact |
|---|---|
| `cat.titre` | Catalogue |
| `cat.recherche` | Nom ou marque |
| `cat.recherche.effacer.a11y` | Effacer la recherche |
| `cat.categorie.chassis` / `.moteur` / `.helice` | Châssis / Moteurs / Hélices |
| `cat.categorie.esc` / `.fc` / `.batterie` | ESC / FC et cartes tout-en-un / Batteries |
| `cat.categorie.camera` / `.vtx` / `.recepteur` | Caméras / VTX / Récepteurs |
| `cat.type.*` (sous le nom, dans la fiche) | Châssis / Moteur / Hélice / ESC / FC / Batterie / Caméra / VTX / Récepteur |
| `cat.filtre.quad` | Quad : {taille} |
| `cat.taille.toutes` / `.5po` / `.3_5po` / `.3po` / `.2_5po` / `.2po` / `.65mm` / `.75mm` | toutes tailles / 5 pouces / 3,5 pouces / 3 pouces / 2,5 pouces / 2 pouces / whoop 65 mm / whoop 75 mm |
| `cat.nombre` | {n} pièce / {n} pièces |
| `cat.vide.titre` | Aucune pièce trouvée |
| `cat.vide.texte` | Vérifie l'orthographe ou ajoute ta propre pièce. |
| `cat.vide.texte_filtre` | Vérifie l'orthographe, cherche dans toutes les tailles, ou ajoute ta propre pièce. |
| `cat.vide.texte_taille` | Le catalogue n'a rien ici pour cette taille de quad. Cherche dans toutes les tailles, ou ajoute ta propre pièce. |
| `cat.vide.ajouter` | Ajouter cette pièce |
| `cat.vide.toutes_tailles` | Chercher dans toutes les tailles |
| `cat.liste.ajouter` | Ta pièce n'est pas là ? Ajoute-la. |
| `cat.erreur` | Impossible d'afficher le catalogue. Réessaie. |
| `cat.poids.unite` / `.moteur` / `.helice` | Poids / Poids d'un seul moteur / Poids d'une seule hélice |
| `cat.poids.a11y` (lecteur d'écran) | {n} gramme / {n} grammes |
| `cat.fiche.poussee` | Tableau de poussée |
| `cat.fiche.poussee_connue` | Disponible |
| `cat.fiche.poussee_manquante` | Sans ce tableau, l'appli ne connaît pas la poussée : tu pourras la saisir dans ton build. Le temps de vol sera très approximatif. |
| `cat.fiche.integre` | Intègre aussi : {roles} |
| `cat.fiche.source` | Source |
| `cat.fiche.source_fabricant` | Fiche du fabricant, consultée le {date}. |
| `cat.fiche.source_boutique` | Page d'une boutique, consultée le {date}. |
| `cat.fiche.source_mesure` | Mesurée par l'équipe d'Atelier FPV le {date}. |
| `cat.fiche.source_perso` | Valeurs entrées par toi. |
| `cat.fiche.source_ouvrir` | Voir la source ({site}) |
| `cat.fiche.corriger` | Corriger cette pièce |
| `cat.fiche.retiree` | Cette pièce n'est plus proposée dans le catalogue. Les builds qui l'utilisent la gardent. |
| `cat.fiche.voir.a11y` | Voir la fiche de {nom} |

**Libellés des caractéristiques**, communs à la fiche, à l'ajout et à la correction :

| Clé `cat.champ.…` | Texte exact |
|---|---|
| `helice_max_po` / `helice_conseillee_po` | Hélice maximale annoncée / Taille d'hélice annoncée |
| `entraxe_moteur_mm` | Entraxe des trous moteur |
| `entraxes_pile_mm` | Entraxe de la pile FC/ESC |
| `formats_camera` / `format` | Tailles de caméra acceptées / Taille de la caméra |
| `taille` / `kv` / `courant_max_a` | Taille / KV / Courant maximal |
| `diametre_po` / `pas_po` / `pales` | Diamètre / Pas / Nombre de pales |
| `courant_continu_a` | Courant continu par moteur |
| `entraxe_mm` | Entraxe de fixation |
| `plage_s` / `tension` | Batteries acceptées / Alimentation |
| `s` / `capacite_mah` / `c` | Nombre d'éléments (S) / Capacité / Taux de décharge (C) |
| `chimie` | Type de batterie |

Pour un moteur, `entraxe_mm` s'affiche avec `cat.champ.entraxe_moteur_mm`.

### 5.2 Mes pièces

| Clé | Texte exact |
|---|---|
| `perso.titre` | Mes pièces |
| `perso.vide.titre` | Rien ici pour l'instant |
| `perso.vide.texte` | Ajoute une pièce absente du catalogue. Celles que tu corriges apparaîtront ici aussi. |
| `perso.erreur` | Impossible d'afficher tes pièces. Réessaie. |
| `perso.erreur_catalogue` (le catalogue reste visible : accueil, catégorie, fiche) | Impossible de lire tes pièces et tes corrections. Les valeurs affichées sont celles du catalogue. Réessaie. |
| `perso.illisible` | {n} pièce est abîmée et ne peut pas être affichée. / {n} pièces sont abîmées et ne peuvent pas être affichées. |
| `perso.ajouter` / `perso.modifier` | Ajouter une pièce / Modifier cette pièce |
| `perso.mention.ajoutee` / `.corrigee` | Ma pièce / Corrigée par toi |
| `perso.champ.categorie` / `.nom` / `.marque` | Catégorie / Nom / Marque |
| `perso.champ.minimum` / `.maximum` / `.largeur` / `.longueur` | Minimum / Maximum / Largeur / Longueur |
| `perso.champ.prix` / `.prix_moteur` / `.prix_helice` | Prix payé / Prix payé pour un seul moteur / Prix payé pour une seule hélice |
| `perso.champ.prix.aide_lot` (moteur, hélice) | Achetés par lot ? Divise le prix du lot par le nombre de pièces. |
| `perso.champ.continu.aide` (courant de l'ESC, C de la batterie) | Prends la valeur continue, pas la pointe (« burst »). |
| `perso.categorie.manquante` | Choisis une catégorie. |
| `perso.categorie.bloquee` (pièce dans au moins un build) | Cette pièce est utilisée dans un build : sa catégorie ne peut plus changer. Pour une autre catégorie, ajoute une nouvelle pièce. |
| `perso.nom.manquant` | Donne un nom à cette pièce. |
| `perso.poids.manquant` | Entre le poids : sans lui, l'appli ne peut pas calculer le poids total de tes builds. |
| `perso.poids.invalide` | Entre un poids en grammes, plus grand que 0. |
| `perso.prix.invalide` | Entre un prix en euros, 0 ou plus. |
| `perso.valeur.invalide` | Entre un nombre plus grand que 0. |
| `perso.taille.invalide` | Entre la taille en 4 chiffres, par exemple 2207 ou 2306,5. |
| `perso.elements.invalide` | Entre un nombre entier d'éléments, 1 ou plus. |
| `perso.pales.invalide` | Entre un nombre entier de pales, 2 ou plus. |
| `perso.entraxe.incomplet` | Entre la largeur et la longueur. |
| `perso.plage.inversee` | Le minimum est plus grand que le maximum. |
| `perso.valeur.douteuse` (avertissement seulement) | Cette valeur paraît inhabituelle. Vérifie l'unité et la virgule. |
| `perso.valeur.hors_limites` (refus : moins de 0,001 ou plus de 1 000 000) | Cette valeur est trop petite ou trop grande pour être enregistrée. Vérifie l'unité et la virgule. |
| `perso.nom.existe` | Tu as déjà une pièce avec ce nom dans cette catégorie. Tu peux quand même l'enregistrer. |
| `perso.integre.titre` | Cette carte intègre aussi |
| `perso.facultatif.titre` | Facultatif |
| `perso.facultatif.aide` | Utile aux calculs et aux contrôles. Laisse vide si tu ne sais pas. |
| `perso.enregistrer` | Enregistrer la pièce |
| `perso.corriger.titre` | Corriger |
| `perso.corriger.aide` | Tu corriges ta copie. Le catalogue garde ses valeurs. |
| `perso.corriger.origine` | Catalogue : {valeur} |
| `perso.corriger.retablir` | Rétablir |
| `perso.corriger.autres` | Autres valeurs |
| `perso.corriger.enregistrer` | Enregistrer la correction |
| `perso.corriger.effet` | Utilisée dans {n} build : ses calculs suivront. Tes fiches quad ne changent pas. / Utilisée dans {n} builds : leurs calculs suivront. Tes fiches quad ne changent pas. |
| `perso.corriger.effet_sans_quad` | Utilisée dans {n} build : ses calculs suivront. / Utilisée dans {n} builds : leurs calculs suivront. |
| `perso.brouillon` | Ta saisie a été retrouvée. Termine-la ou annule-la. |
| `perso.abandon` | Abandonner tes saisies ? |
| `perso.abandon.oui` / `perso.abandon.non` | Abandonner / Continuer la saisie |
| `perso.retirer` | Retirer de mes pièces |
| `perso.retirer.aide` | Elle ne sera plus proposée. Les builds et les quads qui l'utilisent la gardent. |
| `perso.retirer.aide_sans_quad` | Elle ne sera plus proposée. Les builds qui l'utilisent la gardent. |
| `perso.retiree` | Pièce retirée |
| `perso.mention.a_verifier` | Correction à vérifier |
| `perso.correction_ignoree` | Les caractéristiques que tu as corrigées ne peuvent pas être utilisées : l'appli prend celles du catalogue. Ton poids et ton prix, si tu les as changés, sont gardés. |
| `perso.correction_ignoree.aide` | Les caractéristiques que tu avais corrigées ne peuvent pas être utilisées : celles du catalogue sont affichées. Entre à nouveau tes valeurs si besoin. Enregistrer efface les anciennes. |

`perso.corriger.effet` ne s'affiche pas si aucun build n'utilise la pièce.

### 5.3 Builds

| Clé | Texte exact |
|---|---|
| `build.nouveau` | Nouveau build |
| `build.nom_provisoire` / `.nom_provisoire_n` | Build du {date} / Build du {date} ({n}) |
| `build.nom_copie` | {nom} (copie) |
| `build.modifie_aujourdhui` / `.modifie_hier` / `.modifie_le` | Modifié aujourd'hui à {heure} / Modifié hier / Modifié le {date} |
| `build.erreur` | Impossible d'afficher tes builds. Réessaie. |
| `build.role.*` (libellé d'une ligne) | Châssis / Moteurs / Hélices / FC / ESC / Batterie / Caméra / VTX / Récepteur / Divers |
| `build.a_choisir` | À choisir : {roles} |
| `build.a_choisir_nombre` | À choisir : {n} pièces |
| `build.pieces_choisies` | Toutes les pièces sont choisies |
| `build.choisir` | Choisir |
| `build.choisir.a11y` | Choisir : {role} |
| `build.choix.titre.*` | Choisir le châssis / les moteurs / les hélices / le FC / l'ESC / la batterie / la caméra / le VTX / le récepteur |
| `build.choix.dans_ce_build` | Dans ce build |
| `build.choix.ma_piece` | Ajouter ma pièce |
| `build.choix.valider` | Choisir pour ce build |
| `build.choix.rappel_fc` | Le FC (contrôleur de vol) est le cerveau du quad : il lit tes commandes et stabilise le vol. |
| `build.choix.rappel_esc` | L'ESC alimente les moteurs et règle leur vitesse. Ta carte fait FC et ESC ? Choisis-la dans « FC » : l'ESC sera compté avec. |
| `build.choix.rappel_vtx` | Le VTX envoie l'image de ta caméra à tes lunettes. Ta carte FC intègre un VTX ? Choisis-la dans « FC » : il sera compté avec. |
| `build.choix.rappel_recepteur` | Ta carte FC intègre un récepteur ? Choisis-la dans « FC » : il sera compté avec. |
| `build.choix.rappel_camera` | Ton VTX est vendu avec sa caméra ? Choisis-le dans « VTX » : elle sera comptée avec. |
| `build.choix.retirer.*` | Retirer le châssis de ce build / les moteurs / les hélices / le FC / l'ESC / la batterie / la caméra / le VTX / le récepteur |
| `build.integre` | Intégré à « {piece} » |
| `build.doublon.esc` / `.vtx` / `.recepteur` / `.camera` | « {piece} » intègre déjà un ESC / un VTX / un récepteur / une caméra. Les deux sont à bord : les deux poids comptent. |
| `build.doublon.retirer` | Retirer « {piece} » |
| `build.remplace.*` | Châssis remplacé / Moteurs remplacés / Hélices remplacées / FC remplacé / ESC remplacé / Batterie remplacée / Caméra remplacée / VTX remplacé / Récepteur remplacé |
| `build.retire.*` | Mêmes accords avec « retiré », plus `.divers` : Divers retiré |
| `build.piece.introuvable` | Pièce introuvable. Choisis-en une autre. |
| `build.divers.aide` | Vis, sangle, antenne, GoPro… |
| `build.divers.ajouter` / `.modifier` | Ajouter un divers / Modifier ce divers |
| `build.divers.poids` | Poids de l'ensemble |
| `build.divers.nom_manquant` | Donne-lui un nom, par exemple « Sangle ». |
| `build.divers.valider` / `.enregistrer` / `.retirer` | Ajouter au build / Enregistrer / Retirer ce divers |
| `build.resultats` | Voir les résultats |
| `build.menu.renommer` / `.dupliquer` / `.supprimer` | Renommer / Dupliquer / Supprimer |
| `build.menu.a11y` | Autres actions sur ce build |
| `build.supprimer.question` | Supprimer « {nom} » ? C'est définitif. Tes fiches quad ne changent pas. |
| `build.supprimer.question_sans_quad` | Supprimer « {nom} » ? C'est définitif. |

Divers : le nom reprend `perso.champ.nom`, un poids absent ou faux reprend `perso.poids.manquant` et `perso.poids.invalide`. Confirmation de suppression : `build.menu.supprimer` et `commun.annuler`.

Les clés en `.*` ont une entrée par rôle, pour que les articles et les accords soient justes : ne pas composer ces phrases dans le code.

### 5.4 Ce que la relecture a changé

| Avant | Pourquoi |
|---|---|
| `build.titre`, `build.vide.*` supprimées | Doublons de `cal.liste.titre` et `cal.liste.vide` (ticket 012). « L'appli te dit si l'ensemble tient la route » promettait trop |
| `perso.poids.manquant`, « serait faux » | Inexact : sans un poids, l'appli n'affiche aucun total |
| `cat.fiche.poussee_manquante`, « tu devras » | La saisie est facultative ; il manquait l'effet sur le temps de vol |
| « vérifiée le » → « consultée le » | Plus juste : 28 pièces n'ont été lues qu'une fois (ticket 006) |
| « Mesure faite à l'atelier » | Le pilote pouvait croire à une mesure faite par lui |
| `cat.fiche.poids_*`, `perso.champ.poids` → `cat.poids.*` | Même texte sous deux clés ; « une seule pièce » était ambigu pour un moteur |
| `perso.champ.courant_par_moteur` → `cat.champ.courant_continu_a` | Libellés réunis dans `cat.champ.*` ; `cal.donnee.*` est écrit pour le milieu d'une phrase |
| « Modifié il y a 2 min » → « Modifié aujourd'hui à {heure} » | Reste juste sans rafraîchir l'écran |
| Textes ajoutés | Erreurs de lecture, prix et plages invalides, brouillon, boutons de confirmation, modification d'une pièce ou d'un divers, source d'une pièce du pilote |

---

## 6. Tranché par le porteur le 2026-12-25

La proposition par défaut est retenue partout (M1 : D17 ; M2 : D18 ; M3 : D19 ; M4 : D20).

| # | Sujet | Retenu | Écarté |
|---|---|---|---|
| M1 | Entrée du catalogue (**confirmé**, D17) | **Recherche et liste des catégories** : lisible, rien à faire défiler de côté | Toutes les pièces d'emblée, avec une rangée de filtres |
| M2 | Portée d'une correction | **Tous les builds qui utilisent la pièce**, jamais les fiches quad (« sa valeur passe avant celle du catalogue », besoins §3) | Seulement les prochains builds |
| M3 | Création d'un build | **Tout de suite, avec un nom provisoire** | Demander le nom d'abord |
| M4 | Lien vers la page source (ajouté par le PO) | **Garder le lien**, nommé « Voir la source » : il prouve le chiffre. Jamais de prix, de mot « acheter » ni de lien affilié. À trancher car certaines pages sont des boutiques, et les besoins (§3) excluent les liens d'achat | Afficher seulement le nom du site, sans lien |

## 7. Pour l'équipe

- **Corrections** (ADR 0012, ticket 042) : seules les valeurs changées sont enregistrées, et appliquées à la lecture. Une mise à jour du catalogue atteint donc les autres valeurs [P]. La portée, M2, est validée.
- **Saisie en cours retrouvée après fermeture** (§3) : brouillon dans le stockage clé-valeur (ADR 0013), fait dans le 014.
- **Listes et recherche** avec les pièces du pilote : module `src/pieces`, ticket 042.
- **Non vérifié** : rendu de la planche à 320, 360 et 412 px, essai sur appareil, police agrandie.

## 8. Réserves affichées au pilote (décision du PO, 2026-12-25) [P]

**Règle** : `source.remarque` reste une note pour l'équipe et n'est **jamais affichée**. Le pilote voit un texte court et fixe, choisi par un code dans un champ séparé (`source.reserves`, liste facultative : ADR 0005, ticket 043).

Pourquoi ne pas réécrire les 103 remarques : elles servent à recontrôler une valeur, elles se répètent beaucoup, et un texte libre dans les données ne pourrait pas être traduit.

- **On affiche** ce qui change la confiance dans un chiffre, le poids à prévoir ou le montage.
- **On n'affiche pas** le travail de saisie : lecture sur une image, champ `tension_v`, « 30 x 30 » saisi 30,5, pales d'après le nom, dimensions d'essai publiées telles quelles.
- Plusieurs réserves : une ligne chacune, sous la source. Aucun nom de champ, aucune citation en anglais.
- Une remarque utile sans code correspondant : le développeur la signale au PO, il n'invente pas de texte.

| Clé `cat.reserve.…` | Texte exact |
|---|---|
| `s_max_deduit` | Nombre d'éléments maximal déduit de l'essai ou de la batterie cités par le fabricant. |
| `s_contradictoire` | Le fabricant annonce plusieurs nombres d'éléments pour cette pièce. Vérifie sur sa page avant de choisir ta batterie. |
| `s_max_ambigu` | Nombre d'éléments maximal non indiqué : la fiche n'est pas claire. |
| `helice_rapprochee` | Poussée : l'hélice d'essai n'est pas nommée en entier. L'appli la rapproche d'un modèle connu. |
| `kv_contradictoire` | KV non indiqué : la page donne deux valeurs différentes. |
| `courant_gamme` | Courant maximal non indiqué : il est publié pour toute la gamme, pas pour ce KV. |
| `courant_bref` | Courant maximal annoncé pour une durée limitée. |
| `courant_autre_essai` | Courant maximal annoncé pour une hélice ou une tension différentes de celles d'un quad de cette taille : chiffre approché. |
| `socle_a_verifier` (moteur) | Moteur démontable : la page source ne dit pas clairement si le socle est compris. Vérifie-le avant de choisir ce moteur, et pèse le moteur complet si tu peux. |
| `pile_30_deconseillee` | Le fabricant déconseille une pile FC/ESC de 30,5 mm sur ce châssis. |
| `poids_a_20g` (batterie, châssis) | Poids annoncé à ± 20 g par le fabricant. Pèse la pièce si tu peux. |
| `poids_a_15g` (batterie, châssis) | Poids annoncé à ± 15 g par le fabricant. Pèse la pièce si tu peux. |
| `poids_a_10g` (batterie, châssis) | Poids annoncé à ± 10 g par le fabricant. Pèse la pièce si tu peux. |
| `pas_contradictoire` | Pas de l'hélice à vérifier : une autre valeur est aussi annoncée. |
| `format_ambigu` | Taille de caméra non indiquée : la largeur publiée n'est pas claire. |
| `support_19` | Un support permet de la fixer en 19 mm. |
| `alimentation` | Alimentation particulière : vérifie la tension demandée sur la page source. |
| `autre_entraxe` | Accepte aussi un autre entraxe : vérifie sur la page source. |
| `entraxe_avec_support` | Au moins un des entraxes demande un support ou une plaque. Vérifie sur la page source lequel, et si la pièce est fournie. |
| `courant_esc_ambigu` (ESC, ou carte avec ESC intégré) | Courant continu de l'ESC non indiqué : la page source n'est pas claire ou se contredit. N'entre une valeur que si elle est donnée comme continue, pour un seul moteur et sans contradiction. Dans le doute, laisse le champ vide. |
| `decharge_max` (batterie) | Taux de décharge (C) non indiqué : le fabricant ne publie qu'un maximum. Ne l'entre pas comme une valeur continue. |
| `vtx_walksnail` (caméra) | Caméra numérique à brancher sur un VTX Walksnail Avatar, qui l'alimente. |
| `montage_croix` (châssis) | Ce châssis ne prend que les cartes à fixation en croix. Les hélices HQProp de 35 mm ne passent pas. |
| `piece_arretee` | Marquée comme arrêtée sur le site du fabricant, sans autre précision. Si tu ne l'as pas déjà, vérifie d'abord qu'elle se trouve encore. |
| `poids_sans_nacelle` (châssis) | Poids sans la nacelle de caméra ni le dissipateur. Si tu les montes, ajoute leur poids dans « Divers » : il est sur la page source. |
| `poids_approche` | Poids approximatif, d'après la page source. |
| `poids_sans_antenne` / `poids_avec_antenne` | Poids sans antenne. / Poids avec antenne. |
| `poids_sans_cable` | Poids sans câble. |
| `poids_fil_court` (moteur) | Poids publié avec des fils courts. Avec des fils plus longs, chaque moteur pèsera un peu plus. |
| `poids_recepteur_seul` | Poids du récepteur seul. |
| `poids_avec_tpu` / `poids_sans_tpu` | Poids avec les pièces en TPU. / Poids sans les pièces en TPU ou imprimées. |
| `poids_avec_dissipateur` | Poids avec dissipateur. |
