# Maquettes 024 à 028 : batteries, QR codes, scan, stockage, résistance interne

État : **validée par le porteur le 2026-12-25**, choix recommandés compris (§9, D29 à D31). Textes relus par le PO le 2026-12-25 (§8.3), à relire par un pilote expérimenté avant la publication publique.
Planche : `docs/design/maquettes-024-028.html`. Style et composants : `docs/design/identite.md`, dont §5.2 (batterie scannée) et §5.3 (liste), déjà validés.

**Tout est un exemple** : numéros, cycles, dates, mesures et codes QR. Les batteries reprennent des caractéristiques du catalogue (6S 1 300 mAh 160C, 203 g).

---

## 1. Parcours

| Moment | Chemin | Appuis |
|---|---|---|
| Au terrain, retour de vol | Scanner, viser, « +1 cycle » | 2 |
| Batterie suivante | « Scanner la suivante », viser, « +1 cycle » | 2 |
| À l'établi, nouveau lot | Ajouter, nombre, S et capacité, Enregistrer, puis la planche de QR codes | – |
| Après la charge | Menu « … », « Marquer chargées », cocher, valider (choix B2) | – |
| Au rappel | Toucher la notification, cocher, « Marquer en stockage » | – |

L'appli s'ouvre sur l'onglet Batteries : « Scanner » est là dès l'ouverture, sauf s'il n'y a aucune batterie.

## 2. Règles communes

- **Un seul élément fort par écran** : « Scanner » dans la liste, « +1 cycle » dans la fiche, le bloc rouge si la batterie est gonflée.
- **État** : icône et mot, toujours. Gonflée et retirée gardent leur badge plein.
- **Aucun conseil de sécurité ajouté** : les textes du §6.6 sont repris mot pour mot, en entier, jamais repliés.
- **Mention de charge**, la même dans la liste et la fiche :

| `chargee_depuis` | Texte |
|---|---|
| vide | rien |
| aujourd'hui (jour du calendrier du téléphone) | `bat.liste.chargee_aujourdhui` |
| 1 à 60 jours | `bat.liste.chargee_depuis` |
| illisible, jour à venir, ou plus de 60 jours | `bat.liste.chargee_sans_date` |

- **Gonflée encore chargée** : le badge et la mention de charge, ensemble.
- **Mode terrain** : mêmes positions, commandes cernées. Bouton de mode dans la liste, le scanner et la fiche.
- **Chargement** : données locales, aucun indicateur sous 300 ms. **Hors ligne** : tout marche.
- **Police agrandie (≥ 130 %)** : la valeur passe sous son libellé, les boutons côte à côte s'empilent. **320** : même ordre.
- **Erreur d'enregistrement** : `commun.erreur_enregistrement`, la saisie reste.

---

## 3. Mes batteries (024)

**Problème** : enregistrer 10 batteries identiques sans 10 saisies, et repérer tout de suite celle qu'il ne faut plus utiliser.

### Liste
- Celle de `identite.md` §5.3 : une ligne par batterie, « Scanner un QR code » fixe en bas (« Scanner » avant le ticket 061), `bat.avertissement.general` à la fin.
- Tri : **état** (gonflée, à surveiller, bonne, retirée, puis le plus de cycles), **cycles** (le plus d'abord), **date d'achat** (la plus ancienne d'abord, sans date à la fin). Le dernier tri est gardé. Le badge « Gonflée » reste visible dans tous les tris.
- Menu « … » : QR codes à imprimer (025), Marquer chargées et Marquer en stockage (027). Chaque entrée arrive avec son ticket.
- **Lecteur d'écran** (PO, 2026-12-26) : ce qui est affiché sur la ligne est dit, dans l'ordre numéro, état, charge, nom, caractéristiques, cycles. L'état et la charge gardent leurs textes affichés, le nom est dit en entier. Une partie absente disparaît avec sa virgule.

### Ajouter, une ou plusieurs
- **Un seul formulaire.** « Nombre de batteries » vaut 1 au départ, de 1 à 20.
- Obligatoires : nombre d'éléments et capacité. Le numéro est déjà proposé. Le reste est sous « Facultatif » : **type de batterie** en premier, puis nom, taux de décharge, marque, date d'achat, prix, poids.
- **Type de batterie** (PO, 2026-12-25) : la ligne affiche « Je ne sais pas » tant que rien n'est choisi. Un appui ouvre sur place quatre lignes de 56 (Lipo, LiHV, Li-ion, Je ne sais pas) et `bat.chimie.aide`. Jamais deviné. Une série a un seul type.
- **À 1** : champ « Numéro », prérempli avec le prochain libre.
- **À 2 ou plus** : le champ devient « Début du numéro » (« B- »), avec les numéros créés juste dessous : « B-08 à B-17 ». L'appli continue après le plus grand numéro existant, retirées comprises. Le nom disparaît : il serait le même partout. S'il était déjà tapé, `bat.ajout.nom_serie` le dit, et il revient si on repasse à 1.
- Prix et poids : ceux **d'une seule** batterie, le libellé le dit.
- **« Effacer la date »** (PO, 2026-12-26) : sous « Date d'achat », seulement si une date est choisie, même refusée. Vide la date sans confirmation.
- Numéro déjà pris : avertissement orange sous le champ, le bouton marche.
- Série enregistrée en une fois : toutes ou aucune. Écran suivant : « Créer la planche » ou « Plus tard ». Pour une seule batterie : le même écran au singulier (§12, ticket 061), sauf si elle vient d'une étiquette scannée : retour à la liste avec une confirmation.
- Saisie en cours retrouvée si l'appli se ferme, comme au ticket 014.

### Changer l'état
- Depuis la fiche, ligne « État ». Quatre lignes de 56 ; **l'appui enregistre aussitôt**, l'écran reste ouvert.
- « À surveiller » : `bat.etat.a_surveiller.aide` dessous. « Gonflée » : bloc rouge avec `bat.etat.gonflee.alerte` en entier. En bas : `glossaire.batterie_gonflee`, sauf si le bloc rouge est affiché.
- **Quitter « Gonflée » pour « Bonne » ou « À surveiller » demande confirmation** : un appui de travers ne doit pas effacer l'avertissement. Passer à « Retirée » n'en demande pas.
- **Même confirmation** (`bat.etat.a_ete_gonflee`) en quittant « Retirée » ou un état illisible pour « Bonne » ou « À surveiller », si l'historique dit que la batterie a été gonflée. Sinon, « Gonflée », « Retirée », « Bonne » effacerait l'avertissement sans question (PO, 2026-12-25).
- « Retirée » choisie : `bat.scan.retiree.resume` dessous, en entier, avec la mise au rebut.

### Fiche ouverte depuis la liste
La même que la fiche scannée (§5), puis « Cette batterie » : État, Résistance interne (028), Caractéristiques. Menu « … » : Imprimer son QR code (§12, ticket 061 ; absent si elle est gonflée ou retirée), Modifier, Supprimer.
- Renuméroter : `bat.modifier.numero_aide`. Le QR code reste valable.
- Caractéristiques : le type de batterie y figure toujours, « Je ne sais pas » compris. S'il est connu, il suit aussi « 6S · 1 300 mAh · 160C » en tête de fiche.
- Supprimer : question (`bat.supprimer.question_gonflee` si elle est gonflée), puis effacement. Si la batterie a des cycles ou des mesures, rien n'est effacé et l'appli propose « Retirée », sauf si elle l'est déjà. Gonflée : `bat.supprimer.refusee_aide_gonflee`, pour ne pas la pousser trop tôt vers « Retirée » (PO, 2026-12-26).

| État | Affichage |
|---|---|
| Aucune batterie | `bat.liste.vide`, « Ajouter » en principal. Ni « Scanner » (PO, 2026-12-26 : il demanderait la caméra pour rien ; sa place reste vide), ni tri ni menu |
| État illisible | Ligne **en tête de liste, quel que soit le tri** : icône « ? », « État illisible », mention de charge si elle est encore notée chargée (PO, 2026-12-26), phrase sur le rappel. Ni caractéristiques ni cycles, affichés ou lus. Un appui ouvre le choix de l'état |
| Erreur de lecture | `bat.liste.erreur` et « Réessayer » |
| S ou capacité vide, 0 ou illisible | Contour rouge, icône, message ; l'écran remonte au premier champ en erreur |
| S ou capacité inhabituels | `bat.ajout.valeur_inhabituelle` sous le champ, sans bloquer (PO, 2026-12-26) |
| Panne en changeant l'état | La coche ne bouge pas ; sous l'état choisi, `bat.etat.echec_gonflee`, `.echec` ou `.echec_illisible` (PO, 2026-12-26) |
| Panne en supprimant | `bat.supprimer.echec` (PO, 2026-12-26) |
| Date d'achat dans le futur | `bat.ajout.achat_futur`, bloquant sur ce champ |
| Nom long | 2 lignes puis « … » dans la liste, en entier dans la fiche |
| Compteur à 4 chiffres | Une ligne, aligné à droite |

**Critères d'acceptation**
- [ ] Avec B-01 à B-07, une série de 10 annonce « B-08 à B-17 » avant l'enregistrement et crée exactement ces numéros.
- [ ] Panne pendant la série : aucune batterie créée, la saisie reste.
- [ ] Une batterie à l'état illisible est visible dans les trois tris ; choisir un état la répare.
- [ ] Choisir « Gonflée » affiche le texte exact du §6.6, sans appui de plus.
- [ ] Une charge de 61 jours, de demain ou illisible affiche « Chargée, date à vérifier », jamais une durée.
- [ ] 320 de large, police × 2 : « Gonflée : ne plus utiliser » se lit en entier.

---

## 4. Planche de QR codes (025)

**Problème** : passer d'une série de batteries à des étiquettes collées, sans code illisible.

### Écran
- **Choix** : liste à cocher. Après un ajout, ou depuis le menu d'une fiche (061), les batteries concernées sont cochées ; sinon rien ne l'est, « Tout choisir » est en haut. Gonflées et retirées n'y sont pas : `bat.liste.masquees.info`. État illisible non plus : `bat.lot.illisibles`.
- **Aperçu** de la page, nombre de codes et de pages, consigne d'impression, consigne de découpe (`bat.planche.decoupe`), « Partager le PDF » (principal), « Imprimer » (secondaire).

### Étiquette et page, en millimètres

| Élément | Cote |
|---|---|
| Code seul | **15 × 15** (21 modules de 0,71) |
| Marge blanche autour du code | 3 (4 modules, valeur de la norme QR) |
| Numéro | sous le code, chiffres d'environ 3 de haut, graisse 600, noir |
| Étiquette découpée | **21 × 26** |
| Trait de coupe | 0,2, gris, au bord de l'étiquette, hors de la marge blanche |
| Page | A4, marges 10,5 (côtés) et 10 (haut) |
| Grille | 9 × 10, soit **90 étiquettes par page** |
| Contrôle | trait de **50 mm** en haut, avec sa consigne |

- Noir sur blanc, dans les deux modes. L'étiquette ne porte que le numéro (D14).
- Numéro long (PO, 2026-12-26) : réduit jusqu'à 2 mm de haut, puis coupé au milieu par « … ». Tous les chiffres de la fin restent s'ils tiennent, le reste de la place est partagé entre le début et la fin. Le code reste juste.
- Ordre : par numéro (B-2 avant B-10), à l'écran et sur la page ; même numéro, la plus ancienne d'abord (PO, 2026-12-26).
- Le trait de 50 mm sert à voir si l'imprimante a réduit la page, le premier risque pour un code de 15 mm.

| État | Affichage |
|---|---|
| Rien de coché | Bouton désactivé et `bat.planche.aucune` |
| Aucune batterie à proposer | `bat.planche.vide` |
| Plus de 90 | Pages suivantes, « 96 QR codes · 2 pages » |
| PDF impossible | `bat.planche.erreur`, « Réessayer », la sélection reste |
| PDF créé, partage ou impression en panne | `bat.planche.partage_impossible` ou `.impression_impossible`, « Réessayer » ; l'autre bouton efface le message |
| Partage ou impression annulés | Retour à l'aperçu, sans message |
| Deux étiquettes au même texte | Les deux sont imprimées : chaque code reste différent. L'aperçu prévient : `bat.planche.identiques` |

**Critères d'acceptation**
- [ ] Imprimée à 100 % : le trait mesure 50 mm (± 0,5) et un code 15 mm (± 0,3).
- [ ] Chaque code imprimé ouvre la bonne fiche avec le S25 Ultra, étiquette collée sur une batterie.
- [ ] 90 batteries tiennent sur une page, 91 en font deux.
- [ ] Une étiquette reste lisible après découpe sur le trait.

---

## 5. Scanner et « +1 cycle » (026)

**Problème** : noter une batterie en moins de 5 secondes, dehors, avec des gants, sans se tromper.

### Scanner
- Plein écran. Grand cadre, consigne, lampe. Textes toujours sur un fond opaque, jamais sur l'image.
- « Choisir dans la liste » reste en bas : étiquette abîmée, caméra en panne ou refusée.
- Code reconnu : vibration courte, la fiche s'ouvre, sans écran intermédiaire.

### Fiche, avant et après l'appui
- **Avant** : numéro, état, charge, compteur, « +1 cycle », puis « -1 » et le bouton de charge.
- **Après** : compteur à 43, vibration, confirmation avec « Annuler » pendant 6 s. En bas, « Scanner la suivante ». Les lignes facultatives apparaissent **à ce moment**, sous « Cycle 43, facultatif ».
- Pourquoi après seulement : elles sont enregistrées dans un cycle. Affichées avant, une durée saisie irait au vol précédent. C'est un écart avec la planche validée (choix B1).
- Si la batterie était chargée : `bat.fiche.cycle_note_plus_chargee`, et le bouton de charge redevient « Marquer chargée ».
- « +1 cycle » garde sa place. Un deuxième appui dans la seconde est ignoré.
- Durée : minutes et secondes. Tension : par élément, au-dessus de 4,5 V refusée ; le cycle reste noté. Quad : ligne absente tant qu'il n'y a aucun quad.

### Budget des 5 secondes, à mesurer sur l'appareil
Ouverture de l'appli jusqu'à « Scanner » : 1,5 s. Caméra prête et code lu : 2 s. Fiche affichée et appui : 1,5 s. Ce sont des **objectifs**, pas des mesures.

| État | Affichage |
|---|---|
| QR d'une autre appli, ou code incomplet | `bat.scan.autre_code` dans le scanner, qui continue. Aucun lien du code n'est ouvert |
| Code au bon format, batterie absente | `bat.scan.inconnu`, « Rescanner », « Créer une batterie ». La nouvelle batterie **reprend ce code** : l'étiquette reste bonne |
| Caméra jamais demandée | Question du système à l'ouverture du scanner |
| Caméra refusée | `bat.scan.camera_refusee`, « Ouvrir les réglages », « Choisir dans la liste » |
| Caméra en panne ou prise | `bat.scan.camera_erreur`, « Réessayer », « Choisir dans la liste » |
| Gonflée | `identite.md` §5.2 : bloc rouge, compteur réduit, « Noter un vol déjà fait ». Ni bouton de charge ni facultatif |
| Retirée | Même structure en gris |
| État illisible | Choix de l'état d'abord. Pas de « +1 cycle » tant qu'il n'est pas choisi : elle est peut-être gonflée |
| 0 cycle | « -1 » désactivé, avec `bat.fiche.moins_un.aucun` |
| « -1 » qui remet la charge | `bat.fiche.cycle_retire_chargee` |
| Échec du « +1 » | Le compteur revient, `bat.fiche.erreur_cycle` |

**Critères d'acceptation**
- [ ] Sur le S25 Ultra, appli fermée, mode avion, gants fins, plein soleil : de l'icône de l'appli au cycle noté en moins de 5 s, 9 fois sur 10.
- [ ] Deux appuis en moins d'une seconde : un seul cycle.
- [ ] « Annuler » et « -1 » remettent la charge avec sa date d'origine.
- [ ] La durée saisie après le cycle 43 est enregistrée dans le cycle 43.
- [ ] Un QR de site web n'ouvre rien et n'arrête pas le scanner.
- [ ] 320 × 640, police × 2 : « +1 cycle » est visible en entier sans défiler.

---

## 6. Chargée, stockage et rappel (027)

**Problème** : ne pas oublier une batterie pleine, sans saisie pénible après chaque charge.

- **Un seul bouton de charge dans la fiche** : « Marquer chargée », ou « Marquer en stockage » si elle l'est déjà. Jamais les deux. Il change de sens au même endroit : un deuxième appui dans la seconde est ignoré, et chaque appui est confirmé (`bat.charge.notee`, `bat.stockage.note`). Sinon, un double appui effacerait la charge, donc le rappel, sans que le pilote le voie (PO, 2026-12-25).
- **Plusieurs à la fois** (choix B2) : même liste à cocher que la planche. « Marquer chargées » montre celles qui ne le sont pas ; « Marquer en stockage », celles qui le sont, avec `bat.lot.stocker_aide`. Gonflées, retirées et états illisibles n'y sont pas. Toutes ou aucune.
- **Première fois** : la charge est enregistrée **d'abord**, puis un panneau explique le rappel avant la question du téléphone. Ses deux boutons ignorent les appuis pendant la première seconde : il s'ouvre sous le doigt, et ne revient pas (PO, 2026-12-26).
- **Notifications non autorisées** (refusées, ou « Plus tard ») : une ligne sous le titre de la liste, seulement si une batterie est chargée. Bouton « Autoriser les rappels » si le téléphone peut encore poser la question, sinon « Ouvrir les réglages ». Les mentions « Chargée depuis… » restent le repère.
- **Texte du rappel de stockage** : « si elle n'est pas gonflée » (« si elles ne sont pas gonflées ») vient avant la tension, dans ses six variantes (porteur, 2026-12-26, D37).
- **Notification touchée** : stockage, la liste à cocher « Marquer en stockage », rien de coché d'avance ; gonflée, sa fiche, ou la liste triée par état s'il y en a plusieurs.
- **Réglage** : Plus, Réglages, « Rappel de stockage », de 1 à 7 jours, avec `bat.stockage.reglage.aide` et `glossaire.tension_stockage`.
- **Replanifier** à chaque ouverture, marquage, cycle, changement d'état et réglage.

| État | Affichage |
|---|---|
| Date non fiable | « Chargée, date à vérifier » et, dans la fiche, `bat.fiche.charge_sans_date.aide`. **Gonflée ou retirée : la mention seule**, car l'aide parle de stockage |
| Gonflée et chargée | Pas de bouton de charge. `bat.fiche.charge_gonflee.aide` sous la mention, quelle que soit la date (PO, 2026-12-26). Son rappel est à part (`bat.gonflee.notif.*`) |
| Aucune batterie à cocher | `bat.lot.vide_charger` ou `bat.lot.vide_stockage` |
| Délai à 1 ou à 7 | Le bouton « moins » ou « plus » est désactivé |
| Délai jamais réglé | 2 jours, sans message |
| Délai réglé mais illisible ou hors limites | 2 jours, et `bat.rappel.reglage.illisible` dans le réglage et en tête de liste, jusqu'au nouveau choix. « Choisir le délai » dans la liste, « Garder 2 jours » dans le réglage |
| Délai non enregistré | L'ancienne valeur revient, `bat.rappel.reglage.erreur_ecriture` |
| Charge ou stockage non noté | `bat.charge.erreur` ou `bat.stockage.erreur` ; la mention ne change pas, nouvel essai aussitôt |
| Rappels non mis à jour | `bat.rappel.erreur`, après la confirmation en cours ; rien n'est défait |
| Rappels non mis à jour, **gonflée ou retirée** | Pas de bandeau : `bat.rappel.erreur_ecartee` dans la page, juste sous la consigne, dans la fiche et dans « État ». Reste tant que la dernière mise à jour a échoué. Avant la ligne « valeur refusée » du 026 (PO, 2026-12-26) |
| Consigne d'une **gonflée ou retirée** qui s'affiche | Tout message sans « Annuler » est retiré ; avec « Annuler », il finit ses 6 s. Le panneau des rappels ne s'ouvre pas : il attend une autre charge |
| Même échec, **liste** contenant une gonflée ou une retirée | `bat.rappel.erreur_liste`, premier avis en tête, sans bandeau tant que la liste est au premier plan. Aucune gonflée ni retirée : le bandeau (PO, 2026-12-26) |
| Autorisation illisible | `bat.rappel.inconnu` et « Ouvrir les réglages », là où « Rappels coupés » s'afficherait. Lecture en cours : rien |
| Question du téléphone en échec | `bat.rappel.demande.erreur` |
| Erreur pendant un lot | `commun.erreur_enregistrement`, les cases restent cochées |

**Limite connue, à garder dans la fiche 027** : si l'heure du téléphone est corrigée sans rouvrir l'appli, les rappels gardent leur mauvaise date jusqu'à la prochaine ouverture. Le téléphone peut aussi retarder une notification. L'appli ne dit donc jamais qu'elle préviendra à coup sûr.

**Critères d'acceptation**
- [ ] Refuser les notifications n'empêche aucun marquage ; la charge est enregistrée.
- [ ] Une gonflée ou une retirée n'apparaît jamais dans « Marquer chargées » ni « Marquer en stockage ».
- [ ] Bonne et gonflée chargées le même jour : deux notifications, textes exacts du §6.6.
- [ ] Le réglage ne descend pas sous 1 et ne dépasse pas 7, et survit à un redémarrage.
- [ ] Notifications autorisées depuis les réglages du téléphone : la ligne disparaît au retour dans l'appli.

---

## 7. Résistance interne (028)

**Problème** : voir la valeur monter au fil des mois, sans que l'appli joue à l'expert.

- Dernière mesure en grand, courbe fine dès **3 mesures faites sur au moins 2 jours différents** (PO, 2026-12-26), puis l'historique, la plus récente d'abord.
- **Aucun jugement** : ni seuil, ni couleur, ni « bonne » ou « mauvaise ». L'appli n'a pas de règle pour ça.
- La courbe part de **zéro**, pour ne pas grossir un petit écart. Le lecteur d'écran l'ignore : tout est dans la liste.
- **Saisie** : « Total » ou « Par élément ». Par élément : un champ par élément, tous obligatoires, et le total apparaît dès que tous sont valables, suit chaque frappe et disparaît si l'un d'eux est vidé ou refusé : une somme partielle passerait pour la résistance de la batterie (PO, 2026-12-26). Date du jour, modifiable.
- Toucher une mesure montre son détail et le lien pour la supprimer. Un chevron en `texte2`, le même sur toutes les lignes, vers le bas fermée, vers le haut ouverte (PO, 2026-12-26). Supprimer : confirmation avec « Annuler » pendant 6 s.
- **Gonflée ou retirée** : l'historique reste lisible, « Ajouter une mesure » disparaît. Mesurer demande un chargeur : sur une gonflée, `bat.ri.arret_gonflee` le dit. État illisible : pas de mesure avant le choix de l'état.
- `bat.ri.limite` toujours visible sous la valeur : une valeur stable ne doit pas rassurer à tort (PO, 2026-12-25).

| État | Affichage |
|---|---|
| Aucune mesure | `bat.ri.vide` et « Ajouter une mesure » |
| Gonflée ou retirée, aucune mesure | `bat.ri.aucune`, sans bouton ; si une mesure est abîmée, seulement `bat.ri.illisible` |
| 1 ou 2 mesures, ou toutes du même jour | Pas de courbe, sans message |
| Lecture en panne | `bat.ri.erreur` et « Réessayer », sans bouton d'ajout |
| Suppression en panne | `bat.ri.erreur_suppression` sous le lien, la mesure reste |
| « Annuler » en panne | `bat.ri.erreur_remise` |
| Ligne de la fiche, au moins une mesure abîmée, même ancienne | `bat.ri.derniere_lisible`, ou `bat.ri.ligne_illisible` s'il n'en reste aucune lisible |
| Ligne de la fiche, lecture en panne | `bat.ri.ligne_erreur` |
| Valeur vide, 0 ou illisible | `perso.valeur.invalide` sous le champ |
| Mesure abîmée | `bat.ri.illisible`, les autres s'affichent |
| Date dans le futur | `bat.ri.date_future` |

**Critères d'acceptation**
- [ ] « 3,4 » et « 3.4 » sont acceptés.
- [ ] Six valeurs par élément donnent leur somme, à 0,1 mΩ près.
- [ ] Aucun mot ni couleur ne qualifie une valeur.
- [ ] Une mesure supprimée puis annulée revient à sa date.

---

## 8. Textes

### 8.1 Déjà dans `fr.json`, repris tels quels
`bat.etat.*`, `bat.liste.titre`, `.vide`, `.chargee_depuis`, `.masquees.info`, `bat.stockage.*`, `bat.gonflee.notif.*`, `bat.numero.*`, `bat.avertissement.general`, `bat.fiche.bouton_cycle`, `.tension_repos` (et `.unite`, `.erreur`), `.cycle_note_plus_chargee`, `apparence.*`, `commun.reessayer`, `commun.fermer`, `cat.champ.s`, `.capacite_mah`, `.c`.

### 8.2 Déjà rédigés, absents de `fr.json`
- `identite.md` §8 : les autres `bat.fiche.*`, `bat.scan.*` et `bat.liste.*`, dont `bat.liste.chargee_sans_date`, `commun.ajouter`, `commun.annuler`, `commun.erreur_enregistrement`.
- Besoins §6.6 : `glossaire.batterie_gonflee` (024), `glossaire.tension_stockage` (027).
- `maquettes-013-015.md` : `perso.valeur.invalide`, `perso.prix.invalide`, `perso.poids.invalide`, `perso.brouillon`, `perso.champ.nom`, `perso.champ.marque`, `perso.facultatif.titre`.

### 8.3 Nouveaux, relus par le PO le 2026-12-25

« (PO) » dans la colonne « Où » : texte corrigé ou ajouté à la relecture. Les autres sont acceptés tels quels.

Pluriels par i18next, séparés ici par « / ». Une clé qui a aussi un `.aide` ou un `.a11y` s'écrit à plat.

**Liste, ajout, état (024)**

| Clé | Où | Texte exact |
|---|---|---|
| `bat.liste.tri.cycles` / `.achat` | tri actif | Tri : cycles / Tri : date d'achat |
| `bat.liste.menu.a11y` | bouton « … » | Autres actions sur tes batteries |
| `bat.liste.ligne.a11y` | lecteur d'écran, début (PO, 2026-12-26) | Batterie {numero} |
| `bat.liste.ligne.elements.a11y` | lecteur d'écran (PO, 2026-12-26) | {n} élément / {n} éléments |
| `bat.liste.ligne.capacite.a11y` | lecteur d'écran (PO, 2026-12-26) | {n} milliampère-heure / {n} milliampères-heures |
| `bat.liste.ligne.taux.a11y` | lecteur d'écran (PO, 2026-12-26) | taux de décharge {n} C |
| `bat.liste.ligne.cycles.a11y` | lecteur d'écran (PO, 2026-12-26) | {n} cycle / {n} cycles |
| `bat.illisible.titre` | ligne, choix de l'état | État illisible |
| `bat.illisible.texte` | dessous (PO) | L'appli ne sait plus si cette batterie est bonne ou gonflée. Regarde-la avant de t'en servir, puis choisis son état. En attendant, elle n'a aucun rappel. |
| `bat.ajout.titre` | formulaire | Ajouter des batteries |
| `bat.ajout.nombre` | compteur | Nombre de batteries |
| `bat.ajout.moins.a11y` / `.plus.a11y` | boutons | Une batterie de moins / Une batterie de plus |
| `bat.ajout.numero` | champ, une batterie | Numéro |
| `bat.ajout.prefixe` | champ, série | Début du numéro |
| `bat.ajout.apercu` | sous le champ | Numéros créés : {premier} à {dernier} |
| `bat.ajout.numero_manquant` | erreur | Donne un numéro à cette batterie. |
| `bat.ajout.entier_invalide` | S ou capacité | Entre un nombre entier plus grand que 0. |
| `bat.ajout.valeur_inhabituelle` | sous S ou la capacité, sans bloquer (PO, 2026-12-26) | Cette valeur paraît inhabituelle. Vérifie le nombre d'éléments et la capacité. |
| `bat.ajout.achat` | champ | Date d'achat |
| `bat.ajout.achat_effacer` | bouton, si une date est choisie (PO, 2026-12-26) | Effacer la date |
| `bat.ajout.achat_futur` | erreur (PO) | Choisis la date d'aujourd'hui ou une date passée. |
| `bat.ajout.nom_serie` | série, nom déjà tapé (PO) | Le nom ne sera pas repris : il serait le même pour toute la série. |
| `bat.chimie.libelle` | première ligne de « Facultatif », caractéristiques (PO) | Type de batterie |
| `bat.chimie.lipo` / `.lihv` / `.li_ion` | choix (PO) | Lipo / LiHV / Li-ion |
| `bat.chimie.inconnu` | choix, et valeur au départ (PO) | Je ne sais pas |
| `bat.chimie.aide` | sous les choix (PO) | Il est écrit sur l'étiquette ou sur la fiche du fabricant. Dans le doute, laisse « Je ne sais pas ». |
| `bat.ajout.prix` / `.poids` | champs | Prix d'une seule batterie / Poids d'une seule batterie |
| `bat.ajout.enregistrer` | bouton | Enregistrer la batterie / Enregistrer les {n} batteries |
| `bat.ajout.faite` | titre de l'écran après une seule batterie (061) ; confirmation si elle vient d'une étiquette scannée | Batterie {numero} ajoutée |
| `bat.ajout.une_suite` | dessous (PO, 2026-12-26, 061) | Colle son QR code dessus pour la retrouver en la scannant. |
| `bat.ajout.creer_qr` | bouton principal (PO, 2026-12-26, 061) | Créer son QR code |
| `bat.ajout.serie_faite` | écran après une série | {n} batteries ajoutées |
| `bat.ajout.serie_suite` | dessous | Colle un QR code sur chacune pour la retrouver en la scannant. |
| `bat.ajout.creer_planche` / `.plus_tard` | boutons | Créer la planche / Plus tard |
| `bat.etat.titre` | ligne, écran | État |
| `bat.etat.titre_batterie` | titre de l'écran | État de {numero} |
| `bat.etat.quitter_gonflee` | confirmation (PO) | {numero} est notée gonflée. Une batterie qui a gonflé reste abîmée, même si elle paraît normale aujourd'hui. Change son état seulement pour corriger une erreur. |
| `bat.etat.a_ete_gonflee` | confirmation, retirée ou illisible (PO) | {numero} a déjà été notée gonflée. Une batterie qui a gonflé reste abîmée, même si elle paraît normale aujourd'hui. Change son état seulement pour corriger une erreur. |
| `bat.etat.garder_gonflee` / `.changer` | boutons (PO) ; `commun.annuler` remplace le premier pour `a_ete_gonflee` | Garder « Gonflée » / Corriger l'état |
| `bat.etat.echec_gonflee` | panne, « Gonflée » choisi (PO, 2026-12-26) | « Gonflée » n'est pas enregistré. Ne recharge plus {numero} et ne vole plus avec, même si l'appli ne la montre pas comme gonflée. Réessaie. |
| `bat.etat.echec` | panne, autre choix (PO, 2026-12-26) | Ton choix n'est pas enregistré. {numero} reste notée « {etat} ». Réessaie. |
| `bat.etat.echec_illisible` | panne, autre choix, état de départ illisible (PO, 2026-12-26) | Ton choix n'est pas enregistré. L'état de {numero} reste illisible. Réessaie. |
| `bat.fiche.section` | section | Cette batterie |
| `bat.fiche.caracteristiques` | ligne | Caractéristiques |
| `bat.fiche.menu.a11y` | bouton « … » de la fiche (PO, 2026-12-26) | Autres actions sur cette batterie |
| `bat.fiche.charge_gonflee.aide` | sous la mention de charge, gonflée encore chargée (PO, 2026-12-26) | Ne la remets pas sur le chargeur, même pour la mettre en stockage. Suis les consignes du fabricant. |
| `bat.fiche.imprimer_qr` | menu de la fiche, première ligne (061, à relire par le PO) | Imprimer son QR code |
| `bat.modifier` / `bat.supprimer` | menu | Modifier / Supprimer |
| `bat.modifier.numero_aide` | sous le numéro changé | Le QR code reste valable, mais le numéro imprimé dessus ne change pas. |
| `bat.supprimer.question` | confirmation | Supprimer la batterie {numero} ? C'est définitif. |
| `bat.supprimer.question_gonflee` | confirmation, gonflée (PO) | Supprimer la batterie {numero} ? Elle est notée gonflée : l'appli ne t'avertira plus. Fais-le seulement si tu ne l'as plus, ou pour corriger une erreur. C'est définitif. |
| `bat.supprimer.refusee` | cycles ou mesures (PO) | Cette batterie a des cycles ou des mesures : elle ne peut pas être supprimée. |
| `bat.supprimer.refusee_aide` | dessous, sauf si elle est déjà retirée (PO) | Si tu ne t'en sers plus, passe-la en « Retirée ». |
| `bat.supprimer.refusee_aide_gonflee` | à la place, si elle est gonflée (PO, 2026-12-26) | Elle est notée gonflée. Passe-la en « Retirée » seulement quand tu ne l'as plus : l'appli ne t'avertira plus. |
| `bat.supprimer.echec` | panne (PO, 2026-12-26) | Suppression impossible. La batterie {numero} est toujours là. Réessaie. |
| `bat.supprimer.retirer` | bouton | Passer en « Retirée » |

**Planche (025)**

| Clé | Où | Texte exact |
|---|---|---|
| `bat.planche.titre` | menu, écran, et bouton retour de l'aperçu (PO, 2026-12-26) | QR codes à imprimer |
| `bat.lot.tout` / `.rien` | haut des listes à cocher | Tout choisir / Ne rien choisir |
| `bat.planche.continuer` | bouton | Voir la planche |
| `bat.planche.resume` | aperçu | {n} QR code / {n} QR codes |
| `bat.planche.pages` | à côté | {n} page / {n} pages |
| `bat.planche.consigne` | sous l'aperçu | Imprime à 100 %, sans « Ajuster à la page ». Le trait en haut de la page doit mesurer 50 mm. |
| `bat.planche.partager` / `.imprimer` | boutons | Partager le PDF / Imprimer |
| `bat.planche.aucune` | sous le bouton désactivé | Choisis au moins une batterie. |
| `bat.planche.vide` | aucune à proposer | Aucune batterie à étiqueter pour l'instant. |
| `bat.planche.erreur` | échec | La planche n'a pas pu être créée. Réessaie. |
| `bat.planche.partage_impossible` | PDF créé, partage en panne (PO, 2026-12-26) | La planche est prête, mais le partage n'a pas marché. Réessaie, ou touche « Imprimer ». |
| `bat.planche.impression_impossible` | PDF créé, impression en panne (PO, 2026-12-26) | La planche est prête, mais l'impression n'a pas marché. Réessaie, ou touche « Partager le PDF ». |
| `bat.planche.identiques` | aperçu, sans bloquer (PO, 2026-12-26) | Plusieurs étiquettes porteront le même texte : {etiquettes}. Change le numéro de ces batteries avant d'imprimer, pour ne pas les confondre. |
| `bat.planche.decoupe` | sous la consigne, et dans le PDF (PO, 2026-12-26, à valider par le porteur) | Découpe les étiquettes, puis colle-les. Ne coupe jamais sur la batterie : tu pourrais la percer. |
| `bat.lot.illisibles` | sous les listes à cocher (PO) | {n} batterie à l'état illisible n'est pas proposée. Choisis d'abord son état. / {n} batteries à l'état illisible ne sont pas proposées. Choisis d'abord leur état. |
| `bat.planche.pdf_titre` | dans le PDF (PO : la sélection peut avoir des trous) | Atelier FPV · {n} QR code / Atelier FPV · {n} QR codes |
| `bat.planche.pdf_trait` | dans le PDF | Ce trait doit mesurer 50 mm. Sinon, réimprime à 100 %. |

**Scanner et cycle (026)**

| Clé | Où | Texte exact |
|---|---|---|
| `bat.scan.viser` | consigne | Place le QR code dans le cadre |
| `bat.scan.lampe` | bouton | Lampe |
| `bat.scan.lampe.allumer_a11y` / `.eteindre_a11y` | lecteur d'écran | Allumer la lampe / Éteindre la lampe |
| `bat.scan.liste` | lien | Choisir dans la liste |
| `bat.scan.autre_code` | message | Ce n'est pas le QR code d'une batterie. Vise celui collé sur ta batterie. |
| `bat.scan.inconnu.aide` | sous `bat.scan.inconnu`, après le 031 | Si tu as une sauvegarde de tes batteries, importe-la d'abord, dans Plus, puis Sauvegarde. L'import remplace tout ce qui est dans l'appli. |
| `bat.ajout.numero_etiquette` | sous le numéro, batterie créée depuis un scan (PO) | Reprends le numéro écrit sous le QR code. |
| `bat.scan.camera_erreur` | panne | La caméra ne répond pas. Réessaie, ou choisis ta batterie dans la liste. |
| `bat.scan.suivante` | après le cycle | Scanner la suivante |
| `bat.fiche.cycle_facultatif` | section | Cycle {n}, facultatif |
| `bat.fiche.cycle_retire` | après « -1 » | Cycle retiré |
| `bat.fiche.cycle_retire_chargee` | même endroit | Cycle retiré. La batterie est de nouveau marquée chargée. |
| `bat.fiche.moins_un.aucun` | « -1 » désactivé | Aucun cycle à retirer. |
| `bat.fiche.erreur_retrait` | confirmation, échec de « -1 » ou « Annuler » (PO, 2026-12-26) | Le cycle n'a pas été retiré. Réessaie. |
| `bat.fiche.cycle_note_refus` | confirmation du « +1 cycle », durée ou tension refusée au cycle d'avant (PO, 2026-12-26) | Cycle {n} noté. Au cycle {precedent}, la valeur refusée n'a pas été enregistrée. |
| `bat.fiche.cycle_note_refus_plus_chargee` | la même, si la batterie était marquée « chargée » (PO, 2026-12-26) | Cycle {n} noté. La batterie n'est plus marquée chargée. Au cycle {precedent}, la valeur refusée n'a pas été enregistrée. |
| `bat.fiche.valeur_refusee_perdue` | dans la page, juste sous le bloc « Gonflée » ou « Retirée », avant le numéro ; texte courant, sans annonce ; jusqu'au retrait du cycle ou au vol suivant (PO, 2026-12-26) | Cycle {n} : valeur refusée non enregistrée. |
| `bat.fiche.valeurs_non_enregistrees` | même endroit, à la place du précédent, si l'enregistrement échoue encore au retour de « État » (PO, 2026-12-26) | Cycle {n} : au moins une valeur n'a pas été enregistrée. |
| `bat.fiche.quad.aucun` | en tête de la liste des quads (PO, 2026-12-26) | Aucun |
| `bat.fiche.dernier_cycle_aujourdhui` / `.dernier_cycle_hier` | sous le compteur, comme la planche (PO, 2026-12-26) | Dernier cycle : aujourd'hui, {heure} / Dernier cycle : hier, {heure} |
| `bat.fiche.duree.minutes` / `.secondes` | champs de la durée (PO, 2026-12-26) | Minutes / Secondes |
| `bat.fiche.duree.erreur` | sous la durée (PO, 2026-12-26) | Entre une durée en nombres entiers, plus grande que 0, avec 59 secondes au plus. |

**Charge et rappel (027)**

| Clé | Où | Texte exact |
|---|---|---|
| `bat.charge.notee` | confirmation, fiche (PO) | Batterie notée chargée |
| `bat.stockage.note` | confirmation, fiche (PO) | Batterie notée en stockage |
| `bat.charge.erreur` | « Marquer chargée » en échec (PO) | La charge n'a pas été notée. Réessaie. |
| `bat.stockage.erreur` | « Marquer en stockage » en échec (PO) | La mise en stockage n'a pas été notée. Réessaie. |
| `bat.lot.charger` / `.stocker` | menu, titres (PO : l'appli note, elle ne décharge rien) | Marquer chargées / Marquer en stockage |
| `bat.lot.stocker_aide` | sous le titre « Marquer en stockage » (PO) | Coche celles que tu as déjà mises à leur tension de stockage. |
| `bat.lot.valider_charger` | bouton | Marquer {n} batterie chargée / Marquer {n} batteries chargées |
| `bat.lot.valider_stocker` | bouton (PO) | Marquer {n} batterie en stockage / Marquer {n} batteries en stockage |
| `bat.lot.chargees` | confirmation (PO) | {n} batterie notée chargée / {n} batteries notées chargées |
| `bat.lot.stockees` | confirmation (PO) | {n} batterie notée en stockage / {n} batteries notées en stockage |
| `bat.lot.vide_charger` | rien à cocher | Aucune batterie à marquer chargée. |
| `bat.lot.vide_stockage` | rien à cocher | Aucune batterie à mettre en stockage. |
| `bat.rappel.demande.titre` | panneau | Un rappel si elle reste chargée ? |
| `bat.rappel.demande.texte` | panneau (PO) | L'appli peut t'envoyer une notification quand une batterie reste chargée {jours} jour, même sans réseau. Le téléphone peut la retarder ou la bloquer : garde aussi un œil sur tes batteries. / L'appli peut t'envoyer une notification quand une batterie reste chargée {jours} jours, même sans réseau. Le téléphone peut la retarder ou la bloquer : garde aussi un œil sur tes batteries. |
| `bat.rappel.demande.oui` / `.non` | boutons | Autoriser les rappels / Plus tard |
| `bat.rappel.refuse` | liste, réglage (PO : vrai aussi après « Plus tard ») | Rappels coupés : les notifications de l'appli ne sont pas autorisées. |
| `bat.rappel.demande.erreur` | question du téléphone en échec (PO) | L'autorisation n'a pas pu être demandée. Réessaie depuis la liste de tes batteries. |
| `bat.rappel.inconnu` | liste, réglage, autorisation illisible (PO) | Rappels non vérifiés : l'appli n'arrive pas à savoir si les notifications sont autorisées. |
| `bat.rappel.erreur` | rappels non mis à jour (PO) | Les rappels n'ont pas pu être mis à jour. L'appli réessaiera à sa prochaine ouverture. |
| `bat.rappel.erreur_ecartee` | même échec, gonflée ou retirée, dans la page (PO) | Les rappels n'ont pas pu être mis à jour. Si une notification parle de mettre une batterie en stockage, ne remets pas celle-ci sur le chargeur. L'appli réessaiera à sa prochaine ouverture. |
| `bat.rappel.erreur_liste` | même échec, liste avec une gonflée ou une retirée (PO) | Les rappels n'ont pas pu être mis à jour. Si une notification parle de mettre une batterie en stockage, ne remets pas sur le chargeur une batterie gonflée ou retirée. L'appli réessaiera à sa prochaine ouverture. |
| `bat.rappel.reglage.illisible` | réglage, liste (PO) | Ton délai de rappel n'a pas pu être relu. En attendant, l'appli compte {jours} jours : choisis-le à nouveau. |
| `bat.rappel.reglage.erreur` | réglage, à la place du compteur, avec « Réessayer » (PO) | Impossible de lire ton délai de rappel. Réessaie. |
| `bat.rappel.reglage.erreur_ecriture` | réglage, sous le compteur (PO) | Ton délai n'a pas été enregistré. Réessaie. |
| `bat.rappel.reglage.choisir` | liste, lien sous l'avis « délai non relu » (PO) | Choisir le délai |
| `bat.rappel.reglage.garder` | réglage, bouton sous le même avis (PO) | Garder {jours} jours |
| `bat.rappel.canal` | nom du canal, réglages Android (PO) | Rappels batteries |
| `bat.rappel.reglage` | ligne, titre | Rappel de stockage |
| `bat.rappel.reglage.delai` | compteur | Me le rappeler après |
| `bat.rappel.reglage.jours` | valeur | {n} jour / {n} jours |
| `bat.rappel.reglage.moins.a11y` / `.plus.a11y` | boutons (PO : lus dans la planche, sans clé) | Un jour de moins / Un jour de plus |
| `bat.rappel.reglage.heure` | dessous (PO) | Le rappel est prévu entre 18 h et 21 h. Le téléphone peut le retarder. |
| `bat.fiche.charge_sans_date.aide` | fiche, bonne ou à surveiller seulement (PO) | L'appli ne sait pas depuis quand : l'heure du téléphone a pu être fausse, ou la charge est très ancienne. Vérifie sa tension et regarde si elle a gonflé. Si elle est pleine, pas gonflée, et que tu ne voles pas bientôt, mets-la en stockage. |

**Résistance interne (028)**

| Clé | Où | Texte exact |
|---|---|---|
| `bat.ri.titre` | ligne, écran | Résistance interne |
| `bat.ri.vide` | aucune mesure | La résistance interne monte en général quand une batterie s'use. Si ton chargeur l'affiche, note-la ici pour suivre son évolution. |
| `bat.ri.ajouter` | bouton, titre | Ajouter une mesure |
| `bat.ri.total` / `.par_element` | choix | Total / Par élément |
| `bat.ri.element` | champ | Élément {n} |
| `bat.ri.somme` | sous les champs | Total : {valeur} mΩ |
| `bat.ri.date` | champ | Date |
| `bat.ri.date_future` | erreur (PO) | Choisis la date d'aujourd'hui ou une date passée. |
| `bat.ri.aide` | sous l'historique (PO) | Compare des mesures faites dans les mêmes conditions : même chargeur, même niveau de charge, batterie à température ambiante. Suis la notice de ton chargeur. |
| `bat.ri.limite` | sous la valeur, toujours visible (PO) | Une valeur stable ne prouve pas que ta batterie est en bon état : regarde aussi si elle gonfle ou chauffe. |
| `bat.ri.arret_gonflee` | à la place du bouton, gonflée (PO) | Ne la remets pas sur un chargeur, même pour la mesurer. |
| `bat.ri.enregistrer` | bouton | Enregistrer la mesure |
| `bat.ri.supprimer` / `.supprimee` | lien, confirmation | Supprimer cette mesure / Mesure supprimée |
| `bat.ri.illisible` | données abîmées | {n} mesure est abîmée et ne peut pas être affichée. / {n} mesures sont abîmées et ne peuvent pas être affichées. |
| `bat.ri.aucune` | gonflée ou retirée, aucune mesure (PO, 2026-12-26) | Aucune mesure notée. |
| `bat.ri.erreur` | lecture en panne, avec « Réessayer » (PO, 2026-12-26) | Impossible d'afficher les mesures. Réessaie. |
| `bat.ri.erreur_suppression` | sous « Supprimer cette mesure » (PO, 2026-12-26) | La mesure n'a pas été supprimée. Réessaie. |
| `bat.ri.erreur_remise` | bandeau, « Annuler » en échec (PO, 2026-12-26) | La mesure n'a pas pu être remise. |
| `bat.ri.derniere_lisible` | ligne de la fiche, au moins une mesure abîmée et une lisible (PO, 2026-12-26) | Dernière lisible : {valeur} |
| `bat.ri.ligne_illisible` | ligne de la fiche, seulement des mesures abîmées (PO, 2026-12-26) | Mesure illisible |
| `bat.ri.ligne_erreur` | ligne de la fiche, lecture en panne (PO, 2026-12-26) | Lecture impossible |
| `bat.ri.valeur.a11y` | lecteur d'écran | {valeur} milliohms, le {date} |
| `bat.ri.milliohms.a11y` | lecteur d'écran, valeur sans date (fiche, détail) | {valeur} milliohms |
| `bat.ri.unite.a11y` | lecteur d'écran, unité d'un champ | milliohms |
| `bat.ri.somme.a11y` | lecteur d'écran, total | Total : {valeur} milliohms |

### 8.4 Accessibilité
- Zones ≥ 48, boutons 56, « Scanner » 64, « +1 cycle » 112. « -1 » et le bouton de charge sont à 12 de « +1 cycle ».
- Ordre de lecture de la fiche : état, numéro, charge, compteur, « +1 cycle ». Une gonflée s'annonce **avant** son numéro.
- À l'ouverture par scan, le lecteur annonce « Batterie B-07, bonne, chargée aujourd'hui, 42 cycles » et se place sur « +1 cycle ».
- Case à cocher : la ligne entière, « cochée » ou « non cochée » annoncé.
- Le message du scanner et la confirmation d'un cycle sont annoncés sans déplacer le point de lecture. Avec un lecteur d'écran, « Annuler » reste jusqu'à l'action suivante.

---

## 9. À valider par le porteur

| # | Sujet | Recommandation | Autre option |
|---|---|---|---|
| B1 | Après « +1 cycle » | **Rester sur la fiche**, avec « Annuler », les lignes facultatives et « Scanner la suivante ». On voit le compteur bouger, on corrige aussitôt. Les lignes facultatives n'apparaissent plus avant l'appui, contrairement à la planche validée | Rouvrir le scanner tout seul : un appui de moins par batterie, mais une erreur se voit moins |
| B2 | Marquer plusieurs batteries d'un coup | **Oui**, par une liste à cocher, pour la charge et le stockage. Six batteries chargées ensemble demandent sinon six fiches, et une charge non notée n'a pas de rappel | Une par une, comme l'écrit BAT-5 : moins à construire |
| B3 | Message « tension au repos basse » (`bat.tension.basse`, en attente depuis le 2026-12-18) | **Pas au MVP.** Son seuil vaut pour une lipo. Le type de batterie existe désormais, mais il est facultatif : le message manquerait souvent, et son absence pourrait rassurer à tort | L'afficher sous 3,5 V par élément, seulement pour les batteries notées « Lipo » |

## 10. Pour l'équipe

### Questions au PO, avec une réponse par défaut
1. **Tri par « date »** (BAT-7) : date d'achat. *Défaut : oui.*
2. **Taille d'une série** : 20 au plus. *Défaut : oui* ; au-delà, on en ajoute une autre.
3. **Quitter « Gonflée »** demande confirmation. *Défaut : oui.*
4. **Retirée encore marquée chargée** : la mention de charge reste affichée, sans rappel. *Défaut : oui*, c'est la dernière information connue.
5. **État illisible au scan** : pas de « +1 cycle » avant le choix de l'état. *Défaut : oui*, même si la base l'accepte.
6. **QR inconnu, « Créer une batterie »** reprend le code scanné. *Défaut : oui.*
7. **Résistance** : total = somme des éléments ; pas de nouvelle mesure pour une gonflée ou une retirée. *Défaut : oui.*
8. **Facultatif** : seulement pour le cycle qui vient d'être noté, donc pas de correction un autre jour. *Défaut : accepté au MVP.*
9. **`bat.ri.aide`** : conseil de mesure absent des besoins. *Défaut : le garder si une source le confirme, sinon le retirer.*

### Réponses du PO (2026-12-25)
1. **Tri par date** : date d'achat, oui [P].
2. **Série** : 20 au plus, oui [P].
3. **Quitter « Gonflée »** : confirmation, oui [P]. Étendue à « Retirée » et à l'état illisible si l'historique contient « Gonflée » (§3). Le texte dit pourquoi, et réserve le changement à une erreur.
4. **Retirée encore chargée** : la mention reste, sans rappel, oui [P]. Sans l'aide « mets-la en stockage ».
5. **État illisible au scan** : pas de « +1 cycle », oui [P]. Ni charge, ni stockage, ni mesure, ni planche non plus tant que l'état n'est pas choisi. La batterie reste visible, et chaque liste qui l'écarte le dit.
6. **QR inconnu** : la batterie créée reprend le code, oui [P]. Une seule batterie à la fois, et l'appli demande de reprendre le numéro imprimé.
7. **Résistance** : total = somme des éléments, oui (éléments en série). Aucune nouvelle mesure pour une gonflée, une retirée ou un état illisible [P] : mesurer oblige à brancher la batterie, et une gonflée ne se remet pas sur un chargeur [F] (iFlight, HobbyKing). `bat.ri.limite` ajouté.
8. **Facultatif** : seulement pour le cycle noté, accepté au MVP [P]. Une valeur valable en cours de saisie est enregistrée en quittant la fiche ; une valeur refusée retient le pilote sur le champ.
9. **`bat.ri.aide`** : gardé, corrigé. Niveau de charge et température [F] : CNHL, fabricant de batteries (mesurer au même niveau de charge, batterie revenue à température ambiante), et notice SkyRC (la valeur baisse près de la pleine charge, et elle est mauvaise près de 0 °C). « Même chargeur » [P] : aucune source fabricant lue ne le dit. Adresses dans `docs/sources.md`.

**Réglage du pilote** [P] : ni le délai de rappel, ni un marquage, ni un état choisi à la main ne change sans que l'appli le dise. Cas prévus aux §3 et §6.

### Pour l'architecte
- Confirmation de `bat.etat.a_ete_gonflee` : lire les événements `etat` de la batterie, y compris quand son état actuel est illisible.
- `illisibles` ne donne que l'identifiant : l'écran a besoin du **numéro** et du nombre de cycles. `trouverParCode` lève `ErreurLigneIllisible` : le scanner doit la rattraper.
- Lots : une seule transaction pour N marquages.
- « Marquer chargée » et « Marquer en stockage » n'ont **pas d'annulation** dans les dépôts : la maquette n'en promet pas.
- Somme des éléments : fonction à écrire dans `src/domaine`.
- QR : `AFPV:B:` et 8 caractères tiennent en version 1 (21 modules) avec la correction **Q**, en mode alphanumérique. À imposer, sinon la taille des modules change.
- Plusieurs étiquettes dans l'image : prendre celle du cadre, si `expo-camera` donne la position du code.

### Changements proposés dans les autres documents (non faits)
- **`identite.md`** : §5.2, lignes facultatives après le cycle et « Scanner la suivante » (si B1) ; §3.5, ajouter **liste à cocher** et **compteur moins / plus** (boutons 56).
- **`decoupage.md`** : 024 livre la fiche sans « +1 cycle » et la liste sans « Scanner », qui arrivent avec le 026 ; 027 ajoute les lots (si B2) et la ligne « rappels coupés ». La liste à cocher naît au 025 et sert au 027 : ne pas les lancer en même temps, ou la sortir d'abord.
- **`fr.json`** : les clés de §8.2 et §8.3, chacune avec son ticket.
- **`besoins.md`** : BAT-5 à compléter si B2 est accepté ; retirer la proposition `bat.tension.basse` si B3 est accepté.

### Avant de présenter la planche
**Police à intégrer** : remplacer les lignes 9 et 10 du `.html` (repère `REPERE-POLICE`) par les lignes 9 et 10 de `maquettes-016-018.html`. D'ici là, la page prend Figtree si elle est installée ou dans `node_modules`, sinon la police du système.

### Non vérifié
- Rendu de la planche dans un navigateur, à 320, 360 et 412.
- Codes QR de la planche : dessinés par un petit script écrit pour la maquette, **jamais scannés**.
- Impression à l'échelle, tenue de l'étiquette, place sur une petite batterie 1S (21 mm de large, c'est peut-être trop).
- Plein soleil, gants, lecteur d'écran, délai de 5 s : aucun essai sur appareil.
- Position du code rendue par `expo-camera` ; impression directe par `expo-print` dans Expo Go.

## 11. Changements de la planche `.html` demandés par le PO (2026-12-25)

Sections 1 à 10 déjà à jour ; les textes exacts sont au §8.3.

| Écran de la planche | À changer |
|---|---|
| Une série de 10 | Première ligne sous « Facultatif » : « Type de batterie », « Je ne sais pas » à droite. À côté, un extrait de la ligne ouverte : quatre choix et l'aide |
| Liste, et sa copie terrain | B-01 : nouveau texte de l'état illisible |
| Quitter « Gonflée » | Nouveau texte ; bouton « Corriger l'état ». Ajouter la variante `a_ete_gonflee`, avec « Annuler » en principal |
| Choisir l'état | Ajouter un extrait « Retirée » choisi, avec `bat.scan.retiree.resume` |
| Menu « … » | « Marquer en stockage » |
| QR codes à imprimer | Ajouter `bat.lot.illisibles` sous la note des masquées |
| Vérifier et partager | Ajouter la consigne de découpe |
| Page A4 | En-tête : « Atelier FPV · 10 QR codes », puis la consigne de découpe |
| Code inconnu | Ajouter un extrait du champ « Numéro » avec « Reprends le numéro écrit sous le QR code. » |
| Marquer plusieurs | Ajouter la version « Marquer en stockage », avec son aide |
| La première fois | Nouveau texte |
| Notifications refusées | Nouveau texte ; variante avec « Autoriser les rappels » |
| Régler le délai | Nouvelle phrase sur l'heure ; variante « délai non relu » |
| Chargée, sans date fiable | Nouvelle aide |
| Résistance, et sa copie terrain | `bat.ri.limite` sous la valeur, nouvelle `bat.ri.aide` ; extrait « gonflée » sans bouton |
| À valider, choix 3 | Reprendre l'argument et l'autre option du §9 (B3) |

## 12. Expliquer les QR codes (061, 2026-12-26)

État : **à valider par le porteur**. Planche : `docs/design/maquettes-061.html`, l'actuel et le nouveau côte à côte. Textes et comportement : `docs/tickets/061-expliquer-qr.md`.

**Problème** : le porteur, premier utilisateur, ne savait pas ce qu'était « le scanner », ni que l'appli crée le QR code.

**Dans tous les nouveaux textes**, « QR code » s'écrit avec une espace insécable : jamais « QR » au bout d'une ligne et « code » sur la suivante.

### Liste vide
- Même disposition. Seul `bat.liste.vide` s'allonge.
- Police × 1,3 et plus : « Ajouter » est déjà fixe en bas, donc toujours visible ; la phrase défile au-dessus. À 320 × 640 et police × 2, la partie sur le QR code demande de défiler : accepté, l'écran après l'ajout le redit.

### Bouton « Scanner un QR code »
- 320, police × 2 : deux lignes, « Scanner un » puis « QR code ». Bouton de 112 au lieu de 64. Calcul à 640 de haut : barre du haut 118, bouton et marges 140, onglets 76 ; il reste environ 306 pour la liste, contre 354.
- **Accepté** : « Tri » et « Ajouter », puis le numéro, les caractéristiques et l'état de la première batterie restent visibles. Le bouton reste fixe et garde son icône : c'est le geste du terrain. Enlever l'icône ne suffirait pas à tenir sur une ligne.
- Avec l'avis « Rappels coupés » en tête, la première batterie passe sous l'écran. C'était déjà le cas avec « Scanner ».
- Lecteur d'écran : le texte affiché.

### Après l'ajout d'une seule batterie
- En haut : `bat.ajout.faite` en titre, `bat.ajout.une_suite` dessous.
- **Fixes en bas** (`pied`), à 12 l'un de l'autre : `bat.ajout.creer_qr`, principal, puis `bat.ajout.plus_tard`, bouton **secondaire** de 56 en pleine largeur, et non un lien. On ajoute souvent plusieurs batteries à la suite : le bouton qui revient à la liste est le plus près du pouce.
- Les deux boutons ignorent les appuis pendant la première seconde (`DELAI_DOUBLE_APPUI_MS`) : l'écran s'ouvre sous le doigt qui vient d'enregistrer.
- Numéro long : le titre passe à la ligne, en entier.
- Pas de bouton retour en haut ; le retour du téléphone fait comme « Plus tard ».
- Après une **série**, l'écran ne change pas (décision du PO). Recommandation : lui donner la même disposition, pour que les deux écrans jumeaux se ressemblent.

### Menu « … » de la fiche
- Première ligne : `bat.fiche.imprimer_qr`. « Supprimer » reste la dernière.
- « Imprimer » et non « Créer » : le code d'une batterie existe déjà et ne change jamais. Une étiquette réimprimée vaut l'ancienne.
- Ouvre `lienPlanche([id])` en passant par `quitter`, comme « Modifier » : une saisie en cours est enregistrée. Le retour mène à la fiche.
- Gonflée ou retirée : ligne absente. État illisible : la fiche ne s'ouvre pas.

**Critères d'acceptation, en plus de la fiche**
- [ ] 320 × 640, police × 2, nuit et terrain : « Scanner un QR code » en entier sur deux lignes, avec le numéro et l'état de la première batterie visibles.
- [ ] « QR » et « code » ne sont jamais séparés, à 320, 360 et 412, police × 1, × 1,3, × 1,5 et × 2.
- [ ] 320 × 640, police × 2, numéro long : « Créer son QR code » et « Plus tard » visibles sans défiler.
- [ ] Double appui sur « Enregistrer la batterie » : l'écran après l'ajout reste affiché.
- [ ] Menu d'une batterie bonne ou à surveiller : trois lignes. Gonflée ou retirée : deux lignes.

**Non vérifié** : rendu de la planche dans un navigateur, et tout essai sur appareil. Les hauteurs sont calculées.
