# BUG-022 — Hélice de moins de 2 pouces au pas inconnu : plus sévère avec des essais que sans

- Trouvé le 2026-12-26 pendant le BUG-021. Règle à préciser : BUG-007.
- Gravité : mineure. **Priorité basse.** Un « non vérifié » de trop, jamais un faux « ok ».
- Dépend de : BUG-023, à faire avant : les deux touchent le courant prudent.
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## Constat
Hélice dont le pas manque, courant du moteur pris sur la fiche :
- moteur **avec** essais : hélice impossible à comparer, donc « non vérifié » ;
- moteur **sans** essai : seules les pales comptent, donc « ok » possible.

Avoir plus de données donne un moins bon résultat. Sous 2 pouces, l'effet du pas est pourtant plafonné à × 1,25 : le pire cas se calcule.

Au catalogue, une seule hélice est concernée : Gemfan 1609-4 (1,57 pouce, 4 pales).

## Règle du PO [P] (2026-12-26, remplace la première proposition)
Hélice de moins de 2 pouces, hors vol 3D, diamètre et pales connus, seul le pas manque, courant pris sur la fiche, au moins un essai retenu :
- **Contrôle 4 (ESC)** : courant prudent avec le plafond × 1,25, aucun essai ne couvre l'hélice. « Ok » si l'ESC ≥ 1,2 × courant prudent, sinon « non vérifié », `cal.esc.non_verifie_helice`.
- **Contrôle 8 (décharge)** : jamais « ok ». `cal.helice.non_comparable`, le pas est cité, quelle que soit la batterie. Orange inchangé.
- Le reste ne change pas, y compris un moteur sans aucun essai.

Pourquoi : × 1,25 est plausible, × 1,4 n'est pas exclu. L'ESC garde 20 % de plus, la décharge n'a aucune marge.

**Limite acceptée** : à la décharge, un moteur avec essais reste plus sévère qu'un moteur sans essai. Le message dit quoi chercher.

**Pas connu et fort sous 2 pouces** : règle du BUG-007 inchangée. Question au pilote expérimenté dans `docs/sources.md`, avant la publication ; plafond de 25 % validé par le porteur, pilote, le 2026-12-28 (067), marge à la décharge toujours ouverte. **2026-12-28 (069)** : OK sans marge à la décharge accepté en whoop ; pas inconnu : sans objet pour un pilote. **Hélice trop petite pour le moteur** : ticket 055.

## Critères
- [x] 0802 Champion 28000KV, Gemfan 1609-4, 1S : ESC 16,1 A « non vérifié » (`non_verifie_helice`), 16,2 A « ok ».
- [x] Même montage, batterie de 54 A puis de 200 A : « non vérifié », `cal.helice.non_comparable`, le pas est cité.
- [x] Même montage avec la 1636-4 (pas 3,5), batterie de 54 A : « ok », inchangé.
- [x] Même hélice, pas connu : jamais plus sévère qu'avec le pas inconnu.
- [x] Diamètre ou pales inconnus, hélice de 2 pouces et plus, vol 3D : inchangés.
- [x] Contrôle 8 identique à `develop` sur tout le catalogue, textes et `manquants` compris : 0 nouvel « ok », 0 perdu.
- [x] Contrôle 4 : 12 665 nouveaux « ok » en 1S, 2S, 4S et 6S, 17 876 de 1S à 6S. Compte accepté par le PO.
- [x] Contre-épreuve : « ok » rendu au contrôle 8 avec un pas inconnu, un test échoue.
- [x] `docs/besoins.md`, `docs/sources.md`, `docs/tests.md` et la fiche à jour.

## Où regarder
`src/domaine/calcul/courant-prudent.ts` (`dimensionsManquantes`, `facteurHelice`), `COURANT_PRUDENT` dans `parametres.ts`.

## Réalisation
- `src/domaine/calcul/courant-prudent.ts` : `seulPasManque`. Le pas inconnu y vaut l'infini : le plafond × 1,25 s'applique et aucun essai ne couvre l'hélice. Le résultat le signale (`pasSuppose`).
- `src/domaine/compatibilite/electrique.ts` : l'ESC accepte un pas supposé, la décharge demande le pas.
- `src/domaine/parametres.ts` : commentaire seul, aucune valeur changée.
- Tests : `helice-gourmande.test.ts` (le cas de la 1609-4 attendait `non_comparable`, il suit la nouvelle règle) ; règle réécrite à part dans `compatibilite-regles.test.ts`.
- Docs : `besoins.md`, `sources.md`, `tests.md`.

Exemple : 0802 Champion 28000KV en 1S, 9 A sur la fiche. Courant prudent 9 × 1,2 × 1,25 = 13,5 A : « ok » dès 16,2 A d'ESC. Décharge : « non vérifié », pas demandé.

### Avant et après
`develop` et la branche côte à côte, catalogue 2026.12.25 : 229 moteurs × 197 hélices, 1S à 6S. Réponses comparées en entier, textes et `manquants` compris.

| Contrôle | Cas comparés | « ok » nouveaux | « non vérifié » au texte changé |
|---|---|---|---|
| 4, ESC, 100 cartes | 27 067 800 | 17 876, dont 12 665 en 1S, 2S, 4S et 6S | 3 440, dont 2 345 |
| 8, décharge, 236 batteries | 10 646 668 | **0** | **0** |

- Seule la Gemfan 1609-4 change ; les 46 hélices ajoutées par le 041-12 ne changent rien. Aucune alerte ajoutée ni perdue, aucun « ok » perdu.
- **Chaque nouvel « ok » recalculé à part** : ESC ≥ 1,2 × courant prudent. Aucune exception.
- Couples : 85 moteurs, soit 399 couples moteur + S (277 en 1S, 2S, 4S et 6S) : tout moteur qui a un courant de fiche et des essais, à chaque S égal ou inférieur à celui de ses essais. 70 de ces moteurs sont trop grands pour 1,57 pouce (ticket 055). Les 15 autres :

| Moteur (65 et 75 mm) | S | Fiche | Prudent | ESC : ok / non vérifié |
|---|---|---|---|---|
| BETAFPV 0702 Champion 2026 36000KV | 1 | 7,17 A | 22,92 A | 81 / 5 |
| BETAFPV 0702 Racing 2026 30000KV | 1 | 6,03 A | 19,28 A | 81 / 5 |
| BETAFPV 0702 Freestyle 2026 25000KV | 1 | 3,86 A | 12,34 A | 82 / 7 |
| BETAFPV 0802 Champion 2026 28000KV | 1 | 9 A | 13,5 A | 82 / 4 |
| BETAFPV 0802 Racing 2026 25000KV | 1 | 8,15 A | 12,22 A | 82 / 4 |
| BETAFPV 0802 Freestyle 2026 22000KV | 1 | 5,9 A | 8,85 A | 86 / 0 |
| BETAFPV 1102 Freestyle 2026 21000KV | 1 | 9,2 A | 13,77 A | 82 / 4 |
| VCI 0702 Pro DB 23000KV | 1 | 3,8 A | 12,77 A | 82 / 7 |
| VCI 0702 Pro DB 27000KV | 1 | 5,1 A | 17,13 A | 81 / 5 |
| VCI 0702 Pro DB 30000KV | 1 | 5,9 A | 19,82 A | 81 / 5 |
| RCinPower GTS V3 1003 10000KV | 1 | 11,5 A | 11,5 A | 82 / 0 |
| RCinPower GTS V3 1003 10000KV | 2 | 11,5 A | 11,5 A | 82 / 0 |
| T-Motor M0703 19000KV | 1 | 2,03 A | 6,72 A | 86 / 3 |
| T-Motor M1002 18000KV | 1 | 5,16 A | 6,6 A | 86 / 0 |
| T-Motor M0802 27000KV | 1 | 5,65 A | 17,13 A | 81 / 5 |
| T-Motor M0803 22000KV | 1 | 5,46 A | 9,63 A | 86 / 0 |

### Contre-épreuves
Après la décision du PO, quatre erreurs, quatre échecs, annulées : pas supposé accepté à la décharge ; refusé à l'ESC ; signalé même quand le pas est connu ; signalé sans aucun essai.

Avant : six erreurs mises exprès, six échecs, annulées : plafond oublié ; 2 pouces inclus ; vol 3D inclus ; toutes les tailles incluses ; pales inconnues acceptées ; essai autorisé à couvrir l'hélice.

### Tests de la QA adaptés à la décision du PO
Un seul, dans `tests/domaine/pas-inconnu-revue.test.ts` : « décharge : chaque « ok » couvre quatre fois le courant prudent » devient « décharge : jamais « ok », le pas est demandé dès que la batterie suffirait à la fiche ». Les autres sont inchangés.

### Points d'attention pour la revue
- Si l'essai le plus fort n'a pas de pas non plus, le résultat reste « non vérifié », mais avec `non_verifie_helice` au lieu de `non_comparable`, à l'ESC seulement. Aucun cas au catalogue.
- Un essai de mêmes diamètre et pales qui atteint la fiche garde la règle 4 du 038 : « non vérifié », courant du moteur demandé. Inchangé.
- Règle [P] à faire relire par un pilote expérimenté avant la publication.

Comment tester : 0802 Champion 28000KV, Gemfan 1609-4, 1S : ESC de 16,1 A « Non vérifié », de 16,2 A « OK ». Décharge « Non vérifié » même avec une batterie de 200 A.

Résultats : tests ciblés 58 suites, 3 824 tests verts ; types et lint sans erreur. Suite complète laissée à la QA. **Non vérifié sur appareil.**

## Revue + QA (2026-12-26)
Faite avant la décision du PO : ce qu'elle dit des « ok » de décharge ne vaut plus.

**Verdict : vert pour le code et pour la Gemfan 1609-4. La justification physique du plafond n'est pas validée pour un pas fort** (point 1, au PO). La fusion n'ajoute pas ce doute : la règle du BUG-007 l'a déjà avec un pas connu.

**Vérifié**
- Suite complète, `develop` réuni : 202 suites, 8 215 tests verts, dont 5 ajoutés dans `tests/domaine/pas-inconnu-revue.test.ts`. Types, lint, expo-doctor (20/20) et construction verts.
- Ancien et nouveau code comparés, 229 moteurs × 151 hélices, de 1S à 6S : seule la 1609-4 change.
- **« Ok » recalculés à part** : 12 665 à l'ESC en 1S, 2S, 4S et 6S, comme annoncé ; 17 876 avec 3S et 5S. 2 012 à la décharge. Aucun sous le courant prudent : marge la plus faible 1,20 à l'ESC, 1,00 à la décharge.
- **Même réponse que la jumelle** 1636-4 (mêmes diamètre et pales, pas de 3,5) sur les 17 876 « ok » de l'ESC.
- Pas connu jamais plus sévère : vrai pour toutes les hélices de moins de 2 pouces du catalogue, une fois leur pas effacé. Une exception hors catalogue, point 3.
- 2 pouces et plus, vol 3D, diamètre ou pales inconnus : inchangés.

**Le plafond × 1,25 tient-il ?**
- **Pour la 1609-4, oui.** Son pas n'est pas vraiment inconnu : le catalogue note 0,8 (fabricant) ou 0,9 (boutique). C'est moins que le pas de la plupart des essais, où l'effet réel serait donc nul. Reste un petit doute avec les essais de pas 0,6 ou 0,7 : un courant proportionnel au pas donnerait jusqu'à × 1,5.
- **Pour une hélice saisie par le pilote, au pas de 3,5 : pas prouvé.** Le « 0 % de 0,8 à 3,5 » vient d'un seul moteur, le RCinPower 1003 10000KV, gardé avec un doute (BUG-021). Le T-Motor M1002 va dans le même sens (+ 19 % de 1,57x1x2 à 1,57x3,5x3, une pale de plus comprise). Mais en 3,5 pouces, le T-Motor F1408 3950KV prend + 44 % de 2 à 3 de pas.
- **Si l'effet réel était de × 1,5** : les ESC « ok » tiendraient encore, sans marge ; 821 des 2 012 « ok » de décharge seraient faux. À × 2 : 9 411 des 17 876 « ok » de l'ESC et 1 488 de décharge.

| N° | Classe | Remarque |
|---|---|---|
| 1 | Important, au PO | Plafond peu prouvé pour un pas fort, surtout à la décharge, sans marge. Il vaut aussi pour toute hélice de moins de 2 pouces au pas connu : à traiter avec le BUG-007, et à montrer au pilote expérimenté avant la publication. Ne bloque pas ce ticket. |
| 2 | Mineur, au PO | 70 moteurs trop gros pour 1,57 pouce. Leur « ok » à l'ESC est juste : une si petite hélice les charge moins que celles de leurs essais. Mais aucun contrôle ne dit qu'elle est trop petite, et le KV peut être « ok » aussi (XING2 2207 1855KV de 1S à 3S). Déjà vrai avec la 1636-4. Un contrôle « hélice trop petite » serait une nouvelle règle. |
| 3 | Mineur | Moteur essayé avec les mêmes diamètre et pales à moins de S que le build : le pas exact peut donner « non vérifié » (BUG-008) là où le pas inconnu donne « ok ». Aucun moteur du catalogue, et le pilote ne saisit pas d'essai. Un test échouera si un tel moteur arrive. |
| 4 | Mineur | La fiche ne disait pas que 3S et 5S n'étaient pas comptés, et `sources.md` ne disait pas sur quoi repose le plafond. Corrigés pendant la revue, en commit séparé. |

**Contre-épreuves** (code remis ensuite), un test au moins échoue à chaque fois : règle retirée, pas inconnu compté petit, plafond à 1,1, plafond oublié pour un pas connu, pales ignorées, diamètre au carré, marge de l'ESC à 10 %, trois moteurs au lieu de quatre, 2 pouces inclus, vol 3D inclus.

**Suite** : nouveaux « ok » montrés au PO, qui a gardé l'ESC et refusé la décharge. Le changement est à revoir.

**Non vérifié** : essai sur appareil ; aucun courant mesuré avec une 1609-4.

## Revue + QA, contrôle final (2026-12-26)
Porte sur le changement fait après la décision du PO. `develop` réuni jusqu'à la PR 052.

**Verdict : vert.** Aucun défaut bloquant ni important.

**Vérifié**
- **Décharge** : Gemfan 1609-4 sur 229 moteurs × 236 batteries, 54 044 réponses identiques à `develop`, textes et `manquants` compris. Les « ok » qui restent viennent des moteurs sans essai, inchangés.
- **ESC** : 17 876 nouveaux « ok » de 1S à 6S, dont 12 665 en 1S, 2S, 4S et 6S, et 3 440 textes changés. Pire cas recalculé à part : tous gardent au moins 20 %.
- **Les 196 autres hélices** : courant prudent identique à `develop` pour les 229 moteurs, de 1S à 6S. Réponses des contrôles 4 et 8 identiques sur un échantillon de cartes et de batteries, pas sur toutes.
- **Cas limites** : pas et pales inconnus, les deux sont cités ; pas et diamètre, aussi ; 2 pouces pile, pas demandé aux deux contrôles ; vol 3D, plusieurs batteries et courant du moteur incertain, une autre raison passe avant ; moteur sans essai, orange et rouge inchangés.
- **Test adapté** : plus sévère qu'avant sur la 1609-4. Il refuse tout « ok » et exige le texte et le pas cité.
- **Documentation** : besoins, sources, ticket 055 et découpage conformes à la décision du PO et au code.
- Suite complète : 217 suites, 8 611 tests verts. Types, lint, expo-doctor (20/20) et construction verts.

**Ajouté** : 7 tests de cas limites aux deux contrôles, dans `tests/domaine/pas-inconnu-revue.test.ts`.

**Contre-épreuves** (code remis ensuite) : sept erreurs, sept échecs. Pas supposé accepté à la décharge, refusé à l'ESC, jamais signalé, toujours signalé ; 2 pouces inclus ; pales inconnues acceptées ; mauvaise dimension citée. Une huitième, retirer « au moins un essai » de `pirePas`, ne fait rien échouer : elle ne change aucun résultat, le code sort avant de s'en servir.

| N° | Classe | Remarque |
|---|---|---|
| 1 | Mineur, accepté | Essai le plus fort sans pas : `non_verifie_helice` au lieu de `non_comparable` à l'ESC. Le niveau reste « non vérifié », et aucun moteur du catalogue n'est concerné. |

**Non vérifié** : essai sur appareil ; aucun courant mesuré avec une 1609-4 ; effet réel du pas, question au pilote expérimenté avant la publication.
