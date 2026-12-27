# 045 — Plusieurs entraxes pour une carte ou un moteur

- Taille : S — Écran : non — US : CAL-5
- Dépend de : 004, 043, 041-1 à 041-4 fusionnés (mêmes fichiers). **À passer avant 017.**
- Branche : `feature/045-autres-entraxes`
- Statut : **terminé** (2026-12-25), revue + QA verte, captures validées par le porteur le 2026-12-25 — **Non vérifié sur appareil**

## But
Une carte qui accepte deux entraxes (30,5 et 20 mm avec ses supports) n'en retient qu'un dans notre modèle. Sur un châssis qui n'a que l'autre, le contrôle dit **rouge** à tort. Trouvé en revue du 041-1 avec la pile TBS Lucid. Aucun faux « ok » : l'erreur reste du côté prudent. En attendant, la fiche affiche la réserve `autre_entraxe`.

## Règle du PO (2026-12-25) [P]
1. Champ facultatif « autres entraxes » pour FC, ESC, VTX et moteur, comme il existe déjà pour les moteurs d'un châssis. Rempli seulement avec des valeurs publiées.
2. Carte et châssis : « ok » si **un** des entraxes de la carte convient au châssis.
3. FC et ESC : pas d'alerte s'ils ont un entraxe **en commun**, accepté par le châssis. Sinon, orange comme aujourd'hui.
4. Moteur et châssis (contrôle 2) : même principe.
5. Une pièce sans ce champ garde exactement le même avis.

## Exemples à tester
ESC Lucid 6S (30,5 et 20 mm) avec FC Lucid (20 mm) :

| Châssis | Aujourd'hui | Attendu |
|---|---|---|
| 20 et 30,5 mm | orange | ok |
| 20 mm seul | rouge | ok |
| 30,5 mm seul | rouge, à cause du FC | rouge, inchangé |

## Technique (architecte, 2026-12-25)
À faire de préférence avant le 014, et en tout cas avant la première diffusion de l'appli.

1. **Champ** : `autres_entraxes_mm`, liste facultative d'au moins un entraxe, sur `moteur`, `esc`, `fc` et `vtx`. `entraxe_mm` reste le premier annoncé. À ajouter dans `schema.ts` et `modele/piece.ts`.
2. **Validation**
   - Schéma : la forme seulement, comme pour le châssis.
   - `verification.ts` (catalogue seul) : bornes [5 ; 40] dans `CHAMPS` ; `autres_entraxes_mm` demande `entraxe_mm` ; aucun doublon, ni dans la liste ni avec le principal (16 × 19 = 19 × 16).
3. **Correction** : ajouter `['entraxe_mm', 'autres_entraxes_mm']` à `CHAMPS_LIES` et compléter l'ADR 0012. Corriger l'un remplace tout le groupe.
4. **Contrôle 2 (moteur)** : garder le meilleur avis parmi les entraxes du moteur : identique, puis proche, puis différent. Le message « ok » cite l'entraxe qui convient, les autres messages les citent tous.
5. **Contrôle 3 (FC et ESC)**
   - Carte et châssis : ok si un entraxe de la carte convient, avec la tolérance actuelle. Rouge si aucun ne convient et que tout est lisible.
   - FC et ESC : si la liste du châssis est entièrement lisible, comparer seulement les entraxes qu'il accepte ; sinon, tous les entraxes lisibles. Pas d'alerte si une paire FC/ESC est proche (`sontProches`), sinon orange. Le message cite les entraxes comparés.
   - VTX : remarque seulement si aucun de ses entraxes ne convient.
6. **Valeur illisible dans la liste** : elle n'empêche pas un « ok » donné par une autre valeur, mais interdit de conclure rouge ou orange. Résultat « non vérifié », donnée `entraxe_mm`. Pour le VTX : ni remarque ni donnée manquante, comme aujourd'hui.
7. **Base et sauvegarde** : ni migration ni nouvelle version. Les anciens fichiers restent acceptés, `reference-v1.json` ne change pas. Une appli **plus ancienne** qui importe un fichier avec ce champ garde la pièce (nom, poids, prix), mais vide ses caractéristiques et le signale. Sans effet aujourd'hui, aucune appli n'étant diffusée.
8. **Formulaire du 014** : composant « liste d'entraxes », déjà nécessaire pour le châssis : une ligne, un seul « Rétablir ». La première valeur va dans `entraxe_mm`, les suivantes dans le second champ. Si le 014 passe avant, ces quatre catégories n'affichent qu'une valeur et le 045 active la liste. Le formulaire transmet toujours le groupe entier : envoyer `entraxe_mm` seul créerait une fausse correction et effacerait les autres entraxes.
9. **Réserve `autre_entraxe`** : retirée quand le champ est rempli ; `verification.ts` refuse les deux ensemble. Gardée si l'autre fixation n'a pas de valeur publiée ou ne se décrit pas par un entraxe. Avant les lots du 041, 11 pièces la portent : 1 FC et 7 VTX à compléter après relecture de la source, 3 moteurs RCinPower 1003 la gardent (« 2 trous M2 à 9 mm »). Pièces du 041-1 : listées dans sa fiche. Mettre à jour `docs/catalogue.md`.

**Tests en plus des exemples du PO**
- FC 20 + 25,5 et ESC 30,5 + 25,5 sur un châssis 20 + 30,5 : orange, l'entraxe commun n'est pas accepté. Même paire, châssis sans donnée : « non vérifié », sans orange.
- Valeur illisible dans la liste d'une carte, avec et sans autre valeur qui convient.
- Moteur dont seul le second entraxe convient : ok.
- Correction de `entraxe_mm` seul sur une pièce qui a les deux champs.
- Aller-retour de sauvegarde avec le champ.
- Tests actuels des contrôles 2 et 3 inchangés (règle 5).

**Pour le PO** : mettre à jour le tableau CAL-5 et la liste des caractéristiques de `docs/besoins.md`.

## 12S pour ESC et FC (hors de ce ticket)
Très petit coût, à faire juste avant le 041-15. Seul blocage : les bornes `s_min` et `s_max` [1 ; 8] de `verification.ts`. Prévoir [1 ; 12] pour ESC et FC, [1 ; 8] ailleurs, quelques tests et la relecture de la FC H743 Pro (« 4-8S LiPo /12S », fiche 006). Rien à changer dans le schéma, la base, la sauvegarde ni le contrôle 5.

**Constat (2026-12-27, avant le 041-15)** : les bornes [1 ; 12] pour ESC et FC, et leurs tests (12 accepté, 13 refusé, moteur, VTX et caméra toujours à 8), sont déjà livrés par le 041-14a. Rien à reprendre dans `verification.ts`.
- **H743 Pro** : `s_max` reste absent. « 4-8S LiPo /12S » ne dit pas si le 12S vaut pour cette version ; `s_max_ambigu` gardé, contrôle 5 « non vérifié ». Texte de la fiche 006, page non relue ce jour.
- Test ajouté dans `tests/domaine/compatibilite-catalogue.test.ts` : avec cette FC, la tension n'est jamais « ok ».

## Réalisation (2026-12-25)

### Fait
- **Champ** `autres_entraxes_mm` sur moteur, ESC, FC et VTX : `schema.ts`, `modele/piece.ts`. `verification.ts` : bornes, `entraxe_mm` demandé, pas de doublon, jamais avec la réserve `autre_entraxe`.
- **Contrôles 2 et 3** : `compatibilite/mecanique.ts`, règles 4 à 6 de la section « Technique ».
- **Correction** : groupe ajouté à `CHAMPS_LIES`, ADR 0012 complété. Rien d'autre à changer pour la sauvegarde.
- **Fiche pièce du 013** (`src/ui/catalogue/caracteristiques.ts`) : tous les entraxes sur la ligne existante, comme pour le châssis. Aucun nouveau texte. **Changement visible, non vérifié sur appareil.**
- `docs/besoins.md` (tableau CAL-5, données par pièce), `docs/catalogue.md`, `docs/tests.md`.

### Précision sur la règle 5
Châssis **en partie** illisible, où l'entraxe commun aux deux cartes n'est pas parmi ceux qu'on peut lire : « non vérifié », donnée du châssis. Sinon le contrôle dirait « ok » sans savoir si le châssis accepte cet entraxe.

### Données : 22 pièces complétées
| Pièces | Ajouté | Lu où |
|---|---|---|
| ESC TBS Lucid 6S et 8S, HAKRC BLS 55A | 20 | fiche 041-1 |
| FC SEQURE H743 et H743 V2 | 30,5 | fiche 041-1 |
| FC Flycolor Raptor AIO F7 45A HD | 26,5 | team-blacksheep.com |
| VTX GEPRC MATEN 3W PRO V2 et 5W PRO | 25,5 | geprc.com |
| VTX GEPRC MATEN 2.5W PRO et 3W PRO | 30,5 | geprc.com |
| VTX GEPRC RAD Whoop | 26,5 | geprc.com, « 25.5mm-26.5mm dual compatible » |
| VTX iFlight SucceX Mini Force | 25 | shop.iflight.com |
| VTX Walksnail Avatar HD Mini V3 et GT 2W | 20 | team-blacksheep.com |
| VTX Walksnail Avatar HD V2 et HD Mini 1S | 20 | caddxfpv.com |
| VTX Walksnail Moonlight | 25 | caddxfpv.com (25,5 chez Rotorama, dans la tolérance) |
| VTX DJI O4 Air Unit Pro | 25,5 | axisflying.com (sa page iFlight ne le dit pas) |
| VTX Flywoo O4 Wide Air Unit Pro | 25,5 | fiche 041-4 ; confirmé par rotorama.com |
| VTX HGLRC Zeus Nano | 16 et 20 | rotorama.com |
| VTX Matek VTX-mini | 30,5 | mateksys.com, avec sa plaque |
| VTX Happymodel OVX303 | 16 et 20 | happymodel.cn |

Le compte dépasse les 11 pièces prévues : le lot 041-4 avait ajouté 10 VTX avec cette réserve.

**4 pièces gardent la réserve** : les 3 RCinPower 1003 (prévu) et le Flywoo GOKU VTX625 V2. flywoo.net refuse la lecture automatique depuis le 041-4 : aucune demande faite, pièce ajoutée à la liste du 041 à lire dans un navigateur.

**Lecture** : `robots.txt` lu d'abord, à part, puis chaque page une seule fois, 3 s entre deux pages, client `catalogue-reader/1.0 (automated AI assistant)`. Aucun refus. Aucune règle ne vise les robots d'IA sur ces sites ; mateksys.com n'a pas de `robots.txt` (404), celui de happymodel.cn ne bloque que d'autres robots nommés. Poids, courants, remarques et `versionCatalogue` inchangés.

### Tests
- `tests/domaine/autres-entraxes.test.ts` et ajouts dans les tests du catalogue, de la correction, de la sauvegarde et de la fiche.
- Tests existants des contrôles 2 et 3 inchangés. Règle 5 du PO : 30 000 builds tirés au hasard sans le nouveau champ, avis et messages identiques à l'ancien code (essai non gardé).
- Test du 041-1 qui attendait la réserve : il vérifie maintenant les deux entraxes.
- Contre-épreuves : 10 modifications du code, 10 détectées ; code restauré.
- Données comparées à `develop` par script : seuls changent le nouveau champ et la réserve.
- Types et lint 0 erreur, **82 suites, 3 882 tests verts**, `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé ; tout lancé en parallèle, aucun délai dépassé.
- Aucune migration, `VERSION_FORMAT` et `reference-v1.json` inchangés. CI non exécutée.

### Points ouverts
1. **PO** : les Lucid ont aussi des trous en 39,5 x 16 mm (« Gorilla »), sans support. Non saisis : la règle ne cite que 30,5 et 20 mm. La remarque de la pièce le garde.
2. **014** : activer la liste d'entraxes pour ces quatre catégories, et transmettre le groupe entier (point 8).

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucun faux « ok » aux contrôles 2 et 3, les 22 entraxes ajoutés sont publiés. Commit relu : fb50f90. Ni code ni données modifiés. **Changement visible : captures à valider par le porteur avant la fusion.**

### Bloquant, important
Aucun.

### Mineur
- **m1, fiche à 320 de large** : le libellé « Entraxe de fixation » passe sur trois lignes (« Entraxe / de / fixation ») alors qu'il reste de la place à droite. Lisible, rien de coupé.
- **m2, pour le PO** : la réserve retirée disait au pilote de vérifier la page source. Pour les Lucid, le Matek VTX-mini et le Zeus Nano, un des entraxes demande un support ou une plaque ; la fiche et l'« ok » ne le disent plus. Conforme à la règle, l'information reste dans la remarque d'équipe, jamais affichée.

### Contrôles 2 et 3
- **Règle réécrite à part**, sans lire le code du contrôle : même avis sur 20 000 piles et 20 000 couples moteur et châssis, avec 20 % de valeurs illisibles. « ok » seulement avec une preuve parmi les valeurs lues ; une donnée n'est citée que si elle manque vraiment. Gardé : `tests/domaine/autres-entraxes-revue.test.ts`.
- **Exemples** : les trois du PO (ok, ok, rouge à cause du FC) et ceux de l'architecte tombent juste. FC 20 + 25,5 et ESC 30,5 + 25,5 : orange sur un châssis 20 + 30,5, non vérifié sans donnée du châssis.
- **Précision du développeur sur la règle 5 : confirmée.** Même paire, châssis 20 + 30,5 + une valeur illisible : si la valeur cachée est 25,5, c'est ok ; si c'est 16, c'est orange. « Non vérifié », donnée du châssis, est le seul avis sûr.
- **Sans le nouveau champ** : 60 000 builds, avis, messages et données manquantes identiques à l'ancien code (essai non gardé).
- **Contre-épreuves** : 8 modifications du contrôle, 8 détectées par le nouveau test. Code restauré.

### Correction et sauvegarde
Corriger `entraxe_mm` seul retire les autres entraxes du catalogue, comme prévu au point 3 : le formulaire du 014 doit envoyer le groupe entier. Aller-retour identique pour une pièce ajoutée et une correction. `reference-v1.json`, migrations et `VERSION_FORMAT` inchangés.

### Données
- **17 pages relues, une fois chacune**, après `robots.txt` lu à part : les 17 publient le ou les entraxes ajoutés. Aucun refus.
- **5 pièces du 041-1** (Lucid 6S et 8S, BLS 55A, H743 et H743 V2) : conformes aux citations de sa fiche, pages non rouvertes.
- O4 Wide Pro : Rotorama écrit « spacing of 25.5 × 25.5 mm ». Son premier entraxe, 20 mm, vient de flywoo.net, **non relu**.
- 4 pièces gardent la réserve, aucune n'a le champ et la réserve. Par script, par rapport au point de départ de la branche : 22 pièces changent, et seulement par le champ et la réserve.
- Trous 39,5 x 16 mm des Lucid non saisis : accepté.

### Fiche pièce
Vue dans un navigateur (méthode du 013), nuit et terrain, à 412, à 320 et à 320 en police × 2, avec deux et trois valeurs : aucun débordement, aucun entraxe coupé en deux, valeurs sous le libellé en police × 2. Aucun moteur du catalogue n'a le champ : son libellé, plus long, a été essayé avec une pièce fictive, hors dépôt.

### Résultats (Windows)
Types et lint 0 erreur, **83 suites, 3 885 tests verts** dont 3 ajoutés, aucun délai dépassé. `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.

`develop` a avancé depuis (BUG-009, catalogue 2026.12.11) : fusion sans conflit d'après `git merge-tree`, à faire et à retester avant la PR.

### Non vérifié
Appareil (**non vérifié sur appareil**), iPhone, CI.

## Entraxe avec support : réponse du PO (2026-12-25) [P]
Le contrôle dit « ok » sur un entraxe qui demande une pièce en plus : le pilote doit être prévenu.
- Code `entraxe_avec_support`, clé `cat.reserve.entraxe_avec_support` : « Au moins un des entraxes demande un support ou une plaque. Vérifie sur la page source lequel, et si la pièce est fournie. »
- **Condition** : ESC, FC ou VTX, avec `autres_entraxes_mm` présent.
- **Posé sur 4 pièces** : TBS Lucid 6S et 8S (supports), Matek VTX-mini (plaque), HGLRC Zeus Nano (plaque sécable). Pas sur les autres : leurs sources donnent un second entraxe sans parler de support.
- L'avis « ok » du contrôle 3 ne change pas : la réserve suffit, dans la fiche de la pièce.
- Trous 39,5 x 16 mm des Lucid : non saisis.

### Fait (2026-12-25)
- Code, règle, texte, tableaux du §8 des maquettes et de `docs/catalogue.md`, réserve sur les 4 pièces. `versionCatalogue` inchangé (2026.12.12).
- **Remarques des 22 pièces relues** : aucune autre ne parle d'un support ou d'une plaque pour un entraxe. Le Flywoo O4 Wide Pro cite des « coques de 18 et 20 mm », mais pour la largeur de la caméra.
- Tests : code accepté sur ESC, FC et VTX avec le champ, refusé sans, refusé sur un moteur ; les 4 pièces, et elles seules, le portent.
- `develop` fusionné (BUG-010), puis suite complète sous Windows : types et lint 0 erreur, **84 suites, 3 905 tests verts**, `expo-doctor` 20/20, export Android et iOS réussi.
- Captures de la fiche Lucid 6S refaites dans un navigateur, nuit et terrain, à 412 et 320 : réserve entière sous la source, sur trois lignes, aucun débordement. Police × 2 non refaite avec la réserve.
- **Non vérifié sur appareil**, ni sur iPhone.
