# 032 — Rappel de sauvegarde mensuel

> **Validé par le porteur le 2026-12-25** : maquette du rappel, dans l'écran Sauvegarde.

- Taille : S — Écran : oui — US : SAV-3
- Dépend de : 031, 027
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## But
Penser à sauvegarder une fois par mois, sans être harcelé.

Références : `docs/design/maquettes-031-033.md` §6.1, §7.3 et §9 ; ADR 0008.

## Dans ce ticket
1. Réglage « Tous les mois » ou « Jamais », dans l'écran Sauvegarde.
2. Notification locale, qui ouvre l'écran Sauvegarde.
3. Date de la dernière sauvegarde, « À faire » ou « À refaire » sur la ligne Sauvegarde de l'onglet Plus.

## Règles [P]
- **Actif au départ** : « Tous les mois ». Valeur illisible : pareil.
- **Échéance** : 30 jours après la dernière sauvegarde notée ; sans date, 30 jours après la donnée la plus ancienne. Date de sauvegarde dans le futur : traitée comme absente.
- **Heure** : 18 h, heure du téléphone, le jour de l'échéance ; après 18 h, le lendemain à 18 h. Ensuite, un rappel tous les 30 jours, sans relance entre deux.
- **Rien à sauvegarder** : ni rappel, ni mention dans Plus.
- **Onglet Plus** : « À refaire » quand l'échéance est passée, « À faire » si aucune sauvegarde n'est notée et que l'échéance est passée. Sinon la date, ou rien. Ni pastille, ni couleur. Affiché même sans notifications.
- **« Jamais »** : aucune notification, aucune mention.
- **Autorisation** demandée seulement par un appui sur « Autoriser les notifications ».
- **Notifications coupées** : même règle que le 027a, le rappel reste planifié et le téléphone ne l'affiche pas. Il revient ainsi sans rouvrir l'appli quand le pilote les rétablit (à vérifier sur appareil).
- **Rien n'est envoyé** : la notification n'exporte rien.
- **Rappels de batterie** : ni effacés, ni décalés. Le 027 marque les siens par un préfixe ; celui-ci a le sien.
- Replanifié à l'ouverture de l'appli, après une sauvegarde notée, un import, un changement de réglage.
- Limite connue, comme au 027 : si l'heure du téléphone est corrigée sans rouvrir l'appli, le rappel garde sa mauvaise date jusque-là.

## Textes
`sauvegarde.rappel.*` et `sauvegarde.ligne.*`, §7.3 de la maquette, mot pour mot. « Ouvrir les réglages » : `bat.scan.ouvrir_reglages`, ou `commun.ouvrir_reglages` si la clé est renommée.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Sauvegarde notée le 3 décembre : rappel le 2 janvier à 18 h, heure locale, y compris autour d'un changement d'heure.
- [x] Aucune date : 30 jours après la donnée la plus ancienne. Échéance déjà passée : prochain créneau de 18 h, et « À faire » dans Plus.
- [x] Échéance passée : « À refaire ». Nouvelle sauvegarde confirmée : la date revient, le rappel passe à 30 jours.
- [x] Partage non confirmé : l'échéance ne bouge pas.
- [x] Import complet et sans état de batterie gardé : échéance comptée depuis la date du fichier. Import incomplet, ou état gardé (031) : date effacée, règle « sans date ».
- [x] Notifications coupées : le rappel reste planifié et tenu à jour, sans erreur si le téléphone le refuse.
- [x] « Jamais » : aucune notification planifiée, même après redémarrage de l'appli ; aucune mention dans Plus.
- [x] Base vide : aucune notification.
- [x] Notifications refusées : réglage gardé, `sauvegarde.rappel.refuse`, « À refaire » à l'échéance. Autorisées ensuite dans les réglages du téléphone : l'écran suit au retour dans l'appli.
- [x] Aucune demande d'autorisation au lancement ni à l'ouverture de l'écran.
- [x] Replanifier ce rappel laisse ceux des batteries identiques, et inversement.
- [x] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Une notification avancée pour l'essai arrive, appli fermée ; touchée, elle ouvre l'écran Sauvegarde.
- [ ] Refuser puis autoriser les notifications : les deux textes sont justes.
- [ ] Un rappel de batterie et ce rappel planifiés le même jour arrivent tous les deux.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Hors périmètre
Sauvegarde automatique, autre fréquence, choix de l'heure, relance quotidienne, pastille sur l'icône.

## Réalisation (2026-12-26)
**Non vérifié sur appareil** : les quatre essais sur le Galaxy restent à faire. `npm run verifier` et l'export Android + iOS n'ont pas été lancés (passe revue + QA).

### Ce qui est fait
- **Règle** (`src/domaine/sauvegarde/rappel.ts`) : échéance, suite des rappels et mention de Plus, sans rien connaître du téléphone. Seuils dans `parametres.ts`.
- **Planification** (`src/rappels/sauvegarde.ts`) : préfixe `rappel-sauvegarde:`, file à part. Chaque famille ne lit, n'annule et ne remplace que ses rappels. L'attente de 30 s et le passage un par un sont sortis de `replanification.ts` vers `attente.ts`, sans changement, pour servir aux deux.
- **Sans relance** : l'échéance passée, la suite déjà planifiée est gardée. Rouvrir l'appli ne redonne pas un rappel le soir même.
- **Nombre** : 12 rappels d'avance, environ un an sans ouvrir l'appli. Avec 14 rappels de batteries au plus, 26 sur les 64 de l'iPhone.
- **Canal Android** à part, comme écrit au 027 : couper l'un laisse l'autre. Il s'appelle « Rappel de sauvegarde » (`sauvegarde.rappel.titre`). L'autorisation du téléphone reste unique.
- **Rappel touché** : même chemin que le 027c. Pendant une saisie, elle reste dessous ; le retour du téléphone repasse par l'onglet, puis par elle.
- **Fonction cachée** : rien n'est planifié ni montré, le canal n'est pas créé, un rappel touché est laissé au téléphone. Les rappels déjà posés sont retirés (I1).

### Choix à relire
- Aucune date sûre du tout (données datées du futur ou illisibles) : premier rappel dans 30 jours, sans mention dans Plus.
- Téléphone qui refuse alors que les notifications sont autorisées : bandeau « Les rappels n'ont pas pu être mis à jour » après un choix ou une autorisation sur l'écran Sauvegarde. Sans message ailleurs, ni après une sauvegarde notée ; la prochaine ouverture réessaie.
- Rappel échu que le téléphone n'a pas encore affiché : gardé, sinon ouvrir l'appli à 18 h le ferait perdre.
- Base vide : le réglage reste visible, sans texte dessous.
- Deux cas sans texte fixé, textes existants repris : autorisation illisible (`bat.rappel.inconnu`), réglage non enregistré (`commun.erreur_enregistrement`).
- Question du téléphone impossible à poser depuis cet écran : le texte partagé `bat.rappel.demande.erreur` renvoie à « la liste de tes batteries ». Même chose au bilan d'import (031d) ; texte à trancher par le PO.
- `sauvegarde.rappel.refuse` annonce « À refaire », alors que Plus affiche « À faire » si aucune sauvegarde n'est notée. Texte gardé mot pour mot, à trancher par le PO.

### Tests
- Nouveaux : `src/domaine/sauvegarde/rappel.test.ts`, `tests/rappels/sauvegarde.test.ts`, `tests/ui/rappel-sauvegarde.test.tsx`. Complétés : `telephone`, `sauvegarde`, `import-sauvegarde`.
- Adaptés, car la règle change ce qu'ils voyaient : `sauvegarde` (une date de 2020 donne « À refaire »), `marquer-lot`, `lot-rappels-revue` et `charge-rappels` (un rappel de sauvegarde existe désormais).
- Contre-épreuve : 40 défauts introduits un par un, 39 détectés. Le dernier retire un contrôle de date abîmée que les comparaisons suivantes écartent déjà.
- Captures web à 412 et à 320 police × 2, nuit et terrain : aucun débordement dans la page, zones ≥ 48.

## Réponses du chef de projet (2026-12-26)
1. Notifications bloquées : « Quand il sera temps, l'onglet Plus te le dira. », juste pour « À faire » comme pour « À refaire ».
2. `bat.rappel.inconnu` et `commun.erreur_enregistrement` : gardés.
3. Question du téléphone impossible à poser, depuis l'écran Sauvegarde : `sauvegarde.rappel.demande_erreur`, « L'autorisation n'a pas pu être demandée. Réessaie. » Le texte des batteries ne change pas.

## Revue + QA (2026-12-26) : rouge
Un seul point à corriger ; le reste est vert.

### Important
- **I1. Fonction cachée de nouveau : les rappels déjà posés restent**, et sonnent jusqu'à un an. Touchés, ils n'ouvrent pas l'écran Sauvegarde, qui est caché ; le pilote ne peut plus choisir « Jamais ». Cause : `replanifierRappelSauvegarde` (`src/rappels/sauvegarde.ts`) ne fait rien quand la fonction est cachée. Attendu : retirer ses seuls rappels, sans créer le canal ni rien demander. Test prêt dans `tests/ui/rappel-sauvegarde.test.tsx`, marqué `it.failing` : remettre `it` avec la correction.

### Mineur, accepté
- **Rappel touché pendant une saisie** : elle est gardée. Deux retours du téléphone la ramènent, car le premier passe par l'onglet Batteries, même si le pilote était ailleurs. **Un de plus** que pour un rappel de stockage (un seul retour) ; ce n'est donc pas « pareil ». C'est le retour habituel des onglets de l'appli.
- **« Jamais » puis « Tous les mois »**, échéance passée : le rappel revient au prochain 18 h, sans attendre 30 jours. C'est un choix du pilote, et la date affichée le dit.
- **Onglets coupés à 320 en police × 2** : ancien (012), vu seulement dans un navigateur. BUG-031 ouvert, à confirmer sur le Galaxy.

### Vérifié
- **Rappels de batterie intacts** : 700 vies de l'appli tirées au hasard, avec refus, silences et retards. Chaque sorte fait les mêmes écritures, aux mêmes instants, que si l'autre n'existait pas. `attente.ts` reprend l'ancien code sans changement de comportement.
- **Dates** : échéance, changements d'heure, date future ou illisible, « À faire » et « À refaire », « Jamais » après redémarrage, import complet et incomplet. Ouvertures au hasard pendant un an, 700 fois : toujours 30 jours entre deux rappels.
- **Nombre** : 26 avec 200 batteries.
- **Autorisation** : demandée seulement par le bouton.
- **Tests d'écran** rejoués à 12 dates et heures de départ, dont 17 h 59, 18 h 01, minuit et les jours de changement d'heure.
- **Choix à relire** et textes du 6661a62 : d'accord. Les planches montrent encore l'ancien texte des notifications bloquées.
- **Contre-épreuve** : 18 défauts introduits, 17 détectés. Le dernier ne change rien pour le pilote : le retour passe déjà par Batteries.
- **Suite complète** : 228 suites, 8 814 tests verts, dont le test I1 qui échoue comme prévu. Types, lint sans cache, expo-doctor et export Android + iOS réussis.

### Fait pendant la passe
`tests/rappels/sauvegarde-revue.test.ts`, deux tests d'écran (autorisation, I1), un commentaire de test faux corrigé, BUG-031, `docs/tests.md`.

### Non vérifié
**Non vérifié sur appareil** : les quatre essais Galaxy, l'affichage réel des notifications, les deux canaux Android, l'iPhone et le lecteur d'écran.

## Correction après la revue (2026-12-26)
- **I1 corrigé** : cachée, `replanifierRappelSauvegarde` retire ses seuls rappels. Elle ne lit pas la base, ne crée pas le canal et ne demande rien. Refus ou silence du téléphone : nouvel essai à l'ouverture suivante, sans message. Test de la revue remis en `it`, quatre tests ajoutés, dont un refus, un silence et une fonction cachée pendant une planification.
- **Texte du PO** : `sauvegarde.rappel.notif.aucune` finit par « garde-la ailleurs : tu pourrais perdre ou casser ton téléphone. »
- **`develop` réuni** (019, 023, 030, 056, BUG-030) : dans `app/_layout.tsx`, les rappels de batterie ne sont suivis que si « batteries » est visible ; ceux de sauvegarde le sont toujours, pour être retirés si besoin. `version-diffusee` et sa revue passent sans changement. `useLecture` ne sert pas à l'écran Sauvegarde, qui a sa propre lecture.
- **Contre-épreuve** : 8 défauts introduits, tous détectés.
- Toujours **non vérifié sur appareil**.

## Contrôle final de la revue + QA (2026-12-26) : vert
- **I1 corrigé** : cachée, la sauvegarde retire ses seuls rappels, sans lire la base, sans canal ni demande. Refus et silence : nouvel essai à l'ouverture suivante. Rendue visible, les 12 rappels reviennent aux mêmes dates.
- **`app/_layout.tsx`** : les 16 combinaisons d'interrupteurs essayées au lancement, au retour dans l'appli, puis tout visible. Les rappels de batterie ne changent pas ; ils suivent la base seulement si « batteries » est visible.
- **700 vies au hasard** rejouées, puis 700 autres où la sauvegarde est cachée et rendue visible en cours de route : chaque sorte écrit ce qu'elle écrirait seule.
- **`version-diffusee`** : le bloc de rappel, la ligne de Plus ou la page montrés par erreur font bien échouer ses tests. En revanche, un rappel de sauvegarde **planifié** par erreur n'était pas vu : le téléphone simulé n'avait pas ce planificateur, et l'erreur était avalée. Corrigé dans le test, commit séparé. La revue voit la ligne et la page, pas le bloc placé dans « À propos », qu'elle ne contrôle pas.
- **Contre-épreuve** : 8 défauts de rappel introduits, 8 détectés.
- **Suite complète** : 234 suites, 8 930 tests verts. Types, `npm run lint`, expo-doctor et export Android + iOS réussis.
- **Mineur, hors ticket** : si « batteries » était cachée de nouveau, ses rappels déjà posés resteraient (7 par sorte au plus). Sans effet aujourd'hui, elle est visible.

**Non vérifié sur appareil** : les quatre essais Galaxy, les canaux Android réels, l'iPhone et le lecteur d'écran.
