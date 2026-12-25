# 003 — Moteur : temps de vol

- Taille : M — Écran : non
- US : CAL-4 (partie calcul). Dépend de : 002. Parallèle avec 034.
- Branche : `feature/003-moteur-temps-de-vol`
- Statut : **terminé** (revue + QA verte le 2026-12-25), fusionné dans `develop` en local ; CI à venir avec le dépôt distant
- Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But

Estimer le temps de vol d'un build, en fourchette, pour les trois styles de vol, à partir du tableau de poussée du moteur ou, à défaut, d'un repli grossier annoncé comme tel.

## Critères d'acceptation

1. `courantStationnaire` : interpolation linéaire au point « poids total ÷ 4 », dans le tableau choisi par le ticket 002.
2. `tempsVol` : formule 4 des besoins §7, capacité utilisable 80 %, styles 1,2 / 2 / 3 (A6), `facteurCorrection` (1 par défaut), résultat en fourchette.
3. Point sous le tableau : calculé et marqué « approchée ». Au-delà de la poussée maximale : alerte dédiée, aucun chiffre.
4. Mesures en désordre ou en double : même résultat. Tableau approché : « approchée ».
5. Donnée manquante ou absurde : « manquante » et citée, ou repli si seul le courant manque ; jamais un chiffre tiré d'une donnée absurde.
6. Repli sans tableau : puissance moyenne par kilo, « tres_approximative », fourchette plus large.
7. Valeurs dans `parametres.ts`, marquées [P] ; textes sous le bloc `cal`.
8. Tests calculés à la main, dont un build du vrai catalogue ; couverture de `src/domaine` ≥ 95 %.

## Réalisation (2026-12-25)

### Fichiers
- `src/domaine/calcul/courant.ts` (`courantStationnaire`), `temps-vol.ts` (`tempsVol`), et leurs tests.
- `src/domaine/calcul/poussee.ts` : `tableauRetenu` extrait de `pousseeMax`, pour lire poussée et courant dans le même tableau. Un plein gaz mesuré deux fois donne la poussée la plus faible, quel que soit l'ordre (avant : la première).
- `src/domaine/parametres.ts` : `MARGE_TEMPS_VOL`, `PUISSANCE_VOL_CALME_W_PAR_KG`, `TENSION_NOMINALE_ELEMENT_V`.
- `src/domaine/modele/estimation.ts` : données manquantes `capacite_mah` et `courant_a`.
- `src/i18n/fr.json` : `cal.courant`, `cal.temps_vol`, `cal.style_vol`, `cal.manquant.capacite_mah`, `cal.manquant.courant_a`. **Textes à relire par le PO.**
- `tests/domaine/temps-vol-builds.test.ts`, `tests/i18n/textes-calcul.test.ts`.

### Règles retenues
| Cas | Résultat |
|---|---|
| Entre deux mesures, ou sur une mesure | interpolation linéaire, qualité du tableau (« exacte » ou « approchée ») |
| Sous la première mesure | droite entre (0 g, 0 A) et la première mesure, « approchée » |
| Poussée maximale (saisie comprise) inférieure au poids | `alerte: 'ne_vole_pas'`, pas de valeur, pas de repli ; `manquants` vide |
| Poussée maximale égale au poids | calculé, pas d'alerte |
| Même poussée, deux courants | le courant le plus fort |
| Une mesure illisible | ignorée, « approchée » au mieux |
| Moins de deux mesures lisibles, courant qui baisse quand la poussée monte, ou point au-delà des mesures lisibles | courant « manquante » (donnée `courant_a`), donc repli |
| Poussée saisie sans tableau | repli : elle ne donne pas le courant |
| Capacité ou S illisible, poids inconnu | « manquante », pièce nommée, pas de repli |
| Quantité de batteries différente de 1 | « manquante » : série ou parallèle, le modèle ne le dit pas |
| Style absent ou inconnu, `facteurCorrection` non positif | « manquante », avec un texte dédié |

Repli : les 170 W/kg des besoins valent pour le vol **calme**, facteur 1,2 déjà compris. Les autres styles sont donc à 170 × facteur ÷ 1,2, soit 283 et 425 W/kg. Énergie = capacité utilisable × S × 3,7 V.

### Résultats sur trois quads (valeur centrale, minutes)
| Build | Calme | Freestyle | Course | Même build par le repli (calme / freestyle / course) |
|---|---|---|---|---|
| 5 pouces 6S 1300 mAh, 527,2 g (catalogue) | 10,4 | 6,2 | 4,1 | 15,5 / 9,3 / 6,2 |
| 3,5 pouces 4S 850 mAh, 233 g (tableau inventé) | 7,3 | 4,4 | 2,9 | 15,2 / 9,1 / 6,1 |
| Whoop 65 mm 1S 300 mAh, 24,44 g (tableau inventé) | 4,9 | 2,9 | 2,0 | 12,8 / 7,7 / 5,1 |

Fourchettes : ± 15 % avec tableau (5 pouces freestyle : 5,3 à 7,1 min), ± 50 % pour le repli (4,6 à 13,9 min).

### Questions pour le PO
1. **Repli trop optimiste sur les petits quads.** 1,5 fois le résultat du tableau en 5 pouces, 2,1 en 3,5 pouces, 2,6 sur le whoop, dont la valeur calculée (4,9 min) sort même de la fourchette du repli (6,4 à 19,2). Les tableaux des deux petits sont inventés : à confirmer avec de vraies données (007, 008). Proposition : une puissance par kilo selon la taille d'hélice.
2. **± 15 % sous la première mesure : sans doute trop étroit.** C'est le cas courant : les fiches commencent souvent à 50 % de gaz, bien au-dessus du vol stationnaire (864 g contre 131,8 g sur le 5 pouces du catalogue). La droite surestime plutôt le courant, donc le vrai temps peut être plus long. Proposition : une marge propre à ce cas, à caler avec les vols du porteur.
3. Confirmer les valeurs [P] : ± 15 %, ± 50 %, 170 W/kg, 3,7 V par élément. Les deux marges et les 3,7 V ne sont pas dans `docs/besoins.md` §7, à compléter.
4. Relire les textes listés plus haut.

### Réponses du PO (2026-12-25)

Règles dans `docs/besoins.md` §7, « Règles du temps de vol » ; liens et registre dans `docs/sources.md`. Les sections « Règles retenues », « Résultats sur trois quads » et « Repli » ci-dessus décrivent l'état d'avant ces réponses.

**1. Sous la première mesure : la droite est gardée**, avec une fourchette asymétrique **− 25 % / + 30 %** [P]. Vérification sur des tableaux T-Motor qui descendent à 20-30 % de gaz : on cache les petites mesures et on compare.

| Moteur et hélice | Première mesure gardée | Point cherché | Courant mesuré | Droite | Puissance 1,5 |
|---|---|---|---|---|---|
| P2207 KV1750, T5143S-3, 6S | 849,7 g / 14,4 A | 223,8 g | 2,4 A | 3,79 A (+ 58 %) | 1,95 A (− 19 %) |
| P2207 KV1750, P49436-3, 6S | 853,4 g / 14,0 A | 229,5 g | 2,3 A | 3,76 A (+ 64 %) | 1,95 A (− 15 %) |
| P2207 KV1750, P49436-3, 6S | 571,4 g / 7,6 A | 229,5 g | 2,3 A | 3,05 A (+ 33 %) | 1,93 A (− 16 %) |
| M1002 KV19000, GF1611-3, 1S | 14,8 g / 2,5 A | 7,7 g | 1,2 A | 1,30 A (+ 8 %) | 0,94 A (− 22 %) |
| M1002 KV22000, GF1611-3, 1S | 12,4 g / 2,8 A | 6,1 g | 1,4 A | 1,38 A (− 2 %) | 0,97 A (− 31 %) |
| M1002 KV22000, GF1614-3, 1S | 11,8 g / 2,7 A | 3,1 g | 0,8 A | 0,71 A (− 11 %) | 0,36 A (− 55 %) |

La puissance 1,5 annonce toujours un vol trop long : écartée, y compris pour le haut de la fourchette. La droite est prudente en 5 pouces et presque juste sur un whoop, où son léger optimisme reste dans les − 25 %. En 5 pouces, le vrai vol peut dépasser le haut de la fourchette : assumé, c'est le côté sans danger pour la batterie.

À noter : sur le XING2 du catalogue, les mesures à 50 et 60 % de gaz sont bien plus favorables que celles du P2207 à poussée voisine (864 g pour 8,23 A, contre 853 g pour 14,0 A). La donnée vient du fabricant, on la garde ; relecture à faire au ticket 006.

**2. Repli : deux valeurs de puissance en vol stationnaire** [P], choisies d'après le diamètre de l'hélice du build :
- **≥ 4,0 pouces : 250 W/kg.** P2207 à 20 % de gaz : 250 à 267 W/kg ; F1404 en 4 pouces, 50 % de gaz : 239 à 253 W/kg.
- **< 4,0 pouces, ou diamètre inconnu : 300 W/kg.** F1404 en 3 et 3,5 pouces, 50 % de gaz : 240 à 521 W/kg, mais à une poussée nettement plus forte que le besoin (101 à 207 g par moteur, contre 58 g pour un quad de 233 g), donc avec un moins bon rendement. Whoops : les deux pages T-Motor se contredisent (environ 180 à 870 W/kg vers 8 g) et l'étude universitaire consultée n'a pas pu mesurer ces hélices. Pas de valeur propre aux whoops faute de source fiable ; à recaler avec le ticket 008 et des vols réels.

Les 170 W/kg d'Omni Calculator décrivent surtout un vol stationnaire, pas un vol calme : ils ne « comprennent » pas le facteur 1,2. Formule : puissance = valeur × facteur de style × poids, sans division par 1,2.

Contrôle avec des vols publiés (Oscar Liang), repli en freestyle :
- Vapor D5, 698 g, 6S 1100 mAh : 3,4 min (1,7 à 5,0) ; mesuré 3 à 4 min.
- CineFlow 5, 685 g, 6S 1100 mAh : 3,4 min (1,7 à 5,1) ; mesuré environ 5 min.
- Air75, 33,5 g, 1S 450 mAh : 4,0 min (2,0 à 6,0) ; mesuré 5 min 30 à 6 min, en descendant à 3,0-3,1 V, plus bas que notre règle des 80 %.

**3. Valeurs [P]**
- ± 15 % avec un tableau : corrigé en **− 25 % / + 15 %**. Le tableau ne compte pas la vidéo ni le FC, et le banc est souvent optimiste.
- ± 50 % pour le repli : confirmé.
- 3,7 V par élément : confirmé, aussi pour les LiHV (prudent).
- 170 W/kg : abandonné, voir 2.

**4. Textes exacts.** Les textes non cités sont acceptés tels quels.

| Clé | Texte exact |
|---|---|
| `cal.courant.interpole` | {{courant_a, number(maximumFractionDigits: 2)}} A par moteur en vol stationnaire : courant lu dans le tableau du moteur pour {{poussee_g, number(maximumFractionDigits: 1)}} g de poussée (poids total ÷ {{nombre}}), d'après les mesures les plus proches. |
| `cal.courant.sous_tableau` | {{courant_a, number(maximumFractionDigits: 2)}} A par moteur en vol stationnaire : valeur approchée. Il faut {{poussee_g, number(maximumFractionDigits: 1)}} g de poussée par moteur (poids total ÷ {{nombre}}), mais le tableau du moteur commence à {{premier_g, number(maximumFractionDigits: 1)}} g. L'appli réduit donc le courant dans la même proportion que la poussée : un calcul simple, plutôt prudent. |
| `cal.temps_vol.tableau` | Estimation : {{utilisable_pct}} % des {{capacite_mah, number}} mAh de la batterie ÷ courant moyen de {{courant_moyen_a, number(maximumFractionDigits: 1)}} A (courant en vol stationnaire × {{facteur, number}} pour ce style de vol). La consommation de la vidéo et du FC n'est pas comptée. Le vent, la température, l'âge de la batterie et ton pilotage changent beaucoup le résultat. |
| `cal.temps_vol.repli` | Estimation très approximative : le tableau de poussée du moteur manque ou n'est pas utilisable. L'appli compte {{utilisable_pct}} % des {{capacite_mah, number}} mAh de la batterie et une puissance moyenne de {{puissance_w_kg, number(maximumFractionDigits: 0)}} W par kilo, selon la taille d'hélice et le style de vol. Le vrai temps de vol peut être très différent. |
| `cal.temps_vol.plusieurs_batteries` (nouveau) | Temps de vol non calculé : l'appli ne sait le faire qu'avec une seule batterie dans le build. |
| `cal.temps_vol.securite` (nouveau) | Ne te fie pas à ce temps pour atterrir : surveille la tension de ta batterie en vol et suis les consignes de son fabricant. |

- `cal.temps_vol.securite` est affiché en permanence sous le temps de vol (écran 016), pas seulement dans « D'où viennent ces chiffres ? ».
- `cal.manquant.quantite` (« quantité ») reste pour une quantité illisible. Pour un nombre entier supérieur à 1, « Il manque : quantité » serait faux : utiliser `cal.temps_vol.plusieurs_batteries`, avec `manquants` vide. Si une autre donnée manque aussi, `cal.temps_vol.manquant` passe d'abord et ne cite que cette donnée.
- `cal.style_vol.*` remplace `cal.style.*` de `docs/design/identite.md` §8 : une seule série de clés.

**5. Exemples pour les tests** (minutes ; valeur centrale, puis bas et haut)

| Build | Style | Valeur | Bas | Haut |
|---|---|---|---|---|
| 5 pouces du catalogue, 527,2 g, 6S 1300 mAh, sous le tableau (1,255456 A par moteur) | calme | 10,3548 | 7,7661 | 13,4612 |
| | freestyle | 6,2129 | 4,6597 | 8,0767 |
| | course | 4,1419 | 3,1064 | 5,3845 |
| Build d'exemple, 530,5 g, 1300 mAh, entre deux mesures (2,97875 A par moteur) | freestyle | 2,6185 | 1,9639 | 3,0113 |
| Build d'exemple sans tableau, 530,5 g, 6S 1300 mAh, hélice 5,1 pouces (repli à 250) | calme | 8,7042 | 4,3521 | 13,0564 |
| | freestyle | 5,2225 | 2,6113 | 7,8338 |
| 3,5 pouces sans tableau, 233 g, 4S 850 mAh (repli à 300) | freestyle | 4,3193 | 2,1597 | 6,4790 |
| Whoop sans tableau, 24,44 g, 1S 300 mAh, hélice 31 mm (repli à 300) | freestyle | 3,6334 | 1,8167 | 5,4501 |

Limite de classe à tester : hélice de 4,0 pouces → 250 ; 3,9 pouces → 300 ; diamètre inconnu → 300.

**À changer par le développeur** : `MARGE_TEMPS_VOL` en trois cas, avec un bas et un haut distincts ; choisir la marge « sous la première mesure » d'après le cas de calcul, pas d'après la qualité « approchée », qui couvre aussi d'autres cas ; `PUISSANCE_VOL_CALME_W_PAR_KG` remplacée par deux puissances en vol stationnaire et la limite de 4,0 pouces ; retirer la division par le facteur « calme » ; cas de plusieurs batteries ; textes ci-dessus ; tests ; commentaires de `courant.ts` et `parametres.ts` (la droite ne surestime pas toujours le courant). Les facteurs 1,2 / 2 / 3 ne changent pas.

### Réponses du PO appliquées (2026-12-25)
- **Fourchette** : `MARGE_TEMPS_VOL` a trois cas, avec bas et haut. `courantStationnaire` rend `lecture` (`dans_tableau` ou `sous_tableau`), qui choisit la marge ; la qualité n'intervient pas.
- **Repli** : `PUISSANCE_STATIONNAIRE_W_PAR_KG` (250 / 300) et `GRANDE_HELICE_DES_PO` (4,0 compris), × facteur de style.
- **Plusieurs batteries** : texte dédié, `manquants` vide ; ce cas passe avant l'alerte « ne vole pas ».
- **Textes** : les 6 textes sont copiés de la fiche par script. `cal.temps_vol.securite` est dans `fr.json`, à afficher au ticket 016.
- **Exemples** : les 8 lignes du tableau du PO sont en tests et tombent juste à 4 décimales, sans ajustement ; limite 4,0 / 3,9 pouces et diamètre inconnu aussi.
- **Cartes tout-en-un (034)** : aucun changement de code, le poids compte déjà la carte une seule fois. Testé avec et sans rôles déclarés, avec tableau et par le repli (512,4 g, freestyle : 4,06 min et 5,41 min).
- `cal.style.*` de `docs/design/identite.md` : fichier absent de cette branche, à corriger là où il est écrit.

Résultats, `develop` (009, 034, 036) compris : `npm run verifier` **entièrement vert**, `expo-doctor` 20/20 ; **35 suites, 825 tests verts** ; couverture de `src/domaine` 100 %. 5 nouvelles contre-épreuves : 5 fois la suite devient rouge. Non vérifié : CI, appareil (aucun écran), construction non lancée.

### Comment tester
`npx jest src/domaine/calcul tests/domaine tests/i18n`

### Résultats de la première version (2026-12-25, Windows)
- Types et lint : 0 erreur. Tests : **27 suites, 592 tests, tous verts**. Couverture de `src/domaine` : 100 % des lignes et des branches.
- 12 contre-épreuves (une modification du code à la fois) : 12 fois la suite devient rouge ; code restauré.
- `npm run verifier` s'arrête sur `expo-doctor`, 19/20 : versions correctives d'Expo, connu, hors ticket.
- Non vérifié : CI (pas de dépôt distant), appareil (aucun écran), construction non lancée. `develop` a avancé (009) depuis le départ de la branche : pas encore fusionné ici.

### Points d'attention pour la revue
- Écran 016 : tester `alerte` avant `qualite` ; sinon « donnée manquante » s'affiche alors qu'il ne manque rien.
- Une valeur positive mais dans la mauvaise unité (capacité « 1,3 » au lieu de 1300) n'est pas détectée ici : à contrôler à la saisie d'une pièce (014).
- Le poids ne compte pas les rôles vides (`rolesNonComptes`) : le temps de vol est alors un peu trop long, à signaler à l'écran comme pour le poids.

## Revue + QA (2026-12-25)

**Verdict : vert.** Aucun point bloquant. Travail relu : commit 3371faa, passe faite sur `qa/003-moteur-temps-de-vol`. Code de production non modifié.

### Remarques (non bloquantes)
- **M1, mineur : résultat final non contrôlé** (`temps-vol.ts`). Une donnée positive mais infime ou démesurée donne 0 ou l'infini, marqué « approchée » : courant de 0,000001 A → infini ; capacité de 0,000001 mAh → 0 min ; capacité de 1e305 → infini. Aucune faute de frappe réaliste n'y mène, d'où « mineur ». Attendu : si la valeur ou une borne n'est pas finie et strictement positive, rendre « manquante » sans chiffre, avec un texte à choisir par le PO. Tests prêts en `it.failing`, à passer en `it` après correction.
- **M2, important pour 016 : saut au-delà du tableau.** Si la poussée saisie dépasse celle du tableau et que le quad est plus lourd que la poussée du tableau, le repli prend le relais et le temps **augmente** avec le poids. Build d'exemple, saisie de 3 000 g, freestyle : 0,21 min à 6 100 g, puis 0,41 min à 6 700 g. C'est la règle écrite (« point au-delà des mesures lisibles → repli »), et le résultat est annoncé « très approximative ». Cas rare. Question au PO : préférer « manquante » ici ?
- **M3, mineur : point à 0 % de gaz (0 g, 0 A)** : compté comme mesure abîmée, il fait passer un tableau exact à « approchée ». Prudent, et le schéma du catalogue le refuse ; à savoir pour la saisie d'une pièce (014).
- **M4, mineur : `docs/decoupage.md`, fiche 016** ne reprend pas les deux consignes d'écran de cette fiche (`cal.temps_vol.securite` affiché en permanence, `alerte` testée avant `qualite`). Elles sont claires ici ; à recopier dans la fiche 016 à sa création.
- **Hors périmètre** : `BUG-003`, une structure de pièce abîmée lève une exception (déjà vrai au 002).

### Sauts entre cas de calcul
- Première mesure du tableau : valeur continue, mais le haut de la fourchette passe de + 30 % à + 15 %.
- 4,0 → 3,9 pouces, par le repli : le temps baisse de 17 %. Voulu par le PO.
- Tableau → repli : voir M2.

### Critères d'acceptation
1. [x] Interpolation au point « poids ÷ 4 », dans le tableau retenu pour la poussée.
2. [x] Formule 4, 80 %, facteurs 1,2 / 2 / 3, `facteurCorrection`, fourchette.
3. [x] Sous le tableau : « approchée ». Au-delà de la poussée maximale : `ne_vole_pas`, aucun chiffre.
4. [x] Désordre et doublons sans effet ; tableau approché : « approchée ».
5. [x] Donnée absurde : « manquante » et citée, ou repli si seul le courant manque (réserve : M1).
6. [x] Repli « tres_approximative », ± 50 %.
7. [x] Valeurs dans `parametres.ts`, marquées [P] ; textes sous `cal`.
8. [x] Tests à la main, build du vrai catalogue, couverture de `src/domaine` 100 %.

Réponses du PO : marges, puissances 250 / 300, limite de 4,0 pouces, plusieurs batteries appliquées. Les 6 textes, dont `cal.temps_vol.securite`, sont identiques à la fiche (comparaison par script). ADR 0004 respecté, rien hors périmètre.

**Exemples du PO : 8 lignes, pas 9.** Aucun cas important ne manque : le repli en « course », absent du tableau, est testé, ainsi que le 3,5 pouces et le whoop avec tableau, le tableau approché et « ne vole pas ».

### Recalculs à la main (minutes : valeur, bas à haut)
| Build | Calme | Freestyle | Course |
|---|---|---|---|
| 5 pouces du catalogue, 527,2 g, sous la première mesure | 10,35 (7,77 à 13,46) | 6,21 (4,66 à 8,08) | 4,14 (3,11 à 5,38) |
| Le même par le repli | 8,76 (4,38 à 13,14) | 5,26 (2,63 à 7,88) | 3,50 (1,75 à 5,26) |
| Le même alourdi à 4 000 g, entre deux mesures | 1,14 (0,86 à 1,31) | 0,69 (0,51 à 0,79) | 0,46 (0,34 à 0,53) |
| Build d'exemple, 530,5 g, entre deux mesures | 4,36 (3,27 à 5,02) | 2,62 (1,96 à 3,01) | 1,75 (1,31 à 2,01) |
| Build d'exemple, repli, 4,0 pouces | 8,70 (4,35 à 13,06) | 5,22 (2,61 à 7,83) | 3,48 (1,74 à 5,22) |
| Build d'exemple, repli, 3,9 pouces | 7,25 (3,63 à 10,88) | 4,35 (2,18 à 6,53) | 2,90 (1,45 à 4,35) |
| Whoop 26,44 g, carte tout-en-un (valeurs inventées) | 4,54 (3,40 à 5,90) | 2,72 (2,04 à 3,54) | 1,82 (1,36 à 2,36) |
| Le même par le repli | 5,60 (2,80 à 8,40) | 3,36 (1,68 à 5,04) | 2,24 (1,12 à 3,36) |

Le moteur donne les mêmes valeurs à 4 décimales.

### Tests et contre-épreuves
- Types et lint : 0 erreur. **36 suites, 866 tests verts, 6 désactivés** (BUG-003) ; 41 tests ajoutés, dont 3 `it.failing` (M1). `expo-doctor` 20/20. `expo export` Android + iOS : OK, `dist-verif` supprimé.
- 5 000 builds tirés au hasard (graine fixe, quelques secondes) : fourchette et styles ordonnés, effet du poids et de la capacité dans le bon sens, sans poussée saisie (voir M2).
- Changement sur le 002 : ses tests, non modifiés, sont verts ; plein gaz en double, la plus faible poussée dans les deux ordres.
- **20 modifications, une par une : 19 échecs attendus.** La 20e, un texte de sécurité adouci, passait : le test ne vérifiait qu'un morceau de phrase. Test corrigé (mot pour mot), et la contre-épreuve échoue maintenant. Code restauré, aucune différence dans `src/`.

### Non vérifié
- CI (pas de dépôt distant).
- Non vérifié sur appareil : aucun écran dans ce ticket. Texte de sécurité et `alerte` à contrôler à l'écran au 016.
- Justesse des valeurs [P] : aucun vol réel. Sources web du PO non rouvertes.
