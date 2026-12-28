# BUG-007 — ESC jugé « ok » alors que l'hélice du build tire plus que celle de l'essai

- Trouvé le 2026-12-25 pendant la revue + QA du BUG-008, non essayé sur appareil.
- Gravité : moyenne. L'écran dit déjà « chiffre approché » (`cal.esc.source_fiche`), mais l'avis rassure à tort.
- Branche : `fix/BUG-007-helice-plus-gourmande` (contient le BUG-008).
- Statut : **terminé** (2026-12-25), revue + QA verte

## Problème
C224 1900KV en 6S, HQProp DT90MMX4 (4 pales), ESC 20 A → « ok ». La fiche, 16,1 A, est exactement l'essai publié en **3** pales. Avec 4 pales, l'estimation est de 18,5 A, soit 22,2 A avec la marge de 20 %.

**Règle actuelle** (004 et BUG-008) : sans tableau exact, la fiche suffit à dire « ok » dès qu'un essai existe au S du build ou plus, même avec une autre hélice. Rien ne compare la taille des deux hélices. La décharge de la batterie (contrôle 8) lit le même courant.

## Mesures
Chaque moteur du catalogue avec les hélices de sa classe, chaque S jusqu'à `s_max`, et chaque ESC ou carte tout-en-un de même classe et de S compatible. Sans `s_min` publié : à partir de 4S en 5 pouces, 2S en 3,5 pouces, 1S en whoop. Un « build » = moteur + hélice + S + ESC. Aujourd'hui, **49 722 builds sont « ok » sur la fiche** au contrôle 4.

### Écarts réels entre hélices (91 essais publiés, même moteur, même S)
| Ce qui augmente | Courant en plus |
|---|---|
| 3 → 4 pales, même diamètre et même pas | + 4 à + 15,5 % |
| Pas de 2 → 2,5 pouces (+ 25 %) | + 7 à + 12 % |
| Pas de 3,5 → 3,6 pouces | + 0,2 à + 5 % |
| Pas de 3,6 → 4 pouces, AF2207.5 1960KV | **− 10 %** |
| Pas de 0,8 → 3,5 pouces, whoop | 0 % |
| Diamètre de 1,57 → 1,77 pouce | + 23 à + 24 %, même quand le pas diminue (3 paires sur 6) |

Les pales et le diamètre comptent nettement. Le pas compte peu et de façon irrégulière, surtout en whoop. Aucun essai publié au-delà de 4 pales.

### Règles comparées
« Plus grande » : l'hélice du build dépasse le maximum essayé au S du build ou plus, sur au moins une dimension. La même hélice essayée à plus de S n'est jamais « plus grande ».

- **A (QA)** : hélice plus grande en pales, diamètre ou pas → jamais « ok » sur la fiche.
- **B** : comme A, sans regarder le pas.
- **C** : hélice plus grande → « ok » seulement si l'ESC convient aussi à l'essai le plus fort + 25 %.
- **D** : hélice plus grande → « ok » seulement si l'ESC convient aussi à un **courant prudent**, calculé selon ce qui augmente (détail plus bas).

Builds qui perdent leur « ok » au contrôle 4 :

| Classe | « ok » sur la fiche | A | B | C | D |
|---|---|---|---|---|---|
| 5 pouces | 29 822 | 11 458 | 1 858 | 5 573 | 1 296 |
| 3,5 pouces | 18 890 | 3 438 | 2 674 | 601 | 508 |
| 65 mm | 615 | 415 | 295 | 69 | 145 |
| 75 mm | 395 | 242 | 222 | 80 | 102 |
| **Total** | **49 722** | **15 553 (31 %)** | **5 049 (10 %)** | **6 323 (13 %)** | **2 051 (4 %)** |
| dont « ok » manifestement juste | | 13 144 | 3 774 | 4 671 | 0 |
| Moteurs touchés | | 46 | 46 | 27 | 43 |
| Moteur + hélice + S sans plus aucun ESC « ok » | | 933 | 371 | 20 | 69 |
| Contrôle 8 : couples avec une batterie qui perdent leur « ok » | | 4 800 | 1 804 | 1 673 | 1 163 |

« Manifestement juste » : l'ESC garde 20 % de marge même avec une estimation pessimiste (+ 25 % par pale, diamètre à la puissance 4, courant proportionnel au pas et au S). C'est un calcul, pas une mesure. Le 0 de D est attendu : son courant prudent suit la même forme, en un peu moins sévère.

Moteurs touchés, par classe (5 pouces / 3,5 pouces / 65 mm / 75 mm) :
- A et B : 18 / 11 / 7 / 10. Ce sont tous les moteurs qui ont une fiche, un essai et un ESC « ok » au catalogue.
- C : 16 / 6 / 2 / 3.
- D : 18 / 11 / 5 / 9, soit :
  - 5 pouces : XING2 2207 (1855, 2755), XING2 2207 Black (1750, 2050, 2750), XING-E Pro 2306 (1700, 2450) et 2207 (1800, 2450, 2750), XING2 2506 1850, Blackbird V4 (1960, 2060), AF2406 2080, AF2207.5 (1860, 1960), AE2207 V2 2050, C227 1960 ;
  - 3,5 pouces : E3 1404 (3700, 4800, 6000), C206 V1 (1960, 2100, 2500), C206 2750, C224 (1900, 2750), SpeedyBee 1507 3600, XING2 2205 3200 ;
  - 65 mm : BetaFPV 0702 (Champion, Racing, Freestyle), VCI 0702 Pro DB (23000, 30000) ;
  - 75 mm : BetaFPV 0802 (Champion, Racing, Freestyle) et 1102 Freestyle, RCinPower 0802 (22000, 27000), 1002 14000 et 1003 10000, T-Motor M1002 18000.

### Fiabilité, sur les essais réels
54 paires d'essais (même moteur, même S) où une hélice dépasse l'autre : la règle partie du petit essai laisse-t-elle passer un courant plus fort que prévu ?

| Règle | Courants sous-estimés | Pire écart |
|---|---|---|
| A | 0 | – |
| B | 7 | 12 % |
| C | 1 | 13,5 % |
| D | 1 | 2 % |

Ces écarts restent sous les 20 % de marge de l'ESC. Le contrôle 8 n'a pas cette marge. C n'est pas crédible au-delà de 4 pales : elle garde + 25 % même pour l'hélice à 8 pales.
**Limite commune** : le pas plus grand n'est pas toujours le plus gourmand. L'AF2207.5 1960KV tire 11 % de plus en 5,1x3,6 qu'en 5,1x4. Aucune de ces règles ne le voit.

## Recommandation : règle D
Si l'hélice du build est plus grande que toutes celles essayées au S du build ou plus :

**courant prudent = essai le plus fort, ramené au S du build** (× S du build ÷ S de l'essai), puis
- × 1,2 par pale de plus ;
- × (diamètre ÷ plus grand diamètre essayé)³, s'il est plus grand ;
- × (pas ÷ plus grand pas essayé), s'il est plus grand.

« Ok » seulement si l'ESC (avec ses 20 %) ou la batterie convient **à la fiche et au courant prudent**. Sinon « non vérifié », avec le texte actuel. Le courant prudent ne s'affiche pas et ne crée jamais d'alerte rouge ou orange : c'est une estimation, pas une mesure. Valeurs [P], à mettre dans `parametres.ts`.

Pourquoi pas A : elle retire 31 % des « ok », dont environ 8 sur 10 manifestement justes. Exemple : C224 1900KV, 4 pales, ESC 55 A → « non vérifié », pour un moteur qui tire environ 18,5 A.

| Moteur, build | Fiche | Courant prudent | « ok » à partir de |
|---|---|---|---|
| C224 1900KV, 6S, DT90MMX4 (4 pales) | 16,1 A | 19,32 A | 23,2 A (20 A → **non vérifié**, 35 A → ok) |
| Le même, DT90MMX5 (5 pales) | 16,1 A | 23,18 A | 27,8 A |
| Le même, 8 pales | 16,1 A | 40,06 A | 48,1 A |
| Le même, 3 pales, 3,5x2,5 (plus petite) | 16,1 A | – | 19,3 A, inchangé |
| XING2 2207 1855KV, 6S, 5,1x3,7x3 | 35,08 A | 36,05 A | 43,3 A |
| Le même, Hurricane 51455-4 (4 pales) | 35,08 A | 45,14 A | 54,2 A |
| C224 2750KV, 5S, DT90MMX4 (essai en 6S) | 34 A | 34 A | 40,8 A, inchangé |

**Point faible** : en whoop, le pas publié est peu fiable et D peut être trop sévère. BetaFPV 0702 Champion, essayé en pas de 0,7, avec une hélice de pas 2 : 20,5 A prudents pour 7,17 A de fiche. Option : plafonner l'effet du pas à + 25 %, le plus grand écart de pas essayé avec un effet net. Total : 1 806 builds au lieu de 2 051, même fiabilité sur les 54 paires. Je ne la retiens pas par défaut, faute d'essai au-delà en 5 et 3,5 pouces.

## Hélice aux dimensions incomplètes
- **Catalogue** : 1 hélice, la Gemfan 1609-4 (75 mm, pas inconnu). 14 combinaisons moteur + S sont « ok » sur la fiche, soit 30 builds avec un ESC. Aucune dimension ne manque dans les 91 essais.
- **Pièces saisies par le pilote** : le cas sera plus fréquent.
- **Proposition** : une dimension inconnue compte comme « plus grande » et le courant prudent n'est pas calculable → « non vérifié ». Ces 30 builds perdent leur « ok » (déjà comptés dans A et D ; C les juge à + 25 % ; B, qui ignore le pas, en retire 26). Sans aucun essai au S du build ou plus, rien ne change.

## Essai sans aucune mesure lisible (m1 de la QA)
Un essai au S du build sans courant lisible valide la fiche. Aucun cas dans le catalogue, impossible pour une pièce perso ; possible par un quad importé.
**Proposition** : le laisser de côté, comme un essai au S illisible (BUG-008). S'il ne reste aucun essai, la fiche vaut comme avant.

## Reste ouvert dans tous les cas
16 moteurs (5 en 5 pouces, 11 en 3,5 pouces) ont une fiche mais aucun essai. Rien ne permet de comparer leur hélice : ils gardent leur « ok » avec toutes les hélices, soit 1 038 combinaisons moteur + hélice + S.

## Questions au PO
1. Règle D ? (recommandé : oui)
2. Plafonner l'effet du pas à + 25 % ? (recommandé : non)
3. Dimension d'hélice inconnue → « non vérifié » ? (recommandé : oui)
4. Essai sans mesure lisible laissé de côté ? (recommandé : oui)
5. Moteurs sans aucun essai : « ok » gardé sur la fiche ? (recommandé : oui, comme au BUG-008)

## Décision du PO (2026-12-25)
**Règle D acceptée, avec quatre changements** : comparaison à un même essai, pas plafonné en whoop, moteurs sans essai traités aussi, nouveaux textes. Coefficients tous [P] : ils sont comparés aux essais des fabricants, mais aucune source ne les publie.

### 1. Règle
Elle ne joue que si le courant vient de la fiche (`source: 'fiche'`) et que tout dirait « ok » aujourd'hui. Les refus actuels passent avant, avec leurs textes. Rouge et orange ne changent pas.

1. **Essais retenus** : au S du build ou plus, avec au moins un courant lisible. Un essai sans courant lisible n'est pas retenu, et il empêche un « ok » sur la fiche (**corrigé**, voir « Réponses du PO avant la QA », point 2).
2. **Hélice couverte** : **un même essai** l'égale ou la dépasse en diamètre, en pas **et** en pales. Rien ne change. Prendre le maximum de chaque dimension dans des essais différents ferait passer pour essayée une combinaison qui ne l'est pas.
3. **Sinon, courant prudent** = courant de l'essai le plus fort, chacun étant d'abord ramené au S du build (× S du build ÷ S de l'essai), puis, par rapport aux dimensions de **cet essai** :
   - × 1,2 par pale de plus ;
   - × (rapport des diamètres)³, s'il est plus grand ;
   - × rapport des pas, s'il est plus grand ; **au plus × 1,25 si l'hélice du build fait moins de 2 pouces**.
   - Deux essais à égalité : garder le résultat le plus élevé.
4. **« Ok »** seulement si l'ESC (avec ses 20 %) ou la batterie convient à la fiche **et** au courant prudent. Sinon « non vérifié ». Le courant prudent n'est jamais affiché.

### 2. Réponses
- **Whoops : pas plafonné à + 25 %.** De 0,8 à 3,5 pouces de pas, les RCinPower 1003 tirent autant. Sans plafond, le 0702 Champion passerait à 20,5 A pour 7,17 A de fiche. En 5 et 3,5 pouces, pas de plafond : aucun essai ne va assez loin.
- **Pas plus petit mais plus gourmand** : accepté comme limite.
  - Contrôle 4 : l'écart connu (+ 11 %) tient dans les 20 % de marge de l'ESC. C'est un seul cas : la marge n'est pas une garantie.
  - Contrôle 8 : aucune marge, donc un « ok » peut être faux d'environ 11 %. On l'accepte : ce contrôle ne va jamais au rouge, et son texte dit déjà que le C est optimiste et de garder de la marge. À relire par le pilote expérimenté.
  - Le plus exposé : C227 1960KV, essayé seulement en 5 × 5.
- **Moteur sans aucun essai** (16) : « ok » gardé jusqu'à **3 pales**, l'hélice la plus courante dans les essais. Au-delà, courant prudent = fiche × 1,2 par pale au-dessus de 3. Sinon, une hélice à 8 pales serait « ok » sans contrôle sur ces moteurs, et refusée sur les autres. Diamètre et pas : rien à comparer, `cal.esc.source_fiche` dit déjà « chiffre approché ».
- **Dimension inconnue** : « non vérifié » si un essai est retenu et qu'il manque le diamètre, le pas ou les pales de l'hélice du build. Moteur sans aucun essai : seules les pales comptent. Dimension manquante dans un essai : il ne peut pas couvrir l'hélice ; si c'est l'essai le plus fort, « non vérifié » avec `non_verifie_helice`.

### 3. Textes exacts
`cal.esc.non_verifie` et `cal.decharge.non_verifie` disent « Donnée manquante » : ce serait **faux** ici, les deux courants sont connus. Trois clés nouvelles :

| Clé | Texte |
|---|---|
| `cal.esc.non_verifie_helice` | Contrôle non vérifié : ton hélice demande peut-être plus de courant que celle qui a servi à mesurer ton moteur. L'ESC ({{esc, number}} A) convient au courant annoncé ({{moteur, number}} A), mais sa marge n'est pas sûre avec ton hélice. Cherche un essai de ce moteur avec ton hélice, ou prévois un ESC avec plus de marge. |
| `cal.decharge.non_verifie_helice` | Contrôle non vérifié : ton hélice demande peut-être plus de courant que celle qui a servi à mesurer ton moteur. Ta batterie annonce environ {{batterie_a, number}} A, assez pour le courant annoncé des {{nombre}} moteurs ({{moteurs_a, number}} A), mais peut-être pas avec ton hélice. Cherche un essai de ce moteur avec ton hélice, ou prévois une batterie avec plus de capacité ou un C plus élevé. |
| `cal.helice.non_comparable` | Contrôle non vérifié : une dimension de ton hélice manque (diamètre, pas ou nombre de pales). L'appli ne peut pas dire si elle demande plus de courant que celle qui a servi à mesurer ton moteur. Cherche cette dimension sur la fiche du fabricant de l'hélice. |

`cal.helice.non_comparable` sert aux contrôles 4 et 8, et `manquants` cite la dimension absente de l'hélice. Pour les deux autres, `manquants` est vide : l'écran n'affiche pas « Il manque : ». Si un groupe `cal.helice` existe déjà pour un autre contrôle, y ajouter la clé.

### 4. Exemples à tester
Contrôle 4 :

| Moteur, S, hélice | Fiche | Courant prudent | « ok » à partir de | Non vérifié | Ok |
|---|---|---|---|---|---|
| C224 1900KV, 6S, DT90MMX4 | 16,1 A | 19,32 A | 23,18 A | 20 A | 35 A |
| XING2 2207 1855KV, 6S, 51455-4 (5,1 × 3,86, 4 pales) | 35,08 A | 45,14 A | 54,16 A | 50 A | 55 A |
| AF2207.5 1960KV, 6S, 51499-3 (5,1 × 4,2) | 42,81 A | 49,95 A, depuis l'essai 5,1 × 3,6 | 59,93 A | 55 A | 60 A |
| Le même, 5,1 × 3,7, 3 pales | 42,81 A | – (couverte par 5,1 × 4) | 51,37 A | – | 55 A |
| C227 1960KV, 6S, 5,1 × 3,6, 3 pales | 42,74 A | 45,36 A | 54,43 A | 52 A | 55 A |
| C224 2750KV, 5S, DT90MMX4 | 34 A | 34 A | 40,8 A | – | 45 A |
| BetaFPV 0702 Champion, 1S, 1219-3 (pas 2) | 7,17 A | 8,96 A (pas plafonné) | 10,76 A | 10 A | 12 A |
| SpeedyBee 2006 1950KV, 6S, sans essai, 3 pales | 21,63 A | – | 25,96 A | – | 35 A |
| Le même, 4 pales | 21,63 A | 25,96 A | 31,15 A | 30 A | 35 A |
| Le même, 8 pales | 21,63 A | 53,82 A | 64,59 A | 55 A | 65 A |

Contrôle 8, C224 1900KV, 6S, DT90MMX4 : fiche 64,4 A, prudent 77,28 A. 1 000 mAh 75C (75 A) → non vérifié ; 1 000 mAh 80C (80 A) → ok ; 1 000 mAh 60C (60 A) → orange, inchangé.

Autres cas : Gemfan 1609-4 (pas inconnu) sur un moteur avec essai → `non_comparable` ; essai sans courant lisible → jamais « ok » sur la fiche (corrigé, exemples en fin de fiche) ; deux essais, l'un plus grand en diamètre, l'autre en pales, hélice du build grande des deux côtés → non couverte.

### 5. À mesurer avant la revue
Les 2 051 builds valent pour la règle D d'origine. Recompter avec cette décision, en séparant les moteurs sans essai, et refaire le contrôle des 54 paires. **Revenir vers le PO** si les moteurs avec essai perdent plus de 2 500 « ok » (5 %), ou si une paire est sous-estimée de plus de 5 %.

### Critères d'acceptation
- [x] Règle codée pour les contrôles 4 et 8, coefficients dans `parametres.ts`.
- [x] Exemples du point 4 en tests ; trois textes ajoutés mot pour mot.
- [x] Aucun rouge ni orange créé, retiré ou modifié ; un tableau exact donne le même avis qu'avant.
- [x] Mesures du point 5 notées ici.
- [x] `npm run verifier` passe (ses étapes lancées séparément, voir « Vérifications »).

## Réalisation (2026-12-25)
- `src/domaine/calcul/courant-prudent.ts` (nouveau) : la règle. Coefficients dans `COURANT_PRUDENT` (`parametres.ts`).
- `src/domaine/compatibilite/electrique.ts`, `refusHelice` : appelé par les contrôles 4 et 8, seulement quand ils diraient « ok » sur la fiche.
- `src/domaine/calcul/courant-max.ts` : un essai sans courant lisible interdit un « ok » sur la fiche (version corrigée, voir la dernière section).
- `fr.json` : les trois textes, mot pour mot. `cal.donnee` n'avait ni le pas ni le nombre de pales : ajoutés avec les libellés de `cal.manquant` (« pas de l'hélice », « nombre de pales »), car cette fiche n'en fixe pas.
- Tests : `tests/domaine/helice-gourmande.test.ts` (nouveau), tous les exemples du PO et les cas limites. `compatibilite-regles.test.ts` : règle réécrite à part, 40 000 builds sans écart. Il a trouvé un arrondi trop précoce, corrigé : un ESC exactement à la limite était refusé.

**Les exemples du PO tombent tous juste**, au centième près.

### Tests existants adaptés
- `robustesse-moteur.test.ts` : deux exemples du 038 disaient « ok » avec un essai au pas inconnu (fiche 30 A, ESC 60 A ; fiche 60 A, ESC 75 A). La décision du BUG-007, plus récente, donne « non vérifié ».
- `textes-compatibilite.test.ts` : le test qui interdit « sûre » accepte « n'est pas sûre », présent dans le texte du PO.

### « Ok » perdus, version finale
Même méthode qu'à l'étape 1, avec les vrais contrôles, avant et après.

| Contrôle 4 | « ok » sur la fiche | Perdus | Moteurs touchés |
|---|---|---|---|
| 5 pouces, avec essai | 20 672 | 1 356 | 18 |
| 3,5 pouces, avec essai | 8 095 | 508 | 11 |
| 65 mm, avec essai | 615 | 89 | 5 |
| 75 mm, avec essai | 395 | 94 | 9 |
| **Moteurs avec essai** | **29 777** | **2 047 (7 %)** | 43 |
| 5 pouces, sans essai | 9 150 | 126 | 4 |
| 3,5 pouces, sans essai | 10 795 | 1 368 | 11 |
| **Moteurs sans essai** | **19 945** | **1 494 (7 %)** | 15 |

- Limite du PO : 2 500 pour les moteurs avec essai. **Respectée.** Le « 5 % » de la décision se rapporte aux 49 722 « ok » de départ, moteurs sans essai compris : 2 047 en font 4 %.
- Moteurs sans essai : seules les hélices de plus de 3 pales perdent leur « ok ».
- Contrôle 8 (moteur + hélice + batterie) : 1 089 « ok » perdus sur 8 155 avec essai, 161 sur 3 527 sans essai.
- Moteur + hélice + S sans plus aucun ESC « ok » au catalogue : 53 avec essai, 63 sans essai.

**54 paires d'essais** : une seule sous-estimée, de 2,2 % (AF2207.5 1860KV, de 5,1 × 3,5 à 5,1 × 3,6). Limite : 5 %. L'écart de 11 % de l'AF2207.5 1960KV reste la limite acceptée : son hélice la plus gourmande a un pas plus petit, donc elle n'entre pas dans ces paires.

### Aucune alerte changée
Ancien et nouveau code comparés sur les 8 contrôles :
- catalogue, avec les vrais ESC et batteries puis des valeurs inventées, S inconnu et plusieurs batteries compris : 3 174 280 résultats. Seule différence : « ok » → « non vérifié », aux contrôles 4 et 8.
- 200 000 builds au hasard aux données abîmées : aucun rouge ni orange créé ou retiré.

**Corrigé depuis, voir la dernière section.** Quand un essai n'a **aucun courant lisible**, le laisser de côté (point 1 de la règle) a deux autres effets, hors catalogue :
- « non vérifié » peut devenir « ok », si c'était le seul essai et qu'il était à moins de S ;
- sous une alerte de même niveau, le complément peut passer de `source_fiche` à `source_partielle`, ou l'inverse.

### Contre-épreuves
20 altérations (S, ramené au S, hélice couverte, égalités, plafond du pas, dimensions inconnues, coefficients, fiche sans essai, plusieurs batteries, chacun des deux contrôles, essai sans mesure) : 20 détectées. Code restauré.

### Vérifications
Types et lint : 0 erreur. **62 suites, 2881 tests verts**. `expo-doctor` 20/20. `expo export` Android + iOS : OK, `dist-verif` supprimé. Couverture de `src/domaine` : 100 % des lignes.

### Pour la revue
- **Réglé depuis par `a_choisir`.** Build sans hélice : ESC et batterie passent de « ok » à « non vérifié » avec `cal.helice.non_comparable`, et `manquants` cite la pièce. Le texte dit « une dimension de ton hélice manque », alors qu'aucune hélice n'est choisie. Le PO n'a pas prévu ce cas : un texte à part serait plus juste.
- **Non vérifié sur appareil** : aucun écran n'affiche encore ces contrôles.

## Réponses du PO avant la QA (2026-12-25) [P]

### 1. Aucune hélice choisie
Clé nouvelle, pour les contrôles 4 et 8 :

| Clé | Texte |
|---|---|
| `cal.helice.a_choisir` | Contrôle non vérifié : choisis d'abord tes hélices. Le courant que demandent tes moteurs dépend de leur taille. |

- `manquants` cite la pièce « hélices », une seule fois.
- **Ordre**, quand le contrôle dirait « ok » : S de la batterie inconnu (`cal.esc.non_verifie_s`), puis aucune hélice (`a_choisir`), puis les autres refus. Sans cet ordre, un moteur dont l'essai atteint la fiche (C224 1900KV : 16,1 A des deux côtés) donnerait `cal.esc.non_verifie`, « Donnée manquante : … courant maximal du moteur », tout aussi inexact.
- Rouge et orange restent affichés sans hélice. ESC ou courant du moteur inconnu : textes actuels.
- `cal.helice.non_comparable` ne sert plus que si une hélice est choisie.

### 2. Essai sans aucun courant lisible : corrigé
**Le principe l'emporte** : une donnée illisible ne crée jamais de « ok ». Ceci remplace « laissé de côté » (point 1 de la règle, réponse à la question 4, « comme s'il n'existait pas »).

**Règle** : si le courant vient de la fiche et qu'un essai du moteur n'a aucun courant lisible, **quel que soit son S**, le contrôle ne dit jamais « ok ». Même chose si la liste des essais existe mais est illisible.
- Pourquoi pas seulement au S du build ou au-dessus : le « ok » créé vient justement d'un essai à **moins** de S. Mis de côté, le moteur passe pour un moteur sans essai, et la fiche vaut.
- Cet essai ne sert ni à couvrir l'hélice, ni au courant prudent.
- Tableau exact lisible (même hélice, même S) : rien ne change.
- Alertes et compléments (`source_fiche`, `source_partielle`) : comme avant le BUG-007.
- Texte : `cal.esc.non_verifie` ou `cal.decharge.non_verifie`, avec le courant maximal du moteur dans `manquants`.
- Le catalogue n'est pas touché : tous ses essais sont lisibles.

**Exemples** : fiche 30 A, batterie 6S, hélice 5,1 × 3,6 à 3 pales, donc « ok » à partir de 36 A.

| Essais du moteur | ESC | Résultat |
|---|---|---|
| un seul, 4S, même hélice, aucun courant lisible | 40 A | **non vérifié** (« ok » s'il était laissé de côté) |
| un seul, 6S, même hélice, aucun courant lisible | 40 A | non vérifié |
| 6S, 5,1 × 4, 3 pales, 28 A lisible ; et 4S sans courant lisible | 40 A | non vérifié |
| 6S, même hélice, 30 A à 100 % de gaz ; et un autre sans courant lisible | 40 A | ok (tableau exact) |
| aucun essai | 40 A | ok, comme décidé (3 pales) |
| premier cas | 32 A ; 25 A | orange ; rouge, inchangés |

Contrôle 8, premier cas (4 × 30 = 120 A) : 1 500 mAh 100C (150 A) → non vérifié ; 1 000 mAh 100C (100 A) → orange, inchangé.

### À vérifier avant la QA
- [x] Texte `cal.helice.a_choisir` mot pour mot, et ordre des refus testé avec et sans batterie.
- [x] Exemples ci-dessus en tests.
- [x] Comparaison avant et après refaite, données abîmées comprises : aucun « non vérifié » ne devient « ok », aucun rouge ni orange ne change, compléments compris.

## Réalisation des réponses d'avant la QA (2026-12-25)
- `electrique.ts` : une seule fonction, `refuserOk`, donne les refus dans l'ordre du PO aux contrôles 4 et 8. `courant-max.ts` : essai sans courant lisible, ou liste d'essais illisible. Une liste absente ou vide reste « aucun essai ».
- Les exemples du PO sont dans `helice-gourmande.test.ts` et **tombent tous juste**.
- Tests adaptés : `structure-abimee.test.ts` (BUG-003 : un essai abîmé valait un essai absent, il retire maintenant le « ok » de l'ESC), `courant-max.test.ts` (5 cas d'essais abîmés), `robustesse-moteur.test.ts` (sans hélice : `a_choisir`), `compatibilite-regles.test.ts`.

### Comparaison avec le code d'avant le BUG-007
Catalogue (3 174 280 résultats) et 200 000 builds aux données abîmées, avec ou sans hélice :
- aucun « non vérifié » ne devient « ok » ;
- aucun rouge ni orange ne change, message et compléments compris ;
- deux autres différences, entre deux « non vérifié » : sans hélice, `a_choisir` remplace « Donnée manquante » (voulu) ; avec plusieurs batteries et un essai illisible, le texte reste le même mais `manquants` cite aussi le courant du moteur, comme pour tout courant incertain.

« Ok » perdus sur le catalogue mis à jour par le 043 : inchangés (2 047 avec essai, 1 494 sans essai). 54 paires : toujours une seule sous-estimée, de 2,2 %.

### Vérifications
8 contre-épreuves, 8 détectées. Types et lint : 0 erreur. **64 suites, 3071 tests verts**. `expo-doctor` 20/20. `expo export` Android + iOS : OK, dossier supprimé. Non vérifié sur appareil : aucun écran n'affiche ces contrôles.

## Revue + QA (2026-12-25)

**Verdict : vert.** Commit relu : `cbcbd53`. Code de production non modifié. Aucun bloquant, aucun important.

### Vérifié
- **Règle** : ancien code, nouveau code et règle réécrite à part d'après cette fiche, comparés sur les 8 contrôles. Scripts non gardés, `compatibilite-regles.test.ts` et `helice-gourmande.test.ts` couvrent la règle.
  - Catalogue : 30 380 builds (chaque moteur, les hélices de sa taille et sans hélice, chaque S, ESC et batteries placés juste au-dessous et juste au-dessus de la limite). Aucun écart.
  - Hors catalogue : 60 000 tirages (graine fixe ; essais, S, hélices et listes abîmés, sans hélice, sans batterie, plusieurs batteries, moins de 2 pouces). Aucun écart.
- **C224 1900KV, 4 pales, 6S, ESC 20 A** : « non vérifié », texte `non_verifie_helice` ; 35 A : ok.
- **Aucun « non vérifié » devenu « ok »**, aucun rouge ni orange changé, message et compléments compris ; les 6 autres contrôles sont identiques. Les « ok » gardés sont identiques aussi. Entre deux « non vérifié », seules les deux différences annoncées dans la fiche.
- **« Ok » juste perdu** : aucun manifeste. En 5 et 3,5 pouces, jusqu'à 4 pales, le courant prudent ne dépasse jamais 1,4 fois la fiche. En whoop il monte à 1,9 fois, à cause du diamètre au cube (1,2 → 1,4 pouce) : sévère, mais les essais montrent + 23 % pour 1,57 → 1,77 pouce, où la règle prévoit + 43 %. À revoir avec d'autres essais de whoops, déjà [P].
- **Tests adaptés** : chacun suit la décision, aucune régression masquée.
  - `structure-abimee` : seul le « ok » de l'ESC disparaît ; valeur du courant, source, calculs et 7 autres contrôles restent comparés à l'identique.
  - `robustesse-moteur` : les cas passés à « non vérifié » ont un essai au pas inconnu, qui ne peut pas couvrir l'hélice ; une ligne orange ajoutée garde la preuve que la fiche est relevée ou retenue.
  - `compatibilite-regles` : règle réécrite sans reprendre le code, chaque nouveau cas atteint au moins 50 fois.
  - `textes-compatibilite` : seule l'expression exacte « n'est pas sûre » est admise ; « est sûre » échoue toujours (essayé).
- **Textes** : les 4 sont identiques à la fiche, et vrais là où ils s'affichent (réserves : m1 et m2).
- **Contre-épreuves** : 12 modifications (couverture par plusieurs essais, plancher de la fiche, égalité, S, limite de 2 pouces, moteur sans essai, essai illisible, ordre des refus, contrôle 8, marge de l'ESC, texte), 12 détectées. Code restauré.
- Types et lint : 0 erreur. **64 suites, 3071 tests verts**. `expo-doctor` 20/20. `expo export` Android + iOS : OK, `dist-verif` supprimé.

### Mineur
- **m1 : moteur sans aucun essai publié, plus de 3 pales.** Le texte parle de l'hélice « qui a servi à mesurer ton moteur » : elle est supposée (3 pales), pas connue. Il reste utile et prudent. Au PO de voir s'il veut un texte à part.
- **m2 : hélice choisie, mais pièce illisible ou introuvable.** `cal.helice.a_choisir` dit « choisis d'abord tes hélices », alors qu'elle l'a été. L'action demandée reste la bonne, et `manquants` cite la pièce, comme pour les autres rôles.

### Non vérifié
- CI (pas de dépôt distant). Non vérifié sur appareil : aucun écran n'affiche ces contrôles.
- Les coefficients eux-mêmes : aucune source, à relire par le pilote expérimenté (2026-12-28 : le porteur, pilote, accepte le plafond de 25 % du pas sous 2 pouces, 067, puis + 20 % par pale et le cube du diamètre, 068 ; décharge sans marge et pas au-delà de 2 pouces à relire ; 069 : décharge sans marge acceptée en whoop, limite « pas plus petit mais plus gourmand » mal présentée, à présenter de nouveau). Les 54 paires d'essais et les décomptes de « ok » perdus n'ont pas été recalculés. **2026-12-28 (070)** : pas dès 2 pouces sans marge à la décharge, et limite du pas plus petit, acceptés.
