# 007 — Données catalogue : 3,5 pouces

- Taille : M — Écran : non
- US : CAT-1 (partie données) ; D10, D16. Dépend de : 005, 034.
- Branche : `feature/007-catalogue-3-5-pouces`
- Statut : **en revue**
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
