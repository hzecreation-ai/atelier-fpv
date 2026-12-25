# 006 — Données catalogue : 5 pouces freestyle

- Taille : M — Écran : non
- US : CAT-1 (partie données) ; D10, D16. Dépend de : 005.
- Branche : `feature/006-catalogue-5-pouces`
- Statut : **en revue**
- Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Remplir le catalogue embarqué avec des pièces courantes pour un quad 5 pouces freestyle, pour que poids, poussée, temps de vol et contrôles de compatibilité fonctionnent sur de vraies données.

## Critères d'acceptation
1. 15 à 25 pièces de classe `5po` par catégorie ; moins si les données ne sont pas prouvées, et c'est alors écrit ici.
2. Chaque pièce a l'URL de la page lue (fabricant, sinon boutique) et la date ; une valeur non publiée ou contradictoire est absente ; une valeur déduite est expliquée dans `source.remarque`.
3. Chaque tableau de poussée correspond à une hélice du catalogue (diamètre, pas, pales) ; un test le vérifie.
4. Une pièce qui sert aussi en 3,5 pouces porte les deux classes.
5. Aucune carte AIO, unité caméra + VTX ni stack à poids unique : liste ci-dessous pour le ticket 034.
6. `versionCatalogue` identique dans les neuf fichiers ; `npm run verifier` passe (`expo-doctor` 19/20 connu).

## Réalisation (2026-12-25)

### Contenu (version `2026.12.2`)
| Catégorie | Pièces 5 pouces | Complètes pour les contrôles | Données absentes |
|---|---|---|---|
| Châssis | 22 | 13 | hélice (7), caméra (8), entraxe moteur (1 : Master 5 V2) |
| Moteurs | 25 | 18 | tableau (5), KV (1), courant maximal (1), entraxe (1 : Velox V3) |
| Hélices | 25 | 25 | – |
| ESC | 24 | 23 | entraxe (TAKER E55_96K) |
| FC | 22 | 17 | plage S (4 BLITZ), `s_max` (H743 Pro : « 4-8S LiPo /12S ») |
| Batteries | 24 | 24 | – |
| Caméras | 15 | 14 | format (HDZero Nano V3, largeur ambiguë) |
| VTX | 19 | 18 | alimentation (SucceX Mini Force) |
| Récepteurs | 22 | 22 | – |

« Complète » : hélice (max ou conseillée), entraxes et caméra pour un châssis ; taille, KV, entraxe, courant, `s_max` et tableau pour un moteur ; courant, plage S et entraxe pour un ESC ; plage S et entraxe pour une FC ; format pour une caméra ; `s_max` ou tension maximale pour un VTX.

**20 moteurs sur 25 ont un tableau utilisable** (29 tableaux). Sans tableau : XING2 2306 1755KV, SPEEDX2 2207E, 2306E et 2407, Velox V3 2207.

### Fichiers
- `src/catalogue/donnees/*.json`.
- `src/catalogue/verification.test.ts` : chaque tableau de poussée a une hélice de mêmes dimensions.
- Remarque du moteur XING2 2207 1855KV (ticket 005) mise à jour : la 51466 V2 a les mêmes dimensions que la V1 en boutique.

### Points d'attention pour la revue
- **Tableaux lus sur des images** (iFlight, Axisflying) et recopiés à la main : c'est le premier point à recontrôler. Déjà vérifié par script : courant et poussée croissants, poussée par ampère décroissante.
- `tension_v` est la tension relevée au point 100 %.
- `s_max` déduit de la tension d'entrée pour les moteurs iFlight.
- Hélices d'essai rapprochées : « GF51466 » → Hurricane MCK 51466-3 ; « HQ P3.5 » → Ethix P3.5.
- « 5.1x3.1x3 » (XING-E Pro 2207) et « 5*5 » tripale (C227) : dimensions complètes, marque non publiée.
- XING-E Pro 2306 1700KV : KV absent, la page donne 1700 et 1750.
- Entraxe « Ø16 » (cercle de 4 trous) saisi `[16, 16]` ; pile « 30 x 30 » saisie `[30.5, 30.5]`.
- VTX à deux entraxes : le schéma n'en accepte qu'un, le second est dans la remarque.
- RadioMaster, BETAFPV, Caddx, RunCam et Rush : valeurs lues en boutique (Pyrodrone).
- HDZero Nano V3 : alimentée en 3,3 V, noté en remarque.

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| Axisflying AE2207 V2 (1750, 1860, 1960, 2100KV), AE2306.5 V2, AE2505, AF2406-X | essais avec « 51466 » ou « BB4943.5 », sans marque |
| Axisflying AF2306-X, AF2207.5-X | poussées contradictoires entre texte et tableau |
| GEPRC 2407E, iFlight XING2 2205 2300KV | courants contradictoires |
| XING2 2506 1500KV, châssis BOB57, AOS HS5, Afterburner | 6 pouces ou vitesse |
| Emax ECO II, AOS Supernova, RCinPower GTS V4, SpeedyBee 2306.5 | poids ou caractéristiques non publiés, ou images interdites à la lecture automatique |
| iFlight Nazgul R5 V2 | pas annoncé « 3.8mm », unité incohérente |
| Tableaux « HQ MCK », « AF BB39 », « Nazgul 5140 » | pas ou hélice non publiés |
| Gemfan Vannystyle 5136 | diamètre non publié |
| ImpulseRC Apex EVO, ApexDC, Echo ; Axisflying Manta 5 DC, Bando 5, Rex 5 SE ; Diatone Roma F5 V2 | poids ou entraxes non publiés |
| FC Foxeer F722 V4 et H7 | publiées, non saisies : la catégorie compte déjà 22 pièces |
| Batterie CNHL MiniStar 6S 1000, VTX Walksnail Avatar V2 | poids non publié sur la page lue |

### Pour le ticket 034 (croisées, non saisies)
- AIO SpeedyBee : [F405 40A](https://www.speedybee.com/speedybee-f405-aio-40a-bluejay-25-5x25-5-3-6s-flight-controller/), [F405 V2 35/40A](https://www.speedybee.com/speedybee-f405-aio-v2-35-40a-bluejay-25-5x25-5-3-6s-flight-controller/), [F745 35A](https://www.speedybee.com/speedybee-f745-35a-bls-25-5x25-5-aio-flight-controller/).
- AIO GEPRC : [F722 45A](https://geprc.com/product/geprc-taker-f722-45a-32bit-aio/), [F722 35A](https://geprc.com/product/geprc-taker-f722-35a-32bit-aio/), [F405 20A ELRS](https://geprc.com/product/geprc-taker-f405-20a-elrs2-4g-24s-aio/).
- AIO iFlight : [BLITZ Whoop F7](https://shop.iflight.com/BLITZ-Whoop-F7-AIO-Pro1927), [Borg 2 RX](https://shop.iflight.com/Borg-2-RX-AIO-Pro2359), [Borg G4 1S](https://shop.iflight.com/Borg-G4-1S-AIO-Pro2392), [BLITZ F411 1S](https://shop.iflight.com/BLITZ-F411-1S-5A-Whoop-AIO-Board-with-Built-in-Receiver-Pro1726) ; aussi les Defender 16/20 F411, 25 F411 et 25 F7 (références Pro2016, Pro2235, Pro1929 de la boutique iFlight).
- AIO Foxeer : [Reaper V4 F745 35A](https://www.foxeer.com/foxeer-reaper-aio-v4-f745-mpu6000-35a-bluejay-bls-2-4s-g-542), [Reaper V3 F745 45A](https://www.foxeer.com/foxeer-reaper-aio-v3-f745-45a-bls-bluejay-2-6s-g-454).
- Caméra + VTX : [DJI O4](https://shop.iflight.com/DJI-O4-Air-Unit-Pro3801), [Borg 5.8G Micro VTX](https://shop.iflight.com/Borg-5.8G-Micro-VTX-Pro2298), [Walksnail Ascent Lite](https://pyrodrone.com/products/walksnail-ascent-lite-vtx-camera-kit-for-walksnail-ascent-goggles-vrx).
- FC + récepteur : [Borg Mini F7 RX](https://shop.iflight.com/Borg-Mini-F7-Flight-Controller-Rx-Pro3829).
- Stacks à poids unique : aucun confirmé ; les stacks SpeedyBee lus publient le poids de chaque carte.

### Question ouverte pour le PO
Accepter « 51466 » sans marque comme la 51466-3 de Gemfan ? Oui rendrait utilisables les tableaux de plusieurs moteurs Axisflying laissés de côté. La notice dit non, elle est appliquée.

### Comment tester
`npm ci`, `npx jest src/catalogue/verification.test.ts` (seul, pour voir les avertissements : aucun), puis `npm run verifier`.

### Résultats
- `npm run verifier` : types et lint sans erreur, **8 suites, 153 tests verts** ; `expo-doctor` 19/20 (cinq paquets Expo en retard d'un correctif, connu), ce qui fait sortir la commande en erreur.
- `npx expo export` (Android et iOS) : réussi.

Non vérifié sur appareil : aucun écran dans ce ticket.
