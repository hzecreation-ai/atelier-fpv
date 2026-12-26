# 050 — Catalogue : hélices citées par nos essais et moteurs à fil court

- Taille : S — Écran : non (un texte de réserve en plus sur la fiche pièce) — US : CAT-1 (D17, D21).
- Dépend de : 041-6, 041-8, 041-9, 041-13, 048, fusionnés.
- Branche : `feature/050-helices-moteurs`
- Statut : **en revue** (2026-12-26)

## But
Saisir les essais de poussée laissés de côté faute d'hélice, et ajouter les moteurs dont le poids est publié avec des fils courts, avec une réserve qui le dit au pilote.

Décisions du PO : fiches 041-8 (réponses 1 et 4), 041-9 (réponse 3) et 041-13 (réponse 4).

| Clé | Texte du PO |
|---|---|
| `cat.reserve.poids_fil_court` | Poids publié avec des fils courts. Avec des fils plus longs, chaque moteur pèsera un peu plus. |

## Critères d'acceptation
- [x] T5143S au catalogue, avec dimensions, poids et nombre de pales lus sur une page.
- [x] Essais saisis seulement avec une hélice du catalogue, contrôlés point par point, sans rapport constant avec un autre essai.
- [x] Réserve `poids_fil_court` : moteurs seulement, jamais avec `poids_sans_cable`, texte exact du PO.
- [x] Chaque moteur ajouté : page qui écrit elle-même « fils courts », taille citée, aucun poids avec fils complets trouvé.
- [x] `versionCatalogue` et `reference-v1.json` inchangés.

## Réalisation (2026-12-26)
**Hors ligne** : aucun site contacté. Tout vient des copies de pages et d'images des lots 041-6, 041-8, 041-9 et 041-13.

### Hélice ajoutée (1)
[T-Motor T5143S](https://newbeedrone.com/products/t-motor-t5143s-fpv-propeller) : « Length: 5.1" », « Pitch: 4.3" », « Weight: 4.1g », étiquette « 3 Blades ».

Les autres hélices demandées étaient déjà au catalogue depuis le 041-6 : HQ Racing R36, HQ Racing R35 V2, Gemfan Freestyle 3S et 4S.

### Essais ajoutés (24 tableaux, 143 points, 21 moteurs)
| Hélice de l'essai | Moteurs | Tableaux |
|---|---|---|
| T5143S-3 | F40PRO V (2), Slatts (2), P22.6-7 (2), P2207 V3 (4), Velox V3 2207 (4) et 2306 (3) | 17 |
| HQR 35-3 | F60PRO V-LV (2) | 2 |
| GF F3S, GF F4S, HQ R36 | E3 2207 2100KV | 3 |
| GF F3-3, GF F4-3 | Spark 2306.5 1950KV | 2 |

- **17 et non 16** : le Velox V3 2207 1750KV, plus ancien au catalogue, a son essai T5143S sur la même page. Ajouté aussi.
- **F3S et F4S** : les pages Gemfan Freestyle 3S et 4S écrivent « F3S-3 » et « F4S-3 ». Le Spark écrit « F3-3 » et « F4-3 » : réserve `helice_rapprochee`.
- **HQR 35-3** : la page HQProp nomme la R35 V2 « 5135V2 (R35V2) ». Version non précisée par T-Motor : réserve `helice_rapprochee`.
- **Mêmes dimensions** : la Freestyle 4S, la R36 et la Gemfan 51466 font toutes 5,1 x 3,6 x 3. L'appli retient alors l'essai le plus faible (règle du 002). Les essais F4S et F4-3 sont saisis, mais ne changent donc aucun résultat aujourd'hui.

### Moteurs ajoutés (6)
| Moteur | Poids, texte de la page | Taille, texte de la page | Classes |
|---|---|---|---|
| [Foxeer Datura 2105.5 3650KV](https://www.rotorama.com/product/foxeer-datura-2105-5-3650kv) | « 20g (s krátkými kabely) », avec des câbles courts | « 3-3.5" Cinewhoops, powerful 4" copters or 5" ultralights » | 3, 3,5 et 5 |
| [AOS Supernova 1404 4000KV](https://newbeedrone.com/products/rcinpower-aos-supernova-1404-4000kv) | « 10.2g (with 3cm cable) » | « Recommended Prop Size: 2.5–4" » | 2,5, 3 et 3,5 |
| [XING 1303 5000KV](https://shop.iflight.com/xing-1303-5000kv-fpv-micro-motor-pro1292) | « only 6.5g on short wires » | aucune (« 3~4S brushless whoop drone ») | 2, 2,5 et 3, comme le Flash 1303.5 et le Sub250 1304 |
| [GTS V3 1404.6 Plus 3850KV](https://newbeedrone.com/products/rcinpower-gts-v3-1404-6-3850kv-red-black) | « 9g (with 3cm cable) » | « 4S 2.5–3" / 3S 4" » | 2,5 et 3 |
| [AOS Supernova 2207 1980KV](https://www.rotorama.com/product/rcinpower-aos-supernova-2207-1980kv) | « 31g (2cm cable) » | aucune | 5, comme les autres 2207 |
| [Vanover V3 2207 2060KV](https://www.rotorama.com/product/rcinpower-vanover-v3-2207-2060kv) | « 31g (2cm cable) » | aucune | 5, comme les autres 2207 |

Les deux derniers sont ceux déjà prévus par le PO au 041-8. Pour les deux, la fiche RCinPower écrit aussi « 31 (2cm Wire) ».

**Poids avec fils complets** : cherché dans toutes les copies, y compris les listes de boutiques. Aucun trouvé. Les pages non lues sont listées plus bas.

### Données absentes
| Donnée | Pièces | Raison |
|---|---|---|
| Essais et courant maximal | Supernova 2207 1980KV, Vanover V3 | voir « Essais refusés » |
| Courant maximal, essais | Datura, Supernova 1404, GTS V3 1404.6 | non publiés |
| Essais | XING 1303 | publiés seulement en image, sans copie |
| Plage S | Datura | non publiée |
| Taille du stator | Supernova 1404 | 1404 dans le nom, 1404.5 dans la fiche |

### Essais refusés
- **AOS Supernova 2207 1980KV et Vanover V3 2060KV** : leurs poussées ont un rapport constant (1,020 à 1,022) à 19 points sur 20, pour cinq hélices et deux tensions ; le dernier est à 1,011. Les courants suivent le même rapport. Un des deux au moins est calculé, et rien ne dit lequel. Aucun des deux n'est saisi, ni leur courant maximal (61 et 59,5 A).
- **E3 2207 2100KV, « T5143 »** : sans le « S ». Rien ne prouve que ce soit la même hélice.
- **T5146, T5147, P49436, HQ MCK, AVAN5026** : pas ou dimensions absents des copies.

### Contrôle
- Tableaux en texte (T-Motor, Emax) : extraits par les lecteurs du 041-8. Tension × courant comparé à la puissance publiée : moins de 3 % d'écart, sauf un point à 1 A (arrondi). Spark : 16 points relevés à la main sur l'image, comparés à la puissance imprimée.
- **Rapports constants** : chaque essai ajouté comparé à tous ceux du catalogue, en poussée et en courant. Aucun n'est proportionnel dans les deux.
- **Spark, F3-3** : deux régimes imprimés baissent quand les gaz montent (60 et 100 %). Poussée, courant et puissance restent cohérents : tableau gardé, le régime n'est pas saisi.
- **Avant / après** : 37 018 montages (223 moteurs, 83 hélices, 2 batteries) recalculés. Seuls les 21 moteurs complétés changent.
  - Rapport et temps de vol : « manquante » ou repli remplacés par une valeur approchée ou exacte.
  - ESC et décharge : des « ok » deviennent « non vérifié » avec des hélices plus gourmandes que la T5143S. À l'inverse, des « non vérifié » deviennent « ok » (surtout P22.6-7), car la règle du BUG-007 dispose d'une mesure plus proche. Aucun « ok » ne vient d'une donnée absente.

### Tests existants modifiés
- `catalogue-moteurs-5-pouces.test.ts` : sommes des tableaux ajoutés ; E3 2207 2100KV retiré de la liste sans tableau.
- `catalogue-moteurs-51466.test.ts`, « aucun essai ne répète les mesures » : trois courants égaux **et** la moitié des points. Trois courants arrondis à 0,1 A coïncidaient par hasard sur 9 points (P22.6-7), avec des poussées toutes différentes.
- `catalogue-moteurs-2-3-pouces.test.ts`, « copie à un facteur près » : poussée **et** courant proportionnels. La poussée seule l'était par hasard entre le P2207 V3 1750KV et le C206 V1, sur quatre points. Le cas du F2203.5 3550KV serait toujours refusé (écarts de 1,0000 et 1,0016).

### Points d'attention pour la revue
- **Wasp Major V2 1980KV, déjà au catalogue (041-8), non modifié** : ses essais sont dans un rapport constant avec ceux du 2100KV (1,055 à 1,057, sur 16 points de 4 hélices communes), et ceux en 5S avec ceux en 6S (environ 24/21). Même défaut que la Supernova. Question au PO.
- **Datura en 5 pouces** : annoncé par la page, mais son KV est au-dessus du repère en 5 pouces. Le contrôle KV le signale.
- **GTS V3 1404.6** : plage 3S à 4S déduite des montages conseillés, avec `s_max_deduit`.

### Pages à lire (accord du porteur demandé)
| Page | À relever |
|---|---|
| hqprop.com, R35 d'origine | diamètre et pas, pour confirmer le rapprochement |
| hqprop.com, MCK | pas |
| page T-Motor ou boutique de la T5143 sans « S » ; T5146, T5147, P49436 | diamètre, pas, poids |
| pyrodrone.com, Supernova 2207 1980KV, XING 1303 et GTS V3 1404.6 | poids avec fils complets |
| foxeer.com, Datura 2105.5 | poids avec fils, plage S, courant |
| shop.iflight.com, XING 1303, image « TEST REPORT » | essais |

gfprops.com : rien à relire pour ce ticket.

### Questions au PO
1. **Wasp Major V2 1980KV** : retirer ses deux tableaux et son courant maximal ? Proposition : oui, comme pour le F2203.5 3550KV, dans un petit correctif.
2. **R35 V2 pour « HQR 35-3 »** : accepter le rapprochement avec réserve ? Proposition : oui, comme la 51466 V2 au 039.
3. **XING 1303 en 2, 2,5 et 3 pouces**, sans taille annoncée. Proposition : garder.
4. **Datura en 5 pouces**, annoncé « ultralights ». Proposition : garder, le contrôle KV prévient.

### Tests
`tests/domaine/catalogue-helices-fil-court-050.test.ts`, plus les cas de la réserve dans `src/catalogue/verification.test.ts`.

### Comment tester
`npm ci`, `npx jest src/catalogue tests/domaine`, puis `npm run verifier`.

### Résultats
**138 suites, 6 146 tests verts** (`--maxWorkers=2`), types, lint sans cache et export Android et iOS réussis. Ensuite, seules deux remarques du catalogue et cette fiche ont été corrigées ; tests du catalogue relancés, verts. `expo-doctor` non lancé.

Non vérifié sur appareil : la réserve s'affiche par le composant existant de la fiche pièce. CI non exécutée.
