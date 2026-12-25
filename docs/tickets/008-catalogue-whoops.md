# 008 — Données catalogue : whoops 65/75 mm

- Taille : M — Écran : non
- US : CAT-1 (partie données) ; D10, D16. Dépend de : 005, 034.
- Branche : `feature/008-catalogue-whoops` (partie du travail du 006)
- Statut : **en revue**
- Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Ajouter au catalogue embarqué les pièces courantes des whoops 65 et 75 mm, dont les cartes tout-en-un, pour que poids, poussée, temps de vol et contrôles fonctionnent sur ces quads.

## Critères d'acceptation
1. 10 à 20 pièces par catégorie quand elles existent séparément ; moins si les données ne sont pas prouvées, et c'est alors écrit ici.
2. Chaque pièce a l'URL de la page lue et la date ; une valeur non publiée ou contradictoire est absente ; une valeur déduite est expliquée dans `source.remarque`.
3. Chaque tableau de poussée correspond à une hélice du catalogue ; recopié d'une image, il est relu une seconde fois, et tension × courant est comparé à la puissance publiée.
4. Cartes AIO et unités caméra + VTX : une seule pièce avec `roles_integres`.
5. Une `fc` pèse au plus 40 g, ou 100 g si elle intègre un `esc` ; un test le vérifie (point M1 de la revue du 034).
6. Les pièces existantes ne changent pas ; `versionCatalogue` identique dans les neuf fichiers ; `npm run verifier` passe.

## Réalisation (2026-12-25)

### Contenu (version `2026.12.3`)
| Catégorie | Ajoutées | Données absentes |
|---|---|---|
| Châssis | 18 (10 en 65 mm, 8 en 75 mm) | entraxe moteur (11), hélice (8), entraxe de pile (3), caméra (17) |
| Moteurs | 27 | tableau (4 Happymodel), courant maximal (4 Happymodel, BETAFPV 0702 II), entraxe (4 Happymodel, 3 VCI) |
| Hélices | 25 | pas (Gemfan 1609-4) |
| ESC | 0 | pas d'ESC séparé courant dans ces tailles : il est sur la carte AIO |
| FC (toutes AIO) | 14 | courant continu (6), entraxe (2) |
| Batteries | 20 (19 en 1S, 1 en 2S) | – |
| Caméras | 15 | format (9), alimentation (3) |
| VTX | 16, dont 4 unités caméra + VTX | alimentation (2), format (3 des 4 unités) |
| Récepteurs | 3 | – ; la plupart des AIO ont déjà le leur |

**23 moteurs sur 27 ont un tableau utilisable** (42 tableaux, 188 points). Marques : BETAFPV (8), RCinPower GTS V3 (9), VCI (3), T-Motor (3).

Contrôles des tableaux : seconde lecture de toutes les images, point par point, sans écart ; tension × courant conforme à la puissance publiée sur les 188 points, aux arrondis près.

### Fichiers
- `src/catalogue/donnees/*.json` : pièces ajoutées à la suite, aucune ligne existante modifiée hors `versionCatalogue`.
- `src/catalogue/verification.ts` et son test : poids des `fc` (critère 5) ; borne basse de `poussee_g` passée de 1 à 0,1 g, car un moteur 0702 pousse 0,56 à 0,8 g à 10 % des gaz.

### Données pour le PO : puissance en vol des whoops
Rendement lu vers 5 à 10 g par moteur (poids d'un whoop ÷ 4). Puissance au kilo = 1000 ÷ rendement. Ce sont des essais au banc, hélice sans conduit.

| Moteur | Hélice | Poussée | g/W | W/kg |
|---|---|---|---|---|
| BETAFPV 0702 36000 / 30000 / 25000KV | 1207-3 | 6,4 / 5,1 / 6,5 g | 1,42 / 1,28 / 1,70 | 704 / 781 / 588 |
| BETAFPV 0702 II 30000KV | 1219S-3 | 6,5 g | 1,19 | 840 |
| VCI 0702 Pro DB 23000 / 27000 / 30000KV | 1219S-3 | 5,3 / 6,0 / 6,4 g | 1,27 / 1,09 / 1,09 | 787 / 917 / 917 |
| BETAFPV 0802 28000 / 25000 / 22000KV | 1614-3 | 10 / 9,5 / 7,1 g | 2,19 / 2,35 / 2,63 | 457 / 426 / 380 |
| BETAFPV 1102 21000KV | 1811-3 | 9,6 g | 3,05 | 328 |
| T-Motor M0703 19000KV | M12199 | 3,6 et 11,4 g | 2,78 et 3,66 | 360 et 273 |
| T-Motor M1002 18000KV | 35mm-3 / 1610-2 / 1635-3 | 8,4 / 6,1 / 10,7 g | 5,60 / 3,78 / 2,37 | 179 / 265 / 422 |

Sources : pages citées dans `moteur.json`. Les T-Motor M0802 V2 et RCinPower commencent à 50 % des gaz, trop haut pour conclure.

Essais publiés sans les gaz, donc absents du catalogue, mais lisibles en poussée ÷ puissance :
- [Happymodel EX0802](https://www.happymodel.cn/index.php/2020/05/29/happymodel-ex0802-new-series-brushless-motor-for-mobula6-mobula6-hd/) : 2,2 à 2,7 g/W vers 9 g, soit 370 à 455 W/kg.
- [Happymodel SE0702](https://www.happymodel.cn/index.php/2021/08/20/happymodel-se0702-kv26000-brushless-motors-for-1s-fpv-brushless-whoop/) : 2,0 à 2,65 g/W entre 5 et 9 g, soit 377 à 503 W/kg.
- NewBeeDrone Flow et Hummingbird, 0702 et 0802 en 1S : 0,75 à 1,5 g/W vers 6 g, soit 690 à 1330 W/kg.

**Lecture** : les 300 W/kg de repli (`petite_helice`) paraissent trop optimistes. Ordres de grandeur : **330 à 460 W/kg en 75 mm** (hélice de 40 à 45 mm) et **500 à 900 W/kg en 65 mm** (31 mm). T-Motor est nettement plus favorable que tous les autres. Le moteur de calcul n'est pas modifié : décision du PO, à croiser avec des vols réels.

### Points d'attention pour la revue
- Tableaux recopiés d'images : premier point à recontrôler.
- Hélices RCinPower « GF1610R*2 », « GF1635R*3 », « GF1608R*3 » rapprochées des Gemfan 1610-2, 1635-3 et 1608-3 (remarque dans la pièce). Ces tableaux n'ont que deux points, 50 et 100 %.
- Le courant maximal RCinPower « (3S) » est lu « pendant 3 secondes » : la fiche dit ailleurs « full throttle load 3's » et le moteur est annoncé 1S.
- RCinPower 1002 14000KV : le texte de la page dit 1S, sa fiche 1~2S avec des essais à 7,4 V ; la fiche est retenue.
- BETAFPV 0702 et 0802 2026 : le tableau de la page n'a qu'une case de poids pour Racing et Freestyle ; la même valeur est donnée aux deux.
- BETAFPV 0702 II : la ligne du tableau dit « 0702SE II ».
- Fixation « 3 trous sur Ø 6,6 mm » saisie `[6.6, 6.6]`, comme le « Ø16 » du 006.
- Format `nano` déduit d'un boîtier de 14 mm de large ; absent si une autre dimension laisse un doute.
- BETAFPV, RunCam, Caddx, T-Motor : valeurs lues en boutique, les sites des fabricants refusant la lecture automatique.
- **007 en parallèle** : il modifiera aussi la fin des neuf fichiers et `versionCatalogue`. Conflit attendu à la fusion : garder les deux ajouts et choisir une version supérieure. Doublons possibles entre les deux tickets : DJI O4, GEPRC TAKER F405 20A.

### Courants maximaux (règle ajoutée par la revue du 006)
Les 27 moteurs ont été revérifiés. Les 22 `courant_max_a` restants sont publiés pour ce KV précis et aucun n'est inférieur au plus fort courant de ses essais. Celui du BETAFPV 0702 II, tiré du tableau et non annoncé, est retiré. Le test bloquant du 006 arrivera à la fusion.

### Source lue une seule fois, à relire dans un navigateur (57 pièces)
Toutes viennent de Pyrodrone, signalée par la revue du 006 pour sa vérification anti-robot. Elle ne s'est pas affichée pendant nos lectures et rien n'a été contourné. Les images des tableaux ont été relues deux fois, mais à partir d'un seul téléchargement.
- Moteurs (22) : tous les BETAFPV, VCI et RCinPower ; T-Motor M0703 et M0802 V2.
- Batteries (15) : tous les BETAFPV LAVA et LAVA II ; GNB 1S 300 (60C et 80C), 380, 450, 530 et 550 mAh ; Dogcom 330 mAh.
- VTX (8) : OVX306, Air VTX, Unify Pro32 Nano, Nano400, Reaper Nano V2, RAD Whoop, Send T400, SucceX Whoop.
- Caméras (5) : RunCam Nano 2 et Atom-W ; BETAFPV C03, Air Camera 4:3 et 16:9.
- Châssis (4) : Meteor65 Pro, Meteor75 V2, Meteor75 Pro, Meteor75 Pro II.
- Hélices (3) : T-Motor M12199 ; HQProp Ultralight 1.2x1.2x2 et 1.6x1.2x2.

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| AIO Happymodel X14, Crazybee473 Pro et Ultra | poids publiés « 83g », « 3g » et « 85g », manifestement mal écrits |
| AIO Happymodel SuperX, ELRSF4 2G4 ; Redfox A1 ; BETAFPV F4 1S 5A | poids non publié sur la page lue |
| T-Motor M0803 19000KV | fiche et tableaux identiques à ceux du M0802 22000KV |
| T-Motor M0802 « 27000KV » | KV contradictoire entre le titre, l'image et l'adresse |
| Essai T-Motor M0802 V2 avec Gemfan 1220-4 | rendement publié incohérent |
| Essais « GF1220*3 », « GF1635R*4 » | hélices introuvables chez Gemfan |
| Essais « GF1609R*4 » | pas contradictoire |
| Moteurs NewBeeDrone Flow et Hummingbird, VCI Spark | tableaux sans les gaz |
| VCI 0702 Pro Lite ; Happymodel SE0702, EX0802, RS0802 dans leurs autres KV | publiés, non saisis : la catégorie compte déjà 27 pièces |
| Châssis Cockroach V2 et Super-Durable 65, Crown 75, Fractal 65 et 75, Mosquito | entraxes, poids ou empattement non publiés |
| Meteor65 Pro II | empattement de 70 mm, hors des deux classes |
| Hélices HQProp 31MMX3 et 31MMX2, Gemfan 1611-3 | pas ou poids contradictoire ou absurde |
| Caméras BETAFPV C02, HDZero Nano 90 V2 ; kit Walksnail Mini 1S | nom ou données contradictoires, ou poids de l'ensemble non publié |

### Question ouverte pour le PO et l'architecte
`gaz_pct` est obligatoire dans un tableau. Happymodel, NewBeeDrone et VCI Spark publient poussée et courant sans les gaz : ces essais, utiles pour le temps de vol, ne peuvent pas être saisis. Faut-il un ticket pour rendre `gaz_pct` facultatif ?

### Comment tester
`npm ci`, `npx jest src/catalogue/verification.test.ts` (seul, pour voir les avertissements : aucun), puis `npm run verifier`.

### Résultats
`npm run verifier` : types et lint sans erreur, **38 suites, 1244 tests verts** (10 ignorés, déjà présents), `expo-doctor` 20/20.

Non vérifié sur appareil : aucun écran dans ce ticket.
