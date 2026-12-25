# BUG-009 — Données existantes du catalogue différentes de celles du fabricant

- Trouvé le 2026-12-25 pendant les lots 041-2 et 041-4, dont les sites de fabricants sont redevenus lisibles.
- Gravité : faible (moins de 1 g par quad), mais un chiffre faux décrédibilise le catalogue.
- Statut : **en revue** (2026-12-25)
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

**Manta 5** (PO) : TBS annonce aussi 133 g, peut-être sans TPU. Vérifier d'abord que les deux chiffres décrivent la même version. Si oui et que rien ne tranche, la pièce passe en `retiree` ; elle n'est pas corrigée au hasard.

## Attendu
- [x] Chaque valeur est relue sur la page du fabricant avant d'être changée ; la source devient celle du fabricant. Exception : Master 5 V2, page du fabricant introuvable.
- [x] Une même marque s'écrit d'une seule façon dans tout le catalogue ; un test le vérifie.
- [x] Les identifiants ne changent pas : des builds et des sauvegardes y renvoient.
- [x] `npm run verifier` passe.

## Réalisation (2026-12-25)
| Pièce | Décision | Texte lu |
|---|---|---|
| `vtx-rush-tank-solo-1-6w` | 11,4 → **12 g**, source Rush, réserve `poids_sans_cable` | « Weight: 12g (without cable) » |
| `vtx-hdzero-whoop-lite` | 4,5 → **4,9 g** avec câbles, comme le Whoop V2 ; source HDZero ; entraxe 25,5 mm et 3-12,6 V ajoutés | « 4.9 g (4.6 g w/o wires) », colonne « Whoop Lite » |
| `chassis-axisflying-manta-5` | **`retiree`**, valeurs inchangées | voir ci-dessous |
| `chassis-speedybee-master-5-v2` | **`retiree`** ; réserve `poids_sans_tpu` enlevée, entraxe moteur 16 mm ajouté | voir ci-dessous |
| `recepteur-happymodel-es900-dual-rx` | marque « Happymodel » | – |
| Argus Eco 60A | **non traité ici** : `esc.json` est au [BUG-011](BUG-011-courant-esc-existants.md). Contradiction 15,7 / 13,5 g à noter dans sa remarque | – |

- **Manta 5** : les deux chiffres décrivent bien la même version. La [page source](https://www.axisflying.com/products/manta5-5inch-fpv-freestyle-1) écrit 133 g dans son texte et 175 ± 5 g sur son image « True X », avec le même empattement de 238 mm. La Squashed X donne aussi 175 ± 5 g, et 173,5 g sur la balance, impressions montées. Aucune page ne dit ce que comptent les 133 g.
- **Master 5 V2** : environ 140 g partout, mais « including non-3D printed parts » chez [Lumenier](https://www.lumenier.com/products/speedybee-master-5-v2-frame-kit), « including hardware & TPU » chez [MyFPVStore](https://www.myfpvstore.com/quadcopter-frames/speedybee-master-5-v2-frame/) et sans précision chez [HobbyRC](https://www.hobbyrc.co.uk/speedybee-master-5-frame). Le châssis n'est pas dans le plan du site de SpeedyBee.
- **Autres erreurs des fiches 041-1 à 041-4** : aucune autre à corriger (Nazgul XL5 : aucun écart).

### Points d'attention pour la revue
- **Whoop Lite** : dans le tableau de HDZero, l'entraxe et la tension ne sont écrits que pour le V2, la case du Lite est vide. Lu comme « identique » : c'est notre déduction, appuyée par la boutique (1-3S, « 25.5x25.2 »).
- **Tank Solo** : Rush ne parle pas en S ; 2-8S reste celui de Pyrodrone, page non rouverte.
- **Au choix du PO** : remettre plus tard la Manta 5 à 175 g avec `poids_avec_tpu`, d'après la balance, et le Master 5 V2 à 140 g sans rien dire du TPU. Un retrait s'annule en enlevant `retiree`.
- Pièces retirées : absentes de la recherche ; un build existant les garde, avec leur ancien poids et la mention « Retirée ».

### Lecture des pages
`curl`, User-Agent `catalogue-reader/1.0 (automated AI assistant)`, `robots.txt` lu avant chaque site ; aucun refus. L'hébergeur des images d'Axisflying n'a pas de `robots.txt` (404). flywoo.net : aucune demande.

### Tests
- `tests/domaine/catalogue-bug-009.test.ts`, 6 tests, rouges avant la correction : valeurs, retraits, écriture des marques dans tout le catalogue.
- Types et lint sans erreur, **82 suites, 3 853 tests verts** (suite lancée seule, aucun dépassement de 5 s), `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.
- `versionCatalogue` non changé : à faire à la fusion.

Non vérifié sur appareil. CI non exécutée.

## Revue + QA (2026-12-25)

### Première partie : VTX, marque, portée (commit 91a097e)
**I1, important. Whoop Lite : l'entraxe de 25,5 mm et les 3-12,6 V ne sont pas prouvés, à enlever.**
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
