# 066 — Garder le courant annoncé d'un ESC, et alerter s'il ne suffit pas

- Taille : S (peu de code, 15 pièces à compléter) — Écran : oui (deux textes d'alerte) — US : CAL-5, CAT-1
- Dépend de : première partie du [BUG-011](BUG-011-courant-esc-existants.md), **à fusionner avec elle** : seule, elle ferait perdre des alertes justifiées. Même forme que le [065](065-taux-maximum-batteries.md).
- Branche : `feature/066-courant-esc-annonce`
- Statut : **prêt** (2026-12-27), textes validés. À développer après la deuxième partie du BUG-011, à fusionner avec lui. **Avant la publication publique.**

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
- **Pointe écrite à part** : ignorée. La BLITZ Whoop F7 garde 55 A, pas 65. Si la page ne donne qu'une pointe, la prendre : le courant continu ne la dépasse pas.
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

**Déjà sans courant, chiffre cité (6)**

| Pièce | `courant_annonce_a` |
|---|---|
| `fc-newbeedrone-beebrain-hd-g4` (15 et 20 A : le plus haut) | 20 |
| `esc-hglrc-65a-6s-8bit-4-en-1` (pointe 80 A ignorée) | 65 |
| `esc-hglrc-60a-mini-6s-8bit-v1-4-en-1` | 60 |
| `esc-rush-blade-60a-extreme-4-en-1` (pointe 80 A ignorée) | 60 |
| `esc-rush-blade-50a-sport-f4-4-en-1` | 50 |
| `esc-hakrc-bls-55a-4-en-1` (55 A, 50 A dans un titre : le plus haut) | 55 |

**Sans chiffre dans le dépôt (5)** : `fc-happymodel-x12-elrs`, `fc-newbeedrone-hummingbird-racespec-v2`, `fc-newbeedrone-beebrain-blv5`, `fc-betafpv-f4-aio-1s-frsky-futaba`, `fc-fractal-engineering-sp8-1s-rev-03`. Rien à saisir : le chiffre sera relevé à leur relecture (BUG-011).

**Suite du BUG-011 et 041-5** : tout courant retiré ou non prouvé va dans `courant_annonce_a`, dans le même commit.

**`versionCatalogue`** : un seul changement pour le BUG-011 et ce ticket, à la fusion, dans les neuf fichiers. `2026.12.27` est déjà pris par le 065 : mettre `2026.12.28`, ou la date de fusion si elle est plus tardive.

## Fichiers
- **Code** : `src/catalogue/schema.ts` et `verification.ts`, `src/domaine/modele/piece.ts` (ESC et FC), `src/domaine/compatibilite/electrique.ts`, `src/pieces/correction.ts`, `src/ui/builds/compatibilite.ts` (`PHRASES_VISIBLES` : 3 pour le rouge, `ENTIER` pour l'orange), `src/i18n/fr.json`, `donnees/esc.json` et `fc.json`, version dans les sept autres.
- **Docs** : `catalogue.md` (champ, règles « ESC » et « Carte tout-en-un », « Ce que le test refuse »), `besoins.md` (CAL-5, contrôle 4), `sources.md` (ligne [P]), `design/maquettes-016-018.md` §4 (découpage, données absentes), ADR 0012, BUG-011 (point 1 de « À trancher » réglé, consigne pour la suite).
- **Tests à compléter** : `verification.test.ts`, `saisie.test.ts` (champs non saisis), `textes-compatibilite.test.ts` (un exemple par texte). Nouveau : `tests/domaine/courant-esc-066.test.ts`, sur le modèle de `taux-maximum-065.test.ts`.

## Critères
- [ ] Moteur à 40 A, sans `courant_continu_a` : annoncé 39,9 rouge ; 40 et 47,9 orange ; 48 et 120 « non vérifié », réponse identique à celle sans chiffre. `courant_continu_a` toujours demandé.
- [ ] Mêmes résultats avec un ESC seul et avec une carte à ESC intégré. ESC posé à part sans aucun chiffre, sur une carte qui en a un : « non vérifié ».
- [ ] TAKER F722 AIO 35A et iFlight XING2 2207 1855KV, en 6S avec la Gemfan Hurricane 51433-3 : rouge, 35 A et 35,08 A affichés, nouveau texte.
- [ ] `courant_continu_a` présent avec `courant_annonce_a`, plus haut ou plus bas : résultat identique à `courant_continu_a` seul.
- [ ] Deux batteries : alerte gardée avec `cal.batteries.alerte` ; sinon « non vérifié ». Courant du moteur absent, ou chiffre illisible : comme sans chiffre.
- [ ] **Preuve sur tout le catalogue** : les 15 pièces × tous les moteurs × des hélices qui tournent × chaque S de la pièce. Règle du tableau réécrite dans le test, sans appeler `controlerEsc`. Second témoin : le même chiffre mis dans `courant_continu_a`. Rouge et orange identiques, tout le reste « non vérifié », **0 ok, 0 écart**. Chaque niveau est vraiment rencontré.
- [ ] Ce test dure **moins de 20 s** avec `--maxWorkers=1`. Une seule batterie par S suffit : le contrôle ne lit que son S et leur nombre.
- [ ] **Avant et après**, par script, avec le comptage du BUG-011 : les 9 cartes retrouvent leurs 36 038 oranges et 46 498 rouges, 617 332 « non vérifié », 0 ok. Si le catalogue a changé depuis, refaire aussi le compte d'avant le BUG-011. Seuls changements : « non vérifié » vers orange ou rouge, sur les 15 pièces. Nombres écrits ici, avec ceux des 6 autres.
- [ ] Catalogue : `courant_annonce_a` sans réserve, avec `courant_continu_a`, sur une FC sans ESC, 2,9 et 121 : refusés.
- [ ] Le chiffre est le plus haut de la remarque, hors pointes nommées dans le test ; l'adresse de la page n'en donne pas de plus haut. Les 5 pièces sans chiffre sont listées.
- [ ] Le pilote corrige `courant_continu_a` : correction acceptée ; vidée, l'alerte revient. `courant_annonce_a` jamais écrit dans la correction.
- [ ] Sauvegardes v1 et v2 importées sans nouveau manque ; aller-retour identique avec une correction et un quad dont la carte a `courant_annonce_a`.
- [ ] Fiche de la pièce inchangée, sans le chiffre annoncé.
- [ ] Captures nuit et terrain, 412 et 320 police × 2 : alerte rouge et alerte orange. Essai sur l'appareil, sinon « Non vérifié sur appareil ».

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

À faire relire par le pilote expérimenté avant la publication, avec les autres valeurs [P].
