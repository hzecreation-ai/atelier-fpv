# 027 — Chargée, stockage et rappel

> **Validé par le porteur le 2026-12-25** : maquette, marquage de plusieurs batteries d'un coup (D30). Concerne 027b et 027c ; le 027a n'a pas d'écran.

- US : BAT-5 (parent P3) — Statut : 027a terminé, 027b **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts ; 027c **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local, **non vérifié sur appareil**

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
  - délai non enregistré : l'ancienne valeur revient, avec `bat.rappel.reglage.erreur_ecriture` ; charge ou stockage : `bat.charge.erreur`, `bat.stockage.erreur` ;
  - délai enregistré mais illisible ou hors de 1 à 7 : 2 jours, et `bat.rappel.reglage.illisible` dans le réglage et en tête de liste jusqu'au nouveau choix, avec « Choisir le délai » et « Garder 2 jours ». L'appli n'écrit pas 2 à sa place ;
  - délai jamais réglé : 2 jours, sans message ;
  - marquage ou délai enregistré mais replanification en échec : `bat.rappel.erreur`, rien n'est défait. Gonflée ou retirée : `bat.rappel.erreur_ecartee` dans la page, sans bandeau, tant que la dernière mise à jour a échoué. De même `bat.rappel.erreur_liste` en tête de liste, si elle contient une gonflée ou une retirée ;
  - autorisation illisible : `bat.rappel.inconnu`, jamais un silence ;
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
- Dans la fiche, « Marquer chargée » et « Mise en stockage » n'ont pas d'« Annuler » (un lot en a un, 027c). Une mise en stockage par erreur se corrige par « Marquer chargée », mais la date repart d'aujourd'hui.

## Textes
Besoins §6.6 (`bat.stockage.*`, `bat.gonflee.notif.*`, `glossaire.tension_stockage`) et maquette §8.3, partie 027, mot pour mot. `bat.fiche.charge_sans_date.aide` va aussi dans le tableau du §6.6.

## Critères d'acceptation

### 027b, vérifiés par des tests
- [x] Bonne non chargée : « Marquer chargée » seul. Chargée : « Mise en stockage » seul. Gonflée, retirée, illisible : aucun des deux.
- [x] Double appui rapide sur « Marquer chargée » : la batterie est chargée, un seul événement en base.
- [x] Chaque appui affiche sa confirmation, puis appelle `replanifierRappels` une fois la transaction finie.
- [x] Première charge : enregistrée avant le panneau. « Plus tard », refus, appli fermée sur le panneau : la charge est gardée. Le panneau ne revient pas à chaque charge.
- [x] Autorisation accordée depuis le panneau : les rappels sont planifiés aussitôt.
- [x] Non autorisé et une batterie chargée : la ligne est là, avec le bouton prévu pour chacune des quatre causes. Canal seul coupé : « Ouvrir les réglages », jamais « Autoriser les rappels ». Aucune batterie chargée, ou seulement une retirée : pas de ligne.
- [x] Autorisé dans les réglages du téléphone : la ligne disparaît au retour, et les rappels sont planifiés.
- [x] Délai : « moins » désactivé à 1, « plus » à 7 ; « 1 jour », « 2 jours ». 5 choisi : retrouvé après redémarrage, et les rappels le suivent.
- [x] Base avec « abc », « 0 », « 30 » ou « 2,5 » : 2 jours affichés et utilisés, `bat.rappel.reglage.illisible` visible, valeur en base inchangée. Un nouveau choix fait partir le message.
- [x] Rien en base : 2 jours, aucun message.
- [x] Échec d'écriture du délai : ancienne valeur et message. Échec de la replanification : le délai ou la charge reste, `bat.rappel.erreur`.
- [x] Charge de 61 jours : l'aide est là pour une bonne, absente pour une gonflée et une retirée.
- [x] « +1 », « -1 » (026), changement d'état et suppression (024) replanifient.
- [x] Réponses du PO du 2026-12-26 :
  - [x] Écartée, lecture en panne ou annulation refusée : ligne sous la consigne dans « État », puis dans la fiche, sans bandeau. Elle part après une mise à jour réussie, et plus aucun rappel de stockage ne compte la batterie. De même après « Noter un vol déjà fait » et « -1 ».
  - [x] Liste avec une gonflée ou une retirée : `bat.rappel.erreur_liste` en premier, même si l'échec arrive après le retour à la liste, et sans bandeau. Sans gonflée ni retirée : le bandeau. Après un import aussi.
  - [x] Charge, stockage, délai et question du téléphone en échec : leur propre texte.
  - [x] Base à « abc » : « Garder 2 jours » écrit 2, l'avis part des deux écrans ; en échec, il reste.
  - [x] Boutons du panneau sans effet pendant la première seconde.
  - [x] Autorisation illisible : « Rappels non vérifiés » ; lecture en cours : rien.
- [x] Bonne et gonflée chargées le même jour : deux notifications, textes exacts du §6.6.

### 027c, vérifiés par des tests
- [x] « Marquer chargées » liste les bonnes et à surveiller non chargées ; « Marquer en stockage », celles qui sont chargées. Jamais une gonflée, une retirée ni une illisible ; les notes disent qui manque.
- [x] Six cochées : six marquages, ou aucun si l'un échoue ; les cases restent cochées, avec un message. Une seule replanification.
- [x] Rien de coché : bouton désactivé et une phrase dessous. Liste vide : `bat.lot.vide_charger` ou `bat.lot.vide_stockage`.
- [x] Notification de stockage touchée : « Marquer en stockage », rien de coché. Notification gonflée : sa fiche, ou la liste triée par état s'il y en a plusieurs. Même chose appli fermée.
- [x] Batterie du rappel déjà traitée entre-temps : la liste à jour, sans erreur.

### Les deux
- [x] Aucun texte en dur ; zones tactiles ≥ 48 × 48 ; `npm run verifier` et l'export Android + iOS passent.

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

## Réalisation du 027b (2026-12-26)
**Non vérifié sur appareil.** Rendu contrôlé dans un navigateur, nuit et terrain : 412, 360, 320, et police × 2 à 412 et 320.

- **Charge** : `src/batteries/charge.ts` relit la batterie avant d'écrire et ne note rien si la base ne dit plus la même chose que l'écran. Bouton à part, `src/ui/batteries/BoutonCharge.tsx`, à côté de « -1 », dessous en police agrandie.
- **Rappels** (`src/ui/rappels`) : aucun bouton n'attend le téléphone. `suivreRappels` part après l'écriture ; son échec est dit par `bat.rappel.erreur`, après la confirmation en cours pour ne pas lui prendre « Annuler ».
- **Panneau** : proposé une seule fois, après la première charge. La préférence `rappels.demande` est notée à son ouverture, hors de la base : ni schéma ni sauvegarde ne changent.
- **« Rappels coupés »** : liste et réglage, relu au retour dans l'appli.
- **Délai** : `app/(onglets)/plus/rappel.tsx`, ouvert depuis Plus.

Comment tester : `npm test -- charge-rappels`.

### Points d'attention pour la revue
- **Gonflée ou retirée, rappels en échec** : `useEchecEnPlace` suit la dernière issue, gardée par `src/rappels`. Tant que la page est au premier plan, le bandeau du même échec ne s'affiche pas ; un bandeau déjà affiché ou en attente (« +1 cycle » juste avant) est retiré. Une suppression le garde : la fiche se ferme.
- **Même échec dans la liste** : même fonction. Elle reste montée sous les autres écrans, donc ne remplace le bandeau qu'au premier plan. Si la dernière écartée vient d'en partir, le bandeau est redit.
- Une nouvelle lecture de l'autorisation garde la réponse d'avant à l'écran jusqu'à la suivante. Au bilan d'import, une autorisation illisible ne dit rien, comme avant.
- `Compteur` accepte une valeur avec son unité ; en police agrandie elle passe au-dessus des boutons. Le formulaire de batterie ne change pas.
- L'aide « date à vérifier » passe sous les boutons en police agrandie, pour garder « +1 cycle » à l'écran.

### Décision du porteur
Les six textes du rappel de stockage disent « si elle n'est pas gonflée », avant la tension : accepté le 2026-12-26 (D37). Au plus 186 caractères, moins que le rappel d'une gonflée. Android les montre en entier une fois la notification dépliée (`BigTextStyle` d'`expo-notifications`) ; **à regarder sur l'appareil**.

### Limite d'Expo Go
L'autorisation et les réglages ouverts sont ceux d'Expo Go, pas de l'appli. Le nom et l'importance du canal « Rappels batteries » se vérifient sur une version installable.

## Réalisation du 027c (2026-12-26)
**Non vérifié sur appareil.** Rendu contrôlé dans un navigateur : 412 nuit et terrain, 320 avec police × 2. Suite complète et export Android + iOS : à faire par la QA.

- **Règle** : `src/domaine/batteries/lot.ts`, une seule fonction pour la liste et pour l'écriture. Jamais une gonflée, une retirée ni une illisible.
- **Base** : `marquerLot` relit chaque batterie dans la transaction ; une seule qui n'est plus à marquer refuse le lot entier. `annulerLot` défait tout ou rien, et rend la date de charge d'avant.
- **Écran** : `app/batteries/marquer/[sens].tsx`, ouvert par le menu « … » de la liste. Rappels refaits une fois par lot, une fois par « Annuler ».
- **Rappel touché** : `src/rappels/ouvertures.ts` (nouveau, seul ajout dans ce dossier) dit quel rappel, une seule fois ; `src/ui/rappels/OuvertureParRappel.tsx` choisit l'écran d'après la base.
- **Écrans restés dessous** : `useRetourTelephone` rend le bouton retour à l'écran du dessus, et `Fenetre` se cache tant que son écran est couvert. Sans cela, une saisie ou un menu ouvert prendrait le retour ou couvrirait l'écran du rappel. D'où les fichiers touchés hors batteries : pièce, quad, notes, divers, import. Au premier plan, rien ne change pour eux.

Comment tester : `npm test -- marquer-lot lot-batteries`.

### Choix faits, à défaut de consigne (2026-12-26)
- **« Annuler »** après un lot : une erreur touche plusieurs batteries. Un vol ou une charge notés entre-temps gardent leur effet.
- **Batterie changée pendant que l'écran est ouvert** : rien n'est marqué, la liste est relue, les autres restent cochées, avec `commun.erreur_enregistrement`.
- **Rien de coché** : le bouton reprend le titre (« Marquer 0 batterie » ne dirait rien), avec `bat.planche.aucune` dessous.
- **Pas de panneau d'autorisation après un lot** : il couvrirait « Annuler ». La ligne « Rappels coupés » de la liste le dit.
- **Plusieurs gonflées, ou aucune, ou base illisible** : la liste, triée par état sans changer le tri gardé.
- **Écran déjà ouvert** : il passe devant, sans doublon ; ce que le pilote a coché reste. Une saisie en cours reste dessous, et le bouton du haut dit alors « Retour ».
- **Appui déjà traité** : gardé dans `rappels.ouvert`, car le téléphone peut le redonner à l'ouverture suivante.

### Question pour le PO, non bloquante
Seule une gonflée est notée chargée : l'écran dit « Aucune batterie n'est marquée chargée. », puis « Les batteries gonflées ou retirées ne sont plus proposées. » La première phrase n'est pas tout à fait vraie dans ce cas.

### À vérifier sur l'appareil
Les tests simulent la réponse du téléphone. Restent à essayer : appui sur un vrai rappel, appli fermée, en arrière-plan et ouverte ; deux appuis de suite ; ancien rappel resté dans le volet ; bouton retour ensuite. Dans Expo Go, l'appli fermée rouvre d'abord Expo Go : ce cas se vérifie sur une version installable.

## Revue + QA du 027c (2026-12-26) — **vert**
Sur b0ce3d9 réuni avec le 052, le 021, « À propos » et develop (01bef78). **Non vérifié sur appareil.**

### Contrôles
- Suite complète : 219 suites, 8 640 tests réussis, en quatre parts. Types, lint sans cache, expo-doctor et export Android + iOS réussis. Ajouté ensuite et passé seul : le test de BUG-029.
- Critères du 027c relus un par un avec leur test ; planches nuit, terrain et police × 2 relues : conformes à la maquette.
- `tests/ui/lot-rappels-revue.test.tsx`, écrit à part, départ fixe : 1 500 gestes au hasard (lots, « Annuler », états, charges, vols), la base illisible une fois sur trois pour les rappels.
- Contre-épreuve : 15 pannes mises dans le code, 15 vues par les tests, puis annulées.

### Points demandés
- **Réunion du 052 et du 021 (`useImport.ts`) : juste.** Rangement des photos en échec ou sans fin, et base illisible aussitôt après : la gonflée du fichier n'est plus comptée. Appli fermée pendant ce rangement : même cas que le 052, corrigé à l'ouverture suivante.
- **Jamais une gonflée, une retirée ni une illisible** marquée ou proposée : l'état est relu dans la transaction, un seul refus arrête le lot.
- **« Annuler »** défait le lot entier. Une charge ou un vol notés depuis gardent leur effet. Une batterie devenue gonflée après un lot « en stockage » redevient chargée : elle revient dans son propre rappel, jamais dans celui du stockage.
- **Avec le 052** : un lot ne change aucun état, `noterEtat` n'a donc pas à être appelé. Le lot et son « Annuler » refont les rappels par le chemin commun, corrections comprises.
- **Rappel touché** : ancien, double, gonflée supprimée, fiche d'une autre batterie ou lot dans l'autre sens dessous : bon écran, rien de coché ni de saisi n'est perdu.
- **Écrans hors batteries** : retour et menus comme avant au premier plan ; les tests existants le vérifient.

### Remarques
- Bloquant, important : aucun.
- **M1, texte** : `bat.lot.vide_stockage`, « Aucune batterie n'est marquée chargée. », est faux si une gonflée, une retirée ou une illisible est chargée. « Aucune batterie à mettre en stockage. » est juste. À changer aussi dans `docs/design/maquettes-024-028.md` §8.3 et dans la question au PO plus haut. Aucun autre texte n'est concerné.
- **M2** : rappel touché pendant « Ton fichier est bien arrivé ? » : la question est abandonnée, comme en changeant d'onglet (031). La date de la sauvegarde n'est pas notée. Sans perte de données : à laisser ainsi.

### Non vérifié
- Tout « À vérifier sur l'appareil » du 027c, et la liste du Galaxy plus haut. iPhone : pas d'appareil.

## Revue + QA du 027b (2026-12-26), provisoire — **rouge**

Ligne de la liste comprise (`4b96df9`). Deux défauts importants à corriger. Rien de bloquant : aucun ordre de gestes essayé n'invite à charger ou à stocker une gonflée ou une retirée. La suite complète, expo-doctor et l'export attendent la version finale. **Non vérifié sur appareil.**

### Important
- **I1, échec des rappels muet au retour à « Bonne » ou « À surveiller ».** Fiche d'une gonflée ou d'une retirée, « État », « Bonne », mise à jour des rappels en panne : rien dans « État » ni dans la fiche. La fiche restée ouverte dessous n'est pas relue : son `RappelsNonMisAJour` compte encore dans `avisEnPlace.page` et retient le bandeau. Ouverte depuis la liste, l'échec n'est dit qu'au retour à la liste ; ouverte directement (scanner), **il n'est jamais dit**, sauf s'il reste une autre écartée dans la liste. Piste : ne compter l'avis que si son écran est au premier plan, comme le fait déjà `useEchecEnListe`.
- **I2, le panneau des rappels peut couvrir la consigne d'une gonflée.** « Marquer chargée », puis « État » et « Gonflée » avant que le téléphone ait répondu sur l'autorisation : le panneau s'ouvre par-dessus « État ». La fiche dessous est encore montée, `present` reste vrai. Rare, car la réponse est d'habitude immédiate. Piste : n'ouvrir le panneau et ne noter `rappels.demande` que si la fiche est au premier plan.

### Mineur
- **M1** : écriture de plus d'une seconde, puis appui juste après le changement du bouton : la charge est effacée. La seconde est comptée depuis l'appui, pas depuis le changement. Piste : relever l'heure aussi après `recharger`.
- **M2** : « Batterie notée chargée » encore affiché si le pilote ouvre « État » dans la seconde et choisit « Gonflée » : le bandeau reste au plus 6 s sur cet écran. Même règle que « Cycle noté ».

I1, I2 et M1 ont leur test dans `tests/ui/charge-rappels-revue.test.tsx`.

### Corrigé par le développeur (2026-12-26), à revoir
- **I1** : `RappelsNonMisAJour` et `useEchecEnListe` sont réunis dans `useEchecEnPlace`, qui ne compte l'écran qu'au premier plan et redit l'échec si l'écran relu n'a plus d'écartée. `EchecRappels` retire ce bandeau dès que les rappels sont à jour.
- **I2** : le panneau ne s'ouvre, et `rappels.demande` n'est notée, que si la fiche est au premier plan et la batterie encore bonne ou à surveiller en base. Sinon il attend une autre charge.
- **M1** : la seconde part du changement du bouton. Pendant l'écriture, un appui est déjà ignoré.
- **M2** : quand la consigne d'une gonflée ou d'une retirée s'affiche, dans « État » ou dans la fiche, tout message sans « Annuler » est retiré, échecs compris. **Avec « Annuler », il finit ses 6 s** : le geste ne pourrait plus être défait (règle du 026). Un message qui répond à un appui fait ensuite, « -1 » par exemple, s'affiche. Une charge notée juste avant « Gonflée » n'est pas confirmée par-dessus.
- `it.failing` remis en `it`, sans autre changement. 21 défauts introduits, ligne de la liste comprise, tous détectés.

### Vérifié
- **Sécurité** : 25 suites de 30 gestes au hasard (charge, stockage, quatre états, vol, « Annuler », « -1 », délai valable ou abîmé, suppression, export puis import, heure avancée). Après chaque geste, le nombre de batteries dans les rappels est celui de la base, une gonflée n'a que son rappel, une retirée aucun, et il n'y a jamais deux rappels du même type le même jour.
- **Où l'échec est dit** : les 12 changements d'état, fiche ouverte depuis la liste ou directement, avec ou sans autre gonflée. Hors I1, un seul message sur chaque écran. Dernière gonflée supprimée : le bandeau, une fois.
- **Charge** : un seul événement au double appui ; rien d'écrit si l'état ou la charge a changé en base.
- **Délai** : 1 à 7, valeurs abîmées, « Garder 2 jours », appuis rapides et panne au milieu avec une batterie chargée.
- **Panneau** : une seule fois, garde d'une seconde, refus, question en échec. Autorisation illisible, ou changée dans les réglages.
- **Heure** : passage à l'heure d'hiver, téléphone avancé d'un mois puis corrigé (`tests/rappels/heure-hiver-revue.test.ts`).
- **Aucun bouton n'attend la planification** : téléphone muet, la confirmation et le bouton suivant répondent.
- **Réunion avec le 028, le 051 et BUG-025** : `Confirmation.tsx`, fiche, `ErreurLecture.tsx`, `cycles.ts` et test des textes relus, rien de perdu.
- **Captures** regardées : écartée en nuit, réglage en terrain et liste en nuit à 320 police × 2 ; fiche et liste à 412 en terrain. La ligne est sous le bloc de sécurité dans la fiche, en premier dans la liste, rien n'est coupé.
- **Contre-épreuves**, avant la ligne de la liste : 18 règles cassées, 17 détectées. La dernière, état changé en « À surveiller » ailleurs, a maintenant son test, qui la détecte.
- Tests ciblés, types et lint `--no-cache` réussis.

## Revue + QA du 027b, passe finale (2026-12-26) — **vert**

Corrections `9ecfeb4` et textes `7ba001f` (D37) relus, `develop` réuni. Rien de bloquant ni d'important. **Non vérifié sur appareil.**

- **I1, I2, M1, M2 corrigés.** Les tests de la revue sont repassés en `it`, sans autre changement.
- **Où l'échec est dit** : les 12 changements d'état, fiche ouverte depuis la liste ou directement, avec ou sans autre gonflée. Un seul message dans « État », la fiche et la liste ; tous partent dès que les rappels sont à jour, que ce soit depuis « État » ou depuis la liste (96 parcours).
- **M2, messages retirés** : tous les messages de l'appli relus. Aucun échec important perdu : celui des rappels est redit dans la page, la question du téléphone reste visible par « Rappels coupés », et pour une charge ou un cycle non noté, la fiche montre la vraie valeur.
- **Six textes** : mot pour mot ceux du PO, avertissement avant la parenthèse, identiques aux besoins §6.6.
- **Sécurité** : 750 gestes au hasard rejoués, aucune gonflée ni retirée dans un rappel de stockage.
- **Contre-épreuves** : 12 règles cassées, ligne de la liste comprise, 12 détectées.
- **Suite complète** : 195 suites, 8 011 tests réussis. Types, lint `--no-cache`, expo-doctor (20/20) et export Android + iOS réussis.

**Mineur, vu à la lecture, sans correction demandée** : gonflée redevenue bonne, rappels toujours en panne : le bandeau déjà lu et parti peut être redit une fois au retour dans la fiche, puis dans la liste.

**Hors périmètre** : « +1 cycle » et « -1 » comptent deux fois si l'écriture dure plus d'une seconde, `docs/tickets/BUG-028-second-cycle-ecriture-lente.md`.

**À essayer sur le Galaxy** : la liste plus haut, d'abord la notification reçue appli fermée, avec son texte entier une fois dépliée. Le 052 reste à faire avant de donner l'appli à quelqu'un d'autre.

**Suites (2026-12-26)** : M1 corrigé, la phrase est « Aucune batterie à mettre en stockage. » M2 laissé ainsi. BUG-029 à faire plus tard, priorité basse.
