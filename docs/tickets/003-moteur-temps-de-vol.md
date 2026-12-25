# 003 — Moteur : temps de vol

- Taille : M — Écran : non
- US : CAL-4 (partie calcul). Dépend de : 002. Parallèle avec 034.
- Branche : `feature/003-moteur-temps-de-vol`
- Statut : **en revue**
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

### Comment tester
`npx jest src/domaine/calcul tests/domaine tests/i18n`

### Résultats (2026-12-25, Windows)
- Types et lint : 0 erreur. Tests : **27 suites, 592 tests, tous verts**. Couverture de `src/domaine` : 100 % des lignes et des branches.
- 12 contre-épreuves (une modification du code à la fois) : 12 fois la suite devient rouge ; code restauré.
- `npm run verifier` s'arrête sur `expo-doctor`, 19/20 : versions correctives d'Expo, connu, hors ticket.
- Non vérifié : CI (pas de dépôt distant), appareil (aucun écran), construction non lancée. `develop` a avancé (009) depuis le départ de la branche : pas encore fusionné ici.

### Points d'attention pour la revue
- Écran 016 : tester `alerte` avant `qualite` ; sinon « donnée manquante » s'affiche alors qu'il ne manque rien.
- Une valeur positive mais dans la mauvaise unité (capacité « 1,3 » au lieu de 1300) n'est pas détectée ici : à contrôler à la saisie d'une pièce (014).
- Le poids ne compte pas les rôles vides (`rolesNonComptes`) : le temps de vol est alors un peu trop long, à signaler à l'écran comme pour le poids.
