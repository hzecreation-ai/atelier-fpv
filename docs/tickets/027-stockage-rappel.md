# 027 — Chargée, stockage et rappel

> **Validé par le porteur le 2026-12-25** : maquette, marquage de plusieurs batteries d'un coup (D30). Concerne 027b et 027c ; le 027a n'a pas d'écran.

- US : BAT-5 (parent P3) — Statut : 027a en cours, le reste à faire

| Sous-ticket | Contenu | Taille | Écran | Dépend de |
|---|---|---|---|---|
| 027a | Planification des rappels (`src/rappels`) | S | non | 010, 035, 037 |
| 027b | Bouton de charge dans la fiche, autorisation, ligne « Rappels coupés », réglage du délai | M | oui | 024, 027a |
| 027c | Marquer plusieurs batteries (B2), écran ouvert par la notification | S | oui | 025 (liste à cocher), 027b |

Si le porteur refuse B2 : le 027c ne garde que la notification, qui ouvre la liste des batteries.

## But
Ne pas oublier une batterie pleine, sans saisie pénible après chaque charge, et sans croire que l'appli préviendra à coup sûr.

Références : maquette §6 et §8 ; planche, partie « Chargée, stockage et rappel » ; `docs/besoins.md` BAT-5 et §6.6 ; ADR 0008 ; fiches 010, 035, 037 et BUG-005.

## Ce que le 027a fournit
- `replanifierRappels` : relit la base, annule et replanifie. À appeler après la fin de la transaction, jamais dedans. Rend `autorise`, `planifies` et `illisibles` ; échoue si la base ou le téléphone refuse.
- `suivreOuvertures` : replanifie à l'ouverture et à chaque retour au premier plan.
- Il ne demande jamais l'autorisation et n'affiche rien : **c'est au 027b de le dire au pilote**.

## Règles
- **Sécurité** : une gonflée n'est jamais comptée dans un rappel de stockage ; ni « Marquer chargée » ni « Mise en stockage » pour une gonflée, une retirée ou un état illisible.
- **Un seul bouton de charge**, qui change de sens au même endroit : un deuxième appui dans la seconde est ignoré, et chaque appui est confirmé par un message.
- **Enregistrer d'abord**, demander l'autorisation ensuite, à la première charge seulement.
- **Le choix du pilote n'est jamais perdu en silence** :
  - délai non enregistré : l'ancienne valeur revient, avec `commun.erreur_enregistrement` ;
  - délai enregistré mais illisible ou hors de 1 à 7 : 2 jours, et `bat.rappel.reglage.illisible` dans le réglage et en tête de liste jusqu'au nouveau choix. L'appli n'écrit pas 2 à sa place ;
  - délai jamais réglé : 2 jours, sans message ;
  - marquage ou délai enregistré mais replanification en échec : `bat.rappel.erreur`, rien n'est défait ;
  - marquer un lot ne change pas la date d'une batterie déjà chargée.
- **Rappels coupés** : dit dans la liste tant qu'une batterie bonne, à surveiller ou gonflée est chargée, que le pilote ait refusé ou choisi « Plus tard ».
- **Canal de notifications Android** : un seul pour les rappels de stockage et de batterie gonflée, nommé **« Rappels batteries »** dans les réglages du téléphone (`bat.rappel.canal`, PO, 2026-12-25). Le rappel de sauvegarde (032) aura le sien. Le pilote peut couper ce canal seul : l'appli reste alors « autorisée », mais plus aucun rappel n'arrive. Un canal coupé compte donc comme « Rappels coupés ».
- **Importance du canal : haute**, avec bandeau et son (PO, 2026-12-25) [P]. Un rappel manqué est le vrai risque, il y en a au plus un par jour et par type, jamais la nuit, et le pilote peut baisser ce réglage dans son téléphone. L'appli ne peut plus le changer une fois le canal créé : l'essai sur le Galaxy passe avant toute version diffusée.
- **Bouton sous « Rappels coupés », selon la cause** (PO, 2026-12-25), que le planificateur doit rendre (027b) :

| Cause | Bouton |
|---|---|
| Autorisation absente, le téléphone peut encore poser la question | « Autoriser les rappels » |
| Autorisation refusée, le téléphone ne pose plus la question | « Ouvrir les réglages » |
| Autorisation donnée, canal « Rappels batteries » coupé | « Ouvrir les réglages » |
| Autorisation absente et canal coupé | selon l'autorisation d'abord ; une fois donnée, la ligne reste, avec « Ouvrir les réglages » |

- **États illisibles** : aucun rappel ; la liste (024) et `bat.lot.illisibles` le disent.
- **Aucune promesse** : aucun texte ne dit que l'appli préviendra à coup sûr.
- **Date non fiable** : `bat.fiche.charge_sans_date.aide` pour une bonne ou une à surveiller seulement ; elle parle de stockage, donc jamais pour une gonflée ou une retirée.
- **Type de batterie** : ne change ni le délai ni les textes, qui renvoient déjà à la valeur du fabricant.

## Limites connues, acceptées
- Heure du téléphone corrigée sans rouvrir l'appli : les rappels gardent leur mauvaise date jusqu'à la prochaine ouverture (037).
- Le téléphone peut retarder ou bloquer une notification.
- 7 jours de rappels au plus sans rouvrir l'appli (ADR 0008).
- « Marquer chargée » et « Mise en stockage » n'ont pas d'« Annuler ». Une mise en stockage par erreur se corrige par « Marquer chargée », mais la date repart d'aujourd'hui.

## Textes
Besoins §6.6 (`bat.stockage.*`, `bat.gonflee.notif.*`, `glossaire.tension_stockage`) et maquette §8.3, partie 027, mot pour mot. `bat.fiche.charge_sans_date.aide` va aussi dans le tableau du §6.6.

## Critères d'acceptation

### 027b, vérifiés par des tests
- [ ] Bonne non chargée : « Marquer chargée » seul. Chargée : « Mise en stockage » seul. Gonflée, retirée, illisible : aucun des deux.
- [ ] Double appui rapide sur « Marquer chargée » : la batterie est chargée, un seul événement en base.
- [ ] Chaque appui affiche sa confirmation, puis appelle `replanifierRappels` une fois la transaction finie.
- [ ] Première charge : enregistrée avant le panneau. « Plus tard », refus, appli fermée sur le panneau : la charge est gardée. Le panneau ne revient pas à chaque charge.
- [ ] Autorisation accordée depuis le panneau : les rappels sont planifiés aussitôt.
- [ ] Non autorisé et une batterie chargée : la ligne est là, avec le bouton prévu pour chacune des quatre causes. Canal seul coupé : « Ouvrir les réglages », jamais « Autoriser les rappels ». Aucune batterie chargée, ou seulement une retirée : pas de ligne.
- [ ] Autorisé dans les réglages du téléphone : la ligne disparaît au retour, et les rappels sont planifiés.
- [ ] Délai : « moins » désactivé à 1, « plus » à 7 ; « 1 jour », « 2 jours ». 5 choisi : retrouvé après redémarrage, et les rappels le suivent.
- [ ] Base avec « abc », « 0 », « 30 » ou « 2,5 » : 2 jours affichés et utilisés, `bat.rappel.reglage.illisible` visible, valeur en base inchangée. Un nouveau choix fait partir le message.
- [ ] Rien en base : 2 jours, aucun message.
- [ ] Échec d'écriture du délai : ancienne valeur et message. Échec de la replanification : le délai ou la charge reste, `bat.rappel.erreur`.
- [ ] Charge de 61 jours : l'aide est là pour une bonne, absente pour une gonflée et une retirée.
- [ ] « +1 », « -1 » (026), changement d'état et suppression (024) replanifient.
- [ ] Bonne et gonflée chargées le même jour : deux notifications, textes exacts du §6.6.

### 027c, vérifiés par des tests
- [ ] « Marquer chargées » liste les bonnes et à surveiller non chargées ; « Marquer en stockage », celles qui sont chargées. Jamais une gonflée, une retirée ni une illisible ; les notes disent qui manque.
- [ ] Six cochées : six marquages, ou aucun si l'un échoue ; les cases restent cochées, avec un message. Une seule replanification.
- [ ] Rien de coché : bouton désactivé et une phrase dessous. Liste vide : `bat.lot.vide_charger` ou `bat.lot.vide_stockage`.
- [ ] Notification de stockage touchée : « Marquer en stockage », rien de coché. Notification gonflée : sa fiche, ou la liste triée par état s'il y en a plusieurs. Même chose appli fermée.
- [ ] Batterie du rappel déjà traitée entre-temps : la liste à jour, sans erreur.

### Les deux
- [ ] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Délai à 1 jour, batterie marquée chargée, appli fermée, mode avion : la notification arrive le lendemain. Noter l'heure prévue et l'heure réelle.
- [ ] Une bonne et une gonflée : deux notifications distinctes, textes entiers une fois dépliées.
- [ ] Autorisation refusée, puis accordée dans les réglages.
- [ ] Rappel reçu écran allumé, puis téléphone verrouillé : bandeau et son ; noter si le téléphone vibre, aussi en mode vibreur.
- [ ] Le canal s'appelle « Rappels batteries » dans les réglages du téléphone. Coupé seul : la ligne « Rappels coupés » apparaît au retour dans l'appli. À essayer sur une version installable si Expo Go ne le permet pas.
- [ ] Heure du téléphone avancée puis corrigée, appli rouverte : la liste et les rappels suivent les règles du 037.
- [ ] Téléphone redémarré : le rappel arrive toujours.
- [ ] Captures nuit et terrain jointes pour le porteur : fiche chargée, panneau, rappels coupés, réglage, liste à cocher.

## Hors périmètre
Règles et heures des rappels (010, 037), délai par batterie ou par type, rappel de sauvegarde (032), notification après 7 jours sans ouvrir l'appli, import des réglages (031).
