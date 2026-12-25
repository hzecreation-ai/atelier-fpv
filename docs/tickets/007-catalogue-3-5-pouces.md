# 007 — Données catalogue : 3,5 pouces

- Taille : M — Écran : non
- US : CAT-1 (partie données) ; D10, D16. Dépend de : 005, 034.
- Branche : `feature/007-catalogue-3-5-pouces`
- Statut : **terminé** (2026-12-25), revue + QA verte ; remarques à préciser dans le 043, essais GEPRC restants dans le 041, BUG-008 ouvert
- Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Ajouter au catalogue embarqué les pièces courantes d'un quad 3,5 pouces (cinewhoop et freestyle léger), avec de vrais tableaux de poussée, pour que le calculateur fonctionne aussi sur cette taille.

## Critères d'acceptation
1. 15 à 25 pièces de classe `3.5po` par catégorie ; moins si les données ne sont pas prouvées, et c'est alors écrit ici.
2. Chaque pièce a l'URL de la page lue (fabricant, sinon boutique) et la date ; une valeur non publiée ou contradictoire est absente ; une valeur déduite est expliquée dans `source.remarque`.
3. Chaque tableau de poussée correspond à une hélice du catalogue. Un tableau lu sur une image est relu une seconde fois ; tension × courant ≈ puissance quand elle est publiée.
4. `courant_max_a` est publié pour ce KV précis et n'est jamais sous le plus fort courant de ses propres essais ; sinon il est absent et la remarque l'explique (règle issue de la revue du 006).
5. Une pièce du 006 qui sert aussi en 3,5 pouces reçoit la classe en plus, sans doublon ni changement de valeur.
6. AIO et unités caméra + VTX saisies en une seule pièce (ADR 0011). Les AIO whoop sont au 008.
7. `versionCatalogue` identique dans les neuf fichiers ; `npm run verifier` passe.

## Réalisation (2026-12-25)

### Contenu (version `2026.12.3`)
| Catégorie | Classe `3.5po` | Dont ajoutées ici | Complètes | Données absentes |
|---|---|---|---|---|
| Châssis | 12 | 12 | 10 | pile (CL35), entraxes (C35 V3) |
| Moteurs | 25 | 25 | 11 | tableau (11), courant maximal (3), entraxe (1) |
| Hélices | 17 | 17 | 17 | – |
| ESC | 8 | 2 | 8 | – |
| FC et AIO | 25 | 19, dont 15 avec ESC intégré | 23 | plage S (2 BLITZ Mini) |
| Batteries | 24 | 21 | 22 | taux de décharge (2 Storm2.0) |
| Caméras | 18 | 8 | 17 | format (HDZero Nano V3) |
| VTX | 19 | 7 | 17 | alimentation (SucceX Mini Force, Borg Micro) |
| Récepteurs | 22 | 0 | 22 | – |

« Complète » : même définition que dans la fiche 006.

**Châssis (12) et ESC (8) restent sous 15.** Châssis : plusieurs marques sont illisibles automatiquement ou ne publient pas le poids. ESC : à cette taille, la plupart des builds utilisent une AIO.

**14 moteurs sur 25 ont un tableau utilisable** (20 tableaux) : Emax E3 1404 (3 KV), Axisflying C206 V1 (3), C206 2750KV, C155, C224 (4), SpeedyBee 1507, iFlight XING2 2205 3200KV.

Classe ajoutée à trois batteries du 006 : CNHL Ultra Black 6S 1050, CNHL Black 6S 1100, Fullsend 6S 1050.

### Fichiers
`src/catalogue/donnees/*.json` et cette fiche. Aucun code modifié.

### Points d'attention pour la revue
- **Tableaux lus sur des images** (Axisflying, SpeedyBee, iFlight) : relus une seconde fois point par point. Contrôle par script de chaque point : puissance ÷ courant proche de la tension, courant et poussée croissants. Les tableaux Emax sont en texte, sans puissance publiée.
- **Courant maximal absent** : C155 (16,07 A publiés, 18,63 A en essai), C224 2300 et 3500KV (24,09 A sur une ligne commune aux deux KV).
- **C224 2750KV en 4S** : point 70 % omis, poussée imprimée « 42565 ».
- **Hélices d'essai rapprochées**, avec réserve dans la remarque : « DT90-3 », « DT90-4 », « D90-3B », « HQ 3.5*2 », « T3.5*2.5*3 », « Nazgul 3535 ».
- **Gemfan 3630-3** : 1,75 g et 2,3 g sur la page Gemfan ; 2,3 g retenu, confirmé par Axisflying.
- **C206 2750KV** : poids annoncé sans les câbles.
- **DJI O4** : entraxe et format absents, seulement déductibles ou publiés par une autre boutique.
- **Batteries Tattu** : poids annoncé à ± 20 g, beaucoup pour des packs de 60 à 115 g.
- AIO SpeedyBee : annoncées « Discontinued », gardées car très répandues.
- Commits par catégorie : les trois batteries reclassées sont dans le commit des batteries.

### Pièces lues une seule fois derrière une protection anti-robot
- **Boutiques** : aucune pièce ajoutée ici ne vient d'une boutique affichant une vérification anti-robot. Pyrodrone et les autres boutiques qui ont refusé la lecture n'ont pas servi.
- **GEPRC (fabricant)** : le site a répondu par des erreurs 520 aux lectures directes. Ses 22 pièces ajoutées ici ont été lues **une seule fois**, avec un outil de lecture qui restitue la page par extraits, sans contrôle sur la page brute. À recontrôler en priorité : châssis CT35, CL35 (4 pièces) et DoMain3.6 ; moteurs SPEEDX2 2105.5 et 1804 (5) ; AIO TAKER et GEP (5) ; batteries (5 : 720, Storm2.0 4S et 6S 850, 1100 4S et 6S) ; VTX RAD Tiny.

### Pièces laissées de côté
| Pièces | Raison |
|---|---|
| Marques BETAFPV, RadioMaster, Rush, HGLRC, Diatone, Lumenier ; boutiques Pyrodrone, GetFPV, RaceDayQuads, Rotor Riot, CNHL | lecture automatique refusée, non contournée (Caddx et RunCam : deux caméras lues dans la boutique TBS) |
| Châssis Flyfish RC | le `robots.txt` du site interdit les robots d'IA |
| Châssis Five33 Little Flipper, iFlight TITAN X3 | poids ou taille d'hélice non publiés |
| Moteurs iFlight XING2 2205 2300KV, GEPRC 2107.5 et GR2004, Axisflying C157 et C145, Emax ECO II 2004 | valeurs contradictoires, mélangées entre KV ou poids absent |
| Moteurs BrotherHobby LA 2005, VY 1504.5 | même courant pour deux KV, plage S contradictoire |
| Moteurs BrotherHobby TC 2004, GEPRC SPEEDX2 1404, E3 1407, C204 2910 et 3500KV | non saisis : 25 moteurs déjà présents ; le 1404 n'a qu'un courant relevé en 3 pouces |
| Tableaux VYRO 2006 (« 3630 »), E3 2004 (« GF D90S »), SpeedyBee 1507 (« HQ 3.5X3X3 »), E3 1404 en GF3520 | hélice sans marque ou introuvable ; pour la GF3520, même taille que la HQ T3.5x2x3 (gardée pour le 6000KV) |
| Hélices Emax Avan 3528, iFlight Nazgul 3535, Gemfan D90-5 | poids contradictoire, non publié ou lisible seulement en image |
| ESC Voltara Mini 50A, FETtec 35A, iFlight Borg 60R | courant contradictoire (50 ou 60 A) ou poids non publié |
| AIO Axisflying H743 25A et F405 20A, iFlight Defender 25 F7 et F411, GEPRC G4 35A, FC BLITZ Mini F4 | 3S seulement, fiche vide, carte propre à un 2,5 pouces, ou catégorie déjà à 25 |
| AIO iFlight Borg 2 RX, VTX Walksnail Avatar Mini 1S | whoop : pour le 008 |
| VTX Walksnail Moonlight, Avatar GT 2 ; Axisflying S-MURFS Mini | poids ambigu, fiche recopiée de l'Avatar GT, poids absent |
| Batteries Tattu R-Line 4S 850 XT60, Tattu 6S 1000, GEPRC Storm2.0 6S 700 | 45C ou 95C, poids absent, 4S ou 6S |

### Repéré dans les pièces du 006 (non corrigé)
- `moteur-axisflying-c246-2406-2050kv` : `courant_max_a` 45 A, sous son propre essai (46,57 A). Contraire à la nouvelle règle.
- Les quatre châssis Flyfish RC viennent d'un site dont le `robots.txt` interdit les robots d'IA. Leur source est à décider.

### Comment tester
`npm ci`, `npx jest src/catalogue/verification.test.ts` (seul), puis `npm run verifier`.

### Résultats
- `npm run verifier` : passe entièrement. Types et lint sans erreur, **38 suites, 1213 tests verts, 10 ignorés** ; `expo-doctor` 20/20.
- Le test bloquant annoncé pour `courant_max_a` n'est pas encore sur cette branche ; la règle a été contrôlée par script sur les 25 moteurs ajoutés.

Non vérifié sur appareil : aucun écran dans ce ticket.

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucune valeur saisie ne diffère de sa source. Deux remarques importantes et des mineures, sur des textes de `source.remarque` et de cette fiche. **Quatre pièces, dont un tableau, n'ont pas pu être relues.** Données non modifiées par la revue.

### Relu à la source
- **19 tableaux sur 20**, point par point : aucun écart. Non relu : SpeedyBee 1507 3600KV.
- **107 pièces ajoutées sur 111** : aucun écart. **Les 22 GEPRC ont été relues sur la page brute**, qui répond de nouveau.
- Pièces du 006 : seul `classes` change, sur les trois batteries annoncées ; ordre conservé.
- Doublons : aucun nom en double ; les adresses partagées sont des variantes (KV, S, ampérage, Pro ou non).

### Bloquant
Aucun.

### Important
1. **SPEEDX2 2105.5 2450 et 2650KV** : 31,7 et 34,9 A sont relevés à 16 V (4S) avec une hélice de 6 pouces, selon le tableau en image de GEPRC, alors que la page écrit « (5S) ». L'appli s'en sert pourtant en 6S (`s_max` 6). Aucun essai 6S n'est publié en 3,5 pouces ; en 76 mm à 24 V, le plus fort atteint 25,9 A. Valeurs conformes à la règle : écrire ces conditions en remarque.
2. **« Essais non publiés en texte » (5 moteurs GEPRC)** : à préciser, les tableaux existent en image. Trois moteurs ont des essais avec « GF D90*3 », hélice du catalogue : 1804 2450KV, 1804 3450KV et 2105.5 3450KV. Les saisir porterait à 17 les moteurs avec tableau. À décider ; relire l'image en pleine taille avant toute saisie.

### Mineur
1. « Les tableaux Emax sont […] sans puissance publiée » : faux, elle est publiée et égale tension × courant.
2. C155 : la fiche publie aussi « Max current 18,63 A » avec la T3.5*2.5*3. Champ absent : choix prudent, à garder.
3. C206 2750KV : le texte de la page (22 g avec câbles, « about 21.5A », 2500KV) contredit l'image retenue (23,5 g, 34,74 A). À noter.
4. C206 V1 2100KV : tolérance de ± 5 g sur l'image, ± 0,5 g dans le texte. À noter.
5. Borg Micro : la page publie « Input voltage: 5V DC » pour la caméra. Remarque à préciser.
6. À noter aussi : poids à ± 5 g (AOS 3.5 V5.1, CT35, DoMain3.6), Manta pesé avec ses TPU, pile de 30,5 mm « Not recommended » sur le Bee35, ESC SpeedyBee 35A mini « Discontinued ».
7. TAKER F405 20A : GEPRC la destine aux 1,6 à 2,2 pouces. Classe `3.5po` à confirmer par le PO.
8. Hors ticket : BUG-008, ESC jugé « ok » pour les E3 1404 4800 et 6000KV en 4S.

### Points demandés
- **Courant maximal** : jamais sous les essais saisis (test et contre-épreuve). Essai Emax non saisi (T76 quadripale, 3700KV) : 14,24 A pour 14,2 annoncés, simple arrondi.
- **ESC** : les courants des ESC et des AIO relus sont continus.
- **AIO et caméra + VTX** : une seule pièce, rôles intégrés présents, comptée une fois dans les builds.
- **Hélices rapprochées** : acceptées. « DT90-3 » et « DT90-4 » : la page du C206 V1 nomme « GF D90-3P », « HQ T90-4P » et « HQ D90MM×3 ». « D90-3B » : la page conseille Gemfan ou HQ D90-3. « Nazgul 3535 » : mêmes dimensions que la HQ T3.5x3.5x3.
- **Batteries Tattu à ± 20 g : la réserve n'est pas visible par le pilote.** Elle est dans `source.remarque` des 11 packs, qu'aucun code n'affiche et que les besoins ne prévoient pas d'afficher. Sur le pack 4S 650 (82 g), c'est 9 % du poids du premier build. **À trancher par le PO avant le 013** (fiche pièce). Au 006, le 6S 1300 V6 est aussi à ± 20 g sans remarque ; les six autres sont à ± 5 g.

### Trois builds calculés à la main (freestyle)
| Build | Poids | Poussée/poids | Temps de vol | Contrôles |
|---|---|---|---|---|
| AOS 3.5, E3 1404 3700KV, T3.5x2.5x3, 4S 650 | 229,4 g | 7,3 | 4,3 min | 8 ok |
| Manta 3.6, C224 2750KV, 3630-3, 6S 1050, O4 Pro | 459,0 g | 11,3 | 3,9 min | 8 ok |
| CL35 V3, C206 V1 1960KV, D90-3, AIO 45A, 6S 850, O4 Pro | 412,8 g | 8,4 | 3,4 min | 7 ok, batterie orange (68 A pour 79,6 A) |

L'appli donne les mêmes valeurs. Les trois courants sont lus sous le premier point du tableau, donc « approchés ». Visserie, câbles et impressions 3D non comptés.

### Critères d'acceptation
| # | Résultat |
|---|---|
| 1 | OK : châssis (12) et ESC (8) sous 15, expliqué plus haut |
| 2 | OK pour les 107 pièces relues ; remarques à compléter (important 1 et 2, mineurs) |
| 3 | OK pour 19 tableaux sur 20 ; correspondance des hélices testée |
| 4 | OK ; conditions à écrire (important 1) |
| 5 | OK |
| 6 | OK |
| 7 | OK, voir « Tests » |

### Tests
- Types et lint sans erreur ; **55 suites, 2015 tests verts**, 6 désactivés ; `expo-doctor` 20/20 ; export Android et iOS réussi, dossier supprimé.
- Ajouté : `tests/domaine/catalogue-builds-3-5-pouces.test.ts` (6 tests, dont un `it.failing` pour BUG-008).
- **Contre-épreuves**, 4 sur 4 détectées puis annulées : poussée 420 → 240 g ; courant maximal du C206 V1 1960KV 19,9 → 19,8 A ; pas de la T3.5x3.5x3 3,5 → 3,4 ; poids de l'AIO 9,2 → 92 g.

### Non vérifié : à relire dans un navigateur
- **SpeedyBee (4)** : moteur 1507 3600KV avec son tableau, châssis Master3X, AIO F405 V2 35A et 40A. Leurs fiches sont des images sur un hébergeur dont le `robots.txt` interdit toute lecture automatique : non lues. Le développeur les a lues ; dire comment.
- **FlyFish RC, du 006 (4)** : Volador II VX5 O4, Volador II VD5 O4, FIFTY5 O4 Pro, Tony 5 O3 (`robots.txt`).
- Les 28 pièces déjà listées dans la fiche 006.
- Appareil : aucun écran. CI : pas de dépôt distant. Thème, police, petit écran : sans objet.
