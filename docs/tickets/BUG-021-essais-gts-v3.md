# BUG-021 — GTS V3 : essais peut-être calculés, et « ok » qui en dépendent

- Trouvé le 2026-12-26 pendant la revue + QA du 050 (point I1).
- Gravité : moyenne : un « ok » de l'ESC reposait sur un chiffre douteux. N'empêche jamais d'enregistrer.
- Branche : `fix/BUG-021-essais-gts-v3`
- Statut : **en revue** (2026-12-26) ; de nouveaux « ok » à montrer au PO **avant la fusion**. **Non vérifié sur appareil.**

## Constat
Sept moteurs RCinPower GTS V3 ont des essais proportionnels d'un KV à l'autre, à l'arrondi près. Ce n'est pas une preuve, mais trois indices vont ensemble : tous les points communs sont constants, des témoins de même format ne le sont pas, et ce fabricant a déjà publié des valeurs calculées (Wasp, Supernova, Vanover).

Exemple : 1003 18000KV, hélice de 1,57 x 3,5 x 3, carte de 12 A. L'essai donne 8,7 A, donc « ok ». Le fabricant annonce 14,6 A pendant 3 s, donc rouge.

## Décision du PO (2026-12-26) [P]
Retirer les essais en attendant les fiches complètes. Les moteurs restent au catalogue, avec poids, KV, S, entraxe et tailles.

| Moteurs | Essais | Courant maximal | Réserves retirées |
|---|---|---|---|
| 0802 22000, 25000 et 27000KV | retirés | **retiré** : presque égal au plus fort essai, sans doute la même origine | `courant_bref` |
| 1002 14000 et 22000KV | retirés | gardé (9 et 14 A), avec `courant_bref` | `helice_rapprochee` |
| 1003 18000 et 22000KV | retirés | gardé (14,6 et 18,1 A), avec `courant_bref` | `helice_rapprochee` |

1002 19000KV et 1003 10000KV : inchangés, aucun rapport constant relevé.

## Critères
- [x] Plus de tableau pour les sept ; ni courant maximal ni `courant_bref` pour les trois 0802.
- [x] 1003 18000KV et 1002 22000KV, hélice de 1,57 x 3,5 x 3, 1S, carte de 12 A : rouge, avec `cal.esc.source_fiche`.
- [x] Les trois 0802 : ESC et décharge « non vérifié », jamais « ok ».
- [ ] Aucun nouvel « ok » : **non tenu**, voir ci-dessous. À trancher par le PO.
- [x] Temps de vol identiques ; les 222 autres moteurs inchangés.

## Avant / après
Les sept moteurs, 46 hélices de moins de 2 pouces, 100 cartes (ESC et FC avec ESC) en 1S, 2S, 4S et 6S, puis 236 batteries. Un cas ESC est un couple carte et S ; un cas décharge, une batterie.

**Poussée calculable** : 18 moteurs de whoop sur 49, contre 25 avant. Les sept autres affichent « donnée manquante », et le pilote peut saisir sa poussée.

### Nouveaux « ok » : 407 pour l'ESC, 31 pour la décharge
| Moteurs | Hélice | Cas | Cause |
|---|---|---|---|
| 1002 14000KV | Gemfan 1609-4 | ESC 164 (cartes de 20 A et plus), décharge 19 | le pas de cette hélice n'est pas connu |
| 1002 22000KV, 1003 18000 et 22000KV | Gemfan 1609-4 | ESC 81 chacun (cartes de 30 A et plus), décharge 2, 2 et 0 | même cause |
| 1002 14000KV en 2S | quatre HQProp de 1,8 pouce (1,1x3, 1,2x3, 1,3x3 et 1,4x2) | décharge 8 : Auline et GNB 2S HV 450 mAh 80C | 36 A disponibles, 36 A demandés par la fiche |

- **Gemfan 1609-4** : avec des essais, une hélice sans pas ne peut pas être comparée, donc « non vérifié ». Sans essai, la règle du BUG-007 ne demande que les pales : courant annoncé × 1,2 pour la quatrième pale. C'est ce que donne déjà tout moteur sans essai. Aucune carte de 12 A ou moins n'est concernée.
- **Hélices de 1,8 pouce** : l'essai retiré menait à 9,04 A par moteur, contre 9 A sur la fiche. Il manquait 0,2 A au total.

**Proposition au PO** : accepter. Le courant vient de la fiche, au-dessus de tous les essais retirés, avec la règle commune. Sinon, retirer aussi le courant maximal des quatre 1002 et 1003 : plus aucun « ok », mais plus de rouge ni d'orange non plus.

### « Ok » perdus
| Moteurs | Contrôle | Devient | Cas | Hélices ; cartes ou batteries |
|---|---|---|---|---|
| 0802 22000KV | ESC | non vérifié | 3 870 | 45 hélices ; 12 A et plus |
| 0802 25000KV | ESC | non vérifié | 3 870 | 45 hélices ; 12 A et plus |
| 0802 27000KV | ESC | non vérifié | 3 842 | 45 hélices ; 12 A et plus |
| 0802 22000, 25000 et 27000KV | décharge | non vérifié | 1 334, 1 131 et 1 036 | 45 hélices |
| 1002 14000KV | ESC | non vérifié | 68 | 9 hélices à 4 pales ; 12 A |
| 1002 22000KV | ESC | non vérifié | 8 | 8 hélices à 4 pales ; 20 A |
| 1003 18000KV | ESC | non vérifié | 9 | 9 hélices à 4 pales ; 20 A |
| 1002 22000KV | ESC | **rouge** | 12 | 1,57x1x2 (deux modèles) et 1,57x3,5x3 ; 12 A |
| 1003 18000KV | ESC | **rouge** | 8 | 1,57x0,8x3 et 1,57x3,5x3 ; 12 A |
| 1003 22000KV | ESC | orange | 3 | 1,57x0,8x3, 1,57x3,5x3 et 1,77x1,5x3 ; 20 A |
| 1002 14000 et 22000KV | décharge | non vérifié ; orange | 94 et 24 ; 20 et 44 | 4 pales ; hélices des essais |
| 1003 18000 et 22000KV | décharge | non vérifié ; orange | 21 et 9 ; 33 et 29 | 4 pales ; hélices des essais |

Les 0802 perdent aussi leurs alertes : une carte de 5 A passe de rouge ou orange à « non vérifié ». Contrepartie prévue par le PO.

## Réalisation
- `src/catalogue/donnees/moteur.json` : les sept moteurs. `versionCatalogue` et `reference-v1.json` inchangés.
- `tests/domaine/essais-calcules.test.ts` : liste d'attente vidée ; non-retour des essais, courants, réserves et contrôles. Écrits avant la correction, ces tests échouaient.
- `docs/sources.md` : règle [P] ajoutée ; le repère des 45 mm s'appuie sur le 1003 10000KV, dont les essais restent (+ 23 % de courant de 40 à 45 mm).
- Notes dans les fiches 050 et 041-10, et `docs/tests.md`.

Comment tester : `npx jest tests/domaine/essais-calcules`. Dans l'appli : un 1003 18000KV, une Gemfan 1635-3 et une carte de 12 A donnent un ESC rouge.

Résultats : 139 suites, 6 147 tests verts ; types et lint sans erreur. 10 tests ajoutés ; 19 cas générés par tableau disparaissent avec les 19 tableaux retirés. Export et `expo-doctor` non relancés, dépendances inchangées.

## Reste ouvert
Pages 55 et 59 de rcinpower.com, à ouvrir par le porteur s'il le souhaite. Si leurs tableaux complets montrent des rapports qui varient, les essais reviennent. Par défaut, ils restent absents.
