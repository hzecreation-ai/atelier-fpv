# BUG-022 — Hélice de moins de 2 pouces au pas inconnu : plus sévère avec des essais que sans

- Trouvé le 2026-12-26 pendant le BUG-021. Règle à préciser : BUG-007.
- Gravité : mineure. **Priorité basse.** Un « non vérifié » de trop, jamais un faux « ok ».
- Dépend de : BUG-023, à faire avant : les deux touchent le courant prudent.
- Statut : en revue (branche `fix/BUG-022-pas-inconnu`)

## Constat
Hélice dont le pas manque, courant du moteur pris sur la fiche :
- moteur **avec** essais : hélice impossible à comparer, donc « non vérifié » ;
- moteur **sans** essai : seules les pales comptent, donc « ok » possible.

Avoir plus de données donne un moins bon résultat. Sous 2 pouces, l'effet du pas est pourtant plafonné à × 1,25 : le pire cas se calcule.

Au catalogue, une seule hélice est concernée : Gemfan 1609-4 (1,57 pouce, 4 pales).

## Règle proposée par le PO [P]
Hélice de moins de 2 pouces, diamètre et pales connus, seul le pas manque : courant prudent avec le plafond × 1,25, au lieu de « non vérifié ». Aucun essai ne « couvre » cette hélice. Sinon, rien ne change.

## Critères
- [x] Hélice de 1,57 pouce, 4 pales, pas inconnu, moteur avec essais : « ok » seulement si l'ESC ou la batterie supporte le courant prudent au plafond ; sinon « non vérifié » avec `non_verifie_helice`.
- [x] Même hélice, pas connu : jamais plus sévère qu'avec le pas inconnu.
- [x] Diamètre ou pales inconnus, hélice de 2 pouces et plus, vol 3D : inchangés.
- [ ] Nouveaux « ok » comptés avant et après, sur toutes les hélices, et montrés au PO (comptés ci-dessous ; reste à les montrer au PO).
- [x] `docs/sources.md` et `docs/besoins.md` à jour.

## Où regarder
`src/domaine/calcul/courant-prudent.ts` (`dimensionsManquantes`, `facteurHelice`), `COURANT_PRUDENT` dans `parametres.ts`.

## Réalisation
- `src/domaine/calcul/courant-prudent.ts` : `seulPasManque`. Le pas inconnu y vaut l'infini : le plafond × 1,25 s'applique et aucun essai ne couvre l'hélice.
- `src/domaine/parametres.ts` : commentaire seul, aucune valeur changée.
- Tests : `helice-gourmande.test.ts` (le cas de la 1609-4 attendait `non_comparable`, il suit la nouvelle règle) ; règle réécrite à part dans `compatibilite-regles.test.ts`.
- Docs : `besoins.md`, `sources.md`, `tests.md`.

Exemple : 0802 Champion 28000KV en 1S, 9 A sur la fiche. Courant prudent 9 × 1,2 × 1,25 = 13,5 A : « ok » dès 16,2 A d'ESC et 54 A de batterie.

### Avant et après
Ancien et nouveau code côte à côte, catalogue 2026.12.24.
- **Courant prudent**, 229 moteurs × 151 hélices × 4 S (1, 2, 4, 6) : seule la Gemfan 1609-4 change.
- **Verdicts**, 46 hélices de moins de 2 pouces × 229 moteurs × 100 cartes (ESC et FC avec ESC) ou 236 batteries, en 1S, 2S, 4S et 6S. Tout ce qui change était `non_comparable` : aucune alerte ajoutée ni perdue, aucun « ok » perdu.

| Contrôle | « ok » nouveaux | restent « non vérifié », `non_verifie_helice` |
|---|---|---|
| 4, ESC | 12 665 | 2 345 |
| 8, décharge | 2 012 | 1 747 |

- **Chaque nouvel « ok » recalculé à part** : ESC ≥ 1,2 × courant prudent, batterie ≥ 4 × courant prudent. Aucune exception.
- Couples : 85 moteurs, soit 277 couples moteur + S. Pour les 15 moteurs de 65 et 75 mm, 1 323 « ok » à l'ESC et 144 à la décharge. Les autres viennent de 70 moteurs plus grands, un montage peu vraisemblable avec 1,57 pouce. Règle des couples : tout moteur qui a un courant de fiche et des essais, à chaque S égal ou inférieur à celui de ses essais.

| Moteur (65 et 75 mm) | S | Fiche | Prudent | ESC : ok / non vérifié | Décharge : ok / non vérifié |
|---|---|---|---|---|---|
| BETAFPV 0702 Champion 2026 36000KV | 1 | 7,17 A | 22,92 A | 81 / 5 | 0 / 25 |
| BETAFPV 0702 Racing 2026 30000KV | 1 | 6,03 A | 19,28 A | 81 / 5 | 1 / 27 |
| BETAFPV 0702 Freestyle 2026 25000KV | 1 | 3,86 A | 12,34 A | 82 / 7 | 8 / 30 |
| BETAFPV 0802 Champion 2026 28000KV | 1 | 9 A | 13,5 A | 82 / 4 | 8 / 10 |
| BETAFPV 0802 Racing 2026 25000KV | 1 | 8,15 A | 12,22 A | 82 / 4 | 8 / 14 |
| BETAFPV 0802 Freestyle 2026 22000KV | 1 | 5,9 A | 8,85 A | 86 / 0 | 18 / 13 |
| BETAFPV 1102 Freestyle 2026 21000KV | 1 | 9,2 A | 13,77 A | 82 / 4 | 6 / 9 |
| VCI 0702 Pro DB 23000KV | 1 | 3,8 A | 12,77 A | 82 / 7 | 8 / 30 |
| VCI 0702 Pro DB 27000KV | 1 | 5,1 A | 17,13 A | 81 / 5 | 2 / 33 |
| VCI 0702 Pro DB 30000KV | 1 | 5,9 A | 19,82 A | 81 / 5 | 1 / 30 |
| RCinPower GTS V3 1003 10000KV | 1 | 11,5 A | 11,5 A | 82 / 0 | 10 / 0 |
| RCinPower GTS V3 1003 10000KV | 2 | 11,5 A | 11,5 A | 82 / 0 | 6 / 0 |
| T-Motor M0703 19000KV | 1 | 2,03 A | 6,72 A | 86 / 3 | 25 / 19 |
| T-Motor M1002 18000KV | 1 | 5,16 A | 6,6 A | 86 / 0 | 26 / 9 |
| T-Motor M0802 27000KV | 1 | 5,65 A | 17,13 A | 81 / 5 | 2 / 29 |
| T-Motor M0803 22000KV | 1 | 5,46 A | 9,63 A | 86 / 0 | 15 / 19 |

### Contre-épreuves
Six erreurs mises exprès, six échecs, annulées : plafond oublié ; 2 pouces inclus ; vol 3D inclus ; toutes les tailles incluses ; pales inconnues acceptées ; essai autorisé à couvrir l'hélice.

### Points d'attention pour la revue
- Si l'essai le plus fort n'a pas de pas non plus, le résultat reste « non vérifié », mais avec `non_verifie_helice` au lieu de `non_comparable`. Aucun cas au catalogue.
- Un essai de mêmes diamètre et pales qui atteint la fiche garde la règle 4 du 038 : « non vérifié », courant du moteur demandé. Inchangé.
- Règle [P] à faire relire par un pilote expérimenté avant la publication.

Comment tester : 0802 Champion 28000KV, Gemfan 1609-4, 1S : ESC de 16,1 A « Non vérifié », de 16,2 A « OK ».

Résultats : tests ciblés 55 suites, 3 702 tests verts ; types et lint sans erreur. Suite complète laissée à la QA. **Non vérifié sur appareil.**
