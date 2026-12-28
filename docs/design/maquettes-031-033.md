# Maquettes 031 à 033 : sauvegarde, rappel mensuel, À propos

État : **validée par le porteur le 2026-12-25**, choix recommandés compris (§8, D32 et D33), avec la phrase ajoutée au « Bilan complet » (§9), absente de la planche. Textes relus par le PO le 2026-12-25 (§7.3 et §9).
Planche : `docs/design/maquettes-031-033.html`. Style et composants : `docs/design/identite.md`. Suite de `maquettes-016-018.md`.

Toutes les données de la planche sont inventées (batteries, quads, builds, dates), sauf la version de l'appli (0.1.0) et les comptes du catalogue 2026.12.12 : 709 pièces, dont 534 avec une fiche de fabricant et 175 avec une page de boutique.

---

## 1. Parcours

1. **Plus** : quatre entrées, Catalogue, Sauvegarde, Apparence, À propos. La ligne Sauvegarde donne la date de la dernière.
2. **Sauvegarder** : un appui, préparation, partage du téléphone, puis « Ton fichier est bien arrivé ? » (S1).
3. **Importer** : choix du fichier, lecture, **page de confirmation** (ce que contient le fichier, ce qui y manque, ce que le pilote va perdre), import, bilan.
4. **Rappel** (032) : dans l'écran Sauvegarde, là où l'on comprend à quoi il sert.

Usage réel : à la maison, au calme, souvent le jour où l'on change de téléphone ou après l'avoir perdu. La vitesse compte peu. Ne pas se tromper compte beaucoup.

## 2. Règles communes

- **Rien n'est écrit avant « Importer »** ou « Importer le reste ». Choisir un fichier, le lire, revenir en arrière : sans effet.
- **Le partage est la seule sortie.** Aucun envoi automatique, aucune adresse proposée. Le rappel est une notification locale qui n'envoie rien.
- **Aucun nom de table ni de champ** n'est affiché, ni le chemin du fichier.
- **Dates** à l'heure du téléphone : « 3 décembre 2026 à 21 h 15 ».
- **Icône et mot** à chaque état. Aucun bouton rouge ou orange : les couleurs d'état ne servent jamais à un bouton.
- **Hors ligne** : tout marche. Seul un fichier rangé dans un cloud peut demander du réseau.
- **Mode terrain** : mêmes positions, commandes cernées.
- **Police ≥ 130 %** : la valeur passe sous son libellé, le tableau « Ce téléphone / Ce fichier » s'empile, chaque nombre répète son origine. **320** : même ordre.

## 3. Sauvegarder (031)

**Problème** : mettre ses données à l'abri, et ne pas croire qu'elles le sont alors que le fichier n'est arrivé nulle part.

**Écran Sauvegarde**, de haut en bas : date de la dernière sauvegarde, ce que contient le fichier, « Sauvegarder mes données », avertissement « pas de mot de passe » ; puis « Rappel de sauvegarde » ; puis « Changer de téléphone » et « Importer une sauvegarde ».

**Déroulé**
1. Appui : le bouton devient « Préparation de ta sauvegarde… », désactivé. Un deuxième appui est sans effet.
2. Fichier complet : le partage du téléphone s'ouvre aussitôt.
3. Fichier incomplet : la liste des manques d'abord (§5), puis « Partager le fichier ». Le pilote sait ce qu'il partage.
4. Au retour du partage : « Ton fichier est bien arrivé ? ». Le module de partage ne dit pas si le pilote a envoyé, enregistré ou annulé (documentation Expo, lue le 2026-12-25). La date n'est donc écrite qu'après « Oui, il est enregistré ».

| État | Affichage |
|---|---|
| Rien à sauvegarder (ni batterie, ni quad, ni build, ni pièce) | Bouton désactivé et `sauvegarde.export.rien` dessous. « Importer une sauvegarde » devient le bouton principal : c'est le cas du téléphone neuf |
| Aucune date notée | `sauvegarde.aucune`. Vrai aussi après un import incomplet, ou qui a gardé un état de batterie : la date est effacée. Ne pas écrire « jamais » |
| Dernière sauvegarde dans le futur (heure du téléphone changée) | La date, suivie de « date à vérifier » |
| Données trop grosses | `sauvegarde.export.trop_gros`, sous le bouton |
| Fichier non créé ou non relu (place, base illisible) | `sauvegarde.export.echec`, sous le bouton, qui redevient actif |
| Partage indisponible | `sauvegarde.export.partage_impossible` |
| Partage annulé, ou pas encore vérifié | « Partager à nouveau » ou « Je vérifierai plus tard » : l'ancienne date reste |
| Appli fermée pendant le partage | Aucune date écrite ; l'écran Sauvegarde s'ouvre normalement |
| Beaucoup de photos | Même écran, sans pourcentage inventé |

**Critères d'acceptation**
- [ ] Aucun fichier ne sort sans un appui sur « Sauvegarder mes données », puis un choix dans le partage.
- [ ] Partage annulé puis « Je vérifierai plus tard » : la date de la dernière sauvegarde ne change pas.
- [ ] Une sauvegarde incomplète montre ses manques avant l'ouverture du partage.
- [ ] Base vide : le bouton est désactivé, la raison est écrite, l'import marche.
- [ ] Double appui rapide : un seul fichier, un seul partage.
- [ ] En mode avion, un fichier enregistré sur le téléphone se crée et se relit.

## 4. Importer (031)

**Problème** : l'import remplace tout. Le pilote doit savoir ce qu'il perd **avant**, avec les noms, pas seulement des nombres.

### 4.1 Fichier refusé
Même page pour tous les motifs : « Import impossible », le texte, « Choisir un autre fichier », « Fermer ».

| Cas | Texte |
|---|---|
| Plus de 50 millions de caractères | `sauvegarde.refus.trop_gros` |
| JSON tronqué, table absente, clé en double, conversion impossible, aucune ligne gardée | `sauvegarde.refus.illisible` |
| Autre appli, ou JSON sans notre format | `sauvegarde.refus.autre_appli` |
| Version de format plus récente | `sauvegarde.refus.version_recente` |
| Le téléphone n'arrive pas à ouvrir le fichier (cloud, réseau, droit) | `sauvegarde.import.lecture_impossible` (**nouveau** : hors du code d'analyse, qui reçoit un texte déjà lu) |
| Choix du fichier annulé | Retour à l'écran Sauvegarde, sans message |

Ne pas filtrer sur l'extension. Pendant la lecture : `sauvegarde.import.lecture`.

### 4.2 Page de confirmation, de haut en bas
1. **Titre et date** du fichier (`exporteLe`). Dans le futur : `sauvegarde.import.date_a_verifier`.
2. **Ce qui manque dans le fichier**, s'il manque quelque chose : manques trouvés (`sauvegarde.import.abime`), puis manques déjà notés (`sauvegarde.import.deja_incomplet`), puis une seule fois `sauvegarde.import.autre_copie`.
3. **Ce téléphone / ce fichier** : batteries, cycles, quads, builds, pièces. Le fichier est compté **après** le tri : ce sont les nombres que le pilote aura.
4. **État de tes batteries**, s'il y a une différence d'état, puis **Ce que tu vas perdre** (§4.3), juste au-dessus des boutons, jamais repliés.
5. **Boutons**, en fin de page et non fixes : il faut passer devant la liste pour les atteindre.

Boutons selon le cas (S2) :

| Cas | Bouton principal | Second bouton |
|---|---|---|
| Le pilote perd quelque chose | Sauvegarder d'abord ce téléphone | Importer / Importer le reste |
| Il vient de sauvegarder (« Oui, il est enregistré ») | Importer / Importer le reste, avec `sauvegarde.import.deja_sauve` | aucun |
| Téléphone vide, ou rien à perdre | Importer / Importer le reste | aucun |

« Fermer », en haut, annule toujours. Pas de seconde fenêtre « Es-tu sûr ? » : cette page est la confirmation.

### 4.3 Ce que tu vas perdre
Comparaison par identifiant entre la base et ce qui sera importé, donc **après** le tri du fichier. Une batterie écartée du fichier mais présente ici est bien une perte.

| Ordre | Ce qui est comparé | Affichage |
|---|---|---|
| 1 | Batterie gonflée ici, « Bonne », « À surveiller » ou « Retirée » (BUG-041) dans le fichier | `sauvegarde.import.etat_gonflee`, une ligne par batterie, icône orange, dans le bloc « État de tes batteries » |
| 2 | Batterie « Retirée » ici, « Bonne » ou « À surveiller » dans le fichier ; ou « À surveiller » ici, « Bonne » dans le fichier | `sauvegarde.import.etat_autre`, même bloc |
| 2 bis | État illisible ici, autre état que « Gonflée » dans le fichier | `sauvegarde.import.etat_illisible`, même bloc, icône orange |
| 2 ter | « Gonflée » dans le fichier, autre état ou état illisible ici | `sauvegarde.import.etat_gonflee_fichier`, même bloc, icône orange |
| 3 | Batterie gonflée absente du fichier | `sauvegarde.perte.batterie_gonflee`, une ligne par batterie |
| 3 bis | Batterie à l'état illisible ici, absente du fichier | `sauvegarde.perte.batterie_illisible`, une ligne par batterie ; pas répétée à la ligne 4 |
| 4 | Autres batteries absentes | `sauvegarde.perte.batteries`, noms sur une ligne |
| 5 | Quads absents | `sauvegarde.perte.quads`, noms sur une ligne ; leur photo est dite dans cette ligne |
| 5 bis | Photo lisible ici, absente du fichier ou différente, sur un quad gardé (053) | `sauvegarde.perte.photos`, noms sur une ligne ; `modifie_le` seul différent sur ce quad ne compte pas à la ligne 8 |
| 5 ter | Builds, puis pièces absents | une ligne par sorte, avec les noms |
| 6 | Cycles non annulés absents, sur une batterie gardée | `sauvegarde.perte.cycles` |
| 7 | Saisies en cours (brouillons, effacés par l'import) : batterie, puis pièce | `sauvegarde.perte.brouillon_batterie`, `sauvegarde.perte.brouillon` |
| 8 | Toute autre différence (champ modifié, marque, réglage) | `sauvegarde.perte.autres` |
| – | Aucune différence de ce type | `sauvegarde.perte.rien` |
| – | Téléphone vide | `sauvegarde.perte.telephone_vide` |

- **Lignes 1 et 2 : point de sécurité.** Une vieille sauvegarde pourrait remettre « Bonne » une batterie notée gonflée depuis. **L'import garde l'état le plus prudent** et le dit avant et après (réponse 1 du §9).
- Un autre état plus grave dans le fichier (« À surveiller », « Retirée ») est pris sans annonce à part : il compte dans la ligne 8.
- Lignes 1 à 3 bis : jamais repliées dans « Tout voir ».
- Plus de 10 noms sur une ligne : les 10 premiers, « et {n} autres », puis « Tout voir ».
- Ordre des noms : celui des listes de l'appli.

| État | Affichage |
|---|---|
| Fichier vide mais valable | `sauvegarde.import.fichier_vide` avant le tableau, puis la liste des pertes |
| Base du téléphone illisible | `sauvegarde.perte.inconnue` à la place de la liste ; l'import reste possible, c'est peut-être le seul recours |
| Nom long | Passe à la ligne, jamais coupé |

### 4.4 Pendant et après
- **Pendant** : page sans bouton ni retour, `sauvegarde.import.en_cours`. Appli fermée à ce moment : l'ancienne base est intacte, l'écran Sauvegarde s'ouvre normalement.
- **Échec** : `sauvegarde.import.echec`, « Réessayer » (même fichier, déjà lu) et « Fermer ». Aucun brouillon ni rappel n'est touché avant la réussite.
- **Bilan**, « Import terminé » : les nombres, puis seulement ce qui demande une action :
  1. états de batterie gardés ou à vérifier (lignes 1 à 2 ter du §4.3), un appui ouvre la batterie ; si un état a été gardé (lignes 1 et 2), ou une trace « gonflée » (BUG-020) ou la charge d'une gonflée (BUG-042) de ce téléphone, `sauvegarde.apres.refaire` juste dessous, une seule fois, ou seule s'il n'y a pas de ligne ; puis batteries gonflées ou à l'état illisible absentes du fichier (lignes 3 et 3 bis), sans lien ;
  2. la **même liste des manques** qu'avant l'import, puis `sauvegarde.apres.liste_unique` ;
  3. photos que le téléphone n'a pas pu ranger (`sauvegarde.apres.photos`), à part des manques du fichier ;
  4. s'il y a des batteries : `sauvegarde.apres.charge` ;
  5. s'il y a une batterie marquée chargée et que les notifications ne sont pas autorisées : `sauvegarde.apres.notifications` et « Autoriser les notifications ». Sur un téléphone neuf, l'appli ne les a jamais demandées : sans cela, les rappels de stockage resteraient muets.
- « Terminé » ramène à l'écran Sauvegarde.

**Critères d'acceptation**
- [ ] Une batterie, un quad, un build ou une pièce présents ici et absents du fichier trié sont nommés avant le bouton « Importer ».
- [ ] B-07 « Gonflée » ici et « Bonne » dans le fichier : signalée avant **et** après l'import, et **toujours « Gonflée » après** ; le bilan demande une nouvelle sauvegarde.
- [ ] Batterie « Gonflée » dans le fichier et « Bonne » ici : annoncée avant et après.
- [ ] Batterie à l'état illisible ici et absente du fichier : nommée une seule fois avant, une seule fois après.
- [ ] Batterie écartée du fichier mais présente ici : dans les manques **et** dans les pertes.
- [ ] Chacun des quatre refus du code affiche son texte exact, et la base ne change pas.
- [ ] Erreur au milieu de l'import, ou appli tuée : données **et photos** d'avant intactes.
- [ ] La liste des manques est identique avant et après.
- [ ] Après réussite : brouillons effacés, rappels replanifiés, préférences du téléphone gardées.
- [ ] « Fermer » ou retour du téléphone sur la confirmation : rien n'a changé.
- [ ] 320 de large et police × 2 : aucun texte coupé, les deux nombres portent leur origine.

## 5. Liste des manques
- Une ligne par **sorte de perte** et par élément, jamais une par cycle ou par pièce (PO, 2026-12-26 ; remplace la règle « une ligne par batterie » de la fiche 011). Exemple : un quad qui perd des pièces et sa photo a deux lignes.
- Batterie, quad, build ou pièce écarté en entier : cette seule ligne, elle couvre le reste. `historique_batterie` couvre `charge`.
- Batteries d'abord, puis quads, builds, pièces, autres champs, réglages. Les lignes d'un même élément se suivent, sauf « une information » (`champ`), qui reste après les pièces. Ordre pour une batterie : `historique_batterie`, `charge`, `batterie_double`, `mesure_batterie`, `lien_quad` ; pour un quad : `pieces_quad`, `photo`.
- 10 lignes au plus, tous éléments confondus, puis `sauvegarde.manque.autres` et « Tout voir », qui déplie sur place.
- Texte en `texte`, sans couleur ; l'icône orange et « À vérifier » sont sur le titre du bloc.
- `nom` à `null` : `sauvegarde.manque.sans_nom`. Entrée anonyme (`table` à `null`) : `sauvegarde.manque.inconnu`, une seule fois. Lien batterie-quad écarté : `sauvegarde.manque.lien_quad`.

## 6. Rappel mensuel (032) et À propos (033)

### 6.1 Rappel
**Problème** : y penser une fois par mois, sans harceler.
- Deux choix, « Tous les mois » et « Jamais », avec la coche déjà utilisée pour l'apparence. Pas de nouveau composant.
- **30 jours** après la dernière sauvegarde notée ; sans date, 30 jours après la première donnée enregistrée. Vers 18 h, comme les rappels de batterie. Rien à sauvegarder : pas de rappel.
- Touchée, la notification ouvre l'écran Sauvegarde. Elle ne sauvegarde rien elle-même.
- **Sans notifications**, le rappel existe quand même dans l'appli : « À refaire » sur la ligne Sauvegarde de l'onglet Plus. Ni pastille ni couleur.

| État | Affichage |
|---|---|
| Autorisées | `sauvegarde.rappel.prochain` |
| Jamais demandées | `sauvegarde.rappel.a_autoriser` et « Autoriser les notifications ». La demande du système part de cet appui, jamais du lancement |
| Refusées | `sauvegarde.rappel.refuse` et « Ouvrir les réglages ». Relu au retour dans l'appli |
| « Jamais » | Aucun texte, aucun « À refaire » |
| Échéance passée | « À refaire » dans Plus ; prochain rappel 30 jours plus tard |

**Critères d'acceptation**
- [ ] Sauvegarde confirmée : le prochain rappel passe à 30 jours.
- [ ] Notifications refusées : le choix reste enregistré, le blocage est dit, « À refaire » s'affiche à l'échéance.
- [ ] « Jamais » : aucune notification planifiée, même après redémarrage.
- [ ] Les rappels de batterie ne sont ni effacés ni décalés par celui-ci.

### 6.2 À propos
**Problème** : savoir d'où viennent les chiffres et jusqu'où leur faire confiance.
- De haut en bas : logo, nom, version ; Estimations ; Batteries ; Sources du catalogue ; Tes données. Texte simple, sans carte ni dépliage : **l'avertissement batteries est visible en entier**.
- Textes de sécurité : `glossaire.batterie_gonflee` mot pour mot ; les deux autres en variante propre à cette page, car ils parlaient d'une chose affichée ailleurs (réponse 9 du §9).
- Les nombres de pièces sont calculés depuis le catalogue embarqué, jamais écrits dans le texte.
- États : contenu embarqué, donc ni chargement ni hors ligne. Catalogue illisible : la section garde son texte général, sans les nombres.

**Critères d'acceptation**
- [ ] L'avertissement batteries et la phrase de sécurité du temps de vol se lisent sans dépliage, dans les deux modes.
- [ ] Les nombres suivent le catalogue après une mise à jour, sans changer de texte.
- [ ] Aucun mot « acheter », aucun prix, aucun lien direct vers une boutique (D20).

### 6.3 Accessibilité des trois tickets
- Tableau : une ligne se lit d'un bloc, « Batteries : 12 sur ce téléphone, 10 dans le fichier ».
- Ouverture d'une page (refus, confirmation, bilan) : la lecture commence au titre. Début et fin de la préparation et de l'import annoncés.
- Titres de bloc déclarés comme titres, pour aller droit à « Ce que tu vas perdre ».
- Zones tactiles ≥ 48, boutons ≥ 56, 12 entre deux boutons. Contrastes : uniquement des paires déjà vérifiées (`identite.md` §3.2).
- Pas de vibration ni d'animation d'attente si le téléphone demande de les réduire.

---

## 7. Textes

### 7.1 Déjà dans `fr.json`, repris tels quels
`sauvegarde.refus.trop_gros`, `.illisible`, `.autre_appli`, `.version_recente`, `sauvegarde.export.trop_gros`, `cal.temps_vol.securite`, `cat.titre`, `plus.titre`, `reglages.apparence.*`, `commun.fermer`, `commun.reessayer`.

Ce sont les cinq seules clés `sauvegarde.*` présentes aujourd'hui dans `fr.json`.

### 7.2 Déjà rédigés par le PO, absents de `fr.json`
- Fiche 011 : `sauvegarde.export.incomplet`, `sauvegarde.import.abime`, `.deja_incomplet`, `.autre_copie`, `.bouton_reste`, tous les `sauvegarde.manque.*`.
- `decoupage.md`, 031 : version corrigée de `sauvegarde.manque.pieces_build`, qui remplace celle de la fiche 011.
- `besoins.md` §6.6 : `bat.avertissement.general`, `glossaire.batterie_gonflee`, `bat.etat.*`.
- `identite.md` §8 : `bat.scan.ouvrir_reglages`.

### 7.3 Nouveaux, relus par le PO le 2026-12-25

« PO » dans la colonne « Où » : texte corrigé ou ajouté par le PO. Les autres sont acceptés tels quels. Les textes de sécurité batterie restent à relire par un pilote expérimenté avant la publication publique.

| Clé | Où | Texte exact |
|---|---|---|
| `sauvegarde.titre` | Plus, titre de l'écran | Sauvegarde |
| `sauvegarde.ligne.a_faire` / `.a_refaire` | Plus, à droite | À faire / À refaire |
| `sauvegarde.derniere` | haut de l'écran | Dernière sauvegarde : {date} |
| `sauvegarde.derniere_a_verifier` | même endroit, date future | Dernière sauvegarde : {date}, date à vérifier |
| `sauvegarde.aucune` | même endroit, sans date | Aucune sauvegarde notée sur ce téléphone. |
| `sauvegarde.contenu` | sous la date (PO) | Un seul fichier avec tes batteries et tes quads, leur historique, les photos de tes quads, tes builds, tes pièces et tes réglages de rappel. |
| `sauvegarde.export.bouton` | bouton | Sauvegarder mes données |
| `sauvegarde.export.aide` | sous le bouton | Tu choisis où l'envoyer. Garde-le ailleurs que sur ce téléphone. Il n'a pas de mot de passe : toute personne qui l'a peut lire tes données et voir les photos de tes quads. |
| `sauvegarde.export.rien` | bouton désactivé | Rien à sauvegarder pour l'instant : ajoute d'abord une batterie, un build ou une pièce. |
| `sauvegarde.export.en_cours` | bouton | Préparation de ta sauvegarde… |
| `sauvegarde.export.echec` | sous le bouton (PO) | La sauvegarde n'a pas pu être créée. Tes données n'ont pas changé. Réessaie. Si ça recommence, vérifie qu'il reste de la place sur ton téléphone. |
| `sauvegarde.export.partage_impossible` | sous le bouton | Ton téléphone n'arrive pas à ouvrir le partage. La sauvegarde n'est pas sortie de l'appli. |
| `sauvegarde.export.partager` | après la liste des manques | Partager le fichier |
| `sauvegarde.export.arrivee_titre` | retour du partage | Ton fichier est bien arrivé ? |
| `sauvegarde.export.arrivee_texte` | même page | L'appli ne peut pas le savoir. Ouvre tes mails, ton cloud ou tes fichiers et vérifie qu'il y est. |
| `sauvegarde.export.arrivee_oui` | bouton | Oui, il est enregistré |
| `sauvegarde.export.repartager` | bouton | Partager à nouveau |
| `sauvegarde.export.plus_tard` | lien | Je vérifierai plus tard |
| `sauvegarde.export.notee` | confirmation | Sauvegarde notée |
| `sauvegarde.deja_en_cours` | sous le bouton (PO, ajout du 2026-12-26) | Une sauvegarde ou un import est déjà en cours. Attends un instant, puis réessaie. Si ça recommence, ferme complètement l'appli et rouvre-la. |
| `sauvegarde.export.repartage_impossible` | « Ton fichier est bien arrivé ? » (PO, ajout du 2026-12-26) | Ton téléphone n'arrive pas à rouvrir le partage. Vérifie si ton fichier est déjà arrivé, ou réessaie. |
| `sauvegarde.export.date_non_notee` | même page (PO, ajout du 2026-12-26) | La date de cette sauvegarde n'a pas pu être notée. Ton fichier n'a pas changé. Réessaie. |
| `sauvegarde.import.section` | écran Sauvegarde | Changer de téléphone |
| `sauvegarde.import.section_aide` | même endroit | Importe ici le fichier de ton ancien téléphone. Tu verras ce qui change avant de confirmer. |
| `sauvegarde.import.choisir` | bouton | Importer une sauvegarde |
| `sauvegarde.import.lecture` | fichier choisi | Lecture du fichier… |
| `sauvegarde.import.refus_titre` | page de refus | Import impossible |
| `sauvegarde.import.autre_fichier` | bouton | Choisir un autre fichier |
| `sauvegarde.import.lecture_impossible` | page de refus | L'appli n'a pas pu ouvrir ce fichier. S'il est dans un cloud, télécharge-le d'abord sur ton téléphone, puis réessaie. Tes données n'ont pas changé. |
| `sauvegarde.import.titre` | confirmation | Importer cette sauvegarde ? |
| `sauvegarde.import.date` | sous le titre | Sauvegarde du {date} à {heure} |
| `sauvegarde.import.date_a_verifier` | à la suite | Cette date est dans le futur : l'heure de l'ancien téléphone, ou de celui-ci, est sans doute fausse. |
| `sauvegarde.import.fichier_vide` | avant le tableau | Cette sauvegarde est vide. L'importer effacerait tout ce qui est sur ce téléphone. |
| `sauvegarde.import.ici` / `.fichier` | colonnes | Ce téléphone / Ce fichier |
| `sauvegarde.compte.batteries` / `.cycles` / `.quads` / `.builds` / `.pieces` | lignes | Batteries / Cycles / Quads / Builds / Mes pièces |
| `sauvegarde.compte.a11y` | lecteur d'écran | {libelle} : {ici} sur ce téléphone, {fichier} dans le fichier |
| `sauvegarde.perte.titre` | confirmation | Ce que tu vas perdre |
| `sauvegarde.perte.aide` | sous ce titre | L'import remplace tout ce qui est sur ce téléphone. Le fichier ne contient pas : |
| `sauvegarde.import.etats_titre` | avant les pertes (PO, ajout) | État de tes batteries |
| `sauvegarde.import.etat_gonflee` | même bloc (PO) | Batterie {nom} : gonflée ici, mais « {etat} » dans le fichier. Elle restera « Gonflée » après l'import. Ne la recharge pas. |
| `sauvegarde.import.etat_autre` | même bloc (PO) | Batterie {nom} : « {ici} » ici, mais « {etat} » dans le fichier. Elle restera « {ici} » après l'import. |
| `sauvegarde.import.etat_illisible` | même bloc (PO, ajout) | Batterie {nom} : l'appli n'arrive pas à lire son état ici. Après l'import, elle sera notée « {etat} », comme dans le fichier. Vérifie-la avant de la recharger. |
| `sauvegarde.import.etat_gonflee_fichier` | même bloc (PO, ajout) | Batterie {nom} : gonflée dans le fichier. Elle sera notée « Gonflée » après l'import. Ne la recharge pas. |
| `sauvegarde.perte.batterie_gonflee` | pertes (PO, corrigé) | Batterie {nom}, gonflée, avec son historique. L'appli ne la connaîtra plus : ne la recharge pas et ne vole plus avec. |
| `sauvegarde.perte.batterie_illisible` | pertes, après les gonflées (PO, ajout) | Batterie {nom}, avec son historique. L'appli n'arrive pas à lire son état : vérifie-la avant de la recharger. |
| `sauvegarde.perte.batteries` | pertes | Batterie {noms}, avec son historique / Batteries {noms}, avec leur historique |
| `sauvegarde.perte.quads` | pertes | Quad {noms}, avec ses pièces, son historique et sa photo / Quads {noms}, avec leurs pièces, leur historique et leurs photos |
| `sauvegarde.perte.photos` | pertes, après les quads (PO, 053) | La photo actuelle du quad {noms} / Les photos actuelles des quads {noms} |
| `sauvegarde.perte.builds` | pertes | Build {noms} / Builds {noms} |
| `sauvegarde.perte.pieces` | pertes | Pièce {noms} / Pièces {noms} |
| `sauvegarde.perte.cycles` | pertes (PO) | {n} cycle noté sur les batteries que tu gardes / {n} cycles notés sur les batteries que tu gardes |
| `sauvegarde.perte.brouillon_batterie` | pertes (PO, 024b) | Ta saisie de batterie en cours / Tes {n} saisies de batterie en cours |
| `sauvegarde.perte.brouillon` | pertes, après la précédente | Ta saisie de pièce en cours / Tes {n} saisies de pièce en cours |
| `sauvegarde.perte.autres` | pertes (PO) | D'autres changements faits sur ce téléphone |
| `sauvegarde.perte.rien` | à la place de la liste | Rien : tout ce qui est sur ce téléphone est aussi dans le fichier. |
| `sauvegarde.perte.telephone_vide` | à la place de la liste | Rien : ce téléphone ne contient pas encore de données. |
| `sauvegarde.perte.inconnue` | à la place de la liste (PO) | L'appli n'arrive pas à lire les données de ce téléphone. Avant d'importer, ferme complètement l'appli, rouvre-la et réessaie. Si ça recommence, tu peux importer, mais l'appli ne peut dire ni ce que tu vas perdre, ni quelles batteries étaient notées gonflées ici. Après l'import, vérifie chaque batterie avant de la recharger. |
| `sauvegarde.import.sauver_avant` | bouton | Sauvegarder d'abord ce téléphone |
| `sauvegarde.import.deja_sauve` | au-dessus du bouton (PO) | Tu viens de sauvegarder ce téléphone. Garde ce fichier : c'est lui qu'il faudra importer si tu veux retrouver ces données. |
| `sauvegarde.import.deja_sauve_incomplet` | à la place, si cette sauvegarde a des manques (PO, ajout) | Tu viens de sauvegarder ce téléphone, mais cette sauvegarde est incomplète : ce qui y manque sera perdu. Garde quand même ce fichier. |
| `sauvegarde.import.bouton` | bouton, fichier complet | Importer |
| `sauvegarde.import.en_cours` | pendant | Import en cours… |
| `sauvegarde.import.en_cours_aide` | pendant | Laisse l'appli ouverte. Tes données actuelles restent en place jusqu'à la fin. |
| `sauvegarde.import.echec_titre` | échec | L'import n'a pas abouti |
| `sauvegarde.import.echec` | échec | Rien n'a été remplacé : tes données sont comme avant. |
| `sauvegarde.manque.tout_voir` | fin de liste | Tout voir |
| `sauvegarde.manque.inconnu` | manque anonyme (PO, ajout) | Une donnée que l'appli n'arrive pas à identifier. |
| `sauvegarde.manque.lien_quad` | lien batterie-quad écarté (PO, ajout) | Batterie {nom} : un des quads qui vont avec. |
| `sauvegarde.apres.titre` | bilan | Import terminé |
| `sauvegarde.apres.manques` | bilan | Il manque, comme annoncé : |
| `sauvegarde.apres.liste_unique` | sous cette liste | Note ce qui te concerne : cette liste ne s'affichera plus. |
| `sauvegarde.apres.etat_gonflee` | bilan (PO) | Batterie {nom} : laissée « Gonflée », alors que le fichier la dit « {etat} ». Ne la recharge pas. |
| `sauvegarde.apres.etat_autre` | bilan (PO) | Batterie {nom} : laissée « {avant} », alors que le fichier la dit « {etat} ». Vérifie que c'est toujours juste. |
| `sauvegarde.apres.etat_illisible` | bilan (PO, ajout) | Batterie {nom} : notée « {etat} », comme dans le fichier, car l'appli n'arrivait pas à lire son état d'avant. Vérifie-la avant de la recharger. |
| `sauvegarde.apres.batterie_gonflee` | bilan (PO, corrigé) | Batterie {nom} : elle était gonflée et n'est pas dans le fichier. L'appli ne la connaît plus. Mets-la à part, ne la recharge pas et ne vole plus avec. Si une autre sauvegarde la fait revenir, choisis de nouveau « Gonflée ». |
| `sauvegarde.apres.etat_gonflee_fichier` | bilan (PO, ajout) | Batterie {nom} : notée « Gonflée », comme dans le fichier. Ne la recharge pas. |
| `sauvegarde.apres.batterie_illisible` | bilan (PO, ajout) | Batterie {nom} : elle n'est pas dans le fichier, et l'appli n'arrivait pas à lire son état. Vérifie-la avant de la recharger. |
| `sauvegarde.apres.refaire` | bilan, après les états gardés (PO, ajout) | Fais une nouvelle sauvegarde : l'appli a gardé des informations sur tes batteries qui ne sont pas dans le fichier importé. |
| `sauvegarde.apres.photos` | bilan | {n} photo n'a pas pu être enregistrée sur ce téléphone. Son quad est bien là. / {n} photos n'ont pas pu être enregistrées sur ce téléphone. Leurs quads sont bien là. |
| `sauvegarde.apres.charge` | bilan (PO) | Avant de recharger, vérifie tes batteries : leur état ou leur charge ont pu changer depuis cette sauvegarde. Ne recharge jamais une batterie gonflée. |
| `sauvegarde.apres.notifications` | bilan | Les rappels de stockage ont besoin des notifications. |
| `sauvegarde.apres.termine` | bouton | Terminé |
| `sauvegarde.rappel.titre` | écran Sauvegarde | Rappel de sauvegarde |
| `sauvegarde.rappel.mensuel` / `.jamais` | choix | Tous les mois / Jamais |
| `sauvegarde.rappel.prochain` | sous les choix | Prochain rappel vers le {date}. |
| `sauvegarde.rappel.a_autoriser` | sous les choix | Pour recevoir ce rappel, autorise les notifications. |
| `sauvegarde.rappel.autoriser` | bouton | Autoriser les notifications |
| `sauvegarde.rappel.demande_erreur` | le téléphone n'a pas pu poser la question | L'autorisation n'a pas pu être demandée. Réessaie. |
| `sauvegarde.rappel.refuse` | sous les choix | Les notifications sont bloquées : tu ne recevras pas ce rappel. Quand il sera temps, l'onglet Plus te le dira. |
| `sauvegarde.rappel.notif.titre` | notification | Pense à ta sauvegarde |
| `sauvegarde.rappel.notif.depuis` | corps, avec date | Ta dernière sauvegarde date du {date}. Fais-en une nouvelle pour garder ce que tu as noté depuis. |
| `sauvegarde.rappel.notif.aucune` | corps, sans date (PO) | Aucune sauvegarde notée sur ce téléphone. Fais-en une et garde-la ailleurs : tu pourrais perdre ou casser ton téléphone. |
| `apropos.titre` | Plus, titre | À propos |
| `apropos.version` | sous le nom | Version {version} |
| `apropos.estimations.titre` | section | Des estimations |
| `apropos.estimations.texte` | section (PO) | Les poids, la poussée et les temps de vol sont des estimations, calculées à partir des données des pièces. Le vent, la température, l'âge de la batterie et ton pilotage changent beaucoup le temps de vol. Les contrôles de compatibilité t'aident à choisir : ils ne voient pas tout et ne remplacent pas les fiches des fabricants. |
| `apropos.estimations.securite` | même section (PO, ajout) | Ne te fie pas au temps de vol estimé pour atterrir : surveille la tension de ta batterie en vol et suis les consignes de son fabricant. |
| `apropos.batteries.titre` | section | Batteries |
| `apropos.batteries.rappels` | section, avant `glossaire.batterie_gonflee` (PO, ajout) | Les rappels de l'appli t'aident à suivre tes batteries. Ils ne remplacent pas les consignes du fabricant de ta batterie et de ton chargeur. |
| `apropos.catalogue.titre` | section | Sources du catalogue |
| `apropos.catalogue.texte` | section | Chaque pièce a sa source, avec la date où elle a été consultée : ouvre sa fiche pour la voir. Un chiffre non publié reste « Donnée manquante » ; s'il est déduit, la fiche le dit. |
| `apropos.catalogue.nombres` | section | {n} pièces : {fabricant} d'après la fiche du fabricant, {boutique} d'après la page d'une boutique. Catalogue {version}. |
| `apropos.catalogue.mesurees` | à la suite, seulement s'il y en a (PO, ajout) | {n} pièce mesurée par l'équipe d'Atelier FPV. / {n} pièces mesurées par l'équipe d'Atelier FPV. |
| `apropos.catalogue.voir` | lien | Voir le catalogue |
| `apropos.donnees.titre` | section | Tes données |
| `apropos.donnees.texte` | section | Tes batteries, tes quads, tes builds et tes pièces restent sur ce téléphone, sans compte. Ils n'en sortent que si tu le décides, par exemple avec une sauvegarde. |

---

## 8. À valider par le porteur

| # | Sujet | Recommandation | Autre option |
|---|---|---|---|
| S1 | Après le partage | **Demander « Ton fichier est bien arrivé ? »** avant de noter la date. Un appui de plus, une fois par mois, contre une fausse impression de sécurité : le téléphone ne dit pas à l'appli si le partage a abouti | Noter la date dès la fermeture du partage : plus rapide, mais un partage annulé compte comme une sauvegarde |
| S2 | Import quand on va perdre des données | **« Sauvegarder d'abord ce téléphone » en bouton principal**, « Importer » en second. Importer reste possible en un appui | « Importer » en bouton principal, avec un simple conseil écrit au-dessus |

## 9. Pour l'équipe

### Questions au PO, avec recommandation
1. **Batterie gonflée ici, « Bonne » dans une vieille sauvegarde** : signaler avant et après suffit-il ? Recommandation : oui, sans changer l'état à la place du pilote ; les deux textes sont à relire par un pilote expérimenté.
2. **Rappel actif au départ ?** Recommandation : oui, « Tous les mois », car une perte est définitive et le repère dans Plus marche sans autorisation. Une valeur illisible vaut aussi « Tous les mois ».
3. **Sauvegarde incomplète confirmée** : noter la date ? Recommandation : oui. Le fichier contient tout ce que l'appli sait encore lire ; sans cela, une seule photo perdue afficherait « À refaire » pour toujours. À confirmer, car l'import, lui, efface la date dès qu'il y a un manque.
4. **Manques sans texte adapté** : entrée anonyme, et lien batterie-quad écarté. Aujourd'hui : « sans nom : une information. » et « B-07 : une information. ». Proposition : `sauvegarde.manque.inconnu`, « Une donnée que l'appli n'arrive pas à identifier. », et `sauvegarde.manque.lien_quad`, « Batterie {nom} : un des quads qui vont avec. »
5. **« Tout voir » après 10 manques** : ajouté, car on ne peut pas confirmer une perte qu'on ne peut pas lire. D'accord ?
6. **Rappel : 30 jours, vers 18 h, sans relance** entre deux. D'accord ?
7. **`apropos.donnees.texte`** n'est vrai qu'une fois BUG-001 corrigé (copie automatique du système). Recommandation : BUG-001 avant la version diffusée, sinon retirer la phrase.
8. **m2 de BUG-004** (codes presque identiques) : rien à ajouter à l'écran, la batterie écartée est déjà nommée.
9. **À propos, textes validés repris hors de leur écran** : « Ces rappels t'aident… » et « Ne te fie pas à ce temps… » parlent d'une chose qui n'est pas affichée ici. La planche les garde mot pour mot. Recommandation : deux variantes, « Les rappels de l'appli t'aident à suivre tes batteries. Ils ne remplacent pas les consignes du fabricant de ta batterie et de ton chargeur. » et « Ne te fie pas au temps de vol estimé pour atterrir : surveille la tension de ta batterie en vol et suis les consignes de son fabricant. »

### Réponses du PO (2026-12-25) [P]
1. **Batterie gonflée ici, « Bonne » dans le fichier : signaler ne suffit pas.** Un bilan se ferme vite, et une batterie redevenue « Bonne » est de nouveau proposée partout. **L'import garde l'état le plus prudent.**
   - Ordre : Bonne, puis À surveiller, puis Retirée, puis Gonflée (BUG-041, 2026-12-28 : Gonflée l'emporte sur Retirée dans les deux sens). Si l'état d'ici est plus grave que celui du fichier, il est gardé. Sinon, celui du fichier vaut.
   - Même batterie : même identifiant ou même code de QR. Si deux batteries d'ici correspondent, la plus grave compte.
   - Ce n'est pas deviner : c'est l'état que le pilote a noté lui-même. S'il s'est trompé, le corriger coûte un appui ; l'erreur inverse peut faire recharger une batterie dangereuse.
   - L'état gardé est écrit dans la même transaction que l'import et noté dans l'historique de la batterie, à la date de l'import. Tout le reste vient du fichier, sauf la marque « chargée » d'ici d'une batterie gonflée après l'import, gardée si le fichier ne la dit pas chargée (BUG-042, 2026-12-28).
   - Ne contredit pas BUG-004 : là, un même fichier se contredit et rien ne dit quelle ligne est vraie.
   - Gonflée ici et absente du fichier : nommée avant et après. État illisible ici, base illisible ou téléphone neuf : rien à comparer, donc l'appli demande de vérifier les batteries avant de recharger.
2. **Rappel actif au départ** : oui, « Tous les mois ». Valeur illisible : pareil. La demande de notifications ne part que d'un appui.
3. **Sauvegarde incomplète confirmée** : la date est notée. Le pilote a vu les manques avant de partager. À l'import, la date reste effacée s'il y a un manque : là, les données viennent de changer et une nouvelle sauvegarde est utile.
4. **Manques sans texte adapté** : les deux textes proposés sont acceptés. L'entrée anonyme n'est affichée qu'une fois.
5. **« Tout voir »** : oui, pour les manques comme pour les pertes. Une batterie gonflée est toujours affichée, jamais repliée.
6. **30 jours, vers 18 h, sans relance** entre deux : oui.
7. **BUG-001 avant toute version diffusée** ; sinon, retirer `apropos.donnees.texte`.
8. **m2 de BUG-004** : rien à ajouter, la batterie écartée est nommée.
9. **À propos** : les deux variantes sont acceptées, sous des clés propres (`apropos.batteries.rappels`, `apropos.estimations.securite`). Les textes d'origine ne changent pas.
10. **Compléments après le 031b** (2026-12-25) :
    - Gonflée ici et Retirée ici, pour une seule batterie du fichier : « Gonflée » l'emporte, elle seule dit de ne pas recharger.
    - Gonflée dans le fichier et pas ici : annoncée avant et après. Les autres états plus graves du fichier restent dans « autres changements ».
    - État illisible ici et batterie absente du fichier : l'appli le dit et demande de la vérifier. Elle est peut-être gonflée.
    - État gardé : `derniere_sauvegarde` est effacée, comme pour un fichier incomplet. Ce fichier, réimporté sur un téléphone neuf, remettrait la batterie « Bonne ».

### À reporter dans la planche
- **Bilan complet** : B-07 y garde son état, donc ajouter `sauvegarde.apres.refaire` sous sa ligne. Seul écran déjà dessiné qui change.
- Les quatre autres textes ajoutés après le 031b concernent des cas non dessinés ; pas de nouvel écran nécessaire.

### À éviter au codage
- **Titre « Importer cette sauvegarde ? »** : à 320 de large et police × 2, il se coupe au milieu d'un mot sur la planche. Dans l'appli, il passe à la ligne entre les mots ; si un mot seul ne tient pas, réduire ce titre. À vérifier dans le 031d.

### Pour l'architecte et le développeur
- **Comparaison** (§4.3) : fonction pure à ajouter, à partir de `lireTout` et de l'analyse. L'état prudent est relu et écrit **dans** la transaction de remplacement ; ce qui a été gardé est rendu à l'écran pour le bilan.
- **Manques avant le partage** (§3) : `exporter` du 031a prépare et partage d'un seul coup, et ne rend les manques qu'une fois le partage refermé. Il faut deux étapes, préparer puis partager ; « Partager à nouveau » réutilise le même fichier.
- **Photos** : elles sont rangées avant la transaction. Les écrire sous un **nouveau nom**, et n'effacer les anciennes qu'après la réussite ; sinon un échec perdrait les photos actuelles.
- **Taille** : `TAILLE_MAX` compte des caractères, le sélecteur donne des octets, et parfois rien (`size` facultatif). Un fichier accentué valable peut dépasser 50 Mo : prévoir une marge avant lecture, l'analyse garde la limite exacte.
- **Fichier dans le cache** : l'effacer au lancement suivant, pas dès le retour du partage, car l'appli qui le reçoit peut encore le lire.
- **Bibliothèques absentes de `package.json`** : `expo-sharing`, `expo-document-picker`, `expo-file-system`, et `expo-notifications` si le 027 n'est pas passé. À installer avec `npx expo install`.
- **Licences** des bibliothèques et de Figtree : à présenter avant une diffusion publique ? Non dessiné, à trancher au 033.

### Changements proposés dans les fichiers existants (non faits)
- `decoupage.md` : 031 ajouter la comparaison avant import et le bilan ; 032 placer le réglage dans l'écran Sauvegarde et ajouter le repère « À refaire » ; 033 dépend aussi de BUG-001.
- `architecture.md` §10 : le rappel de sauvegarde est dans l'écran Sauvegarde, pas dans Réglages. §7, étape 3 : la confirmation nomme ce qui est perdu.
- `identite.md` §8 : `bat.scan.ouvrir_reglages` sert aussi ici ; la renommer `commun.ouvrir_reglages`.
- `fr.json` : textes des §7.2 et §7.3, ajoutés par les tickets 031 à 033.
- Fiche 011 : `sauvegarde.manque.pieces_build`, renvoyer à la version corrigée.

### Exemples de la planche
Téléphone : 12 batteries, 214 cycles, 3 quads, 5 builds, 7 pièces. Fichier du 3 décembre : 10, 187, 3, 4, 7. Les 27 cycles d'écart sont 5 sur B-11 et B-12, comptés avec leur historique, et 22 sur les autres. B-07 et B-12 sont gonflées sur le téléphone : B-07 est « Bonne » dans le fichier, B-12 n'y est pas. Fichier abîmé : B-03 écartée avec ses 19 cycles, donc 9 batteries et 168 cycles.

### Non vérifié
Police intégrée à la planche le 2026-12-25.

Rendu de la planche dans un navigateur, appareil, plein soleil, lecteur d'écran, police agrandie : aucun essai. Comportement réel du partage et du choix de fichier dans Expo Go : lu dans la documentation, non essayé.
