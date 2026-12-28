# 055 — Remarque : hélice petite pour ce moteur

- Taille : S — Écran : oui (une remarque de plus dans un contrôle existant) — US : CAL-5.
- Dépend de : BUG-022, BUG-023 (faits).
- Statut : **revue + QA verte** (2026-12-27), **fusionné dans `develop`** — **Non vérifié sur appareil**. **Priorité basse, après la première version.** Demandé par le PO le 2026-12-26 (BUG-022, revue, remarque 2).

## But
Une hélice trop petite charge moins le moteur : pas de danger électrique, mais souvent une erreur de choix. L'avis « ok » du KV peut la cacher.

## Règle [P]
- Diamètre de l'hélice **< 0,6 × le plus petit** `DIAMETRE_MAX_PAR_TAILLE_PO` des tailles annoncées du moteur : une remarque au contrôle 6 (KV). Le niveau ne change jamais, rien n'est bloqué.
- Diamètre inconnu ou moteur sans taille : aucune remarque.
- Repères : moteur 5 pouces, sous 3,18 pouces ; 75 mm, sous 1,08 pouce (une hélice de 1,2 pouce ne déclenche rien).

## Texte
`cal.kv.helice_petite` : « Ton hélice paraît petite pour ce moteur. Vérifie ton choix : elle poussera sans doute moins, et sa fixation peut être différente. »

## Critères d'acceptation
- [x] XING2 2207 1855KV avec une hélice de 1,57 pouce : remarque affichée, niveau du KV inchangé, enregistrement possible.
- [x] Même moteur avec une hélice de 5 pouces, et moteur 75 mm avec une hélice de 1,2 pouce : pas de remarque.
- [x] Aucune remarque sur un couple moteur et hélice essayé au catalogue ; sinon, revenir vers le PO avec la liste.
- [x] Aucun niveau changé, sur tout le catalogue.
- [x] `docs/besoins.md`, `docs/sources.md` et `docs/tests.md` à jour.

## Où regarder
`controlerKv` dans `src/domaine/compatibilite/electrique.ts`, `DIAMETRE_MAX_PAR_TAILLE_PO` dans `src/domaine/parametres.ts`.

## Réalisation (2026-12-27)
- `src/domaine/parametres.ts` : `PART_HELICE_PETITE` (0,6).
- `src/domaine/compatibilite/electrique.ts` : `controlerKv` ajoute la remarque aux compléments, après la règle « plusieurs batteries » : elle ne dépend ni du KV ni de la batterie. `diametresPrevus` (`courant-prudent.ts`) est exportée pour être réutilisée.
- `src/i18n/fr.json` : `cal.kv.helice_petite`. `src/ui/builds/compatibilite.ts` : texte toujours visible en entier.
- Tests : `tests/domaine/helice-petite.test.ts`, `tests/ui/helice-petite.test.tsx` ; `compatibilite-regles.test.ts` et `textes-compatibilite.test.ts` complétés.
- Docs : `besoins.md` (§7 bis), `sources.md`, `tests.md`.

### Catalogue
- **Essais** : 151 tableaux de poussée, aucune remarque. L'hélice d'essai la plus proche du seuil est à 1,3 fois celui-ci (T-Motor M1002 18000KV, 1,4 pouce).
- **Ancien et nouveau contrôle 6 côte à côte**, tous les moteurs et toutes les hélices, de 1S à 6S : 270 678 cas, aucun niveau ni texte principal changé. La remarque s'ajoute dans 70 044 cas (16 504 « ok », 53 524 « non vérifié », 16 orange), soit 11 674 couples moteur et hélice, 180 moteurs.

### Points d'attention pour la revue
- **Batterie pas encore choisie** : la règle des écrans tait, sous la ligne grise, un complément sans valeur (`maquettes-016-018.md` §4, PO, 2026-12-26). Cette remarque n'a pas de valeur, mais parle de deux pièces choisies : exception ajoutée dans `parlePieceChoisie`, sinon elle disparaissait. **Confirmé** par le chef de projet le 2026-12-27 (voir la revue) ; maquette complétée.
- Hélice sans diamètre mais avec une taille annoncée : aucune remarque, comme le dit la règle.

### Vérifications
- Tests ciblés : 150 suites, 5 188 tests verts. Types et lint sans erreur. Suite complète, `expo-doctor` et construction non lancés.
- Contre-épreuves, annulées ensuite : limite incluse, plus grande taille du moteur, remarque tue sans batterie. Un test au moins échoue à chaque fois.
- **Non vérifié sur appareil** ; pas de captures : police agrandie, petit écran et thème terrain non regardés. Aucun style nouveau, la remarque s'affiche comme les autres.

Comment tester : moteur XING2 2207 1855KV et hélice Gemfan 1636-4. La remarque se lit dans les résultats, avec ou sans batterie. Avec une hélice de 5 pouces, elle disparaît.

## Revue + QA (2026-12-27)

**Verdict : vert.** **Non vérifié sur appareil**, ni avec TalkBack, ni sur captures.

**Décision du chef de projet, 2026-12-27, sur délégation du porteur** : la remarque s'affiche même sans batterie choisie, car elle ne dépend que du moteur et de l'hélice. Notée dans `maquettes-016-018.md` §4.

| Vérifié | Résultat |
|---|---|
| Exception de `parlePieceChoisie` | parmi toutes les clés de `PHRASES_VISIBLES`, sans valeur, seule `cal.kv.helice_petite` passe ; test ajouté |
| Seuil | égalité : rien, pour les 7 tailles ; un centième en dessous : remarque ; conversion depuis les mm et bruit des décimales sans effet |
| Moteur à plusieurs tailles | la plus petite compte, dans n'importe quel ordre |
| Moteur sans taille ou saisi à la main | aucune remarque |
| Hélice saisie à la main | son diamètre suffit : remarque à 3,17 pouces, rien à 3,18 |
| Whoops | aucun moteur annoncé pour 65 ou 75 mm n'est concerné, avec aucune hélice du catalogue |
| Niveau, enregistrement | aucun niveau changé sur le catalogue ; le build devient un quad |
| Plusieurs batteries | remarque présente une seule fois, à l'écran et dans la lecture |
| Texte | identique dans `fr.json`, `besoins.md` et cette fiche ; toujours entier |
| Accessibilité (libellés, dans les tests) | lue avec la ligne du KV, ou « Remarque : KV des moteurs (1 855 KV). » suivi du texte ; aucun appui nécessaire |

**11 674 couples : plausible, pas du bruit.** Nombre retrouvé. Dans aucun de ces couples le moteur et l'hélice n'annoncent une taille commune : ce sont des croisements comme une hélice de whoop sur un moteur 5 pouces. Exemples, tous en test :

| Moteur (tailles) | Seuil | Hélice | Remarque |
|---|---|---|---|
| XING2 2207 1855KV (5 pouces) | 3,18 | 3,5 / 3 | non / oui |
| EMAX E3 1404 3700KV (3,5 pouces) | 2,22 | 2,5 / 2,2 | non / oui, à 0,02 pouce près |
| VCI Spark 1106 4500KV (2,5 pouces) | 1,56 | 1,57 (40 mm) | non, à 0,01 pouce près |
| VCI Spark 1103 11000KV (2 et 2,5 pouces) | 1,26 | 1,22 (31 mm) | oui |
| Happymodel EX1103 11000KV (75 mm et 2 pouces) | 1,08 | 1,22 (31 mm) | non |

**Bloquant** : aucun. **Important** : aucun.

**Mineur**
1. Deux moteurs 1103 proches reçoivent un avis différent avec une hélice de 31 mm, selon les tailles annoncées au catalogue. Conforme à la règle, simple remarque : rien à changer. Seuil [P], à relire par le pilote expérimenté avec les autres. **2026-12-28 (069)** : simple remarque sous 3,2 pouces pour un moteur 5 pouces, acceptée.

**Ajouté pendant la passe** (tests et documents seulement, aucun code modifié) : exception unique, tailles communes, montages réalistes, bruit des décimales, deux batteries, hélice et moteur saisis à la main.

**Contre-épreuves**, restaurées ensuite, chacune fait échouer au moins un test : limite incluse, plus grande taille du moteur, exception retirée, exception élargie à tout `cal.kv.*`, seuil à 0,7, niveau passé à orange, plusieurs batteries ignorées, arrondi du bruit retiré.

**Tests** : 83 suites ciblées, 2 822 tests verts, puis les 2 suites du ticket (37 tests) après le dernier ajout ; types et lint sans erreur.

**Non vérifié** : appareil, TalkBack, captures (petit écran, police agrandie, thème terrain), suite complète, `expo-doctor`, construction, CI.
