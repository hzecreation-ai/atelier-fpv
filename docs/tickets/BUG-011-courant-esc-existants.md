# BUG-011 — Courant des ESC déjà au catalogue : prouvé continu, par moteur ?

- Trouvé le 2026-12-25 pendant le lot 041-1.
- Gravité : à établir à la relecture. Un courant de pointe ou un total pris pour un courant continu par moteur donnerait un faux « ok » au contrôle de l'ESC.
- Statut : **bloqué** (2026-12-25) : la lecture des pages attend une autorisation ; seul le poids de l'Argus Eco 60A est traité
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
| `esc-geprc-taker-h60-bls-60a-4-en-1` | 60 A | [page](https://geprc.com/product/geprc-taker-h60_bls-60a-4in1-esc/) | à relire | à décider |
| `esc-geprc-taker-h80-bls-80a-4-en-1` | 80 A | [page](https://geprc.com/product/geprc-taker-h80_bls-80a-4in1-esc/) | à relire | à décider |
| `esc-geprc-taker-h65-8s-32bit-65a-4-en-1` | 65 A | [page](https://geprc.com/product/geprc-taker-h65_8s_32bit-65a-4in1-esc/) | à relire | à décider |
| `esc-geprc-taker-h65-8s-bls-65a-4-en-1` | 65 A | [page](https://geprc.com/product/geprc-taker-h65_8s_bls-65a-4in1-esc/) | à relire | à décider |
| `esc-geprc-taker-h60-mini-am32-60a-4-en-1` | 60 A | [page](https://geprc.com/product/geprc-taker-h60-mini-am32-60a-4in1-esc/) | à relire | à décider |
| `esc-geprc-taker-e55-96k-bl32-55a-4-en-1` | 55 A | [page](https://geprc.com/product/geprc-taker-e55_96k-bl32-4in1-esc-55a/) | à relire | à décider |
| `esc-geprc-taker-h70-96k-bl32-70a-4-en-1` | 70 A | [page](https://geprc.com/product/geprc-taker-h70_96k-bl32-4in1-esc/) | à relire | à décider |
| `esc-geprc-gep-bls50a-4-en-1` | 50 A | [page](https://geprc.com/product/gep-bls50a-4in1-esc/) | à relire | à décider |
| `esc-geprc-gep-bls60a-4-en-1` | 60 A | [page](https://geprc.com/product/gep-bls60a-4in1-esc/) | à relire | à décider |
| `esc-iflight-blitz-e55-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-E55-4-IN-1-2-6S-ESC-Pro1694) | à relire | à décider |
| `esc-iflight-blitz-e55r-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-E55R-4-IN-1-ESC-Pro2043) | à relire | à décider |
| `esc-iflight-blitz-e55s-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-E55S-4-IN-1-ESC-Pro2052) | à relire | à décider |
| `esc-iflight-blitz-mini-e55s-4-en-1` | 55 A | [page](https://shop.iflight.com/BLITZ-Mini-E55S-4-IN-1-ESC-Pro2062) | à relire | à décider |
| `esc-iflight-borg-60-4-en-1` | 60 A | [page](https://shop.iflight.com/Borg-60-ESC-Pro3803) | à relire | à décider |
| `esc-iflight-borg-60rs-4-en-1` | 60 A | [page](https://shop.iflight.com/Borg-60RS-ESC-Pro2290) | à relire | à décider |
| `esc-iflight-borg-mini-60-v2-4-en-1` | 60 A | [page](https://shop.iflight.com/Borg-Mini-60-ESC-Pro2322) | à relire | à décider |
| `esc-foxeer-reaper-f4-128k-65a-4-en-1` | 65 A | [page](https://www.foxeer.com/foxeer-reaper-f4-128k-65a-bl32-4in1-9-40v-esc-30-5-30-5mm-m3-g-420) | à relire | à décider |
| `esc-axisflying-argus-eco-60a-4-en-1` | 60 A | [page](https://www.axisflying.com/products/argus-eco-60a-esc-4-6s) | à relire | à décider |
| `esc-speedybee-blheli-s-35a-mini-4-en-1` | 35 A | [page](https://www.speedybee.com/speedybee-f7-mini-35a-3-6s-8-bit-flight-controller-stack/) | à relire | à décider |
| `esc-axisflying-argus-mini-55a-4-en-1` | 55 A | [page](https://www.axisflying.com/products/argus-pro-mini-40-55a-esc-4-6s) | à relire | à décider |

## Cartes avec ESC intégré (28)
| Pièce | Au catalogue | Source | Texte cité | Décision |
|---|---|---|---|---|
| `fc-speedybee-f405-aio-40a` | 40 A | [page](https://www.speedybee.com/speedybee-f405-aio-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | à relire | à décider |
| `fc-speedybee-f405-aio-v2-35a` | 35 A | [page](https://www.speedybee.com/speedybee-f405-aio-v2-35-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | à relire | à décider |
| `fc-speedybee-f405-aio-v2-40a` | 40 A | [page](https://www.speedybee.com/speedybee-f405-aio-v2-35-40a-bluejay-25-5x25-5-3-6s-flight-controller/) | à relire | à décider |
| `fc-speedybee-f745-aio-35a` | 35 A | [page](https://www.speedybee.com/speedybee-f745-35a-bls-25-5x25-5-aio-flight-controller/) | à relire | à décider |
| `fc-geprc-taker-f722-aio-35a-32bit` | 35 A | [page](https://geprc.com/product/geprc-taker-f722-35a-32bit-aio/) | à relire | à décider |
| `fc-geprc-taker-f722-aio-45a-32bit` | 45 A | [page](https://geprc.com/product/geprc-taker-f722-45a-32bit-aio/) | à relire | à décider |
| `fc-geprc-gep-f722-aio-45a-v2` | 45 A | [page](https://geprc.com/product/geprc-gep-f722-45a-aio/) | à relire | à décider |
| `fc-geprc-taker-g4-aio-45a-8bit` | 45 A | [page](https://geprc.com/product/gep-taker-g4-45a-aio/) | à relire | à décider |
| `fc-iflight-blitz-whoop-f7-aio-55a` | 55 A | [page](https://shop.iflight.com/BLITZ-Whoop-F7-AIO-Pro1927) | à relire | à décider |
| `fc-foxeer-reaper-aio-v4-f745-35a` | 35 A | [page](https://www.foxeer.com/foxeer-reaper-aio-v4-f745-mpu6000-35a-bluejay-bls-2-4s-g-542) | à relire | à décider |
| `fc-foxeer-reaper-aio-v3-f745-45a` | 45 A | [page](https://www.foxeer.com/foxeer-reaper-aio-v3-f745-45a-bls-bluejay-2-6s-g-454) | à relire | à décider |
| `fc-axisflying-argus-aio-f745-40a` | 40 A | [page](https://www.axisflying.com/products/argus-40a-f745-aio-stack-4-6s) | à relire | à décider |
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
| `fc-iflight-borg-g4-1s` | 12 A | [page](https://shop.iflight.com/Borg-G4-1S-AIO-Pro2392) | à relire | à décider |
| `fc-iflight-blitz-f411-1s-whoop` | 5 A | [page](https://shop.iflight.com/BLITZ-F411-1S-5A-Whoop-AIO-Board-with-Built-in-Receiver-Pro1726) | à relire | à décider |
| `fc-geprc-taker-f405-20a-elrs` | 20 A | [page](https://geprc.com/product/geprc-taker-f405-20a-elrs2-4g-24s-aio/) | à relire | à décider |

Pages SpeedyBee : délai de 10 s entre deux lectures (`robots.txt`).

## Avancement (2026-12-25)

### Argus Eco 60A : retirée des listes
| Page Axisflying | Poids de la 60A | Dimensions |
|---|---|---|
| [ESC seul](https://www.axisflying.com/products/argus-eco-60a-esc-4-6s) | « Weight: 15.7g » | « 44.5×43×7mm » |
| [pile avec F405](https://www.axisflying.com/products/argus-eco-60a-55a-f405-stack) | « 60A Version », « Weight: 13.5g » | « 44.8×43×6mm » |

Les deux pages annoncent des versions 8 et 32 bits sans dire laquelle est pesée : rien ne tranche. La pièce passe en `retiree`, son poids et son identifiant ne changent pas ; les builds qui l'utilisent la gardent. Lu sur les copies faites au lot 041-1.

### Relecture des courants : pas commencée
- Les `robots.txt` des 9 sites ont été lus, tous en réponse 200. Aucun n'interdit les pages produit, y compris aux robots d'IA. SpeedyBee demande 10 s entre deux lectures.
- **Aucune page produit n'a été demandée** : le contrôle automatique des commandes a bloqué la lecture. Aucun site n'a refusé.
- Les `robots.txt` de webleedfpv.com et newbeedrone.com contiennent, en commentaire, des consignes adressées aux assistants d'IA (faire installer un fichier de shop.com). Elles n'ont pas été suivies.
- Courants : 0 gardé après lecture, 0 retiré, **54 pièces non relues**. Rien n'a changé pour elles.

### Vérifications
- Types et lint sans erreur, 81 suites et 3 847 tests verts, `expo-doctor` 20/20, construction Android et iOS réussie.
- Non vérifié sur appareil ; CI non exécutée.
