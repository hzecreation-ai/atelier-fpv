# 017 — Alertes de compatibilité dans le build

> **Validé par le porteur le 2026-12-25** : maquette ; la section vit dans l’écran des résultats du 016 (D23).

- Taille : M — Écran : oui — US : CAL-5 (parent P1)
- Dépend de : 016 (l'écran qui l'accueille), 004, 045.
- Statut : en revue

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
- [x] Les 8 contrôles sont toujours retrouvés : lignes d'alerte + contrôles en attente + contrôles OK.
- [x] Pour chaque texte découpé, partie visible + partie repliée = texte exact de `fr.json`.
- [x] Aucun texte du moteur sans découpage connu : un nouveau texte sans règle fait échouer le test.
- [x] Vapor-D5 avec ESC 35 A et moteur à 35,08 A : « Bloquant probable », ouverte, le risque de surchauffe visible ; rappel « 1 bloquant probable ».
- [x] Build sans hélice ni batterie : une ligne grise « 5 contrôles non vérifiés », jamais « OK » pour eux, et aucun rappel.
- [x] ESC sans courant publié, build complet et sans alerte : ligne « Non vérifié » propre, et rappel gris « 1 non vérifié ».
- [x] Châssis « 5 pouces » sans maximum, hélices de 5,1 pouces, reste OK : le moteur ne cite aucun manque ; ligne « Non vérifié » propre, jamais dans la ligne groupée, et rappel gris « 1 non vérifié ».
- [x] Pièce absente **et** donnée absente pour le même contrôle : ligne propre, pas la ligne groupée.
- [x] Remarque LiHV sur un contrôle OK : lisible sans appui, le compte des OK ne change pas. Deux remarques identiques : une seule, avec les deux sujets.
- [x] Complément sur une alerte : lisible sans appui.
- [x] Sept alertes rouges : toutes affichées et ouvertes ; le build se modifie, se renomme, se duplique et s'enregistre.
- [x] Deux entraxes sur une carte (045) : tous cités.
- [x] `cal.alertes.pas_bloquant` : présent avec une alerte rouge ou orange, absent sinon.
- [x] Un appui sur le rappel mène à « Compatibilité » ; le lecteur d'écran y reprend.
- [x] Lecture d'une ligne : niveau, sujet, texte visible, « déplié » ou « replié ».
- [x] Changer une pièce met les alertes et le rappel à jour aussitôt.
- [x] Pièces du pilote illisibles : ni alerte ni « OK », l'erreur du 016 seule.
- [x] Aucun texte en dur ; lignes d'au moins 56 de haut ; `npm run verifier` et l'export Android + iOS passent.

### Vérifiés sur le Galaxy S25 Ultra, avant la PR
- [ ] Provoquer un rouge, un orange et un non vérifié, puis les corriger en changeant de pièce.
- [ ] Capture en niveaux de gris : chaque niveau reste reconnaissable.
- [ ] Police au maximum, noms longs : rien de coupé ni superposé.
- [ ] TalkBack : une alerte et le rappel.
- [ ] Captures nuit et terrain jointes pour le porteur.

## Hors périmètre
Nouvelles règles ou nouveaux seuils (004, 045), contrôle du système vidéo (après le MVP), masquer une alerte, proposer une pièce de remplacement, alertes dans la liste des builds ou sur une fiche quad.

## Réalisation (2026-12-26)

**Non vérifié sur appareil.** Essai sur le Galaxy S25 Ultra à faire avant la PR.

### Ce qui est fait
- Section « Compatibilité » sous « D'où viennent ces chiffres ? » : une ligne par alerte ou contrôle non vérifié, une ligne grise pour ceux qui attendent une pièce, une ligne pour les OK et leurs remarques.
- Rappel du plus grave sous le nom du build ; un appui mène à la section. Le même au-dessus du résumé, sans appui (maquette).
- Découpage des textes par nombre de phrases visibles (`PHRASES_VISIBLES`), sans couper `fr.json` en deux clés. Une clé absente du tableau reste entière et visible, et fait échouer un test.
- Aucune règle ni aucun seuil modifié. Aucune bibliothèque ajoutée. Sans le menu « … », comme au 016.

### Fichiers
- `src/ui/builds/compatibilite.ts` (préparation), `src/ui/builds/BlocCompatibilite.tsx` (section et rappel).
- `app/build/[id]/resultats.tsx`, `src/ui/builds/ResumeBuild.tsx`, `src/i18n/fr.json`.
- Partagé touché : `src/ui/composants/Texte.tsx` accepte une `ref`, pour y placer le lecteur d'écran.
- Tests : `src/ui/builds/compatibilite.test.ts`, `tests/ui/alertes.test.tsx`, `tests/i18n/textes-compatibilite.test.ts`, `tests/i18n/textes-resultats.test.ts`.

### Comment tester
`npm run verifier`, puis dans l'appli : châssis Vapor-D5, moteurs XING2 2207 1855KV, ESC BLS 35A Mini V2, caméra Mini Toothless 3 (rouge, deux orange, un non vérifié) ; changer l'ESC et revenir aux résultats.

Résultat : 148 suites, 6 381 tests réussis ; types, lint, expo-doctor (20/20) et export Android + iOS verts. Captures web nuit et terrain à 412, 360 et 320, police × 2 à 412 et 320 : aucun débordement. Pas de contre-épreuve faite.

### Questions au PO
1. **Textes sans découpage prévu** : huit clés, proposition dans `maquettes-016-018.md` §4. Deux gardent deux phrases au lieu d'une (`non_verifie_plus_petite`, `non_verifie_taille_moteur`) : la seconde porte le risque.
2. **`cal.camera.serree`** : « Elle peut ne pas entrer » est au dépliage, selon le tableau validé. Proposition : le laisser visible, comme les autres risques.
3. **Complément d'une alerte** : affiché entier, selon la règle. S'il vient du même texte que l'alerte, son conseil se lit deux fois une fois dépliée. Proposition : replier aussi le conseil du complément.
4. **Pièce introuvable** : elle a été choisie, donc le contrôle garde sa ligne et compte dans le rappel gris. Proposition : garder.
5. **`cal.resume.voir`** (« Voir », `identite.md`) : absent de la maquette, pas ajouté. Proposition : le retirer.

### Points d'attention pour la revue
- `attendDesPieces` : sans manque cité, le contrôle garde sa ligne.
- Les noms de pièces sont mis de côté avant de compter les phrases.
- Une alerte rouge repliée se rouvre à chaque ouverture de l'écran.
