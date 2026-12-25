# 032 — Rappel de sauvegarde mensuel

> **Validé par le porteur le 2026-12-25** : maquette du rappel, dans l'écran Sauvegarde.

- Taille : S — Écran : oui — US : SAV-3
- Dépend de : 031, 027
- Statut : à faire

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
- [ ] Sauvegarde notée le 3 décembre : rappel le 2 janvier à 18 h, heure locale, y compris autour d'un changement d'heure.
- [ ] Aucune date : 30 jours après la donnée la plus ancienne. Échéance déjà passée : prochain créneau de 18 h, et « À faire » dans Plus.
- [ ] Échéance passée : « À refaire ». Nouvelle sauvegarde confirmée : la date revient, le rappel passe à 30 jours.
- [ ] Partage non confirmé : l'échéance ne bouge pas.
- [ ] Import complet et sans état de batterie gardé : échéance comptée depuis la date du fichier. Import incomplet, ou état gardé (031) : date effacée, règle « sans date ».
- [ ] Notifications coupées : le rappel reste planifié et tenu à jour, sans erreur si le téléphone le refuse.
- [ ] « Jamais » : aucune notification planifiée, même après redémarrage de l'appli ; aucune mention dans Plus.
- [ ] Base vide : aucune notification.
- [ ] Notifications refusées : réglage gardé, `sauvegarde.rappel.refuse`, « À refaire » à l'échéance. Autorisées ensuite dans les réglages du téléphone : l'écran suit au retour dans l'appli.
- [ ] Aucune demande d'autorisation au lancement ni à l'ouverture de l'écran.
- [ ] Replanifier ce rappel laisse ceux des batteries identiques, et inversement.
- [ ] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Une notification avancée pour l'essai arrive, appli fermée ; touchée, elle ouvre l'écran Sauvegarde.
- [ ] Refuser puis autoriser les notifications : les deux textes sont justes.
- [ ] Un rappel de batterie et ce rappel planifiés le même jour arrivent tous les deux.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Hors périmètre
Sauvegarde automatique, autre fréquence, choix de l'heure, relance quotidienne, pastille sur l'icône.
