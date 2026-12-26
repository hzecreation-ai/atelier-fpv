# 028 — Résistance interne

> **Validé par le porteur le 2026-12-25** : maquette (`docs/design/maquettes-024-028.md`).

- Taille : S — Écran : oui — US : BAT-6 (parent P3)
- Dépend de : 024. En parallèle avec 025 à 027.
- Statut : en revue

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
- **Courbe** : axe vertical à zéro, abscisse selon les dates.
- **Rien de perdu en silence** : une mesure abîmée est comptée et signalée ; passer de « Par élément » à « Total » garde les valeurs tapées tant que l'écran est ouvert.

## Textes
§8.3 de la maquette, partie 028, mot pour mot ; `perso.valeur.invalide`. `bat.ri.aide`, `.limite` et `.arret_gonflee` vont aussi dans le tableau du §6.6.

## Critères d'acceptation

### Vérifiés par des tests
- [x] « 3,4 » et « 3.4 » donnent la même valeur.
- [x] 3,8 ; 3,7 ; 3,9 ; 3,8 ; 4,1 ; 3,8 : « Total : 23,1 mΩ », pendant la frappe puis en base, avec le détail.
- [x] Batterie 4S : quatre champs. Un champ vide : `perso.valeur.invalide` dessous, rien d'enregistré.
- [x] Vide, 0, négatif ou « abc » : refusé.
- [x] Date du jour au départ ; hier acceptée, demain refusée avec `bat.ri.date_future`.
- [x] 0 mesure : `bat.ri.vide`. 1 ou 2 : pas de courbe. 3 : courbe depuis zéro.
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
- **Mesures toutes du même jour** : la courbe est un trait vertical, puisque l'abscisse suit les dates.
- Au-delà de 12 mesures, les points de la courbe rétrécissent. Au-delà de 24 éléments (donnée absurde), seul « Total » est proposé.
- `bat.ri.aide` et `bat.ri.vide` sont cachés pour une gonflée ou une retirée : ils invitent à mesurer.

### Pour le PO
1. **Retirée sans aucune mesure** : l'écran n'a que le badge et le titre. Proposition : « Aucune mesure notée. », aussi pour une gonflée.
2. **Lecture en panne** : `bat.liste.erreur` (« Impossible d'afficher tes batteries. Réessaie. ») est réutilisé. Proposition : « Impossible d'afficher les mesures. Réessaie. »
3. **Suppression en panne** : `commun.erreur_enregistrement` parle de « tes saisies ». Proposition : « La mesure n'est pas supprimée. Réessaie. »
4. **Détail et suppression peu visibles** : comme sur la planche, rien ne montre qu'une ligne se touche. Proposition : un chevron vers le bas.
5. **Quitter une saisie commencée** : `perso.abandon` est réutilisé (« Abandonner tes saisies ? »).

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
