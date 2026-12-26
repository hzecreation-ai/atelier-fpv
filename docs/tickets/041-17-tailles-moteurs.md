# 041-17 — Catalogue : tailles de 13 moteurs déjà présents

- Taille : S — Écran : non — US : CAT-1 (D17, D21). Fiche parent : 041.
- Dépend de : 041-13 (fusionné) et 041-12 (la branche part de lui).
- Branche : `feature/041-17-tailles-moteurs`
- Statut : **terminé** (2026-12-26), revue + QA verte. — **Non vérifié sur appareil**

## But
13 moteurs classés seulement en 3,5 pouces ont une page qui annonce aussi d'autres tailles. Les compléter, d'après la réponse 1 du PO au 041-13. Tableaux de poussée : 041-18.

## Réalisation (2026-12-26)
Seules les classes changent, dans `moteur.json`, puis `batterie.json` (voir « Plages incomplètes »). `versionCatalogue` inchangée. Aucun site contacté : copies de pages du 041-9.

| Moteur | Classes (avant : 3,5) | Texte de la page |
|---|---|---|
| T-Motor F1404 2900, 3800 et 4600KV | 3, 3,5 | « Matching Frame: 2.5-4 Inch » |
| T-Motor F1408-II 2800 et 3950KV | 3, 3,5 | « Matching Frame: 3-4 Inch » |
| T-Motor Pacer P1804 2400 et 3400KV | 3, 3,5 | « Matching Frame: 3-3.5-4 Inch » |
| GEPRC SPEEDX2 1404 3000KV | 3, 3,5 | « Suitable for: 3 inch – 4 inch lightweight models », dans le bloc de ce KV |
| GEPRC SPEEDX2 1505 4300KV | 2,5, 3, 3,5 | « Suitable for：2.5 inch – 3.5 inch lightweight models » |
| Emax ECO II 2004 3000KV | 3, 3,5, 5 | « 3000KV 3–6S · 3–5 in propeller » |
| DeepSpace Aether 1404 4600KV | 2,5, 3, 3,5 | NewBeeDrone : « designed specifically for 2.5 to 4-inch toothpick-style FPV drones » |
| DeepSpace Aether 1505 4000KV | 2,5, 3, 3,5 | Rotorama : « designed for 2.5–3.5" drones in combination with a 4S battery » ; NewBeeDrone : même plage |
| DeepSpace Aether 2006 2550KV | 3, 3,5, 5 | Rotorama : « primarily for 3-3.5" freestyle drones and Cinewhoops with 6S batteries or 5" ultralights with 4S batteries » |

Les remarques des pièces ne changent pas : le PO demande la citation et les classes dans la fiche, et rien d'autre que les classes dans les données.

### Essais en 3 pouces, KV par KV
Condition du PO pour les sept T-Motor : un essai de **ce KV** en 3 pouces, en 3S ou 4S, ou en 6S pour un KV bas.

| Moteur | Essais en 3 pouces | Condition |
|---|---|---|
| F1404 2900KV | GF 3028-3 à 16,8 V (4S), aussi en 5S et 6S | remplie |
| F1404 3800KV | GF 3016 et HQ 3x3x3 à 16 V (4S) | remplie |
| F1404 4600KV | GF 3016 et HQ 3x3x3 à 15,9 V (4S) | remplie |
| F1408-II 2800KV | GF 3028-3 à 16,8 V (4S), aussi en 5S et 6S | remplie |
| F1408-II 3950KV | GF 3028-3 à 16,8 V (4S) | remplie |
| P1804 2400KV | 76s-3 et GF 76-5 (76 mm) à 24 V (6S, KV bas) | remplie |
| P1804 3400KV | 76s-3 et GF 76-5 (76 mm) à 16,1 V (4S) | remplie |

### Non retenu
- **2,5 pouces pour les F1404** : annoncé, mais aucun essai à cette taille (PO).
- **2 pouces pour l'Aether 1404** : Rotorama écrit « smaller 2–4" drones », NewBeeDrone « 2.5 to 4-inch ». Seul le tableau du PO est appliqué.
- **5 pouces pour l'Aether 2006** : retenu, mais la page le limite aux ultralégers en 4S. Le filtre ne montre pas cette nuance.

### Recontrôle des versions (règle « Tableau de comparaison », 2026-12-26)
**16 pièces relues** : les 13 moteurs et les 3 batteries. Aucune erreur, aucun tableau de comparaison entre produits. 12 sont sur une page qui décrit plusieurs versions :
- **F1404, F1408-II, P1804** (7) : plage de la page, commune à tous les KV ; l'essai en 3 pouces est lu sous le nom de chaque KV.
- **SPEEDX2 1404 3000KV** : bloc « SPEEDX2 1404 3000KV Motor », « 3 inch – 4 inch ». Le « 2 inch – 3 inch » de la même page est dans un autre bloc.
- **ECO II 2004 3000KV** : ligne « 3000KV » ; les trois autres KV sont donnés pour 4 à 5 pouces.
- **Aether 1404 4600KV** : la phrase nomme le 4600KV ; la page vend aussi un 3000KV.
- **GEPRC 1100 4S et 6S** (2) : une phrase pour les deux.

## Contrôle avant / après
- Données comparées à la branche de départ : 13 pièces changées, uniquement leur champ `classes`.
- Chaque moteur essayé avec 3 hélices et 3 batteries (2S, 4S, 6S) : contrôles, rapport poussée/poids et temps de vol identiques avec les anciennes et les nouvelles classes. Donc aucun nouveau « ok ».
- Filtre par taille : chaque moteur sort pour ses tailles et pour aucune autre.

## Plages incomplètes hors 2 à 3 pouces
Vues au 041-12, complétées après la réponse du PO.

| Pièce | Classes avant | Texte de la page | Ajouté |
|---|---|---|---|
| [Tattu R-Line V5 6S 1050](https://genstattu.com/tattu-r-line-version-5-0-1050mah-6s-22-2v-150c-lipo-battery-pack-with-xt60-plug/) | 3,5, 3 | « ideal match for 3 to 5-inch FPV drones » | 5 |
| [GEPRC 4S LiHV 1100](https://geprc.com/product/geprc-1100mah-60c-100c-4-35v-lihv-battery-4s-6s/) | 3,5, 3 | « made for providing more power for 3-5 inch drone » | 5 |
| GEPRC 6S LiHV 1100, même page | 3,5, 3 | même texte | 5 |

### Réponse du PO (2026-12-26) [P]
**Oui pour les trois batteries** : leur page écrit ces tailles pour la pièce. Le VTX BETAFPV A03, d'abord accepté, est **retiré du ticket** après la QA du 041-12 : les tailles citées étaient dans les colonnes du M02 et du M03. Il reste en 3,5 pouces.
- 5 pouces en 6S 1050 et 1100 mAh : courant en course et en freestyle léger (avis de métier, sans source citée). En 4S 1100 : plutôt un quad léger, mais la page l'annonce.
- Ne pas étendre aux 4S sans taille écrite : la règle du 041-7 reste.

### Critères du PO
- [x] Seul le champ `classes` de ces trois pièces change ; citations relues dans la copie de leur propre page (GEPRC : une page pour la 4S et la 6S, « This battery » vaut pour les deux).
- [x] Contrôles, rapport et temps de vol identiques avant et après, sur un whoop et un 3,5 pouces.
- [x] Filtre : chaque pièce sort pour ses tailles et pour aucune autre.

## Points d'attention pour la revue
- Relire les citations des deux Aether 1505 et 2006 : le PO laissait la décision à la citation.
- Les F1404 3800 et 4600KV gardent 3,5 pouces sans essai à cette taille : décision du PO (« le 3,5 pouces reste partout »).

## Tests
- `tests/domaine/tailles-moteurs-041-17.test.ts` (nouveau) : classes figées, filtre, résultats identiques.
- `tests/domaine/plages-completees-041-17.test.ts` (nouveau) : même chose pour les trois batteries.
- `tests/domaine/catalogue-2-3-pouces-041-12.test.ts` : classes de ces trois batteries mises à jour.

### Comment tester
`npm ci`, `npx jest src/catalogue tests/domaine/tailles-moteurs-041-17.test.ts`, puis `npm run verifier`.

### Résultats
Le 2026-12-26 : 136 suites, 6 045 tests verts ; types, lint et export Android et iPhone sans erreur. `expo-doctor` non relancé, dépendances inchangées. Aucun essai sur appareil.

Après la réponse du PO, le même jour : 137 suites, 6 055 tests verts ; types et lint sans erreur. Export non relancé (données et tests seulement).

Avec le 041-12 corrigé et sans l’A03, le même jour : 137 suites, 6 082 tests verts ; types et lint sans erreur. Par rapport au 041-12 : 16 pièces changées, uniquement leurs classes.

## Revue + QA (2026-12-26)
**Verdict : VERT.** Rien de bloquant ni d'important. Relu sur les copies de pages, aucun site contacté.

### Vérifié
- **Données** : comparé au 041-12, 13 moteurs et 3 batteries changent, uniquement `classes`. A03 non touché, `versionCatalogue` inchangée.
- **16 citations** relues, avec la bonne version :
  - T-Motor : plage de la page, commune aux KV. Les essais en 3 pouces sont bien dans le tableau de chacun des sept KV, à la tension indiquée.
  - SPEEDX2 1404 : « 3 inch – 4 inch » est dans le bloc du 3000KV, « 2 inch – 3 inch » dans celui du 4600KV. La phrase générale « 2-inch-4-inch » passe après (règle du PO).
  - ECO II 2004 : « 3–5 in » est la ligne du 3000KV ; les trois autres sont en « 4–5 in ».
  - Aether 1505, Tattu 1050, GEPRC 1100 : conformes.
- **Aether 1404** : Rotorama dit « 2–4" », NewBeeDrone « 2.5 to 4-inch ». 2 pouces non ajouté, comme décidé par le PO.
- **Aether 2006** : la page dit bien « 5" ultralights with 4S batteries ». 5 pouces retenu, nuance écrite dans la fiche.
- **Calculs** : aucun fichier de calcul ne lit `classes`, et les tests comparent les résultats avant et après. Aucun « ok » nouveau.
- **Filtre** : chaque pièce sort pour ses tailles et pour aucune autre.

### Mineur
- **m1.** Le titre de NewBeeDrone annonce l'Aether 2006 « 6S For FPV 3.5inch-5inch », sans limite aux ultralégers en 4S. Il confirme le 5 pouces ; le 3 pouces repose sur Rotorama seul. Rien à changer.

### Contre-épreuves
4 sur 4 en échec comme attendu, puis annulées : contrôle rendu dépendant de la taille, filtre désactivé, 2 pouces ajouté à l'Aether 1404, 5 pouces retiré à la Tattu 1050.

### Tests
137 suites, 6 082 tests verts ; types, lint, export Android et iPhone sans erreur. `expo-doctor` non relancé, dépendances inchangées.

### Non vérifié
Essai sur appareil ; pages en ligne (copies du 2026-12-25 seulement).
