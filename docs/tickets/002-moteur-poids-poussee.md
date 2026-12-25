# 002 — Moteur : poids, prix, poussée, rapport poussée/poids

- Taille : M — Écran : non
- US : CAL-2, CAL-3 (partie calcul). Dépend de : 001.
- Branche : `feature/002-moteur-poids-poussee`
- Statut : **en revue**
- Démarré en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But

Poser les types du domaine (pièces, build résolu, estimation) et les premières fonctions pures du moteur : poids total, prix total, poussée maximale, rapport poussée/poids avec son étiquette.

## Critères d'acceptation

1. Types par catégorie de pièce et build « résolu », avec les noms de champs de l'architecture §4 et §6 ; type `Estimation` de §5.
2. `poidsTotal` : moteurs × 4, hélices × 4, divers compris ; avec et sans batterie. Un poids manquant donne « manquante », sans chiffre, et la pièce est nommée.
3. `prixTotal` : somme des prix connus ; un prix manquant donne `incomplet`.
4. `pousseeMax` : exacte, approchée (même S, mêmes pales, dans les limites de diamètre et de pas du PO), saisie prioritaire, manquante.
5. `rapportPousseePoids` avec étiquette et seuils A5 ; bornes exactes définies et testées.
6. Seuils dans `parametres.ts`, avec leur origine.
7. Tests en tableaux calculés à la main : nominal, donnée manquante, limite exacte ; couverture de `src/domaine` ≥ 95 % des lignes.
8. Lint : `src/domaine` refuse aussi `react-i18next` et `require('react-native')`, en erreur ; test complété.
9. Textes dans `fr.json`, sous le seul bloc `cal` ; aucun texte en dur dans le moteur.

## Réalisation (2026-12-25)

### Fichiers
- `src/domaine/modele/` : `piece.ts`, `build.ts` (dont `pieceDuRole`), `estimation.ts`.
- `src/domaine/calcul/` : `poids.ts`, `prix.ts`, `poussee.ts` (`pousseeMax`, `pousseeMaxDuBuild`), `rapport.ts`, `nombres.ts`, et leurs tests.
- `src/domaine/parametres.ts` : `NOMBRE_MOTEURS`, `SEUILS_POUSSEE_POIDS`, `ECART_MAX_HELICE`.
- `eslint.config.js`, `tests/outillage/regle-domaine-pur.test.ts` : règle resserrée. Tout `require()` et tout `import()` dynamique est refusé dans `src/domaine`, pas seulement ceux de React Native.
- `src/i18n/fr.json` : bloc `cal`. `tests/i18n/textes-calcul.test.ts` : chaque clé rendue par le moteur existe et s'affiche sans trou.
- `tests/jeux/builds.ts` : build d'exemple partagé.
- `docs/sources.md` : ligne « étiquettes poussée/poids » mise à jour (elle datait d'avant A5).

### Choix faits
- **Bornes** : 2 → juste, 3 → tranquille, 5 → freestyle, 8 → freestyle (A5 dit « plus de 8 »). L'étiquette se calcule sur la valeur non arrondie : 1,96 affiché « 2,0 » serait « insuffisant ». L'écran (016) devra afficher assez de décimales ou en tenir compte.
- **Poids incomplet** : aucun chiffre s'il manque un poids, ou l'une des pièces indispensables (châssis, moteurs, hélices, ESC ou FC ; batterie pour le poids en vol). Les autres rôles vides (caméra, VTX, récepteur, FC ou ESC intégré) ne bloquent pas, mais sont listés dans `rolesNonComptes`, à montrer à l'écran.
- **Quantité** : toujours 4 moteurs et 4 hélices, quelle que soit la `quantite` de la ligne.
- **Prix** : aucun prix connu → pas de valeur (pas de « 0 € »). Les divers n'ont pas de prix dans le modèle de données : non comptés, leur nombre est dans `diversNonComptes`.
- **Poussée** : jamais d'un nombre d'éléments à un autre ; un tableau sans mesure à 100 % de gaz est ignoré ; à égalité de proximité, la poussée la plus faible ; pas ou pales inconnus → au mieux « approchée ».

### Questions pour le PO (répondues ci-dessous)
1. `poussee_saisie_g` : poussée d'**un** moteur (retenu, car c'est ce que donne une fiche de fabricant) ou des quatre ? Une confusion fausse le résultat d'un facteur 4.
2. « La plus proche » n'a pas de limite d'écart dans l'architecture : un tableau en 5 pouces sert donc aussi pour une hélice de 3 pouces, avec un résultat très faux même marqué « approchée ». Proposition : fixer un écart de diamètre maximal, au-delà duquel la poussée est « manquante ».
3. Relire les textes du bloc `calcul` de `fr.json`, écrits par le développeur (sauf les étiquettes, reprises de CAL-3).

### Réponses du PO (2026-12-25)

**1. Poussée saisie : celle d'UN seul moteur.** C'est ce que donne une fiche de fabricant. Le choix du développeur est confirmé. Textes pour l'écran (ticket 016), à ajouter dès maintenant à `fr.json` :

| Clé | Où | Texte exact |
|---|---|---|
| `cal.poussee.saisie_libelle` | libellé du champ (unité « g » à droite) | Poussée maximale d'un seul moteur |
| `cal.poussee.saisie_aide` | sous le champ | À plein gaz, avec ton hélice et ta tension de batterie. N'entre pas le total des quatre moteurs : l'appli multiplie déjà par {{nombre}}. |
| `cal.poussee.saisie_total` | sous le champ, mis à jour pendant la saisie | Soit {{total_g, number}} g pour les {{nombre}} moteurs. |
| `cal.poussee.saisie_a_verifier` | sous le champ, voir ci-dessous | Tu as changé le moteur, l'hélice ou la tension depuis cette saisie. Vérifie que cette poussée est toujours la bonne. |

Point pour les tickets 015 et 016 : la valeur saisie est prioritaire et reste attachée au build. Si le pilote change ensuite le moteur, l'hélice ou le nombre d'éléments, elle peut devenir fausse sans que rien ne le montre. L'écran doit alors afficher `cal.poussee.saisie_a_verifier` jusqu'à ce que le pilote confirme ou change la valeur.

**2. Poussée « approchée » : limites d'écart** [P]. Règle complète dans `docs/besoins.md` §7, « Limites de la poussée approchée ». Un tableau n'est utilisable que s'il respecte **les trois** conditions, en plus du même nombre d'éléments :
- diamètre : écart **≤ 4 %** du diamètre de l'hélice du build ;
- pas : écart **≤ 15 %** du pas de l'hélice du build ;
- pales : **même nombre**.

Limites comprises, comparées après `sansBruit`. On écarte d'abord les tableaux hors limites, puis on prend le plus proche (diamètre, puis pas). S'il n'en reste aucun, la poussée est « manquante ». Si le pas ou les pales de l'hélice du build sont inconnus, la condition correspondante ne peut pas être vérifiée : résultat « approchée » au mieux, avec la donnée citée (comportement actuel, conservé).

Exemples à reprendre en tests (même S ; pas et pales identiques sauf mention) :

| Hélice du build | Hélice du tableau | Écart | Résultat |
|---|---|---|---|
| 5,1 po | 5,0 po | 2,0 % | approchée |
| 5,1 po | 4,9 po | 3,9 % | approchée |
| 5,0 po | 5,2 po | 4,0 % (limite) | approchée |
| 5,0 po | 5,25 po | 5,0 % | manquante |
| 3,5 po | 3,6 po | 2,9 % | approchée |
| 3,5 po | 3,0 po | 14,3 % | manquante |
| 3,0 po | 5,0 po | 66,7 % | manquante |
| 31 mm (1,22 po) | 1,2 po | 1,6 % | approchée |
| 31 mm (1,22 po) | 32 mm (1,26 po) | 3,3 % | approchée |
| 31 mm (1,22 po) | 35 mm (1,38 po) | 13,1 % | manquante |
| 40 mm (1,57 po) | 41 mm (1,61 po) | 2,5 % | approchée |
| 40 mm (1,57 po) | 42 mm (1,65 po) | 5,1 % | manquante |
| 40 mm (1,57 po) | 31 mm (1,22 po) | 22,3 % | manquante |
| 5,1 × 3,6 | 5,1 × 4,1 | pas 13,9 % | approchée |
| 5,1 × 4,0 | 5,1 × 4,6 | pas 15,0 % (limite) | approchée |
| 5,1 × 3,6 | 5,1 × 4,3 | pas 19,4 % | manquante |
| 5,1 × 3,6, 3 pales | 5,1 × 3,6, 2 pales | pales | manquante |

Conséquences sur les tests actuels : dans « combinaison absente », les tableaux 5,1 × 4,9 et ceux à 2 ou 5 pales sont désormais refusés ; ces trois cas sont à réécrire. Les pales ne servent plus au classement.

**3. Textes : corrections exactes.** Le bloc `calcul` devient **`cal`** (préfixe déjà utilisé dans les besoins §7 bis et H3 : `cal.kv.*`, `cal.esc.*`) ; le critère 9 se lit donc « sous le seul bloc `cal` ». Textes à remplacer, les autres sont acceptés tels quels :

| Clé (nouveau préfixe) | Texte exact |
|---|---|
| `cal.poids.avec_batterie` | Somme des poids des pièces choisies (moteurs × {{nombre}}, hélices × {{nombre}}) et des divers, batterie comprise. |
| `cal.poids.sans_batterie` | Somme des poids des pièces choisies (moteurs × {{nombre}}, hélices × {{nombre}}) et des divers, sans la batterie. |
| `cal.poids.manquant` | Poids total non calculé. Il manque : |
| `cal.prix.complet` | Somme des prix des pièces choisies (moteurs × {{nombre}}, hélices × {{nombre}}). |
| `cal.poussee.exacte` | {{nombre}} × {{poussee_g, number}} g : poussée à plein gaz du tableau du moteur, avec cette hélice en {{s}}S. Mesure sur banc : en vol, c'est souvent un peu moins. |
| `cal.poussee.approchee` | {{nombre}} × {{poussee_g, number}} g : valeur approchée. Ton hélice n'a pas pu être retrouvée exactement dans le tableau du moteur en {{s}}S : l'appli prend la plus proche ({{diametre_po, number}} × {{pas_po, number}} pouces, {{pales}} pales). La vraie poussée peut être nettement différente. |
| `cal.poussee.saisie` | {{nombre}} × {{poussee_g, number}} g : poussée d'un seul moteur, que tu as saisie. |
| `cal.poussee.manquante` | Poussée inconnue pour cette combinaison moteur, hélice et batterie. Tu peux saisir la poussée à plein gaz d'un seul moteur, lue sur la fiche du fabricant avec la même hélice et la même tension. |
| `cal.rapport.explication` | Poussée maximale estimée ({{poussee_g, number}} g) ÷ poids total avec batterie ({{poids_g, number}} g). |
| `cal.rapport.manquant` | Rapport poussée/poids non calculé. Il manque : |
| `cal.etiquette.insuffisant` | Insuffisant |
| `cal.etiquette.juste` | Juste |
| `cal.etiquette.tranquille` | Tranquille / cinéma |
| `cal.etiquette.freestyle` | Freestyle |
| `cal.etiquette.tres_nerveux` | Très nerveux (freestyle musclé / course) |
| `cal.qualite.saisie` | estimation d'après ta saisie |
| `cal.qualite.tres_approximative` | estimation très approximative |
| `cal.manquant.poussee` | tableau de poussée pour cette hélice et cette tension |

- Les textes finissant par « Il manque : » sont suivis de la liste `manquants` (jamais vide dans ces deux cas).
- Les étiquettes prennent une majuscule : ce sont des libellés de pastille, identiques à ceux du design (D1 §8).
- Pour 016 : ne pas afficher `cal.qualite.approchee` à côté d'un prix incomplet ; `cal.prix.incomplet` suffit.

### Réponses du PO appliquées (2026-12-25)
- Poussée saisie : un seul moteur, inchangé dans le calcul ; les 4 textes de saisie sont dans `fr.json`, pour l'écran 016.
- Poussée approchée : limites dans `ECART_MAX_HELICE` ; les 17 exemples du PO sont en tests, et les trois cas de « combinaison absente » sont réécrits.
- Textes : bloc renommé `cal`, 18 corrections recopiées telles quelles.
- `piece.ts` : `helice_conseillee_po` au châssis, formats de caméra `20mm` et `mini`. Les contrôles restent au ticket 004.

### Comment tester
`npx jest src/domaine tests/i18n tests/outillage`

### Résultats (2026-12-25, Windows)
- Types : 0 erreur. Lint : 0 erreur. Tests : **10 suites, 133 tests, tous verts**.
- Couverture de `src/domaine` : 100 % des lignes et des branches.
- `npx expo export` Android + iOS : OK sur la première version (b982797), non relancé après les réponses du PO ; `dist-verif` supprimé.
- **`npm run verifier` échoue sur sa dernière étape, `expo-doctor` : 19/20.** Expo a publié des correctifs depuis le ticket 001 (expo 58.1.5, expo-linking, expo-router, expo-splash-screen, jest-expo). Ce ticket ne touche pas à `package.json`, identique à `develop`. À corriger à part par `npx expo install --fix`.
- CI non exécutée ; non vérifié sur appareil (aucun écran dans ce ticket).

### Points d'attention pour la revue
- Les champs de `caracteristiques` de l'architecture ne sont donnés que pour le moteur et l'hélice. Ceux du châssis, de l'ESC, du FC, de la batterie, de la caméra et du VTX sont nommés ici : à aligner avec le schéma du ticket 005, écrit en parallèle.
- `docs/architecture.md` §5 décrit encore l'ancienne règle de « la plus proche » (sans limites, pales en dernier critère) : à mettre à jour par l'architecte.
