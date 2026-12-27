# BUG-011 — Courant des ESC déjà au catalogue : prouvé continu, par moteur ?

- Trouvé le 2026-12-25 pendant le lot 041-1.
- Gravité : à confirmer en fin de relecture ; 16 courants ne suivaient pas la règle (2 ESC, 14 cartes). Un courant de pointe ou un total pris pour un courant continu par moteur donnerait un faux « ok » au contrôle de l'ESC.
- Statut : **terminé** (2026-12-27), revue + QA verte des trois parties. Les deux premières sont fusionnées dans `develop` avec le 066 ; la troisième (10 dernières cartes) est à fusionner. Deux cartes introuvables restent sans courant ni chiffre — **Non vérifié sur appareil**
- Dépend de : fusion du 041-1

## Constat
Le lot 041-1 a fixé une règle plus précise (`docs/catalogue.md`, ligne « ESC » ; réponse du PO dans [041-1](041-1-esc.md)). Les 26 ESC et les 28 cartes avec ESC intégré saisis avant n'ont pas été relus avec elle. Aucune erreur n'est établie à ce jour.

## Attendu
- [ ] Chaque page est relue avec cette seule question : ce courant est-il écrit continu, et par moteur ? Tableau ci-dessous complété avec le **texte exact cité**.
- [ ] **ESC seul** : « par moteur » non écrit est accepté entre 30 et 80 A et jusqu'à 8 A/g [P].
- [ ] **Carte avec ESC intégré** : « par moteur » doit être écrit. Sinon, courant absent et code `courant_esc_ambigu`.
- [ ] **Rien n'est retiré avant la relecture de sa page.** Page illisible (403, anti-robot, `robots.txt`) : valeur gardée, pièce notée « non relue ».
- [ ] Courant retiré : code `courant_esc_ambigu`, texte de la page dans la remarque, autres réserves gardées.
- [ ] Les 6 cartes déjà sans courant sont relues aussi : le code est-il toujours justifié ?
- [ ] Identifiants inchangés ; `npm run verifier` passe.

## ESC (26)
| Pièce | Au catalogue | Source | Texte cité | Décision |
|---|---|---|---|---|
| `esc-speedybee-bls-55a-30x30` | 55 A | [page](https://www.speedybee.com/speedybee-f405-v4-bls-55a-30x30-fc-esc-stack/) | « Continuous current now reaches 220A across all channels » ; « Continuous Current » « 55A * 4 » | continu et par moteur, total cité égal à quatre fois : gardé |
| `esc-speedybee-bls-60a-30x30-4-en-1` | 60 A | [page](https://www.speedybee.com/speedybee-bls-60a-30x30-4-in-1-esc/) | « Continuous current now reaches 240A across all channels » ; « Continuous Current » « 60A * 4 » | continu et par moteur, total cité égal à quatre fois : gardé |
| `esc-speedybee-bls-50a-30x30-4-en-1` | 50 A | [page](https://www.speedybee.com/speedybee-f405-bls-50a-30x30-4-in-1-esc/) | « Continuous Current » « 50A * 4 » | continu et par moteur : gardé |
| `esc-speedybee-f7-v3-bl32-50a-4-en-1` | 50 A | [page](https://www.speedybee.com/speedybee-f7-v3-bl32-50a-4-in-1-esc/) | « Continuous Current » « 50A * 4 » | continu et par moteur : gardé |
| `esc-speedybee-ox32-55a-4-en-1` | 55 A | [page](https://www.speedybee.com/speedybee-f405-v5-55a-stack/) | « Continuous Current » « 55A (per channel) / 220A (4-in-1) » | continu et par moteur, total cité égal à quatre fois : gardé |
| `esc-speedybee-bls-35a-mini-v2-4-en-1` | 35 A | [page](https://www.speedybee.com/speedybee-f405-mini-bls-35a-20x20-stack/) | « The four-channel continuous 140A output can reach 30 seconds » ; « Continuous Current » « 35A * 4 » | par moteur, mais continu limité à 30 secondes : **retiré** |
| `esc-geprc-taker-h60-bls-60a-4-en-1` | 60 A | [page](https://geprc.com/product/geprc-taker-h60_bls-60a-4in1-esc/) | « Continue Current: 60A » | continu, « par moteur » non écrit : gardé |
| `esc-geprc-taker-h80-bls-80a-4-en-1` | 80 A | [page](https://geprc.com/product/geprc-taker-h80_bls-80a-4in1-esc/) | « Continue Current: 80A » | continu, « par moteur » non écrit : gardé |
| `esc-geprc-taker-h65-8s-32bit-65a-4-en-1` | 65 A | [page](https://geprc.com/product/geprc-taker-h65_8s_32bit-65a-4in1-esc/) | « Continue Current：65A » | continu, « par moteur » non écrit : gardé |
| `esc-geprc-taker-h65-8s-bls-65a-4-en-1` | 65 A | [page](https://geprc.com/product/geprc-taker-h65_8s_bls-65a-4in1-esc/) | « Continue Current: 65A » | continu, « par moteur » non écrit : gardé |
| `esc-geprc-taker-h60-mini-am32-60a-4-en-1` | 60 A | [page](https://geprc.com/product/geprc-taker-h60-mini-am32-60a-4in1-esc/) | « Continuous Current: 60A » | continu, « par moteur » non écrit : gardé |
| `esc-geprc-taker-e55-96k-bl32-55a-4-en-1` | 55 A | [page](https://geprc.com/product/geprc-taker-e55_96k-bl32-4in1-esc-55a/) | « Continuous Current：55A » | continu, « par moteur » non écrit : gardé |
| `esc-geprc-taker-h70-96k-bl32-70a-4-en-1` | 70 A | [page](https://geprc.com/product/geprc-taker-h70_96k-bl32-4in1-esc/) | « Continue Current：70A » | continu, « par moteur » non écrit : gardé |
| `esc-geprc-gep-bls50a-4-en-1` | 50 A | [page](https://geprc.com/product/gep-bls50a-4in1-esc/) | « Continuous Current：50A » | continu, « par moteur » non écrit : gardé |
| `esc-geprc-gep-bls60a-4-en-1` | 60 A | [page](https://geprc.com/product/gep-bls60a-4in1-esc/) | « Continuous Current：60A » | continu, « par moteur » non écrit : gardé |
| `esc-iflight-blitz-e55-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-E55-4-IN-1-2-6S-ESC-Pro1694) | « Constant: 55 Amps » | continu, « par moteur » non écrit : gardé |
| `esc-iflight-blitz-e55r-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-E55R-4-IN-1-ESC-Pro2043) | « Max. Continuous Current: 55A » | continu, « par moteur » non écrit : gardé |
| `esc-iflight-blitz-e55s-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-E55S-4-IN-1-ESC-Pro2052) | « Constant: 55 Amps » | continu, « par moteur » non écrit : gardé |
| `esc-iflight-blitz-mini-e55s-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-Mini-E55S-4-IN-1-ESC-Pro2062) | « Constant: 55 Amps » | continu, « par moteur » non écrit : gardé |
| `esc-iflight-borg-60-4-en-1` | 60 A | [page](https://shop.iflight.com/Borg-60-ESC-Pro3803) | « Max. Continuous Current: 60A » | continu, « par moteur » non écrit : gardé |
| `esc-iflight-borg-60rs-4-en-1` | 60 A | [page](https://shop.iflight.com/Borg-60RS-ESC-Pro2290) | « Max. Continuous Current: 60A » | continu, « par moteur » non écrit : gardé |
| `esc-iflight-borg-mini-60-v2-4-en-1` | 60 A | [page](https://shop.iflight.com/Borg-Mini-60-ESC-Pro2322) | « Max. Continuous Current: 60A » | continu, « par moteur » non écrit : gardé |
| `esc-foxeer-reaper-f4-128k-65a-4-en-1` | 65 A | [page](https://www.foxeer.com/foxeer-reaper-f4-128k-65a-bl32-4in1-9-40v-esc-30-5-30-5mm-m3-g-420) | « Continuous /Burst Current » « 65A*4 / 100A*4 » | continu et par moteur : gardé |
| `esc-axisflying-argus-eco-60a-4-en-1` | 60 A | [page](https://www.axisflying.com/products/argus-eco-60a-esc-4-6s) | « Continuous Current: 60A » | continu, « par moteur » non écrit : gardé |
| `esc-speedybee-blheli-s-35a-mini-4-en-1` | 35 A | [page](https://www.speedybee.com/speedybee-f7-mini-35a-3-6s-8-bit-flight-controller-stack/) | « The four-channel continuous 140A output can reach 30 seconds » ; « Continuous Current » « 35A * 4 » | par moteur, mais continu limité à 30 secondes : **retiré** |
| `esc-axisflying-argus-mini-55a-4-en-1` | 55 A | [page](https://www.axisflying.com/products/argus-pro-mini-40-55a-esc-4-6s) | « Continuous Current: 55A » | continu, « par moteur » non écrit : gardé |

## Cartes avec ESC intégré (28)
| Pièce | Au catalogue | Source | Texte cité | Décision |
|---|---|---|---|---|
| `fc-speedybee-f405-aio-40a` | 40 A | [page](https://www.speedybee.com/speedybee-f405-aio-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | « Continuous Current » « 40A » | continu, « par moteur » non écrit : **retiré** |
| `fc-speedybee-f405-aio-v2-35a` | 35 A | [page](https://www.speedybee.com/speedybee-f405-aio-v2-35-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | « Rated Current : Standard: 35A continuous, 140A burst ; CNC: 40A continuous, 160A burst » (fiche en image) | continu, « par moteur » non écrit : **retiré** |
| `fc-speedybee-f405-aio-v2-40a` | 40 A | [page](https://www.speedybee.com/speedybee-f405-aio-v2-35-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | « Rated Current : Standard: 35A continuous, 140A burst ; CNC: 40A continuous, 160A burst » (fiche en image) | continu, « par moteur » non écrit : **retiré** |
| `fc-speedybee-f745-aio-35a` | 35 A | [page](https://www.speedybee.com/speedybee-f745-35a-bls-25-5x25-5-aio-flight-controller/) | « Continuous Current » « 35A * 4 » | continu et par moteur : gardé |
| `fc-geprc-taker-f722-aio-35a-32bit` | 35 A | [page](https://geprc.com/product/geprc-taker-f722-35a-32bit-aio/) | « Continuous Current: 35A » | continu, « par moteur » non écrit : **retiré** |
| `fc-geprc-taker-f722-aio-45a-32bit` | 45 A | [page](https://geprc.com/product/geprc-taker-f722-45a-32bit-aio/) | « Continuous Current: 45A » | continu, « par moteur » non écrit : **retiré** |
| `fc-geprc-gep-f722-aio-45a-v2` | 45 A | [page](https://geprc.com/product/geprc-gep-f722-45a-aio/) | « Continuous current: 45A » | continu, « par moteur » non écrit : **retiré** |
| `fc-geprc-taker-g4-aio-45a-8bit` | 45 A | [page](https://geprc.com/product/gep-taker-g4-45a-aio/) | « Continuous Current：45A » | continu, « par moteur » non écrit : **retiré** |
| `fc-iflight-blitz-whoop-f7-aio-55a` | 55 A | [page](https://shop.iflight.com/BLITZ-Whoop-F7-AIO-Pro1927) | « Output current: 55A, peak value 65A (10 seconds) » | ni « continu », ni « par moteur » : **retiré** |
| `fc-foxeer-reaper-aio-v4-f745-35a` | 35 A | [page](https://www.foxeer.com/foxeer-reaper-aio-v4-f745-mpu6000-35a-bluejay-bls-2-4s-g-542) | « Continuous /Burst Current » « 35A x 4/ 45A x 4 » | continu et par moteur : gardé |
| `fc-foxeer-reaper-aio-v3-f745-45a` | 45 A | [page](https://www.foxeer.com/foxeer-reaper-aio-v3-f745-45a-bls-bluejay-2-6s-g-454) | « Continuous /Burst Current » « 45A x 4/ 50A x 4 » | continu et par moteur : gardé |
| `fc-axisflying-argus-aio-f745-40a` | 40 A | [page](https://www.axisflying.com/products/argus-40a-f745-aio-stack-4-6s) | « ESC Current: 40A continuous » ; « Continuous Current: 40A » | continu, « par moteur » non écrit : **retiré** |
| `fc-flycolor-raptor-aio-f7-45a-hd` | 45 A | [page](https://www.team-blacksheep.com/product/flycolor-raptor-aio-45a-f7-hd) | « Continuous Current » « 45 A » | continu, « par moteur » non écrit : **retiré** |
| `fc-flycolor-raptor-mini-stack-f7-60a` | 60 A | [page](https://www.team-blacksheep.com/product/flycolor-raptor-mini-stack-60a-f7-tr20) | « Const Curr.: 60A » ; « Continuous Current » « 60 A » | pile vendue ensemble, continu, « par moteur » non écrit : gardé, règle des ESC |
| `fc-happymodel-crazyg473-v1-0` | 5 A | [page](https://www.happymodel.cn/index.php/2025/08/12/crazyg473-v1-0-aio-5-in-1-flight-controller-built-in-uart-elrs-and-5-8g-openvtx/) | « ESC: 5A continuous » ; « Current: 5A continuous, 6A peak » | continu, « par moteur » non écrit : **retiré** |
| `fc-happymodel-x12-elrs` | absent (`courant_esc_ambigu`) | [page](https://www.happymodel.cn/index.php/2022/04/05/x12-aio-5-in-1-flight-controller-built-in-12a-esc-and-openvtx/) ; [origine](https://webleedfpv.com/products/happymodel-x12-elrs-aio-flight-controller) non relue | « Built-in 12A(each) Blheli_S 4in1 ESC » ; « Current: 12A continuous peak 15A (3 seconds) » | continu et par moteur : **12 A saisis**, réserve retirée |
| `fc-newbeedrone-hummingbird-racespec-v2` | absent (`courant_esc_ambigu`) | [page](https://www.rotorama.com/product/hummingbird-racespec-v2-elrs) ; [origine](https://newbeedrone.com/products/hummingbird-whoop-racespec-v2-aio-flight-controller-expresslrselrs-2-4g-with-25-400mw-vtx) non relue | « Board: HummingBird Whoop RaceSpec V2 » ; « ESC: 18A Bluejay Z-H-40 » (fiche du drone) | ni « continu », ni « par moteur » : reste absent, 18 A annoncés |
| `fc-newbeedrone-beebrain-blv5` | absent (`courant_esc_ambigu`) | [page](https://www.rotorama.com/product/newbeedrone-beebrain-blv5-aio) ; [origine](https://newbeedrone.com/products/newbeedrone-beebrain-blv5-aio-flight-controller-expresslrselrs-2-4g-1) non relue | « 18A ESCs with Bluejay firmware » ; « Regulator current: 18A » | ni « continu », ni « par moteur » : reste absent, 18 A annoncés |
| `fc-newbeedrone-beebrain-hd-g4` | absent (`courant_esc_ambigu`) | [page](https://www.rotorama.com/product/newbeedrone-beebrain-hd-g4-aio-s-elrs) ; [origine](https://newbeedrone.com/products/newbeedrone-beebrain-hd-g4-flight-controller-expresslrselrs2-4g) non relue | « Continuous current: 20A » | continu, « par moteur » non écrit : reste absent, 20 A annoncés inchangés |
| `fc-hdzero-aio5` | 5 A | [page](https://www.hobbyrc.co.uk/hdzero-aio5-255mm) ; [origine](https://webleedfpv.com/products/hdzero-aio5) non relue | « Built-in 5A(each) BLHeli_S 4-in-1 ESC » ; « HV Current: 5A continuous peak 6A (3 seconds) » | continu et par moteur : gardé |
| `fc-betafpv-matrix-1s-g4-5in1-ii-a-souder` | 12 A | [page](https://www.hobbyrc.co.uk/betafpv-matrix-1s-5in1-brushless-aio-v2) ; [origine](https://webleedfpv.com/products/matrix-1s-g4-5in1-ii-no-plugs) non relue | « Continuous current: 12A » | continu, « par moteur » non écrit : **retiré**, 12 A annoncés |
| `fc-betafpv-matrix-1s-g4-5in1-ii-avec-connecteurs` | 12 A | [page](https://www.hobbyrc.co.uk/betafpv-matrix-1s-5in1-brushless-aio-v2) ; [origine](https://webleedfpv.com/products/matrix-1s-g4-5in1-ii-plugs) non relue | « Continuous current: 12A » | continu, « par moteur » non écrit : **retiré**, 12 A annoncés |
| `fc-betafpv-matrix-1s-4in1` | 12 A | [page](https://www.rotorama.com/product/betafpv-matrix-1s-g4-4v1-v1) ; [origine](https://webleedfpv.com/products/matrix-1s-brushless-flight-controller-4in1) non relue | « The integrated 4in1 ESCs can handle current up to 12 A » | ni « continu », ni « par moteur » : **retiré**, 12 A annoncés |
| `fc-betafpv-f4-aio-1s-frsky-futaba` | absent (`courant_esc_ambigu`) | [origine](https://webleedfpv.com/products/betafpv-f4-aio-1s-brushless-flight-controller-frsky-futaba) non relue | introuvable sur les sites lisibles | rien à changer : reste absent, sans chiffre |
| `fc-fractal-engineering-sp8-1s-rev-03` | absent (`courant_esc_ambigu`) | [origine](https://webleedfpv.com/products/fractal-sp8-1s-aio-flight-controller-rev-03) non relue | introuvable sur les sites lisibles | rien à changer : reste absent, sans chiffre |
| `fc-iflight-borg-g4-1s` | 12 A | [page](https://shop.iflight.com/Borg-G4-1S-AIO-Pro2392) | « Continuous Current: 12A » | continu, « par moteur » non écrit : **retiré** |
| `fc-iflight-blitz-f411-1s-whoop` | 5 A | [page](https://shop.iflight.com/BLITZ-F411-1S-5A-Whoop-AIO-Board-with-Built-in-Receiver-Pro1726) | « Current: 5A continuous and peak 6A » | continu, « par moteur » non écrit : **retiré** |
| `fc-geprc-taker-f405-20a-elrs` | 20 A | [page](https://geprc.com/product/geprc-taker-f405-20a-elrs2-4g-24s-aio/) | « Continuous Current: 20A » | continu, « par moteur » non écrit : **retiré** |

Pages SpeedyBee : délai de 10 s entre deux lectures (`robots.txt`).

## Réalisation, première partie (2026-12-27)

### Pages
- **27 lues** : geprc.com (14), shop.iflight.com (10), www.axisflying.com (3). `robots.txt` lu avant, 4 s entre deux pages, aucun refus. Images et PDF non lus.
- **webleedfpv.com : 7 pages non demandées**, par prudence (décision du chef de projet plus bas). Son `robots.txt` déclare les pages produit lisibles, mais demande aussi aux agents de suivre « the integration's required identity and authentication mechanisms ». Doute, donc abstention.
- **20 pages non demandées** : speedybee.com, foxeer.com, team-blacksheep.com, happymodel.cn, newbeedrone.com, inaccessibles depuis cette session. Aucune valeur changée.

### Résultat
- **18 ESC gardés** : tous écrits continus, aucun ne dit « par moteur », tous entre 50 et 80 A et sous 8 A/g. Aucun second courant continu, total ni durée limitée.
- **9 cartes : courant retiré**, code `courant_esc_ambigu`, texte cité dans la remarque, autres réserves gardées. Huit écrivent « continu » sans « par moteur » ; la BLITZ Whoop F7 n'écrit ni l'un ni l'autre.
- `verifie_le` inchangé : seul le courant a été relu. `versionCatalogue` inchangé (il change à la fusion).
- Les 28 citations ont été recopiées par script, puis retrouvées dans le HTML par un second script : aucune erreur.

### Effet sur le contrôle de l'ESC
Toutes les combinaisons moteur, hélice et batterie du catalogue qui partagent une taille avec la carte, batterie dans sa plage S. Ce sont des combinaisons, pas des builds réels.

| Cartes | | ok | non vérifié | orange | rouge |
|---|---|---|---|---|---|
| Les 9 modifiées | avant | 211 372 | 405 960 | 36 038 | 46 498 |
| | après | 0 | 699 868 | 0 | 0 |
| Les 28 avec ESC intégré | avant | 1 286 043 | 2 552 927 | 270 788 | 134 858 |
| | après | 1 074 671 | 2 846 835 | 234 750 | 88 360 |

Les 72 ESC seuls : aucun changement.

### Tests
- `src/catalogue/verification.test.ts` : une carte avec ESC intégré sans courant doit porter le code ; une carte avec courant doit être déclarée « par moteur écrit » ou figurer dans la liste des 13 pièces à relire. **À chaque page relue, retirer la pièce de cette liste.**
- Deux quads du catalogue avec une carte GEPRC passent de « ok » à « non vérifié » pour l'ESC. L'exemple « AIO de 35 A » du BUG-008 utilise maintenant un ESC de 35 A prouvé continu : sinon, il aurait été « non vérifié » pour une autre raison.
- 124 des 129 fichiers de test ciblés sont verts ; types et lint sans erreur.
- **Non terminés**, arrêtés à la limite de 20 s de cette session, à lancer en revue : `catalogue-poussee-2-3-pouces-041-18`, `catalogue-type-batteries-041-19`, `essais-calcules`, `helice-trop-grande` (`tests/domaine`), `accessibilite` (`tests/ui`).
- `npm run verifier` non lancé. Non vérifié sur appareil : la réserve s'affiche maintenant sur la fiche des 9 cartes.

### À trancher
1. **Alertes perdues (PO)** : le retrait efface aussi 82 536 alertes orange ou rouges. Elles restaient justifiées : si le chiffre est un total ou une pointe, le courant par moteur est plus bas encore. Proposition : garder le chiffre publié dans un champ à part, qui sert à alerter et jamais à dire « ok », comme `c_max` pour les batteries (065). Ticket séparé : 066, en cadrage.
2. **webleedfpv.com** : tranché, voir la décision ci-dessous.

### Reste à faire
- Relire les 27 pièces « à relire » du tableau ; 13 ont encore un courant non prouvé « par moteur », 6 n'en ont pas, 8 sont des ESC seuls.
- Argus Eco 60A : contradiction de poids à noter dans sa remarque (demande du BUG-009) : fait à la revue de la deuxième partie.

## Décision du chef de projet (2026-12-27) : webleedfpv.com
Les 7 pages de webleedfpv.com ne sont pas lues : son `robots.txt` pose des conditions que nous ne remplissons pas. Ces cartes seront cherchées ailleurs plus tard ; leurs valeurs sont gardées en attendant.

Cartes concernées : X12 ELRS, HDZero AIO5, les trois Matrix 1S, F4 AIO 1S Frsky/Futaba, SP8 1S.

## Revue + QA (2026-12-27)

**Verdict : vert pour la première partie.** Aucun défaut bloquant ou important. Le ticket reste ouvert pour les 27 pièces à relire. **Non vérifié sur appareil.**

### Pages, relues dans les 27 copies
- **9 cartes** : fiches produit relues en entier. Aucune mention « par moteur » manquée, ni dans le titre, ni dans le texte, le tableau ou la FAQ. Retraits confirmés.
- **18 ESC** : « continuous », « continue » ou « constant » écrit partout, avec une pointe à part et plus haute. Ni total, ni second courant continu, ni durée sur le courant continu. De 50 à 80 A, 5,73 A/g au plus (TAKER E55). Gardés à raison.
- Recherche par script de « per motor », « each », « per channel », « x4 », « 4*45A », « single ESC », « total » : seuls les menus et d'autres produits répondent.
- Les 28 citations du tableau sont dans les copies, mot pour mot.
- **Limite** : images et notices PDF non lues, faute de copie. Au 041-1, « per channel » n'était parfois écrit que sur une image. Un retrait peut donc être trop prudent, jamais dangereux.

### Données et règle
- Comparaison par script avec `develop` : 9 pièces changées, seulement `courant_continu_a`, `remarque` et `reserves`. Identifiants, ordre et `versionCatalogue` inchangés, anciennes réserves et remarques gardées.
- Liste des 13 « à relire » exacte : ce sont les 13 cartes avec ESC intégré qui ont encore un courant. Avec les 6 sans courant et les 8 ESC, on retrouve les 27 pièces.

### Effet recalculé
Une combinaison sur sept, soit 99 984 sur 699 868, avec un script écrit pour la revue.

| 9 cartes | ok | non vérifié | orange | rouge |
|---|---|---|---|---|
| avant | 30 220 | 57 978 | 5 144 | 6 642 |
| après | 0 | 99 984 | 0 | 0 |

- Totaux par carte identiques à ceux du développeur, répartition conforme à l'échantillon près. Aucun autre contrôle ne change.
- Alertes orange et rouges perdues : connues, ticket 066.
- Build d'avant le retrait, courant entré par le pilote et copie d'un quad : gardés, sauvegarde et import compris. Test ajouté : `tests/sauvegarde/courant-esc-bug-011-revue.test.ts`.

### Contre-épreuve
| Donnée faussée | Résultat |
|---|---|
| 20 A remis sur la TAKER F405, sans le code | échec du nouveau contrôle et du test de sauvegarde |
| Carte tout-en-un ajoutée avec 9 A, non déclarée | échec |
| Code retiré de la Borg G4 1S | échec |
| Courant retiré de la HDZero AIO5, sans le code | échec des deux contrôles |

Tout est annulé, `fc.json` identique au commit du développeur.

### Tests
- Types et lint sans erreur.
- Catalogue, domaine, pièces et tous les écrans : **176 fichiers, 7 489 tests, tous verts**, y compris les cinq fichiers coupés à 20 s chez le développeur.
- Suite complète, `expo-doctor` et export non lancés : laissés à la CI.

### Corrigé dans la passe
- `docs/reprise.md` disait encore ce ticket « Bloqué ».
- Statut, décision sur webleedfpv.com et renvoi au 066 dans cette fiche.

### À trancher (PO), non bloquant
**Raptor Mini Stack F7 60A** : c'est une pile, carte de vol et ESC séparés, rangée dans `fc.json` parce que seul le poids du lot est publié. La règle accepte « par moteur » non écrit pour un ESC « en pile », mais l'exige pour une carte tout-en-un. Proposition : suivre la règle des ESC si la page écrit « continu ». À décider avant de relire sa page.

## Deuxième partie (2026-12-27)

Statut proposé : **les deux parties en revue, 12 pièces restent à relire** (toutes des cartes) ; remplace le décompte de 27 donné plus haut.

### Pages
- **17 pièces, 16 pages lues** (la F405 AIO V2 35A et 40A partagent la leur) : speedybee.com (10 pages, 11 s entre deux), foxeer.com (3), team-blacksheep.com (2), happymodel.cn (1). `robots.txt` lu avant, aucun refus, images et PDF non lus.
- **newbeedrone.com : 3 pages non demandées.** Son `robots.txt` pose aux agents la même condition d'identification que weBLEEDfpv. Impossible donc de dire si le code de ces 3 cartes est toujours justifié : il reste.
- **weBLEEDfpv** : non lu, valeurs gardées (décision du chef de projet).

### Résultat
- **Gardés, « continu » et « par moteur » écrits** : 6 ESC (SpeedyBee BLS 50A, 55A, 60A, F7 V3 50A, OX32 55A ; Foxeer 65A) et 3 cartes (SpeedyBee F745 35A, Foxeer V3 45A et V4 35A).
- **Retirés, « par moteur » non écrit** : 3 cartes (SpeedyBee F405 AIO 40A, Flycolor AIO 45A, CrazyG473).
- **Retirés, continu limité dans le temps** : les 2 ESC SpeedyBee de 35 A. La fiche écrit « 35A * 4 », mais le descriptif « The four-channel continuous 140A output can reach 30 seconds ».
- **Gardés, à trancher** : F405 AIO V2 35A et 40A, Raptor Mini Stack 60A.
- Aucun courant rétabli. Le chiffre annoncé est cité dans chaque remarque, pour le ticket 066.
- Citations recopiées par script, puis retrouvées dans le HTML par un second : aucune erreur.

### Effet sur le contrôle de l'ESC
Même méthode que la première partie ; « avant » est l'état après la première partie.

| Pièces | | ok | non vérifié | orange | rouge |
|---|---|---|---|---|---|
| Les 5 modifiées | avant | 579 293 | 5 075 442 | 803 459 | 3 685 586 |
| | après | 0 | 10 143 780 | 0 | 0 |
| Les 28 cartes | avant | 1 074 671 | 2 846 835 | 234 750 | 88 360 |
| | après | 1 018 030 | 2 919 969 | 223 551 | 83 066 |
| Les 72 ESC | avant | 30 851 101 | 48 308 525 | 12 114 166 | 12 628 313 |
| | après | 30 328 449 | 53 303 729 | 11 321 906 | 8 948 021 |

**4 489 045 alertes orange ou rouges disparaissent**, presque toutes à cause des 2 ESC de 35 A, classés aussi en 5 pouces. Exemple : le build « Vapor-D5 » des maquettes n'a plus son alerte rouge avec l'ESC SpeedyBee de 35 A. Raison de plus pour faire le ticket 066 avant de livrer ces retraits.

### Tests
- Liste des cartes du test réduite à 6 « à relire » ; 3 déclarées « par moteur écrit », 1 pile à trancher.
- Les exemples montés avec un ESC SpeedyBee de 35 A utilisent le HAKRC BLS 35A (même courant, même entraxe) : builds, alertes, comparaison, quads. Poids et temps recalculés à la main là où ils sont vérifiés. Remplacé aussi là où le test passait encore mais ne prouvait plus rien.
- 129 fichiers ciblés sur 129 verts, y compris les 5 que la première partie n’avait pas pu finir ; types et lint sans erreur.
- `npm run verifier` non lancé. Non vérifié sur appareil : réserve visible sur la fiche des 5 pièces.

### À trancher
1. **Continu limité à 30 secondes (PO)** : confirmer le retrait des 2 ESC de 35 A. La règle le demande, mais la limite n'est que dans le descriptif. Proposition : confirmer, avec le ticket 066 pour garder les alertes.
2. **Total cité à côté du chiffre par moteur (PO)** : BLS 55A, BLS 60A et OX32 55A écrivent aussi 220 ou 240 A pour les quatre sorties. Lue à la lettre, la règle retirerait ces courants. Proposition : garder, et préciser dans `docs/catalogue.md` qu'un total égal à quatre fois un chiffre écrit « par moteur » le confirme.
3. **Raptor Mini Stack 60A (PO)** : saisie comme carte avec ESC intégré, mais vendue en deux cartes empilées avec un seul poids. La règle des cartes la retirerait, celle des ESC « en pile » la garde. Proposition : garder, règle des ESC.
4. **F405 AIO V2 35A et 40A (porteur)** : fiche en image seulement, à lire dans un navigateur. Chercher « Continuous » et « * 4 ».

### Reste à relire (12)
weBLEEDfpv (7), NewBeeDrone (3), F405 AIO V2 (2).

## Décisions sur la deuxième partie (chef de projet, sur délégation du porteur, 2026-12-27) [P]
1. **ESC SpeedyBee BLS 35A Mini V2 et BLHeli_S 35A Mini** : retrait confirmé. Un courant tenu 30 secondes n'est pas continu.
2. **Total cité à côté du chiffre par moteur** (BLS 55A, BLS 60A, OX32 55A) : gardés. Un total égal à quatre fois un chiffre écrit « par moteur » le confirme. À préciser dans `docs/catalogue.md`.
3. **Raptor Mini Stack F7 60A** : gardé. C'est une pile, avec un ESC séparé, et sa page écrit « continu » : règle des ESC.
4. **F405 AIO V2 35A et 40A** : fiche en image lue le 2026-12-27 sur le domaine de SpeedyBee, dont le `robots.txt` le permet. « Rated Current : Standard: 35A continuous, 140A burst ; CNC: 40A continuous, 160A burst ». « Par moteur » n'est pas écrit : **courants retirés**, chiffres 35 et 40 pour l'alerte (066).
5. **NewBeeDrone** : pages non lues, comme weBLEEDfpv.

Reste à relire après cela : **10 cartes** (weBLEEDfpv 7, NewBeeDrone 3).

## Réalisation des décisions (2026-12-27)
- **F405 AIO V2 35A et 40A** : courant retiré, réserve `courant_esc_ambigu`, fiche en image citée dans la remarque. Les deux pièces partagent la même page, donc la même citation : 35 A est la version standard, 40 A la version CNC.
- **Gardés sans changement** : BLS 55A, BLS 60A, OX32 55A, Raptor Mini Stack 60A.
- **Règle** : `docs/catalogue.md` dit maintenant qu'un total égal à quatre fois un chiffre « par moteur » le confirme, qu'une durée écrite dans le seul descriptif compte, et qu'une pile saisie dans `fc.json` suit la règle des ESC.
- **Test** : la liste des cartes à relire qui ont encore un courant passe de 6 à 4 (HDZero AIO5 et les trois Matrix 1S). Les 6 autres cartes à relire n'ont pas de courant.
- **En tout, 16 courants retirés** : 2 ESC et 14 cartes. Le chiffre annoncé de chacun est dans `courant_annonce_a` (066) : aucune alerte n'est perdue, comptes dans la [fiche 066](066-courant-esc-annonce.md).

**Pour la suite** : tout courant retiré ou non prouvé va dans `courant_annonce_a`, dans le même commit.

## Revue + QA, deuxième partie (2026-12-27)

**Verdict : vert.** Le ticket reste ouvert pour 10 cartes (weBLEEDfpv 7, NewBeeDrone 3). **Non vérifié sur appareil.**

- **17 pièces relues** dans les copies des pages et l'image de la F405 AIO V2 : chaque citation du tableau y est.
- **9 gardées avec « par moteur » écrit** : chaque page donne une pointe à part et plus haute. Les 220 et 240 A cités valent quatre fois le chiffre par moteur. Aucune durée sur le courant continu. Aucun courant gardé n'est une pointe ou un total.
- **Raptor Mini Stack 60A** : « Const Curr.: 60A », pointe 70 A, carte et ESC séparés dans la liste des pièces. Gardée, comme décidé.
- **7 retirées** : « par moteur » absent, ou continu tenu 30 secondes. Décisions du chef de projet appliquées telles quelles.
- **F405 AIO V2** : citation incomplète, corrigée. La ligne « Peak Current » reste à trancher, voir la [fiche 066](066-courant-esc-annonce.md).
- **Argus Eco 60A** : les deux poids sont notés dans sa remarque, d'après la fiche [041-1](041-1-esc.md) ; poids inchangé.
- Alertes, contre-épreuves et tests : fiche 066. Aucune alerte perdue pour les 16 pièces.
- **Limite** : notices PDF et autres images non lues. Un retrait peut être trop prudent, jamais dangereux.

## Décisions après la revue (chef de projet, 2026-12-27)
- F405 AIO V2 et Argus Eco 60A : voir la fiche 066.

## Décision du chef de projet (2026-12-27) : carte introuvable
Un courant dont la preuve ne peut pas être relue n'est pas prouvé. Il est retiré, avec la réserve `courant_esc_ambigu`, et son chiffre passe dans `courant_annonce_a`, avec une remarque honnête (« page d'origine non relue, « par moteur » non confirmé »). Une carte déjà sans courant ne change pas si rien n'est trouvé.

## Troisième partie : les 10 dernières cartes (2026-12-27)

**Non vérifié sur appareil.**

### Pages
- `robots.txt` lu d'abord sur cinq sites. **14 pages lues** : happymodel.cn (1), hobbyrc.co.uk (4), rotorama.com (9), 4 s entre deux pages d'un même site. Aucun refus, aucun PDF, images non lues.
- La page HobbyRC de la Matrix 1S 4IN1 n'existe plus (renvoi vers « page introuvable »).
- **unmannedtechshop.co.uk et pyrodrone.com : aucune page demandée.** Leur `robots.txt` pose aux agents la même condition d'identification que weBLEEDfpv.
- Pages d'origine (weBLEEDfpv, NewBeeDrone) : non relues, dit dans chaque remarque, sauf la X12, lue chez son fabricant.

### Résultat
| Décision | Cartes |
|---|---|
| Courant saisi, « continu » et « par moteur » écrits | X12 ELRS (12 A) |
| Courant gardé, « continu » et « par moteur » écrits | HDZero AIO5 (5 A) |
| Courant retiré, 12 A dans `courant_annonce_a` | les trois Matrix 1S |
| Toujours sans courant, chiffre annoncé ajouté | BeeBrain BLV5 (18 A), HummingBird RaceSpec V2 (18 A) |
| Toujours sans courant, 20 A annoncés inchangés | BeeBrain HD G4 |
| Introuvables, rien de changé | F4 AIO 1S FrSky/Futaba, SP8 1S Rev-03 |

- **Même carte vérifiée** par le nom, la version et le poids publié. Exception : la HummingBird RaceSpec V2 n'a été trouvée que montée sur son drone ; la fiche du drone nomme la carte (« Board: HummingBird Whoop RaceSpec V2 »), sans en donner le poids.
- **SP8** : la recherche ne montre que d'autres révisions (Rev-02, Rev-04) ou des sites non lus.
- Les 12 citations des remarques ont été relues dans le HTML par un second script : aucune absente. Le même script a cherché « each », « per motor », « per channel », « x4 » : seules la X12 et l'AIO5 répondent.
- Poids, plages S, entraxes, identifiants et `verifie_le` inchangés. Source ajoutée dans `source.urls_complementaires`. `versionCatalogue` : 2026.12.29 dans les neuf fichiers.

### Contradictions relevées
- **X12** : Rotorama écrit « up to 12A » dans son texte et « ESC: 5A » dans son tableau. Le fabricant écrit 12 A par moteur : il l'emporte.
- **BeeBrain HD G4** : 15 et 20 A sur la page d'origine (saisie du 008), 20 A seulement chez Rotorama. Le plus haut reste.
- **Matrix 1S 5IN1 II avec connecteurs** : 4,1 g chez HobbyRC, 4,13 g chez Rotorama. Dans la marge de ± 0,1 g déjà notée.

### Effet sur le contrôle de l'ESC
Même méthode que les deux premières parties, sur les 10 cartes.

| Cartes | | ok | non vérifié | orange | rouge |
|---|---|---|---|---|---|
| X12 | avant | 0 | 33 440 | 0 | 0 |
| | après | 6 122 | 23 840 | 2 598 | 880 |
| Les trois Matrix 1S | avant | 88 308 | 184 932 | 18 216 | 6 072 |
| | après | 0 | 273 240 | 18 216 | 6 072 |
| BLV5 et RaceSpec V2 | avant | 0 | 229 908 | 0 | 0 |
| | après | 0 | 225 216 | 4 692 | 0 |
| AIO5, HD G4, F4 AIO, SP8 | avant et après | 1 311 | 240 348 | 69 | 3 864 |
| Les 10 ensemble | avant | 89 619 | 688 628 | 18 285 | 9 936 |
| | après | 7 433 | 762 644 | 25 575 | 10 816 |

- **Aucune alerte perdue. Aucun « ok » sans preuve** : les seuls « ok » nouveaux sont ceux de la X12, dont le courant est prouvé.
- Sans filtre de taille (tous les moteurs, hélices et batteries dans la plage S) : même constat, 0 alerte perdue, 0 « ok » sans preuve.
- Toutes les autres pièces du catalogue ont les mêmes données, comparées par script.

### Tests
- `src/catalogue/verification.test.ts` : la liste « à relire » disparaît. Une carte tout-en-un n'a plus de courant que si « par moteur » est écrit.
- `tests/domaine/courant-esc-066.test.ts` : 27 pièces au courant annoncé (7 ESC, 20 cartes), deux cartes sans chiffre, et les valeurs des 8 cartes trouvées.
- `tests/domaine/catalogue-builds.test.ts` : les deux whoops 1S montés avec une Matrix passent de « ok » à « non vérifié » pour l'ESC.
- Types et lint sans erreur. `--maxWorkers=1`, tout est vert : domaine 58 suites, 3 915 tests ; catalogue, calculs, sauvegarde et pièces 53 suites, 1 972 tests ; tous les écrans 87 suites, 2 207 tests. `npm run verifier`, `expo-doctor` et l'export mobile non lancés : laissés à la CI.

### Pour la revue
- À relire en priorité : la X12, seule carte qui gagne des « ok ».
- Sur l'appareil : fiche d'une Matrix 1S (réserve maintenant affichée) et build 1S avec cette carte (« non vérifié » pour l'ESC).
- **À trancher, hors de ce ticket** : `docs/sites-a-lire.md` conseille encore Unmanned Tech pour le 041-16, sans parler de la condition de son `robots.txt`. Proposition : le ranger avec weBLEEDfpv et Pyrodrone. **Fait à la revue.**

## Revue + QA, troisième partie (2026-12-27)

**Verdict : vert.** Aucun défaut bloquant ou important, aucune donnée corrigée. **Non vérifié sur appareil.**

### Cartes, relues dans les copies des pages
- **X12 ELRS, 12 A gardés.** La page du fabricant couvre toutes les versions de la X12, ELRS comprise, avec un seul ESC : « 12A(each) » et « 12A continuous peak 15A (3 seconds) ». HobbyRC, sur la page de la seule version ELRS, écrit les deux mêmes phrases. Poids (5,1 g) et entraxe identiques au catalogue.
- **Le 5 A de Rotorama est une erreur de son tableau, pas une autre carte** : même processeur, même cible, même firmware d'ESC (`Z_H_30_REV16_7`), même capteur (470). Son titre dit « 12A », son texte « up to 12A », pour des moteurs 1202 à 1106. Pas de doute sérieux.
- **HDZero AIO5, 5 A gardés** : « 5A(each) » et « 5A continuous peak 6A » chez HobbyRC ; 5,7 et 6,3 g comme au catalogue. Rotorama écrit aussi 5 A.
- **Matrix 1S, les trois** : bonne version (5IN1 II à 3,76 et 4,1 g ; 4IN1 à 3,6 g). « Par moteur » absent, pointe de 18 A à part : 12 A annoncés, juste.
- **BLV5 et HD G4** : 18 et 20 A, les plus hauts hors pointe ; poids identiques.
- **HummingBird RaceSpec V2, 18 A gardés pour l'alerte** : la fiche du drone nomme la carte exacte, et son ESC, son VTX et sa tension vont avec. La remarque dit d'où vient le chiffre. S'il était trop haut, une alerte manquerait, comme avant ; un « ok » est impossible.
- Les 12 citations sont dans le HTML, mot pour mot ; les 8 adresses ajoutées sont celles des pages lues. Réserves justes.
- **Limite** : images non lues, pages d'origine non relues.

### Effet, règle réécrite pour la revue
Les 10 cartes × tous les moteurs × toutes les hélices × chaque S de la carte (une batterie par S), sans filtre de taille : **720 538 montages, 0 écart, 0 alerte perdue, 0 « ok » sans preuve.** Le courant demandé par le moteur vient du calcul de l'appli ; la preuve de chaque carte vient des copies, pas des données.
- Seuls « ok » : X12 (2 499, nouveaux) et AIO5 (77, inchangés). Les Matrix en perdent 1 558 chacune, devenus « non vérifié ».
- Hors des 10 cartes, `fc.json` est identique à `develop` ; sur les 10, seuls le courant et la source changent. Version 2026.12.29 dans les neuf fichiers.

### Contre-épreuve
| Donnée faussée | Résultat |
|---|---|
| Matrix à souder : 12 A mis en continu | 4 échecs |
| HummingBird : 16 A annoncés au lieu de 18 | 2 échecs |
| X12 : 15 A (la pointe) en continu | 1 échec |

Tout est annulé, `fc.json` identique au commit du développeur.

### Tests
- Types et lint sans erreur.
- Domaine 81 suites, 4 870 tests ; catalogue, ses écrans et sauvegarde du courant des ESC 26 suites, 655 tests : tous verts.
- Suite complète, `expo-doctor` et export non lancés : laissés à la CI.

### Corrigé dans la passe
- `docs/sites-a-lire.md` : weBLEEDfpv, NewBeeDrone, Pyrodrone et Unmanned Tech passent dans « Ne pas lire », avec la raison.
- `docs/reprise.md`, `docs/decoupage.md`, fiches 041 et 066 : BUG-011 terminé, le 041-5 ne l'attend plus.

### Fermeture
Il ne reste que la F4 AIO 1S FrSky/Futaba et la SP8 1S Rev-03, sans courant ni chiffre : le contrôle reste « non vérifié », rien de faux ne peut en sortir. Ticket fermé (décision du chef de projet, 2026-12-27).

### À trancher (chef de projet), non bloquant
**CNHL et Zeee** : d'après la fiche [041-7](041-7-batteries.md), leur `robots.txt` posait la même condition d'identification. Ils restent conseillés dans `docs/sites-a-lire.md`, avec un avertissement. Proposition : les ranger aussi dans « Ne pas lire » si une nouvelle lecture du `robots.txt` le confirme.
