# 072 — Relire les courants continus entrés avant la règle « up to »

- Taille : S — Écran : non — US : CAT-1, CAL-5
- Dépend de : 041-5. Branche : `fix/072-courants-up-to`
- Statut : **en revue** (2026-12-28), revue + QA verte. **Non vérifié sur appareil.**

## Constat
Au 041-5, « continuous current of up to 20A per channel » a été jugé trop faible pour un OK : courant annoncé, pas continu. Les ESC et cartes tout-en-un entrés avant n'ont pas été relus avec cette règle. Un cas connu : Lumenier Elite Pro 60A (041-1), « Constant Current: 60 Amps » et « up to 60A per channel ».

## Règle
- Chaque `courant_continu_a` d'`esc.json` et de `fc.json` est comparé au texte de sa page.
- « Up to » ou « jusqu'à » dans la phrase même qui dit « continu » : courant annoncé, avec `courant_esc_ambigu`.
- « Max(imum) continuous current » : continu, s'il n'y a ni chiffre plus bas ailleurs, ni condition (refroidissement, durée), ni confusion avec la pointe. « Max current » sans « continuous » : jamais continu.
- **Corrigé le 2026-12-28 (chef de projet)** : la première version de cette règle rangeait aussi « max » en annoncé. C'était une erreur, voir « Erreur corrigée ».
- Une ligne de fiche technique qui dit « continu » sans réserve, et ailleurs une phrase de présentation avec « up to » et **le même chiffre** : pas une contradiction, continu gardé. La phrase est notée dans cette fiche.
- Un chiffre plus bas ailleurs sur la page, pour la même version : contradiction, courant annoncé.
- Page qu'on ne peut pas relire : courant inchangé, carte listée ici « pas relue ». Ne rien supposer.

## Critères
- [x] Tableau de chaque courant continu : citation, présence d'« up to », décision.
- [x] Aucun texte affiché changé ; règle écrite dans `docs/catalogue.md`.
- [x] Tests du catalogue et des builds verts.

## Réalisation (2026-12-28)
**77 courants continus : 45 relus sur leur page, 6 déjà relus au 041-5, 26 pas relus.** **Les 77 restent continus** : `src` est identique à `develop`, `versionCatalogue` comprise (2026.12.30).

### Erreur corrigée (2026-12-28) : « Max. Continuous Current »
- **Erreur** : la fiche rangeait « max » avec « up to ». Appliquée à la lettre (69bd405), elle passait en annoncé cinq ESC iFlight : BLITZ E55R (55 A), Borg 60, Borg 60RS, Borg Mini 60 V2 et Borg 60R (60 A).
- **Décision du chef de projet** : « Max(imum) Continuous Current » est la façon normale d'écrire le courant continu nominal, le plus haut courant tenu en continu, à côté de la pointe. Ce n'est pas un « jusqu'à » commercial.
- **Vérifié sur les cinq pages** : aucun doute, courants et réserves remis à l'identique de `develop`.

| ESC | Continu | Pointe à part, plus haute | Autre texte | Condition |
|---|---|---|---|---|
| BLITZ E55R | « Max. Continuous Current: 55A » | « Max. Burst Current: 65A » | « Powerful 55A » : même chiffre, sans « continuous » | aucune |
| Borg 60, 60RS, Mini 60 V2, 60R | « Max. Continuous Current: 60A » | « Max. Burst Current: 65A (10s) » | « continuous current handling of 60A, with a peak current of 65A » : concorde | aucune ; les 10 s ne valent que pour la pointe |

### Relus sur leur page (45)
Copies du BUG-011 (30), pages rouvertes pour ce ticket (15). Chaque citation a été retrouvée par script dans le texte de la page ; titre et valeur d'un tableau sont mis bout à bout. « Réserve » : « up to » ou « jusqu'à » dans la phrase qui dit « continu ».

| Pièce | Citation | Réserve | Décision |
|---|---|---|---|
| [`esc-speedybee-bls-55a-30x30`](https://www.speedybee.com/speedybee-f405-v4-bls-55a-30x30-fc-esc-stack/) | « Continuous Current 55A * 4 » ; « Continuous current now reaches 220A across all channels » | non | continu gardé, 55 A (total = 4 × 55) |
| [`esc-speedybee-bls-60a-30x30-4-en-1`](https://www.speedybee.com/speedybee-bls-60a-30x30-4-in-1-esc/) | « Continuous Current 60A * 4 » ; « Continuous current now reaches 240A across all channels » | non | continu gardé, 60 A (total = 4 × 60) |
| [`esc-speedybee-bls-50a-30x30-4-en-1`](https://www.speedybee.com/speedybee-f405-bls-50a-30x30-4-in-1-esc/) | « Continuous Current 50A * 4 » | non | continu gardé, 50 A |
| [`esc-speedybee-f7-v3-bl32-50a-4-en-1`](https://www.speedybee.com/speedybee-f7-v3-bl32-50a-4-in-1-esc/) | « Continuous Current 50A * 4 » | non | continu gardé, 50 A |
| [`esc-speedybee-ox32-55a-4-en-1`](https://www.speedybee.com/speedybee-f405-v5-55a-stack/) | « Continuous Current 55A (per channel) / 220A (4-in-1) » | non | continu gardé, 55 A |
| [`esc-geprc-taker-h60-bls-60a-4-en-1`](https://geprc.com/product/geprc-taker-h60_bls-60a-4in1-esc/) | « Continue Current: 60A » | non | continu gardé, 60 A |
| [`esc-geprc-taker-h80-bls-80a-4-en-1`](https://geprc.com/product/geprc-taker-h80_bls-80a-4in1-esc/) | « Continue Current: 80A » | non | continu gardé, 80 A |
| [`esc-geprc-taker-h65-8s-32bit-65a-4-en-1`](https://geprc.com/product/geprc-taker-h65_8s_32bit-65a-4in1-esc/) | « Continue Current：65A » | non | continu gardé, 65 A |
| [`esc-geprc-taker-h65-8s-bls-65a-4-en-1`](https://geprc.com/product/geprc-taker-h65_8s_bls-65a-4in1-esc/) | « Continue Current: 65A » | non | continu gardé, 65 A |
| [`esc-geprc-taker-h60-mini-am32-60a-4-en-1`](https://geprc.com/product/geprc-taker-h60-mini-am32-60a-4in1-esc/) | « Continuous Current: 60A » | non | continu gardé, 60 A |
| [`esc-geprc-taker-e55-96k-bl32-55a-4-en-1`](https://geprc.com/product/geprc-taker-e55_96k-bl32-4in1-esc-55a/) | « Continuous Current：55A » | non | continu gardé, 55 A |
| [`esc-geprc-taker-h70-96k-bl32-70a-4-en-1`](https://geprc.com/product/geprc-taker-h70_96k-bl32-4in1-esc/) | « Continue Current：70A » | non | continu gardé, 70 A |
| [`esc-geprc-gep-bls50a-4-en-1`](https://geprc.com/product/gep-bls50a-4in1-esc/) | « Continuous Current：50A » | non | continu gardé, 50 A |
| [`esc-geprc-gep-bls60a-4-en-1`](https://geprc.com/product/gep-bls60a-4in1-esc/) | « Continuous Current：60A » | non | continu gardé, 60 A |
| [`esc-iflight-blitz-e55-4-en-1`](https://shop.iflight.com/BLITZ-E55-4-IN-1-2-6S-ESC-Pro1694) | « Constant: 55 Amps » | non | continu gardé, 55 A |
| [`esc-iflight-blitz-e55r-4-en-1`](https://shop.iflight.com/BLITZ-E55R-4-IN-1-ESC-Pro2043) | « Max. Continuous Current: 55A » | non (« max », admis) | continu gardé, 55 A |
| [`esc-iflight-blitz-e55s-4-en-1`](https://shop.iflight.com/BLITZ-E55S-4-IN-1-ESC-Pro2052) | « Constant: 55 Amps » | non | continu gardé, 55 A |
| [`esc-iflight-blitz-mini-e55s-4-en-1`](https://shop.iflight.com/BLITZ-Mini-E55S-4-IN-1-ESC-Pro2062) | « Constant: 55 Amps » | non | continu gardé, 55 A |
| [`esc-iflight-borg-60-4-en-1`](https://shop.iflight.com/Borg-60-ESC-Pro3803) | « Max. Continuous Current: 60A » ; « continuous current handling of 60A » | non (« max », admis) | continu gardé, 60 A |
| [`esc-iflight-borg-60rs-4-en-1`](https://shop.iflight.com/Borg-60RS-ESC-Pro2290) | « Max. Continuous Current: 60A » ; « continuous current handling of 60A » | non (« max », admis) | continu gardé, 60 A |
| [`esc-iflight-borg-mini-60-v2-4-en-1`](https://shop.iflight.com/Borg-Mini-60-ESC-Pro2322) | « Max. Continuous Current: 60A » ; « continuous current handling of 60A » | non (« max », admis) | continu gardé, 60 A |
| [`esc-foxeer-reaper-f4-128k-65a-4-en-1`](https://www.foxeer.com/foxeer-reaper-f4-128k-65a-bl32-4in1-9-40v-esc-30-5-30-5mm-m3-g-420) | « Continuous /Burst Current 65A*4 / 100A*4 » | non | continu gardé, 65 A |
| [`esc-axisflying-argus-eco-60a-4-en-1`](https://www.axisflying.com/products/argus-eco-60a-esc-4-6s) | « Continuous Current: 60A » ; « 60A continuous / 70A burst » | non | continu gardé, 60 A |
| [`esc-axisflying-argus-mini-55a-4-en-1`](https://www.axisflying.com/products/argus-pro-mini-40-55a-esc-4-6s) | « Continuous Current: 55A » ; « 55A continuous, 65A burst » | non | continu gardé, 55 A |
| [`esc-geprc-gep-bl32-50a-96k-4-en-1`](https://geprc.com/product/gep-bl32-50a-96k-4in1esc/) | « Continue Current：50A » | non | continu gardé, 50 A |
| [`esc-geprc-gep-bl32-g50a-4-en-1`](https://geprc.com/product/gep-blheli-32-g50a-4in1-esc/) | « Continuous Current: 50A » | non | continu gardé, 50 A |
| [`esc-geprc-fettec-gf50a-4-en-1`](https://geprc.com/product/geprc-fettec-gf50a-4in1-dshot2400-esc/) | « Continuous current: 50A » | non | continu gardé, 50 A |
| [`esc-geprc-taker-h80-8s-bls-80a-4-en-1`](https://geprc.com/product/geprc-taker-h80_8s_bls-80a-4in1-esc/) | « Continue Current: 80A » | non | continu gardé, 80 A |
| [`esc-tbs-lucid-6s-60a-4-en-1`](https://www.team-blacksheep.com/product/lucid-4in1) | « 60A continuous, 70A burst rating » ; « Continuous Current 60 A » | non | continu gardé, 60 A |
| [`esc-tbs-lucid-8s-60a-4-en-1`](https://www.team-blacksheep.com/product/lucid-8s4in1) | « 60A continuous, 85A burst rating » ; « Continuous Current 60 A » | non | continu gardé, 60 A |
| [`esc-flycolor-trinx-g20-60a-4-en-1`](https://www.team-blacksheep.com/product/flycolor-trinx-g20-60a-esc-3-6s) | « Con. Current: 60A » ; « Continuous Current 60 A » | non | continu gardé, 60 A |
| [`esc-hobbywing-xrotor-g2-65a-4-en-1`](https://www.team-blacksheep.com/product/hobbywing-xrotor-fpv-g2-esc-4in1-65a) | « Cont./Peak Current: 65Ax4 » ; « Continuous Current 65 A » | non | continu gardé, 65 A (même chiffre pour la pointe) |
| [`esc-iflight-borg-60r-4-en-1`](https://shop.iflight.com/Borg-60RS-ESC-Pro2269) | « Max. Continuous Current: 60A » ; « continuous current handling of 60A » | non (« max », admis) | continu gardé, 60 A |
| [`esc-axisflying-argus-pro-65a-4-en-1`](https://www.axisflying.com/products/argus-pro-esc-55a-65a-3-6s-32bit) | « Continuous Current: 55A / 65A » | non | continu gardé, 65 A (65 A : version saisie) |
| [`esc-axisflying-argus-eco-55a-4-en-1`](https://www.axisflying.com/products/argus-eco-60a-55a-f405-stack) | « Continuous Current: 55A » ; « 55A/60A continuous » | non | continu gardé, 55 A |
| [`esc-foxeer-reaper-f4-mini-45a-4-en-1`](https://www.foxeer.com/foxeer-reaper-f4-mini-128k-45a-bl32-4in1-esc-20-20mm-m3-g-418) | « Continuous /Burst Current 45A*4 / 65A*4 » | non | continu gardé, 45 A |
| [`esc-foxeer-reaper-f4-mini-60a-4-en-1`](https://www.foxeer.com/foxeer-reaper-f4-mini-128k-4in1-bl32-60a-esc-9-40v-20-20mm-m3-g-419) | « Continuous /Burst Current 60A*4 / 100A*4 » | non | continu gardé, 60 A |
| [`esc-foxeer-reaper-f4-slim-mini-60a-4-en-1`](https://www.foxeer.com/foxeer-reaper-f4-slim-mini-esc-128k-60a-bl32-4in1-9-40v-20mm-m3-g-443) | « Continuous /Burst Current 60A*4 / 100A*4 » | non | continu gardé, 60 A |
| [`esc-foxeer-reaper-55a-8s-4-en-1`](https://www.foxeer.com/foxeer-f405-v2-plug-fc-reaper-55a-esc-8s-stack-video-switcher-servo-borameter-g-578) | « Continuous /Burst Current 55A*4 / 80A*4 » | non | continu gardé, 55 A |
| [`fc-speedybee-f745-aio-35a`](https://www.speedybee.com/speedybee-f745-35a-bls-25-5x25-5-aio-flight-controller/) | « Continuous Current 35A * 4 » | non | continu gardé, 35 A |
| [`fc-foxeer-reaper-aio-v4-f745-35a`](https://www.foxeer.com/foxeer-reaper-aio-v4-f745-mpu6000-35a-bluejay-bls-2-4s-g-542) | « Continuous /Burst Current 35A x 4/ 45A x 4 » | non | continu gardé, 35 A |
| [`fc-foxeer-reaper-aio-v3-f745-45a`](https://www.foxeer.com/foxeer-reaper-aio-v3-f745-45a-bls-bluejay-2-6s-g-454) | « Continuous /Burst Current 45A x 4/ 50A x 4 » | non | continu gardé, 45 A |
| [`fc-flycolor-raptor-mini-stack-f7-60a`](https://www.team-blacksheep.com/product/flycolor-raptor-mini-stack-60a-f7-tr20) | « Const Curr. : 60A » ; « Continuous Current 60 A » | non | continu gardé, 60 A |
| [`fc-happymodel-x12-elrs`](https://webleedfpv.com/products/happymodel-x12-elrs-aio-flight-controller) | « Built-in 12A(each) Blheli_S 4in1 ESC » ; « Current: 12A continuous peak 15A (3 seconds) » | non | continu gardé, 12 A |
| [`fc-hdzero-aio5`](https://webleedfpv.com/products/hdzero-aio5) | « Built-in 5A(each) BLHeli_S 4-in-1 ESC » ; « HV Current: 5A continuous peak 6A (3 seconds) » | non | continu gardé, 5 A |

- **X12 et AIO5** : lues chez Happymodel et HobbyRC (BUG-011). La page d'origine, chez weBLEEDfpv, est dans « Ne pas lire ».
- **Aucun chiffre plus bas** pour la même version sur ces pages. Les autres chiffres sont des pointes, des totaux égaux à quatre fois le courant par moteur, une autre version ou un autre produit.
- **« Up to » ailleurs, sans rapport avec le courant de l'ESC** : fréquence PWM, carte SD, sortie de 5 V.
- **Chez Rotorama**, déjà vu au BUG-011 ou dans ses copies : « up to 12A » et « ESC: 5A » pour la X12, « up to 5A » pour l'AIO5. Ce ne sont pas les pages retenues : décisions du BUG-011 gardées.

### Déjà relus avec cette règle au 041-5 (6)
| Pièce | Citation | Réserve | Décision |
|---|---|---|---|
| `fc-flywoo-goku-f405-hd-1-2s-12a-v2` | « support a continuous current of 12A per channel » | non | continu gardé, 12 A |
| `fc-darwinfpv-f435-15a-elrs` | « continuous current of 15A per channel » | non | continu gardé, 15 A |
| `fc-hdzero-aio15` | « Current: 15Ax4 continuous » | non | continu gardé, 15 A |
| `fc-foxeer-reaper-aio-f745-45a` | « Continuous /Burst Current 45A x 4/ 50A x 4 » | non | continu gardé, 45 A |
| `fc-hdzero-gamma-45a` | « Each motor output supports 45A continuous current » | non | continu gardé, 45 A |
| `fc-deepspace-talos-h7-40a` | « continuous current of 40A per channel » | non | continu gardé, 40 A |

### Pas relus (26), courant inchangé
Citations du [041-1](041-1-esc.md), non revérifiées. « Réseau » : hôte non autorisé par le réseau de la session, aucune page demandée. « Site exclu » : `docs/sites-a-lire.md`, non ouvert.

| Pièce | Citation du 041-1 | Réserve | Pourquoi | Courant |
|---|---|---|---|---|
| `esc-holybro-tekko32-f4-50a-4-en-1` | « Continuous Current: 50A x4 » | non | réseau | 50 A inchangé |
| `esc-holybro-tekko32-f4-60a-4-en-1` | « Continuous Current: 60A x4 » | non | réseau | 60 A inchangé |
| `esc-holybro-tekko32-f4-metal-65a-4-en-1` | « Continuous Current: 65A x4 » | non | réseau | 65 A inchangé |
| `esc-holybro-tekko32-f4-mini-50a-am32-4-en-1` | « Continuous current: 50A x4 » | non | réseau | 50 A inchangé |
| `esc-hglrc-60a-mini-6s-bl32-v1-4-en-1` | « Continuous Current: 60A per channel » (image) | non | site exclu | 60 A inchangé |
| `esc-hglrc-60a-mini-8s-32bit-v1-4-en-1` | « Continuous Current: 60A » | non | site exclu | 60 A inchangé |
| `esc-hglrc-specter-60a-bl32-4-en-1` | « Constant Current:60A » | non | site exclu | 60 A inchangé |
| `esc-rush-blade-60a-explorer-8s-4-en-1` | « Continuous/Peak Current 60A*4/70A*4 » (image) | non | site exclu | 60 A inchangé |
| `esc-sequre-blueson-a1-8s-70a-4-en-1` | « Continuous Current » « 6S 65A / 8S 70A » | non | réseau | 70 A inchangé |
| `esc-sequre-blueson-a2-8s-70a-4-en-1` | « Continuous Current » « 6S 65A / 8S 70A » | non | réseau | 70 A inchangé |
| `esc-sequre-e70-g1-70a-4-en-1` | « single-channel continuous current 70A » | non | réseau | 70 A inchangé |
| `esc-sequre-e70-g2-70a-4-en-1` | « single-channel continuous current 70A » | non | réseau | 70 A inchangé |
| `esc-lumenier-elite-pro-60a-am32-4-en-1` | « Constant Current: 60 Amps » ; « up to 60A per channel » | dans une autre phrase | site exclu | 60 A inchangé |
| `esc-lumenier-razor-led-f4-55a-am32-4-en-1` | « Constant Current: 55 Amps » | non | site exclu | 55 A inchangé |
| `esc-lumenier-mini-razor-pro-45a-am32-4-en-1` | « Constant: 45 Amps » | non | site exclu | 45 A inchangé |
| `esc-lumenier-micro-razor-30a-blheli-32-4-en-1` | « Constant: 30 Amps » | non | site exclu | 30 A inchangé |
| `esc-lumenier-siege-55a-am32-4-en-1` | « Constant Current: 55Amp » | non | site exclu | 55 A inchangé |
| `esc-lumenier-siege-80a-am32-4-en-1` | « Constant Current: 80A » | non | site exclu | 80 A inchangé |
| `esc-xilo-stax-v3-f4-50a-am32-4-en-1` | « Constant: 50 Amps (per channel) » | non | site exclu | 50 A inchangé |
| `esc-jhemcu-em-40a-4-en-1` | « Continuing current: 40A * 4 » | non | réseau | 40 A inchangé |
| `esc-jhemcu-ruibet-45a-4-en-1` | « Continuing current: 45A * 4 » | non | réseau | 45 A inchangé |
| `esc-jhemcu-ruibet-55a-4-en-1` | « Continuing current: 55A * 4 » | non | réseau | 55 A inchangé |
| `esc-hakrc-blheli-32-3220-65a-4-en-1` | « Continuous current: 65A » | non | réseau | 65 A inchangé |
| `esc-hakrc-blheli-32-65a-4-en-1` | « Maximum continuous working current: 65A » | non (« maximum », admis) | réseau | 65 A inchangé |
| `esc-hakrc-blheli-32-mini-40a-4-en-1` | « Maximum continuous working current: 40A » | non (« maximum », admis) | réseau | 40 A inchangé |
| `esc-hakrc-bls-35a-4-en-1` | « Maximum continuous working current: 35A » | non (« maximum », admis) | réseau | 35 A inchangé |

- **Lumenier Elite Pro 60A**, page pas relue : la fiche dit « Constant Current: 60 Amps » sans réserve ; « up to 60A per channel » est une autre phrase, même chiffre. Pas une contradiction : continu gardé.
- **HAKRC 65A, Mini 40A et BLS 35A** : « Maximum continuous working current » veut dire continu, comme chez iFlight. Page pas relue : l'absence de condition ou de chiffre plus bas reste à vérifier.
- **Les 15 pièces bloquées par le réseau** (Holybro, SEQURE, JHEMCU, HAKRC) : les citations du 041-1 suffisent pour l'instant, à relire plus tard (chef de projet, 2026-12-28).

### Effet sur les builds
Aucun : les données sont celles de `develop`. L'erreur aurait changé 3 526 586 combinaisons « ok » de ces cinq ESC en « non vérifié », sans perdre d'alerte.

### Lecture des sites
- `robots.txt` lu d'abord sur geprc.com, shop.iflight.com, www.axisflying.com, www.foxeer.com et www.team-blacksheep.com : rien contre ces pages. 15 pages, 4 s au moins entre deux d'un même site, aucun refus.
- holybro.com, sequremall.com, www.jhemcu.com et www.hakrc.com : bloqués par le réseau dès le `robots.txt`. Aucun nouvel essai.
- Images et notices PDF non lues.

### Tester
`npx jest courants-up-to-072 courant-esc-066 catalogue-esc-fc-041-1 src/catalogue`. Rien à voir sur l'appareil.

### Résultats
Types et lint sans erreur. Après la correction, `--maxWorkers=1`, tout est vert :
- domaine, builds compris : 61 suites, 4 147 tests ;
- `src` (catalogue compris) et outillage : 57 suites, 2 160 tests.

Contre-épreuve : Borg 60 passé en annoncé, 1 échec ; « continuous current of up to 55A » cité sur un ESC continu, 1 échec ; « Max. Continuous Current: 55A » cité au même endroit, accepté. Tout est annulé.

Laissés à la CI : écrans et autres suites (aucune donnée ni aucun code changés), `expo-doctor`, export mobile.

### Reste à faire plus tard
- Relire les 15 pièces bloquées, si le réseau s'ouvre à holybro.com, sequremall.com, www.jhemcu.com et www.hakrc.com et si leur `robots.txt` le permet.
- Les 11 autres sont sur des sites exclus : à ouvrir par une personne.

## Revue + QA (2026-12-28)
**Verdict : vert.** Règle juste, 45 citations exactes, aucune donnée changée. **Non vérifié sur appareil** (rien de visible ne change).

**Bloquant** : aucun. **Important** : aucun.

**Mineur, corrigé en revue**
- Test : la lecture d'une phrase (« max current » refusé, par exemple) n'était essayée que sur des phrases écrites dans le test. Elle sert maintenant sur le catalogue : si la remarque d'un courant continu cite des ampères, une des citations doit dire « continu », sans « up to », avec le chiffre saisi.
- Règle de cette fiche : « pour la même version » manquait après « un chiffre plus bas ailleurs » ; `docs/catalogue.md` le disait déjà.

### Vérifié
- **`src` identique à `develop`**, un seul fichier de test ajouté, aucun autre modifié.
- **Règle** : pas de contradiction avec le 041-1 (HAKRC « Maximum continuous working current » gardés, BLS 55A retiré pour son titre « 50A »), le 066 ni le BUG-011. SEQURE Blueson « 6S 65A / 8S 70A » et Argus « 55A / 65A » : deux versions, pas un chiffre plus bas.
- **Comptes**, par script : 45 + 6 + 26 = 77, les mêmes pièces que les courants continus du catalogue, sans doublon ni oubli ; valeurs et adresses égales aux données. Pas relus : 15 bloqués par le réseau, 11 sur des sites exclus.
- **45 pages enregistrées**, relues dans le HTML par un script à part, aucun site ouvert : toutes les citations y sont, pour la bonne version. Aucun « up to » dans une phrase « continu », aucun chiffre plus bas pour la même version, aucune condition sur le courant continu. Les durées ne portent que sur la pointe.
- **6 du 041-5 et 26 pas relus** : citations retrouvées dans les remarques du catalogue et au 041-1, pas sur les pages.

### Contre-épreuves
Trois, toutes détectées, puis annulées (`git diff` vide sur `src`) : Borg 60 en annoncé ; Talos F405 20A (« up to 20A ») en continu ; OddityRC F7 40A (« Maximum current: 40A ») en continu, vu seulement par le contrôle ajouté.

### Limites
- Le test lit les remarques, pas les pages : la plupart des ESC n'y citent pas leur courant. Une réserve oubliée ne se trouve qu'en relisant la page.
- Texte des images et notices PDF non lu.

### Résultats
Suite complète, en neuf parties : 290 suites, 11 092 tests verts. Types et lint sans erreur. `expo-doctor` et export mobile non lancés : à la CI.
