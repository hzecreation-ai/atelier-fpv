# BUG-009 — Données existantes du catalogue différentes de celles du fabricant

- Trouvé le 2026-12-25 pendant les lots 041-2 et 041-4, dont les sites de fabricants sont redevenus lisibles.
- Gravité : faible (moins de 1 g par quad), mais un chiffre faux décrédibilise le catalogue.
- Statut : **terminé** (2026-12-25), revue + QA verte
- Branche : `fix/BUG-009-poids-existants`

## Constat
| Pièce | Au catalogue | Chez le fabricant |
|---|---|---|
| `vtx-rush-tank-solo-1-6w` | 11,4 g (boutique) | 12 g |
| `vtx-hdzero-whoop-lite` | 4,5 g (boutique) | 4,9 g avec fils ou 4,6 g sans ; entraxe 25,5 mm publié |
| `chassis-axisflying-manta-5` | 133 g, sans réserve | 175 ± 5 g ; 173,5 g sur la balance, impressions montées (Squashed X), images 01 et 03 de https://www.axisflying.com/products/manta5-5inch-fpv-freestyle-squashed-x |
| `chassis-speedybee-master-5-v2` | 140 g, approché, **sans** TPU | environ 140 g « including hardware & TPU » ; entraxe moteur 16 mm publié (https://www.myfpvstore.com/quadcopter-frames/speedybee-master-5-v2-frame/). Deux boutiques se contredisent |
| Argus Eco 60A (ESC) | 13,5 g ou 15,7 g selon la page | 15,7 g sur sa page, 13,5 g sur celle de la pile |
| `recepteur-happymodel-es900-dual-rx` | marque « HappyModel » | « Happymodel » partout ailleurs |

Compléter avec les erreurs relevées dans les fiches 041-1 à 041-4.

**Manta 5** (PO, remplacé le 2026-12-25 par la réponse en fin de fiche) : la pièce reste, à 175 g. La première règle la passait en `retiree` si rien ne tranchait.

## Attendu
- [x] Chaque valeur est relue sur la page du fabricant avant d'être changée ; la source devient celle du fabricant. Exception : Master 5 V2, page du fabricant introuvable.
- [x] Une même marque s'écrit d'une seule façon dans tout le catalogue ; un test le vérifie.
- [x] Les identifiants ne changent pas : des builds et des sauvegardes y renvoient.
- [x] `npm run verifier` passe.

## Réalisation (2026-12-25)
| Pièce | Décision | Texte lu |
|---|---|---|
| `vtx-rush-tank-solo-1-6w` | 11,4 → **12 g**, source Rush, réserve `poids_sans_cable` | « Weight: 12g (without cable) » |
| `vtx-hdzero-whoop-lite` | 4,5 → **4,9 g** avec câbles, comme le Whoop V2 ; source HDZero ; 1-3S gardé, entraxe et tension absents | « 4.9 g (4.6 g w/o wires) », colonne « Whoop Lite » |
| `chassis-axisflying-manta-5` | 133 → **175 g**, réserves `poids_avec_tpu` et `poids_approche` (PO) | voir ci-dessous |
| `chassis-speedybee-master-5-v2` | **140 g** gardés ; réserve `poids_sans_tpu` enlevée, `poids_approche` seule ; entraxe moteur 16 mm ajouté (PO) | voir ci-dessous |
| `recepteur-happymodel-es900-dual-rx` | marque « Happymodel » | – |
| Argus Eco 60A | **non traité ici** : `esc.json` est au [BUG-011](BUG-011-courant-esc-existants.md). Contradiction 15,7 / 13,5 g notée dans sa remarque le 2026-12-27 (revue du 066), poids inchangé | – |

- **Manta 5** : les deux chiffres décrivent bien la même version. La [page source](https://www.axisflying.com/products/manta5-5inch-fpv-freestyle-1) écrit 133 g dans son texte et 175 ± 5 g sur son image « True X », avec le même empattement de 238 mm. La Squashed X donne aussi 175 ± 5 g, et 173,5 g sur la balance, impressions montées. Aucune page ne dit ce que comptent les 133 g.
- **Master 5 V2** : environ 140 g partout, mais « including non-3D printed parts » chez [Lumenier](https://www.lumenier.com/products/speedybee-master-5-v2-frame-kit), « including hardware & TPU » chez [MyFPVStore](https://www.myfpvstore.com/quadcopter-frames/speedybee-master-5-v2-frame/) et sans précision chez [HobbyRC](https://www.hobbyrc.co.uk/speedybee-master-5-frame). Le châssis n'est pas dans le plan du site de SpeedyBee.
- **Autres erreurs des fiches 041-1 à 041-4** : aucune autre à corriger (Nazgul XL5 : aucun écart).

### Points d'attention pour la revue
- **Whoop Lite** : dans le tableau de HDZero, l'entraxe et la tension ne sont écrits que pour le V2, la case du Lite est vide : champs laissés absents. 1-3S vient de la boutique.
- **Tank Solo** : Rush ne parle pas en S ; 2-8S reste celui de Pyrodrone, page non rouverte.
- **Manta 5 et Master 5 V2** : retirés dans un premier commit, remis ensuite sur décision du PO. Un build existant avec la Manta 5 gagne 42 g : son temps de vol baisse (quad BlackBird V4 des tests : 6,1 → 5,7 min).
- **À faire peser** par le pilote expérimenté, s'il les a : les deux châssis, avec et sans leurs pièces imprimées.
- Règle « deux poids pour la même version » ajoutée à `docs/catalogue.md` et au registre de `docs/sources.md`, en [P].

### Lecture des pages
`curl`, User-Agent `catalogue-reader/1.0 (automated AI assistant)`, `robots.txt` lu avant chaque site ; aucun refus. L'hébergeur des images d'Axisflying n'a pas de `robots.txt` (404). flywoo.net : aucune demande.

### Tests
- `tests/domaine/catalogue-bug-009.test.ts`, 5 tests ; première version rouge avant la correction : valeurs, réserves des deux châssis, écriture des marques dans tout le catalogue.
- `tests/domaine/catalogue-builds.test.ts` : poids, courant et temps du quad BlackBird V4 recalculés à la main avec 175 g.
- Après la décision du PO : types et lint sans erreur, **82 suites, 3 852 tests verts** (suite lancée seule, aucun dépassement de 5 s). `expo-doctor` et export : relancés avec la correction de I1, en fin de fiche.
- `versionCatalogue` : `2026.12.11` dans les neuf fichiers, après la revue.

Non vérifié sur appareil. CI non exécutée.

## Revue + QA (2026-12-25)

### Première partie : VTX, marque, portée (commit 91a097e)
**I1, important, corrigé. Whoop Lite : l'entraxe de 25,5 mm et les 3-12,6 V ne sont pas prouvés, à enlever.**
- Dans le tableau de HDZero, les cases « Mounting Pattern » et « Power Input » du Lite sont de vraies cases vides, ni fusionnées ni marquées « identique ». Ailleurs, la page n'écrit ces valeurs que pour le Whoop V2.
- « Identique au V2 » est vraisemblable (mêmes 29 x 29 mm intérieurs), mais reste une déduction. La page générale « HDZero Whoop » du site ne publie aucun de ces chiffres en texte.
- D'après la fiche, la boutique écrit « 25.5x25.2 », contradictoire ; page non rouverte par la QA.
- À faire : retirer `entraxe_mm`, `tension_min_v` et `tension_max_v`, garder 1-3S (boutique). La remarque « Entraxe et tension écrits une seule fois pour les deux modèles » est à remplacer : ils ne sont écrits que pour le V2. Adapter le test, qui exige aujourd'hui ces valeurs.
- Effet pour le pilote : aucun contrôle perdu. L'alimentation se vérifie avec 1-3S, et un entraxe de VTX absent n'est jamais réclamé.

| Pièce | Constat |
|---|---|
| Tank Solo | Conforme à Rush : « Weight: 12g (without cable) », 7-36 V. Réserve `poids_sans_cable` juste. 2-8S vient de Pyrodrone, non rouverte |
| Whoop Lite, poids | Conforme à HDZero, colonne du Lite : « 4.9 g (4.6 g w/o wires) ». Avec câbles, comme le Whoop V2 (5,4 g) |
| Marque | « Happymodel » partout ; aucune autre marque écrite de deux façons |
| Portée | Comparaison par script des neuf fichiers : cinq pièces changées, celles de la fiche. Identifiants, ordre et `versionCatalogue` (2026.12.10) inchangés |

- Types et lint sans erreur, 82 suites, 3 853 tests verts en même temps que l'export, `expo-doctor` 20/20, export réussi.
- Contre-épreuve : ancien poids du Tank Solo et ancienne marque remis dans les données, les tests concernés échouent ; annulée.
- Pages : rushfpv.net et hd-zero.com, `robots.txt` lu d'abord, client `catalogue-reader/1.0 (automated AI assistant)`, aucun refus. Aucune demande à flywoo.net.

## Manta 5 et Master 5 V2 : réponse du PO (2026-12-25) [P]
Les deux châssis restent au catalogue.

| Pièce | Poids | Réserves | `retiree` |
|---|---|---|---|
| `chassis-axisflying-manta-5` | **175 g** | `poids_avec_tpu`, `poids_approche` | à enlever |
| `chassis-speedybee-master-5-v2` | **140 g** | `poids_approche` seule | à enlever |

- **Manta 5** : l'image True X de la page source dit 175 ± 5 g. La Squashed X annonce le même poids et pèse 173,5 g sur la balance. Les 133 g ne sont confirmés par aucune pesée. Retirer la pièce laisserait 133 g dans les builds existants, donc un temps de vol trop optimiste ; se tromper de 42 g en trop est du côté prudent. `poids_avec_tpu` est déduit de la Squashed X.
- **Master 5 V2** : trois boutiques d'accord sur environ 140 g, en désaccord seulement sur ce que le poids compte. Ni « avec » ni « sans » TPU n'est prouvé. Risque restant accepté : quad un peu sous-estimé si le TPU n'est pas compté. Pas de `piece_arretee`.

Remarque exacte, Manta 5 :
> Poids contradictoire sur la page : 133 g dans le texte, 175 ± 5 g sur l'image de la même version (True X). 175 g retenu : même poids annoncé pour la Squashed X, pesée 173,5 g avec ses pièces imprimées. Pièces imprimées comprises : déduit de la Squashed X.

Remarque exacte, Master 5 V2 :
> Environ 140 g dans trois boutiques, page du fabricant introuvable. Contenu contradictoire : « including non-3D printed parts » chez Lumenier, « including hardware & TPU » chez MyFPVStore, sans précision chez HobbyRC. Entraxe moteur d'après MyFPVStore.

Règle à ajouter à `docs/catalogue.md` :
> **Deux poids pour la même version** : retenir celui qu'une pesée du fabricant confirme, même sur une version sœur annoncée au même poids, avec `poids_approche`. Si rien ne tranche, `retiree`. Si seul le contenu du poids est contradictoire (TPU, visserie), garder le poids avec `poids_approche`, sans code sur le contenu.

À faire : `chassis.json` (adresse de l'image True X dans les sources complémentaires de la Manta 5) ; tests (175 g, 140 g, réserves exactes, pas de `retiree`) ; fiche (tableau, règle « Manta 5 (PO) », points d'attention) ; `docs/sources.md`, règle en [P], « relu par un pro : non » ; faire peser les deux châssis par le pilote expérimenté s'il les a.

## Revue + QA : châssis et verdict d'ensemble (2026-12-25)

**Verdict : rouge, pour I1 seulement** (Whoop Lite, première partie ci-dessus) : l'entraxe et la tension sont encore dans les données. Tout le reste est bon. Travail relu : commits 91a097e et 7ddbeeb. Ni code ni données modifiés par la QA.

### Châssis (commit 7ddbeeb)
| Point | Constat |
|---|---|
| Manta 5 | 175 g, `poids_avec_tpu` et `poids_approche`, plus de `retiree`. Relu à la source : « Weight: 133g » dans le texte, « 175±5g » sur l'image True X, dont l'adresse est dans les sources et bien sur la page ; Squashed X à « 175±5g », 173,5 g sur la balance, pièces imprimées montées |
| Master 5 V2 | 140 g, `poids_approche` seule, plus de `retiree`. Relu : « About 140g (including non-3D printed parts) » chez Lumenier, « (including hardware & TPU) » et 16 x 16 mm chez MyFPVStore, « ~140g » chez HobbyRC |
| Remarques | Identiques mot pour mot à la réponse du PO, comparées par script |
| Règle | Identique dans `docs/catalogue.md` ; registre de `docs/sources.md` à jour, en [P], relu par un pro : non |

### Quad BlackBird V4, recalculé par la QA depuis les données
- Poids : 175 + 138,96 + 16,8 + 14,9 + 8,1 + 212 + 8,5 + 17,5 + 0,7 = **592,46 g**, soit 148,115 g par moteur.
- Courant : 3,94 x 148,115 / 374,6 = **1,5579 A** par moteur ; c'est notre 1,55785 à l'arrondi près.
- Temps : 1,48 Ah x 80 % / (1,5579 x 4 x 2) x 60 = **5,70 min** ; haut de la fourchette x 1,3 = **7,41 min**.

### Tests, sur l'ensemble
- Types et lint sans erreur, **82 suites, 3 852 tests verts** en même temps que l'export, aucun dépassement de 5 s ; `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.
- Contre-épreuve : Manta 5 remise à 133 g, 3 tests échouent ; annulée.

### Pour repasser au vert
Appliquer I1 : trois champs, la remarque et le test du Whoop Lite, puis la ligne du tableau de réalisation et le point d'attention de cette fiche.

### Lecture des pages
`robots.txt` lu d'abord partout, même client, aucun refus, aucune règle visant les robots d'IA. L'hébergeur des images d'Axisflying n'en a pas (404). Aucune demande à flywoo.net.

### Non vérifié
Pyrodrone (2-8S du Tank Solo) et WebleedFPV (1-3S du Whoop Lite), non rouvertes. Appareil et CI.

### Correction de I1 (2026-12-25)
Les trois champs du Whoop Lite sont retirés, la remarque, le test et les deux passages de la fiche sont corrigés. Correction contrôlée par le chef de projet avant la fusion, sans nouvelle passe de QA.

Types et lint sans erreur, **82 suites, 3 852 tests verts** (suite lancée seule), `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.
