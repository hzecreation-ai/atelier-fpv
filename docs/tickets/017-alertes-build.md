# 017 — Alertes de compatibilité dans le build

> **Validé par le porteur le 2026-12-25** : maquette ; la section vit dans l’écran des résultats du 016 (D23).

- Taille : M — Écran : oui — US : CAL-5 (parent P1)
- Dépend de : 016 (l'écran qui l'accueille), 004, 045.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusion acceptée par le porteur — **Résultat de l'essai sur Galaxy S25 non précisé** : critères d'appareil encore ouverts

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
- **Remarque sur un contrôle OK ou en attente, complément sur une alerte** : visibles sans dépliage.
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

Résultat, réponses du PO et 024b compris : 151 suites, 6 541 tests réussis ; types, lint, expo-doctor (20/20) et export Android + iOS verts. Captures web nuit et terrain à 412, 360 et 320, police × 2 à 412 et 320 : aucun débordement.

Contre-épreuve : neuf défauts introduits un par un dans le code, chacun fait échouer au moins un test, puis code rétabli. Non vérifié compté parmi les OK, ligne ou rappel non vérifié en vert, ligne groupée dite « OK », texte inconnu coupé, texte sans découpage prévu, `cal.decharge.insuffisante` repliée, conseil différent replié, conseil identique répété.

### Réponses du PO (2026-12-26)

| Sujet | Décision |
|---|---|
| Huit textes sans découpage prévu | sept acceptés tels que proposés ; `cal.helice.non_comparable_3d` entier, et `cal.helice.non_comparable` à deux phrases : la seconde dit la raison du doute |
| `cal.camera.serree` | texte entier visible. **À montrer au porteur avec les captures** |
| Conseil d'un complément | replié seulement s'il est identique à celui de l'alerte ; sinon le complément reste entier. **À montrer au porteur avec les captures** |
| Pièce introuvable | accepté : ligne propre, comptée dans le rappel gris |
| `cal.resume.voir` | retiré d'`identite.md` |
| ESC 35 A, moteur 35,08 A | rouge gardé, aucun seuil changé ; cas ajouté aux questions au pilote expérimenté (`sources.md`) ; rouge accepté par le porteur, pilote, le 2026-12-28 (067) |

Critères ajoutés par le PO, vérifiés par des tests :
- [x] FC et ESC hors entraxe : deux constats et deux risques visibles, un seul conseil, au dépliage.
- [x] ESC et VTX au-dessus de leur maximum : le conseil du VTX se lit sans appui, sous son constat.
- [x] Le lecteur d'écran lit la même partie visible.

### Points d'attention pour la revue
- `attendDesPieces` : sans manque cité, le contrôle garde sa ligne.
- Les noms de pièces sont mis de côté avant de compter les phrases.
- Une alerte rouge repliée se rouvre à chaque ouverture de l'écran.

## Revue + QA (2026-12-26)

**Verdict : rouge**, pour un seul défaut, important. Tout le reste est vert. Relu : 0b655d5, le 017 seul.

| Contrôle | Résultat |
|---|---|
| Tests | 152 suites, 6 547 tests verts, dont 6 ajoutés par la QA (`tests/ui/alertes-revue.test.tsx`) ; 2 d'entre eux sont en `.failing` : ils décrivent le défaut |
| Types, lint, export Android + iOS | verts |

### À corriger
**Important : la remarque d'un contrôle en attente n'est écrite nulle part.** Un contrôle rangé dans « n contrôles non vérifiés » ne montre que ses pièces à choisir ; ses `complements` sont ignorés (`BlocCompatibilite.tsx`, ligne `en_attente`), même au dépliage et au lecteur d'écran. Deux textes du moteur se perdent, tant que la pièce manque :
- `cal.entraxe_pile.vtx_different` (« Les trous du VTX ne correspondent pas… ») : Source One V6, FC F405 V4, VTX BLITZ Whoop 1.6W, sans ESC. Avec ce FC, 942 des 11 938 couples châssis et VTX du catalogue.
- `cal.elements.lihv` (LiHV au-dessus de ce que la pièce accepte) : R-Line V6 6S et Avatar GT 2W, sans ESC ni FC. 430 des 16 748 couples batterie et VTX.

Proposition : montrer ces remarques sous la ligne grise, sans appui, comme sous les OK. La maquette ne prévoit pas ce cas : place à confirmer par le PO. Ne pas se fier à « complément présent » : `cal.camera.non_verifie` est aussi un complément quand châssis et caméra manquent, et n'apprend rien de plus que les pièces à choisir. Une fois corrigé, retirer `.failing` du test.

**Mineur, au choix du PO** : à 320 de large et police × 2, un mot long se coupe (« corresponde / nt », planche des sept rouges). Rien n'est perdu ni superposé.

### Vérifié
- 200 builds de vraies pièces tirées au hasard (absentes, introuvables, deux batteries) comparés au moteur : chaque contrôle une seule fois, sous son niveau ; un seul texte vert, le compte exact des OK ; un seul libellé lu avec « OK » ; tout replié, chaque phrase de risque reste écrite et lue ; `cal.decharge.insuffisante` entière. 30 des 32 couples contrôle et niveau rencontrés.
- 12 autres builds dans la vraie appli : même rappel, au compte recalculé, dans les résultats et le résumé. Build sans pièce : aucun rappel.
- Découpage de chaque clé relu : le risque est toujours dans la partie visible.
- Orange qui devient rouge sous l'écran : la ligne s'ouvre ; les autres gardent leur état.
- Aucune action bloquée par une alerte (tests du développeur relus).
- Planches 320, 320 × 2, 412 × 2 (nuit) et sept rouges (nuit) : ni débordement ni superposition ; 320 et 320 × 2 vues aussi en terrain.

**Contre-épreuves** : 7, chacune suivie d'un échec, code rétabli. Pièce introuvable mise en attente, rappel qui compte les contrôles en attente, clé sans niveau, décharge coupée, risque du VTX replié, lecture sans le texte, rappel absent du résumé ; la clé sans niveau a d'abord échappé à mon test, corrigé puis rejoué.

**Non vérifié** : essai sur le Galaxy S25 Ultra, TalkBack, niveaux de gris.

## Correction après la QA (2026-12-26)

**Non vérifié sur appareil.**

Une remarque d'un contrôle en attente s'affiche sous la ligne grise, avec la forme des remarques sous les OK (`reunirRemarques`, `BlocCompatibilite.tsx`). `parlePieceChoisie` écarte, pour ces seuls contrôles, un complément sans aucune valeur. Ni les comptes ni le rappel ne changent.

Critères du PO :
- [x] Source One V6, FC F405 V4, VTX BLITZ Whoop 1.6W, sans ESC : remarque et texte entier du VTX sous la ligne grise, sans appui.
- [x] R-Line V6 6S et Avatar GT 2W, sans ESC ni FC : remarque et texte LiHV entier, au même endroit.
- [x] Mêmes comptes et même rappel que sans la remarque.
- [x] Ligne grise dépliée ou repliée : la remarque est visible une fois, et une seule.
- [x] ESC ajouté : la remarque suit son contrôle, sans disparaître ni se répéter.
- [x] Ni châssis ni caméra : aucune remarque sous la ligne grise.
- [x] Caméra sans taille connue, sans châssis : ligne propre, ses deux textes visibles.
- [x] Garde-fou : chaque build des tests de textes, avec toutes les combinaisons de pièces retirées ; seul `cal.camera.non_verifie` est tu. Les deux tests `.failing` sont redevenus normaux.
- [x] Lecteur d'écran : titre puis texte.
- [x] Captures nuit et terrain. **À montrer au porteur** : cas absent de la maquette.

Mot coupé à 320, police × 2 : accepté par le PO, à regarder sur le Galaxy.

Résultat : 152 suites, 6 554 tests réussis ; types, lint et export Android + iOS verts. Contre-épreuve : remarque tue, complément sans valeur montré, critère trop strict ; chacun fait échouer au moins un test, puis code rétabli.

## Relecture de la correction (2026-12-26)

**Verdict : vert.** Relu : `aa5c412...fdb9e0d`. Les dix critères du PO sont tenus. Aucun code modifié par la QA.

| Contrôle | Résultat |
|---|---|
| Tests | 152 suites, 6 555 tests verts, dont 1 ajouté |
| Types, lint, export Android + iOS | verts |

- **Rien d'autre n'est tu** : 400 builds de vraies pièces au hasard, dont 200 à moitié vides, comparés au moteur à l'écran ; puis 60 000 builds sur la seule préparation, les 512 combinaisons de rôles comprises. Seul `cal.camera.non_verifie` est caché.
- **Lecteur d'écran** : chaque remarque lue une fois, titre puis texte, ligne grise repliée ou dépliée.
- **Comptes et rappel** inchangés.
- **Règle de la valeur à insérer** : seulement pour les contrôles en attente ; `cal.esc.source_fiche`, sans valeur, reste montré sous les OK.
- **Contre-épreuves** : remarque retirée, remarque doublée, règle étendue aux OK ; trois échecs attendus, code rétabli.
- **Tirage corrigé** : celui de la première passe se répétait et ne donnait que peu de formes de builds. Rejoué avec un meilleur tirage (173 formes sur 200 builds), sans nouveau défaut.
- **Planches** : toutes regardées, nuit et terrain. Seul le mot coupé à 320 en police × 2, déjà accepté.

**Non vérifié** : essai sur le Galaxy S25 Ultra, TalkBack, niveaux de gris.
