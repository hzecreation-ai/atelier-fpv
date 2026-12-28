# BUG-040 — Le rappel d'une gonflée encore « chargée » s'arrête trop tôt

- Taille : S — Écran : non (notification ; textes inchangés) — US : BAT-5
- Dépend de : 010, 027, 052. Trouvé au 068 (écart du point 13).
- Gravité : importante, sécurité des batteries.
- Branche : `fix/BUG-040-rappel-gonflee`
- Statut : **en revue** — **Non vérifié sur appareil**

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
- **Appli rouverte après 18 h, avant l'arrivée d'une notification en retard** : celle du jour est perdue, la suivante arrive le lendemain. Déjà vrai avant ; l'appli ouverte montre l'alerte.
- **Téléphone éteint à 18 h** : pas de rattrapage ce jour-là.
- **Voyage sans rouvrir l'appli** : le premier rappel sonne à l'ancienne heure. Vers l'ouest, il peut y en avoir deux ce jour-là. Ouvrir l'appli corrige tout de suite.
- **« Retirée » alors que la base ne se lit plus ensuite** : le rappel continue jusqu'à la prochaine mise à jour réussie, au lieu de s'arrêter après 7 jours. L'échec est dit comme au 052.
- **Anciens rappels datés** : ils restent en place jusqu'à la première ouverture après la mise à jour de l'appli.
- Un vol noté après coup, plus ancien que la charge, retire toujours la marque « chargée », donc le rappel (026, question au pilote).
