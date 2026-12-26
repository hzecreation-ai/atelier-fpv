# 028 — Résistance interne

> **Validé par le porteur le 2026-12-25** : maquette (`docs/design/maquettes-024-028.md`).

- Taille : S — Écran : oui — US : BAT-6 (parent P3)
- Dépend de : 024. En parallèle avec 025 à 027.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts

## But
Voir la valeur lue sur le chargeur évoluer au fil des mois, sans que l'appli juge la batterie.

Références : maquette §7 et §8 ; planche, partie « Résistance interne » ; `docs/besoins.md` BAT-6 ; `docs/sources.md`, « Sécurité des batteries ».

## Dans ce ticket
1. Ligne « Résistance interne » dans la fiche, avec la dernière valeur.
2. Historique et courbe à partir de 3 mesures.
3. Ajouter une mesure (total ou par élément), voir le détail, supprimer.

## Règles
- **Aucun jugement** [P] : ni seuil, ni couleur, ni flèche, ni mot qui qualifie une valeur.
- **Ne pas rassurer à tort** : `bat.ri.limite` est toujours visible sous la valeur.
- **Gonflée** : aucune nouvelle mesure, car il faudrait la brancher ; `bat.ri.arret_gonflee` à la place du bouton. **Retirée** : aucune nouvelle mesure. L'historique reste lisible. **État illisible** : choix de l'état d'abord.
- **Comparer** : `bat.ri.aide`. Niveau de charge et température [F] (CNHL, SkyRC) ; même chargeur [P].
- **Par élément** : autant de champs que d'éléments, tous obligatoires. Total = somme, arrondie au dixième. Le détail d'une ancienne mesure ne change pas si le nombre d'éléments est modifié plus tard.
- **Courbe** : au moins 3 mesures sur au moins 2 jours différents [P] (PO, 2026-12-26) ; axe vertical à zéro, abscisse selon les dates.
- **Rien de perdu en silence** : une mesure abîmée est comptée et signalée ; passer de « Par élément » à « Total » garde les valeurs tapées tant que l'écran est ouvert.

## Textes
§8.3 de la maquette, partie 028, mot pour mot ; `perso.valeur.invalide`. `bat.ri.aide`, `.limite` et `.arret_gonflee` vont aussi dans le tableau du §6.6.

## Critères d'acceptation

### Vérifiés par des tests
- [x] « 3,4 » et « 3.4 » donnent la même valeur.
- [x] « Total : 23,1 mΩ » apparaît dès que les six éléments (3,8 ; 3,7 ; 3,9 ; 3,8 ; 4,1 ; 3,8) sont valables, sans attendre « Enregistrer la mesure », et suit chaque frappe. Un élément vidé ou refusé : le total disparaît. Le bouton ne bouge pas. En base : le total et le détail. (Critère du PO, 2026-12-26.)
- [x] Batterie 4S : quatre champs. Un champ vide : `perso.valeur.invalide` dessous, rien d'enregistré.
- [x] Vide, 0, négatif ou « abc » : refusé.
- [x] Date du jour au départ ; hier acceptée, demain refusée avec `bat.ri.date_future`.
- [x] 0 mesure : `bat.ri.vide`. 1 ou 2 : pas de courbe. 3, sur au moins 2 jours différents : courbe depuis zéro.
- [x] Deux mesures le même jour : les deux sont affichées, la dernière saisie d'abord.
- [x] Mesure supprimée puis « Annuler » : même date, même valeur, même détail.
- [x] Une mesure abîmée : `bat.ri.illisible`, les autres restent affichées.
- [x] `bat.ri.limite` visible dès la première mesure, sans dépliage.
- [x] Gonflée : historique, `bat.ri.arret_gonflee`, aucun bouton d'ajout. Retirée : historique, aucun bouton.
- [x] Deux historiques, l'un stable et l'autre qui double : mêmes couleurs, mêmes mots.
- [x] Lecteur d'écran : chaque ligne lue avec `bat.ri.valeur.a11y`, courbe ignorée.
- [x] Échec d'enregistrement : `commun.erreur_enregistrement`, la saisie reste.
- [x] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Six éléments saisis au clavier numérique, total et bouton visibles clavier ouvert.
- [ ] Police au maximum : un champ par ligne, rien de coupé.
- [ ] Captures nuit et terrain jointes pour le porteur : historique, saisie, gonflée.

## Hors périmètre
Seuil de remplacement, comparaison entre batteries, lecture automatique du chargeur (besoins §3), rappel de mesure, export de la courbe.

## Réalisation (2026-12-26)

- **Fiche** : ligne « Résistance interne » entre « État » et « Caractéristiques », dans `src/ui/batteries/LigneResistance.tsx`.
- **Historique** : `app/batteries/[id]/resistance/index.tsx`. Toucher une mesure ouvre son détail et « Supprimer cette mesure ». Pas de question avant : « Annuler » remet la mesure à l'identique.
- **Saisie** : `app/batteries/[id]/resistance/ajouter.tsx`, contrôles dans `src/ui/batteries/mesure.ts`.
- **Courbe** : `src/ui/batteries/CourbeResistance.tsx`, avec `react-native-svg`, déjà installé. Aucune nouvelle bibliothèque.
- **Règles** : `src/domaine/batteries/resistances.ts` (somme, date, points de la courbe) et `src/batteries/resistances.ts` (l'état est relu en base au moment d'enregistrer).
- Aucun changement de schéma ni de format de sauvegarde. Une mesure est aussi « abîmée » si sa date ou une de ses valeurs ne veut rien dire, pas seulement si son JSON est illisible.
- Composants communs : `ChampDate` accepte une date obligatoire (sans « Effacer »), `Rang` dit au lecteur d'écran s'il est ouvert.

**Tester** : `npx jest resistance mesure.test textes-batteries fiche-batterie depots`.

### Points d'attention pour la revue
- **Ordre du même jour** : un jour passé est enregistré à midi, ou 1 ms après la dernière mesure de ce jour. L'ordre tient ainsi après « Annuler » et après un import.
- **Total pendant la frappe** : affiché seulement quand tous les éléments sont remplis, car une somme partielle serait un chiffre faux.
- **Place du total** : au-dessus du bouton et non sous les champs, pour rester visible clavier ouvert. Police agrandie : sous les champs, comme sur la planche.
- Au-delà de 12 mesures, les points de la courbe rétrécissent. Au-delà de 24 éléments (donnée absurde), seul « Total » est proposé.
- `bat.ri.aide` et `bat.ri.vide` sont cachés pour une gonflée ou une retirée : ils invitent à mesurer.

### Réponses du PO (2026-12-26)
1. **Gonflée ou retirée sans mesure** : « Aucune mesure notée. », sauf si une mesure est abîmée (`bat.ri.illisible` seul).
2. **Lecture en panne** : `bat.ri.erreur`.
3. **Suppression en panne** : `bat.ri.erreur_suppression` sous le lien. « Annuler » en panne : `bat.ri.erreur_remise`, car la mesure n'est plus là.
4. **Mesure qui se touche** : chevron en `texte2`, le même sur toutes les lignes, pour ne pas passer pour une baisse.
5. **« Abandonner tes saisies ? »** : gardé.
6. **Écarts** : total au-dessus du bouton, total seulement quand tout est rempli, aide et texte vide cachés : acceptés. Mesures toutes du même jour : **pas de courbe**.

Critères ajoutés, vérifiés par des tests :
- [x] Gonflée, puis retirée, sans mesure : le texte est affiché, aucun bouton d'ajout. Retirée avec une seule mesure, abîmée : `bat.ri.illisible`, sans « Aucune mesure notée. »
- [x] Lecture en panne : `bat.ri.erreur`, aucun bouton d'ajout, « Réessayer » affiche l'historique.
- [x] Suppression en panne : texte sous le lien, la mesure reste, second essai possible. « Annuler » en panne : sans « Tes saisies ».
- [x] Stable ou doublée : mêmes chevrons, même couleur. Chevron ignoré du lecteur d'écran.
- [x] 3 mesures le même jour : pas de courbe. Une quatrième un autre jour, ou 3 dont 2 le même jour : courbe. Une suppression qui ne laisse qu'un jour la retire, « Annuler » la remet.

### Suites de la première revue (2026-12-26)
- **Historique empilé** : le formulaire se referme jusqu'à l'historique déjà ouvert (`dismissTo`). Ouvert par son adresse, il est remplacé par lui.
- **Lecteur d'écran** : « mΩ » se lit « milliohms » sur la fiche, les champs, le total et le détail (`bat.ri.milliohms.a11y`, `.unite.a11y`, `.somme.a11y`).
- **Ligne de la fiche** (PO, complément) : « Dernière lisible : 20,4 mΩ » dès qu'une mesure est abîmée, « Mesure illisible » s'il n'en reste aucune, « Lecture impossible » en panne.

- [x] Un test par cas, avec le texte exact. Panne puis lecture réussie au retour sur la fiche : la valeur revient.
- [x] Lecteur d'écran : libellé puis texte, en entier.
- [x] 320, police × 2 : rien de coupé, chevron visible (capture web).

**Limite** : le signe Ω manque dans la police Figtree sur les captures web ; il y est dessiné par une autre police. À regarder sur le téléphone.

**Captures** : version web, nuit et terrain, 412, 360, 320, police × 2 à 412 et 320 ; aucun débord, zones tactiles d'au moins 48. À 320 en police × 2, « Caractéristiques » se coupe sur la fiche, comme avant ce ticket.

**Non vérifié sur appareil** : clavier numérique avec six champs, calendrier du téléphone, police au maximum, lecteur d'écran.

## Revue + QA (2026-12-26), première passe sur 824f05d

**Aucun défaut bloquant ni important**, hors des points déjà tranchés par le PO et en cours de correction. Verdict final sur la version corrigée, avec la suite complète et l'export. **Non vérifié sur appareil.**

### À corriger, mineur
1. **Historique empilé deux fois.** Batterie devenue gonflée ou retirée pendant la saisie : « Enregistrer la mesure » n'écrit rien et montre l'historique, mais par-dessus celui déjà ouvert. Il faut deux retours pour revoir la fiche. Rare. Test en `.failing` dans `tests/ui/resistance-revue.test.tsx`.
2. **Lecteur d'écran** : « mΩ » reste tel quel dans la ligne de la fiche, les champs, le total et le détail par élément ; seules les mesures disent « milliohms ». À écouter avec TalkBack avant de décider.
3. **Fiche** : si la lecture des mesures échoue, la ligne ressemble à celle d'une batterie sans mesure ; si la plus récente est abîmée, elle montre la précédente. L'historique, lui, le dit. À trancher par le PO.

À savoir : supprimer une mesure, puis « Annuler », reste possible sur une gonflée ou une retirée. Seul l'ajout est interdit, comme écrit dans les règles.

### Vérifié
- **Aucun jugement** : écran complet comparé, textes du lecteur d'écran et couleurs compris, pour des valeurs stables, doublées et en baisse. Seuls les nombres et le tracé changent.
- **État changé pendant la saisie** : gonflée, retirée, illisible, supprimée, aucune écriture.
- **Sommes** : 2 000 tirages comparés à un calcul en entiers exacts, demi-dixièmes compris.
- **Courbe** : positions recalculées à part, de 1990 à 2026 et de 0,001 à 1 000 000 mΩ.
- **Dates** : chaque jour de 2026 et 2027 enregistré à midi le bon jour, fuseaux de Paris, Santiago et Auckland.
- **Ordre** : mesure du milieu d'un même jour supprimée puis remise, même place et même détail.
- **Export puis import** : mêmes mesures, même ordre, même détail ; une mesure abîmée est signalée et ne bloque rien.
- **« Total » et « Par élément »** : valeurs gardées ; un élément refusé n'empêche pas d'enregistrer le total et n'y laisse aucun détail.
- **Composants partagés** relus, et 37 suites liées, 1 352 tests verts.
- 26 captures regardées sur 150 : rien de coupé, limite toujours affichée sous la valeur.
- Suites du ticket : 79 tests verts, dont 2 `.failing`. Types, lint `--no-cache`, expo-doctor (20/20) sans erreur.
- Critères « Vérifiés par des tests » confirmés, sauf `npm run verifier` et l'export, gardés pour la version corrigée.

### Contre-épreuves
Huit règles cassées, huit détectées : état relu avant d'écrire, courbe depuis zéro, abscisse selon les dates, ordre du même jour, arrondi, couleur selon la valeur, mesure abîmée mise à part, détail gardé par « Annuler ».

### Non vérifié
Appareil réel : clavier numérique avec six champs, calendrier, signe Ω, police au maximum, TalkBack. iPhone : rien.

## Revue + QA, passe finale (2026-12-26)

**Verdict : vert**, sur 67005b3. Aucun défaut nouveau dans ce ticket.

- **Tests** : suite complète en quatre parts, 189 suites, 7 818 tests réussis. Types, lint sans cache, expo-doctor (20/20) et export Android + iOS verts.
- **Réponses du PO** : toutes suivies. Les deux tests `.failing` de la première passe sont redevenus normaux ; seuls les noms de champs ont changé, pour « milliohms ».
- **Retour** : un seul appui mène à la fiche, que la saisie soit ouverte depuis l'historique ou par son adresse.
- **Pannes** : « Annuler » en échec dit que la mesure n'a pas pu être remise. Les trois cas de la ligne de la fiche ont le bon texte, et la ligne redevient normale après une lecture réussie.
- **Courbe** : trois mesures le même jour, pas de courbe ; sur deux jours, courbe.
- **Composants partagés** : `Ligne` et `Champ` lisent le texte affiché si rien d'autre n'est donné. Les tests des autres écrans passent.
- **Test ajouté** (`tests/ui/resistance-revue.test.tsx`) : export puis import avec quads, cycles et résistances ensemble, comparés ligne par ligne.
- **Contre-épreuves** : 5 sur 5 font échouer un test (retour, nombre de jours, « Annuler » en panne, « Aucune mesure notée. » avec une mesure abîmée, « Dernière lisible »). Code remis en l'état.
- **Captures** regardées, à 412 et à 320 en police × 2 : rien de coupé dans ce ticket, sauf le Ω au-delà de 1 000 mΩ, accepté.
- **Hors périmètre** : BUG-027, « Caractéristiques » coupé à 320 en police × 2.

**Non vérifié sur appareil** : les trois critères du Galaxy S25 Ultra, TalkBack, iPhone.
