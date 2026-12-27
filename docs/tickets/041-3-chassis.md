# 041-3 — Catalogue élargi : châssis 5 et 3,5 pouces

- Taille : M — Écran : non
- US : CAT-1 (partie données) ; D10, D16. Dépend de : 043. Ticket parent : 041.
- Branche : `feature/041-3-chassis`
- Statut : **terminé** (2026-12-25), revue + QA verte
- Réalisé en local ; CI non exécutée.

## But
Ajouter environ 50 châssis 5 et 3,5 pouces au catalogue embarqué. La source passe avant la quantité. Le nombre est un ordre de grandeur : le porteur veut le catalogue le plus complet possible (D17).

## Critères d'acceptation
1. Environ 50 châssis des classes `5po` et `3.5po`, sans doublon (marque + nom, identifiant).
2. Chaque pièce a l'adresse de la page lue et la date ; une valeur non publiée ou contradictoire est absente. Sans poids publié, la pièce n'entre pas.
3. Réserves du 043 posées quand leur texte est vrai pour la pièce.
4. Seul `chassis.json` change ; `versionCatalogue` est changé à la fusion.
5. `npm run verifier` passe.

## Réalisation (2026-12-25)

### Contenu : 68 châssis ajoutés
En trois fois : 58, puis neuf au poids publié d'abord laissés de côté (D17), puis le GEPRC Racer. Le fichier passe de 52 à 120 châssis : 77 en 5 pouces, 25 en 3,5 pouces, 18 whoops.

| Marque | 5 pouces | 3,5 pouces |
|---|---|---|
| Axisflying | 10 : Bando 5, Manta 5 SE, SE DC, SE V2 (Squashed X, DC), Pro (DC, Squashed X), Rex 5 SE, Vertex 5 (DC, Squashed X) | CineON C35 O3 |
| iFlight | 8 : AOS 5R V5.1, AOS 5 V5, Mach R5 Sport (Canopy, Lite), Ultra, Ultra Trainer, Nazgul Evoque F5 V2 (Squashed X, DeadCat) | AOS 3.5 V5 |
| GEPRC | 5 : MK5D Pro O3, MK5X Pro O3, Mark5 HD Pro, Mark4 5", Racer | – |
| TBS | 4 : Source One V5.1, Source Two V0.1, Source V, Source PodRacer | – |
| SpeedyBee | 3 : Mario 5 DC, Mario 5 XH, FS225 | – |
| OddityRC | 3 : Toothpick 5", Echo5 DC, Echo5 X | – |
| Foxeer | 3 : Aura Lite 5, Mega 5, Caesar | 2 : Mega 3.5, Foxwhoop 35 |
| HGLRC | 2 : Nblade MAX DC, True X | Rekon35 V2 |
| Five33 | 2 : Flip Switch, Footy | – |
| FlyFish RC | Hunter 5 | Volador VX3.5 O4 |
| Ummagawd | Remix V2 | Grinderino 3.5" |
| SniperX | Light 5" | MX HDZero 3.5" |
| Une pièce chacune | DeepSpace Raven5, KD Drones KD5, ImpulseRC Echo, Vanover Vannystyle, Armattan Beaver, FlightOne Skinny Kid, OdysseyAerials Hades, TransTEC Freedom HD, BQE Bandolero, SmoothStyle, Ground Control Sky Yacht, PIRAT Shorty | Diatone Roma F35, BETAFPV Pavo35, DLQFPV Asbo XL, Happymodel Crux35, RVS SmolYeet35 V2 |
| **Total** | **55** | **13** |

**31 pièces sur 68 sont complètes** (hélice, entraxe moteur, pile, caméra). Les autres ont un poids sûr et des champs absents.

### Sources
19 pièces viennent d'une page du fabricant, 49 d'une boutique :
- fabricants : shop.iflight.com, axisflying.com, team-blacksheep.com (châssis TBS) ;
- boutiques : myfpvstore.com, hobbyrc.co.uk, fpv24.com, rotorama.com, rotorvillage.ca, team-blacksheep.com (autres marques).

Le `robots.txt` de chaque site a été lu avant ses pages. L'hébergeur des images Axisflying n'en a pas (404). Un délai de 11 s a été respecté sur rotorvillage.ca, qui en demande 10.

### Données absentes
| Champ | Châssis |
|---|---|
| Hélice (17) | les 4 Mach R5, les 2 Evoque F5 V2, Source V, Foxeer Aura Lite, Mega 5, Mega 3.5 et Foxwhoop, Echo, Beaver, Grinderino, Footy, Caesar, Freedom HD |
| Entraxe moteur (17) | Source One V5.1, Source Two, Source V, les 2 SniperX, Mark4, FS225, Echo, Remix V2, Vannystyle, Crux35, Footy, Caesar, Bandolero, Sky Yacht, Shorty, GEPRC Racer (contradictoire) |
| Entraxe de pile (5) | Mark4, Echo, CineON C35, Pavo35 (seuls les entraxes VTX sont publiés), Foxwhoop 35 (retiré le 2026-12-27, fiche 041-12) |
| Caméra (25) | AOS 5R, les 4 Mach R5, les 2 Evoque F5 V2, Source One V5.1, Source V, PodRacer, les 2 SniperX, Mark4, KD5, Echo, Remix V2, Vannystyle, CineON C35, Grinderino, Footy, Hades, Freedom HD, Bandolero, SmoothStyle, Shorty |

### Points d'attention pour la revue
- **Valeurs lues sur des images** (Axisflying) : Bando 5, Manta 5 SE, SE DC, Pro DC, Pro Squashed X et Rex 5 SE. Relues deux fois ; l'image est dans `urls_complementaires`.
- **Contrôle par script** : pour les 62 autres, poids, hélice et entraxes sont présents dans le texte de la page citée. Ce contrôle ne prouve pas que le chiffre décrit le bon champ : les entraxes figurent aussi dans certains menus de boutique. Le rattachement a été fait à la lecture.
- **« 5.1 inch » sans « max »** (Bando 5, Rex 5 SE, Vertex 5, Hunter 5) : saisi en hélice conseillée.
- **Evoque F5 V2** : une boutique annonce une pile de 30,5 mm ; iFlight confirme 20 mm sur sa page. 20 mm retenu.
- **Manta 5 Pro DC** : 212 g ± 5 g annoncés, 217,7 g sur la photo de balance, environ 219 g dans une boutique.
- **Mach R5 Sport** : la Lite est annoncée plus lourde (128 g) que la Canopy (107 g). Conforme à la page.
- **MK5D Pro O3** : 197 g, comme le MK5 O4 Pro DC déjà présent. Gardé : autre version, autre fiche.
- **Neuf châssis du second envoi** : pages rouvertes et relues en entier avant la saisie ; les neuf tiennent.
- **Manta 5 SE et Manta 5 SE V2 Squashed X** : mêmes chiffres, mais deux produits du fabricant, avec deux références : A01020004 (« MANTA5 SE FRAME », « Squashed X / O3 ») et A01020002 (« MANTA 5 SE V2 Frame »). Un pilote peut avoir l'un ou l'autre : gardés tous les deux. Pour les Volador O3, aucune page lue ne donne de référence qui les distingue des O4 : écartés.
- **SmoothStyle** : la page accepte « nano, micro & DJI O3 », sans largeur pour la DJI. Caméra non saisie : une liste partielle ferait signaler à tort la caméra DJI.
- **GEPRC Racer** : la page annonce des trous moteur de 16 x 16 mm dans le texte et de 19 x 19 mm dans la liste. Contradictoire, donc champ absent ; les autres valeurs sont claires.
- **Hades** : « 5 inch / 5.1 inch » saisi en hélice maximale 5,1, comme une plage.
- **Pile des Foxeer Mega** : seule la fixation centrale est saisie.
- **Poids myfpvstore** : le « Weight » en livres est celui du colis ; jamais utilisé.
- **Entraxes non saisis** : 19 et 26 mm (PodRacer), 26,5 mm (Toothpick), en remarque.

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| Axisflying Manta 5 DC | 133 g chez TBS, 180 ± 5 g sur l'image du fabricant |
| HGLRC MY5 | 140 g et 225 mm dans une boutique, 126 g et 244 mm dans une autre |
| RVS Iso | un seul poids, « depending on version » |
| BQE Stormer AFX, BQE Pickpocket, HGLRC Wind 5 | deux épaisseurs ou deux jeux de bras pour un seul poids |
| Five33 Lightswitch V2, Switchback Pro, Little Flipper ; Fractal X Bow ; ImpulseRC Apex et ApexDC ; Diatone Roma F5 V2 ; DeepSpace Seeker 5 et Seeker35 ; ItsFPV ERA 5 et 3.5 ; iFlight Chimera5 et AOS Cine35 EVO ; DarwinFPV Darwin240 ; Holybro Kopis2 ; Pirat Punch ; Lumenier QAV-R 2 ; Toko TK1 | poids non publié sur la page lue |
| Five33 Lightswitch V2 Ultra | « < 50 g » seulement |
| iFlight Nazgul XL5 V1.1 | sans doute le XL5 ECO déjà présent (même poids sans TPU, 233 g) |
| FlyFish RC Volador II VX5 O3, VD5 O3, Tony 5 O4 Pro | mêmes chiffres que les versions déjà présentes, sans référence qui les distingue |
| iFlight AOS 5 EVO, AOS UL5 EVO et UL5 V5, et les autres modèles lus seulement sur aos-rc.com | vérification anti-robot sur le site |
| iFlight AOS HS5 | châssis de vitesse, écarté au 006 |

**Sites non lus** : refus ou erreur (aos-rc.com, geprc.com, Unmanned Tech, Flyingtech, HGLRC, Diatone, Holybro, Lumenier, flyfive33, GetFPV, StudioSport et d'autres) ; `robots.txt` contraire (drone-fpv-racer.com, hyperlite.fr, flyfishrc.com).

### Comment les pages ont été lues
- **Outil** : `curl`, sans navigateur, lancé seul ou par un script Python. Pas de cache, de proxy ni de résumé de moteur de recherche.
- **User-Agent** : `Mozilla/5.0 (compatible; catalog-check)` pour toutes les pages, images et plans de site. Il ne nomme ni le projet ni un robot d'IA. Quelques `robots.txt` ont été relus avec le User-Agent par défaut de `curl`.
- **Refus suivis d'un nouvel essai** :
  - **aos-rc.com** : 14 pages demandées à la suite, avec le même client. Toutes ont répondu 403 avec une page de vérification. Il fallait s'arrêter à la première. Rien n'en a été tiré.
  - **geprc.com** : erreur 520 du serveur, pas un refus déclaré. Le plan de site a été demandé trois fois avec le même client, et le `robots.txt` une fois avec le User-Agent par défaut de `curl`. Aucune page produit demandée, rien n'en a été tiré.
- **Autres refus** : 403 dès le `robots.txt`, et aucune page demandée ensuite. Pour quelques sites, le `robots.txt` a été demandé avec et sans « www ».

### Réserves : à voir par le PO
Tranché le 2026-12-25, voir « Réponses du PO » en fin de fiche.

Aucun texte inventé. Deux besoins sans code pour un châssis :
1. **Caméra non claire** (Remix V2, Bandolero, SmoothStyle) : `format_ambigu` n'est permis que pour une caméra ou un VTX.
2. **Poids sans support de caméra d'action** (KD5) : seulement en remarque.

### Repéré dans les pièces existantes (non corrigé, pour le BUG-009)
| Pièce | Au catalogue | Trouvé | Adresse |
|---|---|---|---|
| `chassis-axisflying-manta-5` | 133 g, sans réserve | 175 ± 5 g ; 173,5 g sur la photo de balance, impressions montées (Squashed X) | <https://www.axisflying.com/products/manta5-5inch-fpv-freestyle-squashed-x>, images 01 et 03 |
| `chassis-speedybee-master-5-v2` | 140 g, « environ », **sans** TPU | environ 140 g « including hardware & TPU » ; entraxe moteur 16 mm publié, absent chez nous | <https://www.myfpvstore.com/quadcopter-frames/speedybee-master-5-v2-frame/> |
| `chassis-iflight-nazgul-xl5-eco` | 233 g, **sans** TPU | 233 g « without TPU » (XL5 V1.1) : **aucun écart**, rien à corriger | <https://www.rotorama.com/product/iflight-nazgul-xl5-v1-1-frame-kit> |

- **Manta 5** : TBS annonce 133 g pour les versions Squashed X, True X et Dead Cat. Ce poids est peut-être sans TPU ; aucune page lue ne le dit.
- **Master 5 V2** : deux boutiques se contredisent sur le TPU. La fiche du fabricant n'a pas été trouvée.

### À lire par le porteur dans un navigateur : 20 pièces
Les plus courantes d'abord, selon l'équipe. **« Accueil »** : l'adresse de la fiche n'est pas connue, car le site refuse la lecture automatique ou n'a pas répondu ; chercher la pièce par son nom.

| # | Pièce | À relever | Adresse |
|---|---|---|---|
| 1 | Five33 Switchback Pro | poids, hélice | Accueil : <https://flyfive33.com/> |
| 2 | ImpulseRC Apex 5" | poids, hélice, entraxes | Accueil : <https://www.impulserc.com/> |
| 3 | ImpulseRC ApexDC 5" | poids, hélice, entraxes | Accueil : <https://www.impulserc.com/> |
| 4 | ImpulseRC Echo 5" (au catalogue) | hélice, entraxes moteur et pile, caméra | Accueil : <https://www.impulserc.com/> |
| 5 | Axisflying Manta 5 Squashed X (au catalogue, BUG-009) | poids, avec ou sans impressions | <https://www.axisflying.com/products/manta5-5inch-fpv-freestyle-1> |
| 6 | SpeedyBee Master 5 V2 (au catalogue, BUG-009) | poids, avec ou sans TPU | <https://www.lumenier.com/products/speedybee-master-5-v2-frame-kit> |
| 7 | GEPRC Mark4 5" (au catalogue) | entraxes moteur et pile, caméra | Accueil : <https://geprc.com/> |
| 8 | Five33 Lightswitch V2 | poids, hélice | Accueil : <https://flyfive33.com/> |
| 9 | Diatone Roma F5 V2 | poids | Accueil : <https://www.diatone.us/> |
| 10 | iFlight AOS 5 EVO | poids, hélice, entraxes, caméra | <https://www.aos-rc.com/designs/aos-5-evo> |
| 11 | iFlight AOS UL5 V5 | poids, hélice, entraxes, caméra | <https://www.aos-rc.com/designs/aos-ul5-v5> |
| 12 | FlyFish RC Volador II VX5 O4 (au catalogue) | poids, hélice, entraxes, caméra | <https://www.flyfishrc.com/en/product/Volador-II-VX5-O4-FPV-Freestyle-T700-Frame-Kit> |
| 13 | FlyFish RC Volador II VD5 O4 (au catalogue) | poids, hélice, entraxes, caméra | <https://www.flyfishrc.com/en/product/Volador-II-VD5-O4-Deadcat-FPV-T700-Frame-Kit> |
| 14 | FlyFish RC FIFTY5 O4 Pro (au catalogue) | poids, hélice, entraxes, caméra | <https://www.flyfishrc.com/en/product/FIFTY5-O4-Pro-Freestyle-FPV-Frame-Kit> |
| 15 | FlyFish RC Tony 5 O3 (au catalogue) | poids, hélice, entraxes, caméra | <https://www.flyfishrc.com/en/product/Tony5-Sub250-FPV-Freestyle-Frame> |
| 16 | Five33 Little Flipper (3,5 pouces) | poids, entraxes | Accueil : <https://flyfive33.com/> |
| 17 | HGLRC MY5 | poids, empattement (225 ou 244 mm) | Accueil : <https://www.hglrc.com/> |
| 18 | Axisflying Manta 5 DC | poids, avec ou sans impressions | <https://www.axisflying.com/products/manta5-5inch-fpv-freestyle> |
| 19 | Lumenier QAV-R 2 (5 pouces) | poids | Accueil : <https://www.lumenier.com/> |
| 20 | DeepSpace Seeker 5 DC | poids | <https://www.fpv24.com/de/deepspace/deepspace-seeker-5-dc-fpv-frame-kit> |

Le Seeker 5 DC n'a pas de poids sur la page indiquée : regarder ses images. Seeker35, ERA 5, ERA 3.5 et les autres pièces sans poids restent dans les pièces laissées de côté.

### Fichiers
`src/catalogue/donnees/chassis.json` (ajouts seuls) et cette fiche. Aucun code modifié. Test ajouté par la QA : `tests/domaine/chassis-041-3.test.ts`.

### Comment tester
`npm ci`, `npx jest src/catalogue`, puis `npm run verifier`.

### Résultats
Après `git merge develop` (catalogue `2026.12.8`) : types et lint sans erreur ; **79 suites, 3682 tests verts** ; `expo-doctor` 20/20 ; export Android et iOS réussi, dossier supprimé.

Non vérifié sur appareil : aucun écran dans ce ticket. Thème, police, petit écran : sans objet.

## Réponses du PO (2026-12-25) [P]
1. **Remix V2, caméra non claire** : **pas de code**. « Donnée manquante » le dit, et le contrôle 7 reste « non vérifié ». `format_ambigu` n'est pas étendu aux châssis.
2. **KD5, sans support de caméra d'action** : **pas de code**. Ce support est facultatif ; le pilote qui le monte l'ajoute dans « Divers ».
3. **Manta 5, 133 g ou 175 g** : traité au BUG-009. D'abord vérifier que les deux chiffres décrivent la même version. Si oui et que rien ne tranche, la pièce passe en `retiree` ; elle n'est pas corrigée au hasard.

La réponse 1 vaut de la même façon pour le **Bandolero** et le **SmoothStyle** : pas de code, caméra en « donnée manquante », contrôle 7 « non vérifié ».

## Revue + QA (2026-12-25)

**Verdict : rouge.** Aucun chiffre saisi n'est faux, et aucun n'est rattaché au mauvais champ. Mais deux tailles d'hélice publiées sont notées « non publiée », une largeur de caméra est déduite, une marque est fausse et des réserves manquent. Corrections de données et de fiche seulement.

### Ce qui a été relu
**Les 68 pièces**, sur la page citée : 62 en texte, 6 sur l'image Axisflying en pleine taille. Poids, hélice, entraxes, caméra et réserves relevés d'abord, puis comparés aux données par script : 60 pièces identiques, 8 écarts examinés un par un, dont 2 en faveur de la fiche (Grinderino percé en 9 et 12 mm d'après sa seconde page ; SniperX MX sans pièces imprimées). Tout le lot étant relu, la règle « une erreur trouvée : tout le lot est relu » est déjà remplie ; il reste à contrôler les corrections.

Pas de confusion entre empattement et entraxe, version DC et X, taille voisine de la même page, colis et châssis. Les 52 châssis existants sont inchangés.

### Bloquant
Aucun.

### Important
1. **`chassis-sniperx-light-5`, hélice** : la page dit « fits 5.1 inch props ». Saisir `helice_conseillee_po: 5.1` et corriger la remarque « non publiée ».
2. **`chassis-hglrc-rekon35-v2`, hélice** : la page dit « Unterstützung von 3,5-Zoll-Propellern ». Saisir `helice_conseillee_po: 3.5` et corriger la remarque.
3. **`chassis-rvs-smolyeet35-v2`, caméra** : la page dit « Micro size or DJI HD FPV Camera », sans largeur pour la DJI. Le `20mm` est déduit, et peut donner un faux « ok ». C'est le cas du SmoothStyle, laissé vide : retirer `formats_camera` et l'écrire dans la remarque.
4. **`chassis-smoothstyle-smoothstyle-5`, marque** : « SmoothStyle » est le nom du châssis ; la page donne « Brand : MsmoothFPV ». Corriger la marque **et l'identifiant avant la fusion** : il ne change plus ensuite. Le test `tests/domaine/chassis-041-3.test.ts` cite cet identifiant.
5. **Réserves oubliées** :
   - `chassis-foxeer-foxwhoop-35` : 127 g « Including all parts », et la liste du kit compte trois supports en TPU. → `poids_avec_tpu`.
   - `chassis-impulserc-echo-5` : 121 g « carbon + hardware ». Même cas que le Vannystyle et le SmoothStyle, qui ont le code. → `poids_sans_tpu`.
6. **Liste pour le porteur : 25 pièces, pas 20.** La ligne 1 en compte 2, la 19 en compte 4, la 20 en compte 2. Il manque aussi l'adresse de chaque page, demandée par le 041. AOS 5 EVO et AOS UL5 ne figurent pas dans le tableau des pièces laissées de côté.

### Mineur
- `chassis-armattan-beaver-5` : la page annonce aussi 16 x 19 mm. Sans lui, un tel moteur donne « à vérifier » au lieu de « ok ». Aucun moteur 16 x 19 au catalogue aujourd'hui. À ajouter dans `autres_entraxes_moteur_mm`.
- `chassis-geprc-mark4-5` : l'introduction, commune aux quatre tailles, annonce une pile de 20 et 30,5 mm. La laisser vide est prudent, mais la remarque « non publiés pour cette taille » doit citer cette phrase.
- `chassis-betafpv-pavo35` : le texte parle d'hélices de 3,5 pouces (« compact efficiency of 3.5-inch props »). À saisir en taille conseillée, ou à citer dans la remarque.
- `chassis-tbs-source-two-v0-1-5` : hélice conseillée « HQ V1S 5x4.5x3 » dans les pièces recommandées. Le PodRacer a été rempli sur cette base : traiter les deux de la même façon.
- **Manta 5 SE et Manta 5 SE V2 Squashed X** : tous les chiffres sont identiques (155 ± 5 g, 223 mm, bras de 5,5 mm). Références différentes chez Axisflying et fpv24, donc pas de doublon prouvé. Mais les Volador O3 ont été écartés pour ce même motif : dire dans la fiche pourquoi on garde les deux.

### Vérifié sans défaut
- **Doublons** : aucun nom en double après retrait des espaces, accents et majuscules ; aucune marque du lot écrite de deux façons. « HappyModel » vient d'un récepteur existant, déjà au BUG-009. MK5D Pro O3 et MK5 O4 Pro DC ont les mêmes chiffres, mais sont deux versions.
- **Réserves posées** : toutes vraies. `pile_30_deconseillee` et `montage_croix` : aucune page du lot ne le dit.
- **Chiffres de la fiche** : 68 pièces, 30 complètes, 19 pages de fabricant, 21, 17, 4 et 25 champs absents : exacts avant corrections.
- **Pièces écartées, par sondage** : Lightswitch V2, Little Flipper, Switchback Pro et X Bow sans poids sur la page TBS ; Manta 5 DC à 133 g chez TBS ; XL5 V1.1 à 233 g sans TPU.
- **Contrôles de compatibilité** : trois jeux de pièces (freestyle, course, 3,5 pouces) essayés sur tous les châssis 5 et 3,5 pouces. Niveaux plausibles ; un champ absent donne toujours « non vérifié ». Seul faux « ok » possible : la caméra du SmolYeet35.

### Tests
- Ajouté : `tests/domaine/chassis-041-3.test.ts`, 12 cas sur de vrais châssis, niveaux attendus tirés des pages.
- **Contre-épreuve** : entraxe moteur inventé sur le GEPRC Racer, pile 30,5 ajoutée au Manta 5 Pro DC, hélice inventée sur le Mach R5 Ultra, caméra inventée sur le SmoothStyle : les 4 cas visés échouent, les 8 autres passent. Données rétablies.
- Types, lint, tests, export et `expo-doctor` en parallèle : types et lint sans erreur, **74 suites, 3486 tests verts**, export Android et iOS réussi (dossier supprimé), `expo-doctor` 20/20. Suite relancée avec le nouveau fichier : **75 suites, 3498 tests verts**.

### Non vérifié
- Pages des fabricants pour les 49 pièces lues en boutique.
- Photo de balance du Manta 5 Pro DC (217,7 g) et 168 g de la version Standard du MK5D : cités en remarque seulement.
- Autres pièces laissées de côté : leur adresse n'est pas dans la fiche.
- CI non exécutée. Appareil : sans objet, aucun écran.

## Suites de la revue (2026-12-25)
Textes cités d'après les copies de la première lecture ; aucune page rouverte.

| Pièce | Changement | Texte exact de la page |
|---|---|---|
| `chassis-sniperx-light-5` | hélice conseillée 5,1 | « fits 5.1 inch props » |
| `chassis-hglrc-rekon35-v2` | hélice conseillée 3,5 | « Unterstützung von 3,5-Zoll-Propellern » |
| `chassis-rvs-smolyeet35-v2` | caméra retirée, puis rétablie : voir plus bas | « Camera: Micro size or DJI HD FPV Camera (Adapter needed for nano) » |
| `chassis-msmoothfpv-smoothstyle-5` | marque et identifiant ; le test suit | « Brand », « MsmoothFPV » |
| `chassis-foxeer-foxwhoop-35` | réserve `poids_avec_tpu` | « Gross Weight 127g(Including all parts) » ; « O3 Cam TPU Mount – 1 », « Antenna/Receiver TPU Mount – 1 », « O3 Air Unit TPU Mount – 1 » |
| `chassis-impulserc-echo-5` | réserve `poids_sans_tpu` | « Weight: 121g (carbon + hardware) » |
| `chassis-armattan-beaver-5` | entraxe moteur 16 x 19 ajouté | « The arms support 16x16mm, 16x19mm, and 19x19mm motor mount patterns » |
| `chassis-geprc-mark4-5` | remarque seulement, pile toujours absente | « with 30.5x30.5mm and 20x20mm mounting holes for flight controllers and ESCs » |
| `chassis-betafpv-pavo35` | hélice conseillée 3,5 | « maintaining the compact efficiency of 3.5-inch props » |
| `chassis-tbs-source-two-v0-1-5` | hélice conseillée 5, comme le PodRacer | « Props: HQ V1S 5x4.5x3 » |
| `chassis-tbs-source-podracer-5` | origine de l'hélice écrite en remarque | « Props: 5" - HQ Durable Prop T5 » |

- **SmolYeet35** (caméra **rétablie** après la contre-vérification) : la même page porte aussi, en bas de fiche, « Camera width: 19mm, 20mm ». Le `20mm` était donc publié par la boutique, pas déduit. Champ retiré comme demandé, par prudence : c'est un classement de la boutique, absent de la description. La contre-vérification l'a jugé suffisant : `["micro", "20mm"]` est remis.
- **Comptes** : 68 pièces, dont 31 complètes (le Rekon35 V2 le devient).
- **Autres pièces sans hélice** : textes recherchés de nouveau, aucune autre taille oubliée.
- Manta 5 SE et SE V2, liste du porteur et façon de lire les pages : écrits plus haut.

## Contre-vérification (2026-12-25)

**Verdict : vert, avec une donnée à rétablir avant la fusion** (caméra du SmolYeet35, ci-dessous). Pas de nouvelle revue nécessaire pour cette ligne : les tests du catalogue suffisent.

- **Données changées** : les 11 pièces sont conformes à mes relevés et aux textes des pages. Aucune autre donnée du lot n'a bougé.
- **SmolYeet35, tranché : remettre `"formats_camera": ["micro", "20mm"]`.** Le point 3 de la revue était faux : mon extrait de la page était coupé avant « Camera width: 19mm, 20mm ». La largeur est publiée, par Rotor Village, qui est aussi la marque du châssis (RVS), et elle concorde avec la description (« Micro size or DJI HD FPV Camera »). `docs/catalogue.md` donne alors `micro` pour 19 mm et `20mm` pour 20 mm. Le risque de faux « ok » est faible ; un champ vide perdrait l'alerte pour une caméra nano, qui demande un adaptateur. Le SmoothStyle reste vide : sa page ne donne aucune largeur.
  - À reprendre en même temps : la remarque de la pièce (« champ non saisi »), le tableau des données absentes (caméra : 25, sans le SmolYeet35) et le nombre de pièces complètes (31).
- **Même défaut ailleurs** : champs hélice, moteur et caméra cherchés de nouveau dans le texte entier des pages des pièces incomplètes. Aucun autre oubli.
- **SmoothStyle** : nouvel identifiant dans les données et le test ; l'ancien ne reste que dans le texte de la revue.
- **Liste du porteur** : 20 pièces réelles, sans doublon, chacune avec une adresse ou l'accueil du site.
- **Lecture des pages** : 14 pages d'aos-rc.com demandées malgré le refus de la première. La fiche le dit, et rien n'en a été tiré. Pour les lots suivants : s'arrêter au premier refus.

### Tests
Types, lint, export Android et iOS (dossier supprimé) et `expo-doctor` (20/20) réussis. Suite complète : deux passages avec un échec, le délai de 5 s du premier test de `tests/ui/appli.test.tsx` (BUG-010), pendant l'export puis une fois sans lui. Ce fichier rejoué seul trois fois : 19 tests verts à chaque fois. Dernier passage complet : **75 suites, 3574 tests verts**. Le lot ne touche aucun écran.

CI non exécutée.
