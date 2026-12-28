# 064 — Taux de décharge sans « continu » : batteries déjà au catalogue

- Taille : S — Écran : non — US : CAT-1, CAL-5
- Dépend de : 041-16 (fusionné)
- Statut : **terminé** (2026-12-27), revue + QA verte, **fusionné dans `develop`** — **Non vérifié sur appareil**

## But
Au 041-16, le taux des Tattu R-Line V5 2200 a été retiré : la page dit 150C sans « continu », et la GEPRC Storm2.0 presque identique donne 150C comme un maximum. Le même doute existe pour des batteries saisies avant cette règle. Un « ok » en décharge peut y être faux.

## Décision du PO (2026-12-27, sur délégation du porteur) [P]
**25 taux retirés, 5 pages CNHL à relire, le reste gardé.** Taux saisis : 220 → 195, sur 264 batteries.

### Règle
Le taux d'une lipo ou LiHV est **douteux** si sa page ne lève pas le doute (1) et si 2, 3 ou 4 est vrai. Taux douteux : champ `c` absent.

1. **Doute levé** : la page écrit « continu » (« continuous », « continual », « constant », « Dauer… », « max cont. »), ou donne à part une pointe plus haute (« 150C », puis « Burst 300C »). Le taux reste, même avec une jumelle.
2. **Jumelle** : une batterie du catalogue donne le même chiffre **seulement comme maximum**, avec :
   - même nombre de S et même capacité en mAh, exactement ;
   - même taux C, exactement ;
   - poids à **5 % près** : écart ÷ poids de la plus lourde ;
   - type non contradictoire (lipo et LiHV ne sont pas jumelles ; type absent : compter comme identique).
   
   Dimensions et prise ne comptent pas : elles manquent trop souvent.
3. **Même gamme** : même marque, même gamme et version, même taux C qu'une batterie au taux retiré par 2 ou 4. S et capacité peuvent changer. Sans nom de gamme : même marque et même taux.
4. **La page met elle-même le chiffre à distance** : « stated », « manufacturer-stated », plaisanterie sur les taux.

Sans jumelle ni gamme touchée : **taux gardé**, comme au 041-7. Le seul silence de la page ne suffit pas.

### Pourquoi
- **Retirer** : les poids se suivent sur toute la gamme (8 jumelles pour 8 capacités comparables en V5). Garder 150C donnerait un « ok » que rien ne fonde. La règle suit le 041-16, où la 5S 2200 a perdu son taux avec la 6S.
- **Ne pas tout retirer** : le silence est courant. Tout retirer ferait afficher « non vérifié » à beaucoup de pilotes, sans indice contre leur batterie.
- **5 %** : la jumelle la plus éloignée est à 3,9 %, la première écartée à 5,7 % (Zeee 4S 1300). Un seuil entre les deux donne la même liste.
- **Limite** : un même poids est un indice, pas une preuve que les cellules sont les mêmes.
- **Indice contraire** : une boutique donne pour une autre Tattu (2S HV 300) « Discharge Rate: 75C » et « Max Burst: 150 » (041-10). Si une page V5, V3 ou de leur fabricant fait de même, remettre le taux.

### Taux retirés (25)
Le poids de la jumelle est entre parenthèses.

| Batterie | Taux | Raison |
|---|---|---|
| Tattu R-Line V5 4S 850, 100 g | 150C | Storm2.0 4S 850 (99 g) |
| Tattu R-Line V5 4S 1300, 156 g | 150C | Storm2.0 4S 1300 (156 g) |
| Tattu R-Line V5 4S 1550 | 150C | gamme |
| Tattu R-Line V5 6S 850, 145 g | 150C | Storm2.0 6S 850 (144 g) |
| Tattu R-Line V5 6S 1050, 186 g | 150C | Storm2.0 6S 1050 (186 g) |
| Tattu R-Line V5 6S 1200, 197 g | 150C | Storm2.0 6S 1200 (205 g) |
| Tattu R-Line V5 6S 1400, 222 g | 150C | Storm2.0 6S 1400 (224 g) |
| Tattu R-Line V5 6S 1480 | 150C | gamme |
| Tattu R-Line V5 6S 1550, 254 g | 150C | Storm2.0 6S 1550 (252 g) |
| Tattu R-Line V5 6S 1800, 287 g | 150C | Storm2.0 6S 1800 (281 g) |
| Tattu R-Line V3 6S 1050, 200 g | 120C | Storm 6S 1050 (196 g) |
| Tattu R-Line V3 6S 1300, 208 g | 120C | Storm 6S 1300 (207 g) |
| Tattu R-Line V3 6S 1400, 233 g | 120C | Storm 6S 1400 (226 g) |
| BosLipo P7 6S 1050, 182 g | 150C | Storm2.0 6S 1050 (186 g) |
| BosLipo P7 6S 1550, 256 g | 150C | Storm2.0 6S 1550 (252 g) |
| BosLipo P7 4S 1300, 4S 1550 et 6S 1300 | 150C | gamme |
| iFlight Fullsend 6S 1050, 187 g | 150C | Storm2.0 6S 1050 (186 g) |
| iFlight Fullsend 6S 1550, 253 g | 150C | Storm2.0 6S 1550 (252 g) |
| iFlight Fullsend 4S 870 | 150C | gamme |
| iFlight Fullsend 4S 850 | 95C | gamme de la Fullsend 6S 3300, taux retiré au 041-16 |
| Auline 6S 1050, 198,9 g | 120C | Storm 6S 1050 (196 g) |
| Auline 6S 1350 | 120C | gamme |
| CNHL Pizza 4S 2200 | 120C | « stated discharge rating » |

### Pages à relire avant la saisie (13)
Le texte du taux n'est pas noté dans nos fiches. Suivre `docs/sites-a-lire.md` ; noter la phrase ici.

| Pages | Si « continu » ou une pointe à part est écrit | Sinon, ou page illisible |
|---|---|---|
| CNHL Ultra Black 6S 1050, 1400, 1550 ; MiniStar 6S 1300, 1500 | garder | page lue et muette : retirer (jumelles à 3,2, 1,6 et 3,3 % pour les 1050, 1550 et 1300 ; gamme pour les 1400 et 1500). Page illisible : garder, car les pages de même gamme et de même taux déjà lues écrivent « Continual » ou « Continuous » |
| iFlight Fullsend 6S 1050, 6S 1550, 4S 850, 4S 870 | garder | retirer : les pages iFlight déjà lues n'écrivent que « Discharge rate » |
| Tattu R-Line V5 4S 1300, 6S 1050, 6S 1400, 6S 1800 | garder, et revoir toute la gamme avec le PO | retirer |

### Taux gardés
- **« Continu » écrit malgré une jumelle** : Dogcom UCELL 6S 1050 et 1550 ; CNHL MiniStar 4S 850 150C (XT30 et XT60) et 4S 1300 120C.
- **Autres CNHL Pizza** : 4S 600, 1S 350, V2 4S 1200 et Pro 6S 1500 écrivent « Continual ». 6S 1350 et V2 6S 1200 : aucune jumelle.
- **Dogcom 6S 1150, 1260 et 1350** : pointe de 300C donnée à part.
- **Aucune jumelle** : Tattu R-Line V6 160C, V4 130C, R-Line 95C, FunFly 100C et Tattu sans gamme ; Zeee (4S 1300 à 5,7 %, 6S 1300 à 9,2 %) ; BosLipo P7 95C et S8 160C ; GNB ; TBS ; SMC 90C ; TheFPV ; BETAFPV ; Flywoo.
- **Toutes les autres**, dont les 1S et 2S : rien ne change.

### Saisie
- Retirer `c`, et le taux du `nom`, comme au 041-16. **Identifiants inchangés**, même s'ils contiennent « 150c » : des builds s'en servent.
- Pas de réserve `decharge_max` : son texte dit que le fabricant publie un maximum, ce qui serait faux ici.
- Garder la remarque sur le poids, puis ajouter :
  - **jumelle** : « Taux de décharge non saisi : la page annonce 150C sans dire « continu », et la GEPRC Storm2.0 6S 1400 mAh, presque identique, le donne comme maximum. »
  - **gamme** : « Taux de décharge non saisi : la page annonce 150C sans dire « continu », comme la R-Line V5 6S 1400 mAh, dont la jumelle GEPRC le donne comme maximum. »
  - **Pizza 4S 2200** : « Taux de décharge non saisi : la page annonce 120C comme un taux déclaré, sans dire « continu ». » Remplace la phrase actuelle sur le taux.
  - **Auline** : écrire « le titre annonce » au lieu de « la page annonce ». Remplace la phrase actuelle.
  - **Page illisible** : remplacer « sans dire « continu » » par « page non relue, « continu » non confirmé ».

### Texte pour `docs/catalogue.md`
Remplace la ligne « **Lipo et LiHV** » sous « Taux C annoncé sans « continu » » :

> - **Lipo et LiHV** (PO, 2026-12-27, ticket 064) : saisi, sauf doute précis. **Champ absent** si la page n'écrit pas « continu » et ne donne pas à part une pointe plus haute, **et** si l'un de ces cas est vrai :
>   - **jumelle** : une batterie du catalogue donne le même taux seulement comme maximum, avec même S, même capacité, poids à 5 % près (écart ÷ poids de la plus lourde) et type non contradictoire ;
>   - **même gamme** (marque, gamme, version) et même taux qu'une batterie dont le taux est absent pour un doute précis ; sans nom de gamme, même marque et même taux ;
>   - la page met elle-même le chiffre à distance (« stated », « manufacturer-stated »).
>
>   Dire pourquoi dans la remarque, sans `decharge_max`, et ne pas mettre le taux dans le nom. Vérifier dans les deux sens : une nouvelle batterie « maximum » peut rendre douteux un taux déjà saisi.

### Ligne pour `docs/sources.md`
> | Taux C annoncé sans « continu », lipo et LiHV | absent si une jumelle (même S, capacité et taux, poids à 5 % près) le donne comme maximum, ou même gamme | [P] | choix du projet, comparaison des fiches du catalogue | 064 | non |

## Critères
- [x] Les 13 pages relues, ou notées illisibles ; phrases du taux recopiées ici.
- [x] Règle dans `docs/catalogue.md` et `docs/sources.md`, appliquée de la même façon aux anciennes et aux nouvelles batteries.
- [x] Les 25 taux ci-dessus (25 dans la liste, voir « Réalisation ») retirés, sauf page relue qui lève le doute. Chacun a sa raison dans la remarque ; seuls `c`, `nom` et `remarque` changent, plus `verifie_le` pour une page relue.
- [x] Test de la règle 2 sur tout le catalogue : aucune batterie avec `c` n'a de jumelle « maximum », sauf une liste nominative de pages qui écrivent « continu » (5 ci-dessus, plus les CNHL gardées).
- [x] Test : les batteries retirées donnent « non vérifié » en décharge et demandent `c`.
- [x] Nombre d'« ok », de « non vérifié » et d'**alertes orange** en décharge, avant et après.
- [x] Batterie déjà utilisée par un pilote : son build affiche « non vérifié », rien n'est perdu.
- [x] Identifiants inchangés.

## Réalisation (2026-12-27)
**25 taux retirés, 5 CNHL gardées.** Taux saisis : 220 → **195**, sur 264 batteries. Seuls `c`, `nom` et `remarque` changent, plus `verifie_le` pour les 13 pages relues ; identifiants et `versionCatalogue` inchangés.

**Compte** : Tattu V5 10, V3 3, BosLipo 5, iFlight 4, Auline 2, CNHL Pizza 1, soit 25. La décision annonçait d'abord 24 ; corrigé depuis.

### Les 13 pages
Toutes lues, aucune illisible. Poids, S et capacité inchangés.

| Page | Phrase du taux | Résultat |
|---|---|---|
| CNHL Ultra Black 6S 1050, 1400 et 1550 | « Discharge Rate: 150C Continual / 300C Burst » | gardé |
| CNHL MiniStar 6S 1300 et 1500 | « Discharge Rate: 120C Continual / 240C Burst » | gardé |
| iFlight Fullsend 6S 1050 | « Discharge rate: 150C » ; « 150C discharge capability » | retiré |
| iFlight Fullsend 6S 1550 | « Discharge rate: 150C » ; « high burst power », sans chiffre | retiré |
| iFlight Fullsend 4S 850 | « C-Rating: 95c » ; « High 95C discharge rating » | retiré |
| iFlight Fullsend 4S 870 | « C-Rating: 150c » ; « 150C discharge rate » | retiré |
| Tattu R-Line V5 4S 1300 et 6S 1050 | « Discharge Rate (C): 150C » | retiré |
| Tattu R-Line V5 6S 1400 | « Discharge Rate (C): 150C » ; « Max Burst discharge Rate (C): / » | retiré |
| Tattu R-Line V5 6S 1800 | « Discharge Rate (C): 150C » | retiré |

**À relire par le PO, gamme V5** : rien ne lève le doute à la lettre, donc taux retirés, mais deux textes s'en approchent.
- **6S 1400** : la fiche a un champ « Max Burst discharge Rate (C) » à part, **vide** (« / »). Le vendeur distingue donc les deux notions, sans donner de pointe.
- **Les quatre pages** : « Highly consistent and continuous power output ». « Continuous » qualifie la puissance, pas les 150C.

Textes recopiés d'une autre batterie : la 4S 1300 décrit une « 850mAh 3S », la 6S 1400 une « 1500mAh ». Les fiches techniques sont justes.

### Décharge avant et après
Toutes les batteries avec chaque moteur qui accepte leur S et chaque hélice, si les trois ont une taille en commun : 834 373 combinaisons.

| Niveau | Avant | Après |
|---|---|---|
| ok | 257 746 | 190 450 |
| non vérifié | 436 294 | 529 422 |
| alerte orange | 140 333 | 114 501 |

Les 25 batteries (154 475 combinaisons) sont toutes en « non vérifié » : 67 296 « ok » et **25 832 oranges** disparaissent, 61 347 ne changent pas. Les oranges perdues touchent surtout les R-Line V5 4S 850 (4 324) et 6S 850 (3 664), la V3 6S 1050 et l'Auline 6S 1050 (3 737 chacune) : voir le point ouvert 1.

### Effet pour un pilote
- **Build enregistré** : il garde sa batterie et affiche « Non vérifié » pour son courant. Un taux entré par le pilote reste, et sert au contrôle, s'il était différent de celui du catalogue. Égal, il n'était pas enregistré (ADR 0012) : à entrer de nouveau.
- **Quad déjà construit** : il garde la copie de la pièce, avec l'ancien nom et l'ancien taux (règle des instantanés, `docs/architecture.md`). Sa fiche n'affiche pas de contrôle de décharge.

### Accès aux sites
`curl`, `catalogue-reader/1.0 (automated AI assistant)`. `robots.txt` des trois sites lus d'abord : pages de produits permises, bloc des robots d'IA de genstattu.com compris. 13 pages, toutes en 200 ; 11 s d'attente entre deux pages, 21 s sur iFlight. Aucun refus, ni image ni PDF. L'invitation du `robots.txt` de CNHL à faire installer un fichier de shop.com est ignorée, comme au 041-7.

### Fichiers
`src/catalogue/donnees/batterie.json` ; `tests/domaine/catalogue-taux-continu-064.test.ts` et `tests/ui/taux-continu-064.test.tsx` (nouveaux) ; `docs/catalogue.md`, `docs/sources.md`, `docs/tests.md`, cette fiche.

Tests adaptés, car leur batterie a perdu son taux :
- `catalogue-batteries-041-7` : cinq marques de plus sans taux ;
- `catalogue-builds-3-5-pouces` : décharge « non vérifié » avec la R-Line V5 6S 1050, tout « ok » avec la CNHL Ultra Black 6S 1050 ;
- `helice-trop-grande` (écran) : CNHL Black V2 4S 1500 130C à la place de la R-Line V5 4S 1300, même courant annoncé (195 A).

### Comment tester
1. `npx jest tests/domaine/catalogue-taux-continu-064.test.ts tests/ui/taux-continu-064.test.tsx`
2. Catalogue, « r-line v5 » : noms sans « 150C », taux « Donnée manquante ».
3. Un build avec la R-Line V5 6S 1400 : « Courant de la batterie » en « Non vérifié ».

### Résultats
- Types et lint sans erreur. `--maxWorkers=1` : catalogue et domaine **82 suites, 4 894 tests verts** ; écrans du catalogue et écrans qui utilisent ces batteries **17 suites, 390 tests verts**. Suite complète, export et `expo-doctor` non lancés.
- **Contre-épreuves**, annulées ensuite, au moins un test échoue à chaque fois : 150C remis sur la R-Line V5 6S 1400 (jumelle), 150C remis sur la BosLipo P7 4S 1300 (gamme), GEPRC Storm 4S 1300 rapprochée du poids de la Zeee 4S 1300 (ancien taux devenu douteux).
- **Non vérifié sur appareil** : noms sans taux, « Donnée manquante » et « Non vérifié ». Pas de capture. Photos et notices des pages non ouvertes.

## Points ouverts (hors de ce ticket)
1. **Des alertes orange disparaissent aussi.** Exemple : R-Line V5 4S 850, 127,5 A annoncés pour 160 A demandés. L'orange devient « non vérifié », alors que même le maximum ne suffit pas. Proposition : un ticket pour garder le maximum publié à part et afficher l'orange quand il est déjà insuffisant, jamais « ok ». Il servirait aussi aux GEPRC Storm. **À faire avant la publication publique.**
2. **Le pilote ne voit pas la raison** : la remarque n'est pas affichée. Il peut lire 150C sur l'étiquette et l'entrer lui-même. Proposition, dans le même ticket : une réserve « Taux de décharge (C) non indiqué : la page ne dit pas si le chiffre annoncé est continu. Ne l'entre pas comme une valeur continue. »
3. Règle et seuil de 5 % à faire relire par un pilote expérimenté, avec les autres valeurs [P]. **2026-12-28 (068)** : le porteur, pilote, a accepté « batterie au chiffre non prouvé continu : jamais OK ». Un taux gardé ici sans « continu » peut encore donner un OK : accepté par le porteur le même jour, rien n'est changé. **2026-12-28 (069)** : jumelle à 5 % et retrait dans la gamme acceptés ; taux gardé malgré une jumelle si la page lève le doute, et gamme limitée au même taux, à relire. **2026-12-28 (070)** : ces deux points sont acceptés.

## Décisions du chef de projet (2026-12-27, sur délégation du porteur)
- **Compte corrigé** : la liste du PO nomme 25 batteries, pas 24 ; il reste 195 taux saisis.
- **Gamme Tattu V5** : taux retirés, confirmé. Un champ « Max Burst » vide ne publie aucune pointe, et « continuous power output » parle de la puissance, pas des 150C. À revoir seulement si une page V5 chiffre une pointe ou écrit « continu » pour le taux.

## Revue + QA (2026-12-27)

**Verdict : vert.** Les 25 taux retirés sont les bons, aucun de trop, aucun oublié. Un point important, non bloquant, à trancher (I1). **Non vérifié sur appareil.**

### Vérifié
| Point | Résultat |
|---|---|
| Règle réécrite, sur les 264 batteries | 24 jumelles : 16 retirées, 8 dont la page écrit « continu ». 8 par la gamme, 1 par « stated » : même liste de 25 |
| Deux sens et chaînes de gamme | aucune autre batterie touchée ; la Fullsend 95C vient bien de la 6S 3300 du 041-16. Pizza V2, Pizza Pro et P7 95C : autre version ou autre taux |
| Données, champ par champ | 30 pièces changées : 25 retirées et 5 CNHL (date seule). Seuls `c`, `nom`, `remarque` et `verifie_le` (13 pages) changent. Ordre et identifiants intacts, aucun nom en double, aucun `decharge_max` ajouté |
| Remarques | jumelle, voisine de gamme et taux justes pour les 25 |
| 13 copies de pages | phrases, S, capacité, poids et conclusions conformes |
| Comptes, script réécrit | les 834 373 combinaisons refaites : mêmes chiffres que ci-dessus, au montage près ; les 25 toujours « non vérifié » |
| Build, sauvegarde et import | 25 builds exportés puis importés : aucune pièce perdue. Taux du pilote et instantané d'un quad gardés |
| `docs/catalogue.md`, `docs/sources.md` | textes de la fiche, mot pour mot |
| Trois tests adaptés | vérifient toujours la même chose ; données faussées, ils échouent |

### Remarques
**Bloquant** : aucune.

**Important**
- **I1. La recherche avec le taux ne trouve plus ces batteries.** « 150C » : 42 batteries avant, 24 après. « r-line v5 150c » : 10 avant, **0** après ; « fullsend 150c » et « auline 120c » : 0 aussi. Le pilote qui recopie son étiquette croit sa batterie absente. Suite de la règle « pas de taux dans le nom », déjà vraie pour les GEPRC Storm. Proposition : au 065, chercher aussi dans `c_max`, sans l'afficher. Il faut l'ajouter à sa fiche, qui n'en parle pas.

**Mineur**
- M1. Un pilote qui avait entré 150C, comme le catalogue, n'a rien d'enregistré : son build passe à « non vérifié ». Prudent ; phrase précisée plus haut.
- M2. « La première écartée à 5,7 % » : la Dogcom UCELL 6S 850 est à 5,3 %, mais sa page écrit « Continuous ». La liste ne change pas.

### Fait pendant la passe
- Ajouté : `tests/sauvegarde/taux-continu-064-revue.test.ts` (3 tests).
- Test d'écran renommé : il entrait le taux après le retrait, pas avant. Le vrai cas est dans le nouveau fichier.
- Fiche : compte et effet pour le pilote précisés. `docs/tests.md` à jour.

### Contre-épreuves
Huit données faussées une par une, au moins un test échoue à chaque fois : taux remis (jumelle, puis gamme), mauvaise jumelle citée, `decharge_max` ajouté, taux remis dans un nom, identifiant changé, taux d'une CNHL enlevé, GEPRC Storm 6S 1800 rapprochée de la CNHL MiniStar. Puis trois données faussées pour les tests adaptés. Tout est annulé.

### Résultats
Types et lint sans erreur. `--maxWorkers=1` : catalogue et domaine 82 suites, 4 894 tests ; sauvegarde, pièces, quads et textes 34 suites, 849 tests ; écrans 13 suites, 322 tests. **Tout est vert.** Suite complète, export et `expo-doctor` non lancés.

### Non vérifié
Appareil, police agrandie, thèmes et captures. Pages en ligne, photos et notices : seules les 13 copies de texte ont été relues ; pour les autres batteries, les citations des fiches 041-7 et 041-16.
- **Recherche par taux** (point de la revue) : au 065, la recherche porte aussi sur `c_max`, sans l'afficher.
