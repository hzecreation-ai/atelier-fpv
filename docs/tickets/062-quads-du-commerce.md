# 062 — Relevé : quads vendus tout montés, face à la règle de décharge

- Relevé du 2026-12-26, demandé par le porteur : « on peut voir des builds déjà faits, qui se vendent sur les sites, pour voir leur config et déduire si la règle est ok ou pas ».
- Ticket : `062-alerte-decharge.md`. Règle vérifiée : orange si capacité × C < 4 × courant du moteur à plein gaz.

## Réponse courte
**Le relevé ne montre pas que la règle est fausse, et ne prouve pas qu'elle est juste.** Aucun des quads 5 pouces lus ne publie le C de sa batterie conseillée. On ne peut donc pas dire combien déclencheraient l'alerte « avec la batterie conseillée », seulement combien selon le C supposé.

Sur **13 montages 5 pouces en 6S** (11 quads, dont deux avec deux moteurs au choix) :

| C supposé | Alertes, plus petite capacité conseillée | Alertes, plus grande capacité conseillée | Sous 80 %, petite et grande (palier du 062a) |
|---|---|---|---|
| 100C | 9 sur 13 | 4 sur 13 | 6 et 2 |
| 120C | 6 sur 13 | 2 sur 13 | 3 et 0 |
| 150C | 3 sur 13 | 0 sur 13 | 0 et 0 |

- **Le résultat dépend surtout de la capacité et du C.** À 120C, avec la plus petite batterie conseillée, près d'un montage sur deux est en alerte ; avec la plus grande, seul le GEPRC Racer l'est, avec ses deux moteurs.
- **iFlight** conseille une 1550 mAh sans C. La seule Fullsend 6S 1550 mAh de sa boutique est une 150C : si c'est elle, aucun de ses cinq quads n'est en alerte (rapport de 1,46 à 1,65). C'est une déduction : l'option ne donne pas son C. Trois de ces quads sont pesés avec une 1480 mAh et un avec une 1400 : il faudrait alors 96C à 101C.
- **Seul C publié** : le CineLog35 V2 (3,5 pouces), avec une Storm 6S 1300 mAh 120C. 156 A contre 140 A, rapport 1,12 : pas d'alerte. Mais la fiche de cette batterie donne 120C comme un maximum, donc notre catalogue n'a pas de C et l'appli répond « non vérifié ».
- **Pour le 062a** : à 120C, le palier à 80 % retirerait la moitié des alertes (6 → 3) sur les petites capacités. Il garderait le Racer et, de justesse, la Manta 5 SE en AE2505 (0,79).

## Montages relevés
Écrit sur la page de chaque quad, lue le 2026-12-26. Capacités en mAh. « En option » : proposée sous « Battery Recommendation » au moment de l'achat.

| Quad | Moteur | Hélice | ESC | Batterie conseillée (C non écrit, sauf en gras) |
|---|---|---|---|---|
| [iFlight TITAN X5 O4](https://shop.iflight.com/TITAN-X5-O4-6S-HD-RTF-Pro4095) | VYRO 2208 1950KV | HQProp J35 | Borg 60R | 6S 1550 en option |
| [iFlight Nazgul Evoque F5 V3](https://shop.iflight.com/Nazgul-Evoque-F5-V3-RTF-N3-Pro2400) | XING2 2207 1750KV | Nazgul F5 | Borg Mini 60 | 6S 1550 en option |
| [iFlight Nazgul Evoque F5 V2 O4](https://shop.iflight.com/Nazgul-Evoque-F5-V2-6S-O4-HD-Pro2260) | XING2 2207 1750KV | Nazgul F5 | BLITZ Mini E55, 55 A | 6S 1550 en option |
| [iFlight Nazgul XL5 ECO](https://shop.iflight.com/Nazgul-XL5-ECO-6S-Pro2193) | XING-E Pro 2207 1800KV | Nazgul F5 | BLITZ E55, 55 A | 6S 1550 en option |
| [iFlight Nazgul DC5 ECO O4](https://shop.iflight.com/Nazgul-DC5-ECO-6S-O4-HD-Pro2263) | XING-E Pro 2207 1800KV | Nazgul F5 | BLITZ E55 | 6S 1550 en option |
| [GEPRC Vapor-D5 O4 Pro](https://geprc.com/product/geprc-vapor-d5-o4-pro-wtfpv-drone/) | SPEEDX2 2207E 1960KV | Gemfan 5136 | TAKER H60_BLS, 60 A | 6S 1550 à 2200 |
| [GEPRC Vapor-X5 O4 Pro](https://geprc.com/product/geprc-vapor-x5-o4-pro-wtfpv-drone/) | SPEEDX2 2207E 1960KV | Gemfan 5136 | TAKER H60_BLS, 60 A | 6S 1550 à 2200 |
| [GEPRC Racer, moteur GEPRC](https://geprc.com/product/geprc-racer-fpv-racing-drone/) | SPEEDX2 2207 2050KV | Gemfan 51366 | TAKER E55A, 55 A | 6S 1300 à 1500 |
| [GEPRC Racer, moteur T-Motor](https://geprc.com/product/geprc-racer-fpv-racing-drone/) | F60PROV 2020KV | Gemfan 51466 | TAKER E55A, 55 A | 6S 1300 à 1500 |
| [Axisflying Manta 5 Pro](https://www.axisflying.com/products/manta5-pro) | C227 1960KV | 5.1x3.8x3, marque non écrite | 55 A Mini | 6S 1300 à 1800 |
| [Axisflying Manta 5 SE V2, Squashed X](https://www.axisflying.com/products/manta-5-se-v2-squeshed-x-h743-fc) | AE2207 V2 1960KV | BB39 ou R29 | Argus ECO, 60 A | 6S 1050 à 1550 |
| [Axisflying Manta 5 SE V2, DC](https://www.axisflying.com/products/manta-5-se-v2-squeshed-x-h743-fc) | AE2505 1750KV | BB39 ou R29 | Argus ECO, 60 A | 6S 1050 à 1550 |
| [Axisflying Bando 5](https://www.axisflying.com/products/bando-5-inch-fpv-sturdy-racing-freestyle) | BANDO 2207.5 1960KV | HQ R37 | 32 bits, ampérage non écrit | 6S 1300 à 1800 |
| [Axisflying Cineon C35 V3 (3,5 pouces)](https://www.axisflying.com/products/cineon-c35v3-35inch-cinewhoop-cinematic-drone) | C206 1960KV | HQ DT90MMX4 | AIO 45 A | 6S 1050 à 2200 |
| [GEPRC CineLog35 V2 (3,5 pouces)](https://geprc.com/product/geprc-cinelog35-v2-hd-o3-fpv-drone/) | SPEEDX2 2105.5 2650KV | HQProp D-T90MM | AIO 45 A | Storm 6S 1300 **120C** ; plage 1050 à 1300 |


## Calcul
- Courant à plein gaz d'un moteur, pris dans notre catalogue : essai avec la même hélice, sinon la fiche, comme l'appli.
- Rapport = capacité × C ÷ 4 moteurs. **En gras : sous 1, donc alerte.** Deux valeurs : plus petite, puis plus grande capacité conseillée.
- 100C, 120C et 150C sont des **hypothèses**, pas des valeurs publiées. Au-dessus de 1, l'appli peut encore répondre « non vérifié » pour une autre raison (hélice).

| Quad | A par moteur | A, 4 moteurs | C minimal exigé | à 100C | à 120C | à 150C |
|---|---|---|---|---|---|---|
| iFlight TITAN X5 O4 | 39,71 (essai, même hélice) | 159 | 103C | **0,98** | 1,17 | 1,46 |
| iFlight Nazgul Evoque F5 V3 | 35,46 (essai, même hélice) | 142 | 92C | 1,09 | 1,31 | 1,64 |
| iFlight Nazgul Evoque F5 V2 O4 | 35,46 (essai, même hélice) | 142 | 92C | 1,09 | 1,31 | 1,64 |
| iFlight Nazgul XL5 ECO | 35,22 (fiche) | 141 | 91C | 1,10 | 1,32 | 1,65 |
| iFlight Nazgul DC5 ECO O4 | 35,22 (fiche) | 141 | 91C | 1,10 | 1,32 | 1,65 |
| GEPRC Vapor-D5 O4 Pro | 44,57 (fiche) | 178 | 116C à 82C | **0,87** à 1,23 | 1,04 à 1,48 | 1,30 à 1,85 |
| GEPRC Vapor-X5 O4 Pro | 44,57 (fiche) | 178 | 116C à 82C | **0,87** à 1,23 | 1,04 à 1,48 | 1,30 à 1,85 |
| GEPRC Racer, moteur GEPRC | 56,00 (fiche, égale à l’essai en 51466) | 224 | 173C à 150C | **0,58** à **0,67** | **0,70** à **0,80** | **0,87** à 1,00 |
| GEPRC Racer, moteur T-Motor | 51,10 (essai, même hélice) | 204 | 158C à 137C | **0,64** à **0,73** | **0,76** à **0,88** | **0,95** à 1,10 |
| Axisflying Manta 5 Pro | 42,74 (fiche) | 171 | 132C à 95C | **0,76** à 1,05 | **0,91** à 1,26 | 1,14 à 1,58 |
| Axisflying Manta 5 SE V2, Squashed X | 38,65 (fiche) | 155 | 148C à 100C | **0,68** à 1,00 | **0,82** à 1,20 | 1,02 à 1,50 |
| Axisflying Manta 5 SE V2, DC | 39,82 (fiche) | 159 | 152C à 103C | **0,66** à **0,97** | **0,79** à 1,17 | **0,99** à 1,46 |
| Axisflying Bando 5 | 42,81 (fiche de l’AF2207.5 1960KV) | 171 | 132C à 96C | **0,76** à 1,05 | **0,91** à 1,26 | 1,14 à 1,58 |
| Axisflying Cineon C35 V3 | 19,90 (fiche du C206 V1) | 80 | 76C à 37C | 1,32 à 2,76 | 1,58 à 3,32 | 1,98 à 4,15 |
| GEPRC CineLog35 V2 | 34,90 (fiche) | 140 | 133C à 108C | **0,75** à **0,93** | **0,90** à 1,12 | 1,13 à 1,40 |

### Courants moins sûrs
- **Bando 5** : « BANDO 2207.5 1960KV » rapproché de l'AF2207.5 1960KV. La page ne dit pas que c'est le même moteur.
- **Cineon C35 V3** : « C206-1960KV » sans version, rapproché du C206 V1. Sa fiche vaut pour trois pales, le quad en a quatre : courant sans doute sous-estimé.
- **CineLog35 V2** : les 34,9 A de la fiche viennent d'un essai à 16 V avec une hélice de 6 pouces, pas de ce montage.
- **Manta 5 SE en AE2505** : la fiche (39,82 A) vaut pour une hélice de 6 pouces. Avec une 5,1 pouces, l'essai donne 35,68 A : C minimal de 136C à 93C, et 0,88 au lieu de 0,79 à 120C.
- **Racer** : « 51366 » sans version. Le courant de la fiche est celui de l'essai en 51466.

## Quads lus mais non calculés
| Quad | Batterie conseillée | Ce qui manque |
|---|---|---|
| GEPRC MARK5 O4 Pro [DC](https://geprc.com/product/geprc-mark5-o4-pro-dc-wtfpv-drone/) et [Wide X](https://geprc.com/product/geprc-mark5-o4-pro-wide-x-wtfpv-drone/) : SPEEDX2 2107.5 1960KV, Gemfan 5136, ESC 50 A | 6S 1050 à 1550, sans C | moteur absent du catalogue |
| [GEPRC MARK5 HD](https://geprc.com/product/geprc-mark5-hd-dji-air-unit-fpv-drone/) : même moteur, HQ Ethix S5, ESC 50 A | Storm 6S 1400 ; plage 1050 à 1550, sans C | moteur absent du catalogue |
| [iFlight Mach R5 Ultra Trainer](https://shop.iflight.com/Mach-R5-Ultra-Trainer-6S-Pro3841) : R5 2207 2100KV, Nazgul R5 V2, Borg 60RS | aucune ; pesé avec une 6S 1550 | moteur absent du catalogue |
| [Axisflying Vertex 5](https://www.axisflying.com/products/vertex-5-1) | « 6S LiPo HV » | moteur, hélice, capacité et C |
| Axisflying MANTA 5 [DC](https://www.axisflying.com/products/manta5-deadcat-dc-dji-o4-lite) et [Squashed X](https://www.axisflying.com/products/manta5-squashed-x-ture-x-dji-o4-pro) | 4S/6S 1050 à 1500 pour la DC, rien pour l'autre | moteur |

## Limites
- **Une config vendue montre l'usage. Elle ne prouve pas que la batterie n'est pas malmenée** : elle peut chauffer, gonfler ou s'user vite sans que la page le dise.
- **Le vendeur a intérêt à vendre**, et aucune page n'explique comment sa batterie a été choisie.
- L'absence du C est en soi une information : ces fabricants laissent le pilote le choisir.
- Trois marques, 13 montages : trop peu pour une statistique. Les Vapor D5 et X5, comme les Nazgul, partagent moteur et batterie et comptent chacun.
- Le courant est mesuré sur banc et le C est annoncé par le vendeur : les deux ont leur propre erreur (voir `062-alerte-decharge.md`).

## Lecture
25 pages, plafond atteint, sans compter les trois `robots.txt` : 4 plans de site, 20 pages de quads, 1 page absente. `robots.txt` lus d'abord et respectés, 11 s au moins entre deux pages d'un même site, adresses prises dans les plans de site. Aucun site n'a refusé. La page iFlight CineFlow5 a répondu 404 (page absente) : lecture d'iFlight arrêtée là par prudence, donc pas de TITAN X3 en 3 pouces.
