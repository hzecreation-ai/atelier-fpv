# 041-2 — Catalogue : récepteurs et caméras

- Taille : M — Écran : non
- US : CAT-1 (D17). Fiche parent : 041. Dépend de : 043.
- Branche : `feature/041-2-recepteurs-cameras`
- Statut : **en revue** (2026-12-25)
- Réalisé en local, sans dépôt distant ; CI non exécutée.

## But
Ajouter environ 30 récepteurs et 30 caméras, avec une source lue pour chacun. Règles et critères d'acceptation : fiche 041.

## Réalisation (2026-12-25)

### Contenu
| Catégorie | Avant | Ajoutées | Après | Données absentes |
|---|---|---|---|---|
| Récepteurs | 25 | 39 | 64 | – |
| Caméras | 38 | 32 | 70 | format (Pico Razer, HDZero Nano V2), tension (2 Walksnail, HDZero Nano V2) |

- **Récepteurs** : RadioMaster 9, BETAFPV 6, TBS 6, GEPRC 5, Happymodel 4, Foxeer 3, iFlight 2, JHEMCU 2, FrSky 1, Matek 1.
- **Caméras** : Foxeer 13, RunCam 6, Axisflying 4, Caddx 3, Walksnail 2, Flywoo 2, BETAFPV 1, HDZero 1.

`versionCatalogue` n'est pas changée : elle l'est à la fusion. Aucune pièce existante n'est modifiée, aucune classe n'est ajoutée à une pièce existante.

### Fichiers
`src/catalogue/donnees/recepteur.json`, `src/catalogue/donnees/camera.json` et cette fiche. Aucun code.

### Sources
- 65 pièces lues chez le fabricant. 6 chez un revendeur : Caddx et Walksnail dans la boutique TBS, FrSky XM+ chez BETAFPV. Baby Ratel 2 et Ratel 2 ont une seconde source, Flywoo, aux mêmes valeurs.
- `robots.txt` lu avant chaque site. **RadioMaster, BETAFPV et RunCam répondent maintenant** sans vérification anti-robot : la liste des sites illisibles de la fiche 041 est à mettre à jour.
- Contrôle par script après saisie : poids et tensions de chaque pièce retrouvés dans le texte de sa page.

### Points d'attention pour la revue
- **Poids avec ou sans antenne** : quand la page donne les deux, le poids sans antenne est saisi et l'autre est en remarque (RP4TD-M, DBR4), comme pour le RP4TD.
- **Deux versions sur une page** : Micro Predator 5 M8 saisie avec son boîtier (6,3 g ; 5,8 g sans), Nano Predator 5 avec connecteur (4,8 g ; 4,3 g à souder).
- **ELRS Lite « antenne tour »** : dite « discontinued » par BETAFPV, code `piece_arretee`.
- **Format `nano`** : largeur publiée de 14 mm. La C04 mesure 14,3 x 14 mm, mais la page annonce une fixation de 14 mm.
- **HDZero Nano V2** : « 14x16x21mm » et 3,3 V, traitée comme la Nano V3 (`format_ambigu`, `alimentation`).
- **Classes** : notre classement, d'après le poids, la tension et la taille des pièces voisines.

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| iFlight ELRS 100mW Dualband | poids contradictoire : 0,5 g dans le texte, 0,8 g dans la fiche |
| iFlight ELRS Receiver (Pro1757) | un seul poids, 1,2 g, pour des versions 900 MHz et 2,4 GHz, à antenne séparée ou soudée |
| RunCam Nano X, Phoenix 2 SPV5 ; récepteurs SkyGuy Nano et Max | poids absent du texte |
| Caddx Farsight, Gazer, Infra V2, Ratel Ultra | poids absent du texte |
| Axisflying C2, OWL Pro, Firefly 1800TVL, IMX290-83, RX Diversity | poids absent du texte |
| HDZero Nano 90 V2 | poids absent du texte |
| Happymodel EP1 Dual (2022) | même taille et même poids que l'EP1 Dual TCXO déjà présent : doublon possible |
| TBS Crossfire Sixty9 | récepteur et VTX sur une carte : le modèle ne le permet pas (voir PO) |
| RunCam Split 4 V3 | caméra avec carte d'enregistrement, contenu du poids non précisé |
| Matek R24-S | arrêté par le fabricant |
| RadioMaster R84, R86, R88 et série ER ; BETAFPV ELRS Micro, SuperP et série P ; TBS 8CH, 6CH et Tracer PWM ; Matek R24-P6 ; Happymodel EPW6 | sorties PWM, pour avions et voitures |
| BETAFPV SPI Frsky | module à relier à une FC précise |
| Foxeer Arrow Micro Pro et Mini Pro, zooms 10x et 30x ; TBS 69 et Ultra Tiny ; Axisflying ECO NAJA et thermiques | anciennes ou hors usage freestyle, cinewhoop et whoop |
| BETAFPV C04 avec VTX | caméra et VTX en une pièce : lot 041-4 |
| FrSky (site), Drone-FPV-Racer | `robots.txt` l'interdit |
| GetFPV, Flyingtech, n-factory, Droneshop, ImmersionRC | `robots.txt` illisible (403 ou 503) : non lus |

### Pour le PO : besoins sans code de réserve
1. **Antenne comprise ou non, la page ne le dit pas** : 12 récepteurs (R81 V2, SuperX Mono et Nano, XM+, les 6 TBS, les 2 iFlight). Noté en remarque. L'écart reste de quelques grammes, sous le seuil de 10 g : proposition, ne rien montrer.
2. **Pico Razer, 12 x 12 mm** : la largeur est claire mais hors des tailles connues, donc `format_ambigu` serait faux. L'écran dira « Donnée manquante ».
3. **Support de 22 à 28 mm** (Falkor 3, Mini Toothless 2) : `support_19` ne convient pas. Noté en remarque.
4. **Récepteur + VTX sur une carte** (Crossfire Sixty9) : `roles_integres` d'un VTX n'accepte que `camera`. À voir avec l'architecte, si la carte est jugée utile.

### Vu dans les pièces existantes, non corrigé
- `recepteur-happymodel-es900-dual-rx` : marque « HappyModel », « Happymodel » partout ailleurs. Un filtre par marque en ferait deux.
- **Relues chez le fabricant, valeurs identiques** ; leur source peut passer de `boutique` à `fabricant`, et celles des listes « à relire » en sortir :
  - RadioMaster RP2 (la page s'appelle maintenant « RP2 V2 »), RP4TD, XR1, XR2, XR3 ; BETAFPV ELRS Nano 2.4G ;
  - BETAFPV C03 et Air Camera (une seule page pour les deux formats d'image) ; RunCam Nano 2 et Racer Nano 4 ; HDZero Lux et Eco ;
  - Caddx Ratel Pro : poids et largeur seulement.
- RunCam Racer 3 : la page du fabricant ne donne pas le poids. Reste à relire.

### À lire par le porteur (15 pièces)
Poids à relever pour toutes. Il est peut-être dans une image : aucune n'a été ouverte.

| # | Pièce | Page | À relever aussi |
|---|---|---|---|
| 1 | HDZero Nano 90 V2 | https://www.hd-zero.com/product-page/hdzero-nano-90-v2 | largeur, tension |
| 2 | RunCam Phoenix 2 SPV5 | https://runcam.com/products/runcam-phoenix-2-spv5 | largeur, tension |
| 3 | RunCam Nano X | https://runcam.com/products/runcam-nano-x | – |
| 4 | RunCam Racer 3 (déjà au catalogue) | https://runcam.com/products/runcam-racer-3 | largeur, tension |
| 5 | Caddx Ratel Ultra | https://www.caddxfpv.com/products/caddxfpv-ratel-ultra-analog-camera | tension |
| 6 | Caddx Gazer | https://www.caddxfpv.com/products/caddxfpv-gazer-analog-camera | – |
| 7 | Caddx Farsight | https://www.caddxfpv.com/products/caddxfpv-farsight-analog-camera | poids caméra et boîtier |
| 8 | Caddx Infra V2 | https://www.caddxfpv.com/products/caddxfpv-infra-camera | – |
| 9 | Axisflying OWL Pro | https://www.axisflying.com/products/1800tvl-hd-fpv-drone-owl-pro-black-light-camera | – |
| 10 | Axisflying C2 | https://www.axisflying.com/products/c2-camera-analog-hd-fpv-cameras | – |
| 11 | Axisflying Firefly 1800TVL | https://www.axisflying.com/products/camera-1800tvi-analog-model-night-vision | largeur, tension |
| 12 | RunCam SkyGuy Nano | https://runcam.com/products/skyguy-nano-2-4g-expresslrs-elrs-receiver | avec ou sans antenne |
| 13 | RunCam SkyGuy Max | https://runcam.com/products/skyguy-max-2-4g-expresslrs-elrs-receiver | avec ou sans antenne |
| 14 | Axisflying RX Diversity | https://www.axisflying.com/products/rx-diversity-receiver-915mhz-868mhz-24g-dual-rx-elrs-for-rc-airplane-fpv-long-range-drones-diy-parts | un poids par version |
| 15 | iFlight ELRS 100mW Dualband | https://shop.iflight.com/ExpressLRS-ELRS-Dualband-Diversity-Receiver-Pro2300 | pesée réelle, si tu l'as : la page se contredit |

### Comment tester
`npm ci`, `npx jest src/catalogue`, puis `npm run verifier`.

### Résultats
- `npx jest src/catalogue` : 196 tests verts.
- Types et lint sans erreur, **70 suites, 3 325 tests verts**, `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.
- Au premier passage, lancé en même temps que l'export et le lint, un test de `tests/ui/appli.test.tsx` a dépassé son délai de 5 s. Rejoué seul puis dans la suite complète : vert.

Non vérifié sur appareil : aucun écran dans ce ticket.
