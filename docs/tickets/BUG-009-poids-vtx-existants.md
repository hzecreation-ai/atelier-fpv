# BUG-009 — Données existantes du catalogue différentes de celles du fabricant

- Trouvé le 2026-12-25 pendant les lots 041-2 et 041-4, dont les sites de fabricants sont redevenus lisibles.
- Gravité : faible (moins de 1 g par quad), mais un chiffre faux décrédibilise le catalogue.
- Statut : à faire, **après la fusion des lots 041-1 à 041-4** (mêmes fichiers)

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
- [ ] Chaque valeur est relue sur la page du fabricant avant d'être changée ; la source devient celle du fabricant.
- [ ] Une même marque s'écrit d'une seule façon dans tout le catalogue ; un test le vérifie.
- [ ] Les identifiants ne changent pas : des builds et des sauvegardes y renvoient.
- [ ] `npm run verifier` passe.
