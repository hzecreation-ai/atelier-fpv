# 017 — Alertes de compatibilité dans le build

> **En attente du porteur** : maquette. Le choix R1 du 016 (écran à part ou onglets) décide où se place cette section.

- Taille : M — Écran : oui — US : CAL-5 (parent P1)
- Dépend de : 016 (l'écran qui l'accueille), 004, 045.
- Statut : à faire

## But
Voir ce qui ne va pas ensemble et comprendre le risque, sans être bloqué ni rassuré à tort.

Références : `docs/design/maquettes-016-018.md` §2, §4, §6 et §8 ; planche, partie « Alertes » ; `docs/besoins.md` CAL-5 ; `identite.md` §8 (découpage des textes) ; fiche 004.

## Dans ce ticket
1. Section « Compatibilité » de l'écran des résultats : alertes, contrôles non vérifiés, contrôles OK, remarques.
2. Rappel du niveau le plus grave, en haut des résultats et au-dessus du résumé du 015.

## Règles
- **Aucune règle de compatibilité dans l'écran** : niveaux, ordre et textes viennent du moteur.
- **Une alerte n'empêche rien** : aucun bouton désactivé, aucune confirmation demandée à cause d'elle.
- **Non vérifié n'est jamais OK** : ni vert, ni coche, ni compté parmi les OK, même quand le contrôle attend seulement une pièce.
- **Contrôles en attente** : réunis sur une ligne grise s'il leur manque quelque chose et que ce ne sont que des pièces non choisies. Tout autre contrôle non vérifié garde sa propre ligne, même si le moteur ne cite aucun manque (`cal.helice.non_verifie_conseillee`).
- **Risque toujours visible** : seul le conseil est au dépliage. `cal.decharge.insuffisante` n'est jamais replié. `cal.helice.non_verifie_conseillee` garde « vérifie qu'elles ne touchent rien » visible.
- **Remarque sur un contrôle OK, complément sur une alerte** : visibles sans dépliage.
- **Rappel** : rouge, sinon orange, sinon gris. Le gris compte tout contrôle non vérifié qui n'est pas dans la ligne « en attente de pièces ». Jamais de rappel vert.
- **Tout vérifié et OK** : « 8 contrôles OK », sans félicitation.
- **Couleur jamais seule** : icône et mot à chaque niveau.

## Textes
Ceux du §6 de la maquette, d'`identite.md` §8 et de la fiche 004 (`cal.sujet.*`), mot pour mot. Le découpage ne réécrit rien : les deux parties mises bout à bout redonnent le texte de `fr.json`.

## Critères d'acceptation

### Vérifiés par des tests
- [ ] Les 8 contrôles sont toujours retrouvés : lignes d'alerte + contrôles en attente + contrôles OK.
- [ ] Pour chaque texte découpé, partie visible + partie repliée = texte exact de `fr.json`.
- [ ] Aucun texte du moteur sans découpage connu : un nouveau texte sans règle fait échouer le test.
- [ ] Vapor-D5 avec ESC 35 A et moteur à 35,08 A : « Bloquant probable », ouverte, le risque de surchauffe visible ; rappel « 1 bloquant probable ».
- [ ] Build sans hélice ni batterie : une ligne grise « 5 contrôles non vérifiés », jamais « OK » pour eux, et aucun rappel.
- [ ] ESC sans courant publié, build complet et sans alerte : ligne « Non vérifié » propre, et rappel gris « 1 non vérifié ».
- [ ] Châssis « 5 pouces » sans maximum, hélices de 5,1 pouces, reste OK : le moteur ne cite aucun manque ; ligne « Non vérifié » propre, jamais dans la ligne groupée, et rappel gris « 1 non vérifié ».
- [ ] Pièce absente **et** donnée absente pour le même contrôle : ligne propre, pas la ligne groupée.
- [ ] Remarque LiHV sur un contrôle OK : lisible sans appui, le compte des OK ne change pas. Deux remarques identiques : une seule, avec les deux sujets.
- [ ] Complément sur une alerte : lisible sans appui.
- [ ] Sept alertes rouges : toutes affichées et ouvertes ; le build se modifie, se renomme, se duplique et s'enregistre.
- [ ] Deux entraxes sur une carte (045) : tous cités.
- [ ] `cal.alertes.pas_bloquant` : présent avec une alerte rouge ou orange, absent sinon.
- [ ] Un appui sur le rappel mène à « Compatibilité » ; le lecteur d'écran y reprend.
- [ ] Lecture d'une ligne : niveau, sujet, texte visible, « déplié » ou « replié ».
- [ ] Changer une pièce met les alertes et le rappel à jour aussitôt.
- [ ] Pièces du pilote illisibles : ni alerte ni « OK », l'erreur du 016 seule.
- [ ] Aucun texte en dur ; lignes d'au moins 56 de haut ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Provoquer un rouge, un orange et un non vérifié, puis les corriger en changeant de pièce.
- [ ] Capture en niveaux de gris : chaque niveau reste reconnaissable.
- [ ] Police au maximum, noms longs : rien de coupé ni superposé.
- [ ] TalkBack : une alerte et le rappel.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Hors périmètre
Nouvelles règles ou nouveaux seuils (004, 045), contrôle du système vidéo (après le MVP), masquer une alerte, proposer une pièce de remplacement, alertes dans la liste des builds ou sur une fiche quad.
