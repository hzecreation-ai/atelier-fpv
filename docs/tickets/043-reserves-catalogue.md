# 043 — Réserves du catalogue

- Taille : S — Écran : non — US : CAT-1
- Dépend de : 005, puis 007 et 008 **fusionnés** (mêmes fichiers). **À passer avant 013 et avant les lots du 041.**
- Statut : à faire

## But
Préparer les réserves que la fiche d'une pièce montrera au pilote (013) : un texte court et fixe quand un chiffre est moins sûr, à la place de nos notes d'équipe.

Références : ADR 0005 (forme et contrôles) ; `docs/design/maquettes-013-015.md` §8 (règle et **textes exacts**).

## Dans ce ticket
1. `source.reserves` dans `schema.ts` : liste facultative de codes, jamais vide ni en double, liste de codes fermée.
2. `verification.ts` : un code doit convenir à la pièce (catégorie, valeur présente ou absente), et deux codes contraires sont refusés.
3. Textes `cat.reserve.*` dans `fr.json`, mot pour mot.
4. Codes posés sur les pièces, d'après leur `source.remarque`. La remarque reste.
5. `docs/catalogue.md` : comment et quand poser une réserve.
6. Remarques à préciser après la revue du 007, et classe du TAKER F405 20A (ci-dessous).

## Suites de la revue du 007 (PO, 2026-12-25)

### Poids annoncé à ± 20 g [P]
Code `poids_a_20g` sur **15 batteries Tattu** : les 14 dont la remarque dit « ± 20 g », et la R-Line V6 6S 1300, dont la remarque est à ajouter. Le poids utilisé par le calcul ne change pas.
- Pourquoi le montrer : la 4S 650 annoncée à 82 g peut peser de 62 à 102 g, soit 9 % du premier build de la revue.
- **Seuil** : une marge annoncée est montrée si elle atteint 10 g pour le quad entier (× 4 pour un moteur ou une hélice). Les ± 5 g d'une batterie ou d'un châssis et les ± 1 g d'une carte restent dans la remarque. Autre marge au-dessus du seuil : demander un texte au PO.

### Remarques à préciser
| Pièce | À écrire dans `source.remarque` | Code |
|---|---|---|
| SPEEDX2 2105.5 2450 et 2650KV | 31,7 et 34,9 A relevés à 16 V avec une hélice de 6 pouces, d'après le tableau en image ; la page écrit « (5S) » | `courant_autre_essai` |
| E3 1404 4800 et 6000KV | maximum annoncé à 4S pour de petites hélices (BUG-008) | `courant_autre_essai` |
| 5 moteurs GEPRC, « Essais non publiés en texte » | les tableaux existent en image ; saisie prévue au 041 pour trois d'entre eux | – |
| Emax E3 à tableau | si une remarque dit la puissance non publiée : la corriger, elle l'est | – |
| C155 | la fiche publie aussi 18,63 A avec la T3.5x2.5x3 ; le champ reste absent | – |
| C206 2750KV | le texte de la page (22 g avec câbles, environ 21,5 A, 2500KV) contredit l'image retenue (23,5 g, 34,74 A) | – |
| C206 V1 2100KV | ± 5 g sur l'image, ± 0,5 g dans le texte. Contradictoire : pas de code | – |
| Borg Micro | la page publie « Input voltage: 5V DC » pour la caméra | `alimentation` |
| AOS 3.5 V5.1, CT35, DoMain3.6 | poids à ± 5 g | – |
| Manta 3.6 | pesé avec ses pièces en TPU | `poids_avec_tpu` |
| Bee35 | pile de 30,5 mm « Not recommended » | `pile_30_deconseillee` |
| ESC SpeedyBee 35A mini | « Discontinued » | – |

### TAKER F405 AIO 20A ELRS : pas la classe `3.5po`
GEPRC la destine aux 1,6 à 2,2 pouces : `["3.5po"]` devient `["75mm"]` (1,6 pouce = 40 mm, l'hélice d'un whoop de 75 mm). La taille 2 pouces s'ajoutera au 041-12. Un pilote peut toujours la choisir pour un 3,5 pouces : le filtre ne bloque rien.

## Critères d'acceptation
- [ ] Les 15 batteries à ± 20 g ont `poids_a_20g`, aucune autre pièce ; ce code est refusé hors batterie, `courant_autre_essai` hors moteur ou sans `courant_max_a`, `pile_30_deconseillee` hors châssis.
- [ ] Chaque ligne du tableau « Remarques à préciser » est appliquée, d'après la revue du 007.
- [ ] Le TAKER F405 AIO 20A sort au filtre whoop 75 mm, plus au filtre 3,5 pouces.
- [ ] Chaque code de réserve a son texte, et chaque texte son code ; un code inconnu dans les données fait échouer le test du catalogue.
- [ ] Les remarques existantes sont toutes passées en revue, 007 et 008 compris ; celles qui sont utiles au pilote mais sans code sont listées ici pour le PO. Aucune valeur technique ne change.
- [ ] `docs/catalogue.md` explique les réserves aux tickets de données.
- [ ] Liste vide, code en double, `poids_avec_antenne` avec `poids_sans_antenne`, `s_max_deduit` sans `s_max`, `s_max_ambigu` avec `s_max` : refusés, un test pour chacun.
- [ ] XING2 2306 1755KV : `s_max_deduit`.
- [ ] `npm run verifier` passe.

## Points d'attention
- Une remarque sans code correspondant : la signaler au PO, ne pas inventer de texte.
- `versionCatalogue` change une fois, dans les neuf fichiers.
- Le 039, s'il passe après, pose lui-même son code `helice_rapprochee`.

## Hors périmètre
Affichage dans la fiche (013), ajout ou correction de pièces (039, 041).
