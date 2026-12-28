# BUG-039 — Moteur avec essai : « ok » avec une hélice plus grande que sa taille annoncée

- Trouvé le 2026-12-27 pendant le 041-18 (question 2). Complète le BUG-023, précise le BUG-007.
- Taille : S — Écran : non (textes existants)
- Gravité : moyenne : faux « ok » de l'ESC et de la décharge. N'empêche jamais d'enregistrer.
- **Bloque la fusion du 041-18.**
- Statut : **revue + QA verte** (2026-12-27), **fusionné dans `develop`** avec le 041-18 — **Non vérifié sur appareil**

## Constat
La limite de diamètre du BUG-023 ne joue que sans essai. Dès qu'un essai existe, le BUG-007 calcule le courant de n'importe quelle hélice, même deux fois plus grande. Le 041-18 crée ainsi **5 246 « ok »** (4 294 ESC, 952 décharge) que le BUG-023 refusait. Le défaut existait déjà pour les moteurs qui avaient des essais.

Le cube du diamètre est une estimation, comparée à des hélices proches (de 1,57 à 1,77 pouce). Il ne prouve rien à + 67 %, et ne dit rien de la chauffe du moteur.

## Règle du PO (2026-12-27) [P]
Courant pris sur la fiche, au moins un essai retenu : jamais « ok » si le diamètre de l'hélice dépasse **à la fois** :
1. le diamètre maximal de la plus grande taille annoncée du moteur (`DIAMETRE_MAX_PAR_TAILLE_PO`, valeurs inchangées) ;
2. le plus grand diamètre des essais retenus.

Autrement dit, limite = la plus grande de ces deux valeurs, comprise.

- **Essai retenu** : sens du BUG-007 (S du build ou plus, courant lisible, même profil).
- **Aucune marge au-dessus de l'essai.** La limite par taille contient déjà 6 %.
- **Effet** : « non vérifié », pour l'ESC et la décharge, avec les textes existants `cal.esc.non_verifie_helice_grande` et `cal.decharge.non_verifie_helice_grande`. Ils restent vrais avec un essai. **Aucune clé nouvelle.**
- **Hélice jusqu'à la limite** : BUG-007 inchangé, même si elle dépasse un peu celle de l'essai.
- **Essai exact** (même hélice, même S) : inchangé, la limite ne joue pas.
- **Ordre des refus** : celui du BUG-023. Une dimension manquante est demandée d'abord, y compris le pas à la décharge (BUG-022). À l'ESC, un pas supposé n'évite pas la limite.
- **Moteur sans taille annoncée** : inchangé. Aucun au catalogue, et le pilote ne saisit pas d'essai.
- **Rouge et orange** : gardés. Le palier de la décharge (062) demande tout ce qu'un « ok » demande : au-dessus de la limite, son « non vérifié » **redevient orange**. C'est voulu.

## Exemples
Calculés à la main avec les données du catalogue ; à confirmer par les tests. F1204 : sans l'essai « HQ 3020 », retiré au 041-18 (réponse 6 du PO).

| Moteur, S | Hélice | Limite | Courant prudent | ESC | Avant | Après |
|---|---|---|---|---|---|---|
| F1204 5000KV, 2S | T5x2x3 | 3,1 | 30,03 A | 40 A | ok | **non vérifié** |
| Le même | T3.5x2x3 | 3,1 | 10,30 A | 15 A | ok | **non vérifié** |
| Le même | T3x2x3 (essai en 2,5 pouces) | 3,1 | 6,49 A | 8 A | ok | ok |
| F1303 5000KV, 3S | T3.5x2x3 | 3,1 | 13,14 A | 20 A | ok | **non vérifié** |
| DYH1408 3988KV, 4S | T3.5x2.5x3 | 3,1 | 40,63 A | 50 A | ok | **non vérifié** |
| Le même | HQ 3x3x3 (essai en 2,8 pouces) | 3,1 | 27,41 A | 35 A | ok | ok |
| Le même | HQ 3x3x3 | 3,1 | 27,41 A | 30 A | non vérifié, `non_verifie_helice` | inchangé |
| C224 1900KV, 6S (essai ancien) | T5x2x3 | 3,7 | 46,94 A | 60 A | ok | **non vérifié** |
| Le même | DT90MMX4 | 3,7 | 19,32 A | 35 A | ok | ok |
| M1002 18000KV, 1S (essai ancien) | Hurricane 2009-3 | 1,8 | 10,67 A | 20 A | ok | **non vérifié** |
| 0702 Champion, 1S (essai ancien) | Gemfan 1609-4 | 1,4 | 22,92 A | 30 A | ok | **non vérifié** |

Décharge :
- F1204 5000KV en 2S, T5x2x3 (4 × 30,03 = 120,1 A), 1 300 mAh 100C (130 A) : ok → **non vérifié**.
- F1303 5000KV en 2S, T3.5x2x3 (fiche : 29,8 A ; prudent : 35,1 A), 580 mAh 50C (29 A) : non vérifié (062) → **orange**.

Moteur inventé, 3 pouces, fiche 20 A, essai 3,5 × 2 à 3 pales, 20 A en 4S. Build en 4S, ESC de 40 A : 3,5 × 2,5 à 3 pales → ok ; 3,6 × 2 à 3 pales → **non vérifié**.

## Critères
- [x] Exemples ci-dessus en tests, texte compris.
- [x] Au-dessus de la limite, courant pris sur la fiche : zéro « ok » ESC et zéro « ok » décharge, sur tout le catalogue.
- [x] Jusqu'à la limite, bord compris : niveau, texte et `manquants` identiques à avant.
- [x] À données égales, les nouveaux « ok » du second tableau du 041-18 (hélices trop grandes, 5 246) disparaissent tous ; ceux du premier (jusqu'au diamètre maximal, 225 ESC et 910 décharge) restent. Ces comptes sont à refaire après les réponses 1 et 6 du PO au 041-18.
- [x] Seuls changements de niveau : « ok » → « non vérifié », et « non vérifié » du palier 062 → orange. Aucun nouvel « ok », aucun rouge ajouté ni perdu, aucun orange perdu.
- [x] Moteurs sans essai retenu et moteurs annoncés 5 pouces : aucun changement.
- [x] Règle réécrite à part dans `compatibilite-regles.test.ts`, essai plus grand que la taille annoncée compris.
- [x] Contre-épreuves : limite exclue, essai ignoré dans la limite, essai à moins de S compté, règle oubliée à la décharge. Chacune fait échouer un test.
- [x] `docs/besoins.md` (contrôles 4 et 8), `docs/tests.md` et le commentaire de `DIAMETRE_MAX_PAR_TAILLE_PO` à jour.

## À mesurer
Tout le catalogue, avant et après, avec et sans les données du 041-18, unités du BUG-023. Séparer les moteurs qui avaient déjà des essais, par plus grande taille annoncée. Noter les « ok » perdus, les « ok » gardés et les retours à l'orange.

**Pas de plafond sur le total** : au-dessus de la limite, chaque « ok » perdu était sans fondement. À titre de repère, la Gemfan 1609-4 devrait perdre environ 574 « ok » ESC sur sept moteurs de 65 mm, d'après le tableau du BUG-022 : les comptes de cette fiche-là ne valent plus.

**Revenir vers le PO dès le premier cas** où un « ok » est perdu :
- avec une hélice qui partage une taille annoncée avec le moteur ;
- avec une hélice au plus aussi grande qu'un essai retenu ;
- avec un moteur annoncé 5 pouces.

Lui donner aussi la liste des hélices qui dépassent la limite de moins de 5 %, s'il y en a.

## Où regarder
- `src/domaine/calcul/courant-prudent.ts` : `comparerAuMoteur` n'est appelé que si `essais.length === 0`. `heliceTropGrande` existe déjà.
- `src/domaine/compatibilite/electrique.ts` : `refuserOk` (ordre), `comparerDecharge` (palier 062).
- Tests : `helice-trop-grande`, `helice-gourmande`, `pas-inconnu-revue` (décharge inchangée, ESC à adapter pour les 65 mm), `compatibilite-regles`, `catalogue-poussee-2-3-pouces-041-18`.

La règle ne dépend pas des données du 041-18 : elle peut être faite et fusionnée avant lui.

## Réalisation (2026-12-27)
- `src/domaine/calcul/courant-prudent.ts` : `comparerAuMoteur` reçoit le plus grand diamètre des essais retenus et sert aussi avec un essai. Le pas supposé reste signalé, pour que la décharge le demande avant de parler de la taille.
- `src/domaine/compatibilite/electrique.ts` et `src/domaine/parametres.ts` : commentaires seuls. L'ordre des refus et le palier (062) suivent sans changement.
- Tests : `helice-trop-grande.test.ts` (exemples, bords, ordre, catalogue entier) ; règle réécrite à part dans `compatibilite-regles.test.ts`. `pas-inconnu-revue` et `helice-gourmande` passent sans modification.
- Docs : `besoins.md`, `tests.md`. `sources.md` était déjà à jour.

### Écart avec un exemple du PO
**M1002 18000KV, Hurricane 2009-3 : courant prudent de 9,10 A, et non 10,67 A.** La règle du BUG-007 part de l'essai le plus fort : 4,4 A × (2 ÷ 1,57)³ = 9,10 A. Le chiffre du PO part des 5,16 A de la fiche. Le résultat ne change pas : « ok » avant, « non vérifié » après. Le test attend 9,10 A. Tous les autres exemples tombent juste.

### Avant et après
Tout le catalogue, ancien et nouveau code côte à côte, réponses comparées en entier (niveau, texte, compléments, `manquants`). Unités du BUG-023 : ESC en 1S, 2S, 4S et 6S, chaque carte ; décharge, chaque batterie.

| Plus grande taille | Moteurs touchés | ESC « ok » perdus | ESC « ok » gardés | Décharge « ok » perdus | Décharge « ok » gardés | Retours à l'orange |
|---|---|---|---|---|---|---|
| **Sans les données du 041-18** | | | | | | |
| 65 mm | 7 | 20 291 | 14 648 | 1 524 | 4 724 | 0 |
| 75 mm | 8 | 18 967 | 35 186 | 441 | 7 379 | 91 |
| 3,5 pouces | 15 | 166 765 | 437 838 | 8 756 | 107 433 | 2 045 |
| 5 pouces | 0 | 0 | 1 763 045 | 0 | 400 033 | 0 |
| **Total** | 30 | **206 023** | 2 250 717 | **10 721** | 519 569 | **2 136** |
| **Avec les données du 041-18, avant les réponses 1 et 6** | | | | | | |
| 65 mm, 75 mm et 5 pouces | 15 | inchangés | inchangés | inchangés | inchangés | inchangés |
| 3,5 pouces, essais déjà présents | 15 | 160 793 | 438 316 | 6 191 | 107 781 | 1 843 |
| 3 pouces, premiers essais | 4 | 40 530 | 69 317 | 1 880 | 13 085 | 230 |
| 3,5 pouces, premiers essais | 0 | 0 | 326 | 0 | 212 | 0 |
| **Total** | 34 | **240 581** | 2 320 838 | **10 036** | 533 214 | **2 164** |
| **Avec les données finales du 041-18** (réponses 1 et 6) | | | | | | |
| 65, 75 mm, 3,5 et 5 pouces | 30 | comme ci-dessus | comme ci-dessus | comme ci-dessus | comme ci-dessus | comme ci-dessus |
| 3 pouces, premiers essais | 4 | 38 268 | 69 141 | 1 494 | 12 996 | 200 |
| **Total** | 34 | **238 319** | 2 320 662 | **9 650** | 533 125 | **2 134** |

- **Au-dessus de la limite : zéro « ok » sur la fiche**, aux deux contrôles. **Jusqu'à la limite : aucune réponse ne change**, texte compris.
- Seuls changements de niveau : « ok » → « non vérifié », et « non vérifié » → orange à la décharge. Aucun rouge ajouté ni perdu, aucun orange perdu, aucun nouvel « ok ».
- Moteurs sans essai et moteurs annoncés 5 pouces : aucun changement.
- Gemfan 1609-4 : **574** « ok » ESC perdus sur sept moteurs de 65 mm, le compte prévu.
- Unités et second tableau du 041-18 : les 5 246 « ok » (4 294 ESC, 952 décharge) disparaissent tous ; les 225 et 910 du premier tableau restent. Après les réponses 1 et 6 : 4 723 « ok » auraient été créés, tous refusés ; 208 et 896 restent dans le premier tableau.

### Cas où revenir vers le PO
**Aucun** : pas d'« ok » perdu avec une taille annoncée commune, avec une hélice au plus aussi grande qu'un essai retenu, ni avec un moteur annoncé 5 pouces.
**Aucune hélice ne dépasse la limite de moins de 5 %.** La plus proche : Gemfan D51 2020-4 (1,98 pouce) sur un moteur de 75 mm (1,8), soit + 10 %.

### Contre-épreuves
Sept erreurs mises exprès, sept échecs, annulées : limite exclue ; essai ignoré dans la limite ; essai à moins de S compté ; règle oubliée à la décharge ; pas supposé non signalé ; taille annoncée ignorée dès qu'un essai existe ; marge de 6 % au-dessus de l'essai.

### Résultats
Domaine et catalogue : 80 suites, 4 781 tests verts. Textes et écrans concernés : 27 suites, 971 tests verts. Types et lint sans erreur. **Suite complète, `expo-doctor` et export non lancés**, sur consigne : à faire à la revue. **Non vérifié sur appareil.**

Comment tester : F1303 5000KV, HQProp T3.5x2x3, 3S, ESC de 20 A : « Non vérifié », hélice plus grande que celles prévues. Avec la T3x1.8x3, essayée : « OK ».

## Revue + QA (2026-12-27)
**Verdict : VERT.** Rien de bloquant ni d'important. Relu avec le 041-18, sur la même branche.

### Vérifié
- **Règle réécrite à part** d'après les fiches, ancien et nouveau code côte à côte : tout le catalogue, 27 067 800 cas ESC (1S à 6S) et 10 646 668 cas décharge, avec les données de `develop` puis celles du 041-18. **Aucun écart** de niveau ni de texte.
  - Au-dessus de la limite : zéro « ok » sur la fiche. Jusqu'à la limite : réponses identiques, texte et `manquants` compris.
  - Seuls changements de niveau : « ok » → « non vérifié », et palier 062 → orange. Aucun nouvel « ok », aucun rouge ni orange perdu.
  - « Ok » perdus et retours à l'orange : comptes de la fiche exacts, avec les deux jeux de données (206 023, 10 721 et 2 136 ; 238 319, 9 650 et 2 134). Gemfan 1609-4 : 574.
  - Aucun cas à soumettre au PO : ni taille commune, ni moteur de 5 pouces, ni hélice à moins de 5 % au-dessus. La plus proche est à + 10 %.
- **400 000 builds inventés** (graine fixe) : moteurs et hélices sans taille, dimensions manquantes, vol 3D, essais à plus ou moins de S, bords de chaque taille. Aucun écart. Une poussée saisie par le pilote ne change aucune réponse.
- **Exemples du PO** : tous conformes. **M1002 : le développeur a raison, 9,10 A.** Le BUG-007 part de l'essai le plus fort (4,4 A en 1,57 × 3,5 à 3 pales) : 4,4 × (2 ÷ 1,57)³ = 9,10 A. Les 5,16 A de la fiche ne servent que de minimum. 10,67 A multiplie la fiche, ce que la règle ne fait que sans essai, et pour les pales seulement. Même résultat : « ok » → « non vérifié ».

### Tests ajoutés
Hélice de vol 3D ; dans la vraie appli, hélice corrigée par le pilote au-dessus de la limite, puis poussée saisie.

### Contre-épreuves
Six erreurs mises exprès, six échecs, annulées : limite exclue ; essai ignoré dans la limite ; taille ignorée dès qu'un essai existe ; marge de 6 % sur l'essai ; règle réservée aux moteurs sans essai ; pas supposé non signalé.

### Mineur
- « Ok gardés » : les comptes de la fiche incluent les moteurs avec essai mais sans courant annoncé (18), que la règle ne touche pas. Comptes justes, à lire ainsi.
- Tableau « Avant et après » coupé par une ligne vide : corrigé.

### Résultats
Domaine et catalogue : 80 suites, 4 782 tests verts avant ajout. Avec les tests ajoutés, `helice-trop-grande` : 2 suites, 60 tests verts. Textes et écrans concernés : 35 suites, 1 189 tests verts. Types et lint sans erreur.

### Non vérifié
**Non vérifié sur appareil.** Suite complète, `expo-doctor`, export et CI non lancés, sur consigne. Valeurs [P] à relire par un pilote expérimenté. **2026-12-28 (069)** : un essai qui va plus loin relève la limite, accepté.
