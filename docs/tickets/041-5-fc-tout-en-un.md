# 041-5 — FC et cartes tout-en-un

- Taille : M — Écran : non
- Ticket parent : [041](041-elargir-catalogue.md). Dépend de : 041-1, [066](066-courant-esc-annonce.md), [BUG-011](BUG-011-courant-esc-existants.md), terminés.
- Branche : `feature/041-5-fc-tout-en-un`
- Statut : **fusionné** (2026-12-28), revue + QA verte. **Non vérifié sur appareil.**

## But
Ajouter environ 45 FC et cartes tout-en-un (FC + ESC), du whoop au 7 pouces, moins si les preuves manquent. La source passe avant la quantité.

## Critères d'acceptation
1. Page ouverte et datée ; poids publié pour une seule carte, sinon la pièce n'entre pas. Donnée absente ou contradictoire : champ absent.
2. `courant_continu_a` seulement si la page écrit « continu » et « par moteur » sans se contredire ; sinon `courant_annonce_a` et `courant_esc_ambigu` (066). Dans le doute, annoncé.
3. Aucun doublon, aucune pièce existante modifiée, aucun texte affiché changé.
4. Tailles : 65 et 75 mm, 2 à 3,5, 5 et 7 pouces ; FC de 30,5 et 20 mm, tout-en-un de 25,5 mm.
5. `versionCatalogue` : 2026.12.30 dans les neuf fichiers.

## Réalisation (2026-12-28)

**46 cartes** (`fc.json` : 69 → 115) : 21 FC sans ESC et 25 tout-en-un, dont **6 au courant continu prouvé** et **19 au courant seulement annoncé**. Chiffres après la revue ; 47 à la livraison du développeur.

Les citations sont celles de la page en lien, sauf les espaces et retours à la ligne.

### FC sans ESC intégré
| Carte | Poids | S | Entraxe (mm) | Tailles | Courant |
|---|---|---|---|---|---|
| [GEPRC GEP-F405-HD V2](https://geprc.com/product/gep-f405-hd-v2-flight-controller/) | 7,7 g : « Weight：7.7g » | 3-6S | 30,5 | 5po | – |
| [Foxeer H7 MPU6000](https://www.foxeer.com/foxeer-h7-mpu6000-fc-8s-dual-bec-barometer-x8-g-503) | 7,8 g : « 7.8g » | 4-8S | 30,5 | 5po | – |
| [Foxeer F722 V4 MPU6000 8S](https://www.foxeer.com/foxeer-f722-v4-fc-mpu6000-8s-dual-bec-barometer-x8-g-502) | 7,7 g : « 7.7g » | 4-8S | 30,5 | 5po | – |
| [iFlight Borg H7](https://shop.iflight.com/Borg-H7-Flight-Controller-Pro3832) | 17 g : « Weight: 17g±1 » | 4-12S | 30,5 | 5po, 7po | – |
| [Skystars F7 HD WiFi](https://www.hobbyrc.co.uk/skystars-f7-hd-wifi-flight-controller) | 6,9 g : « Weight: 6.9g » | 3-6S | 30,5 | 5po | – |
| [Matek H743-SLIM V4](https://www.hobbyrc.co.uk/matek-h743-slim-flight-controller) | 7 g : « Weight: 7g » | 2-8S | 30,5 | 5po | – |
| [Matek F405-HDTE](https://www.hobbyrc.co.uk/matek-f405-hdte-flight-controller) | 7 g : « Weight: 7g » | 3-12S | 30,5 | 5po | – |
| [Rush Blade F722 V2 Digital](https://www.hobbyrc.co.uk/rushfpv-blade-f722-fc-digital) | 11 g : « Weight: 11g(without cable) » | 3-6S | 30,5 | 5po | – |
| [MicoAir H743 V2](https://www.rotorama.com/product/micoair-h743-v2) | 9 g : « Weight: 9g » | 2-6S | 30,5 | 5po | – |
| [Pilotix F405 V3](https://www.rotorama.com/product/pilotix-fc-pilotix-f405-v3-icm42688-cz) | 9,6 g : « Weight: 9.6 g » | 3-6S | 30,5 | 5po | – |
| [Flywoo GOKU F7 Pro V2](https://www.rotorama.com/product/flywoo-goku-f7-pro-v2-icm42688-2) | 9,9 g : « Weight: 9.9g » | 2-6S | 30,5 | 5po, 7po | – |
| [FlyingRC H7D Pro](https://www.rotorama.com/product/flyingrc-h7d-pro-h743) | 9,3 g : « FC weight: 9,3g » | 3-6S | 30,5 | 5po, 7po | – |
| [NewBeeDrone Hummingbird 305 F7 ELRS](https://www.rotorama.com/product/newbeedrone-hummingbird-305-f7-elrs) | 10 g : « Weight: 10g » | 3-8S | 30,5 | 5po, 7po | – |
| [FETtec FC G4 N V1.7](https://www.team-blacksheep.com/product/fettec-fc-g4-n-v1-7) | 5,37 g : « Weight: 5,37g » | 2-6S | 20 et 30,5 | 5po, 3.5po | – |
| [Foxeer H7 Mini MPU6000](https://www.foxeer.com/foxeer-h7-mini-mpu6000-fc-8s-dual-bec-barometer-g-504) | 5,6 g : « 5.6g » | 4-8S | 20 | 5po, 3.5po | – |
| [Foxeer F722 Mini V4 ICM42688](https://www.foxeer.com/foxeer-f722-mini-v4-fc-icm42688-g-611) | 4 g : « 4g » | 2-6S | 20 | 5po, 3.5po | – |
| [Foxeer F722 V4 Mini 8S double BEC](https://www.foxeer.com/foxeer-f722-v4-dual-bec-5v-10v-hv-8s-mini-flight-controller-g-455) | 5,6 g : « 5.6g » | 4-8S | 20 | 5po, 3.5po | – |
| [Skystars F7 RS](https://www.hobbyrc.co.uk/skystars-f7-rs-flight-controller-20mm) | 4,9 g : « Weight: 4.9g » | 3-6S | 20 | 5po, 3.5po | – |
| [Skystars F405 Mini HD V2](https://www.hobbyrc.co.uk/skystars-f405-hd-fc-20mm) | 4 g : « Weight: 4g » | 3-6S | 20 | 5po, 3.5po | – |
| [Rush Blade F722 Mini Analog](https://www.hobbyrc.co.uk/rushfpv-blade-f722-mini-fc-analogue) | 5 g : « Weight: 5g (Without Cables) » | 3-6S | 20 | 5po, 3.5po | – |
| [HGLRC Specter F722 Lite ELRS](https://www.rotorama.com/product/hglrc-specter-f722-lite-icm42688) | 4 g : « Weight: 4g » | 2-6S | 20 | 5po, 3.5po, 2po, 2.5po, 3po | – |

### Cartes tout-en-un
| Carte | Poids | S | Entraxe (mm) | Tailles | Courant de l'ESC |
|---|---|---|---|---|---|
| [BETAFPV Matrix 1S 3IN1](https://www.hobbyrc.co.uk/betafpv-matrix-1s-3in1-aio) | 3,8 g : « 3.8±0.1g (battery connector excluded) » | 1S | 25,5 | 65mm, 75mm | annoncé 12 A : « ESC: 12A continuous » |
| [BETAFPV Air G4 4IN1](https://www.hobbyrc.co.uk/betafpv-air-brushless-fc-g4-4in1-v10) | 2,9 g : « Weight: 2.9g » | 1S | 26 | 65mm, 75mm | annoncé 5 A : « Built-in ESC with 5A continuous » |
| [BETAFPV Matrix 1S P1 HD](https://www.rotorama.com/product/betafpv-matrix-1s-aio-p1-hd-12a-fc-esc-elrs-vtx) | 4,6 g : « Weight: 4,6g (without antenna and camera) » | 1S | 25,5 | 65mm, 75mm | annoncé 12 A : « Continuous current: 12A » |
| [Happymodel CrazyF405HD ELRS](https://www.hobbyrc.co.uk/happymodel-crazyf405hd-aio-elrs) | 4,8 g : « Weight: 4.8g (excluding power lead) » | 1-2S | 25,5 | 75mm | annoncé 12 A : « ESC rating: 12A continuous » |
| [Happymodel X14 ELRS](https://www.hobbyrc.co.uk/happymodel-x14-5-in-1-aio-flight-controller-elrs) | 8,3 g : « Weight: 8.3g (without battery lead and VTX antenna) » | 1-2S | 25,5 | 75mm | annoncé 12 A : « Continuous current: 12A » |
| [TBS Lucid AIO 1-2S](https://www.team-blacksheep.com/product/lucid-aio-2s) | 4 g : « Weight 4 g » | 1-2S | 25,5 | 65mm, 75mm | annoncé 7 A : « Continuous Current 7 A » |
| [Flywoo GOKU F405 HD 1-2S 12A V2](https://www.rotorama.com/product/flywoo-goku-f405-hd-1-2s-12a-aio-v2-elrs-bmi270) | 4,9 g : « Weight: 4,9g » | 1-2S | 25,5 | 75mm | continu 12 A : « support a continuous current of 12A per channel » |
| [GEPRC TAKER F411-12A-E](https://geprc.com/product/gep-taker-f411-12a-e-12s-aio/) | 4,2 g : « Weight: 4.2g » | 1-2S | 25,5 | 65mm, 75mm, 2po, 3po | annoncé 12 A : « Continuous Current: 12A » |
| [DarwinFPV F435 15A ELRS](https://www.rotorama.com/product/darwinfpv-f411-4-9g-15a-aio-fc-esc-rx-1-3s) | 4,9 g : « Weight: 4.9 g » | 1-3S | 25,5 | 65mm, 75mm, 2po, 2.5po, 3po | continu 15 A : « continuous current of 15A per channel » |
| [HDZero AIO15](https://www.hobbyrc.co.uk/hdzero-aio15) | 7,2 g : « Weight: 7.2g (with motor plugs) » | 2-3S | 25,5 | 75mm, 2po | continu 15 A : « Current: 15Ax4 continuous » |
| [BETAFPV F4 2-3S 20A V1](https://www.hobbyrc.co.uk/betafpv-f4-2-3s-20a-brushless-aio-flight-controller) | 5,58 g : « Weight: 5.58g (without motor connectors and power cable) » | 2-3S | 26 | 75mm, 2po | annoncé 20 A : « Built-in ESC with 20A continuous » |
| [Axisflying Argus H743 25A](https://www.axisflying.com/products/argus-h743-25a-aio-2-3s) | 6,2 g : « Net Weight 6.2g » | 2-3S | 25,5 | 75mm, 2po | annoncé 25 A : « 25A 4-in-1 » |
| [GEPRC TAKER F411 8Bit 12A](https://geprc.com/product/geprc-taker-f411-8bit-12a-aio/) | 7 g : « Weight: 7g » | 2-4S | 25,5 | 75mm, 2po | annoncé 12 A : « Continuous Current: 12A » |
| [iFlight BLITZ Whoop F411](https://shop.iflight.com/Whoop-AIO-F411-AIO-Pro1223) | 7,5 g : « Weight: 7.5g » | 2-4S | 25,5 | 75mm, 2po | annoncé 20 A : « Constant current: 20A » |
| [DeepSpace Talos F405 20A ELRS](https://www.rotorama.com/product/deepspace-talos-f405-20a-aio-fc-esc-elrs-rx) | 8,5 g : « Weight: 8.5g » | 2-4S | 25,5 | 75mm, 2po | annoncé 20 A : « continuous current of up to 20A per channel » |
| [Flywoo GOKU F405 HD 3-4S 20A ELRS](https://www.rotorama.com/product/flywoo-goku-f405-hd-3-4s-20a-aio-elrs) | 5,2 g : « Weight: 5.2g » | 3-4S | 25,5 | 2po, 2.5po, 3po | annoncé 20 A : « The ESCs can handle up to 20A per channel » |
| [GEPRC TAKER G4 35A](https://geprc.com/product/gep-taker-g4-35a-aio/) | 7,7 g : « Weight：7.7g » | 2-4S | 25,5 et 26,5 | 3.5po | annoncé 35 A : « Continuous Current：35A » |
| [GEPRC GEP-F411-35A](https://geprc.com/product/gep-f411-35a-aio-f411-fc-35a-2-6s-8bits-bls-esc-25-5mm/) | 8,8 g : « Weight: 8.8g » | 2-6S | 25,5 | 5po, 3.5po, 2po, 2.5po, 3po | annoncé 35 A : « Continue Current: 35A » |
| [Foxeer Reaper AIO F745 45A](https://www.foxeer.com/foxeer-reaper-f745-45a-bls-2-6s-aio-betaflight-inav-g-376) | 8,6 g : « 8.6g » | 2-6S | 25,5 | 3.5po | continu 45 A : « Continuous /Burst Current 45A x 4/ 50A x 4 » |
| [Skystars F405 AIO 40A](https://www.hobbyrc.co.uk/skystars-f405-aio) | 12,6 g : « Weight: 12.6g » | 3-6S | 25,5 | 3.5po, 3po | annoncé 40 A : « Current: 40A » |
| [HDZero Gamma 45A](https://www.hobbyrc.co.uk/hdzero-gamma-45a-aio) | 8,4 g : « Mounting: 25.5×25.5mm (Whoop/Toothpick), 8.4g » | 3-6S | 25,5 | 3.5po, 2.5po, 3po | continu 45 A : « Each motor output supports 45A continuous current » |
| [Rush Blade F7 AIO 45A](https://www.hobbyrc.co.uk/rushfpv-f7-45a-aio) | 9 g : « Weight: 9g » | 3-6S | 25,5 et 26,5 | 3.5po | annoncé 45 A : « ESC: 3-6S 45A » |
| [DeepSpace Talos H7 40A](https://www.rotorama.com/product/deepspace-talos-h7-am32-40a-aio) | 8,5 g : « Weight: 8,5g » | 3-6S | 25,5 | 3.5po | continu 40 A : « continuous current of 40A per channel » |
| [Flywoo GOKU GN745 45A V3](https://www.rotorama.com/product/goku-gn745-45a-aio-v3) | 9,4 g : « Weight: 9.4g » | 2-6S | 25,5 | 5po, 3.5po, 3po | annoncé 45 A : « with a current up to 45A » |
| [OddityRC F7 40A](https://www.rotorama.com/product/oddityrc-f7-40a-aio) | 8,8 g : « Weight: 8.8 g » | 4-6S | 25,5 et 26,5 | 5po, 3.5po, 2.5po, 3po | annoncé 40 A : « Maximum current: 40A » |

### Choix de saisie
- **Tailles** : celles écrites pour la carte ; sinon celles d'une carte voisine, nommée dans la remarque.
- **Lucid AIO 1-2S** : 7 A « continus », mais un total de 24 A, qui n'est pas quatre fois 7. Annoncé, 7 A.
- **FETtec FC G4 N** : 20 mm, puis 30 mm (saisi 30,5) sur pattes détachables.
- **Récepteur non saisi** sur la TAKER F411 8Bit 12A (vendue avec ou sans, un seul poids) et l'Air G4 4IN1 (récepteur cité, absent de la liste « FC+ESC+OSD+VTX »).
- **Poids avec dissipateur** : Skystars F405 AIO 40A, OddityRC F7 40A et Rush Blade F722 Mini Analog (coque en métal).
- **F722 V4 MPU6000 8S** : 7,7 g chez Foxeer, 8 g chez HobbyRC. Fabricant retenu.

### Cartes écartées
| Raison | Cartes |
|---|---|
| Pas de poids publié | GEPRC F722-BT-HD V2, F405-HD V1, F722-HD V1, SPAN F405 et F722 ; TBS Lucid H7, FETtec KISS FC, KISS Ultra V3, FCFC Mini V2, ZeeZ F7 ; Happymodel CrazyF411 ELRS, ELRS F4 5in1, SuperX, Super et Crux F405HD ; Sub250 Redfox A2 ; Skystars F722 HD Pro5 ; HDZero Halo Mini ; EMAX Tinyhawk II et III |
| Pas de fiche en texte ; images non lues | Axisflying Argus AIO 20A F405, H743 45A AIO, H743 Mini, pile Pro H743 |
| Poids ambigu | GEPRC STABLE V2 (fils et vis compris), iFlight Borg 5S RX (« Total Weight »), Axisflying Argus Pro F7 (page commune à deux versions), Flywoo F7 Pro Mini V2 (même poids que la version de 30,5 mm) |
| Données contradictoires | iFlight Borg F7 AIO (18 A chez iFlight, 12 A chez Rotorama), Skystars F722 Mini (2-6S et 3-6S) |
| S non publié en clair | Skystars H7 simple et double gyro, iFlight BLITZ Mini F4, Mini ATF435 et Thunder H7 |
| Trop grande pour nos châssis (retirée en revue) | Pilotix F405 65A V1, 79 x 100 mm |
| Hors de nos tailles | iFlight BLITZ H7 Pro et Borg H7 Pro (35 x 35 mm) ; GEPRC STABLE F411 (16 x 16 mm) |
| Même carte, ou variante très proche d'une carte retenue ou déjà présente | Foxeer F722 V4 Mini, V4 Mini MPU6000, Mini V4 Pro, F722 V4 X8 et V4 ICM42688 ; iFlight Defender 25 F411 ; Rush F722 Mini Digital ; Skystars Jupiter ; piles GEPRC TAKER |
| Prouvées, laissées de côté pour rester près de 45 | GEPRC F722-35A, 12A-F4 (arrêtée), 20A-F4 ; iFlight Defender 25 F7 et 16/20 F411 ; Axisflying H743 AIO 25A ; FETtec Mini AIO 15A ; NewBeeDrone Infinity G4 ; HGLRC Specter 25A ; JHEMCU GHF411 ; MicoAir 45A ; OddityRC H743 ; DarwinFPV F411 15A ; Skystars F7 HD 20 mm ; Flywoo ERVT, F405 1S 5A, HD 1S 12A et HD SE 20A |
| Entraxe non publié en clair | GEPRC Fettec G4 Alpha (ni la plage S), Hobbywing XRotor F7 Convertible |

### Lecture des sites
- Huit `robots.txt` lus d'abord, tous favorables. 138 pages lues, 4 s au moins entre deux pages d'un site.
- Aucun refus, aucun site non autorisé par le réseau. SpeedyBee : seul le plan du site a servi.
- **Rotorama** : une panne 502 pendant la lecture. Un seul nouvel essai avec le même agent, réussi.
- Images d'Axisflying : hébergeur non vérifié, non lues.

### Tester
`npx jest catalogue-fc-aio-041-5 courant-esc-066 src/catalogue`. Sur l'appareil : catalogue, « FC », chercher « Gamma » ou « Talos », puis poser la carte dans un build.

### Résultats
Types et lint sans erreur. `--maxWorkers=1`, tout est vert :
- domaine : 60 suites, 4 090 tests ;
- `src`, textes, données, pièces, quads, sauvegarde et outillage : 121 suites, 4 156 tests ;
- écrans : 88 suites, 2 227 tests.

Non lancés, laissés à la CI : `photos`, `qr`, `rappels`, `expo-doctor`, export mobile.

### Pour la revue (écrit avant elle, réponses plus bas)
- **Priorité : les huit courants continus.** Relire chaque page. Sept viennent d'une boutique. Le plus discutable : Talos F405, « continuous current of **up to** 20A per channel ».
- Le relevé du test et la saisie viennent de la même liste : le test protège d'un changement, pas d'une erreur de lecture. Un script a vérifié que chaque citation est dans la page, pas qu'elle parle bien de la carte.
- `courant-esc-066.test.ts` : 27 → 46 pièces après la revue, et le total de 24 A de la Lucid AIO ajouté aux chiffres ignorés.
- Règle ajoutée à `docs/catalogue.md` [P], à confirmer : récepteur en option ou incertain, rôle non saisi.
- Rush Blade F722 Mini Analog : coque en métal, sans `poids_avec_dissipateur`, comme la Blade F722 V2 Analog. Les ESC Rush à coque l'ont : à harmoniser ?

## Revue + QA (2026-12-28)
**Verdict : vert**, après corrections. **Non vérifié sur appareil.**

**Bloquant** : aucun restant. Les 47 cartes ont été comparées une par une au texte de leur page enregistrée. Poids, S, entraxe, marque et adresse justes ; aucune carte annoncée arrêtée.

**Important, corrigé en revue**
- **Talos F405 20A** : passe en courant annoncé. « Up to » n'est pas une garantie (chef de projet). Le tableau de la page écrit pourtant « Continuous current: 20A », sans « par moteur ».
- **Pilotix F405 65A V1** : retirée. La carte mesure 79 x 100 mm, et la page la destine aux châssis Pilotix PT V3 « or other large frames that can accommodate a board measuring 79 x 100 mm ». L'appli ne connaît que les trous de 30,5 mm : elle disait OK sur nos châssis de 7 pouces, et un test l'affirmait sur le Mark4 7. Son courant n'est pas en cause (« continuous current of 4x 65A » ; « Maximum continuous current: 65A »).

**Mineur, corrigé en revue**
- **Rush Blade F722 Digital** : devient « V2 Digital », nom et identifiant, avant la livraison. La page écrit « Current version is V2 ».
- **Rush Blade F722 Mini Analog** : `poids_avec_dissipateur`, comme les ESC Rush à coque. Sa coque en métal « provides perfect heat dissipation ». La Digital a une coque en plastique (« PC case ») : pas de réserve.
- **Matek H743-SLIM V4** : la page porte le nom de la V4, mais ne détaille que les cartes V1.0 et V1.5. Noté en remarque.
- `docs/catalogue.md` : règle « up to » ajoutée.

### Les huit courants dits continus
| Carte | Autres chiffres de la page | Décision |
|---|---|---|
| GOKU F405 HD 1-2S V2, 12 A | tableau « Continuous current: 12A » | gardé |
| DarwinFPV F435, 15 A | tableau « Continuous current: 15A » | gardé |
| HDZero AIO15, 15 A | pointe à part : « 18Ax4 peak (3s) » | gardé |
| Reaper AIO F745, 45 A | pointe à part : 50 A x 4 | gardé |
| HDZero Gamma, 45 A | « 45A continuous / 60A burst (per output) » | gardé |
| Talos H7, 40 A | tableau « Continuous current: 40A » | gardé |
| Talos F405, 20 A | « up to » | **annoncé** |
| Pilotix 65A | – | **carte retirée** |

Aucune condition de refroidissement, de durée ou de tension pour les six gardés. Cinq viennent d'une boutique, une du fabricant (Foxeer). Aucun courant annoncé ne dépasse le chiffre de sa page, hors pointe et total.

### Vérifié
- **Doublons** : aucun avec `fc.json` ni `esc.json` (page, nom, poids). La Reaper AIO F745 et la V3 déjà présente ont chacune leur page et leur poids (8,6 et 8,9 g).
- **Récepteur incertain, rôle non saisi** : juste. L'appli demande un récepteur de trop plutôt que d'en oublier un.
- **Matrix 1S 3IN1** : 3,8 g sans connecteur de batterie, 4,2 g avec. Pas de réserve, comme la 4IN1 et l'AIO5.
- **Builds** : chaque carte remplit le rôle FC, et ESC seulement si elle en contient un. Un courant annoncé ne donne jamais OK (46 pièces, chaque moteur et chaque S) ; un continu suffisant donne OK.
- **Lecture des sites** : huit `robots.txt` relus, aucun ne ferme les fiches ; 138 pages, 4 s au moins entre deux ; aucun site de « Ne pas lire » ; agent générique. Aucune page rouverte en revue.
- Aucun texte affiché ni écran modifié ; `versionCatalogue` 2026.12.30 dans les neuf fichiers.

### Tests ajoutés et contre-épreuve
Deux contrôles qui ne passent pas par le relevé du développeur : le courant continu relu dans la citation (« continuous », par moteur, même chiffre, jamais « up to »), et les rôles FC et ESC.

| Donnée faussée | Résultat |
|---|---|
| Gamma : « up to » ajouté à la citation | 1 échec |
| Talos F405 remis en continu | 4 échecs |
| Reaper AIO F745 sans rôle ESC | 6 échecs |
| Talos H7 : 50 A au lieu de 40 | 3 échecs |

Tout est annulé.

### Résultats de la revue
- Types et lint sans erreur ; export Android et iOS réussi.
- Suite complète, en trois parties avec `--maxWorkers=1` : 289 suites, 11 078 tests, tous verts (domaine 60 et 4 134 ; écrans 88 et 2 227 ; le reste 141 et 4 717).
- `expo-doctor` : 18 contrôles sur 20. Les deux autres n'ont pas pu joindre les serveurs d'Expo depuis le poste de revue : **non vérifiés**, à lire dans la CI. Aucune dépendance changée.

### À trancher, non bloquant
- **Lumenier Elite Pro 60A** (041-1) : gardée en continu avec « Constant Current: 60 Amps » et « up to 60A per channel », la même forme que la Talos F405. Appliquer la nouvelle règle aux ESC seuls ?
- **Taille de carte** : l'appli ne contrôle que les trous. La Talos F405 mesure 52,6 x 42 mm. Une réserve « carte très grande » permettrait aussi de reprendre la Pilotix. Texte à écrire par le PO.

## Décisions du chef de projet (2026-12-28)
- **Lumenier Elite Pro 60A** : inchangée pour l'instant. Les courants continus entrés avant la règle « up to » sont tous relus au 072, elle comprise.
- **Pilotix F405 65A V1** : retrait confirmé. Une carte que l'appli dit compatible à tort est pire qu'une carte absente ; le pilote peut l'ajouter à la main.
- **Taille des cartes** : à étudier par le PO, après les essais sur téléphone.
