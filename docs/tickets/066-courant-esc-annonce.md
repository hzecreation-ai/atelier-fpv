# 066 — Garder le courant annoncé d'un ESC, et alerter s'il ne suffit pas

- Taille : S (peu de code, 22 pièces à compléter) — Écran : oui (deux textes d'alerte) — US : CAL-5, CAT-1
- Dépend de : les deux premières parties du [BUG-011](BUG-011-courant-esc-existants.md), **à fusionner avec elles** : seules, elles feraient perdre des alertes justifiées. Même forme que le [065](065-taux-maximum-batteries.md).
- Branche : `feature/066-courant-esc-annonce`
- Statut : **terminé** (2026-12-27), revue + QA verte, **fusionné dans `develop`** avec les deux parties du BUG-011 — **Non vérifié sur appareil**

## But
Sans courant prouvé continu et par moteur, le contrôle de l'ESC est « non vérifié », même quand le chiffre annoncé ne suffit déjà pas. Exemple : TAKER F722 AIO 35A avec un moteur à 35,08 A. L'alerte rouge doit revenir. Ce chiffre ne sert **qu'à alerter** : jamais de « ok » ni de niveau moins sévère grâce à lui.

## Décision

### Champ
`courant_annonce_a` dans `caracteristiques` d'un ESC ou d'une FC avec ESC intégré, en ampères, facultatif : **le courant annoncé le plus haut, hors pointe, quand le courant continu par moteur n'est pas prouvé.**

| La page | `courant_continu_a` | `courant_annonce_a` | Réserve |
|---|---|---|---|
| prouve un courant continu par moteur, selon `docs/catalogue.md` | oui | non | aucune |
| annonce un chiffre sans le prouver | non | oui | `courant_esc_ambigu` (existante) |
| n'a aucun chiffre relevé dans le dépôt, ou seulement un total écrit comme tel | non | non | `courant_esc_ambigu` |

- **Deux chiffres** (page, titre ou adresse) : le plus haut, comme au 065.
- **Pointe écrite à part** : ignorée. La BLITZ Whoop F7 garde 55 A, pas 65. Si la page ne donne qu'une pointe, la prendre : le courant continu ne la dépasse pas. Un courant « continu » tenu 30 secondes n'est pas une pointe écrite à part : le prendre.
- Ne jamais diviser un total par quatre.

### Pourquoi l'alerte reste juste
Le chiffre est pris au plus favorable : continu, et pour un seul moteur.

| Ce que le chiffre est vraiment | Courant continu par moteur | Alerte |
|---|---|---|
| continu par moteur | égal | exacte |
| total des quatre sorties | plus bas | juste, peut-être trop douce |
| pointe | plus bas | juste, peut-être trop douce |

**Le rouge est donc gardé** : si le chiffre le plus favorable est sous le courant du moteur, le vrai l'est aussi. Le passer en orange ferait croire à un risque plus faible.

### Contrôle de l'ESC (`comparerEsc`)
- **`courant_continu_a` lisible : rien ne change.** `courant_annonce_a` est ignoré, même si la valeur vient du pilote.
- **`courant_continu_a` absent, `courant_annonce_a` lisible** : faire le calcul actuel avec `courant_annonce_a`.
  - **Rouge ou orange** : garder le niveau, avec le texte `cal.esc.rouge_annonce` ou `cal.esc.orange_annonce`. Les remarques sur la source du courant du moteur restent. `courant_continu_a` est dans `manquants`.
  - **Tout autre résultat** (ok, ou refus du « ok ») : le « non vérifié » d'aujourd'hui, `cal.esc.non_verifie`, avec `courant_continu_a` dans `manquants`.

| Courant annoncé, comparé au courant du moteur | Résultat |
|---|---|
| sous 100 % | rouge |
| de 100 % à moins de 120 % | orange |
| 120 % ou plus | non vérifié |

- **Plusieurs batteries** : différent du 065. `selonBatteries` garde déjà les alertes de l'ESC, avec `cal.batteries.alerte` : rien à changer.
- **ESC posé à part** : lui seul compte, comme aujourd'hui. Le chiffre de la carte n'est jamais lu à sa place (`pieceQuiAssure`).
- Le courant prudent (hélice gourmande) ne joue que pour refuser un « ok » : il ne change aucune alerte.

Résultats, comparateur, résumé et validation lisent le niveau rendu : aucun code à y changer.

### Contrôles des données
- `schema.ts` : `courant_annonce_a: nombrePositif.optional()` pour `esc` et `fc`. **Pas de règle avec `courant_continu_a`** : la correction du pilote serait refusée.
- `verification.ts`, catalogue seulement :
  - borne `[3, 120]`, comme `courant_continu_a` ;
  - `courant_annonce_a` demande la réserve `courant_esc_ambigu`. Cette réserve exige déjà un ESC, seul ou intégré, sans `courant_continu_a` : aucune autre règle à écrire.
- La réserve **sans** chiffre reste permise ; un test liste les pièces concernées.

### Fiche, saisie, correction, recherche
- **Fiche** : inchangée, « Courant continu par moteur : Donnée manquante » et la réserve. Le chiffre n'est pas affiché, il serait recopié comme un courant continu ; l'alerte le donne.
- **Saisie** : pas de nouveau champ.
- **Correction** : ajouter `courant_annonce_a` à `NON_CORRIGEABLES` et une ligne datée dans l'ADR 0012. Le courant entré par le pilote l'emporte ; le vider rétablit la règle ci-dessus.
- **Recherche** : rien à faire. Contrairement au 065, aucun nom n'a changé.

### Sauvegarde
**Version de format inchangée (2), aucune migration.** Champ facultatif, jamais écrit dans une correction ni dans une pièce ajoutée. La copie d'une pièce montée sur un quad peut le contenir : `instantane` l'accepte déjà. Les fichiers `reference-v1.json` et `reference-v2.json` ne changent pas.

## Textes (validés le 2026-12-27)
Au 065, le texte existant disait « ta batterie annonce » : une remarque suffisait. Ici, `cal.esc.rouge` et `cal.esc.orange` disent « Le courant continu de l'ESC (55 A) » : ce serait faux. D'où deux textes, sans remarque en plus. La fin reprend les textes actuels.

| Clé | Texte | Toujours visible |
|---|---|---|
| `cal.esc.rouge_annonce` | L'ESC annonce {{esc, number}} A, sans preuve que ce soit en continu et pour un seul moteur. Même si c'était le cas, ce serait moins que le courant maximal du moteur ({{moteur, number}} A). Risque de surchauffe ou de casse de l'ESC. Choisis un ESC plus costaud ou vérifie les chiffres des fabricants. | trois premières phrases |
| `cal.esc.orange_annonce` | L'ESC annonce {{esc, number}} A, sans preuve que ce soit en continu et pour un seul moteur. Même si c'était le cas, il laisserait moins de 20 % de marge au-dessus du courant maximal du moteur ({{moteur, number}} A). L'ESC risque de trop chauffer si tu restes longtemps à plein gaz. Un ESC avec plus de marge serait plus prudent. | texte entier |

`cat.reserve.courant_esc_ambigu` et `cal.esc.non_verifie` : inchangés.

## Données
D'après les remarques du dépôt, **aucune page à relire**. Identifiants, noms, réserves, remarques et `verifie_le` inchangés.

**Cartes du BUG-011 (9)** : le courant retiré.

| Carte | `courant_annonce_a` |
|---|---|
| `fc-geprc-taker-f722-aio-35a-32bit` | 35 |
| `fc-geprc-taker-f722-aio-45a-32bit`, `fc-geprc-gep-f722-aio-45a-v2`, `fc-geprc-taker-g4-aio-45a-8bit` | 45 |
| `fc-iflight-blitz-whoop-f7-aio-55a` (pointe 65 A ignorée) | 55 |
| `fc-axisflying-argus-aio-f745-40a` | 40 |
| `fc-iflight-borg-g4-1s` | 12 |
| `fc-iflight-blitz-f411-1s-whoop` (pointe 6 A ignorée) | 5 |
| `fc-geprc-taker-f405-20a-elrs` | 20 |

**Suite du BUG-011 (7)** : le courant retiré, lu dans la citation de la remarque.

| Pièce | `courant_annonce_a` |
|---|---|
| `esc-speedybee-bls-35a-mini-v2-4-en-1`, `esc-speedybee-blheli-s-35a-mini-4-en-1` (« 35A * 4 », tenus 30 secondes ; 140 A est le total) | 35 |
| `fc-speedybee-f405-aio-40a` | 40 |
| `fc-speedybee-f405-aio-v2-35a` (version standard, pointe 140 A ignorée) | 35 |
| `fc-speedybee-f405-aio-v2-40a` (version CNC, pointe 160 A ignorée) | 40 |
| `fc-flycolor-raptor-aio-f7-45a-hd` | 45 |
| `fc-happymodel-crazyg473-v1-0` (pointe 6 A ignorée) | 5 |

**Déjà sans courant, chiffre cité (6)**

| Pièce | `courant_annonce_a` |
|---|---|
| `fc-newbeedrone-beebrain-hd-g4` (15 et 20 A : le plus haut) | 20 |
| `esc-hglrc-65a-6s-8bit-4-en-1` (pointe 80 A ignorée) | 65 |
| `esc-hglrc-60a-mini-6s-8bit-v1-4-en-1` | 60 |
| `esc-rush-blade-60a-extreme-4-en-1` (pointe 80 A ignorée) | 60 |
| `esc-rush-blade-50a-sport-f4-4-en-1` | 50 |
| `esc-hakrc-bls-55a-4-en-1` (55 A, 50 A dans un titre : le plus haut) | 55 |

**En tout : 22 pièces**, 7 ESC et 15 cartes.

**Sans chiffre dans le dépôt (5)** : `fc-happymodel-x12-elrs`, `fc-newbeedrone-hummingbird-racespec-v2`, `fc-newbeedrone-beebrain-blv5`, `fc-betafpv-f4-aio-1s-frsky-futaba`, `fc-fractal-engineering-sp8-1s-rev-03`. Rien à saisir : le chiffre sera relevé à leur relecture (BUG-011). Fait le 2026-12-27 : il ne reste que les deux dernières, introuvables.

**Suite du BUG-011 et 041-5** : tout courant retiré ou non prouvé va dans `courant_annonce_a`, dans le même commit.

**`versionCatalogue`** : un seul changement pour le BUG-011 et ce ticket, à la fusion, dans les neuf fichiers. `2026.12.27` est déjà pris par le 065 : mettre `2026.12.28`, ou la date de fusion si elle est plus tardive.

## Fichiers
- **Code** : `src/catalogue/schema.ts` et `verification.ts`, `src/domaine/modele/piece.ts` (ESC et FC), `src/domaine/compatibilite/electrique.ts`, `src/pieces/correction.ts`, `src/ui/builds/compatibilite.ts` (`PHRASES_VISIBLES` : 3 pour le rouge, `ENTIER` pour l'orange), `src/i18n/fr.json`, `donnees/esc.json` et `fc.json`, version dans les sept autres.
- **Docs** : `catalogue.md` (champ, règles « ESC » et « Carte tout-en-un », « Ce que le test refuse »), `besoins.md` (CAL-5, contrôle 4), `sources.md` (ligne [P]), `design/maquettes-016-018.md` §4 (découpage, données absentes), ADR 0012, BUG-011 (point 1 de « À trancher » réglé, consigne pour la suite).
- **Tests à compléter** : `verification.test.ts`, `saisie.test.ts` (champs non saisis), `textes-compatibilite.test.ts` (un exemple par texte). Nouveau : `tests/domaine/courant-esc-066.test.ts`, sur le modèle de `taux-maximum-065.test.ts`.

## Critères
- [x] Moteur à 40 A, sans `courant_continu_a` : annoncé 39,9 rouge ; 40 et 47,9 orange ; 48 et 120 « non vérifié », réponse identique à celle sans chiffre. `courant_continu_a` toujours demandé.
- [x] Mêmes résultats avec un ESC seul et avec une carte à ESC intégré. ESC posé à part sans aucun chiffre, sur une carte qui en a un : « non vérifié ».
- [x] TAKER F722 AIO 35A et iFlight XING2 2207 1855KV, en 6S avec la Gemfan Hurricane 51433-3 : rouge, 35 A et 35,08 A affichés, nouveau texte.
- [x] `courant_continu_a` présent avec `courant_annonce_a`, plus haut ou plus bas : résultat identique à `courant_continu_a` seul.
- [x] Deux batteries : alerte gardée avec `cal.batteries.alerte` ; sinon « non vérifié ». Courant du moteur absent, ou chiffre illisible : comme sans chiffre.
- [x] **Preuve sur tout le catalogue** : les 22 pièces × tous les moteurs × des hélices qui tournent × chaque S de la pièce. Règle du tableau réécrite dans le test, sans appeler `controlerEsc`. Second témoin : le même chiffre mis dans `courant_continu_a`. Rouge et orange identiques, tout le reste « non vérifié », **0 ok, 0 écart**. Chaque niveau est vraiment rencontré.
- [x] Ce test dure **moins de 20 s** avec `--maxWorkers=1`. Une seule batterie par S suffit : le contrôle ne lit que son S et leur nombre.
- [x] **Avant et après**, par script, avec le comptage du BUG-011 : les 9 cartes retrouvent leurs 36 038 oranges et 46 498 rouges, 617 332 « non vérifié », 0 ok. Si le catalogue a changé depuis, refaire aussi le compte d'avant le BUG-011. Seuls changements : « non vérifié » vers orange ou rouge, sur les 22 pièces. Nombres écrits ici, avec ceux des 6 autres.
- [x] Catalogue : `courant_annonce_a` sans réserve, avec `courant_continu_a`, sur une FC sans ESC, 2,9 et 121 : refusés.
- [x] Le chiffre est le plus haut de la remarque, hors pointes nommées dans le test ; l'adresse de la page n'en donne pas de plus haut. Les 5 pièces sans chiffre sont listées.
- [x] Le pilote corrige `courant_continu_a` : correction acceptée ; vidée, l'alerte revient. `courant_annonce_a` jamais écrit dans la correction.
- [x] Sauvegardes v1 et v2 importées sans nouveau manque ; aller-retour identique avec une correction et un quad dont la carte a `courant_annonce_a`.
- [x] Fiche de la pièce inchangée, sans le chiffre annoncé.
- [x] Captures nuit et terrain, 412 et 320 police × 2 : alerte rouge et alerte orange : faites en rendu web. **Non vérifié sur appareil.**

## Risques
- **Alerte trop douce** si le chiffre est un total : une carte de « 20 A » n'en donnerait que 5 par moteur, et l'appli dirait « non vérifié » ou orange. Le texte prévient ; diviser soi-même serait inventer une donnée.
- **Le pilote entre lui-même le chiffre de la page** : un « ok » reste possible, comme pour toute correction. La réserve le prévient.
- **Sauvegarde ouverte dans une version d'avant ce ticket** : même limite qu'au 065, sans effet avant la première version diffusée.

## Pas de découpage, pas d'ADR
Même mécanisme que le 065 : un champ facultatif de plus, une ligne dans l'ADR 0012.

## Questions au PO
1. **Rouge gardé avec un chiffre incertain ?** Proposition : oui, il est déjà pris au plus favorable.
2. **Deux nouveaux textes** plutôt que les anciens suivis d'une remarque ? Proposition : oui, les anciens affirmeraient un courant continu non prouvé.
3. **De 120 % et plus, « non vérifié » sans citer le chiffre ?** Proposition : oui, comme au 065 ; le citer pourrait rassurer à tort.

## Réponses (chef de projet, sur délégation du porteur, 2026-12-27) [P]
1. **Rouge gardé** : oui.
2. **Deux nouveaux textes** : oui, tels qu'écrits plus haut (« Même si c'était le cas »).
3. **À 120 % et plus** : « non vérifié », sans citer le chiffre.

À faire relire par le pilote expérimenté avant la publication, avec les autres valeurs [P]. **2026-12-28 (068)** : le porteur, pilote, accepte qu'un chiffre non prouvé continu puisse alerter, sans jamais donner OK. Restent à relire : les niveaux rouge et orange, et le chiffre non prouvé « par moteur ». **2026-12-28 (069)** : niveaux rouge et orange acceptés ; le chiffre qui serait un total des quatre sorties est sans objet pour un pilote, jamais OK.

## Réalisation (2026-12-27)
**Non vérifié sur appareil.**

### Fait
- Champ, contrôles des données, règle, correction, textes et docs comme décidé plus haut. Aucun écran ni aucune version de sauvegarde ne change.
- Données : 22 `courant_annonce_a`. Aucune donnée du ticket ne contredit une citation.
- **30 secondes** : pour les deux ESC SpeedyBee de 35 A, « par moteur » est écrit, « continu » est limité. L'alerte reste vraie : il n'y a pas de preuve des deux à la fois, et un courant tenu 30 secondes est au moins égal au vrai courant continu.
- `versionCatalogue` : 2026.12.27 → 2026.12.28 dans les neuf fichiers.

### Avant et après
Script lancé avec le code et les données de chaque version. Méthode du BUG-011 : moteur, hélice et batterie qui partagent une taille avec la pièce, batterie dans sa plage S. « Avant » est `develop` d'avant le BUG-011 (46242f2), « entre » est la branche avant ce développement (F405 AIO V2 encore avec leur courant).

| Pièces | | ok | non vérifié | orange | rouge |
|---|---|---|---|---|---|
| Les 9 cartes de la première partie | avant | 211 372 | 405 960 | 36 038 | 46 498 |
| | entre | 0 | 699 868 | 0 | 0 |
| | après | 0 | 617 332 | 36 038 | 46 498 |
| Les 7 pièces de la suite | avant | 624 363 | 5 150 492 | 825 029 | 3 689 756 |
| | entre | 45 070 | 10 218 830 | 21 570 | 4 170 |
| | après | 0 | 5 774 855 | 825 029 | 3 689 756 |
| Les 6 déjà sans courant | avant | 0 | 5 634 602 | 0 | 0 |
| | après | 0 | 4 548 752 | 764 936 | 320 914 |
| Les 78 autres | avant et après | 31 301 409 | 39 670 398 | 11 523 887 | 9 026 917 |
| Les 100 ensemble | avant | 32 137 144 | 50 861 452 | 12 384 954 | 12 763 171 |
| | après | 31 301 409 | 50 611 337 | 13 149 890 | 13 084 085 |

- **Les 16 courants retirés** : 4 597 321 alertes avant, les mêmes après, au même niveau. Seul changement : 835 735 « ok » deviennent « non vérifié ».
- **Les 6 autres** : 1 085 850 alertes en plus, justifiées par le chiffre annoncé.
- Jamais « ok » grâce au chiffre, jamais moins sévère, aucun écart à expliquer. Les 78 pièces sans courant annoncé donnent la même réponse, mot pour mot.

Sans filtre de taille, 22 pièces × tous les moteurs × toutes les hélices × chaque batterie dans la plage S : 214 055 212 montages, 20 021 278 oranges, 45 411 600 rouges, **0 ok, 0 écart** avec la règle réécrite et avec le même chiffre mis en continu.

Le script ne calcule qu'une batterie par S, puis multiplie par leur nombre ; une fois sur 37, il compare avec une autre batterie du même S : aucune différence.

### Captures
Rendu web (`docs/tests.md`, « Voir le rendu sans téléphone »), nuit et terrain, 412 et 320 avec les textes × 2 : « Vapor-D5 » des maquettes en rouge, cinewhoop avec la F405 AIO 40A en orange, fiche de l'ESC 35A. Textes entiers, rien ne dépasse en largeur. Images non versionnées. Même limite qu'au 065 : ce n'est pas la police agrandie d'Android.

### Tester
`npx jest courant-esc-066`. Sur l'appareil : build « Vapor-D5 » (châssis Vapor-D5, moteurs XING2 2207 1855KV, hélices MCK 51466, ESC BLS 35A Mini V2, batterie R-Line V6 6S 1300) → « Bloquant probable », 35 A pour 35,08 A. Avec la carte F405 AIO 40A à la place de l'ESC et du FC → « À vérifier ».

### Résultats
Types et lint sans erreur. `--maxWorkers=1`, tout est vert :
- `src`, textes, données, pièces, quads, sauvegarde et outillage : 119 suites, 4 049 tests ;
- domaine : 58 suites, 3 907 tests ;
- tous les écrans : 86 suites, 2 201 tests.

Les trois nouvelles suites durent moins de 3 s chacune une fois le code compilé. Non lancés, laissés à la CI : suites `photos`, `qr` et `rappels`, export mobile, `expo-doctor`.

Contre-épreuves : dix défauts introduits un par un (« ok » rendu, rouge perdu, chiffre annoncé avant le continu, continu non demandé, ancien texte, chiffre corrigeable, pointe à la place du chiffre, chiffre oublié, réserve non exigée, risque replié), au moins un test échoue à chaque fois. Tout est annulé.

### Pour la revue
- L'alerte affiche aussi « courant continu de l'ESC » comme donnée manquante au dépliage : c'est voulu.
- La page des F405 AIO V2 est commune aux deux versions, et son adresse dit « 35-40a » : le test nomme 40 A comme chiffre de l'autre version pour la 35A.
- Les tests passés du SpeedyBee 35A au HAKRC BLS 35A par le BUG-011 restent ainsi : ils testent le texte d'un courant prouvé. L'ESC d'origine du « Vapor-D5 » a ses propres tests.

## Revue + QA (2026-12-27)

**Verdict : vert**, avec la deuxième partie du [BUG-011](BUG-011-courant-esc-existants.md). Aucun défaut bloquant ou important. **Non vérifié sur appareil.**

### Sécurité, règle réécrite pour la revue
Script séparé, sans le témoin du développeur. Le courant du moteur vient du code de `develop` (46242f2). Une batterie par S.

| Contrôle | Montages | Écarts |
|---|---|---|
| 22 pièces × tous les moteurs × toutes les hélices × chaque S de la pièce | 4 600 358 : 980 692 rouges, 425 111 oranges, 3 194 555 « non vérifié », **0 ok** | 0 |
| Les 16 courants retirés, comparés à `develop` | 3 214 708 : 870 944 rouges et 320 750 oranges retrouvés au même niveau, 285 852 « ok » devenus « non vérifié » | 0 |
| Bornes, autour de 100 et 120 % du courant de chaque moteur en 6S | 43 290 | 0 |
| Les 78 pièces sans courant annoncé, réponse complète comparée à `develop` (un montage sur cinq) | 4 323 150 | 0 |
| ESC posé à part, avec ou sans carte à ESC intégré : même réponse (échantillon) | 2 680 995 | 0 |
| Deux batteries : même niveau, avec la remarque (échantillon) | 554 070 | 0 |

Ces nombres comptent un montage par S, ceux de la réalisation un par batterie : ils ne se comparent pas directement.

### Données
- Les 22 chiffres correspondent à leur citation, pointes et totaux exclus ; réserve présente partout ; cinq cartes sans chiffre.
- **F405 AIO V2** : la fiche en image a une seconde ligne, absente de la citation : « Peak Current : Standard: 40A continuous, 160A burst ; CNC: 45A continuous, 180A burst ». Citation complétée, valeurs 35 et 40 inchangées. Voir « À trancher ».

### Textes et écran
- Les deux textes sont identiques à cette fiche. Captures regardées en partie (rouge et orange en 412 nuit, rouge, orange et fiche en 320) : textes entiers, rien ne dépasse.
- **Corrigé** : sous une alerte dépliée, la donnée absente n'était pas annoncée. « Il manque : » (`cal.manquant.titre`, texte existant) la précède maintenant, pour l'ESC, la décharge du 065, le nombre d'éléments, et sous une batterie associée à un quad, où le lecteur d'écran la lit d'un trait. Le « non vérifié » ne change pas. Captures faites avant cette correction, non refaites.

### Tests
- HAKRC BLS 35A à la place du SpeedyBee : même courant et même entraxe, courant continu saisi, donc les exemples prouvent toujours le texte d'un courant prouvé. L'exemple du BUG-008 ne vérifiait que le niveau : il vérifie maintenant que seul le courant du moteur manque.
- Ajouté : `tests/ui/courant-esc-066-revue.test.tsx` (six tests).
- Contre-épreuves, toutes en échec puis annulées : « ok » rendu, 45 A au lieu de 40 A dans `fc.json`, « Il manque : » absent, « Il manque : » sous un « non vérifié », lecture du quad coupée.
- Types et lint sans erreur. Domaine : 58 suites, 3 907 tests. `src`, textes, données, pièces, quads et sauvegarde : 110 suites, 3 629 tests. Tous les écrans : 87 suites, 2 207 tests. **Tout est vert.**
- Non lancés, laissés à la CI : `photos`, `qr`, `rappels`, `outillage`, `expo-doctor`, export mobile.

### À trancher, non bloquant
1. **F405 AIO V2, 35 et 40 A ou 40 et 45 A ?** La ligne « Peak Current » écrit aussi « continuous ». Proposition : garder 35 et 40, car la ligne est titrée comme une pointe ; au pire l'alerte est trop sévère, jamais trop douce.
2. **Argus Eco 60A** : deux poids chez le fabricant, 15,7 et 13,5 g, notés dans la remarque. La règle de `docs/catalogue.md` demande en plus une réserve, ou `retiree` si rien ne tranche. Proposition : garder 15,7 g, le plus prudent, avec `poids_approche`.

## Décisions après la revue (chef de projet, 2026-12-27)
- 35 et 40 A gardés pour les F405 AIO V2 : la ligne à 40 et 45 A est titrée « Peak Current ».
- Argus Eco 60A : 15,7 g, poids de sa propre page et le plus lourd, avec `poids_approche`.
