# BUG-011 — Courant des ESC déjà au catalogue : prouvé continu, par moteur ?

- Trouvé le 2026-12-25 pendant le lot 041-1.
- Gravité : à établir à la relecture. Un courant de pointe ou un total pris pour un courant continu par moteur donnerait un faux « ok » au contrôle de l'ESC.
- Statut : **bloqué** (2026-12-25) : poids de l'Argus Eco 60A traité ; 54 courants non relus, lecture des pages empêchée par le contrôle automatique des commandes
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
| `esc-speedybee-bls-55a-30x30` | 55 A | [page](https://www.speedybee.com/speedybee-f405-v4-bls-55a-30x30-fc-esc-stack/) | non relue | inchangé |
| `esc-speedybee-bls-60a-30x30-4-en-1` | 60 A | [page](https://www.speedybee.com/speedybee-bls-60a-30x30-4-in-1-esc/) | non relue | inchangé |
| `esc-speedybee-bls-50a-30x30-4-en-1` | 50 A | [page](https://www.speedybee.com/speedybee-f405-bls-50a-30x30-4-in-1-esc/) | non relue | inchangé |
| `esc-speedybee-f7-v3-bl32-50a-4-en-1` | 50 A | [page](https://www.speedybee.com/speedybee-f7-v3-bl32-50a-4-in-1-esc/) | non relue | inchangé |
| `esc-speedybee-ox32-55a-4-en-1` | 55 A | [page](https://www.speedybee.com/speedybee-f405-v5-55a-stack/) | non relue | inchangé |
| `esc-speedybee-bls-35a-mini-v2-4-en-1` | 35 A | [page](https://www.speedybee.com/speedybee-f405-mini-bls-35a-20x20-stack/) | non relue | inchangé |
| `esc-geprc-taker-h60-bls-60a-4-en-1` | 60 A | [page](https://geprc.com/product/geprc-taker-h60_bls-60a-4in1-esc/) | non relue | inchangé |
| `esc-geprc-taker-h80-bls-80a-4-en-1` | 80 A | [page](https://geprc.com/product/geprc-taker-h80_bls-80a-4in1-esc/) | non relue | inchangé |
| `esc-geprc-taker-h65-8s-32bit-65a-4-en-1` | 65 A | [page](https://geprc.com/product/geprc-taker-h65_8s_32bit-65a-4in1-esc/) | non relue | inchangé |
| `esc-geprc-taker-h65-8s-bls-65a-4-en-1` | 65 A | [page](https://geprc.com/product/geprc-taker-h65_8s_bls-65a-4in1-esc/) | non relue | inchangé |
| `esc-geprc-taker-h60-mini-am32-60a-4-en-1` | 60 A | [page](https://geprc.com/product/geprc-taker-h60-mini-am32-60a-4in1-esc/) | non relue | inchangé |
| `esc-geprc-taker-e55-96k-bl32-55a-4-en-1` | 55 A | [page](https://geprc.com/product/geprc-taker-e55_96k-bl32-4in1-esc-55a/) | non relue | inchangé |
| `esc-geprc-taker-h70-96k-bl32-70a-4-en-1` | 70 A | [page](https://geprc.com/product/geprc-taker-h70_96k-bl32-4in1-esc/) | non relue | inchangé |
| `esc-geprc-gep-bls50a-4-en-1` | 50 A | [page](https://geprc.com/product/gep-bls50a-4in1-esc/) | non relue | inchangé |
| `esc-geprc-gep-bls60a-4-en-1` | 60 A | [page](https://geprc.com/product/gep-bls60a-4in1-esc/) | non relue | inchangé |
| `esc-iflight-blitz-e55-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-E55-4-IN-1-2-6S-ESC-Pro1694) | non relue | inchangé |
| `esc-iflight-blitz-e55r-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-E55R-4-IN-1-ESC-Pro2043) | non relue | inchangé |
| `esc-iflight-blitz-e55s-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-E55S-4-IN-1-ESC-Pro2052) | non relue | inchangé |
| `esc-iflight-blitz-mini-e55s-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-Mini-E55S-4-IN-1-ESC-Pro2062) | non relue | inchangé |
| `esc-iflight-borg-60-4-en-1` | 60 A | [page](https://shop.iflight.com/Borg-60-ESC-Pro3803) | non relue | inchangé |
| `esc-iflight-borg-60rs-4-en-1` | 60 A | [page](https://shop.iflight.com/Borg-60RS-ESC-Pro2290) | non relue | inchangé |
| `esc-iflight-borg-mini-60-v2-4-en-1` | 60 A | [page](https://shop.iflight.com/Borg-Mini-60-ESC-Pro2322) | non relue | inchangé |
| `esc-foxeer-reaper-f4-128k-65a-4-en-1` | 65 A | [page](https://www.foxeer.com/foxeer-reaper-f4-128k-65a-bl32-4in1-9-40v-esc-30-5-30-5mm-m3-g-420) | non relue | inchangé |
| `esc-axisflying-argus-eco-60a-4-en-1` | 60 A | [page](https://www.axisflying.com/products/argus-eco-60a-esc-4-6s) | non relue | inchangé |
| `esc-speedybee-blheli-s-35a-mini-4-en-1` | 35 A | [page](https://www.speedybee.com/speedybee-f7-mini-35a-3-6s-8-bit-flight-controller-stack/) | non relue | inchangé |
| `esc-axisflying-argus-mini-55a-4-en-1` | 55 A | [page](https://www.axisflying.com/products/argus-pro-mini-40-55a-esc-4-6s) | non relue | inchangé |

## Cartes avec ESC intégré (28)
| Pièce | Au catalogue | Source | Texte cité | Décision |
|---|---|---|---|---|
| `fc-speedybee-f405-aio-40a` | 40 A | [page](https://www.speedybee.com/speedybee-f405-aio-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | non relue | inchangé |
| `fc-speedybee-f405-aio-v2-35a` | 35 A | [page](https://www.speedybee.com/speedybee-f405-aio-v2-35-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | non relue | inchangé |
| `fc-speedybee-f405-aio-v2-40a` | 40 A | [page](https://www.speedybee.com/speedybee-f405-aio-v2-35-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | non relue | inchangé |
| `fc-speedybee-f745-aio-35a` | 35 A | [page](https://www.speedybee.com/speedybee-f745-35a-bls-25-5x25-5-aio-flight-controller/) | non relue | inchangé |
| `fc-geprc-taker-f722-aio-35a-32bit` | 35 A | [page](https://geprc.com/product/geprc-taker-f722-35a-32bit-aio/) | non relue | inchangé |
| `fc-geprc-taker-f722-aio-45a-32bit` | 45 A | [page](https://geprc.com/product/geprc-taker-f722-45a-32bit-aio/) | non relue | inchangé |
| `fc-geprc-gep-f722-aio-45a-v2` | 45 A | [page](https://geprc.com/product/geprc-gep-f722-45a-aio/) | non relue | inchangé |
| `fc-geprc-taker-g4-aio-45a-8bit` | 45 A | [page](https://geprc.com/product/gep-taker-g4-45a-aio/) | non relue | inchangé |
| `fc-iflight-blitz-whoop-f7-aio-55a` | 55 A | [page](https://shop.iflight.com/BLITZ-Whoop-F7-AIO-Pro1927) | non relue | inchangé |
| `fc-foxeer-reaper-aio-v4-f745-35a` | 35 A | [page](https://www.foxeer.com/foxeer-reaper-aio-v4-f745-mpu6000-35a-bluejay-bls-2-4s-g-542) | non relue | inchangé |
| `fc-foxeer-reaper-aio-v3-f745-45a` | 45 A | [page](https://www.foxeer.com/foxeer-reaper-aio-v3-f745-45a-bls-bluejay-2-6s-g-454) | non relue | inchangé |
| `fc-axisflying-argus-aio-f745-40a` | 40 A | [page](https://www.axisflying.com/products/argus-40a-f745-aio-stack-4-6s) | non relue | inchangé |
| `fc-flycolor-raptor-aio-f7-45a-hd` | 45 A | [page](https://www.team-blacksheep.com/product/flycolor-raptor-aio-45a-f7-hd) | non relue | inchangé |
| `fc-flycolor-raptor-mini-stack-f7-60a` | 60 A | [page](https://www.team-blacksheep.com/product/flycolor-raptor-mini-stack-60a-f7-tr20) | non relue | inchangé |
| `fc-happymodel-crazyg473-v1-0` | 5 A | [page](https://www.happymodel.cn/index.php/2025/08/12/crazyg473-v1-0-aio-5-in-1-flight-controller-built-in-uart-elrs-and-5-8g-openvtx/) | non relue | inchangé |
| `fc-happymodel-x12-elrs` | absent (`courant_esc_ambigu`) | [page](https://webleedfpv.com/products/happymodel-x12-elrs-aio-flight-controller) | non relue | inchangé |
| `fc-newbeedrone-hummingbird-racespec-v2` | absent (`courant_esc_ambigu`) | [page](https://newbeedrone.com/products/hummingbird-whoop-racespec-v2-aio-flight-controller-expresslrselrs-2-4g-with-25-400mw-vtx) | non relue | inchangé |
| `fc-newbeedrone-beebrain-blv5` | absent (`courant_esc_ambigu`) | [page](https://newbeedrone.com/products/newbeedrone-beebrain-blv5-aio-flight-controller-expresslrselrs-2-4g-1) | non relue | inchangé |
| `fc-newbeedrone-beebrain-hd-g4` | absent (`courant_esc_ambigu`) | [page](https://newbeedrone.com/products/newbeedrone-beebrain-hd-g4-flight-controller-expresslrselrs2-4g) | non relue | inchangé |
| `fc-hdzero-aio5` | 5 A | [page](https://webleedfpv.com/products/hdzero-aio5) | non relue | inchangé |
| `fc-betafpv-matrix-1s-g4-5in1-ii-a-souder` | 12 A | [page](https://webleedfpv.com/products/matrix-1s-g4-5in1-ii-no-plugs) | non relue | inchangé |
| `fc-betafpv-matrix-1s-g4-5in1-ii-avec-connecteurs` | 12 A | [page](https://webleedfpv.com/products/matrix-1s-g4-5in1-ii-plugs) | non relue | inchangé |
| `fc-betafpv-matrix-1s-4in1` | 12 A | [page](https://webleedfpv.com/products/matrix-1s-brushless-flight-controller-4in1) | non relue | inchangé |
| `fc-betafpv-f4-aio-1s-frsky-futaba` | absent (`courant_esc_ambigu`) | [page](https://webleedfpv.com/products/betafpv-f4-aio-1s-brushless-flight-controller-frsky-futaba) | non relue | inchangé |
| `fc-fractal-engineering-sp8-1s-rev-03` | absent (`courant_esc_ambigu`) | [page](https://webleedfpv.com/products/fractal-sp8-1s-aio-flight-controller-rev-03) | non relue | inchangé |
| `fc-iflight-borg-g4-1s` | 12 A | [page](https://shop.iflight.com/Borg-G4-1S-AIO-Pro2392) | non relue | inchangé |
| `fc-iflight-blitz-f411-1s-whoop` | 5 A | [page](https://shop.iflight.com/BLITZ-F411-1S-5A-Whoop-AIO-Board-with-Built-in-Receiver-Pro1726) | non relue | inchangé |
| `fc-geprc-taker-f405-20a-elrs` | 20 A | [page](https://geprc.com/product/geprc-taker-f405-20a-elrs2-4g-24s-aio/) | non relue | inchangé |

Pages SpeedyBee : délai de 10 s entre deux lectures (`robots.txt`).

## Avancement (2026-12-25)

### Argus Eco 60A : retirée des listes
| Page Axisflying | Poids de la 60A | Dimensions |
|---|---|---|
| [ESC seul](https://www.axisflying.com/products/argus-eco-60a-esc-4-6s) | « Weight: 15.7g » | « 44.5×43×7mm » |
| [pile avec F405](https://www.axisflying.com/products/argus-eco-60a-55a-f405-stack) | « 60A Version », « Weight: 13.5g » | « 44.8×43×6mm » |

Les deux pages annoncent des versions 8 et 32 bits sans dire laquelle est pesée : rien ne tranche. La pièce passe en `retiree`, son poids et son identifiant ne changent pas ; les builds qui l'utilisent la gardent. Lu sur les copies faites au lot 041-1.

### Relecture des courants : empêchée
- Les `robots.txt` des 9 sites ont été lus (réponse 200). Aucun n'interdit les pages produit, y compris aux robots d'IA. SpeedyBee demande 10 s entre deux lectures.
- **Aucune page produit n'a été demandée** : le contrôle automatique des commandes a bloqué la lecture deux fois, la seconde après l'accord du porteur du 2026-12-25 pour 7 sites. Rien n'a été essayé autrement. Aucun site n'a refusé.
- webleedfpv.com et newbeedrone.com sont exclus de la lecture automatique : leur `robots.txt` contient des consignes adressées aux assistants d'IA, qui n'ont pas été suivies.
- Courants : **0 gardé après lecture, 0 retiré, 54 non relus**. Rien n'a changé pour eux.

### À lire par le porteur (20 pages)
Une seule question : le courant est-il écrit **continu**, et **par moteur** (« x4 », « per channel ») ? Recopier le texte exact ou faire une capture.

Sites exclus de la lecture automatique (10 cartes, dont 6 déjà sans courant) :
1. [Happymodel X12 ELRS](https://webleedfpv.com/products/happymodel-x12-elrs-aio-flight-controller) : absent au catalogue
2. [NewBeeDrone HummingBird RaceSpec V2](https://newbeedrone.com/products/hummingbird-whoop-racespec-v2-aio-flight-controller-expresslrselrs-2-4g-with-25-400mw-vtx) : absent au catalogue
3. [NewBeeDrone BeeBrain BLV5](https://newbeedrone.com/products/newbeedrone-beebrain-blv5-aio-flight-controller-expresslrselrs-2-4g-1) : absent au catalogue
4. [NewBeeDrone BeeBrain HD G4](https://newbeedrone.com/products/newbeedrone-beebrain-hd-g4-flight-controller-expresslrselrs2-4g) : absent au catalogue
5. [HDZero AIO5](https://webleedfpv.com/products/hdzero-aio5) : 5 A au catalogue
6. [BETAFPV Matrix 1S G4 5IN1 II à souder](https://webleedfpv.com/products/matrix-1s-g4-5in1-ii-no-plugs) : 12 A au catalogue
7. [BETAFPV Matrix 1S G4 5IN1 II avec connecteurs](https://webleedfpv.com/products/matrix-1s-g4-5in1-ii-plugs) : 12 A au catalogue
8. [BETAFPV Matrix 1S 4IN1](https://webleedfpv.com/products/matrix-1s-brushless-flight-controller-4in1) : 12 A au catalogue
9. [BETAFPV F4 AIO 1S FrSky/Futaba](https://webleedfpv.com/products/betafpv-f4-aio-1s-brushless-flight-controller-frsky-futaba) : absent au catalogue
10. [Fractal Engineering SP8 1S Rev-03](https://webleedfpv.com/products/fractal-sp8-1s-aio-flight-controller-rev-03) : absent au catalogue

Cartes tout-en-un où une erreur compte le plus : petits courants, qui peuvent être un total, puis les plus forts :
11. [Happymodel CrazyG473 V1.0](https://www.happymodel.cn/index.php/2025/08/12/crazyg473-v1-0-aio-5-in-1-flight-controller-built-in-uart-elrs-and-5-8g-openvtx/) : 5 A au catalogue
12. [iFlight BLITZ F411 1S Whoop](https://shop.iflight.com/BLITZ-F411-1S-5A-Whoop-AIO-Board-with-Built-in-Receiver-Pro1726) : 5 A au catalogue
13. [iFlight Borg G4 1S](https://shop.iflight.com/Borg-G4-1S-AIO-Pro2392) : 12 A au catalogue
14. [GEPRC TAKER F405 20A ELRS](https://geprc.com/product/geprc-taker-f405-20a-elrs2-4g-24s-aio/) : 20 A au catalogue
15. [Flycolor Raptor Mini Stack F7 60A](https://www.team-blacksheep.com/product/flycolor-raptor-mini-stack-60a-f7-tr20) : 60 A au catalogue
16. [iFlight BLITZ Whoop F7 AIO 55A](https://shop.iflight.com/BLITZ-Whoop-F7-AIO-Pro1927) : 55 A au catalogue
17. [GEPRC TAKER F722 AIO 45A 32Bit](https://geprc.com/product/geprc-taker-f722-45a-32bit-aio/) : 45 A au catalogue
18. [GEPRC GEP-F722-45A AIO V2](https://geprc.com/product/geprc-gep-f722-45a-aio/) : 45 A au catalogue
19. [GEPRC TAKER G4 AIO 45A 8Bit](https://geprc.com/product/gep-taker-g4-45a-aio/) : 45 A au catalogue
20. [Flycolor Raptor AIO F7 45A HD](https://www.team-blacksheep.com/product/flycolor-raptor-aio-45a-f7-hd) : 45 A au catalogue

### À relire plus tard (34 pièces)
- **Cartes avec ESC intégré** : `fc-speedybee-f405-aio-40a`, `fc-speedybee-f405-aio-v2-35a`, `fc-speedybee-f405-aio-v2-40a`, `fc-speedybee-f745-aio-35a`, `fc-geprc-taker-f722-aio-35a-32bit`, `fc-foxeer-reaper-aio-v4-f745-35a`, `fc-foxeer-reaper-aio-v3-f745-45a`, `fc-axisflying-argus-aio-f745-40a`.
- **ESC seuls** : les 26 du premier tableau. Moins urgents : « par moteur » n'a pas besoin d'être écrit, et tous sont dans les seuils du PO (30 à 80 A, 8 A/g).

Au plus tard avant la publication publique. Si la lecture automatique devient possible, reprendre par ces listes.

### Vérifications
- Types et lint sans erreur, 82 suites et 3 859 tests verts, `expo-doctor` 20/20, construction Android et iOS réussie.
- Non vérifié sur appareil ; CI non exécutée.
