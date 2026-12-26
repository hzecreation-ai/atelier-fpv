# 032 — Rappel de sauvegarde mensuel

> **Validé par le porteur le 2026-12-25** : maquette du rappel, dans l'écran Sauvegarde.

- Taille : S — Écran : oui — US : SAV-3
- Dépend de : 031, 027
- Statut : en revue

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
- [ ] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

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
- **Fonction cachée** : rien n'est planifié ni montré, le canal n'est pas créé, un rappel touché est laissé au téléphone.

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
