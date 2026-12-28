# BUG-040 — Le rappel d'une gonflée encore « chargée » s'arrête trop tôt

- Taille : S — Écran : non (notification ; textes inchangés) — US : BAT-5
- Dépend de : 010, 027, 052. Trouvé au 068 (écart du point 13).
- Gravité : importante, sécurité des batteries.
- Branche : `fix/BUG-040-rappel-gonflee`
- Statut : **fusionné dans `develop`** (2026-12-28), revue + QA verte ; essais sur le téléphone à faire — **Non vérifié sur appareil**

## Contexte
Une batterie gonflée et encore notée « chargée » avait le rythme du rappel de stockage : premier rappel après le délai réglé (2 jours, jusqu'à 7), puis 7 rappels au plus, puis plus rien tant que l'appli n'était pas rouverte.

Le porteur, pilote, a validé le 2026-12-28 : **rappel jusqu'à ce qu'elle soit « Retirée »**.

## Règle [P]
- **Premier rappel** : au prochain 18 h, heure du téléphone, dès que la batterie est gonflée **et** chargée. Ni le délai réglé ni la date de charge ne comptent. À 18 h pile ou après : le lendemain. Pas de rappel immédiat, l'appli affiche déjà l'alerte.
- **Ensuite** : un par jour, sans fin, même sans rouvrir l'appli.
- **Fin** : « Retirée », marque « chargée » enlevée, autre changement d'état confirmé, ou batterie supprimée.
- **Une seule notification par jour** pour toutes les gonflées, au bon nombre, avec les textes `bat.gonflee.notif.*` actuels.
- **Rappel de stockage** : rien ne change (délai, 7 jours, textes, heures).

## Critères d'acceptation
- [x] 17 h 59 et 1 ms avant 18 h : le jour même ; 18 h pile et 18 h 01 : le lendemain.
- [x] Délai à 1, 2 ou 7 jours : aucun effet.
- [x] Date de charge illisible, vide, future ou très ancienne : même rappel.
- [x] Passage à « Gonflée » avec un rappel de stockage déjà planifié : il est annulé avant que l'autre soit posé.
- [x] Deux gonflées, une retirée : même notification remplacée sur place, texte au singulier.
- [x] Plus de gonflée chargée : rappel annulé, les autres notifications restent.
- [x] Changement d'heure : 18 h affichées.
- [x] Mise à jour depuis l'ancien format : pas de double notification, jamais sans rappel même si l'appli est tuée au milieu.
- [x] Import qui rend une batterie gonflée.
- [x] Rappel touché plusieurs jours de suite, appli fermée : il ouvre l'écran chaque fois.
- [x] Rappels de stockage identiques avec ou sans gonflée.

### À essayer sur le Galaxy S25 Ultra
Dans Expo Go, puis dans la version signée :
- [ ] Batterie chargée passée « Gonflée » avant 18 h : une notification le soir même, vers 18 h. Noter le retard.
- [ ] **Appli fermée au moins trois jours, sans la rouvrir** : une notification chaque jour, une seule.
- [ ] **Téléphone redémarré, appli non rouverte** : la notification arrive encore à 18 h.
- [ ] Toucher la notification deux jours de suite, appli fermée : la fiche s'ouvre les deux fois.
- [ ] Deux gonflées : une notification, « 2 batteries » ; une passée « Retirée » : « 1 batterie » le lendemain.
- [ ] Dernière gonflée passée « Retirée » : plus rien le lendemain.
- [ ] Mise à jour par-dessus une version qui avait planifié les anciens rappels, puis ouverture : une seule notification par jour.
- [ ] Réglages Samsung, batterie : noter si l'appli est mise « en veille » ou « en veille prolongée » après plusieurs jours sans ouverture, et si le rappel sonne encore.
- [ ] « Forcer l'arrêt » dans les réglages Android : noter si le rappel sonne ; il doit revenir après une ouverture.
- [ ] iPhone : « Non vérifié », pas d'appareil.

## Choix technique
**Une notification répétée chaque jour** (déclencheur `DAILY` d'`expo-notifications`), et non une liste de dates. Le repli sur 30 rappels datés n'est pas nécessaire.

Lu dans le code installé, version 58.1.12, **sans exécution sur un téléphone** :

| Question | Constat | Fichier |
|---|---|---|
| Après chaque envoi (Android) | la même demande est replanifiée aussitôt, sans lancer le code de l'appli | `ExpoSchedulingDelegate.kt`, `triggerNotification` |
| Prochaine fois (Android) | calculée au calendrier local : 18 h aujourd'hui, sinon jour + 1 ; jamais 24 h ajoutées, donc juste au changement d'heure | `NotificationTriggers.kt`, `DailyTrigger` |
| Redémarrage, mise à jour de l'appli (Android) | les demandes sont gardées sur le disque et toutes remises en place | `AndroidManifest.xml`, `setupScheduledNotifications` |
| Changement de fuseau (Android) | rien ne l'écoute : l'alarme déjà posée garde son ancien instant **une fois**, puis suit le nouveau fuseau | `AndroidManifest.xml` |
| iPhone | répétition confiée au système, heure et minute locales | `TriggerRecords.swift`, `DailyTriggerRecord` |

`tests/rappels/declencheur-quotidien.test.ts` relit ces points à chaque montée de version.

Nombre en attente : 7 de stockage + 1 + 12 de sauvegarde = **20 au plus**, au lieu de 26 (limite de l'iPhone : 64). Pendant le remplacement des anciens, 27 au plus.

## Réalisation (2026-12-28)
- `src/domaine/batteries/rappels.ts` : les gonflées ont leur propre calcul. `moment` est la première fois ; `heureQuotidienne` dit que le rappel se répète.
- `src/rappels/replanification.ts` : identifiant fixe `rappel-batterie:gonflee:quotidien`, remplacé sur place à chaque mise à jour. Les anciens rappels datés ne partent qu'une fois le nouveau accepté ; sans gonflée, ils partent comme les autres périmés.
- `src/rappels/planificateur.ts`, `planificateurExpo.ts` : déclencheur quotidien.
- `src/rappels/ouvertures.ts` : l'identifiant ne change plus d'un jour à l'autre, et l'appli ignorait un rappel de même identifiant déjà ouvert. La date d'envoi le distingue maintenant.
- `src/domaine/parametres.ts` : commentaires.

Aucun texte, écran ni bibliothèque ne change. Panneau de la première charge et page « Rappel de stockage » relus : ils ne parlent que du stockage et restent vrais. La date « Prochain rappel » de l'écran Sauvegarde ne concerne que la sauvegarde.

**Comment tester** : `npm test -- tests/rappels src/domaine/batteries charge-rappels marquer-lot`.

### Tests dont l'attente change
Ils fixaient l'ancienne règle : 7 rappels par gonflée, aux échéances du stockage. Le nombre attendu devient 1 (14 rappels en tout deviennent 8, 26 deviennent 20) et le moment devient le prochain 18 h. Les tests au hasard vérifient toujours le nombre de batteries, l'heure et les identifiants. Aucun test retiré ni désactivé.

### Vérifications
Tests écrits d'abord : 43 en échec avant la correction. Ensuite, suite complète en trois parts : 284 suites, 10 752 tests verts. Types et lint sans erreur, export Android et iOS réussi. `expo-doctor` incomplet : deux contrôles demandent un accès réseau refusé à ce poste. **Non vérifié sur appareil.**

### Points d'attention pour la revue
- **Ordre du remplacement** : le nouveau d'abord, les anciens ensuite. C'est la seule exception à « les périmés partent d'abord », qui reste vraie pour le stockage.
- **Nouveau refusé par le téléphone** : les anciens restent, avec leur ancien nombre, jusqu'à la mise à jour suivante.

### Limites
- **« Sans fin » dépend du téléphone** (ajouté en revue, d'après le fonctionnement connu d'Android, non essayé) : après plusieurs mois sans ouvrir l'appli, Android peut la mettre en hibernation et couper ses alarmes et ses notifications ; Samsung peut le faire plus tôt avec la « veille prolongée ». Ouvrir l'appli remet le rappel.
- **Changement fait à la seconde même où le rappel sonne** (Android, ajouté en revue) : `triggerNotification` replanifie la demande qu'il vient de lire, donc un rappel tout juste annulé ou corrigé peut revenir avec l'ancien texte. L'ouverture suivante le corrige.
- **Appli rouverte après 18 h, avant l'arrivée d'une notification en retard** : celle du jour est perdue, la suivante arrive le lendemain. Déjà vrai avant ; l'appli ouverte montre l'alerte.
- **Téléphone éteint à 18 h** : pas de rattrapage ce jour-là.
- **Voyage sans rouvrir l'appli** : le premier rappel sonne à l'ancienne heure. Vers l'ouest, il peut y en avoir deux ce jour-là. Ouvrir l'appli corrige tout de suite.
- **« Retirée » alors que la base ne se lit plus ensuite** : le rappel continue jusqu'à la prochaine mise à jour réussie, au lieu de s'arrêter après 7 jours. L'échec est dit comme au 052.
- **Anciens rappels datés** : ils restent en place jusqu'à la première ouverture après la mise à jour de l'appli.
- Un vol noté après coup, plus ancien que la charge, retire toujours la marque « chargée », donc le rappel (026, question au pilote). Accepté par le porteur, pilote, le 2026-12-28 (069).

## Revue + QA (2026-12-28)
**Verdict : VERT.** Rien de bloquant ni d'important. **Non vérifié sur appareil.**

### Vérifié
- **Règle réécrite à part** d'après cette fiche, 61 062 parcs tirés au hasard en une minute, 11 fuseaux, veilles et jours de changement d'heure, un quart à 1 min ou 1 ms de 18 h : aucun écart de moment, de nombre ni de texte. Aucune gonflée, retirée ou inconnue dans un rappel de stockage. Rappels de stockage **identiques** à ceux du code de `develop`.
- **Preuves natives relues** (58.1.12) : toutes confirmées, dans le code seulement.
  - Android : après l'envoi, la demande est replanifiée par le récepteur natif. Le calcul suit le calendrier local. Après un redémarrage ou une mise à jour de l'appli, tout ce qui est sur le disque est remis.
  - iPhone : `UNCalendarNotificationTrigger` répété, heure et minute sans fuseau fixé.
  - Le déclencheur est dans la version d'`expo-notifications` prévue pour ce SDK, sans réglage natif ajouté : rien ne s'oppose à Expo Go. À confirmer par l'essai.
- **Passage de l'ancienne version** : 60 remplacements au hasard avec refus, silences de plus de 30 s, réponses en retard et mises à jour croisées. Jamais un instant sans rappel ; à la fin un seul, au bon nombre.
- **Ouverture par le rappel** : la date vient de l'envoi (Android : `Notification.getOriginDate`, mise à jour chaque jour par `FLAG_UPDATE_CURRENT`). Elle distingue bien deux jours et reste la même si le téléphone redonne le rappel. L'écran est choisi d'après la base, pas d'après le rappel.
- **Autorisation ou canal coupé** : le rappel est planifié et tenu à jour comme avant.
- **Textes** : ceux qui citent un délai ne parlent que du stockage. Le panneau de la première charge ne s'ouvre pas pour une gonflée. Aucun texte affiché n'annonce « 7 jours » de rappels.
- **Tests adaptés** : aucun affaibli. Le nombre passe de 7 à 1, et le moment, l'heure, le nombre de batteries et l'identifiant restent comparés.

### « Retirée », puis base illisible
Acceptable. Le rappel dit alors une chose dépassée (« encore notée chargée »), mais son conseil reste prudent, et le toucher ouvre l'appli, donc relance la mise à jour. `bat.rappel.erreur`, `.erreur_ecartee` et `.erreur_liste` restent vrais : ils disent que les rappels ne sont pas à jour et que l'appli réessaiera. Ils ne citent que le rappel de stockage, le seul au conseil dangereux. Proposition : ne rien changer.

### Tests ajoutés
« Retirée » puis base illisible ; remplacement des anciens au hasard ; rappel touché appli ouverte ; ancien rappel daté resté affiché.

### Contre-épreuves
Dix erreurs mises exprès, dix échecs, annulées : 18 h pile compté le jour même ; non chargées comptées ; gonflée comptée au stockage ; répétition absente ; anciens annulés avant le nouveau, malgré son refus, ou jamais ; identifiant daté ; ouverture sans la date d'envoi ; déclencheur daté.

### Corrigé pendant la revue
- ADR 0008 et besoins §6.4 laissaient croire que le porteur avait validé aussi l'heure et le début du rappel : il a validé « jusqu'à « Retirée » ». Le registre était juste.
- 068 : écart 3 marqué corrigé, et ligne 25 du troisième lot mise à jour, qui décrivait encore l'ancien rappel. 010 : renvoi vers cette fiche.
- Deux limites et un essai Samsung ajoutés plus haut.

### Résultats
Types et lint sans erreur. Batteries, rappels, données et sauvegarde : 63 suites, 1 444 tests verts. Écrans : 42 suites, 1 068 tests verts.

### Non vérifié
Aucun essai sur téléphone, ni Android, ni iPhone, ni Expo Go. Suite complète, `expo-doctor`, export et CI non lancés, sur consigne.

## Décision (chef de projet, 2026-12-28)
Limite du téléphone acceptée : Android ou Samsung peut couper les rappels d'une appli longtemps fermée. Les textes ne changent pas ; à regarder sur le S25.
