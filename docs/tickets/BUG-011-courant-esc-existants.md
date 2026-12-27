# BUG-011 — Courant des ESC déjà au catalogue : prouvé continu, par moteur ?

- Trouvé le 2026-12-25 pendant le lot 041-1.
- Gravité : à confirmer en fin de relecture ; 9 courants sur 27 pages lues ne suivaient pas la règle, tous sur des cartes. Un courant de pointe ou un total pris pour un courant continu par moteur donnerait un faux « ok » au contrôle de l'ESC.
- Statut : **ouvert. Première partie : revue + QA verte (2026-12-27) ; 27 pièces restent à relire** (8 ESC, 19 cartes) ; à finir **avant le prochain lot d'ESC ou de cartes tout-en-un (041-5)**, et au plus tard avant la publication publique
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
| `esc-speedybee-bls-55a-30x30` | 55 A | [page](https://www.speedybee.com/speedybee-f405-v4-bls-55a-30x30-fc-esc-stack/) | à relire | à décider |
| `esc-speedybee-bls-60a-30x30-4-en-1` | 60 A | [page](https://www.speedybee.com/speedybee-bls-60a-30x30-4-in-1-esc/) | à relire | à décider |
| `esc-speedybee-bls-50a-30x30-4-en-1` | 50 A | [page](https://www.speedybee.com/speedybee-f405-bls-50a-30x30-4-in-1-esc/) | à relire | à décider |
| `esc-speedybee-f7-v3-bl32-50a-4-en-1` | 50 A | [page](https://www.speedybee.com/speedybee-f7-v3-bl32-50a-4-in-1-esc/) | à relire | à décider |
| `esc-speedybee-ox32-55a-4-en-1` | 55 A | [page](https://www.speedybee.com/speedybee-f405-v5-55a-stack/) | à relire | à décider |
| `esc-speedybee-bls-35a-mini-v2-4-en-1` | 35 A | [page](https://www.speedybee.com/speedybee-f405-mini-bls-35a-20x20-stack/) | à relire | à décider |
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
| `esc-foxeer-reaper-f4-128k-65a-4-en-1` | 65 A | [page](https://www.foxeer.com/foxeer-reaper-f4-128k-65a-bl32-4in1-9-40v-esc-30-5-30-5mm-m3-g-420) | à relire | à décider |
| `esc-axisflying-argus-eco-60a-4-en-1` | 60 A | [page](https://www.axisflying.com/products/argus-eco-60a-esc-4-6s) | « Continuous Current: 60A » | continu, « par moteur » non écrit : gardé |
| `esc-speedybee-blheli-s-35a-mini-4-en-1` | 35 A | [page](https://www.speedybee.com/speedybee-f7-mini-35a-3-6s-8-bit-flight-controller-stack/) | à relire | à décider |
| `esc-axisflying-argus-mini-55a-4-en-1` | 55 A | [page](https://www.axisflying.com/products/argus-pro-mini-40-55a-esc-4-6s) | « Continuous Current: 55A » | continu, « par moteur » non écrit : gardé |

## Cartes avec ESC intégré (28)
| Pièce | Au catalogue | Source | Texte cité | Décision |
|---|---|---|---|---|
| `fc-speedybee-f405-aio-40a` | 40 A | [page](https://www.speedybee.com/speedybee-f405-aio-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | à relire | à décider |
| `fc-speedybee-f405-aio-v2-35a` | 35 A | [page](https://www.speedybee.com/speedybee-f405-aio-v2-35-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | à relire | à décider |
| `fc-speedybee-f405-aio-v2-40a` | 40 A | [page](https://www.speedybee.com/speedybee-f405-aio-v2-35-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | à relire | à décider |
| `fc-speedybee-f745-aio-35a` | 35 A | [page](https://www.speedybee.com/speedybee-f745-35a-bls-25-5x25-5-aio-flight-controller/) | à relire | à décider |
| `fc-geprc-taker-f722-aio-35a-32bit` | 35 A | [page](https://geprc.com/product/geprc-taker-f722-35a-32bit-aio/) | « Continuous Current: 35A » | continu, « par moteur » non écrit : **retiré** |
| `fc-geprc-taker-f722-aio-45a-32bit` | 45 A | [page](https://geprc.com/product/geprc-taker-f722-45a-32bit-aio/) | « Continuous Current: 45A » | continu, « par moteur » non écrit : **retiré** |
| `fc-geprc-gep-f722-aio-45a-v2` | 45 A | [page](https://geprc.com/product/geprc-gep-f722-45a-aio/) | « Continuous current: 45A » | continu, « par moteur » non écrit : **retiré** |
| `fc-geprc-taker-g4-aio-45a-8bit` | 45 A | [page](https://geprc.com/product/gep-taker-g4-45a-aio/) | « Continuous Current：45A » | continu, « par moteur » non écrit : **retiré** |
| `fc-iflight-blitz-whoop-f7-aio-55a` | 55 A | [page](https://shop.iflight.com/BLITZ-Whoop-F7-AIO-Pro1927) | « Output current: 55A, peak value 65A (10 seconds) » | ni « continu », ni « par moteur » : **retiré** |
| `fc-foxeer-reaper-aio-v4-f745-35a` | 35 A | [page](https://www.foxeer.com/foxeer-reaper-aio-v4-f745-mpu6000-35a-bluejay-bls-2-4s-g-542) | à relire | à décider |
| `fc-foxeer-reaper-aio-v3-f745-45a` | 45 A | [page](https://www.foxeer.com/foxeer-reaper-aio-v3-f745-45a-bls-bluejay-2-6s-g-454) | à relire | à décider |
| `fc-axisflying-argus-aio-f745-40a` | 40 A | [page](https://www.axisflying.com/products/argus-40a-f745-aio-stack-4-6s) | « ESC Current: 40A continuous » ; « Continuous Current: 40A » | continu, « par moteur » non écrit : **retiré** |
| `fc-flycolor-raptor-aio-f7-45a-hd` | 45 A | [page](https://www.team-blacksheep.com/product/flycolor-raptor-aio-45a-f7-hd) | à relire | à décider |
| `fc-flycolor-raptor-mini-stack-f7-60a` | 60 A | [page](https://www.team-blacksheep.com/product/flycolor-raptor-mini-stack-60a-f7-tr20) | à relire | à décider |
| `fc-happymodel-crazyg473-v1-0` | 5 A | [page](https://www.happymodel.cn/index.php/2025/08/12/crazyg473-v1-0-aio-5-in-1-flight-controller-built-in-uart-elrs-and-5-8g-openvtx/) | à relire | à décider |
| `fc-happymodel-x12-elrs` | absent (`courant_esc_ambigu`) | [page](https://webleedfpv.com/products/happymodel-x12-elrs-aio-flight-controller) | à relire | à décider |
| `fc-newbeedrone-hummingbird-racespec-v2` | absent (`courant_esc_ambigu`) | [page](https://newbeedrone.com/products/hummingbird-whoop-racespec-v2-aio-flight-controller-expresslrselrs-2-4g-with-25-400mw-vtx) | à relire | à décider |
| `fc-newbeedrone-beebrain-blv5` | absent (`courant_esc_ambigu`) | [page](https://newbeedrone.com/products/newbeedrone-beebrain-blv5-aio-flight-controller-expresslrselrs-2-4g-1) | à relire | à décider |
| `fc-newbeedrone-beebrain-hd-g4` | absent (`courant_esc_ambigu`) | [page](https://newbeedrone.com/products/newbeedrone-beebrain-hd-g4-flight-controller-expresslrselrs2-4g) | à relire | à décider |
| `fc-hdzero-aio5` | 5 A | [page](https://webleedfpv.com/products/hdzero-aio5) | à relire | à décider |
| `fc-betafpv-matrix-1s-g4-5in1-ii-a-souder` | 12 A | [page](https://webleedfpv.com/products/matrix-1s-g4-5in1-ii-no-plugs) | à relire | à décider |
| `fc-betafpv-matrix-1s-g4-5in1-ii-avec-connecteurs` | 12 A | [page](https://webleedfpv.com/products/matrix-1s-g4-5in1-ii-plugs) | à relire | à décider |
| `fc-betafpv-matrix-1s-4in1` | 12 A | [page](https://webleedfpv.com/products/matrix-1s-brushless-flight-controller-4in1) | à relire | à décider |
| `fc-betafpv-f4-aio-1s-frsky-futaba` | absent (`courant_esc_ambigu`) | [page](https://webleedfpv.com/products/betafpv-f4-aio-1s-brushless-flight-controller-frsky-futaba) | à relire | à décider |
| `fc-fractal-engineering-sp8-1s-rev-03` | absent (`courant_esc_ambigu`) | [page](https://webleedfpv.com/products/fractal-sp8-1s-aio-flight-controller-rev-03) | à relire | à décider |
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
- Argus Eco 60A : contradiction de poids à noter dans sa remarque (demande du BUG-009), non traitée ici.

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
